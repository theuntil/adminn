/**
 * Sosyal medya gömüleri — panel (45): tsx src/lib/test-gomu.ts
 * Doğrulayıcı sitenin `lib/gomu.ts`'i ve sunucudaki `gomu_gecerli` ile AYNI kararı vermeli.
 */
import {
  GOMU_EN_FAZLA, GOMU_METNI, cozumOku, gomuAcEtiketi, gomuAdresi, gomuAnahtari, gomuEkle, gomuGecerli,
  gomuGorunenKimlik, gomuKaldir, gomuTasi, gomuTurAdi, gomuYuku, gomulerAyni, gomuleriOku, hesapAdi, type Gomu,
  cerceveAdresi, onizlemeOlcusu, onizlemeTuru, ytKapak,
} from "./gomu";

let ok = 0, hata = 0;
function esit(ad: string, gercek: unknown, beklenen: unknown): void {
  const a = JSON.stringify(gercek), b = JSON.stringify(beklenen);
  if (a === b) { ok++; return; }
  hata++;
  console.error(`  ✗ ${ad}\n      beklenen ${b}\n      gelen    ${a}`);
}

const ig: Gomu = { platform: "instagram", tur: "gonderi", kimlik: "C8xYz12AbCd" };
const reel: Gomu = { platform: "instagram", tur: "reel", kimlik: "DAbc_12-xyZ" };
const igH: Gomu = { platform: "instagram", tur: "hesap", kimlik: "kuzeybati.haber" };
const xG: Gomu = { platform: "x", tur: "gonderi", kimlik: "1856123456789012345" };
const xH: Gomu = { platform: "x", tur: "hesap", kimlik: "KuzeybatiHaber" };
const yt: Gomu = { platform: "youtube", tur: "video", kimlik: "dQw4w9WgXcQ" };
const kisa: Gomu = { platform: "youtube", tur: "kisa", kimlik: "dQw4w9WgXcQ" };
const ytH: Gomu = { platform: "youtube", tur: "hesap", kimlik: "@KuzeybatıHaber" };

/* ── doğrulayıcı: geçerli öğeler (sitedekiyle aynı) ── */
for (const g of [ig, reel, igH, xG, xH, yt, kisa, ytH,
  { platform: "youtube", tur: "hesap", kimlik: "UC1234567890abcdefghijAB" },
  { platform: "youtube", tur: "hesap", kimlik: "c/KuzeybatiHaber" },
  { platform: "youtube", tur: "hesap", kimlik: "user/kuzeybati" }] as Gomu[]) {
  esit(`geçerli ${g.platform}/${g.tur}/${g.kimlik}`, gomuGecerli(g), g);
}
esit("fazla alan atılır (html, betik)", gomuGecerli({ ...ig, html: "<script>x</script>", adres: "javascript:1" }), ig);
esit("ig hesap küçük harfe", gomuGecerli({ platform: "instagram", tur: "hesap", kimlik: "KuzeyBati.Haber" }), igH);

/* ── bozuk öğeler ── */
const bozuk: unknown[] = [
  null, "x", 5, [], {},
  { platform: "tiktok", tur: "gonderi", kimlik: "123" },
  { platform: "x", tur: "gonderi", kimlik: "0123" },
  { platform: "x", tur: "gonderi", kimlik: "12a" },
  { platform: "x", tur: "gonderi", kimlik: "12345678901234567890" },
  { platform: "x", tur: "hesap", kimlik: "bu_ad_cok_uzun_kullanici" },
  { platform: "x", tur: "hesap", kimlik: "status" },
  { platform: "x", tur: "video", kimlik: "123" },
  { platform: "youtube", tur: "video", kimlik: "kisa" },
  { platform: "youtube", tur: "video", kimlik: "dQw4w9WgXcQ\"" },
  { platform: "youtube", tur: "hesap", kimlik: "@a" },
  { platform: "youtube", tur: "hesap", kimlik: "@a/b<script>" },
  { platform: "youtube", tur: "hesap", kimlik: "javascript:alert(1)" },
  { platform: "instagram", tur: "gonderi", kimlik: "abc" },
  { platform: "instagram", tur: "gonderi", kimlik: "C8xYz12AbCd/../x" },
  { platform: "instagram", tur: "hesap", kimlik: ".gizli" },
  { platform: "instagram", tur: "hesap", kimlik: "a..b" },
  { platform: "instagram", tur: "hesap", kimlik: "ad-soyad" },
  { platform: "instagram", tur: "hesap", kimlik: "stories" },
  { platform: "instagram", tur: "gonderi", kimlik: 123 },
];
for (const g of bozuk) esit(`bozuk ${JSON.stringify(g)}`, gomuGecerli(g), null);

