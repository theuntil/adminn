/**
 * BASİT HIZ SINIRI — PANEL UÇLARI İÇİN
 *
 * Bellekte tutulan sayaç. Tek konteyner varsayımıyla çalışıyor;
 * Dokploy'da panel tek örnek olarak koşuyor. Birden fazla örnek
 * olursa sınır örnek başına uygulanır — yine de sınırsızdan iyi.
 *
 * ⚠ BU DOSYA `kuzeybati-web/src/lib/rate-limit.ts` İLE AYNI
 *   MANTIĞI TAŞIYOR. Birini düzeltirken diğerine de bak.
 */
import { ipKovasi } from "./ip-kova";

type Kayit = { sayac: number; sifirlama: number };
const kovalar = new Map<string, Map<string, Kayit>>();

let sonTemizlik = 0;

function temizle(simdi: number): void {
  /* Dakikada bir süresi geçmiş kayıtları at — bellek şişmesin */
  if (simdi - sonTemizlik < 60_000) return;
  sonTemizlik = simdi;
  for (const kova of kovalar.values()) {
    for (const [k, v] of kova) if (v.sifirlama <= simdi) kova.delete(k);
  }
}

/**
 * İstek sahibinin kimliği.
 *
 * ⚠ ZİNCİRİN SONU ALINIYOR, BAŞI DEĞİL. Traefik gelen
 * `X-Forwarded-For` başlığını SİLMİYOR, gerçek adresi SONUNA
 * ekliyor. İlk değer isteği gönderenin yazdığı şeydir; onu
 * anahtar yapan bir sınır her istekte yeni kova alır ve hiçbir
 * şeyi sınırlamaz.
 *
 * Kimlik bulunamazsa `null` dönüyor ve sınır ATLANIYOR: bir
 * avuç kimliksiz isteği geçirmek gerçek trafiği engellemekten
 * iyidir.
 */
export function istekKimligi(req: Request): string | null {
  const xff = req.headers.get("x-forwarded-for") ?? "";
  const parcalar = xff.split(",").map((x) => x.trim()).filter(Boolean);
  const son = parcalar.length ? parcalar[parcalar.length - 1] : "";
  return son || req.headers.get("x-real-ip") || null;
}

/**
 * Sınır aşıldıysa kaç saniye beklemek gerektiğini, aşılmadıysa
 * `null` döndürür.
 */
export function hizSiniri(
  ad: string,
  anahtar: string | null,
  limit: number,
  pencereMs: number,
): number | null {
  /*
   * 32 (G-03): adres bilinmiyorsa sınır ATLANMAZ — ortak "kimliksiz" kovası, yarı tavanla. Önce sınır hiç
   * uygulanmıyordu: vekil başlığını silen (konteynere doğrudan gelen) istek sınırsız deneyebilirdi.
   */
  if (!anahtar) {
    anahtar = "__kimliksiz";
    limit = Math.max(1, Math.floor(limit / 2));
  }
  /* 32: IPv6'da kova /64 önekidir (adres değiştirerek yeni kova alınamaz); IPv4, e-posta ve kimlik aynen */
  anahtar = ipKovasi(anahtar);

  const simdi = Date.now();
  temizle(simdi);

  let kova = kovalar.get(ad);
  if (!kova) { kova = new Map(); kovalar.set(ad, kova); }

  const mevcut = kova.get(anahtar);
  if (!mevcut || mevcut.sifirlama <= simdi) {
    kova.set(anahtar, { sayac: 1, sifirlama: simdi + pencereMs });
    return null;
  }

  if (mevcut.sayac >= limit) {
    return Math.max(1, Math.ceil((mevcut.sifirlama - simdi) / 1000));
  }

  mevcut.sayac += 1;
  return null;
}
