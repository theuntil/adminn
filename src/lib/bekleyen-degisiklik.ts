/**
 * Yayındaki haberde yazarın bekleyen değişikliği (45) — `admin_degisiklik_bekleyenler()` ve
 * `admin_degisiklik_gomuleri()` satırları → onay ekranının farkları.
 *
 * Yazar (onaysız yayın yetkisi yoksa) yayındaki haberini değiştirince değişiklik bekleyen sürüme
 * (article_drafts) yazılır; haber onaylanana dek eski hâliyle yayında kalır. Panelde bu sürümleri
 * gösteren ekran yoktu: yazarın değişikliği (sosyal medya paylaşımları dahil) onaylanamıyordu.
 * Yalnız DEĞİŞEN alanlar gösterilir.
 */
import { gomuleriOku, type Gomu } from "./gomu";

export type FarkAlani = "baslik" | "ozet" | "kategori" | "sehir" | "etiket" | "metin" | "kapak" | "medya";
export type Fark = { alan: FarkAlani; ad: string; eski: string; yeni: string; /** metinde yeni metnin başı */ not?: string };
export type Degisiklik = {
  id: string;
  slug: string;
  baslik: string;
  yazar: string;
  gonderim: string | null;
  farklar: Fark[];
  /** sosyal medya: değişmediyse null */
  gomu: { eski: Gomu[]; yeni: Gomu[] } | null;
};

const KIMLIK = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const metin = (v: unknown): string => (typeof v === "string" ? v : v == null ? "" : String(v));
const dizi = (v: unknown): string[] => (Array.isArray(v) ? v.map(metin).map((x) => x.trim()).filter(Boolean) : []);
const sayi = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : Number(v) || 0);

export function degisiklikleriOku(satirlar: unknown, gomuSatirlari?: unknown): Degisiklik[] {
  if (!Array.isArray(satirlar)) return [];
  const gomuHarita = new Map<string, { eski: Gomu[]; yeni: Gomu[] }>();
  if (Array.isArray(gomuSatirlari)) {
    for (const g of gomuSatirlari) {
      if (!g || typeof g !== "object") continue;
      const o = g as Record<string, unknown>;
      if (typeof o.id !== "string" || !KIMLIK.test(o.id) || o.yeni == null) continue;
      gomuHarita.set(o.id, { eski: gomuleriOku(o.yayindaki), yeni: gomuleriOku(o.yeni) });
    }
  }
  const liste: Degisiklik[] = [];
  for (const s of satirlar) {
    if (!s || typeof s !== "object") continue;
    const o = s as Record<string, unknown>;
    if (typeof o.id !== "string" || !KIMLIK.test(o.id) || liste.some((x) => x.id === o.id)) continue;
    const farklar: Fark[] = [];
    const ekle = (alan: FarkAlani, ad: string, eski: string, yeni: string) => {
      if (eski.trim() !== yeni.trim()) farklar.push({ alan, ad, eski: eski.trim(), yeni: yeni.trim() });
    };
    ekle("baslik", "Başlık", metin(o.yayindaki_baslik), metin(o.yeni_baslik));
    ekle("ozet", "Spot", metin(o.yayindaki_ozet), metin(o.yeni_ozet));
    ekle("kategori", "Kategori", metin(o.yayindaki_kategori), metin(o.yeni_kategori));
    ekle("sehir", "Şehir", metin(o.yayindaki_sehir), metin(o.yeni_sehir));
    ekle("etiket", "Etiketler", dizi(o.yayindaki_etiket).join(", "), dizi(o.yeni_etiket).join(", "));
    /* metin: sunucu ilk 600 karakteri ve uzunluğu verir; ikisinden biri değiştiyse fark */
    const eu = sayi(o.yayindaki_uzunluk), yu = sayi(o.yeni_uzunluk);
    if (metin(o.yayindaki_metin) !== metin(o.yeni_metin) || eu !== yu) {
      const bas = metin(o.yeni_metin).trim();
      farklar.push({ alan: "metin", ad: "Metin", eski: `${eu.toLocaleString("tr-TR")} karakter`, yeni: `${yu.toLocaleString("tr-TR")} karakter`,
        ...(bas ? { not: bas.length > 280 ? `${bas.slice(0, 280).trimEnd()}…` : bas } : {}) });
    }
    if (metin(o.yayindaki_kapak) !== metin(o.yeni_kapak)) {
      farklar.push({ alan: "kapak", ad: "Kapak", eski: metin(o.yayindaki_kapak) ? "Var" : "Yok", yeni: metin(o.yeni_kapak) ? "Yeni kapak" : "Kaldırıldı" });
    }
    if (o.medya_degisti === true) {
      farklar.push({ alan: "medya", ad: "Medya", eski: `${sayi(o.yayindaki_medya_adet)} dosya`, yeni: `${sayi(o.yeni_medya_adet)} dosya` });
    }
    const gomu = gomuHarita.get(o.id) ?? null;
    liste.push({
      id: o.id,
      slug: metin(o.slug),
      baslik: metin(o.yeni_baslik).trim() || metin(o.yayindaki_baslik).trim() || "Başlıksız haber",
      yazar: metin(o.yazar).trim() || "—",
      gonderim: typeof o.gonderim === "string" ? o.gonderim : null,
      farklar,
      gomu,
    });
  }
  return liste;
}
