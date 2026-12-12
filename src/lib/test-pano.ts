/**
 * Gösterge paneli hesapları sınavı (30b).
 *
 *   npx tsx src/lib/test-pano.ts
 */
import {
  bulunmaEki, buyukSayi, donemOzeti, egriYolu, farkHesapla, goreliZaman, kisaZaman,
  kivilcimYolu, selamla, sonGunler, gunler, gunEkle, saatEtiketi, yapilacakListesi, paylar, incelemeleriOku,
} from "./pano";

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}

console.log("\n=== PANO (30b) ===");

/* bulunma eki */
const ekler: [string, string][] = [
  ["Kuzeybatı Haber", "’de"], ["Kuzeybatı", "’da"], ["Gündem24", "’te"], ["Haber 1", "’de"],
  ["Kanal 3", "’te"], ["Radyo 40", "’ta"], ["Site 100", "’de"], ["Gazete 2000", "’de"],
  ["Kanal 6", "’da"], ["TRT", "’de"], ["İHA", "’da"], ["CNN", "’de"], ["Sabah", "’ta"],
  ["Hürriyet", "’te"], ["Milliyet", "’te"], ["Ekonomik", "’te"], ["Post", "’ta"],
  ["Haber Türk", "’te"], ["Doğu", "’da"], ["Ege", "’de"], ["Radyo 10", "’da"], ["Gazete 0", "’da"],
];
for (const [ad, ek] of ekler) check(`bulunma eki: ${ad}${ek}`, bulunmaEki(ad) === ek, bulunmaEki(ad));

/* selamlama (İstanbul saati, UTC+3) */
const s1 = selamla("Ece Yılmaz", "Kuzeybatı Haber", new Date("2026-12-04T23:30:00Z")); /* 02:30 TR */
check("gece 02:30 → İyi geceler, Ece", s1.baslik === "İyi geceler, Ece", s1.baslik);
check("alt satır site adı ve eki", s1.alt.endsWith("Kuzeybatı Haber’de bugün neler oluyor, aşağıda."), s1.alt);
const s2 = selamla("Ece Yılmaz", "Kuzeybatı Haber", new Date("2026-12-04T06:00:00Z")); /* 09:00 TR */
check("09:00 → Günaydın", s2.baslik === "Günaydın, Ece", s2.baslik);
check("14:00 → İyi günler", selamla("Ece", "X", new Date("2026-12-04T11:00:00Z")).baslik === "İyi günler, Ece");
check("19:00 → İyi akşamlar", selamla("Ece", "X", new Date("2026-12-04T16:00:00Z")).baslik === "İyi akşamlar, Ece");
check("23:00 → İyi geceler", selamla("Ece", "X", new Date("2026-12-04T20:00:00Z")).baslik === "İyi geceler, Ece");
check("ad yoksa yalnız selam", selamla(null, "X", new Date("2026-12-04T06:00:00Z")).baslik === "Günaydın");

/* fark */
check("fark ↑ 12,4% (gün, ondalık)", farkHesapla(1124, 1000, true)?.metin === "↑ 12,4%", farkHesapla(1124, 1000, true));
check("fark ↓ 6% (ay, tam sayı)", farkHesapla(94, 100, false)?.metin === "↓ 6%");
check("fark: önceki sıfırsa yok", farkHesapla(5, 0, true) === null);
check("fark: eşit ↑ 0,0%", farkHesapla(10, 10, true)?.metin === "↑ 0,0%" && farkHesapla(10, 10, true)?.yukari === true);

/* büyük sayı */
check("2.410.000 → 2,41 M", buyukSayi(2_410_000) === "2,41 M", buyukSayi(2_410_000));
check("612.480 tam yazılıyor", buyukSayi(612_480) === "612.480", buyukSayi(612_480));

/* takvim dönemleri: 2026-12-04 cuma */
const harita = new Map<string, number>();
for (const g of gunler("2026-10-01", "2026-12-04")) harita.set(g, 10);
harita.set("2026-12-03", 30); harita.set("2026-12-02", 20);
const d = donemOzeti(harita, "2026-12-04");
check("dün ve önceki gün", d.dun === 30 && d.dunOncesi === 20, d);
/* hafta: pzt 30 Kas – cuma 4 Ara = 5 gün: 10+10+20+30+10 = 80; geçen hafta 23–27 Kas = 50 */
check("bu hafta pazartesiden bugüne", d.hafta === 80, d.hafta);
check("geçen hafta aynı uzunlukta", d.gecenHafta === 50, d.gecenHafta);
/* ay: 1–4 Ara = 10+20+30+10 = 70; geçen ay 1–4 Kas = 40 */
check("bu ay 1'inden bugüne", d.ay === 70 && d.gecenAy === 40, d);
/* ay sonu: 31 Mart → geçen ay (şubat) en çok 28 gün */
const h2 = new Map<string, number>(); for (const g of gunler("2027-01-01", "2027-03-31")) h2.set(g, 1);
const d2 = donemOzeti(h2, "2027-03-31");
check("31 Mart: geçen ay 28 gün (şubat)", d2.ay === 31 && d2.gecenAy === 28, d2);
/* pazartesi: hafta tek gün */
const d3 = donemOzeti(harita, "2026-11-30");
check("pazartesi: bu hafta yalnız bugün", d3.hafta === 10 && d3.gecenHafta === 10, d3);
/* yıl dönümü: ocak → aralık */
const h4 = new Map<string, number>(); for (const g of gunler("2026-12-01", "2027-01-02")) h4.set(g, 2);
const d4 = donemOzeti(h4, "2027-01-02");
check("2 Ocak: geçen ay aralık 1–2", d4.ay === 4 && d4.gecenAy === 4, d4);
check("gün ekleme ay sınırı", gunEkle("2026-12-01", -1) === "2026-11-30");
check("son 7 tamamlanmış gün", sonGunler(harita, "2026-12-04", 7).length === 7 && sonGunler(harita, "2026-12-04", 7).at(-1) === 30);

