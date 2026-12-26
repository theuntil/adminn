/**
 * WEB SİTESİNİN AYAR PAKETİ (30m · YAMA 311)
 *
 * Web konteynerinde ortam değişkeni yok. Site, panelden aldığı bağlantı
 * koduyla yönetim konteynerine bağlanıyor ve ayarlarını dakikada bir
 * kimlik API'sinden (iç ağ) çekiyor; kimlik API'si paketi bu köprüden
 * (yalnız 127.0.0.1, açılış başına sır) alıyor.
 *
 * ┌─ İÇERİK ⚠️ ─────────────────────────────────────────────────────┐
 * │ genel  okura da giden değerler (Supabase adresi ve anon anahtarı,│
 * │        site/panel/CDN adresi, VAPID açık anahtarı, uygulama      │
 * │        kimlikleri)                                               │
 * │ gizli  YALNIZ web sunucusunda kalan değerler: R2 (avatar ve      │
 * │        kapak yüklemesi), olay anahtarları (32: amaç başına —     │
 * │        canlı trafik, piyasa geçmişi, yorum kanıtı), IP özetinin  │
 * │        biberi, yenileme sırrı, skor/eczane/piyasa anahtarları.   │
 * │ Servis anahtarı ve kasa anahtarı ASLA pakete girmez.             │
 * └────────────────────────────────────────────────────────────────┘
 */
import { env } from "../config/env.js";
import type { SaglayiciKaydi } from "../saglayici/tipler.js";
import { adresleriTazele, panelKok, siteKok, webPaketiVerisi } from "./adresler.js";
import { altyapiYenile, cdnKok, icerikCoz, r2Coz, vapidCoz } from "./anahtarlar.js";

export interface WebPaketi {
  surum: 1;
  uretildi: string;
  genel: {
    supabaseUrl: string;
    supabaseAnonKey: string;
    siteUrl: string;
    cdnBase: string;
    adminUrl: string | null;
    vapidPublicKey: string | null;
    appStoreId: string | null;
    androidSha256: string[];
    /** 32 (G-01): içerik güvenlik politikası kipi (rapor: yalnız bildirir; zorla: engeller) */
    cspKip: "rapor" | "zorla";
  };
  gizli: {
    r2: { endpoint: string; region: string; bucket: string; accessKeyId: string; secretAccessKey: string } | null;
    izlemeOlayAnahtari: string | null;
    /** 32 (G-06): amaç başına olay anahtarı (ayrı anahtarı olmayan amaçta ortak anahtar) */
    olayAnahtarlari: { trafik: string | null; piyasa: string | null; yorum: string | null };
    /** 32 (G-02): IP özetinin biberi (HMAC) — veritabanıyla aynı */
    ipBiber: string | null;
    yenilemeSirri: string | null;
    skor: { adres: string; anahtar: string } | null;
    eczane: { adres: string; anahtar: string } | null;
    piyasa: { adres: string; anahtar: string } | null;
  };
}

const PARMAK_IZI = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;

/** Piyasalar sağlayıcısı açık ve anahtarlıysa (sitenin yedek doğrudan okuması) */
function piyasaBilgisi(k: SaglayiciKaydi | undefined): { adres: string; anahtar: string } | null {
  if (!k?.etkin || k.tip !== "piyasalar") return null;
  const anahtar = typeof k.sirlar.api_anahtari === "string" ? k.sirlar.api_anahtari.trim() : "";
  if (!anahtar) return null;
  const ham = typeof k.ayar.adres === "string" && k.ayar.adres.trim() ? k.ayar.adres.trim() : "https://piyasa.rovandcloud.com";
  return /^https:\/\//.test(ham) ? { adres: ham.replace(/\/+$/, ""), anahtar } : null;
}

export async function webPaketiOlustur(kayit: (id: string) => SaglayiciKaydi | undefined): Promise<WebPaketi> {
  await Promise.all([adresleriTazele(true), altyapiYenile()]);
  const v = webPaketiVerisi();
  const r2 = r2Coz().deger;
  const vapid = vapidCoz().deger;
  return {
    surum: 1,
    uretildi: new Date().toISOString(),
    genel: {
      supabaseUrl: env.supabase.url,
      supabaseAnonKey: env.supabase.anonKey,
      siteUrl: siteKok(),
      cdnBase: cdnKok(),
      adminUrl: panelKok(),
      /* sitenin abonelik anahtarı botun imzaladığı çiftin açık yarısı olmalı */
      vapidPublicKey: vapid?.publicKey ?? v.vapid_acik ?? null,
      appStoreId: v.app_store_id && /^[0-9]{5,15}$/.test(v.app_store_id) ? v.app_store_id : null,
      androidSha256: (v.android_sha256 ?? "").split(",").map((x) => x.trim()).filter((x) => PARMAK_IZI.test(x)),
      cspKip: v.csp_kip === "zorla" ? "zorla" : "rapor",
    },
    gizli: {
      r2: r2 ? { endpoint: r2.endpoint, region: r2.region, bucket: r2.bucket, accessKeyId: r2.accessKeyId, secretAccessKey: r2.secretAccessKey } : null,
      izlemeOlayAnahtari: v.olay_anahtari,
      olayAnahtarlari: { trafik: v.olay_trafik, piyasa: v.olay_piyasa, yorum: v.olay_yorum },
      ipBiber: v.ip_biber,
      yenilemeSirri: v.yenileme_sirri,
      skor: icerikCoz("skor").deger,
      eczane: icerikCoz("eczane").deger,
      piyasa: piyasaBilgisi(kayit("piyasalar")),
    },
  };
}
