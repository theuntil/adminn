/**
 * POSTA YÖNETİM İŞÇİSİ (yama 294 · 317i) — e-postada tek kaynak Stalwart.
 *
 * ┌─ HER TUR (3 sn) ──────────────────────────────────────────────┐
 * │ 1. Kuyruktaki yönetim komutları (panel: admin_posta_komut,      │
 * │    davet: kurumsal_posta_ac; turda en çok 5) Stalwart'ta        │
 * │    uygulanır; sonucu ve değişen hesabı aynaya yaz. 75: dönemsel │
 * │    eşitleme ile tarama arasında kuyruğa yeniden bakılır (panel  │
 * │    beklerken uzun tarama komutu geciktirmesin).                 │
 * │ 2. On dakikada bir (ve "liste" komutunda) TAM eşitleme: hesaplar,│
 * │    dağıtım listeleri, tümünü yakala, DNS kayıtları; gönderim    │
 * │    sınırı kuralı ayarla eşit değilse yeniden kurulur.           │
 * │ 3. Saatte bir bakım (eski komut ve biletler).                   │
 * └──────────────────────────────────────────────────────────────┘
 * Parola: panel kasa açık anahtarıyla şifreler; burada bir kez çözülür, Stalwart'a gider, hiçbir yere
 * yazılmaz (komut bitince veritabanında da silinir). Günlükte adres maskeli, parola ve anahtar yok.
 */
import { createHash } from "node:crypto";
import { log } from "../lib/logger.js";
import { hataKodu as genelHataKodu, iletidenKod, type HataKodu as SaglayiciHataKodu } from "../saglayici/hata-kodu.js";
import type { SaglayiciKaydi } from "../saglayici/tipler.js";
import { PostaFonksiyonYok, type PostaDb, type PostaKomutu, type PostaSonucu } from "./db.js";
import { StalwartHatasi, StalwartIstemcisi, stalwartHataKodu, type StalwartSecenek } from "./stalwart/jmap.js";
import { MB, StalwartYonetim, type Hesap } from "./stalwart/yonetim.js";
import { gelenKutulariniTara } from "./tarama.js";

const TUR_MS = 3_000;
const DAKIKA = 60_000;
const ESZITLEME_MS = 10 * DAKIKA;
const DNS_MS = 6 * 60 * DAKIKA;
const BAKIM_MS = 60 * DAKIKA;
/* 75: eskiden 10 dk — kurulumda bot veritabanından önce açılınca kurulum sihirbazının e-posta adımı (ve panelin ilk
   komutları) on dakika boyunca işlenmiyordu. Eksik işlev 30 sn'de bir yeniden denenir (uyarı bir kez yazılır). */
const ESKI_DB_MS = 30_000;
/** 61: gelen kutusu taraması (okunmamış sayısı, "Yeni e-posta" bildirimi) */
const TARAMA_MS = 30_000;
/** 75: bir turda işlenen en çok komut (toplu kutu açma beklemesin; tek tur sonsuza uzamasın) */
const KOMUT_TUR = 5;
/** Kuyruktaki parolanın kasa bağlamı (panel aynı alanla şifreler) */
export const SIFRE_ALANI = "posta_sifre";

/** Depodan gerekenler (SaglayiciDeposu bu imzaya uyuyor) */
export interface PostaDepo {
  yenile(zorla?: boolean): Promise<void>;
  kayit(id: string): SaglayiciKaydi | undefined;
  tekCoz(k: Pick<SaglayiciKaydi, "id" | "tip" | "ayar">, alan: string, sifreli: string): Promise<string | null>;
  durumYaz(id: string, basarili: boolean, ileti?: string | null, durum?: Record<string, unknown> | null, kod?: SaglayiciHataKodu | null): Promise<void>;
}

