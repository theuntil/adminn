/* Kişi sayfası kitaplığı (46): okuyucular, biçimler, doğrulama, kimlik servisi yanıtları */
import {
  basHarfler, bayrak, cihazAdi, dahaVar, dogrulamaSonucu, etkinlikMetni, gorselAdresi, gunBasligi, kisiAyrintiOku,
  kisiIslemHatasi, kullaniciAdiHatasi, kullaniciAdiOner, listeOku, rolEtiketi, sosyalHatasi, tarihKisa, tarihSaat,
  yazarMi, ekipUyesiMi, zamanOnce, adHatasi, epostaGecerli, uyelikSuresi,
} from "./kisi";

let ok = 0, kalan = 0;
function es(ad: string, kosul: boolean, ek?: unknown) {
  if (kosul) ok++;
  else { kalan++; console.error("KALDI:", ad, ek === undefined ? "" : JSON.stringify(ek)); }
}

const ID = "284c0f05-8415-483d-8be5-adf647890d3e";
const ham = {
  id: ID, role: "reader", display_name: " Ayşe Yılmaz ", username: "ayse", email: "ayse@ornek.com", email_verified_at: null,
  bio: null, title: null, locale: "tr", is_active: true, avatar_key: "avatar/x/y.webp", avatar_url: null, cover_key: null,
  city_id: "11111111-1111-4111-8111-111111111111", city_name: "Bursa", social_links: { x: "ayse", kotu: "<script>", website: "https://a.com" },
  created_at: "2026-01-02T10:00:00Z", last_seen_at: null,
  kimlik: { son_giris: "2026-12-17T21:30:00Z", yontemler: ["email", "google", 5] }, mfa: false, oturum: { sayi: 2 },
  son_etkinlik: "2026-12-18T00:55:00Z", telefon: null, roller: [], kurucu: false, ben: false,
  posta: { acik: true, dogrulama: true }, posta_kutusu: null,
  sayilar2: { yorum: 3, begeni: "7", kayit: 2, takip: 1, takipci: 0, sikayet_yapti: 0, sikayet_aldi: 1, haber: 0 },
  yetki: { duzenle: true, kimlik: true, engelle: true, ip: false, ekip: false, posta: false, yorum: true, sikayet: true, denetim: true, haber: false },
  bulten: { id: "22222222-2222-4222-8222-222222222222", abone: true, siklik: "gunluk" }, yorum_yasagi_bitis: null,
};
const k = kisiAyrintiOku(ham);
es("ayrıntı okunur", !!k && k.ad === "Ayşe Yılmaz" && k.kullaniciAdi === "ayse" && k.sehirAd === "Bursa", k);
es("son giriş kimlik kaydından", k?.sonGiris === "2026-12-17T21:30:00Z" && k.oturumSayisi === 2);
es("sayı metinden", k?.sayilar.begeni === 7 && k.sayilar.sikayetAldi === 1 && k.sayilar.cihaz === 0);
es("bilinmeyen sosyal anahtar atılır", !!k && !("kotu" in k.sosyal) && k.sosyal.x === "ayse");
es("yöntemlerde yalnız metin", k?.yontemler.join(",") === "email,google");
es("doğrulanmamış", k?.epostaDogrulandi === null);
es("bülten", k?.bulten?.abone === true);
es("bozuk kimlik → null", kisiAyrintiOku({ ...ham, id: "x" }) === null && kisiAyrintiOku(null) === null && kisiAyrintiOku([]) === null);
es("adsız: kullanıcı adı", kisiAyrintiOku({ ...ham, display_name: "" })?.ad === "@ayse");
es("oturum okunamadı → null", kisiAyrintiOku({ ...ham, oturum: { okunamadi: true } })?.oturumSayisi === null);
es("künye bayrağı (51): yalnız true açık", k?.kunyedeGoster === false && kisiAyrintiOku({ ...ham, kunyede_goster: true })?.kunyedeGoster === true
  && kisiAyrintiOku({ ...ham, kunyede_goster: "true" })?.kunyedeGoster === false);
es("rol etiketi okur", !!k && rolEtiketi(k) === "Okur" && !yazarMi(k) && !ekipUyesiMi(k));
const y = kisiAyrintiOku({ ...ham, role: "author", haber_yazar: true, roller: [{ kod: "yazar", ad: "Yazar", panel: true }, { kod: "analist", ad: "Analist", panel: true }] });
es("yazar", !!y && yazarMi(y) && ekipUyesiMi(y) && rolEtiketi(y) === "Yazar · Analist");
/* 51: moderatör ekip üyesi ama yazar değil; haberi olan eski yazar (rolü alınmış) Yazarlık'ı görür */
const mo = kisiAyrintiOku({ ...ham, role: "reader", roller: [{ kod: "moderator", ad: "Moderatör", panel: true }] });
es("moderatör: ekip, yazar değil", !!mo && ekipUyesiMi(mo) && !yazarMi(mo));
const eski = kisiAyrintiOku({ ...ham, sayilar2: { ...ham.sayilar2, haber_tum: 3 } });
es("haberi olan okur: Yazarlık açık, ekip değil", !!eski && yazarMi(eski) && !ekipUyesiMi(eski));
es("kurucu etiketi", rolEtiketi({ rol: "admin", roller: [], kurucu: true }) === "Kurucu");
es("yorum yasağı", kisiAyrintiOku({ ...ham, yorum_yasagi_bitis: "2026-12-25T00:00:00Z", yorum_yasagi_sebep: "spam" })?.yorumYasagi?.sebep === "spam");

