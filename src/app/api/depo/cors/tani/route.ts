import { NextResponse, type NextRequest } from "next/server";
import { apiYetki } from "@/lib/admin";
import { ayniKoken } from "@/lib/posta-servisi";
import { hizSiniri } from "@/lib/rate-limit";
import { r2CorsOku, r2CorsSina, r2CorsYaz } from "@/lib/r2";
import { corsBirlestir, corsKaynagi, onerilenKaynaklar } from "@/lib/depo-cors";
import { izinVar } from "@/lib/yetki";
import { jsonGovde } from "@/lib/govde";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * 35 · YÜKLEME DÜŞTÜ: NEDEN? (tarayıcı R2'ye PUT'ta yanıt alamadığında çağırır)
 * Tarayıcı CORS engelini de ağ kopmasını da aynı "yanıt yok" diye bildiriyor; panel hangisi olduğunu
 * bilmeden "CORS" diyordu. Burada bot, bu panelin adresiyle tarayıcının ön isteğini kovaya gönderir:
 *   izinli     → kova izin veriyor: sorun ağda (yeniden dene)
 *   onarildi   → izin yoktu; ayar yetkisi olan kullanıcıda kural (mevcut adresler korunarak) yazıldı ve doğrulandı
 *   izin_yok   → izin yok; onarim: "yetki_yok" (anahtar kova ayarını yazamıyor → kural Cloudflare'e elle) ya da
 *                "denenmedi" (kullanıcının ayar yetkisi yok → yöneticiye)
 *   bilinmiyor → sınanamadı (bot/depo yanıt vermedi)
 * Yalnız kendi adresi sınanır (adres isteğin geldiği alan adıyla aynı olmalı). Her personel; onarım yalnız ayar.yonet.
 */
export async function POST(req: NextRequest) {
  const y = await apiYetki("personel");
  if (!y.ok) return NextResponse.json({ error: y.error }, { status: y.status });
  if (!ayniKoken(req)) return NextResponse.json({ error: "Geçersiz istek" }, { status: 403 });
  const bekle = hizSiniri("depo-cors-tani", y.userId, 6, 60_000);
  if (bekle !== null) return NextResponse.json({ durum: "bilinmiyor", error: `Çok sık; ${bekle} sn sonra yeniden dene.` }, { status: 429 });
  const g = (await jsonGovde(req).catch(() => null)) as { kaynak?: unknown } | null;
  const kaynak = corsKaynagi(g?.kaynak);
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0]!.trim().toLowerCase();
  if (!kaynak || !host || new URL(kaynak).host !== host) {
    return NextResponse.json({ error: "Adres bu panelin adresi değil" }, { status: 400 });
  }

  const ilk = await r2CorsSina([kaynak], false);
  if (!ilk.ok || !ilk.sonuclar.length) return NextResponse.json({ durum: "bilinmiyor", ipucu: ilk.ipucu ?? null });
  if (ilk.sonuclar[0]!.izinli) return NextResponse.json({ durum: "izinli" });
  if (!izinVar(y.izinler, "ayar.yonet")) return NextResponse.json({ durum: "izin_yok", onarim: "denenmedi" });

  /* onarım: bu panel + sitenin adresi (www'li/www'siz), kovadaki mevcut adresler korunur */
  const { data } = await y.sb.rpc("kb_genel_yapilandirma");
  const site = typeof (data as { site?: unknown } | null)?.site === "string" ? (data as { site: string }).site : null;
  const onerilen = onerilenKaynaklar(kaynak, [site]);
  const mevcut = await r2CorsOku();
  const yaz = await r2CorsYaz(corsBirlestir(onerilen, mevcut.ok ? mevcut.kaynaklar : []));
  if (!yaz.ok) return NextResponse.json({ durum: "izin_yok", onarim: "yetki_yok", ipucu: yaz.ipucu ?? null });
  const son = await r2CorsSina(corsBirlestir(onerilen, mevcut.ok ? mevcut.kaynaklar : []), true);
  const izinli = son.ok && son.sonuclar.find((x) => x.kaynak === kaynak)?.izinli === true;
  return NextResponse.json(izinli ? { durum: "onarildi" } : { durum: "izin_yok", onarim: "yetki_yok", ipucu: "Kural yazıldı ama kova henüz izin vermiyor; bir dakika sonra yeniden dene." });
}
