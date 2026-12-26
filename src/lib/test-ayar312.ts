/* ══════════════════════════════════════════════════════════════
   YAMA 312 · AYARLAR SAYFASI: "bu sürümde sabit" kalmadı   npm test
   Her ekran anahtarı bir sütuna yazılıyor; okuma/yazma gidiş-dönüş
   aynı; IP listesi ön denetimi; desteksiz liste boş.
   ══════════════════════════════════════════════════════════════ */
import { AYAR_ALANLARI, DESTEKSIZ_AYAR, bosAyarlar, ipListede } from "../prototip/veri/alan/ortak";

let ok = 0;
let top = 0;
function check(ad: string, kosul: boolean): void {
  top++;
  if (kosul) ok++;
  else console.log(`  ✗ ${ad}`);
}

check("desteksiz ayar kalmadı", Object.keys(DESTEKSIZ_AYAR).length === 0);

const ANAHTARLAR = ["tz", "dateFmt", "timeFmt", "copyright", "gscCode", "fbPixel", "robotsIndex", "sitemap", "headFont",
  "bodyFont", "accent", "sessionHours", "loginLimit", "adminIps", "twofaRequired", "loginAlerts", "emailVerify",
  "accountDelete", "googleLogin", "appleLogin", "emailLogin", "commentReplies",
  "commentLikes", "followOn", "reportOn", "maintenanceShowMail"];
/* 35: kalkan ayarlar panelden yazılmaz (veritabanında sabit: yama 321) */
for (const k of ["magicLink", "guestComments", "shareOn", "reactionsMember"]) check(`kalktı: ${k}`, !AYAR_ALANLARI.some((x) => x[0] === k));
for (const s of ["giris_sihirli", "misafir_yorum", "paylasim_acik", "etkilesim_uyelik"]) check(`yazılmaz: ${s}`, !AYAR_ALANLARI.some((x) => x[1] === s));
const alan = (k: string) => AYAR_ALANLARI.find((x) => x[0] === k);
for (const k of ANAHTARLAR) check(`eşleme var: ${k}`, !!alan(k));
const sutunlar = AYAR_ALANLARI.map((x) => x[1]);
check("her ekran anahtarı tek", new Set(AYAR_ALANLARI.map((x) => x[0])).size === AYAR_ALANLARI.length);

/* gidiş-dönüş: ekran değeri → sütun → ekran değeri */
const b = { cdn: "https://cdn.ornek.com" } as never;
const gidisDonus = (k: string, ekran: unknown) => {
  const [, , oku, yaz] = alan(k)!;
  const s = yaz ? yaz(ekran) : ekran;
  return oku ? oku(s, b) : s;
};
for (const v of ["İstanbul (GMT+3)", "Londra (GMT+0)", "Berlin (GMT+1)"]) check(`tz ${v}`, gidisDonus("tz", v) === v);
for (const v of ["29 Kasım 2026", "29.11.2026", "2026-11-29"]) check(`tarih ${v}`, gidisDonus("dateFmt", v) === v);
for (const v of ["24 saat", "12 saat"]) check(`saat ${v}`, gidisDonus("timeFmt", v) === v);
for (const v of ["8 saat", "24 saat", "7 gün", "30 gün"]) check(`oturum ${v}`, gidisDonus("sessionHours", v) === v);
for (const v of ["3 deneme", "5 deneme", "10 deneme"]) check(`deneme ${v}`, gidisDonus("loginLimit", v) === v);
check("oturum sütuna sayı yazar", alan("sessionHours")![3]!("7 gün") === 168);
check("saat sütuna sayı yazar", alan("timeFmt")![3]!("12 saat") === 12);
check("tanınmayan ekran değeri yazılmaz", alan("tz")![3]!("Tokyo") === undefined);
/* Search Console: tam meta etiketi de, önekli değer de yalnız koda iner */
const gsc = alan("gscCode")![3]!;
check("gsc: meta etiketi", gsc('<meta name="google-site-verification" content="AbC_123-xyzXYZ" />') === "AbC_123-xyzXYZ");
check("gsc: önekli", gsc("google-site-verification=AbC_123-xyzXYZ") === "AbC_123-xyzXYZ");
check("gsc: boş → null", gsc("  ") === null);
check("pixel: yalnız rakam", alan("fbPixel")![3]!(" 1234-5678 90 ") === "1234567890");
check("renk: büyük harf, geçersiz null", alan("accent")![3]!("#9fe870") === "#9FE870" && alan("accent")![3]!("yeşil") === null);
check("ip listesi tek biçim", alan("adminIps")![3]!(" 10.0.0.0/8\n192.168.1.5 ;; ") === "10.0.0.0/8, 192.168.1.5");
check("yazı tipi boşsa Inter görünür", alan("headFont")![2]!(null, b) === "Inter");
check("sütunlar benzersiz değil ama bilinen", sutunlar.includes("yonetici_ip_listesi") && sutunlar.includes("sikayet_acik"));

/* varsayılanlar bugünkü davranış */
const v = bosAyarlar();
check("varsayılan: 2 adım zorunlu değil", v.twofaRequired === false && v.loginAlerts === false);
check("varsayılan: kalkan ayarlar nesnede yok", !("guestComments" in v) && !("reactionsMember" in v) && !("magicLink" in v) && !("shareOn" in v));
check("varsayılan: CAPTCHA/AMP yok", !("captcha" in v) && !("amp" in v));

/* IP listesi ön denetimi (veritabanı da aynı kuralı uyguluyor) */
check("ip: tek adres", ipListede("192.168.1.5", "10.0.0.0/8, 192.168.1.5"));
check("ip: blok içi", ipListede("10.20.30.40", "10.0.0.0/8"));
check("ip: blok dışı", !ipListede("11.0.0.1", "10.0.0.0/8, 192.168.1.5"));
check("ip: /24 sınırı", ipListede("203.0.113.255", "203.0.113.0/24") && !ipListede("203.0.114.0", "203.0.113.0/24"));
check("ip: IPv6 blok", ipListede("2001:db8::1", "2001:db8::/32") && !ipListede("2001:db9::1", "2001:db8::/32"));
check("ip: IPv4 eşlemeli IPv6", ipListede("::ffff:192.168.1.5", "192.168.1.5"));
check("ip: aile karışmaz", !ipListede("2001:db8::1", "0.0.0.0/0"));
check("ip: bozuk giriş", !ipListede("bozuk", "0.0.0.0/0"));

console.log(`\n  AYAR 312 SINAVI: ${ok}/${top}`);
if (ok !== top) process.exit(1);
