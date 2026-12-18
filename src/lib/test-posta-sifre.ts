/**
 * Personel posta kutusu adres ve parola kuralları sınavı (yama 294).
 *
 *   npx tsx src/lib/test-posta-sifre.ts
 *
 * Yerel ad vektörleri veritabanındaki kb_posta_adres_gecerli ile aynı
 * sonucu vermeli (S157'deki "a..b" ve "-ali" reddi dahil).
 */
import { sifreBaglamiOku } from "./posta-yonetim";
import { OZEL_KARAKTER, YEREL_AD, parolaDenetle, parolaUret, yerelAdDenetle } from "./posta-sifre";
import { baglam, sirAlanAdi } from "./kasa";

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}

console.log("\n=== POSTA KUTUSU ADRES VE PAROLA (yama 294) ===");

for (const y of ["ali", "ali.veli", "a_b-c.d", "x1", "9", "a".repeat(50)]) {
  check(`yerel ad geçerli: ${y.slice(0, 20)}`, yerelAdDenetle(y) === null && YEREL_AD.test(y));
}
for (const y of ["", "a..b", "-ali", "ali.", "ali veli", "çağrı", "a".repeat(51), "ali@x", "a._b"]) {
  check(`yerel ad reddedilir: ${JSON.stringify(y.slice(0, 20))}`, yerelAdDenetle(y) !== null);
}
check("yerel ad büyük harf küçültülüp denetlenir", yerelAdDenetle("Ali.Veli") === null);

const uretilen = Array.from({ length: 300 }, () => parolaUret());
check("üretilen 300 parolanın hepsi kurala uyuyor", uretilen.every((p) => parolaDenetle(p) === null),
  uretilen.find((p) => parolaDenetle(p) !== null));
check("varsayılan uzunluk 16", uretilen.every((p) => p.length === 16));
check("karışan karakter yok (I l O 0 1)", uretilen.every((p) => !/[IlO01]/.test(p)));
check("hepsi farklı", new Set(uretilen).size === uretilen.length);
check("uzunluk sınırları 12–50", parolaUret(4).length === 12 && parolaUret(99).length === 50);
check("simge kümesi kurala uygun", [...OZEL_KARAKTER].every((c) => /[^A-Za-z0-9]/.test(c) && /^[\x21-\x7E]$/.test(c)));

/* belirlenimli kaynakla: dört sınıfın her biri en az bir kez */
let tohum = 7;
const sahte = (n: number) => Uint32Array.from({ length: n }, () => (tohum = (tohum * 1103515245 + 12345) >>> 0));
const p = parolaUret(16, sahte);
check("sahte kaynakla da dört sınıf", /[A-Z]/.test(p) && /[a-z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p));

const red: [string, string][] = [
  ["Kisa1!", "8"], ["a".repeat(51), "50"], ["Gizli Parola1!", "Boşluk"], ["Güçlüparola1!", "İngilizce"],
  ["guclu-parola1", "büyük"], ["GUCLU-PAROLA1", "küçük"], ["Guclu-Parola", "rakam"], ["GucluParola12", "simge"],
];
for (const [g, beklenen] of red) {
  const s = parolaDenetle(g);
  check(`parola reddi: ${beklenen}`, s !== null && s.includes(beklenen), s);
}
check("geçerli elle parola", parolaDenetle("Yeni-Parola-2026") === null);

/* yama 317i: panel parolayı posta sunucusunun adına bağlı bağlamla şifreler (veritabanı verir: kasa.baglam);
   bot aynı bağlamla çözer (isciler/haber-bot/src/posta/test-posta.ts). Üç taraf aynı kuralı kullanır. */
check("şifre bağlamı: stalwart/posta_sifre@<sunucu adı>",
  baglam("stalwart", "posta_sifre", sirAlanAdi("stalwart", { adres: "https://Posta.Kuzeybatihaber.com.tr" }))
    === "stalwart/posta_sifre@posta.kuzeybatihaber.com.tr"
  && sifreBaglamiOku("stalwart/posta_sifre@posta.kuzeybatihaber.com.tr") !== null
  && sifreBaglamiOku("hostinger/posta_sifre@developers.hostinger.com") === null);

console.log(`\n${pass} ok, ${fail} hata`);
if (fail) process.exit(1);
