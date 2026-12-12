/**
 * OpenAI ve OpenAI uyumlu sağlayıcılar — Chat Completions (yama 279).
 *
 *   POST {taban}/chat/completions      Authorization: Bearer <anahtar>
 *   GET  {taban}/models                 (sınama)
 *
 *   openai : taban https://api.openai.com/v1 (sabit; sır bu alana bağlı)
 *   uyumlu : taban panelde (OpenRouter https://openrouter.ai/api/v1,
 *            DeepSeek https://api.deepseek.com/v1, Mistral https://api.mistral.ai/v1,
 *            Groq https://api.groq.com/openai/v1, Gemini
 *            https://generativelanguage.googleapis.com/v1beta/openai …)
 *
 * ⚠ AKIL YÜRÜTME MODELLERİ (yalnız OpenAI: gpt-5*, o-serisi) sıcaklık
 *   almaz; token bütçesi düşünme + cevap toplamı (canlıda görüldü: dar
 *   bütçede hepsi düşünmeye gitti, içerik boş döndü).
 * ⚠ JSON MODU: `response_format: json_object`. Desteklemeyen uyumlu
 *   servis 400 dönerse bir kez onsuz denenir; kurtarma katmanı yine var.
 */
import { BotError } from "../../lib/errors.js";
import { log, sirlariGizle } from "../../lib/logger.js";
import { ayarMantik, ayarMetin, metinOku } from "../../saglayici/http.js";
import type { SaglayiciKaydi, SinamaSonucu } from "../../saglayici/tipler.js";
import {
  AI_YANIT_SINIRI, aiIstek, akilYurutmeModeli, hataSiniflandir, modelOnerisi, hesaplaMaliyet, jsonCoz, retryAfterSn,
  type AiAdim, type AiSaglayici, type LlmIstek, type LlmResult,
} from "./ortak.js";

const EFFORTLAR = new Set(["low", "medium", "high"]);

interface SohbetYaniti {
  choices?: Array<{
    message?: { content?: string | Array<{ type?: string; text?: string }> | null; refusal?: string | null };
    finish_reason?: string | null;
  }>;
  usage?: {
    prompt_tokens?: number; completion_tokens?: number;
    prompt_tokens_details?: { cached_tokens?: number };
    completion_tokens_details?: { reasoning_tokens?: number };
  };
  error?: { message?: string; code?: string; type?: string };
}

function hataGovdesi(metin: string): { mesaj: string; kod: string } {
  try {
    const j = JSON.parse(metin) as { error?: { message?: string; code?: string; type?: string } | string; message?: string };
    if (typeof j.error === "string") return { mesaj: j.error, kod: "" };
    return { mesaj: j.error?.message ?? j.message ?? metin.slice(0, 300), kod: j.error?.code ?? j.error?.type ?? "" };
  } catch {
    return { mesaj: metin.slice(0, 300), kod: "" };
  }
}

export class OpenAiSaglayici implements AiSaglayici {
  constructor(readonly kayit: SaglayiciKaydi, private readonly fetchFn: typeof fetch = globalThis.fetch) {}

  private get uyumlu(): boolean { return this.kayit.tip === "uyumlu"; }
  private get ad(): string { return this.kayit.ad || (this.uyumlu ? "Uyumlu sağlayıcı" : "OpenAI"); }

  private get taban(): string {
    if (!this.uyumlu) return "https://api.openai.com/v1";
    return ayarMetin(this.kayit.ayar.adres).replace(/\/+$/, "");
  }

  model(adim: AiAdim): string {
    const a = this.kayit.ayar;
    return ayarMetin(adim === "analiz" ? a.model_analiz : a.model_ceviri) || ayarMetin(a.model_analiz);
  }

  eksik(): string | null {
    if (this.uyumlu && !this.taban) return "API adresi girilmemiş";
    if (!this.model("analiz")) return "Model seçilmemiş";
    if (this.kayit.sirlar.api_anahtari) return null;
    if (this.kayit.cozulemeyen.length > 0) return "Şifreli anahtar çözülemedi; panelden yeniden girin";
    if (this.uyumlu && ayarMantik(this.kayit.ayar.anahtarsiz, false)) return null;
    return "API anahtarı girilmemiş";
  }

