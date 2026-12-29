/* ══════════════════════════════════════════════════════════════
   30m SINAVI — ortam değişkensiz çalışma     çalıştır: npm run test:saas

   Depolama (R2) panelden / eski ortamdan; CDN ve site adresi; skor ve
   eczane; sırrın alan adı kuralı (veritabanıyla aynı); iç köprünün
   kilitleri ve yol denetimi; eski ortamdan panele taşıma (yalnız boş
   yere, doğrulamadan önce açılmıyor); web sitesinin ayar paketi.
   Ağ yok.
   ══════════════════════════════════════════════════════════════ */
export {};
process.env.SUPABASE_URL = "https://x.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJ" + "s".repeat(60);
process.env.SUPABASE_ANON_KEY = "eyJ" + "a".repeat(60);
process.env.S3_ENDPOINT = "https://0123456789abcdef0123456789abcdef.r2.cloudflarestorage.com";
process.env.S3_BUCKET = "eski-kova";
process.env.S3_ACCESS_KEY_ID = "eski-erisim";
process.env.S3_SECRET_ACCESS_KEY = "eski-gizli";
process.env.CDN_BASE = "https://eski-cdn.ornek.com/";
process.env.SITE_URL = "https://eski-site.ornek.com";
process.env.SMTP_ENABLED = "false";
process.env.LOG_LEVEL = "error";

const A = await import("./anahtarlar.js");
const { sirAlanAdi } = await import("../kasa/kasa.js");
const { IcKopru, yuklemeAnahtariGecerli, silmeAnahtariGecerli } = await import("../ic/kopru.js");
const { OrtamTasiyici } = await import("./ortam-tasima.js");
const Adr = await import("./adresler.js");
const { webPaketiOlustur } = await import("./web-paketi.js");
type Kayit = import("../saglayici/tipler.js").SaglayiciKaydi;

let ok = 0;
let top = 0;
function check(ad: string, kosul: boolean, ek?: unknown): void {
  top++;
  if (kosul) { ok++; return; }
  console.log(`  ✗ ${ad}`, ek ?? "");
}

const HESAP = "0123456789abcdef0123456789abcdef";
function kayit(id: string, tip: Kayit["tip"], tur: Kayit["tur"], ek: Partial<Kayit> = {}): Kayit {
  return { id, tur, tip, ad: id, etkin: true, oncelik: 10, ayar: {}, kaynakSlug: null, durum: {}, sirlar: {}, cozulemeyen: [], ...ek };
}
const r2Tam = (ek: Partial<Kayit> = {}) => kayit("r2", "r2", "altyapi", {
  ayar: { hesap: HESAP, kova: "haber-medya", genel_adres: "https://medya.ornek.com" },
  sirlar: { erisim_anahtari: "erisim-1", gizli_anahtar: "gizli-1" }, ...ek,
});

