/**
 * Yapay zekâ sağlayıcı katmanı sınavı (yama 279).
 *
 *   npx tsx src/ai/llm/test-llm.ts
 *
 * Ağ YOK: sahte fetch ve sahte DNS. Gerçek olan: istek gövdeleri, yanıt
 * ayrıştırma, hata sınıflama, zincir sırası, devre kesici, kasaya taşıma
 * (gerçek kasa şifrelemesi, sahte veritabanı).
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

const { OpenAiSaglayici } = await import("./openai.js");
const { AnthropicSaglayici, yeniClaude } = await import("./anthropic.js");
const { AiZinciri } = await import("./zincir.js");
const { saglayiciHatasi, _dnsOnayiniSifirla } = await import("./ortak.js");
const { _cozucuAyarla } = await import("../../saglayici/guvenli-adres.js");
const { errorCode, isCritical } = await import("../../lib/errors.js");
const { SaglayiciDeposu } = await import("../../saglayici/depo.js");
const { KasaAnahtarligi, anahtarCiftiUret, sifrele, baglam, sirAlanAdi } = await import("../../kasa/kasa.js");
const { AiIscisi } = await import("../isci.js");
type SaglayiciKaydi = import("../../saglayici/tipler.js").SaglayiciKaydi;
type AiSettings = import("../db.js").AiSettings;

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, gorulen?: unknown): void {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, gorulen === undefined ? "" : gorulen); }
}
async function hata(f: () => Promise<unknown>): Promise<unknown> {
  try { await f(); return null; } catch (e) { return e; }
}

_cozucuAyarla(async (h) => (h.startsWith("ozel.") ? [{ address: "10.0.0.5" }] : [{ address: "93.184.216.34" }]));

interface Kayit { url: string; init: RequestInit; govde: Record<string, unknown> | null }
function sahteFetch(yanitlar: Array<(k: Kayit) => Response>): { fn: typeof fetch; kayitlar: Kayit[] } {
  const kayitlar: Kayit[] = [];
  const fn = (async (url: string | URL, init?: RequestInit) => {
    const k: Kayit = { url: String(url), init: init ?? {}, govde: init?.body ? JSON.parse(String(init.body)) : null };
    kayitlar.push(k);
    const y = yanitlar.shift();
    if (!y) return new Response("{}", { status: 500 });
    return y(k);
  }) as typeof fetch;
  return { fn, kayitlar };
}
const json = (v: unknown, status = 200, h: Record<string, string> = {}) =>
  new Response(JSON.stringify(v), { status, headers: { "content-type": "application/json", ...h } });

function kayit(k: Partial<SaglayiciKaydi> & { id: string; tip: SaglayiciKaydi["tip"] }): SaglayiciKaydi {
  return {
    tur: "ai", ad: k.id, etkin: true, oncelik: 10, ayar: {}, kaynakSlug: null, durum: {},
    sirlar: {}, cozulemeyen: [], ...k,
  };
}
const istek = { sistem: "S", kullanici: "K", temperature: 0.2, maxTokens: 1000, timeoutSec: 30, price: null };
const sohbet = (icerik: string, finish = "stop", usage: Record<string, unknown> = { prompt_tokens: 100, completion_tokens: 20 }) =>
  json({ choices: [{ message: { content: icerik }, finish_reason: finish }], usage });

/* ═══════════ OpenAI ═══════════ */
console.log("\n=== OpenAI ===");
{
  const f = sahteFetch([() => sohbet('{"ozet":"tamam"}')]);
  const s = new OpenAiSaglayici(kayit({ id: "openai", tip: "openai", ayar: { model_analiz: "gpt-5.6-luna", model_ceviri: "gpt-4.1-mini" },
    sirlar: { api_anahtari: "sk-test-" + "a".repeat(30) } }), f.fn);
  check("hazır", s.eksik() === null);
  const r = await s.jsonCagri<{ ozet: string }>({ ...istek, model: "gpt-5.6-luna",
    price: { model: "gpt-5.6-luna", input_per_m: 0.2, output_per_m: 1.2, cached_per_m: null, max_output: 32000 } });
  const g = f.kayitlar[0].govde!;
  check("adres api.openai.com/v1/chat/completions", f.kayitlar[0].url === "https://api.openai.com/v1/chat/completions", f.kayitlar[0].url);
  check("Bearer anahtar başlıkta", String((f.kayitlar[0].init.headers as Record<string, string>).Authorization).startsWith("Bearer sk-test-"));
  check("yönlendirme izlenmiyor", f.kayitlar[0].init.redirect === "error");
  check("akıl yürütme modeli: sıcaklık YOK, cömert bütçe", g.temperature === undefined && g.max_completion_tokens === 8000, g);
  check("akıl yürütme modeli: düşünme düzeyi öntanım low", g.reasoning_effort === "low", g);
  check("JSON modu", (g.response_format as { type?: string })?.type === "json_object");
  check("yanıt ayrıştırıldı, maliyet", r.data.ozet === "tamam" && Math.abs(r.cost - (100 * 0.2 + 20 * 1.2) / 1e6) < 1e-12, r);

  const f2 = sahteFetch([() => sohbet('{"a":1}')]);
  const s2 = new OpenAiSaglayici(kayit({ id: "openai", tip: "openai", ayar: { model_analiz: "gpt-4.1-mini" },
    sirlar: { api_anahtari: "sk-x" } }), f2.fn);
  await s2.jsonCagri({ ...istek, model: "gpt-4.1-mini" });
  check("sıradan model: sıcaklık + max_completion_tokens", f2.kayitlar[0].govde!.temperature === 0.2 && f2.kayitlar[0].govde!.max_completion_tokens === 1000);

  const f3 = sahteFetch([() => sohbet("", "length", { prompt_tokens: 5, completion_tokens: 8000, completion_tokens_details: { reasoning_tokens: 8000 } })]);
  const e3 = await hata(() => new OpenAiSaglayici(kayit({ id: "openai", tip: "openai", ayar: { model_analiz: "gpt-5" }, sirlar: { api_anahtari: "sk-x" } }), f3.fn)
    .jsonCagri({ ...istek, model: "gpt-5" }));
  check("düşünmeye giden bütçe: max_tokens (işin hatası, yedeğe geçmez)", errorCode(e3) === "max_tokens" && !saglayiciHatasi(e3), e3);

  const f4 = sahteFetch([() => json({ error: { message: "Incorrect API key provided: sk-proj-" + "z".repeat(30), code: "invalid_api_key" } }, 401)]);
  const e4 = await hata(() => new OpenAiSaglayici(kayit({ id: "openai", tip: "openai", ayar: { model_analiz: "gpt-5" }, sirlar: { api_anahtari: "sk-x" } }), f4.fn)
    .jsonCagri({ ...istek, model: "gpt-5" }));
  check("401: servis sorunu, anahtar iletide maskeli", isCritical(e4) && !(e4 as Error).message.includes("zzzzzzzzzz"), (e4 as Error).message);

  const f5 = sahteFetch([() => sohbet('```json\n{"ozet":"kod blogu"}\n```')]);
  const r5 = await new OpenAiSaglayici(kayit({ id: "openai", tip: "openai", ayar: { model_analiz: "m" }, sirlar: { api_anahtari: "sk-x" } }), f5.fn)
    .jsonCagri<{ ozet: string }>({ ...istek, model: "m" });
  check("kod bloğu kurtarıldı", r5.data.ozet === "kod blogu");

  const f6 = sahteFetch([() => json({ data: [{ id: "gpt-5.6-luna" }, { id: "x" }] })]);
  const si = await new OpenAiSaglayici(kayit({ id: "openai", tip: "openai", ayar: { model_analiz: "gpt-5.6-luna", model_ceviri: "yok-model" },
    sirlar: { api_anahtari: "sk-x" } }), f6.fn).sina();
  check("sınama: hesapta olmayan model söyleniyor", !si.ok && si.ileti.includes("yok-model"), si);
  check("anahtarsız: eksik", new OpenAiSaglayici(kayit({ id: "openai", tip: "openai", ayar: { model_analiz: "m" } })).eksik() === "API anahtarı girilmemiş");
}

