/**
 * Depo temizliği sınavları — yetim taraması (tur tur) ve CDN önbellek temizliği.
 * Ağ ve veritabanı yok: listeleme, RPC ve fetch sahte.
 */
export {};

process.env.IHA_RSS_URL = "http://x/rss";
process.env.IHA_USER_CODE = "1"; process.env.IHA_USER_NAME = "u";
process.env.IHA_USER_PASSWORD = "p";
process.env.SUPABASE_URL = "https://x.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJ" + "a".repeat(60);
process.env.S3_ENDPOINT = "https://x.r2.cloudflarestorage.com";
process.env.S3_BUCKET = "b"; process.env.S3_ACCESS_KEY_ID = "a";
process.env.S3_SECRET_ACCESS_KEY = "s";
process.env.CDN_BASE = "https://medya.example.com";
process.env.SMTP_ENABLED = "false";
process.env.LOG_LEVEL = "error";

const { klasorlereAyir, YetimTarayici } = await import("./yetim-tarama.js");
const { CdnTemizleyici, cdnAdresi, CDN_PARTI } = await import("./cdn.js");
type Nesne = import("./yetim-tarama.js").Nesne;

let pass = 0, fail = 0;
function check(name: string, cond: boolean, extra?: unknown) {
  if (cond) { pass++; console.log(`  ok   ${name}`); }
  else { fail++; console.log(`  FAIL ${name}`, extra ?? ""); }
}

const SIMDI = Date.parse("2026-11-23T12:00:00Z");
const eski = new Date(SIMDI - 3 * 86400_000);
const taze = new Date(SIMDI - 3600_000);
const H1 = "11111111-1111-4111-8111-111111111111";
const H2 = "22222222-2222-4222-8222-222222222222";

console.log("\n=== KLASÖRE İNDİRME ===");
{
  const n: Nesne[] = [
    { key: "media/2026/11/01/K1/A/thumb.avif", degisti: eski },
    { key: "media/2026/11/01/K1/A/card.avif", degisti: taze },
    { key: "media/2026/11/01/K1/B/full.avif", degisti: eski },
    { key: "media/2026/11/01/K1/kisa.avif", degisti: eski },          // sığ: atlanır
    { key: "media//2026/11/K/A/x.avif", degisti: eski },             // boş bölüm: atlanır
  ];
  const m = klasorlereAyir("media/", n);
  check("media/: iki klasör", m.size === 2, [...m.keys()]);
  check("media/: klasör zamanı EN YENİ dosya", m.get("media/2026/11/01/K1/A") === taze.getTime());
  const h = klasorlereAyir("news/", [
    { key: `news/2026/11/02/${H1}/a.jpg`, degisti: eski },
    { key: `news/2026/11/02/${H1}/b-kapak.jpg`, degisti: null },
    { key: `news/2026/11/02/${H2}/c.jpg`, degisti: eski },
    { key: "news/2026/11/02/tek.jpg", degisti: eski },               // sığ: atlanır
  ]);
  check("news/: klasör sonunda eğik çizgi", h.has(`news/2026/11/02/${H2}/`));
  check("news/: zamanı bilinmeyen dosya klasörü taze sayıyor", h.get(`news/2026/11/02/${H1}/`) === Number.POSITIVE_INFINITY);
  check("news/: sığ anahtar atlanıyor", h.size === 2);
}

/* Sahte veritabanı: çağrıları kaydeder */
function sahteRpc(cevaplar: Record<string, (arg: Record<string, unknown>) => unknown>, hatali?: string) {
  const cagrilar: { ad: string; arg: Record<string, unknown> }[] = [];
  const rpc = async (ad: string, arg: Record<string, unknown>) => {
    cagrilar.push({ ad, arg });
    if (ad === hatali) return { data: null, error: { message: "function not found", code: "PGRST202" } };
    const f = cevaplar[ad];
    return { data: f ? f(arg) : null, error: null };
  };
  return { rpc, cagrilar };
}

