import { NextResponse, type NextRequest } from "next/server";
import { apiYetki } from "@/lib/admin";
import { ayniKoken } from "@/lib/posta-servisi";
import { hizSiniri } from "@/lib/rate-limit";
import { r2Sina } from "@/lib/r2";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * KURULUM SİHİRBAZI — DEPOLAMA SINAMASI (yama 290)
 * Yalnız yönetici; kişi başı dakikada 6. Sonuçta anahtar ya da adres yok.
 */
export async function POST(req: NextRequest) {
  const y = await apiYetki("ayar.yonet");
  if (!y.ok) return NextResponse.json({ error: y.error }, { status: y.status });
  if (!ayniKoken(req)) return NextResponse.json({ error: "Geçersiz istek" }, { status: 403 });
  const bekle = hizSiniri("depolama-sina", y.userId, 6, 60_000);
  if (bekle !== null) return NextResponse.json({ error: `Çok sık; ${bekle} sn sonra yeniden dene.` }, { status: 429 });
  const sonuc = await r2Sina();
  return NextResponse.json(sonuc, { status: 200 });
}