export interface PostaIsciSecenek {
  /** sınavda: sahte sunucunun fetch'i, ad çözümleyici, özel ağ izni */
  stalwart?: StalwartSecenek;
  simdi?: () => number;
  turMs?: number;
  /** 61: gelen kutusu tarama aralığı (sınavda 0: her turda) */
  taramaMs?: number;
}

const maske = (a: string | null | undefined) => {
  if (!a) return "?";
  const [y, d] = a.split("@");
  return d ? `${y.slice(0, 2)}***@${d}` : "***";
};
const iz = (s: string) => createHash("sha256").update(s, "utf8").digest("hex").slice(0, 16);
const sayi = (v: unknown, o: number) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && /^\d{1,7}$/.test(v) ? Number(v) : o);

interface Baglanti { k: SaglayiciKaydi; c: StalwartIstemcisi; y: StalwartYonetim; alan: string }

export class PostaIscisi {
  private zamanlayici: NodeJS.Timeout | null = null;
  private calisiyor = false;
  private durdu = false;
  private sonEszitleme = 0;
  private sonDns = 0;
  private sonBakim = 0;
  private sonTarama = 0;
  private taramaYok = false;
  private eskiDbKadar = 0;
  private eskiDbUyarildi = false;
  private baglantiIz = "";
  private baglanti: Baglanti | null = null;
  islenen = 0;
  sonHata: string | null = null;

  constructor(
    private readonly db: PostaDb,
    private readonly depo: PostaDepo,
    private readonly isci: string,
    private readonly s: PostaIsciSecenek = {},
  ) {}

  private simdi(): number { return (this.s.simdi ?? Date.now)(); }

  baslat(): void {
    if (this.zamanlayici) return;
    const dongu = async () => {
      if (this.durdu) return;
      await this.tur().catch((err) => log.error("Posta işçisi turu beklenmedik hata", { err: err instanceof Error ? err.name : "?" }));
      if (!this.durdu) this.zamanlayici = setTimeout(dongu, this.s.turMs ?? TUR_MS);
    };
    this.zamanlayici = setTimeout(dongu, 2_000);
    log.info("Posta yönetim işçisi başladı (Stalwart)");
  }

  async durdur(): Promise<void> {
    this.durdu = true;
    if (this.zamanlayici) clearTimeout(this.zamanlayici);
    this.zamanlayici = null;
    for (let i = 0; i < 100 && this.calisiyor; i++) await new Promise((r) => setTimeout(r, 100));
  }

  ozet(): Record<string, unknown> {
    return { islenen: this.islenen, son_hata: this.sonHata, bagli: Boolean(this.baglanti), eszitleme: this.sonEszitleme || null };
  }

  /** Stalwart bağlantısı (kayıt değişince yeniden kurulur); yoksa null ve neden */
  private baglan(): { b: Baglanti | null; neden: string | null } {
    const k = this.depo.kayit("stalwart");
    if (!k || k.tip !== "stalwart") return { b: null, neden: "Posta sunucusu bağlı değil (Ayarlar › E-posta)" };
    if (!k.etkin) return { b: null, neden: "Posta sunucusu kapalı (Ayarlar › E-posta)" };
    const a = k.ayar ?? {};
    const taban = typeof a.adres === "string" ? a.adres.trim() : "";
    const alan = typeof a.alan_adi === "string" ? a.alan_adi.trim().toLowerCase() : "";
    const anahtar = k.sirlar.api_anahtari;
    if (!taban || !alan) return { b: null, neden: "Posta sunucusunun adresi ya da alan adı girilmemiş" };
    if (!anahtar) {
      return { b: null, neden: k.cozulemeyen.includes("api_anahtari")
        ? "Stalwart API anahtarı çözülemedi (kasa anahtarı değişmiş olabilir; anahtarı yeniden girin)"
        : "Stalwart API anahtarı girilmemiş" };
    }
    const yeniIz = iz(JSON.stringify([taban, alan, anahtar]));
    if (this.baglanti && this.baglantiIz === yeniIz) return { b: { ...this.baglanti, k }, neden: null };
    try {
      const c = new StalwartIstemcisi({ taban, anahtar }, this.s.stalwart);
      this.baglanti = { k, c, y: new StalwartYonetim(c, alan, this.s.simdi), alan };
      this.baglantiIz = yeniIz;
      return { b: this.baglanti, neden: null };
    } catch (e) {
      return { b: null, neden: e instanceof Error ? e.message : "Bağlantı kurulamadı" };
    }
  }

