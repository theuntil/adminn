/* 68 · Haberler ayrıntılı süzgeci: yük, tarih hazırları, çipler (lib/haber-suzgec.ts) */
import { bosSuzgec, etkinSayisi, suzgecAnahtari, suzgecCipleri, suzgecYuku, tarihAraligi, tarihSorunu } from "./haber-suzgec";

let ok = 0, hata = 0;
function es(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) ok++;
  else { hata++; console.error("KALDI:", ad, ayrinti ?? ""); }
}
const s0 = bosSuzgec();
es("boş süzgeç: yük boş, sayı 0", JSON.stringify(suzgecYuku(s0)) === "{}" && etkinSayisi(s0) === 0);
const simdi = new Date(2026, 11, 26, 14, 30); /* 26 Aralık 2026 14:30 (yerel) */
const gun = (iso: string | null) => (iso ? new Date(iso) : null);
const b = tarihAraligi({ tarihHazir: "bugun", tarihBas: "", tarihSon: "" }, simdi);
es("bugün: gün başından", gun(b.bas)?.getHours() === 0 && gun(b.bas)?.getDate() === 26 && b.son === null, b);
const d = tarihAraligi({ tarihHazir: "dun", tarihBas: "", tarihSon: "" }, simdi);
es("dün: dün 00:00 – 23:59:59.999", gun(d.bas)?.getDate() === 25 && gun(d.son)?.getDate() === 25 && gun(d.son)?.getHours() === 23, d);
const m = tarihAraligi({ tarihHazir: "buay", tarihBas: "", tarihSon: "" }, simdi);
es("bu ay: ayın ilk günü", gun(m.bas)?.getDate() === 1 && gun(m.bas)?.getMonth() === 11, m);
const o = tarihAraligi({ tarihHazir: "ozel", tarihBas: "2026-12-01", tarihSon: "2026-12-10" }, simdi);
es("özel: bitiş günü dahil", gun(o.bas)?.getDate() === 1 && gun(o.son)?.getDate() === 10 && gun(o.son)?.getHours() === 23, o);
es("özel: ters aralık sorunlu ve yüke girmez", tarihSorunu({ tarihHazir: "ozel", tarihBas: "2026-12-10", tarihSon: "2026-12-01" }) !== null
  && !("tarih_bas" in suzgecYuku({ ...s0, tarihHazir: "ozel", tarihBas: "2026-12-10", tarihSon: "2026-12-01" })));
es("özel: bozuk gün", tarihSorunu({ tarihHazir: "ozel", tarihBas: "2026-02-31", tarihSon: "" }) === "Tarih geçersiz");
const s1 = { ...s0, kategoriler: ["k1"], yazarlar: ["y1"], kaynakTuru: "ajans" as const, tarihHazir: "7g" as const, tarihAlani: "olusturma" as const,
  kelime: " seçim ", slug: "ekonomi", etiket: "#borsa", ozellikler: ["video" as const], siralama: "eski" as const };
const y = suzgecYuku(s1, simdi);
es("yük: alanlar ve sunucu adları", JSON.stringify(Object.keys(y).sort()) === JSON.stringify(["etiket", "kategoriler", "kaynak_turu", "kelime", "ozellikler", "siralama", "slug", "tarih_alani", "tarih_bas", "yazarlar"]), y);
es("yük: kelime kırpılır, etiketteki # atılır", y.kelime === "seçim" && y.etiket === "borsa");
es("etkin sayı (sıralama sayılmaz)", etkinSayisi(s1) === 8, etkinSayisi(s1));
const c = suzgecCipleri(s1, { kategori: new Map([["k1", "Ekonomi"]]) });
es("çipler: ad, kaldırınca alan boşalır", c[0]?.metin === "Ekonomi" && c.find((x) => x.anahtar === "tarih")?.metin === "Oluşturma: Son 7 gün"
  && c[0]!.kaldir(s1).kategoriler.length === 0 && c.length === 9, c.map((x) => x.metin));
es("anahtar: aynı süzgeç aynı, farklı farklı", suzgecAnahtari(s1) === suzgecAnahtari({ ...s1 }) && suzgecAnahtari(s1) !== suzgecAnahtari({ ...s1, slug: "x" }));
console.log(`haber süzgeci (panel): ${ok} geçti, ${hata} kaldı`);
if (hata) process.exit(1);
