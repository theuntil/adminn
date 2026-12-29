/* Mağaza verileri yardımcılarının sınavı (yama 331 · 50) — tsx src/lib/test-magaza.ts */
import { adetMetni, gunMetni, indirmeMetni, indirmeOku, magazaKutusu, magazaOkunmus, magazaOku, magazaOnDolgu, puanAltMetni, puanMetni, toplamIndirme } from "./magaza";

let gecti = 0;
let kaldi = 0;
function es(ad: string, kosul: boolean, ek?: unknown): void {
  if (kosul) { gecti++; return; }
  kaldi++;
  console.log(`  ✗ ${ad}`, ek ?? "");
}

const ham = {
  ios: { saglayici: "appstore", etkin: true, surum: "3.2.0", puan: 4.63, puan_sayisi: 1234, puan_kapsami: "genel",
    ad: "Örnek", adres: "https://apps.apple.com/tr/app/id1", okundu: "2026-12-19T10:00:00Z", son_hata: null, hata_kodu: null },
  android: { saglayici: "googleplay", etkin: true, surum: "7.2.0", puan: 4.1, puan_sayisi: 12, puan_kapsami: "son",
    puan_izni: true, adres: "javascript:alert(1)", okundu: "2026-12-19T10:00:00Z", son_hata: "Bu uygulamaya erişim izni yok (403)", hata_kodu: "KIMLIK_REDDEDILDI" },
};
const o = magazaOku(ham);
es("okuma: iOS alanları", o.ios?.surum === "3.2.0" && o.ios?.puan === 4.63 && o.ios?.puanSayisi === 1234 && o.ios?.puanKapsami === "genel");
es("okuma: Android kötü adres atılır, hata korunur", o.android?.adres === null && o.android?.hataKodu === "KIMLIK_REDDEDILDI" && o.android?.puanIzni === true);
es("okuma: platforma yanlış sağlayıcı yazılmışsa yok sayılır", magazaOku({ ios: { ...ham.android } }).ios === null);
es("okuma: bozuk yanıt boş özet", magazaOku(null).ios === null && magazaOku("x").android === null && magazaOku({ ios: 5 }).ios === null);
es("okuma: aralık dışı puan atılır", magazaOku({ ios: { ...ham.ios, puan: 7 } }).ios?.puan === null);

es("puan metni", puanMetni(4.63) === "4,6" && puanMetni(4) === "4,0" && puanMetni(4.95) === "5,0");
es("kutu: iki mağaza ortalaması", JSON.stringify(magazaKutusu(o)) === JSON.stringify({ deger: "4,4 / 5", alt: "App Store ve Google Play ortalaması" }), magazaKutusu(o));
es("kutu: yalnız App Store", magazaKutusu({ ios: o.ios, android: null }).alt === "App Store");
es("kutu: yalnız Google Play", magazaKutusu({ ios: null, android: o.android }).alt === "Google Play · son yorumlar");
es("kutu: kapalı mağazanın puanı sayılmaz", magazaKutusu({ ios: { ...o.ios!, etkin: false }, android: null }).deger === "—");
es("kutu: bağlı değil", JSON.stringify(magazaKutusu({ ios: null, android: null })) === JSON.stringify({ deger: "—", alt: "Mağaza bağlı değil" }));
es("kutu: bağlı ama okunmadı", magazaKutusu({ ios: { ...o.ios!, puan: null }, android: null }).alt === "Puan henüz okunmadı");

es("alt metin: genel", puanAltMetni(o.ios!) === "1.234 değerlendirme");
es("alt metin: son yorumlar", puanAltMetni(o.android!) === "son 12 yorum");
es("alt metin: yorum izni yok", puanAltMetni({ ...o.android!, puan: null, puanIzni: false }) === "Puan için yorum izni yok");
es("alt metin: son haftada yorum yok", puanAltMetni({ ...o.android!, puan: null, puanIzni: true }) === "Son haftada yorum yok");
es("alt metin: App Store puansız", puanAltMetni({ ...o.ios!, puan: null }) === "Henüz puan yok");

es("okunmuş: zaman var", magazaOkunmus(o.ios) && !magazaOkunmus({ ...o.ios!, okundu: null }) && !magazaOkunmus(null));

