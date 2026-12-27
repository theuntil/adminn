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
 * ⚠ DÜŞÜNEN KUŞAK (OpenAI: eski sohbet modelleri — gpt-4o, gpt-4.1 — DIŞINDA
 *   hepsi: gpt-5+, gpt-6+, o-serisi, chat-latest) sıcaklık almaz; token bütçesi
 *   düşünme + cevap toplamı (canlıda görüldü: dar bütçede hepsi düşünmeye gitti,
 *   içerik boş döndü).
 * ⚠ 38 · PARAMETRE UYUMU: model bir parametreyi reddederse (400: sıcaklık,
 *   düşünme düzeyi, max_tokens, JSON modu) istek uyarlanıp yeniden denenir ve
 *   öğrenilen uyum model başına saklanır (ortak.ts › uyumDuzelt).
 * ⚠ 38 · SINAMA GERÇEK İSTEKLE: model listesi + seçilen modele üretimdeki
 *   parametrelerle küçük bir JSON isteği. Eskiden yalnız /models okunuyordu:
 *   "Bağlantı tamam" deyip her analiz 400 dönebiliyordu.
 */
import { BotError } from "../../lib/errors.js";
import { log, sirlariGizle } from "../../lib/logger.js";
import { ayarMantik, ayarMetin, metinOku } from "../../saglayici/http.js";
import type { SaglayiciKaydi, SinamaSonucu } from "../../saglayici/tipler.js";
import {
  AI_YANIT_SINIRI, aiIstek, eskiSohbetModeli, hataSiniflandir, kapanisUyarisi, modelOnerisi, hesaplaMaliyet, jsonCoz, retryAfterSn, uyumDuzelt,
  type AiAdim, type AiSaglayici, type LlmIstek, type LlmResult, type ParamUyum,
} from "./ortak.js";

const EFFORTLAR = new Set(["none", "minimal", "low", "medium", "high", "xhigh", "max"]);
/** Uyarlama sınırı: her parametre bir kez (sıcaklık, düşünme, token adı, JSON) + son deneme */
const UYUM_DENEME = 5;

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

function hataGovdesi(metin: string): { mesaj: string; kod: string; param: string } {
  try {
    const j = JSON.parse(metin) as { error?: { message?: string; code?: string; type?: string; param?: string | null } | string; message?: string };
    if (typeof j.error === "string") return { mesaj: j.error, kod: "", param: "" };
    return { mesaj: j.error?.message ?? j.message ?? metin.slice(0, 300), kod: j.error?.code ?? j.error?.type ?? "", param: j.error?.param ?? "" };
  } catch {
    return { mesaj: metin.slice(0, 300), kod: "", param: "" };
  }
}

export class OpenAiSaglayici implements AiSaglayici {
  /** 38: model başına öğrenilmiş parametre uyumu (kayıt değişince nesne yeniden kurulur, uyum da sıfırlanır) */
  private readonly uyumlar = new Map<string, ParamUyum>();

  constructor(readonly kayit: SaglayiciKaydi, private readonly fetchFn: typeof fetch = globalThis.fetch) {}

  /** Uyumlu servis ya da OpenAI'nin eski sohbet modeli: sıcaklık + düz token sınırı; düşünen kuşak değil */
  private dusunen(model: string): boolean {
    return !this.uyumlu && !eskiSohbetModeli(model);
  }

  private ilkUyum(model: string): ParamUyum {
    if (this.uyumlu) return { tokenAdi: "max_tokens", jsonYok: !ayarMantik(this.kayit.ayar.json_modu, true) };
    if (!this.dusunen(model)) return { tokenAdi: "max_completion_tokens", effortYok: true, jsonYok: !ayarMantik(this.kayit.ayar.json_modu, true) };
    return { tokenAdi: "max_completion_tokens", sicaklikYok: true, jsonYok: !ayarMantik(this.kayit.ayar.json_modu, true) };
  }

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

  private govde(i: LlmIstek, u: ParamUyum): Record<string, unknown> {
    const g: Record<string, unknown> = {
      model: i.model,
      messages: [
        { role: "system", content: i.sistem },
        { role: "user", content: i.kullanici },
      ],
    };
    if (!u.jsonYok) g.response_format = { type: "json_object" };
    const tavan = i.price?.max_output ?? 32000;
    if (this.dusunen(i.model)) {
      g[u.tokenAdi] = Math.min(Math.max(i.maxTokens, 4000) * 2, tavan);
      /* 30l: düşünme düzeyi ayardan (öntanım "low"): yeni modellerin öntanımı "medium", haber analizi ve
         çeviri için gereksiz yavaş ve pahalı. 38: model başka değer istiyorsa öğrenilen değer (uyum.effort). */
      const effort = u.effort ?? i.reasoningEffort ?? ayarMetin(this.kayit.ayar.effort, "low");
      if (!u.effortYok && EFFORTLAR.has(effort)) g.reasoning_effort = effort;
    } else {
      g[u.tokenAdi] = Math.min(i.maxTokens, tavan);
    }
    if (!u.sicaklikYok) g.temperature = i.temperature;
    return g;
  }

