import { env } from "../config/env.js";
import { log } from "./logger.js";
import { MemoryStore, RedisStore, type RateLimiterStore } from "./rate-limit.js";

/* ══════════════════════════════════════════════════════════════
   HIZ SINIRLAYICI DEPOSU

   ⚠ `index.ts` İÇİNDE YEREL BİR İŞLEVDİ, DIŞARI AÇILMIYORDU.
     `teshis.ts` bu yüzden depoya hiç erişemiyor ve hız
     sınırlayıcıyı tamamen atlıyordu: canlı bot çalışırken
     `npm run teshis` koşturmak IHA'nın 30 saniye kuralını
     deliyor ve botun bir sonraki isteğini düşürüyordu.

     Aynı fabrikayı iki yerde ayrı yazmak, Redis ayarının
     birinde değişip öbüründe kalması demekti.
   ══════════════════════════════════════════════════════════════ */

/**
 * Redis'e bağlan. Başarısız olursa bellek moduna düşer.
 *
 * NOT: Bellek modunda hız sınırı SADECE bu process için geçerli.
 * Birden fazla container çalıştıracaksan Redis ŞART, yoksa
 * 30 saniye kuralı container sayısı kadar delinir.
 */
export async function createStore(): Promise<{ store: RateLimiterStore; close: () => Promise<void> }> {
  /*
   * ⚠ 30c: YÖNETİM KONTEYNERİNDE REDIS YOK. Bot tek örnek çalışıyor
   *   (süreç yöneticisi ikinci bir bot başlatmıyor); hız sınırı bu süreçte
   *   tutuluyor. `REDIS_URL=yok` (yöneticinin öntanımı) ya da boş ise
   *   bağlanmayı hiç denemiyor: açılışta üç deneme ve uyarı olmasın.
   */
  const adres = (env.redis.url ?? "").trim().toLowerCase();
  if (!adres || adres === "yok" || adres === "none" || adres === "kapali") {
    log.info("Redis kullanılmıyor — hız sınırı bellekte (tek örnek)");
    return { store: new MemoryStore(), close: async () => {} };
  }
  try {
    const { createClient } = await import("redis");
    const client = createClient({
      url: env.redis.url,
      socket: {
        connectTimeout: 5000,
        // Sonsuz yeniden bağlanma YOK. Redis yoksa 3 denemede pes et
        // ve bellek moduna düş; açılış tıkanmasın.
        reconnectStrategy: (retries) => (retries > 3 ? false : Math.min(retries * 300, 1000)),
      },
    });

    // İlk bağlantı hatalarını sessizce yut; başarısızsa zaten catch'e düşecek
    let connected = false;
    client.on("error", (e: Error) => {
      if (connected) log.warn("Redis hatası", { err: e.message });
    });

    await client.connect();
    await client.ping();
    connected = true;

    log.info("Redis bağlandı", { url: env.redis.url.replace(/:[^:@]*@/, ":***@") });
    return {
      store: new RedisStore(client as never),
      close: async () => { await client.quit().catch(() => {}); },
    };
  } catch (err) {
    log.warn("Redis yok — bellek modu (tek instance varsayımı)", {
      err: err instanceof Error ? err.message : String(err),
    });
    return { store: new MemoryStore(), close: async () => {} };
  }
}
