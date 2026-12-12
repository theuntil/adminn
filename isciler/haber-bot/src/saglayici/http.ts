/**
 * Sağlayıcılar için ortak HTTP yardımcıları (yama 278).
 */
import { BotError, classifyNetwork, type FailureKind } from "../lib/errors.js";

/** Zaman aşımlı fetch; dış iptal sinyalini de dinler */
export async function zamanliFetch(
  url: string,
  init: RequestInit,
  zamanAsimiMs: number,
  signal?: AbortSignal,
  kind: FailureKind = "feed_fetch",
  fetchFn: typeof fetch = globalThis.fetch,
): Promise<Response> {
  const ctrl = new AbortController();
  const zaman = setTimeout(() => ctrl.abort(), zamanAsimiMs);
  const iptal = () => ctrl.abort();
  signal?.addEventListener("abort", iptal, { once: true });
  try {
    return await fetchFn(url, { ...init, signal: ctrl.signal });
  } catch (e) {
    throw classifyNetwork(e, kind);
  } finally {
    clearTimeout(zaman);
    signal?.removeEventListener("abort", iptal);
  }
}

/** Gövdeyi sınırla okuyarak metne çevir (büyük yanıt belleği doldurmasın) */
export async function metinOku(res: Response, enFazla: number, kind: FailureKind = "feed_fetch"): Promise<string> {
  const beyan = Number(res.headers.get("content-length") ?? 0);
  if (beyan > enFazla) {
    await res.body?.cancel().catch(() => {});
    throw new BotError(`Yanıt çok büyük (${beyan} bayt)`, { kind, retryable: false, code: "TOO_LARGE" });
  }
  if (!res.body) return "";
  const okuyucu = res.body.getReader();
  const parcalar: Uint8Array[] = [];
  let toplam = 0;
  for (;;) {
    const { done, value } = await okuyucu.read();
    if (done) break;
    toplam += value.byteLength;
    if (toplam > enFazla) {
      await okuyucu.cancel().catch(() => {});
      throw new BotError(`Yanıt çok büyük (> ${enFazla} bayt)`, { kind, retryable: false, code: "TOO_LARGE" });
    }
    parcalar.push(value);
  }
  return new TextDecoder("utf-8").decode(Buffer.concat(parcalar));
}

/** Ayardan sayı: aralığa sıkıştır, bozuksa öntanım */
export function ayarSayi(v: unknown, ontanim: number, alt: number, ust: number): number {
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim());
  if (!Number.isFinite(n) || String(v ?? "").trim() === "") return ontanim;
  return Math.min(ust, Math.max(alt, Math.round(n)));
}

export function ayarMetin(v: unknown, ontanim = ""): string {
  return typeof v === "string" ? v.trim() : (typeof v === "number" ? String(v) : ontanim);
}

export function ayarMantik(v: unknown, ontanim: boolean): boolean {
  if (typeof v === "boolean") return v;
  if (v === "true" || v === 1 || v === "1") return true;
  if (v === "false" || v === 0 || v === "0") return false;
  return ontanim;
}

/** "1, 2,3" → "1,2,3" (yalnız rakam); boşsa "" */
export function kodListesi(v: unknown): string {
  return ayarMetin(v).split(/[\s,;]+/).filter((x) => /^\d{1,4}$/.test(x)).join(",");
}
