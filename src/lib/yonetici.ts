import "server-only";

/**
 * SÜREÇ YÖNETİCİSİ İLE KONUŞMA (30m)
 *
 * Supabase bağlantısı ve kasa anahtarı yönetim konteynerinin kalıcı
 * diskinde (/app/veri); onları yalnız süreç yöneticisi (root) okuyup
 * yazıyor. Panel bu değerleri GÖRMÜYOR: kurulum ekranı ve Ayarlar ›
 * Altyapı isteklerini yöneticinin iç ucuna (yalnız 127.0.0.1, açılış
 * başına sır) iletiyor.
 *
 *   KB_KURULUM=1       Supabase bilgisi yok: panel yalnız kurulum ekranını gösterir
 *   KB_YONETICI_URL    http://127.0.0.1:9000
 *   KB_YONETICI_SIRRI  açılış başına sır
 */

export function kurulumKipinde(): boolean {
  return process.env.KB_KURULUM === "1";
}

export class YoneticiHatasi extends Error {
  constructor(ileti: string, readonly durum: number) { super(ileti); }
}

export async function yoneticiIstek<T = Record<string, unknown>>(
  yol: string, govde?: Record<string, unknown>, zaman = 30_000,
): Promise<{ durum: number; veri: T }> {
  const url = process.env.KB_YONETICI_URL?.replace(/\/+$/, "");
  const sir = process.env.KB_YONETICI_SIRRI;
  if (!url || !sir) throw new YoneticiHatasi("Panel süreç yöneticisinin dışında çalışıyor (geliştirme).", 503);
  let r: Response;
  try {
    r = await fetch(`${url}${yol}`, {
      method: govde ? "POST" : "GET",
      headers: { "content-type": "application/json", "x-kb-yonetici": sir },
      body: govde ? JSON.stringify(govde) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(zaman),
    });
  } catch {
    throw new YoneticiHatasi("Süreç yöneticisi yanıt vermedi.", 503);
  }
  const veri = (await r.json().catch(() => ({}))) as T;
  return { durum: r.status, veri };
}
