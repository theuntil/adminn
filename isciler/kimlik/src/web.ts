/**
 * WEB SİTESİ BAĞLANTISI (30m · YAMA 311)
 *
 * Web konteynerinde ortam değişkeni yok. Site ilk açıldığında panelden
 * alınan bağlantı koduyla buraya (iç ağ, http://kuzeybati-kimlik:8081)
 * bağlanıyor ve ayarlarını dakikada bir buradan alıyor.
 *
 *   POST /web/v1/eslestir      { kod, sir_ozet, adres, surum }      → { ok, istemci }
 *                              (eski kurulum: kod yerine x-api-key = eski MAIL_API_KEY)
 *   POST /web/v1/yapilandirma  x-api-key: kbw1.<istemci>.<sır>      → ayar paketi
 *   POST /web/v1/tasima        x-api-key: kbw1.…                    → sitenin eski ortamındaki
 *                              skor/eczane anahtarlarını panele (yalnız boş yere) taşır
 *
 * ┌─ ARAYAN KİM ⚠️ ──────────────────────────────────────────────────┐
 * │ x-api-key üç biçimden biri olabilir:                             │
 * │   • panel: açılış başına iç sır (süreç yöneticisi verir)         │
 * │   • site : kbw1.<istemci>.<sır> — veritabanında sırrın özeti;    │
 * │            panelden kesilince en çok 30 sn içinde reddedilir     │
 * │   • eski : MAIL_API_KEY (yalnız ortamda hâlâ duruyorsa; geçiş)   │
 * │ Sitenin sırrı sitede üretiliyor; buraya eşleşmede yalnız özeti,   │
 * │ sonra isteklerde kendisi geliyor (iç ağ).                        │
 * └──────────────────────────────────────────────────────────────────┘
 */
