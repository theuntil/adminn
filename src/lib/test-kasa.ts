/**
 * Kasa sınavı (yama 278).
 *
 *   npx tsx src/lib/test-kasa.ts
 *
 * ⚠ BİLİNEN-YANIT VEKTÖRÜ botun kopyasındaki sınavla AYNI
 *   (haber-bot/src/kasa/test-kasa.ts). Panel tarayıcıda
 *   şifreliyor, bot çözüyor; iki kopya ayrışırsa bu kırılır.
 *   Vektördeki anahtar YALNIZ SINAV İÇİN üretildi, hiçbir yerde
 *   kullanılmıyor.
 */
import {
  KasaAnahtarligi, KasaHatasi, anahtarCiftiUret, b64u, b64uCoz, baglam, ipucu,
  kimlikHesapla, postaAdresiDuzelt, postaSunucu, sifrele, sifreliKimlik, sirAlanAdi,
} from "./kasa";
import { VEKTOR } from "./kasa-vektor";

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}
async function hataKodu(f: () => Promise<unknown>): Promise<string | null> {
  try { await f(); return null; } catch (e) { return e instanceof KasaHatasi ? e.kod : `yabanci:${String(e)}`; }
}

console.log("\n=== KASA (kb1) ===");

/* base64url */
const rastgele = globalThis.crypto.getRandomValues(new Uint8Array(257));
check("base64url gidiş-dönüş", b64u(b64uCoz(b64u(rastgele))) === b64u(rastgele));
check("base64url dolgusuz", !b64u(new Uint8Array([1, 2])).includes("="));
check("base64url bozuk girdi reddedildi", await hataKodu(async () => b64uCoz("ab+c")) === "bicim");

/* anahtar çifti */
const cift = await anahtarCiftiUret();
check("özel anahtar kbk1. ile başlıyor", cift.ozel.startsWith("kbk1."));
check("açık anahtar 87 hane (65 bayt)", cift.acik.length === 87, cift.acik.length);
check("kimlik 16 hex", /^[0-9a-f]{16}$/.test(cift.kimlik));
check("kimlik açık anahtardan", (await kimlikHesapla(b64uCoz(cift.acik))) === cift.kimlik);

const kasa = await KasaAnahtarligi.yukle([cift.ozel]);
check("anahtarlık açık anahtarı özelden türetiyor", kasa.etkin.acik === cift.acik);
check("anahtarlık kimliği", kasa.etkin.kimlik === cift.kimlik);

/* şifrele / çöz */
const bag = baglam("aa", "parola", "api.aa.com.tr");
const metin = "çok-gizli Parola! 🔐 ğüşiöç";
const s1 = await sifrele(cift.acik, metin, bag);
const s2 = await sifrele(cift.acik, metin, bag);
check("biçim kb1.<kimlik>.<epk>.<iv>.<ct>",
  /^kb1\.[0-9a-f]{16}\.[A-Za-z0-9_-]{87}\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{22,}$/.test(s1), s1);
check("her şifreleme farklı (tek kullanımlık anahtar + IV)", s1 !== s2);
check("şifreli değerin kimliği", sifreliKimlik(s1) === cift.kimlik);
check("çözülüyor (UTF-8 dahil)", (await kasa.coz(s1, bag)) === metin);
check("boş metin de çözülüyor", (await kasa.coz(await sifrele(cift.acik, "", bag), bag)) === "");
check("şifreli metinde düz metin yok", !s1.includes("Parola"));

/* bağlam bağlama: başka alana/sağlayıcıya taşınan değer çözülmüyor */
check("başka alan → çözülemedi",
  await hataKodu(() => kasa.coz(s1, baglam("aa", "kullanici", "api.aa.com.tr"))) === "cozulemedi");
check("başka sağlayıcı → çözülemedi",
  await hataKodu(() => kasa.coz(s1, baglam("iha", "parola", "api.aa.com.tr"))) === "cozulemedi");
check("başka alan adı (adres değişti) → çözülemedi",
  await hataKodu(() => kasa.coz(s1, baglam("aa", "parola", "kotu.example"))) === "cozulemedi");

/* kurcalama */
const parca = s1.split(".");
const ct = b64uCoz(parca[4]); ct[0] ^= 1;
check("şifreli metin kurcalanınca çözülemedi",
  await hataKodu(() => kasa.coz([...parca.slice(0, 4), b64u(ct)].join("."), bag)) === "cozulemedi");
const iv = b64uCoz(parca[3]); iv[0] ^= 1;
check("IV kurcalanınca çözülemedi",
  await hataKodu(() => kasa.coz([...parca.slice(0, 3), b64u(iv), parca[4]].join("."), bag)) === "cozulemedi");
check("bozuk biçim reddedildi", await hataKodu(() => kasa.coz("kb1.abc", bag)) === "bicim");
check("bilinmeyen sürüm reddedildi",
  await hataKodu(() => kasa.coz(s1.replace(/^kb1/, "kb9"), bag)) === "bicim");

/* başka anahtar */
const baska = await anahtarCiftiUret();
const sBaska = await sifrele(baska.acik, metin, bag);
check("başka anahtarla yazılan → anahtar_yok", await hataKodu(() => kasa.coz(sBaska, bag)) === "anahtar_yok");

/* anahtar değişimi: yeni etkin, eskisi yalnız çözmek için */
const ikili = await KasaAnahtarligi.yukle([baska.ozel, cift.ozel]);
check("dönüşümde ilk anahtar etkin", ikili.etkin.kimlik === baska.kimlik);
check("dönüşümde eski kayıt çözülüyor", (await ikili.coz(s1, bag)) === metin);
check("dönüşümde yeni kayıt çözülüyor", (await ikili.coz(sBaska, bag)) === metin);

