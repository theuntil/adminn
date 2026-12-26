/* Kategori kapağı yükleme denetimi (64): tsx src/lib/test-kapak-yukle.ts */
import { kapakDosyaAdi, kapakHatasi, KAPAK_EN_BUYUK, KAPAK_TURLERI } from "./kapak-yukle";

let ok = 0, hata = 0;
function es(ad: string, kosul: boolean, ek?: unknown): void {
  if (kosul) ok++;
  else { hata++; console.error("  ✗", ad, ek ?? ""); }
}

es("türler veritabanıyla aynı (kapak_gorsel_ekle)", KAPAK_TURLERI.join() === "image/jpeg,image/png,image/webp,image/avif");
es("JPG geçer", kapakHatasi({ type: "image/jpeg", size: 1000 }) === null);
es("GIF ve SVG geçmez", kapakHatasi({ type: "image/gif", size: 10 }) !== null && kapakHatasi({ type: "image/svg+xml", size: 10 }) !== null);
es("boş dosya geçmez", kapakHatasi({ type: "image/png", size: 0 }) === "Dosya boş");
es("10 MB sınırı", kapakHatasi({ type: "image/webp", size: KAPAK_EN_BUYUK }) === null && kapakHatasi({ type: "image/webp", size: KAPAK_EN_BUYUK + 1 }) !== null);
es("dosya adı yolsuz ve kısa", kapakDosyaAdi("C:\\\\resimler\\\\kapak.jpg") === "kapak.jpg" && kapakDosyaAdi("/a/b/c.png") === "c.png" && kapakDosyaAdi("") === "kapak" && kapakDosyaAdi("x".repeat(300)).length === 200);

console.log(`kapak yükleme: ${ok} ok, ${hata} hata`);
if (hata) process.exit(1);
