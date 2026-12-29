/**
 * KUYRUK SINAMASI (yama 281 · 317l)
 *
 * /api/send, şifre sıfırlama ve giriş kodu postası YALNIZ kuyruğa yazılır (gönderimi bot yapar;
 * tek sağlayıcı: kendi posta sunucumuz). Bu serviste doğrudan gönderim yolu yok.
 * Ağ ve veritabanı yok: sahte istek/yanıt ve sahte gönderici.
 *
 *   npm test
 */
process.env.SUPABASE_URL ??= "http://yerel.test";
process.env.SUPABASE_SERVICE_ROLE_KEY ??= "sinav";
process.env.MAIL_API_KEY = "sinav-anahtari";

import { EventEmitter } from "node:events";
import type { IncomingMessage, ServerResponse } from "node:http";

let gecti = 0;
let kaldi = 0;
function check(ad: string, ok: boolean, ek?: unknown) {
  if (ok) { gecti++; console.log(`  ok   ${ad}`); }
  else { kaldi++; console.log(`  HATA ${ad}`, ek ?? ""); }
}

function istek(govde: unknown, anahtar = "sinav-anahtari"): IncomingMessage {
  const e = new EventEmitter() as unknown as IncomingMessage & EventEmitter;
  Object.assign(e, {
    method: "POST",
    headers: { "x-api-key": anahtar, "content-type": "application/json" },
    socket: { remoteAddress: "127.0.0.1" },
  });
  setImmediate(() => {
    e.emit("data", Buffer.from(JSON.stringify(govde)));
    e.emit("end");
  });
  return e;
}

function yanit(): ServerResponse & { durum: number; govde: () => Record<string, unknown>; bitti: Promise<void> } {
  let coz: () => void = () => {};
  const bitti = new Promise<void>((r) => { coz = r; });
  let metin = "";
  const r = {
    durum: 0,
    statusCode: 200,
    bitti,
    setHeader() { return r; },
    writeHead(s: number) { r.durum = s; return r; },
    end(t?: string) { metin = t ?? ""; coz(); return r; },
    govde: () => (metin ? JSON.parse(metin) as Record<string, unknown> : {}),
  };
  return r as unknown as ServerResponse & { durum: number; govde: () => Record<string, unknown>; bitti: Promise<void> };
}

const { handleSend, handleResetRequest, handleLoginCodeRequest, handleLoginCodeVerify } = await import("./api.js");

/*
 * 32: sahte istemci gerçeği gibi davranır — rpc() başlık eklenebilen bir sorgu döndürür (x-kb-ip-eski).
 * Paylaşılan hız sınırı (kb_hiz_siniri: geçer) ve IP biberi (kb_ip_biber_al: eski veritabanı) ayrı yanıtlanır;
 * sınanan işlevin çağrıları `cevap`a gider.
 */
type RpcCevap = { data: unknown; error: unknown };
const basliklar: Array<Record<string, string>> = [];
function rpcSahte(cevap: (ad: string, a: Record<string, unknown>) => Promise<RpcCevap>) {
  return (ad: string, a: Record<string, unknown> = {}) => {
    const p: Promise<RpcCevap> = ad === "kb_hiz_siniri" ? Promise.resolve({ data: 0, error: null })
      : ad === "kb_ip_biber_al" ? Promise.resolve({ data: null, error: { code: "PGRST202" } })
      : cevap(ad, a);
    const sorgu = Object.assign(p, {
      setHeader(n: string, v: string) { basliklar.push({ [n]: v }); return sorgu; },
    });
    return sorgu;
  };
}
type Sender = Parameters<typeof handleSend>[2];

function gonderici(acik: boolean, sonuc: boolean | Error = true) {
  const kayit = { kuyruga: [] as Array<Record<string, unknown>> };
  const s: Sender = {
    async enabled() { return acik; },
    async kuyrukla(g) {
      if (sonuc instanceof Error) throw sonuc;
      kayit.kuyruga.push(g as unknown as Record<string, unknown>);
      return sonuc;
    },
  };
  return { s, kayit };
}