  /** Bir tur (sınavlar doğrudan çağırır) */
  async tur(): Promise<void> {
    if (this.calisiyor) return;
    if (this.eskiDbKadar > this.simdi()) return;
    this.calisiyor = true;
    try {
      await this.depo.yenile();
      try {
        await this.komutlar(KOMUT_TUR);
      } catch (e) {
        if (e instanceof PostaFonksiyonYok) {
          if (!this.eskiDbUyarildi) log.warn("Posta işçisi bekliyor: veritabanında posta kuyruğu yok (30 sn'de bir yeniden bakılır)");
          this.eskiDbUyarildi = true;
          this.eskiDbKadar = this.simdi() + ESKI_DB_MS;
          return;
        }
        throw e;
      }
      if (this.eskiDbUyarildi) log.info("Posta işçisi veritabanını buldu; kuyruk işleniyor");
      this.eskiDbKadar = 0;
      this.eskiDbUyarildi = false;
      const { b } = this.baglan();
      if (b && this.simdi() - this.sonEszitleme >= ESZITLEME_MS) await this.eszitle(b).catch(() => undefined);
      /* 75: eşitleme sürerken gelen komut taramayı beklemesin */
      if (b) await this.komutlar(KOMUT_TUR);
      if (b && !this.taramaYok && this.simdi() - this.sonTarama >= (this.s.taramaMs ?? TARAMA_MS)) {
        await this.tara(b).catch((e) => log.warn("Gelen kutusu taraması yapılamadı", { err: e instanceof Error ? e.message.slice(0, 200) : "?" }));
      }
      if (this.simdi() - this.sonBakim >= BAKIM_MS) {
        this.sonBakim = this.simdi();
        await this.db.bakim().catch((e) => log.warn("Posta bakımı yapılamadı", { err: e instanceof Error ? e.message : "?" }));
      }
      this.sonHata = null;
    } catch (e) {
      this.sonHata = e instanceof Error ? e.message.slice(0, 300) : "?";
      log.warn("Posta işçisi turu başarısız", { err: this.sonHata });
    } finally {
      this.calisiyor = false;
    }
  }

  /**
   * Kuyruktaki komutlar (en çok `enCok`). 30x: komut panelde az önce kaydedilen ayara dayanabilir (saatlik sınır, kota):
   * her komuttan önce sağlayıcı önbelleği (60 sn) beklenmeden tazelenir. Döner: işlenen komut sayısı.
   */
  private async komutlar(enCok: number): Promise<number> {
    let n = 0;
    while (n < enCok && !this.durdu) {
      const k = await this.db.komutAl(this.isci);
      if (!k) break;
      await this.depo.yenile(true);
      await this.komut(k);
      n += 1;
    }
    return n;
  }

  /**
   * 61: gelen kutusu taraması. Döner: yazılan kutu sayısı. Veritabanı eskiyse (işlev yok) tarama bir daha denenmez
   * (işçi yeniden başlayınca yeniden bakar).
   */
  async tara(b: Baglanti): Promise<number> {
    this.sonTarama = this.simdi();
    let liste;
    try {
      liste = await this.db.taramaListesi();
    } catch (e) {
      if (e instanceof PostaFonksiyonYok) { this.taramaYok = true; return 0; }
      throw e;
    }
    if (!liste.length) return 0;
    const o = await b.c.oturum();
    const sonuc = await gelenKutulariniTara(b.c, liste, o.enCokCagri);
    const r = await this.db.taramaYaz(sonuc);
    if (r.bildirim > 0) log.info("Yeni e-posta bildirimi", { kutu: r.kutu, bildirim: r.bildirim });
    return r.kutu;
  }

