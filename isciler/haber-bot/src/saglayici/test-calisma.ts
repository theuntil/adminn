/**
 * Ortak çalışma ayarları ve haber süzgeçleri sınavı (yama 316 · Faz 6 · denetim 6.4.1).
 *
 *   npx tsx src/saglayici/test-calisma.ts
 *
 * Ağ YOK. Her panel ayarının işçide gerçekten uygulandığını tek tek sınar; öntanımların
 * manifestle (saglayicilar/turler.gen.json) aynı olduğunu da denetler.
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

const { readFileSync, existsSync } = await import("node:fs");
const { join, dirname } = await import("node:path");
const { fileURLToPath } = await import("node:url");
const { calismaAyari, denemeli, GunlukSayac, turkiyeGunu } = await import("./calisma.js");
const { haberSuzgeci, suz, baslikBenzerligi, kisaImza } = await import("./haber/suzgec.js");
const { classifyHttp } = await import("../lib/errors.js");
const { kaynakMedyaAyari, GORSEL_BASAMAKLARI, VIDEO_BASAMAKLARI } = await import("../media/media-worker.js");
const { AI_CALISMA, AiZinciri } = await import("../ai/llm/zincir.js");
const { PIYASA_CALISMA } = await import("./piyasa/dongu.js");
const { OlcumToplayici } = await import("./olcum.js");
const { _cozucuAyarla } = await import("./guvenli-adres.js");
_cozucuAyarla(async () => [{ address: "93.184.216.34" }]);

let pass = 0;
let fail = 0;
function check(ad: string, kosul: boolean, ek?: unknown) {
  if (kosul) { pass++; console.log("  ok  ", ad); } else { fail++; console.log("  KALDI", ad, ek ?? ""); }
}
const hata = async (f: () => Promise<unknown>) => { try { await f(); return null; } catch (e) { return e; } };

/* ── manifest öntanımları işçiyle aynı ── */
{
  const yol = join(dirname(fileURLToPath(import.meta.url)), "../../../../saglayicilar/turler.gen.json");
  if (!existsSync(yol)) {
    check("manifest dosyası bulunamadı (depo dışında koşuyor)", true);
  } else {
    const gen = JSON.parse(readFileSync(yol, "utf8")) as { turler: Array<{ tip: string; hizmet?: string; ayarlar: Array<{ ad: string; ontanim?: unknown }> }> };
    const ont = (tip: string, ad: string) => gen.turler.find((m) => m.tip === tip)?.ayarlar.find((a) => a.ad === ad)?.ontanim;
    /* 36: haber kaynaklarında çalışma ayarı panelde yok (işçinin öntanımı 20 sn, 2 deneme) */
    check("haber kaynağında çalışma ayarı yok", ont("aa", "zaman_asimi_sn") === undefined && ont("iha", "yeniden_deneme") === undefined
      && !gen.turler.find((m) => m.tip === "iha")?.ayarlar.some((a) => a.ad === "zaman_asimi_sn"));
    check("öntanım: yapay zekâ çalışma işçiyle aynı", ["openai", "anthropic", "uyumlu"].every((t) =>
      ont(t, "zaman_asimi_sn") === AI_CALISMA.zamanAsimiSn && ont(t, "yeniden_deneme") === AI_CALISMA.yenidenDeneme));
    check("öntanım: piyasa çalışma işçiyle aynı", ["piyasalar", "marketcore", "tcmb", "coingecko"].every((t) =>
      ont(t, "zaman_asimi_sn") === PIYASA_CALISMA.zamanAsimiSn && ont(t, "yeniden_deneme") === PIYASA_CALISMA.yenidenDeneme));
    check("öntanım: haber süzgeci işçiyle aynı (video: AA kapalı, İHA/RSS açık)",
      ont("aa", "video") === false && ont("iha", "video") === true && ont("rss", "video") === true
      && ont("iha", "en_fazla") === 50 && ont("iha", "ilk_pencere_dk") === 60
      && ont("iha", "telif_alt_metin") === true && ont("iha", "fotograf") === true);
    /* 36: uyarı eşiği ve kanalı merkezi (bildirim tercihleri); hiçbir türde ayar değil. Benzer haber eşiği ve medya kalitesi kaynakta yok */
    const yasakli = ["hata_esigi", "uyari_kanali", "tekrar_esigi", "taslak_saklama_gun", "cikti_bicimi", "en_buyuk_kenar_px", "kalite", "video_cozunurluk"];
    check("uyarı ve kaynak başına medya ayarı hiçbir türde yok; tavan 0 (sınırsız)",
      !gen.turler.some((m) => m.ayarlar.some((a) => yasakli.includes(a.ad))) && ont("openai", "gunluk_istek_tavani") === 0);
    /* yama 317l (30v): e-postada tek sağlayıcı — Stalwart; e-posta hesabı türleri (SMTP dahil) kodda yok */
    check("posta: tek sağlayıcı Stalwart (uyarı eşiği ve kota öntanımları); SMTP ve emekli türler yok",
      ont("stalwart", "kota_yazar_mb") === 2048 && ont("stalwart", "kota_editor_mb") === 5120
      && ont("stalwart", "gonderim_siniri") === 100 && ont("stalwart", "birincile_don") === undefined
      && !gen.turler.some((m) => ["smtp", "resend", "hostinger", "kutu"].includes(m.tip) || m.hizmet === "mail"));
  }
}

