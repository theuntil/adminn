/* yama 317i (30s): posta yönetimi — sunucu yanıtlarını okuma ve ekran kararları (Stalwart, tek kaynak) */
import {
  adresListesiCoz, ayrintiOku, baglantiOzeti, boyutMetni, durumOku, epostaGecerli, baskasininKutusu, gonderenSecenekleri, hesapDurumu,
  ilkKutu, kasaOku, komutAdi, kotaMetni, kutularimOku, kutuYokMetni, sifreBaglamiOku, sunucuAdresiDuzelt, sunucuAdresiHatasi, varsayilanKotaMb,
  yerelOner, API_ANAHTARI,
} from "./posta-yonetim";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

const ACIK = "B" + "x".repeat(86);

/* 1) admin_posta_durum */
const d = durumOku({
  baglanti: {
    etkin: true, sunucu: "https://posta.ornek.com", alan_adi: "ornek.com", gonderen: "noreply@ornek.com", kota_yazar_mb: 1024,
    kota_editor_mb: "4096", gonderim_siniri: 50, anahtar: true, anahtar_ipucu: "••••abcd", son_basari_at: "2026-12-10T10:00:00Z",
    son_hata_at: null, hesap_sayisi: 4, kisitlama: { id: "t1", sinir: 50, haric: "noreply@ornek.com", at: "2026-12-10T10:00:00Z" },
    dns: "ornek.com. IN MX 10 posta.ornek.com.\n",
  },
  kasa: { kimlik: "caa96cef5b8488dd", acik_anahtar: ACIK, baglam: "stalwart/posta_sifre@posta.ornek.com" },
  kutular: [
    { adres: "ayse@ornek.com", kutu_id: "b", kaynak: "stalwart", tur: "kisi", gorunen_ad: "Ayşe", rol: "kullanici", dondurma: null,
      kullanim_kb: 1024, kota_kb: 2097152, korunan: false, sistem: false, gruplar: ["haber@ornek.com", "bozuk"], takma_adlar: ["ekonomi@ornek.com"],
      kullanici: { id: "u1", ad: "Ayşe Yılmaz", rol: "author" } },
    { adres: "noreply@ornek.com", kutu_id: "c", kaynak: "stalwart", tur: "kisi", rol: "kullanici", korunan: true, sistem: true,
      takma_adlar: ["bulten@ornek.com"] },
    { adres: "haber@ornek.com", kutu_id: "g", kaynak: "stalwart", tur: "grup", gorunen_ad: "Haber masası" },
    { adres: "eski@ornek.com", kutu_id: "MBX1", kaynak: "hostinger", tur: "kisi" },
    { adres: "dondu@ornek.com", kutu_id: "d", kaynak: "stalwart", tur: "kisi", dondurma: "giris" },
    { adres: "bozuk adres" }, null,
  ],
  listeler: [{ liste_id: "l1", adres: "editorler@ornek.com", aciklama: "Editörler", alicilar: ["ayse@ornek.com", "x"] }, { adres: "yok" }],
  yakala: "haber@ornek.com",
  eski: { saglayicilar: [{ id: "hostinger", tip: "hostinger", ad: "Hostinger", etkin: false, sir: true }], kutular: 1 },
  komutlar: [{ id: 7, tur: "olustur", adres: "x@ornek.com", durum: "hata", ileti: "Bu adres kullanılıyor" }, { tur: "kimliksiz" }],
  personel: [{ id: "u1", ad: "Ayşe Yılmaz", rol: "author", eposta: "ayse@gmail.com" }, { ad: "kimliksiz" }],
});
es("bağlantı alanları", [d.baglanti?.sunucu, d.baglanti?.alanAdi, d.baglanti?.gonderen, d.baglanti?.kotaYazarMb, d.baglanti?.kotaEditorMb, d.baglanti?.gonderimSiniri],
  ["https://posta.ornek.com", "ornek.com", "noreply@ornek.com", 1024, 4096, 50]);
es("kısıtlama okunur", d.baglanti?.kisitlama, { id: "t1", sinir: 50, haric: "noreply@ornek.com", at: "2026-12-10T10:00:00Z" });
es("dns metni", d.baglanti?.dns?.startsWith("ornek.com."), true);
es("kasa ve bağlam", [d.kasa?.kimlik, d.kasa?.baglam], ["caa96cef5b8488dd", "stalwart/posta_sifre@posta.ornek.com"]);
es("hesaplar: bozuklar düşer", d.hesaplar.map((h) => h.adres), ["ayse@ornek.com", "noreply@ornek.com", "haber@ornek.com", "eski@ornek.com", "dondu@ornek.com"]);
es("hesap: kb → bayt, gruplar süzülür", [d.hesaplar[0]!.kullanimBayt, d.hesaplar[0]!.kotaBayt, d.hesaplar[0]!.gruplar, d.hesaplar[0]!.kullanici?.ad],
  [1048576, 2147483648, ["haber@ornek.com"], "Ayşe Yılmaz"]);
