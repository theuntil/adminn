/**
 * Yapay zekâ sağlayıcı katmanı — ortak türler ve yardımcılar (yama 279).
 *
 * ┌─ İLKELER ────────────────────────────────────────────────────┐
 * │ • Model çağrısı yalnız `aiIstek` ile: adres biçim + DNS        │
 * │   denetiminden geçer (özel ağa istek YOK), yönlendirme         │
 * │   izlenmez (anahtar başka sunucuya gitmesin), zaman aşımı var. │
 * │ • Hata sınıfı iş/servis ayrımını belirler:                     │
 * │     critical  → servis sorunu (anahtar, kota, model, geçersiz  │
 * │                 istek): iş YAKILMAZ, sıradaki sağlayıcı denenir │
 * │     retryable → geçici (429, 5xx, ağ): sıradaki sağlayıcı      │
 * │     ikisi de değil → işin kendisi (içerik reddi, JSON, sınır)  │
 * │ • Anahtar hiçbir hata iletisine yazılmaz (yanıt metni kırpılıp │
 * │   maskeleniyor).                                                │
 * └──────────────────────────────────────────────────────────────┘
 */
import { BotError, isCritical, isRetryable, errorCode } from "../../lib/errors.js";
import { sirlariGizle } from "../../lib/logger.js";
import { adresBicimi, guvenliAdres } from "../../saglayici/guvenli-adres.js";
import { zamanliFetch } from "../../saglayici/http.js";
import type { SaglayiciKaydi, SinamaSonucu } from "../../saglayici/tipler.js";
import type { AiModelPrice } from "../db.js";

export type AiAdim = "analiz" | "ceviri";

export interface LlmIstek {
  model: string;
  sistem: string;
  kullanici: string;
  temperature: number;
  maxTokens: number;
  timeoutSec: number;
  price: AiModelPrice | null;
  /** OpenAI akıl yürütme modelleri: minimal | low | medium | high */
  reasoningEffort?: string | null;
  signal?: AbortSignal;
}

export interface LlmResult<T> {
  data: T;
  tokensIn: number;
  tokensOut: number;
  cost: number;
  ms: number;
  raw: string;
}

export interface LlmCagriSonucu<T> extends LlmResult<T> {
  saglayici: string;
  model: string;
}

export interface AiSaglayici {
  readonly kayit: SaglayiciKaydi;
  /** Çalışamıyorsa neden (anahtar / adres / model yok); hazırsa null */
  eksik(): string | null;
  /** Adımın modeli (sağlayıcının ayarından) */
  model(adim: AiAdim): string;
  jsonCagri<T>(i: LlmIstek): Promise<LlmResult<T>>;
  sina(signal?: AbortSignal): Promise<SinamaSonucu>;
}

/** Yanıt gövdesi üst sınırı (model yanıtı bunun çok altında) */
export const AI_YANIT_SINIRI = 8 * 1024 * 1024;

/** Kod bloğu ve öndeki/arkadaki açıklama kırpılır: ilk `{` … son `}` */
export function jsonAyikla(text: string): string {
  let t = text.trim();
  t = t.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const ilk = t.indexOf("{");
  const son = t.lastIndexOf("}");
  if (ilk >= 0 && son > ilk) t = t.slice(ilk, son + 1);
  return t.trim();
}

export function jsonCoz<T>(raw: string): T {
  try {
    return JSON.parse(jsonAyikla(raw)) as T;
  } catch (err) {
    throw new BotError("Model geçersiz JSON döndü", {
      kind: "unknown", retryable: true, code: "bad_json",
      cause: err, context: { raw: sirlariGizle(raw.slice(0, 500)) },
    });
  }
}

/** Maliyet: önbellekten okunan giriş tokenları kendi fiyatıyla (yoksa giriş fiyatı) */
export function hesaplaMaliyet(
  price: AiModelPrice | null, tokensIn: number, tokensOut: number, cachedIn = 0,
): number {
  if (!price) return 0;
  const onbellek = Math.min(Math.max(cachedIn, 0), Math.max(tokensIn, 0));
  const onbellekFiyat = price.cached_per_m ?? price.input_per_m;
  return ((tokensIn - onbellek) / 1e6) * price.input_per_m
       + (onbellek / 1e6) * onbellekFiyat
       + (tokensOut / 1e6) * price.output_per_m;
}

