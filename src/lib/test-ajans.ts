/**
 * Ajans yardımcıları sınavı (30k · YAMA 297): adres üretimi veritabanı kuralına
 * uyuyor, kısa ad çakışması büyük/küçük harf ve boşluk duyarsız, kendisiyle
 * çakışmıyor; süzgeç ve arama; baş harfler; servis durumu.
 */
import {
  adresGecerli, ajansAdresi, ajansSuz, basHarfler, kisaAdCakisiyor, servisDurumu, servisOzeti,
  type AjansSatiri,
} from "./ajans";

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}

check("adres: Türkçe harfler", ajansAdresi("Demirören Haber Ajansı") === "demiroren-haber-ajansi", ajansAdresi("Demirören Haber Ajansı"));
check("adres: büyük İ ve Ş", ajansAdresi("İHLAS ŞİRKETİ") === "ihlas-sirketi", ajansAdresi("İHLAS ŞİRKETİ"));
check("adres: simge ve fazla tire", ajansAdresi("  A.A. -- Spor & Ekonomi! ") === "a-a-spor-ekonomi", ajansAdresi("  A.A. -- Spor & Ekonomi! "));
check("adres: boş", ajansAdresi("!!!") === "");
check("adres: kurala uyuyor", ["Anadolu Ajansı", "DHA", "Reuters 2026", "Çağ Öğün Ülkü"].every((x) => adresGecerli(ajansAdresi(x))));
check("adres: 40 karakteri geçmiyor, tireyle bitmiyor", (() => {
  const a = ajansAdresi("Çok Uzun Bir Ajans Adı Ki Hiç Bitmeyecek Gibi Duruyor Gerçekten");
  return a.length <= 40 && !a.endsWith("-") && adresGecerli(a);
})());
check("adres geçerli: kötü biçimler", !adresGecerli("Aa") && !adresGecerli("a--b") && !adresGecerli("-a") && !adresGecerli(""));

const liste = [
  { id: "1", short_name: "AA" }, { id: "2", short_name: "İHA" }, { id: "3", short_name: "DHA " },
];
check("kısa ad: büyük/küçük harf ve boşluk", kisaAdCakisiyor(liste, " aa ") && kisaAdCakisiyor(liste, "dha"));
check("kısa ad: kendisiyle çakışmaz", !kisaAdCakisiyor(liste, "AA", "1"));
check("kısa ad: yeni ad ve boş", !kisaAdCakisiyor(liste, "Reuters") && !kisaAdCakisiyor(liste, "   "));

const s = (p: Partial<AjansSatiri>): AjansSatiri => ({
  id: "x", slug: "x", name: "X", short_name: "X", logo_key: null, logo_dark_key: null,
  is_agency: true, is_active: true, sort_order: 0, created_at: "", sistem: false,
  haber: 0, hafta: 0, son_haber: null, bagli: 0, hatali: 0, ...p,
});
const tum = [
  s({ id: "a", name: "Anadolu Ajansı", short_name: "AA", slug: "aa" }),
  s({ id: "b", name: "Reuters", short_name: "Reuters", slug: "reuters", is_active: false }),
  s({ id: "c", name: "İhlas Haber Ajansı", short_name: "İHA", slug: "iha" }),
];
check("süzgeç: aktif / arşiv", ajansSuz(tum, "aktif", "").length === 2 && ajansSuz(tum, "arsiv", "")[0]?.id === "b");
check("arama: ad, kısa ad, adres (Türkçe küçük harf)", ajansSuz(tum, "hepsi", "ihlas")[0]?.id === "c"
  && ajansSuz(tum, "hepsi", "aa").length === 1 && ajansSuz(tum, "hepsi", "REUT")[0]?.id === "b");
check("baş harfler", basHarfler("AA", "Anadolu Ajansı") === "AA" && basHarfler("", "Spor Ajansı") === "SA"
  && basHarfler("Reuters", "Reuters") === "RE");
check("servis durumu", servisDurumu({ etkin: false, hatali: false, son_basari_at: null }).ad === "Kapalı"
  && servisDurumu({ etkin: true, hatali: true, son_basari_at: "x" }).ton === "danger"
  && servisDurumu({ etkin: true, hatali: false, son_basari_at: null }).ad === "Henüz çekmedi"
  && servisDurumu({ etkin: true, hatali: false, son_basari_at: "x" }).ad === "Çalışıyor");
check("servis özeti", servisOzeti({ bagli: 1, hatali: 1 }) === "kaynakta hata var"
  && servisOzeti({ bagli: 2, hatali: 0 }) === "2 kaynak bağlı" && servisOzeti({ bagli: 0, hatali: 0 }) === "bağlı kaynak yok");

console.log(`\n${pass} ok, ${fail} fail`);
if (fail > 0) process.exit(1);
