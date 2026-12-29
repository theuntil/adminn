/* yama 317: ilk kurulum sihirbazı — adımlar, denetimler, sağlayıcı ayarları, VAPID, web bağlantısı */
import {
  ADIMLAR, adimSirasi, atlanamaz, gelistirmeAdresi, alanAdiDuzelt, alanAdiGecerli, epostaGecerli, siteHatalari, sunucuDuzelt, epostaHatalari,
  stalwartAyari, postaAlaniOner, alanOnerileri, depoHatalari, depoAyari, depoBolgesi, genelAdresDuzelt, r2HesapCoz, yzHatalari, modelOnerileri, vapidCiftiUret, vapidKonusu, davetHatasi,
  webIstemcileriOku, webKoduOku, yeniBaglanan, eksikZorunlular, gorselHatasi, VURGU_RENKLERI,
} from "./kurulum-sihirbazi";
import { akisCubugu } from "./akis-cubugu";
import { corsBirlestir, onerilenKaynaklar } from "./depo-cors";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

async function main() {
  /* 1) sıra (34): depolama (Cloudflare R2) İLK ve ZORUNLU; logo ve renk Site adımında (prototip) */
  es("depolama ilk", ADIMLAR[0]!.kod, "depo");
  es("depolama sitenin ve e-postanın önünde", [adimSirasi("depo") < adimSirasi("site"), adimSirasi("site") < adimSirasi("eposta")], [true, true]);
  es("ayrı logo adımı yok", ADIMLAR.some((a) => (a.kod as string) === "marka"), false);
  /* 57: bildirim adımı yok (web push kendiliğinden açılır) */
  es("adımlar", ADIMLAR.map((a) => a.kod), ["depo", "site", "eposta", "yz", "ekip", "web", "bitti"]);
  es("yalnız depolama atlanamaz", ADIMLAR.filter((a) => atlanamaz(a.kod)).map((a) => a.kod), ["depo"]);
  es("depolama zorunlu (isteğe bağlı değil)", ADIMLAR.find((a) => a.kod === "depo")?.istege, false);
  es("hazır son", ADIMLAR[ADIMLAR.length - 1]!.kod, "bitti");
  es("kategori adımı yok", ADIMLAR.some((a) => (a.kod as string) === "kategori"), false);

  /* 2) alan adı ve site */
  es("şema ve yol atılır", alanAdiDuzelt(" HTTPS://Haber.Ornek.com.tr/abc?x=1 "), "haber.ornek.com.tr");
  es("port atılır", alanAdiDuzelt("ornek.com:8443"), "ornek.com");
  es("geçerli", alanAdiGecerli("ornek.com.tr"), true);
  es("tek parça geçersiz", alanAdiGecerli("localhost"), false);
  es("alt çizgi geçersiz", alanAdiGecerli("or_nek.com"), false);
  es("e-posta", epostaGecerli("a@b.co"), true);
  es("e-posta boşluklu", epostaGecerli("a b@c.com"), false);
  es("site boş", Object.keys(siteHatalari({ ad: "", slogan: "", alan: "" })).sort(), ["ad", "alan"]);
  es("site tamam", siteHatalari({ ad: "Kuzey", slogan: "", alan: "https://kuzey.com.tr/" }), {});
  es("slogan uzun", Object.keys(siteHatalari({ ad: "K", slogan: "x".repeat(161), alan: "k.com" })), ["slogan"]);
  es("görsel uygun", gorselHatasi({ type: "image/png", size: 1000 }), null);
  es("görsel türü", gorselHatasi({ type: "application/pdf", size: 1000 }), "Bu dosya türü yüklenemez");
  es("görsel boyutu", gorselHatasi({ type: "image/svg+xml", size: 6 * 1048576 }), "Görsel en çok 5 MB");
  es("vurgu renkleri prototipten", VURGU_RENKLERI.length, 6);

  /* 3) e-posta (yama 317i): kendi posta sunucusu (Stalwart) — https adres, API anahtarı, sistem göndereni */
  const ef = (p: Partial<{ sunucu: string; anahtar: string; alan: string }>) => ({ sunucu: "https://posta.k.com", anahtar: "API_" + "a".repeat(30), alan: "k.com", ...p });
  es("sunucu düzelt", [sunucuDuzelt("posta.k.com/"), sunucuDuzelt(" https://posta.k.com ")], ["https://posta.k.com", "https://posta.k.com"]);
  es("e-posta tamam", epostaHatalari(ef({}), { anahtar: false, adDegisti: false }), {});
  es("http ve yol reddedilir", [Object.keys(epostaHatalari(ef({ sunucu: "http://posta.k.com" }), { anahtar: true, adDegisti: false })),
    Object.keys(epostaHatalari(ef({ sunucu: "https://posta.k.com/jmap" }), { anahtar: true, adDegisti: false }))], [["sunucu"], ["sunucu"]]);
  es("anahtar gerekli; kayıtlıysa yeter; sunucu adı değiştiyse yeniden", [
    Object.keys(epostaHatalari(ef({ anahtar: "" }), { anahtar: false, adDegisti: false })),
    Object.keys(epostaHatalari(ef({ anahtar: "" }), { anahtar: true, adDegisti: false })),
    epostaHatalari(ef({ anahtar: "" }), { anahtar: true, adDegisti: true }).anahtar], [["anahtar"], [], "Sunucu adresi değişti; anahtarı yeniden gir"]);
  es("anahtar biçimi", Object.keys(epostaHatalari(ef({ anahtar: "kısa boşluklu" }), { anahtar: false, adDegisti: false })), ["anahtar"]);
  es("e-posta adımı yalnız bağlantı (gönderen alanı yok)", Object.keys(ef({})).sort(), ["alan", "anahtar", "sunucu"]);
  es("stalwart ayarı (önceki korunur, alan küçük harf)", stalwartAyari(ef({ sunucu: "posta.k.com", alan: "https://K.com/" }), { gonderim_siniri: 50, alan_adi: "eski.com" }),
    { gonderim_siniri: 50, alan_adi: "k.com", adres: "https://posta.k.com" });
  /* 41: posta alan adı sitenin web adresinden ayrı (site geçici adreste olabilir) */
  es("posta alanı: boş ya da geçersiz → hata", [epostaHatalari(ef({ alan: "" }), { anahtar: true, adDegisti: false }).alan,
    Object.keys(epostaHatalari(ef({ alan: "@k.com" }), { anahtar: true, adDegisti: false })),
    Object.keys(epostaHatalari(ef({ alan: "k" }), { anahtar: true, adDegisti: false }))], ["Posta alan adı gerekli (ör. alanadiniz.com)", [], ["alan"]]);
  es("posta alanı önerisi: kayıtlı değer korunur, yoksa site (www'suz)", [postaAlaniOner("Ornek.com.tr", "https://www.site.sslip.io"),
    postaAlaniOner(undefined, "https://www.Ornek.com/"), postaAlaniOner("gecersiz", "ornek.com")], ["ornek.com.tr", "ornek.com", "ornek.com"]);
  es("sunucudaki alan adları seçenek (geçersiz ve tekrar atılır)", alanOnerileri({ ayrinti: { alanlar: ["b.com", "A.com", "a.com", "x", 5, "<b>"] } }), ["b.com", "a.com"]);
  es("seçenek yoksa boş", [alanOnerileri(null), alanOnerileri({ ayrinti: { alanlar: "a.com" } })], [[], []]);

  /* 4) depolama */
  const E32 = "0123456789abcdef0123456789abcdef", G64 = `${E32}${E32}`;
  const d = { hesap: "0123456789abcdef0123456789ABCDEF", erisim: E32, gizli: G64, kova: "haber-medya", genel: "https://medya.kuzey.com.tr/", bolge: "" as const };
  es("depo tamam", depoHatalari(d, { erisim: false, gizli: false }), {});
  es("depo hatalar", Object.keys(depoHatalari({ hesap: "x", erisim: "", gizli: "", kova: "Büyük", genel: "http://a", bolge: "" }, { erisim: false, gizli: true })).sort(),
     ["erisim", "genel", "hesap", "kova"]);
  es("depo ayarı (varsayılan bölgede uç adres kalkar)", depoAyari(d, { bolge: "auto", adres: "eski" }), { bolge: "auto", hesap: "0123456789abcdef0123456789abcdef", kova: "haber-medya", genel_adres: "https://medya.kuzey.com.tr" });
  /* 31: Cloudflare bağlanamama sebepleri */
  es("31: S3 adresi yapıştırılınca hesap ve bölge çözülür", [r2HesapCoz(`https://${E32}.r2.cloudflarestorage.com`), r2HesapCoz(`${E32.toUpperCase()}.eu.r2.cloudflarestorage.com/haber-medya`), r2HesapCoz("kisa")],
     [{ hesap: E32, bolge: "", kova: "" }, { hesap: E32, bolge: "eu", kova: "haber-medya" }, null]);
  es("31: S3 adresiyle hata yok", depoHatalari({ ...d, hesap: `https://${E32}.r2.cloudflarestorage.com/` }, { erisim: false, gizli: false }), {});
  es("31: AB bölgesinde uç adres yazılır", depoAyari({ ...d, bolge: "eu" }).adres, `https://${E32}.eu.r2.cloudflarestorage.com`);
  es("31: AB S3 adresi yapıştırılınca da", depoAyari({ ...d, hesap: `https://${E32}.eu.r2.cloudflarestorage.com` }).adres, `https://${E32}.eu.r2.cloudflarestorage.com`);
  es("31: kayıtlı bölge okunur", [depoBolgesi({ adres: `https://${E32}.eu.r2.cloudflarestorage.com` }), depoBolgesi({})], ["eu", ""]);
  es("31: hesap/bölge değişince kayıtlı anahtarlar yetmez", depoHatalari({ ...d, erisim: "", gizli: "" }, { erisim: true, gizli: true, adresDegisti: true }),
     { erisim: "Hesap ya da bölge değişti; yeniden gir", gizli: "Hesap ya da bölge değişti; yeniden gir" });
  es("31: değişmediyse kayıtlı anahtarla geçer", depoHatalari({ ...d, erisim: "", gizli: "" }, { erisim: true, gizli: true, adresDegisti: false }), {});
  es("31: token değeri erişim anahtarı yerine yapıştırılınca", Object.keys(depoHatalari({ ...d, erisim: "abcDEF_ghi-40karakterlik-token-degeri-xyz", gizli: "kisa" }, { erisim: false, gizli: false })).sort(), ["erisim", "gizli"]);
  es("31: genel adres şemasız yazılınca https eklenir", [genelAdresDuzelt("pub-1a2b.r2.dev/"), genelAdresDuzelt(" https://medya.k.com ")], ["https://pub-1a2b.r2.dev", "https://medya.k.com"]);
  es("31: şemasız genel adres kabul", depoHatalari({ ...d, genel: "pub-1a2b3c.r2.dev" }, { erisim: false, gizli: false }), {});
  es("34: r2.dev geliştirme adresi tanınır", [gelistirmeAdresi("https://pub-1a2b3c.r2.dev"), gelistirmeAdresi("pub-9f.r2.dev/"), gelistirmeAdresi("https://medya.kuzey.com.tr"),
     gelistirmeAdresi("https://r2.dev.kuzey.com"), gelistirmeAdresi(""), gelistirmeAdresi("::bozuk")], [true, true, false, false, false, false]);
  es("CORS: panel + www'li ve www'siz (üç parçalı ad)", onerilenKaynaklar("https://panel.kuzey.com.tr", ["kuzey.com.tr"]),
     ["https://panel.kuzey.com.tr", "https://kuzey.com.tr", "https://www.kuzey.com.tr"]);
  es("CORS: www yazılmışsa çıplak da", onerilenKaynaklar(null, ["www.kuzey.com"]), ["https://www.kuzey.com", "https://kuzey.com"]);
  es("34: CORS birleştirme — önerilen önde, mevcut korunur, tekil, geçersiz atılır", corsBirlestir(["https://panel.k.com", "https://k.com"],
     ["https://k.com", "https://eski.k.com", "*", "https://x.com/", 5, null]), ["https://panel.k.com", "https://k.com", "https://eski.k.com", "https://x.com"]);
  es("34: CORS birleştirme — mevcut okunamadıysa yalnız önerilen", corsBirlestir(["https://k.com"], null), ["https://k.com"]);
  es("34: CORS birleştirme — en çok 20", corsBirlestir(Array.from({ length: 15 }, (_, i) => `https://a${i}.com`), Array.from({ length: 15 }, (_, i) => `https://b${i}.com`)).length, 20);

  /* 5) yapay zekâ */
  es("openai anahtar biçimi", Object.keys(yzHatalari({ tip: "openai", anahtar: "yanlis", model: "m1" }, false)), ["anahtar"]);
  es("anthropic tamam", yzHatalari({ tip: "anthropic", anahtar: "sk-ant-" + "a".repeat(30), model: "bir-model" }, false), {});
  es("38: model boş olabilir (sınama önerileni seçer)", Object.keys(yzHatalari({ tip: "openai", anahtar: "", model: "" }, true)), []);
  es("38: model adı biçimi", Object.keys(yzHatalari({ tip: "openai", anahtar: "", model: "gpt 6 luna" }, true)), ["model"]);
  es("öneriler", modelOnerileri({ ok: false, ayrinti: { oneri: ["a", 3, "b"] } }), ["a", "b"]);
  es("öneri yok", modelOnerileri(null), []);

  /* 6) VAPID: botun beklediği biçim */
  const v = await vapidCiftiUret();
  es("açık 87 karakter, B ile", [v.acik.length, v.acik[0]], [87, "B"]);
  es("özel 43 karakter base64url", /^[A-Za-z0-9_-]{43}$/.test(v.ozel), true);
  es("konu e-postadan", vapidKonusu("Destek@K.com", "k.com"), "mailto:destek@k.com");
  es("konu siteden", vapidKonusu("", "https://k.com/"), "https://k.com");

  /* 7) ekip ve web */
  es("davet geçersiz", davetHatasi("yok", []), "Geçerli bir e-posta yaz");
  es("davet tekrar", davetHatasi("A@b.com", ["a@b.com"]), "Bu adres listede");
  es("davet uygun", davetHatasi("c@b.com", ["a@b.com"]), null);
  const simdi = Date.parse("2026-12-10T10:00:00Z");
  const l = webIstemcileriOku({ istemciler: [
    { id: "1", ad: "eski", adres: "https://a", olusturuldu: "2026-12-01T10:00:00Z", iptal: null },
    { id: "2", ad: "iptal", adres: "https://b", olusturuldu: "2026-12-10T10:01:00Z", iptal: "2026-12-10T10:02:00Z" },
    { id: "3", ad: "yeni", adres: "https://c", olusturuldu: "2026-12-10T10:03:00Z", iptal: null }, "bozuk"] });
  es("istemciler", l.map((w) => w.id), ["1", "2", "3"]);
  es("yeni bağlanan", yeniBaglanan(l, simdi)?.id, "3");
  es("yeni yoksa null", yeniBaglanan(l.slice(0, 2), simdi), null);
  es("kod", webKoduOku({ kod: "AB12-CD34", son_gecerlilik: "2026-12-10T10:30:00Z" }), { kod: "AB12-CD34", sonGecerlilik: "2026-12-10T10:30:00Z" });
  es("kod bozuk", webKoduOku({ kod: "" }), null);

  /* 8) üst çubuk (prototip dots): en çok dört ad görünür, şerit kayar */
  const et = ADIMLAR.map((a) => a.ad);
  const c1 = akisCubugu(et, 1, false);
  es("çubuk 1: başta, 4 ad görünür", [c1.dolu, c1.noktalar.filter((x) => x.opaklik === 1).length, c1.noktalar[0]!.on, c1.kaydir, c1.metin],
     ["5%", 4, "1", "translateX(-0%)", "Adım 1 / 7: Depolama"]);
  const c5 = akisCubugu(et, 5, false);
  es("çubuk 5: şerit kaydı, geçerli ikinci sırada", [c5.noktalar.filter((x) => x.opaklik === 1).map((x) => x.i), c5.dolu, c5.anahtar],
     [[3, 4, 5, 6], "33%", "s5"]);
  const cs = akisCubugu(et, 7, true);
  es("çubuk son: tamamlandı, dolu", [cs.dolu, cs.kalanSol, cs.metin, cs.simdi, cs.noktalar.some((x) => x.on === "1")], ["100%", "100%", "Tamamlandı", 7, false]);
  es("çubuk tek adım", akisCubugu(["Tek"], 1, false).dolu, "100%");

  /* 9) zorunlu adımlar */
  es("eksik zorunlular", eksikZorunlular({ site: "tamam", eposta: "atlandi", depo: "tamam", yz: "atlandi" }), ["eposta", "web"]);
  es("34: depolama yoksa ilk eksik o", eksikZorunlular({ site: "tamam", eposta: "tamam", web: "tamam" })[0], "depo");

  console.log(`\nkurulum sihirbazı: ${ok} ok, ${hata} hata\n`);
  if (hata > 0) process.exit(1);
}

void main();
export {};
