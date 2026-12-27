import { type NextRequest } from "next/server";
import { createAuthedClient } from "@/lib/supabase/server";
import { kurulumKipinde } from "@/lib/yonetici";
import { davetYoluAnahtari, oturumDavetinMi } from "@/lib/davet-kabul";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * 30l — PANELDE GOOGLE / APPLE İLE GİRİŞ dönüşü (prototip AdminLogin:
 * "OAuth yönlendirmesi yapılır; dönen e-posta ekip listesinde yoksa giriş
 * reddedilir").
 *
 *   1. PKCE kodu oturuma çevrilir (çerez).
 *   2. Hesap ekipte değilse (okur, kapalı hesap) oturum HEMEN kapatılır.
 *   3. İki adımlı doğrulaması açık hesap aal1 ile döner; panel giriş ekranı
 *      kod adımını kendisi açar (veritabanı da aal2 olmadan yetki tanımaz).
 *
 * ⚠ Yönlendirme GÖRELİ (Location: /…): konteynerde req.url iç adresi
 *   veriyor; başlıktan alan adı türetmek yerine tarayıcı kendi kökenini kullanır.
 * ⚠ `next` yalnız site içi düz yol: şema, // ve \ reddedilir (açık yönlendirme).
 * 73: ekip daveti — kayıtlı hesaba gelen istek Google/Apple ile kabul edilebilsin diye `next` geçerli bir davet
 *     sayfasıysa (/davet/<anahtar>) ve davet bu hesabın e-postasına aitse oturum açık kalır; kişi davet sayfasına döner
 *     ve tek dokunuşla kabul eder. Davet geçersizse ya da başka adrese aitse oturum kapanır.
 */
function guvenliYol(ham: string | null): string {
  const y = (ham ?? "").trim();
  if (!y.startsWith("/") || y.startsWith("//") || y.includes("\\") || /[\r\n\t\0]/.test(y)) return "/";
  return y;
}

function git(yol: string): Response {
  return new Response(null, { status: 303, headers: { Location: yol, "Cache-Control": "no-store" } });
}

export async function GET(req: NextRequest) {
  /* 30m: kurulum kipinde Supabase yok */
  if (kurulumKipinde()) return git("/");
  const kod = req.nextUrl.searchParams.get("code");
  const next = guvenliYol(req.nextUrl.searchParams.get("next"));
  if (!kod) return git("/?giris_hata=oauth");
  const sb = await createAuthedClient();
  const { error } = await sb.auth.exchangeCodeForSession(kod);
  if (error) return git("/?giris_hata=oauth");
  const { data: p } = await sb.from("my_profile").select("role, is_active").maybeSingle();
  const prof = p as { role?: string; is_active?: boolean | null } | null;
  /* yama 315: panel rolü olan herkes (rol sınıfı okur değil); izinler ve iki adım panelde/veritabanında */
  if (!prof || !["admin", "author", "editor", "reklam"].includes(String(prof.role)) || prof.is_active === false) {
    const davet = davetYoluAnahtari(next);
    if (davet && prof && prof.is_active !== false) {
      const [{ data: kim }, { data: bilgi }] = await Promise.all([sb.auth.getUser(), sb.rpc("davet_bilgi", { p_token: davet })]);
      const b = bilgi as { gecerli?: boolean; eposta?: string } | null;
      if (b?.gecerli && oturumDavetinMi(kim.user?.email, b.eposta)) return git(next);
      await sb.auth.signOut({ scope: "local" });
      return git(`${next}?giris_hata=${b?.gecerli ? "baska_hesap" : "davet"}`);
    }
    await sb.auth.signOut({ scope: "local" });
    return git("/?giris_hata=ekip");
  }
  return git(next);
}
