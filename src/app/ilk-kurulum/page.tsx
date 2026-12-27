/**
 * /ilk-kurulum — kurucu hesabı (yalnız hiç yönetici yokken). Durum sunucuda okunur;
 * asıl karar /api/ilk-kurulum ve veritabanında (kurulum_kurucu_ol, kilit altında).
 */
import type { Metadata } from "next";
import { createPublicClient } from "@/lib/supabase/server";
import IlkKurulum from "@/prototip/IlkKurulum";
import { redirect } from "next/navigation";
import { kurulumKipinde } from "@/lib/yonetici";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "İlk kurulum", robots: { index: false, follow: false } };

export default async function IlkKurulumSayfasi() {
  /* 30m: önce sistem kurulumu (Supabase bağlantısı) */
  if (kurulumKipinde()) redirect("/");
  const sb = createPublicClient();
  const [{ data, error }, { data: ayar }] = await Promise.all([
    sb.rpc("kurulum_bekliyor"),
    sb.from("public_site_settings").select("site_name").limit(1).maybeSingle(),
  ]);
  const b = data as { bekliyor?: boolean; kod?: boolean } | null;
  const durum = error || !b ? "hata" : !b.bekliyor ? "bitti" : b.kod ? "bekliyor" : "kod_yok";
  const site = (ayar as { site_name?: string } | null)?.site_name || "Panel";
  return <IlkKurulum durum={durum} site={site} />;
}
