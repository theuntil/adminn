/* yama 314: Ayarlar › Dil yardımcıları */
import {
  ozetOku, metinleriOku, gorunenMetinler, tamamlanma, isSuruyor, yerTutucular, yerTutucuUyumlu, bolumAdi,
  dilOnerisi, disaAktar, iceAktarimCoz, yolDegisikligi, listeDegis, dilKatalogu, dilAra,
  type DilSatiri,
} from "./dil-yonetimi";
import { BAYRAKLAR, bayrakVar } from "./bayraklar";
import { readdirSync } from "node:fs";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

const ham = {
  temel: "tr", yz: true, son: { zaman: "2026-12-09T10:00:00Z", kim: "Yönetici" },
  temel_yollar: { seg: { news: "haber", account: "hesabim" }, hizmet: { weather: "hava-durumu" }, hesap: { new: "yeni" } },
  yedek_yollar: { seg: { news: "news", account: "account" }, hizmet: { weather: "weather" }, hesap: { new: "new" } },
  diller: [
    { kod: "tr", ad: "Türkçe", ad_tr: "Türkçe", yon: "ltr", etiket: "tr-TR", bayrak: "tr", durum: "yayinda", varsayilan: true, sira: 0, yollar: {}, kaynak: 1100, yerlesik: true, cevrilen: 0, makine: 0, eski: 0, degisen: 3, is: null },
    { kod: "fa", ad: "فارسی", ad_tr: "Farsça", yon: "rtl", etiket: "fa-IR", bayrak: "ir", durum: "taslak", varsayilan: false, sira: 20, yollar: { seg: { news: "akhbar" } },
      kaynak: 1100, yerlesik: false, cevrilen: 550, makine: 500, eski: 2, degisen: 552,
      is: { id: 7, durum: "calisiyor", kapsam: "eksik", toplam: 552, yapilan: 100, atlanan: 2, hata: null } },
    { kod: "X1", ad: "bozuk" },
    { kod: "en", ad: "English", yon: "yanlis", bayrak: "GB1", durum: "?", kaynak: 1015, yerlesik: true, cevrilen: 1015, is: { durum: "bilinmez" } },
  ],
};
const o = ozetOku(ham);
const dil = (i: number): DilSatiri => { const x = o.diller[i]; if (!x) throw new Error(`dil yok: ${i}`); return x; };
es("geçersiz dil atlandı", o.diller.map((d) => d.kod), ["tr", "fa", "en"]);
es("fa sağdan sola, iş sürüyor", [dil(1).yon, isSuruyor(dil(1).is), dil(1).is?.yapilan], ["rtl", true, 100]);
es("bozuk alanlar düzeltildi", [dil(2).yon, dil(2).bayrak, dil(2).durum, dil(2).is], ["ltr", null, "taslak", null]);
es("yollar", [o.temelYollar.seg.account, o.yedekYollar.hizmet.weather, dil(1).yollar.seg.news], ["hesabim", "weather", "akhbar"]);
es("yz ve son", [o.yz, o.son?.kim], [true, "Yönetici"]);
es("yapay zekâ listeleri yoksa null", o.ai, null);
const o2 = ozetOku({ ...ham, ai: { acik: true, ceviri: true, baslik: false, diller: ["en", "fa", "X"], baslik_dilleri: [] } });
es("yapay zekâ listeleri", o2.ai && [o2.ai.diller, o2.ai.baslik], [["en", "fa"], false]);
es("liste değiştir", [listeDegis(["en", "fa"], "fa", false), listeDegis(["en"], "fa", true), listeDegis(["fa"], "fa", true)], [["en"], ["en", "fa"], ["fa"]]);
es("tamamlanma", [tamamlanma(dil(0)), tamamlanma(dil(1)), tamamlanma(dil(2))], [100, 50, 100]);
es("boş yanıt", ozetOku(null).diller, []);

const m = metinleriOku({ metinler: [
  ["nav.home", "site", "Ana sayfa", "خانه", "makine", false],
  ["posta.merhaba", "posta", "Merhaba {ad}", null, null, false],
  ["sablon.welcome.konu", "sablon", "Hoş geldin", "x", "elle", true],
  [5, "site"], "bozuk",
] });
es("metin satırları", m.map((x) => [x.anahtar, x.grup, x.durum, x.eski]), [["nav.home", "site", "makine", false], ["posta.merhaba", "posta", null, false], ["sablon.welcome.konu", "sablon", "elle", true]]);
es("yerleşik dilde posta gizli", gorunenMetinler(m, dil(2)).map((x) => x.anahtar), ["nav.home", "sablon.welcome.konu"]);
es("yeni dilde hepsi", gorunenMetinler(m, dil(1)).length, 3);

es("yer tutucu sırası", yerTutucular("{b} ve {a} {a}"), ["{a}", "{a}", "{b}"]);
es("uyumlu", yerTutucuUyumlu("{aktor} yorumunu beğendi", "{aktor} liked your comment"), true);
es("uyumsuz", yerTutucuUyumlu("{n} dk", "minutes"), false);
es("boş çeviri uyumlu (çevrilmedi)", yerTutucuUyumlu("{n} dk", "  "), true);
es("e-posta yer tutucusu çift ayraç", yerTutucular("Merhaba {{ad}}, {n}"), ["{n}", "{{ad}}"]);
es("çift ayraç tek ayraçla karşılanmaz", yerTutucuUyumlu("Merhaba {{ad}}", "Bonjour {ad}"), false);
es("çift ayraç korunursa uyumlu", yerTutucuUyumlu("Merhaba {{ad}}", "Bonjour {{ad}}"), true);
es("bölüm adları", [bolumAdi("nav.home"), bolumAdi("posta.x"), bolumAdi("bildirim_metni.x.y"), bolumAdi("yeni.anahtar")], ["Menü", "E-posta", "Bildirim kutusu", "Yeni"]);

