/**
 * Yapay zekâ sağlayıcı zinciri (yama 279).
 *
 * ┌─ NASIL ──────────────────────────────────────────────────────┐
 * │ • Adım (analiz | çeviri) için deneme sırası: panelde o adıma   │
 * │   seçilen sağlayıcı önce, sonra açık ve hazır sağlayıcılar     │
 * │   öncelik sırasıyla. "Yedeğe geç" kapalıysa yalnız ilki.        │
 * │ • Sağlayıcı düzeyindeki hata (anahtar, kota, model, 429, 5xx,  │
 * │   ağ) sıradakine geçirir; işin kendi hatası (içerik reddi,     │
 * │   bozuk JSON, token sınırı) geçirmez — aynı içerik başka        │
 * │   modelde de takılır, iş kendi deneme hakkıyla döner.          │
 * │ • Devre kesici: servis sorunu (anahtar/kota/model/geçersiz      │
 * │   istek) sağlayıcıyı hemen 10 dk, üst üste 3 geçici hata 2 dk   │
 * │   kapatır — her işte boşuna beklenmesin.                       │
 * │ • Eski düzen: hazır sağlayıcı yokken ai_gizli'deki düz metin    │
 * │   OpenAI anahtarı (kasaya taşınana kadar) kullanılır.           │
 * │ • Her deneme (başarılı ya da değil) `kaydet` ile dökülür.        │
 * └──────────────────────────────────────────────────────────────┘
 */
import { createHash } from "node:crypto";
import { BotError, isCritical } from "../../lib/errors.js";
import { log } from "../../lib/logger.js";
import type { SaglayiciDeposu } from "../../saglayici/depo.js";
import type { SinanabilirBulucu } from "../../saglayici/sinama.js";
import type { SaglayiciKaydi } from "../../saglayici/tipler.js";
import type { AiModelPrice, AiSettings } from "../db.js";
import { AnthropicSaglayici } from "./anthropic.js";
import { OpenAiSaglayici } from "./openai.js";
import {
  saglayiciHatasi, type AiAdim, type AiSaglayici, type LlmCagriSonucu, type LlmIstek, type LlmResult,
} from "./ortak.js";
import type { OlcumKaydedici } from "../../saglayici/olcum.js";
import { calismaAyari, denemeli, tavanIletisi, turkiyeGunu, type CalismaAyari } from "../../saglayici/calisma.js";
import { isRetryable } from "../../lib/errors.js";
import { hataKodu } from "../../saglayici/hata-kodu.js";

/** 38: çalışma durumunun sağlayıcı satırına yazılma sıklığı (aynı durum bu süreden önce yeniden yazılmaz) */
const DURUM_YAZ_HATA_MS = 5 * 60_000;
const DURUM_YAZ_BASARI_MS = 10 * 60_000;

/* yama 316: manifestteki öntanımlarla aynı (saglayicilar/turler/{openai,anthropic,uyumlu}.json ortak_ontanim) */
export const AI_CALISMA = { zamanAsimiSn: 60, yenidenDeneme: 1 } as const;

const SERVIS_KAPALI_MS = 10 * 60_000;
const GECICI_ESIK = 3;
const GECICI_KAPALI_MS = 2 * 60_000;

interface Kesici { ardisik: number; acikKadar: number; sonHata: string | null }

export type CagriKaydi = (saglayici: string, model: string, basarili: boolean, r: LlmResult<unknown> | null) => Promise<void>;

function imza(k: SaglayiciKaydi): string {
  const sir = createHash("sha256").update(JSON.stringify(Object.entries(k.sirlar).sort())).digest("hex");
  return JSON.stringify([k.tip, k.ad, k.ayar, sir, k.cozulemeyen]);
}

export class AiZinciri implements SinanabilirBulucu {
  private nesneler = new Map<string, { imza: string; s: AiSaglayici }>();
  private kesiciler = new Map<string, Kesici>();
  private eski: AiSaglayici | null = null;
  /** yama 316: birincile dönülmeyecekse adımın son başarılı sağlayıcısı */
  private yapiskan = new Map<AiAdim, string>();
  private tavanYazildi = new Map<string, string>();
  /** 38: sağlayıcının son yazılan çalışma durumu (panelde "Hata"/"Bağlı" rozeti ve hata kutusu bundan) */
  private durumYazildi = new Map<string, { ok: boolean; ileti: string; an: number }>();

