/* npx tsx src/lib/test-gorsel-dosya.ts — yükleme öncesi görsel denetimi imza kurallarıyla aynı mı */
import { readFileSync } from "node:fs";
import { GORSEL_KABUL, GORSEL_SINIRI, GORSEL_TURLERI, gorselDosyaHatasi } from "./gorsel-dosya";
import { YUKLEME_TURLERI } from "./yukleme-turu";

let hata = 0;
const ok = (ad: string, kosul: boolean, ek?: unknown) => {
  console.log((kosul ? "ok   " : "HATA ") + ad + (kosul || ek === undefined ? "" : ` → ${JSON.stringify(ek)}`));
  if (!kosul) hata++;
};
const MB = 1024 * 1024;

ok("JPEG 2 MB kitaplığa uygun", gorselDosyaHatasi({ type: "image/jpeg", size: 2 * MB }, GORSEL_SINIRI.library) === null);
ok("GIF reklama uygun", gorselDosyaHatasi({ type: "image/gif", size: MB }, GORSEL_SINIRI.reklam) === null);
ok("SVG reddedilir (güvenlik)", gorselDosyaHatasi({ type: "image/svg+xml", size: 1000 }, GORSEL_SINIRI.library) === "JPG, PNG, WEBP, AVIF ya da GIF olmalı");
ok("MP4 kitaplıkta reddedilir", gorselDosyaHatasi({ type: "video/mp4", size: MB }, GORSEL_SINIRI.library) !== null);
ok("PDF reddedilir", gorselDosyaHatasi({ type: "application/pdf", size: MB }, GORSEL_SINIRI.library) !== null);
ok("HEIC reddedilir", gorselDosyaHatasi({ type: "image/heic", size: MB }, GORSEL_SINIRI.library) !== null);
ok("boş dosya", gorselDosyaHatasi({ type: "image/png", size: 0 }, GORSEL_SINIRI.library) === "Dosya boş");
ok("reklam 9 MB: en çok 8 MB", gorselDosyaHatasi({ type: "image/png", size: 9 * MB }, GORSEL_SINIRI.reklam) === "En çok 8 MB");
ok("kitaplık 11 MB: en çok 10 MB", gorselDosyaHatasi({ type: "image/webp", size: 11 * MB }, GORSEL_SINIRI.library) === "En çok 10 MB");
ok("accept değeri türlerle aynı", GORSEL_KABUL.split(",").join() === GORSEL_TURLERI.join());

/* imza kuralları (lib/r2.ts) ile aynı mı: sınırlar ve görsel türleri kaynaktan okunur */
const r2 = readFileSync(new URL("./r2.ts", import.meta.url), "utf8");
const sinir = (onek: string) => {
  const m = new RegExp(`\\n\\s*${onek}: (\\d+) \\* 1024 \\* 1024,`).exec(r2);
  return m ? Number(m[1]) * MB : NaN;
};
ok("sınırlar imzayla aynı (kitaplık, reklam, varlık)", sinir("library") === GORSEL_SINIRI.library && sinir("reklam") === GORSEL_SINIRI.reklam
  && sinir("varlik") === GORSEL_SINIRI.varlik, { library: sinir("library"), reklam: sinir("reklam"), varlik: sinir("varlik") });
/* 73: türler imzanın ortak kuralından (yukleme-turu.ts — panel ve bot aynı dosya) */
const imzaTurleri = Object.entries(YUKLEME_TURLERI).filter(([, [aile]]) => aile === "gorsel").map(([t]) => t);
ok("görsel türleri imzayla aynı (SVG yok)", imzaTurleri.slice().sort().join() === GORSEL_TURLERI.slice().sort().join(), imzaTurleri);

console.log(hata ? `\n${hata} HATA` : "\ntamam");
process.exit(hata ? 1 : 0);