/* ── çalışma ayarı okuma ── */
{
  const c0 = calismaAyari({}, { zamanAsimiSn: 20, yenidenDeneme: 2 });
  const c1 = calismaAyari({ zaman_asimi_sn: 7, yeniden_deneme: 0, birincile_don: false, gunluk_istek_tavani: 500 }, { zamanAsimiSn: 20, yenidenDeneme: 2 });
  const c2 = calismaAyari({ zaman_asimi_sn: 9999, yeniden_deneme: -3, gunluk_istek_tavani: "x" }, { zamanAsimiSn: 20, yenidenDeneme: 2 });
  check("çalışma ayarı: öntanım, değer, sınırlar", c0.zamanAsimiMs === 20_000 && c0.yenidenDeneme === 2 && c0.birincileDon && c0.gunlukTavan === 0
    && c1.zamanAsimiMs === 7000 && c1.yenidenDeneme === 0 && !c1.birincileDon && c1.gunlukTavan === 500
    && c2.zamanAsimiMs === 300_000 && c2.yenidenDeneme === 0 && c2.gunlukTavan === 0, [c0, c1, c2]);
}

/* ── günlük sayaç: Türkiye günü, tohumlama ── */
{
  let an = Date.parse("2026-12-09T20:59:00Z"); // 23:59 Türkiye
  const g = new GunlukSayac(() => an);
  g.tohumla({ a: 4, b: "2", c: -1 });
  g.artir("a");
  check("sayaç: tohum + artış", g.sayi("a") === 5 && g.sayi("b") === 2 && g.sayi("c") === 0);
  check("tavan: 5/5 doldu, 0 sınırsız", g.doldu("a", 5) && !g.doldu("a", 6) && !g.doldu("a", 0));
  an += 2 * 60_000; // 00:01 Türkiye
  check("Türkiye gece yarısı sıfırlanır", g.sayi("a") === 0 && turkiyeGunu(an) === "2026-12-10");
  const o = new OlcumToplayici(async () => undefined, () => an);
  o.kaydet("tcmb", { ok: true }); o.kaydet("tcmb", { ok: false });
  check("ölçüm her isteği güne sayar", o.gunluk.sayi("tcmb") === 2);
}