console.log("\n=== TUR TUR TARAMA: media/ ===");
{
  const listeCagrisi: { onek: string; sonraki: string | undefined; enCok: number }[] = [];
  const { rpc, cagrilar } = sahteRpc({
    depo_tarama_imlec: () => "media/2026/10/31/Z/Z/z.avif",
    storage_keys_exist: (a) => (a.p_keys as string[]).map((k) => ({ storage_key: k, exists_in_db: !k.endsWith("/B") && !k.endsWith("/C") })),
    enqueue_orphans: (a) => (a.p_keys as string[]).length,
  });
  const t = new YetimTarayici(rpc, async (onek, sonraki, enCok) => {
    listeCagrisi.push({ onek, sonraki, enCok });
    return {
      nesneler: [
        { key: "media/2026/11/01/K/A/x.avif", degisti: eski },
        { key: "media/2026/11/01/K/B/x.avif", degisti: eski },
        { key: "media/2026/11/01/K/C/x.avif", degisti: eski },
        { key: "media/2026/11/01/K/D/x.avif", degisti: taze },   // taze: sorulmuyor bile
      ],
      sonAnahtar: "media/2026/11/01/K/D/x.avif",
      bitti: false,
    };
  }, { butce: 500, simdi: () => SIMDI, parca: 2 });
  const r = await t.onekTara("media/");
  check("liste imleçten devam ediyor", listeCagrisi[0]?.sonraki === "media/2026/10/31/Z/Z/z.avif" && listeCagrisi[0]?.enCok === 500);
  const sorulan = cagrilar.filter((c) => c.ad === "storage_keys_exist").flatMap((c) => c.arg.p_keys as string[]);
  check("yalnız 24 saatten eski klasörler soruluyor (parça parça)", sorulan.length === 3 && !sorulan.some((k) => k.endsWith("/D"))
    && cagrilar.filter((c) => c.ad === "storage_keys_exist").length === 2);
  const kuyruk = cagrilar.filter((c) => c.ad === "enqueue_orphans").flatMap((c) => c.arg.p_keys as string[]);
  check("yetimler kuyruğa", r.yetim === 2 && kuyruk.join(",") === "media/2026/11/01/K/B,media/2026/11/01/K/C", kuyruk);
  const il = cagrilar.find((c) => c.ad === "depo_tarama_ilerle")?.arg;
  check("imleç son anahtara ilerliyor, tur sürüyor", il?.p_imlec === "media/2026/11/01/K/D/x.avif" && il?.p_bitti === false
    && il?.p_taranan === 4 && il?.p_yetim === 2, il);
}

console.log("\n=== TUR TUR TARAMA: news/ ve tur sonu ===");
{
  const { rpc, cagrilar } = sahteRpc({
    depo_tarama_imlec: () => "",
    haber_klasoru_yetimlerini_kuyruga: (a) => (a.p_klasorler as string[]).filter((k) => k.includes(H2)).length,
  });
  let sonraki: string | undefined = "x";
  const t = new YetimTarayici(rpc, async (_o, s) => {
    sonraki = s;
    return {
      nesneler: [
        { key: `news/2026/11/02/${H1}/a.jpg`, degisti: eski },
        { key: `news/2026/11/02/${H2}/b.jpg`, degisti: eski },
      ],
      sonAnahtar: `news/2026/11/02/${H2}/b.jpg`,
      bitti: true,
    };
  }, { simdi: () => SIMDI });
  const r = await t.onekTara("news/");
  check("boş imleç baştan listeliyor", sonraki === undefined);
  const k = cagrilar.find((c) => c.ad === "haber_klasoru_yetimlerini_kuyruga")?.arg.p_klasorler as string[];
  check("haber klasörleri eğik çizgiyle soruluyor", k?.length === 2 && k.every((x) => x.endsWith("/")));
  const il = cagrilar.find((c) => c.ad === "depo_tarama_ilerle")?.arg;
  check("liste bitince tur tamam, imleç başa", il?.p_bitti === true && il?.p_imlec === "" && r.bitti && r.yetim === 1, il);
}