/* ═══════════ OpenAI uyumlu ═══════════ */
console.log("\n=== OpenAI uyumlu ===");
{
  const f = sahteFetch([
    () => json({ error: { message: "response_format is not supported for this model" } }, 400),
    () => sohbet('{"ok":true}'),
  ]);
  const s = new OpenAiSaglayici(kayit({ id: "ai-or", tip: "uyumlu", ayar: { adres: "https://openrouter.ai/api/v1/", model_analiz: "deepseek/deepseek-chat" },
    sirlar: { api_anahtari: "sk-or-x" } }), f.fn);
  const r = await s.jsonCagri<{ ok: boolean }>({ ...istek, model: "deepseek/deepseek-chat" });
  check("adres tabanın sonuna", f.kayitlar[0].url === "https://openrouter.ai/api/v1/chat/completions", f.kayitlar[0].url);
  check("JSON modunu bilmeyen servis: ikinci deneme onsuz", f.kayitlar.length === 2 && f.kayitlar[1].govde!.response_format === undefined && r.data.ok);
  check("uyumlu: max_tokens + sıcaklık", f.kayitlar[0].govde!.max_tokens === 1000 && f.kayitlar[0].govde!.temperature === 0.2);

  const f2 = sahteFetch([() => sohbet("{}")]);
  const ozel = new OpenAiSaglayici(kayit({ id: "ai-oz", tip: "uyumlu", ayar: { adres: "https://ozel.ornek.com/v1", model_analiz: "m" },
    sirlar: { api_anahtari: "sk-x" } }), f2.fn);
  const e2 = await hata(() => ozel.jsonCagri({ ...istek, model: "m" }));
  check("özel ağa çözülen adrese istek YOK (anahtar gitmez)", errorCode(e2) === "PRIVATE_ADDRESS" && f2.kayitlar.length === 0, e2);
  const http = new OpenAiSaglayici(kayit({ id: "ai-h", tip: "uyumlu", ayar: { adres: "http://acik.ornek.com/v1", model_analiz: "m" },
    sirlar: { api_anahtari: "sk-x" } }), f2.fn);
  check("http adres reddedildi", errorCode(await hata(() => http.jsonCagri({ ...istek, model: "m" }))) === "BAD_PROTOCOL");
  check("adressiz uyumlu: eksik", new OpenAiSaglayici(kayit({ id: "ai-y", tip: "uyumlu", ayar: { model_analiz: "m" }, sirlar: { api_anahtari: "k" } })).eksik() === "API adresi girilmemiş");

  const f3 = sahteFetch([() => new Response("bulunamadı", { status: 404 }), () => sohbet('{"ok": true}')]);
  const si = await new OpenAiSaglayici(kayit({ id: "ai-g", tip: "uyumlu", ayar: { adres: "https://gen.ornek.com/v1beta/openai", model_analiz: "gemini-x" },
    sirlar: { api_anahtari: "k" } }), f3.fn).sina();
  check("/models yoksa küçük çağrıyla sınama", si.ok && f3.kayitlar[1].url.endsWith("/chat/completions"), si);
}

