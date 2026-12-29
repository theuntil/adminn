/* ══════════════════════════════════════════════════════════════
   ÖNEK YETKİ SINAVI       çalıştır:  npm test

   `/api/yukleme` ucunun YETKİ kararını tablo hâlinde sınıyor:
   her önek × her rol, anahtardan önek çözümü, kişiye özel
   klasör kuralı ve yol çıkma denemeleri.

   ┌─ NEDEN VAR ⚠️ ─────────────────────────────────────────────┐
   │ Kurallar iki yerde elle yazılıydı (POST'ta rol `if`leri,   │
   │ DELETE'te anahtar listesi) ve AYRIŞMIŞLARDI: `library`,    │
   │ `kapak`, `konu` ve `reklam` öneklerinin yarıda kalan       │
   │ yüklemesi HİÇ temizlenmiyordu. `r2Vazgec` 403 alıyor ama   │
   │ `fetch` 403'te hata atmadığı için kimse görmüyordu.        │
   │                                                              │
   │ Kural tek tabloya indi; bu sınav da tablonun tek doğruluk  │
   │ ölçüsü. Yeni önek eklerken buraya da satır ekle.           │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */
import { onekYazabilir, anahtarSilebilir, anahtarinOneki, engelsizDosyaAdi } from "./onek-yetki";

const UID = "11111111-1111-4111-8111-111111111111";
const BASKA = "22222222-2222-4222-8222-222222222222";
let ok = 0, top = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  top++;
  if (a === b) ok++;
  else console.log(`  ✗ ${ad}: ${JSON.stringify(a)} olmali ${JSON.stringify(b)}`);
};

/* yama 315: kurallar İZİNLERDEN — veritabanının öntanım rolleriyle (kb_yetki_tohum) */
type I = Record<string, "hepsi" | "kendi">;
const h = (l: string[]): I => Object.fromEntries(l.map((k) => [k, "hepsi" as const]));
const ROL: Record<string, I> = {
  reader: {},
  author: { "haber.yaz": "kendi", "yorum.yonet": "kendi", "istatistik.gor": "kendi" },
  editor: h(["haber.yaz", "haber.yayinla", "vitrin.yonet", "kategori.yonet", "medya.yonet", "yorum.yonet", "istatistik.gor"]),
  moderator: h(["yorum.yonet", "sikayet.yonet", "kullanici.engelle", "kullanici.gor"]),
  reklam: { "reklam.yonet": "kendi" },
  admin: h(["haber.yaz", "haber.yayinla", "vitrin.yonet", "kategori.yonet", "medya.yonet", "yorum.yonet", "sikayet.yonet",
            "kullanici.engelle", "kullanici.gor", "kullanici.yonet", "ekip.yonet", "bildirim.gonder", "bulten.yonet",
            "reklam.yonet", "posta.yonet", "istatistik.gor", "veri.disa_aktar", "denetim.gor", "ayar.yonet", "sir.yonet", "sunum.yonet"]),
};

// ── 1. YAZMA: her önek × her rol ──
const T: Array<[string, string, boolean]> = [
  // önek,    rol,        yazabilir
  ["avatar",  "reader",   false],   // yama 315: panelden yükleme panel izni ister (okur sitede yükler)
  ["avatar",  "author",   true ],
  ["avatar",  "reklam",   true ],   // yama 276: reklam hesabı kendi fotoğrafını yükler
  ["avatar",  "moderator", true ],
  ["editor",  "reader",   false],
  ["editor",  "author",   true ],
  ["editor",  "moderator", false],
  ["mail",    "author",   true ],   // yama 315: kendi kurumsal kutusunun eki (kendi klasörü)
  ["mail",    "reader",   false],
  ["library", "author",   false],
  ["library", "editor",   true ],   // yama 315: editör medya kitaplığını yönetir
  ["library", "moderator", false],
  ["kapak",   "author",   false],
  ["kapak",   "editor",   true ],   // kategori yönetimi editörde
  ["haber",   "reader",   false],
  ["haber",   "author",   true ],   // 30d: yol sunucuda (admin_medya_yolu, YAMA 284); silme tam kapsamda
  ["haber",   "moderator", false],
  ["konu",    "moderator", false],
  ["konu",    "editor",   true ],
  ["konu",    "admin",    true ],
  ["konu",    "reklam",   false],
  ["reklam",  "editor",   false],
  ["reklam",  "admin",    true ],
  ["reklam",  "reklam",   true ],
  // reklam hesabı reklam ve KENDİ fotoğrafı dışında hiçbir öneke dokunamaz
  ["library", "reklam",   false],
  ["haber",   "reklam",   false],
  ["kapak",   "reklam",   false],
  ["editor",  "reklam",   false],
  // varlik/: alan görselleri — ayarlar, kategori (kişi), ekip, kullanıcı, posta
  ["varlik",  "admin",    true ],
  ["varlik",  "editor",   true ],   // konu kişilerinin fotoğrafı (kategori.yonet)
  ["varlik",  "moderator", false],
  ["varlik",  "author",   false],
  ["varlik",  "reader",   false],
  ["varlik",  "reklam",   false],
  // 50: kişinin kendi profil kapağı (kapak/<kendi-uid>/) — panel izni olan herkes; okur panelden yükleyemez
  ["profilkapak", "reader",   false],
  ["profilkapak", "author",   true ],
  ["profilkapak", "editor",   true ],
  ["profilkapak", "moderator", true ],
  ["profilkapak", "reklam",   true ],
  ["profilkapak", "admin",    true ],
  // kategori kapağı yine kategori izni ister (yazar ve reklam hesabı yükleyemez)
  ["kapak",   "author",   false],
];
for (const [o, r, bek] of T) es(`yaz ${o}/${r}`, onekYazabilir(o as never, ROL[r]!), bek);