es("eski kaynak", d.hesaplar[3]!.kaynak, "hostinger");
es("listeler: hatalı alıcı düşer", d.listeler, [{ listeId: "l1", adres: "editorler@ornek.com", aciklama: "Editörler", alicilar: ["ayse@ornek.com"], eszitlendi: null }]);
es("yakala ve eski", [d.yakala, d.eski.kutular, d.eski.saglayicilar[0]!.sir], ["haber@ornek.com", 1, true]);
es("komutlar", d.komutlar.map((k) => [k.id, k.durum, komutAdi(k.tur)]), [[7, "hata", "Hesap açma"]]);
es("personel", d.personel.map((p) => p.eposta), ["ayse@gmail.com"]);
es("boş yanıt", durumOku(null).hesaplar.length + durumOku(undefined).listeler.length, 0);
es("bağlantı yoksa null", durumOku({ baglanti: null }).baglanti, null);

/* 2) kasa ve bağlam güvenliği */
es("bağlam: yalnız stalwart/posta_sifre", [sifreBaglamiOku("hostinger/posta_sifre@developers.hostinger.com"), sifreBaglamiOku("stalwart/api_anahtari@x.com"),
  sifreBaglamiOku("stalwart/posta_sifre@-"), sifreBaglamiOku("stalwart/posta_sifre@posta.ornek.com")], [null, null, null, "stalwart/posta_sifre@posta.ornek.com"]);
es("kasa: bozuk kimlik", kasaOku({ kimlik: "x", acik_anahtar: ACIK }), null);
es("kasa: bağlamsız", kasaOku({ kimlik: "caa96cef5b8488dd", acik_anahtar: ACIK })?.baglam, null);

/* 3) admin_posta_ayrinti */
const a = ayrintiOku({
  adres: "ayse@ornek.com", kutu_id: "b", kaynak: "stalwart", tur: "kisi", korunan: false,
  takma_adlar: [{ adres: "ekonomi@ornek.com", etkin: true }, { adres: "bozuk" }],
  gruplar: [{ adres: "haber@ornek.com", gorunen_ad: "Haber" }], uyeler: null, listeler: ["editorler@ornek.com"],
  yonlendirmeler: [{ kural: "r1", hedef: "Kisi@Gmail.com", kopya_tut: false }, { hedef: "x" }],
  otomatik_yanit: { kural: "v", konu: "İzindeyim", govde: "…", bitis: "2027-01-01T00:00:00Z" },
  tumunu_yakala: { kutu: "haber@ornek.com", etkin: true },
  islemler: [{ eylem: "posta_kutusu_sifre", zaman: "2026-12-10T10:00:00Z", kisi: "Ece", ayrinti: { komut: 3 } }, { zaman: "x" }],
  bekleyen: true,
});
es("ayrıntı: takma ve gruplar", [a?.takmaAdlar, a?.gruplar, a?.grupBilgi[0]?.gorunenAd], [["ekonomi@ornek.com"], ["haber@ornek.com"], "Haber"]);
es("ayrıntı: yönlendirme küçük harf, kopya", a?.yonlendirmeler, [{ kural: "r1", hedef: "kisi@gmail.com", kopyaTut: false, etkin: true }]);
es("ayrıntı: otomatik yanıt, yakala, işlemler, bekleyen", [a?.otomatikYanit?.konu, a?.tumunuYakala?.kutu, a?.islemler.length, a?.bekleyen, a?.uyeler],
  ["İzindeyim", "haber@ornek.com", 1, true, null]);
es("ayrıntı: adres yoksa null", ayrintiOku({ adres: "" }), null);

/* 4) posta_kutularim */
const k = kutularimOku({
  izin: true, yonetici: false, hazir: true, gorunen_ad: "Ayşe",
  kutular: [
    { adres: "haber@ornek.com", iliski: "ortak", tur: "grup", uye: true, webmail: true },
    { adres: "ayse@ornek.com", iliski: "kendi", tur: "kisi", webmail: true, kota_kb: 1024, ayar: { imza: "—\nAyşe" } },
    { adres: "baskasi@ornek.com", iliski: "baskasi", tur: "kisi", webmail: true, sahip: { id: "u2", ad: "Ali" } },
    { adres: "eski@ornek.com", iliski: "kendi", webmail: false },
  ],
});
es("kutularım: eşitlenmemiş (webmail yok) düşer", k.kutular.map((x) => x.adres), ["haber@ornek.com", "ayse@ornek.com", "baskasi@ornek.com"]);
es("ilk kutu: kendi kutusu", ilkKutu(k)?.adres, "ayse@ornek.com");
es("ilk kutu: kendi kutusu dondurulduysa üyesi olduğu ortak kutu", ilkKutu({ ...k, kutular: k.kutular.map((x) => (x.iliski === "kendi" ? { ...x, dondurma: "giris" as const } : x)) })?.adres, "haber@ornek.com");
es("ilk kutu: yönetici değilse üyesi olmadığı ortak kutu açılmaz", ilkKutu({ ...k, kutular: [{ ...k.kutular[0]!, uye: false }] }), null);
es("başkasının kutusu: kişisel evet, ortak kutu üyesi hayır", [baskasininKutusu(k.kutular[2]!), baskasininKutusu(k.kutular[0]!)], [true, false]);
es("imza", k.kutular[1]!.ayar?.imza, "—\nAyşe");
/* 68: mail gizliliği öntanımlı kapalı; ayar satırında açıksa açık */
es("mail gizliliği: öntanımlı kapalı", k.kutular[1]!.ayar?.gizlilik, false);
es("mail gizliliği: ayarda açık", kutularimOku({ izin: true, hazir: true, kutular: [
  { adres: "ali@ornek.com", iliski: "kendi", tur: "kisi", webmail: true, ayar: { gizlilik: true, sablon: true } }] }).kutular[0]!.ayar?.gizlilik, true);
