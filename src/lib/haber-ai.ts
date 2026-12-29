/**
 * HABERİN YAPAY ZEKÂ SAYFASI (78) — admin_haber_ai yanıtı: değerler, hangisini editörün yazdığı, ek alanların tanımı,
 * çeviriler. Saf modül: yalnız okuma, taslak ve kayıt yükü (sunucu her alanı yeniden denetler).
 */
import { ceviriDiliMi, type Ceviri } from "./haber-ceviri";

export type AlanTipi = "metin" | "uzun_metin" | "sayi" | "evet_hayir" | "liste";
export type AlanDegeri = string | number | boolean | string[] | null;
export interface EkAlan { anahtar: string; etiket: string; tip: AlanTipi; aciklama: string; min: number | null; max: number | null; maxOge: number; deger: AlanDegeri }
export interface HaberCevirisi extends Ceviri { locale: string; hazir: boolean; elle: boolean; an: string | null; hata: string | null }
export interface HaberAi {
  id: string; baslik: string; spot: string | null; durum: string;
  ozet: string | null; instagram: string | null; baslikOnerisi: string | null; gerekce: string | null;
  onem: { deger: number | null; elle: boolean; yz: number | null };
  cocuk: { deger: boolean | null; elle: boolean; yz: boolean | null; sebepler: string[] };
  elle: string[]; model: string | null; an: string | null; alanlar: EkAlan[]; yayinlayabilir: boolean; ceviriler: HaberCevirisi[];
}

const nesne = (x: unknown): Record<string, unknown> => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const metin = (x: unknown): string | null => (typeof x === "string" && x.trim() ? x : null);
const sayi = (x: unknown): number | null => (typeof x === "number" && Number.isFinite(x) ? x : null);
const mantik = (x: unknown): boolean | null => (typeof x === "boolean" ? x : null);
const metinler = (x: unknown): string[] => (Array.isArray(x) ? x : []).map((y) => (typeof y === "string" ? y : typeof y === "number" ? String(y) : "")).filter((y) => y.trim());
const TIPLER: readonly AlanTipi[] = ["metin", "uzun_metin", "sayi", "evet_hayir", "liste"];

function alanDegeri(tip: AlanTipi, x: unknown): AlanDegeri {
  if (tip === "liste") { const l = metinler(x); return l.length ? l : null; }
  if (tip === "sayi") return sayi(x);
  if (tip === "evet_hayir") return mantik(x);
  return metin(x);
}

export function haberAiOku(x: unknown): HaberAi | null {
  const o = nesne(x);
  if (typeof o.id !== "string") return null;
  const d = nesne(o.degerler), n = nesne(o.onem), c = nesne(o.cocuk);
  return {
    id: o.id, baslik: metin(o.baslik) ?? "(başlıksız)", spot: metin(o.ozet_haber), durum: metin(o.durum) ?? "",
    ozet: metin(d.ozet), instagram: metin(d.instagram), baslikOnerisi: metin(d.baslik_onerisi), gerekce: metin(d.onem_gerekce),
    onem: { deger: sayi(n.deger), elle: n.elle === true, yz: sayi(n.yz) },
    cocuk: { deger: mantik(c.deger), elle: c.elle === true, yz: mantik(c.yz), sebepler: metinler(c.sebepler) },
    elle: metinler(o.elle), model: metin(o.model), an: metin(o.an), yayinlayabilir: o.yayinlayabilir === true,
    alanlar: (Array.isArray(o.alanlar) ? o.alanlar : []).flatMap((r) => {
      const a = nesne(r);
      const tip = TIPLER.find((t) => t === a.tip) ?? "metin";
      return typeof a.anahtar === "string" ? [{ anahtar: a.anahtar, etiket: metin(a.etiket) ?? a.anahtar, tip, aciklama: metin(a.aciklama) ?? "",
        min: sayi(a.min), max: sayi(a.max), maxOge: sayi(a.max_oge) ?? 10, deger: alanDegeri(tip, a.deger) }] : [];
    }),
    ceviriler: (Array.isArray(o.ceviriler) ? o.ceviriler : []).flatMap((r) => {
      const t = nesne(r);
      return ceviriDiliMi(t.locale) ? [{ locale: t.locale, title: metin(t.baslik) ?? "", spot: metin(t.ozet) ?? "", body: metin(t.icerik) ?? "",
        hazir: t.status === "ok" && !!metin(t.baslik), elle: t.elle === true, an: metin(t.an), hata: metin(t.hata) }] : [];
    }),
  };
}

