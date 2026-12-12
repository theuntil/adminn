/* 31: piyasa gösterimi — web sitesiyle aynı çözüm, katalog (veriden ya da yaygın kodlardan), güncel değer, liste denetimi */
import {
  sembolCoz, sembolKimligi, piyasaVerisiOku, katalog, guncelDeger, degerYazisi, sembolleriOku, sembolHatasi, veriVarMi, EN_FAZLA_SEMBOL,
} from "./piyasa-gosterim";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

/* 1) çözüm: web sitesinin sınamasıyla aynı durumlar (kuzeybati-web/src/lib/test-piyasa-sembol.ts) */
es("döviz Yahoo", sembolCoz("USDTRY=X"), { tur: "doviz", kod: "USD" });
es("döviz eğik", sembolCoz("eur/try"), { tur: "doviz", kod: "EUR" });
es("parite", sembolCoz("EURUSD=X"), { tur: "parite", kod: "EUR", karsi: "USD" });
es("parite eğik", sembolCoz("USD/JPY"), { tur: "parite", kod: "USD", karsi: "JPY" });
es("maden", sembolCoz("GRAMALTIN"), { tur: "maden", kod: "altin" });
es("kripto", sembolCoz("BTC-USD"), { tur: "kripto", kod: "BTC" });
es("endeks yok", sembolCoz("XU100").tur, "yok");
es("brent yok", sembolCoz("BZ=F").tur, "yok");
es("aynı varlık aynı kimlik", [sembolKimligi("USD"), sembolKimligi("USDTRY=X"), sembolKimligi("usd/try")], ["doviz:USD", "doviz:USD", "doviz:USD"]);

/* 2) sağlayıcı verisi: JPY 100 birim, maden gram, kripto TL */
const v = piyasaVerisiOku([
  { tur: "kurlar", veri: { date: "2026-12-11", data: [
    { code: "USD", oneUnitTry: 34.6, change: { pct: 0.2 } }, { code: "EUR", oneUnitTry: 37.5, change: { pct: 0.5 } },
    { code: "JPY", forexSelling: 22.14, unit: 100 }, { code: "XDR", oneUnitTry: 46 }, { code: "bozuk" },
  ] } },
  { tur: "madenler", veri: { data: [{ id: "altin", spot: { tryPerGram: 3045.2, changePct: -0.3 } }, { id: "gumus", noData: true }] } },
  { tur: "kripto", veri: { data: [{ symbol: "BTC", try: 3_400_000, changePct24h: 1.2 }, { symbol: "PEPE", try: 0.000364 }] } },
]);
es("veri var", veriVarMi(v), true);
es("JPY birim", Math.round(v.kurlar.get("JPY")!.tl * 10000) / 10000, 0.2214);
es("gümüş verisiz", v.madenler.has("gumus"), false);
const K = katalog(v);
es("döviz katalogu veriden (XDR ve TRY yok)", K.doviz.map((x) => x.kod), ["USD", "EUR", "JPY"]);
es("parite yalnız iki kuru olan", K.parite.map((x) => x.etiket), ["EUR/USD", "USD/JPY", "EUR/JPY"]);
es("maden yalnız verisi olan", K.maden.map((x) => x.kod), ["altin"]);
es("kripto yalnız verisi olan", K.kripto.map((x) => x.kod), ["BTC", "PEPE"]);
es("anahtar biçimleri", [K.doviz[0]!.key, K.parite[0]!.key, K.maden[0]!.key, K.kripto[0]!.key], ["USDTRY=X", "EURUSD=X", "GRAMALTIN", "BTC-USD"]);
es("kısa adlar", [K.doviz[0]!.etiket, K.doviz[1]!.etiket, K.doviz[2]!.etiket], ["Dolar", "Euro", "Yen"]);
const bos = katalog(null);
es("veri yokken yaygın kodlar", bos.doviz.length >= 20 && bos.parite.length === 12 && bos.maden.length === 4 && bos.kripto.length === 21, true);

/* 3) güncel değer (yalnız gerçek veriden) */
es("döviz değeri", guncelDeger("USDTRY=X", v), { deger: 34.6, pct: 0.2 });
const p = guncelDeger("EURUSD=X", v)!;
es("parite değeri", [Math.round(p.deger * 10000) / 10000, Math.round(p.pct * 1000) / 1000], [1.0838, 0.299]);
es("veri yoksa değer yok", [guncelDeger("USDTRY=X", null), guncelDeger("GBPTRY=X", v), guncelDeger("XU100", v)], [null, null, null]);
es("değer yazısı", [degerYazisi(3045.2), degerYazisi(34.6), degerYazisi(1.08383), degerYazisi(0.000364)], ["3.045", "34,60", "1,0838", "0,000364"]);

/* 4) kayıtlı liste */
es("liste okuma: bozuk atılır, aynı varlık bir kez, ad kırpılır", sembolleriOku([
  { key: "USDTRY=X", label: "USD/TRY", source: "yahoo" }, { key: "USD", label: "Dolar" }, { key: "" }, null, { key: "XU100", label: "BIST 100", source: "bist" },
  { key: "EURUSD=X", label: "  EUR/USD  " },
]), [{ key: "USDTRY=X", label: "USD/TRY", source: "yahoo" }, { key: "XU100", label: "BIST 100", source: "bist" }, { key: "EURUSD=X", label: "EUR/USD", source: "yahoo" }]);
es("liste değil", sembolleriOku("x"), []);
es("denetim: boş ad", sembolHatasi([{ key: "USD", label: " ", source: "yahoo" }]), "Her değerin bir adı olmalı");
es("denetim: sınır", sembolHatasi(Array.from({ length: EN_FAZLA_SEMBOL + 1 }, (_, i) => ({ key: `K${i}`, label: "x", source: "yahoo" }))) !== null, true);
es("denetim: geçerli", sembolHatasi([{ key: "USD", label: "Dolar", source: "yahoo" }]), null);

console.log(`piyasa gösterimi: ${ok} ok, ${hata} hata`);
if (hata) process.exit(1);
