/**
 * Kayıtlar yardımcıları sınavı (30k · YAMA 300): `ip:` ayrıştırma, CSV kaçışı ve
 * formül enjeksiyonu koruması, eylem adları.
 */
import { aramaCoz, csvMetni, eylemAdi, type KayitSatiri } from "./kayitlar";

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}

check("arama: yalnız metin", JSON.stringify(aramaCoz(" haber  sil ")) === JSON.stringify({ q: "haber sil", ip: "" }));
check("arama: ip süzgeci ayrılıyor", JSON.stringify(aramaCoz("ip:203.0.113.5 ayar")) === JSON.stringify({ q: "ayar", ip: "203.0.113.5" }), aramaCoz("ip:203.0.113.5 ayar"));
check("arama: ortada ve büyük harf", JSON.stringify(aramaCoz("rol IP:2001:db8::1")) === JSON.stringify({ q: "rol", ip: "2001:db8::1" }), aramaCoz("rol IP:2001:db8::1"));

const r = (p: Partial<KayitSatiri>): KayitSatiri => ({
  id: 1, action: "settings_update", target: null, detail: null, created_at: "2026-12-04T10:00:00Z", ip: null,
  actor_id: null, actor_name: "Ece", actor_username: null, actor_role: "admin", grup: "ayar", ...p,
});
const csv = csvMetni([
  r({ target: '=HYPERLINK("http://kotu")', ip: "203.0.113.5", detail: { a: 'x"y' } }),
  r({ actor_name: "+Ayşe, Yılmaz", target: "-1", action: "ad_delete" }),
]);
const satirlar = csv.split("\r\n");
check("csv: başlık + 2 satır", satirlar.length === 3 && satirlar[0]!.startsWith('"Zaman","Kişi"'));
check("csv: formül hücreleri etkisiz", satirlar[1]!.includes(`"'=HYPERLINK(""http://kotu"")"`) && satirlar[2]!.includes(`"'+Ayşe, Yılmaz"`)
  && satirlar[2]!.includes(`"'-1"`), satirlar);
check("csv: ayrıntı JSON ve tırnak kaçışı", satirlar[1]!.includes(`"{""a"":""x\\""y""}"`), satirlar[1]);
check("csv: eylem adı Türkçe", satirlar[2]!.includes('"Reklam silindi","ad_delete"'));
check("eylem adı: bilinmeyen okunur", eylemAdi("yeni_bir_islem") === "yeni bir islem" && eylemAdi("role_change") === "Rol değişti");
check("eylem adı: editörün önem puanı (67)", eylemAdi("haber_onem") === "Haberin önem puanı değişti");

console.log(`\n${pass} ok, ${fail} fail`);
if (fail > 0) process.exit(1);