/*
 * ┌─ MODEL ÖNERİSİ (38) ⚠ ─────────────────────────────────────────┐
 * │ Hesabın model listesinden: önce haber işi için önerilenler        │
 * │ (ucuz, hızlı, yüksek hacim), sonra öbür sohbet modelleri.         │
 * │ Ayıklanır: gömme, ses, görsel, denetim, canlı ses; yalnız          │
 * │ Responses API'de çalışanlar (-pro, codex, deep-research, cyber,   │
 * │ rosalind) — Chat Completions'ta "model bulunamadı" döner.         │
 * │ Model adları sık değişiyor (11 Aralık 2026'da gpt-5, gpt-5-mini,   │
 * │ gpt-5-nano kapatıldı): sabit bir öntanım değil, HESABIN LİSTESİ.  │
 * └──────────────────────────────────────────────────────────────┘
 */
const ONERILEN: readonly RegExp[] = [
  /^gpt-6-luna$/, /^gpt-6\.\d+-luna$/, /^gpt-6\.1-terra$/, /^gpt-6(\.\d+)?-terra$/, /^gpt-5\.6-luna$/, /^gpt-5\.6-terra$/,
  /^gpt-6\.2-sol$/, /^gpt-6(\.\d+)?-sol$/, /^gpt-5\.4-mini$/, /^gpt-5\.6(-sol)?$/,
  /^claude-haiku-5/, /^claude-sonnet-5/,
];
const SOHBET_DISI = /embed|whisper|tts|audio|transcri|image|vision|dall|moderation|rerank|guard|realtime|search|speech|live|-pro\b|-pro-|codex|deep-research|cyber|rosalind|computer-use|instruct$/i;

export function modelOnerisi(liste: string[], adet = 8): string[] {
  const sohbet = [...new Set(liste)].filter((m) => !SOHBET_DISI.test(m));
  const sira = (m: string) => { const i = ONERILEN.findIndex((r) => r.test(m)); return i < 0 ? ONERILEN.length : i; };
  const puan = (m: string) => (/flash|mini|lite|luna|haiku|small|fast|nano|oss-120b|4\.3/i.test(m) ? 0 : 1);
  return sohbet.sort((a, b) => sira(a) - sira(b) || puan(a) - puan(b) || a.localeCompare(b)).slice(0, adet);
}

/**
 * 38 · OpenAI'nin kapattığı ya da kapatacağı modeller ve resmî yerine geçenleri (developers.openai.com ›
 * Deprecations, Aralık 2026). Kapanmış olanlar kurulumda (y323) önerilenle değiştirilir; buradaki liste hata
 * iletisinde ve sınamada "yerine şunu seç" demek için.
 */
