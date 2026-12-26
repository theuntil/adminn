import type { SupabaseClient } from "@supabase/supabase-js";
import { env } from "../config/env.js";
import { log } from "../lib/logger.js";
import { deleteByPrefix, listKeys, listNesneler, listNesnelerSayfa } from "./storage.js";
import { mapLimit } from "../lib/rate-limit.js";
import { CdnTemizleyici } from "./cdn.js";
import { altyapiYenile, cdnKok, cloudflareCoz } from "../altyapi/anahtarlar.js";
import { TEK_ONEKLER, YetimTarayici, type Rpc } from "./yetim-tarama.js";

export interface CleanupStats {
  claimed: number;
  deleted: number;
  files: number;
  failed: number;
}

/**
 * Depolama temizleyici.
 *
 * Haber silindiğinde R2'deki dosyalar da gitmeli — yoksa yıllar
 * içinde ölü dosya birikir ve depolama faturası sessizce şişer.
 *
 * GECİKMELİ SİLME: kayıtlar `delete_after` süresi dolana kadar
 * beklerler (varsayılan 7 gün). Bu sürede haber geri alınırsa
 * silme iptal edilir. Anında silseydik geri dönüş imkânsız olurdu.
 *
 * Önek altındaki dosyalar LİSTELENEREK silinir, tahmin edilmez:
 * kalite ayarı değişip varyant isimleri farklılaştıysa eski
 * dosyalar da yakalanır.
 */
export class StorageCleaner {
  private readonly cdn: CdnTemizleyici;

  constructor(private sb: SupabaseClient, cdn?: CdnTemizleyici) {
    /*
     * yama 287: bölge ve belirteç panelde (Sağlayıcılar › Altyapı ›
     * Cloudflare); panelde kapalıysa eski CLOUDFLARE_ZONE_ID +
     * CLOUDFLARE_API_TOKEN. İkisi de yoksa temizlik kapalı.
     */
    this.cdn = cdn ?? new CdnTemizleyici(() => {
      const c = cloudflareCoz().deger;
      const kok = cdnKok();
      return c && kok ? { zoneId: c.zoneId, apiToken: c.apiToken, cdnBase: kok } : null;
    }, altyapiYenile);
  }

  /** Supabase istemcisini sınanabilir tek imzaya indir */
  private readonly rpc: Rpc = async (ad, arg) => {
    const r = await this.sb.rpc(ad, arg);
    return { data: r.data, error: r.error ? { message: r.error.message, code: r.error.code } : null };
  };

  async run(limit = 50, signal?: AbortSignal): Promise<CleanupStats> {
    const stats: CleanupStats = { claimed: 0, deleted: 0, files: 0, failed: 0 };

    const { data, error } = await this.sb.rpc("claim_storage_deletions", {
      p_limit: limit,
    });

    if (error) {
      log.warn("Silme kuyruğu okunamadı", { error });
      return stats;
    }

    const jobs = (data ?? []) as Array<{
      d_id: number; d_storage_key: string;
      d_article_id: string | null; d_reason: string; d_attempts: number;
    }>;

    if (jobs.length === 0) return stats;
    stats.claimed = jobs.length;

    /* Silinen her anahtar CDN önbelleğinden de silinecek (yapılandırıldıysa) */
    const silinenler: string[] = [];

    // R2 istekleri hafif; 4 paralel yeterli
    const results = await mapLimit(jobs, 4, async (job) => {
      if (signal?.aborted) throw new Error("İptal edildi");

      try {
        const files = await deleteByPrefix(job.d_storage_key, silinenler);
        await this.finish(job.d_id, true, files);
        return files;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        await this.finish(job.d_id, false, 0, msg);
        log.warn("Depolama silme başarısız", {
          key: job.d_storage_key, deneme: job.d_attempts, err,
        });
        throw err;
      }
    });

    for (const r of results) {
      if (r.ok) { stats.deleted++; stats.files += r.value; }
      else stats.failed++;
    }

    /*
     * ⚠ ÖNBELLEK TEMİZLİĞİ SİLMEDEN SONRA VE SİLMEYİ BOZMADAN.
     *   Dosya R2'den gitti, iş "silindi" yazıldı; CDN isteği düşse
     *   bile yalnız günlüğe yazılıyor (kopya en geç süresi dolunca düşer).
     */
    let cdn = 0;
    if (silinenler.length > 0 && this.cdn.acik) {
      try {
        cdn = (await this.cdn.temizle(silinenler, signal)).temizlenen;
      } catch (e) {
        log.warn("CDN önbelleği temizlenemedi", { err: e });
      }
    }

    if (stats.deleted > 0 || stats.failed > 0) {
      log.info("Depolama temizliği", {
        silinen: stats.deleted, dosya: stats.files, hata: stats.failed,
        ...(this.cdn.acik ? { cdn } : {}),
      });
    }
    return stats;
  }

