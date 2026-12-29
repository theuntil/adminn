/**
 * Erişim (66): veritabanı yanıtlarının okunması, cihaz adı, zaman ve gün grupları.
 *   npx tsx src/lib/test-erisim.ts
 */
import { ayrintiOku, cihazKimligiMi, cihazOf, gunlereBol, listeOku, ozetOku, satirOku, yolEtiketi, zamanMetni } from "./erisim";

let gecti = 0;
let kaldi = 0;
function esit(ad: string, gelen: unknown, beklenen: unknown) {
  if (JSON.stringify(gelen) === JSON.stringify(beklenen)) { gecti++; console.log(`  ok   ${ad}`); }
  else { kaldi++; console.log(`  FAIL ${ad} — ${JSON.stringify(gelen)} ≠ ${JSON.stringify(beklenen)}`); }
}

const ham = {
  cihaz: "0b9f1c2e-1a2b-4c3d-9e8f-123456789abc", kaynak: "web", ilk: "2026-12-20T10:00:00Z", son: "2026-12-25T10:00:00Z", canli: true,
  ip: "198.51.100.46", ulke: "TR", tarayici: "Safari", isletim: "iOS",
  ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
  yol: "/gundem/%C3%A7evre-haberi", tur: "haber", ziyaret: 7,
  hesap: { id: "u1", ad: "Ece Okur", kullanici_adi: "ece", avatar_key: "avatar/u1/a.jpg", rol: "reader", aktif: true }, engelli: false,
};

const s = satirOku(ham)!;
esit("satır: alanlar", [s.cihaz.length, s.kaynak, s.canli, s.ip, s.ziyaret, s.hesap?.ad, s.hesap?.kullaniciAdi, s.engelli], [36, "web", true, "198.51.100.46", 7, "Ece Okur", "ece", false]);
esit("satır: kimliksiz satır atlanır", satirOku({ kaynak: "web" }), null);
esit("satır: bilinmeyen kaynak web sayılır", satirOku({ cihaz: "x".repeat(20), kaynak: "masa" })?.kaynak, "web");
esit("liste: bozuk satırlar atlanır, devamı", ((l) => [l.satirlar.length, l.devami])(listeOku({ satirlar: [ham, null, { kaynak: "ios" }], devami: true })), [1, true]);
esit("liste: boş yanıt", listeOku(null), { satirlar: [], devami: false });