  /**
   * TAM eşitleme. Hata durumu sağlayıcıya yazılır (panelde "Bağlantı" kartında görünür).
   * Döner: hesap sayısı.
   */
  async eszitle(b: Baglanti, dnsZorla = false): Promise<number> {
    this.sonEszitleme = this.simdi();
    try {
      const o = await b.c.oturum();
      const [hesaplar, listeler, { bilgi }] = await Promise.all([b.y.hesaplar(o.hesap), b.y.listeler(), b.y.alan(true)]);
      const n = await this.db.hesaplariYaz(hesaplar, listeler, bilgi.yakala);
      const durum: Record<string, unknown> = { surum: o.yonetim ? "stalwart-jmap" : "jmap", anahtar_hesabi: o.hesap };
      if (dnsZorla || this.simdi() - this.sonDns >= DNS_MS) {
        this.sonDns = this.simdi();
        durum.dns = await b.y.dnsKayitlari().catch(() => "");
      }
      await this.kisitlamaDenetle(b, false).catch((e) => log.warn("Gönderim sınırı kuralı denetlenemedi", { err: e instanceof Error ? e.message : "?" }));
      await this.depo.durumYaz("stalwart", true, null, durum).catch(() => undefined);
      return n;
    } catch (e) {
      const m = e instanceof Error ? e.message : "Eşitlenemedi";
      await this.depo.durumYaz("stalwart", false, m, null, e instanceof StalwartHatasi ? hataKodu(e) : null).catch(() => undefined);
      throw e;
    }
  }

  /** Gönderim sınırı kuralını ayarla eşitle (zorla: komutla istendi) */
  private async kisitlamaDenetle(b: Baglanti, zorla: boolean): Promise<string> {
    const a = b.k.ayar ?? {};
    const sinir = Math.max(0, Math.min(100_000, sayi(a.gonderim_siniri, 100)));
    const haric = typeof a.gonderen === "string" && a.gonderen.trim() ? a.gonderen.trim().toLowerCase() : null;
    const d = (b.k.durum?.kisitlama ?? null) as { id?: string | null; sinir?: number; haric?: string | null } | null;
    if (!zorla && d && d.sinir === sinir && (d.haric ?? null) === haric) return "değişmedi";
    const id = await b.y.kisitlama(sinir, haric, typeof d?.id === "string" ? d.id : null);
    await this.depo.durumYaz("stalwart", true, null, { kisitlama: { id, sinir, haric, at: new Date(this.simdi()).toISOString() } }).catch(() => undefined);
    return sinir > 0 ? `Gönderim sınırı: gönderen başına saatte ${sinir} posta${haric ? ` (${haric} hariç)` : ""}` : "Gönderim sınırı kapalı";
  }

