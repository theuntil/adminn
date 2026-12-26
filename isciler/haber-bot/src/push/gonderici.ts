import { createServiceClient } from "../db/client.js";
import { env } from "../config/env.js";
import { log } from "../lib/logger.js";
import { fcmGonder, fcmAcikMi } from "./fcm.js";
import { webPushGonder, webPushAcikMi } from "./webpush.js";
import { altyapiYenile, cdnKok } from "../altyapi/anahtarlar.js";
import { siteKok } from "../altyapi/adresler.js";
import { expoGonder } from "./expo.js";
import { sesAyari, uygulamaSimgesi } from "./tipler.js";
import type { KuyrukSatiri, TeslimSonuc } from "./tipler.js";

/*
 * ⚠ SERVİS ANAHTARI KULLANILIYOR.
 *   `bildirim_kuyruk_al` ve `bildirim_teslim_sonuc` yalnızca
 *   `service_role`a açık: cihaz jetonları hiçbir tarayıcıya
 *   sızmasın diye `cihazlar` tablosundaki tüm yetkiler
 *   kaldırıldı. Bu dosya ASLA istemciye gitmemeli.
 */
const logger = log.child({ modul: "push" });

/* ══════════════════════════════════════════════════════════════
   BİLDİRİM GÖNDERİCİ — tek kuyruk, üç protokol

   ┌─ TEK İŞÇİ, TEK RAPOR ⚠️ ───────────────────────────────────┐
   │ Önceki hâlde Expo'nun kendi kuyruğu ve kendi sayaçları    │
   │ vardı. FCM ve web push eklenince ikinci bir kuyruk daha   │
   │ olacaktı: aynı okura iki bildirim, panelde yarım rapor,   │
   │ birbirinden habersiz iki ayar kümesi.                      │
   │                                                              │
   │ Artık tek iş kuyruğu `bildirim_teslim` tablosu. Bir satır  │
   │ = bir cihaza bir bildirim. İşçi satırı alırken             │
   │ işaretliyor, bu yüzden iki kopya aynı anda koşsa bile     │
   │ okur bildirimi iki kez almıyor.                             │
   └──────────────────────────────────────────────────────────────┘

   ┌─ TUR BAŞINA SINIR ⚠️ ──────────────────────────────────────┐
   │ Kuyrukta 50.000 satır olabiliyor (şehir bildirimi). Hepsi │
   │ tek turda alınsaydı bellek şişer, zaman aşımı tüm turu    │
   │ çöpe atar ve hiçbir bildirim gitmezdi. Turlar 400'lük;    │
   │ her 20 saniyede bir yenisi.                                │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */

/** Aynı anda ikinci tur başlamasın */
let calisiyor = false;

export interface TurOzeti {
  /* Günlükçü `Record<string, unknown>` istiyor; indeks imzası onun için */
  [k: string]: number;
  alinan: number;
  gonderildi: number;
  gecersiz: number;
  hata: number;
  bekleyen: number;
}

function bos(): TurOzeti {
  return { alinan: 0, gonderildi: 0, gecersiz: 0, hata: 0, bekleyen: 0 };
}

