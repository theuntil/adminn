/**
 * Haber sağlayıcıları sınavı (yama 278).
 *
 *   npx tsx src/saglayici/test-saglayici.ts
 *
 * Ağ YOK: AA ve RSS sahte fetch ile, DNS sahte çözücüyle.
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
process.env.IHA_RSS_URL = "https://abonerss.iha.com.tr/xml/standartrss";
process.env.IHA_USER_CODE = "ortam-kod";
process.env.IHA_USER_NAME = "ortam-ad";
process.env.IHA_USER_PASSWORD = "ortam-parola";

const { RateLimiter, MemoryStore } = await import("../lib/rate-limit.js");
const { BotError } = await import("../lib/errors.js");
const { ozelIp, adresBicimi, guvenliAdres, _cozucuAyarla, kokAlan, alanIzinli } = await import("./guvenli-adres.js");
const { newsmlCoz, aaTarih } = await import("./haber/aa-newsml.js");
const { AaSaglayici, AA_ARALIK_MS } = await import("./haber/aa.js");
const { rssCoz, RssSaglayici } = await import("./haber/rss.js");
const { IhaSaglayici } = await import("./haber/iha.js");
const { SaglayiciDeposu } = await import("./depo.js");
const { KasaAnahtarligi, anahtarCiftiUret, sifrele, baglam, sirAlanAdi } = await import("../kasa/kasa.js");
const { MediaDownloader } = await import("../media/downloader.js");
type Kayit = import("./tipler.js").SaglayiciKaydi;

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}
async function hata(f: () => Promise<unknown>): Promise<{ kod: string | null; gecici: boolean | null }> {
  try { await f(); return { kod: null, gecici: null }; } catch (e) {
    return e instanceof BotError ? { kod: e.code, gecici: e.retryable } : { kod: `yabanci:${(e as Error).message}`, gecici: null };
  }
}
function kayit(p: Partial<Kayit> & Pick<Kayit, "id" | "tip">): Kayit {
  return {
    tur: p.tip === "iha" || p.tip === "aa" || p.tip === "rss" ? "haber" : "piyasa",
    ad: p.id, etkin: true, oncelik: 10, ayar: {}, kaynakSlug: null, durum: {},
    sirlar: {}, cozulemeyen: [], ...p,
  } as Kayit;
}
const kisici = () => new RateLimiter(new MemoryStore(), "sinav");
const ayarlar = { max_items_per_run: 50 } as unknown as import("../db/client.js").BotSettings;

/* ═══════════════════ güvenli adres ═══════════════════ */
console.log("\n=== GÜVENLİ ADRES ===");
for (const ip of ["10.0.0.5", "127.0.0.1", "169.254.169.254", "172.20.1.1", "192.168.1.1", "100.64.0.1", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:10.0.0.1"]) {
  check(`özel IP: ${ip}`, ozelIp(ip));
}
for (const ip of ["93.184.216.34", "8.8.8.8", "2606:4700::1111"]) check(`genel IP: ${ip}`, !ozelIp(ip));
check("biçim: ftp reddedildi", (await hata(async () => adresBicimi("ftp://ornek.com/x"))).kod === "BAD_PROTOCOL");
check("biçim: kullanıcı:parola reddedildi", (await hata(async () => adresBicimi("https://a:b@ornek.com/x"))).kod === "BAD_URL");
check("biçim: IP literal özel reddedildi", (await hata(async () => adresBicimi("http://10.0.0.1/rss"))).kod === "PRIVATE_ADDRESS");
check("biçim: localhost reddedildi", (await hata(async () => adresBicimi("http://localhost/rss"))).kod === "PRIVATE_ADDRESS");
check("biçim: tuhaf port reddedildi", (await hata(async () => adresBicimi("https://ornek.com:6379/"))).kod === "BAD_PORT");
_cozucuAyarla(async (h) => (h.startsWith("ozel.") ? [{ address: "10.9.8.7" }] : [{ address: "93.184.216.34" }]));
check("DNS: özel ağa çıkan alan reddedildi", (await hata(() => guvenliAdres("https://ozel.ornek.com/rss"))).kod === "PRIVATE_ADDRESS");
check("DNS: genel alan geçti", (await hata(() => guvenliAdres("https://haber.ornek.com/rss"))).kod === null);
check("kök alan: www.ornek.com.tr → ornek.com.tr", kokAlan("www.ornek.com.tr") === "ornek.com.tr");
check("kök alan: rss.ornek.com → ornek.com", kokAlan("rss.ornek.com") === "ornek.com");
check("alan izinli: alt alan", alanIzinli("img.cdn.ornek.com", ["ornek.com"]));
check("alan izinli: benzer ad değil", !alanIzinli("kotuornek.com", ["ornek.com"]));

/* ═══════════════════ AA NewsML ═══════════════════ */
console.log("\n=== AA NewsML 2.9 ===");
const newsml = (id: string, ek = "") => `<?xml version="1.0" encoding="UTF-8"?>
<newsMessage xmlns="http://iptc.org/std/nar/2006-10-01/" xmlns:nitf="http://iptc.org/std/NITF/2006-10-18/">
  <itemSet>
    <newsItem guid="${id}" version="1" standard="NewsML-G2" standardversion="2.9">
      <itemMeta>
        <itemClass qcode="ninat:text"/>
        <versionCreated>2026-01-15T09:40:48Z</versionCreated>
        <pubStatus qcode="stat:${ek === "iptal" ? "canceled" : "usable"}"/>
        <link rel="irel:seeAlso" residref="aa:picture:20260115:41234570"/>
        <link rel="irel:seeAlso" residref="aa:picture:20260115:41234571"/>
        <link rel="irel:seeAlso" residref="aa:video:20260115:41234580"/>
        <link rel="irel:seeAlso" residref="aa:picture:20260115:41234570"/>
      </itemMeta>
      <contentMeta>
        <urgency>1</urgency>
        <located type="cptype:city"><name xml:lang="en">Ankara-en</name><name xml:lang="tr">Ankara</name>
          <broader type="cptype:country"><name xml:lang="tr">Türkiye</name></broader></located>
        <subject qcode="aakeyword:faiz"><name xml:lang="tr">faiz</name></subject>
        <subject qcode="AAcat:EKO"><name xml:lang="tr">Ekonomi</name><name xml:lang="en">Economy</name></subject>
        <language tag="tr"/>
        <headline>Merkez Bankası faiz kararını açıkladı &amp; piyasalar yükseldi</headline>
      </contentMeta>
      <contentSet>
        <inlineXML contenttype="application/nitf+xml">
          <nitf:nitf><nitf:body><nitf:body.head><nitf:abstract>Merkez Bankası politika faizini sabit tuttu.</nitf:abstract></nitf:body.head>
          <nitf:body.content>${ek === "bos" ? "" : `<nitf:p>ANKARA (AA) - TCMB <b>politika faizini</b> yüzde 35'te sabit tuttu.</nitf:p>
          <nitf:p>Karar metninde &lt;enflasyon&gt; vurgusu öne çıktı; "a &amp;lt; b" bozulmamalı.</nitf:p>`}</nitf:body.content>
          </nitf:body></nitf:nitf>
        </inlineXML>
      </contentSet>
    </newsItem>
  </itemSet>
</newsMessage>`;
const sec = { fotograf: true, video: false, fotoBoyutu: "print", videoBoyutu: "sd", sonDakikaOncelikleri: new Set(["1"]) };
const r1 = newsmlCoz(newsml("aa:text:20260115:1"), { id: "aa:text:20260115:1", ...sec });
check("NewsML ayrıştı", r1.ok, r1);
if (r1.ok) {
  const it = r1.item;
  check("başlık (varlık bir kez çözüldü)", it.title === "Merkez Bankası faiz kararını açıkladı & piyasalar yükseldi", it.title);
  check("spot", it.summary === "Merkez Bankası politika faizini sabit tuttu.", it.summary);
  check("iki paragraf", it.body.length === 2, it.body);
  check("satır içi etiket temizlendi", it.body[0]?.type === "paragraph" && (it.body[0] as { text: string }).text === "ANKARA (AA) - TCMB politika faizini yüzde 35'te sabit tuttu.", it.body[0]);
  check("&lt; metin olarak kaldı, &amp;lt; '<' olmadı", (it.body[1] as { text: string }).text === 'Karar metninde <enflasyon> vurgusu öne çıktı; "a &lt; b" bozulmamalı.', it.body[1]);
  check("kategori AAcat'tan (tr adı)", it.kategori === "Ekonomi", it.kategori);
  check("şehir tr adı", it.sehir === "Ankara", it.sehir);
  check("ülke (located/broader) tr adı", it.ulke === "Türkiye", it.ulke);
  check("öncelik 1 → son dakika", it.sonDakika === true);
  check("zaman UTC", it.publishedAt?.toISOString() === "2026-01-15T09:40:48.000Z", it.publishedAt);
  check("fotoğraflar (tekrarsız, video kapalı)", it.media.length === 2 && it.media.every((m) => m.type === "image"), it.media);
  check("fotoğraf adresi print", it.media[0]?.url === "https://api.aa.com.tr/abone/document/aa:picture:20260115:41234570/print");
  check("medya indirilebilir işaretli", it.media.every((m) => m.sourceBytes > 0));
  check("haber kodu AA kimliği", it.haberKodu === "aa:text:20260115:1");
  check("içerik özeti 32 hane", /^[0-9a-f]{32}$/.test(it.contentHash));
}
const rv = newsmlCoz(newsml("aa:text:20260115:2"), { id: "aa:text:20260115:2", ...sec, video: true });
check("video açıkken video da alındı", rv.ok && rv.item.media.some((m) => m.type === "video" && m.url.endsWith("/sd")));
const ri = newsmlCoz(newsml("aa:text:20260115:3", "iptal"), { id: "aa:text:20260115:3", ...sec });
check("iptal edilen haber işlenmiyor", !ri.ok && ri.sebep === "iptal");
const rb = newsmlCoz(newsml("aa:text:20260115:4", "bos"), { id: "aa:text:20260115:4", ...sec });
check("metinsiz flaş başlıkla geçiyor", rb.ok && rb.item.title.startsWith("Merkez") && rb.item.body.length === 0);
/* 30q: yurt dışı haber — şehir ve ülke ayrı; şehirsiz haberde yalnız ülke */
{
  const yabanci = newsml("aa:text:20260115:5").replace(
    /<located type="cptype:city">[\s\S]*?<\/located>/,
    '<located type="cptype:city"><name xml:lang="tr">Berlin</name><broader type="cptype:country"><name xml:lang="en">Germany</name><name xml:lang="tr">Almanya</name></broader></located>');
  const ry = newsmlCoz(yabanci, { id: "aa:text:20260115:5", ...sec });
  check("yurt dışı: şehir ve ülke ayrı", ry.ok && ry.item.sehir === "Berlin" && ry.item.ulke === "Almanya", ry.ok ? [ry.item.sehir, ry.item.ulke] : ry);
  const yalnizUlke = newsml("aa:text:20260115:6").replace(
    /<located type="cptype:city">[\s\S]*?<\/located>/,
    '<located type="cptype:country"><name xml:lang="tr">KKTC</name></located>');
  const ru = newsmlCoz(yalnizUlke, { id: "aa:text:20260115:6", ...sec });
  check("şehirsiz: yalnız ülke", ru.ok && ru.item.sehir === null && ru.item.ulke === "KKTC", ru.ok ? [ru.item.sehir, ru.item.ulke] : ru);
  const rf = newsmlCoz(yabanci.replace("Almanya", "Fransa"), { id: "aa:text:20260115:5", ...sec });
  check("ülke içerik özetini değiştirmez (eski haberler yeniden yazılmaz)",
    ry.ok && rf.ok && rf.item.ulke === "Fransa" && ry.item.contentHash === rf.item.contentHash);
}
check("bozuk XML", (() => { const r = newsmlCoz("<newsMessage><itemSet>", { id: "x:y:1", ...sec }); return !r.ok; })());
check("bölgesiz tarih TR saati", aaTarih("2026-01-15T12:40:48")?.toISOString() === "2026-01-15T09:40:48.000Z");
check("+03:00 tarih", aaTarih("2026-01-15T12:40:48+03:00")?.toISOString() === "2026-01-15T09:40:48.000Z");

/* ═══════════════════ AA istemcisi + sağlayıcı ═══════════════════ */
console.log("\n=== AA SAĞLAYICI (sahte API) ===");
const istekler: Array<{ zaman: number; yol: string; yontem: string; govde: string; yetki: string | null }> = [];
let hizMetniVerildi = false;
const aaFetch: typeof fetch = async (girdi, init) => {
  const u = new URL(String(girdi));
  const yol = u.pathname.replace(/^\/abone/, "");
  const govde = typeof init?.body === "string" ? init.body : "";
  istekler.push({ zaman: Date.now(), yol, yontem: init?.method ?? "GET", govde, yetki: (init?.headers as Record<string, string>)?.Authorization ?? null });
  const json = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { "content-type": "application/json" } });
  if ((init?.headers as Record<string, string>)?.Authorization !== "Basic " + Buffer.from("aa-kul:aa-par").toString("base64")) {
    return json({ response: { success: false, code: 401 } }, 401);
  }
  if (yol === "/subscription") {
    return json({ response: { success: true, code: 200 }, data: { result: [
      { provider: 1, package: 1, type: 1, language: [1], photo_size: [], video_size: [], archive_days: 15, download_limit: 0 },
      { provider: 1, package: 1, type: 2, language: [1], photo_size: ["web"], video_size: [], archive_days: 15, download_limit: 200 },
    ], total: 2 } });
  }
  if (yol === "/search") {
    const p = new URLSearchParams(govde);
    const off = Number(p.get("offset"));
    const n = off === 0 ? 100 : 20;
    return json({ response: { success: true, code: 200 }, data: {
      result: Array.from({ length: n }, (_, i) => ({ id: `aa:text:20260115:${1000 + off + i}`, type: "text", date: "2026-01-15T09:00:00Z", title: "x" })),
      total: 120 } });
  }
  const m = yol.match(/^\/document\/(aa:text:\d+:\d+)\/newsml29$/);
  if (m) {
    if (m[1].endsWith(":1117")) return json({ response: { success: false, code: 403 } }, 403);
    if (m[1].endsWith(":1118") && !hizMetniVerildi) {
      hizMetniVerildi = true;
      return new Response("0.4 sn sonra tekrar deneyiniz", { status: 200, headers: { "content-type": "text/plain" } });
    }
    return new Response(newsml(m[1]), { status: 200, headers: { "content-type": "application/xml" } });
  }
  return json({ response: { success: false, code: 404 } }, 404);
};
const aaKayit = kayit({ id: "aa", tip: "aa", kaynakSlug: "aa", sirlar: { kullanici: "aa-kul", parola: "aa-par" },
  ayar: { dil: "1", kategoriler: "2, 3", fotograf: true, foto_boyutu: "otomatik", son_dakika_oncelikleri: "1" } });
