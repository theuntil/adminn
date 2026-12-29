import { createServiceClient } from "../db/client.js";
import { env } from "../config/env.js";
import { log } from "../lib/logger.js";
import { fcmGonder } from "./fcm.js";
import { webPushGonder } from "./webpush.js";
import { expoGonder } from "./expo.js";
import { altyapiYenile, cdnKok } from "../altyapi/anahtarlar.js";
import { siteKok } from "../altyapi/adresler.js";
import { sesAyari, uygulamaSimgesi } from "./tipler.js";
import type { KuyrukSatiri, TeslimSonuc } from "./tipler.js";

/* ══════════════════════════════════════════════════════════════
   KİŞİSEL BİLDİRİM GÖNDERİCİ (YAMA 285 · 30e)

   "Yorumuna yanıt geldi", "haberin beğenildi", "takip ettiğin yazar
   yeni haber yayınladı" gibi kişiye özel bildirimlerin push'u.

   ┌─ AYRI KUYRUK, AYNI PROTOKOLLER ⚠️ ──────────────────────────┐
   │ Toplu (kampanya) bildirimleri `bildirim_teslim` kuyruğunda; │
   │ panelin geçmiş ve özet ekranları o tabloyu okuyor. Kişisel   │
   │ bildirimler oraya yazılsaydı günde binlerce satır panel      │
   │ geçmişini boğardı. Kuyruk ayrı (`kisisel_push_teslim`),      │
   │ gönderim aynı FCM / web push / Expo modülleriyle.             │
   └──────────────────────────────────────────────────────────────┘

   `kisisel_push_al` önce takip edilen yazarların yeni haberlerini
   takipçilere dağıtıyor, sonra zamanı gelen bildirimleri cihaz
   başına (cihazın dilinde) kuyruğa yazıyor: sessiz saat, günlük
   tavan, okur tercihi veritabanında. İşçi yalnız gönderiyor.

   Push verisindeki `gonderi` bu bildirimin kutudaki kimliği;
   uygulama bildirime basılınca `bildirim_okundu([gonderi])` ile
   okundu işaretleyebilir.

   ⚠ SERVİS ANAHTARI: uçlar yalnız service_role'e açık.
   ══════════════════════════════════════════════════════════════ */

const logger = log.child({ modul: "push-kisisel" });

let calisiyor = false;
let eskiVeritabaniDendi = false;

/** Uç yok (YAMA 285 öncesi veritabanı): sessiz geç, bir kez söyle */
function ucYok(mesaj: string): boolean {
  return /PGRST202|Could not find the function|does not exist/i.test(mesaj);
}

export async function kisiselKuyrugunuIsle(): Promise<number> {
  if (calisiyor) return 0;
  calisiyor = true;
  try {
    /* yama 287: altyapı anahtarları panelden değişmiş olabilir */
    await altyapiYenile();
    const sb = createServiceClient();
    const { data, error } = await sb.rpc("kisisel_push_al", { p_limit: env.push.yigin });
    if (error) {
      if (ucYok(error.message)) {
        if (!eskiVeritabaniDendi) {
          eskiVeritabaniDendi = true;
          logger.warn("Kişisel bildirim uçları yok — kurulum.sql (30e, YAMA 285) çalıştırılmalı");
        }
        return 0;
      }
      throw new Error(`kisisel_push_al: ${error.message}`);
    }
    eskiVeritabaniDendi = false;

    const satirlar = (data ?? []) as KuyrukSatiri[];
    if (satirlar.length === 0) return 0;
    /* yama 312: sesli/sessiz (panel ayarı) */
    const ses = await sesAyari(sb);
    /* 52: web bildiriminde uygulama simgesi (yalnız web push satırı varsa okunur) */
    const ikon = satirlar.some((s) => s.saglayici === "webpush") ? await uygulamaSimgesi(sb, cdnKok()) : null;
    for (const s of satirlar) {
      s.ses = ses;
      s.kisisel = true;
      if (s.saglayici === "webpush") s.ikon = ikon;
    }

    const taban = siteKok();
    const [a, b, c] = await Promise.all([
      fcmGonder(satirlar.filter((s) => s.saglayici === "fcm"), taban),
      webPushGonder(satirlar.filter((s) => s.saglayici === "webpush"), taban),
      expoGonder(satirlar.filter((s) => s.saglayici === "expo"), taban),
    ]);
    const sonuclar: TeslimSonuc[] = [...a, ...b, ...c];

    /*
     * ⚠ SONUÇ YAZILAMAZSA SATIRLAR "gonderiliyor"da kalır; bakım turu
     *   (`bildirim_kisisel_temizle`) 30 dakikadan eskilerini kuyruğa
     *   geri koyuyor: bildirim kaybolmaz, gecikir.
     */
    const { error: hata2 } = await sb.rpc("kisisel_push_sonuc", { p: { sonuclar } });
    if (hata2) throw new Error(`kisisel_push_sonuc: ${hata2.message}`);

    const gitti = sonuclar.filter((s) => s.durum === "gonderildi").length;
    const gecersiz = sonuclar.filter((s) => s.durum === "gecersiz").length;
    const hata = sonuclar.filter((s) => s.durum === "hata").length;
    const bekleyen = sonuclar.filter((s) => s.durum === "bekliyor").length;
    logger.info("Kişisel bildirim turu bitti", {
      ozet: `${satirlar.length} alindi / ${gitti} gitti / ${gecersiz} gecersiz / ${hata} hata / ${bekleyen} bekliyor`,
    });
    return satirlar.length;
  } finally {
    calisiyor = false;
  }
}

/** Saatlik bakım: saklama süresi dolanlar, asılı satırlar, eski dağıtım kayıtları */
export async function kisiselBakim(): Promise<void> {
  const sb = createServiceClient();
  const { data, error } = await sb.rpc("bildirim_kisisel_temizle");
  if (error) {
    if (!ucYok(error.message)) logger.warn("Kişisel bildirim bakımı yapılamadı", { hata: error.message });
    return;
  }
  const j = (data ?? {}) as Record<string, number>;
  if (Object.values(j).some((n) => (n ?? 0) > 0)) logger.info("Kişisel bildirim bakımı", j);
}