/** Bir tur: kuyruktan al, protokole göre böl, gönder, raporla */
export async function bildirimKuyrugunuIsle(): Promise<TurOzeti> {
  if (calisiyor) {
    /*
     * ⚠ ÜST ÜSTE BİNME KORUMASI.
     *   Gönderim 20 saniyeden uzun sürdüğünde zamanlayıcı
     *   ikinci turu başlatıyordu. Veritabanı tarafında satır
     *   kilidi var, yani çift gönderim olmuyor — ama iki tur
     *   birlikte eşzamanlılık sınırını ikiye katlıyor ve
     *   429 alıyorduk.
     */
    logger.debug("Önceki tur sürüyor, bu tur atlandı");
    return bos();
  }
  calisiyor = true;

  try {
    /* yama 287: altyapı anahtarları panelden değişmiş olabilir (önbellek eskiyse tazelenir) */
    await altyapiYenile();
    const sb = createServiceClient();
    const { data, error } = await sb.rpc("bildirim_kuyruk_al", {
      p_limit: env.push.yigin,
    });
    if (error) throw new Error(`bildirim_kuyruk_al: ${error.message}`);

    const satirlar = (data ?? []) as KuyrukSatiri[];
    if (satirlar.length === 0) return bos();
    /* yama 312: sesli/sessiz (panel ayarı) */
    const ses = await sesAyari(sb);
    /* 52: web bildiriminde uygulama simgesi (yalnız web push satırı varsa okunur) */
    const ikon = satirlar.some((s) => s.saglayici === "webpush") ? await uygulamaSimgesi(sb, cdnKok()) : null;
    for (const s of satirlar) {
      s.ses = ses;
      if (s.saglayici === "webpush") s.ikon = ikon;
    }

    const grup = {
      fcm: satirlar.filter((s) => s.saglayici === "fcm"),
      webpush: satirlar.filter((s) => s.saglayici === "webpush"),
      expo: satirlar.filter((s) => s.saglayici === "expo"),
    };

    logger.info("Bildirim turu başladı", {
      alinan: satirlar.length,
      fcm: grup.fcm.length,
      web: grup.webpush.length,
      expo: grup.expo.length,
    });

    /*
     * ⚠ ÜÇ PROTOKOL PARALEL, AMA HER BİRİ KENDİ İÇİNDE SIRALI.
     *   Protokoller birbirini beklemiyor; Google yavaşladığında
     *   tarayıcı bildirimleri de gecikmiyor. Protokol içindeki
     *   eşzamanlılık sınırı kendi modülünde.
     */
    const taban = siteKok();
    const [a, b, c] = await Promise.all([
      fcmGonder(grup.fcm, taban),
      webPushGonder(grup.webpush, taban),
      expoGonder(grup.expo, taban),
    ]);
    const sonuclar: TeslimSonuc[] = [...a, ...b, ...c];

    /*
     * ⚠ SONUÇ YAZMAK BAŞARISIZ OLURSA SATIRLAR ASILI KALIR.
     *   Veritabanı o an erişilemezse satırlar "gonderiliyor"
     *   durumunda donuyor. `bildirim_temizle` 30 dakikadan
     *   eski olanları kuyruğa geri koyuyor — bu yüzden
     *   bildirim kaybolmuyor, yalnızca gecikiyor.
     */
    const { error: hata2 } = await sb.rpc("bildirim_teslim_sonuc", {
      p: { sonuclar },
    });
    if (hata2) throw new Error(`bildirim_teslim_sonuc: ${hata2.message}`);

    const ozet: TurOzeti = {
      alinan: satirlar.length,
      gonderildi: sonuclar.filter((s) => s.durum === "gonderildi").length,
      gecersiz: sonuclar.filter((s) => s.durum === "gecersiz").length,
      hata: sonuclar.filter((s) => s.durum === "hata").length,
      bekleyen: sonuclar.filter((s) => s.durum === "bekliyor").length,
    };

    /*
     * ⚠ YAPILANDIRILMAMIŞ PROTOKOL GÜRÜLTÜ YAPMASIN DİYE
     *   SAYIYLA BİRLİKTE SÖYLENİYOR.
     *   Önce her cihaz için ayrı uyarı basıyordum: 400 cihazlık
     *   bir turda 400 satır günlük. Artık tur başına bir satır.
     */
    const kapali: string[] = [];
    if (grup.fcm.length > 0 && !fcmAcikMi()) kapali.push("fcm");
    if (grup.webpush.length > 0 && !webPushAcikMi()) kapali.push("webpush");
    if (kapali.length > 0) {
      logger.warn("Yapılandırılmamış protokol atlandı", {
        protokol: kapali.join(","),
      });
    }

    /*
     * ⚠ ÖZET TEK ALANDA YAZILIYOR.
     *   Nesne olarak verdiğimde günlükçü bağlam alanlarını
     *   beşte kesiyor (`logger.ts`): `modul` ile birlikte altı
     *   alan oluyor ve SON alan düşüyordu — o da `bekleyen`,
     *   yani operatörün en çok ihtiyaç duyduğu sayı. Günlükte
     *   "2 gitti" görünüyor, "3 bekliyor" görünmüyordu.
     */
    logger.info("Bildirim turu bitti", {
      ozet: `${ozet.alinan} alindi / ${ozet.gonderildi} gitti / `
        + `${ozet.gecersiz} gecersiz / ${ozet.hata} hata / ${ozet.bekleyen} bekliyor`,
    });
    return ozet;
  } finally {
    calisiyor = false;
  }
}

/**
 * Bakım turu: asılı kalan satırları kurtarır, eski kayıtları siler.
 *
 * ⚠ GÜNDE BİR DEĞİL, SAATTE BİR.
 *   Asılı satırı kurtarmak zamana duyarlı: işçi çöktüğünde
 *   okurun bildirimi 24 saat beklemesin.
 */
export async function bildirimBakimi(): Promise<void> {
  const sb = createServiceClient();
  const { data, error } = await sb.rpc("bildirim_temizle");
  if (error) {
    logger.warn("Bildirim bakımı yapılamadı", { hata: error.message });
    return;
  }
  const j = (data ?? {}) as { teslim?: number; gorulen?: number; kurtarilan?: number };
  if ((j.teslim ?? 0) + (j.gorulen ?? 0) + (j.kurtarilan ?? 0) > 0) {
    logger.info("Bildirim bakımı", j);
  }
}