  private basliklar(): Record<string, string> {
    const h: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json" };
    const k = this.kayit.sirlar.api_anahtari;
    if (k) h.Authorization = `Bearer ${k}`;
    const org = ayarMetin(this.kayit.ayar.organizasyon);
    if (!this.uyumlu && /^org-[A-Za-z0-9]{4,64}$/.test(org)) h["OpenAI-Organization"] = org;
    return h;
  }

  private govde(i: LlmIstek, jsonModu: boolean): Record<string, unknown> {
    const g: Record<string, unknown> = {
      model: i.model,
      messages: [
        { role: "system", content: i.sistem },
        { role: "user", content: i.kullanici },
      ],
    };
    if (jsonModu) g.response_format = { type: "json_object" };
    const tavan = i.price?.max_output ?? 32000;
    if (!this.uyumlu && akilYurutmeModeli(i.model)) {
      g.max_completion_tokens = Math.min(Math.max(i.maxTokens, 4000) * 2, tavan);
      /* 30l: düşünme düzeyi ayardan (öntanım "low"). GPT-5.6'nın öntanımı "medium": haber analizi
         ve çeviri için gereksiz yavaş ve pahalı. low/medium/high bütün gpt-5 ve o-serisinde geçerli. */
      const effort = i.reasoningEffort ?? ayarMetin(this.kayit.ayar.effort, "low");
      if (EFFORTLAR.has(effort)) g.reasoning_effort = effort;
    } else if (this.uyumlu) {
      g.temperature = i.temperature;
      g.max_tokens = Math.min(i.maxTokens, tavan);
    } else {
      g.temperature = i.temperature;
      g.max_completion_tokens = Math.min(i.maxTokens, tavan);
    }
    return g;
  }

  async jsonCagri<T>(i: LlmIstek): Promise<LlmResult<T>> {
    const bas = Date.now();
    let jsonModu = ayarMantik(this.kayit.ayar.json_modu, true);
    let res: Response | null = null;
    let metin = "";
    for (let deneme = 0; deneme < 2; deneme++) {
      res = await aiIstek(`${this.taban}/chat/completions`, {
        method: "POST", headers: this.basliklar(), body: JSON.stringify(this.govde(i, jsonModu)),
      }, i.timeoutSec, i.signal, this.fetchFn);
      metin = await metinOku(res, AI_YANIT_SINIRI, "unknown");
      if (res.ok) break;
      const { mesaj, kod } = hataGovdesi(metin);
      /* JSON modunu bilmeyen uyumlu servis: bir kez onsuz */
      if (this.uyumlu && jsonModu && res.status === 400 && /response_format|json_object|json mode/i.test(mesaj)) {
        log.warn("Uyumlu sağlayıcı JSON modunu desteklemiyor, onsuz deneniyor", { saglayici: this.kayit.id });
        jsonModu = false;
        continue;
      }
      throw hataSiniflandir(this.ad, res.status, mesaj, kod, retryAfterSn(res));
    }
    if (!res?.ok) throw hataSiniflandir(this.ad, res?.status ?? 0, "yanıt yok", "", null);

    let y: SohbetYaniti;
    try {
      y = JSON.parse(metin) as SohbetYaniti;
    } catch {
      throw new BotError(`${this.ad}: yanıt JSON değil`, { kind: "unknown", retryable: true, code: "HTTP_200_bozuk" });
    }
    const secim = y.choices?.[0];
    const icerik = secim?.message?.content;
    const raw = typeof icerik === "string"
      ? icerik
      : Array.isArray(icerik) ? icerik.map((p) => (typeof p?.text === "string" ? p.text : "")).join("") : "";
    const tokensIn = y.usage?.prompt_tokens ?? 0;
    const tokensOut = y.usage?.completion_tokens ?? 0;
    const cached = y.usage?.prompt_tokens_details?.cached_tokens ?? 0;
    const cost = hesaplaMaliyet(i.price, tokensIn, tokensOut, cached);
    const ms = Date.now() - bas;

    if (secim?.finish_reason === "content_filter" || secim?.message?.refusal) {
      throw new BotError("Model içerik filtresine takıldı", {
        kind: "unknown", retryable: false, code: "content_policy",
        context: { raw: sirlariGizle(raw.slice(0, 300)) },
      });
    }
    if (secim?.finish_reason === "length") {
      const dusunme = y.usage?.completion_tokens_details?.reasoning_tokens ?? 0;
      throw new BotError(
        dusunme > 0
          ? `Token bütçesi düşünmeye gitti (${dusunme} düşünme tokenı), cevap üretilemedi. ` +
            "En fazla çıktıyı artırın ya da düşünme düzeyini düşürün."
          : "Yanıt token sınırına takıldı, JSON eksik",
        { kind: "unknown", retryable: false, code: "max_tokens",
          context: { tokensOut, dusunmeTokeni: dusunme, raw: sirlariGizle(raw.slice(0, 300)) } });
    }
    if (!raw.trim()) {
      throw new BotError("Model boş yanıt döndü", { kind: "unknown", retryable: true, code: "empty_response" });
    }
    const data = jsonCoz<T>(raw);
    return { data, tokensIn, tokensOut, cost, ms, raw };
  }

