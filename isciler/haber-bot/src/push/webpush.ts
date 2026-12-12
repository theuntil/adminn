import webpush from "web-push";
import { env } from "../config/env.js";
import { log } from "../lib/logger.js";
import { vapidCoz, type VapidBilgi } from "../altyapi/anahtarlar.js";
import {
  type KuyrukSatiri, type TeslimSonuc,
  YAPILANDIRILMADI, koddanDurum, derinBaglanti,
} from "./tipler.js";

const logger = log.child({ modul: "push-web" });

/* ══════════════════════════════════════════════════════════════
   VAPID WEB PUSH — tarayıcılar

   ┌─ NEDEN HAZIR KÜTÜPHANE ⚠️ ─────────────────────────────────┐
   │ FCM'de kendi JWT'mizi imzaladım çünkü iş bir imzadan      │
   │ ibaret. Web push öyle değil: RFC 8291 gövdeyi ECDH ile    │
   │ anahtar değişimi, HKDF ile türetme ve AES-128-GCM ile     │
   │ şifreleme istiyor. Bunu elle yazmak, kriptografiyi elle   │
   │ yazmak demek — sessizce bozulduğunda hiçbir tarayıcı      │
   │ "şifreleme yanlış" demiyor, bildirim yalnızca gelmiyor.    │
   │ `web-push` tam bu işi yapıyor ve yıllardır sahada.         │
   └──────────────────────────────────────────────────────────────┘

   ┌─ ABONELİK ÖLDÜĞÜNDE 404 YA DA 410 ⚠️ ──────────────────────┐
   │ Kullanıcı site izinlerini sıfırladığında ya da tarayıcı   │
   │ profili silindiğinde abonelik adresi kalıcı olarak        │
   │ geçersiz oluyor. Bu iki kodda cihaz kapatılıyor; yoksa    │
   │ ölü abonelikler her turda yeniden deneniyor.               │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */


/*
 * Tarayıcıların kullandığı dört push servisi.
 *
 * ⚠ NOKTA SINIRI ŞART.
 *   `endsWith("push.apple.com")` yazılsaydı
 *   `web.push.apple.com.saldirgan.ornek` de geçerdi. Burada
 *   host ya TAM eşleşiyor ya da bir noktadan sonra bitiyor.
 *
 * ⚠ VERİTABANINDAKİ `push_ucu_gecerli` İLE AYNI KÜME.
 *   İkisi ayrışırsa bot, veritabanının kabul ettiği bir adresi
 *   reddeder ve bildirim sessizce gitmez.
 */
const PUSH_HOSTLARI = [
  "fcm.googleapis.com",
  "updates.push.services.mozilla.com",
  "web.push.apple.com",
] as const;

const PUSH_SONEKLERI = [
  ".push.services.mozilla.com",
  ".notify.windows.com",
  ".push.apple.com",
] as const;

export function pushUcuGecerli(adres: string): boolean {
  let u: URL;
  try {
    u = new URL(adres);
  } catch {
    return false;                      /* şemasız ya da bozuk */
  }
  /* ⚠ Yalnızca https — `http://` ile iç servise de gidilebiliyor */
  if (u.protocol !== "https:") return false;
  /*
   * ⚠ KULLANICI ADI TUZAĞI.
   *   `https://fcm.googleapis.com@saldirgan.ornek/x` adresinde
   *   gerçek host `saldirgan.ornek`. Meşru hiçbir push adresi
   *   kimlik taşımıyor.
   */
  if (u.username || u.password) return false;

  const host = u.hostname.toLowerCase();
  if ((PUSH_HOSTLARI as readonly string[]).includes(host)) return true;
  return PUSH_SONEKLERI.some((sonek) => host.endsWith(sonek));
}

/** yama 287: anahtarlar panelde (Sağlayıcılar › Altyapı) ya da eski ortam değişkenlerinde */
export function webPushAcikMi(): boolean {
  return vapidCoz().deger !== null;
}

/*
 * ⚠ yama 287: ANAHTAR ÇAĞRI BAŞINA VERİLİYOR.
 *   Eskiden `setVapidDetails` kütüphaneye bir kez, küresel olarak
 *   yazılıyordu. Anahtar artık panelden değişebildiği için her
 *   gönderim o anki çifti `vapidDetails` ile taşıyor; küresel
 *   durum yok, eski çiftle imzalama riski yok.
 */
/** Eski adı koruyan boş işlev (sınavlar çağırıyorsa kırılmasın) */
export function webPushSifirla(): void { /* yama 287: küresel kurulum kalktı */ }

interface WebPushHata { statusCode?: number; body?: string; message?: string }