import { createHash } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { isIP } from "node:net";
import type { SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env.js";
import { RateLimiter, readBody, safeKeyMatch, yerelAdres } from "./security.js";

export type Arayan = { tur: "panel" } | { tur: "eski" } | { tur: "web"; id: string };

/**
 * Veritabanı o an yanıt vermedi: anahtar ne doğru ne yanlış sayılabilir.
 *
 * ┌─ 401 DEĞİL, 503 ⚠️ ────────────────────────────────────────────┐
 * │ Site art arda 401 alınca bağlantısının panelden kesildiğine     │
 * │ hükmediyor ve kurulum ekranına dönüyor. Geçici bir veritabanı   │
 * │ hatasını 401 diye bildirmek siteyi boş yere kapatırdı.          │
 * └────────────────────────────────────────────────────────────────┘
 */
export class GeciciHata extends Error {
  constructor() { super("dogrulama_gecici_hata"); this.name = "GeciciHata"; }
}

const WEB_ANAHTARI = /^kbw1\.([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.([A-Za-z0-9_-]{43})$/;
const sha256 = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

const onbellek = new Map<string, { ok: boolean; bitis: number }>();
let sb: SupabaseClient | null = null;
let simdi = () => Date.now();

export function webBagla(istemci: SupabaseClient, saat?: () => number): void {
  sb = istemci;
  if (saat) simdi = saat;
}

/** Sınavlar için */
export function _webSifirla(): void { onbellek.clear(); }

/**
 * x-api-key'in sahibi. Sitenin anahtarı veritabanında doğrulanıyor
 * (30 sn olumlu, 10 sn olumsuz önbellek). Geçici veritabanı hatası
 * önbelleğe yazılmıyor; `GeciciHata` fırlatılıyor (çağıran 503 döner).
 */
export async function arayanBul(
  anahtar: unknown, ip: string, surum?: string | null, soket?: string,
): Promise<Arayan | null> {
  if (typeof anahtar !== "string" || !anahtar || anahtar.length > 300) return null;
  /*
   * 32 (G-08): panelin iç sırrı YALNIZ YEREL BAĞLANTIDAN geçer — panel bu servisi aynı konteynerde
   * 127.0.0.1 üzerinden çağırır. Paylaşılan ağdaki başka bir konteyner sırrı ele geçirse bile kullanamaz.
   * Bağlantı adresi verilmeyen çağrıda panel anahtarı reddedilir (kapalı geçer).
   */
  if (env.icSirri && safeKeyMatch(anahtar, env.icSirri)) return yerelAdres(soket) ? { tur: "panel" } : null;
  const m = WEB_ANAHTARI.exec(anahtar);
  if (m && m[1] && m[2]) {
    const id = m[1];
    const iz = sha256(anahtar);
    const c = onbellek.get(iz);
    if (c && c.bitis > simdi()) return c.ok ? { tur: "web", id } : null;
    if (!sb) throw new GeciciHata();
    let sonuc: { data: unknown; error: unknown };
    try {
      sonuc = await sb.rpc("kb_web_istemci_dogrula", {
        p_id: id, p_sir_ozet: sha256(m[2]), p_ip: ip.slice(0, 64), p_surum: surum ? surum.slice(0, 60) : null,
      });
    } catch {
      throw new GeciciHata();
    }
    const { data, error } = sonuc;
    if (error) throw new GeciciHata();
    const ok = data === true;
    if (onbellek.size > 500) onbellek.clear();
    onbellek.set(iz, { ok, bitis: simdi() + (ok ? 30_000 : 10_000) });
    return ok ? { tur: "web", id } : null;
  }
  if (env.apiKey && safeKeyMatch(anahtar, env.apiKey)) return { tur: "eski" };
  return null;
}

/* ── uçlar ─────────────────────────────────────────────────────── */

const eslesmeLimiter = new RateLimiter(10, 10 * 60_000);
const paketLimiter = new RateLimiter(120, 60_000);

function json(res: ServerResponse, status: number, body: unknown): void {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(text),
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  });
  res.end(text);
}

function soketIp(req: IncomingMessage): string {
  const ip = req.socket.remoteAddress ?? "";
  return isIP(ip.replace(/^::ffff:/, "")) ? ip.replace(/^::ffff:/, "") : "bilinmiyor";
}

function izinli(req: IncomingMessage, res: ServerResponse): string | null {
  const ip = soketIp(req);
  if (env.apiAllowIps.length && !env.apiAllowIps.includes(ip)) {
    json(res, 403, { error: "forbidden" });
    return null;
  }
  return ip;
}

async function govde(req: IncomingMessage): Promise<Record<string, unknown>> {
  const raw = await readBody(req, 16 * 1024);  /* yanıt nesnesi yok: aşımda akış kesilir, çağıran 413/400 yazar */
  const j = JSON.parse(raw || "{}") as unknown;
  return j && typeof j === "object" && !Array.isArray(j) ? (j as Record<string, unknown>) : {};
}

/** Botun iç köprüsü (yalnız 127.0.0.1; açılış başına sır) */
async function kopru(islem: "web-paketi" | "web-tasima", veri: unknown): Promise<{ ok: boolean; durum: number; govde: unknown }> {
  if (!env.kopruUrl || !env.kopruSirri) return { ok: false, durum: 503, govde: { error: "kopru_yok" } };
  try {
    const r = await fetch(`${env.kopruUrl}/ic/v1/${islem}`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-kb-kopru": env.kopruSirri },
      body: JSON.stringify(veri ?? {}),
      signal: AbortSignal.timeout(20_000),
    });
    return { ok: r.ok, durum: r.status, govde: await r.json().catch(() => null) };
  } catch {
    return { ok: false, durum: 503, govde: { error: "bot_yanit_vermedi" } };
  }
}

let paketOnbellek: { veri: unknown; bitis: number } | null = null;

/** arayanBul; geçici hata olursa 503 yazar ve `undefined` döner */
async function arayanBulYanitla(req: IncomingMessage, res: ServerResponse, ip: string, surum?: string | null): Promise<Arayan | null | undefined> {
  try {
    return await arayanBul(req.headers["x-api-key"], ip, surum, req.socket.remoteAddress ?? "");
  } catch (e) {
    if (e instanceof GeciciHata) {
      res.setHeader("Retry-After", "15");
      json(res, 503, { error: "gecici" });
      return undefined;
    }
    throw e;
  }
}

