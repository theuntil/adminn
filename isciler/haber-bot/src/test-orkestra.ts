/**
 * Orkestra sınavı — sağlayıcı döngüsü (yama 278).
 *
 *   npx tsx src/test-orkestra.ts
 *
 * Biri düşen iki sağlayıcı: tur "partial", düşen kendi geri
 * çekilmesine giriyor, öteki her tur çalışıyor; eşikte uyarı,
 * kimlik hatasında kritik uyarı ve 10× yavaşlama; hepsi düşerse tur
 * "failed" ama uyarı tekrarlanmıyor; hiç sağlayıcı yoksa bot sağlıklı.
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

const { Orchestrator } = await import("./orchestrator.js");
const { BotError } = await import("./lib/errors.js");
type HS = import("./saglayici/tipler.js").HaberSaglayici;

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}

const ayar = {
  poll_interval_sec: 60, alert_min_consecutive: 3, alert_on_recovery: true, max_items_per_run: 50,
  request_timeout_sec: 30, feed_max_retries: 0, feed_user_agent: "x", feed_retry_backoff_ms: 1000,
  ingest_enabled: true, is_enabled: true, media_enabled: false,
};
const bitenler: Array<{ id: number; status: string; stats: Record<string, unknown> }> = [];
const db = {
  async beginRun() { return { allowed: true, run_id: bitenler.length + 1, settings: ayar, reason: null }; },
  async finishRun(id: number, status: string, stats: Record<string, unknown>) { bitenler.push({ id, status, stats }); },
  async varOlanKodlar() { return new Set<string>(); },
  async pendingMedia() { return []; },
  async articlesWithBusyMedia() { return new Set<string>(); },
};
const uyarilar: Array<{ tur: string; anahtar: string; baslik: string }> = [];
const alerter = {
  async critical(anahtar: string, baslik: string) { uyarilar.push({ tur: "critical", anahtar, baslik }); },
  async warning(anahtar: string, baslik: string) { uyarilar.push({ tur: "warning", anahtar, baslik }); },
  async info(anahtar: string, baslik: string) { uyarilar.push({ tur: "info", anahtar, baslik }); },
  async flushPending() {},
};
const sb = {
  async rpc(ad: string) {
    if (ad === "bot_acquire_lease") return { data: [{ sahip: true }], error: null };
    return { data: null, error: null };
  },
  from() { return { select: () => ({ eq: () => ({ data: [], error: null }) }) }; },
};
const durumlar: Array<{ id: string; ok: boolean }> = [];
const depo = {
  async yenile() {},
  async kasaBildir() {},
  async durumYaz(id: string, ok: boolean) { durumlar.push({ id, ok }); },
};
let saglayicilar: HS[] = [];
const yonetici = { haberSaglayicilari: () => saglayicilar };
const ingest = {
  async run(sonuc: { items: unknown[] }) {
    return { seen: sonuc.items.length, created: sonuc.items.length, updated: 0, skipped: 0, failed: 0, mediaQueued: 0, parseErrors: 0, mediaPending: 0, durationMs: 1 };
  },
};

function sahte(id: string, davranis: () => Promise<void>, aralikSn = 0): HS & { cagri: number } {
  const s = {
    cagri: 0,
    /* yama 316: yeniden deneme bu sınavın konusu değil (calisma sınavında); süzgeç: tekrar kapalı */
    kayit: { id, ad: id.toUpperCase(), tip: "rss", tur: "haber", etkin: true, oncelik: 10, ayar: { yeniden_deneme: 0, tekrar_esigi: 0 },
      kaynakSlug: "x", durum: {}, sirlar: {}, cozulemeyen: [], sonBasariAt: "2026-01-01T00:00:00Z" },
    giris: { tur: "genel", kaynak: "x", yayinla: true },
    aralikSn,
    eksik: () => null,
    async getir() {
      s.cagri++;
      await davranis();
      return { sonuc: { items: [{ haberKodu: `${id}:1` }], errors: [], channelTitle: null, totalSeen: 1 } };
    },
    async sina() { return { ok: true, ileti: "" }; },
  };
  return s as unknown as HS & { cagri: number };
}

