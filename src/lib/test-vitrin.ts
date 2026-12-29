/**
 * Vitrin (74): yanıtların okunması, süre, kalan süre, sıra taşıma ve sayfa adresi.
 *   npx tsx src/lib/test-vitrin.ts
 */
import {
  adaylariOku, aramaAnahtari, bitisHesapla, bolumle, haberVitrinleriOku, kalanMetni, listeOku, ozetOku, rotaOku, rotaYap, siteSayfasi, tasi, vitrinDegisiklikleri,
  yerelGirdi,
} from "./vitrin";

let gecti = 0;
let kaldi = 0;
function esit(ad: string, gelen: unknown, beklenen: unknown) {
  if (JSON.stringify(gelen) === JSON.stringify(beklenen)) { gecti++; console.log(`  ok   ${ad}`); }
  else { kaldi++; console.log(`  FAIL ${ad} — ${JSON.stringify(gelen)} ≠ ${JSON.stringify(beklenen)}`); }
}

const CDN = "https://cdn.ornek.test";
const kart = (id: string, ek: Record<string, unknown> = {}) => ({
  id, slug: `haber-${id}`, title: `Haber ${id}`, published_at: "2026-12-20T10:00:00Z", yayinda: true, kategori: "Asayiş", kategori_slug: "asayis",
  kapak: { storage_key: `media/${id}/a.jpg`, poster_key: null, type: "image", variants: {} }, cover_url: null, ...ek,
});

const oz = ozetOku({
  ana: 3, ana_suresi_dolan: 1, ana_sinir: 15, kapsam_sinir: 10,
  kategoriler: [{ id: "k1", ad: "Asayiş", slug: "asayis", renk: "#A11F26", adet: 2, suresi_dolan: 0 }, { ad: "kimliksiz" }],
  sehirler: [{ id: "s1", ad: "Bursa", slug: "bursa", plaka: 16, adet: 0, suresi_dolan: 1 }],
});
esit("özet: sayılar", [oz.ana, oz.anaSuresiDolan, oz.anaSinir, oz.kapsamSinir], [3, 1, 15, 10]);
esit("özet: kimliksiz hedef atlanır", oz.kategoriler.map((k) => k.slug), ["asayis"]);
esit("özet: şehir plakası", [oz.sehirler[0]?.plaka, oz.sehirler[0]?.suresiDolan], [16, 1]);
esit("özet: boş yanıt", ozetOku(null), { ana: 0, anaSuresiDolan: 0, anaSinir: 15, kapsamSinir: 10, kategoriler: [], sehirler: [] });

const l = listeOku({
  kapsam: "kategori", hedef: "k1", ad: "Asayiş", slug: "asayis", sinir: 10,
  ogeler: [
    { id: "a", kart: kart("a"), sira: 1, bitis: null, suresi_doldu: false, kapsam_disi: false, yayinda: true },
    { id: "b", kart: kart("b", { kapak: null, cover_url: "https://site.test/k.jpg" }), sira: 2, bitis: "2026-12-30T00:00:00Z", suresi_doldu: false, kapsam_disi: true, yayinda: false },
    { id: "c", kart: kart("c"), sira: 3, bitis: "2026-12-01T00:00:00Z", suresi_doldu: true, kapsam_disi: false, yayinda: true },
    null,
  ],
}, CDN);
esit("liste: kapsam, ad, sınır", [l.kapsam, l.ad, l.slug, l.sinir, l.ogeler.length], ["kategori", "Asayiş", "asayis", 10, 3]);
esit("liste: kapak CDN küçük boyu", l.ogeler[0]?.kart.kapak?.startsWith(CDN), true);
esit("liste: kapak adresi yedeği", l.ogeler[1]?.kart.kapak, "https://site.test/k.jpg");
esit("liste: işaretler", [l.ogeler[1]?.kapsamDisi, l.ogeler[1]?.yayinda, l.ogeler[2]?.suresiDoldu], [true, false, true]);
esit("liste: etkin ve süresi dolan ayrı", ((b) => [b.etkin.map((o) => o.kart.id), b.dolan.map((o) => o.kart.id)])(bolumle(l)), [["a", "b"], ["c"]]);
esit("liste: ana sayfa sınırı öntanımı", listeOku({ kapsam: "ana" }, CDN).sinir, 15);
esit("adaylar: bozuk satır atlanır", adaylariOku([kart("x"), { title: "kimliksiz" }, null], CDN).map((k) => k.id), ["x"]);
esit("adaylar: http kapak adresi alınmaz", adaylariOku([kart("y", { kapak: null, cover_url: "http://eski.test/a.jpg" })], CDN)[0]?.kapak, null);

const simdi = Date.parse("2026-12-27T10:00:00Z");
esit("süre: süresiz", bitisHesapla("suresiz", simdi), { bitis: null });
esit("süre: 24 saat", bitisHesapla("gun", simdi), { bitis: "2026-12-28T10:00:00.000Z" });
esit("süre: 1 hafta", bitisHesapla("hafta", simdi), { bitis: "2027-01-03T10:00:00.000Z" });
esit("süre: geçmiş tarih reddedilir", "hata" in bitisHesapla("tarih", simdi, "2026-12-01T10:00"), true);
esit("süre: boş tarih reddedilir", "hata" in bitisHesapla("tarih", simdi, ""), true);
esit("süre: ileri tarih", "bitis" in bitisHesapla("tarih", simdi, "2027-02-01T18:30"), true);

