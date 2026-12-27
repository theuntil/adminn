/**
 * 73 — Ekip daveti kabulü (saf; test-davet-kabul.ts sınıyor).
 *   • Kayıtlı hesaba gelen istek: kişi şifresiyle ya da Google/Apple ile girer; tarayıcıda o hesabın oturumu açıksa
 *     şifre sorulmaz (veritabanı da yalnız davetin hesabının kabul etmesine izin verir).
 *   • Google/Apple dönüşü (/auth/callback): ekipte olmayan hesabın oturumu yalnız geçerli bir davet sayfasına dönerken
 *     ve davet o hesabın e-postasına aitse açık kalır; başka her durumda kapanır.
 */

/** "/davet/<64 onaltılık>" ise anahtar, değilse null */
export function davetYoluAnahtari(yol: string | null | undefined): string | null {
  const m = /^\/davet\/([0-9a-f]{64})$/.exec(String(yol ?? ""));
  return m ? m[1]! : null;
}

/** Oturumdaki e-posta davetin e-postası mı (büyük/küçük harf ve baştaki/sondaki boşluk fark etmez) */
export function oturumDavetinMi(oturumEposta: string | null | undefined, davetEposta: string | null | undefined): boolean {
  const a = String(oturumEposta ?? "").trim().toLowerCase();
  const b = String(davetEposta ?? "").trim().toLowerCase();
  return !!a && !!b && a === b;
}

/** davet_bilgi.izinler → ekranda gösterilen metinler ("Haber yayınlama (kendi)") */
export function davetIzinMetinleri(x: unknown): string[] {
  return (Array.isArray(x) ? x : []).flatMap((z) => {
    const m = z && typeof z === "object" ? (z as { metin?: unknown }).metin : null;
    return typeof m === "string" && m.trim() ? [m.trim().slice(0, 80)] : [];
  }).slice(0, 12);
}
