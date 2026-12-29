import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "../config/env.js";
import { log, sirlariGizle } from "../lib/logger.js";
import { BotError } from "../lib/errors.js";

export function createServiceClient(): SupabaseClient {
  return createClient(env.supabase.url, env.supabase.serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { "x-ai-instance": env.instanceId } },
    db: { schema: "public" },
  });
}

export type JobKind = "analiz" | "ceviri";

export interface AiSettings {
  is_enabled: boolean;
  paused_until: string | null;
  analiz_enabled: boolean;
  ceviri_enabled: boolean;
  ozet_enabled: boolean;
  instagram_enabled: boolean;
  guvenlik_enabled: boolean;
  onem_enabled: boolean;
  analiz_model: string;
  ceviri_model: string;
  /* yama 279: iş akışı — adım başına tercih edilen sağlayıcı (null: öncelik sırası) */
  analiz_saglayici?: string | null;
  ceviri_saglayici?: string | null;
  yedege_gec?: boolean;
  baslik_onerisi_enabled?: boolean;
  /* 66: çocuk güvenliği — modele söylenen konular; yasaklı kelimeler veritabanında uygulanır */
  cocuk_konular?: string[] | null;
  cocuk_kelimeler?: string[] | null;
  temperature: number;
  max_output_tokens: number;
  diller: string[];
  /*
   * ⚠ `diller` İLE KARIŞTIRMAYIN.
   *   `diller`         → Aşama 2, TAM çeviri dilleri
   *   `baslik_dilleri` → Aşama 1, yalnızca BAŞLIK çevirisi
   *   İkisi ayrı ayarlanıyor: başlık neredeyse bedava olduğu
   *   için daha çok dile açılabilir (Fransızca gibi, arayüzü
   *   olmasa bile).
   */
  baslik_ceviri_enabled: boolean;
  baslik_dilleri: string[];
  /*
   * ⚠ ÇÖKEN SERVİSİN İŞİ — bkz. YAMA 250.
   *   Servis bir işi kapınca durumu `running` oluyor. O sırada
   *   ölürse (Dokploy yeniden dağıtım, bellek taşması, sunucu
   *   yeniden başlatma) kimse durumu değiştirmiyor ve o haber
   *   bir daha HİÇ işlenmiyordu — hata bile vermeden.
   *   Artık `ai_claim_jobs` her çağrıda bu kadar dakikadır
   *   takılı kalmış işleri kuyruğa geri koyuyor.
   */
  takilan_is_dakika: number;
  ceviri_govde: boolean;
  ceviri_min_onem: number;
  gunluk_butce_usd: number;
  gunluk_max_haber: number;
  max_attempts: number;
  retry_backoff_sec: number;
  request_timeout_sec: number;
  concurrency: number;
  /** Panelden ayarlanabilir; yoksa env değerleri kullanılır */
  poll_bos_sn?: number;
  poll_dolu_sn?: number;
  parti_boyutu?: number;
}

export interface AiPrompt {
  id: string;
  anahtar: string;
  versiyon: number;
  sistem: string;
  sablon: string;
}

export interface AiModelPrice {
  model: string;
  input_per_m: number;
  output_per_m: number;
  cached_per_m: number | null;
  max_output: number;
}

/** 36: yapay zekâ görevi (ai_gorevler) */
export interface AiGorev {
  id: string;
  tur: "cocuk" | "onem" | "ozet" | "sosyal" | "baslik_onerisi" | "ceviri" | "alan";
  ad: string;
  aciklama: string | null;
  grup: "zorunlu" | "istege_bagli";
  aktif: boolean;
  sira: number;
  hedef_dil: string | null;
  cikti: "metin" | "liste" | "sayi" | "evet_hayir";
  alan_anahtari: string | null;
  /** 66: panelde düzenlenen talimat (boş: yerleşik) */
  istem?: string | null;
  /** 66: işçinin kullandığı talimat — düzenlenen ya da yerleşik (veritabanında tek kaynak: ai_gorev_talimati) */
  talimat?: string | null;
}

