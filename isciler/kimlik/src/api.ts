import type { IncomingMessage, ServerResponse } from "node:http";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { env } from "./env.js";
/* yama 317l (30v): bu servis posta çizmez ve göndermez; liste yalnız "bilinen şablon mu" denetimi için */
import { BILINEN_SABLONLAR } from "./sablonlar.js";
import { RateLimiter, validEmail, readBody, HataKilidi } from "./security.js";
import { ipOzeti } from "./ip-ozet.js";
import { ipKovasi } from "./ip-kova.js";
import { arayanBul, GeciciHata, type Arayan } from "./web.js";

/**
 * HTTP API
 *
 * POSTA YALNIZ KUYRUĞA (yama 281 · 317l). Doğrulama, şifre sıfırlama ve giriş kodu postaları
 * kuyruğa yazılır; bot saniyeler içinde çizip TEK sağlayıcıdan — kendi posta sunucumuzdan
 * (Stalwart) — gönderir. Bu servis hiçbir posta parolası ya da sunucu bilgisi görmez.
 */
const MAX_BODY = 16 * 1024;
const limiter = new RateLimiter(env.apiRateMax, env.apiRateWindowMs);
/** Şifre sıfırlama daha sıkı: adres taramasını zorlaştırır */
const resetLimiter = new RateLimiter(5, 60_000);

/*
 * ┌─ YANLIŞ ANAHTAR AYRI KOVADA (yama 276 · K2) ⚠️ ─────────────┐
 * │ Yanlış anahtarlı istekler meşru isteklerin kovasından        │
 * │ sayılıyordu. Servis vekil (Traefik) arkasında olduğundan     │
 * │ herkes aynı IP'den görünüyor; dışarıdan dakikada 5 yanlış    │
 * │ anahtar, sitenin bütün şifre sıfırlamalarını kilitliyordu.   │
 * │ Artık anahtarsız deneme kendi kovasında sınırlanıyor.        │
 * └────────────────────────────────────────────────────────────────┘
 */
const yetkisizLimiter = new RateLimiter(30, 60_000);
/* 32 (G-08): 10 dakikada 20 hatalı anahtar → adres 15 dakika kilitli */
const hataKilidi = new HataKilidi();

/*
 * 32 (G-03): PAYLAŞILAN SINIR — veritabanında (kb_hiz_siniri): yeniden başlatmada sıfırlanmaz, kopyalar arasında
 * ortak. Bellekteki sınır ilk kapı olarak kalıyor. İşlev yoksa (veritabanı henüz eski) ya da geçici hata varsa
 * bellek sınırı yeter (istek geçer, hata günlüğe).
 */
async function ortakSinir(
  sb: SupabaseClient, res: ServerResponse, kova: string, anahtar: string, tavan: number, pencereSn: number,
): Promise<boolean> {
  try {
    const { data, error } = await sb.rpc("kb_hiz_siniri", {
      p_kova: kova, p_anahtar: anahtar, p_tavan: tavan, p_pencere_sn: pencereSn,
    });
    if (error) {
      if (!fonksiyonYok(error)) logla("hiz-siniri", error);
      return true;
    }
    const bekle = typeof data === "number" ? data : 0;
    if (bekle > 0) {
      res.setHeader("Retry-After", String(bekle));
      json(res, 429, { error: "rate_limited", retry_after: bekle });
      return false;
    }
    return true;
  } catch (e) {
    logla("hiz-siniri", e);
    return true;
  }
}

/** Sınır anahtarında e-posta düz durmaz */
function epostaAnahtari(eposta: string): string {
  return "e:" + createHash("sha256").update(eposta.trim().toLowerCase()).digest("hex").slice(0, 40);
}

export interface Sender {
  /** Panelde posta açık mı (Ayarlar › E-posta) */
  enabled(): Promise<boolean>;
  /** Hatayı servis loguna yazar */
  onError?(err: unknown, to: string, template: string): void;
  /**
   * yama 281 · 317l: posta KUYRUĞA yazılır; gönderimi bottaki e-posta işçisi yapar (tek sağlayıcı:
   * kendi posta sunucumuz). Kuyruk almadıysa (posta kapalı ya da aynı iş zaten var) false.
   */
  kuyrukla(input: {
    template: string; to: string; toName: string | null;
    payload: Record<string, unknown>; locale: string;
  }): Promise<boolean>;
}

/**
 * Sağlayıcı/veritabanı hata metni ÇAĞIRANA GİTMEZ.
 *
 * ┌─ `detail: err.message` KEŞİF BİLGİSİ SIZDIRIYORDU ⚠️ ──────┐
 * │ SMTP ve Supabase Admin hataları ham olarak yanıt gövdesine │
 * │ yazılıyordu: sunucu adı, hesap adresi, kısıt (constraint)  │
 * │ ve şema adları çağırana açılıyordu. Bunların hiçbiri       │
 * │ istemcinin işine yaramıyor; saldırgana bedava harita.      │
 * │                                                              │
 * │ Artık sebep SERVİS LOGUNA yazılıyor, yanıtta yalnızca      │
 * │ sabit bir kod dönüyor. Hata ayıklamak için log var.        │
 * └──────────────────────────────────────────────────────────────┘
 */
