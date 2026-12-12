import "server-only";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAuthedClient } from "./supabase/server";
import { izinleriOku, izinVar, panelKipi, type Izinler } from "./yetki";

/**
 * PANEL API YETKİSİ (yama 315: izinlerden)
 *
 * Panelin sayfaları istemcide tek kabukta çiziliyor (prototip); sayfa ve menü kararı
 * `lib/yetki.ts`te. Bu dosya `/api/**` rotalarının kapısı: rota ROLÜ değil, İZNİ soruyor.
 * İzinler veritabanından (`benim_yetkilerim()`): roller, kişiye özel izinler ve rolün iki
 * adım kapısı orada uygulanıyor. Uçların kendisi de `kb_yetki` ile denetliyor; iki katman.
 *
 * ⚠ Yeni bir `/api/**` rotası eklerken İLK satır `apiYetki(...)` olmalı.
 */

/** Oturumun izinleri — veritabanının kararı (iki adım yapılmadıysa boş) */
export async function oturumIzinleri(sb: SupabaseClient): Promise<Izinler> {
  const { data } = await sb.rpc("benim_yetkilerim");
  return izinleriOku((data as { izinler?: unknown } | null)?.izinler);
}

/**
 * Oturum — İSTEK BAŞINA BİR KEZ (React `cache()`; istekler arasında paylaşılmaz).
 *
 * İKİ ADIMLI DOĞRULAMA: doğrulanmış bir TOTP etkeni olan hesap, oturum anahtarı `aal2`
 * olana kadar rota çağıramaz. Veritabanı da aynı kuralı uyguluyor (rolün kapısı); burada
 * yalnız doğru hata iletisi için bakılıyor. Anahtar `getUser()` ile sunucuda doğrulandı.
 */
export const oturumGetir = cache(async () => {
  const sb = await createAuthedClient();
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return { sb, user: null, izinler: {} as Izinler, mfaGerekli: false };

  const etkenler = (auth.user.factors ?? []) as { status?: string }[];
  let mfaGerekli = false;
  if (etkenler.some((f) => f.status === "verified")) {
    const { data: { session } } = await sb.auth.getSession();
    let aal: unknown = null;
    try {
      const yuk = session?.access_token?.split(".")[1];
      if (yuk) aal = JSON.parse(Buffer.from(yuk, "base64url").toString("utf8")).aal;
    } catch { /* bozuk anahtar: doğrulanmamış say */ }
    mfaGerekli = aal !== "aal2";
  }

  return { sb, user: auth.user, izinler: await oturumIzinleri(sb), mfaGerekli };
});

/**
 * API ROTALARI İÇİN YETKİ KAPISI.
 *
 * @param gerek  "personel": panele giren herkes (en az bir izin) · ya da izin kodu
 *               ("ayar.yonet", "kullanici.yonet"…): o izin TAM kapsamla
 * @param kendiYeter  izin kodunda "kendi" kapsamı da yeter
 *
 * `if (!auth.user)` yetki değil, yalnızca kimliktir: rota izni kendisi doğruluyor.
 * `redirect()` API'de kullanılamaz (yönlendirme fırlatır), o yüzden sonuç döndürüyor.
 */
export async function apiYetki(
  gerek: "personel" | string = "personel",
  kendiYeter = false,
): Promise<
  | { ok: true; sb: SupabaseClient; izinler: Izinler; userId: string }
  | { ok: false; status: 401 | 403; error: string }
> {
  const { sb, user, izinler, mfaGerekli } = await oturumGetir();
  if (!user) return { ok: false, status: 401, error: "Giriş gerekli" };
  if (mfaGerekli) return { ok: false, status: 401, error: "İki adımlı doğrulama gerekli" };
  if (!panelKipi(izinler)) return { ok: false, status: 403, error: "Yetkisiz" };
  if (gerek !== "personel" && !izinVar(izinler, gerek, kendiYeter)) {
    return { ok: false, status: 403, error: "Yetkisiz" };
  }
  return { ok: true, sb, izinler, userId: user.id };
}