  /** Bir komut: uygula, sonucu yaz */
  async komut(k: PostaKomutu): Promise<void> {
    this.islenen += 1;
    const { b, neden } = this.baglan();
    let sonuc: PostaSonucu;
    let ok = false;
    try {
      if (!b) throw new StalwartHatasi(neden ?? "Posta sunucusu bağlı değil", "kimlik");
      sonuc = await this.uygula(b, k);
      ok = sonuc.ok;
      if (!ok && !sonuc.hata_kodu) sonuc = { ...sonuc, hata_kodu: iletidenKod(sonuc.ileti) };
    } catch (e) {
      const m = (e instanceof Error && e.message.trim() ? e.message : `Beklenmeyen hata (${e instanceof Error ? e.name : typeof e})`).slice(0, 300);
      /* 75: panelin hata kataloğu kodu da (kurulum sihirbazı ve Mail sayfası nedeni düz Türkçe açıklasın) */
      sonuc = {
        ok: false, ileti: m, kod: e instanceof StalwartHatasi ? e.kod : undefined,
        /* bağlantı yoksa neden yapılandırmadır (girilmemiş, çözülemedi, kapalı): kimlik reddi sayılmaz */
        hata_kodu: !b ? iletidenKod(m) : e instanceof StalwartHatasi ? stalwartHataKodu(e) : genelHataKodu(e),
      };
      if (b && e instanceof StalwartHatasi && e.altyapi) {
        await this.depo.durumYaz("stalwart", false, m, null, hataKodu(e)).catch(() => undefined);
      }
      log.warn("Posta komutu başarısız", { tur: k.tur, adres: maske(k.adres), kod: sonuc.kod ?? null });
    }
    await this.db.komutBitir(k.id, ok, sonuc, this.isci).catch((e) => {
      log.error("KRİTİK: posta komutunun sonucu yazılamadı", { id: k.id, err: e instanceof Error ? e.message : "?" });
    });
    if (ok) log.info("Posta komutu tamam", { tur: k.tur, adres: maske(k.adres) });
  }

  private kimlik(k: PostaKomutu): string {
    if (!k.kutu_id || !/^[A-Za-z0-9_-]{1,64}$/.test(k.kutu_id)) throw new StalwartHatasi("Kutunun sunucu kimliği yok; listeyi yenileyin", "yok");
    return k.kutu_id;
  }

  private async parola(b: Baglanti, k: PostaKomutu): Promise<string> {
    if (!k.sifre_kasa) throw new StalwartHatasi("Parola eksik", "gecersiz");
    let p: string | null = null;
    try {
      p = await this.depo.tekCoz({ id: "stalwart", tip: "stalwart", ayar: b.k.ayar }, SIFRE_ALANI, k.sifre_kasa);
    } catch {
      p = null;
    }
    if (!p) throw new StalwartHatasi("Parola çözülemedi (kasa anahtarı ya da sunucu adresi değişmiş olabilir); yeniden deneyin", "gecersiz");
    return p;
  }

  /** Kişinin rolüne göre öntanımlı kota (bayt; 0/boş: sınırsız) */
  private kota(b: Baglanti, k: PostaKomutu): number | null {
    const ek = k.ek ?? {};
    const a = b.k.ayar ?? {};
    const mb = typeof ek.kota_mb === "number"
      ? ek.kota_mb
      : (k.kisi?.rol === "editor" || k.kisi?.rol === "admin") ? sayi(a.kota_editor_mb, 5120) : sayi(a.kota_yazar_mb, 2048);
    return mb > 0 ? mb * MB : null;
  }