export interface AiJob {
  job_id: number;
  article_id: string;
  kind: JobKind;
  attempts: number;
  baslik: string;
  ozet: string | null;
  govde: string | null;
  kategori: string | null;
  sehir: string | null;
  onem_puani: number | null;
  /*
   * ┌─ TEK DİL İŞİ ⚠️ ────────────────────────────────────────────┐
   * │ `ai_claim_jobs` bu alanı DÖNDÜRÜYOR ama servis hiç         │
   * │ okumuyordu: her çeviri işinde `ai_settings.diller`in       │
   * │ TAMAMI çevriliyordu.                                        │
   * │                                                              │
   * │ Neden yanlış: okur İngilizce istediğinde Rusça ve Arapça   │
   * │ da üretiliyor — üç katı token, ikisini kimse istemedi.     │
   * │ Kullanıcının bu sistemden tek beklentisi buydu:            │
   * │ "gereksiz token harcamasın".                                │
   * │                                                              │
   * │ `locale` doluysa YALNIZCA o dil çevrilir. Boşsa (toplu     │
   * │ iş, yüksek önemli haberin önceden çevrilmesi) ayarlardaki  │
   * │ bütün diller çevrilir — iki kip de destekleniyor.          │
   * └──────────────────────────────────────────────────────────────┘
   */
  locale: string | null;
  /** Okur beklerken açılan iş; kuyrukta önceliklidir */
  istek_uzerine?: boolean | null;
}

/**
 * Panelden tanımlanan ek çıktı alanı.
 *
 * ⚠ ŞEMA VERİTABANINDAN GELİYOR. `ai_json_sema()` aktif
 *   alanlardan modelin göreceği JSON iskeletini üretiyor;
 *   servis bunu prompt'a gömüyor. Panelden "keyword" alanını
 *   silersen bir sonraki partide model onu istemez ve
 *   üretmez — yeniden dağıtım gerekmez.
 */
export interface AiAlan {
  anahtar: string;
  tip: "metin" | "sayi" | "liste" | "evet_hayir";
  min_deger: number | null;
  max_deger: number | null;
  max_oge: number | null;
}

function rpcError(fn: string, error: unknown): BotError {
  const e = error as { message?: string; code?: string };
  const msg = e?.message ?? String(error);
  const transient = /timeout|connection|ECONN|fetch failed|50[023]/i.test(msg);
  return new BotError(`RPC ${fn}: ${msg}`, {
    kind: "unknown", retryable: transient, code: e?.code ?? null, cause: error,
  });
}

/**
 * AI servisi ↔ Supabase arasındaki TEK arayüz.
 *
 * Bot ile aynı veritabanını kullanır ama birbirlerini tanımazlar;
 * haberleşme ai_jobs kuyruğu üzerinden olur.
 */
export class AiDb {
  constructor(private sb: SupabaseClient = createServiceClient()) {}

  async settings(): Promise<AiSettings | null> {
    const { data, error } = await this.sb.from("ai_settings").select("*").limit(1).single();
    if (error) { log.error("Ayarlar okunamadı", { error }); return null; }
    return data as AiSettings;
  }

  /** Aktif prompt. Panelden değiştirilince bir sonraki turda geçerli olur. */
  async prompt(anahtar: string): Promise<AiPrompt | null> {
    const { data, error } = await this.sb
      .from("ai_prompts")
      .select("id, anahtar, versiyon, sistem, sablon")
      .eq("anahtar", anahtar).eq("is_active", true).limit(1).single();
    if (error) { log.error("Prompt okunamadı", { anahtar, error }); return null; }
    return data as AiPrompt;
  }

  async modelPrice(model: string): Promise<AiModelPrice | null> {
    const { data, error } = await this.sb
      .from("ai_models")
      .select("model, input_per_m, output_per_m, cached_per_m, max_output")
      .eq("model", model).limit(1).single();
    if (error) {
      log.warn("Model fiyatı bulunamadı, maliyet 0 sayılacak", { model });
      return null;
    }
    return data as AiModelPrice;
  }

  async budgetCheck(): Promise<{ izin: boolean; sebep: string; harcanan: number; butce: number }> {
    const { data, error } = await this.sb.rpc("ai_budget_check");
    if (error) {
      log.error("Bütçe kontrolü başarısız", { error });
      return { izin: false, sebep: "rpc_error", harcanan: 0, butce: 0 };
    }
    const row = Array.isArray(data) ? data[0] : data;
    return row ?? { izin: false, sebep: "empty", harcanan: 0, butce: 0 };
  }

  /** Atomik sahiplenme — iki instance aynı işi almaz */
  async claim(limit: number): Promise<AiJob[]> {
    const { data, error } = await this.sb.rpc("ai_claim_jobs", { p_limit: limit });
    if (error) { log.error("İş alınamadı", { error }); return []; }
    return (data ?? []) as AiJob[];
  }

