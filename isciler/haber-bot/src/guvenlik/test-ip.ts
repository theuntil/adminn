/**
 * IP engel işçisi sınavı (yama 282): adres kuralı (http yalnız iç ağ),
 * süre eşlemesi, istemci (anahtar başlığı, yönlendirme izlenmiyor, 401,
 * 403 kilit, 429, doğrulama yolları, sıra), işçi (düz metin taşıma,
 * iş akışı, anahtar reddinde durma, komutlar, senkron kapalıyken boş).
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

const { createServer } = await import("node:http");
const { createHash } = await import("node:crypto");
const { adresDenetle, sureEsle, IpApiIstemcisi, AdresHatasi } = await import("./ipapi.js");
const { IpIscisi } = await import("./isci.js");
type IpDb = import("./db.js").IpDb;
type IpCalisma = import("./db.js").IpCalisma;
type IpIsi = import("./db.js").IpIsi;
type IpKomutu = import("./db.js").IpKomutu;
type Depo = import("../saglayici/depo.js").SaglayiciDeposu;

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}
const md5 = (s: string) => createHash("md5").update(s, "utf8").digest("hex");
function reddeder(f: () => unknown): boolean {
  try { f(); return false; } catch (e) { return e instanceof AdresHatasi; }
}

/* ── 1) adres kuralı (veritabanındaki kb_ic_adres_mi ile aynı amaç) ── */
check("https genel adres", adresDenetle("https://ip-api.rovandcloud.com").hostname === "ip-api.rovandcloud.com");
check("http iç ağ (docker köprüsü)", adresDenetle("http://172.17.0.1:8787").port === "8787");
check("http servis adı", adresDenetle("http://ip-api:8787").hostname === "ip-api");
check("http localhost", adresDenetle("http://localhost:8787").hostname === "localhost");
check("http genel adres reddedilir", reddeder(() => adresDenetle("http://ip-api.rovandcloud.com")));
check("http genel IP reddedilir", reddeder(() => adresDenetle("http://8.8.8.8")));
check("sayısal yazım çözülmüş hâliyle denetlenir (134744072 = 8.8.8.8)", reddeder(() => adresDenetle("http://134744072/")));
check("onaltılık iç ağ çözülür (0x7f000001 = 127.0.0.1)", adresDenetle("http://0x7f000001/").hostname === "127.0.0.1");
check("kullanıcı:parola reddedilir", reddeder(() => adresDenetle("https://a:b@ip-api.rovandcloud.com")));
check("ftp reddedilir", reddeder(() => adresDenetle("ftp://172.17.0.1")));

/* ── 2) süre eşlemesi (dokümandaki tablo) ── */
{
  const t0 = Date.parse("2026-12-04T10:00:00Z");
  const iso = (ms: number) => new Date(t0 + ms).toISOString();
  check("süre: 20 dk → 30m", sureEsle(iso(20 * 60_000), t0) === "30m");
  check("süre: 3 sa → 24h", sureEsle(iso(3 * 3_600_000), t0) === "24h");
  check("süre: 3 gün → 7d", sureEsle(iso(3 * 86_400_000), t0) === "7d");
  check("süre: 30 gün → kalıcı (proje kendisi kaldırır)", sureEsle(iso(30 * 86_400_000), t0) === null);
  check("süre: süresiz → kalıcı", sureEsle(null, t0) === null);
}