/* çizgiler */
const e = egriYolu([0, 10, 5], 600, 180);
check("eğri üç nokta, alan kapalı", e.cizgi.split("L").length === 3 && e.alan.endsWith("L600,180 L0,180 Z"), e);
check("tek nokta düz çizgi", egriYolu([7], 600, 180).cizgi.split("L").length === 2);
check("boş eğri", egriYolu([], 600, 180).cizgi === "");
/* prototip: taban en küçüğün %80'i → eşit değerler üstte; hepsi sıfırsa ortada */
check("eşit kıvılcım üstte (prototip)", kivilcimYolu([5, 5, 5]).cizgi === "M0.0 8.0 L100.0 8.0 L200.0 8.0");
check("sıfır kıvılcım ortada", kivilcimYolu([0, 0]).cizgi === "M0.0 30.0 L200.0 30.0");

/* zaman */
const simdi = new Date("2026-12-04T10:00:00Z");
check("göreli: 12 dk", goreliZaman("2026-12-04T09:48:00Z", simdi) === "12 dk");
check("göreli: şimdi", goreliZaman("2026-12-04T09:59:40Z", simdi) === "şimdi");
check("göreli: 3 sa", goreliZaman("2026-12-04T07:00:00Z", simdi) === "3 sa");
check("kısa zaman: Bugün 10:05", kisaZaman("2026-12-04T07:05:00Z", simdi) === "Bugün 10:05", kisaZaman("2026-12-04T07:05:00Z", simdi));
check("kısa zaman: Dün", kisaZaman("2026-12-03T15:20:00Z", simdi).startsWith("Dün "), kisaZaman("2026-12-03T15:20:00Z", simdi));

/* ── 31: saat etiketi, yapılacaklar, paylar ── */
{
  check("saat etiketi: UTC gün başı İstanbul 03:00", saatEtiketi("2026-12-12T00:00:00+00:00", 0) === "03:00", saatEtiketi("2026-12-12T00:00:00+00:00", 0));
  check("saat etiketi: her saat farklı", [0, 6, 12, 20].map((s) => saatEtiketi("2026-12-12T00:00:00Z", s)).join(" ") === "03:00 09:00 15:00 23:00");
  check("saat etiketi: bozuk tarih boş", saatEtiketi("x", 1) === "");
  const y = yapilacakListesi({ bekleyenHaber: 3, bekleyenYorum: 0, sikayet: 2, saglayiciHatasi: 1, botDurakli: true, okunmamisPosta: null, hataliMedya: 4 });
  check("yapılacaklar: önce sorunlar, sıfırlar yok", y.map((x) => x.kod).join(",") === "bot,servis,medya,haber,sikayet", y.map((x) => x.kod));
  check("yapılacaklar: bot kapalı duraklamadan önce", yapilacakListesi({ botKapali: true, botDurakli: true }).map((x) => x.baslik).join() === "Haber botu kapalı");
  check("yapılacaklar: boş", yapilacakListesi({}).length === 0);
  /* 32 (M-02): kaynağı değişen haber uyarı olarak; tek haberse doğrudan o habere gider */
  const yi = yapilacakListesi({ incelenecek: 1, ilkIncelenecek: "h-1", bekleyenHaber: 2 });
  check("yapılacaklar: inceleme uyarı ve habere gider", yi[0]?.kod === "inceleme" && yi[0]?.ton === "uyari" && yi[0]?.git[0] === "newsDetail" && yi[0]?.git[1] === "h-1");
  check("yapılacaklar: çok inceleme panoya", yapilacakListesi({ incelenecek: 3, ilkIncelenecek: "h-1" })[0]?.git[0] === "home");
  check("inceleme satırları okunur", incelemeleriOku([{ id: "a", baslik: " B ", neden: "", zaman: "2026-12-12T10:00:00Z" }, { id: 5 }, null]).length === 1
    && incelemeleriOku([{ id: "a" }])[0]?.neden === "Kaynak haberi güncelledi" && incelemeleriOku(null).length === 0);
  const p = paylar({ arama: 1, dogrudan: 1, sosyal: 1 }, ["arama", "dogrudan", "sosyal"] as const);
  check("paylar: toplam 100", p.reduce((s, a) => s + a.yuzde, 0) === 100 && p.every((a) => a.yuzde >= 33), p);
  check("paylar: veri yoksa boş", paylar({}, ["a", "b"] as const).length === 0 && paylar(null, ["a"] as const).length === 0);
}

console.log(`\n  ${pass} geçti, ${fail} kaldı`);
if (fail) process.exit(1);

