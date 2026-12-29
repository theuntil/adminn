import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { mkdir, readdir, stat, rm } from "node:fs/promises";
import { join } from "node:path";
import { env, validateEnv } from "./config/env.js";
import { configureLogger, log } from "./lib/logger.js";
import { Db, createServiceClient } from "./db/client.js";
import { RateLimiter, MemoryStore, RedisStore, type RateLimiterStore } from "./lib/rate-limit.js";
import { FeedFetcher } from "./fetch/feed-fetcher.js";
import { IngestPipeline } from "./ingest/pipeline.js";
import { MediaDownloader } from "./media/downloader.js";
import { MediaWorker } from "./media/media-worker.js";
import { Alerter } from "./alerts/alerter.js";
import { corsOku, corsSina, corsYaz, depoBilgiyleSina, depoDurumu, depoNabzi, imzaliYukleme, nabizDegerlendir, nesneSil, verifyStorage } from "./media/storage.js";
import { checkFfmpeg } from "./media/video-processor.js";
import { Orchestrator } from "./orchestrator.js";
import { bildirimKuyrugunuIsle, bildirimBakimi } from "./push/gonderici.js";
import { kisiselKuyrugunuIsle, kisiselBakim } from "./push/kisisel.js";
import { kisiselVeriBudama } from "./bakim-kisisel-veri.js";
import { govdeGorselTemizligi } from "./bakim-govde-gorsel.js";
import { yuklemeDenetimi } from "./bakim-yukleme-denetimi.js";
import { gelenGorseller } from "./gorsel-gelen.js";
import { reklamAnahtarlariniTasi } from "./bakim-reklam-anahtar.js";
import { kurallariCalistir, kuralAraligiMs } from "./push/kural.js";
import { createStore } from "./lib/store.js";
import { SaglayiciDeposu } from "./saglayici/depo.js";
import { OlcumFonksiyonuYok, OlcumToplayici } from "./saglayici/olcum.js";
import { AiDb } from "./ai/db.js";
import { AiIscisi } from "./ai/isci.js";
import { AnlikIsci } from "./ai/anlik.js";
import { DilCevirmeni } from "./ai/dil-cevirmen.js";
import { AltyapiSinayici, altyapiBagla, altyapiDurumu, altyapiYenile, cdnKok, cloudflareCoz, r2Coz } from "./altyapi/anahtarlar.js";
import { MailDb } from "./mail/db.js";
import { MailIscisi } from "./mail/isci.js";
import { IpDbSupabase } from "./guvenlik/db.js";
import { IpIscisi } from "./guvenlik/isci.js";
import { PostaIscisi } from "./posta/isci.js";
import { KopruDbSupabase, PostaDbSupabase } from "./posta/db.js";
import { PostaKoprusu } from "./posta/kopru.js";
import { IcKopru, corsKaynagi } from "./ic/kopru.js";
import { adreslerBagla, adresleriTazele } from "./altyapi/adresler.js";
import { OrtamTasiyici, TasimaDbSupabase } from "./altyapi/ortam-tasima.js";
import { webPaketiOlustur } from "./altyapi/web-paketi.js";
import { AiZinciri } from "./ai/llm/zincir.js";
import { AiProcessor } from "./ai/processor.js";
import { SaglayiciYonetici } from "./saglayici/kayit.js";
import { SinamaIscisi } from "./saglayici/sinama.js";
import { PiyasaDongusu } from "./saglayici/piyasa/dongu.js";
import { depremleriYokla } from "./deprem/izleyici.js";
import { MagazaEsitleyici } from "./magaza/magaza.js";


/**
 * Yetim geçici dosyaları temizle.
 *
 * Container çökerse /tmp'de yarım indirilmiş videolar kalır.
 * Paylaşımlı sunucuda disk dolarsa Supabase de yazamaz hale gelir,
 * bu yüzden açılışta ve saatte bir süpürüyoruz.
 */
async function sweepTmp(maxAgeMs = 2 * 60 * 60 * 1000): Promise<void> {
  try {
    await mkdir(env.tmpDir, { recursive: true });
    const files = await readdir(env.tmpDir);
    const now = Date.now();
    let removed = 0, bytes = 0;

    for (const f of files) {
      const p = join(env.tmpDir, f);
      try {
        const st = await stat(p);
        if (now - st.mtimeMs > maxAgeMs) {
          bytes += st.size;
          await rm(p, { force: true, recursive: true });
          removed++;
        }
      } catch {}
    }
    if (removed > 0) {
      log.info("Yetim geçici dosyalar silindi", { removed, mb: Math.round(bytes / 1e6) });
    }
  } catch (err) {
    log.warn("Geçici dizin temizliği başarısız", { err });
  }
}