function logla(yer: string, err: unknown): void {
  const m = err instanceof Error ? err.message : String(err);
  console.error(`[mail-api] ${yer}: ${m}`);
}

function json(res: ServerResponse, status: number, body: unknown) {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(text),
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  });
  res.end(text);
}

/**
 * İstemci IP'si.
 *
 * `env.trustProxyHops` kadar vekile güveniliyor; öntanımlı 0,
 * yani `X-Forwarded-For` hiç okunmuyor. Gerekçesi ve ölçümü
 * `env.ts` içindeki `trustProxyHops` notunda.
 */
function clientIp(req: IncomingMessage): string {
  const soket = req.socket.remoteAddress ?? "unknown";
  const hop = env.trustProxyHops;
  if (hop <= 0) return soket;

  const fwd = req.headers["x-forwarded-for"];
  const zincir = (Array.isArray(fwd) ? fwd.join(",") : fwd ?? "")
    .split(",").map((x) => x.trim()).filter(Boolean);
  if (!zincir.length) return soket;

  /*
   * Zincirin SONU bize en yakın vekil. Güvenilen hop sayısı
   * kadar sağdan sayılıyor; saldırganın yazabildiği baş kısım
   * hiçbir zaman seçilmiyor.
   */
  const i = zincir.length - hop;
  return zincir[Math.max(0, i)] ?? soket;
}

/**
 * Sıfırlama uçlarında İKİNCİ sınır: e-posta başına.
 *
 * IP sınırı tek başına yeterli değil — saldırgan vekil
 * arkasından ya da IPv6 /64 havuzundan adres değiştirebilir.
 * Kod denemesi HEDEF ADRESE bağlanınca, kaç IP kullanırsa
 * kullansın 10 dakikada 10 denemeyi geçemiyor.
 */
const resetEpostaLimiter = new RateLimiter(10, 10 * 60_000);

function epostaSiniri(res: ServerResponse, eposta: unknown): boolean {
  if (typeof eposta !== "string") return true;
  const r = resetEpostaLimiter.check(`e:${eposta.trim().toLowerCase()}`);
  if (!r.ok) {
    res.setHeader("Retry-After", String(r.retryAfter));
    json(res, 429, { error: "rate_limited", retry_after: r.retryAfter });
    return false;
  }
  return true;
}

/**
 * Web sunucusunun ilettiği OKUR IP'si.
 *
 * ┌─ HERKES WEB SUNUCUSUNUN IP'SİNDEN GELİYORDU ⚠️ (yama 276 · K2) ┐
 * │ Şifre sıfırlama isteğini okur değil web sunucusu atıyor.       │
 * │ Hız sınırı ve `create_password_reset`'in "IP başına günde 5"   │
 * │ kuralı bu yüzden BÜTÜN site için tek kova oluyordu: günde 5    │
 * │ istekten sonra hiç kimseye kod gitmiyor, okur yine de "kod     │
 * │ gönderildi" görüyordu (ölçüldü: 7 farklı kullanıcı, 5 kod).    │
 * │                                                                   │
 * │ Web artık okurun IP'sini `X-KB-Istemci-IP` başlığıyla iletiyor. │
 * │ ⚠ BAŞLIĞA YALNIZ ANAHTAR DOĞRULANDIKTAN SONRA GÜVENİLİYOR:       │
 * │   başlığı yazabilen tek taraf anahtarı bilen web sunucusu.       │
 * │ ⚠ Biçimi geçersizse yok sayılıyor; bağlantının IP'si kalıyor.    │
 * └───────────────────────────────────────────────────────────────────┘
 */
function iletilenIstemciIp(req: IncomingMessage): string | null {
  const ham = req.headers["x-kb-istemci-ip"];
  const deger = ((Array.isArray(ham) ? ham[0] : ham) ?? "").trim();
  return deger.length > 0 && deger.length <= 64 && isIP(deger) !== 0 ? deger : null;
}

/**
 * Ortak kapı: anahtar, IP listesi, hız sınırı.
 *
 * 30m: anahtar üç biçimden biri (web.ts › arayanBul): panelin iç sırrı,
 * eşleşmiş sitenin kbw1 anahtarı ya da (ortamda duruyorsa) eski MAIL_API_KEY.
 * Hiçbiri tanımlı değilse uç yok (404) — eskisi gibi.
 */