/* ── 1) R2: panel önce, kapalıysa ortam ── */
{
  const c = A.r2Panelden(r2Tam());
  check("r2 panel: uç hesap kimliğinden", c.deger?.endpoint === `https://${HESAP}.r2.cloudflarestorage.com` && c.deger?.region === "auto");
  check("r2 panel: CDN genel adres", c.deger?.cdnBase === "https://medya.ornek.com" && c.kaynak === "panel");
  check("r2 panel: özel uç adres", A.r2Panelden(r2Tam({ ayar: { adres: "https://s3.ornek.com/", kova: "kova-1", genel_adres: "https://cdn.ornek.com" } })).deger?.endpoint === "https://s3.ornek.com");
  check("r2 panel: sır yoksa sorun", A.r2Panelden(r2Tam({ sirlar: {} })).sorun === "Erişim anahtarları girilmemiş");
  check("r2 panel: çözülemeyen sır iletisi", /çözülemedi/.test(A.r2Panelden(r2Tam({ sirlar: { erisim_anahtari: "x" }, cozulemeyen: ["gizli_anahtar"] })).sorun ?? ""));
  check("r2 panel: kova biçimi", A.r2Panelden(r2Tam({ ayar: { hesap: HESAP, kova: "Kova_1", genel_adres: "https://m.ornek.com" } })).sorun === "Kova adı girilmemiş ya da geçersiz");
  check("r2 panel: http genel adres reddi", A.r2Panelden(r2Tam({ ayar: { hesap: HESAP, kova: "kova", genel_adres: "http://m.ornek.com" } })).deger === null);
  const o = { endpoint: "https://e.ornek.com", region: "", bucket: "k", accessKeyId: "a", secretAccessKey: "s", cdnBase: "https://c.ornek.com/" };
  check("r2 seçim: panel açık → panel (ortam yok sayılır)", A.r2Sec(r2Tam(), o).kaynak === "panel");
  check("r2 seçim: panel açık ama eksik → sorun, ortama dönülmez", A.r2Sec(r2Tam({ sirlar: {} }), o).deger === null && A.r2Sec(r2Tam({ sirlar: {} }), o).kaynak === "panel");
  check("r2 seçim: panel kapalı → ortam", A.r2Sec(r2Tam({ etkin: false }), o).kaynak === "ortam" && A.r2Sec(r2Tam({ etkin: false }), o).deger?.cdnBase === "https://c.ornek.com");
  check("r2 seçim: ikisi de yok", A.r2Sec(undefined, { ...o, endpoint: "" }).kaynak === "yok");
  check("r2 izi değişir", A.r2Panelden(r2Tam()).izi !== A.r2Panelden(r2Tam({ sirlar: { erisim_anahtari: "erisim-2", gizli_anahtar: "gizli-1" } })).izi);
}

/* ── 2) Depo bağlıyken CDN kökü ve içerik servisleri ── */
{
  const kayitlar: Record<string, Kayit> = {};
  A.altyapiBagla({ kayit: (id) => kayitlar[id], yenile: async () => {} });
  check("CDN: panel yokken eski CDN_BASE (sondaki / atılır)", A.cdnKok() === "https://eski-cdn.ornek.com");
  check("r2Coz: panel yokken ortam", A.r2Coz().kaynak === "ortam" && A.r2Coz().deger?.bucket === "eski-kova");
  kayitlar.r2 = r2Tam();
  check("CDN: panelde açıkken genel adres", A.cdnKok() === "https://medya.ornek.com");
  kayitlar.r2 = r2Tam({ etkin: false });
  check("CDN: panel kapalıysa yine ortam", A.cdnKok() === "https://eski-cdn.ornek.com");
  check("skor: kayıt yoksa yok", A.icerikCoz("skor").kaynak === "yok");
  kayitlar.skor = kayit("skor", "skor", "icerik", { sirlar: { api_anahtari: "skor-anahtar" } });
  check("skor: öntanımlı adres", A.icerikCoz("skor").deger?.adres === "https://skor.rovand.cloud" && A.icerikCoz("skor").deger?.anahtar === "skor-anahtar");
  kayitlar.eczane = kayit("eczane", "eczane", "icerik", { ayar: { adres: "https://ecz.ornek.com/" } });
  check("eczane: anahtar girilmemiş", A.icerikCoz("eczane").sorun === "API anahtarı girilmemiş");
  kayitlar.eczane.etkin = false;
  check("eczane: kapalıysa yok", A.icerikCoz("eczane").kaynak === "yok");
  const s = new A.AltyapiSinayici({ kayit: (id) => kayitlar[id], yenile: async () => {} });
  check("sınayıcı: r2 ve içerik servisleri tanınıyor", s.sinanacak("r2") !== null && s.sinanacak("skor") !== null && s.sinanacak("yok") === null);
  A.altyapiBagla(null);
}