  /**
   * Panelde tanımlı ek çıktı alanları.
   *
   * ⚠ HER PARTİDE TAZE OKUNUYOR (prompt gibi). Panelden alan
   *   eklenince/silinince servisi yeniden başlatmak gerekmesin.
   */
  async alanlar(): Promise<AiAlan[]> {
    const { data, error } = await this.sb
      .from("ai_output_fields")
      .select("anahtar, tip, min_deger, max_deger, max_oge")
      .eq("is_active", true)
      .order("sort_order");
    if (error) { log.warn("Ek alanlar okunamadı", { error }); return []; }
    return (data ?? []) as AiAlan[];
  }

  /**
   * Modelin göreceği JSON iskeleti — çekirdek + ek alanlar.
   *
   * ⚠ İSKELETİ VERİTABANI ÜRETİYOR (`ai_json_sema`). Servis
   *   kendi listesini tutsaydı panelden eklenen alan prompt'a
   *   hiç girmez, model onu üretmez ve "ekledim ama gelmiyor"
   *   denirdi. Tek kaynak veritabanı.
   */
  /**
   * Tam çeviri YAPILACAK diller.
   *
   * ┌─ `ayarlar.diller` DEĞİL, KESİŞİM ⚠️ ───────────────────────┐
   * │ Ölçüldü: panelde seçili ama sitede kapalı bir dil için     │
   * │ toplu çeviri işi yine açılıyor, model çalışıyor ve         │
   * │ $0,034/haber gidiyordu — ama okur o dili isteyince         │
   * │ `dil_yok` alıyor, yani çeviri hiçbir yerde gösterilemiyor. │
   * │ Hata da vermiyordu: sessiz para sızıntısı.                  │
   * │                                                              │
   * │ `ai_ceviri_dilleri()` kesişimi veriyor:                     │
   * │   ai_settings.diller ∩ site_settings.enabled_locales        │
   * │                                                              │
   * │ ⚠ BAŞLIK ÇEVİRİSİ (Aşama 1) BU KURALA TABİ DEĞİL.          │
   * │   `baslik_dilleri` bilerek serbest: başlık neredeyse        │
   * │   bedava ve arayüz o dilde olmasa bile işe yarıyor.         │
   * └──────────────────────────────────────────────────────────────┘
   */
  /* ── 36: yapay zekâ görevleri ─────────────────────────────────────────── */
  private gorevOnbellek: { at: number; v: AiGorev[] } | null = null;

  /**
   * Görev tanımları (30 sn önbellek; tablo yoksa — eski veritabanı — boş). 66: talimat veritabanının hesaplanan
   * alanından (ai_gorev_talimati: düzenlenen ya da yerleşik); o alan yoksa (66 öncesi veritabanı) talimatsız okunur.
   */
  async gorevTanimlari(): Promise<AiGorev[]> {
    if (this.gorevOnbellek && Date.now() - this.gorevOnbellek.at < 30_000) return this.gorevOnbellek.v;
    const temel = "id, tur, ad, aciklama, grup, aktif, sira, hedef_dil, cikti, alan_anahtari";
    const ilk = await this.sb.from("ai_gorevler").select(`${temel}, istem, talimat:ai_gorev_talimati`);
    const r = ilk.error ? await this.sb.from("ai_gorevler").select(temel) : ilk;
    const v = r.error || !Array.isArray(r.data) ? [] : (r.data as unknown as AiGorev[]);
    this.gorevOnbellek = { at: Date.now(), v };
    return v;
  }

  /** 66: sitenin çeviri dilleri (yayındaki diller, haberin dili hariç); okunamazsa null (eski veritabanı) */
  async siteDilleri(): Promise<string[] | null> {
    const { data, error } = await this.sb.rpc("kb_ai_site_dilleri");
    if (error || !Array.isArray(data)) return null;
    return (data as unknown[]).filter((x): x is string => typeof x === "string");
  }

  /** İsteğe bağlı çalıştırılan işlerin görev listesi (ai_jobs.gorevler; tam analizde yok) */
  async isGorevleri(isler: number[]): Promise<Map<number, string[]>> {
    const m = new Map<number, string[]>();
    if (!isler.length) return m;
    const { data, error } = await this.sb.from("ai_jobs").select("id, gorevler").in("id", isler).not("gorevler", "is", null);
    if (error || !Array.isArray(data)) return m;
    for (const r of data as Array<{ id: number; gorevler: string[] | null }>) if (Array.isArray(r.gorevler) && r.gorevler.length) m.set(r.id, r.gorevler);
    return m;
  }

