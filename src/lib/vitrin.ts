/**
 * 74 — VİTRİN: ana sayfa (en çok 15), her kategori ve her şehir (en çok 10) için sıralı, süreli haberler.
 * Veritabanı yanıtlarının okunması, süre seçenekleri, kalan süre metni ve sayfa adresi (rota kimliği).
 * Uçlar: admin_vitrin_ozet, admin_vitrin_liste, admin_vitrin_aday, admin_vitrin_ekle, admin_vitrin_sirala,
 * admin_vitrin_cikar, admin_vitrin_sure (yama 352).
 */
import { kapakAdres, type MedyaSatiri } from "@/lib/medya-adres";

export type VitrinKapsami = "ana" | "kategori" | "sehir";

export interface VitrinHedefi {
  id: string; ad: string; slug: string; renk: string | null; plaka: number | null; adet: number; suresiDolan: number;
}

export interface VitrinOzeti {
  ana: number; anaSuresiDolan: number; anaSinir: number; kapsamSinir: number;
  kategoriler: VitrinHedefi[]; sehirler: VitrinHedefi[];
}

export interface VitrinKarti {
  id: string; baslik: string; slug: string | null; kategori: string | null; kategoriSlug: string | null;
  yayin: string | null; yayinda: boolean; kapak: string | null;
}

export interface VitrinOgesi {
  kart: VitrinKarti; sira: number; bitis: string | null; suresiDoldu: boolean; kapsamDisi: boolean; yayinda: boolean;
}

export interface VitrinListesi {
  kapsam: VitrinKapsami; hedef: string | null; ad: string | null; slug: string | null; sinir: number; ogeler: VitrinOgesi[];
}

const nesne = (x: unknown): Record<string, unknown> | null => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : null);
const metin = (x: unknown): string | null => (typeof x === "string" && x.trim() ? x : null);
const sayi = (x: unknown, yedek = 0): number => {
  const n = typeof x === "number" ? x : typeof x === "string" ? Number(x) : NaN;
  return Number.isFinite(n) ? n : yedek;
};

function hedefOku(x: unknown): VitrinHedefi | null {
  const o = nesne(x);
  const id = metin(o?.id);
  if (!o || !id) return null;
  return {
    id, ad: metin(o.ad) ?? "", slug: metin(o.slug) ?? "", renk: metin(o.renk),
    plaka: o.plaka === null || o.plaka === undefined ? null : sayi(o.plaka, 0) || null,
    adet: Math.max(0, sayi(o.adet)), suresiDolan: Math.max(0, sayi(o.suresi_dolan)),
  };
}

export function ozetOku(x: unknown): VitrinOzeti {
  const o = nesne(x) ?? {};
  const liste = (v: unknown) => (Array.isArray(v) ? v.map(hedefOku).filter((h): h is VitrinHedefi => h !== null) : []);
  return {
    ana: Math.max(0, sayi(o.ana)), anaSuresiDolan: Math.max(0, sayi(o.ana_suresi_dolan)),
    anaSinir: sayi(o.ana_sinir, 15) || 15, kapsamSinir: sayi(o.kapsam_sinir, 10) || 10,
    kategoriler: liste(o.kategoriler), sehirler: liste(o.sehirler),
  };
}