export const KAPANAN_MODELLER: Readonly<Record<string, { tarih: string; yerine: string }>> = {
  "gpt-5": { tarih: "2026-12-11", yerine: "gpt-6.2-sol" }, "gpt-5-2025-08-07": { tarih: "2026-12-11", yerine: "gpt-6.2-sol" },
  "gpt-5-mini": { tarih: "2026-12-11", yerine: "gpt-6.1-terra" }, "gpt-5-mini-2025-08-07": { tarih: "2026-12-11", yerine: "gpt-6.1-terra" },
  "gpt-5-nano": { tarih: "2026-12-11", yerine: "gpt-6-luna" }, "gpt-5-nano-2025-08-07": { tarih: "2026-12-11", yerine: "gpt-6-luna" },
  "o3": { tarih: "2026-12-11", yerine: "gpt-6.2-sol" }, "o3-2025-04-16": { tarih: "2026-12-11", yerine: "gpt-6.2-sol" },
  "o3-mini": { tarih: "2026-10-23", yerine: "gpt-5.6-sol" }, "o4-mini": { tarih: "2026-10-23", yerine: "gpt-5.6-terra" },
  "o1": { tarih: "2026-10-23", yerine: "gpt-5.6-sol" }, "o1-mini": { tarih: "2025-10-27", yerine: "gpt-5.6-terra" },
  "gpt-4.1-nano": { tarih: "2026-10-23", yerine: "gpt-5.6-luna" }, "gpt-4-turbo": { tarih: "2026-10-23", yerine: "gpt-5.6-sol" },
  "gpt-4": { tarih: "2026-10-23", yerine: "gpt-5.6-sol" }, "gpt-3.5-turbo": { tarih: "2026-10-23", yerine: "gpt-5.6-terra" },
  "gpt-5-chat-latest": { tarih: "2026-07-23", yerine: "gpt-5.6-sol" }, "gpt-5.1-chat-latest": { tarih: "2026-07-23", yerine: "gpt-5.6-sol" },
  "gpt-5.2-chat-latest": { tarih: "2026-08-10", yerine: "gpt-5.6-sol" }, "gpt-5.3-chat-latest": { tarih: "2026-08-10", yerine: "gpt-5.6-sol" },
  "chatgpt-4o-latest": { tarih: "2026-02-17", yerine: "gpt-5.6-sol" },
  "gpt-4o": { tarih: "2027-01-14", yerine: "gpt-6-luna" }, "gpt-4o-mini": { tarih: "2027-01-14", yerine: "gpt-6-luna" },
  "gpt-4.1": { tarih: "2027-01-14", yerine: "gpt-6-luna" }, "gpt-4.1-mini": { tarih: "2027-01-14", yerine: "gpt-6-luna" },
  "gpt-5.1": { tarih: "2027-04-01", yerine: "gpt-6.2-sol" }, "gpt-5.4-nano": { tarih: "2027-04-01", yerine: "gpt-6-luna" },
};

/** Model kapandıysa ya da 60 gün içinde kapanacaksa kısa uyarı; değilse null */
export function kapanisUyarisi(model: string, simdi = Date.now()): string | null {
  const k = KAPANAN_MODELLER[model.toLowerCase()];
  if (!k) return null;
  const t = Date.parse(`${k.tarih}T00:00:00Z`);
  const gun = new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  if (t <= simdi) return `${model} OpenAI'da ${gun} tarihinde kapatıldı; yerine ${k.yerine} seç`;
  if (t - simdi <= 60 * 86_400_000) return `${model} ${gun} tarihinde kapanacak; yerine ${k.yerine} önerilir`;
  return null;
}

/**
 * 38: OpenAI'de sıcaklık alan ESKİ sohbet modelleri (gpt-4o, gpt-4.1, gpt-3.5, chatgpt-4o). Geri kalanı — gpt-5+,
 * gpt-6+, o-serisi, chat-latest, gpt-oss ve henüz bilinmeyen yeni modeller — düşünen kuşak: özel sıcaklık almaz
 * (GPT-6 Astra belgesi; 400 "Only the default (1) value is supported"), max_tokens yerine max_completion_tokens ister.
 * Eskiden yalnız gpt-5 ve o-serisi tanınıyordu: GPT-6 ailesine sıcaklık gidiyor ve her istek 400 dönüyordu.
 */
export function eskiSohbetModeli(model: string): boolean {
  return /^(gpt-4|gpt-3\.5|chatgpt-4o)/i.test(model);
}

/** OpenAI'de düşünen kuşak (bkz. eskiSohbetModeli) */
export function akilYurutmeModeli(model: string): boolean {
  return !eskiSohbetModeli(model);
}

/*
 * ┌─ PARAMETRE UYUMU (38) ⚠ ───────────────────────────────────────┐
 * │ Yeni modeller eski parametreleri reddedebiliyor (sıcaklık,      │
 * │ düşünme düzeyi değeri, max_tokens, JSON modu). 400 yanıtındaki  │
 * │ `param` ve iletiden istek uyarlanıp yeniden denenir; öğrenilen   │
 * │ uyum model başına saklanır (her istekte yeniden 400 yok).        │
 * │ Uyarlanamayan 400 eskisi gibi yapılandırma hatası sayılır.       │
 * └──────────────────────────────────────────────────────────────┘
 */
