/**
 * 52 · Marka görselleri (varsayılan haber görseli, uygulama simgesi) için saf yardımcılar.
 * Sınav: test-gorsel-ayar.ts
 */

const TURLER = /^image\/(png|jpeg|webp|avif)$/;
const EN_FAZLA = 10 * 1024 * 1024;

/** R2 anahtarı → herkese açık adres (anahtar ya da CDN kökü yoksa null); yol bölümleri ayrı kodlanır */
export function gorselAdresi(kok: string, anahtar: string | null | undefined): string | null {
  const k = (anahtar ?? "").trim().replace(/^\/+/, "");
  const b = kok.trim().replace(/\/+$/, "");
  if (!k || !b || !/^https?:\/\//i.test(b)) return null;
  return `${b}/${k.split("/").map(encodeURIComponent).join("/")}`;
}

/** Yüklenebilir mi (tür ve boyut): uygunsa null, değilse ileti. `gif`: uygulama tanıtım görselleri GIF de alır (52 öncesi gibi) */
export function dosyaDenetle(f: { type: string; size: number }, s: { gif?: boolean } = {}): string | null {
  const gif = s.gif === true && f.type === "image/gif";
  if (!gif && !TURLER.test(f.type)) return s.gif ? "PNG, JPG, WEBP, AVIF ya da GIF seç." : "PNG, JPG, WEBP ya da AVIF seç.";
  if (f.size <= 0) return "Dosya boş.";
  if (f.size > EN_FAZLA) return "En fazla 10 MB.";
  return null;
}
