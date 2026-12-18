import type { SupabaseClient } from "@supabase/supabase-js";
import { calismaAyari, denemeli, tavanIletisi, turkiyeGunu } from "./saglayici/calisma.js";
import { haberSuzgeci, suz, type SonBaslik } from "./saglayici/haber/suzgec.js";
import type { ParseResult } from "./parser/types.js";
import { hataKodu } from "./saglayici/hata-kodu.js";
import { env } from "./config/env.js";
import { log } from "./lib/logger.js";
import { sleep } from "./lib/rate-limit.js";
import { fingerprint } from "./lib/text.js";
import { isCritical, errorCode, BotError } from "./lib/errors.js";
import type { Db, BotSettings, RunStatus } from "./db/client.js";
import type { FeedFetcher } from "./fetch/feed-fetcher.js";
import type { IngestPipeline } from "./ingest/pipeline.js";
import type { SaglayiciDeposu } from "./saglayici/depo.js";
import type { OlcumKaydedici } from "./saglayici/olcum.js";
import type { SaglayiciYonetici } from "./saglayici/kayit.js";
import type { SinamaIscisi } from "./saglayici/sinama.js";
import type { HaberSaglayici } from "./saglayici/tipler.js";
import type { MediaWorker } from "./media/media-worker.js";
import { StorageCleaner } from "./media/storage-cleaner.js";
import type { Alerter } from "./alerts/alerter.js";

/**
 * Kiralama süresi (saniye).
 *
 * Bu süre boyunca kiralama bu instance'ındır; her turda yenilenir.
 * Instance çökerse süre dolar ve başka bir instance devralır.
 * Poll aralığının en az 2 katı olmalı.
 */
const LEASE_TTL_SEC = 900;

/*
 * Açılışta sağlık ucuna verilen pay.
 *
 * ⚠ POLL ARALIĞINDAN BÜYÜK OLMALI.
 *   İlk tur `poll_interval_sec` sonra koşuyor (öntanım 60 sn)
 *   ve medya işiyle birlikte birkaç dakika sürebiliyor. Pay
 *   kısa olsaydı her deploy'dan hemen sonra sağlık kontrolü
 *   kırmızıya düşüp konteyneri sonsuz yeniden başlatma
 *   döngüsüne sokardı.
 */
const BASLANGIC_PAYI_MS = 10 * 60_000;

export interface OrchestratorDeps {
  db: Db;
  sb: SupabaseClient;
  fetcher: FeedFetcher;
  ingest: IngestPipeline;
  media: MediaWorker;
  alerter: Alerter;
  /* yama 278 · sağlayıcılar */
  depo: SaglayiciDeposu;
  yonetici: SaglayiciYonetici;
  sinama: SinamaIscisi;
  /** Piyasa anlık görüntü döngüsü (kendi zamanlamasıyla) */
  piyasa?: { tur(signal: AbortSignal): Promise<void> };
  /** yama 280: sağlayıcı ölçümleri (panel istatistikleri) */
  olcum?: OlcumKaydedici;
}

/** Bütün denenen sağlayıcılar düştü — uyarılar sağlayıcı başına zaten verildi */
class SaglayicilarDustu extends Error {
  constructor(readonly son: unknown) {
    super(son instanceof Error ? son.message : String(son));
    this.name = "SaglayicilarDustu";
  }
}

interface SaglayiciDurumu { sonraki: number; ardisik: number; eksikYazildi: number; tavanGunu?: string }

export class Orchestrator {
  private stopping = false;
  private currentRun: number | null = null;
  private lockHeld = false;
  private consecutiveFailures = 0;
  private lastSuccessAt: number | null = null;
  /* Sağlık ucu açılış payını buradan hesaplıyor */
  private readonly baslangicMs = Date.now();
  private tickCount = 0;

  /** Medya döngüsü feed turundan bağımsız; durumu burada tutulur */
  private settings: BotSettings | null = null;
  private mediaActive = false;
  private mediaDoneTotal = 0;
  private mediaFailedTotal = 0;
  /** Hata sonrası yavaşlama çarpanı. Bot ASLA durmaz, sadece yavaşlar. */
  private slowdownFactor = 1;
  /** "Başka bot çalışıyor" uyarısı bir kez verilsin */
  private leaseWarned = false;
  /** yama 278: sağlayıcı başına geri çekilme (eski küresel yavaşlamanın yerine) */
  private saglayiciDurumlari = new Map<string, SaglayiciDurumu>();
  private etkinYokUyarildi = false;

  private readonly cleaner: StorageCleaner;

  constructor(private deps: OrchestratorDeps) {
    this.cleaner = new StorageCleaner(deps.sb);
  }

