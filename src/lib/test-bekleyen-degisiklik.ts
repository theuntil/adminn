/**
 * Yayındaki haberde bekleyen değişiklik — onay ekranının farkları (45): tsx src/lib/test-bekleyen-degisiklik.ts
 */
import { degisenAlanlar, degisiklikAyrintisiOku, degisiklikleriOku } from "./bekleyen-degisiklik";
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

/* 64: değişikliğin ayrıntı sayfası (admin_degisiklik_ayrinti) */
const hal = (x: Record<string, unknown>) => ({ baslik: "Başlık", ozet: "Spot", kapak: "news/a/k.webp", etiket: ["a"], kategori: "Gündem", sehir: "Edirne",
  metin: "Metin bir.", medya: [{ key: "editor/u/1.webp" }, { key: "../gizli" }, { yok: 1 }], gomuler: [], ...x });
const ay = degisiklikAyrintisiOku({ id: ID, slug: "s", yazar: " Ali ", yazar_avatar: null, gonderim: "2026-12-24T10:00:00Z",
  yayinda: hal({}), yeni: hal({ baslik: "Yeni başlık", metin: "Metin iki.", medya: [{ key: "editor/u/1.webp" }, { key: "editor/u/2.webp" }] }) });
esit("ayrıntı: okunur, medya anahtarları süzülür", [ay?.yazar, ay?.yayinda.medya, ay?.yeni.medya], ["Ali", ["editor/u/1.webp"], ["editor/u/1.webp", "editor/u/2.webp"]]);
esit("ayrıntı: değişen alanlar sırayla", ay ? degisenAlanlar(ay).map((x) => x.ad) : null, ["Başlık", "Medya", "Metin"]);
esit("ayrıntı: bozuk kimlik null", degisiklikAyrintisiOku({ id: "x" }), null);
const ay2 = degisiklikAyrintisiOku({ id: ID, yayinda: hal({}), yeni: hal({}) });
esit("ayrıntı: fark yoksa boş", ay2 ? degisenAlanlar(ay2) : null, []);

/* 68: haberin gerçek medyası (kapak ve galeri) ve konumlar; bekleyen sürüme yüklenen dosya "yeni" */
const M = (id: string, x: Record<string, unknown> = {}) => ({ id, type: "image", status: "ready", storage_key: `news/2026/12/26/${ID}/${id.slice(0, 4)}.webp`,
  poster_key: null, variants: { direct: true }, caption: "", kapak: false, yeni: false, ...x });
const K1 = "11111111-1111-4111-8111-111111111111", K2 = "22222222-2222-4222-8222-222222222222", S1 = "33333333-3333-4333-8333-333333333333";
const ay3 = degisiklikAyrintisiOku({ id: ID,
  yayinda: hal({ medya_satirlari: [M(K1, { kapak: true }), M(K2)], konumlar: [{ ad: "Edirne" }] }),
  yeni: hal({ medya_satirlari: [M(S1, { kapak: true, yeni: true }), M(K2)], kaldirilan: 1, konumlar: [{ ad: "Keşan" }, { ad: "Edirne" }] }) });
esit("68: kapak değişti, galeri aynı, konum değişti", ay3 ? degisenAlanlar(ay3).map((x) => x.alan) : null, ["kapak", "konum"]);
esit("68: yeni dosya işaretli, kaldırılan sayısı", [ay3?.yeni.medyaSatirlari[0]?.yeni, ay3?.yeni.kaldirilan, ay3?.yayinda.konumlar], [true, 1, ["Edirne"]]);
const ay4 = degisiklikAyrintisiOku({ id: ID, yayinda: hal({ medya_satirlari: [M(K1, { kapak: true }), M(K2)] }),
  yeni: hal({ medya_satirlari: [M(K1, { kapak: true }), M(K2, { caption: "Yeni açıklama" })] }) });
esit("68: galeride açıklama değişti", ay4 ? degisenAlanlar(ay4).map((x) => x.alan) : null, ["medya"]);
const ay5 = degisiklikAyrintisiOku({ id: ID, yayinda: hal({ medya_satirlari: [M(K1, { kapak: true }), { id: "kotu" }, { id: K2, storage_key: "../x" }] }), yeni: hal({}) });
esit("68: bozuk satır düşer, bozuk anahtar boşalır", [ay5?.yayinda.medyaSatirlari.length, ay5?.yayinda.medyaSatirlari[1]?.storage_key], [2, null]);

console.log(`bekleyen değişiklik (panel): ${ok} geçti, ${hata} kaldı`);
if (hata) process.exit(1);