const aa = new AaSaglayici(aaKayit, kisici(), aaFetch);
check("AA hazır", aa.eksik() === null);
const yeniler = new Set(["aa:text:20260115:1116", "aa:text:20260115:1117", "aa:text:20260115:1118"]);
const g = await aa.getir({ settings: ayarlar, varOlanlar: async (k) => new Set(k.filter((x) => !yeniler.has(x))) });
check("yalnız yeni 3 belge istendi", istekler.filter((x) => x.yol.startsWith("/document/")).length === 4, istekler.map((x) => x.yol));
check("sayfalama: iki arama (100 + 20)", istekler.filter((x) => x.yol === "/search").length === 2);
const ara = new URLSearchParams(istekler.find((x) => x.yol === "/search")!.govde);
check("arama POST ve form gövdesi", istekler.find((x) => x.yol === "/search")!.yontem === "POST");
check("filtre: tür=1, dil=1, kategori=2,3", ara.get("filter_type") === "1" && ara.get("filter_language") === "1" && ara.get("filter_category") === "2,3", Object.fromEntries(ara));
check("tarih UTC Z biçimi", /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(ara.get("start_date") ?? ""));
check("her istekte Basic", istekler.every((x) => x.yetki?.startsWith("Basic ")));
const araliklar = istekler.slice(1).map((x, i) => x.zaman - istekler[i].zaman);
check(`istekler arası ≥ 500 ms (en kısa ${Math.min(...araliklar)} ms)`, Math.min(...araliklar) >= 500);
check("2 haber alındı (403 atlandı, hız metni sonrası yeniden denendi)", g.sonuc.items.length === 2, g.sonuc.items.map((i) => i.haberKodu));
check("403 hata listesinde", g.sonuc.errors.some((e) => e.haberKodu === "aa:text:20260115:1117"));
check("abonelikte print yok → web seçildi", g.sonuc.items[0]?.media[0]?.url.endsWith("/web"));
check("pencere ilerledi (kalıcı hata pencereyi tutmuyor)", typeof g.durum?.son_bitis === "string");
check("abonelik önbelleğe yazıldı", Array.isArray((g.durum?.abonelik as { foto?: unknown })?.foto));
/* 32 (M-02): AA doğrudan yayını öntanımda kapalı (onaya düşer); ayarda açıkça açıksa yayında */
check("genel giriş, kaynak aa, öntanımda onaya", aa.giris.tur === "genel" && aa.giris.kaynak === "aa" && aa.giris.yayinla === false);
check("ayarda açık: doğrudan yayın", new AaSaglayici({ ...aaKayit, ayar: { ...aaKayit.ayar, yayinla: true } }, kisici(), aaFetch).giris.yayinla === true);
const md = aa.medyaIstegi(new URL("https://api.aa.com.tr/abone/document/aa:picture:1:1/web"));
check("AA medyası: Basic + paylaşılan kısıcı", md?.basliklar.Authorization?.startsWith("Basic ") === true && md?.kisiciAnahtari === "aa:api" && md?.aralikMs === AA_ARALIK_MS);
check("başka alan AA'nın değil", aa.medyaIstegi(new URL("https://ornek.com/x.jpg")) === null);