/* ── okuma: bozuk atlanır, aynısı bir kez (video↔kısa, gönderi↔reel, hesapta harf), en çok 10 ── */
esit("okuma süzer", gomuleriOku([ig, { platform: "x" }, yt, kisa, { platform: "x", tur: "hesap", kimlik: "kuzeybatihaber" }, xH]),
  [ig, yt, { platform: "x", tur: "hesap", kimlik: "kuzeybatihaber" }]);
esit("gönderi↔reel aynı", gomuleriOku([ig, { platform: "instagram", tur: "reel", kimlik: ig.kimlik }]), [ig]);
esit("dizi değilse boş", [gomuleriOku(null), gomuleriOku({ 0: ig }), gomuleriOku("[]")], [[], [], []]);
esit("en çok 10", gomuleriOku(Array.from({ length: 14 }, (_, i) => ({ platform: "x", tur: "gonderi", kimlik: String(100 + i) }))).length, GOMU_EN_FAZLA);

/* ── anahtar ── */
esit("anahtar: video↔kısa", gomuAnahtari(yt) === gomuAnahtari(kisa), true);
esit("anahtar: hesap harf", gomuAnahtari(xH) === gomuAnahtari({ platform: "x", tur: "hesap", kimlik: "kuzeybatihaber" }), true);
esit("anahtar: gönderi≠hesap", gomuAnahtari(xG) === gomuAnahtari({ platform: "x", tur: "hesap", kimlik: xG.kimlik }), false);

/* ── ekle: yinelenen, sınır ── */
{
  const r1 = gomuEkle([], ig);
  esit("ekle", "liste" in r1 ? r1.liste : r1, [ig]);
  esit("yinelenen (aynı)", gomuEkle([ig], ig), { hata: "var" });
  esit("yinelenen (kısa = video)", gomuEkle([yt], kisa), { hata: "var" });
  esit("yinelenen (hesap harfi)", gomuEkle([xH], { platform: "x", tur: "hesap", kimlik: "KUZEYBATIHABER" }), { hata: "var" });
  const on = Array.from({ length: 10 }, (_, i): Gomu => ({ platform: "x", tur: "gonderi", kimlik: String(500 + i) }));
  esit("10'da durur", gomuEkle(on, ig), { hata: "enFazla" });
  esit("10'da yinelenen önce", gomuEkle(on, on[0]!), { hata: "var" });
  esit("liste değişmedi", on.length, 10);
}

/* ── sırala, kaldır ── */
esit("yukarı", gomuTasi([ig, xH, kisa], 2, -1), [ig, kisa, xH]);
esit("aşağı", gomuTasi([ig, xH, kisa], 0, 1), [xH, ig, kisa]);
esit("kenar yukarı", gomuTasi([ig, xH], 0, -1), [ig, xH]);
esit("kenar aşağı", gomuTasi([ig, xH], 1, 1), [ig, xH]);
esit("kaldır", gomuKaldir([ig, xH, kisa], 1), [ig, kisa]);
esit("kaldır (yok)", gomuKaldir([ig], 5), [ig]);