/* ── 3) Sırrın alan adı: veritabanındaki kb_saglayici_alan_adi ile aynı ── */
{
  check("alan adı r2 hesap", sirAlanAdi("r2", { hesap: HESAP }) === `${HESAP}.r2.cloudflarestorage.com`);
  check("alan adı r2 uç (büyük harf, sondaki /)", sirAlanAdi("r2", { hesap: HESAP, adres: "https://S3.Ornek.com/" }) === "s3.ornek.com");
  check("alan adı r2 boş", sirAlanAdi("r2", {}) === "-" && sirAlanAdi("r2", { hesap: "KISA" }) === "-");
  check("alan adı skor/eczane öntanımlı", sirAlanAdi("skor", {}) === "skor.rovand.cloud" && sirAlanAdi("eczane", {}) === "api.nobetecza.com");
  check("alan adı skor özel", sirAlanAdi("skor", { adres: "https://skor2.ornek.com/v1" }) === "skor2.ornek.com");
}

/* ── 4) İç köprünün yol denetimi ── */
{
  const U = "11111111-2222-3333-4444-555555555555";
  for (const [k, beklenen] of [
    [`news/2026/12/05/${U}/kapak.jpg`, true], [`avatar/${U}/lq0x-yuz.webp`, true], ["library/lq0x-logo.png", true],
    [`mail/${U}/ek.pdf`, true], ["varlik/lq0x-favicon.png", true],
    [`news/2026/12/05/${U}/../x.jpg`, false], ["media/2026/a.jpg", false], ["avatar/../library/x.png", false],
    ["avatar//x.png", false], ["/avatar/x.png", false], ["baska/x.png", false], [`avatar/${U}/a/b.png`, false],
  ] as const) {
    check(`yükleme yolu ${k} → ${beklenen}`, yuklemeAnahtariGecerli(k) === beklenen);
  }
  check("silme: media klasör dosyası", silmeAnahtariGecerli("media/2026/12/05/H1/E1/full.avif"));
  check("silme: .. ve sondaki / reddi", !silmeAnahtariGecerli("media/../avatar/x") && !silmeAnahtariGecerli("media/2026/"));
}

