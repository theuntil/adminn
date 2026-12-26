/* yama 317j (30t): Mail sayfası görünümü — prototipin klasör gezintisi, posta satırları, araçlar, personel listesi, denetim kaydı */
import {
  araclar, cokluAlici, gonderimler, gonderimOzeti, gonderimSuz, gunFarki, hesapRozeti, hesapSatirlari, hesapSayaclari, ikiHarf, iletiRolu,
  iletiSatiri, islemKategorisi, islemRengi, klasorGezintisi, klasorYolu, renkAnahtari, tekHarf, yonetimIslemleri, YILDIZLI,
} from "./posta-gorunum";
import type { IletiOzeti, Klasor, KlasorRolu } from "./posta-kutu";
import type { KayitSatiri, PostaHesabi } from "./posta-yonetim";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

/* 1) klasör gezintisi: prototipin sırası ve adları; olmayan özel klasör yok; sayılar */
const k = (id: string, ad: string, rol: KlasorRolu | null, toplam = 0, okunmamis = 0, ust: string | null = null, sira = 0): Klasor =>
  ({ id, ad, ust, rol, toplam, okunmamis, sira });
const kl = [k("t", "Trash", "trash", 3, 1), k("g", "Inbox", "inbox", 40, 7), k("s", "Sent", "sent", 9), k("d", "Drafts", "drafts", 2),
  k("j", "Junk", "junk", 5, 5), k("p1", "Projeler", null, 4, 2), k("p2", "Seçim", null, 1, 0, "p1"), k("p3", "Arşivim", null, 0, 1, null, 1)];
const gz = klasorGezintisi(kl, 3);
es("gezinti sırası (Arşiv yok)", gz.map((f) => f.ad), ["Gelen kutusu", "Yıldızlı", "Gönderilen", "Taslaklar", "Spam", "Çöp kutusu", "Projeler", "Projeler › Seçim", "Arşivim"]);
es("gezinti: Yıldızlı kimliği", gz[1]!.id, YILDIZLI);
es("gezinti: Gelen okunmamış", [gz[0]!.sayi, gz[0]!.sayac], [7, true]);
es("gezinti: Taslaklar toplam + bu tarayıcıdaki", [gz[3]!.sayi, gz[3]!.sayac], [5, true]);
es("gezinti: Spam ve Çöp sayaçsız (prototip)", [gz[4]!.sayac, gz[5]!.sayac], [false, false]);
es("gezinti: kişisel klasör okunmamış", gz.filter((f) => f.tur === "ozel").map((f) => [f.sayi, f.sayac]), [[2, true], [0, false], [1, true]]);
es("gezinti: klasör yoksa boş (Yıldızlı da yok)", klasorGezintisi([]), []);
es("klasör yolu döngülü bağda durur", klasorYolu(k("a", "A", null, 0, 0, "b"), [k("a", "A", null, 0, 0, "b"), k("b", "B", null, 0, 0, "a")]), "B › A");

/* 2) posta satırları */
const rol = (id: string): KlasorRolu | null => kl.find((x) => x.id === id)?.rol ?? null;
const ileti = (p: Partial<IletiOzeti>): IletiOzeti => ({
  id: "m1", klasorler: ["g"], konu: "Düzeltme talebi", kimden: { ad: "Hakan Bulut", adres: "hakan@okur.com" }, kime: [{ ad: null, adres: "haber@site.com" }],
  cc: [], tarih: "2026-12-10T09:12:00Z", onizleme: "Merhabalar,\n dün yayınlanan", boyut: 1200, okunmadi: true, yildizli: false, yanitlandi: false, ekli: false, ...p,
});
es("ileti rolü: Çöp > Spam > Taslak > ilk", [iletiRolu({ klasorler: ["g", "t"] }, rol), iletiRolu({ klasorler: ["j", "d"] }, rol), iletiRolu({ klasorler: ["d", "g"] }, rol),
  iletiRolu({ klasorler: ["s"] }, rol), iletiRolu({ klasorler: ["yok"] }, rol)], ["trash", "junk", "drafts", "sent", null]);
