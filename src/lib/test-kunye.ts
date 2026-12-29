/* 55: künye listesi ve imtiyaz sahibi yardımcıları — `tsx src/lib/test-kunye.ts` */
import {
  BOS_IMTIYAZ, adSorunu, adresOner, dogumTarihiSorunu, geciciAdres, gorevSorunu, gorunenAd, haberAdresiBicimSorunu,
  haberAdresiOner, hesapAdaylariOku, imtiyazOku, imtiyazYamasi, kokAdresBicimSorunu, kunyeOku, siraTasi,
} from "./kunye";

let hata = 0;
function check(ad: string, kosul: boolean): void {
  if (!kosul) { hata++; console.error("✗", ad); } else console.log("✓", ad);
}

const K1 = "11111111-1111-4111-8111-111111111111";
const K2 = "22222222-2222-4222-8222-222222222222";
const U1 = "33333333-3333-4333-8333-333333333333";

/* kunyeOku */
const l = kunyeOku([
  { id: K1, ad: "Ali Veli", gorev: "Genel Yayın Yönetmeni", kullanici_id: null, hesap: null },
  { id: K2, ad: "Eski Ad", gorev: "Muhabir", kullanici_id: U1, hesap: { ad: "Yeni Ad", gorsel: "avatar/x.webp", etkin: true, yazar: "yeni-ad", kullanici_adi: "yeni-ad" } },
  { id: "bozuk", ad: "X", gorev: "Y" },
  { id: K1, ad: "", gorev: "Y" },
  null, 5,
]);
check("künye: bozuk satırlar atlanır", l.length === 2);
check("künye: elle satır", l[0]?.kullaniciId === null && l[0]?.hesap === null && l[0]?.gorev === "Genel Yayın Yönetmeni");
check("künye: hesap satırı", l[1]?.kullaniciId === U1 && l[1]?.hesap?.yazar === "yeni-ad" && l[1]?.hesap?.etkin === true);
check("künye: görünen ad hesabın güncel adı", l[1] ? gorunenAd(l[1]) === "Yeni Ad" : false);
check("künye: kapalı hesapta kayıttaki ad",
  gorunenAd({ id: K2, ad: "Eski Ad", gorev: "M", kullaniciId: U1, hesap: { ad: "Yeni", gorsel: null, unvan: null, kullaniciAdi: null, etkin: false, yazar: null } }) === "Eski Ad");
check("künye: dizi değilse boş", kunyeOku({}).length === 0 && kunyeOku(null).length === 0);

/* hesap adayları */
const h = hesapAdaylariOku([{ id: U1, ad: "Mehmet", kullanici_adi: "mehmet", secili: true, rol: "Yazar" }, { id: "x", ad: "Y" }, { id: K1, ad: "" }]);
check("adaylar: geçerli olanlar", h.length === 1 && h[0]?.secili === true && h[0]?.rol === "Yazar");

/* denetimler */
check("görev: boş", gorevSorunu("  ") !== null && gorevSorunu("Muhabir") === null && gorevSorunu("x".repeat(81)) !== null);
check("ad: kısa ve uzun", adSorunu("A") !== null && adSorunu("Ali") === null && adSorunu("x".repeat(121)) !== null);

/* sıra */
check("sıra: taşı", siraTasi(["a", "b", "c", "d"], 0, 2).join("") === "bcad" && siraTasi(["a", "b", "c"], 2, 0).join("") === "cab");
check("sıra: sınır dışı değişmez", siraTasi(["a", "b"], 5, 0).join("") === "ab" && siraTasi(["a", "b"], 1, 1).join("") === "ab");

/* adres */
check("adres önerisi: Türkçe", adresOner("Ayşe Yılmaz") === "ayse-yilmaz" && adresOner("  Çağrı Şükrü İĞNE  ") === "cagri-sukru-igne");
check("adres önerisi: kesme işareti ayırmaz", adresOner("Çanakkale'de deneme") === "canakkalede-deneme");
check("kök adres biçimi", kokAdresBicimSorunu("ayse-yilmaz") === null && kokAdresBicimSorunu("ab") !== null
  && kokAdresBicimSorunu("Ayse") !== null && kokAdresBicimSorunu("123-45") !== null && kokAdresBicimSorunu("a--b") !== null
  && kokAdresBicimSorunu("") === null);
check("haber adresi biçimi", haberAdresiBicimSorunu("deprem-son-dakika") === null && haberAdresiBicimSorunu("") !== null
  && haberAdresiBicimSorunu("taslak-1a2b3c4d-5e6") !== null && haberAdresiBicimSorunu("Büyük") !== null);
check("geçici adres", geciciAdres("taslak-1a2b3c4d-5e6") && !geciciAdres("taslak-haberi") && !geciciAdres(null));
const uzun = haberAdresiOner("Çok uzun başlık ".repeat(12));
check("haber adresi önerisi: 100 karakter, kelime sınırı", uzun.length <= 100 && !uzun.endsWith("-") && uzun.startsWith("cok-uzun-baslik"));

/* doğum tarihi */
const bugun = new Date("2026-12-20T10:00:00Z");
check("doğum tarihi", dogumTarihiSorunu("1975-03-12", bugun) === null && dogumTarihiSorunu("", bugun) === null
  && dogumTarihiSorunu("2027-01-01", bugun) !== null && dogumTarihiSorunu("1899-12-31", bugun) !== null
  && dogumTarihiSorunu("2026-02-30", bugun) !== null && dogumTarihiSorunu("12.03.1975", bugun) !== null);

/* imtiyaz */
const i = imtiyazOku({ ad: "Ayşe", slug: "ayse-yilmaz", sayfa_acik: true, kart_acik: "evet", fazla: 1 });
check("imtiyaz: okuma", i.ad === "Ayşe" && i.slug === "ayse-yilmaz" && i.sayfa_acik && !i.kart_acik && i.web === "");
const y = imtiyazYamasi(i, { ...i, ad: " Ayşe ", web: "ornek.com ", kart_acik: true });
check("imtiyaz: yalnız değişenler", JSON.stringify(y) === JSON.stringify({ web: "ornek.com", kart_acik: true }));
check("imtiyaz: değişiklik yoksa boş", Object.keys(imtiyazYamasi(BOS_IMTIYAZ, { ...BOS_IMTIYAZ })).length === 0);

if (hata) { console.error(`${hata} başarısız`); process.exit(1); }
console.log("künye: hepsi geçti");
