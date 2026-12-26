/**
 * Marka renkleri (41) — Ayarlar › Marka › Renkler.
 *
 * Dört ayar (site_settings): vurgu rengi, koyu tema vurgusu, bağlantı rengi, son dakika rengi.
 * Boş (null) = sitenin öntanımlısı: siyah/beyaz; son dakika kırmızı.
 *
 * Sitedeki uygulama (kuzeybati-web › MarkaStili + lib/renk) ile AYNI kurallar; önizleme siteyle birebir:
 *   • vurgu DOLGU olarak birebir (düğme, seçili menü, rozet); üstündeki yazı siyah ya da beyaz, hangisi okunursa;
 *   • bağlantı ve son dakika YAZI rengi: açık temada beyaza karşı ≥ 4.5:1 olana dek koyulaşır, koyu temada açılır.
 */

export type RenkAlani = "vurgu_rengi" | "vurgu_rengi_koyu" | "baglanti_rengi" | "son_dakika_rengi";
export type MarkaRenkleri = Record<RenkAlani, string | null>;

export interface RenkAyarTanimi {
  alan: RenkAlani;
  baslik: string;
  aciklama: string;
  /** boş seçeneğin adı (öntanımlı) */
  ontanim: string;
  secenekler: readonly string[];
}

export const RENK_AYARLARI: readonly RenkAyarTanimi[] = [
  { alan: "vurgu_rengi", baslik: "Vurgu rengi", aciklama: "Düğmeler, seçili menü, rozetler ve okuma çubuğu.", ontanim: "Siyah / beyaz",
    secenekler: ["#9FE870", "#163300", "#FFC091", "#A0E1E1", "#FFD7EF", "#FFEB69", "#1F4FD1", "#A31E1A"] },
  { alan: "vurgu_rengi_koyu", baslik: "Koyu tema vurgusu", aciklama: "Koyu temada vurgunun yerine geçer.", ontanim: "Açık temayla aynı",
    secenekler: ["#FFFFFF", "#9FE870", "#A0E1E1", "#FFC091", "#FFD7EF", "#FFEB69", "#7AA2FF", "#FF8F8F"] },
  { alan: "baglanti_rengi", baslik: "Bağlantı rengi", aciklama: "Bağlantılar ve “Tümü →” gibi vurgulu yazılar.", ontanim: "Yazı rengi",
    secenekler: ["#163300", "#1F4FD1", "#A31E1A", "#0B6E4F", "#6D28D9", "#B45309"] },
  { alan: "son_dakika_rengi", baslik: "Son dakika rengi", aciklama: "“Son dakika” etiketi ve şeridi.", ontanim: "Kırmızı",
    secenekler: ["#E11D48", "#EA580C", "#0E0F0C", "#1F4FD1", "#163300", "#6D28D9"] },
];

export const BOS_RENKLER: MarkaRenkleri = { vurgu_rengi: null, vurgu_rengi_koyu: null, baglanti_rengi: null, son_dakika_rengi: null };

type RGB = [number, number, number];