/* ── zaman aşımı ve yeniden deneme ── */
{
  const beklemeler: number[] = [];
  const beklet = async (ms: number) => { beklemeler.push(ms); };
  let n = 0;
  const r = await denemeli(async () => { n++; if (n < 3) throw classifyHttp(503, "feed_fetch"); return "tamam"; },
    { deneme: 2, zamanAsimiMs: 1000, beklet });
  check("geçici hata (503): 2 kez daha denendi, beklemeler 2 ve 4 sn", r === "tamam" && n === 3 && beklemeler.join(",") === "2000,4000", { n, beklemeler });
  n = 0;
  const e = await hata(() => denemeli(async () => { n++; throw classifyHttp(401, "feed_fetch"); }, { deneme: 3, zamanAsimiMs: 1000, beklet }));
  check("kalıcı hata (401) yeniden denenmez", n === 1 && (e as { code?: string })?.code === "HTTP_401");
  n = 0;
  /* AbortSignal.timeout zamanlayıcısı süreci ayakta tutmaz (unref): sınavda bir tutucu gerekir */
  const tutucu = setTimeout(() => undefined, 5000);
  const e2 = await hata(() => denemeli((sig) => new Promise((_c, red) => { n++; sig.addEventListener("abort", () => red(sig.reason)); }),
    { deneme: 1, zamanAsimiMs: 30, beklet }));
  clearTimeout(tutucu);
  check("zaman aşımı: istek kesilir, geçici sayılıp yeniden denenir, ileti süreyi söyler",
    n === 2 && e2 instanceof Error && e2.name === "TimeoutError" && /zaman aşımına/.test(e2.message), e2);
  const dis = new AbortController();
  n = 0;
  const e3 = await hata(() => denemeli(async () => { n++; dis.abort(new Error("kapanış")); throw classifyHttp(503, "feed_fetch"); },
    { deneme: 3, zamanAsimiMs: 1000, signal: dis.signal, beklet }));
  check("dış iptal (kapanış) yeniden denemeyi durdurur", n === 1 && e3 !== null);
}

