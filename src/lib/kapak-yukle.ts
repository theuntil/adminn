"use client";
/**
 * KATEGORİ KAPAĞI YÜKLEME (64)
 *
 * Kapak iki adımda kategoriye bağlanır:
 *   1. dosya R2'ye `kapak/` altına yüklenir ve kapak kataloğuna yazılır (`kapak_gorsel_ekle`);
 *   2. kategori kaydedilince `admin_category_cover_set` anahtarı kataloğa bakarak bağlar.
 *
 * ⚠ Katalogda olmayan anahtar bağlanmaz ("Görsel bulunamadı — yükleme tamamlanmamış olabilir", P0002):
 *   kategori 404 veren bir görsele işaret etmesin diye. Panel birinci adımın ikinci yarısını atlıyordu —
 *   dosya R2'deydi ama katalogda olmadığı için kapak hiçbir yoldan (yükleme ya da hazır kapak) bağlanamıyordu.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

import { r2Vazgec, r2Yukle, type YuklemeSonuc } from "@/lib/upload";
import { yuklemeIsi } from "@/lib/yukleme-durumu";

/** Veritabanının kabul ettiği türler (kapak_gorsel_ekle); SVG ve GIF yok */
export const KAPAK_TURLERI: readonly string[] = ["image/jpeg", "image/png", "image/webp", "image/avif"];
/** kapak_gorsel_ekle ve yükleme imzası (lib/r2.ts › SINIR.kapak) ile aynı */
export const KAPAK_EN_BUYUK = 10 * 1024 * 1024;

/** Yüklemeden önce denetim: tür ve boyut (sunucu ikisini yeniden denetler) */
export function kapakHatasi(d: { type: string; size: number }): string | null {
  if (!KAPAK_TURLERI.includes(d.type)) return "Kapak JPG, PNG, WEBP ya da AVIF olmalı";
  if (!(d.size > 0)) return "Dosya boş";
  if (d.size > KAPAK_EN_BUYUK) return "Kapak 10 MB'ı geçemez";
  return null;
}

/** Kataloğa yazılacak dosya adı: yolsuz, en çok 200 karakter */
export function kapakDosyaAdi(ad: string): string {
  const yalin = (ad.split(/[\\/]/).pop() ?? "").trim();
  return (yalin || "kapak").slice(0, 200);
}

async function boyutOku(d: Blob): Promise<{ w: number | null; h: number | null }> {
  if (typeof createImageBitmap !== "function") return { w: null, h: null };
  try {
    const bm = await createImageBitmap(d);
    const r = { w: bm.width || null, h: bm.height || null };
    bm.close?.();
    return r;
  } catch {
    return { w: null, h: null };
  }
}

/**
 * Kapağı yükler ve kataloğa yazar; dönen anahtar kategori kaydedilince bağlanabilir.
 * Katalog yazılamazsa yüklenen dosya geri alınır (R2'de sahipsiz dosya kalmaz) ve hata fırlatılır.
 */
export async function kategoriKapagiYukle(sb: SupabaseClient, dosya: Blob, ad: string): Promise<YuklemeSonuc> {
  const hata = kapakHatasi(dosya);
  if (hata) throw new Error(hata);
  const adi = kapakDosyaAdi(ad);
  /* 66: kataloğa yazılana dek yükleme sürüyor sayılır (kaydet düğmesi kataloğa yazılmamış anahtarla çalışmasın) */
  return yuklemeIsi(adi, async () => {
    const { w, h } = await boyutOku(dosya);
    const y = await r2Yukle(dosya, "kapak", adi);
    const { error } = await sb.rpc("kapak_gorsel_ekle", {
      p_key: y.key, p_name: adi, p_mime: dosya.type, p_bytes: dosya.size, p_width: w, p_height: h,
    });
    if (error) {
      void r2Vazgec(y.key);
      throw error;
    }
    return y;
  });
}