  constructor(
    private readonly depo: SaglayiciDeposu,
    private readonly fetchFn: typeof fetch = globalThis.fetch,
    private readonly simdi: () => number = Date.now,
    /** yama 280: sağlayıcı ölçümleri (panel istatistikleri) */
    private readonly olcum?: OlcumKaydedici,
    /** sınavlar için: yeniden deneme beklemesi */
    private readonly bekletme?: (ms: number) => Promise<void>,
  ) {}

  /** Kayıttan sağlayıcı nesnesi (ayar ya da sır değişmediyse aynısı) */
  yap(k: SaglayiciKaydi): AiSaglayici {
    const im = imza(k);
    const var_ = this.nesneler.get(k.id);
    if (var_ && var_.imza === im) return var_.s;
    const s: AiSaglayici = k.tip === "anthropic"
      ? new AnthropicSaglayici(k, this.fetchFn)
      : new OpenAiSaglayici(k, this.fetchFn);
    this.nesneler.set(k.id, { imza: im, s });
    if (var_) this.kesiciler.delete(k.id); // ayar/sır değişti: devre sıfırdan
    return s;
  }

  /**
   * Eski düzen anahtarı (ai_gizli). OpenAI sağlayıcı kaydının modelleri
   * varsa onlar, yoksa ai_settings'teki eski model adları kullanılır.
   */
  eskiAnahtarAyarla(anahtar: string | null, s: AiSettings | null): void {
    if (!anahtar) { this.eski = null; return; }
    const kayit = this.depo.kayit("openai");
    const ayar = kayit?.ayar && (kayit.ayar.model_analiz || kayit.ayar.model_ceviri)
      ? kayit.ayar
      : { model_analiz: s?.analiz_model ?? "", model_ceviri: s?.ceviri_model ?? "" };
    const k: SaglayiciKaydi = {
      id: "openai", tur: "ai", tip: "openai", ad: "OpenAI (eski anahtar)", etkin: true, oncelik: 10,
      ayar, kaynakSlug: null, durum: {}, sirlar: { api_anahtari: anahtar }, cozulemeyen: [],
    };
    const im = imza(k);
    if (this.eski && imza(this.eski.kayit) === im) return;
    this.eski = new OpenAiSaglayici(k, this.fetchFn);
  }

  get eskiDuzende(): boolean { return this.eski !== null && this.hazirlar().length === 0; }

  /** Açık ve hazır (eksiği olmayan) sağlayıcılar, öncelik sırasıyla */
  hazirlar(): AiSaglayici[] {
    return this.depo.aiKayitlari().map((k) => this.yap(k)).filter((s) => s.eksik() === null);
  }

  private devreAcik(id: string): boolean {
    const k = this.kesiciler.get(id);
    return !!k && k.acikKadar > this.simdi();
  }

  calisma(sag: AiSaglayici): CalismaAyari {
    return calismaAyari(sag.kayit.ayar, AI_CALISMA);
  }

  /** yama 316: günlük istek tavanı doldu mu (doldaysa günde bir kez durum yazılır) */
  private tavanDolu(sag: AiSaglayici): boolean {
    const C = this.calisma(sag);
    const g = this.olcum?.gunluk;
    if (!g?.doldu(sag.kayit.id, C.gunlukTavan)) return false;
    const gun = turkiyeGunu(this.simdi());
    if (this.tavanYazildi.get(sag.kayit.id) !== gun) {
      this.tavanYazildi.set(sag.kayit.id, gun);
      void this.depo.durumYaz(sag.kayit.id, false, tavanIletisi(g.sayi(sag.kayit.id), C.gunlukTavan), null, "KOTA_ASILDI")
        .catch(() => undefined);
    }
    return true;
  }

