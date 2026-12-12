/** Ekibe davet akışı (30y): adımlar, denetimler */
import { davetAdimlari, davetEpostaHatasi, davetIlerleme, davetYerelHatasi, ilkRol, ROL_SIMGESI } from "./davet-akisi";

let gecti = 0, kaldi = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  const ok = JSON.stringify(a) === JSON.stringify(b);
  if (ok) gecti++; else { kaldi++; console.log("  ✗", ad, "→", JSON.stringify(a), "beklenen", JSON.stringify(b)); }
};

es("posta sunucusu yokken 3 adım (kurumsal adım yok)", davetAdimlari(false), ["eposta", "rol", "bitti"]);
es("posta sunucusu varken 4 adım", davetAdimlari(true), ["eposta", "rol", "posta", "bitti"]);
es("boş e-posta", davetEpostaHatasi("  "), "E-posta adresini yaz.");
es("geçersiz e-posta", davetEpostaHatasi("ayse@"), "Geçerli bir e-posta adresi yaz.");
es("geçerli e-posta (boşluklu)", davetEpostaHatasi("  ayse@ornek.com "), null);
es("çok uzun e-posta", davetEpostaHatasi(`${"a".repeat(250)}@x.com`), "Geçerli bir e-posta adresi yaz.");
es("yerel ad: Türkçe harf", davetYerelHatasi("ayşe")?.startsWith("Yalnız İngilizce"), true);
es("yerel ad: alınmış (büyük/küçük harf)", davetYerelHatasi("Haber", ["haber", "ihbar"]), "Bu adres kullanımda; başka bir ad yaz.");
es("yerel ad: geçerli", davetYerelHatasi("ayse.kaya", ["haber"]), null);
es("ilerleme: 1/3", Math.round(davetIlerleme(0, 3) * 100), 33);
es("ilerleme: son adım tam", davetIlerleme(3, 4), 1);
es("ilk rol: istenen", ilkRol(["editor", "yazar"], "editor"), "editor");
es("ilk rol: istenen yoksa Yazar", ilkRol(["editor", "yazar"], "sahip"), "yazar");
es("ilk rol: Yazar yoksa ilki", ilkRol(["analist", "editor"]), "analist");
es("ilk rol: liste boş", ilkRol([]), "");
es("yerleşik rollerin simgesi", ["sahip", "yonetici", "editor", "yazar", "moderator", "reklam", "analist"].every((k) => !!ROL_SIMGESI[k]), true);

console.log(`davet akışı: ${gecti}/${gecti + kaldi}`);
if (kaldi) process.exit(1);
