/* yama 314: e-postanın dili veritabanından — kayıt, adres, yön, metin paketi, tek geçişli kalıp */
/* ortam: şablon modülü yapılandırmayı okuyor (sınav değerleri; ağ yok) */
process.env.SUPABASE_URL = "https://x.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJ" + "a".repeat(60);
process.env.S3_ENDPOINT = "https://x.r2.cloudflarestorage.com";
process.env.S3_BUCKET = "haber-medya";
process.env.S3_ACCESS_KEY_ID = "ak";
process.env.S3_SECRET_ACCESS_KEY = "sk";
process.env.CDN_BASE = "https://medya.example.com";
process.env.SITE_URL = "https://site.test";
process.env.SMTP_ENABLED = "false";
process.env.LOG_LEVEL = "error";

const { POSTA_KALIP_TR, doldur, metinlerKur } = await import("./sablon/kalip.js");
const {
  METIN, metin, dilKodu, yon, anaSayfa, haberAdresi, hesapAdresi, kayitAdresi, bultenSayfasi,
  tarihEtiketi, intlEtiketi, dilKaydiAyarla, dilKaydiTazele, _dilKaydiSifirla,
} = await import("./sablon/metinler.js");
const { render } = await import("./sablon/index.js");

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

/* 1) kalıp → metin: Türkçe temel kalıplar koddaki Türkçeyle birebir */
const k = metinlerKur(POSTA_KALIP_TR);
const tr = METIN.tr;
for (const [ad, deger] of Object.entries(tr)) {
  const kv = (k as unknown as Record<string, unknown>)[ad];
  if (typeof deger === "function") {
    for (const x of ["Ali", "", "Gündem"]) {
      es(`kalıp ${ad}(${x})`, (kv as (s: string) => string)(x), (deger as (s: string) => string)(x));
    }
  } else {
    es(`kalıp ${ad}`, kv, deger);
  }
}
es("kalıpta her alan var", Object.keys(k).sort(), Object.keys(tr).sort());

/* 2) tek geçiş: konan değer yeniden taranmaz */
es("tek geçiş", doldur("{a} ve {b} {c}", { a: "{b}", b: "2" }), "{b} ve 2 {c}");

/* 3) kayıt yokken eski davranış (kodun dört dili) */
_dilKaydiSifirla();
es("kayıtsız: ru haber", haberAdresi("https://site.test", "ru", "x"), "https://site.test/ru/novosti/x");
es("kayıtsız: tr hesap", hesapAdresi("https://site.test", "tr", "?tab=1"), "https://site.test/hesabim?tab=1");
es("kayıtsız: bilinmeyen dil tr", dilKodu("fa-IR"), "tr");

/* 4) panelden: tr (varsayılan, değiştirilmiş bir kalıp), en (eski parçalar), fa (sağdan sola, paket), fr (paketsiz) */
const kayit = {
  varsayilan: "tr",
  temel_yollar: { seg: { news: "haber", account: "hesabim", signup: "kayit" } },
  yedek_yollar: { seg: { news: "news", account: "account", signup: "signup" } },
  diller: [
    { kod: "tr", yon: "ltr", etiket: "tr-TR", varsayilan: true, yollar: {}, yerlesik: true, posta: { tumHaberler: "Bütün haberler" } },
    { kod: "en", yon: "ltr", etiket: "en-GB", varsayilan: false, yollar: { seg: { news: "news", account: "account" } }, yerlesik: true, posta: {} },
    { kod: "fa", yon: "rtl", etiket: "fa-IR", varsayilan: false, yollar: {}, yerlesik: false,
      posta: { merhaba: "سلام {ad}", merhabaAdsiz: "سلام", hgKonu: "به خانواده {marka} خوش آمدید" } },
    { kod: "fr", yon: "ltr", etiket: "%%%", varsayilan: false, yollar: { seg: { news: "actualites" } }, yerlesik: false, posta: {} },
  ],
};
es("kayıt kuruldu", dilKaydiAyarla(kayit), true);
es("bozuk kayıt reddedildi", dilKaydiAyarla({ diller: [{ kod: "X1" }] }), false);
es("dil kodu", [dilKodu("fa-IR"), dilKodu("FR"), dilKodu("de"), dilKodu(null)], ["fa", "fr", "tr", "tr"]);
es("yön", [yon("fa"), yon("fr"), yon("ar")], ["rtl", "ltr", "rtl"]);
es("fa haber (yedek parça)", haberAdresi("https://s.test", "fa", "x y"), "https://s.test/fa/news/x%20y");
es("fr haber (kayıttaki parça)", haberAdresi("https://s.test", "fr", "x"), "https://s.test/fr/actualites/x");
es("tr öneksiz", [anaSayfa("https://s.test", "tr"), kayitAdresi("https://s.test", "tr", "a@b.c")], ["https://s.test", "https://s.test/kayit?eposta=a%40b.c"]);
es("fa bülten sayfası", bultenSayfasi("https://s.test", "fa", "bulten-cikis", "t1"), "https://s.test/fa/bulten-cikis?token=t1");
es("geçersiz etiket Türkçeye", intlEtiketi("fr"), "tr-TR");
es("tarih fa", typeof tarihEtiketi("fa", new Date("2026-12-09T10:00:00Z")), "string");
es("fa metni paketten", [metin("fa").merhaba("Ali"), metin("fa").merhaba("")], ["سلام Ali", "سلام"]);
es("fa eksik kalıp Türkçe (panel değişikliğiyle)", [metin("fa").tumHaberler, metin("fa").yoksay], ["Bütün haberler", tr.yoksay]);
es("fa kalıp marka", metin("fa").hgKonu("Site"), "به خانواده Site خوش آمدید");
es("Türkçe değişiklik", [metin("tr").tumHaberler, metin("tr").haberYok], ["Bütün haberler", tr.haberYok]);
es("en koddan", metin("en").tumHaberler, METIN.en.tumHaberler);

/* 5) varsayılan dil değişince ön ek yer değiştirir */
dilKaydiAyarla({ ...kayit, varsayilan: "en", diller: kayit.diller.map((d) => ({ ...d, varsayilan: d.kod === "en" })) });
es("en öneksiz", haberAdresi("https://s.test", "en", "x"), "https://s.test/news/x");
es("tr önekli", hesapAdresi("https://s.test", "tr"), "https://s.test/tr/hesabim");
es("bilinmeyen dil varsayılana", dilKodu("de"), "en");

/* 6) çizim: Farsça posta sağdan sola, kendi dilinde */
dilKaydiAyarla(kayit);
const r = render("welcome", { name: "Ali" }, "https://s.test", "fa", "Site");
es("fa posta yönü", !!r && /<html lang="fa" dir="rtl">/.test(r.html), true);
es("fa posta konusu", r?.subject, "به خانواده Site خوش آمدید");

/* 7) tazeleme: okunamazsa eski kayıt kalır; süre dolmadan okunmaz */
let okuma = 0;
await dilKaydiTazele(async () => { okuma++; throw new Error("ağ"); }, 0);
es("okuma hatası kaydı bozmaz", dilKodu("fa"), "fa");
await dilKaydiTazele(async () => { okuma++; return kayit; }, 60_000);
es("taze kayıt yeniden okunmaz", okuma, 1);

_dilKaydiSifirla();
console.log(`\ne-posta dili: ${ok} ok, ${hata} hata\n`);
if (hata > 0) process.exit(1);
export {};
