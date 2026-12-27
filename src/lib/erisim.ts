/**
 * 66 — ERİŞİM (panel › Erişim): ziyaretçi (cihaz) listesi, canlı varlık, cihaz ayrıntısı ve özet — veritabanı
 * yanıtlarının (admin_erisim_ozet, admin_erisim_liste, admin_erisim_cihaz) tipli okuyucuları ve ekran yardımcıları.
 * Bozuk ya da eksik alan ekranı kırmaz (atlanır ya da boş kalır).
 */
import { cihazYap, isletimAdindan, tarayiciAdindan, uaCoz, type Cihaz } from "./cihaz";

export type Kaynak = "web" | "ios" | "android";
export type Suzgec = "hepsi" | "canli" | "hesapli" | "uygulama" | "web" | "engelli";
export const SUZGECLER: ReadonlyArray<{ kod: Suzgec; ad: string }> = [
  { kod: "hepsi", ad: "Tümü" }, { kod: "canli", ad: "Şu an" }, { kod: "hesapli", ad: "Hesaplı" },
  { kod: "uygulama", ad: "Uygulama" }, { kod: "web", ad: "Web" }, { kod: "engelli", ad: "Engelli" },
];

export interface ErisimHesap {
  id: string; ad: string; kullaniciAdi: string | null; avatarKey: string | null; rol: string | null; aktif: boolean;
  sonGiris: string | null; kayit: string | null; eposta: string | null; yorumYasagiBitis: string | null;
}

export interface ErisimSatiri {
  cihaz: string; kaynak: Kaynak; ilk: string | null; son: string | null; canli: boolean;
  ip: string | null; ulke: string | null; tarayici: string | null; isletim: string | null; ua: string;
  yol: string | null; tur: string | null; ziyaret: number; hesap: ErisimHesap | null; engelli: boolean;
}

export interface IlgiliSatir extends ErisimSatiri { neden: "ip" | "hesap" }

export interface ErisimOzet {
  canli: number; bugun: number; hesapli: number; uygulama: number; toplam: number; engel: number; oneri: number;
  kayitAcik: boolean; sonKayit: string | null;
  /** 67: bugün görülen cihazların kaynağa göre dağılımı */
  kaynak: { web: number; ios: number; android: number };
  /** yalnız ayar yetkisi olana */
  ayar: { saklamaGun: number; gecmisSaat: number; otoSeviye: string; kayitAcik: boolean } | null;
}

export interface Ziyaret { zaman: string; yol: string; tur: string | null; ip: string | null; durum: number | null }
export interface IpKaydi { ip: string; sayi: number; son: string | null; engelli: boolean }

/** 74: cihazın başarılı girişleri ve kayıtları (uygulama ve site bildirir) */
export interface GirisOlayi { zaman: string; olay: string; yontem: string | null; basarili: boolean; kaynak: Kaynak | null }

export interface ErisimAyrinti {
  cihaz: ErisimSatiri;
  hesap: ErisimHesap | null;
  girisler: GirisOlayi[];
  ziyaretler: Ziyaret[];
  ipler: IpKaydi[];
  ilgili: IlgiliSatir[];
  engel: { ip: { id: string; bitis: string | null; sebep: string | null } | null; hesapKapali: boolean; yorumYasagi: boolean };
  yetki: { ip: boolean; hesap: boolean };
}

type Nesne = Record<string, unknown>;
const nesne = (x: unknown): Nesne => (x && typeof x === "object" && !Array.isArray(x) ? (x as Nesne) : {});
const metin = (x: unknown): string | null => (typeof x === "string" && x.trim() ? x : null);
const sayi = (x: unknown): number => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const dizi = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const KAYNAK = new Set<Kaynak>(["web", "ios", "android"]);

export function hesapOku(x: unknown): ErisimHesap | null {
  const h = nesne(x);
  const id = metin(h.id);
  if (!id) return null;
  return {
    id, ad: metin(h.ad) ?? metin(h.kullanici_adi) ?? "Okur", kullaniciAdi: metin(h.kullanici_adi), avatarKey: metin(h.avatar_key),
    rol: metin(h.rol), aktif: h.aktif !== false, sonGiris: metin(h.son_giris), kayit: metin(h.kayit), eposta: metin(h.eposta),
    yorumYasagiBitis: metin(h.yorum_yasagi_bitis),
  };
}

