/**
 * Haber gövdesi (58): bağlantı güvenliği, eski biçimlerin okunması, işaretli metin, çeviri yerleşimi, editör belgesi.
 *   npx tsx src/lib/test-haber-govde.ts
 * (haber-govde.ts sitede de aynı; sitenin sınaması aynı kuralları kendi kopyasında sınar.)
 */
import {
  baglantiDuzelt, baglantiGuvenli, ceviriGovdesi, disBaglanti, eskiIsaretVar, eskiIsaretleriCevir, govdeDuzMetin,
  govdeKelimeSayisi, govdeMd, govdeOku, gorselAnahtariGecerli, haberKimlikleri, mdGovde, okunanParcalar, parcalarMd,
  satirIciAyristir, boyutMetni, dosyaUzantisi, ekKimlikleri, mimeGecerli, sureMetni, type GovdeBlok, type Parca,
} from "./haber-govde";
import { belgedenGovde, govdeNormal, govdedenBelge } from "./haber-govde-belge";
import { gorselSorunu, hedefOlcu } from "./gorsel-hazirla";

let ok = 0, hata = 0;
function esit(ad: string, gercek: unknown, beklenen: unknown): void {
  const a = JSON.stringify(gercek), b = JSON.stringify(beklenen);
  if (a === b) { ok++; return; }
  hata++;
  console.error(`  ✗ ${ad}\n      beklenen ${b}\n      gelen    ${a}`);
}

const ID = "11111111-2222-4333-8444-555555555555";
const ID2 = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const ANAHTAR = `news/2026/12/22/${ID2}/govde-ab12cd.webp`;

/* ── bağlantı güvenliği ── */
for (const g of ["https://ornek.com", "http://ornek.com/a?b=1#c", "https://xn--trke-0oa1k.com/yol", "mailto:ad@alan.com",
  "tel:+902125550000", "/gundem/haber-1", "/", "https://ornek.com:8443/x"]) esit(`güvenli: ${g}`, baglantiGuvenli(g), true);
for (const g of ["javascript:alert(1)", "JAVASCRIPT:alert(1)", "data:text/html,x", "//kotu.com", "/\\kotu.com", "https://a@b.com",
  "https://ornek.com/a b", "vbscript:x", "https://", "ftp://x.com", " https://ornek.com", "https://ornek.com\n", "", "x".repeat(3000)])
  esit(`güvensiz: ${JSON.stringify(g).slice(0, 40)}`, baglantiGuvenli(g), false);
esit("düzelt: alan adı", baglantiDuzelt("ornek.com/x"), "https://ornek.com/x");
esit("düzelt: e-posta", baglantiDuzelt("ad@alan.com"), "mailto:ad@alan.com");
esit("düzelt: javascript yok", baglantiDuzelt("javascript:alert(1)"), null);
esit("düzelt: data yok", baglantiDuzelt("data:text/html;base64,xx"), null);
esit("düzelt: //", baglantiDuzelt("//ornek.com/a"), "https://ornek.com/a");
esit("düzelt: kullanıcı bilgisi yok", baglantiDuzelt("https://iyi.com@kotu.com/"), null);
esit("düzelt: Türkçe alan adı punycode", /^https:\/\/xn--[a-z0-9-]+\.com\/a$/.test(baglantiDuzelt("https://türkçe.com/a") ?? ""), true);
esit("düzelt: telefon boşluksuz", baglantiDuzelt("tel:+90 212 555 00 00"), "tel:+902125550000");
esit("güvensiz: boşluklu telefon", baglantiGuvenli("tel:+90 212"), false);
esit("düzelt: sitenin kendi adresi göreli", baglantiDuzelt("https://site.com/gundem/a?x=1", "https://site.com"), "/gundem/a?x=1");
esit("düzelt: başka site mutlak", baglantiDuzelt("https://baska.com/a", "https://site.com"), "https://baska.com/a");
esit("düzelt: göreli", baglantiDuzelt("/gundem/a"), "/gundem/a");
esit("düzelt: düz sözcük bağlantı değil", baglantiDuzelt("merhaba"), null);
esit("düzelt: port", baglantiDuzelt("ornek.com:8080/a"), "https://ornek.com:8080/a");
esit("dış bağlantı", [disBaglanti("/a", "https://site.com"), disBaglanti("https://site.com/a", "https://site.com"), disBaglanti("https://b.com", "https://site.com")], [false, false, true]);