/* geçici hata: pencere ilerlemiyor */
const gecFetch: typeof fetch = async (girdi, init) => {
  const yol = new URL(String(girdi)).pathname;
  if (yol.startsWith("/abone/document/")) return new Response("", { status: 503 });
  return aaFetch(girdi, init);
};
const aa2 = new AaSaglayici({ ...aaKayit, durum: { abonelik: { foto: ["print"], video: [], alindi: new Date().toISOString() } } }, kisici(), gecFetch);
const g2 = await aa2.getir({ settings: ayarlar, varOlanlar: async (k) => new Set(k.filter((x) => x !== "aa:text:20260115:1119")) });
check("geçici hatada pencere İLERLEMEDİ", g2.durum?.son_bitis === undefined, g2.durum);
check("geçici hata kayda düştü", g2.sonuc.errors.length === 1);

/* yanlış parola */
const aa3 = new AaSaglayici({ ...aaKayit, sirlar: { kullanici: "aa-kul", parola: "yanlis" } }, kisici(), aaFetch);
const e3 = await hata(() => aa3.getir({ settings: ayarlar, varOlanlar: async () => new Set() }));
check("yanlış parola → AA_401, kalıcı", e3.kod === "AA_401" && e3.gecici === false, e3);
const s3 = await aa3.sina();
check("sınama: yanlış parola açıklamalı", !s3.ok && /parola/i.test(s3.ileti), s3);
const s4 = await aa.sina();
check("sınama: abonelik özeti", s4.ok && Array.isArray(s4.ayrinti?.fotografBoyutlari), s4);
const aa5 = new AaSaglayici({ ...aaKayit, sirlar: {}, cozulemeyen: ["parola"] }, kisici(), aaFetch);
check("çözülemeyen sır: açıklamalı eksik", /kasa/i.test(aa5.eksik() ?? ""));
check("hazır değilken medya bekletiliyor (geçici)", Boolean(aa5.medyaIstegi(new URL("https://api.aa.com.tr/x"))?.beklet));

