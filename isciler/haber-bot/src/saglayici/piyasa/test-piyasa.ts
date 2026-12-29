/**
 * Piyasa sağlayıcıları sınavı (yama 278).
 *
 *   npx tsx src/saglayici/piyasa/test-piyasa.ts
 *
 * Ağ YOK: sahte fetch. Yanıt örnekleri sağlayıcı belgelerinden
 * (MarketCore v1.1, TCMB today.xml, CoinGecko simple/price).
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

const { RateLimiter, MemoryStore } = await import("../../lib/rate-limit.js");
const { BotError } = await import("../../lib/errors.js");
const { PiyasalarSaglayici, piyasalarSeriCoz } = await import("./piyasalar.js");
const { MarketCoreSaglayici } = await import("./marketcore.js");
const { tcmbCoz } = await import("./tcmb.js");
const { coingeckoCoz } = await import("./coingecko.js");
const { PiyasaDongusu, SERI_KODLARI } = await import("./dongu.js");
const { istanbulGunu, seciliSeriKodu, TROY_ONS_GRAM } = await import("./tipler.js");
const { _cozucuAyarla } = await import("../guvenli-adres.js");
/* Sınavda DNS yok: "ozel." ile başlayan alan özel ağa çözülüyor */
_cozucuAyarla(async (h) => (h.startsWith("ozel.") ? [{ address: "10.1.2.3" }] : [{ address: "93.184.216.34" }]));
type Kayit = import("../tipler.js").SaglayiciKaydi;

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}
const kisici = () => new RateLimiter(new MemoryStore(), "sinav");
function kayit(p: Partial<Kayit> & Pick<Kayit, "id" | "tip">): Kayit {
  return { tur: "piyasa", ad: p.id, etkin: true, oncelik: 10, ayar: {}, kaynakSlug: null, durum: {}, sirlar: {}, cozulemeyen: [], ...p } as Kayit;
}
const json = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { "content-type": "application/json" } });

/* ═══════════ Piyasalar ═══════════ */
console.log("\n=== PİYASALAR ===");
const seri = piyasalarSeriCoz([
  { Tarih: "02-01-2026", TP_DK_USD_S_YTL: "35,1234" },
  { Tarih: "03-01-2026", TP_DK_USD_S_YTL: null },
  { Tarih: "2026-01-01", TP_DK_USD_S_YTL: 35.0 },
], "TP.DK.USD.S.YTL");
check("seri: boş gün atlandı, sıralı, virgül ondalık", seri.length === 2 && seri[0].tarih === "2026-01-01" && seri[1].deger === 35.1234, seri);
let pBaslik: Record<string, string> = {};
const pFetch: typeof fetch = async (g, init) => {
  pBaslik = (init?.headers ?? {}) as Record<string, string>;
  const u = new URL(String(g));
  if (pBaslik["x-api-key"] !== "pk-dogru") return json({ error: "unauthorized" }, 401);
  if (u.pathname === "/v1/rates") return json({ date: "2026-01-15", data: [{ code: "USD", forexSelling: 35.2, unit: 1 }] });
  if (u.pathname === "/v1/metals") return json({ data: [{ id: "altin", spot: { tryPerGram: 3000 } }] });
  if (u.pathname === "/v1/crypto") return json({ usdTry: 35.2, data: [{ symbol: "BTC", try: 3_500_000 }] });
  if (u.pathname === "/v1/gold") return json({ data: { ceyrek: { alis: 5000 } } });
  if (u.pathname === "/v1/series") return json({ data: [{ Tarih: "15-01-2026", TP_DK_EUR_S_YTL: "38.1" }] });
  return json({}, 404);
};
const p = new PiyasalarSaglayici(kayit({ id: "piyasalar", tip: "piyasalar", sirlar: { api_anahtari: "pk-dogru" } }), kisici(), pFetch);
const pk = await p.kurlar();
check("kurlar + x-api-key", pk?.data[0]?.code === "USD" && pBaslik["x-api-key"] === "pk-dogru");
check("madenler", (await p.madenler())?.data[0]?.id === "altin");
check("kripto", (await p.kripto())?.data[0]?.symbol === "BTC");
check("altınlar (nesne → dizi)", (await p.altinlar())?.data.length === 1);
check("seri EUR", (await p.seri("EUR", 30))?.[0]?.deger === 38.1);
const pYanlis = new PiyasalarSaglayici(kayit({ id: "piyasalar", tip: "piyasalar", sirlar: { api_anahtari: "yanlis" } }), kisici(), pFetch);
let e401: unknown = null;
try { await pYanlis.kurlar(); } catch (e) { e401 = e; }
check("401 → kalıcı ve kritik", e401 instanceof BotError && !e401.retryable && e401.critical, e401);
check("anahtarsız hazır değil", new PiyasalarSaglayici(kayit({ id: "piyasalar", tip: "piyasalar" }), kisici(), pFetch).eksik() !== null);
check("sınama", (await p.sina()).ok);

