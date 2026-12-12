/**
 * Ayarlar › E-posta › Genel (30x): istatistik kartları ve ana ayar satırlarının metinleri.
 * Veri: admin_mail_istatistik (ist), admin_mail_config (cfg), admin_posta_durum (bağlantı).
 * Saf işlevler — ekran ve sınama aynı hesabı kullanır.
 */

export interface GunlukSayi { gun: string | null; gonderilen: number; hata: number }

export interface IstatistikOzeti {
  bugun: { gonderilen: number; tavan: number | null; yuzde: number | null };
  hafta: { gonderilen: number; gunler: number[] };
  hata: number;
  isci: { ayakta: boolean; sonSinyal: string | null };
}

const sayi = (v: unknown): number => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};
const nesne = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {});

/** admin_mail_istatistik çıktısını oku (eksik ya da bozuk alan sıfır sayılır) */
export function gunlukOku(ist: unknown): GunlukSayi[] {
  const g = nesne(ist).gunluk;
  if (!Array.isArray(g)) return [];
  return g.map((x) => {
    const o = nesne(x);
    return { gun: typeof o.gun === "string" ? o.gun : null, gonderilen: sayi(o.gonderilen), hata: sayi(o.hata) };
  });
}

export function istatistikOzeti(ist: unknown, cfg: unknown): IstatistikOzeti {
  const i = nesne(ist);
  const b = nesne(i.bugun);
  const g = gunlukOku(ist);
  const tavanHam = b.limit ?? nesne(cfg).daily_limit;
  const tavan = sayi(tavanHam) || null;
  const bugun = sayi(b.gonderilen);
  const son7 = g.slice(-7);
  const w = nesne(i.isci);
  return {
    bugun: { gonderilen: bugun, tavan, yuzde: tavan ? Math.min(100, Math.round((bugun / tavan) * 100)) : null },
    hafta: { gonderilen: son7.reduce((a, x) => a + x.gonderilen, 0), gunler: son7.map((x) => x.gonderilen) },
    hata: g.reduce((a, x) => a + x.hata, 0),
    isci: { ayakta: w.ayakta === true, sonSinyal: typeof w.son_sinyal === "string" ? w.son_sinyal : null },
  };
}

/** Sayı (tr-TR basamak ayracıyla) */
export const sayiMetni = (n: number): string => Math.round(n).toLocaleString("tr-TR");

/** Kota (MB) → kısa metin */
export function kotaMetni(mb: number | null | undefined): string {
  if (mb === null || mb === undefined || !Number.isFinite(mb)) return "—";
  if (mb <= 0) return "Sınırsız";
  if (mb >= 1024 && mb % 1024 === 0) return `${mb / 1024} GB`;
  if (mb >= 1024) return `${(mb / 1024).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} GB`;
  return `${mb} MB`;
}

/** Gönderen başına saatlik sınır → metin */
export const sinirMetni = (n: number | null | undefined): string =>
  !n || n <= 0 ? "Kapalı" : `Saatte ${sayiMetni(n)} posta`;

/**
 * Postalarda görünen gönderen adı — botun kullandığı sırayla (mail/zincir.ts: sys_from_name, from_name, marka adı).
 * Bütün postalar (sistem ve bülten) TEK adla gider; boşsa yalnız adres görünür.
 */
export function gonderenAdi(cfg: unknown): string {
  const c = nesne(cfg);
  const m = (k: string) => (typeof c[k] === "string" ? (c[k] as string).trim() : "");
  return m("sys_from_name") || m("from_name") || m("brand_name");
}

/** Ayar alanının metni (boşsa yedek) */
export function cfgMetni(cfg: unknown, alan: string): string {
  const v = nesne(cfg)[alan];
  return typeof v === "string" ? v.trim() : "";
}

/** Saatlik sınır ve kota girdisi: 0–üst tam sayı */
export function tamSayiHatasi(ham: string, ust: number): string | null {
  const s = ham.trim();
  if (!/^\d{1,7}$/.test(s) || Number(s) > ust) return `0 ile ${sayiMetni(ust)} arasında bir sayı`;
  return null;
}

/** Yanıt adresi: boş (gönderen kutusu) ya da geçerli e-posta */
export function yanitAdresiHatasi(ham: string): string | null {
  const s = ham.trim();
  if (!s) return null;
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(s) ? null : "Geçerli bir e-posta adresi yaz";
}
