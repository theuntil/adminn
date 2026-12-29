/**
 * AKIŞ SIRASI (78) — Vitrin › Akış sırası. Kurum haberi, önem puanı, ajans ve yazar önceliği saat olarak verilir:
 * "6 saat önde" haberin altı saat daha yeniymiş gibi sıralanması demek. Sıra veritabanında hesaplanır (yama 356); site,
 * iOS ve Android ana sayfa, kategori, şehir, video ve Reels aynı sırayı okur. Bu dosya yalnız okuma, denetim ve yazı.
 */
export interface AkisAyari {
  acik: boolean; kurum_saat: number; onem_saat: number; reels: boolean;
  son_dakika_saat: number; manset_esik: number; manset_saat: number; manset_adet: number; manset_kurum: boolean;
  ajans: Record<string, number>; yazar: Record<string, number>;
}
export interface AkisHedefi { id: string; ad: string; slug: string | null; gorsel: string | null; haber: number }
export interface AkisVerisi { ayar: AkisAyari; ajanslar: AkisHedefi[]; yazarlar: AkisHedefi[]; guncellendi: string | null; guncelleyen: string | null }
export type AkisBolumu = "vitrin" | "son_dakika" | "manset" | "akis";
export interface AkisSatiri {
  id: string; baslik: string; yayin: string | null; kunye: string | null; kurum: boolean; onem: number | null; saat: number; bolum: AkisBolumu; fark: number;
  kapak: string | null; ajansSaat: number; yazarSaat: number;
}

const nesne = (x: unknown): Record<string, unknown> => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const metin = (x: unknown): string | null => (typeof x === "string" && x.trim() ? x : null);
const sayi = (x: unknown, yedek: number): number => { const n = Number(x); return x !== null && x !== "" && Number.isFinite(n) ? n : yedek; };
const oncelikler = (x: unknown): Record<string, number> => Object.fromEntries(
  Object.entries(nesne(x)).map(([k, v]) => [k, sayi(v, 0)] as const).filter(([, v]) => v !== 0));

export function ayarOku(x: unknown): AkisAyari {
  const o = nesne(x);
  return {
    acik: o.acik !== false, kurum_saat: sayi(o.kurum_saat, 6), onem_saat: sayi(o.onem_saat, 6), reels: o.reels !== false,
    son_dakika_saat: sayi(o.son_dakika_saat, 12), manset_esik: sayi(o.manset_esik, 80), manset_saat: sayi(o.manset_saat, 24), manset_adet: sayi(o.manset_adet, 6),
    manset_kurum: o.manset_kurum !== false, ajans: oncelikler(o.ajans), yazar: oncelikler(o.yazar),
  };
}

function hedefleriOku(x: unknown): AkisHedefi[] {
  return (Array.isArray(x) ? x : []).flatMap((r) => {
    const o = nesne(r);
    const id = metin(o.id);
    return id ? [{ id, ad: metin(o.ad) ?? "Adsız", slug: metin(o.slug), gorsel: metin(o.logo_key) ?? metin(o.avatar_key), haber: sayi(o.haber, 0) }] : [];
  });
}

export function akisOku(x: unknown): AkisVerisi {
  const o = nesne(x);
  return { ayar: ayarOku(o.ayar), ajanslar: hedefleriOku(o.ajanslar), yazarlar: hedefleriOku(o.yazarlar), guncellendi: metin(o.guncellendi), guncelleyen: metin(o.guncelleyen) };
}

const BOLUMLER: readonly AkisBolumu[] = ["vitrin", "son_dakika", "manset", "akis"];
export function onizlemeOku(x: unknown): AkisSatiri[] {
  const l = nesne(x).satirlar;
  return (Array.isArray(l) ? l : []).flatMap((r) => {
    const o = nesne(r);
    const id = metin(o.id);
    if (!id) return [];
    const b = BOLUMLER.find((k) => k === o.bolum) ?? "akis";
    return [{
      id, baslik: metin(o.baslik) ?? "(başlıksız)", yayin: metin(o.yayin), kunye: metin(o.kunye), kurum: o.kurum === true,
      onem: o.onem === null || o.onem === undefined ? null : sayi(o.onem, 0), saat: sayi(o.saat, 0), bolum: b, fark: sayi(o.fark, 0), kapak: metin(o.kapak),
      ajansSaat: sayi(o.ajans_saat, 0), yazarSaat: sayi(o.yazar_saat, 0),
    }];
  });
}

/* ── seçenekler ── */
export type Kademe = readonly [number, string];
export const ETKI: readonly Kademe[] = [[0, "Kapalı"], [3, "Az"], [6, "Orta"], [12, "Çok"], [24, "En çok"]];
export const HEDEF: readonly Kademe[] = [[-6, "Geride"], [0, "Normal"], [4, "Önde"], [10, "Çok önde"]];
export const SON_DAKIKA: readonly Kademe[] = [[0, "Kapalı"], [6, "6 saat"], [12, "12 saat"], [24, "24 saat"]];
export const ESIK: readonly Kademe[] = [[70, "70+"], [80, "80+"], [90, "90+"]];
export const MANSET_SURE: readonly Kademe[] = [[0, "Kapalı"], [12, "12 saat"], [24, "24 saat"], [48, "2 gün"], [72, "3 gün"]];
export const ADET: readonly Kademe[] = [[3, "3"], [6, "6"], [9, "9"], [12, "12"]];

/** Kayıtlı değer hazır seçeneklerden değilse kendisi de seçenek olur (başka yoldan yazılmış ayar kaybolmaz) */
export function kademeler(liste: readonly Kademe[], deger: number, birim: (n: number) => string): readonly Kademe[] {
  return liste.some(([d]) => d === deger) ? liste : [...liste, [deger, birim(deger)] as const].sort((a, b) => a[0] - b[0]);
}

const s = (n: number) => Math.abs(n).toLocaleString("tr-TR", { maximumFractionDigits: 1 });
export function saatMetni(n: number): string {
  if (n === 0) return "Yayın sırasında";
  return n > 0 ? `${s(n)} saat önde` : `${s(n)} saat geride`;
}

/** Satırın neden orada olduğu (kısa etiketler) */
export function nedenler(r: AkisSatiri, a: AkisAyari): string[] {
  const l: string[] = [];
  if (r.kurum) l.push("Kurum");
  if (r.onem !== null && r.onem > 50) l.push(`Önem ${r.onem}`);
  if (a.acik && r.ajansSaat) l.push(r.ajansSaat > 0 ? "Ajans önde" : "Ajans geride");
  if (a.acik && r.yazarSaat) l.push(r.yazarSaat > 0 ? "Yazar önde" : "Yazar geride");
  return l;
}

const sirali = (o: Record<string, number>) => JSON.stringify(Object.entries(o).filter(([, v]) => v !== 0).sort());
/** Kaç ayar değişti (kayıt çubuğu) */
export function degisen(a: AkisAyari, b: AkisAyari): number {
  const duz = (["acik", "kurum_saat", "onem_saat", "reels", "son_dakika_saat", "manset_esik", "manset_saat", "manset_adet", "manset_kurum"] as const)
    .filter((k) => a[k] !== b[k]).length;
  return duz + (sirali(a.ajans) !== sirali(b.ajans) ? 1 : 0) + (sirali(a.yazar) !== sirali(b.yazar) ? 1 : 0);
}

export function oncelikYaz(o: Record<string, number>, id: string, saat: number): Record<string, number> {
  const n = { ...o };
  if (saat === 0) delete n[id]; else n[id] = saat;
  return n;
}
