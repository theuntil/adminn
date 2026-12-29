/* ══════════════════════════════════════════════════════════════
   GÖNDERİM TİPLERİ — üç protokolün ortak dili
   ══════════════════════════════════════════════════════════════ */
import type { SupabaseClient } from "@supabase/supabase-js";
import { cdnAdresi } from "../media/cdn.js";

/** `bildirim_kuyruk_al` bir satırı böyle veriyor */
export interface KuyrukSatiri {
  teslim_id: number;
  saglayici: "fcm" | "webpush" | "expo";
  jeton: string;
  p256dh: string | null;
  auth_gizli: string | null;
  platform: "ios" | "android" | "web";
  locale: string | null;
  baslik: string;
  govde: string | null;
  yol: string | null;
  gorsel: string | null;
  article_id: string | null;
  gonderi_id: string;
  /** yama 312: panel › Bildirimler › "Sesli bildirim" (yoksa sesli) */
  ses?: boolean;
  /** 52: web bildiriminin simgesi — Mobil uygulama › Web tanıtımı'ndaki uygulama simgesi (yoksa sw.js'teki öntanımlı) */
  ikon?: string | null;
  /** 78: kişisel bildirim (okurun kutusunda satırı var). Uygulama genel bildirimi cihazda, kişiseli kutudan gösterir. */
  kisisel?: boolean;
}

/** yama 312: panelin bildirim sesi ayarı (okunamazsa sesli — eski davranış) */
export async function sesAyari(sb: { rpc: (ad: string) => PromiseLike<{ data: unknown; error: unknown }> }): Promise<boolean> {
  try {
    const { data, error } = await sb.rpc("bildirim_ayarlari");
    if (error || !data || typeof data !== "object") return true;
    return (data as Record<string, unknown>).ses !== false;
  } catch { return true; }
}

/** 52: uygulama simgesinin herkese açık adresi; anahtar ya da geçerli CDN kökü yoksa null */
export function simgeAdresiYap(cdnBase: string, anahtar: unknown): string | null {
  const k = typeof anahtar === "string" ? anahtar.trim().replace(/^\/+/, "") : "";
  const kok = String(cdnBase ?? "").trim();
  if (!k || k.split("/").some((b) => b === ".." || b === ".") || !/^https?:\/\/[^/\s]+/i.test(kok)) return null;
  return cdnAdresi(kok, k);
}

/**
 * 52: uygulama simgesi (site_settings.app_icon_key) → web bildiriminin simgesi.
 * Tur başına bir kez okunur; okunamazsa null (bildirim sitenin öntanımlı simgesiyle gider, gönderim durmaz).
 */
export async function uygulamaSimgesi(sb: Pick<SupabaseClient, "from">, cdnBase: string): Promise<string | null> {
  try {
    const { data, error } = await sb.from("site_settings").select("app_icon_key").maybeSingle();
    if (error || !data) return null;
    return simgeAdresiYap(cdnBase, (data as Record<string, unknown>).app_icon_key);
  } catch {
    return null;
  }
}

/** Web push gövdesi (web `public/sw.js` okur); simge yalnız varsa eklenir */
export function webPushYuku(s: KuyrukSatiri, link: string): string {
  return JSON.stringify({
    baslik: s.baslik,
    govde: s.govde ?? "",
    gorsel: s.gorsel ?? null,
    yol: link,
    haber: s.article_id ?? null,
    gonderi: s.gonderi_id,
    /* 52: Mobil uygulama › Web tanıtımı'ndaki uygulama simgesi */
    ...(s.ikon ? { ikon: s.ikon } : {}),
    /* yama 312: panel "Sesli bildirim" kapalıysa tarayıcı sessiz gösterir */
    ...(s.ses === false ? { sessiz: true } : {}),
  });
}

/**
 * Bir cihaz için gönderim sonucu.
 *
 * ┌─ DÖRT SONUÇ, ÜÇÜ KALICI ⚠️ ────────────────────────────────┐
 * │ gonderildi → bitti                                          │
 * │ gecersiz   → jeton ölü, cihaz kapatılıyor (tekrar yok)     │
 * │ hata       → kalıcı hata, bu cihaz için vazgeçildi         │
 * │ bekliyor   → GEÇİCİ hata; satır kuyruğa geri konuyor       │
 * │                                                              │
 * │ Dördüncüsü olmasaydı 429 ya da 503 alan her cihaz "hata"   │
 * │ yazılıp bir daha denenmeyecekti: Google bir dakika         │
 * │ nefeslenmek istediği için okur bildirimi hiç almayacaktı.   │
 * └──────────────────────────────────────────────────────────────┘
 */
export type TeslimDurum = "gonderildi" | "gecersiz" | "hata" | "bekliyor";

export interface TeslimSonuc {
  id: number;
  durum: TeslimDurum;
  hata?: string;
}

/** Protokol kapalıysa (anahtar yok) bu sebeple işaretleniyor */
export const YAPILANDIRILMADI = "saglayici_yapilandirilmadi";

/**
 * HTTP durum kodundan teslim durumu.
 *
 * ⚠ 401 VE 403 CİHAZI KAPATMIYOR.
 *   Bunlar bizim yapılandırma hatamız (yanlış anahtar, süresi
 *   geçmiş servis hesabı). Cihazı suçlayıp kapatmak, anahtar
 *   düzeltildiğinde okurların geri gelmemesi demekti.
 */
export function koddanDurum(kod: number): TeslimDurum {
  if (kod >= 200 && kod < 300) return "gonderildi";
  if (kod === 404 || kod === 410) return "gecersiz";
  if (kod === 429 || kod >= 500) return "bekliyor";
  return "hata";
}

/** Bildirime tıklandığında açılacak tam adres */
export function derinBaglanti(yol: string | null, taban: string): string {
  if (!yol) return taban;
  if (/^https?:\/\//i.test(yol)) return yol;
  return `${taban.replace(/\/+$/, "")}/${yol.replace(/^\/+/, "")}`;
}
