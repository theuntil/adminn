import { log } from "./lib/logger.js";

/**
 * METİN İÇİ GÖRSEL TEMİZLİĞİ (58 · yama 338)
 *
 * Haber metnine yüklenip sonra metinden çıkarılan ya da hiç kaydedilmeyen görsel iki gün sonra silinir
 * (`kb_govde_gorsel_temizle`: satır silinir, dosya depodan silme sırasına girer). pg_cron varsa veritabanı günde bir
 * çalıştırır; yoksa (ya da ek güvence) işçi saatlik bakımda altı saatte bir çağırır — işlev tekrarlanabilir.
 * Veritabanı eskiyse (işlev yok) sessizce geçer.
 */
export const ARALIK_MS = 6 * 3600_000;
let son = 0;

type Rpc = (ad: string) => PromiseLike<{ data: unknown; error: { message: string; code?: string } | null }>;

export async function govdeGorselTemizligi(simdi = Date.now(), rpc?: Rpc): Promise<number | null> {
  if (simdi - son < ARALIK_MS - 5 * 60_000) return null;
  son = simdi;
  /* istemci yalnız gerçek çağrıda yüklenir (sınama ortam değişkeni istemez) */
  const cagir: Rpc = rpc ?? (await import("./db/client.js").then((m) => (ad: string) => m.createServiceClient().rpc(ad)));
  const { data, error } = await cagir("kb_govde_gorsel_temizle");
  if (error) {
    if (error.code !== "PGRST202" && error.code !== "42883") log.warn("Metin içi görsel temizliği yapılamadı", { hata: error.message });
    return null;
  }
  const n = Number(data ?? 0);
  if (n > 0) log.info("Kullanılmayan metin içi görseller silindi", { adet: n });
  return Number.isFinite(n) ? n : 0;
}

/** Sınama için */
export function _sifirla(): void {
  son = 0;
}