async function tekGonder(
  s: KuyrukSatiri, siteTaban: string, v: VapidBilgi,
): Promise<TeslimSonuc> {
  /*
   * ⚠ ANAHTARLAR OLMADAN ŞİFRELEME YAPILAMIYOR.
   *   `p256dh` ve `auth` tarayıcıdan geliyor; veritabanı
   *   kısıtı bunları zorunlu kılıyor ama eski bir satır
   *   boş kalmış olabilir. Kütüphaneye boş anahtar vermek
   *   anlaşılmaz bir kripto hatası üretiyordu.
   */
  if (!s.p256dh || !s.auth_gizli) {
    return { id: s.teslim_id, durum: "gecersiz", hata: "abonelik anahtarlari eksik" };
  }

  /*
   * ┌─ UÇ ADRESİ DOĞRULANIYOR — İKİNCİ KATMAN ⚠️ ────────────────┐
   * │ `s.jeton` web push'ta opak bir dizge DEĞİL, bu isteğin    │
   * │ gideceği adresin kendisi. `web-push` kütüphanesi adreste  │
   * │ hiçbir host ya da şema denetimi yapmıyor: `url.parse` ile │
   * │ host/port/path alıp `https.request` ediyor.                │
   * │                                                              │
   * │ Asıl kapı veritabanında (yama 210): `bildirim_cihaz_kaydet`│
   * │ `anon` rolüne açık olduğu için kötü adres oraya hiç        │
   * │ girmemeli. Burası ikinci katman — yama uygulanmamış bir    │
   * │ kurulumda ya da satır başka bir yoldan eklendiğinde        │
   * │ botun iç ağa istek atmasını engelliyor.                    │
   * │                                                              │
   * │ ⚠ AYNI KORUMA MEDYA İNDİRİCİDE ZATEN VAR                   │
   * │   (`src/media/downloader.ts` → `assertSafeUrl`). Push yolu │
   * │   bu korumanın hiçbirini almamıştı.                         │
   * └──────────────────────────────────────────────────────────────┘
   */
  if (!pushUcuGecerli(s.jeton)) {
    /*
     * ⚠ "gecersiz" DURUMU KALICI.
     *   Tekrar denense her seferinde aynı sonucu verirdi;
     *   `gecersiz` satırı kuyruktan düşürüyor.
     */
    return {
      id: s.teslim_id,
      durum: "gecersiz",
      hata: "uc adresi bilinen bir push servisine ait degil",
    };
  }

  const link = derinBaglanti(s.yol, siteTaban);
  const yuk = JSON.stringify({
    baslik: s.baslik,
    govde: s.govde ?? "",
    gorsel: s.gorsel ?? null,
    yol: link,
    haber: s.article_id ?? null,
    gonderi: s.gonderi_id,
    /* yama 312: panel "Sesli bildirim" kapalıysa tarayıcı sessiz gösterir */
    ...(s.ses === false ? { sessiz: true } : {}),
  });

  try {
    await webpush.sendNotification(
      { endpoint: s.jeton, keys: { p256dh: s.p256dh, auth: s.auth_gizli } },
      yuk,
      {
        TTL: 60 * 60 * 12,
        urgency: "high",
        /*
         * ⚠ TEK KONU BAŞLIĞI ÜST ÜSTE BİNDİRİYOR.
         *   Sabit bir `Topic` verilseydi, tarayıcı çevrimdışıyken
         *   biriken bildirimlerin yalnızca SON tanesi gösterilirdi.
         *   Gönderi kimliği her bildirimi ayrı tutuyor.
         */
        topic: undefined,
        timeout: env.push.zamanAsimiMs,
        vapidDetails: { subject: v.subject, publicKey: v.publicKey, privateKey: v.privateKey },
      },
    );
    return { id: s.teslim_id, durum: "gonderildi" };
  } catch (e: unknown) {
    const h = e as WebPushHata;
    const kod = Number(h.statusCode ?? 0);
    const sebep = (h.body ?? h.message ?? "bilinmeyen").slice(0, 300);
    if (!kod) {
      /* Ağ hatası — geçici say */
      return { id: s.teslim_id, durum: "bekliyor", hata: sebep };
    }
    return { id: s.teslim_id, durum: koddanDurum(kod), hata: `${kod}: ${sebep}` };
  }
}

export async function webPushGonder(
  satirlar: KuyrukSatiri[], siteTaban: string,
): Promise<TeslimSonuc[]> {
  if (satirlar.length === 0) return [];
  const bilgi = vapidCoz();
  const v = bilgi.deger;
  if (!v) {
    logger.warn("VAPID yapılandırılmadı, tarayıcı cihazları atlanıyor", {
      adet: satirlar.length,
      ...(bilgi.sorun ? { sorun: bilgi.sorun } : {}),
    });
    return satirlar.map((s) => ({
      id: s.teslim_id, durum: "hata" as const, hata: YAPILANDIRILMADI,
    }));
  }

  const sonuclar: TeslimSonuc[] = [];
  const sira = [...satirlar];
  const isci = async (): Promise<void> => {
    for (;;) {
      const s = sira.shift();
      if (!s) return;
      sonuclar.push(await tekGonder(s, siteTaban, v));
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(env.push.eszaman, sira.length) }, isci),
  );
  return sonuclar;
}
