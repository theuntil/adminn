/**
 * E-POSTA İŞÇİSİ (yama 281) — kuzeybati-mail'in gönderen kısmı buraya taşındı.
 *
 * ┌─ HER TUR (5 sn) ──────────────────────────────────────────────┐
 * │ 1. Çalışma ayarı + posta sunucusu kaydı (kasadan çözülmüş).    │
 * │ 2. Nabız: panel işçiyi ve posta sunucusunun hazırlığını görür. │
 * │ 3. Dakikada bir: takılan işleri kurtar, rapor sırası geldiyse   │
 * │    kuyrukla. Beş dakikada bir: bülten.                          │
 * │ 4. Beş dakikada bir: sistem postası göndereninin kutusundaki    │
 * │    geri dönen / şikâyet raporları (Stalwart; yama 317i).        │
 * │ 5. Kuyruk: posta sunucusu gönderebiliyorsa iş al ve gönder.    │
 * │ (39) Nabızdan sonra: panelin önizleme istekleri aynı çizimle    │
 * │    çizilip yazılır — posta kapalıyken de; hiçbir şey gitmez.    │
 * │    Tek sağlayıcı (yama 317l · 30v): kendi posta sunucumuz.      │
 * │ Bir adımın hatası ötekileri durdurmaz.                          │
 * └──────────────────────────────────────────────────────────────┘
 */
import { log } from "../lib/logger.js";
import type { OlcumKaydedici } from "../saglayici/olcum.js";
import type { SaglayiciDeposu } from "../saglayici/depo.js";
import { ekleriIndir, EkHatasi, type EkOkuyucu } from "./ekler.js";
import { geriDonenTara } from "./geri-donen.js";
import { FonksiyonYok, type CalismaAyari, type KuyrukIsi, type MailDb, type OnizlemeIsi } from "./db.js";
import { GonderimHatasi, guvenliMetin, maskeAdres, type Ileti } from "./ileti.js";
import { ciz, type LogoBilgisi } from "./sablon/cizim.js";
import { MailZinciri, ZincirHatasi, type ZincirSecenek } from "./zincir.js";
import { siteKok } from "../altyapi/adresler.js";
import { seritleriGom } from "./serit-gorsel.js";

const TUR_MS = 5_000;
const GERI_DONEN_MS = 5 * 60_000;
const DAKIKA = 60_000;
const BULTEN_MS = 5 * 60_000;
const BULTEN_SABLONLARI = new Set(["newsletter_daily", "newsletter_welcome"]);

export interface MailIsciSecenek extends ZincirSecenek {
  ekOku?: EkOkuyucu;
  logoOku?: () => Promise<LogoBilgisi | null>;
  turMs?: number;
  /** geri dönen/şikâyet taraması aralığı (öntanım 5 dk; sınavda kısa) */
  geriDonenMs?: number;
}

export class MailIscisi {
  private zamanlayici: NodeJS.Timeout | null = null;
  private calisiyor = false;
  private durdu = false;
  private eskiDbKadar = 0;
  private sonKurtarma = 0;
  private sonBulten = 0;
  private sonGeriDonen = 0;
  private logo: { deger: LogoBilgisi | null; at: number } = { deger: null, at: 0 };
  /** sağlayıcının "son başarı" zamanı dakikada en çok bir kez yazılır */
  private basariYazildi = new Map<string, number>();
  readonly zincir: MailZinciri;
  sonHata: string | null = null;
  gonderilen = 0;

  constructor(
    private readonly db: MailDb,
    private readonly depo: SaglayiciDeposu,
    private readonly isci: string,
    private readonly surum: string,
    private readonly olcum?: OlcumKaydedici,
    private readonly s: MailIsciSecenek = {},
  ) {
    this.zincir = new MailZinciri(depo, olcum, s);
  }

  private simdi(): number { return (this.s.simdi ?? Date.now)(); }

  baslat(): void {
    if (this.zamanlayici) return;
    const dongu = async () => {
      if (this.durdu) return;
      await this.tur().catch((err) => log.error("E-posta turu beklenmedik hata", { err }));
      if (!this.durdu) this.zamanlayici = setTimeout(dongu, this.s.turMs ?? TUR_MS);
    };
    this.zamanlayici = setTimeout(dongu, 1_000);
    log.info("E-posta işçisi başladı");
  }

