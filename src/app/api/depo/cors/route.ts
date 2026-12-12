import { NextResponse, type NextRequest } from "next/server";
import { apiYetki } from "@/lib/admin";
import { ayniKoken } from "@/lib/posta-servisi";
import { hizSiniri } from "@/lib/rate-limit";
import { r2CorsOku, r2CorsYaz } from "@/lib/r2";
import { corsKaynaklari } from "@/lib/depo-cors";
import { jsonGovde } from "@/lib/govde";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * DEPOLAMA CORS KURALI (yama 317)
 * Tarayıcı medyayı doğrudan R2'ye yüklüyor; kova bu panelin ve sitenin adresine izin
 * vermezse her yükleme "ağ hatası"yla düşüyor. GET kovadaki kuralı okur, POST istenen
 * adresleri yazar (anahtarın kova ayarı yetkisi yoksa ipucu döner). Yalnız ayar yetkisi.
 */
export async function GET() {
  const y = await apiYetki("ayar.yonet");
  if (!y.ok) return NextResponse.json({ error: y.error }, { status: y.status });
  return NextResponse.json(await r2CorsOku(), { status: 200 });
}

export async function POST(req: NextRequest) {
  const y = await apiYetki("ayar.yonet");
  if (!y.ok) return NextResponse.json({ error: y.error }, { status: y.status });
  if (!ayniKoken(req)) return NextResponse.json({ error: "Geçersiz istek" }, { status: 403 });
  const bekle = hizSiniri("depo-cors", y.userId, 6, 60_000);
  if (bekle !== null) return NextResponse.json({ error: `Çok sık; ${bekle} sn sonra yeniden dene.` }, { status: 429 });
  const g = (await jsonGovde(req).catch(() => null)) as { kaynaklar?: unknown } | null;
  const kaynaklar = corsKaynaklari(g?.kaynaklar);
  if (!kaynaklar) return NextResponse.json({ error: "Adres listesi geçersiz (https://alan-adi, en çok 20)" }, { status: 400 });
  return NextResponse.json(await r2CorsYaz(kaynaklar), { status: 200 });
}
