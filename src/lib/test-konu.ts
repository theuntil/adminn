/**
 * Konu (74): yanıtların okunması, arşiv dosyası sınıflama, süre ve bayt metni, sıra. 75: belge, özet, sayı metni.
 *   npx tsx src/lib/test-konu.ts
 */
import { ayrintiOku, baytMetni, belgeOnizlenir, belgeTuru, haberleriOku, konuDosyaSinifla, konuKimligiMi, konuOzetiOku, konuSitesi, listeOku, medyaOku, sayiMetni, seceneklerOku, sureMetni, tasi, ACIKLAMA_SINIRI, paragraflar } from "./konu";

let gecti = 0;
let kaldi = 0;
function esit(ad: string, gelen: unknown, beklenen: unknown) {
  if (JSON.stringify(gelen) === JSON.stringify(beklenen)) { gecti++; console.log(`  ok   ${ad}`); }
  else { kaldi++; console.log(`  FAIL ${ad} — ${JSON.stringify(gelen)} ≠ ${JSON.stringify(beklenen)}`); }
}

const K = "0f8fad5b-d9cb-469f-a165-70867728950e";
const l = listeOku({
  satirlar: [
    { id: K, slug: "deprem", ad: "Deprem", tur: "normal", durum: "yayinda", one_cikar: true, haber_adet: 4, medya_adet: 12,
      medya_onizleme: [{ tur: "gorsel", key: `konu/${K}/a.webp` }, { tur: "video", key: `konu/${K}/b-kapak.jpg` }, { key: null }] },
    { ad: "kimliksiz" },
  ],
  toplam: 1, sayilar: { hepsi: 3, yayinda: 1, taslak: 2, arsiv: 0, olay: 2, kisi: 1 },
});
esit("liste: satır ve eski tür adı olay", [l.satirlar.length, l.satirlar[0]?.tur, l.satirlar[0]?.durum, l.satirlar[0]?.oneCikar], [1, "olay", "yayinda", true]);
esit("liste: önizleme bozuk satırı atlar", l.satirlar[0]?.onizleme.map((o) => o.tur), ["gorsel", "video"]);
esit("liste: sayılar", l.sayilar, { hepsi: 3, yayinda: 1, taslak: 2, arsiv: 0, olay: 2, kisi: 1 });
esit("liste: boş yanıt", listeOku(null).satirlar, []);

const a = ayrintiOku({
  id: K, slug: "kisi-a", ad: "Kişi A", tur: "kisi", durum: "taslak", avatar_key: `konu/${K}/av.webp`, haber_adet: 2, medya_sinir: 300,
  medya: [
    { id: "m1", tur: "video", storage_key: `konu/${K}/v.mp4`, kucuk_key: `konu/${K}/v-kapak.jpg`, file_name: "v.mp4", mime_type: "video/mp4", bytes: 1048576, width: 1280, height: 720, sure: 12.5, sira: 1 },
    { id: "m2", tur: "ses", storage_key: `konu/${K}/s.mp3`, mime_type: "audio/mpeg", bytes: 2048, width: null, sure: "61", sira: 2 },
    { id: "m3" },
  ],
});
esit("ayrıntı: alanlar", [a?.tur, a?.durum, a?.avatarKey?.endsWith("av.webp"), a?.medya.length, a?.medyaSinir], ["kisi", "taslak", true, 2, 300]);
esit("ayrıntı: video", [a?.medya[0]?.tur, a?.medya[0]?.kucukKey !== null, a?.medya[0]?.sure, a?.medya[0]?.w], ["video", true, 12.5, 1280]);
esit("ayrıntı: ses süresi metinden", [a?.medya[1]?.sure, a?.medya[1]?.w], [61, null]);
esit("ayrıntı: kimliksiz yok", ayrintiOku({ ad: "x" }), null);
esit("medya: anahtarsız yok", medyaOku({ id: "x" }), null);
esit("seçenek: okunur", seceneklerOku([{ id: K, ad: "Deprem", tur: "olay", durum: "yayinda", haber_adet: 3 }, null]).map((s) => [s.ad, s.haberAdet]), [["Deprem", 3]]);
esit("haberler: okunur", haberleriOku({ satirlar: [{ id: "h1", baslik: "B", sabit: true, durum: "published" }, {}], toplam: 1 }).satirlar.map((h) => [h.id, h.sabit]), [["h1", true]]);

