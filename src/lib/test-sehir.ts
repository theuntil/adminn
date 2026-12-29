/* 51: panelin ortak şehir penceresi — okuyucu, katlama, arama ve sıra */
import { aramaSirasi, sehirEslesir, sehirKatla, sehirlerOku, type SehirOzeti } from "./sehir";

let ok = 0, kalan = 0;
function es(ad: string, kosul: boolean, ek?: unknown) {
  if (kosul) ok++;
  else { kalan++; console.error("KALDI:", ad, ek === undefined ? "" : JSON.stringify(ek)); }
}

const ham = [
  { id: "a", name: "İstanbul", plate_code: 34, is_domestic: true, country_code: "TR" },
  { id: "b", name: "Afganistan", plate_code: null, is_domestic: false, country_code: "AF" },
  { id: "c", name: "Afyonkarahisar", plate_code: 3, is_domestic: true, country_code: "TR" },
  { id: "d", name: "Kuzey Kıbrıs Türk Cumhuriyeti", plate_code: null, is_domestic: false, country_code: "CY" },
  { id: 5, name: "bozuk" }, { id: "e" }, null, "x",
];
const l = sehirlerOku(ham);
es("okuyucu: bozuk satırlar atılır", l.length === 4 && l[0]!.ad === "İstanbul" && l[0]!.plaka === 34 && l[0]!.yurtici && l[1]!.ulke === "AF", l);
es("okuyucu: dizi değilse boş", sehirlerOku(null).length === 0 && sehirlerOku({}).length === 0);
es("katlama", sehirKatla(" İSTANBUL ") === "istanbul" && sehirKatla("Çağrı Şükrü Öz") === "cagri sukru oz" && sehirKatla("Iğdır") === "igdir");
const bul = (q: string) => l.filter((s) => sehirEslesir(s, q)).map((s) => s.id).join(",");
es("ad araması (büyük-küçük, aksan)", bul("istan") === "a,b" && bul("ISTAN") === "a,b" && bul("kıbrıs") === "d" && bul("kibris") === "d", [bul("istan"), bul("kibris")]);
es("plaka araması: yalnız Türkiye", bul("34") === "a" && bul("3") === "a,c" && bul("03") === "c", [bul("34"), bul("3"), bul("03")]);
es("boş arama hepsi", bul("") === "a,b,c,d");
const sirala = (q: string) => l.filter((s) => sehirEslesir(s, q)).sort((x: SehirOzeti, y: SehirOzeti) => aramaSirasi(x, q) - aramaSirasi(y, q) || x.ad.localeCompare(y.ad, "tr")).map((s) => s.ad);
es("sıra: baştan eşleşen önce (ist → İstanbul, Afganistan)", sirala("ist").join("|") === "İstanbul|Afganistan", sirala("ist"));
es("sıra: sözcük başı içten önce", aramaSirasi(l[3]!, "kib") < aramaSirasi(l[1]!, "an"));
es("sıra: aynı derecede Türkiye önce", aramaSirasi(l[2]!, "af") < aramaSirasi(l[1]!, "af"));

console.log(`şehir: ${ok} ok${kalan ? `, ${kalan} KALDI` : ""}`);
if (kalan) process.exit(1);
