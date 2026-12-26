/* ══════════════════════════════════════════════════════════════
   POSTA YÖNETİMİ (yama 317i · 30s) — tek kaynak: kendi posta sunucumuz (Stalwart)
   Sunucu yanıtlarını okuma ve ekran kararları (saf; test-posta-yonetim.ts sınıyor).

   Uçlar: admin_posta_durum · admin_posta_ayrinti · posta_kutularim ·
          admin_posta_komut · admin_posta_komut_durum · admin_posta_gonderen_sec ·
          admin_posta_kutu_ata · admin_posta_eski_kaldir · kurumsal_posta_durum

   ┌─ SIR YOK ⚠️ ───────────────────────────────────────────────────┐
   │ Bu modül yalnız okur ve denetler. Parolalar ekranda kasanın      │
   │ açık anahtarıyla, sunucunun verdiği bağlama (stalwart/posta_sifre│
   │ @<sunucu>) şifrelenir; bot aynı bağlamla çözer.                  │
   └──────────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */
import { yerelAdDenetle } from "./posta-sifre";

export type HesapTuru = "kisi" | "grup";
export type Dondurma = "giris" | "tam";
export type SunucuRolu = "kullanici" | "yonetici" | "ozel";
export type KomutDurumu = "bekliyor" | "calisiyor" | "tamam" | "hata";

export interface PostaKisi { id: string; ad: string; rol: string; eposta: string | null }

export interface PostaHesabi {
  adres: string;
  kutuId: string | null;
  /** stalwart: posta sunucusunda; hostinger: emekli kaynaktan kalan ayna satırı (yönetilmez) */
  kaynak: "stalwart" | "hostinger";
  tur: HesapTuru;
  gorunenAd: string | null;
  rol: SunucuRolu | null;
  dondurma: Dondurma | null;
  kullanimBayt: number | null;
  kotaBayt: number | null;
  olusturma: string | null;
  eszitlendi: string | null;
  /** silinemez, dondurulamaz, adı değişmez (sistem göndereni, sunucu yöneticisi) */
  korunan: boolean;
  /** sistem postası bu hesaptan (ya da takma adından) gidiyor */
  sistem: boolean;
  gruplar: string[];
  takmaAdlar: string[];
  kullanici: PostaKisi | null;
  /** 61: kutuya sahibinin yanında bağlanan kişi sayısı */
  erisimSayisi: number;
}

export interface PostaListesi { listeId: string | null; adres: string; aciklama: string | null; alicilar: string[]; eszitlendi: string | null }

export interface PostaKomutu {
  id: number; tur: string; adres: string | null; durum: KomutDurumu; ileti: string | null;
  istendiAt: string | null; bittiAt: string | null; isteyen: string | null;
}

export interface Kisitlama { id: string | null; sinir: number; haric: string | null; at: string | null }

export interface PostaBaglantisi {
  etkin: boolean;
  sunucu: string | null;
  alanAdi: string | null;
  gonderen: string | null;
  kotaYazarMb: number;
  kotaEditorMb: number;
  gonderimSiniri: number;
  anahtar: boolean;
  anahtarIpucu: string | null;
  sonBasariAt: string | null;
  sonHataAt: string | null;
  sonHata: string | null;
  sonHataKodu: string | null;
  eszitleme: string | null;
  hesapSayisi: number | null;
  surum: string | null;
  kisitlama: Kisitlama | null;
  /** sunucunun önerdiği DNS kayıtları (BIND bölge dosyası; bot 6 saatte bir okur) */
  dns: string | null;
}

export interface PostaKasa { kimlik: string; acikAnahtar: string; baglam: string | null }

export interface EskiSaglayici { id: string; tip: string; ad: string; etkin: boolean; sir: boolean }

