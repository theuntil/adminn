/* Metin farkı (64): tsx src/lib/test-metin-farki.ts */
import { farkSayilari, hizala, katla, kelimeFarki, metinFarki, paragraflar, parcala, yenidenKur } from "./metin-farki";

let ok = 0, hata = 0;
function es(ad: string, kosul: boolean, ek?: unknown): void {
  if (kosul) ok++;
  else { hata++; console.error("  ✗", ad, JSON.stringify(ek ?? "").slice(0, 400)); }
}

es("parçalar metni yeniden kurar", parcala("Ankara'da  yağmur\nvar").join("") === "Ankara'da  yağmur\nvar");
es("hizalama: ortak alt dizi", hizala(["a", "b", "c", "d"], ["a", "x", "c", "d"]).map((s) => s.op + s.x).join(" ") === "=a -b +x =c =d");
const k = kelimeFarki("Belediye yarın su kesintisi yapacak", "Belediye bugün su kesintisi yapacak");
es("kelime farkı: yalnız değişen kelime", k.map((p) => `${p.tur}:${p.metin}`).join("|") === "ayni:Belediye |silinen:yarın|eklenen:bugün|ayni: su kesintisi yapacak", k);
es("kelime farkı: aynı metin tek parça", kelimeFarki("aynı metin", "aynı metin").length === 1);
es("kelime farkı: boştan dolu", kelimeFarki("", "yeni başlık").map((p) => p.tur).join() === "eklenen");

const eski = "Birinci paragraf aynı kalıyor.\n\nİkinci paragrafta bir kelime değişti.\n\nÜçüncü paragraf silinecek.";
const yeni = "Birinci paragraf aynı kalıyor.\n\nİkinci paragrafta iki kelime değişti.\n\nDördüncü paragraf eklendi.\n\nBeşinci de eklendi.";
const f = metinFarki(eski, yeni);
es("paragraflar: aynı, değişti, değişti(eşleşen), eklenen", f.map((p) => p.tur).join() === "ayni,degisti,degisti,eklenen", f.map((p) => p.tur));
es("yeniden kurulur: eski", yenidenKur(f, "eski") === paragraflar(eski).join("\n"), yenidenKur(f, "eski"));
es("yeniden kurulur: yeni", yenidenKur(f, "yeni") === paragraflar(yeni).join("\n"), yenidenKur(f, "yeni"));
const s = farkSayilari(f);
es("sayılar", s.eklenen > 0 && s.silinen > 0, s);

/* uzun metin: tek kelimelik değişiklik kırpmayla küçük tabloda bulunur */
const uzun = Array.from({ length: 4000 }, (_, i) => `k${i}`).join(" ");
const uzun2 = uzun.replace("k2000", "DEĞİŞTİ");
const t0 = Date.now();
const fu = kelimeFarki(uzun, uzun2);
es("uzun paragraf: tek kelime farkı ve hızlı", fu.filter((p) => p.tur !== "ayni").map((p) => p.metin).join() === "k2000,DEĞİŞTİ" && Date.now() - t0 < 2000, fu.length);
/* tamamen farklı çok uzun iki metin: donmaz, bütün olarak gösterilir */
const a2 = Array.from({ length: 3000 }, (_, i) => `a${i}`).join(" "), b2 = Array.from({ length: 3000 }, (_, i) => `b${i}`).join(" ");
const t1 = Date.now();
const fb = kelimeFarki(a2, b2);
es("çok büyük tablo: bütün silinen + eklenen, hızlı", fb.length === 2 && fb[0]!.tur === "silinen" && fb[1]!.tur === "eklenen" && Date.now() - t1 < 2000, fb.map((p) => p.tur));

/* katlama: değişmeyen uzun bölüm katlanır, çevresinde bir paragraf kalır */
const pe = Array.from({ length: 10 }, (_, i) => `Paragraf ${i}.`).join("\n\n");
const py = pe.replace("Paragraf 5.", "Paragraf beş.");
const g = katla(metinFarki(pe, py), 1);
es("katlama: 4 katlı + 3 görünür + 3 katlı", g.map((x) => (x.tur === "katli" ? `[${x.adet}]` : x.p.tur[0])).join(" ") === "[4] a d a [3]", g.map((x) => (x.tur === "katli" ? x.adet : x.p.tur)));
es("katlama: hiç fark yoksa tek katlı", katla(metinFarki(pe, pe)).length === 1);
const kat = g.filter((x) => x.tur === "katli").map((x) => [x.sira - x.adet + 1, x.sira]);
es("katlama: açılınca aralıklar gizli paragrafların tam karşılığı", JSON.stringify(kat) === JSON.stringify([[0, 3], [7, 9]]), kat);

console.log(`metin farkı: ${ok} ok, ${hata} hata`);
if (hata) process.exit(1);