/* 32 (M-02): bilinen haberin AA'daki yeni sürümü yeniden alınır; iptal edilmişse işaretlenir (silinmez) */
const guncelFetch: typeof fetch = async (girdi, init) => {
  const yol = new URL(String(girdi)).pathname.replace(/^\/abone/, "");
  if (yol === "/search") {
    return new Response(JSON.stringify({ response: { success: true, code: 200 }, data: { result: [
      { id: "aa:text:20260115:2001", type: "text", date: "2026-01-15T10:00:00Z", title: "güncellendi" },
      { id: "aa:text:20260115:2002", type: "text", date: "2026-01-15T08:59:00Z", title: "aynı" },
      { id: "aa:text:20260115:2003", type: "text", date: "2026-01-15T10:00:00Z", title: "iptal" },
    ], total: 3 } }), { status: 200, headers: { "content-type": "application/json" } });
  }
  const m = yol.match(/^\/document\/(aa:text:\d+:\d+)\/newsml29$/);
  if (m && m[1].endsWith(":2003")) return new Response(newsml(m[1], "iptal"), { status: 200, headers: { "content-type": "application/xml" } });
  return aaFetch(girdi, init);
};
const iptaller: string[] = [];
const aaG = new AaSaglayici({ ...aaKayit, durum: { abonelik: { foto: ["web"], video: [], alindi: new Date().toISOString() } } }, kisici(), guncelFetch);
const gG = await aaG.getir({
  settings: ayarlar, varOlanlar: async (k) => new Set(k),
  kaynakZamanlari: async (_k, kodlar) => new Map(kodlar.map((x) => [x, "2026-01-15T09:00:00Z"] as [string, string])),
  kaynakIptal: async (_k, kod) => { iptaller.push(kod); },
});
check("güncellenen belge yeniden alındı (yalnız yeni sürümü olan)", gG.sonuc.items.map((i) => i.haberKodu).join() === "aa:text:20260115:2001", gG.sonuc.items.map((i) => i.haberKodu));
check("iptal edilen haber işaretlendi", iptaller.join() === "aa:text:20260115:2003", iptaller);
const gEski = await aaG.getir({ settings: ayarlar, varOlanlar: async (k) => new Set(k) });
check("eski veritabanı (sürüm zamanı yok): bilinen haber yeniden alınmaz", gEski.sonuc.items.length === 0);

/* ═══════════════════ RSS ═══════════════════ */
console.log("\n=== RSS / ATOM ===");
const rss2 = `<?xml version="1.0"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:media="http://search.yahoo.com/mrss/">
<channel><title>Örnek Haber</title>
 <item><title><![CDATA[Belediye <b>yeni</b> parkı açtı]]></title><link>https://www.ornek.com.tr/haber/park</link>
  <guid isPermaLink="false">park-123</guid><pubDate>Thu, 15 Jan 2026 08:00:00 +0300</pubDate>
  <category>Yerel</category>
  <description><![CDATA[<p>Park <i>açıldı</i>.</p><img src="https://img.ornek.com.tr/park.jpg">]]></description>
  <content:encoded><![CDATA[<p>Birinci paragraf.</p><p>İkinci &amp; son paragraf.</p><script>alert(1)</script>]]></content:encoded>
  <enclosure url="https://cdn.ornek.com.tr/park-buyuk.jpg" type="image/jpeg" length="1"/>
  <media:content url="https://kotu.example/x.jpg" medium="image"/>
  <enclosure url="http://10.0.0.1/ic.jpg" type="image/jpeg"/>
 </item>
 <item><title>İkinci haber</title><link>https://www.ornek.com.tr/haber/iki</link><pubDate>Thu, 15 Jan 2026 09:00:00 +0300</pubDate></item>
 <item><title></title><guid>bos</guid></item>
</channel></rss>`;
const rAyar = { saglayiciId: "rss-ornek", enFazla: 30, kategori: null, sehir: "Kırklareli", izinliKokler: ["ornek.com.tr"] };
const rc = rssCoz(rss2, rAyar);
check("RSS: 2 haber, 1 hata", rc.sonuc.items.length === 2 && rc.sonuc.errors.length === 1, rc.sonuc);
check("RSS: yeniden eskiye", rc.sonuc.items[0].title === "İkinci haber");
const park = rc.sonuc.items[1];
check("RSS: başlık CDATA+HTML temiz", park.title === "Belediye yeni parkı açtı", park.title);
check("RSS: içerik paragrafları, script yok", park.body.length === 2 && JSON.stringify(park.body).indexOf("alert") === -1, park.body);
check("RSS: & çözüldü", (park.body[1] as { text: string }).text === "İkinci & son paragraf.");
check("RSS: özet düz metin", park.summary === "Park açıldı.", park.summary);
check("RSS: kategori ve sabit şehir", park.kategori === "Yerel" && park.sehir === "Kırklareli");
check("RSS: görseller yalnız izinli alandan (özel IP ve yabancı alan yok)", park.media.length === 2 && park.media.every((m) => m.url.includes("ornek.com.tr")), park.media.map((m) => m.url));
check("RSS: haber kodu önekli ve kararlı", /^rss-ornek:[0-9a-f]{16}$/.test(park.haberKodu) && rssCoz(rss2, rAyar).sonuc.items[1].haberKodu === park.haberKodu);
check("RSS: tarih", park.publishedAt?.toISOString() === "2026-01-15T05:00:00.000Z", park.publishedAt);
const atom = `<?xml version="1.0" encoding="utf-8"?><feed xmlns="http://www.w3.org/2005/Atom"><title>Atom</title>
 <entry><title type="html">Atom &lt;b&gt;haberi&lt;/b&gt;</title><id>tag:ornek.com,2026:1</id>
  <link rel="alternate" href="https://ornek.com/a1"/><updated>2026-01-15T10:00:00Z</updated>
  <summary>Kısa özet</summary><content type="html">&lt;p&gt;Atom metni&lt;/p&gt;</content>
  <category term="Ekonomi"/></entry></feed>`;
