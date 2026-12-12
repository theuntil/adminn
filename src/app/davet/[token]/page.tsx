/**
 * /davet/<anahtar> — ekip daveti kabulü (prototipin kişisel kurulumu, gerçek kipte).
 * Anahtar 64 onaltılık; geçersizse sorgu yapılmaz. Sayfa arama motorlarına kapalı ve
 * bağlantı başka siteye gönderen (referrer) olarak sızmasın diye no-referrer.
 */
import type { Metadata } from "next";
import { createPublicClient } from "@/lib/supabase/server";
import DavetKabul, { type DavetBilgisi } from "@/prototip/DavetKabul";
import { redirect } from "next/navigation";
import { kurulumKipinde } from "@/lib/yonetici";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Ekip daveti",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function DavetSayfasi({ params }: { params: Promise<{ token: string }> }) {
  /* 30m: önce sistem kurulumu (Supabase bağlantısı) */
  if (kurulumKipinde()) redirect("/");
  const { token } = await params;
  const temiz = /^[0-9a-f]{64}$/.test(token ?? "") ? token : "";
  const sb = createPublicClient();
  const [{ data }, { data: ayar }] = await Promise.all([
    temiz ? sb.rpc("davet_bilgi", { p_token: temiz }) : Promise.resolve({ data: null }),
    sb.from("public_site_settings").select("site_name").limit(1).maybeSingle(),
  ]);
  const bilgi = (data as DavetBilgisi | null) ?? { gecerli: false, neden: "yok" };
  const site = (ayar as { site_name?: string } | null)?.site_name || "Site";
  return <DavetKabul token={temiz} bilgi={bilgi} site={site} />;
}