const simdi = new Date("2026-12-10T12:00:00Z");
const s1 = iletiSatiri(ileti({}), "haber@site.com", rol, simdi);
es("gelen satır", [s1.giden, s1.kim, s1.adres, s1.harf, s1.okunmadi, s1.onizleme], [false, "Hakan Bulut", "hakan@okur.com", "H", true, "Merhabalar, dün yayınlanan"]);
const s2 = iletiSatiri(ileti({ klasorler: ["s"], kimden: { ad: null, adres: "HABER@site.com" }, kime: [{ ad: "Ayşe", adres: "ayse@x.com" }], cc: [{ ad: null, adres: "b@y.com" }],
  konu: "  ", onizleme: "", yanitlandi: true, ekli: true }), "haber@site.com", rol, simdi);
es("giden satır (Ben → alıcı, konu yok, işaretler)", [s2.giden, s2.kim, s2.adres, s2.konu, s2.onizleme, s2.harf], [true, "Ben → Ayşe", "ayse@x.com, b@y.com", "(Konu yok)", "↩ 📎", "A"]);
const s3 = iletiSatiri(ileti({ klasorler: ["s"], kimden: { ad: null, adres: "haber@site.com" }, kime: [], onizleme: "" }), "haber@site.com", rol, simdi);
es("giden, alıcısız: önizleme yerine alıcı", s3.onizleme, "Alıcı: —");
es("renk sabit", renkAnahtari("hakan@okur.com") === renkAnahtari("hakan@okur.com") && /^(#[0-9A-F]{6}|var\(--kb-[a-z]+, #[0-9A-F]{6}\))$/.test(renkAnahtari("x")), true);
/* 62: paletin yeşilleri panel renginde (Pembe seçince avatar zemini de pembe); düz yeşil kalmaz */
{
  const renkler = new Set(Array.from({ length: 400 }, (_, i) => renkAnahtari(`kisi${i}@ornek.com`)));
  es("avatar paleti: yeşiller panel rengi değişkeni", [...renkler].some((r) => r.startsWith("var(--kb-vurgu")) && [...renkler].some((r) => r.startsWith("var(--kb-yumusak"))
    && ![...renkler].some((r) => /^#(9FE870|E2F6D5)$/i.test(r)), true);
}
es("baş harf", [tekHarf("Ben → çağla"), ikiHarf("Ayşe Yılmaz"), ikiHarf("iletisim@site.com"), ikiHarf("haber.masasi@x.com"), ikiHarf("")], ["Ç", "AY", "İ", "HM", "?"]);

/* 3) okuma araçları (prototip: İlet, Okunmadı, Arşivle, Spam, Sil; Çöp'te Geri al, Kalıcı sil) */
const t = (r: KlasorRolu | null, ro = false, coklu = false, tasi = false) => araclar(r, { saltOkunur: ro, cokluAlici: coklu, tasinabilir: tasi });
es("araçlar: Gelen", t("inbox"), ["ilet", "okunmadi", "arsivle", "spam", "sil"]);
es("araçlar: Gelen, çok alıcı, taşınabilir", t("inbox", false, true, true), ["ilet", "hepsi", "okunmadi", "arsivle", "spam", "tasi", "sil"]);
es("araçlar: Çöp", t("trash"), ["geriAl", "kaliciSil"]);
es("araçlar: Spam", t("junk"), ["spamDegil", "kaliciSil"]);
es("araçlar: Arşiv", t("archive", false, false, true), ["ilet", "gelene", "tasi", "sil"]);
es("araçlar: Gönderilen (arşivle yok)", t("sent"), ["ilet", "sil"]);
es("araçlar: kişisel klasör", t(null), ["ilet", "arsivle", "sil"]);
es("araçlar: salt okunur hiç yok", t("inbox", true, true, true), []);
es("çok alıcı: kendisi hariç", [cokluAlici(ileti({}), "haber@site.com"), cokluAlici(ileti({ cc: [{ ad: null, adres: "c@d.com" }] }), "HABER@site.com")], [false, true]);

/* 4) personel hesapları */
const h = (adres: string, p: Partial<PostaHesabi> = {}): PostaHesabi => ({
  adres, kutuId: adres, kaynak: "stalwart", tur: "kisi", gorunenAd: null, rol: "kullanici", dondurma: null, kullanimBayt: 1024 ** 2, kotaBayt: 2 * 1024 ** 3,
  olusturma: null, eszitlendi: null, korunan: false, sistem: false, gruplar: [], takmaAdlar: [], kullanici: null, erisimSayisi: 0, ...p,
});
const durum = {
  hesaplar: [
    h("ayse@site.com", { kullanici: { id: "u1", ad: "Ayşe Yılmaz", rol: "author", eposta: "ayse@gmail.com" } }),
    h("ece@site.com", { kullanici: { id: "u3", ad: "Ece", rol: "admin", eposta: null }, dondurma: "giris", kullanimBayt: 3 * 1024 ** 2 }),
    h("noreply@site.com", { sistem: true, korunan: true, kullanimBayt: null }),
    h("yonetim@site.com", { rol: "yonetici", korunan: true, kullanimBayt: 0 }),
    h("haber@site.com", { tur: "grup", gorunenAd: "Haber masası" }),
    h("eski@site.com", { kaynak: "hostinger" }),
  ],
  personel: [{ id: "u2", ad: "Zeynep Kaya", rol: "editor", eposta: "z@x.com" }, { id: "u1", ad: "Ayşe Yılmaz", rol: "author", eposta: "ayse@gmail.com" },
    { id: "u3", ad: "Ece", rol: "admin", eposta: null }],
  listeler: [{ listeId: "l1", adres: "editorler@site.com", aciklama: "Editörler", alicilar: ["a@b.com", "c@d.com"], eszitlendi: null }],
  komutlar: [{ id: 5, tur: "kota", adres: "ayse@site.com", durum: "calisiyor" as const, ileti: null, istendiAt: null, bittiAt: null, isteyen: null }],
};
const hs = hesapSatirlari(durum);
es("liste sırası: personel (ada göre), bağsız kişi, ortak kutu, dağıtım listesi; eski kaynak yok", hs.map((x) => [x.anahtar, x.tur, x.ad, x.rolAdi, x.adres]), [
  ["a:ayse@site.com", "kisi", "Ayşe Yılmaz", "Yazar", "ayse@site.com"],
  ["a:ece@site.com", "kisi", "Ece", "Admin", "ece@site.com"],
  ["p:u2", "personel", "Zeynep Kaya", "Editör", "Hesap yok"],
  ["a:noreply@site.com", "kisi", "noreply", "Sistem göndereni", "noreply@site.com"],
  ["a:yonetim@site.com", "kisi", "yonetim", "Sunucu yöneticisi", "yonetim@site.com"],
  ["a:haber@site.com", "grup", "Haber masası", "Ortak kutu", "haber@site.com"],
  ["l:editorler@site.com", "liste", "Editörler", "Dağıtım listesi · 2 alıcı", "editorler@site.com"],
]);
es("durum rozetleri", hs.map((x) => x.durum.etiket), ["İşleniyor", "Girişi kapalı", "Hesap yok", "Aktif", "Aktif", "Aktif", "Liste"]);
es("rozet: tam dondurma kırmızı", hesapRozeti({ dondurma: "tam" }, false).fg, "#A11F26");
es("sayaçlar (aktif, dondurulmuş, hesapsız, kullanım)", hesapSayaclari(hs), { aktif: 3, dondurulmus: 1, hesapsiz: 1, kullanim: 5 * 1024 ** 2 });

/* 5) denetim kaydı */
const kayit = (id: string, eylem: string, zaman: string, ayrinti: Record<string, unknown> = {}, hedef = "ayse@site.com"): KayitSatiri =>
  ({ id, eylem, hedef, kisi: "Ayşe Yılmaz", zaman, ip: null, sebep: typeof ayrinti.sebep === "string" ? ayrinti.sebep : null, ayrinti });
const kayitlar = [
  kayit("1", "posta_gonderim", "2026-12-09T08:00:00Z", { alici: 3, ek: 1, boyut: 2048, reddedilen: 0, yanit: true }),
  kayit("2", "posta_gonderim", "2026-12-10T10:00:00Z", { alici: 2, dis_alici: 1, ek: 0, boyut: 100, reddedilen: 1, ilet: true }, "HABER@site.com"),
  kayit("3", "posta_baskasinin_kutusu", "2026-12-10T11:00:00Z", { sebep: "Okur şikâyeti incelemesi" }),
  kayit("4", "posta_kutusu_sil", "2026-12-01T11:00:00Z"),
  kayit("5", "posta_gonderim", "2026-12-02T10:00:00Z", { alici: "x", dis_alici: -1 }),
];
const gn = gonderimler(kayitlar, simdi);
es("gönderimler: yeniden eskiye, yalnız sayılar", gn.map((g) => [g.id, g.kutu, g.alici, g.disAlici, g.reddedilen, g.gun, g.yanit, g.ilet]),
  [["2", "haber@site.com", 2, 1, 1, 0, false, true], ["1", "ayse@site.com", 3, null, 0, 1, true, false], ["5", "ayse@site.com", 0, 0, 0, 8, false, false]]);
es("gönderim süzgeci: bugün", gonderimSuz(gn, { q: "", kutu: "hepsi", aralik: "bugun", dis: false, red: false }).map((g) => g.id), ["2"]);
es("gönderim süzgeci: son 2 gün", gonderimSuz(gn, { q: "", kutu: "hepsi", aralik: "iki", dis: false, red: false }).map((g) => g.id), ["2", "1"]);
es("gönderim süzgeci: kutu", gonderimSuz(gn, { q: "", kutu: "ayse@site.com", aralik: "hepsi", dis: false, red: false }).map((g) => g.id), ["1", "5"]);
es("gönderim süzgeci: kurum dışı ve reddedilen", [gonderimSuz(gn, { q: "", kutu: "hepsi", aralik: "hepsi", dis: true, red: false }).length,
  gonderimSuz(gn, { q: "", kutu: "hepsi", aralik: "hepsi", dis: false, red: true }).length], [1, 1]);
es("gönderim süzgeci: arama (kişi ya da kutu)", gonderimSuz(gn, { q: "HABER", kutu: "hepsi", aralik: "hepsi", dis: false, red: false }).map((g) => g.id), ["2"]);
es("gönderim özeti", gonderimOzeti(gn), { bugun: 1, hafta: 2, dis: 1, red: 1 });
es("gün farkı", [gunFarki("2026-12-10T00:30:00Z", simdi) !== null, gunFarki(null, simdi), gunFarki("bozuk", simdi)], [true, null, null]);
es("yönetim işlemleri: gönderim yok, yeniden eskiye", yonetimIslemleri(kayitlar).map((x) => x.id), ["3", "4"]);
es("işlem kategorisi", ["posta_baskasinin_kutusu", "posta_baskasinin_iletisi", "posta_ortak_kutu", "posta_ortak_kutu_olustur", "posta_kutusu_ata",
  "posta_sistem_gonderen", "posta_kutusu_sifre", "posta_takma_ekle"].map(islemKategorisi), ["erisim", "erisim", "erisim", "hesap", "yetki", "yetki", "hesap", "hesap"]);
es("işlem rengi", ["posta_kutusu_sil", "posta_kalici_silme", "posta_dondur", "posta_baskasinin_kutusu", "posta_takma_sil", "posta_yanit_sil", "posta_kutusu_sifre",
  "posta_coz"].map(islemRengi), ["#CB272F", "#CB272F", "#CB272F", "#DF8700", "var(--kb-ana, #163300)", "var(--kb-ana, #163300)", "var(--kb-ana, #163300)", "var(--kb-ana, #163300)"]);

console.log(`\nmail görünümü: ${ok} ok, ${hata} hata`);
if (hata) process.exit(1);
