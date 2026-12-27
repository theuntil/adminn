/**
 * 68 · Haber ayrıntısındaki çeviri bayrakları ve önizlemesi — admin_haber_detay › ceviriler satırlarından yalnız hazır
 * olanlar (durum "ok", başlığı ya da metni dolu; dil kodu geçerli). Metin düz yazıdır; HTML gelirse etiketler atılır,
 * paragraflar boş satırdan (yoksa satır sonundan) bölünür. Sınaması: test-ceviri-onizleme.ts.
 */
import { ceviriDiliMi } from "./haber-ceviri";

export interface HazirCeviri {
  locale: string;
  baslik: string;
  ozet: string;
  paragraflar: string[];
  slug: string;
  zaman: string | null;
}

const metin = (v: unknown): string => (typeof v === "string" ? v : "");

function paragraflar(ham: string): string[] {
  const duz = ham
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/\s*(p|div|h[1-6]|li|blockquote)\s*>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\r\n/g, "\n");
  const bloklar = /\n\s*\n/.test(duz) ? duz.split(/\n\s*\n/) : duz.split("\n");
  return bloklar.map((p) => p.replace(/[ \t]+/g, " ").replace(/ *\n */g, " ").trim()).filter(Boolean);
}

export function hazirCeviriler(x: unknown): HazirCeviri[] {
  if (!Array.isArray(x)) return [];
  const l: HazirCeviri[] = [];
  for (const c of x) {
    if (!c || typeof c !== "object") continue;
    const o = c as Record<string, unknown>;
    if (!ceviriDiliMi(o.locale) || l.some((y) => y.locale === o.locale)) continue;
    if (o.status !== undefined && o.status !== "ok") continue;
    const baslik = metin(o.baslik).trim();
    const p = paragraflar(metin(o.icerik));
    if (!baslik && !p.length) continue;
    l.push({
      locale: o.locale, baslik, ozet: metin(o.ozet).trim(), paragraflar: p, slug: metin(o.slug).trim(),
      zaman: typeof o.generated_at === "string" ? o.generated_at : null,
    });
  }
  return l.sort((a, b) => a.locale.localeCompare(b.locale));
}
