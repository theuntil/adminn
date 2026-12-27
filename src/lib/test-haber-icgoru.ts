/**
 * Haber içgörüleri yardımcıları sınavı (30k · YAMA 299): adres parçası beyaz listesi
 * (prototip zinciri dahil, "toString" gibi miras anahtarlar yok), süre metni, cihaz ve
 * ülke adları, seri etiketleri İstanbul saatinde.
 */
import { cihazAdi, icgoruSekmesi, seriNoktalari, sureMetni, ulkeAdi } from "./haber-icgoru";

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}

check("adres: dört sekme", icgoruSekmesi("istatistik") === "istatistik" && icgoruSekmesi("begenenler") === "begeni"
  && icgoruSekmesi("kaydedenler") === "kayit" && icgoruSekmesi("yorumlar") === "yorumlar");
check("adres: bilinmeyen ve miras anahtar yok", icgoruSekmesi("duzenle") === null && icgoruSekmesi("toString") === null
  && icgoruSekmesi("__proto__") === null && icgoruSekmesi("") === null);
check("süre", sureMetni(0) === "—" && sureMetni(45) === "45 sn" && sureMetni(65) === "1 dk 05 sn" && sureMetni(NaN) === "—");
check("cihaz", cihazAdi("mobile") === "Telefon" && cihazAdi("Desktop") === "Bilgisayar" && cihazAdi("tv") === "tv");
check("ülke", ulkeAdi("TR") === "Türkiye" && ulkeAdi("de") === "Almanya" && ulkeAdi("??") === "Bilinmiyor", [ulkeAdi("TR"), ulkeAdi("de")]);
const saatlik = seriNoktalari([{ t: "2026-12-04T11:00:00Z", n: 3 }], "24s");
const gunluk = seriNoktalari([{ t: "2026-12-03T21:00:00Z", n: 5 }], "7g");
check("seri: saat İstanbul'da", saatlik[0]?.etiket === "14:00" && saatlik[0]?.deger === 3, saatlik);
check("seri: gün İstanbul'da", gunluk[0]?.etiket === "4 Ara" && gunluk[0]?.deger === 5, gunluk);

console.log(`\n${pass} ok, ${fail} fail`);
if (fail > 0) process.exit(1);
