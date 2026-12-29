import { createServiceClient } from "./db/client.js";
import { log } from "./lib/logger.js";

/**
 * KİŞİSEL VERİ BUDAMASI (32 · G-02 / S-07)
 *
 * `kb_kisisel_veri_buda()` günde bir: süresi dolan/kaldırılan yasakların ham IP adresi (panelden seçilen
 * süreden sonra), eski biçimli IP özetleri (30 gün), hız sınırı kovaları, eski CSP raporları. pg_cron varsa
 * veritabanı zaten çalıştırır; yoksa (ya da ek güvence) işçi saatlik bakımda günde bir kez çağırır — işlev
 * tekrarlanabilir. Veritabanı eskiyse (işlev yok) sessizce geçer.
 */
const GUN_MS = 24 * 3600_000;
let son = 0;

export async function kisiselVeriBudama(simdi = Date.now()): Promise<boolean> {
  if (simdi - son < GUN_MS - 5 * 60_000) return false;
  son = simdi;
  const { data, error } = await createServiceClient().rpc("kb_kisisel_veri_buda");
  if (error) {
    if (error.code !== "PGRST202" && error.code !== "42883") log.warn("Kişisel veri budaması yapılamadı", { hata: error.message });
    return false;
  }
  const j = (data ?? {}) as Record<string, number>;
  if (Object.values(j).some((n) => Number(n) > 0)) log.info("Kişisel veri budaması", j);
  return true;
}