console.log("\n/api/send");
{
  const { s, kayit } = gonderici(true);
  const r = yanit();
  await handleSend(istek({ template: "verify_email", to: "okur@ornek.com", to_name: "Okur", payload: { code: "123456" }, locale: "en" }), r, s);
  await r.bitti;
  check("kuyruğa yazıldı: 200 ve queued", r.durum === 200 && r.govde().status === "sent" && r.govde().queued === true, r.govde());
  const k = kayit.kuyruga[0] ?? {};
  check("kuyruğa şablon, alıcı, ad, dil ve iş yükü", k.template === "verify_email" && k.to === "okur@ornek.com"
    && k.toName === "Okur" && k.locale === "en" && (k.payload as Record<string, unknown>)?.code === "123456", k);
}
{
  const { s } = gonderici(true, false);
  const r = yanit();
  await handleSend(istek({ template: "welcome", to: "okur@ornek.com" }), r, s);
  await r.bitti;
  check("kuyruk almadıysa skipped (200)", r.durum === 200 && r.govde().status === "skipped", r.govde());
}
{
  const { s } = gonderici(true, new Error("db çöktü: ayrıntı"));
  const r = yanit();
  await handleSend(istek({ template: "welcome", to: "okur@ornek.com" }), r, s);
  await r.bitti;
  check("kuyruk hatası 502, ayrıntı sızmıyor", r.durum === 502 && r.govde().error === "send_failed"
    && !JSON.stringify(r.govde()).includes("ayrıntı"), r.govde());
}
{
  const { s, kayit } = gonderici(false);
  const r = yanit();
  await handleSend(istek({ template: "welcome", to: "okur@ornek.com" }), r, s);
  await r.bitti;
  check("posta panelden kapalı: 503, kuyruğa yazılmıyor", r.durum === 503 && r.govde().error === "mail_disabled" && kayit.kuyruga.length === 0, r.govde());
}
{
  const S = await import("./sablonlar.js");
  check("şablon listesi bottakiyle aynı (10 şablon)", S.BILINEN_SABLONLAR.length === 10 && S.BILINEN_SABLONLAR.includes("login_code")
    && S.BILINEN_SABLONLAR.includes("istatistik_raporu"));
}
{
  const { s, kayit } = gonderici(true);
  const r = yanit();
  await handleSend(istek({ template: "welcome", to: "okur@ornek.com" }, "yanlis"), r, s);
  await r.bitti;
  check("anahtarsız istek 401, kuyruğa yazılmıyor", r.durum === 401 && kayit.kuyruga.length === 0);
}
{
  const { s, kayit } = gonderici(true);
  const r = yanit();
  await handleSend(istek({ template: "bilinmeyen", to: "okur@ornek.com" }), r, s);
  await r.bitti;
  check("bilinmeyen şablon 400", r.durum === 400 && kayit.kuyruga.length === 0);
}

console.log("\n/api/password-reset/request");
{
  const { s, kayit } = gonderici(true);
  const sb = { rpc: rpcSahte(async () => ({ data: [{ email: "okur@ornek.com", name: "Okur", code: "654321", locale: "ru" }], error: null })) };
  const r = yanit();
  await handleResetRequest(istek({ email: "okur@ornek.com" }), r, sb as never, s);
  await r.bitti;
  const k = kayit.kuyruga[0] ?? {};
  check("şifre sıfırlama kuyruğa (hesabın dili)", r.durum === 200 && k.template === "password_reset"
    && k.locale === "ru" && (k.payload as Record<string, unknown>)?.code === "654321", k);
}
{
  const { s, kayit } = gonderici(true);
  const sb = { rpc: rpcSahte(async () => ({ data: [], error: null })) };
  const r = yanit();
  await handleResetRequest(istek({ email: "yok@ornek.com" }), r, sb as never, s);
  await r.bitti;
  check("kayıtsız adres: aynı yanıt, posta yok", r.durum === 200 && r.govde().status === "ok" && kayit.kuyruga.length === 0);
}

