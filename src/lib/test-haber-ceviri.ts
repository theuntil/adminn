/**
 * Haber çevirileri — panel (45): tsx src/lib/test-haber-ceviri.ts
 * Form dil koduyla çalışır; temizlenen çeviri kayıtta boş gider (sunucu siler).
 */
import { ceviriDiliMi, ceviriYuku, cevirileriOku, doluDiller, siteDilleriOku } from "./haber-ceviri";

let ok = 0, hata = 0;
function esit(ad: string, gercek: unknown, beklenen: unknown): void {
  const a = JSON.stringify(gercek), b = JSON.stringify(beklenen);
  if (a === b) { ok++; return; }
  hata++;
  console.error(`  ✗ ${ad}\n      beklenen ${b}\n      gelen    ${a}`);
}

/* ── dil kodu ── */
esit("en geçerli", ceviriDiliMi("en"), true);
esit("fil (3 harf) geçerli", ceviriDiliMi("fil"), true);
esit("tr çeviri dili değil", ceviriDiliMi("tr"), false);
esit("büyük harf geçersiz", ceviriDiliMi("EN"), false);
esit("bölge etiketi geçersiz", ceviriDiliMi("en-GB"), false);
esit("boş geçersiz", ceviriDiliMi(""), false);
esit("sayı geçersiz", ceviriDiliMi(12), false);

/* ── sunucudan okuma: koda göre, başlıksız ve Türkçe satır yok ── */
const oku = cevirileriOku([
  { locale: "en", baslik: "Museum opens", ozet: "Summary", icerik: "Body" },
  { locale: "ar", baslik: "متحف", ozet: null, icerik: null },
  { locale: "es", baslik: "Museo", ozet: "", icerik: "Cuerpo" },  /* altı dillik eski tabloda yoktu: artık okunuyor */
  { locale: "de", baslik: "", ozet: "Nur Zusammenfassung" },       /* başlıksız: formda açılmaz */
  { locale: "tr", baslik: "Türkçe asıl metin" },
  { locale: "EN", baslik: "x" },
  null, "çöp",
]);
esit("okunan diller", Object.keys(oku).sort(), ["ar", "en", "es"]);
esit("en alanları", oku.en, { title: "Museum opens", spot: "Summary", body: "Body" });
esit("null özet boş metin", oku.ar, { title: "متحف", spot: "", body: "" });
esit("dizi değilse boş", cevirileriOku({ en: 1 }), {});

/* ── dolu diller: başlık ya da spot ── */
esit("dolu diller", doluDiller({ en: { title: "A" }, de: { spot: "B" }, fr: { title: " ", spot: "" }, tr: { title: "T" }, ar: null }), ["de", "en"]);
esit("nesne değilse boş", doluDiller(null), []);

/* ── kayıt yükü ── */
esit("yalnız dolu", ceviriYuku({ en: { title: " Museum ", spot: "S", body: " B " } }, []),
  [{ locale: "en", baslik: "Museum", ozet: "S", icerik: "B" }]);
esit("temizlenen boş gider (sil)", ceviriYuku({ en: { title: "Museum" } }, ["en", "de"]),
  [{ locale: "en", baslik: "Museum", ozet: "", icerik: "" }, { locale: "de", baslik: "", ozet: "", icerik: "" }]);
esit("başlığı silinen (yalnız metin kalan) de silinir", ceviriYuku({ de: { title: "", spot: "", body: "nur Text" } }, ["de"]),
  [{ locale: "de", baslik: "", ozet: "", icerik: "" }]);
esit("açılışta olmayan dile dokunulmaz", ceviriYuku({}, []), []);
esit("ilk listede tr ya da çöp yok sayılır", ceviriYuku({}, ["tr", "EN", 5, "en", "en"]),
  [{ locale: "en", baslik: "", ozet: "", icerik: "" }]);
esit("tr anahtarı gönderilmez", ceviriYuku({ tr: { title: "Asıl" } }, []), []);
esit("tr bozuksa boş", ceviriYuku("x", null), []);

/* ── site dilleri (public_diller) ── */
esit("site dilleri", siteDilleriOku([
  { kod: "tr", ad: "Türkçe", yon: "ltr", bayrak: "tr" },
  { kod: "en", ad: "English", yon: "ltr", bayrak: "gb" },
  { kod: "ar", ad: "العربية", yon: "rtl", bayrak: "sa" },
  { kod: "fa", ad: "", yon: "rtl", bayrak: "IR" },
  { kod: "en", ad: "Tekrar", yon: "ltr", bayrak: "us" },
  { kod: "xx-YY", ad: "Bozuk" },
  null,
]), [
  { kod: "en", ad: "English", yon: "ltr", bayrak: "gb" },
  { kod: "ar", ad: "العربية", yon: "rtl", bayrak: "sa" },
  { kod: "fa", ad: "FA", yon: "rtl", bayrak: "" },
]);
esit("site dilleri dizi değilse boş", siteDilleriOku(null), []);

console.log(`haber çevirisi (panel): ${ok} geçti, ${hata} kaldı`);
if (hata) process.exit(1);
