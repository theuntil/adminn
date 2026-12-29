/**
 * Sağlayıcı deposu (yama 278).
 *
 * ┌─ NE YAPIYOR ─────────────────────────────────────────────────┐
 * │ • `kb_saglayici_yapilandirma` ile panelin kayıtlarını okuyor  │
 * │   (60 sn önbellek); şifreli sırları kasa anahtarıyla çözüyor. │
 * │ • İHA için ORTAM YEDEĞİ: panelde İHA bilgisi yoksa ya da       │
 * │   veritabanı henüz 29b değilse ortamdaki IHA_* kullanılıyor.   │
 * │   Böylece 29b botu eski veritabanında da bugünkü gibi çalışır. │
 * │ • Kasa açık anahtarını `kasa_anahtarlari`na bildiriyor (panel │
 * │   tarayıcıda bununla şifreliyor). Eski anahtar varsa o        │
 * │   kayıtları yeni anahtarla yeniden şifreliyor.                 │
 * │ • Sağlayıcı durumunu (son başarı/hata) yazıyor.                │
 * └──────────────────────────────────────────────────────────────┘
 *
 * ⚠ ÇÖZÜLMÜŞ SIR LOGA YAZILMAZ. Hata iletilerinde yalnız alan adı
 *   geçiyor; değerin kendisi hiçbir zaman.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { iletidenKod, type HataKodu } from "./hata-kodu.js";
import { env, ihaOrtamTam } from "../config/env.js";
import { log } from "../lib/logger.js";
import { KasaAnahtarligi, KasaHatasi, baglam, sifrele, sifreliKimlik, sirAlanAdi } from "../kasa/kasa.js";
import { VEKTOR } from "../kasa/kasa-vektor.js";
import type { SaglayiciKaydi, SaglayiciTip, SaglayiciTur } from "./tipler.js";

const YENILEME_MS = 60_000;
const BILDIRIM_MS = 5 * 60_000;

interface HamKayit {
  id: string; tur: SaglayiciTur; tip: SaglayiciTip; ad: string; etkin: boolean;
  oncelik: number; ayar: Record<string, unknown> | null; kaynak_slug: string | null;
  durum: Record<string, unknown> | null; sirlar: Record<string, string> | null;
  /** yama 316: hiç başarılı çalıştı mı (ilk tur süzgeci) */
  son_basari_at?: string | null;
}

/** RPC yok mu (veritabanı 29b değil) */
function fonksiyonYok(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "PGRST202" || error.code === "42883"
    || /could not find the function|does not exist/i.test(error.message ?? "");
}

/** İHA'nın ortamdan kurulan kaydı (panel yedeği) */
function ihaOrtamKaydi(dbKaydi?: SaglayiciKaydi): SaglayiciKaydi {
  return {
    id: "iha", tur: "haber", tip: "iha",
    ad: dbKaydi?.ad ?? "İHA — İhlas Haber Ajansı",
    etkin: true, oncelik: dbKaydi?.oncelik ?? 10,
    ayar: { ...(dbKaydi?.ayar ?? {}), adres: env.iha.baseUrl },
    kaynakSlug: "iha", durum: dbKaydi?.durum ?? {}, sonBasariAt: dbKaydi?.sonBasariAt ?? null,
    sirlar: {
      kullanici_kodu: env.iha.userCode,
      kullanici_adi: env.iha.userName,
      parola: env.iha.userPassword,
    },
    cozulemeyen: [], ortamdan: true,
  };
}

const IHA_ALANLARI = ["kullanici_kodu", "kullanici_adi", "parola"] as const;

/**
 * ⚠ SINAV VEKTÖRÜNÜN ANAHTARI ÜRETİMDE KULLANILAMAZ: özel anahtarı
 *   kaynak kodda açık (kasa-vektor.ts). Biri yanlışlıkla ortama koyarsa
 *   kasa hiç açılmıyor; yeni anahtar üretilmeli.
 */
function sinavAnahtari(k: KasaAnahtarligi): boolean {
  if (!k.kimlikler.includes(VEKTOR.kimlik)) return false;
  log.error("KB_KASA_ANAHTARI sınav vektörünün anahtarı — kullanılamaz. " +
    "Yönetim konteynerinde /app/veri/kasa.anahtar silinip konteyner yeniden başlatılırsa yenisi " +
    "üretilir (panelde girilen anahtarlar yeniden girilmeli)");
  return true;
}

export class SaglayiciDeposu {
  private kayitlar: SaglayiciKaydi[] = [];
  private yuklenme = 0;
  private sonBildirim = 0;
  private eskiVeritabani = false;
  private yenilemeSuruyor: Promise<void> | null = null;
  private uyarilar = new Set<string>();