  /** Adımın deneme sırası (devresi açık ya da günlük tavanı dolmuş olanlar hariç) */
  sira(adim: AiAdim, s: AiSettings): AiSaglayici[] {
    let liste = this.hazirlar();
    if (liste.length === 0 && this.eski) liste = [this.eski];
    const tercih = adim === "analiz" ? s.analiz_saglayici : s.ceviri_saglayici;
    if (tercih) {
      const t = liste.find((x) => x.kayit.id === tercih);
      if (t) liste = [t, ...liste.filter((x) => x !== t)];
    }
    if (s.yedege_gec === false) liste = liste.slice(0, 1);
    /* yama 316: birincil "birincile dön" kapalıysa son çalışan yedekle devam */
    const y = this.yapiskan.get(adim);
    if (y && liste.length > 1 && !this.calisma(liste[0]).birincileDon) {
      const t = liste.find((x) => x.kayit.id === y);
      if (t) liste = [t, ...liste.filter((x) => x !== t)];
    }
    return liste.filter((x) => !this.devreAcik(x.kayit.id) && !this.tavanDolu(x));
  }

  /**
   * İşçinin durumu için: hazır sağlayıcı var mı; yoksa neden ve en erken
   * ne zaman açılıyor.
   */
  durum(s: AiSettings): { calisabilir: boolean; ileti: string; bekleMs: number } {
    const adimlar: AiAdim[] = [];
    if (s.analiz_enabled) adimlar.push("analiz");
    if (s.ceviri_enabled) adimlar.push("ceviri");
    if (adimlar.some((a) => this.sira(a, s).length > 0)) return { calisabilir: true, ileti: "hazır", bekleMs: 0 };
    const hepsi = this.hazirlar().length > 0 ? this.hazirlar() : (this.eski ? [this.eski] : []);
    if (hepsi.length === 0) {
      const kayitlar = this.depo.aiKayitlari();
      const neden = kayitlar.length === 0
        ? "açık yapay zekâ sağlayıcısı yok (Sağlayıcılar › Yapay zekâ)"
        : kayitlar.map((k) => `${k.ad}: ${this.yap(k).eksik()}`).join("; ");
      return { calisabilir: false, ileti: `Sağlayıcı hazır değil — ${neden}`.slice(0, 120), bekleMs: 15_000 };
    }
    const acilis = Math.min(...hepsi.map((x) => this.kesiciler.get(x.kayit.id)?.acikKadar ?? 0));
    const son = hepsi.map((x) => this.kesiciler.get(x.kayit.id)?.sonHata).find(Boolean) ?? "";
    return {
      calisabilir: false,
      ileti: `Sağlayıcılar geçici olarak devre dışı${son ? ` — ${son}` : ""}`.slice(0, 120),
      bekleMs: Math.max(5_000, Math.min(60_000, acilis - this.simdi())),
    };
  }

  private basarili(id: string): void { this.kesiciler.delete(id); }

  /**
   * 38 · ÇALIŞMA DURUMU PANELE: sağlayıcı düzeyindeki hata (anahtar, kota, model, reddedilen istek) ve
   * düzelme `saglayicilar` satırına yazılır. Eskiden yalnız bağlantı SINAMASI yazıyordu: sınama "tamam"
   * dedikten sonra her analiz 400 dönse de panel "Bağlı" gösteriyordu.
   */
  private durumBildir(id: string, ok: boolean, err?: unknown): void {
    const ileti = ok ? "" : (err instanceof Error ? err.message : String(err ?? "")).slice(0, 400);
    const once = this.durumYazildi.get(id);
    const simdi = this.simdi();
    if (once && once.ok === ok && once.ileti === ileti && simdi - once.an < (ok ? DURUM_YAZ_BASARI_MS : DURUM_YAZ_HATA_MS)) return;
    this.durumYazildi.set(id, { ok, ileti, an: simdi });
    /* durum yazımı yan iş: yazılamaması (bağlantı, eski veritabanı) modelin sonucunu asla düşürmez */
    try {
      void Promise.resolve(this.depo.durumYaz(id, ok, ok ? null : ileti, null, ok ? null : hataKodu(err))).catch(() => undefined);
    } catch (e) {
      log.warn("Yapay zekâ sağlayıcı durumu yazılamadı", { saglayici: id, err: e instanceof Error ? e.message : String(e) });
    }
  }