  async jsonCagri<T>(i: LlmIstek): Promise<LlmResult<T>> {
    const bas = Date.now();
    let u = this.uyumlar.get(i.model) ?? this.ilkUyum(i.model);
    let res: Response | null = null;
    let metin = "";
    for (let deneme = 0; deneme < UYUM_DENEME; deneme++) {
      res = await aiIstek(`${this.taban}/chat/completions`, {
        method: "POST", headers: this.basliklar(), body: JSON.stringify(this.govde(i, u)),
      }, i.timeoutSec, i.signal, this.fetchFn);
      metin = await metinOku(res, AI_YANIT_SINIRI, "unknown");
      if (res.ok) { this.uyumlar.set(i.model, u); break; }
      const { mesaj, kod, param } = hataGovdesi(metin);
      const yeni = deneme < UYUM_DENEME - 1 ? uyumDuzelt(u, res.status, mesaj, param, kod) : null;
      if (yeni) {
        log.warn("Model bir parametreyi desteklemiyor; istek uyarlandı", {
          saglayici: this.kayit.id, model: i.model, param: param || "—", ileti: sirlariGizle(mesaj.slice(0, 160)),
        });
        u = yeni;
        this.uyumlar.set(i.model, u);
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

  /**
   * 38 · Sınama: anahtar (/models), modeller hesapta mı, sonra seçilen her modele ÜRETİMDEKİ parametrelerle
   * küçük bir JSON isteği. Model seçilmemişse ya da hesapta yoksa `ayrinti.oneri`: hesabın listesinden
   * önerilenler (panel seçtirir). Uyumlu serviste /models yoksa liste atlanır, istek yine yapılır.
   */
  async sina(signal?: AbortSignal): Promise<SinamaSonucu> {
    if (this.uyumlu && !this.taban) return { ok: false, ileti: "API adresi girilmemiş" };
    if (!this.kayit.sirlar.api_anahtari && !(this.uyumlu && ayarMantik(this.kayit.ayar.anahtarsiz, false))) {
      return { ok: false, ileti: this.kayit.cozulemeyen.length > 0 ? "Şifreli anahtar çözülemedi; panelden yeniden girin" : "API anahtarı girilmemiş" };
    }
    let oneri: string[] = [];
    try {
      let liste: string[] = [];
      const res = await aiIstek(`${this.taban}/models`, { method: "GET", headers: this.basliklar() }, 20, signal, this.fetchFn);
      const metin = await metinOku(res, AI_YANIT_SINIRI, "unknown");
      if (res.ok) {
        liste = ((JSON.parse(metin) as { data?: Array<{ id?: string }> }).data ?? []).map((m) => String(m.id ?? "")).filter(Boolean);
      } else if (!(this.uyumlu && (res.status === 404 || res.status === 405))) {
        const { mesaj, kod } = hataGovdesi(metin);
        throw hataSiniflandir(this.ad, res.status, mesaj, kod, retryAfterSn(res));
      }
      oneri = modelOnerisi(liste);
      const analiz = this.model("analiz");
      if (!analiz) {
        return { ok: false, ileti: oneri.length ? `Model seçilmemiş. Hesaptaki önerilen: ${oneri.slice(0, 3).join(", ")}` : "Model seçilmemiş",
                 ayrinti: { modelSayisi: liste.length, oneri } };
      }
      const modeller = [...new Set([analiz, this.model("ceviri")].filter(Boolean))];
      const yok = liste.length ? modeller.filter((m) => !liste.includes(m)) : [];
      if (yok.length) {
        const k = this.uyumlu ? null : yok.map((m) => kapanisUyarisi(m)).find(Boolean);
        return { ok: false, ileti: k ?? `Model hesapta yok ya da kapatılmış: ${yok.join(", ")}`,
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
      /* 38: yakında kapanacak model — bağlantı tamam ama uyarı iletide */
      const uyari = this.uyumlu ? null : modeller.map((m) => kapanisUyarisi(m)).find(Boolean) ?? null;
      return {
        ok: true,
        ileti: `Bağlantı tamam: ${modeller.join(", ")} yanıt verdi${uyari ? `. ${uyari}` : ""}`,
        ayrinti: { modelSayisi: liste.length, analizModeli: analiz, ceviriModeli: this.model("ceviri"), ms, ...(uyari ? { oneri } : {}) },
      };
    } catch (e) {
      return { ok: false, ileti: e instanceof Error ? e.message : String(e), ...(oneri.length ? { ayrinti: { oneri } } : {}) };
    }
  }
}