  constructor(
    private readonly sb: SupabaseClient,
    private readonly kasa: KasaAnahtarligi | null,
  ) {}

  /** Ortamdaki anahtar(lar)dan anahtarlık kur; yoksa null (uyarı) */
  static async kasaYukle(): Promise<KasaAnahtarligi | null> {
    if (!env.kasa.anahtar) {
      log.warn("Kasa anahtarı yok (yönetim konteynerinde süreç yöneticisi verir; tek başına: KB_KASA_ANAHTARI): panelden girilen sağlayıcı bilgileri " +
        "kullanılamaz; İHA ortam değişkenleriyle çalışır");
      return null;
    }
    try {
      const k = await KasaAnahtarligi.yukle([env.kasa.anahtar, env.kasa.eski]);
      if (sinavAnahtari(k)) return null;
      log.info("Kasa hazır", { kimlik: k.etkin.kimlik, eskiAnahtar: k.kimlikler.length > 1 });
      return k;
    } catch (e) {
      /*
       * ⚠ ESKİ ANAHTAR YARDIMCI: yalnız o bozuksa asıl anahtarla devam
       *   (eski anahtarla yazılmış kayıtlar panelde "yeniden girin" görünür).
       *   Asıl anahtar bozuksa kasa yok.
       */
      if (env.kasa.eski) {
        try {
          const k = await KasaAnahtarligi.yukle([env.kasa.anahtar]);
          if (sinavAnahtari(k)) return null;
          log.error("KB_KASA_ANAHTARI_ESKI okunamadı, yok sayıldı — eski kayıtlar çözülemeyecek", {
            hata: e instanceof Error ? e.message : String(e),
          });
          log.info("Kasa hazır", { kimlik: k.etkin.kimlik, eskiAnahtar: false });
          return k;
        } catch { /* asıl anahtar da bozuk: aşağıda */ }
      }
      log.error("Kasa anahtarı okunamadı — panel sırları kullanılamayacak", {
        hata: e instanceof Error ? e.message : String(e),
      });
      return null;
    }
  }

  get kasaHazir(): boolean { return this.kasa !== null; }
  get veritabaniEski(): boolean { return this.eskiVeritabani; }

  private birKezUyar(anahtar: string, ileti: string, ek?: Record<string, unknown>): void {
    if (this.uyarilar.has(anahtar)) return;
    this.uyarilar.add(anahtar);
    log.warn(ileti, ek);
  }

  /** Önbellek eskiyse (ya da zorla) yeniden oku. Hata atmaz. */
  async yenile(zorla = false): Promise<void> {
    if (!zorla && Date.now() - this.yuklenme < YENILEME_MS) return;
    if (this.yenilemeSuruyor) {
      if (!zorla) return this.yenilemeSuruyor;
      /*
       * 75: zorlanan yenileme SÜREN okumaya katılmaz — o okuma bu istekten önce başladı ve panelde az önce kaydedilen
       * ayarı (kurulum sihirbazındaki posta sunucusu, kota, saatlik sınır) görmeyebilir. Bitmesi beklenir, sonra yeniden
       * okunur; beklerken başka bir zorlanan istek yeni okuma başlattıysa o bu istekten sonra başladı: ona katılınır.
       */
      const eski = this.yenilemeSuruyor;
      await eski.catch(() => undefined);
      if (this.yenilemeSuruyor && this.yenilemeSuruyor !== eski) return this.yenilemeSuruyor;
    }
    let p: Promise<void> | null = null;
    p = this.oku().finally(() => { if (this.yenilemeSuruyor === p) this.yenilemeSuruyor = null; });
    this.yenilemeSuruyor = p;
    return p;
  }

  private async oku(): Promise<void> {
    const { data, error } = await this.sb.rpc("kb_saglayici_yapilandirma", { p_tur: null });
    if (error) {
      if (fonksiyonYok(error)) {
        this.eskiVeritabani = true;
        this.birKezUyar("eski-db",
          "Veritabanında sağlayıcı tablosu yok (kurulum 29b değil): yalnız ortamdaki İHA kullanılıyor");
        this.kayitlar = [];
        this.yuklenme = Date.now();
        return;
      }
      /* Geçici hata: elimizdeki kayıtlarla devam */
      log.warn("Sağlayıcılar okunamadı, önceki yapılandırmayla devam", { error: error.message });
      return;
    }
    this.eskiVeritabani = false;
    const ham = (Array.isArray(data) ? data : []) as HamKayit[];
    const sonuc: SaglayiciKaydi[] = [];
    for (const h of ham) sonuc.push(await this.coz(h));
    this.kayitlar = sonuc;
    this.yuklenme = Date.now();
  }

