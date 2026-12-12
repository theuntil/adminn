/** Ayarlar › E-posta › Genel (30x): istatistik ve ayar metinleri */
import {
  cfgMetni, gonderenAdi, gunlukOku, istatistikOzeti, kotaMetni, sinirMetni, tamSayiHatasi, yanitAdresiHatasi,
} from "./eposta-ozet";

let ok = 0;
const hatalar: string[] = [];
function es(ad: string, gelen: unknown, beklenen: unknown) {
  const a = JSON.stringify(gelen), b = JSON.stringify(beklenen);
  if (a === b) { ok++; console.log(`  ok   ${ad}`); } else { hatalar.push(ad); console.log(`  HATA ${ad}\n       gelen:    ${a}\n       beklenen: ${b}`); }
}

const gun = (i: number, g: number, h = 0) => ({ gun: `2026-12-${String(i).padStart(2, "0")}`, gonderilen: g, hata: h, iptal: 0 });
const ist = {
  gunluk: Array.from({ length: 30 }, (_, i) => gun(i + 1, i < 23 ? 1 : i + 1, i === 3 ? 2 : 0)),
  bugun: { gonderilen: 30, limit: 2000, acik: true },
  isci: { ayakta: true, son_sinyal: "2026-12-11T18:00:00Z" },
};
const o = istatistikOzeti(ist, { daily_limit: 500 });
es("bugün: gönderilen, tavan (istatistikteki öncelikli), yüzde", o.bugun, { gonderilen: 30, tavan: 2000, yuzde: 2 });
es("son 7 gün: toplam ve günler", o.hafta, { gonderilen: 24 + 25 + 26 + 27 + 28 + 29 + 30, gunler: [24, 25, 26, 27, 28, 29, 30] });
es("hatalı: 30 günün toplamı", o.hata, 2);
es("işçi", o.isci, { ayakta: true, sonSinyal: "2026-12-11T18:00:00Z" });
es("boş istatistik: sıfırlar, tavan ayardan", istatistikOzeti(null, { daily_limit: 500 }),
  { bugun: { gonderilen: 0, tavan: 500, yuzde: 0 }, hafta: { gonderilen: 0, gunler: [] }, hata: 0, isci: { ayakta: false, sonSinyal: null } });
es("bozuk satırlar sıfır sayılır", gunlukOku({ gunluk: [{ gonderilen: "x", hata: -3 }, null] }), [{ gun: null, gonderilen: 0, hata: 0 }, { gun: null, gonderilen: 0, hata: 0 }]);
es("tavan yoksa yüzde yok", istatistikOzeti({ bugun: { gonderilen: 3 } }, {}).bugun, { gonderilen: 3, tavan: null, yuzde: null });
es("yüzde 100'de durur", istatistikOzeti({ bugun: { gonderilen: 900, limit: 100 } }, {}).bugun.yuzde, 100);

es("kota: GB, MB, sınırsız", [kotaMetni(2048), kotaMetni(5120), kotaMetni(1536), kotaMetni(500), kotaMetni(0), kotaMetni(null)],
  ["2 GB", "5 GB", "1,5 GB", "500 MB", "Sınırsız", "—"]);
es("saatlik sınır", [sinirMetni(100), sinirMetni(2500), sinirMetni(0), sinirMetni(null)], ["Saatte 100 posta", "Saatte 2.500 posta", "Kapalı", "Kapalı"]);
es("gönderen adı: botun sırası (sistem adı, eski bülten adı, marka adı), boşsa yok", [
  gonderenAdi({ sys_from_name: " Kuzeybatı ", from_name: "Eski", brand_name: "Marka" }),
  gonderenAdi({ sys_from_name: "", from_name: "Eski", brand_name: "Marka" }),
  gonderenAdi({ brand_name: "Marka" }), gonderenAdi({}), gonderenAdi(null),
], ["Kuzeybatı", "Eski", "Marka", "", ""]);
es("ayar metni", [cfgMetni({ reply_to: " destek@k.com " }, "reply_to"), cfgMetni({}, "reply_to"), cfgMetni({ reply_to: 5 }, "reply_to")], ["destek@k.com", "", ""]);
es("tam sayı denetimi", [tamSayiHatasi("100", 100000), tamSayiHatasi("0", 100), tamSayiHatasi("100001", 100000) !== null, tamSayiHatasi("-1", 10) !== null, tamSayiHatasi("1.5", 10) !== null],
  [null, null, true, true, true]);
es("yanıt adresi: boş olur, geçersiz olmaz", [yanitAdresiHatasi(""), yanitAdresiHatasi("destek@k.com"), yanitAdresiHatasi("destek@") !== null], [null, null, true]);

console.log(`\ne-posta özeti: ${ok}/${ok + hatalar.length}`);
if (hatalar.length) process.exit(1);