const ra = rssCoz(atom, { ...rAyar, izinliKokler: ["ornek.com"] });
check("Atom: haber", ra.sonuc.items.length === 1 && ra.sonuc.items[0].title === "Atom haberi", ra.sonuc.items[0]?.title);
check("Atom: içerik ve kategori (term)", (ra.sonuc.items[0].body[0] as { text: string })?.text === "Atom metni" && ra.sonuc.items[0].kategori === "Ekonomi", ra.sonuc.items[0]);
const rdf = `<?xml version="1.0"?><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/" xmlns:dc="http://purl.org/dc/elements/1.1/">
 <channel><title>RDF</title></channel><item><title>RDF haberi</title><link>https://ornek.com/r1</link><dc:date>2026-01-15T10:00:00Z</dc:date></item></rdf:RDF>`;
check("RSS 1.0 (RDF): haber", rssCoz(rdf, rAyar).sonuc.items.length === 1);
check("akış olmayan XML reddedildi", (await hata(async () => rssCoz("<html><body>x</body></html>", rAyar))).kod === "RSS_DEGIL");

let etagGeldi: string | null = null;
let rssSayac = 0;
const rssFetch: typeof fetch = async (girdi, init) => {
  rssSayac++;
  const u = new URL(String(girdi));
  const h = (init?.headers ?? {}) as Record<string, string>;
  if (u.hostname === "yonlen.ornek.com.tr") {
    return new Response(null, { status: 302, headers: { location: "https://ozel.ornek.com.tr/rss" } });
  }
  if (h["If-None-Match"] === '"v1"') { etagGeldi = h["If-None-Match"]; return new Response(null, { status: 304 }); }
  return new Response(rss2, { status: 200, headers: { "content-type": "application/rss+xml", etag: '"v1"' } });
};
/* 64: İHA'nın kendi çekme sıklığı (kaynak sihirbazı); yoksa 60 sn, 60 sn – 6 sa arasına sıkıştırılır */
{
  const f = {} as never;
  const ih = (ayar: Record<string, unknown>) => new IhaSaglayici(kayit({ id: "iha", tip: "iha", ayar }), f).aralikSn;
  check("İHA çekme sıklığı: öntanım 60 sn, 1 sa = 3600, 6 sa üstü 21600, 10 sn → 60, bozuk → 60",
    ih({}) === 60 && ih({ aralik_sn: 3600 }) === 3600 && ih({ aralik_sn: 99999 }) === 21600 && ih({ aralik_sn: 10 }) === 60 && ih({ aralik_sn: "x" }) === 60,
    [ih({}), ih({ aralik_sn: 3600 }), ih({ aralik_sn: 99999 }), ih({ aralik_sn: 10 })]);
}
const rk = kayit({ id: "rss-ornek", tip: "rss", kaynakSlug: "ornek", ayar: { adres: "https://www.ornek.com.tr/rss", aralik_sn: 300 } });
const rs = new RssSaglayici(rk, kisici(), rssFetch);
check("RSS: öntanım onay kuyruğu", rs.giris.tur === "genel" && rs.giris.yayinla === false);
const rg = await rs.getir({ settings: ayarlar, varOlanlar: async () => new Set() });
check("RSS: çekildi, ETag saklandı", rg.sonuc.items.length === 2 && rg.durum?.etag === '"v1"', rg.durum);
const rs2 = new RssSaglayici({ ...rk, durum: { etag: '"v1"' } }, kisici(), rssFetch);
const rg2 = await rs2.getir({ settings: ayarlar, varOlanlar: async () => new Set() });
check("RSS: koşullu istek → 304, ayrıştırma yok", etagGeldi === '"v1"' && rg2.sonuc.items.length === 0);
const rs3 = new RssSaglayici({ ...rk, ayar: { adres: "https://yonlen.ornek.com.tr/rss" } }, kisici(), rssFetch);
const e5 = await hata(() => rs3.getir({ settings: ayarlar, varOlanlar: async () => new Set() }));
check("RSS: özel ağa yönlendirme engellendi", e5.kod === "PRIVATE_ADDRESS", e5);
check("RSS: kaynaksız akış hazır değil", new RssSaglayici({ ...rk, kaynakSlug: null }, kisici(), rssFetch).eksik() !== null);
check("RSS: medya yalnız izinli alana", rs.medyaIstegi(new URL("https://cdn.ornek.com.tr/x.jpg")) !== null && rs.medyaIstegi(new URL("https://kotu.example/x.jpg")) === null);
const rs4 = new RssSaglayici({ ...rk, ayar: { adres: "https://www.ornek.com.tr/rss", medya_alanlari: "resim.cdnhizmet.net" } }, kisici(), rssFetch);
check("RSS: panelde eklenen medya alanı", rs4.medyaIstegi(new URL("https://a.resim.cdnhizmet.net/y.jpg")) !== null);

/* ═══════════════════ depo + kasa ═══════════════════ */
console.log("\n=== SAĞLAYICI DEPOSU ===");
const cift = await anahtarCiftiUret();
const kasa = await KasaAnahtarligi.yukle([cift.ozel]);
const sifreli = async (id: string, alan: string, v: string, tip = id, ayar: Record<string, unknown> = {}) =>
  sifrele(cift.acik, v, baglam(id, alan, sirAlanAdi(tip, ayar)));
