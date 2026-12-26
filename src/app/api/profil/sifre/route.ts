import { NextResponse, type NextRequest } from "next/server";
import { apiYetki } from "@/lib/admin";
import { hizSiniri, istekKimligi } from "@/lib/rate-limit";
import { postaServisi, ayniKoken } from "@/lib/posta-servisi";
import { sifreGucu, EN_AZ_PUAN } from "@/lib/sifre-gucu";
import { jsonGovde } from "@/lib/govde";

/**
 * PROFİL › ŞİFRE DEĞİŞTİR
 *
 * Sitedeki şifre akışıyla aynı servis: kayıtlı adrese 6 haneli kod
 * gider, kod + yeni şifre birlikte gelir. Adres İSTEKTEN alınmaz,
 * oturumdan okunur (başkasının şifresi değiştirilemez).
 *
 * Servis şifreyi değiştirince bütün oturumları kapatıyor; panel
 * kullanıcıyı yeniden giriş ekranına götürür.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!ayniKoken(req)) return NextResponse.json({ error: "Geçersiz istek" }, { status: 403 });
  const yetki = await apiYetki("personel");
  if (!yetki.ok) return NextResponse.json({ error: yetki.error }, { status: yetki.status });

  const { data: auth } = await yetki.sb.auth.getUser();
  const eposta = auth.user?.email?.trim().toLowerCase();
  if (!eposta) return NextResponse.json({ error: "Hesabın e-posta adresi yok" }, { status: 400 });

  const govde = (await jsonGovde(req).catch(() => null)) as
    | { adim?: string; kod?: string; sifre?: string } | null;
  const ip = istekKimligi(req);

  if (govde?.adim === "kod") {
    const bekle = hizSiniri("profil-sifre-kod", yetki.userId, 3, 600_000);
    if (bekle !== null) {
      return NextResponse.json({ error: `Çok sık denendi; ${bekle} sn sonra yeniden dene` }, { status: 429 });
    }
    const r = await postaServisi("/api/password-reset/request", { email: eposta }, ip);
    if (!r.ok) {
      return NextResponse.json({ error: r.status === 429 ? "Çok sık denendi; biraz bekle" : "Kod gönderilemedi" },
        { status: r.status === 429 ? 429 : 502 });
    }
    return NextResponse.json({ ok: true, eposta });
  }

  if (govde?.adim === "onay") {
    const bekle = hizSiniri("profil-sifre-onay", yetki.userId, 8, 600_000);
    if (bekle !== null) {
      return NextResponse.json({ error: `Çok fazla deneme; ${bekle} sn sonra yeniden dene` }, { status: 429 });
    }
    const kod = String(govde.kod ?? "").trim();
    const sifre = String(govde.sifre ?? "");
    if (!/^\d{6}$/.test(kod)) return NextResponse.json({ error: "Kod 6 haneli olmalı" }, { status: 400 });
    /* 30k: panel hesapları için en az 10 karakter ve "orta" güç (giriş ekranındaki sıfırlamayla aynı) */
    if (sifre.length < 10 || sifre.length > 200) {
      return NextResponse.json({ error: "Şifre en az 10 karakter olmalı" }, { status: 400 });
    }
    if (sifreGucu(sifre, [eposta]).puan < EN_AZ_PUAN) {
      return NextResponse.json({ error: "Şifre çok zayıf; daha uzun ve çeşitli bir şifre seç" }, { status: 400 });
    }
    const d = await postaServisi("/api/password-reset/verify", { email: eposta, code: kod }, ip);
    const bilet = typeof d.body.ticket === "string" ? d.body.ticket : null;
    if (!d.ok || !bilet) {
      return NextResponse.json({ error: "Kod yanlış ya da süresi geçti" }, { status: 400 });
    }
    const o = await postaServisi("/api/password-reset/confirm", { email: eposta, ticket: bilet, password: sifre }, ip);
    if (!o.ok) {
      return NextResponse.json({ error: o.body.error === "weak_password" ? "Şifre çok zayıf" : "Şifre değiştirilemedi" },
        { status: 502 });
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
}
