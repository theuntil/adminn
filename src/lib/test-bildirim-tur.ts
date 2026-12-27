/* 43: bildirim kutusu türleri — gruplama ve e-posta durumu */
import { epostaDurumu, epostaYamasi, turGrubu, TUR_GRUPLARI, type EpostaDurumu } from "./bildirim-tur";

let fail = 0, okSay = 0;
function check(ad: string, kosul: boolean) {
  if (kosul) okSay++; else { fail++; console.log("FAIL", ad); }
}

/* Veritabanındaki gerçek türler (kurulum: bildirim_turleri) */
const T: Array<[string, boolean, string[], string]> = [
  ["guvenlik", false, ["reader", "author", "editor", "admin", "reklam"], "herkes"],
  ["yorum_yaniti", false, ["reader", "author", "editor", "admin", "reklam"], "herkes"],
  ["takip_haber", false, ["reader", "author", "editor", "admin", "reklam"], "herkes"],
  ["sistem", false, ["reader", "author", "editor", "admin", "reklam"], "herkes"],
  ["haber_yorum", true, ["author", "editor", "admin"], "yazar"],
  ["haber_karar", true, ["author", "editor", "admin"], "yazar"],
  ["yeni_takipci", true, ["author", "editor", "admin"], "yazar"],
  ["haber_onay_bekliyor", true, ["editor", "admin"], "yonetim"],
  ["sikayet_yeni", true, ["editor", "admin"], "yonetim"],
  ["davet_kabul", true, ["admin"], "yonetim"],
  ["saglayici_hata", true, ["admin"], "yonetim"],
  ["reklam_durum", true, ["reklam"], "reklam"],
];
for (const [kod, panel, roller, beklenen] of T) check(`grup: ${kod}`, turGrubu({ panel, olasi_roller: roller }) === beklenen);
check("grup: her grup listede", T.every(([, p, r]) => TUR_GRUPLARI.some((g) => g.k === turGrubu({ panel: p, olasi_roller: r }))));
check("grup: sıra herkes→yazar→yönetim→reklam", TUR_GRUPLARI.map((g) => g.k).join(",") === "herkes,yazar,yonetim,reklam");

check("e-posta: kapalı", epostaDurumu({ eposta: false, eposta_varsayilan: true }) === "kapali");
check("e-posta: isteyene", epostaDurumu({ eposta: true, eposta_varsayilan: false }) === "istege");
check("e-posta: herkese", epostaDurumu({ eposta: true, eposta_varsayilan: true }) === "acik");
for (const d of ["kapali", "istege", "acik"] as EpostaDurumu[]) check(`e-posta: gidiş-dönüş ${d}`, epostaDurumu(epostaYamasi(d)) === d);
check("e-posta: kapalı yaması", JSON.stringify(epostaYamasi("kapali")) === JSON.stringify({ eposta: false, eposta_varsayilan: false }));

console.log(`bildirim-tur: ${okSay} ok, ${fail} fail`);
if (fail) process.exit(1);