function coz(girdi: unknown): RGB | null {
  const m = /^#([0-9a-f]{6})$/i.exec(String(girdi ?? "").trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const kanal = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const parlaklik = ([r, g, b]: RGB) => 0.2126 * kanal(r) + 0.7152 * kanal(g) + 0.0722 * kanal(b);

export function karsitlik(a: string, b: string): number {
  const x = coz(a), y = coz(b);
  if (!x || !y) return 0;
  const [p, q] = [parlaklik(x), parlaklik(y)].sort((m, n) => n - m);
  return (p + 0.05) / (q + 0.05);
}

const hex = ([r, g, b]: RGB) => "#" + [r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("").toUpperCase();

/** Geçerli #RRGGBB ise büyük harfle (veritabanı kısıtı büyük harf ister), değilse null */
export function renkDuzelt(girdi: unknown): string | null {
  const c = coz(girdi);
  return c ? hex(c) : null;
}

export const SIYAH = "#0E0F0C";
export const BEYAZ = "#FFFFFF";
export const KOYU_ZEMIN = "#0B0C0A";
export const ACIK_ZEMIN = "#F2F3F0";
export const KIRMIZI = "#CB272F";
export const KIRMIZI_KOYU = "#FF8F8F";

/** Dolgu üstündeki yazı: siyah ya da beyaz (hangisi daha okunursa) */
export function uzerindekiYazi(renk: string): string {
  return karsitlik(renk, SIYAH) >= karsitlik(renk, BEYAZ) ? SIYAH : BEYAZ;
}

/** Beyaz zeminde okunur yazı rengi (≥ 4.5:1) — açık ton koyulaştırılır */
export function acikZemindeOkunur(renk: string): string {
  let x = coz(renk);
  if (!x) return SIYAH;
  for (let i = 0; i < 40 && karsitlik(hex(x), BEYAZ) < 4.5; i++) x = [x[0] * 0.92, x[1] * 0.92, x[2] * 0.92];
  return hex(x);
}

/** Koyu zeminde okunur yazı rengi (≥ 4.5:1) — koyu ton açılır */
export function koyuZemindeOkunur(renk: string): string {
  let x = coz(renk);
  if (!x) return BEYAZ;
  for (let i = 0; i < 40 && karsitlik(hex(x), KOYU_ZEMIN) < 4.5; i++) {
    x = [x[0] + (255 - x[0]) * 0.1, x[1] + (255 - x[1]) * 0.1, x[2] + (255 - x[2]) * 0.1];
  }
  return hex(x);
}

export interface TemaOnizleme {
  zemin: string; yazi: string; dolgu: string; dolguYazi: string; baglanti: string; sonDakika: string;
}

/** Sitenin bu ayarlarla bir temada kullanacağı renkler (önizleme) */
export function temaRenkleri(r: MarkaRenkleri, tema: "acik" | "koyu"): TemaOnizleme {
  const koyu = tema === "koyu";
  const vurgu = koyu ? (renkDuzelt(r.vurgu_rengi_koyu) ?? renkDuzelt(r.vurgu_rengi)) : renkDuzelt(r.vurgu_rengi);
  const dolgu = vurgu ?? (koyu ? BEYAZ : SIYAH);
  const baglanti = renkDuzelt(r.baglanti_rengi);
  const sonDakika = renkDuzelt(r.son_dakika_rengi);
  return {
    zemin: koyu ? KOYU_ZEMIN : ACIK_ZEMIN,
    yazi: koyu ? "#F2F4EF" : SIYAH,
    dolgu,
    dolguYazi: vurgu ? uzerindekiYazi(vurgu) : (koyu ? KOYU_ZEMIN : BEYAZ),
    baglanti: baglanti ? (koyu ? koyuZemindeOkunur(baglanti) : acikZemindeOkunur(baglanti)) : (koyu ? "#F2F4EF" : SIYAH),
    sonDakika: sonDakika ? (koyu ? koyuZemindeOkunur(sonDakika) : acikZemindeOkunur(sonDakika)) : (koyu ? KIRMIZI_KOYU : KIRMIZI),
  };
}

/** Veritabanı satırından dört ayar (geçersiz değer öntanımlı sayılır) */
export function renkleriOku(satir: unknown): MarkaRenkleri {
  const o = (satir && typeof satir === "object" ? satir : {}) as Record<string, unknown>;
  return {
    vurgu_rengi: renkDuzelt(o.vurgu_rengi),
    vurgu_rengi_koyu: renkDuzelt(o.vurgu_rengi_koyu),
    baglanti_rengi: renkDuzelt(o.baglanti_rengi),
    son_dakika_rengi: renkDuzelt(o.son_dakika_rengi),
  };
}

/** Yazılacak yama: boş seçenek "" (işlev NULL'a çevirir), renk büyük harf; geçersiz renk null döner */
export function renkYamasi(alan: RenkAlani, deger: string | null): Record<string, string> | null {
  if (deger === null || deger === "") return { [alan]: "" };
  const r = renkDuzelt(deger);
  return r ? { [alan]: r } : null;
}
