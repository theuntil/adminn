/* ŞİFRE GÜCÜ SINAVI (30k)       çalıştır:  npm test */
import { sifreGucu, EN_AZ_PUAN } from "./sifre-gucu";

let ok = 0, top = 0;
const es = (ad: string, kosul: boolean, ayrinti?: unknown) => {
  top++;
  if (kosul) ok++;
  else console.log(`  ✗ ${ad}`, ayrinti ?? "");
};

const g = (s: string, k: string[] = []) => sifreGucu(s, k);
es("boş", g("").puan === 0 && g("").ipucu === null);
es("kısa (9) çok zayıf", g("Ab3$efgh9").puan === 0 && g("Ab3$efgh9").ipucu === "En az 10 karakter");
es("yaygın şifre", g("1234567890").puan === 0 && g("password1!").puan === 0, g("password1!"));
es("yaygın Türkçe", g("galatasaray").puan === 0 && g("Parola123").puan === 0);
es("tek çeşit kısa: zayıf altı", g("abcxyzklmn").puan < EN_AZ_PUAN, g("abcxyzklmn"));
es("tekrar cezalı", g("Aaaaaaaa1!xyz").puan < 3, g("Aaaaaaaa1!xyz"));
es("sıra cezalı", g("Xy!1234kalem").puan < g("Xy!9371kalem").puan, [g("Xy!1234kalem"), g("Xy!9371kalem")]);
es("çeşitli 12: orta ya da üstü", g("Kalem-Defter7").puan >= EN_AZ_PUAN, g("Kalem-Defter7"));
es("uzun cümle güçlü", g("mavi kedi sabah denize koştu").puan >= 3, g("mavi kedi sabah denize koştu"));
es("uzun ve çeşitli çok güçlü", g("Ç1ftlik-Yolu!Akşam2026").puan === 4, g("Ç1ftlik-Yolu!Akşam2026"));
es("adını içeren en çok zayıf", g("EceYilmaz!2026#x", ["Ece Yılmaz", "ece.yilmaz@kuzeybatihaber.com.tr"]).puan <= 1,
  g("EceYilmaz!2026#x", ["Ece Yılmaz", "ece.yilmaz@kuzeybatihaber.com.tr"]));
es("e-posta parçası", g("kuzeybatihaber-gizli-99", ["ece@kuzeybatihaber.com.tr"]).ipucu === "Adını ya da e-posta adresini kullanma");
es("güçlüde ipucu yok", g("Ç1ftlik-Yolu!Akşam2026").ipucu === null);
es("etiketler", g("").etiket === "Çok zayıf" && g("Ç1ftlik-Yolu!Akşam2026").etiket === "Çok güçlü");

console.log(`\nşifre gücü: ${ok}/${top}`);
if (ok !== top) process.exit(1);