/* ── 5) İç köprü: kilitler ── */
{
  const PANEL = "p".repeat(64);
  const KIMLIK = "k".repeat(64);
  const imzalar: unknown[] = [];
  const corslar: string[][] = [];
  const sinamalar: Array<[string[], boolean]> = [];
  const cspler: unknown[] = [];
  const kopru = new IcKopru({
    panelSirri: PANEL, kimlikSirri: KIMLIK, posta: null,
    depo: {
      imzala: async (x) => { imzalar.push(x); return { url: "https://imza", publicUrl: `https://medya/${x.key}`, expiresIn: 300 }; },
      sil: async () => {}, sina: async () => ({ ok: true, ms: 5 }),
      durum: () => ({ hazir: true, kaynak: "panel", sorun: null, cdnBase: "https://medya", kova: "k" }),
      corsOku: async () => ({ ok: true, kaynaklar: ["https://panel.alan"] }),
      corsYaz: async (k) => { corslar.push(k); return { ok: true, kaynaklar: k }; },
      corsSina: async (k, kaydet) => { sinamalar.push([k, kaydet]); return { ok: true, sonuclar: k.map((kaynak) => ({ kaynak, izinli: kaynak !== "https://site.alan" })) }; },
    },
    webPaketi: async () => ({ paket: true }), webTasi: async () => ({ skor: "tasindi" }),
    cspRaporu: async (r) => { cspler.push(...r); return r.length; },
  });
  await kopru.baslat(0);
  const port = kopru.adres!.port;
  const iste = async (yol: string, sir: string | null, govde: unknown = {}) => {
    const r = await fetch(`http://127.0.0.1:${port}${yol}`, {
      method: "POST", headers: { "content-type": "application/json", ...(sir ? { "x-kb-kopru": sir } : {}) }, body: JSON.stringify(govde),
    });
    return { d: r.status, j: (await r.json().catch(() => null)) as Record<string, unknown> | null };
  };
  check("köprü: sırsız 401", (await iste("/depo/v1/durum", null)).d === 401);
  check("köprü: yanlış sır 401", (await iste("/depo/v1/durum", "x".repeat(64))).d === 401);
  check("köprü: kimlik sırrı depo uçlarını açmaz", (await iste("/depo/v1/imzala", KIMLIK)).d === 401);
  check("köprü: panel sırrı web paketini açmaz", (await iste("/ic/v1/web-paketi", PANEL)).d === 401);
  check("köprü: kimlik sırrıyla web paketi", (await iste("/ic/v1/web-paketi", KIMLIK)).j?.paket === true);
  check("köprü: web taşıma", (await iste("/ic/v1/web-tasima", KIMLIK, { skor: { anahtar: "x" } })).j?.skor === "tasindi");
  check("köprü: posta kapalıyken 503", (await iste("/posta/v1/durum", PANEL)).d === 503);
  const U = "11111111-2222-3333-4444-555555555555";
  check("köprü: geçersiz yol 400", (await iste("/depo/v1/imzala", PANEL, { key: "avatar/../x.png", contentType: "image/png", bytes: 10 })).d === 400);
  check("köprü: svg reddi", (await iste("/depo/v1/imzala", PANEL, { key: "library/a.svg", contentType: "image/svg+xml", bytes: 10 })).d === 400);
  check("köprü: pdf yalnız postada", (await iste("/depo/v1/imzala", PANEL, { key: "library/a.pdf", contentType: "application/pdf", bytes: 10 })).d === 400);
  check("köprü: boyut sınırı", (await iste("/depo/v1/imzala", PANEL, { key: "library/a.png", contentType: "image/png", bytes: 201 * 1024 * 1024 })).d === 400);
  const r = await iste("/depo/v1/imzala", PANEL, { key: `mail/${U}/ek.pdf`, contentType: "application/pdf", bytes: 1000, disposition: "attachment" });
  check("köprü: imza", r.d === 200 && r.j?.url === "https://imza" && (imzalar[0] as { disposition: string }).disposition === "attachment");
  /* 73: belge türü çağıran disposition göndermese de indirilir (kimlik avı yüzeyi olmasın); görselde satır içi */
  const r2 = await iste("/depo/v1/imzala", PANEL, { key: `mail/${U}/ek2.txt`, contentType: "text/plain", bytes: 10 });
  check("köprü: belge disposition'sız istense de attachment", r2.d === 200 && (imzalar[1] as { disposition: string | null }).disposition === "attachment", imzalar[1]);
  const r3 = await iste("/depo/v1/imzala", PANEL, { key: `avatar/${U}/a.jpg`, contentType: "image/jpeg", bytes: 10 });
  check("köprü: görsel satır içi (disposition yok)", r3.d === 200 && (imzalar[2] as { disposition: string | null }).disposition === null, imzalar[2]);
  check("köprü: bilinmeyen işlem 404", (await iste("/depo/v1/yok", PANEL)).d === 404);
  /* yama 317: CORS — sondaki "/" kırpılır, yol ve yanlış şema reddedilir, kimlik sırrı açamaz */
  check("köprü: CORS oku", (await iste("/depo/v1/cors-oku", PANEL)).j?.kaynaklar !== undefined);
  check("köprü: CORS kimlik sırrına kapalı", (await iste("/depo/v1/cors-yaz", KIMLIK, { kaynaklar: ["https://a.b"] })).d === 401);
  const cy = await iste("/depo/v1/cors-yaz", PANEL, { kaynaklar: ["https://Panel.Alan/", "https://site.alan", "https://site.alan/"] });
  check("köprü: CORS yaz (sondaki / kırpılır, tekilleşir)", cy.d === 200 && JSON.stringify(corslar[0]) === JSON.stringify(["https://panel.alan", "https://site.alan"]), JSON.stringify(cy));
  check("köprü: CORS yollu kaynak reddi", (await iste("/depo/v1/cors-yaz", PANEL, { kaynaklar: ["https://a.b/yol"] })).d === 400);
  check("köprü: CORS şema reddi", (await iste("/depo/v1/cors-yaz", PANEL, { kaynaklar: ["ftp://a.b"] })).d === 400);
  check("köprü: CORS boş liste reddi", (await iste("/depo/v1/cors-yaz", PANEL, { kaynaklar: [] })).d === 400);
  /* 35: yükleme izni sınaması — kimlik sırrına kapalı, aynı liste denetimi, kaydet yalnız açıkça true */
  check("köprü: CORS sınaması kimlik sırrına kapalı", (await iste("/depo/v1/cors-sina", KIMLIK, { kaynaklar: ["https://a.b"] })).d === 401);
  const cs = await iste("/depo/v1/cors-sina", PANEL, { kaynaklar: ["https://Panel.Alan/", "https://site.alan"], kaydet: true });
  check("köprü: CORS sınaması (kaynak başına sonuç, kaydet)", cs.d === 200 && JSON.stringify(cs.j?.sonuclar) === JSON.stringify([
    { kaynak: "https://panel.alan", izinli: true }, { kaynak: "https://site.alan", izinli: false }]) && sinamalar[0]?.[1] === true, JSON.stringify(cs));
  await iste("/depo/v1/cors-sina", PANEL, { kaynaklar: ["https://panel.alan"], kaydet: "evet" });
  check("köprü: CORS sınaması kaydet yalnız true", sinamalar[1]?.[1] === false);
  check("köprü: CORS sınaması yollu kaynak reddi", (await iste("/depo/v1/cors-sina", PANEL, { kaynaklar: ["https://a.b/yol"] })).d === 400);
  /* 32 (G-01): panelin CSP raporları — yalnız panel sırrıyla; en çok 10, alanlar kısaltılır */
  check("köprü: CSP raporu kimlik sırrına kapalı", (await iste("/guvenlik/v1/csp-rapor", KIMLIK, { raporlar: [{}] })).d === 401);
  const cr = await iste("/guvenlik/v1/csp-rapor", PANEL, {
    raporlar: Array.from({ length: 15 }, (_, i) => ({ yonerge: "script-src", engellenen: "x".repeat(400 + i), kip: i ? "rapor" : "baska" })),
  });
  check("köprü: CSP raporu yazıldı (en çok 10)", cr.d === 200 && cr.j?.yazilan === 10 && cspler.length === 10, JSON.stringify(cr));
  const c0 = cspler[0] as { engellenen: string; kip: string };
  check("köprü: CSP alanları kısaltıldı, bilinmeyen kip zorla", c0.engellenen.length === 300 && c0.kip === "zorla");
  check("köprü: CSP bilinmeyen işlem 404", (await iste("/guvenlik/v1/yok", PANEL)).d === 404);
  await kopru.durdur();
}