  /** Kısmi analiz sonucu: yalnız verilen alanlar yazılır */
  async gorevKaydet(a: { jobId: number; articleId: string; alanlar: Record<string, unknown>; model: string; tokensIn: number; tokensOut: number; cost: number; ms: number }): Promise<void> {
    const { error } = await this.sb.rpc("kb_ai_gorev_kaydet", {
      p_job_id: a.jobId, p_haber: a.articleId, p_alanlar: a.alanlar, p_model: a.model,
      p_tokens_in: a.tokensIn, p_tokens_out: a.tokensOut, p_cost: a.cost, p_ms: a.ms,
    });
    if (error) throw new Error(`kb_ai_gorev_kaydet: ${error.message}`);
  }

  /** Görev geçmişi (hata vermez: geçmiş yazılamazsa iş yine biter) */
  async gecmisYaz(articleId: string, kayitlar: Array<{ gorev: string; durum: "tamamlandi" | "basarisiz" | "atlandi"; cikti?: unknown; hata?: string | null; model?: string | null; maliyet?: number | null; sure_ms?: number | null }>): Promise<void> {
    if (!kayitlar.length) return;
    const { error } = await this.sb.rpc("kb_ai_gecmis_yaz", { p_haber: articleId, p_kayitlar: kayitlar });
    if (error && !/PGRST202|Could not find the function/i.test(error.message)) log.warn("Görev geçmişi yazılamadı", { err: error.message });
  }

  async ceviriDilleri(): Promise<string[] | null> {
    const { data, error } = await this.sb.rpc("ai_ceviri_dilleri");
    if (error) {
      /*
       * ⚠ HATA = null, BOŞ DİZİ DEĞİL.
       *   Boş dizi "çevrilecek dil yok" demek ve çağıran işi
       *   kalıcı hataya yazardı. Geçici bir ağ hatası yüzünden
       *   iş kalıcı olarak öldürülmemeli.
       */
      log.warn("Çeviri dilleri okunamadı", { error });
      return null;
    }
    return Array.isArray(data) ? (data as string[]) : [];
  }

  async jsonSema(): Promise<string | null> {
    const { data, error } = await this.sb.rpc("ai_json_sema");
    if (error) { log.warn("JSON şeması okunamadı", { error }); return null; }
    const s = typeof data === "string" ? data.trim() : "";
    return s || null;
  }

  async saveAnaliz(a: {
    jobId: number; articleId: string;
    ozet: string | null; instagram: string | null;
    onem: number | null; onemGerekce: string | null;
    cocukGuvenli: boolean | null; sebepler: string[];
    model: string; promptVer: number;
    tokensIn: number; tokensOut: number; cost: number; ms: number;
    /*
     * ⚠ BU PARAMETRE ZORUNLU, VARSAYILANI YOK.
     *   Önceki sürüm göndermiyordu ve PostgREST fonksiyonu
     *   BULAMIYORDU: "function public.ai_save_analiz(...14
     *   parametre...) does not exist". Yani analiz işlerinin
     *   TAMAMI bu satırda düşüyordu — aşama 1 hiç çalışmıyordu
     *   (ölçüldü).
     *
     * ⚠ Panelde tanımlı ek alanlar (keyword vb.) buradan
     *   `article_ai.ekstra` sütununa yazılıyor.
     */
    ekstra: Record<string, unknown>;
    /*
     * ⚠ AŞAMA 1'İN BEŞİNCİ ZORUNLU ÇIKTISI — bkz. YAMA 248.
     *   Her haberin BAŞLIĞI dört dile çevriliyor:
     *     { en, ar, ru, fr }
     *   Ayrı bir model çağrısı yok: gövde analiz için zaten
     *   gönderiliyor, başlıklar aynı yanıtta geliyor. Ek
     *   maliyet yalnızca ~80 çıktı jetonu (≈ $0,0001/haber).
     *
     * ⚠ TAM ÇEVİRİ (Aşama 2) İLE KARIŞTIRMAYIN. O
     *   `article_translations`a yazılıyor ve okur istediğinde
     *   üretiliyor; bu her haberde var ve yalnızca başlık.
     */
    basliklar: Record<string, string>;
    /** yama 279: başlık önerisi (okura kapalı; editör uygular) */
    baslikOnerisi?: string | null;
    /** 66: istem 0–100 ölçekliyse modelin puanı (aynı kayıtta yazılır; kural doğru puanla bir kez çalışır) */
    onemYuzde?: number | null;
  }): Promise<void> {
    /*
     * ⚠ p_baslik_onerisi YALNIZ DEĞER VARSA. Parametre yama 279'da
     *   geldi (öntanımı null). Gönderilmeyince 29b veritabanı da eski
     *   imzayı buluyor: bot veritabanından önce dağıtılırsa analizler
     *   yine kaydedilir (eski şemada model zaten öneri üretmiyor).
     */
    const oneri = a.baslikOnerisi?.trim() ? a.baslikOnerisi : null;
    const p = {
      p_job_id: a.jobId, p_article_id: a.articleId,
      p_ozet: a.ozet, p_instagram: a.instagram,
      p_onem: a.onem, p_onem_gerekce: a.onemGerekce,
      p_cocuk_guvenli: a.cocukGuvenli, p_sebepler: a.sebepler,
      p_model: a.model, p_prompt_ver: a.promptVer,
      p_tokens_in: a.tokensIn, p_tokens_out: a.tokensOut,
      p_cost: a.cost, p_ms: a.ms,
      p_ekstra: a.ekstra ?? {},
      p_basliklar: a.basliklar ?? {},
      ...(oneri ? { p_baslik_onerisi: oneri } : {}),
    };
    /* 66: 0–100 puan aynı kayıtta (kb_ai_analiz_kaydet → ai_save_analiz); fonksiyon yoksa (66 öncesi) eski yol */
    const yuzde = typeof a.onemYuzde === "number" && Number.isInteger(a.onemYuzde) && a.onemYuzde >= 0 && a.onemYuzde <= 100 ? a.onemYuzde : null;
    if (yuzde !== null) {
      const { error } = await this.sb.rpc("kb_ai_analiz_kaydet", { p, p_onem_yuzde: yuzde });
      if (!error) return;
      if (!/PGRST202|Could not find the function|does not exist/i.test(`${error.code ?? ""} ${error.message ?? ""}`)) throw rpcError("kb_ai_analiz_kaydet", error);
    }
    const { error } = await this.sb.rpc("ai_save_analiz", p);
    if (error) throw rpcError("ai_save_analiz", error);
  }