/* ── haber süzgeçleri ── */
{
  const T = Date.parse("2026-12-09T12:00:00Z");
  const hb = (kod: string, baslik: string, dk: number, ek: Record<string, unknown> = {}) => ({
    haberKodu: kod, title: baslik, summary: null, body: [{ type: "paragraph" as const, text: "metin" }], bodyText: String(ek.metin ?? "metin"),
    kategori: null, ustKategori: null, sehir: null, sonDakika: false, publishedAt: new Date(T - dk * 60_000), updatedAt: null,
    photoAddedAt: null, contentHash: kod, raw: null,
    media: (ek.media as never) ?? [],
  });
  const S = (ayar: Record<string, unknown>, ilk = false) => haberSuzgeci(ayar, "AA — Anadolu Ajansı", ilk, { video: true });
  const KONU = ["ekonomi", "spor", "sağlık", "eğitim", "teknoloji", "kültür", "magazin", "dünya"];
  const liste = Array.from({ length: 8 }, (_, i) => hb(`k${i}`, `${KONU[i]} gündemi`, i * 10));
  const r1 = suz(liste, S({ en_fazla: 3 }), { simdi: T, sonBasliklar: [] });
  check("en_fazla: turda en çok N (en yeniler)", r1.items.map((x) => x.haberKodu).join(",") === "k0,k1,k2" && r1.elenen.fazla === 5);
  const r2 = suz(liste, S({ ilk_pencere_dk: 25 }, true), { simdi: T, sonBasliklar: [], varOlan: new Set(["k5"]) });
  check("ilk_pencere_dk: ilk turda eski YENİ haber alınmaz (var olan güncellenir)",
    r2.items.map((x) => x.haberKodu).join(",") === "k0,k1,k2,k5" && r2.elenen.eski === 4, r2.items.map((x) => x.haberKodu));
  const r2b = suz(liste, S({ ilk_pencere_dk: 25 }, false), { simdi: T, sonBasliklar: [] });
  check("ilk_pencere_dk: sonraki turlarda uygulanmaz", r2b.items.length === 8);
  const kl = [hb("a", "Ekonomide yeni karar", 1, { metin: "Merkez Bankası faizi açıkladı" }), hb("b", "Futbolda derbi", 2),
    hb("c", "İstanbul'da DEPREM", 3), hb("d", "Hava durumu", 4, { metin: "yarın yağmur" })];
  const r3 = suz(kl, S({ dahil_kelimeler: "faiz, deprem,yağmur", haric_kelimeler: "hava durumu" }), { simdi: T, sonBasliklar: [] });
  check("dahil/hariç kelime: başlık ve metinde, Türkçe büyük-küçük harf", r3.items.map((x) => x.haberKodu).join(",") === "a,c" && r3.elenen.kelime === 2,
    r3.items.map((x) => x.haberKodu));
  check("benzerlik: aynı haber farklı yazım yüksek, farklı konu düşük",
    baslikBenzerligi("Merkez Bankası faiz kararını açıkladı", "Merkez Bankası faiz kararını açıkladı!") === 100
    && baslikBenzerligi("Merkez Bankası faiz kararını açıkladı", "Futbolda derbi heyecanı") === 0);
  const yeni = [hb("x1", "Merkez Bankası faiz kararını açıkladı", 1), hb("x2", "Bambaşka bir haber burada", 2),
    hb("x3", "Merkez Bankası faiz kararını açıkladı", 3), hb("e1", "Eski güncellenen haber başlığı", 4)];
  const r4 = suz(yeni, S({ tekrar_esigi: 85 }), {
    simdi: T, varOlan: new Set(["e1"]),
    sonBasliklar: [{ kod: "eski-9", baslik: "Bambaşka bir haber burada" }, { kod: "e1", baslik: "Eski güncellenen haber başlığı" }],
  });
  check("tekrar_esigi: 48 saatteki benzer başlık ve aynı turdaki eşi elenir; kendi güncellemesi geçer",
    r4.items.map((x) => x.haberKodu).join(",") === "x1,e1" && r4.elenen.tekrar === 2, r4.items.map((x) => x.haberKodu));
  /* 36: panelde ayar yok — kayıttaki eski 0 (kapalı) etkisiz, eşik sabit %85 */
  const r4b = suz(yeni, S({ tekrar_esigi: 0 }), { simdi: T, sonBasliklar: [{ kod: null, baslik: "Bambaşka bir haber burada" }] });
  check("tekrar_esigi kayıttan okunmaz: eşik sabit", r4b.elenen.tekrar === 2, r4b.items.map((x) => x.haberKodu));
  const md = (k: string, tip: "image" | "video", ek: Record<string, unknown> = {}) =>
    ({ externalKey: k, type: tip, url: `https://x/${k}`, sourceBytes: 1000, caption: null, order: 0, durationSec: null, posterUrl: null, ...ek });
  const m = [hb("m", "Medyalı", 1, { media: [md("f1", "image", { caption: "Kabine toplandı" }), md("f2", "image", { caption: "AA muhabiri" }),
    md("v1", "video", { durationSec: 600, sourceBytes: 50 * 1024 * 1024 }), md("v2", "video", { durationSec: 60, sourceBytes: 500 * 1024 * 1024 }),
    md("v3", "video", { durationSec: 30, sourceBytes: 5 * 1024 * 1024 })] })];
  const r5 = suz(m, S({ video_en_uzun_dk: 5, video_en_buyuk_mb: 100 }), { simdi: T, sonBasliklar: [] });
  const mm = r5.items[0]!.media;
  check("video sınırları: uzun ve büyük video alınmaz", mm.filter((x) => x.type === "video").map((x) => x.externalKey).join(",") === "v3", mm);
  check("telif_alt_metin: 'Foto: AA' eklenir, zaten varsa eklenmez",
    mm[0]!.caption === "Kabine toplandı (Foto: AA)" && mm[1]!.caption === "AA muhabiri" && kisaImza("İHA — İhlas Haber Ajansı") === "İHA");
  const r6 = suz(m, S({ fotograf: false, video: false }), { simdi: T, sonBasliklar: [] });
  check("fotograf/video kapalı: medya alınmaz", r6.items[0]!.media.length === 0 && r6.elenen.medya === 5);
  const r7 = suz(m, S({ telif_alt_metin: false, video: true }), { simdi: T, sonBasliklar: [] });
  check("telif kapalı: açıklama değişmez", r7.items[0]!.media[0]!.caption === "Kabine toplandı");
}

