/* Sağlayıcı manifestleri (yama 316): panelin türettiği şema ve katalog, dokümanlar, denetimler */
import { SEMA, ayarDenetle, type SaglayiciTip } from "./saglayici-sema";
import { KATALOG, TEMEL_AYARLAR, ADRESLI } from "./saglayici-katalog";
import { TUR_KODLARI, TUR_MANIFESTLERI } from "./saglayici/turler.gen";
import { DOKUMANLAR } from "./saglayici/dokumanlar.gen";
import { bolum, mdCoz, satirIci, type Satirici } from "./saglayici/md";
import { HATA_KATALOGU, HATA_KODLARI, hataAcikla, iletidenKod, sureOnce, type HataKodu } from "./saglayici/hata-katalogu";
import { DURUM_ROZETI, saglayiciDurumu, sonHata } from "./servis-tanim";

const satirIciMetin = (p: Satirici[]) => p.map((x) => x.metin).join("");

let ok = 0;
let hata = 0;
function es(ad: string, kosul: boolean, ek?: unknown) {
  if (kosul) { ok++; console.log("  ok  ", ad); } else { hata++; console.log("  HATA", ad, ek ?? ""); }
}

es("her tür şemada", TUR_KODLARI.every((t) => !!SEMA[t as SaglayiciTip]) && Object.keys(SEMA).length === TUR_KODLARI.length);
es("katalog sırayla ve benzersiz", KATALOG.length === TUR_MANIFESTLERI.reduce((n, m) => n + m.kartlar.length, 0)
  && new Set(KATALOG.map((k) => k.anahtar)).size === KATALOG.length);
es("her kartın dokümanı var", KATALOG.every((k) => typeof DOKUMANLAR[k.anahtar] === "string" && DOKUMANLAR[k.anahtar]!.includes("## Ne işe yarar")),
  KATALOG.filter((k) => !DOKUMANLAR[k.anahtar]).map((k) => k.anahtar));
/* 38: model alanının yer tutucusu model ADI olamaz (adlar eskiyor); "Boş: önerilen model" gibi kural metni olabilir */
es("hazır model adı yok (kart ve yer tutucu)", KATALOG.every((k) => !("model" in (k.onayar ?? {})))
  && Object.values(SEMA).every((s) => s.ayarlar.filter((a) => a.tur === "model")
    .every((a) => !a.yerTutucu || !/gpt|claude|gemini|llama|mistral|deepseek|grok|qwen|[a-z]-\d|\d\.\d/i.test(a.yerTutucu))));
es("ortam değişkeni anılmıyor", Object.values(SEMA).every((s) => !/ortam değişken|\.env\b/.test(s.aciklama))
  && Object.values(DOKUMANLAR).every((d) => !/ortam değişken|\.env\b/.test(d)));
es("sır biçimleri derlenmiş", SEMA.stalwart.sirlar[0]!.bicim instanceof RegExp && SEMA.stalwart.sirlar[0]!.bicim.test("API_abcdefghijklmnop")
  && !SEMA.stalwart.sirlar[0]!.bicim.test("boşluk var anahtar 1234") && SEMA.anthropic.sirlar[0]!.bicim!.test("sk-ant-" + "a".repeat(30)));
/* yama 317i · 317l (30v): e-postada TEK sağlayıcı Stalwart — Hostinger, posta kutusu (IMAP), e-posta API'leri ve yedek SMTP yok */
es("e-posta türleri: yalnız stalwart (altyapı); SMTP ve emekli türler yok",
  TUR_MANIFESTLERI.find((m) => m.tip === "stalwart")?.hizmet === "altyapi" && !TUR_MANIFESTLERI.some((m) => m.hizmet === "mail")
  && !TUR_KODLARI.some((t) => ["smtp", "hostinger", "kutu", "resend", "postmark", "sendgrid", "mailgun", "brevo"].includes(t))
  && SEMA.stalwart.ayarlar.some((a) => a.ad === "gonderim_siniri" && a.tur === "sayi"));
