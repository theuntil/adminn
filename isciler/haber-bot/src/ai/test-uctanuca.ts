/* ══════════════════════════════════════════════════════════════
   UÇTAN UCA KOŞUM — GERÇEK SERVİS, GERÇEK VERİTABANI

   ┌─ NEDEN BU SINAV VAR ⚠️ ────────────────────────────────────┐
   │ Birim testleri `normalizeEkstra`yı, SQL sözleşme sınavı da │
   │ fonksiyonları ayrı ayrı deniyor. İkisi de geçip sistemin   │
   │ yine çalışmaması mümkün: aradaki kabloyu kimse denemiyor.  │
   │                                                              │
   │ Burada SERVİSİN KENDİSİ koşuyor. Değiştirilen iki şey var: │
   │   • OpenAI → yerelde çalışan sahte bir HTTP sunucusu        │
   │     (gerçek SDK, gerçek istek gövdesi, gerçek ayrıştırma)   │
   │   • Supabase → PostgREST yerine doğrudan postgres          │
   │     (gerçek SQL fonksiyonları, gerçek izinler, gerçek RLS) │
   │                                                              │
   │ İş mantığının tamamı — iş kapma, prompt doldurma, yanıt    │
   │ süzme, kaydetme, hata yolu — DEĞİŞTİRİLMEDEN koşuyor.      │
   └──────────────────────────────────────────────────────────────┘

   ┌─ NEDEN SAHTE OPENAI BİR HTTP SUNUCUSU ⚠️ ──────────────────┐
   │ `jsonCagri`ı doğrudan taklit etmek daha kolaydı ama o      │
   │ zaman istek gövdesinin doğru kurulduğu, yanıtın doğru      │
   │ ayrıştırıldığı, token ve maliyet hesabının çalıştığı       │
   │ denenmemiş olurdu. Sunucu, gerçek SDK'nın tam olarak ne    │
   │ gönderdiğini de kaydediyor ve sınav onu denetliyor.        │
   └──────────────────────────────────────────────────────────────┘

   Çalıştırma:
     KB_TEST_DB=postgresql://... npx tsx src/ai/test-uctanuca.ts
   ══════════════════════════════════════════════════════════════ */

/*
 * ⚠ ORTAM DEĞİŞKENLERİ BU DOSYADA ATANAMAZ.
 *   ESM, `import` satırlarını dosyanın gövdesinden ÖNCE
 *   çalıştırıyor; `config/env.ts` da modül yüklenirken okuyor.
 *   Buraya yazılan atama hep geç kalıyordu:
 *     Error: Eksik ortam değişkeni: SUPABASE_URL
 *   Bu yüzden değerler `npm run test:uctanuca` betiğinde.
 */
const PORT = Number(process.env.KB_SAHTE_PORT ?? 8799);

import os from "node:os";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import pg from "pg";
import { AiDb, type AiJob, type AiSettings, type AiPrompt, type AiModelPrice } from "./db.js";
import { AiProcessor } from "./processor.js";
import { AiZinciri } from "./llm/zincir.js";
import type { SaglayiciDeposu } from "../saglayici/depo.js";
import type { SaglayiciKaydi } from "../saglayici/tipler.js";
import { _cozucuAyarla } from "../saglayici/guvenli-adres.js";

/*
 * yama 279: OpenAI artık sağlayıcı zincirinden (haber-bot). Sınavda anahtar
 * değişiyor: sahte depo tek bir OpenAI kaydı veriyor; fetch api.openai.com'u
 * yerel sahte sunucuya yönlendiriyor (istek gövdesi gerçek). DNS sahte.
 */
_cozucuAyarla(async () => [{ address: "93.184.216.34" }]);
let sinavAnahtari: string | null = null;
const modeller = { analiz: "", ceviri: "" };
function openaiKaydi(): SaglayiciKaydi {
  return {
    id: "openai", tur: "ai", tip: "openai", ad: "OpenAI", etkin: true, oncelik: 10,
    ayar: { model_analiz: modeller.analiz, model_ceviri: modeller.ceviri },
    kaynakSlug: null, durum: {},
    sirlar: sinavAnahtari ? { api_anahtari: sinavAnahtari } : {}, cozulemeyen: [],
  };
}
const sahteDepo = {
  aiKayitlari: () => [openaiKaydi()],
  kayit: (id: string) => (id === "openai" ? openaiKaydi() : undefined),
  /* 38: zincir çalışma durumunu sağlayıcıya yazar (sınavda yalnız sayılır) */
  durumYaz: async () => undefined,
} as unknown as SaglayiciDeposu;
const yonlendir: typeof fetch = (url, init) =>
  fetch(String(url).replace("https://api.openai.com", `http://127.0.0.1:${PORT}`), init);
function anahtarAyarla(a: string | null): void { sinavAnahtari = a?.trim() || null; }
function anahtarVar(): boolean { return sinavAnahtari !== null; }

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, gorulen?: unknown): void {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, gorulen === undefined ? "" : gorulen); }
}

/* ──────────────────────────────────────────────────────────────
   1 · SAHTE OPENAI
   ────────────────────────────────────────────────────────────── */
interface Istek { model: string; messages: { role: string; content: string }[] }
const istekler: Istek[] = [];
/** Sıradaki yanıt: JSON gövde ya da HTTP hata kodu */
let yanitKuyrugu: ({ json: unknown } | { hata: number; kod?: string })[] = [];

function sahteOpenAI() {
  return createServer((req: IncomingMessage, res: ServerResponse) => {
    let govde = "";
    req.on("data", (c) => { govde += c; });
    req.on("end", () => {
      if (!req.url?.includes("/chat/completions")) {
        res.writeHead(404).end("{}"); return;
      }
      istekler.push(JSON.parse(govde || "{}") as Istek);

      const n = yanitKuyrugu.shift();
      if (n && "hata" in n) {
        res.writeHead(n.hata, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: { message: "sinav", code: n.kod ?? null } }));
        return;
      }
      const icerik = JSON.stringify(n && "json" in n ? n.json : {});
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({
        id: "chatcmpl-sinav",
        choices: [{ message: { content: icerik }, finish_reason: "stop" }],
        usage: { prompt_tokens: 1200, completion_tokens: 350 },
      }));
    });
  });
}

/* ──────────────────────────────────────────────────────────────
   2 · POSTGREST YERİNE DOĞRUDAN POSTGRES

   ⚠ HER ÇAĞRI `service_role` OLARAK KOŞUYOR.
     Amaç tam da izinleri denemek: bir tabloya grant unutulmuşsa
     burada "permission denied" olarak çıkmalı, gizlenmemeli.
   ────────────────────────────────────────────────────────────── */
/*
 * ┌─ ROL YETMEZ, JWT İDDİASI DA GEREKİYOR ⚠️ ──────────────────┐
 * │ `set role service_role` tek başına üretimi taklit etmiyor. │
 * │ Canlıda isteği PostgREST karşılıyor ve rolü BİR DE JWT     │
 * │ iddiası olarak kuruyor:                                     │
 * │   set request.jwt.claims = '{"role":"service_role", ...}'   │
 * │                                                              │
 * │ Projedeki `servis_mi()` ve `is_staff()` kontrolleri         │
 * │ `auth.role()` üzerinden tam o iddiayı okuyor. İddia         │
 * │ kurulmazsa `ai_json_sema()` NULL dönüyor ve sınav canlıda  │
 * │ OLMAYAN bir hata bildiriyordu (ölçüldü).                    │
 * │                                                              │
 * │ ⚠ İKİSİNİ BİRDEN KURUN. Yalnız rol: izinler doğru ama     │
 * │   `auth.role()` yanlış. Yalnız iddia: tersi.               │
 * └──────────────────────────────────────────────────────────────┘
 */
