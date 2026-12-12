import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * SAĞLIK UCU — KAPSAYICI DENETİMİ İÇİN
 *
 * ┌─ NEDEN VERİTABANINA BAKMIYOR ⚠️ ───────────────────────────┐
 * │ Sağlık ucu "bu kapsayıcı istek karşılayabiliyor mu" diye   │
 * │ sorar. Veritabanına bağlanmayı denerse, veritabanı bir an  │
 * │ yavaşladığında Docker bütün kopyaları SAĞLIKSIZ sayıp      │
 * │ yeniden başlatır — asıl sorunu büyüten bir döngü. Site     │
 * │ zaten veritabanı olmadan da önbellekten sayfa verebiliyor. │
 * │                                                               │
 * │ ⚠ İÇERİK YOK: sürüm, ortam değişkeni, yapı kimliği hiçbiri │
 * │   dönmüyor. Bu uç kimlik doğrulaması istemiyor; dışarıya   │
 * │   bilgi sızdırmamalı.                                        │
 * └───────────────────────────────────────────────────────────────┘
 */
export function GET() {
  return new NextResponse("ok", {
    status: 200,
    headers: { "cache-control": "no-store", "content-type": "text/plain" },
  });
}
