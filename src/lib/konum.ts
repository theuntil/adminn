/**
 * Konum sistemi (yama 317) — sunucu yanıtlarını okuma ve ekran kararları (panel).
 * Uçlar: konum_ara · konum_cocuklari · konum_getir · haber_konumlari_getir · admin_haber_konumlari_yaz
 * (30q: panelde konum ekleme/düzenleme yok — veri yalnız kurulum tohumundan)
 */

export type KonumTuru = "ulke" | "eyalet" | "bolge" | "il" | "ilce" | "sehir" | "mahalle" | "koy";

export interface KonumAta { id: string; ad: string; tur: KonumTuru; yol: string }

export interface Konum {
  id: string; ad: string; tur: KonumTuru; yol: string; ulke: string; plaka: number | null; bayrak: boolean;
  atalar: KonumAta[]; birincil: boolean;
}

export interface KonumDugumu {
  id: string; ad: string; tur: KonumTuru; yol: string; ulke: string; plaka: number | null; bayrak: boolean;
  etkin: boolean; elle: boolean; alt: boolean;
}

const TURLER: readonly KonumTuru[] = ["ulke", "eyalet", "bolge", "il", "ilce", "sehir", "mahalle", "koy"];
const metin = (x: unknown): string => (typeof x === "string" ? x : "");
const nesne = (x: unknown): Record<string, unknown> => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const tur = (x: unknown): KonumTuru | null => (TURLER.includes(x as KonumTuru) ? (x as KonumTuru) : null);
const plaka = (x: unknown): number | null => (typeof x === "number" && Number.isInteger(x) && x >= 1 && x <= 81 ? x : null);

export function konumOku(x: unknown): Konum | null {
  const o = nesne(x);
  const t = tur(o.tur);
  if (!metin(o.id) || !metin(o.ad) || !t) return null;
  const atalar = (Array.isArray(o.atalar) ? o.atalar : []).map((a) => {
    const n = nesne(a), at = tur(n.tur);
    return metin(n.id) && at ? { id: metin(n.id), ad: metin(n.ad), tur: at, yol: metin(n.yol) } : null;
  }).filter((a): a is KonumAta => a !== null);
  return { id: metin(o.id), ad: metin(o.ad), tur: t, yol: metin(o.yol), ulke: metin(o.ulke), plaka: plaka(o.plaka),
           bayrak: o.bayrak === true, atalar, birincil: o.birincil === true };
}

export const konumlarOku = (x: unknown): Konum[] => (Array.isArray(x) ? x.map(konumOku).filter((k): k is Konum => k !== null) : []);

export function dugumlerOku(x: unknown): KonumDugumu[] {
  return (Array.isArray(x) ? x : []).map((r) => {
    const o = nesne(r), t = tur(o.tur);
    return metin(o.id) && t ? {
      id: metin(o.id), ad: metin(o.ad), tur: t, yol: metin(o.yol), ulke: metin(o.ulke), plaka: plaka(o.plaka),
      bayrak: o.bayrak === true, etkin: o.etkin !== false, elle: o.kaynak === "elle", alt: o.alt === true,
    } : null;
  }).filter((d): d is KonumDugumu => d !== null);
}

/** "Finike · Antalya" (ülke Türkiye ise yazılmaz); ülke: yalnız adı */
export function konumBaglami(k: Pick<Konum, "atalar" | "ulke">): string {
  const atalar = k.atalar.filter((a) => !(a.tur === "ulke" && k.ulke === "TR"));
  return [...atalar].reverse().map((a) => a.ad).join(" · ");
}

export function konumEtiketi(k: Pick<Konum, "ad" | "atalar" | "ulke" | "tur">): string {
  const b = konumBaglami(k);
  return b ? `${k.ad}, ${b.split(" · ")[0]}` : k.ad;
}

/** Seçime ekle: en çok 20; ilk eklenen birincil; zaten varsa değişmez */
export function secimeEkle(liste: readonly Konum[], k: Konum): Konum[] {
  if (liste.some((x) => x.id === k.id) || liste.length >= 20) return [...liste];
  return [...liste, { ...k, birincil: liste.length === 0 }];
}

/** Çıkar: birincil çıkarsa kalan ilk birincil olur */
export function secimdenCikar(liste: readonly Konum[], id: string): Konum[] {
  const kalan = liste.filter((x) => x.id !== id);
  if (kalan.length && !kalan.some((x) => x.birincil)) kalan[0] = { ...kalan[0]!, birincil: true };
  return kalan;
}

export const birincilYap = (liste: readonly Konum[], id: string): Konum[] => liste.map((x) => ({ ...x, birincil: x.id === id }));

/** Sunucuya giden liste: birincil önce */
export function yazmaListesi(liste: readonly Konum[]): { konum_id: string; birincil: boolean }[] {
  return [...liste].sort((a, b) => Number(b.birincil) - Number(a.birincil)).map((x) => ({ konum_id: x.id, birincil: x.birincil }));
}

/** Seçimin ata yolu ile üst seçim ilişkisi: "Antalya" seçiliyken "Finike" eklenince Antalya fazladır (ata kapsamdan gelir) */
export function fazlaAtalar(liste: readonly Konum[]): string[] {
  const atalar = new Set(liste.flatMap((x) => x.atalar.map((a) => a.id)));
  return liste.filter((x) => atalar.has(x.id)).map((x) => x.id);
}

/** Bayrak dosyası ya da emoji (dosya yoksa) */
export function bayrakEmoji(ulke: string): string {
  if (!/^[A-Z]{2}$/.test(ulke)) return "";
  return String.fromCodePoint(...[...ulke].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}