async function rolKur(c: pg.PoolClient, rol: string): Promise<void> {
  /*
   * ⚠ ÖNCE `begin`. `set local` İŞLEM BLOĞU DIŞINDA ETKİSİZ.
   *   Postgres bunu hata saymıyor, yalnızca uyarıyor ve yok
   *   sayıyor. Havuzdan gelen her sorgu kendi örtük işleminde
   *   koştuğu için rol HİÇ değişmiyor, her şey bağlantının
   *   kendi rolüyle (sınavda superuser) koşuyordu: izinler
   *   denenmiş görünüyor ama hiç denenmiyordu (ölçüldü).
   *
   *   Açık `begin`/`commit` aynı zamanda üretimi daha iyi
   *   taklit ediyor: PostgREST de her isteği tek bir işlemde
   *   koşturuyor.
   */
  await c.query("begin");
  await c.query(`set local role ${rol}`);
  await c.query("select set_config('request.jwt.claims', $1, true)",
    [JSON.stringify({ role: rol })]);
}

/** `rolKur` ile açılan işlemi kapat (hata olsa da). */
async function rolBitir(c: pg.PoolClient, hataVar: boolean): Promise<void> {
  try { await c.query(hataVar ? "rollback" : "commit"); } catch { /* yoksay */ }
}

class SahteSorgu implements PromiseLike<{ data: unknown; error: unknown }> {
  private kosullar: [string, unknown][] = [];
  private sutunlar = "*";
  private sinir: number | null = null;
  private sira: string | null = null;
  private tekli = false;

  constructor(private havuz: pg.Pool, private tablo: string) {}

  select(c = "*") { this.sutunlar = c.replace(/\s+/g, " ").trim() || "*"; return this; }
  eq(c: string, v: unknown) { this.kosullar.push([c, v]); return this; }
  limit(n: number) { this.sinir = n; return this; }
  order(c: string) { this.sira = c; return this; }
  single() { this.tekli = true; return this; }

  async calistir(): Promise<{ data: unknown; error: unknown }> {
    const w = this.kosullar.map(([c], i) => `${c} = $${i + 1}`).join(" and ");
    const sql = `select ${this.sutunlar} from public.${this.tablo}`
      + (w ? ` where ${w}` : "")
      + (this.sira ? ` order by ${this.sira}` : "")
      + (this.sinir ? ` limit ${this.sinir}` : "");
    const c = await this.havuz.connect();
    let patladi = false;
    try {
      await rolKur(c, "service_role");
      const r = await c.query(sql, this.kosullar.map(([, v]) => v));
      return { data: this.tekli ? (r.rows[0] ?? null) : r.rows, error: null };
    } catch (e) {
      patladi = true;
      return { data: null, error: { message: (e as Error).message } };
    } finally { await rolBitir(c, patladi); c.release(); }
  }