console.log("\n=== 53 · TEK DOSYALI ÖNEKLER (alan görseli, reklam, kapak, avatar, konu, kitaplık) ===");
{
  const { rpc, cagrilar } = sahteRpc({
    depo_tarama_imlec: () => "kg/a",
    /* veritabanı: logo kullanılıyor; sorulmayan (başka önek) dönse de alınmıyor */
    depo_yetimleri: (a) => [...(a.p_keys as string[]).filter((k) => k !== "kg/kullanilan.webp"), "varlik/sorulmadi.webp"],
    enqueue_orphans: (a) => (a.p_keys as string[]).length,
  });
  const liste: { onek: string; sonraki: string | undefined }[] = [];
  const t = new YetimTarayici(rpc, async (onek, sonraki) => {
    liste.push({ onek, sonraki });
    return {
      nesneler: [
        { key: "kg/kullanilan.webp", degisti: eski },
        { key: "kg/yetim.webp", degisti: eski },
        { key: "kg/taze.webp", degisti: taze },
        { key: "kg/zamansiz.webp", degisti: null },
      ],
      sonAnahtar: "kg/zamansiz.webp",
      bitti: false,
    };
  }, { simdi: () => SIMDI });
  const r = await t.tekDosyaTara("kg/");
  const sorulan = cagrilar.filter((c) => c.ad === "depo_yetimleri").flatMap((c) => c.arg.p_keys as string[]);
  check("kaldığı yerden listeleniyor", liste[0]?.onek === "kg/" && liste[0]?.sonraki === "kg/a");
  check("yalnız 24 saatten eski ve zamanı bilinen dosyalar soruluyor", sorulan.join(",") === "kg/kullanilan.webp,kg/yetim.webp", sorulan);
  const kuyruk = cagrilar.filter((c) => c.ad === "enqueue_orphans").flatMap((c) => c.arg.p_keys as string[]);
  check("kullanılan dosya ve sorulmayan anahtar kuyruğa girmiyor", r.yetim === 1 && kuyruk.join(",") === "kg/yetim.webp", kuyruk);
  const il = cagrilar.find((c) => c.ad === "depo_tarama_ilerle")?.arg;
  check("imleç ilerliyor (önek kg/)", il?.p_onek === "kg/" && il?.p_imlec === "kg/zamansiz.webp" && il?.p_taranan === 4 && il?.p_yetim === 1, il);
}
{
  /* sorgu düşerse imleç ilerlemiyor (aynı sayfa yeniden) */
  const { rpc, cagrilar } = sahteRpc({ depo_tarama_imlec: () => "" }, "depo_yetimleri");
  const t = new YetimTarayici(rpc, async () => ({ nesneler: [{ key: "avatar/u/a.webp", degisti: eski }], sonAnahtar: "avatar/u/a.webp", bitti: true }),
    { simdi: () => SIMDI });
  const r = await t.tekDosyaTara("avatar/");
  check("yetim sorgusu düşünce imleç yerinde, kuyruk yok", !cagrilar.some((c) => c.ad === "depo_tarama_ilerle" || c.ad === "enqueue_orphans") && r.yetim === 0 && !r.bitti);
  const eskiDb = sahteRpc({}, "depo_tarama_imlec");
  const r2 = await new YetimTarayici(eskiDb.rpc, async () => ({ nesneler: [], sonAnahtar: null, bitti: true })).tekDosyaTara("varlik/");
  check("veritabanı 53 değilse desteksiz (eski alan görseli yolu)", r2.desteksiz === true);
}

console.log("\n=== ESKİ VERİTABANI VE YARIDA KESİLME ===");
{
  const { rpc } = sahteRpc({}, "depo_tarama_imlec");
  let listelendi = false;
  const t = new YetimTarayici(rpc, async () => { listelendi = true; return { nesneler: [], sonAnahtar: null, bitti: true }; });
  const r = await t.onekTara("media/");
  check("uç yoksa desteksiz, liste çekilmiyor", r.desteksiz === true && !listelendi);

  const ac = new AbortController();
  const b = sahteRpc({
    depo_tarama_imlec: () => "",
    storage_keys_exist: () => { ac.abort(); return []; },
  });
  const t2 = new YetimTarayici(b.rpc, async () => ({
    nesneler: [
      { key: "media/2026/11/01/K/A/x.avif", degisti: eski },
      { key: "media/2026/11/01/K/B/x.avif", degisti: eski },
      { key: "media/2026/11/01/K/C/x.avif", degisti: eski },
    ],
    sonAnahtar: "media/2026/11/01/K/C/x.avif", bitti: false,
  }), { simdi: () => SIMDI, parca: 1 });
  await t2.onekTara("media/", ac.signal);
  check("yarıda kesilince imleç ilerlemiyor", !b.cagrilar.some((c) => c.ad === "depo_tarama_ilerle"));
}

