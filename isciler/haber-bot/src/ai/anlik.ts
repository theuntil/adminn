import type { SupabaseClient } from "@supabase/supabase-js";
import { log } from "../lib/logger.js";
import { errorCode } from "../lib/errors.js";
import type { AiDb, AiModelPrice, AiPrompt, AiSettings } from "./db.js";
import type { AiZinciri } from "./llm/zincir.js";
import { ceviriSemasi, ceviriSistemi, doldur, normalizeCeviri, sablonDegerleri, type CeviriYanit } from "./processor.js";

/* ══════════════════════════════════════════════════════════════
   ANLIK YAPAY ZEKÂ İŞLERİ (YAMA 286 · 30f)

   Haber ekle akışında editörün beklediği iki iş:
     • ceviri   — "Otomatik doldur": başlık, spot ve metin seçilen
                  dillere çevrilip alanlara konuyor
     • inceleme — "İkinci göz": yayından önce yazım, doğrulanmamış
                  iddia, hassas konu, hukuki risk, başlık denetimi

   ┌─ HABERE HİÇBİR ŞEY YAZILMIYOR ⚠️ ──────────────────────────────┐
   │ Sonuç yalnız işi açan editöre dönüyor (`ai_anlik_durum`).       │
   │ Editör çeviriyi ya da düzeltmeyi gözden geçirip uygular; haber   │
   │ kaydedilince onunla birlikte gider. Haber tablolarına yazan      │
   │ `ai_jobs` kuyruğundan bu yüzden ayrı.                             │
   └────────────────────────────────────────────────────────────────────┘

   ┌─ BEKLEME SÜRESİ ⚠️ ─────────────────────────────────────────────┐
   │ Editör ekranda bekliyor: haber kuyruğunun 20 sn'lik turu fazla  │
   │ yavaş. Son 15 dakikada iş geldiyse 2 sn'de, gelmediyse 8 sn'de  │
   │ bir bakılıyor (boşken tek dizinli sorgu).                         │
   └────────────────────────────────────────────────────────────────────┘

   Kişisel veri (TC kimlik no, telefon, e-posta, IBAN) ayar açıksa
   sağlayıcıya gönderilmeden önce yer tutucuyla değiştiriliyor ve
   yanıtta geri konuyor: çeviri ve öneriler asıl metinle eşleşir.
   ══════════════════════════════════════════════════════════════ */

export type AnlikTur = "ceviri" | "inceleme";

export interface AnlikIs {
  id: number;
  tur: AnlikTur;
  girdi: { baslik?: string; ozet?: string; metin?: string; kategori?: string; diller?: string[] };
}

export interface AnlikAyar {
  iddia_uyari: boolean;
  hassas_onay: boolean;
  kisisel_veri_gizle: boolean;
}

/* ---- Kişisel veri maskesi -------------------------------------------- */

const DESENLER: [RegExp, string][] = [
  [/\bTR\d{2}(?:\s?\d{4}){5}\s?\d{2}\b/gi, "IBAN"],
  [/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "EPOSTA"],
  /* +90 532…, 0532…, 532… — başında ya da sonunda başka rakam yoksa */
  [/(?:\+90[\s-]?|(?<!\d)0[\s-]?|(?<!\d))5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}(?!\d)/g, "TELEFON"],
  [/\b[1-9]\d{10}\b/g, "TCKN"],
];

export class VeriMaskesi {
  private readonly harita = new Map<string, string>();
  private readonly ters = new Map<string, string>();
  private sayac = 0;

  maskele(metin: string): string {
    let m = metin;
    for (const [desen, ad] of DESENLER) {
      m = m.replace(desen, (asil) => {
        const var_ = this.ters.get(asil);
        if (var_) return var_;
        const etiket = `⟦${ad}${++this.sayac}⟧`;
        this.harita.set(etiket, asil);
        this.ters.set(asil, etiket);
        return etiket;
      });
    }
    return m;
  }

  geriKoy(metin: string): string {
    if (this.harita.size === 0 || !metin) return metin;
    return metin.replace(/⟦[A-Z]+\d+⟧/g, (e) => this.harita.get(e) ?? e);
  }

  get bos(): boolean { return this.harita.size === 0; }
}

/* ---- İkinci göz sonucu ------------------------------------------------- */

export type BulguTuru = "yazim" | "iddia" | "hassas" | "hukuk" | "baslik" | "dil";
export type Seviye = "kritik" | "uyari" | "bilgi";
export type Alan = "baslik" | "spot" | "metin";

export interface Bulgu {
  tur: BulguTuru; seviye: Seviye; alan: Alan;
  alinti: string; oneri: string; aciklama: string;
}

export interface IncelemeSonucu {
  puan: number | null;
  ozet: string;
  bulgular: Bulgu[];
  hassas: boolean;
  hassas_konular: string[];
  cocuk_uygun: boolean | null;
  cocuk_sebep: string;
  baslik_onerileri: string[];
}