/* ── 6) Eski ortamdan taşıma ── */
{
  /* sahte depo + veritabanı: şifreleme yerine işaretli değer; "çözme" yazılanı geri verir */
  const satirlar: Record<string, Kayit> = {
    r2: kayit("r2", "r2", "altyapi", { etkin: false }),
    cloudflare: kayit("cloudflare", "cloudflare", "altyapi", { etkin: true, ayar: { zone_id: "f".repeat(32) }, sirlar: { api_token: "panelde" } }),
    fcm: kayit("fcm", "fcm", "altyapi", { etkin: false }),
    vapid: kayit("vapid", "vapid", "altyapi", { etkin: false }),
    skor: kayit("skor", "skor", "icerik", { etkin: false }),
    eczane: kayit("eczane", "eczane", "icerik", { etkin: false }),
    iha: kayit("iha", "iha", "haber", { etkin: true }),
  };
  const yazilan: string[] = [];
  let bozuk = false;
  const db = {
    ayarYaz: async (id: string, ayar: Record<string, unknown>, etkin: boolean | null) => {
      const s = satirlar[id];
      if (s.etkin) return false;
      s.ayar = ayar; if (etkin !== null) s.etkin = etkin;
      yazilan.push(`ayar:${id}:${etkin}`);
      return true;
    },
    sirYaz: async (id: string, alan: string, sifreli: string) => {
      satirlar[id].sirlar[alan] = bozuk ? "bozuk" : sifreli.replace(/^SIFRE:/, "");
      yazilan.push(`sir:${id}:${alan}`);
    },
    adresYaz: async (site: string | null) => ({ site_url: Boolean(site), panel_url: false, android_sha256: false }),
  };
  const depo = {
    kasaHazir: true, veritabaniEski: false,
    yenile: async () => {},
    ham: (id: string) => satirlar[id],
    sifrele: async (_k: unknown, _alan: string, deger: string) => `SIFRE:${deger}`,
  };
  const ortam = {
    s3: { endpoint: `https://${HESAP}.r2.cloudflarestorage.com`, region: "auto", bucket: "eski-kova", accessKeyId: "ak", secretAccessKey: "sk", cdnBase: "https://eski-cdn.ornek.com" },
    cloudflare: { zoneId: "0".repeat(32), apiToken: "cf_" + "x".repeat(40) },
    push: { fcm: { projectId: "", clientEmail: "", privateKey: "", tokenUrl: "", baseUrl: "" }, vapid: { publicKey: "", privateKey: "", subject: "" } } as never,
    iha: { userCode: "kod", userName: "ad", userPassword: "parola" } as never,
    siteUrl: "https://eski-site.ornek.com",
  };
  const t = new OrtamTasiyici(db, depo as never, () => 0, ortam);
  await t.calis();
  check("taşıma: r2 önce kapalı ayar, sonra sırlar, sonra açma",
    yazilan.slice(0, 4).join(" ") === "ayar:r2:null sir:r2:erisim_anahtari sir:r2:gizli_anahtar ayar:r2:true", yazilan);
  check("taşıma: r2 ayarı hesap kimliğiyle", satirlar.r2.etkin && satirlar.r2.ayar.hesap === HESAP && satirlar.r2.ayar.genel_adres === "https://eski-cdn.ornek.com" && satirlar.r2.ayar.kova === "eski-kova");
  check("taşıma: panelde açık Cloudflare'e dokunulmadı", satirlar.cloudflare.sirlar.api_token === "panelde" && !yazilan.some((x) => x.includes(":cloudflare:")));
  check("taşıma: İHA yalnız sırlar (satır durumu aynı)", satirlar.iha.sirlar.parola === "parola" && satirlar.iha.etkin && !yazilan.includes("ayar:iha:true"));
  /* doğrulama tutmazsa açılmaz */
  satirlar.r2 = kayit("r2", "r2", "altyapi", { etkin: false });
  yazilan.length = 0; bozuk = true;
  const t2 = new OrtamTasiyici(db, depo as never, () => 0, { ...ortam, cloudflare: { zoneId: "", apiToken: "" }, iha: { userCode: "", userName: "", userPassword: "" } as never, siteUrl: null });
  await t2.calis();
  check("taşıma: çözülerek doğrulanamazsa satır KAPALI kalır", !satirlar.r2.etkin && !yazilan.includes("ayar:r2:true"), yazilan);
  bozuk = false;
  /* web sitesinin eski anahtarları */
  const w = await t.webTasi({ skor: { anahtar: "skor-eski", adres: "https://skor.rovand.cloud" }, eczane: { anahtar: "" }, android_sha256: "x" });
  check("web taşıma: skor taşındı, boş eczane atlandı", w.skor === "tasindi" && !("eczane" in w) && satirlar.skor.etkin && satirlar.skor.sirlar.api_anahtari === "skor-eski", w);
  check("web taşıma: geçersiz adres yazılmaz", OrtamTasiyici.webAdaylari({ skor: { anahtar: "a", adres: "http://x" } })[0].ayar.adres === undefined);
}