  async saveCeviri(a: {
    jobId: number; articleId: string; ceviriler: Record<string, unknown>;
    model: string; promptVer: number;
    tokensIn: number; tokensOut: number; cost: number; ms: number;
  }): Promise<number> {
    const { data, error } = await this.sb.rpc("ai_save_ceviri", {
      p_job_id: a.jobId, p_article_id: a.articleId, p_ceviriler: a.ceviriler,
      p_model: a.model, p_prompt_ver: a.promptVer,
      p_tokens_in: a.tokensIn, p_tokens_out: a.tokensOut,
      p_cost: a.cost, p_ms: a.ms,
    });
    if (error) throw rpcError("ai_save_ceviri", error);
    return Number(data ?? 0);
  }

  /**
   * Hata kaydı. Model reddederse veya başka bir sorun olursa
   * panelde `ai_errors` görünümünde çıkar — sessizce kaybolmaz.
   */
  async failJob(
    jobId: number, code: string, message: string,
    raw?: string | null, kalici = false,
  ): Promise<void> {
    const { error } = await this.sb.rpc("ai_fail_job", {
      p_job_id: jobId, p_code: code, p_message: sirlariGizle(message),
      p_raw: sirlariGizle(raw ?? null), p_kalici: kalici,
    });
    if (error) log.error("Hata kaydedilemedi", { jobId, error });
  }

  /** ai_isi_geri_birak yok (kurulum.sql eski): bir kez uyar, eski yola dön */
  private geriBirakYok = false;

  /**
   * İşi kapılmadan önceki hâline döndür: OpenAI anahtarı/kotası/modeli
   * sorunu haberin suçu değil. Deneme hakkı yanmıyor, bekleme konmuyor;
   * sorun düzelince ilk alınan iş bu. Veritabanı eskiyse (fonksiyon yok)
   * eski yol: tekrar denenecek hata.
   */
  async geriBirak(jobId: number, kod: string, mesaj: string): Promise<void> {
    if (!this.geriBirakYok) {
      const { error } = await this.sb.rpc("ai_isi_geri_birak", {
        p_job_id: jobId, p_kod: kod, p_mesaj: sirlariGizle(mesaj).slice(0, 500),
      });
      if (!error) return;
      if (error.code === "PGRST202" || error.code === "42883") {
        this.geriBirakYok = true;
        log.warn("ai_isi_geri_birak yok — kurulum.sql güncel değil; iş tekrar denenecek hata olarak işaretleniyor");
      } else {
        log.error("İş geri bırakılamadı", { jobId, error });
        return;
      }
    }
    await this.failJob(jobId, kod, mesaj, null, false);
  }

