/**
 * Sağlayıcı kataloğu (29d) — "Sağlayıcı ekle" sihirbazının kartları ve
 * listedeki simgeler.
 *
 * yama 316: kartlar ve türler manifestlerden (saglayicilar/). Tek örnekli
 * türlerde (AA, İHA, TCMB…) satır kimliği kartın sistemId'si; boş kurulumda
 * satır yok, ilk eklemede açılır. RSS ve OpenAI uyumlu servisler çok
 * örnekli: her ekleme yeni satır (rss-…, ai-…).
 *
 * Simge: logosu olan sağlayıcıda logo (public/assets/logos, yama 313),
 * olmayanda renkli kare üzerinde baş harfler.
 * ⚠ HAZIR AYARLARIN ADRESİ servislerin belgesindeki taban adres;
 *   eklerken değiştirilebilir, veritabanı yine https ve alan adı
 *   kuralını uyguluyor.
 */
import type { SaglayiciTip } from "@/lib/saglayici-sema";
import { TUR_MANIFESTLERI } from "@/lib/saglayici/turler.gen";
import type { IconName } from "@/components/panel/ikon";

export type Hizmet = "haber" | "piyasa" | "ai" | "mail" | "guvenlik" | "altyapi" | "icerik";

export interface HizmetTanimi {
  ad: string;
  kisa: string;
  ikon: IconName;
  /** Ekleme kartındaki renkli daire */
  renk: string;
  /** Liste kartındaki ana sayı */
  olcu: string;
}

export const HIZMETLER: Record<Hizmet, HizmetTanimi> = {
  haber: { ad: "Haber kaynağı", kisa: "Ajans abonelikleri ve RSS akışları", ikon: "news", renk: "#E5484D", olcu: "yeni haber" },
  piyasa: { ad: "Piyasa verisi", kisa: "Döviz, altın, kripto ve seriler", ikon: "markets", renk: "#12A594", olcu: "istek" },
  ai: { ad: "Yapay zekâ", kisa: "Haber analizi ve çeviri", ikon: "yapayZeka", renk: "#8E4EC6", olcu: "çağrı" },
  /* yama 281 */
  mail: { ad: "E-posta", kisa: "Posta kutusu ve sistem postası", ikon: "mail", renk: "#2F6FED", olcu: "posta" },
  /* yama 282 */
  guvenlik: { ad: "Güvenlik", kisa: "Sunucu güvenlik duvarı ve Cloudflare engelleri", ikon: "guvenlikDuvari", renk: "#163300", olcu: "işlem" },
  /* yama 287 */
  altyapi: { ad: "Altyapı", kisa: "Depolama, CDN önbelleği, anlık bildirim anahtarları ve personel e-postası", ikon: "system", renk: "#F38020", olcu: "işlem" },
  /* yama 311 (30m) */
  icerik: { ad: "İçerik servisleri", kisa: "Skor ve nöbetçi eczane", ikon: "news", renk: "#E5484D", olcu: "istek" },
};

export const HIZMET_SIRASI: Hizmet[] = ["haber", "piyasa", "ai", "mail", "guvenlik", "altyapi", "icerik"];

export interface KatalogKarti {
  anahtar: string;
  tip: SaglayiciTip;
  hizmet: Hizmet;
  ad: string;
  kisa: string;
  renk: string;
  harf: string;
  /** Yerleşik satırın kimliği; çok örnekli türde yok */
  sistemId?: string;
  /** yama 313: marka logosu (public/assets/logos); yoksa harf */
  logo?: string;
  /** Hazır ayar: uyumlu servislerde adres; e-postada ayar alanları (sunucu vb.). Model adı yok (yama 316). */
  onayar?: { adres?: string; ayar?: Record<string, unknown> };
}

/*
 * yama 316: kartlar manifestlerden (saglayicilar/turler/*.json › kartlar), sıra alanına göre.
 * Hazır model adı tutulmuyor: modeller çabuk eskiyor (2026'da birçoğu kapandı); sınama hesabın
 * erişebildiği modelleri listeler, kullanıcı oradan seçer.
 */
export const KATALOG: KatalogKarti[] = TUR_MANIFESTLERI
  .flatMap((m) => m.kartlar.map((k) => ({ k, m })))
  .sort((a, b) => a.k.sira - b.k.sira)
  .map(({ k, m }) => ({
    anahtar: k.anahtar, tip: m.tip as SaglayiciTip, hizmet: m.hizmet, ad: k.ad, kisa: k.kisa, renk: k.renk, harf: k.harf,
    ...(k.sistemId ? { sistemId: k.sistemId } : {}),
    ...(k.logo ? { logo: k.logo } : {}),
    ...(k.onayar ? { onayar: k.onayar } : {}),
  }));

/** Listedeki bir sağlayıcının simgesi: yerleşikte kendi kartı, çok örneklide adresine ya da adına göre */
export function kartBul(s: { id: string; tip: SaglayiciTip; ad: string; ayar: Record<string, unknown> }): {
  renk: string; harf: string;
} {
  const sistem = KATALOG.find((k) => k.sistemId === s.id);
  if (sistem) return sistem;
  if (s.tip === "uyumlu") {
    const adres = typeof s.ayar.adres === "string" ? s.ayar.adres : "";
    let host = "";
    try { host = new URL(adres).hostname; } catch { /* boş */ }
    const onayar = KATALOG.find((k) => k.onayar?.adres && host && new URL(k.onayar.adres).hostname === host);
    if (onayar) return onayar;
  }
  const tur = KATALOG.find((k) => k.anahtar === s.tip) ?? KATALOG.find((k) => k.anahtar === "uyumlu")!;
  const harf = s.ad.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2) || tur.harf;
  return { renk: tur.renk, harf: harf.charAt(0).toLocaleUpperCase("tr") + harf.slice(1).toLocaleLowerCase("tr") };
}

/** Sihirbazın ayar adımında gösterilen temel alanlar; gerisi sağlayıcı sayfasının Ayarlar sekmesinde */
export const TEMEL_AYARLAR: Partial<Record<SaglayiciTip, string[]>> = Object.fromEntries(
  TUR_MANIFESTLERI.filter((m) => m.temel?.length).map((m) => [m.tip, m.temel ?? []]));

/** Adres alanı bağlantı adımında soruluyor (ayarlarda değil) */
export const ADRESLI: SaglayiciTip[] = TUR_MANIFESTLERI.filter((m) => m.adresli).map((m) => m.tip as SaglayiciTip);