type Rpc = (ad: string, arg: Record<string, unknown>) => Promise<{ data: unknown; error: { code?: string; message: string } | null }>;
const sahteSb = (rpc: Rpc) => ({ rpc, from: () => ({ select: async () => ({ data: [], error: null }) }) }) as unknown as import("@supabase/supabase-js").SupabaseClient;

const eski = new SaglayiciDeposu(sahteSb(async () => ({ data: null, error: { code: "PGRST202", message: "Could not find the function" } })), kasa);
await eski.yenile(true);
const ek = eski.haberKayitlari();
check("eski veritabanı: yalnız ortamdaki İHA", eski.veritabaniEski && ek.length === 1 && ek[0].ortamdan === true && ek[0].sirlar.parola === "ortam-parola");

const satirlar = [
  { id: "iha", tur: "haber", tip: "iha", ad: "İHA", etkin: true, oncelik: 10, ayar: {}, kaynak_slug: "iha", durum: {},
    sirlar: { kullanici_kodu: await sifreli("iha", "kullanici_kodu", "panel-kod"), kullanici_adi: await sifreli("iha", "kullanici_adi", "panel-ad"), parola: await sifreli("iha", "parola", "panel-parola") } },
  { id: "aa", tur: "haber", tip: "aa", ad: "AA", etkin: true, oncelik: 20, ayar: {}, kaynak_slug: "aa", durum: { son_bitis: "2026-01-15T00:00:00Z" },
    sirlar: { kullanici: await sifreli("aa", "kullanici", "k"), parola: await sifreli("iha", "parola", "TASINMIS") } },
  { id: "rss-kapali", tur: "haber", tip: "rss", ad: "Kapalı", etkin: false, oncelik: 30, ayar: {}, kaynak_slug: "x", durum: {}, sirlar: {} },
  { id: "piyasalar", tur: "piyasa", tip: "piyasalar", ad: "P", etkin: true, oncelik: 10, ayar: {}, kaynak_slug: null, durum: {},
    sirlar: { api_anahtari: await sifreli("piyasalar", "api_anahtari", "pk-123") } },
  /* adres sonradan başka alana çevrilmiş: sır eski alana bağlı → çözülmemeli */
  { id: "marketcore", tur: "piyasa", tip: "marketcore", ad: "MC", etkin: true, oncelik: 20,
    ayar: { adres: "https://saldirgan.example" }, kaynak_slug: null, durum: {},
    sirlar: { api_anahtari: await sifreli("marketcore", "api_anahtari", "mk_live_gercek12345", "marketcore", { adres: "https://api.benim-mc.com" }) } },
];
const durumYazilan: unknown[] = [];
const depo = new SaglayiciDeposu(sahteSb(async (ad, arg) => {
  if (ad === "kb_saglayici_yapilandirma") return { data: satirlar, error: null };
  if (ad === "kb_saglayici_durum_yaz") { durumYazilan.push(arg); return { data: null, error: null }; }
  return { data: null, error: null };
}), kasa);
await depo.yenile(true);
const hk = depo.haberKayitlari();
check("panel İHA'sı önce (ortam değil)", hk[0]?.id === "iha" && !hk[0].ortamdan && hk[0].sirlar.parola === "panel-parola", hk[0]);
check("kapalı sağlayıcı yok", !hk.some((k) => k.id === "rss-kapali"));
check("başka alandan TAŞINMIŞ sır çözülmedi (bağlam)", hk[1]?.id === "aa" && hk[1].cozulemeyen.includes("parola") && !("parola" in hk[1].sirlar), hk[1]);
check("piyasa kayıtları ayrı", depo.piyasaKayitlari().length === 2 && depo.piyasaKayitlari()[0].sirlar.api_anahtari === "pk-123");
const mcK = depo.piyasaKayitlari().find((k) => k.id === "marketcore");
check("adres başka alana çevrilince sır ÇÖZÜLMÜYOR (sızdırılamaz)", mcK?.cozulemeyen.includes("api_anahtari") === true && !mcK?.sirlar.api_anahtari, mcK);
await depo.durumYaz("aa", true, null, { son_bitis: "2026-01-15T01:00:00Z" });
check("durum yazıldı ve bellekte güncellendi", durumYazilan.length === 1 && depo.haberKayitlari()[1].durum.son_bitis === "2026-01-15T01:00:00Z");

const kasasiz = new SaglayiciDeposu(sahteSb(async () => ({ data: satirlar, error: null })), null);
await kasasiz.yenile(true);
const kk = kasasiz.haberKayitlari();
check("kasasız: İHA ortama düşüyor", kk[0]?.id === "iha" && kk[0].ortamdan === true);
check("kasasız: AA hazır değil (çözülemeyen)", kk[1]?.cozulemeyen.length === 2);

satirlar[0].etkin = false;
await depo.yenile(true);
check("İHA panelde kapalıysa ortam dolu olsa da yok", !depo.haberKayitlari().some((k) => k.id === "iha"));
satirlar[0].etkin = true;

/* 75: zorlanan yenileme süren (eski) okumaya katılmaz — panelde az önce kaydedilen ayar görülür */
{
  let surum = 1;
  let okumaSayisi = 0;
  let birak: (() => void) | null = null;
  const yavas = new SaglayiciDeposu(sahteSb(async (ad) => {
    if (ad !== "kb_saglayici_yapilandirma") return { data: null, error: null };
    okumaSayisi += 1;
    const okunan = surum;
    if (okumaSayisi === 1) await new Promise<void>((r) => { birak = r; });
    return { data: [{ id: "stalwart", tur: "altyapi", tip: "stalwart", ad: "S", etkin: true, oncelik: 1, ayar: { surum: okunan }, kaynak_slug: null, durum: {}, sirlar: {} }], error: null };
  }), kasa);
  const ilk = yavas.yenile();                 /* süren okuma (eski ayar) */
  await new Promise((r) => setTimeout(r, 5));
  surum = 2;                                   /* panel ayarı kaydetti */
  const zorla = yavas.yenile(true);           /* komut geldi: zorla */
  const ikinciZorla = yavas.yenile(true);
  await new Promise((r) => setTimeout(r, 5));
  (birak as (() => void) | null)?.();
  await Promise.all([ilk, zorla, ikinciZorla]);
  const k = yavas.kayit("stalwart");
  check("depo (75): zorlanan yenileme süren eski okumaya katılmaz, kaydedilen ayarı okur", k?.ayar.surum === 2, { ayar: k?.ayar, okumaSayisi });
  check("depo (75): aynı anda iki zorlama tek yeni okumaya katılır", okumaSayisi === 2, okumaSayisi);
  await yavas.yenile();
  check("depo (75): zorlamasız yenileme önbellekten (yeni okuma yok)", okumaSayisi === 2, okumaSayisi);
}

