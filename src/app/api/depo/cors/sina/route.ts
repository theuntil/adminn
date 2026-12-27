import { NextResponse, type NextRequest } from "next/server";
import { apiYetki } from "@/lib/admin";
import { ayniKoken } from "@/lib/posta-servisi";
import { hizSiniri } from "@/lib/rate-limit";
import { r2CorsSina } from "@/lib/r2";
import { corsKaynaklari } from "@/lib/depo-cors";
import { jsonGovde } from "@/lib/govde";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * 35 · YÜKLEME İZNİ SINAMASI (Ayarlar › Depolama › Tarayıcıdan yükleme)
 * Verilen adreslerin her biri için bot, kovanın uç adresine tarayıcının ön isteğini gönderir ve kovanın
 * gerçekten izin verip vermediğini söyler — anahtarın kova ayarı yetkisi gerekmez (kural Cloudflare'e elle
 * yapıştırıldıysa da doğrulanır). kaydet: true ise bot bu listeyi on dakikada bir izler. Yalnız ayar yetkisi.
 */
export async function POST(req: NextRequest) {
  const y = await apiYetki("ayar.yonet");
  if (!y.ok) return NextResponse.json({ error: y.error }, { status: y.status });
  if (!ayniKoken(req)) return NextResponse.json({ error: "Geçersiz istek" }, { status: 403 });
  const bekle = hizSiniri("depo-cors-sina", y.userId, 12, 60_000);
  if (bekle !== null) return NextResponse.json({ error: `Çok sık; ${bekle} sn sonra yeniden dene.` }, { status: 429 });
  const g = (await jsonGovde(req).catch(() => null)) as { kaynaklar?: unknown; kaydet?: unknown } | null;
  const kaynaklar = corsKaynaklari(g?.kaynaklar);
  if (!kaynaklar) return NextResponse.json({ error: "Adres listesi geçersiz (https://alan-adi, en çok 20)" }, { status: 400 });
  return NextResponse.json(await r2CorsSina(kaynaklar, g?.kaydet === true), { status: 200 });
}