  /**
   * YETİM DOSYA MUTABAKATI (reconciliation).
   *
   * Outbox güvenilirdir ama mutlak değildir: elle DB düzenlemesi,
   * eski bir bug ya da 5 denemeyi tüketmiş bir silme yetim dosya
   * bırakabilir. Bu tarama bucket'ı DB ile karşılaştırır.
   *
   * Tur sürerken yarım saatte bir, tur bitince ayarlı aralıkla çalışır
   * (bot_settings.orphan_sweep_interval_hours). Her çalışma önek başına
   * en çok 20 bin nesneyi kaldığı yerden listeler (`depo_tarama`).
   * Listeleme R2'de ucuz bir işlemdir.
   */
  async sweepOrphans(signal?: AbortSignal): Promise<{ scanned: number; orphans: number }> {
    const { data: should } = await this.sb.rpc("should_run_orphan_sweep");
    if (should !== true) return { scanned: 0, orphans: 0 };

    log.info("Yetim dosya taraması başlıyor");
    const started = Date.now();

    /*
     * Bot klasörleri (`media/`) ve panel klasörleri (`news/`) TUR TUR:
     * her çalışma imleçten devam ediyor (bkz. yetim-tarama.ts).
     */
    const tarayici = new YetimTarayici(
      this.rpc,
      (onek, sonraki, enCok) => listNesnelerSayfa(onek, sonraki, enCok),
    );
    let scanned = 0;
    let orphans = 0;
    let eskiYol = false;
    for (const onek of ["media/", "news/"] as const) {
      if (signal?.aborted) break;
      const r = await tarayici.onekTara(onek, signal);
      if (r.desteksiz) { eskiYol = true; break; }
      scanned += r.taranan;
      orphans += r.yetim;
      log.info("Yetim taraması", {
        onek, taranan: r.taranan, yetim: r.yetim, tur: r.bitti ? "bitti" : "sürüyor",
      });
    }

    /* Veritabanı yükseltilmeden bot güncellendiyse: eski tek seferlik yol */
    if (eskiYol) {
      const eski = await this.eskiMedyaTaramasi(signal);
      scanned += eski.scanned;
      orphans += eski.orphans;
    }

    /*
     * 53 · TEK DOSYALI ÖNEKLER (alan görseli, reklam, kapak, avatar, konu, kitaplık) — kaldığı yerden,
     * karar veritabanında (`depo_yetimleri`, bkz. yetim-tarama.ts › tekDosyaTara). Bir önek düşerse
     * ötekiler sürüyor.
     */
    let tekDesteksiz = false;
    for (const onek of TEK_ONEKLER) {
      if (signal?.aborted) break;
      try {
        const r = await tarayici.tekDosyaTara(onek, signal);
        if (r.desteksiz) { tekDesteksiz = true; break; }
        scanned += r.taranan;
        orphans += r.yetim;
        if (r.taranan > 0 || r.yetim > 0) {
          log.info("Yetim taraması", { onek, taranan: r.taranan, yetim: r.yetim, tur: r.bitti ? "bitti" : "sürüyor" });
        }
      } catch (e) {
        log.warn("Yetim taraması yapılamadı", { onek, error: e });
      }
    }
    /* Veritabanı 53'e yükseltilmeden bot güncellendiyse: eski alan görseli yolu */
    if (tekDesteksiz && !signal?.aborted) orphans += await this.eskiVarlikTaramasi(signal);

    await this.sb.rpc("mark_orphan_sweep_done");

    log.info("Yetim taraması bitti", {
      taranan: scanned, yetim: orphans, ms: Date.now() - started,
    });
    return { scanned, orphans };
  }