async function guard(
  req: IncomingMessage,
  res: ServerResponse,
  lim: RateLimiter,
  /*
   * 30m: yalnız panelin (ve geçişteki eski anahtarın) açabileceği uçlar.
   * Sitenin kbw1 anahtarı bu uçlarda yetkisiz sayılır: ele geçirilmiş bir
   * web konteyneri hesap silemez. (Eski düzende site panelle aynı
   * MAIL_API_KEY'i taşıdığı için her uca erişebiliyordu.)
   */
  secenek: { yalnizPanel?: boolean } = {},
): Promise<{ ok: false } | { ok: true; ip: string }> {
  if (!env.apiKey && !env.icSirri) { json(res, 404, { error: "not_found" }); return { ok: false }; }
  if (req.method !== "POST") { json(res, 405, { error: "method_not_allowed" }); return { ok: false }; }

  /* 32 (G-08): kilit ve panel anahtarı BAĞLANTININ adresine bakar (başlıktaki adres yazılabilir) */
  const soket = req.socket.remoteAddress ?? "";
  const kilit = hataKilidi.kilitli(soket);
  if (kilit > 0) {
    res.setHeader("Retry-After", String(kilit));
    json(res, 429, { error: "rate_limited", retry_after: kilit });
    return { ok: false };
  }

  const ip = clientIp(req);
  if (env.apiAllowIps.length && !env.apiAllowIps.includes(ip)) {
    json(res, 403, { error: "forbidden" });
    return { ok: false };
  }

  const key = req.headers["x-api-key"];
  let arayan: Arayan | null;
  try {
    arayan = await arayanBul(key, ip, null, soket);
  } catch (e) {
    if (!(e instanceof GeciciHata)) throw e;
    res.setHeader("Retry-After", "15");
    json(res, 503, { error: "gecici" });
    return { ok: false };
  }
  if (arayan && secenek.yalnizPanel && arayan.tur === "web") arayan = null;
  if (!arayan) {
    hataKilidi.hata(soket);
    const yt = yetkisizLimiter.check(ip);
    if (!yt.ok) {
      res.setHeader("Retry-After", String(yt.retryAfter));
      json(res, 429, { error: "rate_limited", retry_after: yt.retryAfter });
      return { ok: false };
    }
    json(res, 401, { error: "unauthorized" });
    return { ok: false };
  }

  /* Anahtar doğru: sınır okurun kendi IP'sine işliyor. */
  const okur = iletilenIstemciIp(req) ?? ip;
  const rate = lim.check(okur);
  if (!rate.ok) {
    res.setHeader("Retry-After", String(rate.retryAfter));
    json(res, 429, { error: "rate_limited", retry_after: rate.retryAfter });
    return { ok: false };
  }
  return { ok: true, ip: okur };
}

async function parse<T>(req: IncomingMessage, res: ServerResponse): Promise<T | null> {
  try {
    const raw = await readBody(req, MAX_BODY, res);
    return JSON.parse(raw || "{}") as T;
  } catch (err) {
    const big = err instanceof Error && err.message === "payload_too_large";
    json(res, big ? 413 : 400, { error: big ? "payload_too_large" : "invalid_json" });
    return null;
  }
}

/* ============================================================
   POST /api/send — doğrudan gönderim
   ============================================================ */
export async function handleSend(
  req: IncomingMessage, res: ServerResponse, sender: Sender,
): Promise<void> {
  const g = await guard(req, res, limiter);
  if (!g.ok) return;

  const body = await parse<{
    template?: unknown; to?: unknown; to_name?: unknown;
    payload?: unknown; locale?: unknown;
  }>(req, res);
  if (!body) return;

  const template = typeof body.template === "string" ? body.template : "";
  if (!BILINEN_SABLONLAR.includes(template)) {
    json(res, 400, { error: "unknown_template", allowed: BILINEN_SABLONLAR });
    return;
  }
  if (!validEmail(body.to)) { json(res, 400, { error: "invalid_email" }); return; }

  /**
   * MAİL KAPALIYSA 200 DÖNMEZ.
   *
   * Eskiden `200 {status:"skipped"}` dönüyordu; çağıran taraf
   * `res.ok` kontrolüyle bunu BAŞARI sayıp kullanıcıya
   * "gönderildi" diyordu ama hiçbir mail çıkmıyordu.
   *
   * Artık 503 dönüyor: çağıran hatayı görmezden gelemez.
   */
  if (!(await sender.enabled())) {
    json(res, 503, { error: "mail_disabled",
      hint: "Yönetim paneli → Mail bölümünden servisi aç" });
    return;
  }

  const payload =
    body.payload && typeof body.payload === "object" && !Array.isArray(body.payload)
      ? (body.payload as Record<string, unknown>) : {};

  /*
   * ⚠ `locale` ARTIK KULLANILIYOR.
   *   Gövdede geliyordu ama hiçbir yere verilmiyordu: dört dilli
   *   uygulamadan gelen istek ne olursa olsun Türkçe posta
   *   üretiyordu.
   */
  const dil = typeof body.locale === "string" && body.locale.trim()
    ? body.locale.trim().slice(0, 5) : "tr";

  /* yama 281 · 317l: kuyruk (işçi botta). "sent" = gönderime alındı; panel şablonu ve dil işçide uygulanıyor. */
  try {
    const alindi = await sender.kuyrukla({
      template, to: String(body.to),
      toName: typeof body.to_name === "string" ? body.to_name.slice(0, 80) : null,
      payload, locale: dil,
    });
    json(res, 200, alindi ? { status: "sent", queued: true }
                          : { status: "skipped", reason: "mail_disabled_or_duplicate" });
  } catch (err) {
    sender.onError?.(err, String(body.to), template);
    logla("send", err);
    json(res, 502, { error: "send_failed" });
  }
}