esit("kalan: süresiz", kalanMetni(null, simdi), { metin: "Süresiz", yakin: false });
esit("kalan: dakika", kalanMetni("2026-12-27T10:40:00Z", simdi), { metin: "40 dk kaldı", yakin: true });
esit("kalan: saat", kalanMetni("2026-12-27T15:00:00Z", simdi), { metin: "5 saat kaldı", yakin: true });
esit("kalan: gün", kalanMetni("2026-12-30T10:00:00Z", simdi), { metin: "3 gün kaldı", yakin: false });
esit("kalan: hafta", kalanMetni("2027-01-24T10:00:00Z", simdi), { metin: "4 hafta kaldı", yakin: false });
esit("kalan: dolmuş", kalanMetni("2026-12-27T09:00:00Z", simdi), { metin: "Süresi doldu", yakin: true });
esit("yerel girdi: boş", yerelGirdi(null), "");
esit("yerel girdi: biçim", /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(yerelGirdi("2026-12-30T10:05:00Z")), true);

esit("taşı: yukarı", tasi(["a", "b", "c"], "c", 0), ["c", "a", "b"]);
esit("taşı: aşağı", tasi(["a", "b", "c"], "a", 1), ["b", "a", "c"]);
esit("taşı: sınır dışı sona", tasi(["a", "b", "c"], "a", 9), ["b", "c", "a"]);
esit("taşı: olmayan kimlik", tasi(["a", "b"], "z", 0), ["a", "b"]);

esit("rota: ana", rotaOku(null), { sekme: "ana", hedef: null });
esit("rota: kategoriler", rotaOku("kategoriler"), { sekme: "kategori", hedef: null });
esit("rota: kategori", rotaOku("kategori-asayis"), { sekme: "kategori", hedef: "asayis" });
esit("rota: şehir", rotaOku("sehir-bursa"), { sekme: "sehir", hedef: "bursa" });
esit("rota: akış sırası", [rotaOku("akis"), rotaYap({ sekme: "akis", hedef: null })], [{ sekme: "akis", hedef: null }, "akis"]);
esit("rota: bozuk ana sayfaya", rotaOku("kategori-"), { sekme: "ana", hedef: null });
esit("rota: yap", [rotaYap({ sekme: "ana", hedef: null }), rotaYap({ sekme: "sehir", hedef: null }), rotaYap({ sekme: "kategori", hedef: "spor" })], [null, "sehirler", "kategori-spor"]);
esit("site: kategori", siteSayfasi("https://site.test", "kategori", "asayis"), "https://site.test/asayis");
esit("site: adres yoksa", siteSayfasi(null, "ana", null), null);
esit("arama: Türkçe", aramaAnahtari("  İSTANBUL Çorum Iğdır "), "istanbul corum igdir");

/* haber ayrıntısı › Vitrin penceresi */
const hv = haberVitrinleriOku({ ana: { acik: true, bitis: null }, kategori: { hedef: "k1", ad: " Asayiş ", acik: false, bitis: null },
  sehir: { hedef: "s1", ad: "Bursa", acik: true, bitis: "2026-12-30T10:00:00Z" } });
esit("haber vitrinleri: oku", hv, { ana: { acik: true, bitis: null }, kategori: { acik: false, bitis: null, hedef: "k1", ad: "Asayiş" },
  sehir: { acik: true, bitis: "2026-12-30T10:00:00Z", hedef: "s1", ad: "Bursa" } });
esit("haber vitrinleri: kategorisiz/şehirsiz haber", haberVitrinleriOku({ ana: { acik: false }, kategori: null, sehir: null }),
  { ana: { acik: false, bitis: null }, kategori: null, sehir: null });
esit("haber vitrinleri: bozuk girdi kapalı", haberVitrinleriOku("x"), { ana: { acik: false, bitis: null }, kategori: null, sehir: null });
esit("haber vitrinleri: bozuk tarih yok sayılır", haberVitrinleriOku({ ana: { acik: true, bitis: "dün" } }).ana, { acik: true, bitis: null });
esit("değişiklik: yok", vitrinDegisiklikleri(hv, { ana: true, kategori: false, sehir: true }), { ana: null, yaz: null });
esit("değişiklik: ana kapat, kategori aç", vitrinDegisiklikleri(hv, { ana: false, kategori: true, sehir: true }), { ana: "kapat", yaz: { kategori: true } });
esit("değişiklik: şehir kapat", vitrinDegisiklikleri(hv, { ana: true, kategori: false, sehir: false }), { ana: null, yaz: { sehir: false } });
esit("değişiklik: şehirsiz haberde şehir yazılmaz", vitrinDegisiklikleri({ ...hv, sehir: null }, { ana: true, kategori: false, sehir: true }), { ana: null, yaz: null });

console.log(`\n${gecti} geçti, ${kaldi} kaldı`);
if (kaldi) process.exit(1);
