"use client";
/**
 * 74 — KONU ARŞİVİNE YÜKLEME: haber medyasıyla aynı hat.
 *   · Görsel tarayıcıda hazırlanır (yön, üst veri, en uzun kenar 1920 px ve 480 px küçük kopya; GIF olduğu gibi).
 *   · Videonun ilk karesi kapak olur (960 px), süresi ve oranı okunur; sesin süresi okunur.
 *   · 75: belge (PDF, metin, Office, ZIP) olduğu gibi yüklenir ve depodan "indirilir"; PDF'in ilk sayfası ve metnin ilk
 *     satırları önizleme görseli olur (lib/belge-onizleme.ts; üretilemezse önizlemesiz).
 *   · Dosyalar konunun klasörüne (konu/<konu>/…) imzalı adresle yüklenir; kaydı veritabanı açar (admin_konu_medya_ekle:
 *     tür, uzantı, boyut, klasör). Kayıt açılamazsa yüklenenler geri silinir.
 * Avatar ve kapak da aynı klasöre (avatar 640 px, kapak 1920 px); bağlamayı admin_konu_kaydet yapar.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

import { zamanAsimi, sesSuresi } from "@/components/admin/haber-ekle/metin/yukleme";
import { metinOnizlemesi, pdfOnizlemesi, type BelgeOnizlemesi } from "@/lib/belge-onizleme";
import { gorselHazirla } from "@/lib/gorsel-hazirla";
import { belgeTuru, medyaOku, type KonuDosyaSinifi, type KonuMedyasi } from "@/lib/konu";
import { r2Vazgec, r2Yukle } from "@/lib/upload";
import { yuklemeIsi } from "@/lib/yukleme-durumu";
import { videoKaresi } from "@/lib/video-kare";

export const KONU_BOYLARI = [1920, 480] as const;

const taban = (ad: string) => ad.replace(/\.[^.]+$/, "").slice(0, 60) || "dosya";

export async function konuDosyasiYukle(sb: SupabaseClient, dosya: File, sinif: KonuDosyaSinifi, konuId: string,
  ilerleme?: (yuzde: number) => void): Promise<KonuMedyasi> {
  return yuklemeIsi(sinif.ad, () => yukleIc(sb, dosya, sinif, konuId, ilerleme));
}

async function yukleIc(sb: SupabaseClient, dosya: File, sinif: KonuDosyaSinifi, konuId: string,
  ilerleme?: (yuzde: number) => void): Promise<KonuMedyasi> {
  const yuklenen: string[] = [];
  const ad = taban(sinif.ad);
  try {
    let anahtar: string;
    let kucuk: string | null = null;
    let mime = sinif.mime;
    let bayt = dosya.size;
    let w: number | null = null, h: number | null = null, sure: number | null = null;
    if (sinif.tur === "gorsel") {
      const [ana, kck] = await gorselHazirla(dosya, KONU_BOYLARI);
      if (!ana) throw new Error("Görsel hazırlanamadı");
      anahtar = (await r2Yukle(ana.blob, "konu", `${ad}.${ana.uzanti}`, ilerleme, konuId)).key;
      yuklenen.push(anahtar);
      if (kck) {
        /* küçük kopya olmazsa büyükle devam (sitede tek boy) */
        try {
          kucuk = (await r2Yukle(kck.blob, "konu", `${ad}-k.${kck.uzanti}`, undefined, konuId)).key;
          yuklenen.push(kucuk);
        } catch {
          kucuk = null;
        }
      }
      mime = ana.tur;
      bayt = ana.blob.size;
      w = ana.w;
      h = ana.h;
    } else if (sinif.tur === "belge") {
      /* belge: önce dosya (indirilir), sonra önizlemesi — önizleme olmazsa belge yine eklenir */
      const govde = dosya.type === sinif.mime ? dosya : new Blob([dosya], { type: sinif.mime });
      anahtar = (await r2Yukle(govde, "konu", sinif.ad, ilerleme, konuId)).key;
      yuklenen.push(anahtar);
      bayt = govde.size;
      const bt = belgeTuru(sinif.mime, sinif.ad);
      let on: BelgeOnizlemesi | null = null;
      try {
        on = bt === "pdf" ? await zamanAsimi(pdfOnizlemesi(govde), 20_000)
          : bt === "metin" || bt === "tablo" ? await zamanAsimi(metinOnizlemesi(govde, bt === "tablo"), 8_000) : null;
      } catch (e) {
        /* önizlemesiz devam; neden geliştirici konsolunda (bozuk/şifreli PDF, tarayıcı kısıtı) */
        console.warn("Belge önizlemesi üretilemedi:", e instanceof Error ? `${e.name}: ${e.message}` : String(e));
        on = null;
      }
      if (on) {
        try {
          kucuk = (await r2Yukle(on.blob, "konu", `${ad}-onizleme.${on.blob.type === "image/webp" ? "webp" : "jpg"}`, undefined, konuId)).key;
          yuklenen.push(kucuk);
        } catch {
          kucuk = null;
        }
      }
    } else {
      /* tarayıcının türü farklı adlıysa (x-m4a, boş) imza ve yükleme asıl türle */
      const govde = dosya.type === sinif.mime ? dosya : new Blob([dosya], { type: sinif.mime });
      if (sinif.tur === "video") {
        const kare = await zamanAsimi(videoKaresi(dosya), 15_000).catch(() => null);
        if (kare) {
          sure = Number.isFinite(kare.sure) && kare.sure > 0 ? kare.sure : null;
          if (kare.w > 0 && kare.h > 0) { w = kare.w; h = kare.h; }
          try {
            const [poster] = await gorselHazirla(kare.dosya, [960]);
            if (poster) {
              kucuk = (await r2Yukle(poster.blob, "konu", `${ad}-kapak.${poster.uzanti}`, undefined, konuId)).key;
              yuklenen.push(kucuk);
            }
          } catch {
            kucuk = null; // kapaksız da eklenir (sitede oynatıcı ilk kareyi kendisi gösterir)
          }
        }
      } else {
        sure = await zamanAsimi(sesSuresi(govde), 10_000).catch(() => null);
      }
      anahtar = (await r2Yukle(govde, "konu", sinif.ad, ilerleme, konuId)).key;
      yuklenen.push(anahtar);
      bayt = govde.size;
    }
    const { data, error } = await sb.rpc("admin_konu_medya_ekle", {
      p: {
        konu_id: konuId, tur: sinif.tur, storage_key: anahtar, kucuk_key: kucuk, mime_type: mime, bytes: bayt,
        width: w, height: h, sure_sn: sure !== null ? Math.round(sure * 100) / 100 : null, file_name: sinif.ad,
      },
    });
    if (error) throw new Error(error.message || "Dosya kaydedilemedi");
    const m = medyaOku(data);
    if (!m) throw new Error("Dosya kaydedilemedi");
    return m;
  } catch (e) {
    for (const k of yuklenen) void r2Vazgec(k);
    throw e;
  }
}

/**
 * Avatar ya da kapak: konunun klasörüne yüklenir, anahtar döner (bağlamayı çağıran yapar). 75: görsel önceden
 * KIRPILMIŞTIR (ortak/GorselKirpma — avatar 512×512, kapak 1500×500); yeni konu akışında kırpılan görsel konu açılınca
 * buradan yüklenir.
 */
export async function konuGorseliYukle(gorsel: Blob, konuId: string, tur: "avatar" | "kapak"): Promise<string> {
  const uzanti = gorsel.type === "image/webp" ? "webp" : gorsel.type === "image/png" ? "png" : "jpg";
  return yuklemeIsi(tur === "avatar" ? "Avatar" : "Kapak", async () => (await r2Yukle(gorsel, "konu", `${tur}.${uzanti}`, undefined, konuId)).key);
}