es("katalog: e-posta kartı yalnız Stalwart (logolu); Gmail/SMTP ve Hostinger yok, R2",
  KATALOG.filter((k) => k.hizmet === "mail").length === 0 && KATALOG.find((k) => k.anahtar === "stalwart")?.logo === "/assets/logos/stalwart.png"
  && !KATALOG.some((k) => ["gmail", "m365", "yandex", "zoho", "ses", "smtp"].includes(k.anahtar))
  && !KATALOG.some((k) => k.anahtar === "hostinger" || /hostinger/i.test(`${k.ad} ${k.logo ?? ""} ${JSON.stringify(k.onayar ?? {})}`))
  && !Object.values(DOKUMANLAR).some((d) => /hostinger|resend|postmark|sendgrid|mailgun|brevo|API tabanlı/i.test(d))
  && KATALOG.find((k) => k.anahtar === "r2")?.sistemId === "r2"
  && KATALOG.findIndex((k) => k.anahtar === "aa") < KATALOG.findIndex((k) => k.anahtar === "openai"));
es("temel ayarlar ve adresli türler", (TEMEL_AYARLAR.aa ?? []).includes("yayinla") && ADRESLI.includes("rss") && !ADRESLI.includes("aa"));
es("her ayarın grubu var", Object.values(SEMA).every((s) => s.ayarlar.every((a) => !!a.grup)));
es("sınama adımları her türde", TUR_MANIFESTLERI.every((m) => (m.sina?.adimlar.length ?? 0) > 0));

/* ayar denetimi */
const sec = SEMA.aa.ayarlar.find((a) => a.ad === "foto_boyutu")!;
es("seçim: geçerli seçenek", ayarDenetle(sec, "print") === null && ayarDenetle(sec, "yok-boyle") !== null);
const sayi = SEMA.aa.ayarlar.find((a) => a.ad === "aralik_sn")!;
es("sayı: alt ve üst sınır", ayarDenetle(sayi, 10) !== null && ayarDenetle(sayi, 60) === null && ayarDenetle(sayi, 99999) !== null);
const url = SEMA.rss.ayarlar.find((a) => a.ad === "adres")!;
es("adres: yalnız https, içinde parola yok", ayarDenetle(url, "http://a.com/rss") !== null
  && ayarDenetle(url, "https://k:p@a.com/rss") !== null && ayarDenetle(url, "https://a.com/rss") === null);
es("liste: öğe sınırı", ayarDenetle({ ad: "x", etiket: "Liste", tur: "liste" }, Array.from({ length: 101 }, (_, i) => `k${i}`).join(",")) !== null
  && ayarDenetle({ ad: "x", etiket: "Liste", tur: "liste" }, "bir, iki") === null);

/* güvenli Markdown (doküman paneli) */
const m1 = mdCoz("# Başlık\n\n## Ne işe yarar\nBir **kalın** ve `kod`.\n\n1. bir\n2. iki\n   devamı\n\n- madde\n\n[iyi](https://ornek.com/a) [kötü](javascript:alert(1)) [düz](http://ornek.com)");
es("md: başlık, paragraf, sıralı ve sırasız liste", m1.map((b) => b.tur + (b.tur === "liste" ? (b.sirali ? "1" : "-") : "")).join(",")
  === "baslik,baslik,paragraf,liste1,liste-,paragraf", m1.map((b) => b.tur));
const son = m1[m1.length - 1]!;
es("md: yalnız https bağlantı olur; javascript: ve http düz metin",
  son.tur === "paragraf" && son.parca.filter((p) => p.tur === "baglanti").length === 1
  && son.parca.some((p) => p.tur === "metin" && p.metin.includes("javascript:alert(1)")));
const liste = m1[3]!;
es("md: girintili satır öğeye eklenir", liste.tur === "liste" && satirIciMetin(liste.ogeler[1]!) === "iki devamı");
es("md: satır içi kod ve kalın", satirIci("a **b** `c`").map((p) => p.tur).join(",") === "metin,kalin,metin,kod");
es("md: her doküman çözülür ve üç bölüm başlığı taşır", Object.entries(DOKUMANLAR).every(([, d]) => {
  const b = mdCoz(d);
  return b[0]?.tur === "baslik" && b[0].duzey === 1 && b.filter((x) => x.tur === "baslik" && x.duzey === 2).length >= 3
    && bolum(b, /nereden alırım/).some((x) => x.tur === "liste");
}), Object.keys(DOKUMANLAR).filter((k) => { const b = mdCoz(DOKUMANLAR[k]!); return !bolum(b, /nereden alırım/).some((x) => x.tur === "liste"); }));

