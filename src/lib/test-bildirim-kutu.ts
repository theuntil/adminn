/* Bildirim kutusu (yama 313): panel adres eşlemesi, zaman, rozet, yanıt okuma */
import { enYeniZaman, goreliZaman, kutuHedefi, listeyiOku, postaBildirimHedefi, sayfaAcilabilir, rozet, tercihleriOku, turRengi, turSimgesi, turSuzgecleri, yeniBildirimler } from "./bildirim-kutu";
import type { Izinler } from "./yetki";
import { rotaBul, yolYap } from "../prototip/rota";

let gec = 0;
let kal = 0;
function check(ad: string, kosul: boolean, ek?: unknown) {
  if (kosul) { gec++; console.log("  ok  ", ad); } else { kal++; console.log("  KALDI", ad, ek ?? ""); }
}

const H = "11111111-2222-4333-8444-555555555555";
/* yama 315: rol değil izin — öntanım rollerin izinleri (kb_yetki_tohum) */
const SUPER: Izinler = { "ayar.yonet": "hepsi", "haber.yaz": "hepsi", "haber.yayinla": "hepsi", "sikayet.yonet": "hepsi",
  "yorum.yonet": "hepsi", "reklam.yonet": "hepsi", "ekip.yonet": "hepsi" };
const YAZAR: Izinler = { "haber.yaz": "kendi", "yorum.yonet": "kendi", "istatistik.gor": "kendi" };
const REKLAM: Izinler = { "reklam.yonet": "kendi" };
const MODERATOR: Izinler = { "yorum.yonet": "hepsi", "sikayet.yonet": "hepsi", "kullanici.engelle": "hepsi", "kullanici.gor": "hepsi" };
const s = (o: Partial<{ tur: string; panel_yol: string | null; article_id: string | null; yol: string }>) =>
  ({ tur: "sistem", panel_yol: null, article_id: null, yol: "/hesabim?tab=bildirimler", ...o });

/* panel yolu → rota; rol açamıyorsa kutuda kalır */
check("ekip türü: onay bekleyenler", JSON.stringify(kutuHedefi(s({ tur: "haber_onay_bekliyor", panel_yol: "/onay-bekleyenler" }), SUPER))
  === JSON.stringify({ tur: "panel", rota: { page: "pending", id: null } }));
check("servis hatası: haber kaynağı sayfası", JSON.stringify(kutuHedefi(s({ tur: "saglayici_hata", panel_yol: "/servisler/kaynaklar/rss-1" }), SUPER))
  === JSON.stringify({ tur: "panel", rota: { page: "sourceDetail", id: "rss-1" } }));
check("servis hatası: diğer servis", kutuHedefi(s({ tur: "saglayici_hata", panel_yol: "/servisler/openai-1" }), SUPER).tur === "panel");
/* 37: sağlayıcı kimliği servis kartına; başka sayfada yönetilen kart oraya */
check("piyasa sağlayıcısı: Piyasalar kartı", JSON.stringify(kutuHedefi(s({ tur: "saglayici_hata", panel_yol: "/servisler/marketcore" }), SUPER))
  === JSON.stringify({ tur: "panel", rota: { page: "serviceDetail", id: "markets" } }));
check("depolama: Ayarlar › Depolama", JSON.stringify(kutuHedefi(s({ tur: "saglayici_hata", panel_yol: "/servisler/r2" }), SUPER))
  === JSON.stringify({ tur: "panel", rota: { page: "settings", id: "tab:storage" } }));
check("bilinmeyen sağlayıcı: Servisler", JSON.stringify(kutuHedefi(s({ tur: "saglayici_hata", panel_yol: "/servisler/bilinmeyen-x" }), SUPER))
  === JSON.stringify({ tur: "panel", rota: { page: "services", id: null } }));
check("kart anahtarı olduğu gibi", JSON.stringify(kutuHedefi(s({ tur: "saglayici_hata", panel_yol: "/servisler/markets" }), SUPER))
  === JSON.stringify({ tur: "panel", rota: { page: "serviceDetail", id: "markets" } }));
check("reklam hesabı reklam sayfasını açar", JSON.stringify(kutuHedefi(s({ tur: "reklam_durum", panel_yol: "/reklamlar" }), REKLAM))
  === JSON.stringify({ tur: "panel", rota: { page: "ads", id: null } }));
check("yazar şikâyet sayfasını açamaz → kutu", kutuHedefi(s({ tur: "sikayet_yeni", panel_yol: "/sikayetler" }), YAZAR).tur === "yok");
check("açık yönlendirme yok (//, boşluk, dış adres)",
  kutuHedefi(s({ panel_yol: "//kotu.example" }), SUPER).tur === "yok"
  && kutuHedefi(s({ panel_yol: "https://kotu.example/x" }), SUPER).tur === "yok"
  && kutuHedefi(s({ panel_yol: "/x y" }), SUPER).tur === "yok");
