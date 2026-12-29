import { env } from "../config/env.js";
import { log } from "../lib/logger.js";
import { erisimJetonu } from "./jeton.js";
import { cdnKok, fcmCoz, type FcmBilgi } from "../altyapi/anahtarlar.js";
import {
  type KuyrukSatiri, type TeslimSonuc, type TeslimDurum,
  YAPILANDIRILMADI, koddanDurum, derinBaglanti,
} from "./tipler.js";

const logger = log.child({ modul: "push-fcm" });

/* ══════════════════════════════════════════════════════════════
   FCM HTTP v1 — Android ve iOS

   ┌─ v1'DE YIĞIN GÖNDERİM YOK ⚠️ ──────────────────────────────┐
   │ Eski "legacy" uçta tek istekte 1000 jeton gönderilebiliyor │
   │ ve o uç 2024'te kapandı. v1'de her cihaz için bir istek    │
   │ var; Firebase SDK'sının `sendEach`i de aynı şeyi yapıyor,  │
   │ yalnızca içeride döngü kuruyor. Bu yüzden eşzamanlılık     │
   │ sınırı burada: sınırsız `Promise.all`, 400 cihazlık bir    │
   │ gönderimde 400 açık bağlantı ve kaçınılmaz 429 demekti.    │
   └──────────────────────────────────────────────────────────────┘

   ┌─ iOS SESSİZ KALIYORDU ⚠️ ──────────────────────────────────┐
   │ Yalnızca `notification` gönderildiğinde APNs bildirimi     │
   │ gösteriyor ama uygulama kapalıyken ses çalmıyor ve rozet   │
   │ güncellenmiyordu. `apns.payload.aps` bloğu şart.           │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */

/** yama 287: bilgi panelde (Sağlayıcılar › Altyapı) ya da eski ortam değişkenlerinde */
export function fcmAcikMi(): boolean {
  return fcmCoz().deger !== null;
}

/** FCM'in hata gövdesinden anlamlı bir durum çıkarıyor */
function hatadanDurum(
  kod: number, govde: string,
): { durum: TeslimDurum; sebep: string; jetonDisi: boolean } {
  let sebep = `HTTP ${kod}`;
  let ayrinti = "";
  let mesaj = "";
  try {
    const j = JSON.parse(govde) as {
      error?: { status?: string; message?: string; details?: { errorCode?: string }[] };
    };
    ayrinti = j.error?.details?.find((d) => d.errorCode)?.errorCode
      ?? j.error?.status ?? "";
    mesaj = j.error?.message ?? "";
    sebep = [ayrinti, mesaj].filter(Boolean).join(": ") || sebep;
  } catch { /* JSON değilse kod yeter */ }

  /*
   * ⚠ "UNREGISTERED" CİHAZIN SİLİNDİĞİ ANLAMINA GELİYOR.
   *   Uygulama kaldırılmış ya da jeton yenilenmiş. Durum kodu
   *   404 geliyor ama 400 + INVALID_ARGUMENT olarak da
   *   gelebiliyor; ikisini de yakalamak gerekiyor, yoksa ölü
   *   jetonlar kuyrukta sonsuza kadar dönüyor.
   */
  /*
   * ⚠ INVALID_ARGUMENT HER ZAMAN ÖLÜ JETON DEĞİL.
   *   Aynı kod, yükteki bir alan bozukken de geliyor (ör. görsel
   *   adresi çıplak anahtar: "media/x/card.avif"). Eskiden hepsi
   *   "gecersiz" sayılıyordu: tek bozuk kapak, o bildirimin gittiği
   *   bütün cihazları kalıcı kapatıyordu. Artık yalnızca mesaj
   *   jetondan söz ediyorsa cihaz kapanıyor; değilse "hata" ve
   *   çağıran görselsiz bir kez daha deniyor.
   */
  const jetonla = /registration token|not a valid FCM|message\.token/i.test(mesaj);
  if (ayrinti === "UNREGISTERED" || (ayrinti === "INVALID_ARGUMENT" && jetonla)
      || (!ayrinti && /registration token|not a valid FCM/i.test(sebep))) {
    return { durum: "gecersiz", sebep, jetonDisi: false };
  }
  if (ayrinti === "INVALID_ARGUMENT") {
    return { durum: "hata", sebep, jetonDisi: true };
  }
  if (ayrinti === "QUOTA_EXCEEDED" || ayrinti === "UNAVAILABLE"
      || ayrinti === "INTERNAL") {
    return { durum: "bekliyor", sebep, jetonDisi: false };
  }
  return { durum: koddanDurum(kod), sebep, jetonDisi: false };
}