/* ═══════════════════ medya indirici ═══════════════════ */
console.log("\n=== MEDYA İNDİRİCİ (sağlayıcı alanları) ===");
const asilFetch = globalThis.fetch;
let medyaBasliklari: Record<string, string> = {};
globalThis.fetch = (async (_g: unknown, init?: RequestInit) => {
  medyaBasliklari = (init?.headers ?? {}) as Record<string, string>;
  const jpeg = new Uint8Array(1024); jpeg.set([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1]);
  return new Response(jpeg, { status: 200, headers: { "content-type": "image/jpeg" } });
}) as typeof fetch;
const sahip: import("../media/downloader.js").MedyaSahibi = {
  async medyaIstegi(u: URL): Promise<import("./tipler.js").MedyaIstekAyari | null> {
    if (u.hostname === "api.aa.com.tr") return { basliklar: { Authorization: "Basic eA==" }, kisiciAnahtari: "aa:api", aralikMs: 1, metinGecici: true };
    if (u.hostname === "bekle.ornek.com") return { basliklar: {}, kisiciAnahtari: "x", aralikMs: 1, metinGecici: false, beklet: "kasa yok" };
    return null;
  },
};
const indirici = new MediaDownloader(kisici(), sahip);
const dl = await indirici.download({ url: "https://api.aa.com.tr/abone/document/aa:picture:1:1/web", kind: "image", maxBytes: 1e6, timeoutSec: 5, ratePerSec: 100 })
  .then(async (r) => { await r.cleanup(); return r; }).catch((e) => e as Error);
check("AA medyası indirildi", !(dl instanceof Error), dl);
check("AA medyasına Basic gitti, İHA Referer'ı gitmedi", medyaBasliklari.Authorization === "Basic eA==" && !("Referer" in medyaBasliklari), medyaBasliklari);
const yabanci = await hata(() => indirici.download({ url: "https://kotu.example/x.jpg", kind: "image", maxBytes: 1e6, timeoutSec: 5, ratePerSec: 100 }));
check("sahipsiz alan reddedildi (kalıcı)", yabanci.kod === "HOST_NOT_ALLOWED" && yabanci.gecici === false, yabanci);
const bekle = await hata(() => indirici.download({ url: "https://bekle.ornek.com/x.jpg", kind: "image", maxBytes: 1e6, timeoutSec: 5, ratePerSec: 100 }));
check("sağlayıcı hazır değil → geçici", bekle.kod === "PROVIDER_NOT_READY" && bekle.gecici === true, bekle);
globalThis.fetch = (async () => new Response("0.5 sn sonra tekrar deneyiniz", { status: 200, headers: { "content-type": "text/plain" } })) as typeof fetch;
const metinYanit = await hata(() => indirici.download({ url: "https://api.aa.com.tr/abone/document/aa:picture:1:2/web", kind: "image", maxBytes: 1e6, timeoutSec: 5, ratePerSec: 100 }));
check("AA metin yanıtı geçici hata", metinYanit.kod === "PROVIDER_TEXT" && metinYanit.gecici === true, metinYanit);
globalThis.fetch = asilFetch;
_cozucuAyarla(null);

/* ═══════════ kasa yükleme: bozuk ESKİ anahtar asıl anahtarı düşürmüyor ═══════════ */
{
  const { env } = await import("../config/env.js");
  const k = env.kasa as { anahtar: string; eski: string };
  const once = { ...k };
  const c = await anahtarCiftiUret();
  k.anahtar = c.ozel; k.eski = "kbk1.bozuk-anahtar";
  const y1 = await SaglayiciDeposu.kasaYukle();
  check("kasa: bozuk ESKİ yok sayıldı, asıl anahtarla devam", y1?.etkin.kimlik === c.kimlik && y1.kimlikler.length === 1);
  k.anahtar = "kbk1.bozuk-anahtar"; k.eski = c.ozel;
  check("kasa: asıl anahtar bozuksa kasa yok (eskiye düşülmüyor)", (await SaglayiciDeposu.kasaYukle()) === null);
  k.anahtar = ""; k.eski = "";
  check("kasa: anahtar yoksa null", (await SaglayiciDeposu.kasaYukle()) === null);
  const { VEKTOR } = await import("../kasa/kasa-vektor.js");
  k.anahtar = VEKTOR.ozel; k.eski = "";
  check("kasa: sınav vektörünün anahtarı REDDEDİLDİ", (await SaglayiciDeposu.kasaYukle()) === null);
  k.anahtar = c.ozel; k.eski = VEKTOR.ozel;
  check("kasa: sınav anahtarı ESKİ olarak da reddedildi", (await SaglayiciDeposu.kasaYukle()) === null);
  Object.assign(k, once);
}