/* hata kataloğu (Ek B): botla aynı sınıflama, her kodun açıklaması */
const ORNEK: Array<[string, HataKodu]> = [
  ["Yetkilendirme reddedildi (401)", "KIMLIK_REDDEDILDI"], ["Anahtar reddedildi", "KIMLIK_REDDEDILDI"],
  ["IMAP: Kullanıcı adı ya da parola yanlış", "KIMLIK_REDDEDILDI"], ["Anahtarın mail.send yetkisi yok", "KIMLIK_REDDEDILDI"],
  ["Hız sınırı aşıldı (429)", "KOTA_ASILDI"], ["Günlük istek tavanı doldu (500/500)", "KOTA_ASILDI"],
  ["İstek zaman aşımına uğradı", "AG_ZAMAN_ASIMI"], ["Ağ hatası: ECONNREFUSED", "AG_ZAMAN_ASIMI"],
  ["Firebase'e bağlanılamadı", "AG_ZAMAN_ASIMI"], ["Durduruldu", "AG_ZAMAN_ASIMI"],
  ["Kaynak bulunamadı (404)", "BULUNAMADI"], ["Sunucu hatası (503)", "SUNUCU_HATASI"],
  ["SMTP adresi smtp://sunucu:587 ya da smtps://sunucu:465 biçiminde olmalı", "ADRES_HATALI"],
  ["Servis yanıt veremedi (HTTP 502)", "SUNUCU_HATASI"], ["TCMB yanıtı okunamadı", "BICIM_UYUMSUZ"],
  ["Bağlandı ama kur verisi boş geldi", "BICIM_UYUMSUZ"], ["AA kullanıcı adı ve parolası girilmemiş", "EKSIK_BILGI"],
  ["İHA bilgileri eksik: parola", "EKSIK_BILGI"], ["Kaynak seçilmemiş (sitede atıf için gerekli)", "EKSIK_BILGI"],
  ["Şifreli bilgi çözülemedi (kasa anahtarı yok ya da değişmiş); panelden yeniden girin", "SIR_COZULEMEDI"],
  ["Kasa anahtarı yok; Mail API anahtarı saklanamadı", "KASA_HAZIR_DEGIL"],
  ["Gönderen alanı (ornek.com.tr) henüz doğrulanmamış", "ALAN_ADI_DOGRULANMADI"],
  ["Gönderen alanı (ornek.com.tr) bu hesapta tanımlı değil", "ALAN_ADI_DOGRULANMADI"],
  ["Mailgun alanı etkin değil (unverified)", "ALAN_ADI_DOGRULANMADI"],
  ["The model `gpt-x` does not exist or you do not have access to it.", "MODEL_YOK"], ["Invalid URL", "ADRES_HATALI"],
  ["certificate has expired", "SERTIFIKA"], ["Bu sağlayıcı işçide tanımlı değil (bot sürümü eski olabilir)", "TANIMSIZ_SAGLAYICI"],
  ["Haber botu yanıt vermiyor, son nabız 14 dk önce.", "ISCI_YANIT_YOK"], ["tuhaf bir şey oldu", "BILINMEYEN"], ["", "BILINMEYEN"],
  /* 30x: çıplak "gerekli" eksik alan değil */
  ["Posta sunucusu x:Domain/get yöntemini tanımıyor (Stalwart 1.2 ya da sonrası gerekli)", "BILINMEYEN"],
  ["Bot kritik hata alıyor — müdahale gerekli (bot çalışmaya devam ediyor)", "BILINMEYEN"],
  ["API anahtarı gerekli", "EKSIK_BILGI"], ["Proje kimliği gerekli", "EKSIK_BILGI"], ["Alan adı gerekli", "EKSIK_BILGI"],
  /* 75: kurulum sihirbazının e-posta adımı — botun ve panelin iletileri tanınır ("Beklenmeyen hata" değil) */
  ["Bot yanıt vermedi (Ayarlar › Altyapı › Arka plan görevleri: haber botu çalışıyor mu?). İstek kuyrukta; bot açılınca uygulanır.", "ISCI_YANIT_YOK"],
  ["Servis yanıt vermedi", "BILINMEYEN"],
  ["Posta sunucusu bağlı değil (Ayarlar › E-posta)", "EKSIK_BILGI"],
  ["Posta sunucusu isteği kabul etmedi (x:MailingList/get): invalid filter", "BICIM_UYUMSUZ"],
  ["Hesap açılamadı: sunucu kabul etmedi — name too long", "BICIM_UYUMSUZ"],
  ["Google anahtarı kabul etmedi (silinmiş ya da yanlış hesap)", "KIMLIK_REDDEDILDI"],
  ["Bu işlem için yetkin yok.", "KIMLIK_REDDEDILDI"],
  ["kb_posta_hesaplari_yaz: Sunucu boş hesap listesi döndürdü; ayna korunuyor (alan adını denetleyin)", "ALAN_ADI_DOGRULANMADI"],
];
const yanlis = ORNEK.filter(([m, k]) => iletidenKod(m) !== k).map(([m, k]) => `${m} → ${iletidenKod(m)} (beklenen ${k})`);
es("hata kataloğu: ileti sınıflama botla aynı", yanlis.length === 0, yanlis);
es("hata kataloğu: her kodun ne/neden/yapılacak metni var", HATA_KODLARI.every((k) => {
  const t = HATA_KATALOGU[k];
  return t.ne.endsWith(".") && t.neden.length > 20 && t.yapilacak.length > 10;
}));
const ac = hataAcikla("KIMLIK_REDDEDILDI", "Yetkilendirme reddedildi (401)");
const ac2 = hataAcikla(null, "Hız sınırı aşıldı (429)");
const ac3 = hataAcikla("BOYLE_KOD_YOK", "");
es("hata kataloğu: kod önce, yoksa iletiden; bilinmeyen kod güvenli",
  ac.kod === "KIMLIK_REDDEDILDI" && ac.ayrinti === "Yetkilendirme reddedildi (401)" && ac2.kod === "KOTA_ASILDI"
  && ac3.kod === "BILINMEYEN" && ac3.ayrinti === "", [ac, ac2, ac3]);