/* ── okuma: eski biçimler ── */
esit("düz metin gövde", govdeOku("A paragraf.\n\nB paragraf."), [{ type: "paragraph", text: "A paragraf." }, { type: "paragraph", text: "B paragraf." }]);
esit("tek nesne gövde", govdeOku({ text: "Tek" }), [{ type: "paragraph", text: "Tek" }]);
esit("bot blokları (media atlanır, satır sonu boşluk)", govdeOku([{ type: "paragraph", text: "a\nb" }, { type: "media", mediaKey: "x" }, { type: "heading", text: "Ara" }]),
  [{ type: "paragraph", text: "a b" }, { type: "heading", text: "Ara" }]);
esit("p/html", govdeOku([{ type: "p", html: "<b>x</b> y" }]), [{ type: "paragraph", text: "x y" }]);
esit("başlık seviyesi", govdeOku([{ type: "heading", text: "K", level: 3 }, { type: "h2", text: "B" }]), [{ type: "heading", text: "K", level: 3 }, { type: "heading", text: "B" }]);
esit("parçalar geçerli", govdeOku([{ type: "paragraph", text: "ab c", runs: [{ t: "ab", b: true }, { t: " c" }] }]),
  [{ type: "paragraph", text: "ab c", runs: [{ t: "ab", b: true }, { t: " c" }] }]);
esit("parçalar metinle uyuşmuyor → atılır", govdeOku([{ type: "paragraph", text: "ab", runs: [{ t: "xx", b: true }] }]), [{ type: "paragraph", text: "ab" }]);
esit("güvensiz bağlantı parçadan düşer", govdeOku([{ type: "paragraph", text: "x", runs: [{ t: "x", a: "javascript:alert(1)" }] }]), [{ type: "paragraph", text: "x" }]);
esit("liste (eski uygulama metniyle)", govdeOku([{ type: "list", ordered: true, items: [{ text: "bir" }, "iki"] }]),
  [{ type: "list", items: [{ text: "bir" }, { text: "iki" }], text: "1. bir\n2. iki", ordered: true }]);
esit("görsel: geçersiz anahtar atılır", govdeOku([{ type: "image", id: ID, key: "../x", w: 10, h: 5, alt: " a ", caption: "c" }]),
  [{ type: "image", id: ID, w: 10, h: 5, alt: "a", caption: "c" }]);
esit("görsel: kimliksiz atılır", govdeOku([{ type: "image", key: ANAHTAR }]), []);
esit("haber kartı", govdeOku([{ type: "article", id: ID.toUpperCase() }, { type: "article", id: "x" }]), [{ type: "article", id: ID }]);
esit("ayırıcı", govdeOku([{ type: "divider" }]), [{ type: "divider" }]);
esit("anahtar deseni", [gorselAnahtariGecerli(ANAHTAR), gorselAnahtariGecerli("library/x.webp"), gorselAnahtariGecerli(`news/2026/12/22/${ID2}/../x`)], [true, false, false]);
esit("boş bloklar atılır", govdeOku([{ type: "paragraph", text: "  " }, { type: "heading", text: "" }, { type: "list", items: [] }]), []);
esit("sınır: blok sayısı", govdeOku(Array.from({ length: 2100 }, () => ({ type: "paragraph", text: "x" }))).length, 2000);