/* ============================================================
   POST /api/password-reset/request
   ============================================================ */
export async function handleResetRequest(
  req: IncomingMessage, res: ServerResponse, sb: SupabaseClient, sender: Sender,
): Promise<void> {
  const g = await guard(req, res, resetLimiter);
  if (!g.ok) return;

  const body = await parse<{ email?: unknown }>(req, res);
  if (!body) return;
  if (!validEmail(body.email)) { json(res, 400, { error: "invalid_email" }); return; }
  if (!epostaSiniri(res, body.email)) return;
  if (!(await ortakSinir(sb, res, "sifre-istek", epostaAnahtari(body.email), 10, 600))) return;

  /**
   * E-POSTANIN VARLIĞI SIZDIRILMAZ.
   *
   * Kayıt olmayan adres için de aynı yanıt döner. Aksi hâlde
   * adres listesi taranarak hangi e-postaların kayıtlı olduğu
   * öğrenilebilirdi.
   */
  const { ozet: ipHash, eski: ipEski } = await ipOzeti(sb, g.ip);

  const { data, error } = await sb.rpc("create_password_reset", {
    p_email: body.email,
    p_ip_hash: ipHash,
  }).setHeader("x-kb-ip-eski", ipEski);

  if (error) { json(res, 502, { error: "db_error" }); return; }

  const row = Array.isArray(data) ? data[0] : null;
  if (row && (await sender.enabled())) {
    /*
     * ⚠ VERİTABANI ŞABLONU ÖNCELİKLİ.
     *   Burada `render()` doğrudan çağrılıyordu: panelden
     *   düzenlenen şifre şablonu ve yama 228'in eklediği
     *   İngilizce/Rusça/Arapça satırlar hiç kullanılmıyordu.
     *
     * ⚠ DİL HESABIN KENDİ DİLİ.
     *   İstek gövdesinde dil yok (şifre sıfırlamayı giriş
     *   yapmamış biri istiyor); `create_password_reset` hesabın
     *   `locale` alanını döndürüyor.
     */
    const sifreDili = typeof row.locale === "string" && row.locale ? row.locale : "tr";
    /* yama 281: kuyruk; kod gönderilince iş yükünden silinir (kb_mail_is_bitir). Hata kullanıcıya sızmaz, loga yazılır */
    try {
      await sender.kuyrukla({
        template: "password_reset", to: row.email, toName: row.name ?? null,
        payload: { code: row.code, name: row.name }, locale: sifreDili,
      });
    } catch (err) {
      sender.onError?.(err, row.email, "password_reset");
    }
  }

  json(res, 200, { status: "ok" });
}

/* ============================================================
   POST /api/auth/autoconfirm — KAYIT SONRASI OTOMATİK ONAY

   Supabase'de "Confirm email" açıksa `signUp` oturum döndürmez
   ve kullanıcı giriş ekranına atılır. Bizim kendi doğrulama
   sistemimiz olduğu için Supabase'inki gereksiz.

   GÜVENLİK: yalnızca SON 2 DAKİKADA açılmış ve henüz
   onaylanmamış hesaplar onaylanır (`can_autoconfirm` kontrol
   ediyor). Bu uç ele geçirilse bile eski hesaplar onaylanamaz.
   ============================================================ */
export async function handleAutoConfirm(
  req: IncomingMessage, res: ServerResponse, sb: SupabaseClient,
): Promise<void> {
  const g = await guard(req, res, limiter);
  if (!g.ok) return;

  const body = await parse<{ email?: unknown }>(req, res);
  if (!body) return;
  if (!validEmail(body.email)) { json(res, 400, { error: "invalid_email" }); return; }

  const { data: userId, error } = await sb.rpc("can_autoconfirm", {
    p_email: body.email,
  });

  if (error) { json(res, 502, { error: "db_error" }); return; }
  // Uygun değil: zaten onaylı ya da eski hesap
  if (!userId) { json(res, 200, { status: "skipped" }); return; }

  const { error: updErr } = await sb.auth.admin.updateUserById(
    String(userId),
    { email_confirm: true },
  );

  if (updErr) { logla("confirm", updErr); json(res, 502, { error: "confirm_failed" }); return; }
  json(res, 200, { status: "ok" });
}

/* ============================================================
   POST /api/password-reset/check-email — KAYITLI MI

   Kayıtsız adresle şifre sıfırlama akışına devam edilmemeli.

   Bu bir SAYIM ORACLE'ı: adres listesi taranarak kimlerin üye
   olduğu öğrenilebilir. Bu yüzden `resetLimiter` (dakikada 5)
   ve IP yasağı uygulanıyor; sınırsız tarama mümkün değil.
   ============================================================ */
