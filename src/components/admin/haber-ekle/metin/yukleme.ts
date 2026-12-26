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
import type { GorselOzellik } from "./dugumler";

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