/* ── yama 316: hata kodları (Ek B) ── */
{
  const { hataKodu, iletidenKod, HATA_KODLARI } = await import("./hata-kodu.js");
  const { classifyHttp, classifyNetwork } = await import("../lib/errors.js");
  const { KasaHatasi } = await import("../kasa/kasa.js");
  const ornek: Array<[string, string]> = [
    ["Yetkilendirme reddedildi (401)", "KIMLIK_REDDEDILDI"],
    ["Anahtar reddedildi", "KIMLIK_REDDEDILDI"],
    ["IMAP: Kullanıcı adı ya da parola yanlış", "KIMLIK_REDDEDILDI"],
    ["Anahtarın mail.send yetkisi yok", "KIMLIK_REDDEDILDI"],
    ["Hız sınırı aşıldı (429)", "KOTA_ASILDI"],
    ["Günlük istek tavanı doldu (500/500)", "KOTA_ASILDI"],
    ["İstek zaman aşımına uğradı", "AG_ZAMAN_ASIMI"],
    ["Ağ hatası: ECONNREFUSED", "AG_ZAMAN_ASIMI"],
    ["Firebase'e bağlanılamadı", "AG_ZAMAN_ASIMI"],
    ["Durduruldu", "AG_ZAMAN_ASIMI"],
    ["Kaynak bulunamadı (404)", "BULUNAMADI"],
    ["Sunucu hatası (503)", "SUNUCU_HATASI"],
    ["SMTP adresi smtp://sunucu:587 ya da smtps://sunucu:465 biçiminde olmalı", "ADRES_HATALI"],
    ["Servis yanıt veremedi (HTTP 502)", "SUNUCU_HATASI"],
    ["TCMB yanıtı okunamadı", "BICIM_UYUMSUZ"],
    ["Bağlandı ama kur verisi boş geldi", "BICIM_UYUMSUZ"],
    ["AA kullanıcı adı ve parolası girilmemiş", "EKSIK_BILGI"],
    ["İHA bilgileri eksik: parola", "EKSIK_BILGI"],
    ["Kaynak seçilmemiş (sitede atıf için gerekli)", "EKSIK_BILGI"],
    ["Şifreli bilgi çözülemedi (kasa anahtarı yok ya da değişmiş); panelden yeniden girin", "SIR_COZULEMEDI"],
    ["Kasa anahtarı yok; Mail API anahtarı saklanamadı", "KASA_HAZIR_DEGIL"],
    ["Gönderen alanı (ornek.com.tr) henüz doğrulanmamış", "ALAN_ADI_DOGRULANMADI"],
    ["Gönderen alanı (ornek.com.tr) bu hesapta tanımlı değil", "ALAN_ADI_DOGRULANMADI"],
    ["Mailgun alanı etkin değil (unverified)", "ALAN_ADI_DOGRULANMADI"],
    ["The model `gpt-x` does not exist or you do not have access to it.", "MODEL_YOK"],
    ["Invalid URL", "ADRES_HATALI"],
    ["certificate has expired", "SERTIFIKA"],
    ["Bu sağlayıcı işçide tanımlı değil (bot sürümü eski olabilir)", "TANIMSIZ_SAGLAYICI"],
    ["tuhaf bir şey oldu", "BILINMEYEN"],
    ["", "BILINMEYEN"],
    /* 30x: çıplak "gerekli" eksik alan değil */
    ["Posta sunucusu x:Domain/get yöntemini tanımıyor (Stalwart 1.2 ya da sonrası gerekli)", "BILINMEYEN"],
    ["Bot kritik hata alıyor — müdahale gerekli (bot çalışmaya devam ediyor)", "BILINMEYEN"],
    ["API anahtarı gerekli", "EKSIK_BILGI"],
    ["Proje kimliği gerekli", "EKSIK_BILGI"],
    ["Alan adı gerekli", "EKSIK_BILGI"],
    /* 75: kurulum sihirbazının e-posta adımı (panelle aynı örnekler) */
    ["Bot yanıt vermedi (Ayarlar › Altyapı › Arka plan görevleri: haber botu çalışıyor mu?). İstek kuyrukta; bot açılınca uygulanır.", "ISCI_YANIT_YOK"],
    ["Servis yanıt vermedi", "BILINMEYEN"],
    ["Posta sunucusu bağlı değil (Ayarlar › E-posta)", "EKSIK_BILGI"],
    ["Posta sunucusu isteği kabul etmedi (x:MailingList/get): invalid filter", "BICIM_UYUMSUZ"],
    ["Hesap açılamadı: sunucu kabul etmedi — name too long", "BICIM_UYUMSUZ"],
    ["Google anahtarı kabul etmedi (silinmiş ya da yanlış hesap)", "KIMLIK_REDDEDILDI"],
    ["Bu işlem için yetkin yok.", "KIMLIK_REDDEDILDI"],
    ["kb_posta_hesaplari_yaz: Sunucu boş hesap listesi döndürdü; ayna korunuyor (alan adını denetleyin)", "ALAN_ADI_DOGRULANMADI"],
  ];
  const yanlis = ornek.filter(([m, k]) => iletidenKod(m) !== k).map(([m, k]) => `${m} → ${iletidenKod(m)} (beklenen ${k})`);
  check("hata kodu: ileti sınıflama (bot ve panelin ortak kuralları)", yanlis.length === 0, yanlis);
  const tls = Object.assign(new Error("fetch failed"), { cause: Object.assign(new Error("x"), { code: "CERT_HAS_EXPIRED" }) });
  const dns = Object.assign(new TypeError("fetch failed"), { cause: Object.assign(new Error("getaddrinfo"), { code: "ENOTFOUND" }) });
  const zaman = Object.assign(new Error("The operation was aborted"), { name: "TimeoutError" });
  check("hata kodu: yapısal sınıflama (HTTP, ağ, TLS, DNS, kasa, JSON)",
    hataKodu(classifyHttp(401, "feed_fetch")) === "KIMLIK_REDDEDILDI" && hataKodu(classifyHttp(429, "feed_fetch")) === "KOTA_ASILDI"
    && hataKodu(classifyHttp(410, "feed_fetch")) === "BULUNAMADI" && hataKodu(classifyHttp(502, "feed_fetch")) === "SUNUCU_HATASI"
    && hataKodu(classifyNetwork(zaman, "feed_fetch")) === "AG_ZAMAN_ASIMI" && hataKodu(tls) === "SERTIFIKA" && hataKodu(dns) === "ADRES_HATALI"
    && hataKodu(new KasaHatasi("anahtar_yok", "Kasa anahtarı tanımlı değil")) === "KASA_HAZIR_DEGIL"
    && hataKodu(new KasaHatasi("cozulemedi")) === "SIR_COZULEMEDI" && hataKodu(new SyntaxError("Unexpected token <")) === "BICIM_UYUMSUZ");
  check("hata kodu: katalog Ek B kodlarını içerir", ["ISCI_YANIT_YOK", "KASA_HAZIR_DEGIL", "SIR_COZULEMEDI", "KIMLIK_REDDEDILDI", "KOTA_ASILDI",
    "ALAN_ADI_DOGRULANMADI", "AG_ZAMAN_ASIMI", "SERTIFIKA", "ADRES_HATALI", "BICIM_UYUMSUZ", "MODEL_YOK"].every((k) => (HATA_KODLARI as readonly string[]).includes(k)));
}

console.log(`\n${"=".repeat(40)}\nGEÇTİ: ${pass}   KALDI: ${fail}\n`);
if (fail > 0) process.exit(1);