  private dustu(id: string, err: unknown): void {
    const k = this.kesiciler.get(id) ?? { ardisik: 0, acikKadar: 0, sonHata: null };
    k.ardisik++;
    k.sonHata = (err instanceof Error ? err.message : String(err)).slice(0, 200);
    if (isCritical(err)) k.acikKadar = this.simdi() + SERVIS_KAPALI_MS;
    else if (k.ardisik >= GECICI_ESIK) k.acikKadar = this.simdi() + GECICI_KAPALI_MS;
    this.kesiciler.set(id, k);
    if (k.acikKadar > this.simdi()) {
      log.warn("Yapay zekâ sağlayıcısı geçici olarak devre dışı", {
        saglayici: id, dakika: Math.round((k.acikKadar - this.simdi()) / 60_000), sebep: k.sonHata,
      });
    }
  }

  /**
   * Adım için JSON çağrısı: sırayla dener. Son hata aynen fırlatılır —
   * işleyicinin sınıflaması (servis / geçici / kalıcı) değişmesin.
   */
  async jsonCagri<T>(
    adim: AiAdim, s: AiSettings, temel: Omit<LlmIstek, "model" | "price">,
    fiyat: (model: string) => Promise<AiModelPrice | null>, kaydet: CagriKaydi,
  ): Promise<LlmCagriSonucu<T>> {
    const sira = this.sira(adim, s);
    if (sira.length === 0) {
      throw new BotError(this.durum(s).ileti, { kind: "unknown", retryable: false, critical: true, code: "saglayici_yok" });
    }
    let son: unknown = null;
    for (const [i, sag] of sira.entries()) {
      const model = sag.model(adim);
      const price = await fiyat(model);
      const t0 = Date.now();
      /* yama 316: sağlayıcının yanıt bekleme süresi ve geçici hatada yeniden denemesi */
      const C = this.calisma(sag);
      try {
        /* 36: uzun işler (toplu çeviri) daha uzun bekleme isteyebilir; sağlayıcının süresinden kısa olmaz */
        const sure = Math.max(Math.round(C.zamanAsimiMs / 1000), temel.timeoutSec ?? 0);
        const r = await denemeli(() => sag.jsonCagri<T>({ ...temel, model, price, timeoutSec: sure }), {
          deneme: C.yenidenDeneme, zamanAsimiMs: 0, signal: temel.signal,
          gecici: (e) => saglayiciHatasi(e) && !isCritical(e) && isRetryable(e),
          ...(this.bekletme ? { beklet: this.bekletme } : {}),
        });
        this.basarili(sag.kayit.id);
        this.durumBildir(sag.kayit.id, true);
        this.yapiskan.set(adim, sag.kayit.id);
        this.olcum?.kaydet(sag.kayit.id, { ok: true, ms: r.ms ?? Date.now() - t0 });
        await kaydet(sag.kayit.id, model, true, r);
        return { ...r, saglayici: sag.kayit.id, model };
      } catch (e) {
        this.olcum?.kaydet(sag.kayit.id, { ok: false, ms: Date.now() - t0 });
        await kaydet(sag.kayit.id, model, false, null);
        if (!saglayiciHatasi(e)) throw e;
        this.dustu(sag.kayit.id, e);
        if (isCritical(e) || (this.kesiciler.get(sag.kayit.id)?.ardisik ?? 0) >= GECICI_ESIK) this.durumBildir(sag.kayit.id, false, e);
        if (this.yapiskan.get(adim) === sag.kayit.id) this.yapiskan.delete(adim);
        son = e;
        if (i < sira.length - 1) {
          log.warn("Yapay zekâ sağlayıcısı düştü, sıradakine geçiliyor", {
            adim, saglayici: sag.kayit.id, sonraki: sira[i + 1].kayit.id,
            sebep: (e instanceof Error ? e.message : String(e)).slice(0, 160),
          });
        }
      }
    }
    throw son;
  }

  /** Bağlantı sınaması: kapalı olsa da kayıt */
  sinanacak(id: string): AiSaglayici | null {
    const k = this.depo.kayit(id);
    return k && k.tur === "ai" ? this.yap(k) : null;
  }
}
