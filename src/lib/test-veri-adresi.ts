/* 50: davet akışında fotoğraf — veri adresi ağ isteği olmadan çözülüyor */
import { VERI_ADRESI_EN_FAZLA, veriAdresiBlob, veriAdresiCoz } from "./veri-adresi";

let hata = 0, ok = 0;
const esit = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) { ok++; return; }
  hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b));
};

/* 1×1 PNG */
const png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
const c = veriAdresiCoz(png);
esit("png türü", c?.tur, "image/png");
esit("png imzası", c ? Array.from(c.bayt.slice(0, 4)) : null, [0x89, 0x50, 0x4e, 0x47]);
esit("jpeg (büyük harf tür)", veriAdresiCoz("data:IMAGE/JPEG;base64,/9j/4AAQ")?.tur, "image/jpeg");
esit("boşluklu base64", veriAdresiCoz("data:image/png;base64,iVBO Rw0K\nGgo=")?.bayt.length, 8);
esit("resim değil", veriAdresiCoz("data:text/html;base64,PGgxPg=="), null);
esit("svg kabul edilmez", veriAdresiCoz("data:image/svg+xml;base64,PHN2Zz4="), null);
esit("base64 değil", veriAdresiCoz("data:image/png,abc"), null);
esit("bozuk base64", veriAdresiCoz("data:image/png;base64,%%%"), null);
esit("boş veri", veriAdresiCoz("data:image/png;base64,"), null);
esit("ağ adresi değil", veriAdresiCoz("https://ornek.test/a.png"), null);
esit("dizge değil", veriAdresiCoz(undefined as unknown as string), null);
esit("tek fazla karakter (geçersiz uzunluk)", veriAdresiCoz("data:image/png;base64,AAAAA"), null);
const buyuk = "data:image/jpeg;base64," + "A".repeat(Math.ceil(((VERI_ADRESI_EN_FAZLA + 1024) * 4) / 3 / 4) * 4);
esit("boyut sınırı", veriAdresiCoz(buyuk), null);
const blob = veriAdresiBlob(png);
esit("Blob türü ve boyu", blob ? [blob.type, blob.size] : null, ["image/png", c?.bayt.length]);
esit("geçersizde Blob yok", veriAdresiBlob("data:text/plain;base64,YQ=="), null);

console.log(`veri adresi: ${ok} geçti, ${hata} kaldı`);
if (hata) process.exit(1);