/* ── kayıt yükü: değişmediyse anahtar yok, boşsa [] ── */
esit("değişmedi: anahtar yok", gomuYuku([ig, xH], [{ ...ig }, { ...xH }]), {});
esit("boş = boş: anahtar yok", gomuYuku([], []), {});
esit("sıra değişti", gomuYuku([ig, xH], [xH, ig]), { gomuler: [xH, ig] });
esit("eklendi", gomuYuku([], [ig, xH, kisa]), { gomuler: [ig, xH, kisa] });
esit("hepsi kaldırıldı: []", gomuYuku([ig], []), { gomuler: [] });
esit("yükte yalnız üç alan", gomuYuku([], [{ ...ig, fazla: 1 } as unknown as Gomu]), { gomuler: [ig] });
esit("aynı mı", [gomulerAyni([ig], [ig]), gomulerAyni([ig], [reel]), gomulerAyni([ig, xH], [xH, ig])], [true, false, false]);

/* ── sunucu yanıtı ── */
esit("çözüm: öğe", cozumOku({ platform: "instagram", tur: "gonderi", kimlik: ig.kimlik }), { gomu: ig });
for (const h of ["bos", "adres", "platform", "bicim", "hikaye", "liste", "kisa"]) esit(`çözüm: ${h}`, cozumOku({ hata: h }), { hata: h });
esit("çözüm: bilinmeyen hata", cozumOku({ hata: "yeni" }), { hata: "sunucu" });
esit("çözüm: bozuk yanıt", [cozumOku(null), cozumOku("x"), cozumOku([]), cozumOku({ platform: "x", tur: "gonderi", kimlik: "0" })],
  [{ hata: "sunucu" }, { hata: "sunucu" }, { hata: "sunucu" }, { hata: "sunucu" }]);

/* ── metinler ve adresler ── */
esit("tür adları", [ig, reel, igH, xG, xH, yt, kisa, ytH].map(gomuTurAdi), [
  "Instagram gönderisi", "Instagram Reels", "Instagram hesabı", "X gönderisi", "X hesabı",
  "YouTube videosu", "YouTube Shorts", "YouTube kanalı"]);
esit("aç etiketleri", [gomuAcEtiketi(ig), gomuAcEtiketi(xH), gomuAcEtiketi(kisa)], ["Instagram'da aç", "X'te aç", "YouTube'da izle"]);
esit("görünen kimlik", [gomuGorunenKimlik(igH), gomuGorunenKimlik(xH), gomuGorunenKimlik(xG), gomuGorunenKimlik(kisa),
  gomuGorunenKimlik({ platform: "youtube", tur: "hesap", kimlik: "UC1234567890abcdefghijAB" })],
  ["@kuzeybati.haber", "@KuzeybatiHaber", "1856123456789012345", "dQw4w9WgXcQ", "Kanal"]);