  then<A, B>(
    ok?: ((v: { data: unknown; error: unknown }) => A | PromiseLike<A>) | null,
    hata?: ((r: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    return this.calistir().then(ok, hata);
  }
}

class SahteSupabase {
  constructor(private havuz: pg.Pool) {}
  from(tablo: string) { return new SahteSorgu(this.havuz, tablo); }

  async rpc(ad: string, params?: Record<string, unknown>) {
    const adlar = Object.keys(params ?? {});
    const cagri = adlar.length === 0
      ? `select * from public.${ad}()`
      : `select * from public.${ad}(${adlar.map((a, i) => `${a} => $${i + 1}`).join(", ")})`;
    const c = await this.havuz.connect();
    let patladi = false;
    try {
      await rolKur(c, "service_role");
      const r = await c.query(cagri, adlar.map((a) => {
        const v = (params ?? {})[a];
        /*
         * jsonb parametreler metin olarak gitmeli. Nesne dizisi de jsonb
         * (yama 280: kb_saglayici_olcum_yaz); düz değer dizisi PG dizisi kalır.
         */
        return v !== null && typeof v === "object"
            && (!Array.isArray(v) || v.some((x) => x !== null && typeof x === "object"))
          ? JSON.stringify(v) : v;
      }));
      /*
       * PostgREST skaler dönen fonksiyonda değeri düz döndürür,
       * tablo dönende dizi. Burada da öyle davranıyoruz.
       */
      if (r.rows.length === 1 && r.fields.length === 1) {
        return { data: (r.rows[0] as Record<string, unknown>)[r.fields[0].name], error: null };
      }
      return { data: r.rows, error: null };
    } catch (e) {
      patladi = true;
      return { data: null, error: { message: (e as Error).message } };
    } finally { await rolBitir(c, patladi); c.release(); }
  }
}

/* ──────────────────────────────────────────────────────────────
   3 · KOŞUM
   ────────────────────────────────────────────────────────────── */
const sunucu = sahteOpenAI();
await new Promise<void>((r) => sunucu.listen(PORT, "127.0.0.1", () => r()));

/*
 * ⚠ KULLANICI ADI YAZILMIYOR.
 *   Önce `postgresql://postgres@/...` yazıyordu ve peer
 *   kimlik doğrulamasında "auth_failed" veriyordu: soket
 *   üzerinden bağlanırken PostgreSQL işletim sistemi
 *   kullanıcısının rol adıyla aynı olmasını istiyor, root
 *   olarak çalışırken `postgres` rolüne geçilemiyor (ölçüldü).
 *   Kullanıcı adı o anki işletim sistemi kullanıcısından
 *   okunuyor; hem root hem postgres ile çalışıyor.
 *
 *   ⚠ `postgresql:///kbg2` biçimi de ÇALIŞMIYOR: node-pg
 *   libpq değil, kullanıcı adı boşsa hiç göndermiyor ve
 *   sunucu "no PostgreSQL user name specified in startup
 *   packet" diyor (ölçüldü). Adı açıkça yazmak gerekiyor.
 *
 *   Başka bir veritabanı için KB_TEST_DB ver.
 */
/* `process.env.USER` npm altında tanımsız geliyor (ölçüldü);
   işletim sistemi kullanıcısı doğrudan okunuyor. */
const kullanici = process.env.PGUSER ?? os.userInfo().username;
const havuz = new pg.Pool({
  connectionString: process.env.KB_TEST_DB
    ?? `postgresql://${kullanici}@/kbg2?host=/var/run/postgresql`,
  max: 4,
});

const sb = new SahteSupabase(havuz) as unknown as ConstructorParameters<typeof AiDb>[0];
const db = new AiDb(sb);
const zincir = new AiZinciri(sahteDepo, yonlendir);
const proc = new AiProcessor(db, zincir);

const yon = havuz;   // fikstürler postgres olarak
async function yonetici(sql: string, p: unknown[] = []) {
  const c = await yon.connect();
  try { return await c.query(sql, p); } finally { c.release(); }
}

console.log("\n══════════════════════════════════════════════");
console.log("  UÇTAN UCA KOŞUM");
console.log("══════════════════════════════════════════════\n");

/* ---- Fikstür ---- */
const kat = (await yonetici("select id from public.categories limit 1")).rows[0]?.id;
const hab = (await yonetici(`
  insert into public.articles (id, title, slug, summary, body_text, status,
                               source, published_at, category_id)
  values (gen_random_uuid(), 'Uctan uca sinav haberi', 'uctan-uca-sinav-haberi',
          'Kisa ozet.', 'Govde metni yeterince uzun olsun diye iki cumle. Ikinci cumle.',
          'published', 'editorial', now(), $1)
  returning id`, [kat])).rows[0].id as string;

/*
 * ⚠ SINAV AYARLARI GERİ YÜKLÜYOR (kural: sınav kendi izini siler).
 *   Sınav `ai_settings`i ve sitenin açık dillerini kendi senaryosuna
 *   göre değiştiriyor. Eskiden sonunda geri yazmıyordu: önizlemede
 *   ya da yanlışlıkla canlıda koşulunca yapay zekâ AÇIK ve günlük
 *   bütçe 10 $ kalıyordu (ölçüldü: 3 $ → 10 $). Başlangıçtaki satır
 *   saklanıyor, en sonda (hata olsa da) sütun sütun geri yazılıyor.
 */
const eskiAi = (await yonetici("select to_jsonb(s) as j from public.ai_settings s limit 1")).rows[0]?.j ?? null;
/* OpenAI anahtarı satırı da saklanıyor: sınav kendi anahtarını yazıp en sonda geri koyuyor */
const eskiAnahtar = (await yonetici("select openai_anahtar, son4, surum, degisti_at, degistiren from public.ai_gizli where id")).rows[0] ?? null;
const eskiDiller = (await yonetici("select enabled_locales from public.site_settings limit 1")).rows[0]?.enabled_locales ?? null;
/* Beklenmeyen bir hata sınavı yarıda keserse de ayarlar geri yazılsın */
for (const olay of ["uncaughtException", "unhandledRejection"] as const) {
  process.on(olay, (hata) => {
    console.error(hata);
    void ayarlariGeriYaz().catch(() => {}).finally(() => process.exit(1));
  });
}
async function ayarlariGeriYaz(): Promise<void> {
  if (eskiAnahtar) {
    await yonetici(`update public.ai_gizli set openai_anahtar = $1, son4 = $2, surum = $3,
                      degisti_at = $4, degistiren = $5 where id`,
      [eskiAnahtar.openai_anahtar, eskiAnahtar.son4, eskiAnahtar.surum,
       eskiAnahtar.degisti_at, eskiAnahtar.degistiren]);
  }
  if (eskiAi) {
    const sutunlar = (await yonetici(
      `select column_name from information_schema.columns
        where table_schema = 'public' and table_name = 'ai_settings' and column_name <> 'id'
          and is_generated = 'NEVER'`)).rows.map((r) => r.column_name as string)
      .filter((c) => Object.prototype.hasOwnProperty.call(eskiAi, c));
    if (sutunlar.length) {
      const set = sutunlar.map((c) => `"${c}" = y."${c}"`).join(", ");
      await yonetici(`update public.ai_settings t set ${set}
                        from jsonb_populate_record(null::public.ai_settings, $1::jsonb) y
                       where t.id = y.id`, [JSON.stringify(eskiAi)]);
    }
  }
  if (eskiDiller !== null) {
    /* jsonb: düğüm-pg diziyi Postgres dizisi yazıyor; metin olarak verilmeli */
    await yonetici("update public.site_settings set enabled_locales = $1::jsonb where id", [JSON.stringify(eskiDiller)]);
  }
}

await yonetici(`
  update public.ai_settings set
    is_enabled = true, analiz_enabled = true, ceviri_enabled = true,
    ozet_enabled = true, instagram_enabled = true, guvenlik_enabled = true,
    onem_enabled = true, ceviri_istek_uzerine = false,
    baslik_ceviri_enabled = true,
    baslik_dilleri = '["en","ar","ru","fr"]'::jsonb,
    ceviri_saatlik_limit = 100, gunluk_butce_usd = 10, ceviri_min_onem = 7,
    diller = '["en","ru","ar"]'::jsonb, concurrency = 2`);
await yonetici(`update public.site_settings set enabled_locales = '["tr","en","ru","ar"]'::jsonb`);

/* ---- OPENAI ANAHTARI PANELDEN ---- */
console.log("=== OPENAI ANAHTARI (yönetim panelinden, ortamda değil) ===");
const SINAV_ANAHTARI = "sk-test-uctanuca-" + "x".repeat(24);
{
  /* 38: model artık sağlayıcının ayarında (ai_settings'teki eski alanlar boş kurulumda boş): güncel önerilen model */
  const m = (await yonetici("select analiz_model, ceviri_model from public.ai_settings where id")).rows[0];
  modeller.analiz = m?.analiz_model || "gpt-6-luna"; modeller.ceviri = m?.ceviri_model || "gpt-6-luna";
}
{
  check("ortamda OPENAI_API_KEY yok", !(process.env.OPENAI_API_KEY ?? "").trim());
  check("açılışta anahtar yok", !anahtarVar());
  await yonetici(`update public.ai_gizli set openai_anahtar = $1, son4 = right($1, 4),
                    surum = surum + 1, degisti_at = now() where id`, [SINAV_ANAHTARI]);
  const a = await db.openaiAnahtari(-1);
  check("işçi anahtarı veritabanından aldı", a?.anahtar === SINAV_ANAHTARI, a?.surum);
  const ayni = await db.openaiAnahtari(a?.surum ?? -1);
  check("sürüm aynıyken anahtar yeniden gönderilmiyor", ayni !== null && ayni.anahtar === null && ayni.surum === a?.surum);
  anahtarAyarla(a?.anahtar ?? null);
  check("anahtar kullanımda", anahtarVar());
}

/* ---- AŞAMA 1 ---- */
console.log("=== AŞAMA 1 — HER HABER ===");
{
  const s = await db.settings();
  check("servis ayarları okuyabiliyor", s !== null && s.is_enabled === true);
  if (!s) { console.log("\nayar okunamadı, duruldu\n"); process.exit(1); }

  const alanlar = await db.alanlar();
  const sema = await db.jsonSema();
  check("panelde tanımlı alanlar okunuyor", alanlar.length > 0, alanlar.map((a) => a.anahtar));
  check("keyword alanı tanımlı ve açık",
        alanlar.some((a) => a.anahtar === "anahtar_kelimeler"));
  check("JSON şeması veritabanından geliyor", (sema ?? "").includes("anahtar_kelimeler"));

  const p = await db.prompt("analiz");
  const fiyat = await db.modelPrice(modeller.analiz);
  check("analiz promptu var", p !== null);
  check("model fiyatı var (38: güncel katalog)", fiyat !== null, modeller.analiz);

  await yonetici("select public.ai_enqueue($1, 'analiz', 10, true)", [hab]);
  const jobs = (await db.claim(5)).filter((j) => j.article_id === hab);
  check("analiz işi kapıldı", jobs.length === 1, jobs.length);
  check("kapılan iş haberin metnini taşıyor",
        (jobs[0]?.govde ?? "").includes("Govde metni"));

  yanitKuyrugu = [{ json: {
    ozet: "Modelin urettigi ozet.",
    onem_puani: 7,
    onem_gerekce: "Bolgesel etki.",
    cocuk_guvenli: true,
    guvenlik_sebepleri: [],
    instagram: "Sosyal medya icin baslik",
    anahtar_kelimeler: ["deprem", "Deprem", "kurtarma"],
    uydurma_alan: "panelde yok",
    basliklar: {
      en: "End to end test article",
      ar: "مقال اختبار",
      ru: "Тестовая статья",
      fr: "Article de test",
      de: "Testartikel",                       // ayarlarda YOK
    },
  } }];

  const r = await proc.processBatch(
    jobs, s,
    new Map([["analiz", p as AiPrompt]]),
    async () => (fiyat as AiModelPrice | null),
    undefined, alanlar, sema,
  );
  check("parti başarılı", r.basarili === 1 && r.hata === 0, r);
  check("maliyet hesaplandı", r.maliyet > 0, r.maliyet);

  const ai = (await yonetici(
    "select * from public.article_ai where article_id = $1", [hab])).rows[0];
  check("özet kaydedildi", ai?.ozet === "Modelin urettigi ozet.", ai?.ozet);
  check("önem puanı kaydedildi", ai?.onem_puani === 7, ai?.onem_puani);
  check("çocuk güvenliği kaydedildi", ai?.cocuk_guvenli === true);
  check("sosyal medya başlığı kaydedildi",
        ai?.instagram === "Sosyal medya icin baslik");
  check("KEYWORD kaydedildi",
        Array.isArray(ai?.ekstra?.anahtar_kelimeler), ai?.ekstra);
  check("keyword yinelemesi atıldı",
        (ai?.ekstra?.anahtar_kelimeler ?? []).length === 2,
        ai?.ekstra?.anahtar_kelimeler);
  check("panelde olmayan alan kaydedilmedi",
        ai?.ekstra?.uydurma_alan === undefined);

  /* ---- Aşama 1: dört dilde başlık ---- */
  check("DÖRT DİLDE BAŞLIK kaydedildi",
        !!ai?.basliklar?.en && !!ai?.basliklar?.ar
        && !!ai?.basliklar?.ru && !!ai?.basliklar?.fr, ai?.basliklar);
  check("ayarlarda olmayan dil (de) kaydedilmedi",
        ai?.basliklar?.de === undefined);
  check("başlık ekstra'ya KOPYALANMADI",
        ai?.ekstra?.basliklar === undefined);
  check("modele dört dil söylendi",
        ["en", "ar", "ru", "fr"].every(
          (d) => (istekler.at(-1)?.messages?.[0]?.content ?? "").includes(`"${d}"`)));

  const is = (await yonetici(
    "select status from public.ai_jobs where article_id=$1 and kind='analiz'", [hab])).rows[0];
  check("iş 'done' işaretlendi", is?.status === "done", is?.status);

  const g = istekler.at(-1);
  check("modele panelden gelen şema gönderildi",
        (g?.messages?.[0]?.content ?? "").includes("anahtar_kelimeler"));
  check("modele haberin kendi metni gönderildi",
        (g?.messages?.[1]?.content ?? "").includes("Govde metni"));
}

/* ---- AŞAMA 2 ---- */
console.log("\n=== AŞAMA 2 — ÖNEM EŞİĞİYLE TAM ÇEVİRİ ===");
{
  const s = await db.settings();
  const p = await db.prompt("ceviri");
  const fiyat = await db.modelPrice(modeller.ceviri);

  /* Analiz önem 7 dedi, eşik 7: tam çeviri analizden hemen sonra kuyrukta */
  const kuyrukta = (await yonetici(
    "select locale, status from public.ai_jobs where article_id=$1 and kind='ceviri'", [hab])).rows;
  check("önem eşiğini geçen haberde çeviri kendiliğinden kuyruğa girdi",
        kuyrukta.length === 1 && kuyrukta[0].status === "pending" && kuyrukta[0].locale === null, kuyrukta);

  /* Okurun isteği model çalıştırmıyor, iş açmıyor (anon, gerçek yoldan) */
  const c = await havuz.connect();
  let ilk: { durum: string };
  try {
    await rolKur(c, "anon");
    ilk = (await c.query("select public.haber_ceviri_iste($1,'en') d", [hab])).rows[0].d;
  } finally { await rolBitir(c, false); c.release(); }
  check("okurun isteği iş açmadı (hazır değil → özgün dil)", ilk.durum === "kapali", ilk);
  const isSayisi = Number((await yonetici(
    "select count(*) n from public.ai_jobs where article_id=$1 and kind='ceviri'", [hab])).rows[0].n);
  check("okur isteğinden sonra yeni iş yok", isSayisi === 1, isSayisi);

  const jobs = (await db.claim(5)).filter((j) => j.article_id === hab && j.kind === "ceviri");
  check("çeviri işi kapıldı", jobs.length === 1, jobs.length);
  check("iş bütün dilleri taşıyor (dil yok = hepsi)", jobs[0]?.locale === null, jobs[0]?.locale);

  yanitKuyrugu = [{ json: {
    en: { baslik: "End to end test article", ozet: "Short summary.", icerik: "Body text in English." },
    ru: { baslik: "Сквозная статья", ozet: "Кратко.", icerik: "Текст." },
    ar: { baslik: "مقال الاختبار", ozet: "ملخص.", icerik: "نص." },
  } }];

  const r = await proc.processBatch(
    jobs, s!, new Map([["ceviri", p as AiPrompt]]),
    async () => (fiyat as AiModelPrice | null),
  );
  check("çeviri partisi başarılı", r.basarili === 1 && r.hata === 0, r);

  const t = (await yonetici(
    "select * from public.article_translations where article_id=$1 and locale='en'",
    [hab])).rows[0];
  check("çeviri kaydedildi", t?.baslik === "End to end test article", t?.baslik);
  check("durum 'ok'", t?.status === "ok", t?.status);
  check("parmak izi yazıldı", !!t?.kaynak_surum);
  const diller = (await yonetici(
    "select string_agg(locale, ',' order by locale) d from public.article_translations where article_id=$1 and status='ok'",
    [hab])).rows[0]?.d;
  check("üç dil yazıldı", diller === "ar,en,ru", diller);

  /* Okur hazır çeviriyi alıyor, model çalışmıyor */
  const oncekiCagri = istekler.length;
  const c2 = await havuz.connect();
  let ikinci: { durum: string; baslik?: string };
  try {
    await rolKur(c2, "anon");
    ikinci = (await c2.query("select public.haber_ceviri_iste($1,'en') d", [hab])).rows[0].d;
  } finally { await rolBitir(c2, false); c2.release(); }
  check("okur HAZIR çeviriyi aldı", ikinci.durum === "hazir", ikinci.durum);
  check("okur için MODEL ÇALIŞMADI", istekler.length === oncekiCagri);
  check("okura metin döndü", ikinci.baslik === "End to end test article", ikinci.baslik);

  /* Personel İngilizceyi elle düzeltiyor; yeniden çeviri onun üzerine yazmıyor */
  await yonetici(`update public.article_translations set baslik = 'Hand-fixed headline', model = null
                   where article_id = $1 and locale = 'en'`, [hab]);
  await yonetici("select public.ai_enqueue($1, 'ceviri', 5, true)", [hab]);
  const tekrar = (await db.claim(5)).filter((j) => j.article_id === hab && j.kind === "ceviri");
  yanitKuyrugu = [{ json: {
    en: { baslik: "Model headline again", ozet: "S.", icerik: "B." },
    ru: { baslik: "Снова", ozet: "К.", icerik: "Т." },
  } }];
  await proc.processBatch(tekrar, s!, new Map([["ceviri", p as AiPrompt]]),
    async () => (fiyat as AiModelPrice | null));
  const elle = (await yonetici(
    "select baslik, model from public.article_translations where article_id=$1 and locale='en'", [hab])).rows[0];
  check("elle düzeltilen çeviri korundu", elle?.baslik === "Hand-fixed headline" && elle?.model === null, elle);
  const ru = (await yonetici(
    "select baslik from public.article_translations where article_id=$1 and locale='ru'", [hab])).rows[0];
  check("diğer dil yenilendi", ru?.baslik === "Снова", ru?.baslik);

  /* Haber düzenlenince bayatlama */
  await yonetici("update public.articles set body_text = body_text || ' Ek.' where id=$1", [hab]);
  const c3 = await havuz.connect();
  let bayat: { durum: string };
  try {
    await rolKur(c3, "anon");
    bayat = (await c3.query("select public.haber_ceviri_oku($1,'ru') d", [hab])).rows[0].d;
  } finally { await rolBitir(c3, false); c3.release(); }
  check("haber düzenlenince çeviri BAYAT", bayat.durum === "bayat", bayat.durum);
}

/* ---- HATA YOLU ---- */
console.log("\n=== HATA YOLU ===");
{
  const s = await db.settings();
  const p = await db.prompt("ceviri");

  await yonetici("select public.ai_enqueue($1, 'ceviri', 5, true, 'ru', false)", [hab]);
  const jobs = (await db.claim(5)).filter((j) => j.article_id === hab && j.locale === "ru");
  check("Rusça işi kapıldı", jobs.length === 1, jobs.length);

  /* ⚠ 400 + içerik politikası → KALICI hata, tekrar denenmemeli */
  yanitKuyrugu = [{ hata: 400, kod: "content_policy_violation" }];
  const r = await proc.processBatch(
    jobs, s!, new Map([["ceviri", p as AiPrompt]]),
    async () => null,
  );
  check("hata sayıldı", r.hata === 1 && r.basarili === 0, r);

  const is = (await yonetici(
    "select status, error_code from public.ai_jobs where article_id=$1 and locale='ru'",
    [hab])).rows[0];
  check("iş kalıcı hata durumunda", ["blocked", "failed"].includes(is?.status), is);
  check("hata kodu kaydedildi", !!is?.error_code, is?.error_code);
  check("içerik reddi servis sorunu sayılmadı", proc.servisSorunu === null, proc.servisSorunu);
}

/* ---- ANAHTAR SORUNU İŞİ YAKMIYOR ---- */
console.log("\n=== ANAHTAR SORUNU ===");
{
  const s = await db.settings();
  const p = await db.prompt("ceviri");
  await yonetici("select public.ai_enqueue($1, 'ceviri', 5, true, 'ar', false)", [hab]);
  const jobs = (await db.claim(5)).filter((j) => j.article_id === hab && j.locale === "ar");
  check("Arapça işi kapıldı", jobs.length === 1, jobs.length);

  /* 401: anahtar reddedildi — iş geri bırakılmalı, servis durmalı */
  yanitKuyrugu = [{ hata: 401, kod: "invalid_api_key" }];
  await proc.processBatch(jobs, s!, new Map([["ceviri", p as AiPrompt]]), async () => null);
  const is = (await yonetici(
    "select status, error_code, attempts, next_try_at from public.ai_jobs where article_id=$1 and locale='ar'", [hab])).rows[0];
  check("anahtar reddi işi YAKMADI (bekliyor)", is?.status === "pending", is);
  check("deneme hakkı geri verildi, bekleme yok", is?.attempts === 0 && is?.next_try_at === null, is);
  check("servis sorunu işaretlendi (döngü iş almayı durdurur)", proc.servisSorunu?.kod === "HTTP_401", proc.servisSorunu);
  proc.servisSorunu = null;

  /* Nabız: servis yazıyor, panel okuyor */
  const ok = await db.nabiz("kuzeybati-ai sinav", "OpenAI anahtarı reddedildi", "HTTP 401: invalid_api_key");
  const n = (await yonetici("select surum, durum, son_hata, nabiz_at > now() - interval '1 minute' taze from public.ai_isci_durum")).rows[0];
  check("nabız yazıldı", ok && n?.durum === "OpenAI anahtarı reddedildi" && n?.taze === true && !!n?.son_hata, n);
  await db.nabiz("kuzeybati-ai sinav", "hazır", null);
  const n2 = (await yonetici("select durum, son_hata from public.ai_isci_durum")).rows[0];
  check("hata düzelince temizlendi", n2?.durum === "hazır" && n2?.son_hata === null, n2);

  /* Panelde anahtar silindi: iş modele HİÇ gitmiyor, yanmadan geri bırakılıyor */
  anahtarAyarla(null);
  await yonetici("select public.ai_enqueue($1, 'ceviri', 5, true, 'ar', false)", [hab]);
  const isler = (await db.claim(5)).filter((j) => j.article_id === hab && j.locale === "ar");
  const onceki = istekler.length;
  await proc.processBatch(isler, s!, new Map([["ceviri", p as AiPrompt]]), async () => null);
  const g = (await yonetici(
    "select status, error_code, attempts from public.ai_jobs where article_id=$1 and locale='ar'", [hab])).rows[0];
  check("anahtarsız: modele istek gitmedi", istekler.length === onceki, istekler.length - onceki);
  check("anahtarsız: iş bekliyor, deneme hakkı yanmadı", g?.status === "pending" && g?.attempts === 0 && g?.error_code === "saglayici_yok", g);
  /* TS atamadan sonra alanı null'a daraltıyor; parti çağrısı onu değiştiriyor */
  const sorun = proc.servisSorunu as { kod: string } | null;
  check("anahtarsız: servis sorunu 'saglayici_yok'", sorun?.kod === "saglayici_yok", sorun);
  proc.servisSorunu = null;
  anahtarAyarla(SINAV_ANAHTARI);

  /* Sırlar kayda geçmiyor: OpenAI'nin 401 iletisindeki anahtar ve JWT maskeleniyor */
  await db.nabiz("kuzeybati-ai sinav", "OpenAI anahtarı reddedildi",
    `Incorrect API key provided: ${SINAV_ANAHTARI} ${["eyJhbGciOiJIUzI1NiJ9", "eyJyb2xlIjoieCJ9", "abcdefghij"].join(".")}`);
  const n3 = (await yonetici("select son_hata from public.ai_isci_durum")).rows[0]?.son_hata ?? "";
  check("nabızdaki hata metninde anahtar ve JWT yok", !n3.includes(SINAV_ANAHTARI) && !n3.includes("eyJyb2xl") && n3.includes("sk-***"), n3);
  await db.nabiz("kuzeybati-ai sinav", "hazır", null);
}

/* ---- GÖSTERİLEMEYEN DİLE ÇEVİRİ YAPILMIYOR ---- */
console.log("\n=== SİTEDE KAPALI DİL ===");
{
  /*
   * ⚠ ÖLÇÜLEN PARA SIZINTISI.
   *   Panelde seçili ama sitede kapalı bir dil için toplu
   *   çeviri işi yine kapılıyor, model çalışıyor ve
   *   $0,034/haber gidiyordu — ama okur o dili isteyince
   *   `dil_yok` alıyor, çeviri hiçbir yerde gösterilemiyor.
   */
  await yonetici(`update public.ai_settings
                     set diller = '["en","fr"]'::jsonb, ceviri_min_onem = 0`);
  await yonetici(`update public.site_settings
                     set enabled_locales = '["tr","en","ru","ar"]'::jsonb`);

  const diller = await db.ceviriDilleri();
  check("kesişim sitede kapalı dili atıyor",
        JSON.stringify(diller) === JSON.stringify(["en"]), diller);

  const hab2 = (await yonetici(`
    insert into public.articles (id,title,slug,summary,body_text,status,
                                 source,published_at,category_id)
    values (gen_random_uuid(),'Kapali dil sinavi','kapali-dil-sinavi','O.','G.',
            'published','editorial',now(),$1) returning id`, [kat])).rows[0].id as string;
  await yonetici(`insert into public.article_ai (article_id, onem_puani)
                  values ($1, 9) on conflict (article_id) do update set onem_puani = 9`, [hab2]);

  await yonetici("select public.ai_enqueue($1,'ceviri',10,true,'fr',false)", [hab2]);
  const fr = (await db.claim(10)).filter((j) => j.article_id === hab2 && j.kind === "ceviri");
  check("sitede KAPALI dilin işi kapılmıyor", fr.length === 0, fr.length);

  await yonetici("select public.ai_enqueue($1,'ceviri',10,true,'en',false)", [hab2]);
  const en = (await db.claim(10)).filter((j) => j.article_id === hab2 && j.kind === "ceviri");
  check("sitede AÇIK dilin işi kapılıyor", en.length === 1, en.length);

  await yonetici("delete from public.ai_jobs where article_id = $1", [hab2]);
  await yonetici("delete from public.article_ai where article_id = $1", [hab2]);
  await yonetici("delete from public.articles where id = $1", [hab2]);
  await yonetici(`update public.ai_settings set diller = '["en","ru","ar"]'::jsonb`);
}

/* ---- ÇÖKEN SERVİSİN İŞİ ---- */
console.log("\n=== TAKILAN İŞ KURTARMA ===");
{
  /*
   * ⚠ ÖLÇÜLEN SESSİZ KAYIP.
   *   Servis bir işi kapıp öldüğünde iş `running` kalıyordu ve
   *   `ai_claim_jobs` yalnızca `pending` aldığı için o haber
   *   bir daha hiç işlenmiyordu. Hata da vermiyordu.
   */
  const hab3 = (await yonetici(`
    insert into public.articles (id,title,slug,summary,body_text,status,
                                 source,published_at,category_id)
    values (gen_random_uuid(),'Takilan is sinavi','takilan-is-sinavi','O.','G.',
            'published','editorial',now(),$1) returning id`, [kat])).rows[0].id as string;

  await yonetici("select public.ai_enqueue($1,'analiz',1,true)", [hab3]);
  const ilk = (await db.claim(50)).filter((j) => j.article_id === hab3);
  check("iş kapıldı", ilk.length === 1, ilk.length);

  /* Taze iş elinden alınmamalı: aynı haber iki kez modele gitmesin */
  const taze = (await db.claim(50)).filter((j) => j.article_id === hab3);
  check("çalışan servisin işi elinden ALINMIYOR", taze.length === 0, taze.length);

  /* Servis ölmüş gibi: 3 saattir running */
  await yonetici(`update public.ai_jobs set claimed_at = now() - interval '3 hours'
                   where article_id = $1`, [hab3]);
  const geri = (await db.claim(50)).filter((j) => j.article_id === hab3);
  check("takılan iş geri alınıyor", geri.length === 1, geri.length);
  check("deneme sayacı ilerledi (sonsuz döngü yok)",
        (geri[0]?.attempts ?? 0) >= 2, geri[0]?.attempts);

  await yonetici("delete from public.ai_jobs where article_id = $1", [hab3]);
  await yonetici("delete from public.articles where id = $1", [hab3]);
}

/* ---- BÜTÇE KAPAĞI ---- */
console.log("\n=== BÜTÇE KAPAĞI ===");
{
  await yonetici("update public.ai_settings set gunluk_butce_usd = 0");
  const b = await db.budgetCheck();
  check("bütçe 0 iken izin YOK", b.izin === false, b);
  const jobs = await db.claim(5);
  check("bütçe doluyken iş kapılmıyor", jobs.length === 0, jobs.length);
  await yonetici("update public.ai_settings set gunluk_butce_usd = 10");
}

/* ---- yama 279: OPENAI ANAHTARI KASAYA (gerçek SQL, gerçek kasa, gerçek depo) ---- */
console.log("\n=== OPENAI ANAHTARI KASAYA (yama 279) ===");
{
  const { SaglayiciDeposu } = await import("../saglayici/depo.js");
  const { KasaAnahtarligi, anahtarCiftiUret } = await import("../kasa/kasa.js");
  const { AiIscisi } = await import("./isci.js");
  const cift = await anahtarCiftiUret();
  const kasa = await KasaAnahtarligi.yukle([cift.ozel]);
  const onceki = (await yonetici("select to_jsonb(g) j from public.ai_gizli g where g.id")).rows[0]?.j;
  const oncekiKasa = (await yonetici("select coalesce(array_agg(kimlik), '{}') k from public.kasa_anahtarlari where durum = 'etkin'")).rows[0]?.k ?? [];
  const oncekiSir = (await yonetici("select to_jsonb(s) j from public.saglayici_sirlari s where saglayici_id = 'openai' and alan = 'api_anahtari'")).rows[0]?.j ?? null;
  const ESKI = "sk-proj-tasima-" + "k".repeat(30);
  try {
    await yonetici("delete from public.saglayici_sirlari where saglayici_id = 'openai' and alan = 'api_anahtari'");
    await yonetici("update public.ai_gizli set openai_anahtar = $1, surum = surum + 1 where id", [ESKI]);
    await yonetici("update public.ai_settings set is_enabled = false");
    const depoGercek = new SaglayiciDeposu(sb as never, kasa);
    await depoGercek.kasaBildir("uctanuca");
    await depoGercek.yenile(true);
    const isci = new AiIscisi(db, depoGercek, new AiZinciri(depoGercek, yonlendir), { servisSorunu: null } as never, "uçtan uca");
    await isci.birTur();
    const sir = (await yonetici("select sifreli, ipucu from public.saglayici_sirlari where saglayici_id = 'openai' and alan = 'api_anahtari'")).rows[0];
    check("kasaya şifreli yazıldı (kb1, düz metin yok)", typeof sir?.sifreli === "string" && sir.sifreli.startsWith("kb1.") && !sir.sifreli.includes("kkkk"), sir?.sifreli?.slice(0, 12));
    check("ipucu yalnız son haneler", /^•{4}/.test(sir?.ipucu ?? ""), sir?.ipucu);
    const g = (await yonetici("select openai_anahtar from public.ai_gizli where id")).rows[0];
    check("düz metin silindi", g?.openai_anahtar === null, g);
    await depoGercek.yenile(true);
    check("depo gerçek SQL'den okuyup çözüyor", depoGercek.kayit("openai")?.sirlar.api_anahtari === ESKI);
  } finally {
    await yonetici("delete from public.saglayici_sirlari where saglayici_id = 'openai' and alan = 'api_anahtari'");
    if (oncekiSir) {
      await yonetici("insert into public.saglayici_sirlari select * from jsonb_populate_record(null::public.saglayici_sirlari, $1::jsonb)", [JSON.stringify(oncekiSir)]);
    }
    if (onceki) {
      await yonetici("update public.ai_gizli set openai_anahtar = $1, surum = $2 where id", [onceki.openai_anahtar ?? null, onceki.surum]);
    }
    await yonetici("delete from public.kasa_anahtarlari where kimlik = $1", [cift.kimlik]);
    await yonetici("update public.kasa_anahtarlari set durum = 'etkin' where kimlik = any($1::text[])", [oncekiKasa]);
    await yonetici("update public.ai_settings set is_enabled = true");
  }
}

/* ---- yama 280: sağlayıcı ölçümleri gerçek veritabanına ---- */
{
  const { OlcumToplayici } = await import("../saglayici/olcum.js");
  const var_ = await yonetici("select to_regprocedure('public.kb_saglayici_olcum_yaz(jsonb)') is not null as v");
  if (!(var_.rows[0] as { v: boolean }).v) {
    console.log("  (ölçüm: veritabanı 2026-11-29d değil, atlandı)");
  } else {
    const SID = "rss-e2e-olcum";
    await yonetici(`insert into public.saglayicilar (id, tur, tip, ad, ayar)
                    values ($1, 'haber', 'rss', 'e2e ölçüm', '{"adres": "https://ornek.invalid/rss"}')
                    on conflict (id) do nothing`, [SID]);
    try {
      const o = new OlcumToplayici(async (satirlar) => {
        const { error } = await (sb as unknown as { rpc: (a: string, p: unknown) => Promise<{ error: { message: string } | null }> })
          .rpc("kb_saglayici_olcum_yaz", { p_satirlar: satirlar });
        if (error) throw new Error(error.message);
      });
      o.kaydet(SID, { ok: true, ms: 1200, oge: 7 });
      o.kaydet(SID, { ok: false, ms: 300 });
      o.kaydet("yok-boyle-saglayici", { ok: true });
      await o.bosalt();
      const r = (await yonetici(`select coalesce(sum(istek), 0)::int as istek, coalesce(sum(basarili), 0)::int as basarili,
                                        coalesce(sum(hata), 0)::int as hata, coalesce(sum(sure_ms), 0)::int as sure,
                                        coalesce(sum(oge), 0)::int as oge, count(*)::int as kova
                                   from public.saglayici_olcum where saglayici_id = $1`, [SID])).rows[0] as Record<string, number>;
      check("ölçüm: işçi yazıcısı gerçek SQL'e yazdı (2 istek, 1 hata, 7 kayıt, tek kova)",
        r.istek === 2 && r.basarili === 1 && r.hata === 1 && r.sure === 1500 && r.oge === 7 && r.kova === 1, r);
      check("ölçüm: tampon boşaldı (bilinmeyen sağlayıcı sessizce düştü)", o.bekleyen === 0, o.bekleyen);
      o.kaydet(SID, { ok: true, ms: 100, oge: 1 });
      await o.durdur();
      const r2 = (await yonetici("select sum(istek)::int as istek from public.saglayici_olcum where saglayici_id = $1", [SID])).rows[0] as Record<string, number>;
      check("ölçüm: kapanışta kalan yazıldı, aynı kovaya eklendi", r2.istek === 3, r2);
    } finally {
      await yonetici("delete from public.saglayicilar where id = $1", [SID]);
    }
  }
}

/* ---- yama 281 · 317l: E-POSTA İŞÇİSİ — TEK SAĞLAYICI (gerçek SQL, gerçek kasa) ----
   Posta sunucusu (Stalwart) bağlı değilken başka bir yol (SMTP satırı, mail_settings'in eski düz metin alanları)
   postayı GÖNDERMEZ: iş kuyrukta bekler, nabız "hazır değil" der. Stalwart'la gönderim e2e_30m/posta.py'de
   (gerçek veritabanı + gerçek bot parçaları + Stalwart kurallarına uyan sahte sunucu) ve test-mail.ts'de. */
console.log("\n=== E-POSTA İŞÇİSİ (yama 281 · 317l: tek sağlayıcı) ===");
{
  const var_ = await yonetici("select to_regprocedure('public.kb_mail_calisma_ayari()') is not null as v");
  if (!(var_.rows[0] as { v: boolean }).v) {
    console.log("  (e-posta: veritabanı 2026-11-29e değil, atlandı)");
  } else {
    const { SaglayiciDeposu } = await import("../saglayici/depo.js");
    const { KasaAnahtarligi, anahtarCiftiUret } = await import("../kasa/kasa.js");
    const { MailDb } = await import("../mail/db.js");
    const { MailIscisi } = await import("../mail/isci.js");
    const cift = await anahtarCiftiUret();
    const kasa = await KasaAnahtarligi.yukle([cift.ozel]);
    const oncekiAyar = (await yonetici("select to_jsonb(m) j from public.mail_settings m where m.id")).rows[0]?.j;
    const oncekiStalwart = (await yonetici("select to_jsonb(g) j from public.saglayicilar g where id = 'stalwart'")).rows[0]?.j;
    const oncekiNabiz = (await yonetici("select to_jsonb(n) j from public.mail_worker_nabiz n where n.id")).rows[0]?.j;
    const oncekiKasa = (await yonetici("select coalesce(array_agg(kimlik), '{}') k from public.kasa_anahtarlari where durum = 'etkin'")).rows[0]?.k ?? [];
    const ALICI = "e2e-alici-" + Date.now() + "@kuzeybati.test";
    try {
      /* eski düz metin alanları ve bir SMTP satırı olsa bile kullanılmazlar */
      await yonetici(`update public.mail_settings set is_enabled = true, daily_limit = 1000, sent_today = 0, day_stamp = current_date,
                        batch_size = 20, smtp_host = '127.0.0.1', smtp_user = 'haber@kuzeybati.test', smtp_pass = 'e2e-parola-1',
                        sys_smtp_host = '127.0.0.1', sys_smtp_user = 'haber@kuzeybati.test', sys_smtp_pass = 'e2e-parola-1'
                      where id`);
      await yonetici("update public.saglayicilar set etkin = false where id = 'stalwart'");
      await yonetici(`insert into public.saglayicilar (id, tur, tip, ad, etkin, oncelik, ayar)
                      values ('mail-e2e-smtp', 'mail', 'smtp', 'E2E SMTP', true, 10, '{"adres": "smtp://127.0.0.1:2525", "kullanici": "haber@kuzeybati.test"}'::jsonb)
                      on conflict (id) do update set etkin = true`);
      await yonetici("update public.mail_queue set status = 'cancelled' where status in ('pending', 'sending')");
      await yonetici("select public.mail_enqueue('password_reset', $1, '{\"code\": \"482913\", \"name\": \"Ayşe\"}'::jsonb, null, 'tr', 'Ayşe')", [ALICI]);

      const depoGercek = new SaglayiciDeposu(sb as never, kasa);
      await depoGercek.kasaBildir("uctanuca-mail");
      await depoGercek.yenile(true);
      const mdb = new MailDb(sb as never);
      const isci = new MailIscisi(mdb, depoGercek, "haber-bot e2e", "haber-bot e2e", undefined, { ozelAgaIzin: true });
      await isci.tur();

      const is = (await yonetici("select status, attempts, saglayici from public.mail_queue where to_email = $1", [ALICI])).rows[0];
      check("e-posta: posta sunucusu yokken iş kuyrukta bekliyor (SMTP satırı ve eski alanlar kullanılmadı)",
        is?.status === "pending" && Number(is.attempts) === 0 && !is.saglayici, is);
      const nabiz = (await yonetici("select durum from public.mail_worker_nabiz where id")).rows[0];
      check("e-posta: nabız 'hazır değil' (tek sağlayıcı: posta sunucusu)", nabiz?.durum?.sistem === false && nabiz.durum?.stalwart === false
        && !("tasima" in (nabiz.durum ?? {})), nabiz);
      const cfg = (await yonetici("select set_config('request.jwt.claims', '{\"role\":\"service_role\"}', true), public.kb_mail_calisma_ayari() c")).rows[0]?.c;
      check("e-posta: işçinin ayarında düz metin hesap yok", Boolean(cfg) && !("eski" in cfg) && !JSON.stringify(cfg).includes("e2e-parola-1"), cfg);
      await isci.durdur();
    } finally {
      await yonetici("delete from public.mail_queue where to_email like 'e2e-alici-%@kuzeybati.test'");
      await yonetici("delete from public.saglayicilar where id = 'mail-e2e-smtp'");
      if (oncekiStalwart) {
        await yonetici("update public.saglayicilar set etkin = ($1::jsonb->>'etkin')::boolean where id = 'stalwart'", [JSON.stringify(oncekiStalwart)]);
      }
      if (oncekiAyar) {
        await yonetici("delete from public.mail_settings");
        await yonetici("insert into public.mail_settings select * from jsonb_populate_record(null::public.mail_settings, $1::jsonb)", [JSON.stringify(oncekiAyar)]);
      }
      if (oncekiNabiz) {
        await yonetici("delete from public.mail_worker_nabiz");
        await yonetici("insert into public.mail_worker_nabiz select * from jsonb_populate_record(null::public.mail_worker_nabiz, $1::jsonb)", [JSON.stringify(oncekiNabiz)]);
      }
      await yonetici("delete from public.kasa_anahtarlari where kimlik = $1", [cift.kimlik]);
      await yonetici("update public.kasa_anahtarlari set durum = 'etkin' where kimlik = any($1::text[])", [oncekiKasa]);
    }
  }
}

/* ---- yama 282: IP ENGEL İŞÇİSİ (gerçek SQL, gerçek kasa, sahte IP Yönetim API'si) ---- */
console.log("\n=== IP ENGEL İŞÇİSİ (yama 282) ===");
{
  const var_ = await yonetici("select to_regprocedure('public.kb_ip_calisma(text,text,jsonb)') is not null as v");
  if (!(var_.rows[0] as { v: boolean }).v) {
    console.log("  (ip: veritabanı 2026-12-04-30a değil, atlandı)");
  } else {
    const { SaglayiciDeposu } = await import("../saglayici/depo.js");
    const { KasaAnahtarligi, anahtarCiftiUret } = await import("../kasa/kasa.js");
    const { IpDbSupabase } = await import("../guvenlik/db.js");
    const { IpIscisi } = await import("../guvenlik/isci.js");
    const { IpApiIstemcisi } = await import("../guvenlik/ipapi.js");
    const ANAHTAR = "e2e".repeat(20) + "abcd";
    const engelli = new Set<string>();
    const istekler: Array<{ yontem: string; yol: string; anahtarli: boolean; dogru: boolean }> = [];
    const api = createServer((req, res) => {
      let govde = "";
      req.on("data", (x) => { govde += x; });
      req.on("end", () => {
        const yol = req.url ?? "";
        const k = req.headers["x-api-key"];
        istekler.push({ yontem: req.method ?? "", yol, anahtarli: Boolean(k), dogru: k === ANAHTAR });
        const json = (kod: number, o: unknown) => { res.writeHead(kod, { "content-type": "application/json" }); res.end(JSON.stringify(o)); };
        if (yol === "/api/v1/health") { json(200, { success: true, status: "healthy" }); return; }
        if (k !== ANAHTAR) { json(401, { success: false, error: "Yetkisiz." }); return; }
        const m = /^\/api\/v1\/blocks(?:\/([^/?]+))?$/.exec(yol);
        const ip = m?.[1] ? decodeURIComponent(m[1]) : null;
        if (req.method === "POST") { const b = JSON.parse(govde) as { ip: string }; engelli.add(b.ip); json(200, { success: true, cloudflare: "senkronize" }); return; }
        if (req.method === "DELETE" && ip) { engelli.delete(ip); json(200, { success: true, cloudflare: "senkronize" }); return; }
        if (req.method === "GET" && ip) { json(200, { success: true, blocked: engelli.has(ip), block: null }); return; }
        json(200, { success: true, items: [...engelli].map((x) => ({ ip: x, permanent: true })) });
      });
    });
    await new Promise<void>((r) => api.listen(0, "127.0.0.1", () => r()));
    const ap = (api.address() as { port: number }).port;
    const cift = await anahtarCiftiUret();
    const kasa = await KasaAnahtarligi.yukle([cift.ozel]);
    const oncekiAyar = (await yonetici("select to_jsonb(a) j from public.ip_engel_ayar a where a.id")).rows[0]?.j;
    const oncekiSag = (await yonetici("select to_jsonb(g) j from public.saglayicilar g where id = 'ip-api'")).rows[0]?.j;
    const oncekiKasa = (await yonetici("select coalesce(array_agg(kimlik), '{}') k from public.kasa_anahtarlari where durum = 'etkin'")).rows[0]?.k ?? [];
    const IP = "198.51.100.77";
    try {
      await yonetici("delete from public.ip_bans where ip_hash = public.ip_ozetle($1)", [IP]);
      await yonetici("delete from public.saglayici_sirlari where saglayici_id = 'ip-api'");
      await yonetici(`update public.saglayicilar set etkin = true, ayar = $1::jsonb where id = 'ip-api'`,
        [JSON.stringify({ adres: `http://127.0.0.1:${ap}`, zaman_asimi_ms: 30000 })]);
      await yonetici("update public.ip_engel_ayar set vpc_anahtar = $1, anahtar_red_iz = null where id", [ANAHTAR]);
      /* başka satırlar bu koşuda alınmasın */
      await yonetici("update public.ip_bans set kilit_kadar = now() + interval '1 hour' where kilit_kadar is null");
      await yonetici(`insert into public.ip_bans (ip_hash, ip_adres, ip_hint, reason, vpc_durum, kaynak)
                      values (public.ip_ozetle($1), $1::inet, public.ip_maskele($1), 'e2e', 'beklemede', 'elle')`, [IP]);
      const depoG = new SaglayiciDeposu(sb as never, kasa);
      await depoG.kasaBildir("uctanuca-ip");
      await depoG.yenile(true);
      const isci = new IpIscisi(new IpDbSupabase(sb as never), depoG, "haber-bot e2e ip", "e2e", undefined,
        { istemci: new IpApiIstemcisi({ aralikMs: 0 }) });
      await isci.tur();
      const a1 = (await yonetici("select vpc_anahtar, isci_adi, isci_durum from public.ip_engel_ayar where id")).rows[0];
      const sir = (await yonetici("select sifreli, ipucu from public.saglayici_sirlari where saglayici_id = 'ip-api' and alan = 'api_anahtari'")).rows[0];
      check("ip: düz metin anahtar kasaya taşındı ve boşaldı",
        a1?.vpc_anahtar === null && typeof sir?.sifreli === "string" && sir.sifreli.startsWith("kb1.") && sir.ipucu === "••••abcd"
        && !String(sir.sifreli).includes(ANAHTAR), { a1, ipucu: sir?.ipucu });
      const b1 = (await yonetici("select vpc_durum, vpc_mesaj, kilit_kadar from public.ip_bans where ip_hash = public.ip_ozetle($1)", [IP])).rows[0];
      check("ip: yeni engel sunucuya yazıldı (senkron, cloudflare)", b1?.vpc_durum === "senkron" && b1.vpc_mesaj === "cloudflare: senkronize"
        && b1.kilit_kadar === null && engelli.has(IP), b1);
      check("ip: istekte doğru anahtar, sağlıkta anahtar yok",
        istekler.some((x) => x.yontem === "POST" && x.dogru) && istekler.filter((x) => x.yol === "/api/v1/health").every((x) => !x.anahtarli));
      check("ip: nabız yazıldı, özette anahtar yok", a1?.isci_adi === "haber-bot e2e ip" && !JSON.stringify(a1?.isci_durum).includes(ANAHTAR));

      /* elle kaldırma: sitede hemen, işçi sunucudan kaldırıp satırı siliyor */
      await yonetici(`update public.ip_bans set kaldir_istendi = now(), vpc_durum = 'kaldirilacak', surum = surum + 1
                       where ip_hash = public.ip_ozetle($1)`, [IP]);
      const banli = (await yonetici("select public.is_ip_banned(public.ip_ozetle($1)) b", [IP])).rows[0]?.b;
      await isci.tur();
      const kalan = Number((await yonetici("select count(*)::int n from public.ip_bans where ip_hash = public.ip_ozetle($1)", [IP])).rows[0].n);
      check("ip: kaldırma — sitede hemen kalktı, sunucudan kaldırıldı, satır silindi", banli === false && kalan === 0 && !engelli.has(IP));
      const kayit = (await yonetici("select islem, basarili from public.ip_uygulama_kaydi where ip = $1::inet order by id", [IP])).rows;
      check("ip: her deneme uygulama kaydında", kayit.length === 2 && kayit[0].islem === "engelle" && kayit[1].islem === "kaldir"
        && kayit.every((r: { basarili: boolean }) => r.basarili), kayit);

      /* panel komutu: sağlık + anahtar doğrulaması */
      const kid = (await yonetici("insert into public.ip_komutlari (tur) values ('saglik') returning id")).rows[0].id;
      await isci.tur();
      const kom = (await yonetici("select durum, sonuc from public.ip_komutlari where id = $1", [kid])).rows[0];
      check("ip: sağlık komutu — API yanıt veriyor, anahtar geçerli",
        kom?.durum === "tamam" && kom.sonuc?.anahtar === "gecerli" && !JSON.stringify(kom.sonuc).includes(ANAHTAR), kom);
      await isci.durdur();
    } finally {
      api.close();
      await yonetici("delete from public.ip_bans where ip_hash = public.ip_ozetle($1)", [IP]);
      await yonetici("update public.ip_bans set kilit_kadar = null where kilit_kadar > now() + interval '50 minutes'");
      await yonetici("delete from public.ip_uygulama_kaydi where isci = 'haber-bot e2e ip' or ip = $1::inet", [IP]);
      await yonetici("delete from public.ip_komutlari where isci = 'haber-bot e2e ip'");
      await yonetici("delete from public.saglayici_sirlari where saglayici_id = 'ip-api'");
      if (oncekiSag) {
        await yonetici("update public.saglayicilar set etkin = ($1::jsonb->>'etkin')::boolean, ayar = $1::jsonb->'ayar' where id = 'ip-api'", [JSON.stringify(oncekiSag)]);
      }
      if (oncekiAyar) {
        await yonetici("delete from public.ip_engel_ayar");
        await yonetici("insert into public.ip_engel_ayar select * from jsonb_populate_record(null::public.ip_engel_ayar, $1::jsonb)", [JSON.stringify(oncekiAyar)]);
      }
      await yonetici("delete from public.kasa_anahtarlari where kimlik = $1", [cift.kimlik]);
      await yonetici("update public.kasa_anahtarlari set durum = 'etkin' where kimlik = any($1::text[])", [oncekiKasa]);
    }
  }
}

/* ---- TEMİZLİK ---- */
await yonetici("delete from public.ai_jobs where article_id = $1", [hab]);
await yonetici("delete from public.article_translations where article_id = $1", [hab]);
await yonetici("delete from public.article_ai where article_id = $1", [hab]);
await yonetici("delete from public.articles where id = $1", [hab]);
await ayarlariGeriYaz();

console.log(`\n══════════════════════════════════════════════`);
console.log(`  UÇTAN UCA: GEÇTİ ${pass}   KALDI ${fail}`);
console.log(`══════════════════════════════════════════════\n`);

await havuz.end();
sunucu.close();
process.exit(fail === 0 ? 0 : 1);