  async durdur(): Promise<void> {
    this.durdu = true;
    if (this.zamanlayici) clearTimeout(this.zamanlayici);
    this.zamanlayici = null;
    for (let i = 0; i < 100 && this.calisiyor; i++) await new Promise((r) => setTimeout(r, 100));
    this.zincir.kapat();
  }

  /** Bir tur (sınavlar doğrudan çağırır) */
  async tur(): Promise<void> {
    if (this.calisiyor) return;
    if (this.eskiDbKadar > this.simdi()) return;
    this.calisiyor = true;
    try {
      let c: CalismaAyari;
      try {
        c = await this.db.calismaAyari();
      } catch (err) {
        if (err instanceof FonksiyonYok) {
          /* 75: eskiden 10 dk — kurulumda bot veritabanından önce açılınca sihirbazın davet postaları bekliyordu */
          if (this.eskiDbKadar === 0) log.warn("E-posta işçisi bekliyor: veritabanında e-posta kuyruğu yok (30 sn'de bir yeniden bakılır)");
          this.eskiDbKadar = this.simdi() + 30_000;
          return;
        }
        throw err;
      }
      this.eskiDbKadar = 0;
      await this.depo.yenile();
      this.zincir.tazele(c);

      await this.db.nabiz(this.isci, this.surum, this.durumOzeti(c)).catch((err) => {
        log.warn("E-posta nabzı yazılamadı", { err: guvenliMetin(err) });
      });

      if (c.onizleme) await this.onizlemeTuru(c);

      const simdi = this.simdi();
      if (simdi - this.sonKurtarma >= DAKIKA) {
        this.sonKurtarma = simdi;
        await this.db.takiliKurtar(10).catch((err) => log.warn("Takılan postalar kurtarılamadı", { err: guvenliMetin(err) }));
        if (c.is_enabled) {
          const r = await this.db.raporKuyrula().catch((err) => {
            log.warn("İstatistik raporu kuyruklanamadı", { err: guvenliMetin(err) });
            return null;
          });
          if (r && (r.gonderildi ?? 0) > 0) log.info("İstatistik raporu kuyruğa alındı", { alici: r.gonderildi });
        }
      }
      if (c.is_enabled && simdi - this.sonBulten >= BULTEN_MS) {
        this.sonBulten = simdi;
        const b = await this.db.bultenKuyrukla().catch((err) => {
          log.warn("Bülten turu başarısız", { err: guvenliMetin(err) });
          return null;
        });
        if (b && b.abone > 0) log.info("Bülten kuyruğa alındı", { abone: b.abone, haber: b.haber });
      }

      if (c.is_enabled) await this.kuyrukTuru(c);
      await this.geriDonenTuru();
      this.sonHata = null;
    } catch (err) {
      this.sonHata = guvenliMetin(err);
      log.error("E-posta turu başarısız", { err: this.sonHata });
    } finally {
      this.calisiyor = false;
    }
  }

  private durumOzeti(c: CalismaAyari): Record<string, unknown> {
    return {
      kasa: this.depo.kasaHazir,
      sistem: this.zincir.sistemHazir,
      sistem_hesap: this.zincir.hazirSayisi,
      eksik: this.zincir.eksikHesaplar.slice(0, 10),
      stalwart: Boolean(this.zincir.stalwart),
      acik: c.is_enabled,
      son_hata: this.sonHata,
    };
  }

  /**
   * yama 317i: sistem postası göndereninin kutusundaki geri dönen (DSN) ve şikâyet (ARF) raporları
   * (beş dakikada bir). Kurallar açıksa bülten aboneliği durur. Hata gönderimi durdurmaz.
   */
  private async geriDonenTuru(): Promise<void> {
    const g = this.zincir.stalwart;
    const c = this.zincir.stalwartIstemci;
    if (!g || !c || this.simdi() - this.sonGeriDonen < (this.s.geriDonenMs ?? GERI_DONEN_MS)) return;
    this.sonGeriDonen = this.simdi();
    try {
      const hesap = await g.hesap();
      const iz = this.depo.kayit("stalwart")?.durum?.geri_donen_izi;
      const r = await geriDonenTara(c, hesap, typeof iz === "string" ? iz : null, this.simdi());
      if (r.olaylar.length) {
        const n = await this.db.olayIsle(r.olaylar);
        log.info("Geri dönen/şikâyet raporları işlendi", { olay: n });
      }
      if (r.okunan || typeof iz !== "string") {
        await this.depo.durumYaz("stalwart", true, null, { geri_donen_izi: r.iz }).catch(() => undefined);
      }
    } catch (err) {
      log.warn("Geri dönen postalar okunamadı", { err: guvenliMetin(err) });
    }
  }