/* yazar türleri haberin panel sayfası */
check("haberine yorum → haber sayfası", JSON.stringify(kutuHedefi(s({ tur: "haber_yorum", article_id: H }), YAZAR))
  === JSON.stringify({ tur: "panel", rota: { page: "newsDetail", id: H } }));
check("bozuk kimlik → kutu", kutuHedefi(s({ tur: "haber_karar", article_id: "x' or 1=1" }), YAZAR).tur === "yok");
check("güvenlik → profil", JSON.stringify(kutuHedefi(s({ tur: "guvenlik" }), REKLAM))
  === JSON.stringify({ tur: "panel", rota: { page: "profile", id: null } }));
/* okur türleri sitede */
check("okur türü sitedeki habere", JSON.stringify(kutuHedefi(s({ tur: "yorum_yaniti", yol: "/haber/a-b#yorum-1" }), SUPER, "https://site.ornek.com/"))
  === JSON.stringify({ tur: "site", adres: "https://site.ornek.com/haber/a-b#yorum-1" }));
check("site adresi yoksa ya da yol tanınmıyorsa kutu",
  kutuHedefi(s({ tur: "yorum_yaniti", yol: "/haber/a-b" }), SUPER, null).tur === "yok"
  && kutuHedefi(s({ tur: "yorum_yaniti", yol: "javascript:alert(1)" }), SUPER, "https://site.ornek.com").tur === "yok"
  && kutuHedefi(s({ tur: "yorum_yaniti", yol: "/haber/a" }), SUPER, "http://site.ornek.com").tur === "yok");
check("izin tablosu: herkes kutuyu açar", sayfaAcilabilir(YAZAR, "kutu") && sayfaAcilabilir(REKLAM, "kutu") && sayfaAcilabilir(SUPER, "kutu")
  && sayfaAcilabilir(MODERATOR, "kutu") && !sayfaAcilabilir(REKLAM, "news") && !sayfaAcilabilir({}, "kutu"));
check("moderatör şikâyeti açar, haberi açamaz",
  kutuHedefi(s({ tur: "sikayet_yeni", panel_yol: "/sikayetler" }), MODERATOR).tur === "panel"
  && kutuHedefi(s({ tur: "haber_yorum", article_id: H }), MODERATOR).tur === "yok");
check("kutu adresi: /bildirim-kutusu ve tercihler sekmesi",
  yolYap({ page: "kutu", id: null }) === "/bildirim-kutusu" && yolYap({ page: "kutu", id: "tercihler" }) === "/bildirim-kutusu/tercihler"
  && JSON.stringify(rotaBul("/bildirim-kutusu/tercihler")) === JSON.stringify({ page: "kutu", id: "tercihler" }));
/* 51: ekip üyesi sayfası; /ekip/davet ve /ekip/<sekme> eskisi gibi */
check("ekip üyesi adresi", yolYap({ page: "teamMember", id: "284c0f05-8415-483d-8be5-adf647890d3e" }) === "/ekip/kisi/284c0f05-8415-483d-8be5-adf647890d3e"
  && JSON.stringify(rotaBul("/ekip/kisi/284c0f05-8415-483d-8be5-adf647890d3e")) === JSON.stringify({ page: "teamMember", id: "284c0f05-8415-483d-8be5-adf647890d3e" })
  && JSON.stringify(rotaBul("/ekip/davet")) === JSON.stringify({ page: "teamNew", id: null })
  && JSON.stringify(rotaBul("/ekip/roller")) === JSON.stringify({ page: "team", id: "roller" }));
/* zil: push sayfasına gitmez (kabul 4) — "notifications" rotasına giden hedef üretilmez */
const tumTurler = ["yorum_yaniti", "yorum_begeni", "haber_yorum", "haber_begeni", "yeni_takipci", "takip_haber", "haber_karar",
  "yorum_karar", "sistem", "guvenlik", "haber_onay_bekliyor", "sikayet_yeni", "davet_kabul", "saglayici_hata", "reklam_durum", "haber_inceleme",
  "olay_anahtari_red"];
/* 32 (G-06): olay anahtarı reddi Ayarlar › Güvenlik'i açar (veritabanının yazdığı panel yolu); renk kırmızı */
check("olay anahtarı uyarısı güvenlik ayarını açar", (() => {
  const h = kutuHedefi(s({ tur: "olay_anahtari_red", panel_yol: "/ayarlar/tab:security" }), SUPER);
  return h.tur === "panel" && h.rota.page === "settings" && h.rota.id === "tab:security";
})() && turRengi("olay_anahtari_red").fg === "#CB272F" && turSimgesi("olay_anahtari_red") !== turSimgesi("bilinmeyen"));
/* 32 (M-02): kaynağı değişen haber bildirimi haberi açar; renk uyarı sarısı */
check("inceleme bildirimi haberi açar", (() => { const h = kutuHedefi(s({ tur: "haber_inceleme", article_id: H, panel_yol: null }), SUPER);
  return h.tur === "panel" && h.rota.page === "newsDetail" && h.rota.id === H; })() && turRengi("haber_inceleme").bg === "#FFF1D1");
