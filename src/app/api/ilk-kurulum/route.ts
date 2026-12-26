import { NextResponse, type NextRequest } from "next/server";
import { createAuthedClient } from "@/lib/supabase/server";
import { hizSiniri, istekKimligi } from "@/lib/rate-limit";
import { ayniKoken } from "@/lib/posta-servisi";
import { sifreGucu, EN_AZ_PUAN } from "@/lib/sifre-gucu";
import { KURULUM_NEDEN, kurulumKoduBicimle, kurulumKoduTamMi } from "@/lib/kurulum-kodu";
import { jsonGovde } from "@/lib/govde";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * İLK KURULUM — KURUCU HESABI (yama 290)
 *
 * Panelde kayıt yolu yok; bu uç tek istisna ve YALNIZ veritabanında hiç
 * etkin yönetici yokken çalışır. Kanıt, kurulum dosyasının sonunda
 * kurulumu çalıştıran kişiye bir kez gösterilen tek kullanımlık koddur.
 *
 * Sıra:
 *   1. kurulum bekliyor mu (yönetici yok)
 *   2. kod ön denetimi (yanlış kodla boşuna hesap açılmasın)
 *   3. hesap: yeni açılır ya da var olan hesapla girilir (oturum çerezde)
 *   4. `kurulum_kurucu_ol`: kod + "yönetici yok" kilit altında yeniden
 *      denetlenir, çağıran yönetici ve kurucu olur, kod tükenir
 *
 * ⚠ Kod günlüğe yazılmaz, yanıtta geri dönmez.
 * ⚠ Asıl karar veritabanında (2 ve 4); buradaki denetimler kullanıcıya
 *   doğru iletiyi göstermek ve gereksiz hesap açmamak için.
 */
type Girdi = {
  kod?: unknown; ad?: unknown; soyad?: unknown; eposta?: unknown; sifre?: unknown; hesap_var?: unknown;
};

const EPOSTA = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;

function hata(ileti: string, status: number) {
  return NextResponse.json({ error: ileti }, { status });
}