/* yama 280: ölçüm — sağlayıcı turu sayılıyor */
const olculen: Array<{ id: string; ok: boolean; ms?: number; oge?: number }> = [];
const orch = new Orchestrator({
  db, sb, fetcher: {}, ingest, media: { recoverStuck: async () => {} }, alerter,
  depo, yonetici, sinama: { bir: async () => false },
  olcum: { kaydet: (id: string, r: { ok: boolean; ms?: number; oge?: number }) => { olculen.push({ id, ...r }); } },
} as unknown as ConstructorParameters<typeof Orchestrator>[0]);
const o = orch as unknown as {
  tick(s: AbortSignal): Promise<number>;
  saglayiciDurumlari: Map<string, { sonraki: number; ardisik: number }>;
  health: { ok: boolean; consecutiveFailures: number };
  cleaner: { sweepOrphans(): Promise<void>; failedCount(): Promise<number> };
};
o.cleaner.sweepOrphans = async () => {};
o.cleaner.failedCount = async () => 0;
const sinyal = new AbortController().signal;

console.log("\n=== SAĞLAYICI DÖNGÜSÜ ===");
let aaDusuk = true;
const iha = sahte("iha", async () => {});
const aa = sahte("aa", async () => {
  if (aaDusuk) throw new BotError("AA 503", { kind: "feed_fetch", retryable: true, code: "AA_503" });
});
saglayicilar = [iha, aa];

await o.tick(sinyal);
check("tur 1: biri düştü → partial", bitenler.at(-1)?.status === "partial", bitenler.at(-1));
check("tur 1: iki sağlayıcı da denendi", iha.cagri === 1 && aa.cagri === 1);
check("tur 1: istatistik toplandı (yalnız başarılı)", bitenler.at(-1)?.stats.created === 1);
check("tur 1: ölçüm — İHA başarılı, yeni haber 1", olculen.some((x) => x.id === "iha" && x.ok && x.oge === 1), olculen);
check("tur 1: ölçüm — AA hata, süreli", olculen.some((x) => x.id === "aa" && !x.ok && typeof x.ms === "number"), olculen);
const aaD = o.saglayiciDurumlari.get("aa")!;
check("AA geri çekildi (~60 sn sonra)", aaD.ardisik === 1 && aaD.sonraki - Date.now() > 55_000 && aaD.sonraki - Date.now() <= 60_000, aaD);
check("durumlar yazıldı (iha ok, aa hata)", durumlar.some((d) => d.id === "iha" && d.ok) && durumlar.some((d) => d.id === "aa" && !d.ok));
check("bot sağlıklı (kısmi başarı)", o.health.consecutiveFailures === 0);

await o.tick(sinyal);
check("tur 2: AA beklemede, İHA çalıştı", iha.cagri === 2 && aa.cagri === 1);
check("tur 2: başarılı", bitenler.at(-1)?.status === "success", bitenler.at(-1));

/* zaman geçmiş gibi: eşikte uyarı */
aaD.sonraki = 0; await o.tick(sinyal);
aaD.sonraki = 0; await o.tick(sinyal);
check("3. hatada sağlayıcı adıyla uyarı", uyarilar.some((u) => u.tur === "warning" && u.baslik.startsWith("AA 3 turdur")), uyarilar);
check("geri çekilme büyüdü (2×)", aaD.ardisik === 3 && aaD.sonraki - Date.now() > 110_000, aaD);

/* kimlik hatası: kritik + 10× */
const kritik = sahte("rss-k", async () => {
  throw new BotError("401", { kind: "feed_fetch", retryable: false, critical: true, code: "HTTP_401" });
});
saglayicilar = [iha, kritik];
await o.tick(sinyal);
const kD = o.saglayiciDurumlari.get("rss-k")!;
check("kimlik hatası → kritik uyarı", uyarilar.some((u) => u.tur === "critical" && u.anahtar === "critical-rss-k-HTTP_401"), uyarilar);
check("kimlik hatası → 10× (≈10 dk)", kD.sonraki - Date.now() > 590_000, kD);

