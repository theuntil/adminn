/* 36: yerleşik servis ayarları (okuma, birleştirme, fark) */
import { hizmetAyarBirlestir, hizmetAyarFarki, hizmetAyarOku, HIZMET_AYAR_VARSAYILAN } from "./hizmet-ayar";

let ok = 0, hata = 0;
const es = (ad: string, k: boolean, ek?: unknown) => { if (k) ok++; else { hata++; console.log("BAŞARISIZ:", ad, ek ?? ""); } };

es("boş değer: varsayılan", JSON.stringify(hizmetAyarOku(null)) === JSON.stringify(HIZMET_AYAR_VARSAYILAN));
const A = hizmetAyarOku({ weather: { gun: 30, saatlik: "evet" }, prayer: { yontem: 3, ikindi: "hanefi" }, quake: { min: "4" },
  onthisday: { turler: ["olumler", "x", "olaylar"], adet: 5 } });
es("liste dışı değer varsayılana döner", A.weather.gun === 7 && A.weather.saatlik === true && A.quake.min === 1, A);
es("geçerli değer okunur", A.prayer.yontem === 3 && A.prayer.ikindi === "hanefi" && A.onthisday.adet === 5);
es("türler sıralı ve süzülmüş", A.onthisday.turler.join(",") === "olaylar,olumler", A.onthisday.turler);
es("boş tür listesi: varsayılan", hizmetAyarOku({ onthisday: { turler: [] } }).onthisday.turler.join(",") === "olaylar");
const B = hizmetAyarBirlestir({ quake: { min: 3 }, prayer: { yontem: 99 } }, "weather", { gun: 5, saatlik: false });
es("birleştirme: öbür servis korunur, bozuk alan düzelir", JSON.stringify(B) === JSON.stringify({
  prayer: { yontem: 13, ikindi: "standart", ramazan: false }, quake: { min: 3, gun: 3 }, weather: { gun: 5, saatlik: false } }), B);
/* 51: ramazan modu — yalnız mantıksal değer; yazılmamışsa kapalı */
es("ramazan: yazılmamışsa kapalı", hizmetAyarOku({ prayer: { yontem: 3 } }).prayer.ramazan === false);
es("ramazan: açık okunur", hizmetAyarOku({ prayer: { ramazan: true } }).prayer.ramazan === true);
es("ramazan: mantıksal olmayan değer kapalı", hizmetAyarOku({ prayer: { ramazan: "evet" } }).prayer.ramazan === false);
es("ramazan: farkta sayılır", hizmetAyarFarki({ prayer: { yontem: 13 } }, "prayer", { yontem: 13, ikindi: "standart", ramazan: true }) === 1);
es("fark: yalnız değişen alan", hizmetAyarFarki({ quake: { min: 3 } }, "quake", { min: 3, gun: 7 }) === 1);
es("fark: tür sırası fark sayılmaz", hizmetAyarFarki({ onthisday: { turler: ["olaylar", "olumler"] } }, "onthisday", { turler: ["olumler", "olaylar"], adet: 3 }) === 0);

console.log(`hizmet ayarları: ${ok} geçti, ${hata} başarısız`);
if (hata) process.exit(1);
