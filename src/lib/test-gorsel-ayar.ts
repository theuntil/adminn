/* 52 · Marka görselleri yardımcılarının sınavı — tsx src/lib/test-gorsel-ayar.ts */
import { dosyaDenetle, gorselAdresi } from "./gorsel-ayar";

let gecti = 0;
let kaldi = 0;
function es(ad: string, kosul: boolean, ek?: unknown): void {
  if (kosul) { gecti++; return; }
  kaldi++;
  console.log(`  ✗ ${ad}`, ek ?? "");
}

es("adres: kök + anahtar", gorselAdresi("https://medya.ornek.com/", "varlik/ab12.webp") === "https://medya.ornek.com/varlik/ab12.webp");
es("adres: yol bölümleri kodlanır, baştaki / atılır", gorselAdresi("https://medya.ornek.com", "/varlik/a b?.png") === "https://medya.ornek.com/varlik/a%20b%3F.png");
es("adres: anahtar ya da kök yoksa null", gorselAdresi("https://medya.ornek.com", null) === null && gorselAdresi("", "varlik/a.png") === null
  && gorselAdresi("https://x.com", "  ") === null);
es("adres: http(s) olmayan kök kabul edilmez", gorselAdresi("javascript:alert(1)//", "a") === null && gorselAdresi("data:image/png", "a") === null
  && gorselAdresi("http://127.0.0.1:4010", "varlik/a.png") === "http://127.0.0.1:4010/varlik/a.png");
es("dosya: görsel türleri", dosyaDenetle({ type: "image/png", size: 10 }) === null && dosyaDenetle({ type: "image/avif", size: 10 }) === null
  && dosyaDenetle({ type: "image/jpeg", size: 10 * 1024 * 1024 }) === null);
es("dosya: SVG, GIF ve video yok", dosyaDenetle({ type: "image/svg+xml", size: 10 }) !== null && dosyaDenetle({ type: "image/gif", size: 10 }) !== null
  && dosyaDenetle({ type: "video/mp4", size: 10 }) !== null);
es("dosya: tanıtım görsellerinde GIF olur, SVG yine olmaz", dosyaDenetle({ type: "image/gif", size: 10 }, { gif: true }) === null
  && dosyaDenetle({ type: "image/svg+xml", size: 10 }, { gif: true }) === "PNG, JPG, WEBP, AVIF ya da GIF seç."
  && dosyaDenetle({ type: "image/gif", size: 10 * 1024 * 1024 + 1 }, { gif: true }) === "En fazla 10 MB.");
es("dosya: boş ve 10 MB üstü", dosyaDenetle({ type: "image/png", size: 0 }) === "Dosya boş." && dosyaDenetle({ type: "image/png", size: 10 * 1024 * 1024 + 1 }) === "En fazla 10 MB.");

console.log(`marka görselleri: ${gecti} geçti, ${kaldi} kaldı`);
if (kaldi) process.exit(1);