export interface ParamUyum {
  /** temperature / top_p gönderilmez */
  sicaklikYok?: boolean;
  /** reasoning_effort gönderilmez */
  effortYok?: boolean;
  /** reasoning_effort için öğrenilen değer (ayardaki değer desteklenmiyorsa) */
  effort?: string;
  /** token sınırı parametresinin adı */
  tokenAdi: "max_tokens" | "max_completion_tokens";
  /** response_format (JSON modu) gönderilmez */
  jsonYok?: boolean;
}

const EFFORT_SIRASI = ["none", "minimal", "low", "medium", "high", "xhigh", "max"];

/** 400 yanıtından yeni uyum; uyarlanacak bir şey yoksa null */
export function uyumDuzelt(u: ParamUyum, durum: number, mesaj: string, param: string | null | undefined, kod: string | null | undefined): ParamUyum | null {
  if (durum !== 400 && durum !== 422) return null;
  const m = mesaj.toLowerCase();
  const k = String(kod ?? "").toLowerCase();
  const p = String(param ?? "").toLowerCase() || (m.match(/'([a-z_.]+)'/)?.[1] ?? "");
  const desteklenmiyor = /unsupported|not supported|does not support|is not available|unrecognized|unknown (parameter|field|name)|extra (inputs|fields)|not permitted|not allowed/.test(m)
    || /unsupported_(parameter|value)|invalid_parameter/.test(k);
  if (!desteklenmiyor) return null;
  if (p === "temperature" || p === "top_p") return u.sicaklikYok ? null : { ...u, sicaklikYok: true };
  if (p === "reasoning_effort" || p === "reasoning.effort" || p === "reasoning") {
    if (u.effortYok) return null;
    const i = m.search(/supported values? (are|is)|allowed values? (are|is)|must be one of|expected one of/);
    const izinli = i < 0 ? [] : [...m.slice(i).matchAll(/'([a-z]+)'|"([a-z]+)"/g)].map((x) => x[1] ?? x[2]).filter((v) => EFFORT_SIRASI.includes(v) && v !== "none");
    if (izinli.length) {
      const sec = izinli.sort((a, b) => EFFORT_SIRASI.indexOf(a) - EFFORT_SIRASI.indexOf(b))[0];
      if (sec !== u.effort) return { ...u, effort: sec };
    }
    return { ...u, effortYok: true };
  }
  if (p === "max_tokens") return u.tokenAdi === "max_completion_tokens" ? null : { ...u, tokenAdi: "max_completion_tokens" };
  if (p === "max_completion_tokens") return u.tokenAdi === "max_tokens" ? null : { ...u, tokenAdi: "max_tokens" };
  if (p === "response_format" || /response_format|json_object|json mode/.test(m)) return u.jsonYok ? null : { ...u, jsonYok: true };
  return null;
}

/**
 * HTTP hatasını sınıfla. `ad` iletide sağlayıcının adı; `mesaj` ve `kod`
 * sağlayıcının kendi hata gövdesinden (anahtar içermez, yine de maskelenir).
 */
