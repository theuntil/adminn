import { env } from "../config/env.js";
import { log } from "../lib/logger.js";
import { fcmJwt, type FcmBilgi } from "../altyapi/anahtarlar.js";

const logger = log.child({ modul: "push-jeton" });

/* ══════════════════════════════════════════════════════════════
   GOOGLE ERİŞİM JETONU (FCM HTTP v1 için)

   ┌─ NEDEN KÜTÜPHANE YOK ⚠️ ──────────────────────────────────┐
   │ `google-auth-library` yüz küsur dosya ve kendi HTTP       │
   │ yığınını getiriyor. İhtiyacımız olan tek şey, servis      │
   │ hesabıyla imzalanmış bir JWT'yi erişim jetonuna takas     │
   │ etmek: Node'un kendi `crypto`su ve `fetch`i yetiyor.      │
   │ Daha az bağımlılık, daha az sürüm sürprizi.               │
   └──────────────────────────────────────────────────────────────┘

   ┌─ JETON ÖNBELLEĞE ALINIYOR ⚠️ ──────────────────────────────┐
   │ Google jetonu bir saat geçerli. Her bildirim için yeniden │
   │ almak, 400 cihazlık bir gönderimde 400 fazladan istek ve  │
   │ Google tarafında hız sınırı demekti. Jeton bitiminden 5   │
   │ dakika önce yenileniyor.                                   │
   │                                                              │
   │ ⚠ AYNI ANDA GELEN İSTEKLER TEK YENİLEMEYİ PAYLAŞIYOR.     │
   │   Önce `await` eden her çağrı kendi yenilemesini          │
   │   başlatıyordu: on iki eşzamanlı gönderim, on iki jeton   │
   │   isteği. Uçuştaki söz paylaşılıyor.                       │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */

/** Bitiminden bu kadar önce yenile */
const PAY_MS = 5 * 60 * 1000;

let jeton: string | null = null;
let gecerlilik = 0;
let ucustaki: Promise<string> | null = null;
/**
 * yama 287: bilgi panelden değişebiliyor (başka servis hesabı).
 * Önbellekteki jeton eski hesabın; iz değişince atılıyor.
 */
let jetonIzi = "";

async function yenile(b: FcmBilgi, izi: string): Promise<string> {
  const { tokenUrl } = b;
  const kontrol = new AbortController();
  const zaman = setTimeout(() => kontrol.abort(), env.push.zamanAsimiMs);
  try {
    const cevap = await fetch(tokenUrl, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: fcmJwt(b),
      }).toString(),
      signal: kontrol.signal,
    });

    const metin = await cevap.text();
    if (!cevap.ok) {
      /*
       * ⚠ GOOGLE'IN HATA METNİ ANAHTAR PARÇASI İÇEREBİLİR.
       *   Ham gövdeyi günlüğe basmak sırrı günlüğe yazmak
       *   olurdu. Yalnızca hata kodu alınıyor.
       */
      let kod = `HTTP ${cevap.status}`;
      try {
        const j = JSON.parse(metin) as { error?: string; error_description?: string };
        if (j.error) kod = j.error;
      } catch { /* JSON değilse kod olduğu gibi kalıyor */ }
      throw new Error(`FCM jetonu alinamadi: ${kod}`);
    }

    const j = JSON.parse(metin) as { access_token?: string; expires_in?: number };
    if (!j.access_token) throw new Error("FCM jetonu bos dondu");

    /* ⚠ bu arada bilgi değiştiyse eski hesabın jetonu önbelleğe yazılmaz */
    if (izi === jetonIzi) {
      jeton = j.access_token;
      gecerlilik = Date.now() + (j.expires_in ?? 3600) * 1000 - PAY_MS;
    }
    logger.debug("FCM erişim jetonu yenilendi");
    return j.access_token;
  } finally {
    clearTimeout(zaman);
  }
}

/** Geçerli erişim jetonu; gerekiyorsa yeniler (`izi`: bilgi değişince önbellek atılır) */
export async function erisimJetonu(b: FcmBilgi, izi: string): Promise<string> {
  if (izi !== jetonIzi) {
    jetonuSifirla();
    jetonIzi = izi;
  }
  if (jeton && Date.now() < gecerlilik) return jeton;
  /* Uçuştaki yenilemeyi paylaş */
  ucustaki ??= yenile(b, izi).finally(() => { ucustaki = null; });
  return ucustaki;
}

/** Sınavlar ve yeniden yapılandırma için */
export function jetonuSifirla(): void {
  jeton = null;
  gecerlilik = 0;
  ucustaki = null;
}