es("nabız süresi metni", sureOnce(5) === "5 sn önce" && sureOnce(14 * 60) === "14 dk önce" && sureOnce(null) === "hiç nabız yok");

/* durum makinesi (6.3.3) */
const T0 = Date.parse("2026-12-09T12:00:00Z");
const tam = { id: "x", tip: "tcmb", ad: "TCMB", etkin: true, sirlar: [] };
const sn = (dk: number) => new Date(T0 - dk * 60_000).toISOString();
es("durum: Duraklatıldı / Taslak / Kaydedildi", saglayiciDurumu({ ...tam, etkin: false }) === "Duraklatıldı"
  && saglayiciDurumu({ id: "a", tip: "aa", ad: "AA", etkin: true, sirlar: [] }) === "Taslak"
  && saglayiciDurumu(tam, true, T0) === "Kaydedildi" && DURUM_ROZETI.Kaydedildi === "Sınanmadı");
es("durum: Sınanıyor (bayatlamamış istek), bot yoksa Bot yok",
  saglayiciDurumu({ ...tam, son_sinama: { durum: "bekliyor", istendi_at: sn(0.2) } }, true, T0) === "Sınanıyor"
  && saglayiciDurumu({ ...tam, son_sinama: { durum: "bekliyor", istendi_at: sn(10) } }, true, T0) === "Kaydedildi"
  && saglayiciDurumu({ ...tam, son_sinama: { durum: "bekliyor", istendi_at: sn(0.2) } }, false, T0) === "Bot yok"
  && saglayiciDurumu({ ...tam, son_basari_at: sn(1) }, false, T0) === "Bot yok");
