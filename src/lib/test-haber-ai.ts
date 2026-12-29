/** Haberin yapay zekâ sayfası ve sürümleri (78) — npx tsx src/lib/test-haber-ai.ts */
import { alanYuku, degerMetni, haberAiOku, surumAyrintisiOku, surumKimi, surumListesiOku } from "./haber-ai";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { hata++; console.log("  FAIL", ad, a, b); } };
const atar = (ad: string, f: () => unknown) => { try { f(); hata++; console.log("  FAIL (hata bekleniyordu)", ad); } catch { ok++; } };

const v = haberAiOku({
  id: "h", baslik: "B", degerler: { ozet: "Ö", instagram: " " }, onem: { deger: 70, elle: true, yz: 40 }, cocuk: { deger: null, sebepler: ["x"] }, elle: ["ozet"],
  alanlar: [{ anahtar: "etiketler", etiket: "Etiketler", tip: "liste", max_oge: 3, deger: ["a", "b"] }, { anahtar: "p", tip: "sayi", deger: "7" }],
  ceviriler: [{ locale: "en", baslik: "T", status: "ok", elle: true }, { locale: "ar", status: "bekliyor" }, { locale: "tr", baslik: "x" }],
})!;
es("değerler", [v.ozet, v.instagram, v.onem.deger, v.cocuk.deger], ["Ö", null, 70, null]);
es("ek alan", [v.alanlar[0]!.deger, v.alanlar[1]!.deger], [["a", "b"], null]);
es("çeviriler", v.ceviriler.map((c) => [c.locale, c.hazir]), [["en", true], ["ar", false]]);
es("bozuk yanıt", haberAiOku({}), null);
es("yazı", [degerMetni(["a", "b"]), degerMetni(true), degerMetni(null)], ["a, b", "Evet", ""]);
const liste = { tip: "liste" as const, min: null, max: null, maxOge: 3, etiket: "E" };
es("liste yükü", alanYuku(liste, "a, b\nb, "), ["a", "b"]);
es("boş yük", alanYuku(liste, "  "), null);
es("sayı yükü", alanYuku({ ...liste, tip: "sayi", min: 0, max: 10 }, "7,5"), 7.5);
atar("sayı sınırı", () => alanYuku({ ...liste, tip: "sayi", min: 0, max: 10 }, "11"));
atar("liste sınırı", () => alanYuku(liste, "a,b,c,d"));
const l = surumListesiOku([{ id: 3, zaman: "2026-12-28T10:00:00Z", kaynak: "panel", baslik: "E", sira: 1, degistiren: { id: "u", ad: "Editör" }, degisen: ["Başlık"] }, { id: "x" }]);
es("sürüm listesi", [l.length, surumKimi(l[0]!), l[0]!.degisen], [1, "Editör", ["Başlık"]]);
const s = surumAyrintisiOku({ id: 3, haber: "h", zaman: "z", kaynak: "kaynak", baslik: "E", sonra: { baslik: "Y", simdiki: true }, sira: 1, toplam: 2, onceki: null, sonraki: 4 })!;
es("sürüm ayrıntısı", [s.sonra.baslik, s.sonra.simdiki, s.sonraki, s.onceki, surumKimi(s)], ["Y", true, 4, null, "Haber kaynağı"]);
console.log(`haber ai: ${ok} ok, ${hata} hata`);
if (hata) process.exit(1);
