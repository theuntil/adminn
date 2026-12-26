import { CopyObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { createServiceClient } from "./db/client.js";
import { depoDurumu, kova, s3 } from "./media/storage.js";
import { log } from "./lib/logger.js";
import { yeniReklamAnahtari } from "./media/reklam-anahtar.js";

/**
 * REKLAM GÖRSELLERİNİ NÖTR KLASÖRE TAŞIMA (46)
 *
 * Panel reklam görsellerini `reklam/<damga>-<dosya-adı>` anahtarıyla yüklüyordu. Reklam engelleyiciler adresinde
 * "reklam" geçen istekleri tarayıcıda engelliyor (net::ERR_BLOCKED_BY_CLIENT): yükleme başarılı görünüyor ama
 * görsel ne panelde ne sitede çıkıyordu. Yeni yüklemeler `kg/` klasörüne gidiyor (panel lib/r2.ts); bu iş eski
 * anahtarları taşır:
 *   • veritabanından `reklam/` ile başlayan reklam ve reklam alanı görsellerini alır (bot_reklam_eski_anahtarlar),
 *   • her dosyayı depoda `kg/` altına KOPYALAR (silmez), kopyanın yerinde olduğunu sınar,
 *   • kayıtları yeni anahtara geçirir (bot_reklam_anahtari_tasi). Eski dosyayı veritabanı silme sırasına koyar
 *     (artık hiçbir kayıt kullanmıyorsa); bot onu bekleme süresi dolunca siler.
 * Kaynak dosya depoda yoksa kayıt değişmez (bozuk görsel olduğu gibi kalır, günlüğe yazılır). Aynı eski anahtar
 * her zaman aynı yeni anahtara gider: yarıda kalan tur sonra kaldığı yerden sürer.
 */

type Sonuc = { tasinan: number; atlanan: number; hatali: number };

export async function reklamAnahtarlariniTasi(): Promise<Sonuc> {
  const sonuc: Sonuc = { tasinan: 0, atlanan: 0, hatali: 0 };
  if (!depoDurumu().hazir) return sonuc;
  const sb = createServiceClient();
  const { data, error } = await sb.rpc("bot_reklam_eski_anahtarlar");
  if (error) {
    /* eski veritabanı (yama 329 öncesi): iş sessizce geçer */
    if (/does not exist|Could not find the function|PGRST202/i.test(error.message)) return sonuc;
    throw new Error(error.message);
  }
  const eskiler = (Array.isArray(data) ? data : []).filter((x): x is string => typeof x === "string").slice(0, 200);
  for (const eski of eskiler) {
    const yeni = yeniReklamAnahtari(eski);
    if (!yeni) { sonuc.atlanan++; continue; }
    try {
      try {
        await s3().send(new HeadObjectCommand({ Bucket: kova(), Key: eski }));
      } catch (e) {
        const durum = (e as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
        if (durum === 404) { sonuc.atlanan++; log.warn("Reklam görseli depoda yok; kayıt değişmedi", { anahtar: eski }); continue; }
        throw e;
      }
      /* kopya, kaynağın türünü ve önbellek başlığını taşır (MetadataDirective: COPY öntanım) */
      await s3().send(new CopyObjectCommand({ Bucket: kova(), Key: yeni, CopySource: `${kova()}/${encodeURIComponent(eski).replace(/%2F/g, "/")}` }));
      await s3().send(new HeadObjectCommand({ Bucket: kova(), Key: yeni }));
      const { error: ge } = await sb.rpc("bot_reklam_anahtari_tasi", { p_eski: eski, p_yeni: yeni });
      if (ge) throw new Error(ge.message);
      sonuc.tasinan++;
    } catch (e) {
      sonuc.hatali++;
      log.warn("Reklam görseli taşınamadı", { anahtar: eski, hata: e instanceof Error ? e.message : String(e) });
    }
  }
  if (sonuc.tasinan || sonuc.hatali) log.info("Reklam görselleri nötr klasöre taşındı", sonuc);
  return sonuc;
}
