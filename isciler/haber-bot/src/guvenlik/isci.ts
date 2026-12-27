/**
 * IP ENGEL İŞÇİSİ (yama 282) — panelin sunucu rotasının yaptığı iş
 * (engelle, kaldır, süresi dolanı temizle) artık burada; anahtar kasada
 * ve panele hiç inmiyor.
 *
 * ┌─ HER TUR (3 sn) ──────────────────────────────────────────────┐
 * │ 1. Nabız + çalışma ayarı (kb_ip_calisma).                      │
 * │ 2. Düz metin anahtarı kasaya taşı (dakikada en çok bir kez):    │
 * │    şifrele → yaz → depodan ÇÖZEREK doğrula → düz metni boşalt.  │
 * │ 3. Panel komutları (sağlık, sunucudaki liste, adres sorgusu) —  │
 * │    senkron kapalı olsa da.                                      │
 * │ 4. Senkron açıksa: 5 dakikada bir sağlık; bekleyen iş varsa al  │
 * │    (kiralama 5 dk), sırayla uygula (saniyede en çok 1 istek),   │
 * │    sonucu yaz (her deneme uygulama kaydında).                   │
 * │ 5. Saatte bir bakım (eski kayıt/komut).                         │
 * │ Bir adımın hatası ötekileri durdurmaz.                          │
 * └──────────────────────────────────────────────────────────────┘
 *
 * ⚠ 401 ALAN ANAHTARLA BİR DAHA DENENMİYOR: 15 dakikada 5 hatalı anahtar
 *   API'yi bütün projelere 1 saat kapatıyor. Veritabanı anahtarın özetini
 *   işaretliyor; anahtar değişince ya da panel "Yeniden dene" deyince biter.
 */
import { createHash } from "node:crypto";
import { ipucu } from "../kasa/kasa.js";
import { log } from "../lib/logger.js";
import type { SaglayiciDeposu } from "../saglayici/depo.js";
import type { OlcumKaydedici } from "../saglayici/olcum.js";
import type { SinanabilirBulucu } from "../saglayici/sinama.js";
import type { SinamaSonucu } from "../saglayici/tipler.js";
import { FonksiyonYok, type IpCalisma, type IpDb, type IpIsi, type IpKomutu } from "./db.js";
import { IpApiIstemcisi, SINAMA_IP, SURELER, sureEsle, tekAdres, type IpApiAyar, type IpApiYanit, type Sure } from "./ipapi.js";

const TUR_MS = 3_000;
const DAKIKA = 60_000;
const SAGLIK_MS = 5 * DAKIKA;
const BAKIM_MS = 60 * DAKIKA;
const ALAN = "api_anahtari";

export type AnahtarDurumu = "yok" | "duz" | "kasa" | "cozulemedi" | "reddedildi";
export type TasimaDurumu = "yok" | "bekliyor" | "kasa_yok" | "bitti" | "hata";

export interface IpIsciSecenek {
  istemci?: IpApiIstemcisi;
  simdi?: () => number;
  turMs?: number;
  /** Bir turda alınan en çok iş */
  isBoyu?: number;
}

const md5 = (s: string) => createHash("md5").update(s, "utf8").digest("hex");

/** API listesinden yalnız bilinen alanlar (sonuç panele gidiyor) */
function engelSatiri(x: unknown): Record<string, unknown> | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  if (typeof o.ip !== "string") return null;
  return {
    ip: o.ip.slice(0, 64),
    created_at: typeof o.created_at === "number" ? o.created_at : null,
    expires_at: typeof o.expires_at === "number" ? o.expires_at : null,
    permanent: o.permanent === true,
    remaining_seconds: typeof o.remaining_seconds === "number" ? o.remaining_seconds : null,
  };
}

export class IpIscisi implements SinanabilirBulucu {
  private zamanlayici: NodeJS.Timeout | null = null;
  private calisiyor = false;
  private durdu = false;
  private eskiDbKadar = 0;
  private sonSaglik = Number.NEGATIVE_INFINITY;
  private sonBakim = Number.NEGATIVE_INFINITY;
  private sonTasima = Number.NEGATIVE_INFINITY;
  private sonZorlaYenile = Number.NEGATIVE_INFINITY;
  private sonIz: string | null = null;
  private durumYazildi: { ok: boolean; at: number } | null = null;
  private uyarildi = new Set<string>();
  readonly istemci: IpApiIstemcisi;
  /** Son çalışma ayarı (sınama ve sağlık sunucusu için) */
  c: IpCalisma | null = null;
  anahtar: AnahtarDurumu = "yok";
  tasima: TasimaDurumu = "yok";
  sonHata: string | null = null;
  islenen = 0;