export async function handleCheckEmail(
  req: IncomingMessage, res: ServerResponse, sb: SupabaseClient,
): Promise<void> {
  const g = await guard(req, res, resetLimiter);
  if (!g.ok) return;

  const body = await parse<{ email?: unknown }>(req, res);
  if (!body) return;
  if (!validEmail(body.email)) { json(res, 400, { error: "invalid_email" }); return; }

  const { ozet: ipHash, eski: ipEski } = await ipOzeti(sb, g.ip);
  /* sayım kâhini: adres başına saatte 30 sorgu (paylaşılan; IPv6'da /64 öneki başına) */
  const kovaOzeti = (await ipOzeti(sb, ipKovasi(g.ip))).ozet;
  if (!(await ortakSinir(sb, res, "eposta-sorgu", kovaOzeti, 30, 3600))) return;

  const { data, error } = await sb.rpc("email_registered", {
    p_email: body.email,
    p_ip_hash: ipHash,
  }).setHeader("x-kb-ip-eski", ipEski);

  if (error) { json(res, 502, { error: "db_error" }); return; }
  json(res, 200, { status: "ok", registered: data === true });
}

/* ============================================================
   POST /api/password-reset/verify — KOD DOĞRULAMA
   
   Kod BURADA kontrol edilir. Doğruysa tek kullanımlık bilet
   döner ve kullanıcı şifre adımına geçer. Yanlışsa geçemez.
   Eskiden kod ancak şifre yazıldıktan sonra kontrol ediliyordu.
   ============================================================ */
export async function handleResetVerify(
  req: IncomingMessage, res: ServerResponse, sb: SupabaseClient,
): Promise<void> {
  const g = await guard(req, res, resetLimiter);
  if (!g.ok) return;

  const body = await parse<{ email?: unknown; code?: unknown }>(req, res);
  if (!body) return;

  if (!validEmail(body.email)) { json(res, 400, { error: "invalid_email" }); return; }
  if (!epostaSiniri(res, body.email)) return;
  if (typeof body.code !== "string" || !/^\d{6}$/.test(body.code.trim())) {
    json(res, 400, { error: "invalid_code" });
    return;
  }

  if (!(await ortakSinir(sb, res, "sifre-dogrula", epostaAnahtari(body.email), 10, 600))) return;
  const { ozet: ipHash, eski: ipEski } = await ipOzeti(sb, g.ip);

  const { data: ticket, error } = await sb.rpc("check_password_reset", {
    p_email: body.email,
    p_code: body.code.trim(),
    p_ip_hash: ipHash,
  }).setHeader("x-kb-ip-eski", ipEski);

  if (error) { json(res, 502, { error: "db_error" }); return; }
  if (!ticket) { json(res, 400, { error: "invalid_code" }); return; }

  json(res, 200, { status: "ok", ticket });
}

/* ============================================================
   POST /api/password-reset/confirm
   ============================================================ */
export async function handleResetConfirm(
  req: IncomingMessage, res: ServerResponse, sb: SupabaseClient,
): Promise<void> {
  const g = await guard(req, res, resetLimiter);
  if (!g.ok) return;

  const body = await parse<{ email?: unknown; ticket?: unknown; password?: unknown }>(req, res);
  if (!body) return;

  if (!validEmail(body.email)) { json(res, 400, { error: "invalid_email" }); return; }
  if (!epostaSiniri(res, body.email)) return;
  if (typeof body.ticket !== "string" || body.ticket.length < 32) {
    json(res, 400, { error: "invalid_ticket" });
    return;
  }
  if (typeof body.password !== "string" || body.password.length < 8 || body.password.length > 200) {
    json(res, 400, { error: "weak_password" });
    return;
  }

  // Bilet kod doğrulandığında verilmişti; kod burada tekrar sorulmaz
  const { data: userId, error } = await sb.rpc("finish_password_reset", {
    p_email: body.email,
    p_ticket: body.ticket,
  });

  if (error) { json(res, 502, { error: "db_error" }); return; }
  if (!userId) { json(res, 400, { error: "invalid_or_expired" }); return; }

  /**
   * Şifre Supabase Admin API ile değiştirilir.
   *
   * `auth.users` tablosuna doğrudan yazmak Supabase'in şifreleme
   * ve oturum mantığını atlar; kullanıcı bir daha giriş yapamaz.
   * Bu yüzden resmi API kullanılıyor.
   *
   * Bu işlem service_role gerektiriyor — ve service_role yalnızca
   * bu serviste var. Şifre sıfırlamanın burada olmasının sebebi
   * budur.
   */
  const { error: updErr } = await sb.auth.admin.updateUserById(
    String(userId),
    { password: body.password },
  );

  if (updErr) { logla("update", updErr); json(res, 502, { error: "update_failed" }); return; }

  /*
   * ⚠ AÇIK OTURUMLAR KAPANIYOR (yama 276).
   *   Parola değişti ama eski oturumlar yaşıyordu: başkasının
   *   e-postasıyla açılmış hesabı asıl sahibi şifre sıfırlayarak
   *   geri aldığında, hesabı açan kişi oturumda kalıyordu.
   *   Parola zaten değişti; kapatma başarısız olursa okura hata
   *   gösterilmiyor, servis loguna yazılıyor.
   */
  const { data: kapanan, error: oturumHata } = await sb.rpc("oturumlari_kapat", {
    p_uid: String(userId),
  });
  if (oturumHata || (typeof kapanan === "number" && kapanan < 0)) {
    logla("oturum-kapat", oturumHata ?? new Error("kimlik tablolarına yetki yok"));
  }
  json(res, 200, { status: "ok" });
}

