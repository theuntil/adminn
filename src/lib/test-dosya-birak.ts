/* 68 · Sürükle-bırak: dosyanın alanın "accept" kuralına uyması (lib/dosya-birak.ts) */
import { kabulEdilir } from "./dosya-birak";

let ok = 0, hata = 0;
function es(ad: string, kosul: boolean) {
  if (kosul) ok++;
  else { hata++; console.error("KALDI:", ad); }
}
const gorsel = { name: "Foto.JPG", type: "image/jpeg" };
const json = { name: "dil.json", type: "" };
const video = { name: "a.mp4", type: "video/mp4" };
es("kural yoksa hepsi", kabulEdilir(gorsel, "") && kabulEdilir(json, null));
es("tür ailesi", kabulEdilir(gorsel, "image/*") && !kabulEdilir(video, "image/*"));
es("tam tür", kabulEdilir(gorsel, "image/png, image/jpeg") && !kabulEdilir(gorsel, "image/png,image/webp"));
es("uzantı (büyük-küçük harf fark etmez, türü boş dosya)", kabulEdilir(json, ".json,application/json") && kabulEdilir(gorsel, ".jpg"));
es("uyuşmayan uzantı", !kabulEdilir(video, ".json"));
console.log(`sürükle-bırak (panel): ${ok} geçti, ${hata} kaldı`);
if (hata) process.exit(1);
