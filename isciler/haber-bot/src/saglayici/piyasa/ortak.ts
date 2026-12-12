/**
 * Piyasa sağlayıcıları için ortak JSON isteği (yama 278).
 */
import { BotError } from "../../lib/errors.js";
import type { RateLimiter } from "../../lib/rate-limit.js";
import { sleep } from "../../lib/rate-limit.js";
import { guvenliAdres } from "../guvenli-adres.js";
import { metinOku, zamanliFetch } from "../http.js";

export interface JsonIstegi {
  taban: string;
  yol: string;
  basliklar: Record<string, string>;
  kisici: RateLimiter;
  kisiciAnahtari: string;
  aralikMs: number;
  signal?: AbortSignal;
  fetchFn?: typeof fetch;
  zamanAsimiMs?: number;
}

/**
 * Bir deneme yeniden (429 / 5xx / ağ). 401/403 kalıcı.
 * 404 → null (uç yok ya da veri yok).
 */
export async function jsonGetir<T>(i: JsonIstegi): Promise<T | null> {
  /* ⚠ adres panelden geliyor: özel ağa çözülen alan adına istek yok */
  const adres = await guvenliAdres(`${i.taban.replace(/\/+$/, "")}${i.yol}`);
  for (let deneme = 0; deneme < 2; deneme++) {
    await i.kisici.acquire(i.kisiciAnahtari, i.aralikMs, i.signal);
    const res = await zamanliFetch(adres.toString(), {
      method: "GET",
      headers: { Accept: "application/json", ...i.basliklar },
      redirect: "error",
    }, i.zamanAsimiMs ?? 15_000, i.signal, "feed_fetch", i.fetchFn ?? globalThis.fetch);
    if (res.ok) {
      const metin = await metinOku(res, 16 * 1024 * 1024);
      try { return JSON.parse(metin) as T; } catch {
        throw new BotError("Sağlayıcı JSON döndürmedi", { kind: "feed_parse", retryable: false, code: "JSON" });
      }
    }
    await res.body?.cancel().catch(() => {});
    if (res.status === 404) return null;
    if (res.status === 401 || res.status === 403) {
      throw new BotError(`Anahtar geçersiz ya da yetkisiz (${res.status})`, {
        kind: "feed_fetch", retryable: false, critical: true, code: `HTTP_${res.status}`,
      });
    }
    const gecici = res.status === 429 || res.status >= 500;
    if (!gecici || deneme === 1) {
      throw new BotError(`Sağlayıcı ${res.status} döndürdü`, {
        kind: "feed_fetch", retryable: gecici, code: `HTTP_${res.status}`,
      });
    }
    const ra = Number(res.headers.get("retry-after"));
    await sleep(Number.isFinite(ra) && ra > 0 ? Math.min(ra, 10) * 1000 : 1500);
  }
  return null;
}