console.log("\n=== CDN ÖNBELLEK TEMİZLİĞİ ===");
{
  check("adres: kök yolu korunuyor, bölümler kodlanıyor",
    cdnAdresi("https://cdn.ornek.com/haber-medya/", "news/2026/11/02/a b.jpg") === "https://cdn.ornek.com/haber-medya/news/2026/11/02/a%20b.jpg");

  let cagri = 0;
  const kapali = new CdnTemizleyici(null);
  const k0 = await kapali.temizle(["a/b.jpg"]);
  check("yapılandırma yoksa hiçbir istek yok", !kapali.acik && k0.temizlenen === 0 && cagri === 0);

  const govdeler: string[][] = [];
  const basliklar: string[] = [];
  const adresler: string[] = [];
  const sahteFetch = (async (url: string | URL, init?: RequestInit) => {
    cagri++;
    adresler.push(String(url));
    basliklar.push(String((init?.headers as Record<string, string>)?.Authorization ?? ""));
    govdeler.push(JSON.parse(String(init?.body)).files);
    return new Response(JSON.stringify({ success: true, result: { id: "x" } }), { status: 200 });
  }) as typeof fetch;
  const cdn = new CdnTemizleyici({
    zoneId: "bolge1", apiToken: "gizli-belirtec", cdnBase: "https://medya.ornek.com",
    fetchFn: sahteFetch, bekle: async () => {}, aralikMs: 0,
  });
  const anahtarlar = Array.from({ length: 65 }, (_, i) => `media/2026/11/01/K/A/v${i}.avif`);
  const s = await cdn.temizle([...anahtarlar, anahtarlar[0]!, "  "]);
  check("65 adres 30'luk partilerde (3 istek), yinelenen ve boş atılıyor",
    cagri === 3 && govdeler.map((g) => g.length).join(",") === `${CDN_PARTI},${CDN_PARTI},5` && s.istenen === 65 && s.temizlenen === 65);
  check("istek doğru uca ve belirteçle", adresler.every((u) => u === "https://api.cloudflare.com/client/v4/zones/bolge1/purge_cache")
    && basliklar.every((b) => b === "Bearer gizli-belirtec"));
  check("tam CDN adresleri gönderiliyor", govdeler[0]?.[0] === "https://medya.ornek.com/media/2026/11/01/K/A/v0.avif");

  /* 429 → bir kez bekle, sonra başarı */
  let n429 = 0;
  const bekleyen: number[] = [];
  const cdn429 = new CdnTemizleyici({
    zoneId: "z", apiToken: "t", cdnBase: "https://m.ornek.com",
    fetchFn: (async () => {
      n429++;
      return n429 === 1
        ? new Response("{}", { status: 429, headers: { "retry-after": "3" } })
        : new Response(JSON.stringify({ success: true }), { status: 200 });
    }) as typeof fetch,
    bekle: async (ms) => { bekleyen.push(ms); },
  });
  const s429 = await cdn429.temizle(["news/a.jpg"]);
  check("429'da Retry-After kadar bekleyip yeniden deniyor", n429 === 2 && bekleyen[0] === 3000 && s429.temizlenen === 1);

  /* Ret: başarısız sayılıyor, silme işi bozulmuyor (yalnız sayı) */
  const cdnRet = new CdnTemizleyici({
    zoneId: "z", apiToken: "t", cdnBase: "https://m.ornek.com",
    fetchFn: (async () => new Response(JSON.stringify({ success: false, errors: [{ code: 10000, message: "Authentication error" }] }), { status: 403 })) as typeof fetch,
    bekle: async () => {},
  });
  const sRet = await cdnRet.temizle(["news/a.jpg", "news/b.jpg"]);
  check("yetkisiz belirteç: hata sayılıyor, istisna atılmıyor", sRet.hata === 2 && sRet.temizlenen === 0);
}

console.log(`\n${pass} geçti, ${fail} kaldı`);
if (fail > 0) process.exit(1);
