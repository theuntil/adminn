/**
 * SİTE VE PANEL ADRESİ (YAMA 311)
 *
 * Eskiden SITE_URL ortam değişkeniydi. Artık panelde (Ayarlar › Alan
 * adları; veritabanında mail_settings.site_url / panel_url) ve web sitesi
 * bağlanırken kendi adresini de bildiriyor. Bot bunu bildirim derin
 * bağlantılarında, posta şablonlarında ve web sitesinin ayar paketinde
 * kullanıyor.
 *
 * Değer dakikada bir tazeleniyor (`kb_web_paketi_veri`, yalnız servis);
 * okuma eşzamanlı (son bilinen değer). Veritabanında yoksa eski ortam
 * değişkeni, o da yoksa öntanımlı adres.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { env } from "../config/env.js";
import { log } from "../lib/logger.js";

export interface WebPaketiVeri {
  site_url: string | null;
  panel_url: string | null;
  app_store_id: string | null;
  android_sha256: string | null;
  olay_anahtari: string | null;
  yenileme_sirri: string | null;
  vapid_acik: string | null;
  /** 32 (G-06): amaç başına olay anahtarı (yoksa ortak anahtar) */
  olay_trafik: string | null;
  olay_piyasa: string | null;
  olay_yorum: string | null;
  /** 32 (G-02): IP özetinin biberi (yalnız web sunucusunda kalır) */
  ip_biber: string | null;
  /** 32 (G-01): sitenin içerik güvenlik politikası kipi */
  csp_kip: string | null;
}

const BOS: WebPaketiVeri = {
  site_url: null, panel_url: null, app_store_id: null, android_sha256: null,
  olay_anahtari: null, yenileme_sirri: null, vapid_acik: null,
  olay_trafik: null, olay_piyasa: null, olay_yorum: null, ip_biber: null, csp_kip: null,
};
const TAZELEME_MS = 60_000;
const KOK = /^https:\/\/[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?(:[0-9]{1,5})?$/;

let son: WebPaketiVeri = { ...BOS };
let sonOkuma = 0;
let sb: SupabaseClient | null = null;
let suruyor: Promise<void> | null = null;
let uyarildi = false;

const metin = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);

/** Açılışta bir kez; ardından dakikada bir arka planda */
export function adreslerBagla(istemci: SupabaseClient): void {
  sb = istemci;
}

export async function adresleriTazele(zorla = false): Promise<void> {
  if (!sb) return;
  if (!zorla && Date.now() - sonOkuma < TAZELEME_MS) return;
  if (suruyor) return suruyor;
  suruyor = (async () => {
    try {
      const { data, error } = await sb!.rpc("kb_web_paketi_veri");
      if (error) {
        if (!uyarildi) {
          uyarildi = true;
          log.warn("Site ve panel adresi veritabanından okunamadı (kurulum.sql çalıştırıldı mı?)", { kod: error.code });
        }
        return;
      }
      const d = (data ?? {}) as Record<string, unknown>;
      son = {
        site_url: metin(d.site_url), panel_url: metin(d.panel_url), app_store_id: metin(d.app_store_id),
        android_sha256: metin(d.android_sha256), olay_anahtari: metin(d.olay_anahtari),
        yenileme_sirri: metin(d.yenileme_sirri), vapid_acik: metin(d.vapid_acik),
        olay_trafik: metin(d.olay_trafik), olay_piyasa: metin(d.olay_piyasa), olay_yorum: metin(d.olay_yorum),
        ip_biber: typeof d.ip_biber === "string" && /^[0-9a-f]{64}$/.test(d.ip_biber) ? d.ip_biber : null,
        csp_kip: d.csp_kip === "zorla" ? "zorla" : d.csp_kip === "rapor" ? "rapor" : null,
      };
      sonOkuma = Date.now();
      uyarildi = false;
    } catch {
      /* geçici: son bilinenle devam */
    } finally {
      suruyor = null;
    }
  })();
  return suruyor;
}

/** Sitenin kökü (sondaki / yok). Sırası: panel → eski SITE_URL → öntanım */
export function siteKok(): string {
  void adresleriTazele();
  const db = son.site_url && KOK.test(son.site_url) ? son.site_url : null;
  return (db ?? (env.push.siteUrl || "")).replace(/\/+$/, "");
}

/** Panelin kökü; bilinmiyorsa null */
export function panelKok(): string | null {
  void adresleriTazele();
  return son.panel_url && KOK.test(son.panel_url) ? son.panel_url : null;
}

/** Web paketi için son okunan değerler (taze olması için önce adresleriTazele(true)) */
export function webPaketiVerisi(): WebPaketiVeri {
  return { ...son };
}

/** Yalnız sınavlar için */
export function _adresleriSifirla(v?: Partial<WebPaketiVeri>): void {
  son = { ...BOS, ...(v ?? {}) };
  sonOkuma = v ? Date.now() : 0;
  sb = null;
}