export function hataSiniflandir(
  ad: string, status: number, mesaj: string, kod: string, retryAfterSec: number | null,
): BotError {
  const m = `${mesaj} ${kod}`.toLowerCase();
  const detay = sirlariGizle([mesaj, kod].filter(Boolean).join(" | ").slice(0, 400)) || "detay yok";
  const yap = (ileti: string, o: { retryable: boolean; critical?: boolean; code: string }) =>
    new BotError(`${ad}: ${ileti}`, {
      kind: "unknown", retryable: o.retryable, critical: o.critical ?? false, code: o.code,
      context: { status, detay, retryAfterSec },
    });

  if ((status === 400 || status === 422)
      && /content_policy|content policy|content_filter|safety system|refus/.test(m)) {
    return yap(`içerik politikası reddi — ${detay}`, { retryable: false, code: "content_policy" });
  }
  if (/insufficient_quota|exceeded your current quota|billing|credit balance|account is not active|payment required/.test(m)
      || status === 402) {
    return yap(`hesapta kredi/kota yok — ${detay}`, { retryable: false, critical: true, code: "insufficient_quota" });
  }
  if (status === 401 || status === 403) {
    return yap(`anahtar reddedildi (${status}) — ${detay}`, { retryable: false, critical: true, code: `HTTP_${status}` });
  }
  if (status === 404 || /model_not_found|not_found_error|does not exist|unknown model|invalid model/.test(m)) {
    /* 38: kapatılmış model — yerine ne seçileceği iletide */
    const ad = mesaj.match(/model [`'"]?([A-Za-z0-9._:/-]+)[`'"]? does not exist/i)?.[1] ?? "";
    const uyari = ad ? kapanisUyarisi(ad) : null;
    return yap(`model bulunamadı${uyari ? ` (${uyari})` : ""} — ${detay}`, { retryable: false, critical: true, code: "model_not_found" });
  }
  if (status === 429) {
    return yap(`hız sınırı (429) — ${detay}`, { retryable: true, code: "rate_limit" });
  }
  if (status >= 500) {
    return yap(`sunucu hatası (${status}) — ${detay}`, { retryable: true, code: `HTTP_${status}` });
  }
  if (status === 400 || status === 413 || status === 422) {
    /* Bozuk istek bütün işlerde aynı: yapılandırma sorunu, işler yanmasın */
    return yap(`istek reddedildi (${status}) — ${detay}`, { retryable: false, critical: true, code: "gecersiz_istek" });
  }
  return yap(`beklenmeyen yanıt (${status}) — ${detay}`, { retryable: true, code: `HTTP_${status}` });
}

/**
 * Sağlayıcı düzeyinde mi (sıradaki sağlayıcı denenmeli) yoksa işin kendisinin
 * mi (aynı içerik başka modelde de takılır; iş kendi deneme hakkıyla döner)?
 */
export function saglayiciHatasi(err: unknown): boolean {
  if (isCritical(err)) return true;
  const kod = errorCode(err) ?? "";
  if (["bad_json", "empty_response", "max_tokens", "content_policy"].includes(kod)) return false;
  return isRetryable(err);
}

const dnsOnayi = new Map<string, number>();
const DNS_ONAY_MS = 5 * 60_000;

/**
 * Model isteği: adres biçimi her seferinde, DNS (özel ağ) denetimi 5 dk'da
 * bir; yönlendirme İZLENMEZ; zaman aşımı `zamanAsimiSn`.
 */
export async function aiIstek(
  adres: string, init: RequestInit, zamanAsimiSn: number, signal: AbortSignal | undefined,
  fetchFn: typeof fetch,
): Promise<Response> {
  const u = adresBicimi(adres, "unknown");
  if (u.protocol !== "https:") {
    throw new BotError("Yapay zekâ adresi https olmalı", { kind: "unknown", retryable: false, critical: true, code: "BAD_PROTOCOL" });
  }
  const onay = dnsOnayi.get(u.hostname) ?? 0;
  if (Date.now() > onay) {
    await guvenliAdres(u.toString(), "unknown");
    dnsOnayi.set(u.hostname, Date.now() + DNS_ONAY_MS);
  }
  return zamanliFetch(u.toString(), { ...init, redirect: "error" }, Math.max(5, zamanAsimiSn) * 1000,
    signal, "unknown", fetchFn);
}

/** Sınav için: DNS onay önbelleğini boşalt */
export function _dnsOnayiniSifirla(): void { dnsOnayi.clear(); }

export function retryAfterSn(res: Response): number | null {
  const n = Number(res.headers.get("retry-after"));
  return Number.isFinite(n) && n > 0 ? Math.min(n, 600) : null;
}