  /**
   * Nabız: yönetim panelinde "Kuzeybatı AI işçisi" satırı buradan.
   * Ayrı tek satırlık tablo (ai_isci_durum): ayar satırına dokunmuyor,
   * kurulum ve sınavlarla kilit yarışı yok.
   */
  async nabiz(surum: string, durum: string, hata: string | null): Promise<boolean> {
    const { error } = await this.sb.rpc("ai_isci_nabiz", {
      p_surum: surum.slice(0, 80), p_durum: durum.slice(0, 120),
      p_hata: hata ? sirlariGizle(hata).slice(0, 500) : null,
    });
    if (error) {
      log.warn("Nabız yazılamadı", { error });
      return false;
    }
    return true;
  }

  /** ai_openai_anahtari yok (kurulum.sql eski): bir kez uyar */
  private anahtarIslevYok = false;

  /**
   * OpenAI anahtarı (yönetim panelinden girilen). Sürüm bildiğimizle
   * aynıysa anahtar gönderilmiyor (değişmedi). Okunamazsa null:
   * işçi elindeki anahtarla devam ediyor.
   */
  async openaiAnahtari(bilinenSurum: number): Promise<{ surum: number; anahtar: string | null } | null> {
    const { data, error } = await this.sb.rpc("ai_openai_anahtari", { p_bilinen_surum: bilinenSurum });
    if (error) {
      if (error.code === "PGRST202" || error.code === "42883") {
        if (!this.anahtarIslevYok) {
          this.anahtarIslevYok = true;
          log.error("ai_openai_anahtari yok — sitede güncel kurulum.sql çalıştırılmamış");
        }
      } else {
        log.error("OpenAI anahtarı okunamadı", { error });
      }
      return null;
    }
    this.anahtarIslevYok = false;
    const r = (Array.isArray(data) ? data[0] : data) as { surum?: number; anahtar?: string | null } | null;
    if (!r || typeof r.surum !== "number") return null;
    return { surum: r.surum, anahtar: r.anahtar ?? null };
  }

  /**
   * yama 279: her model çağrısı (başarılı ya da değil) sağlayıcı/model
   * dökümüne; iş verildiyse işin sağlayıcısı da işaretlenir. Hata atmaz:
   * döküm yazılamadı diye iş düşmesin.
   */
  async cagriKaydet(jobId: number | null, saglayici: string, model: string, basarili: boolean,
                    r?: { tokensIn: number; tokensOut: number; cost: number; ms: number } | null): Promise<void> {
    const { error } = await this.sb.rpc("kb_ai_cagri_kaydet", {
      p_job_id: jobId, p_saglayici: saglayici, p_model: model, p_basarili: basarili,
      p_tokens_in: r?.tokensIn ?? 0, p_tokens_out: r?.tokensOut ?? 0,
      p_maliyet: r?.cost ?? 0, p_sure_ms: r?.ms ?? 0,
    });
    if (error && !/kb_ai_cagri_kaydet/.test(error.message ?? "")) {
      log.debug("Çağrı dökümü yazılamadı", { error: error.message });
    }
  }

  /** yama 279: düz metin OpenAI anahtarı kasaya taşındıktan sonra silinsin (sürüm tutmalı) */
  async anahtarTasindi(surum: number): Promise<boolean> {
    const { data, error } = await this.sb.rpc("kb_ai_anahtar_tasindi", { p_surum: surum });
    if (error) throw rpcError("kb_ai_anahtar_tasindi", error);
    return data === true;
  }

  /** yama 279: işçinin şifreli sır yazması (kb1 biçimi, etkin kasa anahtarı) */
  async sirYazServis(saglayici: string, alan: string, sifreli: string, ipucu: string | null): Promise<void> {
    const { error } = await this.sb.rpc("kb_saglayici_sir_yaz_servis", {
      p_saglayici: saglayici, p_alan: alan, p_sifreli: sifreli, p_ipucu: ipucu,
    });
    if (error) throw rpcError("kb_saglayici_sir_yaz_servis", error);
  }

  async ping(): Promise<boolean> {
    const { error } = await this.sb.from("ai_settings").select("is_enabled").limit(1);
    if (error) { log.error("Supabase ping başarısız", { error }); return false; }
    return true;
  }
}