/* listeler */
const ly = listeOku("yorum", { satirlar: [
  { id: ID, metin: "Merhaba", durum: "approved", zaman: "2026-12-18T00:00:00Z", haber_id: ID, haber_baslik: "Başlık", begeni: 2 },
  { id: "bozuk" }, "x", null,
], toplam: 5, sayfa: 1, boyut: 20 });
es("yorum listesi: bozuk satır atılır", ly.satirlar.length === 1 && ly.satirlar[0]!.haberBaslik === "Başlık" && ly.toplam === 5, ly);
const lb = listeOku("begeni", { satirlar: [{ haber_id: ID, baslik: "B", kapak: { storage_key: "news/a/b" }, zaman: "2026-12-18T00:00:00Z" }], toplam: 1 });
es("beğeni listesi", lb.satirlar.length === 1 && lb.satirlar[0]!.kapak !== null);
const lo = listeOku("oturum", { satirlar: [{ id: ID, ua: "Mozilla", ip: "203.0.113.9", son: "2026-12-18T00:00:00Z" }], toplam: 1, okunamadi: true });
es("oturum listesi ve okunamadı", lo.satirlar[0]!.ip === "203.0.113.9" && lo.okunamadi);
const lt = listeOku("takip", { satirlar: [{ id: 5, tur: "yazar", hedef_id: ID, hedef: { ad: "Mehmet" } }] });
es("takip listesi (sayısal kimlik)", lt.satirlar[0]?.id === "5" && lt.satirlar[0]?.hedefAd === "Mehmet");
es("toplam satırdan az olamaz", listeOku("giris", { satirlar: [{ id: 1, olay: "giris", basarili: true }], toplam: 0 }).toplam === 1);
es("boş yanıt", listeOku("haber", null).satirlar.length === 0);
es("daha var", dahaVar(20, 21) && !dahaVar(21, 21));

/* biçim */
const simdi = Date.parse("2026-12-18T12:00:00Z");
es("şimdi", zamanOnce("2026-12-18T11:59:40Z", simdi) === "şimdi");
es("dakika", zamanOnce("2026-12-18T11:55:00Z", simdi) === "5 dk önce");
es("saat", zamanOnce("2026-12-18T09:00:00Z", simdi) === "3 sa önce");
es("dün", zamanOnce("2026-12-17T10:00:00Z", simdi) === "dün");
es("gün", zamanOnce("2026-12-14T10:00:00Z", simdi) === "4 gün önce");
es("tarih", zamanOnce("2026-11-01T10:00:00Z", simdi) === "1 Kas");
es("eski yıl", tarihKisa("2025-03-05T10:00:00Z", simdi) === "5 Mar 2025");
es("boş tarih", zamanOnce(null) === "—" && tarihSaat(null) === "—" && tarihKisa("bozuk") === "—");
es("tarih saat", /^\d{1,2} Ara 2026, \d{2}:\d{2}$/.test(tarihSaat("2026-12-18T12:05:00Z")));
es("gün başlığı bugün", gunBasligi(new Date(simdi).toISOString(), simdi) === "Bugün");
es("baş harf", basHarfler("Ayşe Yılmaz") === "AY" && basHarfler("@ali") === "A" && basHarfler("") === "?");
es("bayrak", bayrak("tr") === "🇹🇷" && bayrak("XX") === "" && bayrak("t") === "");
es("görsel: tam adres", gorselAdresi("https://cdn", null, "https://lh3.googleusercontent.com/a") === "https://lh3.googleusercontent.com/a");
es("görsel: anahtar", gorselAdresi("https://cdn.ornek.com/", "varlik/a b.webp") === "https://cdn.ornek.com/varlik/a%20b.webp");
es("görsel: cdn yok", gorselAdresi("", "varlik/a.webp") === null && gorselAdresi("https://cdn", null) === null);

/* cihaz */
es("chrome windows", cihazAdi("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36").ad === "Chrome · Windows");
es("safari iphone", (() => { const c = cihazAdi("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"); return c.ad === "Safari · iPhone" && c.tur === "telefon"; })());
es("edge", cihazAdi("Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/131 Safari/537.36 Edg/131.0").ad === "Edge · Windows");
es("android chrome", cihazAdi("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36").ad === "Chrome · Android telefon");
es("ios uygulaması", cihazAdi("KuzeybatiHaber/1 CFNetwork/1568.200.51 Darwin/24.1.0").tur === "uygulama");
es("android uygulaması", cihazAdi("okhttp/4.12.0").ad === "Android uygulaması");
es("firefox mac", cihazAdi("Mozilla/5.0 (Macintosh; Intel Mac OS X 14.6; rv:133.0) Gecko/20100101 Firefox/133.0").ad === "Firefox · Mac");
es("boş ua", cihazAdi(null).ad === "Bilinmeyen cihaz" && cihazAdi("garip").ad === "Bilinmeyen tarayıcı");

