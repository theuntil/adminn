/**
 * Yayındaki haberde bekleyen değişiklik — onay ekranının farkları (45): tsx src/lib/test-bekleyen-degisiklik.ts
 */
import { degisiklikleriOku } from "./bekleyen-degisiklik";
import { blokla, bloklardanMetin } from "../components/admin/haber-ekle/ortak";

let ok = 0, hata = 0;
function esit(ad: string, gercek: unknown, beklenen: unknown): void {
  const a = JSON.stringify(gercek), b = JSON.stringify(beklenen);
  if (a === b) { ok++; return; }
  hata++;
  console.error(`  ✗ ${ad}\n      beklenen ${b}\n      gelen    ${a}`);
}

const ID = "00000000-0000-4000-8000-0000000000a2", ID2 = "00000000-0000-4000-8000-0000000000a3";
const ig = { platform: "instagram", tur: "gonderi", kimlik: "C8xYz12AbCd" };
const xh = { platform: "x", tur: "hesap", kimlik: "KuzeybatiHaber" };
const satir = {
  id: ID, slug: "kent-muzesi", yayindaki_baslik: "Eski başlık", yeni_baslik: "Yeni başlık",
  yayindaki_ozet: "Aynı spot", yeni_ozet: "Aynı spot ",
  yayindaki_kapak: "kapak/a.webp", yeni_kapak: "kapak/a.webp",
  yayindaki_etiket: ["müze", "sergi"], yeni_etiket: ["müze", "sergi"],
  yayindaki_kategori: "Gündem", yeni_kategori: "Kültür Sanat",
  yayindaki_sehir: null, yeni_sehir: null,
  yayindaki_metin: "Metin", yeni_metin: "Metin ve yeni paragraf", yayindaki_uzunluk: 5, yeni_uzunluk: 22,
  medya_degisti: false, yayindaki_medya_adet: 2, yeni_medya_adet: 2,
  yazar: "E2E Yazar", yazar_id: "00000000-0000-4000-8000-00000000e2e1", gonderim: "2026-12-17T20:00:00Z",
};
const l = degisiklikleriOku([satir, { ...satir }, { id: "kotu" }, null], [{ id: ID, yayindaki: [ig], yeni: [xh, ig] }, { id: ID2, yeni: null }]);
esit("tekrar ve bozuk satır atılır", l.length, 1);
esit("yalnız değişen alanlar", l[0]?.farklar.map((f) => f.alan), ["baslik", "kategori", "metin"]);
esit("başlık farkı", l[0]?.farklar[0], { alan: "baslik", ad: "Başlık", eski: "Eski başlık", yeni: "Yeni başlık" });
esit("metin: uzunluk ve yeni metnin başı", l[0]?.farklar[2], { alan: "metin", ad: "Metin", eski: "5 karakter", yeni: "22 karakter", not: "Metin ve yeni paragraf" });
esit("görünen başlık yeni başlık", l[0]?.baslik, "Yeni başlık");
esit("paylaşım farkı", l[0]?.gomu, { eski: [ig], yeni: [xh, ig] });
esit("yazar ve zaman", [l[0]?.yazar, l[0]?.gonderim], ["E2E Yazar", "2026-12-17T20:00:00Z"]);

const l2 = degisiklikleriOku([{ ...satir, id: ID2, yeni_baslik: "", yayindaki_baslik: "Yayındaki", yeni_kategori: "Gündem", yeni_metin: "Metin", yeni_uzunluk: 5,
  medya_degisti: true, yeni_medya_adet: 3, yeni_kapak: "", yazar: "" }], [{ id: ID2, yayindaki: [ig], yeni: null }]);
esit("paylaşımı değişmeyen: null", l2[0]?.gomu, null);
esit("başlık boşsa yayındaki", l2[0]?.baslik, "Yayındaki");
esit("kapak ve medya farkı", l2[0]?.farklar.filter((f) => f.alan === "kapak" || f.alan === "medya"),
  [{ alan: "kapak", ad: "Kapak", eski: "Var", yeni: "Kaldırıldı" }, { alan: "medya", ad: "Medya", eski: "2 dosya", yeni: "3 dosya" }]);
esit("yazar boşsa tire", l2[0]?.yazar, "—");
const uzun = "a".repeat(400);
esit("metin notu 280 + üç nokta", degisiklikleriOku([{ ...satir, yeni_metin: uzun, yeni_uzunluk: 400 }])[0]?.farklar.find((f) => f.alan === "metin")?.not?.length, 281);
esit("dizi değilse boş", degisiklikleriOku({ id: ID }), []);

/* yazarın bekleyen sürümü forma: bloklar → metin (blokla'nın tersi) */
const yazi = "## Ara başlık\n\nBirinci paragraf.\nAynı paragrafta ikinci satır.\n\nİkinci paragraf.";
esit("bloklar → metin → bloklar aynı", blokla(bloklardanMetin(blokla(yazi))), blokla(yazi));
esit("bloklardan metin", bloklardanMetin([{ type: "heading", text: " Başlık " }, { type: "paragraph", text: "A" }, { type: "image", url: "x" },
  { type: "paragraph", html: "<b>B</b> c" }, { type: "paragraph", text: "  " }, null]), "## Başlık\n\nA\n\nB  c");
esit("bloklar dizi değilse boş", bloklardanMetin({ text: "x" }), "");

console.log(`bekleyen değişiklik (panel): ${ok} geçti, ${hata} kaldı`);
if (hata) process.exit(1);