/* ── düz metin ── */
const ornek: GovdeBlok[] = [
  { type: "paragraph", text: "Giriş paragrafı.", runs: [{ t: "Giriş", b: true }, { t: " paragrafı." }] },
  { type: "heading", text: "Ara başlık" },
  { type: "image", id: ID, key: ANAHTAR, w: 1600, h: 900, caption: "Altyazı" },
  { type: "list", items: [{ text: "bir" }, { text: "iki" }], text: "• bir\n• iki" },
  { type: "quote", text: "Alıntı" },
  { type: "article", id: ID2 },
  { type: "divider" },
];
esit("düz metin (görsel/kart yok)", govdeDuzMetin(ornek), "Giriş paragrafı.\n\nAra başlık\n\nbir\niki\n\nAlıntı");
esit("kelime sayısı", govdeKelimeSayisi(ornek), 7);
esit("okunan parçalar listede madde madde", okunanParcalar(ornek[3]!), ["bir", "iki"]);
esit("haber kimlikleri", haberKimlikleri([...ornek, { type: "article", id: ID2 }]), [ID2]);

/* ── satır içi işaretler ── */
esit("kalın", satirIciAyristir("a **b** c"), [{ t: "a " }, { t: "b", b: true }, { t: " c" }]);
esit("italik *", satirIciAyristir("*x* y"), [{ t: "x", i: true }, { t: " y" }]);
esit("italik _", satirIciAyristir("_x_ y"), [{ t: "x", i: true }, { t: " y" }]);
esit("snake_case italik değil", satirIciAyristir("dosya_adi_bu"), [{ t: "dosya_adi_bu" }]);
esit("kalın+italik", satirIciAyristir("***x***"), [{ t: "x", b: true, i: true }]);
esit("bağlantı", satirIciAyristir("[site](https://a.com) son"), [{ t: "site", a: "https://a.com" }, { t: " son" }]);
esit("bağlantıda kalın", satirIciAyristir("[**a**b](/x)"), [{ t: "a", b: true, a: "/x" }, { t: "b", a: "/x" }]);
esit("güvensiz bağlantı düz metin", satirIciAyristir("[tıkla](javascript:alert(1))"), [{ t: "[tıkla](javascript:alert(1))" }]);
esit("güvensiz bağlantı (parantezsiz)", satirIciAyristir("[tıkla](javascript:x)"), [{ t: "tıkla" }]);
esit("kaçış", satirIciAyristir("5 \\* 3 \\[a\\]"), [{ t: "5 * 3 [a]" }]);
esit("boşluklu yıldız işaret değil", satirIciAyristir("5 * 3 * 2"), [{ t: "5 * 3 * 2" }]);
for (const p of [
  [{ t: "Merhaba " }, { t: "dünya", b: true }, { t: ", " }, { t: "bu", i: true }, { t: " " }, { t: "bağlantı", a: "https://a.com/x(1)" }],
  [{ t: "a*b_c [d] \\e" }],
  [{ t: "kalın ", b: true }, { t: "ve italik", b: true, i: true }, { t: " son" }],
  [{ t: "snake_case", i: true }],
] as Parca[][]) esit(`gidiş-dönüş ${JSON.stringify(p).slice(0, 50)}`, satirIciAyristir(parcalarMd(p, p.map((x) => x.t).join(""))).map((x) => x.t).join(""), p.map((x) => x.t).join(""));
esit("gidiş-dönüş biçim", satirIciAyristir(parcalarMd([{ t: "kalın ", b: true }, { t: "ve", b: true, i: true }], "kalın ve")), [{ t: "kalın", b: true }, { t: " " }, { t: "ve", b: true, i: true }]);

