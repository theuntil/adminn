import { NextResponse, type NextRequest } from "next/server";
import { ayniKoken } from "@/lib/posta-servisi";
import { hizSiniri, istekKimligi } from "@/lib/rate-limit";
import { YoneticiHatasi, kurulumKipinde, yoneticiIstek } from "@/lib/yonetici";
import { jsonGovde } from "@/lib/govde";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * SİSTEM KURULUMU (30m) — Supabase bağlantısı henüz yokken.
 *
 *   GET   → { kip: "kurulum" | "normal" }   (ekran yeniden başlamayı bu uçla izler)
 *   POST  { islem: "kod" | "sina" | "kaydet", kod, supabase: { url, anon, servis } }
 *
 * Panelin oturumu yok (veritabanı yok); kanıt, süreç yöneticisinin konsola
 * (Dokploy logları) yazdığı tek seferlik KURULUM KODU. Kod ve bağlantı
 * denetimi süreç yöneticisinde; bilgiler orada /app/veri'ye yazılır.
 * Panel servis anahtarını yalnız bu isteği iletirken taşır; saklamaz,
 * günlüğe yazmaz, yanıtta geri döndürmez.
 *
 * ⚠ Kurulum bittikten sonra bu uç 404 (normal kipte Supabase bağlantısı
 *   yalnız yöneticinin oturumuyla Ayarlar › Altyapı'dan değişir).
 */
export async function GET() {
  return NextResponse.json({ kip: kurulumKipinde() ? "kurulum" : "normal" }, { headers: { "cache-control": "no-store" } });
}

type Girdi = { islem?: unknown; kod?: unknown; supabase?: { url?: unknown; anon?: unknown; servis?: unknown } };

export async function POST(req: NextRequest) {
  if (!kurulumKipinde()) return NextResponse.json({ error: "Yok" }, { status: 404 });
  if (!ayniKoken(req)) return NextResponse.json({ error: "Geçersiz istek" }, { status: 403 });
  const kimlik = istekKimligi(req) ?? "bilinmiyor";
  const bekle = hizSiniri("sistem-kurulum", kimlik, 30, 10 * 60_000);
  if (bekle !== null) return NextResponse.json({ error: `Çok fazla deneme; ${bekle} sn sonra yeniden dene.` }, { status: 429 });

  const g = (await jsonGovde(req).catch(() => null)) as Girdi | null;
  const islem = g?.islem;
  if (islem !== "kod" && islem !== "sina" && islem !== "kaydet") return NextResponse.json({ error: "Geçersiz işlem" }, { status: 400 });
  const kod = typeof g?.kod === "string" ? g.kod.slice(0, 40) : "";
  if (!kod.trim()) return NextResponse.json({ error: "Kurulum kodunu gir" }, { status: 400 });
  const s = g?.supabase ?? {};
  const supabase = {
    url: typeof s.url === "string" ? s.url.slice(0, 300) : "",
    anon: typeof s.anon === "string" ? s.anon.slice(0, 2000) : "",
    servis: typeof s.servis === "string" ? s.servis.slice(0, 2000) : "",
  };
  /* panelin kendi adresi (e-postalardaki panel bağlantıları): yalnız https köken */
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0].trim();
  const proto = (req.headers.get("x-forwarded-proto") ?? "").split(",")[0].trim();
  const panelAdresi = proto === "https" && /^[A-Za-z0-9.-]+(:[0-9]{1,5})?$/.test(host) ? `https://${host}` : null;

  try {
    const { durum, veri } = await yoneticiIstek(`/kurulum/${islem}`,
      islem === "kod" ? { kod } : { kod, supabase, ...(islem === "kaydet" ? { panel_adresi: panelAdresi } : {}) },
      45_000);
    const hata = (veri as { hata?: string }).hata;
    if (durum !== 200) return NextResponse.json({ error: hata || "İşlem tamamlanamadı" }, { status: durum === 403 || durum === 429 || durum === 409 ? durum : 502 });
    return NextResponse.json(veri, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof YoneticiHatasi ? e.message : "İşlem tamamlanamadı" }, { status: 503 });
  }
}
