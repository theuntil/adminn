/**
 * Yapay zekâ görevleri (36) — tanımların panel tarafı (admin_ai_gorevler, admin_ai_haber_gorevleri yanıtları).
 * Sunucu her alanı yeniden denetler; burada yalnız okuma, sıralama ve hazır görev şablonları.
 */
export type GorevTuru = "cocuk" | "onem" | "ozet" | "sosyal" | "baslik_onerisi" | "ceviri" | "alan";
export type GorevGrubu = "zorunlu" | "istege_bagli";
export type GorevCiktisi = "metin" | "liste" | "sayi" | "evet_hayir";
export type GorevDurumu = "bekliyor" | "isleniyor" | "tamamlandi" | "basarisiz" | "atlandi";

export type GorevTetigi = "otomatik" | "elle" | "kural";
export interface SonDurum { durum: GorevDurumu; an: string | null; hata: string | null; guncel?: boolean; tetik?: GorevTetigi }
export interface Gorev {
  id: string; tur: GorevTuru; ad: string; aciklama: string | null; grup: GorevGrubu; aktif: boolean; sira: number;
  hedefDil: string | null; cikti: GorevCiktisi; sistem: boolean; son: SonDurum | null;
  /** 66: panelde düzenlenen talimat (boş: yerleşik) ve yerleşik talimat */
  istem: string | null; varsayilanIstem: string | null;
}
export interface DilSecenegi { kod: string; ad: string; durum: string }
export interface GorevListesi { gorevler: Gorev[]; diller: DilSecenegi[]; acik: boolean }
export interface GecmisSatiri { id: number; gorev: string; ad: string; durum: GorevDurumu; tetik: GorevTetigi; an: string | null; hata: string | null; sureMs: number | null }
export interface HaberGorevleri { acik: boolean; gorevler: Gorev[]; gecmis: GecmisSatiri[] }

const DURUMLAR: readonly GorevDurumu[] = ["bekliyor", "isleniyor", "tamamlandi", "basarisiz", "atlandi"];
const TURLER: readonly GorevTuru[] = ["cocuk", "onem", "ozet", "sosyal", "baslik_onerisi", "ceviri", "alan"];
const nesne = (x: unknown): Record<string, unknown> => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const metin = (x: unknown): string | null => (typeof x === "string" && x ? x : null);

function sonOku(x: unknown): SonDurum | null {
  const o = nesne(x);
  const d = o.durum as GorevDurumu;
  if (!DURUMLAR.includes(d)) return null;
  return {
    durum: d, an: metin(o.an), hata: metin(o.hata),
    ...(typeof o.guncel === "boolean" ? { guncel: o.guncel } : {}),
    ...(o.tetik === "elle" || o.tetik === "otomatik" || o.tetik === "kural" ? { tetik: o.tetik } : {}),
  };
}

export function gorevOku(x: unknown): Gorev | null {
  const o = nesne(x);
  const tur = o.tur as GorevTuru;
  if (typeof o.id !== "string" || !TURLER.includes(tur)) return null;
  const cikti = (["metin", "liste", "sayi", "evet_hayir"] as const).find((c) => c === o.cikti) ?? "metin";
  return {
    id: o.id, tur, ad: metin(o.ad) ?? o.id, aciklama: metin(o.aciklama), grup: o.grup === "zorunlu" ? "zorunlu" : "istege_bagli",
    aktif: o.aktif !== false, sira: Number(o.sira) || 0, hedefDil: metin(o.hedef_dil), cikti, sistem: o.sistem === true, son: sonOku(o.son),
    istem: metin(o.istem), varsayilanIstem: metin(o.varsayilan_istem),
  };
}

export function gorevListesiOku(x: unknown): GorevListesi {
  const o = nesne(x);
  return {
    gorevler: (Array.isArray(o.gorevler) ? o.gorevler : []).map(gorevOku).filter((g): g is Gorev => !!g),
    diller: (Array.isArray(o.diller) ? o.diller : []).flatMap((d) => {
      const r = nesne(d);
      return typeof r.kod === "string" ? [{ kod: r.kod, ad: metin(r.ad) ?? r.kod, durum: metin(r.durum) ?? "taslak" }] : [];
    }),
    acik: o.acik === true,
  };
}