esit("sınıf: görsel", konuDosyaSinifla({ name: "a.jpg", type: "image/jpeg", size: 1000 }), { tur: "gorsel", mime: "image/jpeg", ad: "a.jpg" });
esit("sınıf: video", (() => { const s = konuDosyaSinifla({ name: "film.MOV", type: "video/quicktime", size: 5000 }); return "tur" in s ? [s.tur, s.mime] : s; })(), ["video", "video/quicktime"]);
esit("sınıf: tarayıcı türü boş m4a", (() => { const s = konuDosyaSinifla({ name: "kayit.m4a", type: "", size: 5000 }); return "tur" in s ? [s.tur, s.mime] : s; })(), ["ses", "audio/mp4"]);
esit("sınıf (75): belge — PDF, Word (tarayıcı türü boş), metin", [konuDosyaSinifla({ name: "r.pdf", type: "application/pdf", size: 10 }),
  konuDosyaSinifla({ name: "Not.docx", type: "", size: 10 }), konuDosyaSinifla({ name: "a.txt", type: "text/plain", size: 10 })].map((x) => ("tur" in x ? [x.tur, x.mime, x.ad] : x)),
  [["belge", "application/pdf", "r.pdf"], ["belge", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "Not.docx"], ["belge", "text/plain", "a.txt"]]);
esit("sınıf (75): 50 MB üstü belge ve bilinmeyen tür yok", ["sorun" in konuDosyaSinifla({ name: "r.pdf", type: "application/pdf", size: 51 * 1048576 }),
  "sorun" in konuDosyaSinifla({ name: "a.exe", type: "application/octet-stream", size: 10 })], [true, true]);
esit("belge türü (75)", [belgeTuru("application/pdf"), belgeTuru("", "x.XLSX"), belgeTuru("application/vnd.ms-powerpoint"), belgeTuru("text/csv"), belgeTuru("application/zip"), belgeTuru("text/plain")],
  ["pdf", "excel", "sunum", "tablo", "arsiv", "metin"]);
esit("belge önizlemesi (75): PDF ve metin evet, Word hayır", [belgeOnizlenir("pdf"), belgeOnizlenir("metin"), belgeOnizlenir("word")], [true, true, false]);
const oz = konuOzetiOku({ haber: 3, yayinda: 2, okuma: 1250, okuma_24s: "40", begeni: 5, yorum: 2,
  en_cok: [{ id: "h1", baslik: "Bir", okuma: 1000, okuma_24s: 30, kategori: "Gündem", kapak: { storage_key: "news/x" } }, { baslik: "kimliksiz" }] });
esit("özet (75): okunur, kimliksiz atlanır", [oz.haber, oz.okuma, oz.okuma24, oz.enCok.length, oz.enCok[0]?.okuma, oz.enCok[0]?.kategori], [3, 1250, 40, 1, 1000, "Gündem"]);
esit("özet (75): boş yanıt", [konuOzetiOku(null).okuma, konuOzetiOku(null).enCok], [0, []]);
esit("sayı metni (75)", [sayiMetni(0), sayiMetni(1234), sayiMetni(15300), sayiMetni(2_500_000)], ["0", "1.234", "15,3 B", "2,5 Mn"]);
esit("medya türü (75): belge okunur", medyaOku({ id: "b", tur: "belge", storage_key: `konu/${K}/r.pdf`, mime_type: "application/pdf", bytes: 10 })?.tur, "belge");
esit("sınıf: SVG yok", "sorun" in konuDosyaSinifla({ name: "a.svg", type: "image/svg+xml", size: 10 }), true);
esit("sınıf: büyük görsel", "sorun" in konuDosyaSinifla({ name: "a.png", type: "image/png", size: 30 * 1048576 }), true);

esit("süre", [sureMetni(75), sureMetni(3725), sureMetni(null), sureMetni(0)], ["1:15", "1:02:05", "", ""]);
esit("bayt", [baytMetni(512), baytMetni(1536), baytMetni(5 * 1048576), baytMetni(0)], ["512 B", "1,5 KB", "5 MB", ""]);
esit("taşı", [tasi(["a", "b", "c"], "c", 0), tasi(["a", "b"], "x", 0)], [["c", "a", "b"], ["a", "b"]]);
esit("kimlik", [konuKimligiMi(K), konuKimligiMi("yeni"), konuKimligiMi(null)], [true, false, false]);
esit("site adresi", [konuSitesi("https://site.test", "deprem"), konuSitesi(null, "deprem")], ["https://site.test/konu/deprem", null]);
esit("76 · açıklama sınırı", ACIKLAMA_SINIRI, 20000);
esit("76 · paragraflar", [paragraflar("  Bir.\r\n\r\nİki  \nÜç\n\n\n"), paragraflar(""), paragraflar("\n \n")], [["Bir.", "İki", "Üç"], [], []]);

console.log(`\n${gecti} geçti, ${kaldi} kaldı`);
if (kaldi) process.exit(1);