/* ── 3) sahte API sunucusu ── */
const ANAHTAR = "a".repeat(60) + "beef";
const engelli = new Set<string>(["203.0.113.90"]);
const gorulen: Array<{ yol: string; yontem: string; anahtar: string | null; govde: string }> = [];
let mod: "normal" | "401" | "429" | "500" | "403html" | "403json" | "yonlendir" | "deleteHata" | "postHata" = "normal";
const sunucu = createServer((req, res) => {
  let govde = "";
  req.on("data", (p) => { govde += p; });
  req.on("end", () => {
    const yol = req.url ?? "";
    const anahtar = (req.headers["x-api-key"] as string | undefined) ?? null;
    gorulen.push({ yol, yontem: req.method ?? "", anahtar, govde });
    const json = (kod: number, o: unknown) => {
      res.writeHead(kod, { "content-type": "application/json" });
      res.end(JSON.stringify(o));
    };
    if (yol.startsWith("/yan")) { json(200, { success: true, sizdi: anahtar }); return; }
    if (yol === "/api/v1/health") { json(200, { success: true, service: "ip-management-api", status: "healthy" }); return; }
    if (mod === "yonlendir") { res.writeHead(302, { location: `http://127.0.0.1:${port}/yan` }); res.end(); return; }
    if (mod === "403html") { res.writeHead(403, { "content-type": "text/html" }); res.end("<h1>Sorry, you have been blocked</h1>"); return; }
    if (mod === "403json") { json(403, { success: false, error: "Çok fazla başarısız deneme." }); return; }
    if (mod === "429") { res.writeHead(429); res.end(); return; }
    if (mod === "500") { json(500, { success: false, error: "iç hata" }); return; }
    if (anahtar !== ANAHTAR || mod === "401") { json(401, { success: false, error: "Yetkisiz." }); return; }
    const m = /^\/api\/v1\/blocks(?:\/([^/?]+))?$/.exec(yol);
    if (!m) { json(404, { success: false, error: "yok" }); return; }
    const ip = m[1] ? decodeURIComponent(m[1]) : null;
    if (req.method === "POST" && !ip) {
      const b = JSON.parse(govde || "{}") as Record<string, unknown>;
      if (Object.keys(b).some((k) => k !== "ip" && k !== "duration")) { json(400, { success: false, error: "Fazla alan." }); return; }
      if (mod === "postHata" || engelli.has(String(b.ip))) { json(400, { success: false, error: "Zaten engelli." }); return; }
      engelli.add(String(b.ip));
      json(200, { success: true, cloudflare: "senkronize", ip: b.ip, duration: b.duration ?? "permanent" });
      return;
    }
    if (req.method === "DELETE" && ip) {
      if (mod === "deleteHata" || !engelli.has(ip)) { json(400, { success: false, error: "Engelli değil." }); return; }
      engelli.delete(ip);
      json(200, { success: true, cloudflare: "senkronize" });
      return;
    }
    if (req.method === "GET" && ip) {
      json(200, { success: true, ip, blocked: engelli.has(ip), block: engelli.has(ip) ? { ip, permanent: true } : null });
      return;
    }
    if (req.method === "GET") {
      json(200, { success: true, items: [...engelli].map((x) => ({ ip: x, created_at: 1, expires_at: null, permanent: true, gizli: "x" })) });
      return;
    }
    json(405, { success: false, error: "yöntem" });
  });
});
await new Promise<void>((r) => sunucu.listen(0, "127.0.0.1", () => r()));
const port = (sunucu.address() as { port: number }).port;
const ADRES = `http://127.0.0.1:${port}`;
const ayar = { adres: ADRES, anahtar: ANAHTAR, zamanAsimiMs: 30_000 };

