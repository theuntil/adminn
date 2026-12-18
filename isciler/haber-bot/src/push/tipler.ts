/* ══════════════════════════════════════════════════════════════
   GÖNDERİM TİPLERİ — üç protokolün ortak dili
   ══════════════════════════════════════════════════════════════ */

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
}

/** yama 312: panelin bildirim sesi ayarı (okunamazsa sesli — eski davranış) */
export async function sesAyari(sb: { rpc: (ad: string) => PromiseLike<{ data: unknown; error: unknown }> }): Promise<boolean> {
  try {
    const { data, error } = await sb.rpc("bildirim_ayarlari");
    if (error || !data || typeof data !== "object") return true;
    return (data as Record<string, unknown>).ses !== false;
  } catch { return true; }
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