export function haberGorevleriOku(x: unknown): HaberGorevleri {
  const o = nesne(x);
  return {
    acik: o.acik === true,
    gorevler: (Array.isArray(o.gorevler) ? o.gorevler : []).map(gorevOku).filter((g): g is Gorev => !!g),
    gecmis: (Array.isArray(o.gecmis) ? o.gecmis : []).flatMap((g) => {
      const r = nesne(g);
      const d = r.durum as GorevDurumu;
      if (typeof r.gorev !== "string" || !DURUMLAR.includes(d)) return [];
      return [{ id: Number(r.id) || 0, gorev: r.gorev, ad: metin(r.ad) ?? r.gorev, durum: d, tetik: r.tetik === "elle" || r.tetik === "kural" ? r.tetik : "otomatik",
        an: metin(r.an), hata: metin(r.hata), sureMs: typeof r.sure_ms === "number" ? r.sure_ms : null }];
    }),
  };
}

/** Sürükle-bırak sonucu: görev `hedef` grubunda `once` görevinin önüne (yoksa grubun sonuna) taşınır */
export function tasi(l: readonly Gorev[], id: string, hedef: GorevGrubu, once: string | null): Gorev[] {
  const g = l.find((x) => x.id === id);
  if (!g) return [...l];
  const kalan = l.filter((x) => x.id !== id);
  const yeni = { ...g, grup: hedef };
  const grupta = kalan.filter((x) => x.grup === hedef);
  const i = once ? grupta.findIndex((x) => x.id === once) : -1;
  const sirali = i < 0 ? [...grupta, yeni] : [...grupta.slice(0, i), yeni, ...grupta.slice(i)];
  const oteki = kalan.filter((x) => x.grup !== hedef);
  return hedef === "zorunlu" ? [...sirali, ...oteki] : [...oteki, ...sirali];
}

export const TUR_ADI: Record<GorevTuru, string> = {
  cocuk: "Çocuk uygunluğu", onem: "Önem", ozet: "Özet", sosyal: "Sosyal", baslik_onerisi: "Başlık", ceviri: "Çeviri", alan: "Özel",
};
export const DURUM_ADI: Record<GorevDurumu, string> = {
  bekliyor: "Sırada", isleniyor: "İşleniyor", tamamlandi: "Tamamlandı", basarisiz: "Başarısız", atlandi: "Atlandı",
};

/** Hazır görevler (ekleme penceresinde tek tıkla doldurulur) */
export const HAZIR_GOREVLER: ReadonlyArray<{ ad: string; aciklama: string; cikti: GorevCiktisi }> = [
  { ad: "SEO başlığı", aciklama: "Arama motoru için en çok 60 karakterlik başlık", cikti: "metin" },
  { ad: "SEO açıklaması", aciklama: "Arama sonuçları için en çok 155 karakterlik açıklama", cikti: "metin" },
  { ad: "Etiketler", aciklama: "Haberi anlatan 3–8 etiket", cikti: "liste" },
  { ad: "Anahtar kelimeler", aciklama: "Haberin anahtar kelimeleri", cikti: "liste" },
  { ad: "Kategori önerisi", aciklama: "Haber için en uygun tek kategori adı", cikti: "metin" },
  { ad: "Kısa özet", aciklama: "Tek cümlelik özet", cikti: "metin" },
  { ad: "Uzun özet", aciklama: "5–7 cümlelik ayrıntılı özet", cikti: "metin" },
  { ad: "Sosyal medya başlığı", aciklama: "Sosyal medya için kısa, dikkat çekici başlık", cikti: "metin" },
  { ad: "Paylaşım metni", aciklama: "X ve WhatsApp için paylaşım metni", cikti: "metin" },
  { ad: "Madde madde", aciklama: "Haberi 3–5 maddede anlat", cikti: "liste" },
];
