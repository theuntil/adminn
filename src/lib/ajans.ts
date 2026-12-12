/* ══════════════════════════════════════════════════════════════
   AJANSLAR (30k · YAMA 297) — ortak tipler ve saf yardımcılar

   Ajans = imza hesabı (`sources`). Yazarı olmayan her haber birinin
   kısa adını taşır; kurumun kendi haber merkezi de bir imza hesabıdır
   (`is_agency = false`). Haber servisleri (`saglayicilar.kaynak_slug`)
   bu hesaplara bağlı.

   ⚠ Sunucu her kuralı kendisi denetliyor (kısa ad tekilliği, silme ve
     birleştirme koşulları). Buradaki denetimler yalnız okura erken ve
     anlaşılır geri bildirim için; sunucunun yerine geçmez.
   ══════════════════════════════════════════════════════════════ */

export interface AjansSatiri {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  logo_key: string | null;
  logo_dark_key: string | null;
  is_agency: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  sistem: boolean;
  haber: number;
  hafta: number;
  son_haber: string | null;
  bagli: number;
  hatali: number;
}

export interface AjansOzet {
  kurum_haber: number;
  kurum_ad: string | null;
  ajans: number;
  aktif: number;
  arsiv: number;
  hafta: number;
  bagli: number;
  hatali: number;
}

export interface AjansServisi {
  id: string;
  ad: string;
  tip: string;
  etkin: boolean;
  son_basari_at: string | null;
  son_hata_at: string | null;
  son_hata: string | null;
  ardisik_hata: number;
  hatali: boolean;
}

export type AjansSuzgec = "hepsi" | "aktif" | "arsiv";

/** Tanıtım yazısı sınırı (prototip: biyografi ≤ 280) */
export const BIYOGRAFI_SINIRI = 280;

/** Sistem ajansları: bot ve aktarım bunları adresle arıyor — silinmez, birleştirilmez */
export const SISTEM_AJANSLARI = new Set(["iha", "kuzeybati"]);

const TR: Record<string, string> = {
  ç: "c", ğ: "g", ı: "i", i̇: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u",
};

/**
 * Adres (slug): Türkçe harfler sadeleşir, yalnız küçük harf, rakam ve tek tire.
 * Veritabanı kuralıyla aynı: `^[a-z0-9]+(-[a-z0-9]+)*$`.
 */
export function ajansAdresi(ham: string): string {
  const kucuk = ham.trim().toLocaleLowerCase("tr");
  let s = "";
  for (const h of kucuk) s += TR[h] ?? h;
  return s
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
}

export function adresGecerli(s: string): boolean {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length <= 60;
}

/** Kısa ad karşılaştırma anahtarı — sunucudaki `lower(btrim(short_name))` ile aynı yön */
function kisaAnahtar(s: string): string {
  return s.trim().toLowerCase();
}

/** Kısa ad başka bir hesapta var mı (kendisi hariç) */
export function kisaAdCakisiyor(
  liste: Pick<AjansSatiri, "id" | "short_name">[],
  kisaAd: string,
  haric?: string | null,
): boolean {
  const k = kisaAnahtar(kisaAd);
  if (!k) return false;
  return liste.some((a) => a.id !== haric && kisaAnahtar(a.short_name) === k);
}

/** Süzgeç + arama (ad, kısa ad, adres) */
export function ajansSuz(liste: AjansSatiri[], suzgec: AjansSuzgec, arama: string): AjansSatiri[] {
  const q = arama.trim().toLocaleLowerCase("tr");
  return liste.filter((a) => {
    if (suzgec === "aktif" && !a.is_active) return false;
    if (suzgec === "arsiv" && a.is_active) return false;
    if (!q) return true;
    return [a.name, a.short_name, a.slug].some((x) => x.toLocaleLowerCase("tr").includes(q));
  });
}

/** Baş harfler (logo yoksa): kısa addan en çok iki harf */
export function basHarfler(kisaAd: string, ad: string): string {
  const kaynak = (kisaAd || ad).trim();
  const kelimeler = kaynak.split(/\s+/).filter(Boolean);
  const h = kelimeler.length > 1
    ? kelimeler.slice(0, 2).map((k) => k[0]!).join("")
    : kaynak.slice(0, 2);
  return h.toLocaleUpperCase("tr") || "?";
}

/** Servis durumu: çalışıyor / hata / kapalı / henüz çekmedi */
export function servisDurumu(s: Pick<AjansServisi, "etkin" | "hatali" | "son_basari_at">): {
  ad: string; ton: "green" | "danger" | "muted" | "orange";
} {
  if (!s.etkin) return { ad: "Kapalı", ton: "muted" };
  if (s.hatali) return { ad: "Hata", ton: "danger" };
  if (!s.son_basari_at) return { ad: "Henüz çekmedi", ton: "orange" };
  return { ad: "Çalışıyor", ton: "green" };
}

/** Kartta servis satırı: "AA · 1 kaynak bağlı" / "kaynakta hata var" */
export function servisOzeti(a: Pick<AjansSatiri, "bagli" | "hatali">): string {
  if (a.hatali > 0) return a.hatali === 1 ? "kaynakta hata var" : `${a.hatali} kaynakta hata var`;
  if (a.bagli === 0) return "bağlı kaynak yok";
  return `${a.bagli} kaynak bağlı`;
}
