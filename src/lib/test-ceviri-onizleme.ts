/* 68 · Haber ayrıntısında çeviri bayrakları: yalnız hazır çeviriler, paragraflar (lib/ceviri-onizleme.ts) */
import { hazirCeviriler } from "./ceviri-onizleme";

let ok = 0, hata = 0;
function es(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) ok++;
  else { hata++; console.error("KALDI:", ad, ayrinti ?? ""); }
}
const l = hazirCeviriler([
  { locale: "ru", baslik: "Заголовок", icerik: "Абзац один.\n\nАбзац два.", status: "ok", generated_at: "2026-12-26T01:38:00Z" },
  { locale: "en", baslik: "Title", ozet: " Spot ", icerik: "<p>First <b>para</b>.</p><p>Second&nbsp;para.</p>", slug: "title-en", status: "ok" },
  { locale: "ar", baslik: "", icerik: "", status: "ok" },
  { locale: "de", baslik: "Titel", status: "hata" },
  { locale: "tr", baslik: "Türkçe", status: "ok" },
  { locale: "en", baslik: "Kopya", status: "ok" },
  null,
]);
es("yalnız hazır ve dolu; Türkçe, hatalı, boş ve kopya yok; dil sırası", l.map((x) => x.locale).join(",") === "en,ru", l.map((x) => x.locale));
es("HTML paragraflara", JSON.stringify(l[0]?.paragraflar) === JSON.stringify(["First para.", "Second para."]), l[0]?.paragraflar);
es("boş satırla bölünen düz metin", l[1]?.paragraflar.length === 2 && l[1]?.zaman === "2026-12-26T01:38:00Z");
es("spot kırpılır, adres", l[0]?.ozet === "Spot" && l[0]?.slug === "title-en");
es("dizi değilse boş", hazirCeviriler(null).length === 0);
console.log(`çeviri önizleme (panel): ${ok} geçti, ${hata} kaldı`);
if (hata) process.exit(1);
