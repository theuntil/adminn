/**
 * İLK KURULUM KODU (yama 290)
 *
 * Kod kurulum dosyasının sonunda üretilir: 24 onaltılık hane, dörderli
 * gruplar (`0E90-B7BD-813A-FC01-6CC0-1C55`). Veritabanında yalnız özeti
 * (sha256) var; burada yalnız biçim işleri yapılır, kod hiçbir yerde
 * saklanmaz ya da günlüğe yazılmaz.
 *
 * Normal biçim veritabanındaki `kb_kurulum_kodu_normal` ile AYNI:
 * büyük harf, karışabilen O/I/L → 0/1/1, onaltılık dışı karakterler atılır.
 * İkisi ayrışırsa doğru kod "yanlış" görünür; sınavı `test-kurulum-kodu.ts`.
 */
export const KOD_HANE = 24;

export function kurulumKoduNormal(girdi: string): string {
  return girdi
    .toUpperCase()
    .replace(/[OIL]/g, (h) => (h === "O" ? "0" : "1"))
    .replace(/[^0-9A-F]/g, "");
}

/** Yazarken biçimle: en çok 24 hane, dörderli tire */
export function kurulumKoduBicimle(girdi: string): string {
  const ham = kurulumKoduNormal(girdi).slice(0, KOD_HANE);
  return ham.replace(/(.{4})(?=.)/g, "$1-");
}

export function kurulumKoduTamMi(girdi: string): boolean {
  return kurulumKoduNormal(girdi).length === KOD_HANE;
}

/** Veritabanının ret nedenleri → okunur ileti */
export const KURULUM_NEDEN: Record<string, string> = {
  kurulum_bitti: "Kurulum zaten tamamlanmış: bu panelde bir yönetici var. Giriş ekranından gir.",
  kod_yok: "Geçerli kurulum kodu yok. Veritabanında `select * from public.kurulum_kodu_uret();` çalıştırıp yeni kod al.",
  suresi_doldu: "Kurulum kodunun süresi dolmuş. Veritabanında `select * from public.kurulum_kodu_uret();` çalıştırıp yeni kod al.",
  kod: "Kurulum kodu yanlış.",
  profil_yok: "Hesabın profili oluşmamış. Birkaç saniye sonra yeniden dene.",
  hesap_kapali: "Bu hesap kapatılmış; kurucu olamaz. Başka bir e-postayla dene.",
};
