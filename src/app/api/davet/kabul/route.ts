import { NextResponse, type NextRequest } from "next/server";
import { createAuthedClient } from "@/lib/supabase/server";
import { hizSiniri, istekKimligi } from "@/lib/rate-limit";
import { ayniKoken } from "@/lib/posta-servisi";
import { sifreGucu, EN_AZ_PUAN } from "@/lib/sifre-gucu";
import { jsonGovde } from "@/lib/govde";
import { oturumDavetinMi } from "@/lib/davet-kabul";

/**
 * DAVET KABULÜ (yama 276 · bölüm 20)
 *
 * Herkese açık uç; kapı bağlantıdaki 256 bitlik anahtar.
 *   • Hesabı yoksa: ad, soyad, şifreyle hesap açılır (Supabase
 *     kaydı; e-posta veritabanında kendiliğinden onaylanıyor).
 *   • Hesabı varsa: yalnız şifresiyle giriş yapar. 73: tarayıcıda zaten o hesabın
 *     oturumu açıksa (ör. Google/Apple ile girdi) şifre sorulmaz.
 * İki durumda da rol veritabanında `davet_kabul_et` ile verilir:
 * yalnız davetin e-postasıyla açılmış oturum kabul edebilir, rol
 * davetten gelir (istekten alınmaz), davet tek kullanımlıktır.
 * Oturum açık kalır; kabul ekranı (/davet/<anahtar>) profili ve varsa
 * kurumsal e-postayı aynı oturumla tamamlar, sonra panele geçer.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Bilgi = { gecerli: boolean; neden?: string; eposta?: string; rol?: string; hesap_var?: boolean };

const NEDEN: Record<string, string> = {
  yok: "Davet bulunamadı.",
  kullanildi: "Bu davet zaten kullanıldı.",
  iptal: "Bu davet iptal edildi.",
  suresi_doldu: "Davetin süresi doldu. Yöneticiden yeniden göndermesini iste.",
};

export async function POST(req: NextRequest) {
  if (!ayniKoken(req)) return NextResponse.json({ error: "Geçersiz istek" }, { status: 403 });
  const bekle = hizSiniri("davet-kabul", istekKimligi(req), 10, 600_000);
  if (bekle !== null) {
    return NextResponse.json({ error: `Çok fazla deneme; ${bekle} sn sonra yeniden dene` }, { status: 429 });
  }

  const g = (await jsonGovde(req).catch(() => null)) as
    | { token?: string; ad?: string; soyad?: string; sifre?: string } | null;
  const token = String(g?.token ?? "");
  if (!/^[0-9a-f]{64}$/.test(token)) return NextResponse.json({ error: NEDEN.yok }, { status: 404 });
  const sifre = String(g?.sifre ?? "");
  const ad = String(g?.ad ?? "").trim();
  const soyad = String(g?.soyad ?? "").trim();

  const sb = await createAuthedClient();
  const { data: ham } = await sb.rpc("davet_bilgi", { p_token: token });
  const bilgi = ham as Bilgi | null;
  if (!bilgi?.gecerli || !bilgi.eposta) {
    return NextResponse.json({ error: NEDEN[bilgi?.neden ?? "yok"] ?? NEDEN.yok }, { status: 410 });
  }

  /* Tarayıcıda başka bir hesabın oturumu açıksa önce kapanıyor */
  const { data: mevcut } = await sb.auth.getUser();
  const oturumDavetin = !!mevcut.user && oturumDavetinMi(mevcut.user.email, bilgi.eposta);
  if (mevcut.user && !oturumDavetin) {
    await sb.auth.signOut({ scope: "local" });
  }

  if (bilgi.hesap_var && oturumDavetin) {
    /* 73: o hesabın oturumu açık (şifre gerekmez; kabulü veritabanı hesaba göre denetler) */
  } else if (bilgi.hesap_var) {
    if (!sifre || sifre.length > 200) return NextResponse.json({ error: "Şifreni yaz." }, { status: 400 });
    const { error } = await sb.auth.signInWithPassword({ email: bilgi.eposta, password: sifre });
    if (error) return NextResponse.json({ error: "Şifre yanlış." }, { status: 400 });
  } else {
    if (ad.length < 1 || ad.length > 60 || soyad.length < 1 || soyad.length > 60) {
      return NextResponse.json({ error: "Ad ve soyad gerekli (en fazla 60 karakter)." }, { status: 400 });
    }
    /* 30k: ekip hesabı — en az 10 karakter ve "orta" güç (giriş ve profil akışlarıyla aynı) */
    if (sifre.length < 10 || sifre.length > 200) {
      return NextResponse.json({ error: "Şifre en az 10 karakter olmalı." }, { status: 400 });
    }
    if (sifreGucu(sifre, [bilgi.eposta, ad, soyad]).puan < EN_AZ_PUAN) {
      return NextResponse.json({ error: "Şifre çok zayıf; daha uzun ve çeşitli bir şifre seç." }, { status: 400 });
    }
    const { data, error } = await sb.auth.signUp({
      email: bilgi.eposta,
      password: sifre,
      options: { data: { first_name: ad, last_name: soyad, full_name: `${ad} ${soyad}` } },
    });
    if (error) {
      const var_ = /already|registered|exists/i.test(error.message);
      return NextResponse.json(
        { error: var_ ? "Bu e-postayla hesap açılmış; sayfayı yenileyip şifrenle katıl." : "Hesap açılamadı." },
        { status: var_ ? 409 : 502 });
    }
    if (!data.session) {
      return NextResponse.json({ error: "Hesap açıldı; giriş ekranından şifrenle gir." }, { status: 502 });
    }
  }

  const { data: sonuc, error: hata } = await sb.rpc("davet_kabul_et", {
    p_token: token,
    p_ad: ad || null,
    p_soyad: soyad || null,
  });
  if (hata) {
    return NextResponse.json({ error: hata.message || "Davet kabul edilemedi." }, { status: 400 });
  }

  /*
   * 30k: yazar da panelde çalışıyor (30d). Önce yazarın oturumu kapatılıp
   * "sitede giriş yap" deniyordu — sitedeki yazar paneli kalktığı için çıkmaz
   * yoldu. Artık herkes oturumu açık olarak panele geçer.
   */
  const rol = (sonuc as { rol?: string } | null)?.rol ?? "";
  return NextResponse.json({ ok: true, rol });
}