esit("cihaz adı: iPhone · Safari", cihazOf(s).ad, "iPhone · Safari");
esit("cihaz adı: uygulama", cihazOf({ kaynak: "ios", isletim: "iOS", tarayici: "Uygulama", ua: "" }).ad, "iPhone · Uygulama");
esit("cihaz adı: Android uygulaması", cihazOf({ kaynak: "android", isletim: null, tarayici: null, ua: "okhttp/4.12.0" }).ad, "Android · Uygulama");
esit("cihaz adı: sunucu adı yoksa tarayıcı kimliği", cihazOf({ kaynak: "web", isletim: null, tarayici: null,
  ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 Edg/124.0.0.0" }).ad, "Windows · Edge");
esit("cihaz adı: iPad (sunucuda iOS)", cihazOf({ kaynak: "web", isletim: "iOS", tarayici: "Safari",
  ua: "Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1" }).ad, "iPad · Safari");

esit("yol: ana sayfa", yolEtiketi("/"), "Ana sayfa");
esit("yol: çözülür", yolEtiketi("/gundem/%C3%A7evre-haberi"), "/gundem/çevre-haberi");
esit("yol: bozuk kodlama olduğu gibi", yolEtiketi("/a%E0%A4%A"), "/a%E0%A4%A");

const simdi = new Date("2026-12-25T12:00:00").getTime();
esit("zaman: şimdi", zamanMetni(new Date(simdi - 20_000).toISOString(), simdi), "Şimdi");
esit("zaman: dakika", zamanMetni(new Date(simdi - 5 * 60_000).toISOString(), simdi), "5 dk önce");
esit("zaman: saat", zamanMetni(new Date(simdi - 3 * 3_600_000).toISOString(), simdi), "3 sa önce");
esit("zaman: dün", zamanMetni(new Date("2026-12-24T19:51:00").toISOString(), simdi), "dün 19:51");
esit("zaman: boş", zamanMetni(null, simdi), "");

const gunler = gunlereBol([
  { zaman: new Date("2026-12-25T11:00:00").toISOString() }, { zaman: new Date("2026-12-25T09:00:00").toISOString() },
  { zaman: new Date("2026-12-24T22:00:00").toISOString() }, { zaman: new Date("2026-12-21T08:00:00").toISOString() }, { zaman: "bozuk" },
], simdi);
esit("günler: Bugün (2), Dün (1), 21 Aralık (1); bozuk atlanır", gunler.map((g) => [g.gun, g.satirlar.length]), [["Bugün", 2], ["Dün", 1], ["21 Aralık", 1]]);

const o = ozetOku({ canli: 3, bugun: 40, hesapli: 6, uygulama: 9, toplam: 120, engel: 2, oneri: 1, kayit_acik: true, son_kayit: "2026-12-25T11:59:00Z",
  ayar: { saklama_gun: 90, gecmis_saat: 168, oto_seviye: "orta", kayit_acik: true } });
esit("özet", [o.canli, o.bugun, o.engel, o.oneri, o.kayitAcik, o.ayar?.saklamaGun, o.ayar?.gecmisSaat, o.ayar?.otoSeviye], [3, 40, 2, 1, true, 90, 168, "orta"]);
esit("özet: ayar yetkisi yoksa ayar yok", ozetOku({ canli: 1 }).ayar, null);
esit("özet: platform dağılımı (67)", ozetOku({ kaynak: { web: 12, ios: 5, android: "3" } }).kaynak, { web: 12, ios: 5, android: 3 });
esit("özet: dağılım yoksa sıfır", ozetOku({ canli: 1, kaynak: "bozuk" }).kaynak, { web: 0, ios: 0, android: 0 });

const a = ayrintiOku({
  cihaz: ham, hesap: { ...ham.hesap, son_giris: "2026-12-25T08:00:00Z", kayit: "2026-01-02T00:00:00Z", eposta: "ece@ornek.com", yorum_yasagi_bitis: null },
  ziyaretler: [{ zaman: "2026-12-25T10:00:00Z", yol: "/", tur: "anasayfa", ip: "198.51.100.46", durum: 200 }, { yol: "/eksik" }],
  ipler: [{ ip: "198.51.100.46", sayi: 7, son: "2026-12-25T10:00:00Z", engelli: false }, { sayi: 1 }],
  ilgili: [{ ...ham, cihaz: "y".repeat(24), kaynak: "ios", hesap: null, neden: "ip" }, { ...ham, cihaz: "z".repeat(24), neden: "hesap" }],
  engel: { ip: { id: "b1", bitis: null, sebep: "deneme" }, hesap_kapali: false, yorum_yasagi: true }, yetki: { ip: true, hesap: false },
})!;
esit("ayrıntı: hesap", [a.hesap?.eposta, a.hesap?.sonGiris], ["ece@ornek.com", "2026-12-25T08:00:00Z"]);
esit("ayrıntı: bozuk ziyaret ve IP atlanır", [a.ziyaretler.length, a.ipler.length], [1, 1]);
esit("ayrıntı: ilişkili nedenleri", a.ilgili.map((x) => [x.kaynak, x.neden]), [["ios", "ip"], ["web", "hesap"]]);
esit("ayrıntı: engel ve yetki", [a.engel.ip?.id, a.engel.yorumYasagi, a.yetki.ip, a.yetki.hesap], ["b1", true, true, false]);
esit("ayrıntı: cihazsız yanıt", ayrintiOku({ hesap: null }), null);

esit("cihaz kimliği", ["0b9f1c2e-1a2b-4c3d-9e8f-123456789abc", "engeller", "kisa", "a/b".repeat(8), "x".repeat(65)].map(cihazKimligiMi), [true, false, false, false, false]);

console.log(`\n  ERİŞİM SINAVI: ${gecti}/${gecti + kaldi}`);
if (kaldi) process.exit(1);