  private async coz(h: HamKayit): Promise<SaglayiciKaydi> {
    const sirlar: Record<string, string> = {};
    const cozulemeyen: string[] = [];
    /* ⚠ sır adrese bağlı: adres başka alana çevrildiyse çözülmez, gönderilmez */
    const alanAdi = sirAlanAdi(h.tip, h.ayar ?? {});
    for (const [alan, sifreli] of Object.entries(h.sirlar ?? {})) {
      if (!this.kasa) { cozulemeyen.push(alan); continue; }
      try {
        sirlar[alan] = await this.kasa.coz(sifreli, baglam(h.id, alan, alanAdi));
      } catch (e) {
        cozulemeyen.push(alan);
        const kod = e instanceof KasaHatasi ? e.kod : "bilinmiyor";
        this.birKezUyar(`coz:${h.id}:${alan}:${kod}`, "Sağlayıcı sırrı çözülemedi", {
          saglayici: h.id, alan, sebep: kod,
        });
      }
    }
    return {
      id: h.id, tur: h.tur, tip: h.tip, ad: h.ad, etkin: Boolean(h.etkin),
      oncelik: Number(h.oncelik) || 100, ayar: h.ayar ?? {}, kaynakSlug: h.kaynak_slug,
      durum: h.durum ?? {}, sirlar, cozulemeyen,
      /* eski veritabanı alanı göndermiyorsa "çalışmış" say (ilk tur süzgeci yeni haber düşürmesin) */
      sonBasariAt: h.son_basari_at === undefined ? "bilinmiyor" : h.son_basari_at,
    };
  }

  /**
   * Etkin haber sağlayıcıları, öncelik sırasıyla.
   *   • Veritabanı eskiyse: yalnız ortamdaki İHA.
   *   • İHA panelde kapalıysa: hiç İHA yok (ortam dolu olsa da).
   *   • İHA panelde açık ama bilgisi eksikse: ortam doluysa ortam.
   */
  haberKayitlari(): SaglayiciKaydi[] {
    if (this.eskiVeritabani || (this.kayitlar.length === 0 && this.yuklenme === 0)) {
      return ihaOrtamTam() ? [ihaOrtamKaydi()] : [];
    }
    const out: SaglayiciKaydi[] = [];
    for (const k of this.kayitlar) {
      if (k.tur !== "haber" || !k.etkin) continue;
      if (k.tip === "iha") {
        const panelTam = IHA_ALANLARI.every((a) => k.sirlar[a]);
        if (!panelTam && ihaOrtamTam()) { out.push(ihaOrtamKaydi(k)); continue; }
      }
      out.push(k);
    }
    return out;
  }

  piyasaKayitlari(): SaglayiciKaydi[] {
    return this.kayitlar.filter((k) => k.tur === "piyasa" && k.etkin);
  }

  /** yama 279: etkin yapay zekâ sağlayıcıları, öncelik sırasıyla */
  aiKayitlari(): SaglayiciKaydi[] {
    return this.kayitlar.filter((k) => k.tur === "ai" && k.etkin).sort((a, b) => a.oncelik - b.oncelik);
  }

  /* yama 317l (30v): e-posta hesabı türleri (yedek SMTP, posta kutusu) emekli — e-posta yalnız Stalwart kaydından */

  /** Veritabanı 29b öncesi mi (sağlayıcı tablosu yok) */
  get eskiDb(): boolean { return this.eskiVeritabani; }

  /**
   * yama 279: bir değeri kasanın ETKİN açık anahtarına, sağlayıcının
   * alan adına bağlı şifrele (panelin yaptığının aynısı). Kasa yoksa null.
   */
  async sifrele(k: Pick<SaglayiciKaydi, "id" | "tip" | "ayar">, alan: string, deger: string): Promise<string | null> {
    if (!this.kasa) return null;
    return sifrele(this.kasa.etkin.acik, deger, baglam(k.id, alan, sirAlanAdi(k.tip, k.ayar ?? {})));
  }

  /**
   * yama 294: kuyruktaki TEK KULLANIMLIK şifreli değeri (ör. posta kutusu
   * parolası) sağlayıcının alan adına bağlı bağlamla çöz. Kasa yoksa null;
   * çözülemezse hata (çağıran değeri hiçbir yere yazmaz).
   */
  async tekCoz(k: Pick<SaglayiciKaydi, "id" | "tip" | "ayar">, alan: string, sifreli: string): Promise<string | null> {
    if (!this.kasa) return null;
    return this.kasa.coz(sifreli, baglam(k.id, alan, sirAlanAdi(k.tip, k.ayar ?? {})));
  }

