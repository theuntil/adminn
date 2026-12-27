/* ══════════════════════════════════════════════════════════════
   KİŞİ SAYFASI (46) — okur ve yazar ayrıntısı: veri okuma, biçim, doğrulama

   Uçlar: admin_hesap_ayrinti (başlık, sayılar, durum, yetki bayrakları),
   admin_hesap_liste (sayfalı listeler). Okuyucular sunucudan gelen her
   alanı türüne göre denetler; eksik ya da bozuk alan boş sayılır, ekran
   çökmez. Saf dosya: React yok, tek başına sınanır (test-kisi.ts).
   ══════════════════════════════════════════════════════════════ */

export type Nesne = Record<string, unknown>;

const nesne = (x: unknown): Nesne | null => (x && typeof x === "object" && !Array.isArray(x) ? (x as Nesne) : null);
const metin = (x: unknown): string | null => (typeof x === "string" && x.trim() !== "" ? x : null);
const sayi = (x: unknown): number => {
  const n = typeof x === "number" ? x : typeof x === "string" && x.trim() !== "" ? Number(x) : NaN;
  return Number.isFinite(n) ? n : 0;
};
const mantik = (x: unknown): boolean => x === true;
const tarih = (x: unknown): string | null => {
  const t = metin(x);
  return t && Number.isFinite(Date.parse(t)) ? t : null;
};
const KIMLIK = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const kimlikMi = (x: unknown): x is string => typeof x === "string" && KIMLIK.test(x);

