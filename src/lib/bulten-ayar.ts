/**
 * 68 · Bülten aboneliğinin ayarları (Abonelik › Ayarlar) — bulten_ayar satırının tipli okuyucusu, değişen alanların
 * yaması ve sunucunun sınırlarıyla aynı doğrulama (admin_bulten_ayar_kaydet sınırları sessizce kırpar; panel kırpmadan
 * önce söyler). cdn_base listede yok: görsel kökü artık ortam değişkeninden (CDN_BASE), alanın etkisi kalmadı.
 * Sınaması: test-bulten-ayar.ts.
 */

export interface BultenAyari {
  is_enabled: boolean;
  anonim_cift_onay: boolean;
  kayit_saatlik_limit: number;
  haber_sayisi: number;
  en_az_haber: number;
  yalniz_gorselli: boolean;
  ozet_goster: boolean;
  gorsel_goster: boolean;
  sehir_rozeti: boolean;
  tur_basligi: string;
  alt_not: string;
  saatlik_limit: number;
  gunluk_sd_limit: number;
}
export type BultenTaslagi = Partial<BultenAyari>;

export const BULTEN_AYAR_ALANLARI: ReadonlyArray<keyof BultenAyari> = [
  "is_enabled", "anonim_cift_onay", "kayit_saatlik_limit", "haber_sayisi", "en_az_haber", "yalniz_gorselli", "ozet_goster",
  "gorsel_goster", "sehir_rozeti", "tur_basligi", "alt_not", "saatlik_limit", "gunluk_sd_limit",
];

/** Sunucunun sınırları (kb_sayi_sinirla ile aynı) */
export const BULTEN_SINIR: Readonly<Record<"kayit_saatlik_limit" | "haber_sayisi" | "en_az_haber" | "saatlik_limit" | "gunluk_sd_limit", readonly [number, number]>> = {
  kayit_saatlik_limit: [1, 100_000], haber_sayisi: [1, 30], en_az_haber: [0, 30], saatlik_limit: [1, 20_000], gunluk_sd_limit: [0, 200],
};

const ONTANIM: BultenAyari = {
  is_enabled: false, anonim_cift_onay: false, kayit_saatlik_limit: 60, haber_sayisi: 8, en_az_haber: 1, yalniz_gorselli: true,
  ozet_goster: true, gorsel_goster: true, sehir_rozeti: true, tur_basligi: "Günün haberleri", alt_not: "", saatlik_limit: 500, gunluk_sd_limit: 10,
};

const mantik = (v: unknown, o: boolean) => (typeof v === "boolean" ? v : o);
const tam = (v: unknown, o: number) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.round(n) : o;
};
const yazi = (v: unknown, o: string) => (typeof v === "string" ? v : v == null ? o : String(v));

/** bulten_ayar satırı (ya da kayıt yanıtı) → ayar; nesne değilse null */
export function bultenAyarOku(x: unknown): BultenAyari | null {
  if (!x || typeof x !== "object" || Array.isArray(x)) return null;
  const o = x as Record<string, unknown>;
  return {
    is_enabled: mantik(o.is_enabled, ONTANIM.is_enabled),
    anonim_cift_onay: mantik(o.anonim_cift_onay, ONTANIM.anonim_cift_onay),
    kayit_saatlik_limit: tam(o.kayit_saatlik_limit, ONTANIM.kayit_saatlik_limit),
    haber_sayisi: tam(o.haber_sayisi, ONTANIM.haber_sayisi),
    en_az_haber: tam(o.en_az_haber, ONTANIM.en_az_haber),
    yalniz_gorselli: mantik(o.yalniz_gorselli, ONTANIM.yalniz_gorselli),
    ozet_goster: mantik(o.ozet_goster, ONTANIM.ozet_goster),
    gorsel_goster: mantik(o.gorsel_goster, ONTANIM.gorsel_goster),
    sehir_rozeti: mantik(o.sehir_rozeti, ONTANIM.sehir_rozeti),
    tur_basligi: yazi(o.tur_basligi, ONTANIM.tur_basligi),
    alt_not: yazi(o.alt_not, ""),
    saatlik_limit: tam(o.saatlik_limit, ONTANIM.saatlik_limit),
    gunluk_sd_limit: tam(o.gunluk_sd_limit, ONTANIM.gunluk_sd_limit),
  };
}

/** Yalnız değişen alanlar (metinler kırpılır; boş alt not null olarak gider: sunucu siler) */
export function bultenAyarYamasi(k: BultenAyari, t: BultenTaslagi): Record<string, unknown> {
  const y: Record<string, unknown> = {};
  for (const ad of BULTEN_AYAR_ALANLARI) {
    if (!(ad in t)) continue;
    const yeni = t[ad];
    if (yeni === undefined) continue;
    if (ad === "tur_basligi" || ad === "alt_not") {
      const a = String(yeni).trim(), b = String(k[ad] ?? "").trim();
      if (a !== b) y[ad] = ad === "alt_not" && !a ? null : a;
      continue;
    }
    if (yeni !== k[ad]) y[ad] = yeni;
  }
  return y;
}

/** Alan → hata (sınır dışı sayı, boş başlık, uzun metin); hata yoksa boş nesne */
export function bultenAyarHatalari(a: BultenAyari): Partial<Record<keyof BultenAyari, string>> {
  const h: Partial<Record<keyof BultenAyari, string>> = {};
  for (const [ad, [alt, ust]] of Object.entries(BULTEN_SINIR) as Array<[keyof typeof BULTEN_SINIR, readonly [number, number]]>) {
    const n = a[ad];
    if (!Number.isInteger(n) || n < alt || n > ust) h[ad] = `${alt.toLocaleString("tr-TR")}–${ust.toLocaleString("tr-TR")} arasında olmalı`;
  }
  if (!h.en_az_haber && !h.haber_sayisi && a.en_az_haber > a.haber_sayisi) h.en_az_haber = "Haber sayısından büyük olamaz";
  const baslik = a.tur_basligi.trim();
  if (!baslik) h.tur_basligi = "Başlık boş olamaz";
  else if (baslik.length > 80) h.tur_basligi = "En çok 80 karakter";
  if (a.alt_not.trim().length > 600) h.alt_not = "En çok 600 karakter";
  return h;
}