check("hiçbir bildirim push sayfasına götürmez", tumTurler.every((t) => {
  const h = kutuHedefi(s({ tur: t, article_id: H, panel_yol: null }), SUPER, "https://site.ornek.com");
  return !(h.tur === "panel" && h.rota.page === "notifications");
}));

/* zaman ve rozet */
const simdi = Date.parse("2026-12-09T12:00:00Z");
check("göreli zaman", goreliZaman("2026-12-09T11:59:40Z", simdi) === "az önce" && goreliZaman("2026-12-09T11:55:00Z", simdi) === "5 dk"
  && goreliZaman("2026-12-09T09:00:00Z", simdi) === "3 sa" && goreliZaman("2026-12-08T10:00:00Z", simdi) === "dün"
  && goreliZaman("2026-12-05T10:00:00Z", simdi) === "4 gün" && goreliZaman("bozuk", simdi) === "", goreliZaman("2026-12-08T10:00:00Z", simdi));
check("rozet", rozet(0) === "" && rozet(-3) === "" && rozet(7) === "7" && rozet(99) === "99" && rozet(140) === "99+" && rozet(Number.NaN) === "");

/* yanıt okuma */
const l = listeyiOku({ satirlar: [{ id: "a", tur: "sistem" }, null, { tur: "x" }], okunmamis: "3", sonraki: "2026-12-09T00:00:00Z" });
check("liste: bozuk satır atlanır, sayı sayıya", l.satirlar.length === 1 && l.okunmamis === 3 && l.sonraki !== null);
check("liste: boş yanıt", listeyiOku(null).satirlar.length === 0 && listeyiOku(null).okunmamis === 0);
const t = tercihleriOku({ turler: { b: { ad: "B", sira: 20 }, a: { ad: "A", sira: 10 }, c: { ad: "C", sira: 10 } }, sessiz_bas: 23, sessiz_bit: 8, push_acik: true });
check("tercihler: süzgeç sırası", JSON.stringify(turSuzgecleri(t).map((x) => x.kod)) === '["a","c","b"]' && t?.sessiz_bas === 23);
check("tercihler: bozuk yanıt", tercihleriOku({}) === null && turSuzgecleri(null).length === 0);

/* 61: anlık bildirim kartları — taban sunucu saatiyle; gruplanan bildirim güncellenince yeniden kart; posta hedefi */
{
  const z = (dk: number) => new Date(Date.UTC(2026, 11, 23, 8, dk)).toISOString();
  const l = [
    { id: "a", zaman: z(5), okundu: false }, { id: "b", zaman: z(3), okundu: true }, { id: "c", zaman: z(1), okundu: false },
  ];
  const taban = enYeniZaman(l, 0);
  check("anlık: taban en yeni zaman", taban === Date.parse(z(5)));
  check("anlık: ilk bakışta kart yok", yeniBildirimler(l, taban).length === 0);
  const sonra = [{ id: "d", zaman: z(9), okundu: false }, { id: "a", zaman: z(7), okundu: false }, { id: "e", zaman: z(8), okundu: true }, ...l.slice(1)];
  check("anlık: yeni ve güncellenen (grup), okunan değil, en yeni önce", JSON.stringify(yeniBildirimler(sonra, taban).map((x) => x.id)) === '["d","a"]');
  check("anlık: en çok sınırı", yeniBildirimler(sonra, taban, 1).length === 1 && yeniBildirimler(sonra, taban, 0).length === 0);
  check("anlık: taban geri gitmez", enYeniZaman([{ zaman: z(0) }], taban) === taban && enYeniZaman([{ zaman: "bozuk" }], 0) === 0);
  check("anlık: eski okunmamış (listeye sonradan giren) kart olmaz", yeniBildirimler([{ id: "x", zaman: z(2), okundu: false }], taban).length === 0);
  check("posta hedefi", JSON.stringify(postaBildirimHedefi("/mail/kutu:Ali@Kurum.com.tr:M1a_b-2")) === JSON.stringify({ adres: "ali@kurum.com.tr", ileti: "M1a_b-2" }));
  check("posta hedefi: biçim dışı", [null, "", "/mail/kutu:ali@kurum.com", "/mail/kutu:ali@kurum.com:x y", "/mail/hesap:ali@kurum.com:1", "//kotu.com/mail/kutu:a@b.c:1",
    "/mail/kutu:a@b@c:1", `/mail/kutu:a@b.c:${"x".repeat(65)}`].every((x) => postaBildirimHedefi(x) === null));
  check("posta: zil hedefi Mail sayfasında iletiyi açar", JSON.stringify(kutuHedefi(s({ tur: "posta_yeni", panel_yol: "/mail/kutu:ali@kurum.com:M1" }), YAZAR))
    === JSON.stringify({ tur: "panel", rota: { page: "mail", id: "kutu:ali@kurum.com:M1" } }));
  check("posta: simge", turSimgesi("posta_yeni") !== turSimgesi("bilinmeyen"));
}

console.log(`\nGEÇTİ: ${gec}   KALDI: ${kal}`);
if (kal) process.exit(1);
