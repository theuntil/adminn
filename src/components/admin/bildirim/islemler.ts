/**
 * Kişisel bildirim kutusu — panel uçları (yama 313).
 *
 * Site ve uygulamayla AYNI veritabanı uçları; panel yalnız kendi
 * kutusunu okur (auth.uid). Ekip türleri (onay bekleyen, şikâyet,
 * servis hatası…) veritabanında üretiliyor, burada yalnız okunuyor.
 *
 * ┌─ CANLI ⚠️ ─────────────────────────────────────────────────────┐
 * │ `bildirim_sinyal` tablosunda kişi başına bir sayaç var (içerik │
 * │ taşımaz, kişi yalnız kendi satırını görür). Realtime açıksa    │
 * │ değişince zil yeniden okur; açık değilse ya da bağlantı        │
 * │ koparsa 30 sn yoklama ve sekmeye dönüş yeterli.                │
 * └──────────────────────────────────────────────────────────────┘
 */
import type { RealtimeChannel, SupabaseClient } from "@supabase/supabase-js";

import { hataMetni } from "@/lib/hata";
import { listeyiOku, tercihleriOku, type KutuListesi, type Tercihler } from "@/lib/bildirim-kutu";

export interface TurAyari {
  kod: string;
  ad: string;
  aciklama: string | null;
  olasi_roller: string[];
  roller: string[];
  uygulama: boolean;
  push: boolean;
  eposta: boolean;
  eposta_varsayilan: boolean;
  eposta_ozel: boolean;
  kapatilamaz: boolean;
  panel: boolean;
  sira: number;
  son7: number;
}

/** Kutu değişti (okundu, silindi) — zil ve sayfa birbirini yeniler */
export const KUTU_OLAYI = "kb-kutu-degisti";
export function kutuDegisti(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(KUTU_OLAYI));
}

async function cagir<T>(sb: SupabaseClient, ad: string, arg?: Record<string, unknown>): Promise<T> {
  const { data, error } = await sb.rpc(ad, arg ?? {});
  if (error) throw new Error(hataMetni(error));
  return data as T;
}

export async function kutuListesi(sb: SupabaseClient, p: { limit?: number; once?: string | null; okunmamis?: boolean; tur?: string | null }): Promise<KutuListesi> {
  const arg: Record<string, unknown> = { limit: p.limit ?? 20, dil: "tr" };
  if (p.once) arg.once = p.once;
  if (p.okunmamis) arg.okunmamis = true;
  if (p.tur) arg.tur = p.tur;
  return listeyiOku(await cagir<unknown>(sb, "bildirimlerim", { p: arg }));
}

export async function okunmamisSayisi(sb: SupabaseClient): Promise<number> {
  const n = await cagir<number | string | null>(sb, "bildirim_okunmamis_sayi");
  return Number(n ?? 0) || 0;
}

export async function okunduSay(sb: SupabaseClient, kimlikler: string[] | null): Promise<number> {
  const n = await cagir<number | null>(sb, "bildirim_okundu", { p_ids: kimlikler && kimlikler.length ? kimlikler : null });
  kutuDegisti();
  return Number(n ?? 0) || 0;
}

export async function bildirimSil(sb: SupabaseClient, kimlik: string): Promise<boolean> {
  const ok = await cagir<boolean>(sb, "bildirim_sil", { p_id: kimlik });
  kutuDegisti();
  return !!ok;
}

export async function tercihleriGetir(sb: SupabaseClient): Promise<Tercihler | null> {
  return tercihleriOku(await cagir<unknown>(sb, "bildirim_tercihlerim"));
}

export async function tercihKaydet(sb: SupabaseClient, p: Record<string, unknown>): Promise<Tercihler | null> {
  return tercihleriOku(await cagir<unknown>(sb, "bildirim_tercih_kaydet", { p }));
}

export async function turleriGetir(sb: SupabaseClient): Promise<TurAyari[]> {
  const v = await cagir<unknown>(sb, "admin_bildirim_turleri");
  return Array.isArray(v) ? (v as TurAyari[]) : [];
}

export async function turKaydet(sb: SupabaseClient, p: Record<string, unknown>): Promise<TurAyari[]> {
  const v = await cagir<unknown>(sb, "admin_bildirim_turu_kaydet", { p });
  return Array.isArray(v) ? (v as TurAyari[]) : [];
}

/**
 * Canlı sinyal: kişinin satırı değişince `degisti` çağrılır. Realtime
 * kurulu değilse kanal hiç SUBSCRIBED olmaz; çağıran yoklamayla devam eder.
 * Dönen işlev aboneliği kapatır.
 */
export function sinyalDinle(sb: SupabaseClient, kullanici: string, degisti: () => void): () => void {
  let kanal: RealtimeChannel | null = null;
  try {
    kanal = sb
      .channel(`kutu-${kullanici}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "bildirim_sinyal", filter: `user_id=eq.${kullanici}` }, () => degisti())
      .subscribe();
  } catch {
    kanal = null;
  }
  return () => {
    if (kanal) void sb.removeChannel(kanal).catch(() => undefined);
  };
}