/* ═══════════ MarketCore ═══════════ */
console.log("\n=== MARKETCORE ===");
const T = 1764230400000;
let mcYetki = "";
const mcFetch: typeof fetch = async (g, init) => {
  mcYetki = ((init?.headers ?? {}) as Record<string, string>).Authorization ?? "";
  const u = new URL(String(g));
  if (mcYetki !== "Bearer mk_test_dogru") return json({ error: { code: "UNAUTHORIZED" } }, 401);
  if (u.pathname === "/v1/me") return json({ data: { project: { name: "Kuzeybatı" }, scopes: ["quotes", "candles", "symbols"], limits: { perMinute: 600 } } });
  if (u.pathname === "/v1/rates") {
    const quote = u.searchParams.get("quote");
    const varliklar = (u.searchParams.get("assets") ?? "").split(",");
    const tablo: Record<string, Record<string, { rate: number; type: string; name: string; changePct: number }>> = {
      TRY: {
        USD: { rate: 42.3812, type: "fiat", name: "ABD Doları", changePct: 0.14 },
        EUR: { rate: 46.1, type: "fiat", name: "Euro", changePct: -0.2 },
        GAU: { rate: 5651.02, type: "metal", name: "Gram Altın", changePct: -0.31 },
        XAG: { rate: 1500, type: "metal", name: "Gümüş", changePct: 1.1 },
        BTC: { rate: 4089727.7, type: "crypto", name: "Bitcoin", changePct: -0.49 },
      },
      USD: {
        BTC: { rate: 96500, type: "crypto", name: "Bitcoin", changePct: -0.5 },
        XAU: { rate: 4150, type: "metal", name: "Altın (ons)", changePct: 0.2 },
        XAG: { rate: 35.4, type: "metal", name: "Gümüş (ons)", changePct: 1.0 },
      },
    };
    const satirlar = varliklar.filter((v) => tablo[quote!]?.[v]).map((v) => ({ asset: v, path: [`${v}${quote}`], time: T, ...tablo[quote!][v] }));
    return json({ data: satirlar, meta: { quote } });
  }
  /* 36: katalog ve seçilenlerin fiyatı */
  if (u.pathname === "/v1/asset-classes") return json({ data: [{ type: "forex", count: 2 }, { type: "crypto", count: 1 }, { type: "bist", name: "BIST" }] });
  if (u.pathname === "/v1/symbols") {
    const ofs = Number(u.searchParams.get("offset") ?? 0);
    return json({ data: ofs ? [] : [
      { symbol: "USDTRY", name: "Dolar / Türk Lirası", shortName: "USD/TRY", type: "forex", base: "USD", quote: "TRY", logo: "https://cdn.ornek-mc.com/usd.svg" },
      { symbol: "EURUSD", name: "Euro / Dolar", shortName: "EUR/USD", type: "forex", base: "EUR", quote: "USD", logo: "javascript:alert(1)" },
      { symbol: "BTCUSDT", name: "Bitcoin", shortName: "BTC/USDT", type: "crypto" },
      { symbol: "THYAO", name: "Türk Hava Yolları", type: "bist" },
      { symbol: "bozuk sembol!", name: "x", type: "forex" },
    ], meta: { total: 5, limit: 1000, offset: 0 } });
  }
  if (u.pathname === "/v1/quotes") {
    const istenen = (u.searchParams.get("symbols") ?? "").split(",");
    const fiyat: Record<string, number> = { EURUSD: 1.0832, THYAO: 312.5 };
    return json({ data: istenen.map((s) => ({ symbol: s, price: fiyat[s] ?? null, changePercent: 0.4, time: T, marketStatus: "open" })) });
  }
  if (u.pathname === "/v1/candles/USDTRY") {
    return json({ data: [
      { t: T - 2 * 86_400_000, o: 41, h: 41.3, l: 40.9, c: 41.1, v: 0 },
      { t: T - 86_400_000, o: 41.1, h: 41.4, l: 41, c: 41.2, v: 0 },
      { t: T, o: 41.2, h: 41.5, l: 41.1, c: 41.23, v: 0 },
    ], meta: { symbol: "USDTRY", resolution: "1d" } });
  }
  return json({ error: "yok" }, 404);
};
const mc = new MarketCoreSaglayici(kayit({ id: "marketcore", tip: "marketcore", ayar: { adres: "https://api.ornek-mc.com" }, sirlar: { api_anahtari: "mk_test_dogru" } }), kisici(), mcFetch);
const mk = await mc.kurlar();
check("MC kurlar: yalnız fiat, Bearer", mk?.data.length === 2 && mcYetki === "Bearer mk_test_dogru", mk);
check("MC kur alanları (sitenin şekli)", mk?.data[0]?.code === "USD" && mk.data[0].oneUnitTry === 42.3812 && mk.data[0].change?.pct === 0.14, mk?.data[0]);
check("MC kur tarihi İstanbul günü", mk?.date === istanbulGunu(T));
const mm = await mc.madenler();
const altin = mm?.data.find((m) => m.id === "altin");
const gumus = mm?.data.find((m) => m.id === "gumus");
check("MC altın: GAU zaten TL/gram", altin?.spot?.tryPerGram === 5651.02 && altin.spot.usdPerOunce === 4150, altin);
check("MC gümüş: ons → gram", Math.abs((gumus?.spot?.tryPerGram ?? 0) - 1500 / TROY_ONS_GRAM) < 1e-9, gumus);
const mkr = await mc.kripto();
check("MC kripto: TL + USD + usdTry", mkr?.data[0]?.symbol === "BTC" && mkr.data[0].try === 4089727.7 && mkr.data[0].usd === 96500 && mkr.usdTry === 42.3812, mkr);
const ms = await mc.seri("USD", 30);
check("MC seri: günlük kapanış", ms?.length === 3 && ms[2].deger === 41.23, ms);
check("78: MC sembol serisi (seçilen değer) ve maden/kripto serisi", (await mc.sembolSerisi("USDTRY", 30))?.length === 3 && (await mc.ekSeri("altin", 30)) === null
  && (await mc.ekSeri("tanimsiz", 30)) === null && (await mc.sembolSerisi("bozuk sembol!", 30)) === null);