/*
 * ┌─ GÖRSEL ADRESİ TAM OLMALI ⚠️ ───────────────────────────────┐
 * │ Veritabanında kapak çoğunlukla ANAHTAR olarak duruyor       │
 * │ ("media/…/card.avif", eski kayıtlarda `cover_url` da çıplak │
 * │ anahtar). FCM ve iOS uzantısı yalnızca tam https adresi    │
 * │ indirebiliyor: anahtar CDN köküyle birleştiriliyor, http ya │
 * │ da tanınmayan biçim hiç gönderilmiyor (bildirim görselsiz). │
 * └──────────────────────────────────────────────────────────────┘
 */
export function gorselAdresi(ham: string | null | undefined): string | null {
  const g = (ham ?? "").trim();
  if (!g) return null;
  if (/^https:\/\//i.test(g)) return g;
  if (/^[a-z][a-z0-9+.-]*:/i.test(g)) return null; // http:, data:, …
  const kok = cdnKok().replace(/\/+$/, "");
  if (!/^https:\/\//i.test(kok)) return null;
  return `${kok}/${g.replace(/^\/+/, "")}`;
}

export function govdeOlustur(s: KuyrukSatiri, siteTaban: string, gorselli = true): unknown {
  const link = derinBaglanti(s.yol, siteTaban);
  const gorsel = gorselli ? gorselAdresi(s.gorsel) : null;
  /*
   * ⚠ DATA ALANININ HER DEĞERİ METİN OLMAK ZORUNDA.
   *   Sayı ya da null gönderildiğinde FCM isteği tümden
   *   reddediyor ("Invalid value at 'message.data'"). Boş
   *   olanlar hiç eklenmiyor.
   */
  const data: Record<string, string> = { yol: link };
  if (s.article_id) data.haber = s.article_id;
  if (s.gonderi_id) data.gonderi = s.gonderi_id;
  if (s.kisisel) data.kisisel = "1";

  return {
    message: {
      token: s.jeton,
      notification: {
        title: s.baslik,
        body: s.govde ?? "",
        ...(gorsel ? { image: gorsel } : {}),
      },
      data,
      android: {
        priority: "HIGH",
        notification: {
          /* yama 312: sessizde sessiz kanal (uygulama kurar) */
          channel_id: s.ses === false ? "haberler_sessiz" : "haberler",
          /* 78: uygulama kapalıyken gelen bildirimin yükü Android'de okunamıyor; uygulama öne gelince çekmecedekini
             bu etiketten tanıyıp zile ve listeye işler (genel) ya da hesabın kutusuna bırakır (kişisel). */
          tag: s.kisisel ? `kisisel~${s.teslim_id}` : `genel~${s.gonderi_id ?? s.teslim_id}~${s.article_id ?? ""}`,
          /*
           * ⚠ `click_action` YOK (yama 276 · O8).
           *   "BILDIRIM_TIK" yazıyordu; Android bu eylemi karşılayan
           *   bir etkinlik arıyor. Expo uygulamasının bildiriminde
           *   böyle bir intent-filter yok: uygulama arka plandayken
           *   bildirime dokununca HİÇBİR ŞEY açılmıyordu. Alan
           *   olmayınca Android uygulamanın ana etkinliğini açıyor ve
           *   `data.yol` RN Firebase'in açılış olayına ulaşıyor.
           */
          ...(gorsel ? { image: gorsel } : {}),
        },
      },
      apns: {
        headers: { "apns-priority": "10", "apns-push-type": "alert" },
        payload: {
          aps: {
            alert: { title: s.baslik, body: s.govde ?? "" },
            ...(s.ses === false ? {} : { sound: "default" }),
            "mutable-content": gorsel ? 1 : 0,
            "thread-id": "haberler",
          },
        },
        ...(gorsel ? { fcm_options: { image: gorsel } } : {}),
      },
      webpush: {
        /* Web cihazları VAPID ile gidiyor; yine de tutarlı olsun */
        fcm_options: { link },
      },
    },
  };
}

async function tekGonder(
  s: KuyrukSatiri, jeton: string, siteTaban: string, b: FcmBilgi, gorselli = true,
): Promise<TeslimSonuc> {
  const { projectId, baseUrl } = b;
  const kontrol = new AbortController();
  const zaman = setTimeout(() => kontrol.abort(), env.push.zamanAsimiMs);
  try {
    const cevap = await fetch(
      `${baseUrl}/v1/projects/${projectId}/messages:send`,
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${jeton}`,
          "content-type": "application/json",
        },
        body: JSON.stringify(govdeOlustur(s, siteTaban, gorselli)),
        signal: kontrol.signal,
      },
    );

    if (cevap.ok) {
      /* Gövde okunmazsa bağlantı açık kalıyor */
      await cevap.text();
      return { id: s.teslim_id, durum: "gonderildi" };
    }
    const { durum, sebep, jetonDisi } = hatadanDurum(cevap.status, await cevap.text());
    if (jetonDisi && gorselli && gorselAdresi(s.gorsel)) {
      logger.warn("FCM görselli yükü reddetti, görselsiz deneniyor", {
        teslim: s.teslim_id, gorsel: gorselAdresi(s.gorsel), sebep,
      });
      clearTimeout(zaman);
      return tekGonder(s, jeton, siteTaban, b, false);
    }
    return { id: s.teslim_id, durum, hata: sebep };
  } catch (e: unknown) {
    /*
     * ⚠ ZAMAN AŞIMI GEÇİCİ SAYILIYOR.
     *   Ağ koptuğunda cihazı "hata" yazıp vazgeçmek, tek bir
     *   kesintide o turdaki tüm okurları kaybetmek olurdu.
     */
    const ad = e instanceof Error ? e.name : "";
    const mesaj = e instanceof Error ? e.message : String(e);
    return {
      id: s.teslim_id,
      durum: "bekliyor",
      hata: ad === "AbortError" ? "zaman asimi" : mesaj,
    };
  } finally {
    clearTimeout(zaman);
  }
}

/** Bir grup FCM cihazına gönderir; eşzamanlılık sınırına uyar */
export async function fcmGonder(
  satirlar: KuyrukSatiri[], siteTaban: string,
): Promise<TeslimSonuc[]> {
  if (satirlar.length === 0) return [];
  const bilgi = fcmCoz();
  const b = bilgi.deger;
  if (!b) {
    logger.warn("FCM yapılandırılmadı, cihazlar atlanıyor", {
      adet: satirlar.length,
      ...(bilgi.sorun ? { sorun: bilgi.sorun } : {}),
    });
    return satirlar.map((s) => ({
      id: s.teslim_id, durum: "hata" as const, hata: YAPILANDIRILMADI,
    }));
  }

  let jeton: string;
  try {
    jeton = await erisimJetonu(b, bilgi.izi);
  } catch (e: unknown) {
    /*
     * ⚠ JETON ALINAMAZSA HEPSİ BEKLEMEDE KALIYOR.
     *   Google'ın OAuth ucu bir dakika erişilemez olduğunda
     *   tüm turu "hata" yazmak, o turdaki bildirimleri kalıcı
     *   olarak kaybetmek olurdu.
     */
    const mesaj = e instanceof Error ? e.message : String(e);
    logger.error("FCM jetonu alınamadı", { hata: mesaj });
    return satirlar.map((s) => ({
      id: s.teslim_id, durum: "bekliyor" as const, hata: mesaj,
    }));
  }

  const sonuclar: TeslimSonuc[] = [];
  const sira = [...satirlar];
  const isci = async (): Promise<void> => {
    for (;;) {
      const s = sira.shift();
      if (!s) return;
      sonuclar.push(await tekGonder(s, jeton, siteTaban, b));
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(env.push.eszaman, sira.length) }, isci),
  );
  return sonuclar;
}