const fr = dilOnerisi("FR");
es("öneri fr", fr && [fr.kod, fr.adTr, fr.yon, fr.etiket, fr.bayrak], ["fr", "Fransızca", "ltr", "fr-FR", "fr"]);
const fa = dilOnerisi("fa");
es("öneri fa sağdan sola", fa && [fa.yon, fa.bayrak], ["rtl", "ir"]);
es("öneri geçersiz", dilOnerisi("f1"), null);

const d = disaAktar("fa", "فارسی", m, false);
es("dışa aktarım", [d["nav.home"], d["posta.merhaba"], typeof d._meta], ["خانه", "", "object"]);
const i = iceAktarimCoz(JSON.stringify({ _meta: { language: "fa" }, nav: { home: "خانه نو" }, "posta.merhaba": "سلام", "bilinmez.x": "y", "sablon.welcome.konu": "" }), m);
es("içe aktarım", "hata" in i ? i : [i.dil, i.metinler, i.bilinmeyen, i.uyumsuz, i.bos],
  ["fa", { "nav.home": "خانه نو", "posta.merhaba": "سلام" }, ["bilinmez.x"], ["posta.merhaba"], 1]);
es("bozuk json", "hata" in iceAktarimCoz("{", m), true);

const y = yolDegisikligi({ seg: { news: "akhbar", account: "account", search: "Bad!" }, hizmet: { weather: "" }, hesap: {} }, o.yedekYollar);
es("yol değişikliği", [y.yollar, y.hatali], [{ seg: { news: "akhbar" } }, ["seg.search"]]);

/* 33: dil ekleme penceresinin listesi */
const ud = [
  { dil: "en", ulke: "GB", sira: 1 }, { dil: "en", ulke: "US", sira: 0 }, { dil: "fr", ulke: "FR", sira: 0 }, { dil: "fr", ulke: "BE", sira: 1 },
  { dil: "de", ulke: "DE", sira: 0 }, { dil: "ku", ulke: "IQ", sira: 0 }, { dil: "sq", ulke: "AL", sira: 0 }, { dil: "tr", ulke: "TR", sira: 0 },
  { dil: "hgm", ulke: "NA", sira: 0 }, { dil: "XX!", ulke: "ZZ", sira: 0 }, { dil: "ar", ulke: "SA", sira: 0 }, { dil: "ar", ulke: "EG", sira: 1 },
];
const kt = dilKatalogu(ud, ["tr", "de"]);
es("eklenenler listede yok", kt.some((d) => d.kod === "tr" || d.kod === "de"), false);
es("bozuk kod atlanır", kt.some((d) => d.kod === "xx!"), false);
es("sık diller başta, sırayla", kt.slice(0, 4).map((d) => d.kod), ["en", "fr", "ar", "ku"]);
es("bayrak olağan bölge", kt.find((d) => d.kod === "en")?.bayrak, "us");
es("bayrak: olağan bölge listedeyse o", kt.find((d) => d.kod === "ar")?.bayrak, "eg");
es("bayrak: olağan bölge listede yoksa ilk ülke", kt.find((d) => d.kod === "ku")?.bayrak, "iq");
es("Türkçe ad", kt.find((d) => d.kod === "fr")?.adTr, "Fransızca");
es("sağdan sola", kt.find((d) => d.kod === "ar")?.yon, "rtl");
es("etiket bayraktan", kt.find((d) => d.kod === "fr")?.etiket, "fr-FR");
es("arama Türkçe ad", dilAra(kt, "fran").map((d) => d.kod), ["fr"]);
es("arama kendi adı", dilAra(kt, "Français").map((d) => d.kod), ["fr"]);
es("arama kod", dilAra(kt, "sq").map((d) => d.kod)[0], "sq");
es("arama aksansız", dilAra(kt, "arnavutca").map((d) => d.kod), ["sq"]);
es("boş arama hepsi", dilAra(kt, " ").length, kt.length);
/* bayrak dosyası: liste klasörle aynı; olağan bölgenin bayrağı yoksa bayrağı olan ülke */
const klasor = readdirSync(new URL("../../public/assets/flags/", import.meta.url)).filter((f) => /^[a-z]{2}\.svg$/.test(f)).map((f) => f.slice(0, 2)).sort();
es("bayrak listesi klasörle aynı", [...BAYRAKLAR].sort(), klasor);
const kt2 = dilKatalogu([{ dil: "fa", ulke: "IR", sira: 0 }, { dil: "fa", ulke: "AF", sira: 1 }, { dil: "ru", ulke: "RU", sira: 0 }, { dil: "ru", ulke: "KZ", sira: 1 }],
  [], (u) => u !== "IR");
es("bayrağı olmayan olağan bölge atlanır", kt2.find((d) => d.kod === "fa")?.bayrak, "af");
es("olağan bölgenin bayrağı varsa o", kt2.find((d) => d.kod === "ru")?.bayrak, "ru");
const kt3 = dilKatalogu([{ dil: "fa", ulke: "IR", sira: 0 }], [], () => false);
es("hiçbirinin bayrağı yoksa olağan bölge", kt3.find((d) => d.kod === "fa")?.bayrak, "ir");
es("Rusça bayrağı (yeni dosya)", bayrakVar("ru") && bayrakVar("RU"), true);

console.log(`\ndil yönetimi: ${ok} ok, ${hata} hata\n`);
if (hata > 0) process.exit(1);
export {};
