/**
 * 52 · Mobil uygulama › Web tanıtımı: sitedeki davranışın panel karşılığı (saf; sınav: test-web-tanitimi.ts).
 *
 * Site bloğu (web UygulamaTanitim) mağaza bağlantısı yoksa hiç çizilmez; Reels kartı (web UygulamaKarti)
 * bağlantı olmadan da çizilir, indirme düğmesi "Yakında" olur. Uygulama adı boşsa site adı kullanılır.
 */

export type MagazaKodu = "ios" | "android" | "huawei";
export interface MagazaTanimi { k: MagazaKodu; ad: string; logo: string }

/* 54: sitedeki rozetlerle aynı — mağazaların kendi logoları (Google Play'in üçgeni; Android robotu değil) */
export const MAGAZALAR: readonly MagazaTanimi[] = [
  { k: "ios", ad: "App Store", logo: "/assets/logos/appstore.webp" },
  { k: "android", ad: "Google Play", logo: "/assets/logos/google-play.svg" },
  { k: "huawei", ad: "AppGallery", logo: "/assets/logos/appgallery.webp" },
];

/** Sitede rozeti çıkan mağazalar: bağlantısı boş olmayanlar (site de yalnız boşluğa bakar) */
export function magazaListesi(baglantilar: Partial<Record<MagazaKodu, string | null | undefined>>): MagazaTanimi[] {
  return MAGAZALAR.filter((m) => String(baglantilar[m.k] ?? "").trim() !== "");
}

/** Blok başlığı satırları: sitedeki gibi "\n" (yazılmış ya da gerçek) satır böler; boşsa satır yok */
export function baslikSatirlari(baslik: string | null | undefined): string[] {
  const t = String(baslik ?? "").trim();
  return t ? t.split(/\\n|\n/).map((x) => x.trim()).filter(Boolean) : [];
}

/** 57: sitenin öntanımlı blok başlığı (web sözlüğü › common.appPromoTitle ile aynı) */
export const VARSAYILAN_BLOK_BASLIGI = "Uygulamamızı indirin";

/** 57: sitedeki blok her zaman başlıklı — panel başlığı boşsa öntanımlı başlık */
export function blokBaslikSatirlari(baslik: string | null | undefined): string[] {
  const s = baslikSatirlari(baslik);
  return s.length ? s : [VARSAYILAN_BLOK_BASLIGI];
}

export function uygulamaAdi(ad: string | null | undefined, siteAdi: string | null | undefined): string {
  return String(ad ?? "").trim() || String(siteAdi ?? "").trim() || "Uygulama";
}

export function basHarf(ad: string): string {
  return (Array.from(ad.trim())[0] ?? "").toLocaleUpperCase("tr-TR");
}

/** Üstteki durum: okur tanıtımı nerede görüyor (site bloğu bağlantısız çizilmez) */
export function tanitimDurumu(a: { site: boolean; reels: boolean; magazaVar: boolean }): { yayinda: boolean; metin: string } {
  const sitede = a.site && a.magazaVar;
  const yerler = [sitede ? "sitede" : null, a.reels ? "Reels akışında" : null].filter(Boolean);
  const not = a.site && !a.magazaVar ? " Site bloğu mağaza bağlantısı eklenince görünür." : "";
  if (!yerler.length) return { yayinda: false, metin: `Şu an sitede de Reels akışında da görünmüyor.${not}` };
  return { yayinda: true, metin: `Okur uygulamanızı ${yerler.join(" ve ")} görüyor.${not}` };
}