/* ══════════════════════════════════════════════════════════════
   POST /api/auth/delete-user — HESABI GERÇEKTEN SİL

   ┌─ KULLANICI SİLİNMİŞ GÖRÜNÜP SİLİNMİYORDU ⚠️ ──────────────┐
   │ Panel `admin_delete_user` RPC'sini çağırıyordu. O fonksiyon│
   │ profili ve tüm içeriği siliyor ama `auth.users` satırına   │
   │ KASITLI olarak dokunmuyor — SQL'den silmek Supabase'in     │
   │ oturum ve token mantığını bozar.                            │
   │                                                              │
   │ Fonksiyonun yorumunda "panel bunu auth.admin.deleteUser()  │
   │ ile yapıyor" yazıyordu ama O ÇAĞRI HİÇBİR YERDE YOKTU.     │
   │ Sonuç:                                                       │
   │   • Auth kaydı duruyor, kullanıcı giriş denemesi yapabiliyor│
   │   • Profili silindiği için giriş sonrası hata alıyor       │
   │   • Aynı e-posta ile yeniden kayıt olunamıyor ("zaten var")│
   │                                                              │
   │ Silme `service_role` gerektiriyor ve o anahtar YALNIZCA bu │
   │ serviste var — şifre sıfırlama da bu yüzden burada.        │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */
export async function handleDeleteUser(
  req: IncomingMessage,
  res: ServerResponse,
  sb: SupabaseClient,
): Promise<void> {
  const g = await guard(req, res, resetLimiter, { yalnizPanel: true });
  if (!g.ok) return;

  const body = await parse<{ user_id?: string }>(req, res);
  if (body === null) return;
  const id = String(body?.user_id ?? "").trim();

  /* UUID biçimi — rastgele metinle Admin API'yi yormayalım */
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    json(res, 400, { error: "invalid_user_id" });
    return;
  }

  /*
   * ⚠ PROFİL ZATEN SİLİNMİŞ OLMALI.
   *
   * Bu uç yalnızca auth kaydını temizliyor; içerik silme işini
   * ┌─ PROFİL SİLİNMİYOR, ANONİMLEŞTİRİLİYOR ⚠️ ─────────────────┐
   * │ Önce "profil satırı hâlâ varsa panel sırayı bozmuştur"    │
   * │ varsayılıyordu ve 409 dönülüyordu. Oysa                    │
   * │ `admin_delete_user` satırı SİLMİYOR: haber ve yorumlardaki│
   * │ yazar bağı kopmasın diye anonimleştirip                    │
   * │ `is_active = false` yapıyor.                                │
   * │                                                              │
   * │ Sonuç: denetim her zaman 409 döndürüyor, auth kaydı hiç   │
   * │ silinmiyordu. Yönetici sildiğini sanıyor, kullanıcı       │
   * │ Supabase'de duruyordu.                                       │
   * │                                                              │
   * │ Doğru denetim `is_active` alanına bakmak.                  │
   * └──────────────────────────────────────────────────────────────┘
   */
  const { data: profil } = await sb
    .from("profiles").select("id, is_active").eq("id", id).maybeSingle();

  /*
   * ⚠ PROFİL YOKSA DA DEVAM.
   * Eski kayıtlarda profil hiç oluşmamış olabilir; auth kaydını
   * silmemek için sebep değil.
   */
  if (profil && profil.is_active !== false) {
    json(res, 409, { error: "profile_still_active" });
    return;
  }

  /*
   * ⚠ KURUCU SİLİNMİYOR (yama 276 · bölüm 25). Bu uç servis
   *   anahtarıyla çalışıyor ve veritabanındaki kurucu korumasının
   *   dışında kalıyor (oturumsuz). Kurucu sorulamıyorsa da
   *   silinmiyor: belirsizlikte geri dönülmez işlem yapılmaz.
   */
  const { data: kurucu, error: kurucuHata } = await sb.rpc("kurucu_id");
  if (kurucuHata && !/could not find|does not exist|PGRST202/i.test(kurucuHata.message + (kurucuHata.code ?? ""))) {
    logla("delete-kurucu", kurucuHata);
    json(res, 503, { error: "founder_check_failed" });
    return;
  }
  if (typeof kurucu === "string" && kurucu.toLowerCase() === id.toLowerCase()) {
    json(res, 403, { error: "founder_protected" });
    return;
  }

  const { error } = await sb.auth.admin.deleteUser(id);

  if (error) {
    /*
     * Auth kaydı zaten yoksa bu bir hata değil: işin sonucu
     * istenen durumla aynı. Panel gereksiz hata göstermesin.
     */
    if (/not found/i.test(error.message)) {
      json(res, 200, { status: "ok", zaten_yoktu: true });
      return;
    }
    logla("delete", error);
    json(res, 502, { error: "delete_failed" });
    return;
  }

  json(res, 200, { status: "ok" });
}