  // ---- Sağlık durumu (healthcheck endpoint'i okur) -----------
  get health() {
    const staleMs = this.lastSuccessAt ? Date.now() - this.lastSuccessAt : null;
    /*
     * ┌─ HİÇ BAŞARILI TUR OLMADAN DA 200 DÖNÜYORDU ⚠️ ────────────┐
     * │ `lastSuccessAt` yalnızca başarılı turda atanıyor. Hiç     │
     * │ başarılı tur olmazsa `null` kalıyor, `staleMs === null`   │
     * │ oluyor ve `ok: true` SONSUZA KADAR dönüyordu.             │
     * │                                                              │
     * │ Somut senaryo: IHA şifresi değişir → her tur `authError`  │
     * │ → bot bilerek durmuyor ("yavaşla, asla durma") → 10 kat   │
     * │ yavaş sonsuza kadar dönüyor, hiç haber girmiyor,          │
     * │ `/health` 200 diyor, Docker sağlık kontrolü yeşil,        │
     * │ yeniden başlatma hiç tetiklenmiyor. Tek sinyal uyarı      │
     * │ maili — o da `alert_email` boşsa gitmiyor.                 │
     * │                                                              │
     * │ Artık açılışa pay veriliyor: ilk `BASLANGIC_PAYI_MS`      │
     * │ içinde başarı beklenmiyor (ilk tur henüz koşmamış         │
     * │ olabilir), sonrasında başarısızlık sağlıksız sayılıyor.   │
     * └──────────────────────────────────────────────────────────────┘
     */
    const acilistanBeri = Date.now() - this.baslangicMs;
    const hicBasariYok = this.lastSuccessAt === null;
    const payDoldu = acilistanBeri > BASLANGIC_PAYI_MS;
    return {
      ok: !this.stopping
        && !(hicBasariYok && payDoldu)
        && (staleMs === null || staleMs < 15 * 60_000),
      hicBasariYok,
      stopping: this.stopping,
      lockHeld: this.lockHeld,
      ticks: this.tickCount,
      consecutiveFailures: this.consecutiveFailures,
      lastSuccessAt: this.lastSuccessAt ? new Date(this.lastSuccessAt).toISOString() : null,
      minutesSinceSuccess: staleMs ? Math.round(staleMs / 60_000) : null,
    };
  }

