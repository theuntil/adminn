/**
 * Yeni kasa anahtarı üretir (yama 278).
 *
 *   docker exec -it <haber-bot konteyneri> node dist/kasa/anahtar-uret.js
 *
 * Çıktıdaki KB_KASA_ANAHTARI satırını Dokploy › haber-bot ›
 * Environment'a yapıştırıp yeniden dağıtın. Anahtarı bir parola
 * yöneticisinde YEDEKLEYİN: kaybolursa paneldeki bütün sağlayıcı
 * sırlarının yeniden girilmesi gerekir (veri kaybı olmaz, yalnız
 * şifreli değerler çözülemez).
 *
 * Anahtarı DEĞİŞTİRİRKEN eskisini silmeyin: KB_KASA_ANAHTARI_ESKI'ye
 * taşıyın. Bot eski kayıtları onunla çözer ve açılışta yeni
 * anahtarla yeniden şifreler; sonra eskisi kaldırılabilir.
 */
import { anahtarCiftiUret } from "./kasa.js";

const c = await anahtarCiftiUret();
process.stdout.write(
  `KB_KASA_ANAHTARI=${c.ozel}\n` +
  `\n# Açık anahtar kimliği: ${c.kimlik} (panelde Sağlayıcılar › "Sır kasası hazır" satırında görünür)\n`,
);