/**
 * Panelde işçilerin yanında görünen sürüm (yapay zekâ ve e-posta).
 * yama 316: tek sürüm kaynağı — paketin kökündeki SURUM dosyası (süreç yöneticisi ve panel de
 * onu okur). Bot isciler/haber-bot dizininde çalışır; okunamazsa "bilinmiyor" (koddaki eski
 * sabit sürüm panelde yanlış sürüm gösteriyordu).
 */
const BOT_SURUM = ((): string => {
  for (const yol of [join(process.cwd(), "..", "..", "SURUM"), join(process.cwd(), "SURUM")]) {
    try {
      const s = readFileSync(yol, "utf8").trim();
      if (/^[0-9A-Za-z][0-9A-Za-z.\-]{0,39}$/.test(s)) return s;
    } catch {
      /* sonraki aday */
    }
  }
  return "bilinmiyor";
})();
const AI_SURUM = BOT_SURUM;

async function main(): Promise<void> {
  configureLogger(env.logLevel, env.instanceId, env.logFormat);

  // --- 1) Env doğrulaması — bozuksa BAŞLAMA ------------------
  try {
    validateEnv();
  } catch (err) {
    log.error("Ortam değişkenleri geçersiz", { err });
    process.exit(1);
  }

  log.info("Haber botu başlıyor", {
    instance: env.instanceId, nodeEnv: env.nodeEnv, tmpDir: env.tmpDir,
  });

  await sweepTmp(0); // açılışta hepsini temizle

  // --- 2) Bağımlılıklar --------------------------------------
  const sb = createServiceClient();
  const db = new Db(sb);
  const { store, close: closeStore } = await createStore();
  const limiter = new RateLimiter(store, env.redis.prefix);

  const alerter = new Alerter(db);
  const fetcher = new FeedFetcher(limiter);
  const ingest = new IngestPipeline(db);

  /*
   * ┌─ yama 278 · SAĞLAYICILAR VE KASA ─────────────────────────┐
   * │ Haber ve piyasa sağlayıcıları panelden (Sağlayıcılar).     │
   * │ Sırlar kasa anahtarıyla (KB_KASA_ANAHTARI) çözülüyor.      │
   * │ Anahtar yoksa ya da veritabanı 29b değilse İHA ortam       │
   * │ değişkenleriyle bugünkü gibi çalışıyor.                    │
   * └────────────────────────────────────────────────────────────┘
   */
  const kasa = await SaglayiciDeposu.kasaYukle();
  const depo = new SaglayiciDeposu(sb, kasa);
  /*
   * yama 280: sağlayıcı ölçümleri (istek, hata, süre, getirilen kayıt)
   * saat başına toplanıp dakikada bir yazılıyor; panelin grafikleri.
   */
  const olcum = new OlcumToplayici(async (satirlar) => {
    const { error } = await sb.rpc("kb_saglayici_olcum_yaz", { p_satirlar: satirlar });
    if (!error) return;
    if (error.code === "PGRST202" || error.code === "42883") throw new OlcumFonksiyonuYok();
    throw new Error(error.message);
  });
  olcum.baslat();
  /* yama 316: günlük istek tavanı yeniden başlayınca sıfırlanmasın — bugünkü sayılar ölçümden */
  void Promise.resolve(sb.rpc("kb_saglayici_bugun_istek")).then(({ data, error }) => {
    if (!error && data && typeof data === "object") olcum.gunluk.tohumla(data as Record<string, unknown>);
  }, () => undefined);
  const yonetici = new SaglayiciYonetici(depo, fetcher, limiter);
  const piyasa = new PiyasaDongusu(sb, depo, limiter, globalThis.fetch, undefined, olcum);
  /*
   * yama 279: yapay zekâ işçisi artık burada (ayrı kuzeybat-ai konteyneri
   * gerekmiyor). AI_ISCI=0 ile kapatılabilir (geri dönüşte eski işçi çalışırken).
   */
  const aiZincir = new AiZinciri(depo, globalThis.fetch, Date.now, olcum);
  const aiDb = new AiDb(sb);
  const ai = env.ai.etkin
    ? new AiIscisi(aiDb, depo, aiZincir, new AiProcessor(aiDb, aiZincir), `haber-bot ${AI_SURUM}`)
    : null;
  /* 30f · YAMA 286: panelde editörün beklediği anlık işler (ikinci göz, çeviriyi doldur) */
  const anlik = env.ai.etkin ? new AnlikIsci(sb, aiDb, aiZincir) : null;
  /* yama 314: panelde Ayarlar › Dil › "Eksikleri çevir" — sitenin metinlerini yeni dile çevirir */
  const dilCevirmeni = env.ai.etkin ? new DilCevirmeni(sb, aiDb, aiZincir) : null;
  /*
   * yama 281 · 317l: e-posta işçisi (gönderim, rapor, bülten, geri dönen) yalnız burada; kimlik servisi postayı
   * yalnız kuyruğa yazar. Tek sağlayıcı: kendi posta sunucumuz. MAIL_ISCI=0 kapatır (o zaman posta GİTMEZ).
   */
  const mailDb = new MailDb(sb);
  const mail = env.mail.etkin
    ? new MailIscisi(mailDb, depo, `haber-bot ${BOT_SURUM}`, `haber-bot ${BOT_SURUM}`, olcum,
        { logoOku: () => mailDb.logoAnahtarlari() })
    : null;
  /*
   * yama 282: IP engel işçisi — sunucu güvenlik duvarı ve Cloudflare'e yazma
   * (panelin eski sunucu rotası). Anahtar kasada; IP_ISCI=0 kapatır.
   */
  const ipIsci = env.ip.etkin
    ? new IpIscisi(new IpDbSupabase(sb), depo, `haber-bot ${BOT_SURUM} ${env.instanceId}`.slice(0, 120),
        `haber-bot ${BOT_SURUM}`, olcum)
    : null;
  /*
   * yama 294 · 317i: personel posta kutuları (tek kaynak Stalwart, JMAP). Anahtar ve
   * kutu parolaları kasada; panel komutu kuyruğa yazar, bu işçi uygular.
   * POSTA_ISCI=0 kapatır.
   */
  const postaDb = new PostaDbSupabase(sb);
  const postaIsci = env.posta.etkin
    ? new PostaIscisi(postaDb, depo, `haber-bot ${BOT_SURUM} ${env.instanceId}`.slice(0, 120))
    : null;
  /*
   * YAMA 306: web postası köprüsü (yalnız 127.0.0.1). Sırrı süreç yöneticisi
   * üretip panelle bota veriyor; yoksa (bot tek başına çalışıyorsa) kapalı.
   */
  let postaKopru: PostaKoprusu | null = null;
  if (env.posta.etkin && env.posta.kopruSirri.length >= 32) {
    postaKopru = new PostaKoprusu({
      sir: env.posta.kopruSirri,
      db: new KopruDbSupabase(sb),
      depo,
      kullaniciBul: async (jwt) => {
        const { data, error } = await sb.auth.getUser(jwt);
        return error || !data?.user?.id ? null : data.user.id;
      },
    });
  } else if (env.posta.etkin) {
    log.warn("Web postası köprüsü kapalı (POSTA_KOPRU_SIRRI yok; yönetim konteynerinde süreç yöneticisi verir)");
  }
  /* yama 287: Cloudflare, FCM ve VAPID bilgileri depodan (panel) okunuyor; ortam yedek */
  altyapiBagla(depo);
  /* 30m: site ve panel adresi panelden (Ayarlar › Alan adları); eski SITE_URL yedek */
  adreslerBagla(sb);
  await adresleriTazele(true);
  /*
   * 30m · İÇ KÖPRÜ (yalnız 127.0.0.1): web postası + panelin depolama imzası
   * + kimlik API'sinin web paketi. Sırlar süreç yöneticisinden; yoksa kapalı.
   */
  const tasiyici = new OrtamTasiyici(new TasimaDbSupabase(sb), depo);
  /* 35: tarayıcı yükleme izni (CORS) — nabız bu adresleri izler (panel kuralı yazınca ya da yönetici sınayınca) */
  const corsIzleme: { beklenen: string[] | null; tetikle: () => void } = { beklenen: null, tetikle: () => undefined };
  let icKopru: IcKopru | null = null;
  if (env.posta.kopruSirri.length >= 32) {
    icKopru = new IcKopru({
      panelSirri: env.posta.kopruSirri,
      kimlikSirri: env.posta.kimlikSirri,
      posta: postaKopru,
      depo: {
        imzala: (x) => imzaliYukleme(x),
        sil: (key) => nesneSil(key),
        sina: async () => {
          const c = r2Coz();
          if (!c.deger) return { ok: false, ms: 0, ipucu: c.sorun ?? "Depolama ayarlanmadı (Servisler › Altyapı › Depolama)" };
          return depoBilgiyleSina(c.deger);
        },
        durum: () => depoDurumu(),
        corsOku: () => corsOku(),
        corsYaz: async (k) => {
          const r = await corsYaz(k);
          if (r.ok) { corsIzleme.beklenen = k; corsIzleme.tetikle(); }
          return r;
        },
        corsSina: async (k, kaydet) => {
          const r = await corsSina(k);
          if (kaydet && r.ok) { corsIzleme.beklenen = k; corsIzleme.tetikle(); }
          return r;
        },
      },
      webPaketi: () => webPaketiOlustur((id) => depo.kayit(id)),
      webTasi: (g) => tasiyici.webTasi(g),
      /* 32 (G-01): panelin CSP ihlal raporları — servis yetkisiyle (panel veritabanına yazamaz) */
      cspRaporu: async (raporlar) => {
        let n = 0;
        for (const r of raporlar) {
          const { data, error } = await sb.rpc("csp_rapor_yaz", { p_kaynak: "panel", p_rapor: r });
          if (!error && data === true) n++;
        }
        return n;
      },
    });
  }
  /* posta sunucusunun sınaması altyapı sınayıcısında (yama 317i); e-postada başka sağlayıcı yok (317l) */
  /* 50: mağaza verileri (App Store, Google Play) — Mobil uygulama › Platform dağılımı; "Bağlan ve sına" anında okur */
  const magaza = new MagazaEsitleyici(depo);
  const sinama = new SinamaIscisi(sb, depo, [yonetici, piyasa, aiZincir,
    ...(ipIsci ? [ipIsci] : []), new AltyapiSinayici(depo), magaza]);
  const downloader = new MediaDownloader(limiter, yonetici);

  // --- 3) Açılış kontrolleri ---------------------------------
  // Yanlış anahtarı ilk haberde değil, ŞİMDİ öğren.
  /* 30m: depolama bilgisi panelden (kasa); sınamadan önce sağlayıcıları bir kez oku */
  await altyapiYenile();
  const [dbOk, r2Ok] = await Promise.all([db.ping(), verifyStorage()]);
  if (!dbOk) { log.error("Supabase erişilemiyor — çıkılıyor"); process.exit(1); }
  if (!r2Ok && depoDurumu().hazir) log.warn("R2 doğrulanamadı — medya yüklemeleri başarısız olabilir");
  await alerter.verify();

  // ffmpeg: video işleme için şart. Yoksa videolar bekler, ölmez.
  if (await checkFfmpeg()) {
    log.info("ffmpeg hazır — video işleme aktif");
  } else {
    log.warn("═══ ffmpeg YOK — VİDEO İŞLEME ASKIDA ═══");
    log.warn("Videolar 'pending' kalır, kaybolmaz. Fotoğraflar normal işlenir.");
    log.warn("macOS: brew install ffmpeg  |  Ubuntu: sudo apt install ffmpeg");
    log.warn("Docker imajında ffmpeg zaten kurulu — üretimde bu uyarı çıkmaz.");
  }

  /*
   * ⚠ AYARLAR `try` BLOĞUNUN DIŞINDA TUTULUYOR.
   *   Aşağıdaki `video_concurrency` de bu değeri okuyor;
   *   blok içinde kalsaydı kapsam dışı olurdu.
   */
  let ayarlar: Awaited<ReturnType<typeof db.readSettings>> = null;

  // Bot açık mı? Kullanıcı bunu HEMEN görsün, 60 sn beklemesin.
  try {
    /*
     * ⚠ `beginRun()` DEĞİL — O BİR YAN ETKİLER FONKSİYONU.
     *   Burada yalnızca ayarları ekrana basıyoruz; `beginRun`
     *   ise `bot_runs`a "running" satırı açıp `total_runs`u
     *   artırıyor ve `last_run_at`i şimdiye çekiyordu. Dönen
     *   `run_id` hiç kapatılmadığı için her açılışta yetim bir
     *   tur kalıyor, üstelik ilk gerçek tur `too_soon` alıyordu.
     */
    ayarlar = await db.readSettings();
    const s = ayarlar;
    /* yama 287: altyapı bilgileri panelden; açılış günlüğü doğru kaynağı göstersin */
    await altyapiYenile();

    if (s && !s.is_enabled) {
      log.warn("═══ BOT KAPALI ═══");
      log.warn("Açmak için Supabase SQL Editor'de:");
      log.warn("  update public.bot_settings set is_enabled = true where id;");
    } else if (s) {
      log.info("Bot AÇIK", {
        aralikSn: s.poll_interval_sec,
        maxHaber: s.max_items_per_run,
        medya: s.media_enabled,
        video: s.video_enabled,
        bildirim: s.alerts_enabled,
        toplamHaber: s.total_articles,
        /* yama 277: silinen görsel CDN'den de siliniyor mu — açılışta görünsün */
        cdnTemizlik: cloudflareCoz().kaynak,
      });
    }
    /*
     * ⚠ yama 277 · CDN TEMİZLİĞİ KAPALIYSA SÖYLE.
     *   Yüklemeler bir yıllık `immutable` önbellekle yazılıyor; bu iki
     *   değişken yoksa R2'den silinen görsel Cloudflare'den açılmaya
     *   devam ediyor ("silinen haberin görseli hâlâ görünüyor").
     */
    const cf = cloudflareCoz();
    if (cdnKok() && !cf.deger) {
      log.warn("CDN temizliği KAPALI: silinen görseller Cloudflare önbelleğinde kalır " +
        (cf.sorun ? `(Sağlayıcılar › Altyapı › Cloudflare: ${cf.sorun})` : "(Sağlayıcılar › Altyapı › Cloudflare girilmemiş)"));
    }
    for (const [ad, d] of Object.entries(altyapiDurumu())) {
      if (d.kaynak === "ortam") {
        log.info(`${ad}: bilgi ORTAM değişkeninden okunuyor; panelde (Sağlayıcılar › Altyapı) girip ortamdan silebilirsiniz`);
      } else if (d.sorun) {
        log.warn(`${ad}: panelde açık ama kullanılamıyor`, { sorun: d.sorun });
      }
    }

    // Örnek/placeholder adres kontrolü. Bildirimler "gönderildi"
    // görünür ama kimseye ulaşmaz — sessiz başarısızlık.
    const mail = s?.alert_email ?? "";
    const PLACEHOLDER = /^(senin@mail\.com|ornek@|example@|test@|your@|email@example)/i;
    if (s?.alerts_enabled && PLACEHOLDER.test(mail)) {
      log.warn("═══ UYARI: alert_email ÖRNEK ADRES ═══", { mevcut: mail });
      log.warn("Bildirimler size ULAŞMAYACAK. Supabase'de düzelt:");
      log.warn("  update public.bot_settings set alert_email = 'gercek@adresin.com' where id;");
    } else if (s?.alerts_enabled && !mail) {
      log.warn("alert_email boş — bildirimler gönderilmeyecek");
    }
  } catch { /* ana döngü zaten tekrar deneyecek */ }

  /*
   * ┌─ `video_concurrency` AYARI ETKİSİZDİ ⚠️ ───────────────────┐
   * │ Burada sabit `1` geçiliyordu ve `video_concurrency`        │
   * │ `src/` içinde yalnızca tip tanımında geçiyordu. Panelde    │
   * │ 1-4 arası bir kısıt var, yönetici değeri değiştiriyor ve   │
   * │ hiçbir şey olmuyordu.                                        │
   * │                                                              │
   * │ ⚠ AYAR AÇILIŞTA OKUNUYOR, HER TURDA DEĞİL.                 │
   * │   Semafor sınırı kurulumda belirleniyor; değişiklik bir    │
   * │   sonraki yeniden başlatmada geçerli oluyor. Bunu panelde  │
   * │   söylemek, sessizce yanlış sınırla çalışmaktan iyidir.    │
   * └──────────────────────────────────────────────────────────────┘
   */
  const videoEs = Math.min(
    Math.max(1, Math.trunc(ayarlar?.video_concurrency ?? 1)), 4);
  const media = new MediaWorker(db, sb, downloader, videoEs);
  const orchestrator = new Orchestrator({
    db, sb, fetcher, ingest, media, alerter, depo, yonetici, sinama, piyasa, olcum,
  });

  // --- 3b) Yapay zekâ işçisi (yama 279) ----------------------
  if (ai) ai.baslat();
  else log.warn("Yapay zekâ işçisi kapalı (AI_ISCI=0) — kuyruğu başka işçi işlemeli");
  anlik?.baslat();
  dilCevirmeni?.baslat();
  if (mail) mail.baslat();
  else log.warn("E-posta işçisi kapalı (MAIL_ISCI=0) — sistem postaları GİTMEZ (kuyrukta bekler)");
  if (ipIsci) ipIsci.baslat();
  else log.warn("IP engel işçisi kapalı (IP_ISCI=0) — engeller sunucu güvenlik duvarına gitmez");
  if (postaIsci) postaIsci.baslat();
  else log.warn("Posta kutusu işçisi kapalı (POSTA_ISCI=0) — Mail › Posta kutuları komutları beklemede kalır");
  if (icKopru) {
    await icKopru.baslat(env.posta.kopruPort, "127.0.0.1").then(
      () => log.info("İç köprü dinliyor (web postası, depolama imzası, web paketi)", { adres: "127.0.0.1", port: env.posta.kopruPort }),
      (e) => { log.error("İç köprü açılamadı", { err: e instanceof Error ? e.message : "?" }); icKopru = null; postaKopru = null; },
    );
  } else {
    log.warn("İç köprü kapalı (POSTA_KOPRU_SIRRI yok): panelde web postası ve yükleme çalışmaz; yönetim konteynerinde süreç yöneticisi verir");
  }
  /* 30m: eski ortamdaki bilgiler (S3_*, CDN_BASE, CLOUDFLARE_*, FCM_*, VAPID_*, IHA_*, SITE_URL) panele bir kez */
  await tasiyici.calis();
  const tasimaTimer = setInterval(() => void tasiyici.calis(), 5 * 60_000);
  tasimaTimer.unref();

  // --- 4) Sağlık sunucusu (Docker healthcheck okur) ----------
  const health = createServer((req, res) => {
    if (req.url === "/health" || req.url === "/") {
      const h = orchestrator.health;
      res.writeHead(h.ok ? 200 : 503, { "content-type": "application/json" });
      const govde = { ...h, olcum: { bekleyen: olcum.bekleyen }, mail: mail?.saglik ?? null,
        altyapi: altyapiDurumu(),
                      ip: ipIsci ? ipIsci.ozet() : null, posta: postaIsci ? postaIsci.ozet() : null,
                      web_postasi: postaKopru ? postaKopru.ozet() : null,
                      ic_kopru: icKopru ? { istek: icKopru.istek } : null };
      res.end(JSON.stringify(ai ? { ...govde, ai: { ...ai.ozet(),
        anlik: anlik ? { islenen: anlik.islenen, hatali: anlik.hatali } : null,
        dil: dilCevirmeni ? { cevrilen: dilCevirmeni.cevrilen, atlanan: dilCevirmeni.atlanan, hatali: dilCevirmeni.hatali } : null } } : govde));
    } else {
      res.writeHead(404); res.end();
    }
  });
  health.listen(env.healthPort, env.healthHost, () => {
    log.info("Sağlık sunucusu dinliyor", { adres: env.healthHost, port: env.healthPort });
  });

  // --- 5) Periyodik temizlik ---------------------------------
  const sweeper = setInterval(() => void sweepTmp(), 60 * 60 * 1000);
  sweeper.unref();

  /* --- 5b) Bildirimler ------------------------------------
   *
   * ⚠ ÜÇ AYRI ARALIK.
   *
   * Kuyruk 20 saniyede bir: editör "gönder" dediğinde bildirim
   * en geç 20 saniye içinde yola çıkıyor. Dakikada bir olsaydı
   * son dakika haberi için fazla yavaş kalırdı.
   *
   * Kurallar dakikada bir: en kısa periyot panelde 30 dakika,
   * yani dakikalık tarama yeterli ve veritabanına neredeyse
   * hiç yük bindirmiyor (tek indeksli sorgu).
   *
   * Bakım saatte bir: asılı kalan teslim satırlarını kurtarıyor
   * ve 30 günden eski kayıtları siliyor. Günde bir olsaydı,
   * işçi çöktüğünde okurun bildirimi bir gün beklerdi.
   *
   * ⚠ ESKİ MAKBUZ TURU KALDIRILDI.
   *   Expo'nun iki aşamalı makbuz akışı yalnızca ölü jetonu
   *   bulmak içindi; FCM ve web push bunu anında söylüyor,
   *   Expo da ilk cevapta `DeviceNotRegistered` döndürüyor.
   *   Ayrı bir tur taşımaya değmiyor.
   */
  const pushTimer = setInterval(() => {
    void bildirimKuyrugunuIsle().catch((e: unknown) => {
      log.warn("Bildirim kuyruğu işlenemedi", {
        hata: e instanceof Error ? e.message : String(e),
      });
    });
    /* YAMA 285 · 30e: kişisel bildirimler (yanıt, beğeni, takip) ayrı kuyrukta */
    void kisiselKuyrugunuIsle().catch((e: unknown) => {
      log.warn("Kişisel bildirim kuyruğu işlenemedi", {
        hata: e instanceof Error ? e.message : String(e),
      });
    });
  }, 20 * 1000);
  pushTimer.unref();

  const kuralTimer = setInterval(() => {
    void kurallariCalistir().catch((e: unknown) => {
      log.warn("Bildirim kuralları çalıştırılamadı", {
        hata: e instanceof Error ? e.message : String(e),
      });
    });
  }, kuralAraligiMs());
  kuralTimer.unref();

  /* yama 312: deprem bildirimi — panel kuralı açıksa AFAD/Kandilli dakikada bir yoklanır */
  const depremTimer = setInterval(() => {
    void depremleriYokla().catch((e: unknown) => {
      log.warn("Deprem izleyici çalışmadı", {
        hata: e instanceof Error ? e.message : String(e),
      });
    });
  }, 60 * 1000);
  depremTimer.unref();

  const bakimTimer = setInterval(() => {
    void bildirimBakimi().catch((e: unknown) => {
      log.warn("Bildirim bakımı yapılamadı", {
        hata: e instanceof Error ? e.message : String(e),
      });
    });
    void kisiselBakim().catch((e: unknown) => {
      log.warn("Kişisel bildirim bakımı yapılamadı", {
        hata: e instanceof Error ? e.message : String(e),
      });
    });
    /* 32: kişisel veri budaması günde bir (pg_cron yoksa tek yol) */
    void kisiselVeriBudama().catch((e: unknown) => {
      log.warn("Kişisel veri budaması yapılamadı", { hata: e instanceof Error ? e.message : String(e) });
    });
    /* 58: kullanılmayan metin içi görseller (altı saatte bir; pg_cron yoksa tek yol) */
    void govdeGorselTemizligi().catch((e: unknown) => {
      log.warn("Metin içi görsel temizliği yapılamadı", { hata: e instanceof Error ? e.message : String(e) });
    });
  }, 60 * 60 * 1000);
  bakimTimer.unref();

  /* 32 (G-10): okurun yüklediği profil/kapak fotoğrafı — görsel mi, üst verisi atıldı mı (iki dakikada bir) */
  let yuklemeSuruyor = false;
  const yuklemeTimer = setInterval(() => {
    if (yuklemeSuruyor) return;
    yuklemeSuruyor = true;
    void yuklemeDenetimi()
      .catch((e: unknown) => {
        log.warn("Yükleme denetimi yapılamadı", { hata: e instanceof Error ? e.message : String(e) });
      })
      .finally(() => { yuklemeSuruyor = false; });
  }, 2 * 60 * 1000);
  yuklemeTimer.unref();

  /* 77: uygulamadan veritabanına bırakılan profil görselleri (üç saniyede bir; okur sonucu bekliyor) */
  let gelenSuruyor = false;
  const gelenTimer = setInterval(() => {
    if (gelenSuruyor) return;
    gelenSuruyor = true;
    void gelenGorseller()
      .catch((e: unknown) => { log.warn("Bırakılan görseller işlenemedi", { hata: e instanceof Error ? e.message : String(e) }); })
      .finally(() => { gelenSuruyor = false; });
  }, 3000);
  gelenTimer.unref();

  /* 46: eski "reklam/" görsel anahtarlarını nötr "kg/" klasörüne taşı (açılıştan iki dakika sonra, sonra altı saatte bir) */
  let reklamTasiniyor = false;
  const reklamTasi = () => {
    if (reklamTasiniyor) return;
    reklamTasiniyor = true;
    void reklamAnahtarlariniTasi()
      .catch((e: unknown) => { log.warn("Reklam görselleri taşınamadı", { hata: e instanceof Error ? e.message : String(e) }); })
      .finally(() => { reklamTasiniyor = false; });
  };
  const reklamIlk = setTimeout(reklamTasi, 2 * 60 * 1000);
  reklamIlk.unref();
  const reklamTimer = setInterval(reklamTasi, 6 * 60 * 60 * 1000);
  reklamTimer.unref();

  /*
   * 50: mağaza verileri — beş dakikada bir bakılır; okuma yalnız zamanı gelince (ayar/anahtar değişti, altı saat
   * geçti ya da hatadan sonra otuz dakika). İlki açılıştan bir buçuk dakika sonra. Her istek 15 sn ile sınırlı.
   */
  const magazaTuru = () => {
    void magaza.tur().catch((e: unknown) => {
      log.warn("Mağaza verisi turu çalışmadı", { hata: e instanceof Error ? e.message : String(e) });
    });
  };
  const magazaIlk = setTimeout(magazaTuru, 90 * 1000);
  magazaIlk.unref();
  const magazaTimer = setInterval(magazaTuru, 5 * 60 * 1000);
  magazaTimer.unref();

  /*
   * 34: depolama nabzı (on dakikada bir; açılıştan bir dakika sonra ilk). Sonuç panelde Servisler › Depolama
   * rozetinde; ardışık hata bildirim üretir (saglayicilar_bildirim). Günlüğe yalnız durum değişince yazılır.
   */
  let nabizSuruyor = false;
  let nabizYeniden = false;
  let sonNabiz: boolean | null = null;
  let corsOnarimSonra = 0;
  /* izlenen adresler: bu süreçte yazılan/sınanan liste, yoksa sağlayıcı satırında kalan (yeniden başlatmaya dayanır) */
  const corsBeklenen = (): string[] => {
    if (corsIzleme.beklenen) return corsIzleme.beklenen;
    const d = depo.kayit("r2")?.durum as Record<string, unknown> | undefined;
    const l = Array.isArray(d?.cors_kaynaklar) ? (d.cors_kaynaklar as unknown[]).map(corsKaynagi) : [];
    return [...new Set(l.filter((x): x is string => !!x))].slice(0, 20);
  };
  const depoNabziTuru = async () => {
    if (nabizSuruyor) { nabizYeniden = true; return; }
    nabizSuruyor = true;
    try {
      await altyapiYenile();
      const n = await depoNabzi();
      if (!n) return;
      /* 35: tarayıcı yükleme izni (CORS). Kova kuralı silinir ya da adres düşerse panel ve sitedeki her yükleme
         "ağ hatası"yla düşer; nabız bunu ön istekle görür. Anahtarın kova ayarı yetkisi varsa (Admin Read & Write)
         kuralı kendisi geri yazar; yoksa R2 satırı hataya düşer (panel rozeti, art arda üçte bildirim). */
      const s = await nabizDegerlendir(n, n.ok ? corsBeklenen() : [], {
        sina: (k) => corsSina(k),
        oku: () => corsOku(),
        yaz: (k) => corsYaz(k.map(corsKaynagi).filter((x): x is string => !!x)),
      }, Date.now() >= corsOnarimSonra);
      if (s.onarildi) log.info("Yükleme izni (CORS) kendiliğinden geri yazıldı", { kaynaklar: s.yazilan });
      else if (s.yazamadi) corsOnarimSonra = Date.now() + 60 * 60 * 1000;   // anahtar yazamıyor: saatte bir dene
      const { ok, ileti } = s;
      if (n.kaynak === "panel") await depo.durumYaz("r2", ok, ileti, s.durum, s.kod);
      if (sonNabiz !== ok) {
        if (ok) log.info("Depolama nabzı: R2 çalışıyor", { ms: n.ms });
        else log.error("Depolama nabzı: sorun", { ipucu: ileti });
        sonNabiz = ok;
      }
    } catch (e) {
      log.warn("Depolama nabzı ölçülemedi", { hata: e instanceof Error ? e.message : String(e) });
    } finally {
      nabizSuruyor = false;
      if (nabizYeniden) { nabizYeniden = false; setTimeout(() => void depoNabziTuru(), 1000).unref(); }
    }
  };
  corsIzleme.tetikle = () => void depoNabziTuru();
  const nabizIlk = setTimeout(() => void depoNabziTuru(), 60 * 1000);
  nabizIlk.unref();
  const nabizTimer = setInterval(() => void depoNabziTuru(), 10 * 60 * 1000);
  nabizTimer.unref();

  // --- 6) Graceful shutdown ----------------------------------
  // Dokploy deploy'da SIGTERM gönderir. Yarım kalan transcode veya
  // yarım yüklenmiş R2 dosyası bırakmamak için mevcut turu bitiriyoruz.
  const ctrl = new AbortController();
  let shuttingDown = false;
  let firstSignalAt = 0;

  const shutdown = async (sig: string) => {
    if (shuttingDown) {
      // npm start ile çalışırken Ctrl+C hem npm'e hem node'a gider;
      // aynı anda gelen kopyaları yok say. Kullanıcı gerçekten ikinci
      // kez bastıysa (2 sn sonra) zorla çık.
      if (Date.now() - firstSignalAt < 2000) return;
      log.warn("İkinci sinyal — zorla çıkılıyor");
      process.exit(1);
    }
    shuttingDown = true;
    firstSignalAt = Date.now();
    log.info("Kapanma sinyali alındı", { signal: sig });

    ctrl.abort();
    clearInterval(sweeper);

    const timeout = setTimeout(() => {
      log.error("Kapanma zaman aşımı — zorla çıkılıyor");
      process.exit(1);
    }, 45_000);

    try {
      await Promise.all([orchestrator.shutdown(30_000), ai?.durdur(30_000), anlik?.durdur(), dilCevirmeni?.durdur()]);
      await mail?.durdur();
      await ipIsci?.durdur();
      await postaIsci?.durdur();
      await icKopru?.durdur();
      await olcum.durdur();
      await new Promise<void>((r) => health.close(() => r()));
      await alerter.close();
      await closeStore();
      await sweepTmp(0);
    } catch (err) {
      log.error("Kapanma sırasında hata", { err });
    }

    clearTimeout(timeout);
    log.info("Temiz kapanış");
    process.exit(0);
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));

  process.on("unhandledRejection", (reason) => {
    // Loglayıp DEVAM ET. Bir promise hatası botu öldürmemeli.
    log.error("Yakalanmamış promise reddi (bot çalışmaya devam ediyor)", { reason });
  });

  process.on("uncaughtException", (err) => {
    /**
     * BOT ASLA KENDİ KENDİNE ÖLMEZ.
     *
     * Önceden burada shutdown çağrılıyordu; tek bir beklenmedik
     * hata tüm botu kapatıyordu. Artık sadece logluyoruz ve
     * çalışmaya devam ediyoruz.
     *
     * İstisna: bellek tükenmesi gibi süreç gerçekten kurtarılamaz
     * durumdaysa çıkılır — Docker `restart: unless-stopped` ile
     * saniyeler içinde geri getirir.
     */
    const msg = err?.message ?? String(err);
    const fatal =
      /heap out of memory|ERR_WORKER_OUT_OF_MEMORY|Cannot allocate memory|EMFILE/i.test(msg);

    if (fatal) {
      log.error("Kurtarılamaz hata — süreç yeniden başlatılacak", { err });
      process.exit(1);   // Docker restart eder
    }

    log.error("Yakalanmamış istisna (bot çalışmaya devam ediyor)", { err });
  });

  // --- 7) Çalış ----------------------------------------------
  await orchestrator.start(ctrl.signal);
  await shutdown("loop-ended");
}

main().catch((err) => {
  log.error("Başlatma başarısız", { err });
  process.exit(1);
});