  /** Sınama: /models; uyumlu serviste uç yoksa küçük bir çağrı */
  async sina(signal?: AbortSignal): Promise<SinamaSonucu> {
    const eksik = this.eksik();
    if (eksik) return { ok: false, ileti: eksik };
    const modeller = [...new Set([this.model("analiz"), this.model("ceviri")].filter(Boolean))];
    try {
      const res = await aiIstek(`${this.taban}/models`, { method: "GET", headers: this.basliklar() }, 20, signal, this.fetchFn);
      const metin = await metinOku(res, AI_YANIT_SINIRI, "unknown");
      if (!res.ok) {
        if (this.uyumlu && (res.status === 404 || res.status === 405)) return await this.kucukCagri(modeller, signal);
        const { mesaj, kod } = hataGovdesi(metin);
        throw hataSiniflandir(this.ad, res.status, mesaj, kod, retryAfterSn(res));
      }
      const liste = ((JSON.parse(metin) as { data?: Array<{ id?: string }> }).data ?? [])
        .map((m) => String(m.id ?? "")).filter(Boolean);
      const yok = liste.length ? modeller.filter((m) => !liste.includes(m)) : [];
      return {
        ok: yok.length === 0,
        ileti: yok.length
          ? `Bağlandı ama şu model hesapta görünmüyor: ${yok.join(", ")}. Erişilebilir olanlardan: ${modelOnerisi(liste).join(", ")}`
          : `Bağlantı tamam: ${liste.length} model erişilebilir`,
        ayrinti: { modelSayisi: liste.length, analizModeli: this.model("analiz"), ceviriModeli: this.model("ceviri"),
                   ...(yok.length ? { oneri: modelOnerisi(liste) } : {}) },
      };
    } catch (e) {
      return { ok: false, ileti: e instanceof Error ? e.message : String(e) };
    }
  }

  private async kucukCagri(modeller: string[], signal?: AbortSignal): Promise<SinamaSonucu> {
    const r = await this.jsonCagri<{ ok?: boolean }>({
      model: modeller[0], sistem: "Yalnız JSON döndür.", kullanici: 'Şunu aynen döndür: {"ok": true}',
      temperature: 0, maxTokens: 20, timeoutSec: 30, price: null, signal,
    });
    return {
      ok: r.data?.ok === true,
      ileti: r.data?.ok === true ? `Bağlantı tamam: ${modeller[0]} yanıt verdi` : "Bağlandı ama beklenen yanıt gelmedi",
      ayrinti: { model: modeller[0], ms: r.ms },
    };
  }
}
