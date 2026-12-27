/**
 * Sağlayıcı ölçüm toplayıcısı sınavı (yama 280).
 *
 *   npx tsx src/saglayici/test-olcum.ts
 *
 * Veritabanı YOK: sahte yazıcı. Saat elle ilerletiliyor.
 */
export {};

process.env.SUPABASE_URL = "https://x.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJ" + "a".repeat(60);
process.env.S3_ENDPOINT = "https://x.r2.cloudflarestorage.com";
process.env.S3_BUCKET = "haber-medya";
process.env.S3_ACCESS_KEY_ID = "ak";
process.env.S3_SECRET_ACCESS_KEY = "sk";
process.env.CDN_BASE = "https://medya.example.com";
process.env.SMTP_ENABLED = "false";
process.env.LOG_LEVEL = "error";

const { OlcumToplayici, OlcumFonksiyonuYok, OLCUM_TAMPON, kalemSayisi } = await import("./olcum.js");
type Satir = import("./olcum.js").OlcumSatiri;

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}

const SAAT = 3_600_000;
let an = Date.UTC(2026, 10, 29, 12, 5, 0);
const saat = () => an;

/* ── 1) aynı saat bir kovada toplanıyor ── */
{
  const giden: Satir[][] = [];
  const o = new OlcumToplayici(async (s) => { giden.push(s.map((x) => ({ ...x }))); }, saat);
  o.kaydet("aa", { ok: true, ms: 300, oge: 4 });
  o.kaydet("aa", { ok: true, ms: 200, oge: 1 });
  o.kaydet("aa", { ok: false, ms: 1000 });
  o.kaydet("iha", { ok: true, ms: 50, oge: 0 });
  check("iki sağlayıcı, iki kova", o.bekleyen === 2, o.bekleyen);
  await o.bosalt();
  const aa = giden[0]?.find((x) => x.id === "aa");
  check("aa: 3 istek, 2 başarılı, 1 hata", aa?.istek === 3 && aa?.basarili === 2 && aa?.hata === 1, aa);
  check("aa: süre ve getirilen toplandı", aa?.sure_ms === 1500 && aa?.oge === 5, aa);
  check("saat başına yuvarlandı (UTC)", aa?.saat === "2026-11-29T12:00:00.000Z", aa?.saat);
  check("yazınca tampon boşaldı", o.bekleyen === 0);
  await o.bosalt();
  check("boş tamponda yazılmıyor", giden.length === 1, giden.length);
}

/* ── 2) saat değişince yeni kova ── */
{
  const giden: Satir[][] = [];
  an = Date.UTC(2026, 10, 29, 12, 59, 59);
  const o = new OlcumToplayici(async (s) => { giden.push(s); }, saat);
  o.kaydet("aa", { ok: true, ms: 10 });
  an += 2000;
  o.kaydet("aa", { ok: true, ms: 10 });
  await o.bosalt();
  const saatler = (giden[0] ?? []).map((x) => x.saat).sort();
  check("12:00 ve 13:00 ayrı kovalar", saatler.join() === "2026-11-29T12:00:00.000Z,2026-11-29T13:00:00.000Z", saatler);
}

/* ── 3) geçersiz kimlik ve değer ── */
{
  const giden: Satir[][] = [];
  const o = new OlcumToplayici(async (s) => { giden.push(s); }, saat);
  o.kaydet("Büyük Harf", { ok: true });
  o.kaydet("", { ok: true });
  o.kaydet("x", { ok: true });
  check("geçersiz kimlikler sayılmadı", o.bekleyen === 0, o.bekleyen);
  o.kaydet("rss-ab12", { ok: true, ms: -50, oge: Number.NaN });
  o.kaydet("rss-ab12", { ok: true, ms: Number.POSITIVE_INFINITY, oge: 2.6 });
  await o.bosalt();
  const r = giden[0]?.[0];
  check("eksi, NaN ve sonsuz sıfır; ondalık yuvarlandı", r?.sure_ms === 0 && r?.oge === 3 && r?.istek === 2, r);
}