/** Kart ↔ görev: kartın yapay zekâ görevi (yeniden işlemek için) */
export const GOREV: Record<string, string> = { ozet: "ozet", instagram: "sosyal", baslik_onerisi: "baslik_onerisi", onem: "onem", cocuk: "cocuk" };

export function degerMetni(d: AlanDegeri): string {
  if (d === null) return "";
  if (Array.isArray(d)) return d.join(", ");
  if (typeof d === "boolean") return d ? "Evet" : "Hayır";
  return String(d);
}

/** Düzenleme kutusundaki yazı → kaydedilecek değer (boş: alanı bırak). Hatalıysa ileti fırlatır. */
export function alanYuku(a: Pick<EkAlan, "tip" | "min" | "max" | "maxOge" | "etiket">, yazi: string): AlanDegeri {
  const t = yazi.trim();
  if (!t) return null;
  if (a.tip === "sayi") {
    const n = Number(t.replace(",", "."));
    if (!Number.isFinite(n)) throw new Error(`${a.etiket} sayı olmalı`);
    if ((a.min !== null && n < a.min) || (a.max !== null && n > a.max)) throw new Error(`${a.etiket} ${a.min ?? "…"} ile ${a.max ?? "…"} arasında olmalı`);
    return n;
  }
  if (a.tip === "evet_hayir") return /^(evet|true|1)$/i.test(t);
  if (a.tip === "liste") {
    const l = [...new Set(t.split(/[,\n]/).map((x) => x.trim()).filter(Boolean))];
    if (l.length > a.maxOge) throw new Error(`En çok ${a.maxOge} öğe`);
    return l;
  }
  return t;
}

/* ── sürümler ── */
export interface SurumOzeti { id: number; zaman: string; kaynak: "panel" | "kaynak" | "sistem"; baslik: string; sira: number; kim: { id: string; ad: string; avatar: string | null } | null; degisen: string[] }
const kimOku = (x: unknown): SurumOzeti["kim"] => {
  const o = nesne(x);
  return typeof o.id === "string" ? { id: o.id, ad: metin(o.ad) ?? "Adsız", avatar: metin(o.avatar_key) } : null;
};
export function surumListesiOku(x: unknown): SurumOzeti[] {
  return (Array.isArray(x) ? x : []).flatMap((r) => {
    const o = nesne(r);
    const id = Number(o.id);
    if (!Number.isFinite(id) || typeof o.zaman !== "string") return [];
    return [{ id, zaman: o.zaman, kaynak: o.kaynak === "kaynak" || o.kaynak === "sistem" ? o.kaynak : "panel" as const, baslik: metin(o.baslik) ?? "(başlıksız)",
      sira: Number(o.sira) || 0, kim: kimOku(o.degistiren), degisen: metinler(o.degisen) }];
  });
}
interface SurumMetni { baslik: string; ozet: string; metin: string }
export interface SurumAyrintisi extends SurumMetni {
  id: number; haber: string; haberBaslik: string; zaman: string; kaynak: SurumOzeti["kaynak"]; kim: SurumOzeti["kim"]; sonra: SurumMetni & { simdiki: boolean };
  sira: number; toplam: number; onceki: number | null; sonraki: number | null;
}
const metniOku = (x: unknown): SurumMetni => { const o = nesne(x); return { baslik: metin(o.baslik) ?? "", ozet: metin(o.ozet) ?? "", metin: metin(o.metin) ?? "" }; };
export function surumAyrintisiOku(x: unknown): SurumAyrintisi | null {
  const o = nesne(x);
  const id = Number(o.id);
  if (!Number.isFinite(id) || typeof o.haber !== "string" || typeof o.zaman !== "string") return null;
  return {
    ...metniOku(o), id, haber: o.haber, haberBaslik: metin(o.haber_baslik) ?? "", zaman: o.zaman, kaynak: o.kaynak === "kaynak" || o.kaynak === "sistem" ? o.kaynak : "panel",
    kim: kimOku(o.degistiren), sonra: { ...metniOku(o.sonra), simdiki: nesne(o.sonra).simdiki === true },
    sira: Number(o.sira) || 1, toplam: Number(o.toplam) || 1, onceki: sayi(o.onceki), sonraki: sayi(o.sonraki),
  };
}
export const surumKimi = (s: { kaynak: SurumOzeti["kaynak"]; kim: SurumOzeti["kim"] }): string =>
  s.kaynak === "kaynak" ? "Haber kaynağı" : s.kaynak === "sistem" ? "Sistem" : s.kim?.ad ?? "Panel";