/* ── yama 295: e-posta koduyla giriş ─────────────────────────── */
console.log("\n/api/auth/login-code/request");
{
  const { s, kayit } = gonderici(true);
  const cagri: Array<Record<string, unknown>> = [];
  const sb = { rpc: rpcSahte(async (ad: string, a: Record<string, unknown>) => {
    cagri.push({ ad, ...a });
    return { data: [{ email: "okur@ornek.com", name: "Okur", code: "246810", locale: "en" }], error: null };
  }) };
  const r = yanit();
  await handleLoginCodeRequest(istek({ email: "Okur@Ornek.com" }), r, sb as never, s);
  await r.bitti;
  const k = kayit.kuyruga[0] ?? {};
  check("giriş kodu kuyruğa (login_code, hesabın dili)", r.durum === 200 && r.govde().status === "ok"
    && k.template === "login_code" && k.locale === "en" && (k.payload as Record<string, unknown>)?.code === "246810", k);
  check("veritabanına adres ve IP özeti (ham IP yok)", cagri[0]?.ad === "giris_kodu_olustur"
    && typeof cagri[0]?.p_ip_hash === "string" && !String(cagri[0]?.p_ip_hash).includes("127.0.0.1"), cagri[0]);
  check("yanıtta kod yok", !JSON.stringify(r.govde()).includes("246810"));
  /* 32 (G-02): eski biçimli yasaklar için geçiş özeti başlıkta (yalnız özet; ham IP yok) */
  check("geçiş başlığı x-kb-ip-eski (özet)", basliklar.some((b) => /^[0-9a-f]{32}$/.test(b["x-kb-ip-eski"] ?? "")), basliklar);
}
{
  const { s, kayit } = gonderici(true);
  const sb = { rpc: rpcSahte(async () => ({ data: [], error: null })) };
  const r = yanit();
  await handleLoginCodeRequest(istek({ email: "yok@ornek.com" }), r, sb as never, s);
  await r.bitti;
  check("kayıtsız ya da personel: aynı yanıt, posta yok", r.durum === 200 && r.govde().status === "ok" && kayit.kuyruga.length === 0);
}
{
  const { s } = gonderici(true);
  const sb = { rpc: rpcSahte(async () => ({ data: null, error: { code: "PGRST202", message: "Could not find the function" } })) };
  const r = yanit();
  await handleLoginCodeRequest(istek({ email: "okur@ornek.com" }), r, sb as never, s);
  await r.bitti;
  check("eski veritabanı: 501 not_supported", r.durum === 501 && r.govde().error === "not_supported", r.govde());
}

console.log("\n/api/auth/login-code/verify");
function dogrulamaSb(o: { kullanici?: string | null; linkKullanici?: string; linkHata?: boolean }) {
  const link: Array<Record<string, unknown>> = [];
  const sb = {
    rpc: rpcSahte(async () => ({ data: o.kullanici ?? null, error: null })),
    auth: { admin: { generateLink: async (a: Record<string, unknown>) => {
      link.push(a);
      if (o.linkHata) return { data: { user: null, properties: null }, error: { message: "auth kapalı: ayrıntı" } };
      return { data: { user: { id: o.linkKullanici ?? o.kullanici }, properties: {
        hashed_token: "h".repeat(56), verification_type: "magiclink", action_link: "https://x/verify?token=gizli",
      } }, error: null };
    } } },
  };
  return { sb, link };
}
{
  const { sb, link } = dogrulamaSb({ kullanici: "u-1" });
  const r = yanit();
  await handleLoginCodeVerify(istek({ email: "Okur@Ornek.com", code: "246810" }), r, sb as never);
  await r.bitti;
  check("doğru kod: jeton ve tür dönüyor", r.durum === 200 && r.govde().token_hash === "h".repeat(56) && r.govde().type === "magiclink", r.govde());
  check("bağlantı küçük harf adresle, magiclink", link[0]?.type === "magiclink" && link[0]?.email === "okur@ornek.com", link[0]);
  check("yanıtta bağlantı (action_link) yok", !JSON.stringify(r.govde()).includes("verify?token"));
}
{
  const { sb, link } = dogrulamaSb({ kullanici: null });
  const r = yanit();
  await handleLoginCodeVerify(istek({ email: "okur@ornek.com", code: "000000" }), r, sb as never);
  await r.bitti;
  check("yanlış kod: 400 invalid_code, jeton istenmiyor", r.durum === 400 && r.govde().error === "invalid_code" && link.length === 0);
}
{
  const { sb } = dogrulamaSb({ kullanici: "u-1" });
  const r = yanit();
  await handleLoginCodeVerify(istek({ email: "okur@ornek.com", code: "12a456" }), r, sb as never);
  await r.bitti;
  check("bozuk kod biçimi: 400", r.durum === 400 && r.govde().error === "invalid_code");
}
{
  const { sb } = dogrulamaSb({ kullanici: "u-1", linkKullanici: "u-2" });
  const r = yanit();
  await handleLoginCodeVerify(istek({ email: "okur@ornek.com", code: "246810" }), r, sb as never);
  await r.bitti;
  check("bağlantının kullanıcısı farklı: jeton verilmez", r.durum === 502 && !("token_hash" in r.govde()), r.govde());
}
{
  const { sb } = dogrulamaSb({ kullanici: "u-1", linkHata: true });
  const r = yanit();
  await handleLoginCodeVerify(istek({ email: "okur@ornek.com", code: "246810" }), r, sb as never);
  await r.bitti;
  check("Auth hatası: 502 link_failed, ayrıntı sızmıyor", r.durum === 502 && r.govde().error === "link_failed"
    && !JSON.stringify(r.govde()).includes("ayrıntı"), r.govde());
}

console.log(`\n========================================\nGEÇTİ: ${gecti}   KALDI: ${kaldi}`);
process.exit(kaldi ? 1 : 0);
