/**
 * SİTE DİLİ ÇEVİRMENİ (yama 314)
 *
 * Panelde Ayarlar › Dil › "Eksikleri çevir" kuyruğa iş yazar (admin_dil_cevir). Bu işçi işi
 * alır (kb_dil_isi_al), Türkçe temel metinleri (sitenin sözlüğü, e-posta ve bildirim kalıpları,
 * e-posta şablonları) parça parça yapay zekâyla hedef dile çevirir ve yazar (kb_dil_ceviri_yaz).
 *
 * ┌─ GÜVENLİK VE DOĞRULUK ─────────────────────────────────────────────────────────┐
 * │ • Değişkenler ({ad}, {{marka}}) ve HTML etiketleri çeviride AYNI olmalı; uymayan  │
 * │   çeviri yazılmaz, "atlandı" sayılır (panelde elle tamamlanır).                   │
 * │ • Elle yazılmış ve incelenmiş metne veritabanı dokunmuyor (yalnız makine).         │
 * │ • Bütçe ve günlük sınır her parçada denetlenir; sağlayıcı yoksa iş hatayla biter.  │
 * │ • Yönetici "Durdur" derse sıradaki parça boş döner, iş "iptal" kalır.             │
 * └──────────────────────────────────────────────────────────────────────────────────┘
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { log } from "../lib/logger.js";
import { errorCode } from "../lib/errors.js";
import type { AiDb, AiModelPrice } from "./db.js";
import type { AiZinciri } from "./llm/zincir.js";

export interface DilIsi {
  id: number;
  dil: string;
  kapsam: string;
  toplam: number;
  yapilan: number;
  ad: string | null;
  ad_tr: string | null;
  etiket: string | null;
  yon: string | null;
}

export interface CevrilecekMetin {
  anahtar: string;
  metin: string;
  grup: string;
}

const DEGISKEN = /\{\{[A-Za-z_][A-Za-z0-9_]*\}\}|\{[A-Za-z_][A-Za-z0-9_]*\}/g;
const ETIKET = /<\/?([a-z][a-z0-9]*)\b/gi;

export function degiskenler(s: string): string[] {
  return (s.match(DEGISKEN) ?? []).slice().sort();
}

function etiketler(s: string): string[] {
  return Array.from(s.matchAll(ETIKET), (m) => (m[0].startsWith("</") ? "/" : "") + (m[1] ?? "").toLowerCase()).sort();
}

/** Çeviri yazılabilir mi: boş değil, değişkenler ve HTML etiketleri kaynakla aynı */
export function ceviriUygun(kaynak: string, ceviri: unknown): ceviri is string {
  if (typeof ceviri !== "string" || !ceviri.trim() || ceviri.length > 8000) return false;
  if (degiskenler(kaynak).join("|") !== degiskenler(ceviri).join("|")) return false;
  return etiketler(kaynak).join("|") === etiketler(ceviri).join("|");
}

/** Modele giden istem: hedef dil, kurallar ve {anahtar: metin} */
export function dilCeviriIstemi(is: DilIsi, metinler: CevrilecekMetin[]): { sistem: string; kullanici: string } {
  const ad = is.ad && is.ad !== is.dil ? is.ad : null;
  const hedef = `${is.ad_tr ?? ad ?? is.dil.toUpperCase()}${ad && ad !== is.ad_tr ? ` (${ad})` : ""}`
    + ` — dil kodu ${is.dil}${is.etiket ? `, ${is.etiket}` : ""}${is.yon === "rtl" ? ", sağdan sola yazılır" : ""}`;
  const sistem = [
    "Sen bir haber sitesinin arayüz metinlerini Türkçeden çeviren profesyonel bir yerelleştirme çevirmenisin.",
    `Hedef dil: ${hedef}.`,
    "Kurallar:",
    "- Her metni hedef dile doğal, kısa ve bir haber sitesine uygun biçimde çevir; anlamı koru, yorum ekleme.",
    "- {ad}, {n}, {{marka}} gibi süslü parantezli değişkenleri AYNEN bırak: çevirme, silme, yeni değişken ekleme.",
    "- HTML etiketlerini, bağlantıları ve satır sonlarını koru; yalnız görünen yazıyı çevir.",
    "- Marka adlarını ve özel adları çevirme.",
    "- Okura saygılı, sade ve tutarlı bir dil kullan; aynı terimi her yerde aynı çevir.",
    "- Yalnız geçerli JSON döndür: anahtarlar girdideki anahtarların aynısı, değerler çeviri.",
  ].join("\n");
  const kullanici = JSON.stringify(Object.fromEntries(metinler.map((m) => [m.anahtar, m.metin])));
  return { sistem, kullanici };
}

/** Parçayı modele gidecek küçük çağrılara böl (uzun e-posta gövdeleri yanıtı kesmesin) */
export function cagrilaraBol(metinler: CevrilecekMetin[], enCokKarakter = 5000, enCokAdet = 30): CevrilecekMetin[][] {
  const out: CevrilecekMetin[][] = [];
  let simdiki: CevrilecekMetin[] = [];
  let boy = 0;
  for (const m of metinler) {
    if (simdiki.length && (boy + m.metin.length > enCokKarakter || simdiki.length >= enCokAdet)) {
      out.push(simdiki);
      simdiki = [];
      boy = 0;
    }
    simdiki.push(m);
    boy += m.metin.length;
  }
  if (simdiki.length) out.push(simdiki);
  return out;
}

const uyku = (ms: number, signal?: AbortSignal) => new Promise<void>((r) => {
  const t = setTimeout(r, ms);
  signal?.addEventListener("abort", () => { clearTimeout(t); r(); }, { once: true });
});

const ucYok = (m: string) => /PGRST202|Could not find the function|does not exist/i.test(m);
const ileti = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 400);