/* ── işaretli metin (çeviri) ── */
const md = govdeMd(ornek);
esit("md", md, "**Giriş** paragrafı.\n\n## Ara başlık\n\n[[görsel 1]]\n\n- bir\n- iki\n\n> Alıntı\n\n[[haber 2]]\n\n[[ayırıcı 3]]");
const geri = mdGovde(md, (n) => [ornek[2]!, ornek[5]!, ornek[6]!][n - 1] ?? null);
esit("md → bloklar aynı", geri, ornek.map((b) => (b.type === "list" ? { ...b } : b)));
esit("md: başlık seviyeleri ve sıralı liste", mdGovde("# A\n\n### B\n\n1. x\n2) y\n\n---"),
  [{ type: "heading", text: "A" }, { type: "heading", text: "B", level: 3 }, { type: "list", items: [{ text: "x" }, { text: "y" }], text: "1. x\n2. y", ordered: true }, { type: "divider" }]);
esit("md: düz çeviri paragrafları", mdGovde("Bir\niki\n\nÜç"), [{ type: "paragraph", text: "Bir iki" }, { type: "paragraph", text: "Üç" }]);

/* ── çeviri yerleşimi ── */
const oz: GovdeBlok[] = [
  { type: "paragraph", text: "P1" }, { type: "image", id: ID, key: ANAHTAR }, { type: "paragraph", text: "P2" },
  { type: "paragraph", text: "P3" }, { type: "article", id: ID2 }, { type: "paragraph", text: "P4" },
];
const tip = (b: GovdeBlok[]) => b.map((x) => (x.type === "paragraph" ? x.text : x.type));
esit("çeviri: yer tutucular yerinde", tip(ceviriGovdesi("T1\n\n[[görsel 1]]\n\nT2\n\nT3\n\n[[haber 2]]\n\nT4", oz)), ["T1", "image", "T2", "T3", "article", "T4"]);
esit("çeviri: düz metin oranla", tip(ceviriGovdesi("T1\n\nT2\n\nT3\n\nT4", oz)), ["T1", "image", "T2", "T3", "article", "T4"]);
esit("çeviri: az paragraf oranla", tip(ceviriGovdesi("T1\n\nT2", oz)), ["T1", "image", "T2", "article"]);
esit("çeviri: yer tutucu iki kez kullanılmaz", tip(ceviriGovdesi("[[görsel 1]]\n\n[[görsel 1]]\n\nT", oz)), ["image", "T", "article"]);
esit("çeviri: eksiksiz", tip(ceviriGovdesi("", [{ type: "image", id: ID }, { type: "divider" }])), ["image", "divider"]);
esit("çeviri: bozuk yer tutucu atlanır", tip(ceviriGovdesi("[[görsel 9]]\n\nT", [{ type: "paragraph", text: "P" }])), ["T"]);

/* ── eski işaretler ── */
const eski = govdeOku([{ type: "paragraph", text: "Bu **kalın metin** ve [metin](https://a.com)." }, { type: "paragraph", text: "> Alıntı" }, { type: "paragraph", text: "- bir - iki" }, { type: "paragraph", text: "düz" }]);
esit("eski işaret bulunur", eskiIsaretVar(eski), true);
esit("eski işaret çevrilir", eskiIsaretleriCevir(eski), [
  { type: "paragraph", text: "Bu kalın metin ve metin.", runs: [{ t: "Bu " }, { t: "kalın metin", b: true }, { t: " ve " }, { t: "metin", a: "https://a.com" }, { t: "." }] },
  { type: "quote", text: "Alıntı" },
  { type: "list", items: [{ text: "bir" }, { text: "iki" }], text: "• bir\n• iki" },
  { type: "paragraph", text: "düz" },
]);
esit("düz metinde eski işaret yok", eskiIsaretVar(govdeOku([{ type: "paragraph", text: "5*3 ve dosya_adi ile [not]" }])), false);

/* ── editör belgesi ── */
const belge = govdedenBelge(ornek);
esit("belge düğümleri", (belge.content ?? []).map((n) => n.type), ["paragraph", "heading", "gorsel", "bulletList", "alinti", "haberKarti", "horizontalRule"]);
esit("belge → bloklar aynı", belgedenGovde(belge), ornek);
esit("normal hâl kararlı", govdeNormal(govdeNormal(ornek)), govdeNormal(ornek));
esit("satır sonu parçada kalır", belgedenGovde({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "a" }, { type: "hardBreak" }, { type: "text", text: "b" }] }] }),
  [{ type: "paragraph", text: "a\nb", runs: [{ t: "a\nb" }] }]);