check("78: seri kodu veritabanıyla aynı kural", seciliSeriKodu("bin:btc-usdt") === "MCBINBTCUSDT");
const msi = await mc.sina();
check("MC sınama /v1/me", msi.ok && (msi.ayrinti?.proje === "Kuzeybatı"), msi);
const kat = await mc.katalog();
check("MC katalog: sınıflar Türkçe adlı", kat?.siniflar.map((c) => c.ad).join(",") === "Döviz,Kripto,Borsa İstanbul", kat?.siniflar);
check("MC katalog: bozuk sembol ve güvensiz logo atıldı", kat?.data.length === 4 && kat.data[1]?.l === null && kat.data[0]?.l === "https://cdn.ornek-mc.com/usd.svg", kat?.data);
check("MC katalog: sınıf adedi boşsa sayıldı", kat?.siniflar.find((c) => c.tur === "bist")?.adet === 1, kat?.siniflar);
const tek = await mc.teklifler(["EURUSD", "THYAO", "YOK", "bozuk sembol!"]);
check("MC teklif: yalnız fiyatı olanlar", tek?.length === 2 && tek[0]?.symbol === "EURUSD" && tek[0].price === 1.0832, tek);
check("MC teklif: boş seçimde istek yok", (await mc.teklifler([])) === null);
check("MC adressiz hazır değil", new MarketCoreSaglayici(kayit({ id: "marketcore", tip: "marketcore", sirlar: { api_anahtari: "x" } }), kisici(), mcFetch).eksik() !== null);
check("MC altın türü yeteneği yok (Piyasalar'a düşer)", !mc.yetenekler.has("altinlar"));
{
  let cagrildi = false;
  const ozelMc = new MarketCoreSaglayici(kayit({ id: "marketcore", tip: "marketcore", ayar: { adres: "https://ozel.ornek-mc.com" },
    sirlar: { api_anahtari: "mk_test_dogru" } }), kisici(), (async () => { cagrildi = true; return json({}); }) as typeof fetch);
  let kod: string | null = null;
  try { await ozelMc.kurlar(); } catch (e) { kod = e instanceof BotError ? (e.code ?? null) : "baska"; }
  check("MC: özel ağa çözülen adrese istek YOK (anahtar gitmez)", kod === "PRIVATE_ADDRESS" && !cagrildi, kod);
}

