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
    if (yeniClaude(i.model) && EFFORTLAR.has(effort)) govde.output_config = { effort };

    const res = await aiIstek(`${TABAN}/messages`, {
      method: "POST", headers: this.basliklar(), body: JSON.stringify(govde),
    }, i.timeoutSec, i.signal, this.fetchFn);
    const metin = await metinOku(res, AI_YANIT_SINIRI, "unknown");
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

  async sina(signal?: AbortSignal): Promise<SinamaSonucu> {
    const eksik = this.eksik();
    if (eksik) return { ok: false, ileti: eksik };
    const modeller = [...new Set([this.model("analiz"), this.model("ceviri")].filter(Boolean))];
    try {
      const res = await aiIstek(`${TABAN}/models?limit=1000`, { method: "GET", headers: this.basliklar() }, 20, signal, this.fetchFn);
      const metin = await metinOku(res, AI_YANIT_SINIRI, "unknown");
      if (!res.ok) {
        const { mesaj, kod } = hataGovdesi(metin);
        throw hataSiniflandir(this.ad, res.status, mesaj, kod, retryAfterSn(res));
      }
      const liste = ((JSON.parse(metin) as { data?: Array<{ id?: string }> }).data ?? [])
        .map((m) => String(m.id ?? "")).filter(Boolean);
      const yok = liste.length ? modeller.filter((m) => !liste.includes(m)) : [];
      return {
        ok: yok.length === 0,
        ileti: yok.length
          ? `Bağlandı ama şu model listede yok: ${yok.join(", ")}. Erişilebilir olanlardan: ${modelOnerisi(liste).join(", ")}`
          : `Bağlantı tamam: ${liste.length} Claude modeli erişilebilir`,
        ayrinti: { modelSayisi: liste.length, analizModeli: this.model("analiz"), ceviriModeli: this.model("ceviri"),
                   ...(yok.length ? { oneri: modelOnerisi(liste) } : {}),
                   dusunmeDuzeyi: ayarMetin(this.kayit.ayar.effort, "low") },
      };
    } catch (e) {
      return { ok: false, ileti: e instanceof Error ? e.message : String(e) };
    }
  }
}