  constructor(
    private readonly db: IpDb,
    private readonly depo: SaglayiciDeposu,
    private readonly isci: string,
    private readonly surum: string,
    private readonly olcum?: OlcumKaydedici,
    private readonly s: IpIsciSecenek = {},
  ) {
    this.istemci = s.istemci ?? new IpApiIstemcisi();
  }

  private simdi(): number { return (this.s.simdi ?? Date.now)(); }

  private birKez(anahtar: string, ileti: string, ek?: Record<string, unknown>): void {
    if (this.uyarildi.has(anahtar)) return;
    this.uyarildi.add(anahtar);
    log.warn(ileti, ek);
  }

  baslat(): void {
    if (this.zamanlayici) return;
    const dongu = async () => {
      if (this.durdu) return;
      await this.tur().catch((err) => log.error("IP işçisi turu beklenmedik hata", { err: String(err) }));
      if (!this.durdu) this.zamanlayici = setTimeout(dongu, this.s.turMs ?? TUR_MS);
    };
    this.zamanlayici = setTimeout(dongu, 1_500);
    log.info("IP engel işçisi başladı");
  }

  async durdur(): Promise<void> {
    this.durdu = true;
    if (this.zamanlayici) clearTimeout(this.zamanlayici);
    this.zamanlayici = null;
    for (let i = 0; i < 100 && this.calisiyor; i++) await new Promise((r) => setTimeout(r, 100));
  }

  /** Nabızla panele giden özet (anahtar yok) */
  ozet(): Record<string, unknown> {
    const b = this.istemci.bekleme;
    return {
      anahtar: this.anahtar,
      tasima: this.tasima,
      bekleme_kadar: b ? new Date(b).toISOString() : null,
      son_hata: this.sonHata,
      islenen: this.islenen,
    };
  }

  /** Bir tur (sınavlar doğrudan çağırır) */
  async tur(): Promise<void> {
    if (this.calisiyor) return;
    if (this.eskiDbKadar > this.simdi()) return;
    this.calisiyor = true;
    try {
      let c: IpCalisma;
      try {
        c = await this.db.calisma(this.isci, this.surum, this.ozet());
      } catch (err) {
        if (err instanceof FonksiyonYok) {
          if (this.eskiDbKadar === 0) log.warn("IP işçisi bekliyor: veritabanında IP kuyruğu yok (30 sn'de bir yeniden bakılır)");
          this.eskiDbKadar = this.simdi() + 30_000;
          return;
        }
        throw err;
      }
      this.eskiDbKadar = 0;
      this.c = c;

      /* yeni anahtar girildiyse depoyu hemen tazele (yoksa 60 sn önbellek) */
      await this.depo.yenile(c.anahtar_iz !== this.sonIz && this.sonIz !== null);
      this.sonIz = c.anahtar_iz;

      const tasindi = await this.tasi(c).catch((err) => {
        this.tasima = "hata";
        log.warn("IP API anahtarı kasaya taşınamadı", { err: String(err) });
        return false;
      });
      if (tasindi) {
        /* anahtar artık kasada: özeti (red işareti buna bağlı) yeniden al */
        c = await this.db.calisma(this.isci, this.surum, this.ozet());
        this.c = c;
        this.sonIz = c.anahtar_iz;
      }
      const anahtar = await this.anahtarAl(c);
      const ayar: IpApiAyar = { adres: c.adres, anahtar, zamanAsimiMs: c.zaman_asimi_ms };

      /* panel komutları: senkron kapalı olsa da */
      for (let i = 0; i < 3 && c.komut_bekleyen > 0; i++) {
        const k = await this.db.komutAl(this.isci).catch((err) => {
          log.warn("IP komutu alınamadı", { err: String(err) });
          return null;
        });
        if (!k) break;
        await this.komutIsle(k, c, ayar).catch(async (err) => {
          log.warn("IP komutu işlenemedi", { komut: k.tur, err: String(err) });
          await this.db.komutBitir(k.id, false, { ok: false, ileti: "İşçide beklenmeyen hata" }, null, 0, this.isci)
            .catch(() => undefined);
        });
      }

      const simdi = this.simdi();
      if (simdi - this.sonBakim >= BAKIM_MS) {
        this.sonBakim = simdi;
        await this.db.bakim().catch((err) => log.warn("IP bakımı yapılamadı", { err: String(err) }));
      }

      if (!c.vpc_aktif) return;

      if (simdi - this.sonSaglik >= SAGLIK_MS) {
        this.sonSaglik = simdi;
        const g = await this.istemci.saglik(ayar);
        await this.db.saglikYaz(g.ok ? String(g.veri.status ?? "healthy").slice(0, 40) : "erisilemiyor")
          .catch(() => undefined);
        if (!g.ok) this.sonHata = g.mesaj;
      }

      if (!anahtar || c.anahtar_red || this.istemci.bekleme || c.bekleyen === 0) return;
      const isler = await this.db.isAl(this.isci, this.s.isBoyu ?? 5);
      for (const is of isler) {
        const dur = await this.isIsle(is, c, ayar);
        if (dur) break;
      }
    } finally {
      this.calisiyor = false;
    }
  }