  /**
   * ┌─ ESKİ YOL · ALAN GÖRSELLERİ (`varlik/`) ⚠️ ─────────────────┐
   * │ Yalnız veritabanı 53'ün `depo_yetimleri` ucunu bilmiyorsa.   │
   * │ ⚠ 24 SAATTEN YENİ DOSYAYA DOKUNULMUYOR: o an açık bir        │
   * │   pencerede yüklenmiş ama henüz kaydedilmemiş olabilir.      │
   * │ ⚠ KARARI VERİTABANI VERİYOR (`varlik_yetimleri`).            │
   * └────────────────────────────────────────────────────────────────┘
   */
  private async eskiVarlikTaramasi(signal?: AbortSignal): Promise<number> {
    let orphans = 0;
    try {
      const esik = Date.now() - 24 * 3600_000;
      const adaylar = (await listNesneler("varlik/", 20_000))
        .filter((n) => n.degisti && n.degisti.getTime() < esik)
        .map((n) => n.key);
      for (let i = 0; i < adaylar.length; i += 200) {
        if (signal?.aborted) break;
        const parca = adaylar.slice(i, i + 200);
        const { data, error } = await this.sb.rpc("varlik_yetimleri", { p_keys: parca });
        if (error) { log.warn("Alan görseli yetim sorgusu başarısız", { error }); break; }
        const yetim = ((data ?? []) as string[]).filter((k) => typeof k === "string");
        if (yetim.length > 0) {
          await this.sb.rpc("enqueue_orphans", { p_keys: yetim });
          orphans += yetim.length;
        }
      }
    } catch (e) {
      log.warn("Alan görseli taraması yapılamadı", { error: e });
    }
    return orphans;
  }

  /**
   * ESKİ YOL — yalnız veritabanı `depo_tarama` uçlarını bilmiyorsa.
   * `media/` önekinin ilk 50 bin nesnesi (yükseltme bitene kadar).
   */
  private async eskiMedyaTaramasi(signal?: AbortSignal): Promise<{ scanned: number; orphans: number }> {
    const all = await listKeys("media/", 50_000);
    const prefixes = new Set<string>();
    for (const k of all) {
      const parts = k.split("/");
      if (parts.length >= 7) prefixes.add(parts.slice(0, 6).join("/"));
    }
    const list = [...prefixes];
    let orphans = 0;
    for (let i = 0; i < list.length; i += 200) {
      if (signal?.aborted) break;
      const chunk = list.slice(i, i + 200);
      const { data, error } = await this.sb.rpc("storage_keys_exist", { p_keys: chunk });
      if (error) { log.warn("Yetim sorgusu başarısız", { error }); break; }
      const missing = (data ?? [])
        .filter((r: { exists_in_db: boolean }) => !r.exists_in_db)
        .map((r: { storage_key: string }) => r.storage_key);
      if (missing.length > 0) {
        await this.sb.rpc("enqueue_orphans", { p_keys: missing });
        orphans += missing.length;
      }
    }
    return { scanned: list.length, orphans };
  }

  /** Kalıcı olarak silinemeyenler var mı? */
  async failedCount(): Promise<number> {
    const { data } = await this.sb.rpc("storage_deletion_alarm");
    const row = Array.isArray(data) ? data[0] : data;
    return Number(row?.failed_count ?? 0);
  }

  private async finish(
    id: number, ok: boolean, files: number, error?: string,
  ): Promise<void> {
    const { error: e } = await this.sb.rpc("finish_storage_deletion", {
      p_id: id, p_ok: ok, p_files: files, p_error: error ?? null,
    });
    if (e) log.warn("Silme durumu güncellenemedi", { id, error: e });
  }
}