es("durum: en yeni çalışma karar verir (hatadan sonra başarılı sınama Bağlı; başarıdan sonra hatalı sınama Hata)",
  saglayiciDurumu({ ...tam, ardisik_hata: 3, son_hata_at: sn(10), son_sinama: { durum: "tamam", bitti_at: sn(1) } }, true, T0) === "Bağlı"
  && saglayiciDurumu({ ...tam, son_basari_at: sn(10), son_sinama: { durum: "hata", bitti_at: sn(1), sonuc: { kod: "KOTA_ASILDI" } } }, true, T0) === "Hata"
  && saglayiciDurumu({ ...tam, ardisik_hata: 2, son_hata_at: sn(1), son_basari_at: sn(30) }, true, T0) === "Hata"
  && saglayiciDurumu({ ...tam, son_basari_at: sn(1) }, true, T0) === "Bağlı");
const sh = sonHata({ ...tam, son_hata: "Yetkilendirme reddedildi (401)", son_hata_kodu: "KIMLIK_REDDEDILDI", son_hata_at: sn(10),
  son_sinama: { durum: "hata", bitti_at: sn(1), sonuc: { kod: "AG_ZAMAN_ASIMI", ileti: "Durduruldu" } } });
es("son hata: daha yeni olan (sınama) açıklanır", sh?.kod === "AG_ZAMAN_ASIMI" && sh.ileti === "Durduruldu", sh);

/* 51: mağaza indirme sayıları — ayar biçimi, birlikte girilen alanlar, isteğe bağlı .p8 */
{
  const A = (tip: SaglayiciTip, ad: string) => SEMA[tip].ayarlar.find((a) => a.ad === ad)!;
  es("mağaza: indirme alanları bağlantı adımında", ["issuer", "anahtar_kimligi", "satici"].every((x) => A("appstore", x)?.baglanti === true && !A("appstore", x)?.zorunlu)
    && A("googleplay", "rapor_kovasi")?.baglanti === true);
  es("mağaza: biçim denetimi (boş geçer, düzgün geçer, bozuk iletiyle reddedilir)",
    ayarDenetle(A("appstore", "issuer"), "") === null && ayarDenetle(A("appstore", "issuer"), " 57246542-96FE-1A63-E053-0824D011072A ") === null
    && ayarDenetle(A("appstore", "issuer"), "57246542") === A("appstore", "issuer").bicimIletisi
    && ayarDenetle(A("appstore", "anahtar_kimligi"), "2x9r4hxf34") === null && ayarDenetle(A("appstore", "anahtar_kimligi"), "2X9R") !== null
    && ayarDenetle(A("appstore", "satici"), "85123456") === null && ayarDenetle(A("appstore", "satici"), "85-12") !== null
    && ayarDenetle(A("googleplay", "rapor_kovasi"), "gs://pubsite_prod_rev_01234567890987654321/") === null
    && ayarDenetle(A("googleplay", "rapor_kovasi"), "pubsite_prod_7012345") === null && ayarDenetle(A("googleplay", "rapor_kovasi"), "gs://baska") !== null);
  const p8 = SEMA.appstore.sirlar.find((x) => x.ad === "ozel_anahtar");
  const govde = "MIGTAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBHkwdwIBAQQg" + "A".repeat(140);
  const tur = "PRIVATE KEY";
  es("mağaza: .p8 isteğe bağlı; satır sonu düşmüş ya da başlıksız gövde kabul, yarım anahtar ret",
    p8?.istege === true && !!p8.bicim && p8.bicim.test(`-----BEGIN ${tur}-----${govde}-----END ${tur}-----`) && p8.bicim.test(`-----BEGIN ${tur}-----\n${govde}\n-----END ${tur}-----`)
    && p8.bicim.test(govde) && !p8.bicim.test("MIGTAgEA") && !p8.bicim.test(`{"private_key": "x"}`));
  es("mağaza: indirme dört alanı birlikte", JSON.stringify(SEMA.appstore.birlikte.map((b) => b.alanlar)) === JSON.stringify([["issuer", "anahtar_kimligi", "satici", "ozel_anahtar"]])
    && SEMA.googleplay.birlikte.length === 0 && Object.values(SEMA).every((s) => Array.isArray(s.birlikte)));
}

console.log(`\nsağlayıcı manifestleri: ${ok} ok, ${hata} hata`);
if (hata) process.exit(1);