esit("satır sonu geri belgeye", (govdedenBelge([{ type: "paragraph", text: "a\nb", runs: [{ t: "a\nb" }] }]).content ?? [])[0]?.content?.map((n) => n.type), ["text", "hardBreak", "text"]);
esit("boşluklar kırpılır, boş paragraf yazılmaz", belgedenGovde({ type: "doc", content: [
  { type: "paragraph", content: [{ type: "text", text: "  a " }, { type: "text", text: "b ", marks: [{ type: "bold" }] }] },
  { type: "paragraph" }, { type: "heading", attrs: { level: 2 } },
] }), [{ type: "paragraph", text: "a b", runs: [{ t: "a " }, { t: "b", b: true }] }]);
esit("güvensiz bağlantı işareti yazılmaz", belgedenGovde({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "link", attrs: { href: "javascript:x" } }] }] }] }),
  [{ type: "paragraph", text: "x" }]);
esit("yapıştırılan şemasız bağlantı güvenli biçimde", belgedenGovde({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "link", attrs: { href: "www.ornek.com/a" } }] }] }] }),
  [{ type: "paragraph", text: "x", runs: [{ t: "x", a: "https://www.ornek.com/a" }] }]);
esit("yüklemesi süren görsel yazılmaz", belgedenGovde({ type: "doc", content: [{ type: "gorsel", attrs: { id: null, key: null } }] }), []);
esit("boş belge tek paragraf", govdedenBelge([]), { type: "doc", content: [{ type: "paragraph" }] });
esit("sıralı liste", belgedenGovde(govdedenBelge([{ type: "list", ordered: true, items: [{ text: "a", runs: [{ t: "a", i: true }] }], text: "1. a" }])),
  [{ type: "list", items: [{ text: "a", runs: [{ t: "a", i: true }] }], text: "1. a", ordered: true }]);

/* ── 73: video, ses, dosya ── */
const VK = `news/2026/12/22/${ID2}/a1b2c3d4e5.mp4`, PK = `news/2026/12/22/${ID2}/a1b2c3d4e6.jpg`;
const SK = `news/2026/12/22/${ID2}/b1b2c3d4e5.mp3`, DK = `news/2026/12/22/${ID2}/c1b2c3d4e5.pdf`;
esit("medya: okunur", govdeOku([
  { type: "video", id: ID, key: VK, mime: "video/mp4", poster: PK, w: 1280, h: 720, sure: 61.256, caption: " Görüntü " },
  { type: "audio", id: ID2, key: SK, mime: "audio/mpeg", ad: "Röportaj kaydı.mp3", sure: "185.5" },
  { type: "file", id: ID, key: DK, mime: "application/pdf", ad: "Rapor.pdf", boyut: 4404019 },
]), [
  { type: "video", id: ID, key: VK, mime: "video/mp4", poster: PK, w: 1280, h: 720, sure: 61.26, caption: "Görüntü" },
  { type: "audio", id: ID2, key: SK, mime: "audio/mpeg", ad: "Röportaj kaydı.mp3", sure: 185.5 },
  { type: "file", id: ID, key: DK, mime: "application/pdf", ad: "Rapor.pdf", boyut: 4404019 },
]);
esit("medya: bozuk anahtar, tür ve kimlik atılır", govdeOku([
  { type: "video", id: ID, key: "../x.mp4", mime: "text/html<script>", poster: "javascript:x" }, { type: "audio", key: SK }, { type: "file", id: "x" },
]), [{ type: "video", id: ID }]);
esit("medya: sınırlar (21 video → 20)", govdeOku(Array.from({ length: 21 }, () => ({ type: "video", id: ID }))).length, 20);
esit("medya: düz metne girmez", govdeDuzMetin(govdeOku([{ type: "paragraph", text: "a" }, { type: "audio", id: ID, ad: "x" }])), "a");
esit("medya: yer tutucu", govdeMd([{ type: "video", id: ID }, { type: "audio", id: ID }, { type: "file", id: ID }]), "[[video 1]]\n\n[[ses 2]]\n\n[[dosya 3]]");
esit("medya: çeviride yerinde", ceviriGovdesi("T1\n\n[[ses 1]]\n\nT2", [{ type: "paragraph", text: "P1" }, { type: "audio", id: ID }, { type: "paragraph", text: "P2" }]).map((b) => b.type),
  ["paragraph", "audio", "paragraph"]);