/* ══════════════════════════════════════════════════════════════
   POST /api/auth/admin-update — YÖNETİCİ ŞİFRE / GİRİŞ E-POSTASI BELİRLER (46)

   Panel, yetkili yöneticinin oturumuyla veritabanından tek kullanımlık
   bilet alır (`admin_kimlik_bileti`: yetki, kurucu ve kendi hesabı
   denetimi, 2 dakika). Bu uç bileti `kimlik_bileti_al` ile BİR KEZ
   tüketir; hangi hesap ve hangi işlem olduğu biletten gelir, istekten
   değil: panel anahtarı ele geçse bile bilet olmadan hesap değişmez.
   Sonuç `kimlik_bileti_bitir` ile yazılır (denetim kaydı, e-posta
   değiştiyse doğrulama durumu).
   ══════════════════════════════════════════════════════════════ */
export async function handleAdminUpdate(
  req: IncomingMessage, res: ServerResponse, sb: SupabaseClient,
): Promise<void> {
  const g = await guard(req, res, resetLimiter, { yalnizPanel: true });
  if (!g.ok) return;

  const body = await parse<{ ticket?: unknown; password?: unknown }>(req, res);
  if (body === null) return;
  const bilet = typeof body.ticket === "string" ? body.ticket.trim() : "";
  if (!/^[0-9a-f]{64}$/.test(bilet)) { json(res, 400, { error: "invalid_ticket" }); return; }

  const { data, error } = await sb.rpc("kimlik_bileti_al", { p_bilet: bilet });
  if (error) {
    if (fonksiyonYok(error)) { json(res, 501, { error: "not_supported" }); return; }
    logla("admin-update-al", error);
    json(res, 502, { error: "db_error" });
    return;
  }
  const b = (data && typeof data === "object" ? data : null) as
    { user_id?: unknown; islem?: unknown; eposta?: unknown; oturum_kapat?: unknown } | null;
  const uid = typeof b?.user_id === "string" ? b.user_id : "";
  if (!b || !/^[0-9a-f-]{36}$/i.test(uid)) { json(res, 400, { error: "invalid_or_expired" }); return; }

  const bitir = async (ok: boolean) => {
    const { error: e } = await sb.rpc("kimlik_bileti_bitir", { p_bilet: bilet, p_basarili: ok });
    if (e) logla("admin-update-bitir", e);
  };

  if (b.islem === "parola") {
    const parola = typeof body.password === "string" ? body.password : "";
    if (parola.length < 10 || parola.length > 200) {
      await bitir(false);
      json(res, 400, { error: "weak_password" });
      return;
    }
    const { error: e } = await sb.auth.admin.updateUserById(uid, { password: parola });
    if (e) { logla("admin-update-parola", e); await bitir(false); json(res, 502, { error: "update_failed" }); return; }
  } else if (b.islem === "eposta") {
    const eposta = typeof b.eposta === "string" ? b.eposta : "";
    if (!validEmail(eposta)) { await bitir(false); json(res, 400, { error: "invalid_email" }); return; }
    const { error: e } = await sb.auth.admin.updateUserById(uid, { email: eposta, email_confirm: true });
    if (e) {
      await bitir(false);
      if (/already|exists|registered/i.test(e.message ?? "")) { json(res, 409, { error: "email_exists" }); return; }
      logla("admin-update-eposta", e);
      json(res, 502, { error: "update_failed" });
      return;
    }
  } else {
    await bitir(false);
    json(res, 400, { error: "invalid_ticket" });
    return;
  }

  await bitir(true);
  /* parola ya da giriş adresi değişti: istenmişse açık oturumlar kapanır (kapatılamazsa yalnız loga yazılır) */
  if (b.oturum_kapat === true) {
    const { data: n, error: e } = await sb.rpc("oturumlari_kapat", { p_uid: uid });
    if (e || (typeof n === "number" && n < 0)) logla("admin-update-oturum", e ?? new Error("kimlik tablolarına yetki yok"));
  }
  json(res, 200, { status: "ok" });
}

/* ══════════════════════════════════════════════════════════════
   E-POSTA KODUYLA GİRİŞ (yama 295)

   POST /api/auth/login-code/request  {email}
     Kayıtlı ETKİN OKURSA 6 haneli kod gider (şifre sıfırlamayla aynı
     kuyruk ve güvence). Yanıt her durumda aynı: adres sızdırılmaz.
   POST /api/auth/login-code/verify   {email, code}
     Kod doğruysa Supabase'den tek kullanımlık giriş jetonu alınır
     (`auth.admin.generateLink({ type: "magiclink" })` → hashed_token)
     ve istemciye verilir; istemci `verifyOtp({ token_hash, type })` ile
     oturumu açar. Bağlantı e-postayla GİTMEZ (generateLink göndermez).

   ┌─ SUNUCUDA SINANMALI ⚠️ ───────────────────────────────────────┐
   │ Kod üretme/doğrulama veritabanında sınandı (S158). Jeton alma │
   │ ve oturum açma Supabase Auth ister; bu ortamda yok. Kurulumda │
   │ KURULUM.md › "Kodla giriş" adımlarıyla bir kez denenmeli.     │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */
