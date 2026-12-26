/* ══════════════════════════════════════════════════════════════
   TEK HABER İÇGÖRÜLERİ (30k · YAMA 299) — tipler ve saf yardımcılar
   Sınavı: test-haber-icgoru.ts
   ══════════════════════════════════════════════════════════════ */

export type Aralik = "24s" | "7g" | "30g" | "90g";
export type IcgoruSekme = "istatistik" | "begeni" | "kayit" | "yorumlar";

export const ARALIKLAR: { k: Aralik; ad: string }[] = [
  { k: "24s", ad: "24 saat" }, { k: "7g", ad: "7 gün" }, { k: "30g", ad: "30 gün" }, { k: "90g", ad: "90 gün" },
];

/** Adres parçası → sekme (yalnız bunlar; başka parça 404) */
export const ICGORU_ADRES: Record<string, IcgoruSekme> = {
  istatistik: "istatistik", begenenler: "begeni", kaydedenler: "kayit", yorumlar: "yorumlar",
};

export function icgoruSekmesi(parca: string): IcgoruSekme | null {
  return Object.prototype.hasOwnProperty.call(ICGORU_ADRES, parca) ? ICGORU_ADRES[parca]! : null;
}

export interface Icgoru {
  aralik: Aralik;
  ozet: { okuma: number; tekil: number; web: number; app: number; ort_sure: number };
  seri: { t: string; n: number }[];
  kaynaklar: { ad: string; n: number }[];
  cihazlar: { ad: string; n: number }[];
  ulkeler: { ad: string; n: number }[];
}

export interface OkurSatiri {
  id: string;
  display_name: string | null;
  username: string | null;
  avatar_key: string | null;
  email: string | null;
  sehir: string | null;
  zaman: string;
}

/** Seri → grafik noktaları: 24 saatte "14:00", günlükte "4 Ara" (İstanbul saati) */
export function seriNoktalari(seri: { t: string; n: number }[], aralik: Aralik): { etiket: string; deger: number }[] {
  const saatlik = aralik === "24s";
  const bicim = new Intl.DateTimeFormat("tr-TR", saatlik
    ? { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }
    : { day: "numeric", month: "short", timeZone: "Europe/Istanbul" });
  return seri.map((s) => ({ etiket: bicim.format(new Date(s.t)), deger: s.n }));
}

/** Saniye → "1 dk 05 sn" / "45 sn" / "—" */
export function sureMetni(sn: number): string {
  if (!Number.isFinite(sn) || sn <= 0) return "—";
  const d = Math.floor(sn / 60);
  const s = Math.round(sn % 60);
  return d > 0 ? `${d} dk ${String(s).padStart(2, "0")} sn` : `${s} sn`;
}

const CIHAZ: Record<string, string> = {
  mobile: "Telefon", mobil: "Telefon", desktop: "Bilgisayar", masaustu: "Bilgisayar", tablet: "Tablet",
  web: "Bilinmiyor", bilinmiyor: "Bilinmiyor",
};
export function cihazAdi(k: string): string {
  return CIHAZ[k.toLowerCase()] ?? k;
}

/** Ülke kodu → Türkçe ad (tarayıcının kendi sözlüğü; bilinmeyen kod olduğu gibi) */
export function ulkeAdi(kod: string): string {
  if (!/^[A-Za-z]{2}$/.test(kod)) return "Bilinmiyor";
  try {
    return new Intl.DisplayNames(["tr"], { type: "region" }).of(kod.toUpperCase()) ?? kod;
  } catch {
    return kod;
  }
}