/* ── medya: kaynak ayarı genel ayarın üstüne ── */
{
  const genel = { image_format: "avif", image_quality: 60, video_max_height: 1080, video_skip_over_sec: 1200, video_max_bytes: 500 * 1048576 } as never;
  const k = kaynakMedyaAyari(genel, { cikti_bicimi: "webp", kalite: 82, en_buyuk_kenar_px: 1200, video_cozunurluk: "480", video_en_uzun_dk: 3, video_en_buyuk_mb: 50 });
  const g = kaynakMedyaAyari(genel, { cikti_bicimi: "genel", kalite: 0, en_buyuk_kenar_px: 0, video_cozunurluk: "genel", video_en_uzun_dk: 0 });
  const kk = k as unknown as Record<string, unknown>;
  const gg = g as unknown as Record<string, unknown>;
  check("medya: biçim, kalite, kenar, çözünürlük, süre, boyut kaynaktan",
    kk.image_format === "webp" && kk.image_quality === 82 && kk.image_max_edge === 1200 && kk.video_max_height === 480
    && kk.video_skip_over_sec === 180 && kk.video_max_bytes === 50 * 1048576, k);
  check("medya: 0 ve 'genel' genel ayarı bozmaz", gg.image_format === "avif" && gg.image_quality === 60 && gg.image_max_edge === undefined
    && gg.video_max_height === 1080 && gg.video_skip_over_sec === 1200);
  /* 64: kaynak sihirbazının kalite basamakları */
  const genel2 = { image_quality: 60, video_max_height: 1080, video_crf_short: 20, video_crf_long: 22, video_audio_kbps: 160 } as never;
  const d = kaynakMedyaAyari(genel2, { gorsel_kalite: "dusuk", video_kalite: "orta" }) as unknown as Record<string, unknown>;
  check("medya (64): gorsel_kalite dusuk → kalite 40; video_kalite orta → 720p, CRF 26/28, ses 128",
    d.image_quality === 40 && d.video_max_height === 720 && d.video_crf_short === 26 && d.video_crf_long === 28 && d.video_audio_kbps === 128, d);
  const o2 = kaynakMedyaAyari(genel2, { gorsel_kalite: "orijinal", video_kalite: "dusuk" }) as unknown as Record<string, unknown>;
  check("medya (64): orijinal → 90; video dusuk → 480p", o2.image_quality === 90 && o2.video_max_height === 480 && o2.video_audio_kbps === 96, o2);
  const z = kaynakMedyaAyari(genel2, { gorsel_kalite: "genel", video_kalite: "constructor" }) as unknown as Record<string, unknown>;
  check("medya (64): 'genel' ve bilinmeyen değer genel ayarı değiştirmez (nesne anahtarı sızmaz)",
    z.image_quality === 60 && z.video_max_height === 1080 && z.video_crf_short === 20 && z.video_audio_kbps === 160, z);
  /* panelin basamaklarıyla aynı sayılar (lib/bot-ayarlari.ts) */
  const panel = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../../../../src/lib/bot-ayarlari.ts"), "utf8");
  const pg = (k: string) => Number(new RegExp(`${k}: \\{ image_quality: (\\d+) \\}`).exec(panel)?.[1]);
  const pv = (k: string) => { const m = new RegExp(`${k}: \\{ video_max_height: (\\d+), video_crf_short: (\\d+), video_crf_long: (\\d+), video_audio_kbps: (\\d+) \\}`).exec(panel); return m ? m.slice(1).map(Number).join(",") : ""; };
  check("medya (64): basamaklar panelle aynı (Ayarlar › Haber botu)",
    ["orijinal", "orta", "dusuk"].every((k) => pg(k) === GORSEL_BASAMAKLARI.get(k)
      && pv(k) === [VIDEO_BASAMAKLARI.get(k)!.yukseklik, VIDEO_BASAMAKLARI.get(k)!.crfKisa, VIDEO_BASAMAKLARI.get(k)!.crfUzun, VIDEO_BASAMAKLARI.get(k)!.sesKbps].join(",")),
    ["orijinal", "orta", "dusuk"].map((k) => [k, pg(k), pv(k)]));
}