/* özel anahtar biçimi */
check("öneksiz özel anahtar reddedildi",
  await hataKodu(() => KasaAnahtarligi.yukle([cift.ozel.slice(5)])) === "bicim");
check("boş anahtarlık reddedildi", await hataKodu(() => KasaAnahtarligi.yukle(["", "  "])) === "anahtar_yok");
check("bozuk açık anahtarla şifreleme reddedildi",
  await hataKodu(() => sifrele(b64u(new Uint8Array(65)), "x", bag)) === "bicim");

/* bağlam ve ipucu */
check("bağlam: geçersiz sağlayıcı reddedildi", await hataKodu(async () => baglam("A A", "x", "a.b")) === "bicim");
check("bağlam: geçersiz alan adı reddedildi", await hataKodu(async () => baglam("aa", "x", "a b")) === "bicim");
check("alan adı: AA sabit", sirAlanAdi("aa", { adres: "https://kotu.example" }) === "api.aa.com.tr");
check("alan adı: mağaza verileri sabit (veritabanıyla aynı)", sirAlanAdi("googleplay", { paket: "com.ornek.haber", adres: "https://kotu.example" }) === "androidpublisher.googleapis.com" && sirAlanAdi("appstore", {}) === "itunes.apple.com");
check("alan adı: İHA öntanımı", sirAlanAdi("iha", {}) === "abonerss.iha.com.tr");
check("alan adı: MarketCore adresten", sirAlanAdi("marketcore", { adres: "https://API.Ornek.com/x" }) === "api.ornek.com");
check("alan adı: adres bozuksa '-'", sirAlanAdi("marketcore", { adres: "yok" }) === "-");
check("alan adı: CoinGecko planı", sirAlanAdi("coingecko", { plan: "pro" }) === "pro-api.coingecko.com");
check("alan adı: OpenAI sabit", sirAlanAdi("openai", { adres: "https://kotu.example" }) === "api.openai.com");
check("alan adı: Anthropic sabit", sirAlanAdi("anthropic", {}) === "api.anthropic.com");
/* yama 287: altyapı — veritabanındaki kb_saglayici_alan_adi ile aynı (S139) */
check("alan adı: Cloudflare sabit", sirAlanAdi("cloudflare", { zone_id: "x", adres: "https://kotu.example" }) === "api.cloudflare.com");
check("alan adı: FCM sabit", sirAlanAdi("fcm", { project_id: "x" }) === "oauth2.googleapis.com");
check("alan adı: VAPID sabit", sirAlanAdi("vapid", {}) === "webpush");
check("alan adı: uyumlu adresten", sirAlanAdi("uyumlu", { adres: "https://OpenRouter.ai/api/v1" }) === "openrouter.ai");
check("ipucu: kısa sır hiç hane göstermiyor", ipucu("kisa-parola") === "••••");
check("ipucu: 12+ → son 2", ipucu("orta-uzunlukta1") === "••••a1");
/* sahte anahtar çalışırken birleşiyor: sır tarayıcısı kaynakta düz değer görmesin */
check("ipucu: 20+ → son 4", ipucu(["mk", "live", "abcdefghijklmnop1234"].join("_")) === "••••1234");

/* bilinen-yanıt vektörü (panel kopyasıyla ortak) */
const vk = await KasaAnahtarligi.yukle([VEKTOR.ozel]);
check("vektör: anahtar kimliği", vk.etkin.kimlik === VEKTOR.kimlik, vk.etkin.kimlik);
check("vektör: açık anahtar", vk.etkin.acik === VEKTOR.acik);
check("vektör: çözülüyor", (await vk.coz(VEKTOR.sifreli, VEKTOR.baglam)) === VEKTOR.metin);

/* yama 317: posta adresi kurallı yazılır (çıplak sunucu adı; sır sunucu adına bağlı) */
for (const [g, s, b] of [
  ["smtp.hostinger.com", "smtp", "smtps://smtp.hostinger.com:465"], ["smtp.office365.com:587", "smtp", "smtp://smtp.office365.com:587"],
  ["SMTP.Alan.COM:465", "smtp", "smtps://smtp.alan.com:465"], ["smtps://smtp.alan.com", "smtp", "smtps://smtp.alan.com:465"],
  ["smtp://smtp.alan.com", "smtp", "smtp://smtp.alan.com:587"], ["smtps://smtp.alan.com:465/", "smtp", "smtps://smtp.alan.com:465"],
  [" imap.hostinger.com ", "imap", "imaps://imap.hostinger.com:993"], ["imap.alan.com:143", "imap", "imap://imap.alan.com:143"],
  ["https://smtp.alan.com", "smtp", "https://smtp.alan.com"], ["kullanici:parola@smtp.alan.com", "smtp", "kullanici:parola@smtp.alan.com"],
] as const) {
  check(`posta adresi: ${g} → ${b}`, postaAdresiDuzelt(g, s) === b, postaAdresiDuzelt(g, s));
}
check("posta adresi: kurallı adres veritabanı kuralına uyar", postaSunucu(postaAdresiDuzelt("smtp.hostinger.com", "smtp"), "smtp") === "smtp.hostinger.com");

console.log(`\n${"=".repeat(40)}\nGEÇTİ: ${pass}   KALDI: ${fail}\n`);
if (fail > 0) process.exit(1);
