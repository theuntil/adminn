/* 68 · Abonelik ayarları: okuma, yama, doğrulama (lib/bulten-ayar.ts) */
import { bultenAyarHatalari, bultenAyarOku, bultenAyarYamasi } from "./bulten-ayar";

let ok = 0, hata = 0;
function es(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) ok++;
  else { hata++; console.error("KALDI:", ad, ayrinti ?? ""); }
}

const a = bultenAyarOku({ is_enabled: true, haber_sayisi: "12", en_az_haber: 2, tur_basligi: "Günün haberleri", alt_not: null, cdn_base: "x", saatlik_limit: 500 });
es("okuma: sayı metinden, eksik alan öntanımlı, cdn_base yok", !!a && a.haber_sayisi === 12 && a.alt_not === "" && a.gunluk_sd_limit === 10 && !("cdn_base" in a), a);
es("okuma: nesne değilse null", bultenAyarOku(null) === null && bultenAyarOku([1]) === null);
if (a) {
  es("yama: değişmeyen alan gitmez", Object.keys(bultenAyarYamasi(a, { haber_sayisi: 12, tur_basligi: " Günün haberleri " })).length === 0);
  const y = bultenAyarYamasi(a, { is_enabled: false, alt_not: "  ", tur_basligi: "Sabah bülteni ", gunluk_sd_limit: 3 });
  es("yama: değişenler; boş alt not değişmediyse yok, başlık kırpılır", JSON.stringify(y) === JSON.stringify({ is_enabled: false, tur_basligi: "Sabah bülteni", gunluk_sd_limit: 3 }), y);
  const a2 = { ...a, alt_not: "Eski not" };
  es("yama: alt not silinince null", bultenAyarYamasi(a2, { alt_not: " " }).alt_not === null);
  es("doğrulama: geçerli ayar hatasız", Object.keys(bultenAyarHatalari(a)).length === 0, bultenAyarHatalari(a));
  const h = bultenAyarHatalari({ ...a, haber_sayisi: 31, saatlik_limit: 0, tur_basligi: "  ", alt_not: "x".repeat(601), kayit_saatlik_limit: 1.5 });
  es("doğrulama: sınır dışı, boş başlık, uzun not, kesirli sayı",
    !!h.haber_sayisi && !!h.saatlik_limit && !!h.tur_basligi && !!h.alt_not && !!h.kayit_saatlik_limit, h);
  es("doğrulama: en az haber, haber sayısından büyük olamaz", !!bultenAyarHatalari({ ...a, haber_sayisi: 3, en_az_haber: 5 }).en_az_haber);
}

console.log(`abonelik ayarları (panel): ${ok} geçti, ${hata} kaldı`);
if (hata) process.exit(1);