/* ── yapay zekâ zinciri: zaman aşımı, yeniden deneme, tavan, birincile dönüş ── */
{
  type K = { id: string; tur: "ai"; tip: "openai"; ad: string; etkin: boolean; oncelik: number; ayar: Record<string, unknown>;
    kaynakSlug: null; durum: Record<string, unknown>; sirlar: Record<string, string>; cozulemeyen: string[] };
  const kayit = (id: string, oncelik: number, ayar: Record<string, unknown>): K => ({ id, tur: "ai", tip: "openai", ad: id, etkin: true, oncelik,
    ayar: { model_analiz: "m-" + id, ...ayar }, kaynakSlug: null, durum: {}, sirlar: { api_anahtari: "sk-" + id }, cozulemeyen: [] });
  let kayitlar: K[] = [];
  const yazilan: Array<{ id: string; kod: unknown }> = [];
  const depo = {
    aiKayitlari: () => kayitlar,
    kayit: (id: string) => kayitlar.find((k) => k.id === id),
    durumYaz: async (id: string, _b: boolean, _i: string, _d: unknown, kod: unknown) => { yazilan.push({ id, kod }); },
  } as never;
  const istekler: Array<{ host: string; zaman: number }> = [];
  let senaryo: (host: string) => Response = () => new Response("{}", { status: 500 });
  const fetchFn = (async (_url: string | URL, init?: RequestInit) => {
    const govde = JSON.parse(String(init?.body ?? "{}"));
    istekler.push({ host: govde.model, zaman: 0 });
    return senaryo(govde.model);
  }) as typeof fetch;
  const olcum = new OlcumToplayici(async () => undefined);
  const beklemeler: number[] = [];
  const z = new AiZinciri(depo, fetchFn, Date.now, olcum, async (ms) => { beklemeler.push(ms); });
  const ayar = { analiz_enabled: true, ceviri_enabled: false, yedege_gec: true, analiz_saglayici: null, ceviri_saglayici: null } as never;
  const temel = { sistem: "S", kullanici: "K", temperature: 0, maxTokens: 50, timeoutSec: 999 };
  const fiyat = async () => null;
  const kaydet = async () => undefined;
  const tamam = () => new Response(JSON.stringify({ choices: [{ message: { content: '{"x":1}' }, finish_reason: "stop" }], usage: {} }), { status: 200 });

  kayitlar = [kayit("birinci", 1, { yeniden_deneme: 2, zaman_asimi_sn: 12 }), kayit("yedek", 2, {})];
  let sayac = 0;
  senaryo = (m) => (m === "m-birinci" && ++sayac <= 2 ? new Response(JSON.stringify({ error: { message: "yoğun" } }), { status: 503 }) : tamam());
  const r = await z.jsonCagri("analiz", ayar, temel, fiyat, kaydet);
  check("yapay zekâ: geçici hatada aynı sağlayıcı yeniden denenir (2 kez), yedeğe geçilmez",
    r.saglayici === "birinci" && istekler.map((x) => x.host).join(",") === "m-birinci,m-birinci,m-birinci" && beklemeler.join(",") === "2000,4000",
    { r: r.saglayici, istekler, beklemeler });

  /* birincile dönüş kapalı: yedekle devam */
  kayitlar = [kayit("birinci", 1, { yeniden_deneme: 0, birincile_don: false }), kayit("yedek", 2, { yeniden_deneme: 0 })];
  istekler.length = 0;
  senaryo = (m) => (m === "m-birinci" ? new Response(JSON.stringify({ error: { message: "yoğun" } }), { status: 503 }) : tamam());
  await z.jsonCagri("analiz", ayar, temel, fiyat, kaydet);
  senaryo = () => tamam();
  const r2 = await z.jsonCagri("analiz", ayar, temel, fiyat, kaydet);
  check("birincile_don kapalı: birincil düzelse de yedekle devam", r2.saglayici === "yedek"
    && istekler.map((x) => x.host).join(",") === "m-birinci,m-yedek,m-yedek", istekler);
  kayitlar[0]!.ayar.birincile_don = true;
  const r3 = await z.jsonCagri("analiz", ayar, temel, fiyat, kaydet);
  check("birincile_don açık: birincile dönülür", r3.saglayici === "birinci");

  /* günlük tavan */
  kayitlar = [kayit("birinci", 1, { yeniden_deneme: 0, gunluk_istek_tavani: 2 }), kayit("yedek", 2, { yeniden_deneme: 0 })];
  for (let i = 0; i < 3; i++) await z.jsonCagri("analiz", ayar, temel, fiyat, kaydet);
  check("günlük tavan: dolunca sıradakine geçilir, durum KOTA_ASILDI yazılır",
    olcum.gunluk.sayi("birinci") >= 2 && z.sira("analiz", ayar).map((x) => x.kayit.id).join(",") === "yedek"
    && yazilan.some((y) => y.id === "birinci" && y.kod === "KOTA_ASILDI"), { sira: z.sira("analiz", ayar).map((x) => x.kayit.id), yazilan });
}

console.log(`\n${"=".repeat(40)}\nGEÇTİ: ${pass}   KALDI: ${fail}\n`);
if (fail > 0) process.exit(1);