/* ═══════════ TCMB ═══════════ */
console.log("\n=== TCMB ===");
const tcmb = tcmbCoz(`<?xml version="1.0" encoding="UTF-8"?>
<Tarih_Date Tarih="27.11.2026" Date="11/27/2026" Bulten_No="2026/224">
 <Currency CrossOrder="0" Kod="USD" CurrencyCode="USD"><Unit>1</Unit><Isim>ABD DOLARI</Isim><CurrencyName>US DOLLAR</CurrencyName>
  <ForexBuying>50.6044</ForexBuying><ForexSelling>50.6955</ForexSelling><BanknoteBuying>50.5689</BanknoteBuying><BanknoteSelling>50.7716</BanknoteSelling>
  <CrossRateUSD/><CrossRateOther/></Currency>
 <Currency CrossOrder="1" Kod="JPY" CurrencyCode="JPY"><Unit>100</Unit><Isim>JAPON YENİ</Isim><CurrencyName>JAPENESE YEN</CurrencyName>
  <ForexBuying>32.1</ForexBuying><ForexSelling>32.5</ForexSelling><BanknoteBuying/><BanknoteSelling/><CrossRateUSD>155.2</CrossRateUSD><CrossRateOther/></Currency>
 <Currency CrossOrder="2" Kod="XDR" CurrencyCode="XDR"><Unit>1</Unit><Isim>ÖZEL ÇEKME HAKKI</Isim><ForexBuying>66</ForexBuying><ForexSelling/></Currency>
</Tarih_Date>`);
check("TCMB: tarih", tcmb?.date === "2026-11-27", tcmb?.date);
check("TCMB: XDR atlandı", tcmb?.data.length === 2);
check("TCMB: USD alanları", tcmb?.data[0]?.forexSelling === 50.6955 && tcmb.data[0].banknoteBuying === 50.5689);
check("TCMB: JPY 100 birim → tek birim TL", Math.abs((tcmb?.data[1]?.oneUnitTry ?? 0) - 0.325) < 1e-12 && tcmb?.data[1]?.unit === 100, tcmb?.data[1]);

/* ═══════════ CoinGecko ═══════════ */
console.log("\n=== COINGECKO ===");
const cg = coingeckoCoz({
  bitcoin: { usd: 76975, usd_24h_change: -1.4, try: 3_900_000, try_24h_change: -1.3, last_updated_at: 1779092258 },
  tether: { usd: 1, try: 42.4 },
  bilinmeyen: { usd: 1 },
});
check("CG: BTC alanları", cg?.data[0]?.symbol === "BTC" && cg.data[0].try === 3_900_000 && cg.data[0].changePct24h === -1.3, cg);
check("CG: USDT yalnız usdTry için", cg?.usdTry === 42.4 && !cg?.data.some((x) => x.symbol === "USDT"));
check("CG: saniye → ISO", cg?.data[0]?.lastUpdated === new Date(1779092258 * 1000).toISOString());

