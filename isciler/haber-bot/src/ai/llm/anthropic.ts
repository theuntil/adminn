/**
 * Anthropic Claude — Messages API (yama 279).
 *
 *   POST https://api.anthropic.com/v1/messages
 *        x-api-key, anthropic-version: 2023-06-01
 *   GET  https://api.anthropic.com/v1/models    (sınama)
 *
 * ┌─ 5.x MODELLERİ (Kasım 2026 belgesiyle doğrulandı) ⚠ ──────────┐
 * │ • temperature / top_p / top_k GÖNDERİLMEZ: varsayılan dışı     │
 * │   değer 400 döner. Davranış istemle yönetiliyor.               │
 * │ • Uyarlamalı düşünme varsayılan açık; derinliği                │
 * │   `output_config.effort` (low | medium | high). Düşünme        │
 * │   tokenları max_tokens'a dahil ve çıktı olarak ücretlenir:     │
 * │   bütçe cömert, düzey öntanımlı düşük.                         │
 * │ • Yanıtta önce `thinking` blokları gelebilir: yalnız           │
 * │   type == "text" blokları okunur.                               │
 * │ • Asistan ön doldurma (prefill) 400; zorlanmış araç Sonnet      │
 * │   5.5'te hata: JSON istemle isteniyor, kurtarma katmanı var.   │
 * └──────────────────────────────────────────────────────────────┘
 */
import { BotError } from "../../lib/errors.js";
import { sirlariGizle } from "../../lib/logger.js";
import { ayarMetin, metinOku } from "../../saglayici/http.js";
import type { SaglayiciKaydi, SinamaSonucu } from "../../saglayici/tipler.js";
import {
  modelOnerisi,
  AI_YANIT_SINIRI, aiIstek, hataSiniflandir, hesaplaMaliyet, jsonCoz, retryAfterSn,
  type AiAdim, type AiSaglayici, type LlmIstek, type LlmResult,
} from "./ortak.js";

const TABAN = "https://api.anthropic.com/v1";
const SURUM = "2023-06-01";
const EFFORTLAR = new Set(["low", "medium", "high"]);

interface MesajYaniti {
  content?: Array<{ type?: string; text?: string }>;
  stop_reason?: string | null;
  usage?: {
    input_tokens?: number; output_tokens?: number;
    cache_read_input_tokens?: number; cache_creation_input_tokens?: number;
  };
}

/** Uyarlamalı düşünme + effort destekleyen kuşak */
export function yeniClaude(model: string): boolean {
  return /^claude-(haiku|sonnet|opus|fable|mythos)-5/i.test(model);
}

function hataGovdesi(metin: string): { mesaj: string; kod: string } {
  try {
    const j = JSON.parse(metin) as { error?: { type?: string; message?: string } };
    return { mesaj: j.error?.message ?? metin.slice(0, 300), kod: j.error?.type ?? "" };
  } catch {
    return { mesaj: metin.slice(0, 300), kod: "" };
  }
}

export class AnthropicSaglayici implements AiSaglayici {
  /** 38: düşünme düzeyini (output_config) reddeden model — öğrenilir, bir daha gönderilmez */
  private readonly effortYok = new Set<string>();

  constructor(readonly kayit: SaglayiciKaydi, private readonly fetchFn: typeof fetch = globalThis.fetch) {}

  private get ad(): string { return this.kayit.ad || "Anthropic"; }

  model(adim: AiAdim): string {
    const a = this.kayit.ayar;
    return ayarMetin(adim === "analiz" ? a.model_analiz : a.model_ceviri) || ayarMetin(a.model_analiz);
  }

  eksik(): string | null {
    if (!this.model("analiz")) return "Model seçilmemiş";
    if (this.kayit.sirlar.api_anahtari) return null;
    if (this.kayit.cozulemeyen.length > 0) return "Şifreli anahtar çözülemedi; panelden yeniden girin";
    return "API anahtarı girilmemiş";
  }

  private basliklar(): Record<string, string> {
    return {
      "x-api-key": this.kayit.sirlar.api_anahtari ?? "",
      "anthropic-version": SURUM,
      "content-type": "application/json",
      accept: "application/json",
    };
  }