/* ═══════════ Anthropic ═══════════ */
console.log("\n=== Anthropic ===");
{
  check("5.x kuşağı tanınıyor", yeniClaude("claude-haiku-5-5") && yeniClaude("claude-sonnet-5-5") && !yeniClaude("claude-haiku-4-5"));
  const f = sahteFetch([() => json({
    content: [{ type: "thinking", thinking: "", signature: "x" }, { type: "text", text: '{"ozet":' }, { type: "text", text: '"claude"}' }],
    stop_reason: "end_turn",
    usage: { input_tokens: 1000, output_tokens: 200, cache_read_input_tokens: 500 },
  })]);
  const s = new AnthropicSaglayici(kayit({ id: "anthropic", tip: "anthropic", ayar: { model_analiz: "claude-haiku-5-5", effort: "low" },
    sirlar: { api_anahtari: "sk-ant-test" } }), f.fn);
  const r = await s.jsonCagri<{ ozet: string }>({ ...istek, model: "claude-haiku-5-5",
    price: { model: "claude-haiku-5-5", input_per_m: 0.1, output_per_m: 0.5, cached_per_m: 0.01, max_output: 128000 } });
  const g = f.kayitlar[0].govde!;
  const h = f.kayitlar[0].init.headers as Record<string, string>;
  check("adres ve başlıklar", f.kayitlar[0].url === "https://api.anthropic.com/v1/messages" && h["x-api-key"] === "sk-ant-test" && h["anthropic-version"] === "2023-06-01");
  check("sıcaklık GÖNDERİLMEDİ (5.x 400 verir)", g.temperature === undefined && g.top_p === undefined, g);
  check("effort düşük", (g.output_config as { effort?: string })?.effort === "low");
  check("ön doldurma yok: son mesaj kullanıcının", Array.isArray(g.messages) && (g.messages as Array<{ role: string }>).at(-1)?.role === "user");
  check("düşünme payı: max_tokens cömert", g.max_tokens === 8000, g.max_tokens);
  check("yalnız metin blokları, birleştirilmiş", r.data.ozet === "claude");
  check("önbellek dahil giriş ve maliyet", r.tokensIn === 1500 && Math.abs(r.cost - (1000 * 0.1 + 500 * 0.01 + 200 * 0.5) / 1e6) < 1e-12, r);

  const f2 = sahteFetch([() => json({ content: [{ type: "thinking", thinking: "" }], stop_reason: "max_tokens", usage: { input_tokens: 5, output_tokens: 8000 } })]);
  const e2 = await hata(() => new AnthropicSaglayici(kayit({ id: "anthropic", tip: "anthropic", ayar: { model_analiz: "claude-haiku-5-5" },
    sirlar: { api_anahtari: "k" } }), f2.fn).jsonCagri({ ...istek, model: "claude-haiku-5-5" }));
  check("düşünürken kesildi: max_tokens", errorCode(e2) === "max_tokens", e2);

  const f3 = sahteFetch([() => json({ type: "error", error: { type: "overloaded_error", message: "Overloaded" } }, 529, { "retry-after": "3" })]);
  const e3 = await hata(() => new AnthropicSaglayici(kayit({ id: "anthropic", tip: "anthropic", ayar: { model_analiz: "claude-haiku-5-5" },
    sirlar: { api_anahtari: "k" } }), f3.fn).jsonCagri({ ...istek, model: "claude-haiku-5-5" }));
  check("529 aşırı yük: geçici, yedeğe geçer", saglayiciHatasi(e3) && !isCritical(e3), e3);

  const f4 = sahteFetch([() => json({ type: "error", error: { type: "invalid_request_error", message: "Your credit balance is too low to access the Anthropic API" } }, 400)]);
  const e4 = await hata(() => new AnthropicSaglayici(kayit({ id: "anthropic", tip: "anthropic", ayar: { model_analiz: "claude-haiku-5-5" },
    sirlar: { api_anahtari: "k" } }), f4.fn).jsonCagri({ ...istek, model: "claude-haiku-5-5" }));
  check("kredi bitti: kota, servis sorunu", errorCode(e4) === "insufficient_quota" && isCritical(e4), e4);

  const f5 = sahteFetch([() => json({ data: [{ id: "claude-haiku-5-5" }, { id: "claude-sonnet-5-5" }] })]);
  const si = await new AnthropicSaglayici(kayit({ id: "anthropic", tip: "anthropic", ayar: { model_analiz: "claude-haiku-5-5", model_ceviri: "claude-sonnet-5-5" },
    sirlar: { api_anahtari: "k" } }), f5.fn).sina();
  check("sınama: modeller listede", si.ok && f5.kayitlar[0].url.startsWith("https://api.anthropic.com/v1/models"), si);
}

