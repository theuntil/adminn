/**
 * E-POSTA METİNLERİNİN TEMEL (TÜRKÇE) KALIPLARI — yama 313 (Faz 4).
 *
 * Kodda yerleşik metni olmayan bir dil (ör. fr, fa) postalarını bu kalıpların
 * dil paketindeki çevirisiyle alır: veritabanında `site_metinleri`, anahtar
 * `posta.<ad>`. Kurulum dosyası bu bloğu okuyup `dil_kaynak`a "çevrilecek
 * temel metin" olarak yazar; yapay zekâ çevirisi buradan yapılır.
 *
 * ⚠ Aşağıdaki blok JSON olarak da okunuyor (kurulum üreticisi): çift tırnak,
 *   sondaki virgül yok, yorum yok. Yer tutucular {ad}, {marka}, {baslik}, {tur}.
 *   "…Adsiz" / "…Tursuz" ikizleri yer tutucusu boş kalınca kullanılır.
 */
import type { Metinler } from "./metinler.js";

/* @@KALIP_BAS@@ */
export const POSTA_KALIP_TR: Record<string, string> = {
  "merhaba": "Merhaba {ad}",
  "merhabaAdsiz": "Merhaba",
  "yoksay": "Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin.",
  "sonDakikaRozet": "SON DAKİKA",
  "gununHaberleri": "Günün haberleri",
  "sonDakika": "Son dakika",
  "sonDakikaKonu": "Son dakika: {baslik}",
  "haberYok": "Bu dönemde senin seçtiğin ölçütlere uyan haber çıkmadı.",
  "haberinTamami": "Haberin tamamını oku",
  "tumHaberler": "Tüm haberler",
  "bultenAltBilgi": "Bu bülteni {marka} aboneliğin için aldın.",
  "tercihleriDegistir": "Tercihlerini değiştir",
  "abonelikIptal": "Abonelikten çık",
  "bhKonu": "Bülten aboneliğin başladı",
  "bhBaslik": "Hoş geldin {ad}",
  "bhBaslikAdsiz": "Aboneliğin başladı",
  "bhP1": "Seçtiğin şehir ve kategorilere göre haberleri göndereceğiz.",
  "bhP2": "Gönderim saatini, sıklığını ve şehirlerini istediğin zaman değiştirebilirsin.",
  "bhDugme": "Tercihlerimi aç",
  "bhMetin": "Bülten aboneliğin başladı.\nTercihlerin:",
  "boKonu": "Bülten aboneliğini onayla",
  "boBaslik": "Son bir adım {ad}",
  "boBaslikAdsiz": "Son bir adım",
  "boP": "Günün öne çıkan haberlerini almak için aboneliğini onayla.",
  "boDugme": "Aboneliği onayla",
  "hgKonu": "{marka} ailesine hoş geldin",
  "hgBaslik": "Hoş geldin {ad}",
  "hgBaslikAdsiz": "Hoş geldin",
  "hgP": "Hesabın hazır. Artık haberleri kaydedebilir, yorum yapabilir ve şehrine göre hava durumu, namaz vakti ve nöbetçi eczane bilgisine ulaşabilirsin.",
  "hgDugme": "Siteye git",
  "edKonu": "e-posta doğrulama kodun",
  "edBaslik": "E-posta doğrulama",
  "edP": "E-posta adresini doğrulamak için aşağıdaki kodu gir.",
  "edSure": "Kod 24 saat geçerli.",
  "edZorunluDegil": "Doğrulama zorunlu değil; yapmasan da yorum yapabilir, haber kaydedebilirsin.",
  "sdKonu": "şifre değiştirme kodun",
  "sdBaslik": "Şifre değiştirme",
  "sdP": "Aşağıdaki kodu siteye gir.",
  "sdSure": "Kod 10 dakika geçerli.",
  "sdUyari": "Bu isteği sen yapmadıysan şifreni değiştirme.",
  "gkKonu": "giriş kodun",
  "gkBaslik": "Giriş kodu",
  "gkP": "Hesabına girmek için aşağıdaki kodu gir.",
  "gkSure": "Kod 10 dakika geçerli ve tek kullanımlık.",
  "gkUyari": "Bu isteği sen yapmadıysan kodu kimseyle paylaşma; hesabına kimse giremez.",
  "hdBaslik": "Haber durumu",
  "hdYayinda": "Haberin yayında",
  "hdYayinlanmadi": "Haberin yayınlanmadı",
  "hdOkP": "Gönderdiğin haber onaylandı ve yayına alındı.",
  "hdRedP": "Gönderdiğin haber bu hâliyle yayınlanmadı. Düzenleyip yeniden gönderebilirsin.",
  "hdDugme": "Haberlerime git",
  "hdAltBilgi": "Bu bildirimi editör olduğun için aldın.",
  "bdVarsayilan": "Yeni bildirimin var",
  "bdDugme": "Bildirimi aç",
  "bdAltBilgi": "Bu postayı “{tur}” bildirimlerinde e-postayı açık tuttuğun için aldın. Bildirim tercihlerinden kapatabilirsin.",
  "bdAltBilgiTursuz": "Bu postayı bildirimlerinde e-postayı açık tuttuğun için aldın. Bildirim tercihlerinden kapatabilirsin.",
  "hesapAltBilgi": "Bu e-postayı {marka} hesabın olduğu için aldın.",
  "svKonu": "{marka} · Ücretsiz üye ol",
  "svKonuMarkasiz": "Ücretsiz üye ol",
  "svSelam": "Merhaba {ad},",
  "svSelamAdsiz": "Merhaba,",
  "svGovde": "Bültenimizi okuduğun için teşekkürler. Sitemize ücretsiz üye olursan haberleri kaydedebilir, yorum yazabilir, yazar ve konu takip edebilir, bildirim tercihlerini tek yerden yönetebilirsin.",
  "svDugme": "Üye ol",
  "svAlt": "Bu daveti bülten aboneliğin nedeniyle aldın. İstemiyorsan yok sayabilirsin; aboneliğin değişmez.",
  "haberDurumYayinda": "onaylandı ve yayına alındı",
  "haberDurumRed": "onaylanmadı",
  "editorNotu": "Editör notu: {not}"
};
/* @@KALIP_SON@@ */