const girisIstekLimiter = new RateLimiter(5, 60_000);
const girisDogrulaLimiter = new RateLimiter(10, 60_000);

function fonksiyonYok(error: { code?: string; message?: string } | null): boolean {
  return Boolean(error) && (error!.code === "PGRST202" || error!.code === "42883"
    || /could not find the function/i.test(error!.message ?? ""));
}

export async function handleLoginCodeRequest(
  req: IncomingMessage, res: ServerResponse, sb: SupabaseClient, sender: Sender,
): Promise<void> {
  const g = await guard(req, res, girisIstekLimiter);
  if (!g.ok) return;
  const body = await parse<{ email?: unknown }>(req, res);
  if (!body) return;
  if (!validEmail(body.email)) { json(res, 400, { error: "invalid_email" }); return; }
  if (!epostaSiniri(res, body.email)) return;

  if (!(await ortakSinir(sb, res, "giris-kod-istek", epostaAnahtari(body.email), 10, 600))) return;
  const { ozet: ipHash, eski: ipEski } = await ipOzeti(sb, g.ip);
  const { data, error } = await sb.rpc("giris_kodu_olustur", { p_email: body.email, p_ip_hash: ipHash })
    .setHeader("x-kb-ip-eski", ipEski);
  if (error) {
    if (fonksiyonYok(error)) { json(res, 501, { error: "not_supported" }); return; }
    logla("login-code", error);
    json(res, 502, { error: "db_error" });
    return;
  }
  const row = Array.isArray(data) ? data[0] : null;
  if (row && (await sender.enabled())) {
    const dil = typeof row.locale === "string" && row.locale ? row.locale : "tr";
    const yuk = { code: row.code, name: row.name };
    try {
      await sender.kuyrukla({ template: "login_code", to: row.email, toName: row.name ?? null, payload: yuk, locale: dil });
    } catch (err) {
      sender.onError?.(err, row.email, "login_code");
    }
  }
  json(res, 200, { status: "ok" });
}

export async function handleLoginCodeVerify(
  req: IncomingMessage, res: ServerResponse, sb: SupabaseClient,
): Promise<void> {
  const g = await guard(req, res, girisDogrulaLimiter);
  if (!g.ok) return;
  const body = await parse<{ email?: unknown; code?: unknown }>(req, res);
  if (!body) return;
  if (!validEmail(body.email)) { json(res, 400, { error: "invalid_email" }); return; }
  if (typeof body.code !== "string" || !/^\d{6}$/.test(body.code.trim())) {
    json(res, 400, { error: "invalid_code" });
    return;
  }
  const eposta = body.email.trim().toLowerCase();
  if (!epostaSiniri(res, eposta)) return;
  if (!(await ortakSinir(sb, res, "giris-kod-dogrula", epostaAnahtari(eposta), 10, 600))) return;
  const { ozet: ipHash, eski: ipEski } = await ipOzeti(sb, g.ip);
  const { data: userId, error } = await sb.rpc("giris_kodu_dogrula", {
    p_email: eposta, p_code: body.code.trim(), p_ip_hash: ipHash,
  }).setHeader("x-kb-ip-eski", ipEski);
  if (error) {
    if (fonksiyonYok(error)) { json(res, 501, { error: "not_supported" }); return; }
    logla("login-code-verify", error);
    json(res, 502, { error: "db_error" });
    return;
  }
  if (!userId) { json(res, 400, { error: "invalid_code" }); return; }

  /*
   * Tek kullanımlık jeton. ⚠ Bağlantının kullanıcısı kodu doğrulanan hesap
   * olmalı: değilse (e-posta bu arada değişti) jeton verilmez.
   */
  const { data: link, error: linkErr } = await sb.auth.admin.generateLink({ type: "magiclink", email: eposta });
  const ozellik = link?.properties;
  if (linkErr || !ozellik?.hashed_token) {
    logla("login-code-link", linkErr instanceof Error ? linkErr
      : new Error(String((linkErr as { message?: unknown } | null)?.message ?? "hashed_token yok")));
    json(res, 502, { error: "link_failed" });
    return;
  }
  if (link.user?.id && String(link.user.id) !== String(userId)) {
    logla("login-code-link", new Error("bağlantının kullanıcısı kodla eşleşmiyor"));
    json(res, 502, { error: "link_failed" });
    return;
  }
  json(res, 200, {
    status: "ok",
    token_hash: ozellik.hashed_token,
    type: typeof ozellik.verification_type === "string" && ozellik.verification_type ? ozellik.verification_type : "magiclink",
  });
}
