/* 32 · M-02: haber sürümleri — okuma ve değişen alanlar */
import { kaynakAdi, surumleriOku, surumSatirlari } from "./haber-surum";

let ok = 0, top = 0;
const dogru = (ad: string, k: boolean, ek?: unknown) => { top++; if (k) ok++; else console.error(`  ✗ ${ad}`, ek ?? ""); };

const s = surumleriOku([
  { id: 1, zaman: "2026-12-12T08:00:00Z", kaynak: "kaynak", baslik: "A", ozet: "o", metin: "m1", degistiren: null },
  { id: 2, zaman: "2026-12-12T09:00:00Z", kaynak: "panel", baslik: "B", ozet: "o", metin: "m1", degistiren: "Editör" },
  { id: "x", zaman: 5 }, null,
]);
dogru("geçersiz satırlar atılır", s.length === 2);
const r = surumSatirlari(s, { baslik: "B", ozet: "o", metin: "m2" });
dogru("yeniden eskiye", r[0]!.id === 2 && r[1]!.id === 1);
dogru("en yeni sürüm bugünkü hâlle kıyaslanır", r[0]!.degisen.join() === "Metin", r[0]!.degisen);
dogru("eski sürüm bir sonrakiyle kıyaslanır", r[1]!.degisen.join() === "Başlık", r[1]!.degisen);
dogru("boşluk farkı değişiklik sayılmaz", surumSatirlari([{ id: 3, zaman: "2026-12-12T10:00:00Z", kaynak: "panel", baslik: "Bir  başlık", ozet: "", metin: "", degistiren: null }],
  { baslik: "Bir başlık ", ozet: "", metin: "" })[0]!.degisen.length === 0);
dogru("kaynak adı", kaynakAdi("kaynak", null) === "Haber kaynağı güncelledi" && kaynakAdi("panel", "Ayşe") === "Ayşe" && kaynakAdi("panel", null) === "Panel");
dogru("bozuk girdi", surumleriOku(null).length === 0);
console.log(`haber sürümleri: ${ok}/${top}`);
if (ok !== top) process.exit(1);