const medyaGidis: GovdeBlok[] = [
  { type: "video", id: ID, key: VK, mime: "video/mp4", poster: PK, w: 1280, h: 720, sure: 61.5, caption: "Görüntü" },
  { type: "audio", id: ID2, key: SK, mime: "audio/mpeg", ad: "Kayıt.mp3", sure: 12 },
  { type: "file", id: ID, key: DK, mime: "application/pdf", ad: "Rapor.pdf", boyut: 1000, caption: "Tam metin" },
];
esit("medya: editör gidiş-dönüş", govdeNormal(medyaGidis), medyaGidis);
esit("medya: editör düğümleri", (govdedenBelge(medyaGidis).content ?? []).map((n) => n.type), ["video", "ses", "dosya"]);
esit("medya: yüklemesi süren yazılmaz", belgedenGovde({ type: "doc", content: [{ type: "video", attrs: { id: null } }, { type: "dosya", attrs: { id: "x" } }] }), []);
esit("medya: ek kimlikleri", ekKimlikleri([{ type: "image", id: ID }, ...medyaGidis, { type: "article", id: ID2 }]), [ID, ID, ID2, ID]);
esit("medya: mime biçimi", [mimeGecerli("audio/mpeg"), mimeGecerli("application/vnd.openxmlformats-officedocument.wordprocessingml.document"), mimeGecerli("image/png"), mimeGecerli("text/html;x")],
  [true, true, false, false]);
esit("medya: boyut, süre, uzantı", [boyutMetni(4404019), boyutMetni(850000), boyutMetni(0), sureMetni(185.5), sureMetni(3729), sureMetni(undefined), dosyaUzantisi("Rapor.pdf"), dosyaUzantisi(undefined, DK), dosyaUzantisi("adsiz")],
  ["4,2 MB", "830 KB", "", "3:06", "1:02:09", "", "PDF", "PDF", ""]);

/* ── görsel hazırlama (saf kısım) ── */
esit("ölçü: küçültülür", hedefOlcu(4000, 3000, 1920), { w: 1920, h: 1440 });
esit("ölçü: dikey", hedefOlcu(3000, 4000, 960), { w: 720, h: 960 });
esit("ölçü: büyütülmez", hedefOlcu(800, 600, 1920), { w: 800, h: 600 });
esit("ölçü: bozuk", hedefOlcu(0, 10, 100), { w: 0, h: 0 });
esit("görsel kabul", gorselSorunu({ type: "image/jpeg", size: 1000 }), null);
esit("SVG red", typeof gorselSorunu({ type: "image/svg+xml", size: 10 }), "string");
esit("HEIC red", /HEIC/.test(gorselSorunu({ type: "image/heic", size: 10 }) ?? ""), true);
esit("büyük dosya red", typeof gorselSorunu({ type: "image/png", size: 26 * 1048576 }), "string");
esit("görsel olmayan red", typeof gorselSorunu({ type: "application/pdf", size: 10 }), "string");

console.log(`haber gövdesi: ${ok} geçti, ${hata} kaldı`);
if (hata) process.exit(1);