/* ═══════════ yedekleme döngüsü ═══════════ */
console.log("\n=== YEDEKLEME DÖNGÜSÜ ===");
/* devre kesici sınanıyor: yeniden deneme kapalı (yama 316 ayarı; ayrıca aşağıda sınanıyor) */
const kayitlar: Kayit[] = [
  kayit({ id: "piyasalar", tip: "piyasalar", oncelik: 10, ayar: { yeniden_deneme: 0 }, sirlar: { api_anahtari: "pk-dogru" } }),
  kayit({ id: "marketcore", tip: "marketcore", oncelik: 20, ayar: { adres: "https://api.ornek-mc.com", yeniden_deneme: 0 }, sirlar: { api_anahtari: "mk_test_dogru" } }),
];
let piyasalarCalisiyor = false;
let piyasalarIstek = 0;
const karmaFetch: typeof fetch = async (g, init) => {
  const u = new URL(String(g));
  if (u.hostname === "piyasa.rovandcloud.com") {
    piyasalarIstek++;
    if (!piyasalarCalisiyor) return new Response("", { status: 503 });
    return pFetch(g, init);
  }
  return mcFetch(g, init);
};
const yazilan: Array<{ tur: string; saglayici: string }> = [];
const durumlar: Array<{ id: string; ok: boolean }> = [];
const sahteDepo = {
  veritabaniEski: false,
  async yenile() {},
  piyasaKayitlari: () => kayitlar,
  kayit: (id: string) => kayitlar.find((k) => k.id === id),
  async durumYaz(id: string, ok: boolean) { durumlar.push({ id, ok }); },
} as unknown as import("../depo.js").SaglayiciDeposu;
const sahteSb = { from: () => ({ select: async () => ({ data: [], error: null }) }), rpc: async () => ({ data: null, error: null }) } as unknown as import("@supabase/supabase-js").SupabaseClient;
/* yama 280: ölçüm — sağlayıcının yanıtı sayılıyor (başarılı/başarısız, kalem) */
const olculen: Array<{ id: string; ok: boolean; ms?: number; oge?: number }> = [];
const dongu = new PiyasaDongusu(sahteSb, sahteDepo, kisici(), karmaFetch, async (tur, _v, saglayici) => { yazilan.push({ tur, saglayici }); },
  { kaydet: (id, r) => { olculen.push({ id, ...r }); } });
const ctrl = new AbortController();
await dongu.tur(ctrl.signal);
const bul = (t: string) => yazilan.find((y) => y.tur === t)?.saglayici;
check("ölçüm: düşen birincil hata olarak sayıldı", olculen.some((o) => o.id === "piyasalar" && !o.ok), olculen.slice(0, 4));
check("ölçüm: yedekten gelen yanıt başarılı ve kalemli", olculen.some((o) => o.id === "marketcore" && o.ok && (o.oge ?? 0) > 0), olculen.filter((o) => o.id === "marketcore").slice(0, 3));
check("ölçüm: süre sayı", olculen.every((o) => typeof o.ms === "number" && o.ms >= 0));
check("birincil düşünce kurlar MarketCore'dan", bul("kurlar") === "marketcore", yazilan);
check("madenler ve kripto da yedekten", bul("madenler") === "marketcore" && bul("kripto") === "marketcore");
check("altın türünü yalnız Piyasalar veriyor: yazılmadı", bul("altinlar") === undefined);
check("seriler yedekten (USD var, diğerleri MC'de yok)", bul("seri:USD") === "marketcore", yazilan.filter((y) => y.tur.startsWith("seri:")));
check("başarısızlık durumu yazıldı", durumlar.some((d) => d.id === "piyasalar" && !d.ok));
/* 37: MarketCore'un vermediği seriler (boş yanıt) sağlayıcı hatası değil; yarım gün sonra yeniden sorulur */
check("37: olmayan seri MarketCore'a hata yazmadı", !durumlar.some((d) => d.id === "marketcore" && !d.ok), durumlar.filter((d) => d.id === "marketcore"));
check("37: olmayan seri yarım gün ertelendi", [...(dongu as unknown as { sonraki: Map<string, number> }).sonraki.entries()]
  .some(([k, t]) => k.startsWith("seri:") && k !== "seri:USD" && t - Date.now() > 11 * 3600_000));