/** Profil görselinin adresi: tam adres (Google/Apple) ya da CDN anahtarı */
export function gorselAdresi(cdn: string | null | undefined, anahtar: string | null, tam?: string | null): string | null {
  if (tam && /^https:\/\//i.test(tam)) return tam;
  if (!anahtar || !cdn) return null;
  return `${cdn.replace(/\/+$/, "")}/${anahtar.split("/").map(encodeURIComponent).join("/")}`;
}

export interface KisiYetki {
  /** kimlik: şifre ve giriş e-postasını değiştirebilir (47: ekip üyesinde yalnız sahip) */
  duzenle: boolean; kimlik: boolean; engelle: boolean; ip: boolean; ekip: boolean; posta: boolean;
  yorum: boolean; sikayet: boolean; denetim: boolean; haber: boolean;
}

export interface KisiSayilari {
  yorum: number; begeni: number; kayit: number; takip: number; takipci: number;
  sikayetYapti: number; sikayetAldi: number; haber: number; haberYayinda: number; haberTum: number;
  yorumBegeni: number; bildirimCihaz: number; cihaz: number; giris: number;
}

export interface PostaKutusuOzet {
  adres: string; kaynak: string; dondurma: string | null; gorunenAd: string | null;
  kullanimKb: number | null; kotaKb: number | null; rol: string | null;
}

export interface KisiAyrinti {
  id: string;
  /** veritabanı rolü: reader, author, editor, admin, reklam */
  rol: string;
  ad: string;
  gorunenAd: string;
  isim: string | null;
  soyad: string | null;
  kullaniciAdi: string | null;
  eposta: string | null;
  epostaDogrulandi: string | null;
  biyografi: string;
  unvan: string;
  dil: string | null;
  aktif: boolean;
  avatarKey: string | null;
  avatarTam: string | null;
  kapakKey: string | null;
  sehirId: string | null;
  sehirAd: string | null;
  sosyal: Record<string, string>;
  kayit: string | null;
  sonGorulme: string | null;
  sonGiris: string | null;
  sonEtkinlik: string | null;
  sonBasariliGiris: string | null;
  sonDogrulamaPostasi: string | null;
  kimlikOkunamadi: boolean;
  yontemler: string[];
  mfa: boolean;
  oturumSayisi: number | null;
  telefon: string | null;
  roller: Array<{ kod: string; ad: string; panel: boolean }>;
  kurucu: boolean;
  ben: boolean;
  postaAcik: boolean;
  dogrulamaPostasiAcik: boolean;
  postaKutusu: PostaKutusuOzet | null;
  sayilar: KisiSayilari;
  yetki: KisiYetki;
  bulten: { id: string; abone: boolean; siklik: string | null } | null;
  yorumYasagi: { bitis: string; sebep: string | null } | null;
  dogrudanYayin: boolean;
  istatistikGorebilir: boolean;
  yazarlarSayfasinda: boolean;
  /** 51: sitedeki Künye sayfasının ekip listesinde görünür (yalnız panel rolü olanlar) */
  kunyedeGoster: boolean;
  /** 51: rolü ya da kişiye özel izni haber yazmaya yetiyor (Yazarlık bölümü) */
  haberYazar: boolean;
}

export const SOSYAL_ANAHTARLAR = ["x", "instagram", "facebook", "youtube", "tiktok", "linkedin", "website"] as const;
export type SosyalAnahtar = (typeof SOSYAL_ANAHTARLAR)[number];

export function kisiAyrintiOku(x: unknown): KisiAyrinti | null {
  const o = nesne(x);
  if (!o || !kimlikMi(o.id)) return null;
  const s = nesne(o.sayilar2) ?? {};
  const y = nesne(o.yetki) ?? {};
  const k = nesne(o.kimlik) ?? {};
  const ot = nesne(o.oturum) ?? {};
  const po = nesne(o.posta) ?? {};
  const pk = nesne(o.posta_kutusu);
  const bu = nesne(o.bulten);
  const so = nesne(o.social_links) ?? {};
  const sosyal: Record<string, string> = {};
  for (const a of SOSYAL_ANAHTARLAR) {
    const v = metin(so[a]);
    if (v) sosyal[a] = v.slice(0, 300);
  }
  const gorunen = metin(o.display_name)?.trim() ?? "";
  const kAdi = metin(o.username);
  const yasakBitis = tarih(o.yorum_yasagi_bitis);
  return {
    id: o.id as string,
    rol: metin(o.role) ?? "reader",
    ad: gorunen || (kAdi ? `@${kAdi}` : "İsimsiz"),
    gorunenAd: gorunen,
    isim: metin(o.first_name),
    soyad: metin(o.last_name),
    kullaniciAdi: kAdi,
    eposta: metin(o.email),
    epostaDogrulandi: tarih(o.email_verified_at),
    biyografi: metin(o.bio) ?? "",
    unvan: metin(o.title) ?? "",
    dil: metin(o.locale),
    aktif: o.is_active !== false,
    avatarKey: metin(o.avatar_key),
    avatarTam: metin(o.avatar_url),
    kapakKey: metin(o.cover_key),
    sehirId: kimlikMi(o.city_id) ? (o.city_id as string) : null,
    sehirAd: metin(o.city_name),
    sosyal,
    kayit: tarih(k.kayit) ?? tarih(o.created_at),
    sonGorulme: tarih(o.last_seen_at),
    sonGiris: tarih(k.son_giris),
    sonEtkinlik: tarih(o.son_etkinlik),
    sonBasariliGiris: tarih(o.son_basarili_giris),
    sonDogrulamaPostasi: tarih(o.son_dogrulama_postasi),
    kimlikOkunamadi: k.okunamadi === true,
    yontemler: Array.isArray(k.yontemler) ? (k.yontemler as unknown[]).filter((v): v is string => typeof v === "string").slice(0, 10) : [],
    mfa: mantik(o.mfa),
    oturumSayisi: ot.okunamadi === true ? null : sayi(ot.sayi),
    telefon: metin(o.telefon),
    roller: Array.isArray(o.roller)
      ? (o.roller as unknown[]).map(nesne).filter((r): r is Nesne => !!r && typeof r.kod === "string")
          .map((r) => ({ kod: r.kod as string, ad: metin(r.ad) ?? (r.kod as string), panel: r.panel === true }))
      : [],
    kurucu: mantik(o.kurucu),
    ben: mantik(o.ben),
    postaAcik: mantik(po.acik),
    dogrulamaPostasiAcik: mantik(po.dogrulama),
    postaKutusu: pk && metin(pk.adres)
      ? {
          adres: pk.adres as string, kaynak: metin(pk.kaynak) ?? "", dondurma: metin(pk.dondurma), gorunenAd: metin(pk.gorunen_ad),
          kullanimKb: pk.kullanim_kb === null || pk.kullanim_kb === undefined ? null : sayi(pk.kullanim_kb),
          kotaKb: pk.kota_kb === null || pk.kota_kb === undefined ? null : sayi(pk.kota_kb), rol: metin(pk.rol),
        }
      : null,
    sayilar: {
      yorum: sayi(s.yorum), begeni: sayi(s.begeni), kayit: sayi(s.kayit), takip: sayi(s.takip), takipci: sayi(s.takipci),
      sikayetYapti: sayi(s.sikayet_yapti), sikayetAldi: sayi(s.sikayet_aldi), haber: sayi(s.haber), haberYayinda: sayi(s.haber_yayinda), haberTum: sayi(s.haber_tum),
      yorumBegeni: sayi(s.yorum_begeni), bildirimCihaz: sayi(s.bildirim_cihaz), cihaz: sayi(s.cihaz), giris: sayi(s.giris),
    },
    yetki: {
      duzenle: mantik(y.duzenle), kimlik: mantik(y.kimlik), engelle: mantik(y.engelle), ip: mantik(y.ip), ekip: mantik(y.ekip), posta: mantik(y.posta),
      yorum: mantik(y.yorum), sikayet: mantik(y.sikayet), denetim: mantik(y.denetim), haber: mantik(y.haber),
    },
    bulten: bu && kimlikMi(bu.id) ? { id: bu.id as string, abone: bu.abone === true, siklik: metin(bu.siklik) } : null,
    yorumYasagi: yasakBitis ? { bitis: yasakBitis, sebep: metin(o.yorum_yasagi_sebep) } : null,
    dogrudanYayin: mantik(o.dogrudan_yayin),
    istatistikGorebilir: o.istatistik_gorebilir !== false,
    yazarlarSayfasinda: mantik(o.yazarlar_sayfasinda),
    kunyedeGoster: mantik(o.kunyede_goster),
    haberYazar: mantik(o.haber_yazar),
  };
}

/** Ekip üyesi: panele girebilen (panel rolü olan) hesap — roller, izinler, kurumsal e-posta, künye */
export function ekipUyesiMi(k: Pick<KisiAyrinti, "rol" | "roller">): boolean {
  return k.rol === "author" || k.rol === "editor" || k.rol === "admin" || k.roller.some((r) => r.panel);
}

/** 51: Yazarlık bölümü: haber yazabilen ya da haberi olan hesap (moderatör, analist, reklam yöneticisi değil) */
export function yazarMi(k: Pick<KisiAyrinti, "haberYazar" | "sayilar">): boolean {
  return k.haberYazar || k.sayilar.haberTum > 0;
}

export function rolEtiketi(k: Pick<KisiAyrinti, "rol" | "roller" | "kurucu">): string {
  if (k.kurucu) return "Kurucu";
  const panel = k.roller.filter((r) => r.panel);
  if (panel.length) return panel.map((r) => r.ad).join(" · ");
  return ({ reader: "Okur", author: "Yazar", editor: "Editör", admin: "Yönetici", reklam: "Reklam hesabı" } as Record<string, string>)[k.rol] ?? "Okur";
}

/* ── LİSTELER ─────────────────────────────────────────────────── */

export type ListeTuru =
  | "yorum" | "begeni" | "kayit" | "takip" | "takipci" | "sikayet" | "haber" | "etkinlik"
  | "oturum" | "cihaz" | "giris" | "bildirim_cihaz";

export interface KapakNesnesi { storage_key?: unknown; poster_key?: unknown; type?: unknown; variants?: unknown }

export interface YorumSatiri {
  id: string; metin: string; durum: string; zaman: string | null; yanit: boolean; sikayet: number; begeni: number;
  haberId: string | null; haberBaslik: string | null;
}
export interface HaberBagSatiri {
  haberId: string; baslik: string; durum: string; yayin: string | null; silindi: boolean; zaman: string | null;
  kategori: string | null; kapak: KapakNesnesi | null;
}
export interface TakipSatiri {
  id: string; tur: string; hedefId: string | null; zaman: string | null; bildirim: boolean; hedefAd: string | null;
}
export interface TakipciSatiri {
  id: string; zaman: string | null; kisiId: string; ad: string; kullaniciAdi: string | null;
  avatarKey: string | null; avatarTam: string | null; rol: string; aktif: boolean;
}
export interface SikayetSatiri {
  id: string; tur: string; sebep: string; aciklama: string | null; durum: string; karar: string | null; zaman: string | null;
  yon: "yapti" | "aldi"; yorumId: string | null; yorumMetni: string | null; haberId: string | null; haberBaslik: string | null;
  bildirenAd: string | null; yazanAd: string | null;
}
export interface HaberSatiri {
  id: string; baslik: string; durum: string; yayin: string | null; olusturma: string | null; kategori: string | null;
  yorum: number; begeni: number; bekliyor: boolean; kapak: KapakNesnesi | null;
}
export interface EtkinlikSatiri {
  tur: string; zaman: string | null; anahtar: string; metin: string | null; haberId: string | null;
  haberBaslik: string | null; ek: string | null; basarili: boolean | null;
}
/** 74: `kaynak` oturumun platformu (web · ios · android); `erisim` aynı hesabın ilgili Erişim kaydı (cihaz kimliği) */
export interface OturumSatiri {
  id: string; baslangic: string | null; son: string | null; ua: string | null; ip: string | null; aal: string | null;
  kaynak: Platform; erisim: string | null;
}
export type Platform = "web" | "ios" | "android";
const platformOku = (x: unknown): Platform => (x === "ios" || x === "android" ? x : "web");
export interface CihazSatiri {
  id: string; ip: string | null; ulke: string | null; tarayici: string | null; isletim: string | null; ua: string | null;
  ilk: string | null; son: string | null; ziyaret: number; engelli: boolean;
}
export interface GirisSatiri {
  id: string; zaman: string | null; olay: string; yontem: string | null; basarili: boolean;
  /** 74: girişin platformu (bilinmiyorsa null — kimlik servisinin kancası yazdıysa) ve Erişim kaydı */
  kaynak: Platform | null; erisim: string | null; ag: string | null;
}
export interface BildirimCihazSatiri {
  id: string; platform: string; surum: string | null; bildirimAcik: boolean; durduruldu: boolean; aktif: boolean;
  son: string | null; sonBildirim: string | null; sehir: string | null;
}

export interface ListeSayfasi<T> { satirlar: T[]; toplam: number; sayfa: number; boyut: number; okunamadi: boolean }

const kapakOku = (x: unknown): KapakNesnesi | null => {
  const o = nesne(x);
  return o && (metin(o.storage_key) || metin(o.poster_key)) ? (o as KapakNesnesi) : null;
};

const SATIR_OKU: { [K in ListeTuru]: (o: Nesne) => unknown } = {
  yorum: (o) => kimlikMi(o.id) ? {
    id: o.id, metin: metin(o.metin) ?? "", durum: metin(o.durum) ?? "pending", zaman: tarih(o.zaman), yanit: o.yanit === true,
    sikayet: sayi(o.sikayet), begeni: sayi(o.begeni), haberId: kimlikMi(o.haber_id) ? o.haber_id : null, haberBaslik: metin(o.haber_baslik),
  } satisfies YorumSatiri : null,
  begeni: (o) => haberBagOku(o),
  kayit: (o) => haberBagOku(o),
  takip: (o) => {
    const h = nesne(o.hedef) ?? {};
    return typeof o.id === "number" || typeof o.id === "string" ? {
      id: String(o.id), tur: metin(o.tur) ?? "", hedefId: kimlikMi(o.hedef_id) ? o.hedef_id : null, zaman: tarih(o.zaman),
      bildirim: o.bildirim === true, hedefAd: metin(h.ad),
    } satisfies TakipSatiri : null;
  },
  takipci: (o) => kimlikMi(o.kisi_id) ? {
    id: String(o.id ?? o.kisi_id), zaman: tarih(o.zaman), kisiId: o.kisi_id, ad: metin(o.ad) ?? "İsimsiz", kullaniciAdi: metin(o.username),
    avatarKey: metin(o.avatar_key), avatarTam: metin(o.avatar_url), rol: metin(o.rol) ?? "reader", aktif: o.aktif !== false,
  } satisfies TakipciSatiri : null,
  sikayet: (o) => kimlikMi(o.id) ? {
    id: o.id, tur: metin(o.tur) ?? "yorum", sebep: metin(o.sebep) ?? "diger", aciklama: metin(o.aciklama), durum: metin(o.durum) ?? "yeni",
    karar: metin(o.karar), zaman: tarih(o.zaman), yon: o.yon === "yapti" ? "yapti" : "aldi", yorumId: kimlikMi(o.comment_id) ? o.comment_id : null,
    yorumMetni: metin(o.yorum_metni), haberId: kimlikMi(o.haber_id) ? o.haber_id : null, haberBaslik: metin(o.haber_baslik),
    bildirenAd: metin(o.bildiren_ad), yazanAd: metin(o.yazan_ad),
  } satisfies SikayetSatiri : null,
  haber: (o) => kimlikMi(o.id) ? {
    id: o.id, baslik: metin(o.baslik) ?? "(başlıksız)", durum: metin(o.durum) ?? "draft", yayin: tarih(o.published_at),
    olusturma: tarih(o.created_at), kategori: metin(o.kategori), yorum: sayi(o.yorum), begeni: sayi(o.begeni),
    bekliyor: o.degisiklik_bekliyor === true, kapak: kapakOku(o.kapak),
  } satisfies HaberSatiri : null,
  etkinlik: (o) => metin(o.tur) && metin(o.anahtar) ? {
    tur: o.tur as string, zaman: tarih(o.zaman), anahtar: o.anahtar as string, metin: metin(o.metin),
    haberId: kimlikMi(o.haber_id) ? o.haber_id : null, haberBaslik: metin(o.haber_baslik), ek: metin(o.ek),
    basarili: typeof o.basarili === "boolean" ? o.basarili : null,
  } satisfies EtkinlikSatiri : null,
  oturum: (o) => kimlikMi(o.id) ? {
    id: o.id, baslangic: tarih(o.baslangic), son: tarih(o.son), ua: metin(o.ua), ip: metin(o.ip), aal: metin(o.aal),
    kaynak: platformOku(o.kaynak), erisim: metin(o.erisim),
  } satisfies OturumSatiri : null,
  cihaz: (o) => o.id !== undefined && o.id !== null ? {
    id: String(o.id), ip: metin(o.ip), ulke: metin(o.ulke), tarayici: metin(o.tarayici), isletim: metin(o.isletim), ua: metin(o.ua),
    ilk: tarih(o.ilk_gorulme), son: tarih(o.son_gorulme), ziyaret: sayi(o.ziyaret), engelli: o.engelli === true,
  } satisfies CihazSatiri : null,
  giris: (o) => o.id !== undefined && o.id !== null ? {
    id: String(o.id), zaman: tarih(o.zaman), olay: metin(o.olay) ?? "", yontem: metin(o.yontem), basarili: o.basarili === true,
    kaynak: o.kaynak === "web" || o.kaynak === "ios" || o.kaynak === "android" ? o.kaynak : null, erisim: metin(o.cihaz), ag: metin(o.ag),
  } satisfies GirisSatiri : null,
  bildirim_cihaz: (o) => o.id !== undefined && o.id !== null ? {
    id: String(o.id), platform: metin(o.platform) ?? "web", surum: metin(o.uygulama_surumu), bildirimAcik: o.bildirim_acik !== false,
    durduruldu: o.yonetici_durdurdu === true, aktif: o.aktif !== false, son: tarih(o.son_gorulme), sonBildirim: tarih(o.son_bildirim),
    sehir: metin(o.sehir),
  } satisfies BildirimCihazSatiri : null,
};

function haberBagOku(o: Nesne): HaberBagSatiri | null {
  if (!kimlikMi(o.haber_id)) return null;
  return {
    haberId: o.haber_id, baslik: metin(o.baslik) ?? "(başlıksız)", durum: metin(o.durum) ?? "published", yayin: tarih(o.published_at),
    silindi: o.silindi === true, zaman: tarih(o.zaman), kategori: metin(o.kategori), kapak: kapakOku(o.kapak),
  };
}

export interface ListeSatirlari {
  yorum: YorumSatiri; begeni: HaberBagSatiri; kayit: HaberBagSatiri; takip: TakipSatiri; takipci: TakipciSatiri;
  sikayet: SikayetSatiri; haber: HaberSatiri; etkinlik: EtkinlikSatiri; oturum: OturumSatiri; cihaz: CihazSatiri;
  giris: GirisSatiri; bildirim_cihaz: BildirimCihazSatiri;
}

export function listeOku<K extends ListeTuru>(tur: K, x: unknown): ListeSayfasi<ListeSatirlari[K]> {
  const o = nesne(x) ?? {};
  const ham = Array.isArray(o.satirlar) ? (o.satirlar as unknown[]) : [];
  const satirlar = ham.map(nesne).filter((s): s is Nesne => !!s).map((s) => SATIR_OKU[tur](s))
    .filter((s): s is ListeSatirlari[K] => s !== null);
  return {
    satirlar, toplam: Math.max(sayi(o.toplam), satirlar.length), sayfa: Math.max(1, sayi(o.sayfa) || 1),
    boyut: Math.max(1, sayi(o.boyut) || 20), okunamadi: o.okunamadi === true,
  };
}

/** Sonraki sayfa var mı (gelen satır sayısına göre) */
export function dahaVar(yuklenen: number, toplam: number): boolean {
  return yuklenen < toplam;
}

/* ── BİÇİM ────────────────────────────────────────────────────── */

const AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

/** "18 Ara 2026" (yıl bu yılsa yazılmaz) */
export function tarihKisa(iso: string | null, simdi = Date.now()): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return "—";
  const yil = d.getFullYear() !== new Date(simdi).getFullYear() ? ` ${d.getFullYear()}` : "";
  return `${d.getDate()} ${AYLAR[d.getMonth()]}${yil}`;
}