/* etkinlik */
const e0 = { zaman: null, anahtar: "a", metin: null, haberId: null, haberBaslik: "Yağmur", ek: null, basarili: null };
es("etkinlik beğeni", etkinlikMetni({ ...e0, tur: "begeni" }) === "“Yağmur” haberini beğendi");
es("etkinlik giriş", etkinlikMetni({ ...e0, tur: "giris", metin: "hatali_sifre", ek: "password", basarili: false }) === "Hatalı şifre · Şifre");
es("etkinlik panel", etkinlikMetni({ ...e0, tur: "panel", metin: "role_change" }, (x) => x === "role_change" ? "Rol değişti" : x) === "Panelde: Rol değişti");
es("etkinlik takip", etkinlikMetni({ ...e0, tur: "takip", metin: "Mehmet", ek: "yazar" }) === "Mehmet (Yazar) takip etmeye başladı");
es("etkinlik başlıksız cümle büyük harfle", etkinlikMetni({ ...e0, tur: "yorum", haberBaslik: null }) === "Bir habere yorum yazdı"
  && etkinlikMetni({ ...e0, tur: "sikayet", ek: "yorum", metin: "taciz", haberBaslik: null }) === "Bir yorumu şikâyet etti (Taciz)");

/* doğrulama */
es("kullanıcı adı boş geçer", kullaniciAdiHatasi("  ") === null);
es("kullanıcı adı kısa", kullaniciAdiHatasi("ab") !== null && kullaniciAdiHatasi("Ab-c") !== null && kullaniciAdiHatasi("a--b") !== null);
es("kullanıcı adı ayrılmış", kullaniciAdiHatasi("admin") !== null && kullaniciAdiHatasi("ayse-yilmaz") === null);
es("kullanıcı adı önerisi", kullaniciAdiOner("Ayşe Çağlar Öz!") === "ayse-caglar-oz");
es("ad", adHatasi(" ") !== null && adHatasi("x".repeat(81)) !== null && adHatasi("Ali") === null);
es("e-posta", epostaGecerli("a@b.co") && !epostaGecerli("a@b") && !epostaGecerli("a b@c.com"));
es("sosyal", sosyalHatasi("website", "ornek.com") !== null && sosyalHatasi("website", "https://ornek.com") === null && sosyalHatasi("x", "@a b") !== null);

/* kimlik servisi yanıtları */
es("başarı", kisiIslemHatasi("parola", 200, undefined) === null);
es("yapılandırılmamış", kisiIslemHatasi("parola", 503, "mail_not_configured")?.durum === 503);
es("e-posta var", kisiIslemHatasi("eposta", 409, "email_exists")?.ileti === "Bu e-posta başka bir hesapta.");
es("süre doldu", !!kisiIslemHatasi("parola", 400, "invalid_or_expired")?.ileti.includes("süresi"));
es("anahtar uyuşmuyor", kisiIslemHatasi("sifre_kodu", 401, "unauthorized")?.durum === 502);
es("bilinmeyen", !!kisiIslemHatasi("sifre_kodu", 500, "x")?.ileti.startsWith("Sıfırlama kodu"));
es("doğrulama tamam", dogrulamaSonucu({ ok: true, email: "a@b.co" }).tamam);
es("doğrulama bekle", !!dogrulamaSonucu({ ok: false, sebep: "bekle", bekle: 42 }).metin?.includes("42"));
/* 49: üyelik süresi */
es("üyelik bugün", uyelikSuresi("2026-12-18T08:00:00Z", simdi) === "bugün");
es("üyelik gün", uyelikSuresi("2026-12-06T10:00:00Z", simdi) === "12 gün önce");
es("üyelik ay", uyelikSuresi("2026-09-10T10:00:00Z", simdi) === "3 ay önce");
es("üyelik ay sınırı (ay dolmadı)", uyelikSuresi("2026-11-20T10:00:00Z", simdi) === "28 gün önce");
es("üyelik yıl", uyelikSuresi("2025-12-10T10:00:00Z", simdi) === "1 yıl önce");
es("üyelik yıl ay", uyelikSuresi("2024-09-15T10:00:00Z", simdi) === "2 yıl 3 ay önce");
es("üyelik boş", uyelikSuresi(null) === "—" && uyelikSuresi("bozuk") === "—");
es("doğrulama posta kapalı", dogrulamaSonucu({ ok: false, sebep: "mail_kapali" }).baslik === "E-posta gönderimi kapalı");
es("doğrulama bozuk", !dogrulamaSonucu(null).tamam);

console.log(`kişi: ${ok} ok${kalan ? `, ${kalan} KALDI` : ""}`);
if (kalan) process.exit(1);