const ilkIstek = piyasalarIstek;
check(`devre kesici: 3 hatadan sonra Piyasalar atlandı (${ilkIstek} istek, ${4 + SERI_KODLARI.length} tür)`, ilkIstek <= 3 * 2, ilkIstek);
/* zamanlar: hemen ikinci tur yeni istek atmıyor */
yazilan.length = 0;
await dongu.tur(ctrl.signal);
check("aralık dolmadan yeniden çekilmiyor", yazilan.length === 0, yazilan);

/* birincil geri gelince öncelik ona */
piyasalarCalisiyor = true;
const dongu2 = new PiyasaDongusu(sahteSb, sahteDepo, kisici(), karmaFetch, async (tur, _v, saglayici) => { yazilan.push({ tur, saglayici }); });
yazilan.length = 0;
await dongu2.tur(ctrl.signal);
check("birincil çalışırken kurlar Piyasalar'dan", bul("kurlar") === "piyasalar", yazilan);
check("altın türleri Piyasalar'dan", bul("altinlar") === "piyasalar");

/* ═══════════ yama 316: yeniden deneme, birincile dönüş, günlük tavan ═══════════ */
console.log("\n=== ÇALIŞMA AYARLARI ===");
{
  piyasalarCalisiyor = false;
  piyasalarIstek = 0;
  kayitlar[0]!.ayar = { yeniden_deneme: 2, birincile_don: false };
  const bekleme: number[] = [];
  const { OlcumToplayici } = await import("../olcum.js");
  const olcum = new OlcumToplayici(async () => undefined);
  const yaz3: Array<{ tur: string; saglayici: string }> = [];
  const d3 = new PiyasaDongusu(sahteSb, sahteDepo, kisici(), karmaFetch, async (tur, _v, saglayici) => { yaz3.push({ tur, saglayici }); },
    olcum, async (ms) => { bekleme.push(ms); });
  await d3.tur(ctrl.signal);
  check("yeniden deneme: geçici hatada (503) birincil 2 kez daha denendi, sonra yedeğe geçildi",
    yaz3.find((y) => y.tur === "kurlar")?.saglayici === "marketcore" && bekleme.slice(0, 2).join(",") === "2000,4000", { bekleme: bekleme.slice(0, 4) });
  /* birincil düzeldi ama "birincile dön" kapalı: aynı tür yedekle sürer */
  piyasalarCalisiyor = true;
  /* devre kesici (sağlayıcı başına, seri hatalarından açılmış olabilir) bu sınavın konusu değil */
  const d4 = d3 as unknown as { sonraki: Map<string, number>; kesiciler: Map<string, unknown> };
  d4.sonraki.clear();
  d4.kesiciler.clear();
  yaz3.length = 0;
  await d3.tur(ctrl.signal);
  check("birincile_don kapalı: birincil düzelse de kurlar yedekten sürer", yaz3.find((y) => y.tur === "kurlar")?.saglayici === "marketcore", yaz3.slice(0, 3));
  kayitlar[0]!.ayar = { yeniden_deneme: 0, birincile_don: true };
  d4.sonraki.clear();
  d4.kesiciler.clear();
  yaz3.length = 0;
  await d3.tur(ctrl.signal);
  check("birincile_don açık: birincile dönülür", yaz3.find((y) => y.tur === "kurlar")?.saglayici === "piyasalar", yaz3.slice(0, 3));
  /* günlük tavan: dolunca atlanır, KOTA_ASILDI yazılır */
  kayitlar[0]!.ayar = { yeniden_deneme: 0, gunluk_istek_tavani: 1 };
  const durumSay = durumlar.length;
  d4.sonraki.clear();
  d4.kesiciler.clear();
  yaz3.length = 0;
  await d3.tur(ctrl.signal);
  check("günlük tavan: dolan sağlayıcı atlanır, yedek çalışır", olcum.gunluk.sayi("piyasalar") >= 1
    && yaz3.find((y) => y.tur === "kurlar")?.saglayici === "marketcore" && durumlar.length > durumSay, { yaz3: yaz3.slice(0, 3) });
  kayitlar[0]!.ayar = { yeniden_deneme: 0 };
}

console.log(`\n${"=".repeat(40)}\nGEÇTİ: ${pass}   KALDI: ${fail}\n`);
if (fail > 0) process.exit(1);