/** kb_haber_karti_nesnesi satırı → kart (kapak CDN küçük boyu; yoksa https kapak adresi) */
export function kartOku(x: unknown, cdn: string): VitrinKarti | null {
  const o = nesne(x);
  const id = metin(o?.id);
  if (!o || !id) return null;
  const kapakNesne = nesne(o.kapak);
  const kapak = (kapakNesne ? kapakAdres(cdn, kapakNesne as unknown as MedyaSatiri, "thumb") : "")
    || (typeof o.cover_url === "string" && /^https:\/\//.test(o.cover_url) ? o.cover_url : "");
  return {
    id, baslik: metin(o.title) ?? "Başlıksız haber", slug: metin(o.slug), kategori: metin(o.kategori),
    kategoriSlug: metin(o.kategori_slug), yayin: metin(o.published_at), yayinda: o.yayinda === true, kapak: kapak || null,
  };
}

export function adaylariOku(x: unknown, cdn: string): VitrinKarti[] {
  return Array.isArray(x) ? x.map((k) => kartOku(k, cdn)).filter((k): k is VitrinKarti => k !== null) : [];
}

export function listeOku(x: unknown, cdn: string): VitrinListesi {
  const o = nesne(x) ?? {};
  const kapsam: VitrinKapsami = o.kapsam === "kategori" || o.kapsam === "sehir" ? o.kapsam : "ana";
  const ogeler: VitrinOgesi[] = [];
  for (const h of Array.isArray(o.ogeler) ? o.ogeler : []) {
    const s = nesne(h);
    if (!s) continue;
    const kart = kartOku(s.kart ?? { id: s.id }, cdn);
    if (!kart) continue;
    ogeler.push({
      kart, sira: sayi(s.sira, 0), bitis: metin(s.bitis), suresiDoldu: s.suresi_doldu === true,
      kapsamDisi: s.kapsam_disi === true, yayinda: s.yayinda === true,
    });
  }
  return {
    kapsam, hedef: metin(o.hedef), ad: metin(o.ad), slug: metin(o.slug),
    sinir: sayi(o.sinir, kapsam === "ana" ? 15 : 10) || (kapsam === "ana" ? 15 : 10), ogeler,
  };
}

/** Etkin öğeler (süresi dolmamış), sıradaki yerleriyle; süresi dolanlar ayrı */
export function bolumle(l: VitrinListesi): { etkin: VitrinOgesi[]; dolan: VitrinOgesi[] } {
  return { etkin: l.ogeler.filter((o) => !o.suresiDoldu), dolan: l.ogeler.filter((o) => o.suresiDoldu) };
}

/* ── süre ── */

export type SureKodu = "suresiz" | "gun" | "hafta" | "ay" | "tarih";
export const SURELER: ReadonlyArray<{ kod: Exclude<SureKodu, "tarih">; ad: string; ms: number }> = [
  { kod: "suresiz", ad: "Kaldırana kadar", ms: 0 },
  { kod: "gun", ad: "24 saat", ms: 864e5 },
  { kod: "hafta", ad: "1 hafta", ms: 7 * 864e5 },
  { kod: "ay", ad: "1 ay", ms: 30 * 864e5 },
];

/** Süre kodu → bitiş (ISO; süresiz null). "tarih" için yerel tarih-saat girdisi (YYYY-MM-DDTHH:mm) okunur. */
export function bitisHesapla(kod: SureKodu, simdi: number, tarihGirdisi?: string): { bitis: string | null } | { hata: string } {
  if (kod === "tarih") {
    const t = tarihGirdisi ? new Date(tarihGirdisi).getTime() : NaN;
    if (!Number.isFinite(t)) return { hata: "Bitiş tarihini seç." };
    if (t <= simdi + 60_000) return { hata: "İleri bir tarih seç." };
    return { bitis: new Date(t).toISOString() };
  }
  const s = SURELER.find((x) => x.kod === kod);
  return { bitis: s && s.ms ? new Date(simdi + s.ms).toISOString() : null };
}

/** Kalan süre: "Süresiz", "40 dk kaldı", "5 saat kaldı", "3 gün kaldı", "2 hafta kaldı", "Süresi doldu" */
export function kalanMetni(bitis: string | null, simdi: number): { metin: string; yakin: boolean } {
  if (!bitis) return { metin: "Süresiz", yakin: false };
  const t = new Date(bitis).getTime();
  if (!Number.isFinite(t)) return { metin: "Süresiz", yakin: false };
  const ms = t - simdi;
  if (ms <= 0) return { metin: "Süresi doldu", yakin: true };
  const dk = ms / 60_000;
  if (dk < 60) return { metin: `${Math.max(1, Math.round(dk))} dk kaldı`, yakin: true };
  const saat = dk / 60;
  if (saat < 24) return { metin: `${Math.round(saat)} saat kaldı`, yakin: true };
  const gun = saat / 24;
  if (gun < 14) return { metin: `${Math.round(gun)} gün kaldı`, yakin: false };
  return { metin: `${Math.round(gun / 7)} hafta kaldı`, yakin: false };
}

/** ISO → yerel tarih-saat girdisi değeri (YYYY-MM-DDTHH:mm) */
export function yerelGirdi(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/* ── sıra ── */

/** `kimlikler` içinde `kimlik`i `yer` konumuna taşır (sınırlar içinde) */
export function tasi(kimlikler: string[], kimlik: string, yer: number): string[] {
  const i = kimlikler.indexOf(kimlik);
  if (i < 0) return kimlikler;
  const hedef = Math.max(0, Math.min(kimlikler.length - 1, yer));
  if (hedef === i) return kimlikler;
  const yeni = kimlikler.slice();
  yeni.splice(i, 1);
  yeni.splice(hedef, 0, kimlik);
  return yeni;
}

/* ── adres (rota kimliği): /vitrin, /vitrin/kategoriler, /vitrin/kategori-asayis, /vitrin/sehir-bursa ── */

/** 78: "akis" — akış sırası ayarları (components/admin/vitrin/AkisSirasi) */
export type VitrinSekmesi = VitrinKapsami | "akis";
export interface VitrinRotasi { sekme: VitrinSekmesi; hedef: string | null }

export function rotaOku(id: string | null | undefined): VitrinRotasi {
  const v = (id ?? "").trim();
  if (v === "kategoriler") return { sekme: "kategori", hedef: null };
  if (v === "akis") return { sekme: "akis", hedef: null };
  if (v === "sehirler") return { sekme: "sehir", hedef: null };
  if (v.startsWith("kategori-") && v.length > 9) return { sekme: "kategori", hedef: v.slice(9) };
  if (v.startsWith("sehir-") && v.length > 6) return { sekme: "sehir", hedef: v.slice(6) };
  return { sekme: "ana", hedef: null };
}

export function rotaYap(r: VitrinRotasi): string | null {
  if (r.sekme === "ana") return null;
  if (r.sekme === "akis") return "akis";
  if (!r.hedef) return r.sekme === "kategori" ? "kategoriler" : "sehirler";
  return `${r.sekme}-${r.hedef}`;
}

/** Sitedeki sayfanın adresi (kategori ve şehir öneksiz: /asayis, /bursa) */
export function siteSayfasi(site: string | null, kapsam: VitrinKapsami, slug: string | null): string | null {
  if (!site) return null;
  if (kapsam === "ana") return `${site}/`;
  return slug ? `${site}/${encodeURIComponent(slug)}` : null;
}

/** Türkçe küçük harf ve aksansız karşılaştırma (arama kutusu) */
export function aramaAnahtari(s: string): string {
  return s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").trim();
}

/* ── bir haberin vitrinleri (haber ayrıntısı › Vitrin penceresi; admin_haber_vitrinleri) ── */

export interface HaberVitrinYeri { acik: boolean; bitis: string | null }
export interface HaberVitrinHedefi extends HaberVitrinYeri { hedef: string; ad: string }
export interface HaberVitrinleri { ana: HaberVitrinYeri; kategori: HaberVitrinHedefi | null; sehir: HaberVitrinHedefi | null }

function yerOku(x: unknown): HaberVitrinYeri {
  const o = (x ?? {}) as Record<string, unknown>;
  const b = typeof o.bitis === "string" && Number.isFinite(new Date(o.bitis).getTime()) ? o.bitis : null;
  return { acik: o.acik === true, bitis: b };
}
function haberHedefiOku(x: unknown): HaberVitrinHedefi | null {
  const o = x && typeof x === "object" ? (x as Record<string, unknown>) : null;
  if (!o || typeof o.hedef !== "string" || !o.hedef) return null;
  return { ...yerOku(o), hedef: o.hedef, ad: typeof o.ad === "string" && o.ad.trim() ? o.ad.trim() : "" };
}

/** Sunucunun cevabı → pencerenin durumu (kategori ya da şehir yoksa null; bozuk alan kapalı sayılır) */
export function haberVitrinleriOku(x: unknown): HaberVitrinleri {
  const o = (x ?? {}) as Record<string, unknown>;
  return { ana: yerOku(o.ana), kategori: haberHedefiOku(o.kategori), sehir: haberHedefiOku(o.sehir) };
}

/** Pencerede değişenler → çağrılar: ana sayfa eski uçla (ekle/çıkar), kategori ve şehir tek çağrıda */
export function vitrinDegisiklikleri(ilk: HaberVitrinleri, yeni: { ana: boolean; kategori: boolean; sehir: boolean }):
  { ana: "ac" | "kapat" | null; yaz: { kategori?: boolean; sehir?: boolean } | null } {
  const ana = yeni.ana === ilk.ana.acik ? null : yeni.ana ? "ac" : "kapat";
  const yaz: { kategori?: boolean; sehir?: boolean } = {};
  if (ilk.kategori && yeni.kategori !== ilk.kategori.acik) yaz.kategori = yeni.kategori;
  if (ilk.sehir && yeni.sehir !== ilk.sehir.acik) yaz.sehir = yeni.sehir;
  return { ana, yaz: Object.keys(yaz).length ? yaz : null };
}
