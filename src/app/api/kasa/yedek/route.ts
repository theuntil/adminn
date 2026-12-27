import { NextResponse, type NextRequest } from "next/server";
import { apiYetki } from "@/lib/admin";
import { ayniKoken } from "@/lib/posta-servisi";
import { hizSiniri } from "@/lib/rate-limit";
import { YoneticiHatasi, kurulumKipinde, yoneticiIstek } from "@/lib/yonetici";
import { jsonGovde } from "@/lib/govde";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * AYARLAR › GÜVENLİK › KASA YEDEĞİ (32 · S-04)
 *
 *   POST { parola } → { yedek: "kbky1.…", kimlik, olusturuldu }
 *
 * Yalnız sır yönetme izni (sir.yonet). Süreç yöneticisi oturumu Supabase'de AYRICA doğrular ve anahtarı
 * yöneticinin parolasıyla şifreler: panel süreci anahtarı düz hâlde hiç görmez. İndirme zamanı ve kişi
 * yönetim kaydına yazılır. Parola sunucuda saklanmaz; kaybolursa yedek açılamaz.
 */
export async function POST(req: NextRequest) {
  if (kurulumKipinde()) return NextResponse.json({ error: "Önce kurulum" }, { status: 409 });
  if (!ayniKoken(req)) return NextResponse.json({ error: "Geçersiz istek" }, { status: 403 });
  const y = await apiYetki("sir.yonet");
  if (!y.ok) return NextResponse.json({ error: y.error }, { status: y.status });
  const bekle = hizSiniri("kasa-yedek", y.userId, 5, 60 * 60_000);
  if (bekle !== null) return NextResponse.json({ error: `Çok sık; ${bekle} sn sonra yeniden dene.` }, { status: 429 });
  if (Number(req.headers.get("content-length") ?? "0") > 4096) return NextResponse.json({ error: "Geçersiz istek" }, { status: 413 });
  const g = (await jsonGovde(req).catch(() => null)) as { parola?: unknown } | null;
  const parola = typeof g?.parola === "string" ? g.parola : "";
  if (parola.length < 12 || parola.length > 200) {
    return NextResponse.json({ error: "Parola 12–200 karakter olmalı" }, { status: 400 });
  }
  const { data } = await y.sb.auth.getSession();
  const erisim = data.session?.access_token;
  if (!erisim) return NextResponse.json({ error: "Oturum bulunamadı; yeniden giriş yap" }, { status: 401 });
  try {
    const { durum, veri } = await yoneticiIstek<{ yedek?: string; kimlik?: string | null; olusturuldu?: string; hata?: string }>(
      "/kasa/yedek", { erisim, parola }, 45_000,
    );
    if (durum !== 200 || typeof veri.yedek !== "string") {
      return NextResponse.json({ error: veri.hata || "Yedek alınamadı" }, { status: [400, 403, 409, 429].includes(durum) ? durum : 502 });
    }
    return NextResponse.json(
      { yedek: veri.yedek, kimlik: veri.kimlik ?? null, olusturuldu: veri.olusturuldu ?? new Date().toISOString() },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (e) {
    return NextResponse.json({ error: e instanceof YoneticiHatasi ? e.message : "Yedek alınamadı" }, { status: 503 });
  }
}
