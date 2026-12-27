import { NextResponse, type NextRequest } from "next/server";
import { hizSiniri, istekKimligi } from "@/lib/rate-limit";
import { cspRaporlariniOku } from "@/lib/csp-rapor";

/**
 * TARAYICININ CSP İHLAL RAPORU (32 · G-01) — panel sayfalarından.
 *
 * Oturum gerektirmez (tarayıcı raporu çerezsiz yollayabilir). Gövde en çok 16 KB, adres başına dakikada 60;
 * raporlar iç köprüden (127.0.0.1, panel sırrı) bota, oradan veritabanına (csp_rapor_yaz, servis) gider.
 * Panel veritabanına yazamaz; köprü yoksa (kurulum kipi) sessizce atılır. Yanıt her zaman 204.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bos = () => new NextResponse(null, { status: 204 });

export async function POST(req: NextRequest) {
  const uzunluk = Number(req.headers.get("content-length") ?? "0");
  if (uzunluk > 16 * 1024) return new NextResponse(null, { status: 413 });
  if (hizSiniri("csp-rapor", istekKimligi(req) ?? "kimliksiz", 60, 60_000) !== null) return bos();
  let metin = "";
  try {
    metin = await req.text();
  } catch {
    return bos();
  }
  if (metin.length > 16 * 1024) return new NextResponse(null, { status: 413 });
  let govde: unknown = null;
  try {
    govde = JSON.parse(metin);
  } catch {
    return bos();
  }
  const raporlar = cspRaporlariniOku(govde);
  const url = process.env.POSTA_KOPRU_URL?.replace(/\/+$/, "");
  const sir = process.env.POSTA_KOPRU_SIRRI;
  if (!raporlar.length || !url || !sir) return bos();
  await fetch(`${url}/guvenlik/v1/csp-rapor`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-kb-kopru": sir },
    body: JSON.stringify({ raporlar }),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  }).catch(() => { /* rapor kaybı kabul: panel akışı etkilenmez */ });
  return bos();
}