// ── 2. ANAHTARDAN ÖNEK ──
es("onek konu",    anahtarinOneki("konu/abc-foto.jpg"), "konu");
es("onek library", anahtarinOneki("library/abc-x.png"), "library");
es("onek kapak",   anahtarinOneki("kapak/abc-x.png"), "kapak");
es("onek varlik",  anahtarinOneki("varlik/abc-logo.png"), "varlik");
es("onek haber(news/)", anahtarinOneki("news/2026/11/15/" + UID + "/a.jpg"), "haber");
es("onek avatar",  anahtarinOneki(`avatar/${UID}/a.jpg`), "avatar");
es("onek bilinmez", anahtarinOneki("gizli/a.jpg"), null);
// 50: kapak/<uid>/ kişinin kendi kapağı; kapak/<damga>-… kategori kapağı; "profilkapak/" diye klasör yok
es("onek profilkapak (kapak/<uid>/)", anahtarinOneki(`kapak/${UID}/mxs1-kapak.jpg`), "profilkapak");
es("onek kapak (kategori, alt klasörsüz)", anahtarinOneki("kapak/mxs1-gundem.jpg"), "kapak");
es("onek kapak (uid olmayan alt klasör)", anahtarinOneki("kapak/abc/x.jpg"), "kapak");
es("onek profilkapak/ klasörü yok", anahtarinOneki(`profilkapak/${UID}/a.jpg`), null);
es("onek bos",      anahtarinOneki(""), null);