  /** Kullanılacak anahtar: kasadaki; yoksa (taşınmamışsa) düz metin */
  private async anahtarAl(c: IpCalisma): Promise<string | null> {
    if (c.anahtar_kasada) {
      let v = this.depo.kayit(c.saglayici)?.sirlar[ALAN];
      if (!v && this.simdi() - this.sonZorlaYenile >= DAKIKA) {
        this.sonZorlaYenile = this.simdi();
        await this.depo.yenile(true);
        v = this.depo.kayit(c.saglayici)?.sirlar[ALAN];
      }
      if (v) {
        this.anahtar = c.anahtar_red ? "reddedildi" : "kasa";
        return v;
      }
      this.anahtar = "cozulemedi";
      this.birKez(`coz:${c.anahtar_iz}`, "IP API anahtarı kasadan çözülemedi (KB_KASA_ANAHTARI ya da adres değişti mi?)");
      if (!c.duz_anahtar_var) return null;
    }
    if (c.duz_anahtar_var) {
      const duz = await this.db.duzAnahtar();
      if (duz) {
        this.anahtar = c.anahtar_red ? "reddedildi" : "duz";
        return duz;
      }
    }
    this.anahtar = "yok";
    return null;
  }

  /**
   * Düz metin anahtarı kasaya taşı; kasada zaten (yeni) anahtar varsa eskisini
   * boşalt. true: bu turda kasaya taşındı (çalışma ayarı yeniden okunmalı).
   */
  private async tasi(c: IpCalisma): Promise<boolean> {
    if (!c.duz_anahtar_var) {
      this.tasima = c.anahtar_kasada ? "bitti" : "yok";
      return false;
    }
    if (this.simdi() - this.sonTasima < DAKIKA) return false;
    this.sonTasima = this.simdi();
    this.tasima = "bekliyor";
    const duz = await this.db.duzAnahtar();
    if (!duz) return false;
    if (c.anahtar_kasada) {
      /* panelden yeni anahtar girilmiş: eski düz metin artık kullanılmıyor */
      if (await this.db.duzBosalt(md5(duz))) {
        this.tasima = "bitti";
        log.info("IP API: eski düz metin anahtar silindi (kasada yenisi var)");
      }
      return false;
    }
    if (!this.depo.kasaHazir) {
      this.tasima = "kasa_yok";
      this.birKez("kasa_yok", "IP API anahtarı düz metin duruyor: KB_KASA_ANAHTARI tanımlı değil, kasaya taşınamıyor");
      return false;
    }
    const k = this.depo.kayit(c.saglayici);
    if (!k) {
      this.tasima = "hata";
      this.birKez("satir_yok", "IP API sağlayıcı satırı bulunamadı (kurulum 30a mı?)");
      return false;
    }
    const sifreli = await this.depo.sifrele(k, ALAN, duz);
    if (!sifreli) { this.tasima = "kasa_yok"; return false; }
    await this.db.sirYaz(k.id, ALAN, sifreli, ipucu(duz));
    await this.depo.yenile(true);
    if (this.depo.kayit(k.id)?.sirlar[ALAN] !== duz) {
      this.tasima = "hata";
      log.error("Kasaya yazılan IP API anahtarı çözülerek doğrulanamadı; düz metin SİLİNMEDİ");
      return false;
    }
    if (await this.db.duzBosalt(md5(duz))) {
      this.tasima = "bitti";
      log.info("IP API anahtarı kasaya taşındı; düz metin silindi");
    }
    return true;
  }