  /** 30m: veritabanındaki kayıt olduğu gibi (İHA'da ortam yedeği UYGULANMADAN); taşıma için */
  ham(id: string): SaglayiciKaydi | undefined {
    return this.kayitlar.find((x) => x.id === id);
  }

  /** Sınama için: kapalı olsa da kayıt (İHA'da ortam yedeği dahil) */
  kayit(id: string): SaglayiciKaydi | undefined {
    const k = this.kayitlar.find((x) => x.id === id);
    if (k?.tip === "iha" && !IHA_ALANLARI.every((a) => k.sirlar[a]) && ihaOrtamTam()) {
      return ihaOrtamKaydi(k);
    }
    if (!k && id === "iha" && ihaOrtamTam()) return ihaOrtamKaydi();
    return k;
  }

  async durumYaz(id: string, basarili: boolean, ileti?: string | null,
    durum?: Record<string, unknown> | null, kod?: HataKodu | null): Promise<void> {
    if (this.eskiVeritabani) return;
    /* yama 316: başarısızlık bir koda bağlanır (verilmezse iletiden); kod durum alanına karışmaz */
    const pDurum = basarili ? (durum ?? null) : { ...(durum ?? {}), hata_kodu: kod ?? iletidenKod(ileti) };
    /* 38: boş durum JSON null değil boş nesne — işlev "durum nesne olmalı" der (JSON null'u SQL NULL'a çevirmeyen
       istemcide başarı durumu hiç yazılmıyordu) */
    const { error } = await this.sb.rpc("kb_saglayici_durum_yaz", {
      p_id: id, p_basarili: basarili, p_ileti: ileti ?? null, p_durum: pDurum ?? {},
    });
    if (error && !fonksiyonYok(error)) {
      log.warn("Sağlayıcı durumu yazılamadı", { saglayici: id, error: error.message });
    }
    if (durum) {
      const k = this.kayitlar.find((x) => x.id === id);
      if (k) k.durum = { ...k.durum, ...durum };
    }
    if (basarili) {
      const k = this.kayitlar.find((x) => x.id === id);
      if (k && !k.sonBasariAt) k.sonBasariAt = new Date().toISOString();
    }
  }

  /**
   * Kasa açık anahtarını bildir (kiralamayı tutan çağırır) ve eski
   * anahtarla yazılmış kayıtları yeni anahtarla yeniden şifrele.
   */
  async kasaBildir(kaynak: string): Promise<void> {
    if (!this.kasa || this.eskiVeritabani) return;
    if (Date.now() - this.sonBildirim < BILDIRIM_MS) return;
    this.sonBildirim = Date.now();
    const { error } = await this.sb.rpc("kb_kasa_anahtar_bildir", {
      p_kimlik: this.kasa.etkin.kimlik, p_acik: this.kasa.etkin.acik,
      p_durum: "etkin", p_kaynak: kaynak,
    });
    if (error) {
      if (!fonksiyonYok(error)) log.warn("Kasa anahtarı bildirilemedi", { error: error.message });
      return;
    }
    await this.yenidenSifrele();
  }

  private async yenidenSifrele(): Promise<void> {
    if (!this.kasa || this.kasa.kimlikler.length < 2) return;
    const { data, error } = await this.sb.rpc("kb_saglayici_yapilandirma", { p_tur: null });
    if (error) return;
    let sayi = 0;
    for (const h of (Array.isArray(data) ? data : []) as HamKayit[]) {
      for (const [alan, sifreli] of Object.entries(h.sirlar ?? {})) {
        const eski = sifreliKimlik(sifreli);
        if (!eski || eski === this.kasa.etkin.kimlik) continue;
        try {
          const bag = baglam(h.id, alan, sirAlanAdi(h.tip, h.ayar ?? {}));
          const acik = await this.kasa.coz(sifreli, bag);
          const yeni = await sifrele(this.kasa.etkin.acik, acik, bag);
          const r = await this.sb.rpc("kb_saglayici_sir_yenile", {
            p_saglayici: h.id, p_alan: alan, p_eski_kimlik: eski, p_sifreli: yeni,
          });
          if (!r.error && r.data === true) sayi++;
        } catch {
          /* çözülemeyen kayıt: panelden yeniden girilmesi gerek */
        }
      }
    }
    if (sayi > 0) {
      log.info("Eski kasa anahtarıyla yazılmış sırlar yeni anahtarla şifrelendi", { sayi });
      await this.yenile(true);
    }
  }
}
