/**
 * KASA ANAHTARININ PAROLALI YEDEĞİ (32 · S-04)
 *
 * Kasa anahtarı yalnız yönetim konteynerinin diskinde (/app/veri/kasa.anahtar). Disk kaybolursa panelde
 * girilen bütün sağlayıcı sırları yeniden girilmek zorunda kalırdı; ikinci güvenli kopya yoktu.
 *
 * Yedek: anahtar (ve varsa eski anahtar) yöneticinin seçtiği parolayla şifrelenir —
 *   scrypt (N=2^15, r=8, p=1) → 32 bayt anahtar → AES-256-GCM. Ek doğrulanmış veri: biçim adı.
 * Tek satırlık biçim (ortam değişkenine yapıştırılabilir):
 *   kbky1.<tuz>.<iv>.<etiket>.<şifreli>   (base64url)
 * Geri yükleme: Dokploy'da KB_KASA_YEDEGI (bu satır) ve KB_KASA_YEDEK_PAROLASI tanımlanır, konteyner
 * yeniden başlar; diskte anahtar yoksa süreç yöneticisi çözer ve diske yazar. Sonra iki değişken silinir.
 * Saf modül: sınanabilir (calistir/test-kasa-yedek.mjs).
 */
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";

const ONEK = "kbky1";
const KDF = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const EK = Buffer.from("kuzeybati-kasa-yedegi-1", "utf8");
const b64 = (b) => Buffer.from(b).toString("base64url");
const b64coz = (s) => Buffer.from(s, "base64url");

export const PAROLA_EN_AZ = 12;

export function parolaHatasi(parola) {
  if (typeof parola !== "string") return "Parola gerekli";
  if (parola.length < PAROLA_EN_AZ) return `Parola en az ${PAROLA_EN_AZ} karakter olmalı`;
  if (parola.length > 200) return "Parola çok uzun";
  return null;
}

/** paket: { anahtar, eski?, kimlik? } → tek satırlık yedek */
export function yedekSifrele(paket, parola) {
  const h = parolaHatasi(parola);
  if (h) throw new Error(h);
  if (!paket || typeof paket.anahtar !== "string" || !paket.anahtar) throw new Error("Kasa anahtarı yok");
  const tuz = randomBytes(16);
  const iv = randomBytes(12);
  const anahtar = scryptSync(parola.normalize("NFC"), tuz, 32, KDF);
  const sifre = createCipheriv("aes-256-gcm", anahtar, iv);
  sifre.setAAD(EK);
  const acik = Buffer.from(JSON.stringify({
    anahtar: paket.anahtar, eski: paket.eski || null, kimlik: paket.kimlik ?? null, olusturuldu: new Date().toISOString(),
  }), "utf8");
  const veri = Buffer.concat([sifre.update(acik), sifre.final()]);
  return [ONEK, b64(tuz), b64(iv), b64(sifre.getAuthTag()), b64(veri)].join(".");
}

/** tek satırlık yedek + parola → { anahtar, eski, kimlik, olusturuldu }; yanlış parola ya da bozuk yedek: hata */
export function yedekCoz(satir, parola) {
  const p = String(satir ?? "").trim().split(".");
  if (p.length !== 5 || p[0] !== ONEK) throw new Error("Yedek biçimi tanınmadı (kbky1 bekleniyor)");
  const [, tuz, iv, etiket, veri] = p;
  const anahtar = scryptSync(String(parola ?? "").normalize("NFC"), b64coz(tuz), 32, KDF);
  try {
    const coz = createDecipheriv("aes-256-gcm", anahtar, b64coz(iv));
    coz.setAAD(EK);
    coz.setAuthTag(b64coz(etiket));
    const acik = Buffer.concat([coz.update(b64coz(veri)), coz.final()]).toString("utf8");
    const j = JSON.parse(acik);
    if (!j || typeof j.anahtar !== "string") throw new Error("içerik");
    return j;
  } catch {
    throw new Error("Parola yanlış ya da yedek bozuk");
  }
}