export function satirOku(x: unknown): ErisimSatiri | null {
  const s = nesne(x);
  const cihaz = metin(s.cihaz);
  if (!cihaz) return null;
  const k = metin(s.kaynak) as Kaynak | null;
  return {
    cihaz, kaynak: k && KAYNAK.has(k) ? k : "web", ilk: metin(s.ilk), son: metin(s.son), canli: s.canli === true,
    ip: metin(s.ip), ulke: metin(s.ulke), tarayici: metin(s.tarayici), isletim: metin(s.isletim), ua: metin(s.ua) ?? "",
    yol: metin(s.yol), tur: metin(s.tur), ziyaret: sayi(s.ziyaret), hesap: hesapOku(s.hesap), engelli: s.engelli === true,
  };
}

export function listeOku(x: unknown): { satirlar: ErisimSatiri[]; devami: boolean } {
  const o = nesne(x);
  const satirlar: ErisimSatiri[] = [];
  for (const r of dizi(o.satirlar)) { const s = satirOku(r); if (s) satirlar.push(s); }
  return { satirlar, devami: o.devami === true };
}

export function ozetOku(x: unknown): ErisimOzet {
  const o = nesne(x);
  const a = o.ayar && typeof o.ayar === "object" ? nesne(o.ayar) : null;
  const k = nesne(o.kaynak);
  return {
    canli: sayi(o.canli), bugun: sayi(o.bugun), hesapli: sayi(o.hesapli), uygulama: sayi(o.uygulama), toplam: sayi(o.toplam),
    engel: sayi(o.engel), oneri: sayi(o.oneri), kayitAcik: o.kayit_acik === true, sonKayit: metin(o.son_kayit),
    kaynak: { web: sayi(k.web), ios: sayi(k.ios), android: sayi(k.android) },
    ayar: a ? { saklamaGun: sayi(a.saklama_gun) || 30, gecmisSaat: sayi(a.gecmis_saat) || 24, otoSeviye: metin(a.oto_seviye) ?? "ozel", kayitAcik: a.kayit_acik === true } : null,
  };
}

export function ayrintiOku(x: unknown): ErisimAyrinti | null {
  const o = nesne(x);
  const cihaz = satirOku(o.cihaz);
  if (!cihaz) return null;
  const ziyaretler: Ziyaret[] = [];
  for (const r of dizi(o.ziyaretler)) {
    const z = nesne(r); const zaman = metin(z.zaman); const yol = metin(z.yol);
    if (zaman && yol) ziyaretler.push({ zaman, yol, tur: metin(z.tur), ip: metin(z.ip), durum: z.durum === null || z.durum === undefined ? null : sayi(z.durum) });
  }
  const ipler: IpKaydi[] = [];
  for (const r of dizi(o.ipler)) {
    const z = nesne(r); const ip = metin(z.ip);
    if (ip) ipler.push({ ip, sayi: sayi(z.sayi), son: metin(z.son), engelli: z.engelli === true });
  }
  const ilgili: IlgiliSatir[] = [];
  for (const r of dizi(o.ilgili)) {
    const s = satirOku(r);
    if (s) ilgili.push({ ...s, neden: nesne(r).neden === "hesap" ? "hesap" : "ip" });
  }
  const girisler: GirisOlayi[] = [];
  for (const r of dizi(o.girisler)) {
    const g = nesne(r); const zaman = metin(g.zaman);
    const k = metin(g.kaynak) as Kaynak | null;
    if (zaman) girisler.push({ zaman, olay: metin(g.olay) ?? "giris", yontem: metin(g.yontem), basarili: g.basarili !== false, kaynak: k && KAYNAK.has(k) ? k : null });
  }
  const e = nesne(o.engel); const ei = e.ip && typeof e.ip === "object" ? nesne(e.ip) : null; const y = nesne(o.yetki);
  return {
    cihaz, hesap: hesapOku(o.hesap), girisler, ziyaretler, ipler, ilgili,
    engel: { ip: ei && metin(ei.id) ? { id: metin(ei.id)!, bitis: metin(ei.bitis), sebep: metin(ei.sebep) } : null,
      hesapKapali: e.hesap_kapali === true, yorumYasagi: e.yorum_yasagi === true },
    yetki: { ip: y.ip === true, hesap: y.hesap === true },
  };
}