esit("adresler", [gomuAdresi(ig), gomuAdresi(reel), gomuAdresi(igH), gomuAdresi(xG), gomuAdresi(xH), gomuAdresi(yt), gomuAdresi(kisa), gomuAdresi(ytH)], [
  "https://www.instagram.com/p/C8xYz12AbCd/", "https://www.instagram.com/reel/DAbc_12-xyZ/",
  "https://www.instagram.com/kuzeybati.haber/", "https://x.com/i/status/1856123456789012345",
  "https://x.com/KuzeybatiHaber", "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "https://www.youtube.com/shorts/dQw4w9WgXcQ", "https://www.youtube.com/@Kuzeybat%C4%B1Haber"]);
esit("görünmez karakter adı değiştiremez", hesapAdi({ platform: "youtube", tur: "hesap", kimlik: "@reba\u202Ehtiyezuk" }), "@rebahtiyezuk");
esit("hata metinleri sitedekiyle aynı", [GOMU_METNI.hikaye, GOMU_METNI.liste, GOMU_METNI.var, GOMU_METNI.enFazla, GOMU_METNI.bekleyen], [
  "Hikâyeler eklenemez (24 saatte siliniyor). Gönderi, Reels ya da video bağlantısı yapıştırın.",
  "Oynatma listesi eklenemez. Tek bir videonun bağlantısını yapıştırın.",
  "Bu paylaşım zaten ekli.", "En fazla 10 paylaşım eklenebilir.",
  "Sosyal medya bağlantısı eklenemedi. Düzeltin ya da alanı boşaltın."]);

/* ── 46: TikTok ve Facebook (sitedekiyle aynı kurallar), önizleme ── */
const tt: Gomu = { platform: "tiktok", tur: "video", kimlik: "7301234567890123456" };
const ttH: Gomu = { platform: "tiktok", tur: "hesap", kimlik: "kuzeybati.haber" };
const fbG: Gomu = { platform: "facebook", tur: "gonderi", kimlik: "KuzeybatiHaber/posts/pfbid02bwK9UHmfCk" };
const fbV: Gomu = { platform: "facebook", tur: "video", kimlik: "1234567890123" };
const fbR: Gomu = { platform: "facebook", tur: "reel", kimlik: "1234567890123" };
const fbH: Gomu = { platform: "facebook", tur: "hesap", kimlik: "KuzeybatiHaber" };
const fbP: Gomu = { platform: "facebook", tur: "hesap", kimlik: "100064000000000" };
for (const g of [tt, ttH, fbG, fbV, fbR, fbH, fbP]) esit(`geçerli ${g.platform}/${g.tur}`, gomuGecerli(g), g);
for (const x of [{ platform: "tiktok", tur: "video", kimlik: "12" }, { platform: "facebook", tur: "gonderi", kimlik: "watch/posts/1" },
  { platform: "facebook", tur: "hesap", kimlik: "groups" }, { platform: "tiktok", tur: "hesap", kimlik: "ad." }]) esit(`geçersiz ${x.kimlik}`, gomuGecerli(x), null);
esit("tür adları 46", [tt, ttH, fbG, fbV, fbR, fbH].map(gomuTurAdi), ["TikTok videosu", "TikTok hesabı", "Facebook gönderisi", "Facebook videosu", "Facebook Reels", "Facebook sayfası"]);
esit("aç etiketleri 46", [gomuAcEtiketi(tt), gomuAcEtiketi(fbG), gomuAcEtiketi(ytH)], ["TikTok'ta aç", "Facebook'ta aç", "YouTube'da aç"]);
esit("görünen kimlik 46", [gomuGorunenKimlik(ttH), gomuGorunenKimlik(fbH), gomuGorunenKimlik(fbP), gomuGorunenKimlik(fbG)],
  ["@kuzeybati.haber", "KuzeybatiHaber", "Profil 100064000000000", "KuzeybatiHaber"]);
esit("adresler 46", [gomuAdresi(tt), gomuAdresi(ttH), gomuAdresi(fbV), gomuAdresi(fbP)], ["https://www.tiktok.com/@/video/7301234567890123456",
  "https://www.tiktok.com/@kuzeybati.haber", "https://www.facebook.com/watch/?v=1234567890123", "https://www.facebook.com/profile.php?id=100064000000000"]);
esit("önizleme türleri", [ig, igH, xG, xH, yt, kisa, ytH, tt, ttH, fbG, fbR, fbH].map(onizlemeTuru),
  /* 50: Instagram gönderisi görselle ("ig"), Instagram hesabı profil kartı */
  ["ig", "hesap", "cerceve", "hesap", "youtube", "youtube", "hesap", "cerceve", "hesap", "cerceve", "cerceve", "hesap"]);
esit("önizleme çerçeveleri", [cerceveAdresi(tt), cerceveAdresi(fbR), cerceveAdresi(xG), cerceveAdresi(ttH)], [
  "https://www.tiktok.com/player/v1/7301234567890123456?description=1&music_info=1&rel=0",
  "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1234567890123&show_text=false&width=320",
  "https://platform.twitter.com/embed/Tweet.html?id=1856123456789012345&dnt=true&lang=tr", null]);
esit("önizleme ölçüsü dikey", [onizlemeOlcusu(tt), onizlemeOlcusu(kisa), onizlemeOlcusu(fbV)],
  [{ genislik: 325, yukseklik: 578 }, { genislik: 270, yukseklik: 480 }, { genislik: 560, yukseklik: 315 }]);
esit("youtube küçük resim", ytKapak("dQw4w9WgXcQ"), "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg");
esit("platform metni 46", GOMU_METNI.platform, "Yalnız Instagram, X, YouTube, TikTok ve Facebook bağlantıları eklenebilir.");

console.log(`gömü (panel): ${ok} geçti, ${hata} kaldı`);
if (hata) process.exit(1);
