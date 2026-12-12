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

/**
 * Sınamada model hesapta yoksa öneri: sohbet için uygun görünen ilk 8 kimlik (gömme, ses, görsel,
 * denetim modelleri ayıklanır; ucuz/hızlı aileler öne). Sağlayıcıların model adları sık değişiyor
 * (2026'da DeepSeek, Groq, xAI, Together eski adları kapattı); yönetici listeden seçebilsin.
 */
export function modelOnerisi(liste: string[], adet = 8): string[] {
  const sohbet = liste.filter((m) => !/embed|whisper|tts|audio|transcri|image|vision|dall|moderation|rerank|guard|realtime|search|speech|omni-moderation/i.test(m));
  const puan = (m: string) => (/flash|mini|lite|luna|haiku|small|fast|nano|oss-120b|4\.3/i.test(m) ? 0 : 1);
  return [...new Set(sohbet)].sort((a, b) => puan(a) - puan(b) || a.localeCompare(b)).slice(0, adet);
}

/** gpt-5 ailesi ve o-serisi önce düşünür: sıcaklık almaz, cömert token bütçesi ister */
export function akilYurutmeModeli(model: string): boolean {
  return /^(gpt-5|o[1-9])/i.test(model);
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
    return yap(`model bulunamadı — ${detay}`, { retryable: false, critical: true, code: "model_not_found" });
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