/** Ne zamandır üye (49): "bugün", "12 gün önce", "3 ay önce", "1 yıl önce", "2 yıl 3 ay önce" */
export function uyelikSuresi(iso: string | null, simdi = Date.now()): string {
  if (!iso) return "—";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "—";
  const gun = Math.floor((simdi - t) / 86_400_000);
  if (gun < 1) return "bugün";
  const d = new Date(t), n = new Date(simdi);
  let ay = (n.getFullYear() - d.getFullYear()) * 12 + (n.getMonth() - d.getMonth());
  if (n.getDate() < d.getDate()) ay -= 1;
  if (ay < 1) return `${gun} gün önce`;
  if (ay < 12) return `${ay} ay önce`;
  const yil = Math.floor(ay / 12), kalanAy = ay % 12;
  return kalanAy ? `${yil} yıl ${kalanAy} ay önce` : `${yil} yıl önce`;
}

/** "18 Ara 2026, 14:05" */
export function tarihSaat(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return "—";
  return `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** "şimdi", "5 dk önce", "3 sa önce", "dün", "4 gün önce", sonra tarih */
export function zamanOnce(iso: string | null, simdi = Date.now()): string {
  if (!iso) return "—";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "—";
  const dk = Math.floor((simdi - t) / 60_000);
  if (dk < 1) return "şimdi";
  if (dk < 60) return `${dk} dk önce`;
  const sa = Math.floor(dk / 60);
  if (sa < 24) return `${sa} sa önce`;
  const gun = Math.floor(sa / 24);
  if (gun === 1) return "dün";
  if (gun < 7) return `${gun} gün önce`;
  return tarihKisa(iso, simdi);
}

/** Gün başlığı: "Bugün", "Dün", "18 Aralık 2026" */
const AYLAR_UZUN = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
export function gunBasligi(iso: string | null, simdi = Date.now()): string {
  if (!iso) return "Tarihsiz";
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return "Tarihsiz";
  const bugun = new Date(simdi);
  const fark = Math.round((new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate()).getTime()
    - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 86_400_000);
  if (fark === 0) return "Bugün";
  if (fark === 1) return "Dün";
  return `${d.getDate()} ${AYLAR_UZUN[d.getMonth()]} ${d.getFullYear()}`;
}

export function sayiMetni(n: number): string {
  return Math.max(0, Math.round(n)).toLocaleString("tr-TR");
}

export function basHarfler(ad: string): string {
  const p = ad.replace(/^@/, "").trim().split(/\s+/).filter(Boolean);
  return (p.slice(0, 2).map((x) => x[0] ?? "").join("") || "?").toLocaleUpperCase("tr");
}

/** İki harfli ülke kodu → bayrak (bölgesel gösterge harfleri); geçersizse boş */
export function bayrak(kod: string | null | undefined): string {
  const k = (kod ?? "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(k) || k === "XX") return "";
  return String.fromCodePoint(...[...k].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export type CihazTuru = "masaustu" | "telefon" | "tablet" | "uygulama" | "bilinmiyor";

/**
 * Tarayıcı kimliği → "Chrome · Windows", "Safari · iPhone", "iOS uygulaması".
 * Yalnız gösterim içindir; hiçbir karar buna dayanmaz.
 */
export function cihazAdi(ua: string | null | undefined): { ad: string; tur: CihazTuru } {
  const u = (ua ?? "").slice(0, 500);
  if (!u.trim()) return { ad: "Bilinmeyen cihaz", tur: "bilinmiyor" };
  if (/CFNetwork|Darwin\//.test(u) && !/Mozilla/.test(u)) return { ad: "iOS uygulaması", tur: "uygulama" };
  if (/okhttp|Dalvik\//i.test(u) && !/Mozilla/.test(u)) return { ad: "Android uygulaması", tur: "uygulama" };
  if (/^(node|undici|axios|curl|python|go-http)/i.test(u)) return { ad: "Sunucu isteği", tur: "bilinmiyor" };
  const tarayici =
    /Edg(A|iOS)?\//.test(u) ? "Edge"
    : /OPR\/|Opera/.test(u) ? "Opera"
    : /SamsungBrowser\//.test(u) ? "Samsung Internet"
    : /YaBrowser\//.test(u) ? "Yandex"
    : /Firefox\/|FxiOS\//.test(u) ? "Firefox"
    : /CriOS\/|Chrome\//.test(u) ? "Chrome"
    : /Safari\//.test(u) && /Version\//.test(u) ? "Safari"
    : null;
  const ipad = /iPad/.test(u) || (/Macintosh/.test(u) && /Mobile\//.test(u));
  const isletim =
    /iPhone/.test(u) ? "iPhone"
    : ipad ? "iPad"
    : /Android/.test(u) ? (/Mobile/.test(u) ? "Android telefon" : "Android tablet")
    : /Windows NT/.test(u) ? "Windows"
    : /CrOS/.test(u) ? "ChromeOS"
    : /Mac OS X|Macintosh/.test(u) ? "Mac"
    : /Linux/.test(u) ? "Linux"
    : null;
  const tur: CihazTuru = /iPhone/.test(u) || (/Android/.test(u) && /Mobile/.test(u)) ? "telefon"
    : ipad || /Android/.test(u) ? "tablet"
    : isletim ? "masaustu" : "bilinmiyor";
  const ad = [tarayici, isletim].filter(Boolean).join(" · ");
  return { ad: ad || "Bilinmeyen tarayıcı", tur };
}

/* ── ADLAR ────────────────────────────────────────────────────── */

export const YORUM_DURUM: Record<string, { ad: string; ton: Ton }> = {
  approved: { ad: "Yayında", ton: "iyi" },
  pending: { ad: "Onay bekliyor", ton: "uyari" },
  rejected: { ad: "Gizli", ton: "notr" },
  spam: { ad: "Spam", ton: "kotu" },
  deleted: { ad: "Silindi", ton: "notr" },
};
export const HABER_DURUM: Record<string, { ad: string; ton: Ton }> = {
  published: { ad: "Yayında", ton: "iyi" },
  draft: { ad: "Taslak", ton: "notr" },
  pending_review: { ad: "Onay bekliyor", ton: "uyari" },
  scheduled: { ad: "Planlandı", ton: "bilgi" },
  rejected: { ad: "Reddedildi", ton: "kotu" },
  archived: { ad: "Arşivde", ton: "notr" },
};
export const SIKAYET_SEBEP: Record<string, string> = {
  spam: "Spam", taciz: "Taciz", nefret: "Nefret söylemi", yaniltici: "Yanıltıcı", uygunsuz: "Uygunsuz", telif: "Telif", diger: "Diğer",
};
export const SIKAYET_DURUM: Record<string, { ad: string; ton: Ton }> = {
  yeni: { ad: "Açık", ton: "kotu" },
  inceleniyor: { ad: "İnceleniyor", ton: "uyari" },
  kapatildi: { ad: "Çözüldü", ton: "iyi" },
};
export const TAKIP_TUR: Record<string, string> = {
  yazar: "Yazar", kaynak: "Kaynak", kategori: "Kategori", sehir: "Şehir", konu: "Konu",
};
export const GIRIS_OLAY: Record<string, string> = {
  kayit: "Kayıt",
  giris: "Giriş", giris_basarisiz: "Hatalı giriş", hatali_sifre: "Hatalı şifre", kilitli: "Hesap geçici kilitlendi",
  reddedildi: "Giriş reddedildi", cikis: "Çıkış", yenileme: "Oturum yenilendi", mfa: "İki adımlı doğrulama",
};
export const GIRIS_YONTEM: Record<string, string> = {
  password: "Şifre", oauth: "Google / Apple", otp: "E-posta kodu", magiclink: "E-posta kodu", totp: "Doğrulama uygulaması",
  token_refresh: "Oturum yenileme", sso: "Tek oturum", email: "E-posta", apple: "Apple", google: "Google",
};
/** 74: platform adı (oturum, giriş geçmişi) */
export const PLATFORM_ADI: Record<"web" | "ios" | "android", string> = { web: "Web", ios: "iOS uygulaması", android: "Android uygulaması" };
export const KIMLIK_YONTEM: Record<string, string> = {
  email: "E-posta ve şifre", google: "Google", apple: "Apple", phone: "Telefon",
};

export type Ton = "iyi" | "uyari" | "kotu" | "notr" | "bilgi";

/** Etkinlik satırının cümlesi */
export function etkinlikMetni(e: EtkinlikSatiri, eylemAdi: (k: string) => string = (k) => k): string {
  const t = e.haberBaslik ? `“${e.haberBaslik}”` : null;
  switch (e.tur) {
    case "yorum": return t ? `${t} haberine yorum yazdı` : "Bir habere yorum yazdı";
    case "begeni": return t ? `${t} haberini beğendi` : "Bir haberi beğendi";
    case "kayit": return t ? `${t} haberini kaydetti` : "Bir haberi kaydetti";
    case "takip": {
      const tur = TAKIP_TUR[e.ek ?? ""] ?? "Hedef";
      return e.metin ? `${e.metin} (${tur}) takip etmeye başladı` : `Yeni takip (${tur})`;
    }
    case "yorum_begeni": return t ? `${t} haberindeki bir yorumu beğendi` : "Bir yorumu beğendi";
    case "sikayet": {
      const neyi = e.ek === "haber" ? (t ? `${t} haberini` : "Bir haberi") : "Bir yorumu";
      return `${neyi} şikâyet etti (${SIKAYET_SEBEP[e.metin ?? ""] ?? "diğer"})`;
    }
    case "haber_olustur": return t ? `${t} haberini oluşturdu` : "Bir haber oluşturdu";
    case "haber_yayin": return t ? `${t} haberi yayımlandı` : "Bir haberi yayımlandı";
    case "giris": {
      const olay = GIRIS_OLAY[e.metin ?? ""] ?? (e.basarili === false ? "Başarısız giriş" : "Giriş");
      const yontem = e.ek ? GIRIS_YONTEM[e.ek] ?? e.ek : null;
      return yontem ? `${olay} · ${yontem}` : olay;
    }
    case "panel": return `Panelde: ${eylemAdi(e.metin ?? "")}`;
    default: return e.tur;
  }
}

/* ── DOĞRULAMA ────────────────────────────────────────────────── */

const AYRILMIS_AD = new Set(["admin", "administrator", "root", "system", "api", "www", "moderator", "mod", "support",
  "destek", "yonetici", "kuzeybati", "kuzeybatihaber", "haber", "editor", "null", "undefined"]);

/** Kullanıcı adı (okurun kuralı): 3–24, küçük harf, rakam, tire; boşsa hata yok (değişmez) */
export function kullaniciAdiHatasi(x: string): string | null {
  const v = x.trim();
  if (!v) return null;
  if (v.length < 3 || v.length > 24) return "3–24 karakter olmalı.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)) return "Yalnız küçük harf, rakam ve tire (başta ve sonda tire olmaz).";
  if (AYRILMIS_AD.has(v)) return "Bu kullanıcı adı kullanılamaz.";
  return null;
}

/** Görünen ad 1–80 karakter (veritabanı kuralı) */
export function adHatasi(x: string): string | null {
  const v = x.trim();
  if (!v) return "Ad boş olamaz.";
  if (v.length > 80) return "En çok 80 karakter.";
  return null;
}

export function epostaGecerli(x: string): boolean {
  const v = x.trim();
  return v.length <= 254 && /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/.test(v);
}

/** Kullanıcı adı önerisi: Türkçe harfler sadeleşir, boşluk tire olur */
export function kullaniciAdiOner(x: string): string {
  return x.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s")
    .replace(/ö/g, "o").replace(/ç/g, "c").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24).replace(/-+$/g, "");
}

/** Sosyal bağlantı alanı: platform adresi ya da @ad yazılabilir; sunucu sadeleştirir (kb_sosyal_temizle) */
export function sosyalHatasi(anahtar: SosyalAnahtar, x: string): string | null {
  const v = x.trim();
  if (!v) return null;
  if (v.length > 300) return "En çok 300 karakter.";
  if (anahtar === "website") return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(v) ? null : "Adres https:// ile başlamalı.";
  if (/\s/.test(v)) return "Boşluk olmamalı.";
  return null;
}

/* ── KİMLİK SERVİSİ YANITLARI ─────────────────────────────────── */

/**
 * Kimlik servisinin yanıtı → yöneticiye gösterilecek cümle (başarıda null).
 * Servis yapılandırılmamışsa (503 mail_not_configured) bunu açıkça söyler.
 */
export function kisiIslemHatasi(islem: "sifre_kodu" | "parola" | "eposta", durum: number, kod: unknown): { ileti: string; durum: number } | null {
  if (durum >= 200 && durum < 300) return null;
  const k = typeof kod === "string" ? kod : "";
  if (k === "mail_not_configured" || durum === 503 && !k) {
    return { ileti: "Kimlik servisine ulaşılamıyor (panel yönetim konteynerinin dışında çalışıyor olabilir).", durum: 503 };
  }
  if (durum === 429 || k === "rate_limited") return { ileti: "Çok sık denendi; biraz bekleyip yeniden dene.", durum: 429 };
  if (k === "unreachable") return { ileti: "Kimlik servisine ulaşılamadı.", durum: 502 };
  if (k === "not_supported") return { ileti: "Kimlik servisi bu sürümde bu işlemi bilmiyor; paneli ve servisi aynı paketten kurun.", durum: 501 };
  if (k === "invalid_or_expired" || k === "invalid_ticket") return { ileti: "İşlemin süresi doldu; yeniden dene.", durum: 400 };
  if (k === "weak_password") return { ileti: "Şifre çok zayıf ya da kısa (en az 10 karakter).", durum: 400 };
  if (k === "email_exists") return { ileti: "Bu e-posta başka bir hesapta.", durum: 409 };
  if (k === "invalid_email") return { ileti: "E-posta adresi geçersiz.", durum: 400 };
  if (k === "forbidden" || durum === 401 || durum === 403) return { ileti: "Kimlik servisi isteği reddetti (panel anahtarı uyuşmuyor).", durum: 502 };
  return {
    ileti: islem === "sifre_kodu" ? "Sıfırlama kodu gönderilemedi; biraz sonra yeniden dene."
      : islem === "parola" ? "Şifre değiştirilemedi." : "E-posta değiştirilemedi.",
    durum: 502,
  };
}

/** Doğrulama e-postası ucunun sonucu → bildirim */
export function dogrulamaSonucu(x: unknown): { tamam: boolean; baslik: string; metin?: string } {
  const o = nesne(x) ?? {};
  if (o.ok === true) return { tamam: true, baslik: "Doğrulama e-postası gönderildi", metin: metin(o.email) ?? undefined };
  switch (o.sebep) {
    case "zaten": return { tamam: false, baslik: "E-posta zaten doğrulanmış" };
    case "eposta_yok": return { tamam: false, baslik: "Bu hesabın e-posta adresi yok" };
    case "bekle": return { tamam: false, baslik: "Biraz bekle", metin: `Yeni bağlantı ${Math.max(1, sayi(o.bekle))} sn sonra gönderilebilir.` };
    case "sinir": return { tamam: false, baslik: "Saatlik sınır doldu", metin: "Bir saatte en çok 5 doğrulama e-postası gider." };
    case "mail_kapali": return { tamam: false, baslik: "E-posta gönderimi kapalı", metin: "Ayarlar › E-posta'da gönderimi ve doğrulama postasını açın." };
    default: return { tamam: false, baslik: "Gönderilemedi" };
  }
}