export async function POST(req: NextRequest) {
  if (!ayniKoken(req)) return hata("Geçersiz istek", 403);

  const kimlik = istekKimligi(req);
  const bekle = hizSiniri("ilk-kurulum", kimlik, 10, 600_000)
    ?? hizSiniri("ilk-kurulum-genel", "hepsi", 40, 600_000);
  if (bekle !== null) return hata(`Çok fazla deneme; ${bekle} sn sonra yeniden dene.`, 429);

  const g = (await jsonGovde(req).catch(() => null)) as Girdi | null;
  const kodGirdi = typeof g?.kod === "string" ? g.kod : "";
  const ad = typeof g?.ad === "string" ? g.ad.trim() : "";
  const soyad = typeof g?.soyad === "string" ? g.soyad.trim() : "";
  const eposta = typeof g?.eposta === "string" ? g.eposta.trim().toLowerCase() : "";
  const sifre = typeof g?.sifre === "string" ? g.sifre : "";
  const hesapVar = g?.hesap_var === true;

  if (!kurulumKoduTamMi(kodGirdi)) return hata("Kurulum kodu 24 haneli olmalı (ör. 0E90-B7BD-…).", 400);
  if (!EPOSTA.test(eposta) || eposta.length > 254) return hata("Geçerli bir e-posta yaz.", 400);
  if (!hesapVar) {
    if (ad.length < 1 || ad.length > 60 || soyad.length < 1 || soyad.length > 60) {
      return hata("Ad ve soyad gerekli (en fazla 60 karakter).", 400);
    }
    if (sifre.length < 10 || sifre.length > 200) {
      return hata("Kurucu hesabının şifresi en az 10 karakter olmalı.", 400);
    }
    if (sifreGucu(sifre, [eposta, ad, soyad]).puan < EN_AZ_PUAN) {
      return hata("Şifre çok zayıf; daha uzun ve çeşitli bir şifre seç.", 400);
    }
  } else if (sifre.length < 1 || sifre.length > 200) {
    return hata("Şifreni yaz.", 400);
  }
  const kod = kurulumKoduBicimle(kodGirdi);

  const sb = await createAuthedClient();

  /* 1 */
  const { data: bek, error: bekHata } = await sb.rpc("kurulum_bekliyor");
  if (bekHata) {
    return hata("Veritabanı ilk kurulumu tanımıyor: 30j kurulum dosyası (yama 290) uygulanmamış olabilir.", 503);
  }
  if (!(bek as { bekliyor?: boolean } | null)?.bekliyor) return hata(KURULUM_NEDEN.kurulum_bitti, 409);

  /* 2 */
  const { data: gecerli, error: kodHata } = await sb.rpc("kurulum_kod_dogrula", { p_kod: kod });
  if (kodHata) return hata("Kod denetlenemedi; birazdan yeniden dene.", 502);
  if (gecerli !== true) {
    /* 32 (G-09): 5 hatalı denemeden sonra 15 dakika kilit — neden açıkça söylenir */
    const { data: bekleme } = await sb.rpc("kurulum_kod_bekleme");
    const sn = typeof bekleme === "number" ? bekleme : 0;
    if (sn > 0) {
      return hata(`Çok fazla hatalı deneme: kurulum kodu ${Math.ceil(sn / 60)} dakika kilitli. Sonra yeniden dene.`, 429);
    }
    return hata("Kurulum kodu yanlış ya da süresi dolmuş. Kodun kaybolduysa veritabanında `select * from public.kurulum_kodu_uret();` çalıştırıp yenisini al.", 400);
  }

  /* 3 — tarayıcıda başka hesabın oturumu açıksa önce kapanıyor */
  const { data: mevcut } = await sb.auth.getUser();
  if (mevcut.user && mevcut.user.email?.toLowerCase() !== eposta) await sb.auth.signOut({ scope: "local" });

  if (hesapVar) {
    const { error } = await sb.auth.signInWithPassword({ email: eposta, password: sifre });
    if (error) return hata("E-posta ya da şifre yanlış.", 400);
  } else {
    const { data, error } = await sb.auth.signUp({
      email: eposta,
      password: sifre,
      options: { data: { first_name: ad, last_name: soyad, full_name: `${ad} ${soyad}` } },
    });
    if (error) {
      const var_ = /already|registered|exists/i.test(error.message);
      if (var_) return hata("Bu e-postayla hesap var; “Hesabım var” seçeneğiyle şifrenle devam et.", 409);
      const zayif = /password|weak|short/i.test(error.message);
      return hata(zayif ? "Şifre kabul edilmedi: daha uzun ve tahmin edilmesi zor bir şifre seç." : "Hesap açılamadı.", zayif ? 400 : 502);
    }
    if (!data.session) {
      /* Yeni hesap veritabanında onaylı açılıyor (kayit_otomatik_onay); Auth oturum döndürmediyse şifreyle gir */
      const { error: girHata } = await sb.auth.signInWithPassword({ email: eposta, password: sifre });
      if (girHata) {
        return hata("Hesap açıldı ama oturum açılamadı (e-posta onayı bekleniyor olabilir). Onaydan sonra “Hesabım var” seçeneğiyle aynı kodla devam et.", 502);
      }
    }
  }

  /* 4 */
  const { data: sonuc, error: olHata } = await sb.rpc("kurulum_kurucu_ol", { p_kod: kod });
  if (olHata) return hata("Kurucu atanamadı; birazdan yeniden dene.", 502);
  const s = sonuc as { ok?: boolean; neden?: string; kurucu?: boolean } | null;
  if (!s?.ok) {
    return hata(KURULUM_NEDEN[s?.neden ?? ""] ?? "Kurucu atanamadı.", s?.neden === "kurulum_bitti" ? 409 : 400);
  }
  return NextResponse.json({ ok: true, kurucu: Boolean(s.kurucu) });
}
