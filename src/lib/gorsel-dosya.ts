/**
 * 64: panelden yüklenen görselin türü ve boyutu yüklemeden ÖNCE denetlenir. Kurallar yükleme imzasının kurallarıyla
 * aynı (lib/r2.ts: kitaplık, reklam ve varlık klasörlerine yalnız görsel; SVG güvenlik için kapalı; video yalnız haber
 * medyasında). Böylece seçim ekranı sunucunun reddedeceği dosyayı kabul etmez, kişi nedenini hemen görür.
 */

/** Kitaplık, reklam ve varlık klasörlerinin kabul ettiği görsel türleri */
export const GORSEL_TURLERI: readonly string[] = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

/** Dosya seçicinin `accept` değeri */
export const GORSEL_KABUL = GORSEL_TURLERI.join(",");

/** Klasör başına en büyük dosya (lib/r2.ts › SINIR ile aynı) */
export const GORSEL_SINIRI = {
  library: 10 * 1024 * 1024,
  reklam: 8 * 1024 * 1024,
  varlik: 10 * 1024 * 1024,
} as const;

/** Dosya kabul edilmezse kısa neden; uygunsa null */
export function gorselDosyaHatasi(d: { type: string; size: number }, enCokBayt: number): string | null {
  if (!GORSEL_TURLERI.includes(d.type)) return "JPG, PNG, WEBP, AVIF ya da GIF olmalı";
  if (!(d.size > 0)) return "Dosya boş";
  if (d.size > enCokBayt) return `En çok ${Math.round(enCokBayt / 1048576)} MB`;
  return null;
}