/**
 * Kalıbı doldur: {ad} yer tutucuları TEK GEÇİŞTE değiştirilir — konan değer yeniden taranmaz
 * (okurun adında "{marka}" yazsa marka oraya girmez). Bilinmeyen yer tutucu kalır.
 * Veritabanındaki karşılığı: public.kb_doldur (aynı kural).
 */
export function doldur(kalip: string, degerler: Record<string, string>): string {
  return kalip.replace(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (tam, ad: string) =>
    (Object.prototype.hasOwnProperty.call(degerler, ad) ? degerler[ad] ?? "" : tam));
}

/**
 * Düz kalıplardan e-posta metinleri (kodda yerleşik metni olmayan dil — fr, fa… — ve panelde
 * değiştirilen Türkçe). Eksik anahtar Türkçe temelden; "…Adsiz"/"…Tursuz"/"…Markasiz" ikizleri
 * yer tutucu boşken.
 */
export function metinlerKur(paket: Record<string, string>): Metinler {
  const k = (ad: string): string => {
    const v = paket[ad];
    return typeof v === "string" && v.trim() ? v : POSTA_KALIP_TR[ad] ?? "";
  };
  const f = (ad: string, alan: string, ikiz?: string) => (deger: string): string =>
    deger || !ikiz ? doldur(k(ad), { [alan]: deger }) : k(ikiz);
  return {
    merhaba: f("merhaba", "ad", "merhabaAdsiz"),
    yoksay: k("yoksay"),
    sonDakikaRozet: k("sonDakikaRozet"),
    gununHaberleri: k("gununHaberleri"),
    sonDakika: k("sonDakika"),
    sonDakikaKonu: f("sonDakikaKonu", "baslik"),
    haberYok: k("haberYok"),
    haberinTamami: k("haberinTamami"),
    tumHaberler: k("tumHaberler"),
    bultenAltBilgi: f("bultenAltBilgi", "marka"),
    tercihleriDegistir: k("tercihleriDegistir"),
    abonelikIptal: k("abonelikIptal"),
    bhKonu: k("bhKonu"),
    bhBaslik: f("bhBaslik", "ad", "bhBaslikAdsiz"),
    bhP1: k("bhP1"),
    bhP2: k("bhP2"),
    bhDugme: k("bhDugme"),
    bhMetin: k("bhMetin"),
    boKonu: k("boKonu"),
    boBaslik: f("boBaslik", "ad", "boBaslikAdsiz"),
    boP: k("boP"),
    boDugme: k("boDugme"),
    hgKonu: f("hgKonu", "marka"),
    hgBaslik: f("hgBaslik", "ad", "hgBaslikAdsiz"),
    hgP: k("hgP"),
    hgDugme: k("hgDugme"),
    edKonu: k("edKonu"),
    edBaslik: k("edBaslik"),
    edP: k("edP"),
    edSure: k("edSure"),
    edZorunluDegil: k("edZorunluDegil"),
    sdKonu: k("sdKonu"),
    sdBaslik: k("sdBaslik"),
    sdP: k("sdP"),
    sdSure: k("sdSure"),
    sdUyari: k("sdUyari"),
    gkKonu: k("gkKonu"),
    gkBaslik: k("gkBaslik"),
    gkP: k("gkP"),
    gkSure: k("gkSure"),
    gkUyari: k("gkUyari"),
    hdBaslik: k("hdBaslik"),
    hdYayinda: k("hdYayinda"),
    hdYayinlanmadi: k("hdYayinlanmadi"),
    hdOkP: k("hdOkP"),
    hdRedP: k("hdRedP"),
    hdDugme: k("hdDugme"),
    hdAltBilgi: k("hdAltBilgi"),
    bdVarsayilan: k("bdVarsayilan"),
    bdDugme: k("bdDugme"),
    bdAltBilgi: f("bdAltBilgi", "tur", "bdAltBilgiTursuz"),
    hesapAltBilgi: f("hesapAltBilgi", "marka"),
    svKonu: f("svKonu", "marka", "svKonuMarkasiz"),
    svSelam: f("svSelam", "ad", "svSelamAdsiz"),
    svGovde: f("svGovde", "marka"),
    svDugme: k("svDugme"),
    svAlt: k("svAlt"),
  };
}