/* ═══════════ Zincir ═══════════ */
console.log("\n=== Zincir ===");
{
  let saat = 1_000_000;
  let kayitlar: SaglayiciKaydi[] = [];
  const depo = {
    aiKayitlari: () => kayitlar.filter((k) => k.etkin).sort((a, b) => a.oncelik - b.oncelik),
    kayit: (id: string) => kayitlar.find((k) => k.id === id),
  } as unknown as InstanceType<typeof SaglayiciDeposu>;
  const yanitlar: Array<(k: Kayit) => Response> = [];
  const f = sahteFetch(yanitlar);
  const olculen: Array<{ id: string; ok: boolean; ms?: number }> = [];
  const z = new AiZinciri(depo, f.fn, () => saat, { kaydet: (id, r) => { olculen.push({ id, ...r }); } });
  const ayar = { analiz_enabled: true, ceviri_enabled: true, yedege_gec: true, analiz_saglayici: null, ceviri_saglayici: null,
    analiz_model: "gpt-old", ceviri_model: "gpt-old" } as unknown as AiSettings;
  const dokum: string[] = [];
  const kaydet = async (sag: string, model: string, ok: boolean) => { dokum.push(`${sag}/${model}/${ok ? "+" : "-"}`); };
  const temel = { sistem: "S", kullanici: "K", temperature: 0, maxTokens: 100, timeoutSec: 10 };
  const fiyat = async () => null;

  const e0 = await hata(() => z.jsonCagri("analiz", ayar, temel, fiyat, kaydet));
  check("sağlayıcı yok: servis sorunu 'saglayici_yok' (iş yanmaz)", errorCode(e0) === "saglayici_yok" && isCritical(e0), e0);
  check("durum: neden söyleniyor", !z.durum(ayar).calisabilir && z.durum(ayar).ileti.includes("Sağlayıcı hazır değil"));

  kayitlar = [
    kayit({ id: "openai", tip: "openai", oncelik: 10, ayar: { yeniden_deneme: 0, model_analiz: "gpt-a", model_ceviri: "gpt-c" }, sirlar: { api_anahtari: "sk-1" } }),
    kayit({ id: "anthropic", tip: "anthropic", oncelik: 20, ayar: { yeniden_deneme: 0, model_analiz: "claude-haiku-5-5" }, sirlar: { api_anahtari: "k2" } }),
    kayit({ id: "ai-kapali", tip: "uyumlu", oncelik: 5, etkin: false, ayar: { yeniden_deneme: 0, adres: "https://x.ornek.com/v1", model_analiz: "m" }, sirlar: { api_anahtari: "k" } }),
  ];
  check("sıra: öncelik (kapalı hariç)", z.sira("analiz", ayar).map((x) => x.kayit.id).join(",") === "openai,anthropic");
  check("adım tercihi öne alınır", z.sira("ceviri", { ...ayar, ceviri_saglayici: "anthropic" } as AiSettings).map((x) => x.kayit.id).join(",") === "anthropic,openai");
  check("yedeğe geç kapalı: yalnız ilki", z.sira("analiz", { ...ayar, yedege_gec: false } as AiSettings).length === 1);

  yanitlar.push(() => json({ error: { message: "rate", code: "rate_limit_exceeded" } }, 429),
                () => json({ content: [{ type: "text", text: '{"x":1}' }], stop_reason: "end_turn", usage: { input_tokens: 1, output_tokens: 1 } }));
  const r = await z.jsonCagri<{ x: number }>("analiz", ayar, temel, fiyat, kaydet);
  check("429: yedeğe geçildi, sonuç sağlayıcı ve modeliyle", r.saglayici === "anthropic" && r.model === "claude-haiku-5-5" && r.data.x === 1, r);
  check("her deneme döküldü", dokum.join(" ") === "openai/gpt-a/- anthropic/claude-haiku-5-5/+", dokum);
  check("ölçüm (yama 280): düşen hata, yedek başarılı, süreli",
    olculen.map((o) => `${o.id}/${o.ok ? "+" : "-"}`).join(" ") === "openai/- anthropic/+" && olculen.every((o) => typeof o.ms === "number"), olculen);

  dokum.length = 0;
  yanitlar.push(() => sohbet("bu json değil"));
  const e1 = await hata(() => z.jsonCagri("analiz", ayar, temel, fiyat, kaydet));
  check("işin hatası (bozuk JSON) yedeğe GEÇMEZ", errorCode(e1) === "bad_json" && dokum.length === 1 && f.kayitlar.at(-1)!.url.includes("openai"), dokum);

  yanitlar.push(() => json({ error: { message: "bad key" } }, 401),
                () => json({ content: [{ type: "text", text: '{"y":2}' }], stop_reason: "end_turn", usage: {} }));
  await z.jsonCagri("analiz", ayar, temel, fiyat, kaydet);
  check("anahtar reddi: devre 10 dk açık, sıra atlıyor", z.sira("analiz", ayar).map((x) => x.kayit.id).join(",") === "anthropic");
  saat += 11 * 60_000;
  check("10 dk sonra devre kapandı", z.sira("analiz", ayar)[0].kayit.id === "openai");

  for (let i = 0; i < 3; i++) {
    yanitlar.push(() => json({}, 503), () => json({}, 503));
    await hata(() => z.jsonCagri("analiz", ayar, temel, fiyat, kaydet));
  }
  const d = z.durum(ayar);
  check("üst üste 3 geçici hata: ikisi de kapalı, bekleme süresiyle", !d.calisabilir && d.bekleMs > 0 && d.bekleMs <= 60_000 && d.ileti.includes("geçici"), d);
  saat += 3 * 60_000;
  check("2 dk sonra yeniden açık", z.durum(ayar).calisabilir);

  kayitlar[0] = { ...kayitlar[0], ayar: { yeniden_deneme: 0, model_analiz: "gpt-yeni" } };
  check("ayar değişince nesne yenilendi", z.sira("analiz", ayar)[0].model("analiz") === "gpt-yeni");

  kayitlar = [kayit({ id: "openai", tip: "openai", ayar: { yeniden_deneme: 0, model_analiz: "gpt-panel" } })];
  z.eskiAnahtarAyarla("sk-eski-" + "q".repeat(30), ayar);
  check("eski düzen: kasada anahtar yokken düz metin anahtar, paneldeki model", z.eskiDuzende && z.sira("analiz", ayar)[0].model("analiz") === "gpt-panel");
  z.eskiAnahtarAyarla(null, null);
  check("eski anahtar kalkınca hazır sağlayıcı yok", !z.durum(ayar).calisabilir);
  check("sınama bulucusu yalnız AI kaydı", z.sinanacak("openai") !== null && z.sinanacak("iha") === null);
}

