import { createServiceClient } from "../db/client.js";
import { env } from "../config/env.js";
import { log } from "../lib/logger.js";

const logger = log.child({ modul: "push-kural" });

/* ══════════════════════════════════════════════════════════════
   KURAL MOTORU — "3 saatte bir İstanbul haberi gönder"

   ┌─ ZAMANLAMA VERİTABANINDA ⚠️ ───────────────────────────────┐
   │ Her kuralın `sonraki` alanı var ve `bildirim_kural_calistir`│
   │ onu kendisi ilerletiyor. Zamanlamayı bot belleğinde        │
   │ tutmak iki şeyi bozardı: bot her yeniden başladığında     │
   │ bütün kurallar baştan tetiklenirdi ve iki bot kopyası     │
   │ aynı kuralı iki kez çalıştırırdı.                           │
   └──────────────────────────────────────────────────────────────┘

   ┌─ KURAL HATASI DİĞERLERİNİ DURDURMUYOR ⚠️ ──────────────────┐
   │ Tek `Promise.all` yazmıştım: bir kuralın şablonu bozuksa  │
   │ tur tümden düşüyor ve o turda hiçbir kural çalışmıyordu.   │
   │ Artık her kural ayrı ayrı deneniyor, hatalı olan günlüğe  │
   │ yazılıp geçiliyor.                                           │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */

interface BekleyenKural { id: string; ad: string }

let calisiyor = false;

export async function kurallariCalistir(): Promise<number> {
  if (calisiyor) return 0;
  calisiyor = true;
  try {
    const sb = createServiceClient();
    const { data, error } = await sb.rpc("bildirim_bekleyen_kurallar");
    if (error) throw new Error(`bildirim_bekleyen_kurallar: ${error.message}`);

    const kurallar = (data ?? []) as BekleyenKural[];
    if (kurallar.length === 0) return 0;

    let uretilen = 0;
    for (const k of kurallar) {
      try {
        const { data: s, error: h } = await sb.rpc("bildirim_kural_calistir", {
          p_kural_id: k.id,
        });
        if (h) throw new Error(h.message);
        const j = (s ?? {}) as { ok?: boolean; adet?: number; sebep?: string };
        if (j.ok) {
          uretilen += j.adet ?? 0;
          if ((j.adet ?? 0) > 0) {
            logger.info("Kural bildirim üretti", { kural: k.ad, adet: j.adet });
          }
        } else if (j.sebep && j.sebep !== "sessiz") {
          /*
           * ⚠ "SESSİZ" GÜNLÜĞE YAZILMIYOR.
           *   Gece boyunca her dakika "sebep: sessiz" satırı
           *   günlüğü okunamaz hâle getiriyordu. Diğer sebepler
           *   (kapalı kural, bildirimler kapalı) yazılıyor
           *   çünkü yönetici bunları bilmek istiyor.
           */
          logger.info("Kural atlandı", { kural: k.ad, sebep: j.sebep });
        }
      } catch (e: unknown) {
        logger.warn("Kural çalıştırılamadı", {
          kural: k.ad,
          hata: e instanceof Error ? e.message : String(e),
        });
      }
    }
    return uretilen;
  } finally {
    calisiyor = false;
  }
}

/** Zamanlayıcı aralığı — saniye */
export function kuralAraligiMs(): number {
  return Math.max(30, env.push.kuralAraligiSn) * 1000;
}
