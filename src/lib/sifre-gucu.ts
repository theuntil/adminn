/* ══════════════════════════════════════════════════════════════
   ŞİFRE GÜCÜ (30k · prototip Profil: "yeni şifre + güç ölçer")

   Ağdan bağımsız, açıklanabilir kaba bir ölçü: uzunluk, karakter
   çeşitliliği; yaygın şifre, tekrar, sıra ve kişinin kendi adı/adresi
   cezalı. Amaç kullanıcıyı yönlendirmek; asıl sınır sunucuda (en az
   uzunluk, kimlik servisinin zayıf şifre reddi).
   ══════════════════════════════════════════════════════════════ */

export type GucPuani = 0 | 1 | 2 | 3 | 4;
export interface Guc { puan: GucPuani; etiket: string; ipucu: string | null }

export const ETIKET: Record<GucPuani, string> = {
  0: "Çok zayıf", 1: "Zayıf", 2: "Orta", 3: "Güçlü", 4: "Çok güçlü",
};

/* En yaygın şifrelerden kısa bir seçki (küçük harf, Türkçe olanlar dahil) */
const YAYGIN = new Set([
  "123456", "1234567", "12345678", "123456789", "1234567890", "12345678910", "111111", "000000", "123123",
  "password", "password1", "passw0rd", "qwerty", "qwerty123", "qwertyuiop", "asdfgh", "asdfghjkl", "zxcvbnm",
  "abc123", "iloveyou", "admin", "admin123", "welcome", "letmein", "monkey", "dragon", "football", "baseball",
  "sifre", "sifre123", "şifre", "parola", "parola123", "galatasaray", "fenerbahce", "besiktas", "trabzonspor",
  "istanbul", "ankara", "turkiye", "türkiye", "kuzeybati", "kuzeybatihaber", "haber", "haber123", "merhaba",
]);

function siradaMi(s: string): boolean {
  const k = s.toLowerCase();
  const diziler = ["0123456789", "abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
  for (const d of diziler) {
    for (let i = 0; i + 4 <= d.length; i++) {
      const p = d.slice(i, i + 4);
      if (k.includes(p) || k.includes([...p].reverse().join(""))) return true;
    }
  }
  return false;
}

/**
 * @param sifre    değerlendirilecek şifre
 * @param kisisel  kişinin adı, kullanıcı adı, e-posta adresi (içeriyorsa cezalı)
 */
export function sifreGucu(sifre: string, kisisel: Array<string | null | undefined> = []): Guc {
  const s = sifre ?? "";
  if (!s) return { puan: 0, etiket: ETIKET[0], ipucu: null };
  const kucuk = s.toLocaleLowerCase("tr-TR");
  if (s.length < 10) return { puan: 0, etiket: ETIKET[0], ipucu: "En az 10 karakter" };
  if (YAYGIN.has(kucuk) || YAYGIN.has(kucuk.replace(/[^a-zçğıöşü0-9]/g, ""))) {
    return { puan: 0, etiket: ETIKET[0], ipucu: "Çok yaygın bir şifre" };
  }

  let puan = 0;
  if (s.length >= 10) puan++;
  if (s.length >= 14) puan++;
  if (s.length >= 18) puan++;
  const cesit = [/[a-zçğıöşü]/, /[A-ZÇĞİÖŞÜ]/, /\d/, /[^A-Za-zÇĞİÖŞÜçğıöşü\d]/].filter((r) => r.test(s)).length;
  if (cesit >= 3) puan++;
  if (cesit <= 1 && s.length < 18) puan--;

  let ipucu: string | null = null;
  if (/(.)\1{3,}/.test(s)) { puan -= 2; ipucu = "Aynı karakteri art arda tekrarlama"; }
  if (siradaMi(s)) { puan -= 1; ipucu = ipucu ?? "1234, abcd, qwer gibi sıralardan kaçın"; }
  const parcalar = kisisel
    .flatMap((x) => (x ?? "").toLocaleLowerCase("tr-TR").split(/[@.\s_-]+/))
    .filter((x) => x.length >= 3);
  if (parcalar.some((p) => kucuk.includes(p))) { puan = Math.min(puan, 1); ipucu = "Adını ya da e-posta adresini kullanma"; }

  const p = Math.max(0, Math.min(4, puan)) as GucPuani;
  if (!ipucu && p < 3) {
    ipucu = s.length < 14 ? "Daha uzun bir şifre (14+) ya da birkaç kelimelik bir cümle dene" : "Büyük harf, rakam ya da simge ekle";
  }
  return { puan: p, etiket: ETIKET[p], ipucu: p >= 3 ? null : ipucu };
}

/** Panel hesapları için kabul eşiği: en az "Orta" */
export const EN_AZ_PUAN: GucPuani = 2;