es("kutu yok: izin, kurulum, dondurma, bağlı değil", [
  kutuYokMetni({ izin: false, hazir: true, kutular: [] }), kutuYokMetni({ izin: true, hazir: false, kutular: [] }),
  kutuYokMetni({ izin: true, hazir: true, kutular: [{ ...k.kutular[1]!, dondurma: "giris" }] }), kutuYokMetni({ izin: true, hazir: true, kutular: [] }),
], ["Posta bu hesap türüne açık değil.", "Kurumsal posta kurulmamış (Ayarlar › E-posta).", "Posta hesabın donduruldu; yöneticine başvur.", "Sana bağlı bir posta kutusu yok."]);

/* 5) ekran kararları */
es("durum", [hesapDurumu({ kaynak: "stalwart", dondurma: null, kutuId: "b" }).etiket, hesapDurumu({ kaynak: "stalwart", dondurma: "tam", kutuId: "b" }).ton,
  hesapDurumu({ kaynak: "hostinger", dondurma: null, kutuId: "x" }).etiket], ["Etkin", "kirmizi", "Eski kayıt"]);
es("boyut", [boyutMetni(512), boyutMetni(5 * 1024 * 1024), boyutMetni(3 * 1024 ** 3), boyutMetni(null)], ["1 KB", "5 MB", "3 GB", "—"]);
es("kota", [kotaMetni(1024 ** 3, 2 * 1024 ** 3).yuzde, kotaMetni(10, null).metin], [50, "1 KB · kota yok"]);
es("rol kotası", [varsayilanKotaMb("author", d.baglanti), varsayilanKotaMb("editor", d.baglanti), varsayilanKotaMb("admin", null)], [1024, 4096, 5120]);
es("yerel ad önerisi", [yerelOner("Çağrı Öztürk", null), yerelOner("", "Ali.Veli@gmail.com"), yerelOner("İ", "..")], ["cagri.ozturk", "ali.veli", "i"]);
es("adres listesi", adresListesiCoz("a@b.com, A@b.com; yanlis\nc@d.org"), { adresler: ["a@b.com", "c@d.org"], hatali: ["yanlis"], fazla: false });
es("e-posta", [epostaGecerli("x@y.co"), epostaGecerli("x@y")], [true, false]);
es("gönderen seçenekleri: dondurulmuş ve eski hesap yok; takma adlar var",
  gonderenSecenekleri(d).map((x) => `${x.adres}${x.takma ? "*" : ""}`), ["ayse@ornek.com", "bulten@ornek.com*", "ekonomi@ornek.com*", "haber@ornek.com", "noreply@ornek.com"]);
es("bağlantı özeti", [baglantiOzeti(null).durum, baglantiOzeti({ ...d.baglanti!, anahtar: false }).durum, baglantiOzeti(d.baglanti).metin],
  ["yok", "eksik", "ornek.com · 4 hesap"]);
es("bağlantı özeti: son hata başarıdan sonraysa hata", baglantiOzeti({ ...d.baglanti!, sonHataAt: "2026-12-10T11:00:00Z", sonHata: "401" }).durum, "hata");

/* 6) sunucu adresi ve anahtar */
es("adres düzelt", [sunucuAdresiDuzelt("posta.ornek.com/"), sunucuAdresiDuzelt(" https://posta.ornek.com ")], ["https://posta.ornek.com", "https://posta.ornek.com"]);
es("adres hatası", [sunucuAdresiHatasi("http://posta.ornek.com"), sunucuAdresiHatasi("https://posta.ornek.com/jmap"), sunucuAdresiHatasi("https://u:p@x.com"),
  sunucuAdresiHatasi("https://posta.ornek.com:8443")].map((x) => x === null), [false, false, false, true]);
es("API anahtarı biçimi", [API_ANAHTARI.test("api_" + "x".repeat(30)), API_ANAHTARI.test("kısa"), API_ANAHTARI.test("boşluk var " + "x".repeat(20))], [true, false, false]);

console.log(`\nposta yönetimi: ${ok} ok, ${hata} hata`);
if (hata) process.exit(1);
