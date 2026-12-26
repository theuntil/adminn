import { apiYetki } from "@/lib/admin";
import { igGorsel } from "@/lib/ig-onizleme";
import { igKoduGecerli } from "@/lib/ig-ayristir";
import { hizSiniri } from "@/lib/rate-limit";

/*
 * 50: haber yazmada Instagram gönderisi önizlemesi — YALNIZ görsel
 * (lib/ig-onizleme.ts). Instagram'ın çerçevesi panele girmiyor; konsolda
 * Instagram'ın uyarıları da yok. Yalnız oturum açmış personel.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ kod: string }> }) {
  const y = await apiYetki("personel");
  if (!y.ok) return new Response(null, { status: y.status });
  const { kod } = await params;
  if (!igKoduGecerli(kod)) return new Response(null, { status: 400 });
  const bekle = hizSiniri("ig-gorsel", y.userId, 60, 60_000);
  if (bekle !== null) return new Response(null, { status: 429, headers: { "Retry-After": String(bekle) } });
  const g = await igGorsel(kod);
  if (!g) return new Response(null, { status: 404, headers: { "Cache-Control": "private, max-age=300" } });
  return new Response(g.govde as unknown as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": g.tur,
      "Content-Length": String(g.govde.byteLength),
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
