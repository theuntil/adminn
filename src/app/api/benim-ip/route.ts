import { NextResponse, type NextRequest } from "next/server";
import { istekKimligi } from "@/lib/rate-limit";

/**
 * Yönetim konteynerinin gördüğü istemci adresi (yama 312).
 * Ayarlar › Güvenlik › "İzinli IP adresleri" kaydedilmeden önce panel
 * kendi bağlantısının listede olduğunu buradan denetliyor (kendini
 * dışarıda bırakma koruması). Yalnız istekte bulunanın kendi adresi.
 */
export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  return NextResponse.json({ ip: istekKimligi(req) }, { headers: { "cache-control": "no-store" } });
}