export interface PostaDurumu {
  /** 61: posta parolasını yalnız sahip belirler (düğmeler yalnız sahipte; sunucu da denetler) */
  sahipRolu: boolean;
  baglanti: PostaBaglantisi | null;
  kasa: PostaKasa | null;
  hesaplar: PostaHesabi[];
  listeler: PostaListesi[];
  yakala: string | null;
  eski: { saglayicilar: EskiSaglayici[]; kutular: number };
  komutlar: PostaKomutu[];
  personel: PostaKisi[];
}

export interface Yonlendirme { kural: string; hedef: string; kopyaTut: boolean; etkin: boolean }
export interface OtomatikYanit { kural: string; konu: string; govde: string; baslangic: string | null; bitis: string | null }
export interface IslemKaydi { eylem: string; zaman: string | null; kisi: string | null; ayrinti: Record<string, unknown> }

export interface PostaAyrinti extends PostaHesabi {
  takmaAyrinti: Array<{ adres: string; etkin: boolean }>;
  grupBilgi: Array<{ adres: string; gorunenAd: string | null }>;
  uyeler: Array<{ adres: string; gorunenAd: string | null }> | null;
  listeAdresleri: string[];
  yonlendirmeler: Yonlendirme[];
  otomatikYanit: OtomatikYanit | null;
  tumunuYakala: { kutu: string; etkin: boolean } | null;
  kuralEszitleme: string | null;
  islemler: IslemKaydi[];
  bekleyen: boolean;
}

/** 61: paylasilan — kutuya sahibinin yanında bağlanılan kutu (tam ya da yalnız okuma) */
export type Iliski = "kendi" | "ortak" | "baskasi" | "paylasilan";
export type KutuYetkisi = "tam" | "okuma";

export interface KutuBilgisi {
  adres: string;
  iliski: Iliski;
  tur: HesapTuru;
  gorunenAd: string | null;
  /** ortak kutunun üyesi (ortak kutu bileti alabilir) */
  uye: boolean;
  /** kurucunun kutusu: yalnız kurucu açar */
  kilitli: boolean;
  sahip: { id: string; ad: string } | null;
  dondurma: Dondurma | null;
  kullanimBayt: number | null;
  kotaBayt: number | null;
  /** 53: sablon — giden posta sitenin şablonuyla (ayar satırı yoksa öntanımlı açık).
   *  68: gizlilik — "Mail gizliliği": uzak görseller gizlenir, iletide tek tıkla gösterilir (öntanımlı kapalı) */
  ayar: { gorunenAd: string | null; imza: string | null; sablon: boolean; gizlilik: boolean } | null;
  /** 53: kutu sahibinin profil fotoğrafı (depo anahtarı; ortak kutuda yok) */
  avatar: string | null;
  /** 61: bağlanılan kutuda erişim (kendi kutusunda tam; başkasının kutusunda yok) */
  yetki: KutuYetkisi | null;
  /** 61: gelen kutusundaki okunmamış posta (yalnız kendi, bağlanılan, üyesi olunan ve yöneticiye sahipsiz kutuda) */
  okunmamis: number | null;
}

export interface Kutularim { izin: boolean; yonetici: boolean; hazir: boolean; gorunenAd: string | null; kutular: KutuBilgisi[]; sahipRolu: boolean }

/* ── okuma yardımcıları ─────────────────────────────────────────── */