  private async uygula(b: Baglanti, k: PostaKomutu): Promise<PostaSonucu> {
    const ek = k.ek ?? {};
    const o = await b.c.oturum();
    const yerel = (k.adres ?? "").split("@")[0];
    const hesap = async (id: string): Promise<Hesap> => b.y.hesap(id, o.hesap);
    switch (k.tur) {
      case "liste": {
        /* elle istenen eşitleme DNS önerilerini de tazeler (Ayarlar › E-posta › DNS) */
        const n = await this.eszitle(b, true);
        return { ok: true, ileti: `Posta sunucusuyla eşitlendi: ${n} hesap`, sayi: n };
      }
      case "kisitlama":
        return { ok: true, ileti: await this.kisitlamaDenetle(b, true) };
      case "olustur": {
        const sistem = ek.sistem === true;
        /* 61: parolasız açılış (yalnız sahip parola verir): sunucuya rastgele, kimsenin görmediği parola gider */
        const parola = k.sifre_kasa ? await this.parola(b, k) : null;
        const ad = typeof ek.gorunen_ad === "string" && ek.gorunen_ad.trim() ? ek.gorunen_ad.trim() : k.kisi?.ad ?? null;
        const id = await b.y.olustur({ tur: "kisi", yerel, gorunenAd: ad, parola, kotaBayt: sistem ? GB_SISTEM : this.kota(b, k), sistem });
        return { ok: true, ileti: `Posta kutusu açıldı: ${k.adres}`, hesap: await hesap(id) };
      }
      case "grup_olustur": {
        const id = await b.y.olustur({ tur: "grup", yerel, gorunenAd: typeof ek.gorunen_ad === "string" ? ek.gorunen_ad : null, parola: null, kotaBayt: null });
        return { ok: true, ileti: `Ortak kutu açıldı: ${k.adres}`, hesap: await hesap(id) };
      }
      case "sifre":
        await b.y.parola(this.kimlik(k), await this.parola(b, k));
        return { ok: true, ileti: "Parola değişti" };
      case "sil":
      case "grup_sil":
        await b.y.sil(this.kimlik(k));
        return { ok: true, ileti: `Silindi: ${k.adres}` };
      case "ad_degistir": {
        const id = this.kimlik(k);
        await b.y.adDegistir(id, String(ek.yerel ?? ""), ek.eskiyi_tut !== false);
        return { ok: true, ileti: `Adres değişti: ${String(ek.yeni_adres ?? "")}`, hesap: await hesap(id) };
      }
      case "takma_ekle": {
        const id = this.kimlik(k);
        await b.y.takmaEkle(id, String(ek.yerel ?? ""));
        return { ok: true, ileti: `Takma ad eklendi: ${String(ek.takma_adres ?? "")}`, hesap: await hesap(id) };
      }
      case "takma_sil": {
        const id = this.kimlik(k);
        await b.y.takmaSil(id, String(ek.takma_adres ?? ""));
        return { ok: true, ileti: "Takma ad kaldırıldı", hesap: await hesap(id) };
      }
      case "kota": {
        const id = this.kimlik(k);
        const mb = sayi(ek.mb, 0);
        await b.y.kota(id, mb > 0 ? mb * MB : null);
        return { ok: true, ileti: mb > 0 ? `Kota: ${mb.toLocaleString("tr-TR")} MB` : "Kota kaldırıldı (sınırsız)", hesap: await hesap(id) };
      }
      case "gorunen_ad": {
        const id = this.kimlik(k);
        await b.y.gorunenAd(id, String(ek.ad ?? ""));
        return { ok: true, ileti: "Görünen ad değişti", hesap: await hesap(id) };
      }
      case "dondur": {
        const id = this.kimlik(k);
        const kip = ek.kip === "tam" ? "tam" : "giris";
        await b.y.dondur(id, kip);
        return { ok: true, ileti: kip === "tam" ? "Hesap donduruldu (giriş, gönderim ve alım kapalı)" : "Hesap donduruldu (giriş ve gönderim kapalı)", hesap: await hesap(id) };
      }
      case "coz": {
        const id = this.kimlik(k);
        await b.y.coz(id);
        return { ok: true, ileti: "Hesap yeniden açıldı", hesap: await hesap(id) };
      }
      case "grup_uye": {
        const grup = this.kimlik(k);
        const uye = typeof ek.uye_id === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(ek.uye_id) ? ek.uye_id : null;
        if (!uye) throw new StalwartHatasi("Üye hesabı bulunamadı; listeyi yenileyin", "yok");
        await b.y.grupUye(uye, grup, ek.ekle !== false);
        return { ok: true, ileti: ek.ekle !== false ? "Üye eklendi" : "Üye çıkarıldı", hesap: await hesap(grup), uye: await hesap(uye) };
      }
      case "liste_olustur": {
        const alicilar = Array.isArray(ek.alicilar) ? ek.alicilar.filter((x): x is string => typeof x === "string") : [];
        const l = await b.y.listeOlustur(yerel, typeof ek.aciklama === "string" && ek.aciklama ? ek.aciklama : null, alicilar);
        return { ok: true, ileti: `Dağıtım listesi açıldı: ${k.adres}`, liste: l };
      }
      case "liste_guncelle": {
        const id = this.kimlik(k);
        await b.y.listeGuncelle(id, {
          ...(Array.isArray(ek.alicilar) ? { alicilar: ek.alicilar.filter((x): x is string => typeof x === "string") } : {}),
          ...(typeof ek.aciklama === "string" ? { aciklama: ek.aciklama || null } : {}),
        });
        const l = (await b.y.listeler()).find((x) => x.id === id) ?? null;
        return { ok: true, ileti: "Dağıtım listesi güncellendi", liste: l };
      }
      case "liste_sil":
        await b.y.listeSil(this.kimlik(k));
        return { ok: true, ileti: `Dağıtım listesi silindi: ${k.adres}` };
      case "kural_liste": {
        if (k.adres) {
          await this.kurallariOku(b, this.kimlik(k), k.adres);
          await this.db.yakalaYaz((await b.y.alan(true)).bilgi.yakala);
          return { ok: true, ileti: "Kurallar okundu" };
        }
        let n = 0;
        for (const h of await b.y.hesaplar(o.hesap)) {
          if (h.tur !== "kisi") continue;
          await this.kurallariOku(b, h.id, h.adres);
          n += 1;
        }
        await this.db.yakalaYaz((await b.y.alan(true)).bilgi.yakala);
        return { ok: true, ileti: `${n} kutunun kuralları okundu`, sayi: n };
      }
      case "yonlendirme_ekle": {
        const id = this.kimlik(k);
        await b.y.yonlendirmeEkle(id, String(ek.hedef ?? ""), ek.kopya !== false);
        await this.kurallariOku(b, id, k.adres!);
        return { ok: true, ileti: "Yönlendirme eklendi" };
      }
      case "yonlendirme_sil": {
        const id = this.kimlik(k);
        await b.y.yonlendirmeSil(id, String(ek.hedef ?? ""));
        await this.kurallariOku(b, id, k.adres!);
        return { ok: true, ileti: "Yönlendirme kaldırıldı" };
      }
      case "yanit_kaydet": {
        const id = this.kimlik(k);
        await b.y.yanitKaydet(id, {
          konu: String(ek.konu ?? ""), govde: String(ek.govde ?? ""),
          baslangic: typeof ek.baslangic === "string" ? ek.baslangic : null, bitis: typeof ek.bitis === "string" ? ek.bitis : null,
        });
        await this.kurallariOku(b, id, k.adres!);
        return { ok: true, ileti: "Otomatik yanıt kaydedildi" };
      }
      case "yanit_sil": {
        const id = this.kimlik(k);
        await b.y.yanitSil(id);
        await this.kurallariOku(b, id, k.adres!);
        return { ok: true, ileti: "Otomatik yanıt kapatıldı" };
      }
      case "yakala_ekle":
        await b.y.yakala(k.adres);
        await this.db.yakalaYaz(k.adres);
        return { ok: true, ileti: `Tümünü yakala açıldı: ${k.adres}` };
      case "yakala_sil":
        await b.y.yakala(null);
        await this.db.yakalaYaz(null);
        return { ok: true, ileti: "Tümünü yakala kapatıldı" };
      default:
        return { ok: false, ileti: `Bu komut posta sunucusunda yok: ${k.tur}` };
    }
  }

  private async kurallariOku(b: Baglanti, id: string, adres: string): Promise<void> {
    const r = await b.y.kurallar(id);
    await this.db.kurallariYaz(adres, r);
  }
}

/** Sistem hesabının disk kotası (yalnız gönderim; geri dönen raporları için yer) */
const GB_SISTEM = 1024 * MB;

/** Stalwart hatası → sağlayıcı hata kodu (Ek B; ortak eşleme jmap.ts'de) */
const hataKodu = (e: StalwartHatasi): SaglayiciHataKodu => stalwartHataKodu(e);
