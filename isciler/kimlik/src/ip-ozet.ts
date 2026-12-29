import { createHash, createHmac } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * IP ÖZETİ — BİBERLİ (32 · G-02)
 *
 * Eskiden `sha256(ip)`: IPv4 uzayı küçük olduğundan özet dakikalar içinde geri çözülebiliyordu. Artık
 * HMAC-SHA256(biber, ip) — veritabanının `ip_ozetle()` ve sitenin `lib/ip-ozet.ts`'i ile AYNI tanım (ilk 32
 * onaltılık). Biber yalnız veritabanında, servis rolüne açık `kb_ip_biber_al()` ile alınır (10 dk önbellek).
 * Biber alınamazsa (eski veritabanı) eski biçim kullanılır; geçiş başlığı (x-kb-ip-eski) eski biçimli
 * yasakların eşleşmesini sürdürür.
 */
const TAZE_MS = 10 * 60_000;
let biber: string | null = null;
let alindi = 0;
let suren: Promise<void> | null = null;

async function tazele(sb: SupabaseClient): Promise<void> {
  try {
    const { data, error } = await sb.rpc("kb_ip_biber_al");
    if (!error && typeof data === "string" && /^[0-9a-f]{64}$/.test(data)) biber = data;
  } catch {
    /* son bilinen biber kalır */
  }
  alindi = Date.now();
}

export function eskiOzet(ip: string): string {
  return createHash("sha256").update(ip.trim()).digest("hex").slice(0, 32);
}

export function hmacOzet(ip: string, b: string): string {
  return createHmac("sha256", b).update(ip.trim()).digest("hex").slice(0, 32);
}

export async function ipOzeti(sb: SupabaseClient, ip: string): Promise<{ ozet: string; eski: string }> {
  if (!alindi || Date.now() - alindi > TAZE_MS) {
    suren ??= tazele(sb).finally(() => { suren = null; });
    if (!alindi) await suren;
  }
  const eski = eskiOzet(ip);
  return { ozet: biber ? hmacOzet(ip, biber) : eski, eski };
}

/** Sınavlar için */
export function _biberSifirla(): void { biber = null; alindi = 0; suren = null; }