/* ── 4) yazım hatasında geri konuyor ve yeni sayımla birleşiyor ── */
{
  const giden: Satir[][] = [];
  let bozuk = true;
  const o = new OlcumToplayici(async (s) => {
    if (bozuk) throw new Error("ağ yok");
    giden.push(s.map((x) => ({ ...x })));
  }, saat);
  o.kaydet("aa", { ok: true, ms: 100, oge: 2 });
  await o.bosalt();
  check("hata: kova tamponda kaldı", o.bekleyen === 1 && giden.length === 0);
  o.kaydet("aa", { ok: false, ms: 50 });
  bozuk = false;
  await o.bosalt();
  const r = giden[0]?.[0];
  check("sonraki yazımda eski ve yeni birlikte", r?.istek === 2 && r?.basarili === 1 && r?.hata === 1 && r?.sure_ms === 150 && r?.oge === 2, r);
}

/* ── 5) eski veritabanı: 10 dk susuyor, sonra yeniden deniyor ── */
{
  let deneme = 0;
  let yok = true;
  const o = new OlcumToplayici(async () => {
    deneme++;
    if (yok) throw new OlcumFonksiyonuYok();
  }, saat);
  o.kaydet("aa", { ok: true });
  await o.bosalt();
  await o.bosalt();
  an += 5 * 60_000;
  await o.bosalt();
  check("fonksiyon yok: 10 dk içinde tek deneme", deneme === 1, deneme);
  yok = false;
  an += 6 * 60_000;
  await o.bosalt();
  check("10 dk sonra yeniden denendi ve yazıldı", deneme === 2 && o.bekleyen === 0, { deneme, bekleyen: o.bekleyen });
}

/* ── 6) tampon sınırı: en eski kova düşüyor ── */
{
  const o = new OlcumToplayici(async () => { throw new Error("hep kapalı"); }, saat);
  const bas = an;
  for (let i = 0; i < OLCUM_TAMPON + 3; i++) {
    an = bas + i * SAAT;
    o.kaydet("aa", { ok: true });
  }
  check(`tampon ${OLCUM_TAMPON} kovada duruyor`, o.bekleyen === OLCUM_TAMPON, o.bekleyen);
  an = bas + (OLCUM_TAMPON + 3) * SAAT;
}

/* ── 7) aynı anda iki boşaltma tek yazım; durdur kalanı yazıyor ── */
{
  let yazim = 0;
  let serbest: () => void = () => {};
  const o = new OlcumToplayici(async () => {
    yazim++;
    await new Promise<void>((r) => { serbest = r; });
  }, saat);
  o.kaydet("aa", { ok: true });
  const a = o.bosalt();
  const b = o.bosalt();
  serbest();
  await Promise.all([a, b]);
  check("eşzamanlı boşaltmada tek yazım", yazim === 1, yazim);

  const giden: Satir[][] = [];
  const o2 = new OlcumToplayici(async (s) => { giden.push(s); }, saat);
  o2.baslat(10_000_000);
  o2.kaydet("tcmb", { ok: true, oge: 20 });
  await o2.durdur();
  check("durdur: kalan kova yazıldı", giden.length === 1 && giden[0][0]?.oge === 20, giden);
}

/* ── 8) kaydet hiç hata atmıyor ── */
{
  const o = new OlcumToplayici(async () => {}, () => { throw new Error("saat bozuk"); });
  let atti = false;
  try { o.kaydet("aa", { ok: true }); } catch { atti = true; }
  check("saat bozuk olsa da kaydet hata atmadı", !atti && o.bekleyen === 0);
}

/* ── 9) piyasa kalem sayısı ── */
check("dizi", kalemSayisi([1, 2, 3]) === 3);
check("{ data: [...] }", kalemSayisi({ data: [1, 2] }) === 2);
check("içinde dizi olan nesne", kalemSayisi({ guncellendi: "x", kurlar: [1, 2, 3, 4] }) === 4);
check("düz nesne bir kalem", kalemSayisi({ usd: 1 }) === 1);
check("boş", kalemSayisi(null) === 0 && kalemSayisi(undefined) === 0);

console.log(`\n${"=".repeat(40)}\nGEÇTİ: ${pass}   KALDI: ${fail}\n`);
if (fail > 0) process.exit(1);
