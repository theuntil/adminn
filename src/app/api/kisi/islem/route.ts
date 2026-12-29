import { NextResponse, type NextRequest } from "next/server";
import { createAuthedClient } from "@/lib/supabase/server";
import { jsonGovde } from "@/lib/govde";
import { hizSiniri, istekKimligi } from "@/lib/rate-limit";
import { postaServisi, ayniKoken } from "@/lib/posta-servisi";
import { sifreGucu, EN_AZ_PUAN } from "@/lib/sifre-gucu";
import { kisiIslemHatasi } from "@/lib/kisi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * KİŞİ SAYFASI › HESAP İŞLEMLERİ (46) — kimlik servisine giden üç iş:
 *
 *   sifre_kodu  okura şifre sıfırlama kodu gider (okurun "Şifremi unuttum" akışıyla aynı kod ve posta)
 *   parola      yönetici yeni şifre belirler
 *   eposta      yönetici giriş e-postasını değiştirir
 *
 * Yetki veritabanında: `admin_sifre_kodu_hazirla` ve `admin_kimlik_bileti` yöneticinin kendi oturumuyla
 * çağrılır (kullanıcı yönetimi izni, hedefin yönetilebilirliği, kurucu ve kendi hesabı denetimi, denetim
 * kaydı). Şifre ve e-postayı kimlik servisi (service_role yalnız orada) tek kullanımlık biletle değiştirir;
 * bu süreç anahtarı görmez. Şifre yanıtlara ve loglara yazılmaz.
 */
const KIMLIK = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function hata(ileti: string, status: number) {
  return NextResponse.json({ error: ileti }, { status, headers: { "cache-control": "no-store" } });
}

export async function POST(req: NextRequest) {
  if (!ayniKoken(req)) return hata("Geçersiz istek", 403);
  const sb = await createAuthedClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return hata("Oturum gerekli", 401);

  const bekle = hizSiniri("kisi-islem", user.id, 20, 600_000);
  if (bekle !== null) return hata(`Çok sık denendi; ${bekle} sn sonra yeniden dene.`, 429);

  const g = (await jsonGovde(req).catch(() => null)) as {
    islem?: unknown; id?: unknown; parola?: unknown; eposta?: unknown; dogrulanmis?: unknown; oturum_kapat?: unknown;
  } | null;
  const id = typeof g?.id === "string" ? g.id.trim() : "";
  if (!KIMLIK.test(id)) return hata("Kişi seçilmeli", 400);
  const ip = istekKimligi(req);

  if (g?.islem === "sifre_kodu") {
    const { data: eposta, error } = await sb.rpc("admin_sifre_kodu_hazirla", { p_user: id });
    if (error) return hata(error.message || "İzin yok", error.code === "42501" ? 403 : 400);
    if (typeof eposta !== "string" || !eposta) return hata("Bu hesabın e-posta adresi yok", 400);
    const r = await postaServisi("/api/password-reset/request", { email: eposta }, ip);
    const h = kisiIslemHatasi("sifre_kodu", r.status, r.body.error);
    if (h) return hata(h.ileti, h.durum);
    return NextResponse.json({ ok: true, eposta });
  }

  if (g?.islem === "parola" || g?.islem === "eposta") {
    const parola = typeof g.parola === "string" ? g.parola : "";
    if (g.islem === "parola") {
      if (parola.length < 10 || parola.length > 200) return hata("Şifre en az 10 karakter olmalı.", 400);
      if (sifreGucu(parola).puan < EN_AZ_PUAN) return hata("Şifre çok zayıf; daha uzun ve çeşitli bir şifre seç.", 400);
    }
    const { data: bilet, error } = await sb.rpc("admin_kimlik_bileti", {
      p: {
        id, islem: g.islem,
        ...(g.islem === "eposta" ? { eposta: typeof g.eposta === "string" ? g.eposta : "", dogrulanmis: g.dogrulanmis === true } : {}),
        oturum_kapat: g.oturum_kapat !== false,
      },
    });
    if (error) return hata(error.message || "İzin yok", error.code === "42501" ? 403 : error.code === "23505" ? 409 : 400);
    const b = bilet && typeof bilet === "object" ? (bilet as { bilet?: unknown }).bilet : null;
    if (typeof b !== "string") return hata("İşlem başlatılamadı", 502);
    const r = await postaServisi("/api/auth/admin-update", g.islem === "parola" ? { ticket: b, password: parola } : { ticket: b }, ip);
    const h = kisiIslemHatasi(g.islem, r.status, r.body.error);
    if (h) return hata(h.ileti, h.durum);
    return NextResponse.json({ ok: true });
  }

  return hata("Geçersiz istek", 400);
}
