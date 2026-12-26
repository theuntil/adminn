import { NextResponse, type NextRequest } from "next/server";
import { hizSiniri, istekKimligi } from "@/lib/rate-limit";
import { postaServisi, ayniKoken } from "@/lib/posta-servisi";
import { sifreGucu, EN_AZ_PUAN } from "@/lib/sifre-gucu";
import { jsonGovde } from "@/lib/govde";

/**
 * GİRİŞ › ŞİFREMİ UNUTTUM (30k · prototip AdminLogin "Şifremi unuttum")
 *
 * Oturum gerektirmeyen tek panel ucu (ilk kurulum dışında). Sitedeki
 * şifre akışıyla aynı servis: kayıtlı adrese 6 haneli kod gider,
 * kod + yeni şifre birlikte gelir; kimlik servisi şifreyi değiştirip
 * açık oturumları kapatır. İki adımlı doğrulama açık hesapta ikinci
 * adım yine sorulur (şifre sıfırlamak doğrulamayı atlatmaz).
 *
 * ⚠ Adresin kayıtlı olup olmadığı SIZDIRILMAZ: "kod" adımı her geçerli
 *   adres için aynı yanıtı verir (kimlik servisi de öyle).
 * ⚠ Sınırlar: kod adımı IP başına 10 dk'da 5, adres başına 3; onay adımı
 *   IP başına 20, adres başına 10 (kodun kendi deneme sınırı serviste).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EPOSTA = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;

function hata(ileti: string, status: number) {
  return NextResponse.json({ error: ileti }, { status });
}

export async function POST(req: NextRequest) {
  if (!ayniKoken(req)) return hata("Geçersiz istek", 403);
  const ip = istekKimligi(req);
  const g = (await jsonGovde(req).catch(() => null)) as { adim?: unknown; eposta?: unknown; kod?: unknown; sifre?: unknown } | null;
  const eposta = typeof g?.eposta === "string" ? g.eposta.trim().toLowerCase() : "";
  if (!EPOSTA.test(eposta) || eposta.length > 254) return hata("Geçerli bir e-posta yaz.", 400);

  if (g?.adim === "kod") {
    /* 32 (G-03): dünya geneli tek kova KALKTI — dolduran biri gerçek yöneticilerin sıfırlamasını kilitliyordu.
       Sınırlar adres ve e-posta başına; kalıcı ve ortak sınır kimlik servisinde (veritabanı) */
    const bekle = hizSiniri("giris-sifre-kod", ip, 5, 600_000)
      ?? hizSiniri("giris-sifre-kod-eposta", eposta, 3, 600_000);
    if (bekle !== null) return hata(`Çok sık denendi; ${bekle} sn sonra yeniden dene.`, 429);
    const r = await postaServisi("/api/password-reset/request", { email: eposta }, ip);
    if (r.status === 503) return hata("Şifre sıfırlama şu an kullanılamıyor; yöneticine başvur.", 503);
    if (r.status === 429) return hata("Çok sık denendi; biraz bekle.", 429);
    if (!r.ok && r.status >= 500) return hata("Kod gönderilemedi; biraz sonra yeniden dene.", 502);
    /* kayıtlı olsun olmasın aynı yanıt */
    return NextResponse.json({ ok: true });
  }

  if (g?.adim === "onay") {
    const bekle = hizSiniri("giris-sifre-onay", ip, 20, 600_000) ?? hizSiniri("giris-sifre-onay-eposta", eposta, 10, 600_000);
    if (bekle !== null) return hata(`Çok fazla deneme; ${bekle} sn sonra yeniden dene.`, 429);
    const kod = typeof g.kod === "string" ? g.kod.trim() : "";
    const sifre = typeof g.sifre === "string" ? g.sifre : "";
    if (!/^\d{6}$/.test(kod)) return hata("Kod 6 haneli olmalı.", 400);
    if (sifre.length < 10 || sifre.length > 200) return hata("Şifre en az 10 karakter olmalı.", 400);
    if (sifreGucu(sifre, [eposta]).puan < EN_AZ_PUAN) return hata("Şifre çok zayıf; daha uzun ve çeşitli bir şifre seç.", 400);
    const d = await postaServisi("/api/password-reset/verify", { email: eposta, code: kod }, ip);
    const bilet = typeof d.body.ticket === "string" ? d.body.ticket : null;
    if (!d.ok || !bilet) return hata("Kod yanlış ya da süresi geçti.", 400);
    const o = await postaServisi("/api/password-reset/confirm", { email: eposta, ticket: bilet, password: sifre }, ip);
    if (!o.ok) return hata(o.body.error === "weak_password" ? "Şifre çok zayıf." : "Şifre değiştirilemedi.", 502);
    return NextResponse.json({ ok: true });
  }

  return hata("Geçersiz istek", 400);
}
