"use client";
/**
 * Metin içi görsel yükleme (58): görsel tarayıcıda hazırlanır (yön, üst veri, boyut: 1920 ve 960 piksellik iki kopya),
 * haberin klasörüne imzalı adresle yüklenir (yolu sunucu üretir), kaydı sunucu açar (admin_govde_gorsel_ekle).
 * Kayıt açılamazsa yüklenen dosyalar geri silinir (yetki varsa; yoksa haber klasörüyle birlikte silinir).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { gorselHazirla } from "@/lib/gorsel-hazirla";
import { r2Vazgec, r2Yukle } from "@/lib/upload";
import { yuklemeIsi } from "@/lib/yukleme-durumu";
import type { GorselOzellik, MedyaOzellik } from "./dugumler";
import { videoKaresi } from "@/lib/video-kare";
import type { MedyaSinifi } from "@/lib/govde-medya";

export const GOVDE_BOYLARI = [1920, 960] as const;

export async function govdeGorseliYukle(sb: SupabaseClient, dosya: File, makaleId: string): Promise<Partial<GorselOzellik>> {
  /* 66: hazırlık ve kayıt dahil bütün iş yükleme sayılır (yayınla/kaydet bitene dek bekler) */
  return yuklemeIsi(dosya.name, () => govdeGorseliYukleIc(sb, dosya, makaleId));
}

async function govdeGorseliYukleIc(sb: SupabaseClient, dosya: File, makaleId: string): Promise<Partial<GorselOzellik>> {
  const [ana, kucuk] = await gorselHazirla(dosya, GOVDE_BOYLARI);
  if (!ana) throw new Error("Görsel hazırlanamadı");
  const ad = (dosya.name.replace(/\.[^.]+$/, "").slice(0, 60) || "gorsel");
  const yuklenen: string[] = [];
  try {
    const k1 = (await r2Yukle(ana.blob, "haber", `${ad}.${ana.uzanti}`, undefined, makaleId)).key;
    yuklenen.push(k1);
    let k2: string | null = null;
    if (kucuk) {
      /* küçük kopya olmazsa büyükle devam (sitede tek boy) */
      try {
        k2 = (await r2Yukle(kucuk.blob, "haber", `${ad}-k.${kucuk.uzanti}`, undefined, makaleId)).key;
        yuklenen.push(k2);
      } catch {
        k2 = null;
      }
    }
    const { data, error } = await sb.rpc("admin_govde_gorsel_ekle", {
      p: {
        article_id: makaleId, storage_key: k1, kucuk_key: k2, width: ana.w, height: ana.h,
        bytes: ana.blob.size + (kucuk && k2 ? kucuk.blob.size : 0),
      },
    });
    if (error) throw new Error(error.message || "Görsel kaydedilemedi");
    const r = (data ?? {}) as Record<string, unknown>;
    if (typeof r.id !== "string" || typeof r.key !== "string") throw new Error("Görsel kaydedilemedi");
    return {
      id: r.id, key: r.key, kucuk: typeof r.kucuk === "string" ? r.kucuk : null,
      w: Number(r.w) || ana.w, h: Number(r.h) || ana.h,
    };
  } catch (e) {
    for (const k of yuklenen) void r2Vazgec(k);
    throw e;
  }
}

/* ══════════════════════════ 73 · VİDEO, SES, DOSYA ══════════════════════════ */

/** Tarayıcı çözemezse (ör. HEVC .mov) beklenmez: kapaksız ve süresiz devam (74: konu arşivi de kullanır) */
export function zamanAsimi<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((coz) => setTimeout(() => coz(null), ms))]);
}

/** Sesin süresi (saniye); okunamazsa null */
export function sesSuresi(dosya: Blob): Promise<number | null> {
  return new Promise((coz) => {
    const a = document.createElement("audio");
    const adres = URL.createObjectURL(dosya);
    const bitir = (s: number | null) => { URL.revokeObjectURL(adres); coz(s); };
    a.preload = "metadata";
    a.onloadedmetadata = () => bitir(Number.isFinite(a.duration) && a.duration > 0 ? a.duration : null);
    a.onerror = () => bitir(null);
    a.src = adres;
  });
}

/**
 * Metin içi video, ses ya da dosya: dosya haberin klasörüne yüklenir (asıl türüyle; adı türün uzantısıyla), videonun
 * ilk karesi kapak olur (tarayıcıda), süre ve oran okunur; kaydı sunucu açar (admin_govde_medya_ekle). Kayıt
 * açılamazsa yüklenenler geri silinir.
 */
export async function govdeMedyasiYukle(sb: SupabaseClient, dosya: File, sinif: MedyaSinifi, makaleId: string,
  ilerleme?: (yuzde: number) => void): Promise<Partial<MedyaOzellik>> {
  return yuklemeIsi(sinif.ad, () => govdeMedyasiYukleIc(sb, dosya, sinif, makaleId, ilerleme));
}

async function govdeMedyasiYukleIc(sb: SupabaseClient, dosya: File, sinif: MedyaSinifi, makaleId: string,
  ilerleme?: (yuzde: number) => void): Promise<Partial<MedyaOzellik>> {
  /* tarayıcının türü farklı adlıysa (x-m4a, boş) imza ve yükleme asıl türle */
  const govde = dosya.type === sinif.mime ? dosya : new Blob([dosya], { type: sinif.mime });
  const yuklenen: string[] = [];
  try {
    let poster: string | null = null, w: number | null = null, h: number | null = null, sure: number | null = null;
    if (sinif.tur === "video") {
      const kare = await zamanAsimi(videoKaresi(dosya), 15_000).catch(() => null);
      if (kare) {
        sure = Number.isFinite(kare.sure) && kare.sure > 0 ? kare.sure : null;
        if (kare.w > 0 && kare.h > 0) { w = kare.w; h = kare.h; }
        try {
          poster = (await r2Yukle(kare.dosya, "haber", `${sinif.ad.replace(/\.[^.]+$/, "")}-kapak.jpg`, undefined, makaleId)).key;
          yuklenen.push(poster);
        } catch {
          poster = null;    // kapaksız da eklenir (sitede oynatıcı ilk kareyi kendisi gösterir)
        }
      }
    } else if (sinif.tur === "ses") {
      sure = await zamanAsimi(sesSuresi(govde), 10_000).catch(() => null);
    }
    const anahtar = (await r2Yukle(govde, "haber", sinif.ad, ilerleme, makaleId)).key;
    yuklenen.push(anahtar);
    const { data, error } = await sb.rpc("admin_govde_medya_ekle", {
      p: {
        article_id: makaleId, tur: sinif.tur, storage_key: anahtar, poster_key: poster, mime: sinif.mime, bytes: govde.size,
        width: w, height: h, sure_sn: sure != null ? Math.round(sure * 100) / 100 : null, ad: sinif.ad,
      },
    });
    if (error) throw new Error(error.message || "Dosya kaydedilemedi");
    const r = (data ?? {}) as Record<string, unknown>;
    if (typeof r.id !== "string" || typeof r.key !== "string") throw new Error("Dosya kaydedilemedi");
    const sayi = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null);
    return {
      id: r.id, key: r.key, mime: typeof r.mime === "string" ? r.mime : sinif.mime,
      poster: typeof r.poster === "string" ? r.poster : null, ad: typeof r.ad === "string" ? r.ad : sinif.ad,
      boyut: sayi(r.boyut), sure: sayi(r.sure), w: sayi(r.w), h: sayi(r.h),
    };
  } catch (e) {
    for (const k of yuklenen) void r2Vazgec(k);
    throw e;
  }
}