  /** Sağlayıcı durumunu (panelde son başarı/hata) dakikada en çok bir kez yaz */
  private durumYaz(c: IpCalisma, ok: boolean, ileti: string | null): void {
    const simdi = this.simdi();
    const d = this.durumYazildi;
    if (d && d.ok === ok && simdi - d.at < DAKIKA) return;
    this.durumYazildi = { ok, at: simdi };
    void this.depo.durumYaz(c.saglayici, ok, ok ? null : ileti).catch(() => undefined);
  }

  /** Bir işi uygula. true: bu turda dur (anahtar reddi, kilit, hız sınırı) */
  private async isIsle(is: IpIsi, c: IpCalisma, ayar: IpApiAyar): Promise<boolean> {
    let g: IpApiYanit & { dogrulandi?: boolean };
    if (!tekAdres(is.ip)) {
      g = { ok: false, durum: 400, veri: {}, mesaj: "Geçersiz IP adresi", gecici: false, anahtarRed: false,
            kilit: false, hizSiniri: false, sureMs: 0 };
    } else if (is.islem === "engelle") {
      const dogrudan = SURELER.includes(is.sure as Sure) ? (is.sure as Sure) : null;
      g = await this.istemci.engelle(ayar, is.ip, dogrudan ?? sureEsle(is.bitis, this.simdi()));
    } else {
      g = await this.istemci.kaldir(ayar, is.ip);
    }
    const cf = typeof g.veri.cloudflare === "string" ? g.veri.cloudflare : null;
    /*
     * Anahtar reddi, kilit, WAF (403) satırın suçu değil: takvimle (1/5/15/60 dk)
     * yeniden denenir. Yalnız 400 gibi kalıcı hatalar en uzun aralığa gider.
     */
    const gecici = g.gecici || g.anahtarRed || g.kilit || g.durum === 403 || g.durum === 0;
    /* DELETE/POST hata verip GET ile doğrulandıysa kayıtta doğrulama görünsün */
    const dogrulandi = "dogrulandi" in g && g.dogrulandi === true;
    const son = await this.db.isBitir(is, {
      basarili: g.ok, kod: dogrulandi ? 200 : g.durum,
      mesaj: g.ok ? (dogrulandi ? (is.islem === "kaldir" ? "doğrulandı: sunucuda engelli değil" : "doğrulandı: zaten engelli") : null)
                  : g.mesaj,
      cloudflare: cf, sureMs: g.sureMs, gecici,
    }, this.isci);
    this.islenen++;
    this.olcum?.kaydet(c.saglayici, { ok: g.ok, ms: g.sureMs, oge: g.ok ? 1 : 0 });
    this.durumYaz(c, g.ok, g.mesaj);
    if (!g.ok) this.sonHata = g.mesaj;
    log.info("IP engeli sunucuya", {
      islem: is.islem, ip: is.ip, sonuc: son, durum: g.durum, ms: g.sureMs,
      ...(g.ok ? {} : { mesaj: g.mesaj }),
    });
    if (g.anahtarRed) {
      if (c.anahtar_iz) await this.db.anahtarRed(c.anahtar_iz, g.mesaj).catch(() => undefined);
      log.error("IP API anahtarı reddedildi (401) — bu anahtarla yeniden denenmeyecek; panelden yeni anahtar girin");
      return true;
    }
    return g.kilit || g.hizSiniri;
  }