/* ═══════════ Kasaya taşıma (işçi) ═══════════ */
console.log("\n=== OpenAI anahtarı kasaya ===");
{
  _dnsOnayiniSifirla();
  const cift = await anahtarCiftiUret();
  const kasa = await KasaAnahtarligi.yukle([cift.ozel]);
  const ESKI = "sk-proj-" + "m".repeat(40);
  const sirlar: Record<string, string> = {};
  let gizli: { surum: number; anahtar: string | null } = { surum: 7, anahtar: ESKI };
  let tasindiCagrisi: number | null = null;
  const sb = {
    async rpc(ad: string, a: Record<string, unknown>) {
      if (ad === "kb_saglayici_yapilandirma") {
        return { data: [{ id: "openai", tur: "ai", tip: "openai", ad: "OpenAI", etkin: true, oncelik: 10,
          ayar: { model_analiz: "gpt-5.6-luna" }, kaynak_slug: null, durum: {}, sirlar: { ...sirlar } }], error: null };
      }
      if (ad === "kb_kasa_anahtar_bildir") return { data: null, error: null };
      return { data: null, error: { code: "PGRST202", message: ad } };
    },
  };
  const depo = new SaglayiciDeposu(sb as never, kasa);
  await depo.yenile(true);
  const db = {
    settings: async () => ({ is_enabled: false, analiz_model: "gpt-5.6-luna", ceviri_model: "gpt-5.6-luna" }),
    openaiAnahtari: async (bilinen: number) => (bilinen === gizli.surum ? { surum: gizli.surum, anahtar: null } : { ...gizli }),
    sirYazServis: async (sag: string, alan: string, sifreli: string) => { sirlar[alan] = sifreli; },
    anahtarTasindi: async (surum: number) => {
      tasindiCagrisi = surum;
      if (surum !== gizli.surum || !sirlar.api_anahtari) return false;
      gizli = { surum: surum + 1, anahtar: null };
      return true;
    },
    nabiz: async () => true,
  };
  const zincir = new AiZinciri(depo);
  const isci = new AiIscisi(db as never, depo, zincir, { servisSorunu: null } as never, "sınav");
  await isci.birTur();
  check("şifreli kopya yazıldı (kb1, düz metin değil)", (sirlar.api_anahtari ?? "").startsWith("kb1.") && !sirlar.api_anahtari.includes("mmmm"));
  check("depodan çözülerek doğrulandı", depo.kayit("openai")?.sirlar.api_anahtari === ESKI);
  check("düz metin silindi (doğru sürümle)", tasindiCagrisi === 7 && gizli.anahtar === null);
  check("artık eski düzende değil", !zincir.eskiDuzende);
  const yeniden = await KasaAnahtarligi.yukle([cift.ozel]);
  check("şifre sağlayıcının alan adına bağlı",
    (await yeniden.coz(sirlar.api_anahtari, baglam("openai", "api_anahtari", sirAlanAdi("openai", {})))) === ESKI);

  /* kasa yoksa: taşınmıyor, eski yoldan çalışıyor */
  const sirlar2: Record<string, string> = {};
  const depo2 = new SaglayiciDeposu({ rpc: async (ad: string) => (ad === "kb_saglayici_yapilandirma"
    ? { data: [{ id: "openai", tur: "ai", tip: "openai", ad: "OpenAI", etkin: true, oncelik: 10, ayar: {}, kaynak_slug: null, durum: {}, sirlar: {} }], error: null }
    : { data: null, error: null }) } as never, null);
  await depo2.yenile(true);
  let tasindi2 = false;
  const db2 = { ...db, openaiAnahtari: async () => ({ surum: 1, anahtar: ESKI }),
    sirYazServis: async (_s: string, a: string, v: string) => { sirlar2[a] = v; }, anahtarTasindi: async () => { tasindi2 = true; return true; } };
  const z2 = new AiZinciri(depo2);
  await new AiIscisi(db2 as never, depo2, z2, { servisSorunu: null } as never, "sınav").birTur();
  check("kasa yokken: yazılmadı, silinmedi, eski yoldan hazır", !sirlar2.api_anahtari && !tasindi2 && z2.eskiDuzende);
  void sifrele;
}

_cozucuAyarla(null);
console.log(`\n${"=".repeat(40)}\nGEÇTİ: ${pass}   KALDI: ${fail}\n`);
if (fail > 0) process.exit(1);
