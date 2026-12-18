/* GİRİŞ VE İKİ ADIM SINAVI (33)       çalıştır:  npm test */
import {
  basHarfler, girisHatasi, gizliGruplu, hesapCoz, hesapOku, hesapSil, hesapYaz, yedekKoduBicim, yedekKoduNormal, yedekMetni, HESAP_ANAHTARI,
} from "./giris";
import { ikiAdimGorunen, IKI_ADIM_SECENEK, IKI_ADIM_ADI } from "./ekip";

let ok = 0, top = 0;
const es = (ad: string, kosul: boolean, ayrinti?: unknown) => {
  top++;
  if (kosul) ok++;
  else console.log(`  ✗ ${ad}`, ayrinti ?? "");
};

/* hatırlanan hesap */
es("eski biçim okunur", JSON.stringify(hesapCoz(JSON.stringify({ name: "Ece Yılmaz", email: "Ece@Site.com", pk: true })))
  === JSON.stringify({ ad: "Ece Yılmaz", eposta: "ece@site.com", pk: true, avatar: null }));
es("yeni biçim okunur", hesapCoz(JSON.stringify({ ad: "A", eposta: "a@b.co", pk: false, avatar: "https://cdn.site/a.jpg" }))?.avatar === "https://cdn.site/a.jpg");
es("http görsel alınmaz", hesapCoz(JSON.stringify({ ad: "A", eposta: "a@b.co", avatar: "http://x/a.jpg" }))?.avatar === null);
es("javascript: görsel alınmaz", hesapCoz(JSON.stringify({ ad: "A", eposta: "a@b.co", avatar: "javascript:alert(1)" }))?.avatar === null);
es("geçersiz e-posta → yok", hesapCoz(JSON.stringify({ ad: "A", eposta: "yok" })) === null);
es("bozuk JSON → yok", hesapCoz("{") === null && hesapCoz(null) === null && hesapCoz("null") === null);
es("pk yalnız true", hesapCoz(JSON.stringify({ eposta: "a@b.co", pk: "true" }))?.pk === false);
const bellek = new Map<string, string>();
const depo = { getItem: (k: string) => bellek.get(k) ?? null, setItem: (k: string, v: string) => { bellek.set(k, v); }, removeItem: (k: string) => { bellek.delete(k); } };
hesapYaz(depo, { ad: "Ali Veli", eposta: "ali@site.com", pk: true, avatar: null });
es("yazılan okunur", hesapOku(depo)?.eposta === "ali@site.com" && hesapOku(depo)?.pk === true);
es("şifre ya da anahtar saklanmaz", !/sifre|password|token|jwt/i.test(bellek.get(HESAP_ANAHTARI) ?? ""), bellek.get(HESAP_ANAHTARI));
hesapSil(depo);
es("silinen okunmaz", hesapOku(depo) === null);
es("depo yoksa sessiz", hesapOku(null) === null);

/* baş harfler */
es("iki kelime", basHarfler("Ayşe Nur Kaya") === "AK");
es("tek kelime", basHarfler("ece") === "EC");
es("boş ad → e-posta", basHarfler("", "zeynep@x.com") === "Z");
es("Türkçe büyük harf", basHarfler("ilker ışık") === "İI");

/* yedek kod */
es("yedek kod biçimli", yedekKoduNormal("abcde-fghjk") === "ABCDEFGHJK");
es("boşluklu yedek kod", yedekKoduNormal(" ABCDE FGHJK ") === "ABCDEFGHJK");
es("8 karakter geçersiz", yedekKoduNormal("ABCDEFGH") === null);
es("I/O/0/1 içeren geçersiz", yedekKoduNormal("ABCDEFGHI0") === null);
es("yazarken tire", yedekKoduBicim("abcdefg") === "ABCDE-FG" && yedekKoduBicim("abc") === "ABC" && yedekKoduBicim("abcdefghjklmn") === "ABCDE-FGHJK");

/* giriş hatası */
es("sunucu kilidi", girisHatasi("Çok fazla hatalı deneme", 1, 5).tur === "kilit_sunucu");
es("ağ", girisHatasi("Failed to fetch", 1, 5).tur === "ag");
es("kalan hak", JSON.stringify(girisHatasi("Invalid login credentials", 2, 5)) === JSON.stringify({ tur: "yanlis", kalan: 3 }));
es("sınırda yerel kilit", girisHatasi("Invalid login credentials", 5, 5).tur === "kilit_yerel");
es("geçersiz sınır → 5", JSON.stringify(girisHatasi("x", 1, 99)) === JSON.stringify({ tur: "yanlis", kalan: 4 }));

/* iki adım */
es("gizli anahtar gruplu", gizliGruplu("JBSWY3DPEHPK3PXP") === "JBSW Y3DP EHPK 3PXP" && gizliGruplu("AB CD") === "ABCD");
const ym = yedekMetni("Site", "a@b.co", ["ABCDE-FGHJK", "KLMNP-QRSTU"]);
es("yedek metni kodları içerir", ym.includes("ABCDE-FGHJK") && ym.includes("KLMNP-QRSTU") && ym.startsWith("Site"));
es("rol ekranı iki seçenek", IKI_ADIM_SECENEK.length === 2 && ikiAdimGorunen("kayitliysa") === "serbest" && ikiAdimGorunen("zorunlu") === "zorunlu");
es("seçenek adları", IKI_ADIM_ADI.zorunlu === "Zorunlu" && IKI_ADIM_ADI.serbest === "İsteğe bağlı" && IKI_ADIM_ADI.kayitliysa === "İsteğe bağlı");

console.log(`\ngiriş ve iki adım: ${ok}/${top}`);
if (ok !== top) process.exit(1);