  /** Panel komutu: sağlık (anahtar doğrulamasıyla), sunucudaki liste, tek adres */
  private async komutIsle(k: IpKomutu, c: IpCalisma, ayar: IpApiAyar): Promise<void> {
    const bas = this.simdi();
    if (k.tur === "saglik") {
      const sonuc = await this.sagligiSina(c, ayar);
      await this.db.komutBitir(k.id, sonuc.ok, { ...sonuc }, sonuc.durum ?? null, this.simdi() - bas, this.isci);
      return;
    }
    if (!ayar.anahtar || c.anahtar_red) {
      await this.db.komutBitir(k.id, false, {
        ok: false,
        ileti: !ayar.anahtar ? "API anahtarı tanımlı değil" : "Anahtar daha önce reddedildi (401) — yeni anahtar girin",
      }, null, 0, this.isci);
      return;
    }
    if (k.tur === "liste") {
      const g = await this.istemci.liste(ayar);
      const ham = Array.isArray(g.veri.items) ? (g.veri.items as unknown[]) : [];
      const items = ham.map(engelSatiri).filter(Boolean).slice(0, 2000);
      await this.anahtarRedYaz(c, g);
      await this.db.komutBitir(k.id, g.ok, {
        ok: g.ok, ileti: g.ok ? `${items.length} engel` : g.mesaj, items, toplam: ham.length,
      }, g.durum || null, this.simdi() - bas, this.isci);
      return;
    }
    const ip = k.ip ?? "";
    const g: IpApiYanit = tekAdres(ip) ? await this.istemci.durum(ayar, ip)
      : { ok: false, durum: 400, veri: {}, mesaj: "Geçersiz IP adresi", gecici: false, anahtarRed: false,
          kilit: false, hizSiniri: false, sureMs: 0 };
    await this.anahtarRedYaz(c, g);
    await this.db.komutBitir(k.id, g.ok, {
      ok: g.ok,
      ileti: g.ok ? (g.veri.blocked === true ? "Sunucuda engelli" : "Sunucuda engelli değil") : g.mesaj,
      blocked: g.ok ? g.veri.blocked === true : null,
      block: g.ok ? engelSatiri(g.veri.block) : null,
    }, g.durum || null, this.simdi() - bas, this.isci);
  }

  private async anahtarRedYaz(c: IpCalisma, g: IpApiYanit): Promise<void> {
    if (g.anahtarRed && c.anahtar_iz) await this.db.anahtarRed(c.anahtar_iz, g.mesaj).catch(() => undefined);
  }

  /** Sağlık + (anahtar varsa ve reddedilmemişse) anahtarı yan etkisiz bir sorguyla doğrula */
  private async sagligiSina(c: IpCalisma, ayar: IpApiAyar): Promise<{
    ok: boolean; ileti: string; durum?: number; anahtar?: string; servis?: unknown;
  }> {
    const g = await this.istemci.saglik(ayar);
    await this.db.saglikYaz(g.ok ? String(g.veri.status ?? "healthy").slice(0, 40) : "erisilemiyor").catch(() => undefined);
    if (!g.ok) return { ok: false, ileti: g.mesaj || "API yanıt vermedi", durum: g.durum };
    const servis = g.veri.status ?? null;
    if (!ayar.anahtar) return { ok: true, ileti: "API yanıt veriyor · anahtar tanımlı değil", durum: g.durum, anahtar: "yok", servis };
    if (c.anahtar_red) {
      return { ok: false, ileti: "API yanıt veriyor · anahtar daha önce reddedildi (401); yeni anahtar girin ya da yeniden deneyin",
               durum: g.durum, anahtar: "reddedildi", servis };
    }
    const d = await this.istemci.durum(ayar, SINAMA_IP);
    await this.anahtarRedYaz(c, d);
    if (d.ok) {
      this.durumYaz(c, true, null);
      return { ok: true, ileti: "API yanıt veriyor · anahtar geçerli", durum: d.durum, anahtar: "gecerli", servis };
    }
    this.durumYaz(c, false, d.mesaj);
    return {
      ok: false, durum: d.durum, servis,
      anahtar: d.anahtarRed ? "reddedildi" : "denenemedi",
      ileti: d.anahtarRed ? "API yanıt veriyor · anahtar REDDEDİLDİ (401)" : `API yanıt veriyor · anahtar denenemedi: ${d.mesaj}`,
    };
  }

  /* ── Sağlayıcılar sayfası: "Bağlantıyı sına" ── */
  sinanacak(id: string): { sina(signal?: AbortSignal): Promise<SinamaSonucu> } | null {
    const k = this.depo.kayit(id);
    if (!k || k.tip !== "ipapi") return null;
    return {
      sina: async () => {
        const c = await this.db.calisma(this.isci, this.surum, this.ozet());
        this.c = c;
        const anahtar = await this.anahtarAl(c);
        const s = await this.sagligiSina(c, { adres: c.adres, anahtar, zamanAsimiMs: c.zaman_asimi_ms });
        return { ok: s.ok, ileti: s.ileti, ayrinti: { anahtar: s.anahtar ?? null, servis: s.servis ?? null } };
      },
    };
  }
}