export async function handleEslestir(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== "POST") return json(res, 405, { error: "method_not_allowed" });
  const ip = izinli(req, res);
  if (!ip) return;
  const r = eslesmeLimiter.check(ip);
  if (!r.ok) {
    res.setHeader("Retry-After", String(r.retryAfter));
    return json(res, 429, { error: "rate_limited", retry_after: r.retryAfter });
  }
  if (!sb) return json(res, 503, { error: "not_ready" });
  let g: Record<string, unknown>;
  try { g = await govde(req); } catch { return json(res, 400, { error: "bad_request" }); }
  const ozet = typeof g.sir_ozet === "string" ? g.sir_ozet : "";
  if (!/^[0-9a-f]{64}$/.test(ozet)) return json(res, 400, { error: "bad_request" });
  const adres = typeof g.adres === "string" ? g.adres.slice(0, 200) : null;
  const surum = typeof g.surum === "string" ? g.surum.slice(0, 60) : null;

  /* eski kurulum: site ile yönetim aynı eski MAIL_API_KEY'i taşıyorsa kodsuz */
  if (typeof g.kod !== "string" || !g.kod.trim()) {
    const a = await arayanBulYanitla(req, res, ip);
    if (a === undefined) return;
    if (a?.tur !== "eski") return json(res, 401, { error: "unauthorized" });
    const { data, error } = await sb.rpc("kb_web_istemci_ekle_eski", { p_sir_ozet: ozet, p_adres: adres, p_surum: surum, p_ip: ip });
    if (error) return json(res, error.code === "54000" ? 429 : 400, { error: "eslesme_olmadi" });
    console.log(`[web] site eski anahtarla bağlandı (${adres ?? "adres yok"})`);
    return json(res, 200, data);
  }
  if (g.kod.length > 64) return json(res, 400, { error: "bad_request" });
  const { data, error } = await sb.rpc("kb_web_eslesme_tamamla", {
    p_kod: g.kod, p_sir_ozet: ozet, p_adres: adres, p_surum: surum, p_ip: ip,
  });
  if (error) return json(res, 400, { error: "eslesme_olmadi" });
  const d = (data ?? {}) as { ok?: boolean; sebep?: string; istemci?: string };
  if (!d.ok) return json(res, 403, { ok: false, sebep: d.sebep === "kod_yanlis" ? "kod_yanlis" : "kod_yok" });
  console.log(`[web] site bağlantı koduyla bağlandı (${adres ?? "adres yok"})`);
  return json(res, 200, { ok: true, istemci: d.istemci });
}

export async function handleYapilandirma(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== "POST" && req.method !== "GET") return json(res, 405, { error: "method_not_allowed" });
  const ip = izinli(req, res);
  if (!ip) return;
  const surumHam = req.headers["x-kb-surum"];
  const a = await arayanBulYanitla(req, res, ip, typeof surumHam === "string" ? surumHam : null);
  if (a === undefined) return;
  if (a?.tur !== "web") return json(res, 401, { error: "unauthorized" });
  const r = paketLimiter.check(a.id);
  if (!r.ok) return json(res, 429, { error: "rate_limited", retry_after: r.retryAfter });
  if (paketOnbellek && paketOnbellek.bitis > simdi()) return json(res, 200, paketOnbellek.veri);
  const k = await kopru("web-paketi", {});
  if (!k.ok) return json(res, 503, { error: "paket_alinamadi" });
  paketOnbellek = { veri: k.govde, bitis: simdi() + 15_000 };
  return json(res, 200, k.govde);
}

export async function handleWebTasima(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== "POST") return json(res, 405, { error: "method_not_allowed" });
  const ip = izinli(req, res);
  if (!ip) return;
  const a = await arayanBulYanitla(req, res, ip);
  if (a === undefined) return;
  if (a?.tur !== "web") return json(res, 401, { error: "unauthorized" });
  let g: Record<string, unknown>;
  try { g = await govde(req); } catch { return json(res, 400, { error: "bad_request" }); }
  const k = await kopru("web-tasima", g);
  paketOnbellek = null;
  return json(res, k.ok ? 200 : 503, k.ok ? k.govde : { error: "tasinamadi" });
}