const TURLER = new Set<BulguTuru>(["yazim", "iddia", "hassas", "hukuk", "baslik", "dil"]);
const SEVIYELER: Seviye[] = ["kritik", "uyari", "bilgi"];
const ALANLAR = new Set<Alan>(["baslik", "spot", "metin"]);

function metin(v: unknown, n: number): string {
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "";
}

function kacisli(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Modelin alıntısını alandaki BİREBİR parçaya çevirir.
 *
 * ⚠ "Uygula" düğmesi alıntıyı metinde arayıp öneriyle değiştiriyor.
 *   Model boşlukları ve satır sonlarını sık sık değiştiriyor; birebir
 *   eşleşme yoksa boşluk farkına izin verilerek aranıyor. Yine
 *   bulunamazsa alıntı boşaltılıyor (uydurma alıntı uygulanamaz).
 */
export function alintiBul(alanMetni: string, alinti: string): string {
  const a = alinti.trim();
  if (!a || !alanMetni) return "";
  if (alanMetni.includes(a)) return a;
  const parcalar = a.split(/\s+/).filter(Boolean).map(kacisli);
  if (parcalar.length === 0) return "";
  const m = new RegExp(parcalar.join("\\s+")).exec(alanMetni);
  return m ? m[0] : "";
}

export function normalizeInceleme(
  y: unknown,
  alanlar: Record<Alan, string>,
  iddiaUyari: boolean,
  mevcutBaslik: string,
): IncelemeSonucu {
  const o = (y && typeof y === "object" ? y : {}) as Record<string, unknown>;
  const puanHam = Number(o.puan);
  const gorulen = new Set<string>();
  const bulgular: Bulgu[] = [];
  for (const ham of Array.isArray(o.bulgular) ? o.bulgular.slice(0, 30) : []) {
    if (!ham || typeof ham !== "object") continue;
    const b = ham as Record<string, unknown>;
    const tur = String(b.tur ?? "") as BulguTuru;
    if (!TURLER.has(tur)) continue;
    if (tur === "iddia" && !iddiaUyari) continue;
    const seviye = (SEVIYELER as string[]).includes(String(b.seviye)) ? (b.seviye as Seviye) : "uyari";
    const alan = ALANLAR.has(String(b.alan) as Alan) ? (b.alan as Alan) : "metin";
    const alinti = alintiBul(alanlar[alan] ?? "", typeof b.alinti === "string" ? b.alinti.slice(0, 400) : "");
    let oneri = metin(b.oneri, 400);
    if (oneri && oneri === alinti) oneri = "";
    const aciklama = metin(b.aciklama, 400);
    if (!aciklama && !oneri) continue;
    const anahtar = `${tur}|${alan}|${alinti}|${oneri}`;
    if (gorulen.has(anahtar)) continue;
    gorulen.add(anahtar);
    /* Alıntısı bulunamayan öneri metin olarak gösterilir, "Uygula" yalnız alıntı varken */
    bulgular.push({ tur, seviye, alan, alinti, oneri, aciklama });
  }
  bulgular.sort((a, b) => SEVIYELER.indexOf(a.seviye) - SEVIYELER.indexOf(b.seviye));
  const dizi = (v: unknown, adet: number, uzunluk: number) =>
    (Array.isArray(v) ? v : []).map((x) => metin(x, uzunluk)).filter(Boolean).slice(0, adet);
  const baslik = mevcutBaslik.trim().toLocaleLowerCase("tr");
  return {
    puan: Number.isFinite(puanHam) ? Math.max(0, Math.min(100, Math.round(puanHam))) : null,
    ozet: metin(o.ozet, 300),
    bulgular: bulgular.slice(0, 12),
    hassas: o.hassas === true,
    hassas_konular: dizi(o.hassas_konular, 6, 40),
    cocuk_uygun: typeof o.cocuk_uygun === "boolean" ? o.cocuk_uygun : null,
    cocuk_sebep: metin(o.cocuk_sebep, 200),
    baslik_onerileri: dizi(o.baslik_onerileri, 3, 140)
      .map((x) => x.replace(/^["“”'«»]+|["“”'«»]+$/g, "").trim())
      .filter((x) => x && x.toLocaleLowerCase("tr") !== baslik),
  };
}

/** Editörün göreceği hata metni: iç ayrıntı (anahtar, adres) gösterilmez */
export function kullaniciHatasi(err: unknown): string {
  const kod = errorCode(err) ?? "";
  const m = err instanceof Error ? err.message : "";
  if (kod === "saglayici_yok") return "Yapay zekâ sağlayıcısı bağlı değil (Sağlayıcılar › Yapay zekâ).";
  if (/timeout|zaman aşımı|aborted/i.test(m) || kod === "timeout") return "Yapay zekâ servisi zamanında yanıt vermedi; tekrar deneyin.";
  if (/quota|kota|insufficient_quota|rate/i.test(m) || kod === "rate_limit") return "Yapay zekâ sağlayıcısının kotası ya da hız sınırı doldu.";
  if (kod === "bos_yanit") return "Model geçerli bir yanıt vermedi; tekrar deneyin.";
  return "Yapay zekâ isteği başarısız oldu; tekrar deneyin.";
}

const uyku = (ms: number, signal?: AbortSignal) => new Promise<void>((r) => {
  const t = setTimeout(r, ms);
  signal?.addEventListener("abort", () => { clearTimeout(t); r(); }, { once: true });
});

function ucYok(mesaj: string): boolean {
  return /PGRST202|Could not find the function|does not exist/i.test(mesaj);
}

export class AnlikIsci {
  private durdu = false;
  private sonIs = 0;
  private eskiDb = false;
  private readonly ctrl = new AbortController();
  private dongusu: Promise<void> | null = null;
  /** Panelin "Sistem" ekranı için */
  islenen = 0;
  hatali = 0;

  constructor(
    private readonly sb: SupabaseClient,
    private readonly db: AiDb,
    private readonly zincir: AiZinciri,
  ) {}

  baslat(): void {
    if (!this.dongusu) this.dongusu = this.dongu();
  }

  async durdur(): Promise<void> {
    this.durdu = true;
    this.ctrl.abort();
    await this.dongusu?.catch(() => undefined);
  }

  private async dongu(): Promise<void> {
    while (!this.durdu) {
      let n = 0;
      try {
        n = await this.birTur();
      } catch (err) {
        log.error("Anlık yapay zekâ turu hatası (döngü devam ediyor)", { err });
      }
      if (this.durdu) break;
      const aktif = Date.now() - this.sonIs < 15 * 60_000;
      await uyku(n > 0 ? 250 : aktif ? 2_000 : 8_000, this.ctrl.signal);
    }
  }

  private async sonuc(p: Record<string, unknown>): Promise<void> {
    const { error } = await this.sb.rpc("ai_anlik_sonuc", { p });
    if (error) log.error("Anlık yapay zekâ sonucu yazılamadı", { id: p.id, hata: error.message });
  }

  /** Bir tur; dönen değer işlenen iş sayısı */
  async birTur(): Promise<number> {
    const { data, error } = await this.sb.rpc("ai_anlik_al", { p_limit: 4 });
    if (error) {
      if (ucYok(error.message)) {
        if (!this.eskiDb) {
          this.eskiDb = true;
          log.warn("Anlık yapay zekâ uçları yok — kurulum.sql (30f, YAMA 286) çalıştırılmalı");
        }
        return 0;
      }
      throw new Error(`ai_anlik_al: ${error.message}`);
    }
    this.eskiDb = false;
    const j = (data ?? {}) as { isler?: AnlikIs[]; ayar?: Partial<AnlikAyar> };
    const isler = Array.isArray(j.isler) ? j.isler : [];
    if (isler.length === 0) return 0;
    this.sonIs = Date.now();
    const ayar: AnlikAyar = {
      iddia_uyari: j.ayar?.iddia_uyari !== false,
      hassas_onay: j.ayar?.hassas_onay !== false,
      kisisel_veri_gizle: j.ayar?.kisisel_veri_gizle !== false,
    };

    const reddet = async (hata: string) => {
      for (const is of isler) await this.sonuc({ id: is.id, durum: "hata", hata });
      this.hatali += isler.length;
      return isler.length;
    };
    const s = await this.db.settings();
    if (!s || !s.is_enabled) return reddet("Yapay zekâ servisi kapalı.");
    const z = this.zincir.durum(s);
    if (!z.calisabilir) return reddet(`Yapay zekâ kullanılamıyor: ${z.ileti}`);
    const b = await this.db.budgetCheck();
    if (!b.izin) {
      return reddet(b.sebep === "butce_doldu" ? "Günlük yapay zekâ bütçesi doldu."
        : b.sebep === "adet_doldu" ? "Günlük yapay zekâ sınırı doldu."
        : b.sebep === "duraklatildi" ? "Yapay zekâ servisi duraklatılmış."
        : "Yapay zekâ şu an kullanılamıyor.");
    }

    const promptlar = new Map<string, AiPrompt | null>();
    for (const k of new Set(isler.map((x) => x.tur))) promptlar.set(k, await this.db.prompt(k));
    const fiyatlar = new Map<string, AiModelPrice | null>();
    const fiyat = async (m: string) => {
      if (!fiyatlar.has(m)) fiyatlar.set(m, await this.db.modelPrice(m));
      return fiyatlar.get(m) ?? null;
    };

    await Promise.all(isler.map((is) => this.isle(is, s, ayar, promptlar.get(is.tur) ?? null, fiyat)));
    return isler.length;
  }

  private async isle(
    is: AnlikIs, s: AiSettings, ayar: AnlikAyar, p: AiPrompt | null,
    fiyat: (m: string) => Promise<AiModelPrice | null>,
  ): Promise<void> {
    if (!p) {
      this.hatali++;
      await this.sonuc({ id: is.id, durum: "hata", hata: `'${is.tur}' için etkin prompt yok (Yapay zekâ › Promptlar).` });
      return;
    }
    const mask = new VeriMaskesi();
    const g = is.girdi ?? {};
    const m = (t: string) => (ayar.kisisel_veri_gizle ? mask.maskele(t) : t);
    const baslik = g.baslik ?? "";
    const ozet = g.ozet ?? "";
    const govde = (g.metin ?? "").slice(0, 24000);
    const t0 = Date.now();
    try {
      if (is.tur === "ceviri") {
        const diller = (g.diller ?? []).filter((d) => /^[a-z]{2,3}$/.test(d));   // yama 314: iki/üç harfli kod
        const sema = ceviriSemasi(diller);
        const degerler = sablonDegerleri({
          baslik: m(baslik), ozet: m(ozet), govde: m(govde), kategori: g.kategori ?? "", diller: diller.join(", "), sema,
        });
        const r = await this.zincir.jsonCagri<CeviriYanit>("ceviri", s, {
          sistem: ceviriSistemi(p, doldur(p.sistem, degerler), sema), kullanici: doldur(p.sablon, degerler),
          temperature: s.temperature, maxTokens: s.max_output_tokens, timeoutSec: s.request_timeout_sec,
          signal: this.ctrl.signal,
        }, fiyat, (sag, model, ok, rr) => this.db.cagriKaydet(null, sag, model, ok, rr));
        const ham = normalizeCeviri(r.data, diller) as Record<string, { baslik: string; ozet: string; icerik: string }>;
        const ceviriler: Record<string, { baslik: string; ozet: string; icerik: string }> = {};
        for (const [dil, c] of Object.entries(ham)) {
          ceviriler[dil] = { baslik: mask.geriKoy(c.baslik), ozet: mask.geriKoy(c.ozet), icerik: mask.geriKoy(c.icerik) };
        }
        if (Object.keys(ceviriler).length === 0) {
          throw Object.assign(new Error("Model hiçbir dil için çeviri döndürmedi"), { code: "bos_yanit" });
        }
        await this.sonuc({
          id: is.id, durum: "tamam", sonuc: { ceviriler, govde_dahil: govde.length > 0 },
          saglayici: r.saglayici, model: r.model, cagri: true,
          tokens_in: r.tokensIn, tokens_out: r.tokensOut, maliyet: r.cost,
        });
      } else {
        const degerler = sablonDegerleri({ baslik: m(baslik), ozet: m(ozet), govde: m(govde), kategori: g.kategori ?? "" });
        const r = await this.zincir.jsonCagri<Record<string, unknown>>("analiz", s, {
          sistem: doldur(p.sistem, degerler), kullanici: doldur(p.sablon, degerler),
          temperature: Math.min(s.temperature, 0.3), maxTokens: s.max_output_tokens, timeoutSec: s.request_timeout_sec,
          signal: this.ctrl.signal,
        }, fiyat, (sag, model, ok, rr) => this.db.cagriKaydet(null, sag, model, ok, rr));
        /* Maskelenmiş metin yanıtın her alanında geri konuyor, sonra asıl metinle eşleştiriliyor */
        const geri = (v: unknown): unknown => typeof v === "string" ? mask.geriKoy(v)
          : Array.isArray(v) ? v.map(geri)
          : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, geri(x)]))
          : v;
        const sonuc = normalizeInceleme(geri(r.data), { baslik, spot: ozet, metin: govde }, ayar.iddia_uyari, baslik);
        await this.sonuc({
          id: is.id, durum: "tamam", sonuc: { ...sonuc, hassas_onay: ayar.hassas_onay },
          saglayici: r.saglayici, model: r.model, cagri: true,
          tokens_in: r.tokensIn, tokens_out: r.tokensOut, maliyet: r.cost,
        });
      }
      this.islenen++;
      log.info("Anlık yapay zekâ işi tamamlandı", { id: is.id, tur: is.tur, ms: Date.now() - t0 });
    } catch (err) {
      this.hatali++;
      log.warn("Anlık yapay zekâ işi başarısız", {
        id: is.id, tur: is.tur, kod: errorCode(err), sebep: (err instanceof Error ? err.message : String(err)).slice(0, 200),
      });
      await this.sonuc({ id: is.id, durum: "hata", hata: kullaniciHatasi(err) });
    }
  }
}
