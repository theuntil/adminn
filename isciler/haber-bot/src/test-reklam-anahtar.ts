/* 46: reklam görseli anahtar taşıma — tsx src/test-reklam-anahtar.ts */
import { yeniReklamAnahtari } from "./media/reklam-anahtar.js";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error(`  ✗ ${ad}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); }
};
const y = yeniReklamAnahtari("reklam/mxs1tiwh-screenshot-2026-12-17-at-23-59-45.png");
es("kg klasörü, damga korunur", /^kg\/mxs1tiwh-[0-9a-f]{10}\.png$/.test(String(y)), true);
es("adreste reklam yok", String(y).includes("reklam"), false);
es("belirlenimci", yeniReklamAnahtari("reklam/mxs1tiwh-screenshot-2026-12-17-at-23-59-45.png"), y);
es("farklı eski farklı yeni", yeniReklamAnahtari("reklam/mxs1tiwh-baska.png") !== y, true);
es("ölçü geçen ad atılır", String(yeniReklamAnahtari("reklam/abc123-banner-300x250.JPG")).match(/^kg\/abc123-[0-9a-f]{10}\.jpg$/) !== null, true);
es("damgasız ad", /^kg\/e-[0-9a-f]{10}\.webp$/.test(String(yeniReklamAnahtari("reklam/afis.webp"))), true);
es("reklam/ değil", yeniReklamAnahtari("kg/abc.png"), null);
es("alt klasör yok", yeniReklamAnahtari("reklam/a/b.png"), null);
es("kişi klasörlü eski anahtar", /^kg\/abc123-[0-9a-f]{10}\.png$/.test(String(yeniReklamAnahtari("reklam/0b3d5c1e-1111-4222-8333-944445555666/abc123-afis.png"))), true);
es("uzantısız", yeniReklamAnahtari("reklam/abc"), null);
es("yol çıkma", yeniReklamAnahtari("reklam/../x.png"), null);
console.log(`reklam anahtarı: ${ok} geçti, ${hata} kaldı`);
if (hata) process.exit(1);