  /**
   * 39: panelin önizlemesi — kuyruktaki postayla aynı çizim (ciz: aynı şablon, marka, logo, dil). Bir isteğin
   * hatası ötekini durdurmaz; hata metni panelde görünür (sırsız: guvenliMetin).
   */
  private async onizlemeTuru(c: CalismaAyari): Promise<void> {
    let isler: OnizlemeIsi[];
    try {
      isler = await this.db.onizlemeAl(5);
    } catch (err) {
      log.warn("Önizleme istekleri okunamadı", { err: guvenliMetin(err) });
      return;
    }
    if (!isler.length) return;
    const logo = await this.logoAl();
    for (const o of isler) {
      const is: KuyrukIsi = {
        id: o.id, to_email: "onizleme@onizleme.invalid", to_name: null, template: o.anahtar,
        payload: o.payload ?? {}, locale: o.locale || "tr", attempts: 0, max_attempts: 1,
      };
      let sonuc: { konu?: string | null; html?: string | null; hata?: string | null };
      try {
        const r = await ciz(this.db, is, c, logo);
        /* 44: şerit görseli önizlemede data: (gönderimde cid:) — panel postada görüneni görür */
        sonuc = r ? { konu: r.konu, html: (await seritleriGom(r.html, "veri")).html } : { hata: "Bu e-postanın şablonu yok" };
      } catch (err) {
        sonuc = { hata: guvenliMetin(err).slice(0, 400) };
      }
      await this.db.onizlemeYaz(o.id, sonuc).catch((err) => log.warn("Önizleme yazılamadı", { err: guvenliMetin(err) }));
    }
  }

  private async logoAl(): Promise<LogoBilgisi | null> {
    if (!this.s.logoOku) return null;
    if (this.simdi() - this.logo.at < 10 * DAKIKA) return this.logo.deger;
    try {
      this.logo = { deger: await this.s.logoOku(), at: this.simdi() };
    } catch {
      this.logo = { deger: null, at: this.simdi() };
    }
    return this.logo.deger;
  }

  private async kuyrukTuru(c: CalismaAyari): Promise<void> {
    /* yama 317l: posta sunucusu dinlenmedeyse ya da günlük tavan dolduysa iş alınmaz (deneme hakkı harcanmaz) */
    if (!this.zincir.gonderebilir) return;
    /* yama 317i: panelden yazılan (ham) posta da aynı sunucudan gider */
    const isler = await this.db.isAl(this.isci, true, true);
    for (const is of isler) {
      if (this.durdu) break;
      await this.bir(is, c);
    }
  }