  /**
   * Kiralamayı al veya yenile.
   *
   * ÖNCEKİ SÜRÜM pg_try_advisory_lock kullanıyordu ve ÇALIŞMIYORDU:
   * advisory lock OTURUM bazlıdır, Supabase'in PostgREST katmanı
   * ise bağlantı havuzu kullanır. Kilit havuzdaki rastgele bir
   * bağlantıda kalıyor, ikinci instance'ı engelleyemiyordu.
   *
   * Canlıda sonucu şuydu: iki bot aynı IHA hesabıyla istek attı,
   * sağlayıcı "iki istek arası en az 30 saniye" hatası verdi.
   *
   * Tablo tabanlı kiralama bu sorunu çözer: kiralama satırda
   * durur, bağlantıdan bağımsızdır.
   */
  private async acquireLease(): Promise<boolean> {
    const { data, error } = await this.deps.sb.rpc("bot_acquire_lease", {
      p_instance: env.instanceId,
      p_ttl_sec: LEASE_TTL_SEC,
    });

    if (error) {
      /*
       * ┌─ HER HATA "KİLİT BENDE" DEMEK DEĞİL ⚠️ ────────────────────┐
       * │ Burada koşulsuz `return true` vardı. Niyet "fonksiyon     │
       * │ yoksa kilitsiz devam et" idi ama `error` yalnızca bunu    │
       * │ demiyor: ağ kesintisi, zaman aşımı ve 503 de buraya       │
       * │ düşüyor — `postgrest-js` fetch hatalarını da `error`      │
       * │ olarak döndürüyor.                                          │
       * │                                                              │
       * │ Sonuç: iki kopya çalışırken Supabase bir saniye           │
       * │ sendelerse İKİSİ DE kilidi kendinde sanıyor ve ikisi de   │
       * │ IHA'ya istek atıyor. Bu tam olarak yukarıdaki açıklamanın │
       * │ önlemek için yazıldığı arıza: "iki bot aynı IHA hesabıyla │
       * │ istek attı, sağlayıcı *iki istek arası en az 30 saniye*   │
       * │ hatası verdi."                                              │
       * │                                                              │
       * │ Artık yalnızca "fonksiyon yok" (42883 / PGRST202) kilitsiz│
       * │ devam ediyor; geçici hatada bu tur atlanıyor. Bir tur     │
       * │ kaybetmek, iki kopyanın aynı anda çalışmasından iyidir.   │
       * └──────────────────────────────────────────────────────────────┘
       */
      const kod = (error as { code?: string }).code ?? "";
      const yok = kod === "42883" || kod === "PGRST202"
        || /does not exist|could not find the function/i.test(error.message);
      if (yok) {
        log.debug("Kiralama fonksiyonu yok, kilitsiz devam", {
          error: error.message,
        });
        return true;
      }
      log.warn("Kiralama sorulamadı — bu tur atlanıyor", {
        error: error.message, code: kod,
      });
      return false;
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (row?.sahip === true) return true;

    if (!this.leaseWarned) {
      this.leaseWarned = true;
      log.warn("═══ BAŞKA BİR BOT ÇALIŞIYOR ═══", {
        tutan: row?.tutan,
        kalanSn: row?.kalan_sn,
        bu: env.instanceId,
      });
      log.warn("Bu instance BEKLEMEDE. Aynı IHA hesabıyla iki bot");
      log.warn("çalışırsa sağlayıcı hız sınırı hatası verir.");
    }
    return false;
  }

  private async releaseLease(): Promise<void> {
    if (!this.lockHeld) return;
    try {
      await this.deps.sb.rpc("bot_release_lease", { p_instance: env.instanceId });
    } catch { /* kiralama zaten süre dolunca serbest kalır */ }
    this.lockHeld = false;
  }

  /** Ana döngü — feed ve medya PARALEL çalışır */
  async start(signal: AbortSignal): Promise<void> {
    log.info("Bot başlatılıyor", { instance: env.instanceId });

    // Feed ve medya ayrı döngülerde.
    //
    // NEDEN: Aynı turda yapılırsa medya, feed'in hızına mahkûm olur.
    // Canlıda görüldü: 1426 medya kuyrukta, turda 12 işleniyor,
    // 60 sn aralıkla ~2 saat sürer. Medya kendi hızında akmalı.
    await Promise.all([
      this.feedLoop(signal),
      this.mediaLoop(signal),
      /* yama 278: bağlantı sınamaları ve piyasa verisi kendi döngülerinde */
      this.sinamaDongusu(signal),
      /* yama 316: gerçek nabız (panel 30 sn görmezse "Bot yanıt vermiyor") */
      this.nabizDongusu(signal),
      this.piyasaDongusu(signal),
    ]);

    await this.releaseLease();
    log.info("Ana döngü sonlandı", { ticks: this.tickCount });
  }

  /** Feed döngüsü — haberleri çeker ve yazar. ASLA kırılmaz. */
  private async feedLoop(signal: AbortSignal): Promise<void> {
    while (!signal.aborted && !this.stopping) {
      const tickStart = Date.now();
      let intervalSec = 60;

      try {
        intervalSec = await this.tick(signal);
      } catch (err) {
        log.error("Tur beklenmeyen hata ile bitti (döngü devam ediyor)", { err });
        this.consecutiveFailures++;
        // Bildirim/yavaşlama da patlarsa döngü yine durmasın
        try { await this.onFailure(err); } catch (e2) {
          log.error("Hata işleyicisi de patladı", { err: e2 });
        }
      }

      if (signal.aborted || this.stopping) break;

      const elapsed = Date.now() - tickStart;
      // Yavaşlama çarpanı: hata varsa aralık açılır ama bot DURMAZ
      const target = intervalSec * 1000 * this.slowdownFactor;
      const wait = Math.max(1000, target - elapsed);
      await this.interruptibleSleep(wait, signal);
    }
  }

  /**
   * Medya döngüsü — biriken medyayı sürekli işler.
   *
   * Kuyruk doluyken kısa aralıkla, boşken uzun aralıkla döner.
   * Böylece 1400 medyalık ilk yükleme saatlerce beklemez ama
   * boştayken de sunucuyu meşgul etmez.
   */
  private async mediaLoop(signal: AbortSignal): Promise<void> {
    // Feed'in ilk turu haberleri yazsın diye biraz bekle
    await this.interruptibleSleep(5000, signal);

    while (!signal.aborted && !this.stopping) {
      let idle = true;

      try {
        const s = this.settings;

        if (s?.is_enabled && s.media_enabled && !this.isPaused(s)) {
          // Parti boyutu eşzamanlılığın 8 katı — worker'lar aç kalmasın
          const batch = Math.min(120, Math.max(12, s.media_concurrency * 8));
          const jobs = await this.deps.media.claimJobs(batch);

          if (jobs.length > 0) {
            idle = false;
            this.mediaActive = true;
            const m = await this.deps.media.runBatch(jobs, s, this.currentRun, signal);
            this.mediaActive = false;

            this.mediaDoneTotal += m.ready;
            this.mediaFailedTotal += m.failed;
          }
        }

        /**
         * Silinen haberlerin R2 dosyalarını temizle.
         *
         * ┌─ AYARLARIN DIŞINDA ⚠️ ─────────────────────────────────┐
         * │ Bu çağrı yukarıdaki `if` bloğunun İÇİNDEYDİ: temizlik   │
         * │ yalnızca bot açık, medya açık ve duraklatılmamışken     │
         * │ çalışıyordu. Oysa silme, haber çekmekten bağımsız bir   │
         * │ ev işi: botu kapatan ya da medyayı kapatan yönetici     │
         * │ "silinen haberin dosyaları R2'de kalsın" demiyor.        │
         * │                                                           │
         * │ ÖLÇÜLDÜ: haber silinince kayıtlar `storage_deletions`a   │
         * │ düşüyor ve `claim_storage_deletions` onları hemen        │
         * │ veriyor (bekleme süresi 0 gün); dosyalar duruyorsa       │
         * │ sebep tek: bu satıra hiç gelinmiyordu.                    │
         * │                                                           │
         * │ ⚠ DURAKLATMA DA ENGELLEMİYOR. Duraklatma kaynaklardan   │
         * │   haber ÇEKMEYİ durduruyor; biriken silme işleri         │
         * │   duraklatma bitene kadar bekleseydi fatura büyürdü.     │
         * └─────────────────────────────────────────────────────────────┘
         */
        const c = await this.cleaner.run(50, signal);
        if (c.claimed > 0) idle = false;
      } catch (err) {
        this.mediaActive = false;
        log.error("Medya döngüsü hatası", { err });
        idle = true;
      }

      if (signal.aborted || this.stopping) break;
      // Doluyken 2 sn, boşken 20 sn
      await this.interruptibleSleep(idle ? 20_000 : 2000, signal);
    }
  }

  private isPaused(s: BotSettings): boolean {
    return !!s.paused_until && new Date(s.paused_until).getTime() > Date.now();
  }

  /** Kapanma sinyalinde uykuyu anında böl — deploy 60 sn beklemesin */
  private async interruptibleSleep(ms: number, signal: AbortSignal): Promise<void> {
    const step = 500;
    let waited = 0;
    while (waited < ms && !signal.aborted && !this.stopping) {
      await sleep(Math.min(step, ms - waited));
      waited += step;
    }
  }

  /**
   * Tek tur.
   *
   * Sıra önemli: önce feed (yeni haberler), sonra medya (birikenler).
   * Medya işi uzun sürerse bir sonraki feed turu gecikir ama haber
   * kaybı olmaz — feed 50 haberi hâlâ içerir.
   */
  private async tick(signal: AbortSignal): Promise<number> {
    this.tickCount++;

    // --- 1) Tek instance garantisi ---------------------------
    // HER TURDA yenilenir: bu instance çökerse kiralama süresi
    // dolar ve yedek instance devralabilir.
    this.lockHeld = await this.acquireLease();
    if (!this.lockHeld) return 60;
    this.leaseWarned = false;

    // --- 2) Çalışma izni + güncel ayarlar --------------------
    const begin = await this.deps.db.beginRun();
    const settings = begin.settings;
    const interval = settings?.poll_interval_sec ?? 60;

    // Medya döngüsü güncel ayarları buradan okur (panelden değişiklik
    // anında yansısın; ayrıca bot kapatılırsa medya da dursun)
    if (settings) this.settings = settings;

    if (!begin.allowed || begin.run_id === null) {
      // Bot kapalı/duraklatılmış durumu GÖRÜNÜR olmalı. Debug'da
      // saklarsak kullanıcı "bot dondu mu?" diye düşünür.
      const reason = begin.reason ?? "bilinmiyor";

      if (reason === "bot_disabled") {
        // İlk turda ve her 10 turda bir hatırlat
        if (this.tickCount === 1 || this.tickCount % 10 === 0) {
          log.info("Bot KAPALI — açmak için Supabase'de çalıştır: " +
            "update public.bot_settings set is_enabled = true where id;");
        }
      } else if (reason.startsWith("paused_until:")) {
        if (this.tickCount % 5 === 0 || this.tickCount === 1) {
          log.warn("Bot duraklatıldı (devre kesici)", {
            until: reason.slice("paused_until:".length),
            pauseReason: settings?.pause_reason ?? null,
          });
        }
      } else if (reason === "too_soon") {
        log.debug("Aralık dolmadı, bekleniyor");
      } else {
        log.info("Tur çalıştırılmadı", { reason });
      }

      return reason === "bot_disabled" ? 60 : Math.max(15, interval);
    }

    const runId = begin.run_id;
    this.currentRun = runId;

    // Watchdog'un kuyruğa attığı uyarıları gönder (SMTP'ye erişimi yok)
    void this.deps.alerter.flushPending();

    let status: RunStatus = "success";
    let errorMsg: string | null = null;
    const stats = {
      seen: 0, created: 0, updated: 0, skipped: 0, failed: 0,
      mediaQueued: 0, mediaDone: 0, mediaFailed: 0,
    };

    try {
      // --- 3) Sağlayıcılar (yama 278) ------------------------
      // İHA, AA, RSS… her biri kendi aralığı ve geri çekilmesiyle.
      // Biri düşerse ötekiler sürüyor; HEPSİ düşerse tur başarısız.
      const t = await this.saglayicilariCalistir(settings, runId, interval, signal, stats);
      if (t.kismi) status = "partial";
      if (t.denendi > 0 && t.basarili === 0) throw new SaglayicilarDustu(t.sonHata);

      // Medya artık mediaLoop'ta işleniyor (paralel).
      // Turda ne kadar ilerlediğini rapora yaz.
      stats.mediaDone = this.mediaDoneTotal;
      stats.mediaFailed = this.mediaFailedTotal;
      this.mediaDoneTotal = 0;
      this.mediaFailedTotal = 0;

      // --- 7) Medyası eksik haberleri yeniden planla ---------
      await this.rescheduleStaleMedia(settings);

      // --- 7b) yama 316: kaynakların saklama ayarı (saatte bir; yayınlanmayanlar arşive, silme yok)
      await this.saklamaUygula();

      // --- 8a) Yetim dosya taraması (günde bir) --------------
      this.cleaner.sweepOrphans(signal).catch((err) =>
        log.warn("Yetim taraması atlandı", { err }));

      // --- 8b) Kalıcı silme hatası varsa haber ver ----------
      const failedDel = await this.cleaner.failedCount().catch(() => 0);
      if (failedDel > 0) {
        await this.deps.alerter.warning(
          "storage-deletion-failed",
          `${failedDel} dosya silinemedi`,
          {
            "Başarısız": failedDel,
            "Ne yapmalı": "Panelden retry_failed_deletions() çalıştırın",
          },
          undefined, "depo",
        );
      }

      // --- 8) Çökme sonrası takılı kalmış medyayı kurtar -----
      // Container çökerse satırlar 'downloading' durumunda kalır
      // ve bir daha işlenmezdi. Bu onları kuyruğa geri alır.
      await this.deps.media.recoverStuck(30).catch(() => {});


      // --- Başarı ---------------------------------------------
      const wasFailing = this.consecutiveFailures > 0;
      this.consecutiveFailures = 0;
      this.slowdownFactor = 1;      // toparlandı, normal hıza dön
      this.lastSuccessAt = Date.now();

      if (wasFailing && settings.alert_on_recovery) {
        await this.deps.alerter.info("bot-recovered", "Bot normale döndü", {
          "Tur": runId, "Yeni haber": stats.created, "Güncellenen": stats.updated,
        });
      }
    } catch (err) {
      status = "failed";
      errorMsg = err instanceof Error ? err.message : String(err);
      this.consecutiveFailures++;
      if (err instanceof SaglayicilarDustu) {
        /* uyarı ve geri çekilme sağlayıcı başına verildi (saglayiciBasarisiz) */
        log.error("Tur başarısız: bütün sağlayıcılar düştü", { runId, err: err.son });
      } else {
        log.error("Tur başarısız", { runId, err });
        await this.onFailure(err, settings);
      }
    } finally {
      await this.deps.db.finishRun(runId, status, { ...stats, error: errorMsg });
      this.currentRun = null;
    }

    return interval;
  }

  /**
   * Medyası hâlâ gelmemiş haberleri kontrol et.
   *
   * NUMARA: Feed zaten tüm haberleri her turda içeriyor, yani
   * "fotoğraf yüklendi mi" sorusunu ayrı istek atmadan öğreniyoruz.
   * Bu, retry maliyetini sıfıra indiriyor — 30 sn limitini yemiyor.
   */
  /**
   * Medyası hâlâ gelmemiş haberleri kontrol et.
   *
   * KRİTİK DÜZELTME: Önceden her turda `scheduleMediaRetry` çağrılıyor
   * ve `attempts` artıyordu — medya worker'ı kuyruğu işlerken bile.
   * 7 tur sonra haber "medyasız" damgası yiyordu, oysa medyası
   * sadece sırada bekliyordu. İlk kurulumda 1400 medya kuyruktayken
   * tam olarak bu oluyordu.
   *
   * Artık sayaç SADECE gerçekten indirilebilir medya yoksa artar.
   * Kuyrukta bekleyen (pending/downloading/processing) satır varsa
   * haber "bekliyor" sayılır, sayaç ilerlemez.
   */
  // ---- Sağlayıcılar (yama 278) --------------------------------

  private durumAl(id: string): SaglayiciDurumu {
    let d = this.saglayiciDurumlari.get(id);
    if (!d) { d = { sonraki: 0, ardisik: 0, eksikYazildi: 0 }; this.saglayiciDurumlari.set(id, d); }
    return d;
  }

  private async saglayicilariCalistir(
    settings: BotSettings, runId: number, intervalSec: number, signal: AbortSignal,
    stats: { seen: number; created: number; updated: number; skipped: number; failed: number; mediaQueued: number },
  ): Promise<{ denendi: number; basarili: number; kismi: boolean; sonHata: unknown }> {
    await this.deps.depo.yenile();
    const liste = this.deps.yonetici.haberSaglayicilari();
    if (liste.length === 0) {
      if (!this.etkinYokUyarildi) {
        this.etkinYokUyarildi = true;
        log.warn("Etkin haber sağlayıcısı yok: panel › Sağlayıcılar'dan birini açın " +
          "(ya da İHA için IHA_* ortam değişkenlerini doldurun)");
      }
    } else {
      this.etkinYokUyarildi = false;
    }

    let denendi = 0, basarili = 0, kismi = false;
    let sonHata: unknown = null;
    for (const s of liste) {
      if (signal.aborted) break;
      const d = this.durumAl(s.kayit.id);
      if (Date.now() < d.sonraki) continue;

      const eksik = s.eksik();
      if (eksik) {
        /* saatte bir panele yaz ve logla; tur sayılmaz */
        if (Date.now() - d.eksikYazildi > 3600_000) {
          d.eksikYazildi = Date.now();
          await this.deps.depo.durumYaz(s.kayit.id, false, eksik);
          log.warn("Sağlayıcı hazır değil", { saglayici: s.kayit.id, sebep: eksik });
        }
        continue;
      }

      /* yama 316: ortak çalışma ayarları — günlük tavan, zaman aşımı, geçici hatada yeniden deneme */
      const C = calismaAyari(s.kayit.ayar, { zamanAsimiSn: 20, yenidenDeneme: 2 });
      const sayac = this.deps.olcum?.gunluk;
      if (sayac?.doldu(s.kayit.id, C.gunlukTavan)) {
        const gun = turkiyeGunu(Date.now());
        if (d.tavanGunu !== gun) {
          d.tavanGunu = gun;
          await this.deps.depo.durumYaz(s.kayit.id, false, tavanIletisi(sayac.sayi(s.kayit.id), C.gunlukTavan), null, "KOTA_ASILDI");
          log.warn("Sağlayıcının günlük istek tavanı doldu", { saglayici: s.kayit.id, tavan: C.gunlukTavan });
        }
        continue;
      }

      denendi++;
      const t0 = Date.now();
      try {
        const { sonuc: ham, durum } = await denemeli((sig) => s.getir({
          settings, signal: sig, varOlanlar: (k) => this.deps.db.varOlanKodlar(k),
          /* 32 (M-02): kaynağın güncellediği/iptal ettiği haber */
          kaynakZamanlari: async (kaynak, k) => this.deps.db.kaynakZamanlari(kaynak, k),
          kaynakIptal: async (kaynak, kod, neden) => this.deps.db.kaynakIptal(kaynak, kod, neden),
        }), { deneme: C.yenidenDeneme, zamanAsimiMs: C.zamanAsimiMs + (s.ekSureMs ?? 0), signal });
        /* yama 316: kaynağın süzgeçleri (kelime, benzer haber, ilk tur, medya, telif) */
        const sonuc = await this.haberSuz(s, ham);
        /* yama 280: istek süresi sağlayıcının yanıtı; getirilen = yeni haber */
        const istekMs = Date.now() - t0;
        const ing = await this.deps.ingest.run(sonuc, settings, runId, signal, s.giris);
        this.deps.olcum?.kaydet(s.kayit.id, { ok: true, ms: istekMs, oge: ing.created });
        stats.seen += ing.seen;
        stats.created += ing.created;
        stats.updated += ing.updated;
        stats.skipped += ing.skipped;
        stats.failed += ing.failed;
        stats.mediaQueued += ing.mediaQueued;
        if (ing.failed > 0 || ing.parseErrors > 0) kismi = true;
        basarili++;
        await this.saglayiciBasarili(s, d, durum ?? null);
      } catch (err) {
        sonHata = err;
        kismi = true;
        if (!signal.aborted) this.deps.olcum?.kaydet(s.kayit.id, { ok: false, ms: Date.now() - t0 });
        await this.saglayiciBasarisiz(s, d, err, settings, intervalSec);
      }
    }
    return { denendi, basarili, kismi, sonHata };
  }

  /** yama 316: haber ortak şeması süzgeçleri (saglayici/haber/suzgec.ts) */
  private sonBaslik: { at: number; v: SonBaslik[] } | null = null;
  private async haberSuz(s: HaberSaglayici, sonuc: ParseResult): Promise<ParseResult> {
    if (!sonuc.items.length) return sonuc;
    /* öntanımlar manifestle aynı (AA'da video kapalı başlar; İHA ve RSS'te eski davranış: açık) */
    const S = haberSuzgeci(s.kayit.ayar, s.kayit.ad, !s.kayit.sonBasariAt, { video: s.kayit.tip !== "aa" });
    const kodlar = sonuc.items.map((i) => i.haberKodu);
    /* okuma hatasında hepsi "var" sayılır: süzgeç yüzünden yeni haber düşmesin */
    const varOlan = S.tekrarEsigi > 0 || S.ilkPencereDk != null
      ? await this.deps.db.varOlanKodlar(kodlar).catch(() => new Set<string>(kodlar)) : new Set<string>();
    let son: SonBaslik[] = [];
    if (S.tekrarEsigi > 0) {
      if (!this.sonBaslik || Date.now() - this.sonBaslik.at > 5 * 60_000) {
        try {
          this.sonBaslik = { at: Date.now(), v: await this.deps.db.sonBasliklar(48) };
        } catch (err) {
          log.warn("Benzer haber süzgeci için başlıklar okunamadı (bu tur süzgeçsiz)", { err });
        }
      }
      son = this.sonBaslik?.v ?? [];
    }
    const r = suz(sonuc.items, S, { simdi: Date.now(), sonBasliklar: son, varOlan });
    const e = r.elenen;
    if (e.fazla || e.eski || e.kelime || e.tekrar || e.medya) {
      log.info("Kaynak süzgeci", { saglayici: s.kayit.id, gelen: sonuc.items.length, kalan: r.items.length, ...e });
    }
    /* bu turda alınanlar da sonraki karşılaştırmaya girsin */
    if (this.sonBaslik && S.tekrarEsigi > 0) {
      this.sonBaslik.v = [...r.items.map((i) => ({ kod: i.haberKodu, baslik: i.title })), ...this.sonBaslik.v].slice(0, 5000);
    }
    return { ...sonuc, items: r.items };
  }

  private async saglayiciBasarili(
    s: HaberSaglayici, d: SaglayiciDurumu, durum: Record<string, unknown> | null,
  ): Promise<void> {
    d.ardisik = 0;
    d.sonraki = Date.now() + Math.max(0, s.aralikSn) * 1000;
    d.eksikYazildi = 0;
    await this.deps.depo.durumYaz(s.kayit.id, true, null, durum);
  }

  /*
   * ┌─ GERİ ÇEKİLME SAĞLAYICI BAŞINA ─────────────────────────────┐
   * │ Eskiden tek sağlayıcı vardı ve hata bütün döngüyü yavaşlatı-│
   * │ yordu (1×, 2×, 4× … 10×; kimlik hatasında 10×). Aynı formül  │
   * │ artık her sağlayıcıya ayrı uygulanıyor: AA düştü diye İHA    │
   * │ yavaşlamıyor. Uyarı anahtarında sağlayıcı kimliği var.      │
   * └──────────────────────────────────────────────────────────────┘
   */
  private async saglayiciBasarisiz(
    s: HaberSaglayici, d: SaglayiciDurumu, err: unknown, settings: BotSettings, intervalSec: number,
  ): Promise<void> {
    d.ardisik++;
    const kritik = isCritical(err);
    const carpan = kritik ? 10 : Math.min(10, 2 ** Math.max(0, d.ardisik - 2));
    const taban = Math.max(s.aralikSn, intervalSec);
    d.sonraki = Date.now() + taban * 1000 * carpan;
    const ileti = err instanceof Error ? err.message : String(err);
    await this.deps.depo.durumYaz(s.kayit.id, false, ileti, null, hataKodu(err));
    log.error("Sağlayıcı turu başarısız", {
      saglayici: s.kayit.id, ardisikHata: d.ardisik, yavaslama: `${carpan}x`, err,
    });
    const esik = settings.alert_min_consecutive ?? 3;
    if (kritik) {
      await this.deps.alerter.critical(
        `critical-${s.kayit.id}-${errorCode(err) ?? "unknown"}`,
        `${s.kayit.ad}: kritik hata — müdahale gerekli (bot çalışmaya devam ediyor)`,
        {
          "Sağlayıcı": s.kayit.ad,
          "Hata kodu": errorCode(err) ?? "-",
          "Ardışık hata": d.ardisik,
          "Yavaşlama": `${carpan}x`,
          "Instance": env.instanceId,
        },
        err, "saglayici", d.ardisik,
      );
    } else if (d.ardisik >= esik) {
      await this.deps.alerter.warning(
        fingerprint("saglayici-hata", s.kayit.id, errorCode(err) ?? ileti.slice(0, 80)),
        `${s.kayit.ad} ${d.ardisik} turdur başarısız (bot çalışmaya devam ediyor)`,
        {
          "Sağlayıcı": s.kayit.ad,
          "Ardışık hata": d.ardisik,
          "Son hata": ileti.slice(0, 200),
          "Yavaşlama": `${carpan}x`,
          "Instance": env.instanceId,
        },
        err, "saglayici", d.ardisik,
      );
    }
  }

  /**
   * yama 316: nabız. Kiralama sinyali yalnız haber turunda yenileniyor (tur dakikalar sürebilir);
   * panel "bot canlı mı" sorusunu bu ayrı, 10 saniyelik nabızdan yanıtlıyor. Uzun bir sınama ya da
   * yavaş bir tur nabzı geciktirmesin diye kendi döngüsünde. Yalnız kiralamayı tutan kopya yazar.
   */
  private async nabizDongusu(signal: AbortSignal): Promise<void> {
    while (!signal.aborted && !this.stopping) {
      if (this.lockHeld) {
        try {
          const { error } = await this.deps.sb.rpc("kb_bot_nabiz", { p_instance: env.instanceId });
          if (error) {
            const kod = (error as { code?: string }).code ?? "";
            if (kod === "42883" || kod === "PGRST202" || /could not find the function/i.test(error.message)) {
              log.debug("Nabız işlevi yok (eski veritabanı); nabız yazılmıyor");
              return;
            }
            log.debug("Nabız yazılamadı", { error: error.message });
          }
        } catch (err) {
          log.debug("Nabız yazılamadı", { err });
        }
      }
      await this.interruptibleSleep(10_000, signal);
    }
  }

  /** Panelin "Bağlantıyı sına" istekleri — kiralamayı tutan kopya işler */
  private async sinamaDongusu(signal: AbortSignal): Promise<void> {
    await this.interruptibleSleep(3000, signal);
    while (!signal.aborted && !this.stopping) {
      if (this.lockHeld) {
        try {
          await this.deps.depo.kasaBildir(env.instanceId);
          for (let i = 0; i < 3; i++) {
            if (!(await this.deps.sinama.bir(signal))) break;
          }
        } catch (err) {
          log.warn("Sınama döngüsü hatası", { err });
        }
      }
      await this.interruptibleSleep(4000, signal);
    }
  }

  /** Piyasa anlık görüntüleri — sağlayıcıların kendi aralıklarıyla */
  private async piyasaDongusu(signal: AbortSignal): Promise<void> {
    if (!this.deps.piyasa) return;
    await this.interruptibleSleep(8000, signal);
    while (!signal.aborted && !this.stopping) {
      if (this.lockHeld) {
        try {
          await this.deps.piyasa.tur(signal);
        } catch (err) {
          log.warn("Piyasa döngüsü hatası", { err });
        }
      }
      await this.interruptibleSleep(10_000, signal);
    }
  }

  private sonSaklama = 0;
  private saklamaYok = false;
  private async saklamaUygula(): Promise<void> {
    if (this.saklamaYok || Date.now() - this.sonSaklama < 3_600_000) return;
    this.sonSaklama = Date.now();
    const { data, error } = await this.deps.sb.rpc("kb_saglayici_saklama");
    if (error) {
      const kod = (error as { code?: string }).code ?? "";
      if (kod === "PGRST202" || kod === "42883") this.saklamaYok = true;
      else log.warn("Saklama uygulanamadı", { error: error.message });
      return;
    }
    const n = Number(data ?? 0);
    if (n > 0) log.info("Yayınlanmayan eski haberler arşive alındı (kaynak saklama ayarı)", { adet: n });
  }

  private async rescheduleStaleMedia(settings: BotSettings): Promise<void> {
    try {
      const pending = await this.deps.db.pendingMedia(100);
      if (pending.length === 0) return;

      const ids = pending.map((a) => a.id);
      // Bu haberlerin medya satırları hangi durumda?
      const busy = await this.deps.db.articlesWithBusyMedia(ids);

      let advanced = 0, waiting = 0;
      for (const a of pending) {
        if (busy.has(a.id)) {
          // Medyası kuyrukta/işlemde → sayacı ARTIRMA, sadece
          // bir sonraki kontrolü ötele.
          await this.deps.db.touchMediaCheck(a.id, 5);
          waiting++;
          continue;
        }
        // Gerçekten indirilebilir medya yok → backoff ilerlet
        await this.deps.db.scheduleMediaRetry(a.id);
        advanced++;
      }

      if (advanced || waiting) {
        log.debug("Medya kontrolü", { backoffIlerledi: advanced, kuyruktaBekliyor: waiting });
      }
    } catch (err) {
      log.warn("Medya yeniden planlama başarısız", { err });
    }
  }

  /**
   * Hata sonrası: YAVAŞLA, ASLA DURMA.
   *
   * TASARIM DEĞİŞİKLİĞİ: Önceden devre kesici botu `paused_until`
   * ile durduruyordu. Artık durdurmuyor — sadece tur aralığını
   * geçici olarak açıyor. Bot sonsuza kadar denemeye devam eder.
   *
   * Gerekçe: haber botu sürekli çalışmalı. Kritik hatada bile
   * (şifre değişti, abonelik bitti) durursak, sorun düzeldiğinde
   * kimse elle başlatmazsa saatlerce haber kaçar. Bunun yerine
   * yavaşlayıp mail atıyoruz; sorun düzelince kendi kendine toparlar.
   */
  private async onFailure(err: unknown, settings?: BotSettings): Promise<void> {
    const critical = isCritical(err);
    const message = err instanceof Error ? err.message : String(err);
    const threshold = settings?.alert_min_consecutive ?? 3;

    // Ardışık hataya göre yavaşlama: 1x, 2x, 4x... tavan 10x
    this.slowdownFactor = Math.min(10, 2 ** Math.max(0, this.consecutiveFailures - 2));

    if (critical) {
      await this.deps.alerter.critical(
        `critical-${errorCode(err) ?? "unknown"}`,
        "Bot kritik hata alıyor — müdahale gerekli (bot çalışmaya devam ediyor)",
        {
          "Hata kodu": errorCode(err) ?? "-",
          "Ardışık hata": this.consecutiveFailures,
          "Yavaşlama": `${this.slowdownFactor}x`,
          "Instance": env.instanceId,
        },
        err, "bot", this.consecutiveFailures,
      );
      // Kimlik hatasında sunucuyu yormamak için en yavaş moda geç,
      // ama DURMA — şifre düzelince kendiliğinden toparlasın.
      this.slowdownFactor = 10;
      return;
    }

    if (this.consecutiveFailures >= threshold) {
      await this.deps.alerter.warning(
        fingerprint("run-failure", errorCode(err) ?? message.slice(0, 80)),
        `Bot ${this.consecutiveFailures} turdur başarısız (çalışmaya devam ediyor)`,
        {
          "Ardışık hata": this.consecutiveFailures,
          "Son hata": message.slice(0, 200),
          "Yavaşlama": `${this.slowdownFactor}x`,
          "Instance": env.instanceId,
        },
        err, "bot", this.consecutiveFailures,
      );
    }

    if (this.slowdownFactor > 1) {
      log.warn("Hata sonrası yavaşlama", {
        ardisikHata: this.consecutiveFailures,
        carpan: this.slowdownFactor,
      });
    }
  }

  /** Kapanma: mevcut turun ve medya işinin bitmesini bekle */
  async shutdown(graceMs = 30_000): Promise<void> {
    log.info("Kapanma başladı", {
      currentRun: this.currentRun, mediaActive: this.mediaActive,
    });
    this.stopping = true;

    const deadline = Date.now() + graceMs;
    // Yarım kalan transcode veya yarım yüklenmiş R2 dosyası bırakma
    while ((this.currentRun !== null || this.mediaActive) && Date.now() < deadline) {
      await sleep(250);
    }

    if (this.currentRun !== null) {
      log.warn("Tur zamanında bitmedi, zorla kapanıyor", { runId: this.currentRun });
      await this.deps.db.finishRun(this.currentRun, "failed", {
        error: "Kapanma sırasında yarıda kesildi",
      }).catch(() => {});
    }

    await this.releaseLease();
    log.info("Kapanma tamamlandı");
  }
}