function okurHatasi(e: unknown): string {
  const kod = errorCode(e);
  const m = ileti(e);
  if (kod === "saglayici_yok") return "Yapay zekâ sağlayıcısı bağlı değil (Servisler › Yapay zekâ).";
  if (/quota|kota|insufficient_quota|rate/i.test(m) || kod === "rate_limit") return "Yapay zekâ sağlayıcısının kotası ya da hız sınırı doldu.";
  if (/timeout|zaman aşımı|aborted/i.test(m) || kod === "timeout") return "Yapay zekâ servisi zamanında yanıt vermedi.";
  return "Yapay zekâ isteği başarısız oldu.";
}

export class DilCevirmeni {
  private durdu = false;
  private eskiDb = false;
  private readonly ctrl = new AbortController();
  private dongusu: Promise<void> | null = null;
  cevrilen = 0;
  atlanan = 0;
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
      let calisti = false;
      try {
        calisti = await this.birTur();
      } catch (err) {
        log.error("Site dili çeviri turu hatası (döngü devam ediyor)", { err });
      }
      if (this.durdu) break;
      await uyku(calisti ? 500 : 15_000, this.ctrl.signal);
    }
  }

  private async rpc<T>(ad: string, args: Record<string, unknown> = {}): Promise<T> {
    const { data, error } = await this.sb.rpc(ad, args);
    if (error) throw new Error(`${ad}: ${error.message}`);
    return data as T;
  }

  /** Bir iş: varsa baştan sona çevirir; iş yoksa false */
  async birTur(): Promise<boolean> {
    let is: DilIsi | null;
    try {
      is = await this.rpc<DilIsi | null>("kb_dil_isi_al");
    } catch (e) {
      if (ucYok(ileti(e))) {
        if (!this.eskiDb) {
          this.eskiDb = true;
          log.warn("Site dili çeviri uçları yok — kurulum (yama 314) çalıştırılmalı");
        }
        return false;
      }
      throw e;
    }
    this.eskiDb = false;
    if (!is || typeof is.id !== "number") return false;
    const isId = is.id;
    const bitir = (hata: string | null) => this.rpc("kb_dil_is_bitir", { p_is: isId, p_hata: hata });

    const s = await this.db.settings();
    if (!s || !s.is_enabled) { await bitir("Yapay zekâ servisi kapalı (Servisler › Yapay zekâ)."); return true; }
    const z = this.zincir.durum(s);
    if (!z.calisabilir) { await bitir(`Yapay zekâ kullanılamıyor: ${z.ileti}`); return true; }

    const fiyatlar = new Map<string, AiModelPrice | null>();
    const fiyat = async (m: string) => {
      if (!fiyatlar.has(m)) fiyatlar.set(m, await this.db.modelPrice(m));
      return fiyatlar.get(m) ?? null;
    };
    log.info("Site dili çevirisi başladı", { dil: is.dil, kapsam: is.kapsam, toplam: is.toplam });
    let ardisikHata = 0;
    try {
      for (let tur = 0; tur < 500 && !this.durdu; tur++) {
        const parca = await this.rpc<CevrilecekMetin[] | null>("kb_dil_is_parcasi", { p_is: isId, p_adet: 60 });
        if (!Array.isArray(parca) || parca.length === 0) break;
        for (const grup of cagrilaraBol(parca.filter((x) => typeof x?.anahtar === "string" && typeof x?.metin === "string"))) {
          const b = await this.db.budgetCheck();
          if (!b.izin) {
            await bitir(b.sebep === "butce_doldu" ? "Günlük yapay zekâ bütçesi doldu; yarın ya da bütçe artınca yeniden başlat."
              : b.sebep === "adet_doldu" ? "Günlük yapay zekâ sınırı doldu." : "Yapay zekâ şu an kullanılamıyor.");
            return true;
          }
          const { sistem, kullanici } = dilCeviriIstemi(is, grup);
          const metinler: Record<string, string> = {};
          const atla: string[] = [];
          try {
            const r = await this.zincir.jsonCagri<Record<string, unknown>>("ceviri", s, {
              sistem, kullanici,
              temperature: Math.min(s.temperature, 0.3),
              maxTokens: Math.max(3000, s.max_output_tokens),
              timeoutSec: s.request_timeout_sec,
              signal: this.ctrl.signal,
            }, fiyat, (sag, model, ok, rr) => this.db.cagriKaydet(null, sag, model, ok, rr));
            const yanit = r.data && typeof r.data === "object" ? (r.data as Record<string, unknown>) : {};
            for (const m of grup) {
              const c = yanit[m.anahtar];
              if (ceviriUygun(m.metin, c)) metinler[m.anahtar] = c.trim();
              else atla.push(m.anahtar);
            }
            ardisikHata = 0;
          } catch (e) {
            if (errorCode(e) === "saglayici_yok" || this.ctrl.signal.aborted) throw e;
            ardisikHata++;
            log.warn("Site dili çeviri parçası başarısız", { dil: is.dil, adet: grup.length, sebep: ileti(e) });
            if (ardisikHata >= 3) throw e;
            atla.push(...grup.map((m) => m.anahtar));
          }
          await this.rpc<number>("kb_dil_ceviri_yaz", { p_is: isId, p_metinler: metinler, p_atlanan: atla });
          this.cevrilen += Object.keys(metinler).length;
          this.atlanan += atla.length;
        }
      }
      await bitir(null);
      log.info("Site dili çevirisi bitti", { dil: is.dil });
    } catch (e) {
      this.hatali++;
      log.error("Site dili çevirisi yarım kaldı", { dil: is.dil, sebep: ileti(e) });
      await bitir(okurHatasi(e)).catch(() => undefined);
    }
    return true;
  }
}