/* hepsi düşerse tur başarısız, uyarı çiftlenmiyor */
const uyariSayisi = uyarilar.length;
const dusen = sahte("tek", async () => { throw new BotError("x", { kind: "feed_fetch", retryable: true, code: "X" }); });
saglayicilar = [dusen];
await o.tick(sinyal);
check("hepsi düştü → failed", bitenler.at(-1)?.status === "failed", bitenler.at(-1));
check("hepsi düştü → tur başına ek uyarı yok", uyarilar.length === uyariSayisi, uyarilar.slice(uyariSayisi));
check("ardışık tur hatası sayıldı", o.health.consecutiveFailures === 1);

/* hiç sağlayıcı yoksa: tur başarılı, bot sağlıklı */
saglayicilar = [];
await o.tick(sinyal);
check("sağlayıcı yok → success", bitenler.at(-1)?.status === "success");
check("sağlayıcı yok → ardışık hata sıfırlandı", o.health.consecutiveFailures === 0);

/* kendi aralığı olan sağlayıcı */
const yavas = sahte("rss-yavas", async () => {}, 300);
saglayicilar = [yavas];
await o.tick(sinyal);
await o.tick(sinyal);
check("300 sn aralıklı sağlayıcı ikinci turda beklemede", yavas.cagri === 1);

/* düzelen sağlayıcı: geri çekilme sıfırlanıyor */
aaDusuk = false;
saglayicilar = [aa];
aaD.sonraki = 0;
await o.tick(sinyal);
check("düzelen sağlayıcı sıfırlandı", aaD.ardisik === 0 && aa.cagri === 4, aaD);

/* yama 316: günlük istek tavanı ve kaynak süzgeci turda uygulanıyor */
{
  const { GunlukSayac } = await import("./saglayici/calisma.js");
  const g = new GunlukSayac();
  (orch as unknown as { deps: { olcum: { gunluk?: unknown } } }).deps.olcum.gunluk = g;
  const tavanli = sahte("rss-tavan", async () => {});
  tavanli.kayit.ayar = { yeniden_deneme: 0, tekrar_esigi: 0, gunluk_istek_tavani: 2 };
  saglayicilar = [tavanli];
  g.artir("rss-tavan"); g.artir("rss-tavan");
  const once = durumlar.length;
  await o.tick(sinyal);
  check("tavan doldu: sağlayıcı çağrılmadı, hata (KOTA) bir kez yazıldı", tavanli.cagri === 0
    && durumlar.length === once + 1 && durumlar.at(-1)?.id === "rss-tavan" && !durumlar.at(-1)?.ok, durumlar.slice(once));
  await o.tick(sinyal);
  check("tavan: aynı gün ikinci kez yazılmaz", tavanli.cagri === 0 && durumlar.length === once + 1);

  const ingestEden: unknown[][] = [];
  (orch as unknown as { deps: { ingest: unknown } }).deps.ingest = {
    async run(sonuc: { items: unknown[] }) {
      ingestEden.push(sonuc.items);
      return { seen: sonuc.items.length, created: sonuc.items.length, updated: 0, skipped: 0, failed: 0, mediaQueued: 0, parseErrors: 0, mediaPending: 0, durationMs: 1 };
    },
  };
  const suzulen = sahte("rss-suz", async () => {});
  suzulen.kayit.ayar = { yeniden_deneme: 0, tekrar_esigi: 0, haric_kelimeler: "reklam" };
  suzulen.getir = async () => {
    suzulen.cagri++;
    return { sonuc: { items: [
      { haberKodu: "s1", title: "Belediye yeni parkı açtı", bodyText: "", media: [], body: [] },
      { haberKodu: "s2", title: "Sponsorlu REKLAM içeriği", bodyText: "", media: [], body: [] },
    ], errors: [], channelTitle: null, totalSeen: 2 } } as never;
  };
  saglayicilar = [suzulen];
  await o.tick(sinyal);
  check("kaynak süzgeci: hariç kelimeli haber veritabanına gitmedi",
    ingestEden.length === 1 && ingestEden[0]!.length === 1 && (ingestEden[0]![0] as { haberKodu: string }).haberKodu === "s1", ingestEden);
}

console.log(`\n${"=".repeat(40)}\nGEÇTİ: ${pass}   KALDI: ${fail}\n`);
if (fail > 0) process.exit(1);
