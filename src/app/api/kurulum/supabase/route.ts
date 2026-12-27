import { NextResponse, type NextRequest } from "next/server";
import { apiYetki } from "@/lib/admin";
import { ayniKoken } from "@/lib/posta-servisi";
import { hizSiniri } from "@/lib/rate-limit";
import { YoneticiHatasi, kurulumKipinde, yoneticiIstek } from "@/lib/yonetici";
import { jsonGovde } from "@/lib/govde";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * AYARLAR › ALTYAPI (30m) — Supabase bağlantısı, kasa ve veri diski.
 *
 *   GET   → { kip, supabase: { url, anon (ipucu), servis (ipucu) }, kasa, veri, surecler }
 *   POST  { islem: "sina" | "kaydet", supabase: { url, anon, servis? } }
 *
 * Yalnız yönetici. Süreç yöneticisi oturumu Supabase'de AYRICA doğruluyor
 * (kb_yetki('sir.yonet'), kişinin kendi belirteciyle): panelde bir açık olsa bile
 * bağlantı yönetici oturumu olmadan değişmez. Servis anahtarı boş
 * bırakılırsa mevcut kalır; değeri hiçbir zaman panele dönmez.
 * Kaydedilince bütün süreçler (panel dahil) yeni bağlantıyla yeniden başlar.
 */
/* yama 315: durumu görmek ayar.yonet; bağlantıyı (servis anahtarı) değiştirmek sir.yonet */
async function yetki(req?: NextRequest) {
  if (kurulumKipinde()) return { hata: NextResponse.json({ error: "Önce kurulum" }, { status: 409 }) } as const;
  if (req && !ayniKoken(req)) return { hata: NextResponse.json({ error: "Geçersiz istek" }, { status: 403 }) } as const;
  const y = await apiYetki(req ? "sir.yonet" : "ayar.yonet");
  if (!y.ok) return { hata: NextResponse.json({ error: y.error }, { status: y.status }) } as const;
  return { y } as const;
}

export async function GET() {
  const a = await yetki();
  if ("hata" in a) return a.hata;
  try {
    const { durum, veri } = await yoneticiIstek("/durum");
    if (durum !== 200) return NextResponse.json({ error: "Durum okunamadı" }, { status: 502 });
    return NextResponse.json(veri, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof YoneticiHatasi ? e.message : "Durum okunamadı", gelistirme: true }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  const a = await yetki(req);
  if ("hata" in a) return a.hata;
  const bekle = hizSiniri("supabase-ayar", a.y.userId, 10, 10 * 60_000);
  if (bekle !== null) return NextResponse.json({ error: `Çok sık; ${bekle} sn sonra yeniden dene.` }, { status: 429 });
  const g = (await jsonGovde(req).catch(() => null)) as { islem?: unknown; supabase?: Record<string, unknown> } | null;
  if (g?.islem !== "sina" && g?.islem !== "kaydet") return NextResponse.json({ error: "Geçersiz işlem" }, { status: 400 });
  const s = g.supabase ?? {};
  const supabase = {
    url: typeof s.url === "string" ? s.url.slice(0, 300) : "",
    anon: typeof s.anon === "string" ? s.anon.slice(0, 2000) : "",
    servis: typeof s.servis === "string" ? s.servis.slice(0, 2000) : "",
  };
  /* kişinin kendi oturum belirteci: yönetici Supabase'de ayrıca doğruluyor */
  const { data } = await a.y.sb.auth.getSession();
  const erisim = data.session?.access_token;
  if (!erisim) return NextResponse.json({ error: "Oturum bulunamadı; yeniden giriş yap" }, { status: 401 });
  try {
    const { durum, veri } = await yoneticiIstek(`/supabase/${g.islem}`, { erisim, supabase }, 45_000);
    if (durum !== 200) {
      return NextResponse.json({ error: (veri as { hata?: string }).hata || "İşlem tamamlanamadı" }, { status: durum === 403 || durum === 409 ? durum : 502 });
    }
    return NextResponse.json(veri, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof YoneticiHatasi ? e.message : "İşlem tamamlanamadı" }, { status: 503 });
  }
}