const nesne = (x: unknown): Record<string, unknown> => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const dizi = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const metin = (x: unknown): string => (typeof x === "string" ? x : "");
const metinYa = (x: unknown): string | null => (typeof x === "string" && x.trim() ? x : null);
const sayiYa = (x: unknown): number | null => {
  const n = typeof x === "number" ? x : typeof x === "string" && x.trim() ? Number(x) : NaN;
  return Number.isFinite(n) ? n : null;
};
const tamsayi = (x: unknown, ontanim: number): number => {
  const n = sayiYa(x);
  return n === null ? ontanim : Math.round(n);
};
const EPOSTA = /^[^\s@<>"(),;:\\[\]]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
const adresMi = (x: unknown): x is string => typeof x === "string" && x.length <= 320 && EPOSTA.test(x);
const adresler = (x: unknown): string[] => dizi(x).filter(adresMi);
const KB = 1024;

function kisiOku(x: unknown): PostaKisi | null {
  const o = nesne(x);
  const id = metin(o.id);
  if (!id) return null;
  return { id, ad: metin(o.ad) || "Kullanıcı", rol: metin(o.rol), eposta: metinYa(o.eposta) };
}

const dondurmaOku = (x: unknown): Dondurma | null => (x === "giris" || x === "tam" ? x : null);
const rolOku = (x: unknown): SunucuRolu | null => (x === "kullanici" || x === "yonetici" || x === "ozel" ? x : null);

function hesapOku(x: unknown): PostaHesabi | null {
  const o = nesne(x);
  const adres = metin(o.adres).toLowerCase();
  if (!adresMi(adres)) return null;
  const kb = (v: unknown) => { const n = sayiYa(v); return n === null ? null : n * KB; };
  return {
    adres,
    kutuId: metinYa(o.kutu_id),
    kaynak: o.kaynak === "stalwart" ? "stalwart" : "hostinger",
    tur: o.tur === "grup" ? "grup" : "kisi",
    gorunenAd: metinYa(o.gorunen_ad),
    rol: rolOku(o.rol),
    dondurma: dondurmaOku(o.dondurma),
    kullanimBayt: kb(o.kullanim_kb),
    kotaBayt: kb(o.kota_kb),
    olusturma: metinYa(o.olusturma),
    eszitlendi: metinYa(o.eszitlendi),
    korunan: o.korunan === true,
    sistem: o.sistem === true,
    gruplar: adresler(o.gruplar),
    takmaAdlar: dizi(o.takma_adlar).map((t) => (typeof t === "string" ? t : metin(nesne(t).adres))).filter(adresMi),
    kullanici: kisiOku(o.kullanici),
    erisimSayisi: Math.max(0, tamsayi(o.erisim_sayisi, 0)),
  };
}

function komutOku(x: unknown): PostaKomutu | null {
  const o = nesne(x);
  const id = sayiYa(o.id);
  if (id === null) return null;
  const d = metin(o.durum);
  return {
    id, tur: metin(o.tur), adres: metinYa(o.adres),
    durum: d === "calisiyor" || d === "tamam" || d === "hata" ? d : "bekliyor",
    ileti: metinYa(o.ileti), istendiAt: metinYa(o.istendi_at), bittiAt: metinYa(o.bitti_at), isteyen: metinYa(o.isteyen),
  };
}

const BAGLAM = /^stalwart\/posta_sifre@[a-z0-9.-]{1,253}$/;

/** Parola şifreleme bağlamı (sunucudan): yalnız Stalwart'ın posta_sifre bağlamı kabul edilir */
export function sifreBaglamiOku(x: unknown): string | null {
  return typeof x === "string" && BAGLAM.test(x) && !x.endsWith("@-") ? x : null;
}

export function kasaOku(x: unknown): PostaKasa | null {
  const o = nesne(x);
  const kimlik = metin(o.kimlik), acik = metin(o.acik_anahtar);
  if (!/^[0-9a-f]{16}$/.test(kimlik) || !/^[A-Za-z0-9_-]{40,200}$/.test(acik)) return null;
  return { kimlik, acikAnahtar: acik, baglam: sifreBaglamiOku(o.baglam) };
}

function baglantiOku(x: unknown): PostaBaglantisi | null {
  if (!x || typeof x !== "object") return null;
  const o = nesne(x);
  const k = nesne(o.kisitlama);
  return {
    etkin: o.etkin === true,
    sunucu: metinYa(o.sunucu),
    alanAdi: metinYa(o.alan_adi),
    gonderen: adresMi(o.gonderen) ? o.gonderen : null,
    kotaYazarMb: tamsayi(o.kota_yazar_mb, 2048),
    kotaEditorMb: tamsayi(o.kota_editor_mb, 5120),
    gonderimSiniri: tamsayi(o.gonderim_siniri, 100),
    anahtar: o.anahtar === true,
    anahtarIpucu: metinYa(o.anahtar_ipucu),
    sonBasariAt: metinYa(o.son_basari_at),
    sonHataAt: metinYa(o.son_hata_at),
    sonHata: metinYa(o.son_hata),
    sonHataKodu: metinYa(o.son_hata_kodu),
    eszitleme: metinYa(o.eszitleme),
    hesapSayisi: sayiYa(o.hesap_sayisi),
    surum: metinYa(o.surum),
    kisitlama: o.kisitlama && typeof o.kisitlama === "object"
      ? { id: metinYa(k.id), sinir: tamsayi(k.sinir, 0), haric: metinYa(k.haric), at: metinYa(k.at) } : null,
    dns: metinYa(o.dns),
  };
}

/** admin_posta_durum */
export function durumOku(x: unknown): PostaDurumu {
  const o = nesne(x);
  const e = nesne(o.eski);
  return {
    sahipRolu: o.sahip_rolu === true,
    baglanti: baglantiOku(o.baglanti),
    kasa: kasaOku(o.kasa),
    hesaplar: dizi(o.kutular).map(hesapOku).filter((h): h is PostaHesabi => h !== null),
    listeler: dizi(o.listeler).map((l) => {
      const r = nesne(l);
      const adres = metin(r.adres).toLowerCase();
      return adresMi(adres)
        ? { listeId: metinYa(r.liste_id), adres, aciklama: metinYa(r.aciklama), alicilar: adresler(r.alicilar), eszitlendi: metinYa(r.eszitlendi) }
        : null;
    }).filter((l): l is PostaListesi => l !== null),
    yakala: adresMi(o.yakala) ? o.yakala : null,
    eski: {
      saglayicilar: dizi(e.saglayicilar).map((s) => {
        const r = nesne(s);
        return { id: metin(r.id), tip: metin(r.tip), ad: metin(r.ad) || metin(r.id), etkin: r.etkin === true, sir: r.sir === true };
      }).filter((s) => s.id),
      kutular: tamsayi(e.kutular, 0),
    },
    komutlar: dizi(o.komutlar).map(komutOku).filter((k): k is PostaKomutu => k !== null),
    personel: dizi(o.personel).map(kisiOku).filter((k): k is PostaKisi => k !== null),
  };
}

/** admin_posta_ayrinti */
export function ayrintiOku(x: unknown): PostaAyrinti | null {
  const h = hesapOku(x);
  if (!h) return null;
  const o = nesne(x);
  const ad = (v: unknown) => { const r = nesne(v); const a = metin(r.adres).toLowerCase(); return adresMi(a) ? { adres: a, gorunenAd: metinYa(r.gorunen_ad) } : null; };
  const oy = nesne(o.otomatik_yanit), ty = nesne(o.tumunu_yakala);
  return {
    ...h,
    takmaAdlar: dizi(o.takma_adlar).map((t) => metin(nesne(t).adres)).filter(adresMi),
    gruplar: dizi(o.gruplar).map((g) => metin(nesne(g).adres)).filter(adresMi),
    takmaAyrinti: dizi(o.takma_adlar).map((t) => { const r = nesne(t); const a = metin(r.adres); return adresMi(a) ? { adres: a, etkin: r.etkin !== false } : null; })
      .filter((t): t is { adres: string; etkin: boolean } => t !== null),
    grupBilgi: dizi(o.gruplar).map(ad).filter((g): g is { adres: string; gorunenAd: string | null } => g !== null),
    uyeler: Array.isArray(o.uyeler) ? o.uyeler.map(ad).filter((g): g is { adres: string; gorunenAd: string | null } => g !== null) : null,
    listeAdresleri: adresler(o.listeler),
    yonlendirmeler: dizi(o.yonlendirmeler).map((y) => {
      const r = nesne(y);
      const hedef = metin(r.hedef).toLowerCase();
      return adresMi(hedef) ? { kural: metin(r.kural), hedef, kopyaTut: r.kopya_tut !== false, etkin: r.etkin !== false } : null;
    }).filter((y): y is Yonlendirme => y !== null),
    otomatikYanit: o.otomatik_yanit && typeof o.otomatik_yanit === "object" && metin(oy.konu)
      ? { kural: metin(oy.kural), konu: metin(oy.konu), govde: metin(oy.govde), baslangic: metinYa(oy.baslangic), bitis: metinYa(oy.bitis) } : null,
    tumunuYakala: o.tumunu_yakala && typeof o.tumunu_yakala === "object" && adresMi(ty.kutu) ? { kutu: ty.kutu, etkin: ty.etkin !== false } : null,
    kuralEszitleme: metinYa(o.kural_eszitleme),
    islemler: dizi(o.islemler).map((i) => {
      const r = nesne(i);
      return { eylem: metin(r.eylem), zaman: metinYa(r.zaman), kisi: metinYa(r.kisi), ayrinti: nesne(r.ayrinti) };
    }).filter((i) => i.eylem),
    bekleyen: o.bekleyen === true,
  };
}

/** depo anahtarı (avatar): yol çıkması ve adres olmayan biçim yok */
const anahtarYa = (x: unknown): string | null =>
  typeof x === "string" && /^[A-Za-z0-9][A-Za-z0-9._/-]{2,300}$/.test(x) && !x.includes("..") && !x.includes("//") ? x : null;

/** posta_kutularim */
export function kutularimOku(x: unknown): Kutularim {
  const o = nesne(x);
  const kb = (v: unknown) => { const n = sayiYa(v); return n === null ? null : n * KB; };
  return {
    izin: o.izin === true,
    yonetici: o.yonetici === true,
    hazir: o.hazir === true,
    gorunenAd: metinYa(o.gorunen_ad),
    sahipRolu: o.sahip_rolu === true,
    kutular: dizi(o.kutular).map((k): KutuBilgisi | null => {
      const r = nesne(k);
      const adres = metin(r.adres).toLowerCase();
      if (!adresMi(adres) || r.webmail === false) return null;
      const iliski: Iliski = r.iliski === "kendi" || r.iliski === "ortak" || r.iliski === "paylasilan" ? r.iliski : "baskasi";
      const ok = sayiYa(r.okunmamis);
      const s = nesne(r.sahip), a = nesne(r.ayar);
      return {
        adres, iliski, tur: r.tur === "grup" ? "grup" : "kisi", gorunenAd: metinYa(r.gorunen_ad), uye: r.uye === true,
        kilitli: r.kilitli === true, sahip: metin(s.id) ? { id: metin(s.id), ad: metin(s.ad) || "Personel" } : null,
        dondurma: dondurmaOku(r.dondurma), kullanimBayt: kb(r.kullanim_kb), kotaBayt: kb(r.kota_kb),
        ayar: r.ayar && typeof r.ayar === "object"
          ? { gorunenAd: metinYa(a.gorunen_ad), imza: metinYa(a.imza), sablon: a.sablon !== false, gizlilik: a.gizlilik === true } : null,
        avatar: anahtarYa(r.avatar),
        yetki: r.yetki === "okuma" ? "okuma" : r.yetki === "tam" || iliski === "kendi" ? "tam" : null,
        okunmamis: ok === null ? null : Math.max(0, Math.round(ok)),
      };
    }).filter((k): k is KutuBilgisi => k !== null),
  };
}

/** İlk açılacak kutu: kendi kutusu, yoksa üyesi olduğu ortak kutu, yoksa (yönetici) bir ortak kutu */
export function ilkKutu(k: Kutularim): KutuBilgisi | null {
  return k.kutular.find((x) => x.iliski === "kendi" && !x.dondurma)
    ?? k.kutular.find((x) => x.tur === "grup" && x.uye)
    ?? k.kutular.find((x) => x.iliski === "paylasilan" && !x.dondurma)
    ?? (k.yonetici ? k.kutular.find((x) => x.iliski === "ortak") ?? null : null);
}

/** Açılacak kutu yoksa ekranda yazan neden */
export function kutuYokMetni(k: Pick<Kutularim, "izin" | "hazir" | "kutular">): string {
  if (!k.izin) return "Posta bu hesap türüne açık değil.";
  if (!k.hazir) return "Kurumsal posta kurulmamış (Ayarlar › E-posta).";
  if (k.kutular.some((x) => x.iliski === "kendi" && x.dondurma)) return "Posta hesabın donduruldu; yöneticine başvur.";
  return "Sana bağlı bir posta kutusu yok.";
}

/**
 * Başkasının kişisel kutusu mu (ortak kutu üyeliği hariç). 60: yönetici gerekçe yazmadan, uyarısız açar; kutu
 * salt okunur görünür (yanıtlama, taşıma, silme yok), sahibine bildirim gitmez — açılış yalnız denetim kaydında.
 */
export const baskasininKutusu = (k: KutuBilgisi): boolean => k.iliski === "baskasi" && !(k.tur === "grup" && k.uye);

/** 61: kutu salt okunur mu açılır (başkasının kutusu ya da "yalnız okuma" erişimi) */
export const saltOkunurKutu = (k: KutuBilgisi): boolean => baskasininKutusu(k) || (k.iliski === "paylasilan" && k.yetki === "okuma");

/* ── ekran kararları ────────────────────────────────────────────── */

export type Ton = "yesil" | "sari" | "kirmizi" | "gri";

export function hesapDurumu(h: Pick<PostaHesabi, "kaynak" | "dondurma" | "kutuId">): { etiket: string; ton: Ton } {
  if (h.kaynak !== "stalwart") return { etiket: "Eski kayıt", ton: "gri" };
  if (h.dondurma === "tam") return { etiket: "Donduruldu (posta da alınmıyor)", ton: "kirmizi" };
  if (h.dondurma === "giris") return { etiket: "Girişi kapalı", ton: "sari" };
  return { etiket: "Etkin", ton: "yesil" };
}

const sayiBicim = (n: number, k = 1) => n.toLocaleString("tr-TR", { maximumFractionDigits: k });

export function boyutMetni(bayt: number | null | undefined): string {
  if (bayt === null || bayt === undefined || !Number.isFinite(bayt) || bayt < 0) return "—";
  if (bayt >= 1024 ** 3) return `${sayiBicim(bayt / 1024 ** 3)} GB`;
  if (bayt >= 1024 ** 2) return `${sayiBicim(bayt / 1024 ** 2)} MB`;
  return `${sayiBicim(Math.max(1, Math.round(bayt / 1024)), 0)} KB`;
}

/** "120 MB / 2 GB · %6" ya da kotasızsa "120 MB · kota yok" */
export function kotaMetni(kullanim: number | null, kota: number | null): { metin: string; yuzde: number | null } {
  if (kota && kota > 0) {
    const y = Math.min(100, Math.round(((kullanim ?? 0) / kota) * 100));
    return { metin: `${boyutMetni(kullanim ?? 0)} / ${boyutMetni(kota)} · %${y}`, yuzde: y };
  }
  return { metin: kullanim === null ? "Kullanım bilgisi yok" : `${boyutMetni(kullanim)} · kota yok`, yuzde: null };
}

/** Kişinin rolüne göre öntanımlı kota (MB): yazar küçük, editör ve yönetici büyük */
export function varsayilanKotaMb(rol: string | null | undefined, b: Pick<PostaBaglantisi, "kotaYazarMb" | "kotaEditorMb"> | null): number {
  const yazar = b?.kotaYazarMb ?? 2048, editor = b?.kotaEditorMb ?? 5120;
  return rol === "admin" || rol === "editor" ? editor : yazar;
}

export const KOMUT_ADI: Record<string, string> = {
  liste: "Eşitleme", kisitlama: "Gönderim sınırı", olustur: "Hesap açma", sifre: "Parola değişikliği", sil: "Hesap silme",
  ad_degistir: "Adres değişikliği", takma_ekle: "Takma ad ekleme", takma_sil: "Takma ad kaldırma", kota: "Kota değişikliği",
  gorunen_ad: "Görünen ad", dondur: "Dondurma", coz: "Dondurmayı kaldırma", kural_liste: "Kuralları okuma",
  yonlendirme_ekle: "Yönlendirme ekleme", yonlendirme_sil: "Yönlendirme kaldırma", yanit_kaydet: "Otomatik yanıt",
  yanit_sil: "Otomatik yanıtı kapatma", yakala_ekle: "Tümünü yakala", yakala_sil: "Tümünü yakala kapatma",
  grup_olustur: "Ortak kutu açma", grup_sil: "Ortak kutu silme", grup_uye: "Ortak kutu üyeliği",
  liste_olustur: "Dağıtım listesi açma", liste_guncelle: "Dağıtım listesi güncelleme", liste_sil: "Dağıtım listesi silme",
};

export const komutAdi = (tur: string): string => KOMUT_ADI[tur] ?? tur;

export const DURUM_ADI: Record<KomutDurumu, string> = { bekliyor: "Sırada", calisiyor: "Uygulanıyor", tamam: "Tamam", hata: "Olmadı" };

/** Yerel ad önerisi (ad.soyad; Türkçe harfler İngilizceye) — veritabanındaki öneriyle aynı kural */
export function yerelOner(ad: string | null | undefined, eposta: string | null | undefined): string {
  const cevir = (s: string) => s.toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, (c) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" })[c] ?? c);
  const temizle = (s: string) => s.replace(/[^a-z0-9._-]+/g, "").replace(/([._-])[._-]+/g, "$1").replace(/^[._-]+|[._-]+$/g, "");
  const parcalar = cevir(String(ad ?? "")).trim().split(/\s+/).filter(Boolean);
  let y = temizle(parcalar.join("."));
  if (!y || y.length > 50 || yerelAdDenetle(y)) y = temizle(cevir(String(eposta ?? "").split("@")[0] ?? "")).slice(0, 50).replace(/[._-]+$/, "");
  return yerelAdDenetle(y) ? "" : y;
}

/** Adres listesi metni → adresler + hatalı olanlar (virgül, noktalı virgül, boşluk, satır) */
export function adresListesiCoz(ham: string, enCok = 1000): { adresler: string[]; hatali: string[]; fazla: boolean } {
  const parcalar = ham.split(/[\s,;]+/).map((x) => x.trim().toLowerCase()).filter(Boolean);
  const tekil = [...new Set(parcalar)];
  return { adresler: tekil.filter(adresMi).slice(0, enCok), hatali: tekil.filter((x) => !adresMi(x)), fazla: tekil.length > enCok };
}

export const epostaGecerli = (x: string): boolean => adresMi(x.trim().toLowerCase());

/** Sistem göndereni seçenekleri: dondurulmamış hesaplar ve takma adları (sunucudaki) */
export function gonderenSecenekleri(d: PostaDurumu): Array<{ adres: string; hesap: string; takma: boolean; gorunenAd: string | null }> {
  const l: Array<{ adres: string; hesap: string; takma: boolean; gorunenAd: string | null }> = [];
  for (const h of d.hesaplar) {
    if (h.kaynak !== "stalwart" || h.dondurma) continue;
    l.push({ adres: h.adres, hesap: h.adres, takma: false, gorunenAd: h.gorunenAd });
    for (const t of h.takmaAdlar) l.push({ adres: t, hesap: h.adres, takma: true, gorunenAd: h.gorunenAd });
  }
  return l.sort((a, b) => a.adres.localeCompare(b.adres, "tr"));
}

/** Bağlantı kartının özeti */
export function baglantiOzeti(b: PostaBaglantisi | null): { durum: "yok" | "eksik" | "hata" | "bagli"; metin: string } {
  if (!b || !b.sunucu || !b.alanAdi) return { durum: "yok", metin: "Posta sunucusu bağlı değil" };
  if (!b.anahtar) return { durum: "eksik", metin: "API anahtarı girilmedi" };
  if (!b.etkin) return { durum: "eksik", metin: "Kapalı" };
  const hataSonra = b.sonHataAt && (!b.sonBasariAt || Date.parse(b.sonHataAt) > Date.parse(b.sonBasariAt));
  if (hataSonra) return { durum: "hata", metin: b.sonHata ?? "Son denemede hata" };
  return { durum: "bagli", metin: `${b.alanAdi}${b.hesapSayisi !== null ? ` · ${b.hesapSayisi} hesap` : ""}` };
}

/** Stalwart adresi: yalnız https (yol yok); sondaki / atılır */
export function sunucuAdresiDuzelt(ham: string): string {
  const s = ham.trim();
  if (!s) return "";
  const t = /^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `https://${s}`;
  return t.replace(/\/+$/, "");
}

export function sunucuAdresiHatasi(adres: string): string | null {
  if (!adres) return "Sunucu adresi gerekli (ör. https://posta.alanadiniz.com)";
  let u: URL;
  try { u = new URL(adres); } catch { return "Adres okunamadı"; }
  if (u.protocol !== "https:") return "Yalnız https:// adres (sunucu sertifikalı olmalı)";
  if (u.username || u.password) return "Adreste kullanıcı adı ya da parola olmaz";
  if (u.pathname !== "/" || u.search || u.hash) return "Yalnız sunucu adresi (yol olmadan): https://posta.alanadiniz.com";
  if (!/^[a-z0-9.-]+(:\d{1,5})?$/i.test(u.host)) return "Sunucu adı geçersiz";
  return null;
}

/** Stalwart API anahtarı (Settings › Account › API keys): manifestteki biçimle aynı */
export const API_ANAHTARI = /^[A-Za-z0-9_.~+/=-]{16,512}$/;

/* ── denetim kaydı (admin_kayitlar, "posta_") ──────────────────── */

export interface KayitSatiri { id: string; eylem: string; hedef: string; kisi: string; zaman: string | null; ip: string | null; sebep: string | null; ayrinti: Record<string, unknown> }

export function kayitlariOku(x: unknown): KayitSatiri[] {
  const l = nesne(x).satirlar;
  return (Array.isArray(l) ? l : []).map((r): KayitSatiri | null => {
    const o = nesne(r);
    const eylem = typeof o.action === "string" ? o.action : "";
    if (!eylem.startsWith("posta_")) return null;
    const d = nesne(o.detail);
    return {
      id: String(o.id ?? ""), eylem, hedef: typeof o.target === "string" ? o.target : "",
      kisi: typeof o.actor_name === "string" ? o.actor_name : "Sistem",
      zaman: typeof o.created_at === "string" ? o.created_at : null, ip: typeof o.ip === "string" ? o.ip : null,
      sebep: typeof d.sebep === "string" ? d.sebep : null, ayrinti: d,
    };
  }).filter((k): k is KayitSatiri => k !== null && !!k.id);
}

export type KayitKategorisi = "erisim" | "hesap" | "gonderim";

export function kayitKategorisi(eylem: string): KayitKategorisi {
  if (/baskasinin|ortak_kutu$/.test(eylem)) return "erisim";
  if (/gonderim|kalici_silme|klasor_|bosaltma/.test(eylem)) return "gonderim";
  return "hesap";
}