// ── 3. SİLME ──
// konu: yönetici silebilir, editör silemez  (ESKİDEN HİÇ KİMSE SİLEMİYORDU)
es("sil konu/admin",  anahtarSilebilir("konu/abc-foto.jpg", ROL.admin!, UID), true);
es("sil konu/editor", anahtarSilebilir("konu/abc-foto.jpg", ROL.editor!, UID), true);  // yama 315: izinlerden
es("sil konu/reklam", anahtarSilebilir("konu/abc-foto.jpg", ROL.reklam!, UID), false);
// varlik: yönetici siler (kullanımdaysa sunucu ayrıca reddeder), başkası silemez
es("sil varlik/admin",  anahtarSilebilir("varlik/abc-logo.png", ROL.admin!, UID), true);
es("sil varlik/editor", anahtarSilebilir("varlik/abc-logo.png", ROL.editor!, UID), true);  // yama 315: izinlerden
// library ve kapak: editör+  (ESKİDEN HİÇ KİMSE SİLEMİYORDU)
es("sil library/editor", anahtarSilebilir("library/abc-x.png", ROL.editor!, UID), true);  // yama 315: izinlerden
es("sil library/admin",  anahtarSilebilir("library/abc-x.png", ROL.admin!, UID), true);
es("sil library/author", anahtarSilebilir("library/abc-x.png", ROL.author!, UID), false);
es("sil kapak/editor",   anahtarSilebilir("kapak/abc-x.png", ROL.editor!, UID), true);  // yama 315: izinlerden
es("sil kapak/admin",    anahtarSilebilir("kapak/abc-x.png", ROL.admin!, UID), true);
// 30d: yazar haber medyası YÜKLEYEBİLİR (yolu sunucu üretir) ama haber dosyası SİLEMEZ
es("sil news/author",  anahtarSilebilir("news/2026/12/04/" + UID + "/a.jpg", ROL.author!, UID), false);
es("sil news/editor",  anahtarSilebilir("news/2026/12/04/" + UID + "/a.jpg", ROL.editor!, UID), true);  // yama 315: izinlerden
es("sil news/admin",   anahtarSilebilir("news/2026/12/04/" + UID + "/a.jpg", ROL.admin!, UID), true);
es("sil news/reklam",  anahtarSilebilir("news/2026/12/04/" + UID + "/a.jpg", ROL.reklam!, UID), false);
// kişiye özel önekler: YALNIZCA kendi klasörü
es("sil avatar kendi",  anahtarSilebilir(`avatar/${UID}/a.jpg`, ROL.reader!, UID), false);  // yama 315: izinlerden
es("sil avatar baska",  anahtarSilebilir(`avatar/${BASKA}/a.jpg`, ROL.reader!, UID), false);
es("sil avatar baska/admin", anahtarSilebilir(`avatar/${BASKA}/a.jpg`, ROL.admin!, UID), false);
es("sil editor kendi",  anahtarSilebilir(`editor/${UID}/a.jpg`, ROL.author!, UID), true);
es("sil editor baska",  anahtarSilebilir(`editor/${BASKA}/a.jpg`, ROL.author!, UID), false);
es("sil mail kendi",    anahtarSilebilir(`mail/${UID}/a.pdf`, ROL.admin!, UID), true);
es("sil mail yazar",    anahtarSilebilir(`mail/${UID}/a.pdf`, ROL.author!, UID), true);  // yama 315: izinlerden
es("sil mail baska",     anahtarSilebilir(`mail/${BASKA}/a.pdf`, ROL.admin!, UID), false);
// 50: kişinin kendi kapağı — yalnız kendi klasörü; kategori kapağını yalnız kategori izni silebilir
es("sil profilkapak kendi/author",  anahtarSilebilir(`kapak/${UID}/a.jpg`, ROL.author!, UID), true);
es("sil profilkapak baska/author",  anahtarSilebilir(`kapak/${BASKA}/a.jpg`, ROL.author!, UID), false);
es("sil profilkapak baska/admin",   anahtarSilebilir(`kapak/${BASKA}/a.jpg`, ROL.admin!, UID), false);
es("sil profilkapak kendi/reader",  anahtarSilebilir(`kapak/${UID}/a.jpg`, ROL.reader!, UID), false);
es("sil kapak(kategori)/author",    anahtarSilebilir("kapak/abc-x.png", ROL.author!, UID), false);
es("sil profilkapak yol cikma",     anahtarSilebilir(`kapak/${UID}/../abc-x.png`, ROL.author!, UID), false);
es("sil profilkapak/ sahte klasor", anahtarSilebilir(`profilkapak/${UID}/a.jpg`, ROL.author!, UID), false);
// reklam rolü: yalnızca reklam öneki
es("sil reklam/reklam", anahtarSilebilir("reklam/abc-x.png", ROL.reklam!, UID), true);
// 46: reklam görseli nötr klasörde (kg/); önek kuralı reklamınki, eski reklam/ anahtarlar da silinebilir
es("kg reklamin oneki", anahtarinOneki("kg/mxs1tiwh-a1b2c3d4e5.png"), "reklam");
es("sil kg/reklam", anahtarSilebilir("kg/mxs1tiwh-a1b2c3d4e5.png", ROL.reklam!, UID), true);
es("sil kg/admin", anahtarSilebilir("kg/mxs1tiwh-a1b2c3d4e5.png", ROL.admin!, UID), true);
es("sil kg/author", anahtarSilebilir("kg/mxs1tiwh-a1b2c3d4e5.png", ROL.author!, UID), false);
es("sil kg/reader", anahtarSilebilir("kg/mxs1tiwh-a1b2c3d4e5.png", ROL.reader!, UID), false);
es("sil library/reklam", anahtarSilebilir("library/abc-x.png", ROL.reklam!, UID), false);
es("sil avatar kendi/reklam", anahtarSilebilir(`avatar/${UID}/a.jpg`, ROL.reklam!, UID), true);
es("sil avatar baska/reklam", anahtarSilebilir(`avatar/${BASKA}/a.jpg`, ROL.reklam!, UID), false);
// ── 4. YOL ÇIKMA ──
es("yol cikma ..",     anahtarSilebilir(`avatar/${UID}/../../library/logo.svg`, ROL.admin!, UID), false);
es("yol cikma ters",   anahtarSilebilir("konu\\\\abc.jpg", ROL.admin!, UID), false);
es("yol cikma kok",    anahtarSilebilir("/konu/abc.jpg", ROL.admin!, UID), false);
es("yol cikma konu..", anahtarSilebilir("konu/../library/logo.svg", ROL.admin!, UID), false);
es("bos anahtar",      anahtarSilebilir("", ROL.admin!, UID), false);
es("bilinmeyen onek",  anahtarSilebilir("gizli/abc.jpg", ROL.admin!, UID), false);

/* 46: dosya adında reklam engelleyici sözcükleri kalmaz */
es("engelsiz: banner ve ölçü çıkar", engelsizDosyaAdi("yaz-kampanyasi-banner-728x90"), "yaz-kampanyasi");
es("engelsiz: reklam, ads, sponsor", engelsizDosyaAdi("reklam-ads-sponsorlu-festival"), "festival");
es("engelsiz: sözcük başı (reklamci) çıkar, içinde geçen (adana, badminton) kalır", engelsizDosyaAdi("adana-badminton-reklamci-bannerlar"), "adana-badminton");
es("engelsiz: hepsi gidince boş", engelsizDosyaAdi("ad-banner-300x250"), "");

console.log(`\n  YETKI TESTI: ${ok}/${top}`);
process.exit(ok === top ? 0 : 1);