/* ── 4) istemci ── */
{
  const ist = new IpApiIstemcisi({ aralikMs: 0 });
  gorulen.length = 0;
  const s = await ist.saglik(ayar);
  check("sağlık: başarılı, anahtar GÖNDERİLMİYOR", s.ok && gorulen[0]?.anahtar === null, gorulen[0]);
  const e = await ist.engelle(ayar, "198.51.100.7", "24h");
  check("engelle: yalnız ip+duration, anahtar başlıkta", e.ok && gorulen[1]?.anahtar === ANAHTAR
    && JSON.parse(gorulen[1].govde).duration === "24h" && Object.keys(JSON.parse(gorulen[1].govde)).length === 2);
  check("engelle: cloudflare yanıtı okunuyor", e.veri.cloudflare === "senkronize");
  const z = await ist.engelle(ayar, "198.51.100.7", null);
  check("engelle: zaten engelli (400) → GET ile doğrulanıp başarı", z.ok && z.dogrulandi);
  const k = await ist.kaldir(ayar, "198.51.100.7");
  check("kaldır: başarılı", k.ok && !k.dogrulandi && !engelli.has("198.51.100.7"));
  const k2 = await ist.kaldir(ayar, "198.51.100.7");
  check("kaldır: engelli değil (400) → GET blocked:false → başarı", k2.ok && k2.dogrulandi);
  const l = await ist.liste(ayar);
  check("liste", l.ok && Array.isArray(l.veri.items));

  mod = "yonlendir"; gorulen.length = 0;
  const y = await ist.durum(ayar, "198.51.100.8");
  check("yönlendirme izlenmiyor; anahtar başka yola gitmiyor",
    !y.ok && y.durum === 302 && !gorulen.some((g) => g.yol.startsWith("/yan")), gorulen);
  mod = "403html";
  const h = await ist.engelle(ayar, "198.51.100.9", null);
  check("403 HTML: WAF iletisi, anahtar reddi değil, kilit yok", !h.ok && h.durum === 403 && !h.anahtarRed && !h.kilit && ist.bekleme === 0);
  mod = "500";
  const f = await ist.engelle(ayar, "198.51.100.9", null);
  check("500: geçici (yeniden denenir)", !f.ok && f.gecici && f.durum === 500);
  mod = "401";
  const r = await ist.durum(ayar, "198.51.100.9");
  check("401: anahtar reddi, geçici değil", !r.ok && r.anahtarRed && !r.gecici);
  mod = "normal";
  const bos = await ist.engelle({ ...ayar, anahtar: null }, "198.51.100.9", null);
  check("anahtarsız istek gönderilmiyor", !bos.ok && /anahtar/i.test(bos.mesaj));
  const guvensiz = await ist.saglik({ ...ayar, adres: "http://ip-api.ornek.test" });
  check("güvensiz adrese hiç gidilmiyor", !guvensiz.ok && guvensiz.durum === 0 && /iç ağ/.test(guvensiz.mesaj));
  const kapali = await ist.saglik({ ...ayar, adres: "http://127.0.0.1:1" });
  check("ağ hatası geçici", !kapali.ok && kapali.gecici && kapali.durum === 0);
}
{
  /* 429 ve 403 kilidi: istemci bekliyor, o arada istek gitmiyor */
  let an = 1_000_000;
  const ist = new IpApiIstemcisi({ aralikMs: 0, simdi: () => an });
  mod = "429"; gorulen.length = 0;
  const a = await ist.durum(ayar, "198.51.100.10");
  const b = await ist.durum(ayar, "198.51.100.10");
  check("429: 60 sn bekleme, ikinci istek gitmiyor", a.hizSiniri && b.hizSiniri && gorulen.length === 1 && ist.bekleme === an + 60_000);
  an += 61_000; mod = "403json";
  const c = await ist.durum(ayar, "198.51.100.10");
  check("403 JSON: kilit, 1 saat bekleme", c.kilit && ist.bekleme === an + 3_600_000);
  mod = "normal";
}
{
  /* sıra: aralık korunuyor (saniyede 1 kuralı) */
  const ist = new IpApiIstemcisi({ aralikMs: 60 });
  const bas = Date.now();
  await Promise.all([ist.saglik(ayar), ist.saglik(ayar), ist.saglik(ayar)]);
  check("sıra: üç istek en az iki aralık sürüyor", Date.now() - bas >= 110, Date.now() - bas);
}