  async jsonCagri<T>(i: LlmIstek): Promise<LlmResult<T>> {
    const bas = Date.now();
    const effort = ayarMetin(this.kayit.ayar.effort, "low");
    const govde: Record<string, unknown> = {
      model: i.model,
      /* düşünme dahil: dar bütçe yanıtı düşünürken keser */
      max_tokens: Math.min(Math.max(i.maxTokens * 4, 8000), i.price?.max_output ?? 64000),
      system: `${i.sistem}\n\nYanıtın yalnızca tek bir geçerli JSON nesnesi olsun; açıklama ya da kod bloğu ekleme.`,
      messages: [{ role: "user", content: i.kullanici }],
    };
    if (yeniClaude(i.model) && EFFORTLAR.has(effort) && !this.effortYok.has(i.model)) govde.output_config = { effort };

    let res = await aiIstek(`${TABAN}/messages`, {
      method: "POST", headers: this.basliklar(), body: JSON.stringify(govde),
    }, i.timeoutSec, i.signal, this.fetchFn);
    let metin = await metinOku(res, AI_YANIT_SINIRI, "unknown");
    /* 38: model düşünme düzeyini tanımıyorsa (400 output_config / effort) bir kez onsuz; model için öğrenilir */
    if (!res.ok && res.status === 400 && govde.output_config && /output_config|effort/i.test(hataGovdesi(metin).mesaj)) {
      this.effortYok.add(i.model);
      delete govde.output_config;
      res = await aiIstek(`${TABAN}/messages`, {
        method: "POST", headers: this.basliklar(), body: JSON.stringify(govde),
      }, i.timeoutSec, i.signal, this.fetchFn);
      metin = await metinOku(res, AI_YANIT_SINIRI, "unknown");
    }
    if (!res.ok) {
      const { mesaj, kod } = hataGovdesi(metin);
      /* 529: aşırı yük — geçici */
      throw hataSiniflandir(this.ad, res.status === 529 ? 503 : res.status, mesaj, kod, retryAfterSn(res));
    }

    let y: MesajYaniti;
    try {
      y = JSON.parse(metin) as MesajYaniti;
    } catch {
      throw new BotError(`${this.ad}: yanıt JSON değil`, { kind: "unknown", retryable: true, code: "HTTP_200_bozuk" });
    }
    const raw = (y.content ?? []).filter((b) => b?.type === "text").map((b) => b.text ?? "").join("");
    const onbellek = y.usage?.cache_read_input_tokens ?? 0;
    const tokensIn = (y.usage?.input_tokens ?? 0) + onbellek + (y.usage?.cache_creation_input_tokens ?? 0);
    const tokensOut = y.usage?.output_tokens ?? 0;
    const cost = hesaplaMaliyet(i.price, tokensIn, tokensOut, onbellek);
    const ms = Date.now() - bas;

    if (y.stop_reason === "refusal") {
      throw new BotError("Model içeriği reddetti", {
        kind: "unknown", retryable: false, code: "content_policy",
        context: { raw: sirlariGizle(raw.slice(0, 300)) },
      });
    }
    if (y.stop_reason === "max_tokens" && !raw.trim().endsWith("}")) {
      throw new BotError(
        raw.trim()
          ? "Yanıt token sınırına takıldı, JSON eksik"
          : "Token bütçesi düşünmeye gitti, cevap üretilemedi. Düşünme düzeyini düşürün ya da en fazla çıktıyı artırın.",
        { kind: "unknown", retryable: false, code: "max_tokens", context: { tokensOut } });
    }
    if (!raw.trim()) {
      throw new BotError("Model boş yanıt döndü", { kind: "unknown", retryable: true, code: "empty_response" });
    }
    const data = jsonCoz<T>(raw);
    return { data, tokensIn, tokensOut, cost, ms, raw };
  }

  /** 38 · Sınama: anahtar ve model listesi (/models), sonra seçilen her modele üretimdeki biçimde küçük bir JSON isteği */
  async sina(signal?: AbortSignal): Promise<SinamaSonucu> {
    if (!this.kayit.sirlar.api_anahtari) {
      return { ok: false, ileti: this.kayit.cozulemeyen.length > 0 ? "Şifreli anahtar çözülemedi; panelden yeniden girin" : "API anahtarı girilmemiş" };
    }
    let oneri: string[] = [];
    try {
      const res = await aiIstek(`${TABAN}/models?limit=1000`, { method: "GET", headers: this.basliklar() }, 20, signal, this.fetchFn);
      const metin = await metinOku(res, AI_YANIT_SINIRI, "unknown");
      if (!res.ok) {
        const { mesaj, kod } = hataGovdesi(metin);
        throw hataSiniflandir(this.ad, res.status, mesaj, kod, retryAfterSn(res));
      }
      const liste = ((JSON.parse(metin) as { data?: Array<{ id?: string }> }).data ?? [])
        .map((m) => String(m.id ?? "")).filter(Boolean);
      oneri = modelOnerisi(liste);
      const analiz = this.model("analiz");
      if (!analiz) {
        return { ok: false, ileti: oneri.length ? `Model seçilmemiş. Hesaptaki önerilen: ${oneri.slice(0, 3).join(", ")}` : "Model seçilmemiş",
                 ayrinti: { modelSayisi: liste.length, oneri } };
      }
      const modeller = [...new Set([analiz, this.model("ceviri")].filter(Boolean))];
      const yok = liste.length ? modeller.filter((m) => !liste.includes(m)) : [];
      if (yok.length) {
        return { ok: false, ileti: `Model hesapta yok ya da kapatılmış: ${yok.join(", ")}`,
                 ayrinti: { modelSayisi: liste.length, analizModeli: analiz, ceviriModeli: this.model("ceviri"), oneri } };
      }
      let ms = 0;
      for (const m of modeller) {
        const r = await this.jsonCagri<{ ok?: boolean }>({
          model: m, sistem: "Yalnız JSON döndür.", kullanici: 'Şunu aynen döndür: {"ok": true}',
          temperature: 0, maxTokens: 20, timeoutSec: 45, price: null, signal,
        });
        if (r.data?.ok !== true) return { ok: false, ileti: `${m} yanıt verdi ama beklenen JSON gelmedi`, ayrinti: { model: m, oneri } };
        ms += r.ms;
      }
      return {
        ok: true,
        ileti: `Bağlantı tamam: ${modeller.join(", ")} yanıt verdi`,
        ayrinti: { modelSayisi: liste.length, analizModeli: analiz, ceviriModeli: this.model("ceviri"), ms,
                   dusunmeDuzeyi: ayarMetin(this.kayit.ayar.effort, "low") },
      };
    } catch (e) {
      return { ok: false, ileti: e instanceof Error ? e.message : String(e), ...(oneri.length ? { ayrinti: { oneri } } : {}) };
    }
  }
}