  private cikisBasliklari(is: KuyrukIsi, c: CalismaAyari): Record<string, string> {
    if (!BULTEN_SABLONLARI.has(is.template)) return {};
    const jeton = String(is.payload?.token ?? "").trim();
    const kok = (c.brand?.site_url ?? siteKok()).replace(/\/+$/, "");
    if (!jeton || !kok) return {};
    const adres = `${kok}/api/bulten/cikis?token=${encodeURIComponent(jeton)}`;
    return { "List-Unsubscribe": `<${adres}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" };
  }

  /** Bir iş: çiz, ekleri al, gönder, sonucu yaz */
  async bir(is: KuyrukIsi, c: CalismaAyari): Promise<void> {
    const p = (is.payload ?? {}) as Record<string, unknown>;
    const kutuIsi = is.template === "raw" && typeof p.message_ref === "string";
    const ref = kutuIsi ? (p.message_ref as string) : null;
    const bitir = async (s: Parameters<MailDb["isBitir"]>[1]) => {
      const tamam = await this.db.isBitir(is.id, s).catch((err) => {
        log.error("KRİTİK: posta sonucu yazılamadı (takılan iş 10 dk sonra yeniden denenebilir)", {
          id: is.id, err: guvenliMetin(err),
        });
        return false;
      });
      if (ref && (s.ok || s.kalici || is.attempts >= is.max_attempts)) {
        await this.db.mesajSonucu(ref, s.ok, s.ok ? null : s.hata ?? null).catch(() => undefined);
      }
      return tamam;
    };

    /* 33: logo anahtarları bütün postalar için (logo yoksa postada marka adı; 10 dk önbellek) */
    const cizim = await ciz(this.db, is, c, await this.logoAl());
    if (!cizim) {
      await bitir({ ok: false, hata: `Bilinmeyen şablon: ${is.template}`, kalici: true });
      log.warn("Şablon yok", { template: is.template });
      return;
    }
    let ekler: Ileti["ekler"] = [];
    try {
      ekler = await ekleriIndir(p.attachments, this.s.ekOku);
    } catch (err) {
      const m = `Ek indirilemedi: ${guvenliMetin(err)}`;
      await bitir({ ok: false, hata: m, kalici: err instanceof EkHatasi });
      return;
    }
    /* yama 312: abone "Sade metin" seçtiyse bülten yalnız text/plain gider (panel › Abonelik › abone) */
    const sadeMetin = BULTEN_SABLONLARI.has(is.template) && p.bicim === "metin";
    /* 44: şerit (doku + 3B simge) postaya gömülü görsel olarak (cid:) — uzak adrese ve site adresine bağlı değil */
    const gom = sadeMetin ? { html: "", gomulu: [] } : await seritleriGom(cizim.html, "cid");
    const temel = {
      alici: { adres: is.to_email, ad: is.to_name },
      yanitAdresi: c.reply_to,
      konu: cizim.konu,
      html: gom.html,
      metin: cizim.metin,
      ekler,
      gomulu: gom.gomulu,
      yanitlanan: typeof p.in_reply_to === "string" ? p.in_reply_to : null,
    };

    /* panelden yazılan (ham) posta kişiye yazılmıştır: otomatik posta başlıkları konmaz */
    const basliklar: Record<string, string> = kutuIsi ? {} : {
      "Auto-Submitted": "auto-generated",
      "X-Auto-Response-Suppress": "All",
      ...this.cikisBasliklari(is, c),
    };
    try {
      const r = await this.zincir.gonder((g) => ({
        ...temel, basliklar, gonderen: { adres: g.gonderenAdres, ad: g.gonderenAd },
      }));
      await bitir({ ok: true, saglayici: r.saglayici, ileti: r.ileti, sureMs: r.sureMs });
      await this.basariYaz(r.saglayici);
      this.gonderilen += 1;
      log.info("Posta gönderildi", { template: is.template, alici: maskeAdres(is.to_email), saglayici: r.saglayici });
    } catch (err) {
      const h = err instanceof ZincirHatasi ? err : null;
      const m = guvenliMetin(err);
      await bitir({ ok: false, hata: m, saglayici: h?.saglayici ?? null, sureMs: h?.sureMs ?? null, kalici: Boolean(h?.kalici) });
      if (h?.saglayici && !h.kalici) {
        this.basariYazildi.delete(h.saglayici);
        await this.depo.durumYaz(h.saglayici, false, m).catch(() => undefined);
      }
      log.warn("Posta gönderilemedi", { template: is.template, alici: maskeAdres(is.to_email), hata: m });
    }
  }

  private async basariYaz(id: string): Promise<void> {
    const son = this.basariYazildi.get(id) ?? 0;
    if (this.simdi() - son < DAKIKA) return;
    this.basariYazildi.set(id, this.simdi());
    await this.depo.durumYaz(id, true).catch(() => undefined);
  }

  get saglik(): Record<string, unknown> {
    return {
      calisiyor: !this.durdu, gonderilen: this.gonderilen, son_hata: this.sonHata,
      sistem_hesap: this.zincir.hazirSayisi, stalwart: Boolean(this.zincir.stalwart),
    };
  }
}