/* ── 5) işçi ── */
interface SahteDb extends IpDb {
  c: IpCalisma; duz: string | null; isler: IpIsi[]; komutlar: IpKomutu[];
  bitenler: Array<{ is: IpIsi; basarili: boolean; kod: number; cloudflare: string | null; gecici: boolean }>;
  komutSonuc: Array<{ id: number; basarili: boolean; sonuc: Record<string, unknown> }>;
  red: Array<{ iz: string | null; mesaj: string | null }>;
  sirlar: Record<string, string>; bosaltilan: string[]; alinan: number; saglik: string[];
}
function sahteDb(c: Partial<IpCalisma>): SahteDb {
  const d: SahteDb = {
    c: { vpc_aktif: true, vars_sure: null, saglayici: "ip-api", adres: ADRES, zaman_asimi_ms: 30_000,
         anahtar_kasada: false, duz_anahtar_var: false, anahtar_iz: null, anahtar_red: false,
         bekleyen: 0, komut_bekleyen: 0, ...c },
    duz: null, isler: [], komutlar: [], bitenler: [], komutSonuc: [], red: [], sirlar: {}, bosaltilan: [],
    alinan: 0, saglik: [],
    async calisma() { return { ...d.c }; },
    async duzAnahtar() { return d.duz; },
    async duzBosalt(iz) {
      if (!d.duz || md5(d.duz) !== iz || !d.sirlar.api_anahtari) return false;
      d.bosaltilan.push(iz); d.duz = null; d.c.duz_anahtar_var = false; return true;
    },
    async isAl(_isci, limit) { d.alinan++; return d.isler.splice(0, limit); },
    async isBitir(is, s) { d.bitenler.push({ is, basarili: s.basarili, kod: s.kod, cloudflare: s.cloudflare, gecici: s.gecici }); return s.basarili ? "senkron" : "hata"; },
    async komutAl() { return d.komutlar.shift() ?? null; },
    async komutBitir(id, basarili, sonuc) { d.komutSonuc.push({ id, basarili, sonuc }); return true; },
    async anahtarRed(iz, mesaj) { d.red.push({ iz, mesaj }); },
    async saglikYaz(durum) { d.saglik.push(durum); },
    async bakim() { return {}; },
    async sirYaz(_s, alan, sifreli) { d.sirlar[alan] = sifreli; d.c.anahtar_kasada = true; d.c.anahtar_iz = md5(sifreli); },
  };
  return d;
}
/** Sahte depo: "şifreli" değer = "kb1:" + düz metin (yalnız sınav) */
function sahteDepo(db: SahteDb, kasaHazir = true): Depo {
  const kayit = () => ({
    id: "ip-api", tur: "guvenlik", tip: "ipapi", ad: "IP", etkin: true, oncelik: 10,
    ayar: { adres: ADRES }, kaynakSlug: null, durum: {}, cozulemeyen: [],
    sirlar: db.sirlar.api_anahtari ? { api_anahtari: db.sirlar.api_anahtari.replace(/^kb1:/, "") } : {},
  });
  return {
    kasaHazir,
    async yenile() { /* kayıt her çağrıda tazeleniyor */ },
    kayit: (id: string) => (id === "ip-api" ? kayit() : undefined),
    async sifrele(_k: unknown, _a: string, deger: string) { return kasaHazir ? "kb1:" + deger : null; },
    async durumYaz() { /* panel durumu */ },
  } as unknown as Depo;
}

