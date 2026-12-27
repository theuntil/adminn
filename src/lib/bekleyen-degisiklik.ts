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

export type FarkAlani = "baslik" | "ozet" | "kategori" | "sehir" | "etiket" | "metin" | "kapak" | "medya" | "konum";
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

/* ── 64: değişikliğin ayrıntı sayfası (admin_degisiklik_ayrinti) ───────────────────────────────── */

/** 68: haberin medya satırı (yayındaki ya da bekleyen sürümün; adres lib/medya-adres ile) */
export interface DegisiklikMedyasi {
  id: string;
  type: "image" | "video";
  status: string;
  storage_key: string | null;
  poster_key: string | null;
  variants: Record<string, unknown>;
  caption: string;
  kapak: boolean;
  /** onay bekleyen sürüme yüklenen (henüz haberin medyası değil) */
  yeni: boolean;
}
export interface HaberHali {
  baslik: string;
  ozet: string;
  kapak: string;
  etiket: string[];
  kategori: string;
  sehir: string;
  metin: string;
  /** metin içi ve haber medyasının anahtarları (eski yazar editörü: editor_media) */
  medya: string[];
  gomuler: Gomu[];
  /** 68: haberin gerçek medyası (kapak önce); sunucu eskiyse boş */
  medyaSatirlari: DegisiklikMedyasi[];
  /** 68: onaylanınca silinecek yayındaki medya sayısı (yalnız yeni hâlde) */
  kaldirilan: number;
  /** 68: konum adları (birincil önce) */
  konumlar: string[];
}
export interface DegisiklikAyrintisi {
  id: string;
  slug: string;
  yazar: string;
  yazarAvatar: string | null;
  gonderim: string | null;
  yayinda: HaberHali;
  yeni: HaberHali;
}

const ANAHTAR = /^[A-Za-z0-9][A-Za-z0-9._/-]{2,300}$/;
const anahtar = (v: unknown): string | null => {
  const k = metin(v).trim();
  return k && ANAHTAR.test(k) && !k.includes("..") ? k : null;
};

function medyaSatiriOku(x: unknown): DegisiklikMedyasi | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  if (typeof o.id !== "string" || !KIMLIK.test(o.id)) return null;
  const v = o.variants && typeof o.variants === "object" && !Array.isArray(o.variants) ? (o.variants as Record<string, unknown>) : {};
  return {
    id: o.id, type: o.type === "video" ? "video" : "image", status: metin(o.status), storage_key: anahtar(o.storage_key),
    poster_key: anahtar(o.poster_key), variants: v, caption: metin(o.caption).trim(), kapak: o.kapak === true, yeni: o.yeni === true,
  };
}

function konumAdlari(x: unknown): string[] {
  if (!Array.isArray(x)) return [];
  return x.map((k) => {
    if (!k || typeof k !== "object") return "";
    const o = k as Record<string, unknown>;
    return metin(o.ad).trim();
  }).filter(Boolean);
}

function hal(x: unknown): HaberHali {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const medya = Array.isArray(o.medya)
    ? o.medya.map((m) => (m && typeof m === "object" ? metin((m as Record<string, unknown>).key) : "")).filter((k) => ANAHTAR.test(k) && !k.includes(".."))
    : [];
  const medyaSatirlari = Array.isArray(o.medya_satirlari)
    ? o.medya_satirlari.map(medyaSatiriOku).filter((m): m is DegisiklikMedyasi => m !== null) : [];
  return {
    baslik: metin(o.baslik).trim(), ozet: metin(o.ozet).trim(), kapak: metin(o.kapak).trim(), etiket: dizi(o.etiket),
    kategori: metin(o.kategori).trim(), sehir: metin(o.sehir).trim(), metin: metin(o.metin), medya, gomuler: gomuleriOku(o.gomuler),
    medyaSatirlari, kaldirilan: Math.max(0, Math.round(sayi(o.kaldirilan))), konumlar: konumAdlari(o.konumlar),
  };
}

/** 68: kapağın karşılaştırma anahtarı (medya satırı varsa ondan, yoksa eski kapak adresi) */
export function kapakAnahtari(h: HaberHali): string {
  const k = h.medyaSatirlari.find((m) => m.kapak);
  if (k) return k.id;
  return h.medyaSatirlari.length ? "" : h.kapak;
}
/** 68: kapak dışı medya (sıra ve açıklamayla) */
export function galeri(h: HaberHali): DegisiklikMedyasi[] {
  return h.medyaSatirlari.filter((m) => !m.kapak);
}
const galeriAnahtari = (h: HaberHali) =>
  h.medyaSatirlari.length ? galeri(h).map((m) => `${m.id}:${m.caption}`).join(",") : h.medya.join(",");

export function degisiklikAyrintisiOku(x: unknown): DegisiklikAyrintisi | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  if (typeof o.id !== "string" || !KIMLIK.test(o.id)) return null;
  return {
    id: o.id, slug: metin(o.slug), yazar: metin(o.yazar).trim() || "—", yazarAvatar: metin(o.yazar_avatar) || null,
    gonderim: typeof o.gonderim === "string" ? o.gonderim : null, yayinda: hal(o.yayinda), yeni: hal(o.yeni),
  };
}

const gomuAnahtari = (l: readonly Gomu[]) => l.map((g) => `${g.platform}|${g.tur}|${g.kimlik}`).join(",");

/** Değişen alanların adları (sırayla; kartta ve ayrıntıda aynı) */
export function degisenAlanlar(d: DegisiklikAyrintisi): Array<{ alan: FarkAlani | "gomu"; ad: string }> {
  const a = d.yayinda, y = d.yeni, l: Array<{ alan: FarkAlani | "gomu"; ad: string }> = [];
  if (a.baslik !== y.baslik) l.push({ alan: "baslik", ad: "Başlık" });
  if (a.ozet !== y.ozet) l.push({ alan: "ozet", ad: "Spot" });
  if (a.kategori !== y.kategori) l.push({ alan: "kategori", ad: "Kategori" });
  if (a.sehir !== y.sehir) l.push({ alan: "sehir", ad: "Şehir" });
  if (a.etiket.join(",") !== y.etiket.join(",")) l.push({ alan: "etiket", ad: "Etiketler" });
  if (kapakAnahtari(a) !== kapakAnahtari(y)) l.push({ alan: "kapak", ad: "Kapak" });
  if (galeriAnahtari(a) !== galeriAnahtari(y)) l.push({ alan: "medya", ad: "Medya" });
  if (a.konumlar.join("|") !== y.konumlar.join("|")) l.push({ alan: "konum", ad: "Konum" });
  if (gomuAnahtari(a.gomuler) !== gomuAnahtari(y.gomuler)) l.push({ alan: "gomu", ad: "Sosyal medya" });
  if (a.metin.trim() !== y.metin.trim()) l.push({ alan: "metin", ad: "Metin" });
  return l;
}