/** Satırın cihazı: sunucunun ayırdığı adlar, yoksa tarayıcı kimliği; uygulamada tarayıcı "Uygulama" */
export function cihazOf(s: Pick<ErisimSatiri, "isletim" | "tarayici" | "ua" | "kaynak">): Cihaz {
  if (s.kaynak !== "web") return cihazYap(s.kaynak === "ios" ? "ios" : "android", "uygulama");
  const i = isletimAdindan(s.isletim), t = tarayiciAdindan(s.tarayici);
  if (i === "diger" && t === "diger") return uaCoz(s.ua);
  const u = uaCoz(s.ua);
  /* iPad sunucuda "iOS" görünür; tarayıcı kimliği ayırır */
  return cihazYap(i === "ios" && u.isletim === "ipados" ? "ipados" : i === "diger" ? u.isletim : i, t === "diger" ? u.tarayici : t);
}

/** Ekranda sayfa yolu: çözülmüş, ana sayfa adıyla */
export function yolEtiketi(yol: string | null | undefined): string {
  const y = String(yol ?? "").trim();
  if (!y) return "";
  if (y === "/") return "Ana sayfa";
  /* 74: uygulamanın giriş olayı */
  if (y === "/giris") return "Giriş yaptı";
  try { return decodeURIComponent(y); } catch { return y; }
}

const GUN = 86_400_000;
const yerelGun = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** "Şimdi" · "5 dk önce" · "3 sa önce" · "dün 19:51" · "24 Ara 08:15" */
export function zamanMetni(t: string | null | undefined, simdi = Date.now()): string {
  if (!t) return "";
  const d = new Date(t);
  const ms = simdi - d.getTime();
  if (!Number.isFinite(ms)) return "";
  if (ms < 60_000) return "Şimdi";
  if (ms < 3_600_000) return `${Math.floor(ms / 60_000)} dk önce`;
  const saat = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  const fark = Math.round((yerelGun(new Date(simdi)) - yerelGun(d)) / GUN);
  if (fark === 0) return `${Math.floor(ms / 3_600_000)} sa önce`;
  if (fark === 1) return `dün ${saat}`;
  return `${d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" })} ${saat}`;
}

/** Ziyaretleri güne göre gruplar (yeniden eskiye): Bugün, Dün, 23 Aralık… */
export function gunlereBol<T extends { zaman: string }>(liste: readonly T[], simdi = Date.now()): Array<{ gun: string; satirlar: T[] }> {
  const sonuc: Array<{ gun: string; satirlar: T[] }> = [];
  const bugun = yerelGun(new Date(simdi));
  for (const z of liste) {
    const d = new Date(z.zaman);
    if (!Number.isFinite(d.getTime())) continue;
    const fark = Math.round((bugun - yerelGun(d)) / GUN);
    const gun = fark === 0 ? "Bugün" : fark === 1 ? "Dün" : d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", ...(d.getFullYear() !== new Date(simdi).getFullYear() ? { year: "numeric" } : {}) });
    const son = sonuc[sonuc.length - 1];
    if (son && son.gun === gun) son.satirlar.push(z); else sonuc.push({ gun, satirlar: [z] });
  }
  return sonuc;
}

/** Otomatik engel seviyeleri (admin_ip_seviye_yaz); "ozel" elle ayarlanmış eşikler */
export const OTO_SEVIYE: ReadonlyArray<{ kod: string; ad: string }> = [
  { kod: "kapali", ad: "Kapalı" }, { kod: "dusuk", ad: "Düşük" }, { kod: "orta", ad: "Orta" }, { kod: "yuksek", ad: "Yüksek" },
];
/** Sayfa geçmişinin saklanması (saat; veritabanı en çok 168) */
export const GECMIS_SURE: ReadonlyArray<{ saat: number; ad: string }> = [{ saat: 24, ad: "1 gün" }, { saat: 72, ad: "3 gün" }, { saat: 168, ad: "7 gün" }];
/** Cihaz kayıtlarının saklanması (gün) */
export const CIHAZ_SURE: ReadonlyArray<{ gun: number; ad: string }> = [{ gun: 30, ad: "30 gün" }, { gun: 90, ad: "90 gün" }, { gun: 180, ad: "180 gün" }];

/** Cihaz kimliği (adresteki) geçerli mi — veritabanı denetimiyle aynı */
export const cihazKimligiMi = (v: unknown): v is string => typeof v === "string" && /^[A-Za-z0-9-]{16,64}$/.test(v);