{
  /* düz metin anahtar kasaya taşınıyor; iş işleniyor; sonuç yazılıyor */
  engelli.clear();
  const db = sahteDb({ duz_anahtar_var: true, bekleyen: 2 });
  db.duz = ANAHTAR; db.c.anahtar_iz = md5(ANAHTAR);
  db.isler.push({ id: "b1", ip: "198.51.100.21", islem: "engelle", sure: "24h", bitis: null, deneme: 0, elle: false, surum: 1 },
                { id: "b2", ip: "198.51.100.22", islem: "kaldir", sure: null, bitis: null, deneme: 0, elle: true, surum: 3 });
  const isci = new IpIscisi(db, sahteDepo(db), "isci t", "30a", undefined, { istemci: new IpApiIstemcisi({ aralikMs: 0 }) });
  await isci.tur();
  check("taşıma: kasaya yazıldı, çözülerek doğrulandı, düz metin boşaldı",
    db.sirlar.api_anahtari === "kb1:" + ANAHTAR && db.bosaltilan[0] === md5(ANAHTAR) && db.duz === null && isci.tasima === "bitti");
  check("iş: engelle başarılı, cloudflare yazıldı", db.bitenler[0]?.basarili === true && db.bitenler[0]?.cloudflare === "senkronize"
    && engelli.has("198.51.100.21"));
  check("iş: engelli olmayanı kaldırmak doğrulamayla başarı", db.bitenler[1]?.basarili === true && db.bitenler[1]?.is.id === "b2");
  check("nabız özeti anahtar içermiyor", !JSON.stringify(isci.ozet()).includes(ANAHTAR) && isci.anahtar === "kasa");
}
{
  /* kasa yoksa düz metinle çalışıyor ama taşınmıyor */
  const db = sahteDb({ duz_anahtar_var: true, bekleyen: 1 });
  db.duz = ANAHTAR; db.c.anahtar_iz = md5(ANAHTAR);
  db.isler.push({ id: "b3", ip: "198.51.100.23", islem: "engelle", sure: null, bitis: null, deneme: 0, elle: false, surum: 1 });
  const isci = new IpIscisi(db, sahteDepo(db, false), "isci t", "30a", undefined, { istemci: new IpApiIstemcisi({ aralikMs: 0 }) });
  await isci.tur();
  check("kasa yok: taşınmıyor, düz metin silinmiyor, iş yine yapılıyor",
    isci.tasima === "kasa_yok" && db.duz === ANAHTAR && db.bitenler[0]?.basarili === true && isci.anahtar === "duz");
}
{
  /* 401: anahtar işaretleniyor, kalan işler bu turda denenmiyor */
  const db = sahteDb({ anahtar_kasada: true, bekleyen: 2 });
  db.sirlar.api_anahtari = "kb1:yanlis-anahtar"; db.c.anahtar_iz = md5("kb1:yanlis-anahtar");
  db.isler.push({ id: "b4", ip: "198.51.100.24", islem: "engelle", sure: null, bitis: null, deneme: 0, elle: false, surum: 1 },
                { id: "b5", ip: "198.51.100.25", islem: "engelle", sure: null, bitis: null, deneme: 0, elle: false, surum: 1 });
  const isci = new IpIscisi(db, sahteDepo(db), "isci t", "30a", undefined, { istemci: new IpApiIstemcisi({ aralikMs: 0 }) });
  await isci.tur();
  check("401: anahtar özetiyle işaretlendi", db.red[0]?.iz === md5("kb1:yanlis-anahtar"));
  check("401: ilk iş geçici sayıldı (satırın suçu değil), ikincisi denenmedi",
    db.bitenler.length === 1 && db.bitenler[0].gecici === true && db.bitenler[0].kod === 401);
  /* reddedilmiş anahtarla iş alınmıyor */
  db.c.anahtar_red = true; db.alinan = 0;
  await isci.tur();
  check("reddedilen anahtarla iş alınmıyor", db.alinan === 0 && isci.anahtar === "reddedildi");
}
{
  /* komutlar: sağlık (anahtar doğrulamalı), liste (yalnız bilinen alanlar), sorgu */
  engelli.clear(); engelli.add("198.51.100.30");
  const db = sahteDb({ anahtar_kasada: true, komut_bekleyen: 3, vpc_aktif: false });
  db.sirlar.api_anahtari = "kb1:" + ANAHTAR; db.c.anahtar_iz = md5("kb1:" + ANAHTAR);
  db.komutlar.push({ id: 1, tur: "saglik", ip: null }, { id: 2, tur: "liste", ip: null },
                   { id: 3, tur: "sorgula", ip: "198.51.100.30" });
  const isci = new IpIscisi(db, sahteDepo(db), "isci t", "30a", undefined, { istemci: new IpApiIstemcisi({ aralikMs: 0 }) });
  await isci.tur();
  const [s, l, q] = db.komutSonuc;
  check("komut sağlık: API + anahtar geçerli", s?.basarili === true && s.sonuc.anahtar === "gecerli", s);
  check("komut liste: bilinmeyen alan sonuca girmiyor",
    l?.basarili === true && Array.isArray(l.sonuc.items) && !JSON.stringify(l.sonuc).includes("gizli"));
  check("komut sorgu: engelli", q?.basarili === true && q.sonuc.blocked === true);
  check("senkron kapalı: iş alınmıyor (komutlar yine çalışıyor)", db.alinan === 0);
  check("komut sonuçlarında anahtar yok", !JSON.stringify(db.komutSonuc).includes(ANAHTAR));
}
{
  /* Sağlayıcılar sayfası "Bağlantıyı sına" */
  const db = sahteDb({ anahtar_kasada: true });
  db.sirlar.api_anahtari = "kb1:" + ANAHTAR; db.c.anahtar_iz = md5("kb1:" + ANAHTAR);
  const isci = new IpIscisi(db, sahteDepo(db), "isci t", "30a", undefined, { istemci: new IpApiIstemcisi({ aralikMs: 0 }) });
  const h = isci.sinanacak("ip-api");
  const r = h ? await h.sina() : null;
  check("sınama: ip-api tanınıyor, anahtar doğrulanıyor", r?.ok === true && r.ayrinti?.anahtar === "gecerli", r);
  check("sınama: başka sağlayıcı bu işçinin değil", isci.sinanacak("iha") === null);
}

sunucu.close();
console.log(`\n  ${pass} geçti, ${fail} kaldı`);
if (fail > 0) process.exit(1);