/* ── 7) Web paketi: servis ve kasa anahtarı yok; panel değerleri ── */
{
  const kayitlar: Record<string, Kayit> = {
    r2: r2Tam(),
    skor: kayit("skor", "skor", "icerik", { sirlar: { api_anahtari: "skor-anahtar" } }),
    piyasalar: kayit("piyasalar", "piyasalar", "piyasa", { ayar: { adres: "https://piyasa.ornek.com/" }, sirlar: { api_anahtari: "piy" } }),
  };
  A.altyapiBagla({ kayit: (id) => kayitlar[id], yenile: async () => {} });
  Adr._adresleriSifirla({ site_url: "https://site.ornek.com", panel_url: "https://panel.ornek.com", app_store_id: "6478123456",
    android_sha256: "AB:CD:EF:01:23:45:67:89:AB:CD:EF:01:23:45:67:89:AB:CD:EF:01:23:45:67:89:AB:CD:EF:01:23:45:67:89,bozuk",
    olay_anahtari: "olay", yenileme_sirri: "y".repeat(64), vapid_acik: null,
    olay_trafik: "olay-trafik", olay_piyasa: "olay", olay_yorum: "olay", ip_biber: "a".repeat(64), csp_kip: "zorla" });
  const p = await webPaketiOlustur((id) => kayitlar[id]);
  const metin = JSON.stringify(p);
  check("paket: Supabase adresi ve anon", p.genel.supabaseUrl === "https://x.supabase.co" && p.genel.supabaseAnonKey === process.env.SUPABASE_ANON_KEY);
  check("paket: site/panel/CDN panelden", p.genel.siteUrl === "https://site.ornek.com" && p.genel.adminUrl === "https://panel.ornek.com" && p.genel.cdnBase === "https://medya.ornek.com");
  check("paket: Android parmak izi süzülür", p.genel.androidSha256.length === 1 && p.genel.appStoreId === "6478123456");
  check("paket: R2, skor, piyasa sırları; eczane yok", p.gizli.r2?.bucket === "haber-medya" && p.gizli.skor?.anahtar === "skor-anahtar"
    && p.gizli.piyasa?.adres === "https://piyasa.ornek.com" && p.gizli.eczane === null && p.gizli.izlemeOlayAnahtari === "olay");
  check("paket: servis anahtarı ve kasa anahtarı YOK", !metin.includes(process.env.SUPABASE_SERVICE_ROLE_KEY!) && !/kbk1\./.test(metin));
  /* 32: amaç başına anahtarlar, IP biberi, CSP kipi */
  check("paket: amaç başına anahtarlar", p.gizli.olayAnahtarlari.trafik === "olay-trafik" && p.gizli.olayAnahtarlari.yorum === "olay");
  check("paket: IP biberi ve CSP kipi", p.gizli.ipBiber === "a".repeat(64) && p.genel.cspKip === "zorla");
  Adr._adresleriSifirla({ csp_kip: null, ip_biber: null });
  const p2 = await webPaketiOlustur((id) => kayitlar[id]);
  check("paket: kip yoksa rapor, biber yoksa null", p2.genel.cspKip === "rapor" && p2.gizli.ipBiber === null);
  Adr._adresleriSifirla();
  check("site kökü: panel yoksa eski SITE_URL", Adr.siteKok() === "https://eski-site.ornek.com");
  A.altyapiBagla(null);
}

console.log(`30m (ortamsız çalışma): ${ok}/${top}`);
if (ok !== top) process.exit(1);