es("ön dolgu: App Store bağlantısı", magazaOnDolgu("ios", "https://apps.apple.com/tr/app/ornek/id1234567890").uygulama === "https://apps.apple.com/tr/app/ornek/id1234567890");
es("ön dolgu: Google Play bağlantısı", magazaOnDolgu("android", " https://play.google.com/store/apps/details?id=com.ornek.haber ").paket === "https://play.google.com/store/apps/details?id=com.ornek.haber");
es("ön dolgu: yanlış platformun adresi önerilmez", Object.keys(magazaOnDolgu("ios", "https://play.google.com/store/apps/details?id=com.ornek")).length === 0);
es("ön dolgu: başka alan ya da http önerilmez", Object.keys(magazaOnDolgu("ios", "http://apps.apple.com/app/id1234567890")).length === 0
  && Object.keys(magazaOnDolgu("android", "https://ornek.com/?id=com.x.y")).length === 0 && Object.keys(magazaOnDolgu("ios", null)).length === 0);

/* 51: indirme sayıları */
const ind = magazaOku({ ios: { ...ham.ios, indirme: { gun: 30, toplam: 1234, guncelleme: 5600, son_gun: "2026-12-18", hata: null,
  seri: [{ gun: "2026-12-18", n: 41 }, { gun: "2026-12-17", n: 38 }, { gun: "bozuk", n: 3 }, { gun: "2026-12-16", n: -4 }, { gun: "2026-12-15", n: "9" }] } } }).ios!;
es("indirme: seri sıralı, bozuk gün ve eksi sayı atılır", JSON.stringify(ind.indirme?.seri) === JSON.stringify([{ gun: "2026-12-15", n: 9 }, { gun: "2026-12-17", n: 38 }, { gun: "2026-12-18", n: 41 }]), ind.indirme?.seri);
es("indirme: alanlar", ind.indirme?.toplam === 1234 && ind.indirme?.guncelleme === 5600 && ind.indirme?.sonGun === "2026-12-18" && ind.indirme?.tum === null);
es("indirme: yoksa null", o.ios?.indirme === null && indirmeOku(null) === null && indirmeOku([1]) === null && indirmeOku("x") === null);
es("indirme: bozuk gün sayısı 30 olur", indirmeOku({ gun: 500 })?.gun === 30 && indirmeOku({ gun: 7 })?.gun === 7);
es("indirme: 60 günden uzun seri kırpılır", (indirmeOku({ seri: Array.from({ length: 80 }, (_, i) => ({ gun: `2026-0${1 + Math.floor(i / 28)}-${String(1 + (i % 28)).padStart(2, "0")}`, n: i })) })?.seri.length ?? 0) === 60);
es("indirme metni: App Store", JSON.stringify(indirmeMetni("ios", ind.indirme!)) === JSON.stringify({ baslik: "İndirme · son 30 gün", deger: "1.234", alt: "18 Ara: 41 · 5.600 güncelleme" }), indirmeMetni("ios", ind.indirme!));
const play = indirmeOku({ gun: 30, toplam: 2_400_000, tum: 120430, aktif: 80112, son_gun: "2026-12-14", seri: [] })!;
es("indirme metni: Google Play", JSON.stringify(indirmeMetni("android", play)) === JSON.stringify({ baslik: "Kurulum · son 30 gün", deger: "2,4 Mn", alt: "toplam 120.430 · etkin 80.112 · rapor 14 Ara tarihine kadar" }), indirmeMetni("android", play));
es("indirme metni: rapor yok", indirmeMetni("android", indirmeOku({})!).alt === "Rapor henüz oluşmadı" && indirmeMetni("ios", indirmeOku({})!).deger === "—");
es("gün ve adet metni", gunMetni("2026-01-05") === "5 Oca" && gunMetni("2026-12-31", true) === "31 Aralık" && adetMetni(999) === "999" && adetMetni(1_250_000) === "1,3 Mn");
es("57: toplam indirme: sayı, hesaplanıyor, hata (eski sayı varsa o)", JSON.stringify(toplamIndirme(indirmeOku({ tum: 12345 }))) === JSON.stringify({ deger: "12.345", durum: "tamam" })
  && toplamIndirme(indirmeOku({ toplam: 5 })).durum === "hesaplaniyor" && toplamIndirme(null).durum === "hesaplaniyor"
  && toplamIndirme(indirmeOku({ hata: "Rapor okunamadı" })).durum === "hata" && toplamIndirme(indirmeOku({ tum: 9, hata: "x" })).deger === "9"
  && toplamIndirme(indirmeOku({ tum: 2_400_000 })).deger === "2,4 Mn");
es("Google Play genel puanı (rapordan): kutu ve alt metin", magazaKutusu({ ios: null, android: { ...o.android!, puanKapsami: "genel", puanSayisi: null } }).alt === "Google Play"
  && puanAltMetni({ ...o.android!, puanKapsami: "genel", puanSayisi: null }) === "mağaza puanı");

console.log(`mağaza: ${gecti} geçti, ${kaldi} kaldı`);
if (kaldi) process.exit(1);
