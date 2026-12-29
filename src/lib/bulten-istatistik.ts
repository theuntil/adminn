/**
 * 51 · Abonelik istatistikleri — admin_bulten_istatistik yanıtının tipli okuyucusu ve saf yardımcılar
 * (Abonelik özeti ve Abonelik › İstatistikler sayfası). Sınaması: test-bulten-istatistik.ts.
 */

export type Donem = 7 | 30 | 90;
export const DONEMLER: readonly Donem[] = [7, 30, 90];

export interface BultenOzeti {
  aktif: number; bekleyen: number; cikan: number; uye: number;
  gunluk: number; haftalik: number; sonDakika: number;
  /** seçili dönemde yeni kayıt ve abonelikten çıkan */
  yeni: number; ayrilan: number;
  haftaYeni: number;
}
export interface TeslimOzeti { gonderilen: number; basarisiz: number; kuyrukta: number; oran: number | null }
export interface GunSatiri { gun: string; yeni: number; cikan: number; gonderilen: number }
export interface AdSayi { ad: string; n: number }
export interface KategoriSayi extends AdSayi { renk: string | null }
export interface KaynakSayi extends AdSayi { kaynak: string }

export interface BultenIstatistik {
  gun: Donem;
  ozet: BultenOzeti;
  teslim: TeslimOzeti;
  seri: GunSatiri[];
  sehirler: AdSayi[];
  sehirSayisi: number;
  tumTurkiye: number;
  kategoriler: KategoriSayi[];
  tumKategoriler: number;
  saatler: Array<{ saat: number; n: number }>;
  kaynaklar: KaynakSayi[];
  gonderim: { acik: boolean; sonTur: string | null; sonTurAdet: number };
  postaAcik: boolean;
}

type Nesne = Record<string, unknown>;
const nesne = (x: unknown): Nesne | null => (x && typeof x === "object" && !Array.isArray(x) ? (x as Nesne) : null);
const dizi = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const sayi = (x: unknown): number => {
  const n = typeof x === "number" ? x : typeof x === "string" && x.trim() !== "" ? Number(x) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : 0;
};
const metin = (x: unknown): string | null => (typeof x === "string" && x.trim() ? x : null);
const GUN_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Abonenin nereden geldiği (newsletter_subscribers.source) */
export const KAYNAK_AD: Record<string, string> = {
  footer: "Sitenin altı", home: "Ana sayfa", article: "Haber sayfası", category: "Kategori sayfası", konum: "Şehir sayfası",
  site: "Site", mobil: "Uygulama", panel: "Panelden eklendi", "panel-etkinlik": "Etkinlik", "panel-kurumsal": "Kurumsal liste",
};

export function istatistikOku(x: unknown): BultenIstatistik | null {
  const o = nesne(x);
  if (!o) return null;
  const gun = sayi(o.gun);
  if (gun !== 7 && gun !== 30 && gun !== 90) return null;
  const oz = nesne(o.ozet) ?? {};
  const te = nesne(o.teslim) ?? {};
  const go = nesne(o.gonderim) ?? {};
  const oran = te.oran === null || te.oran === undefined ? null : Math.min(100, sayi(te.oran));
  const adSayi = (r: unknown): AdSayi | null => {
    const n = nesne(r);
    const ad = n ? metin(n.ad) : null;
    return n && ad ? { ad, n: sayi(n.n) } : null;
  };
  return {
    gun,
    ozet: {
      aktif: sayi(oz.aktif), bekleyen: sayi(oz.bekleyen), cikan: sayi(oz.cikan), uye: sayi(oz.uye),
      gunluk: sayi(oz.gunluk), haftalik: sayi(oz.haftalik), sonDakika: sayi(oz.son_dakika),
      yeni: sayi(oz.yeni), ayrilan: sayi(oz.ayrilan), haftaYeni: sayi(oz.hafta_yeni),
    },
    teslim: { gonderilen: sayi(te.gonderilen), basarisiz: sayi(te.basarisiz), kuyrukta: sayi(te.kuyrukta), oran },
    seri: dizi(o.seri).map(nesne).filter((r): r is Nesne => !!r && typeof r.gun === "string" && GUN_RE.test(r.gun))
      .map((r) => ({ gun: r.gun as string, yeni: sayi(r.yeni), cikan: sayi(r.cikan), gonderilen: sayi(r.gonderilen) })),
    sehirler: dizi(o.sehirler).map(adSayi).filter((r): r is AdSayi => !!r),
    sehirSayisi: sayi(o.sehir_sayisi),
    tumTurkiye: sayi(o.tum_turkiye),
    kategoriler: dizi(o.kategoriler).map((r) => {
      const a = adSayi(r);
      const renk = metin(nesne(r)?.renk);
      return a ? { ...a, renk: renk && /^#[0-9a-f]{3,8}$/i.test(renk) ? renk : null } : null;
    }).filter((r): r is KategoriSayi => !!r),
    tumKategoriler: sayi(o.tum_kategoriler),
    saatler: dizi(o.saatler).map(nesne).filter((r): r is Nesne => !!r)
      .map((r) => ({ saat: Math.round(sayi(r.saat)), n: sayi(r.n) })).filter((r) => r.saat >= 0 && r.saat <= 23),
    kaynaklar: dizi(o.kaynaklar).map(nesne).filter((r): r is Nesne => !!r && typeof r.kaynak === "string")
      .map((r) => ({ kaynak: r.kaynak as string, ad: KAYNAK_AD[r.kaynak as string] ?? (r.kaynak as string), n: sayi(r.n) })),
    gonderim: { acik: go.acik === true, sonTur: metin(go.son_tur), sonTurAdet: sayi(go.son_tur_adet) },
    postaAcik: o.posta_acik === true,
  };
}

/** 1.284 · 12,9 B · 1,2 Mn (Türkçe kısaltma; 10 binin altı tam) */
export function sayiKisa(n: number): string {
  if (n < 10_000) return n.toLocaleString("tr-TR");
  if (n < 1_000_000) return `${(n / 1000).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} B`;
  return `${(n / 1_000_000).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} Mn`;
}

/** %98,4 (68: gönderim yoksa %0 — sıfır değer tire değil) */
export function oranMetni(oran: number | null): string {
  return `%${(oran ?? 0).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;
}

/** Payı yüzde olarak (toplam 0 ise 0) */
export function pay(n: number, toplam: number): number {
  return toplam > 0 ? Math.round((n / toplam) * 1000) / 10 : 0;
}

/** Eksen için temiz üst sınır: 0'dan büyük en yakın 1·2·5 × 10^k */
export function temizUst(enCok: number): number {
  if (enCok <= 0) return 1;
  const us = 10 ** Math.floor(Math.log10(enCok));
  for (const k of [1, 2, 5, 10]) if (k * us >= enCok) return k * us;
  return 10 * us;
}

/** "2026-12-19" → "19 Ara" (gün ve kısa ay; Türkiye takvimi) */
export function gunEtiketi(gun: string, uzun = false): string {
  const [y, a, g] = gun.split("-").map(Number);
  const d = new Date(Date.UTC(y!, (a ?? 1) - 1, g ?? 1, 12));
  return d.toLocaleDateString("tr-TR", uzun ? { day: "numeric", month: "long", weekday: "long", timeZone: "UTC" } : { day: "numeric", month: "short", timeZone: "UTC" });
}

/** En çok abone olan şehir (yoksa null) */
export function enCokSehir(v: Pick<BultenIstatistik, "sehirler">): AdSayi | null {
  return v.sehirler.reduce<AdSayi | null>((en, s) => (!en || s.n > en.n ? s : en), null);
}
