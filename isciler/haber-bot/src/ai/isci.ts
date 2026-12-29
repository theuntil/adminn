/**
 * Yapay zekâ işçisi — merkezi işçinin (haber-bot) parçası (yama 279).
 *
 * kuzeybat-ai'nin ana döngüsünün taşınmış hâli: iş mantığı (bütçe, duraklatma,
 * iş kapma, prompt + şema, parti, yavaşlama, nabız) AYNEN. Değişen:
 *   • OpenAI'ye özel anahtar/sorun durumu yerine sağlayıcı zinciri
 *     (Sağlayıcılar › Yapay zekâ; anahtarlar kasada).
 *   • Eski düzen: kasada hazır sağlayıcı yokken ai_gizli'deki düz metin
 *     anahtar kullanılır ve kasa hazır olunca KASAYA TAŞINIR: şifrelenip
 *     yazılır, depodan çözülerek doğrulanır, sonra düz metin silinir.
 *   • Ayrı konteyner ve sağlık sunucusu yok; botun yaşam döngüsünde.
 *
 * ⚠ Birden çok bot kopyası çalışırsa iş kapma yine güvenli (SKIP LOCKED);
 *   bütçe denetimi veritabanında.
 */
import { log } from "../lib/logger.js";
import { ipucu } from "../kasa/kasa.js";
import type { SaglayiciDeposu } from "../saglayici/depo.js";
import type { AiDb, AiModelPrice, AiPrompt, AiSettings } from "./db.js";
import type { AiZinciri } from "./llm/zincir.js";
import type { AiProcessor } from "./processor.js";

const BOS_MS = 20_000;
const DOLU_MS = 1_500;
const NABIZ_MS = 30_000;

const uyku = (ms: number, signal?: AbortSignal) => new Promise<void>((r) => {
  const t = setTimeout(r, ms);
  signal?.addEventListener("abort", () => { clearTimeout(t); r(); }, { once: true });
});

export class AiIscisi {
  durum = "başlıyor";
  sonHata: string | null = null;
  sonBasari = 0;
  toplamMaliyet = 0;
  private tur = 0;
  private calisiyor = false;
  private durdu = false;
  private hizCarpani = 1;
  private sonNabiz = "";
  private nabizZamani: NodeJS.Timeout | null = null;
  private ctrl = new AbortController();
  private anahtarSurum = -1;
  private eskiAnahtar: string | null = null;
  private tasimaDenendi = -1;
  private dongusu: Promise<void> | null = null;

  constructor(
    private readonly db: AiDb,
    private readonly depo: SaglayiciDeposu,
    private readonly zincir: AiZinciri,
    private readonly proc: AiProcessor,
    private readonly surum: string,
  ) {}

  baslat(): void {
    if (this.dongusu) return;
    this.nabizZamani = setInterval(() => { void this.nabizYaz(true); }, NABIZ_MS);
    this.nabizZamani.unref();
    this.dongusu = this.dongu();
  }

  /** Süren partinin bitmesi en çok `sureMs` beklenir; sonra iptal */
  async durdur(sureMs = 45_000): Promise<void> {
    this.durdu = true;
    const son = Date.now() + sureMs;
    while (this.calisiyor && Date.now() < son) await uyku(250);
    this.ctrl.abort();
    if (this.nabizZamani) clearInterval(this.nabizZamani);
    this.durum = "kapanıyor";
    await this.nabizYaz(true).catch(() => undefined);
    await this.dongusu?.catch(() => undefined);
  }

  ozet(): Record<string, unknown> {
    return {
      durum: this.durum,
      sonBasari: this.sonBasari ? new Date(this.sonBasari).toISOString() : null,
      toplamMaliyet: Number(this.toplamMaliyet.toFixed(4)),
      eskiAnahtar: this.zincir.eskiDuzende,
    };
  }

  private async nabizYaz(zorla = false): Promise<void> {
    const anahtar = `${this.durum}|${this.sonHata ?? ""}`;
    if (!zorla && anahtar === this.sonNabiz) return;
    if (await this.db.nabiz(this.surum, this.durum, this.sonHata)) this.sonNabiz = anahtar;
  }

  private async dongu(): Promise<void> {
    log.info("Yapay zekâ işçisi başladı", { surum: this.surum });
    while (!this.durdu) {
      let bekle = BOS_MS;
      try {
        bekle = await this.birTur();
      } catch (err) {
        this.calisiyor = false;
        log.error("Yapay zekâ turu hatası (döngü devam ediyor)", { err });
        this.sonHata = (err instanceof Error ? err.message : String(err)).slice(0, 300);
        await this.nabizYaz().catch(() => undefined);
        bekle = BOS_MS;
      }
      this.tur++;
      if (this.durdu) break;
      await uyku(bekle, this.ctrl.signal);
    }
    log.info("Yapay zekâ işçisi durdu");
  }

  /** Bir tur; dönen değer sonraki tura kadar bekleme (ms) */
  async birTur(): Promise<number> {
    const s = await this.db.settings();
    const bosMs = (s?.poll_bos_sn ?? 0) > 0 ? s!.poll_bos_sn! * 1000 : BOS_MS;
    const doluMs = (s?.poll_dolu_sn ?? 0) > 0 ? s!.poll_dolu_sn! * 1000 : DOLU_MS;
    await this.depo.yenile();
    await this.anahtarTazele(s);

    if (!s) { this.durum = "ayarlar okunamadı"; await this.nabizYaz(); return bosMs; }
    if (!s.is_enabled) {
      if (this.tur % 30 === 0) log.info("Yapay zekâ kapalı, bekleniyor");
      this.durum = "kapalı"; await this.nabizYaz(); return bosMs;
    }
    if (s.paused_until && new Date(s.paused_until) > new Date()) {
      this.durum = "duraklatıldı"; await this.nabizYaz(); return bosMs;
    }

    /* Önceki partide bütün sağlayıcılar düştüyse: hata görünsün, zincir karar versin */
    const ps = this.proc.servisSorunu;
    if (ps) { this.proc.servisSorunu = null; this.sonHata = ps.mesaj.slice(0, 300); }
    const z = this.zincir.durum(s);
    if (!z.calisabilir) {
      this.durum = z.ileti;
      await this.nabizYaz();
      return z.bekleMs;
    }

    const b = await this.db.budgetCheck();
    if (!b.izin) {
      if (this.tur % 10 === 0) {
        log.info("Bütçe/limit nedeniyle bekleniyor", {
          sebep: b.sebep, harcanan: `$${Number(b.harcanan).toFixed(4)}`, butce: `$${Number(b.butce).toFixed(2)}`,
        });
      }
      this.durum = b.sebep === "butce_doldu" ? "günlük bütçe doldu"
        : b.sebep === "adet_doldu" ? "günlük haber sınırı doldu"
        : b.sebep === "ai_kapali" ? "kapalı"
        : b.sebep === "duraklatildi" ? "duraklatıldı"
        : `bekliyor (${b.sebep})`;
      await this.nabizYaz();
      return bosMs;
    }

    this.durum = this.zincir.eskiDuzende ? "hazır (eski anahtar)" : "hazır";
    await this.nabizYaz();

    const parti = s.parti_boyutu ?? Math.max(2, s.concurrency * 2);
    const jobs = await this.db.claim(parti);
    if (jobs.length === 0) return bosMs;

    this.calisiyor = true;
    try {
      const promptlar = new Map<string, AiPrompt>();
      const kinds = new Set(jobs.map((j) => j.kind));
      for (const k of kinds) {
        const p = await this.db.prompt(k);
        if (p) promptlar.set(k, p);
      }
      const eksik = [...kinds].filter((k) => !promptlar.has(k));
      if (eksik.length > 0) {
        log.error("Aktif prompt bulunamadı, iş yapılmadı", { eksik });
        for (const j of jobs.filter((x) => eksik.includes(x.kind))) {
          await this.db.failJob(j.job_id, "no_prompt", `'${j.kind}' için aktif prompt yok`, null, true);
        }
      }
      const fiyatlar = new Map<string, AiModelPrice | null>();
      const fiyat = async (m: string) => {
        if (!fiyatlar.has(m)) fiyatlar.set(m, await this.db.modelPrice(m));
        return fiyatlar.get(m) ?? null;
      };
      const analizVar = jobs.some((j) => j.kind === "analiz");
      const alanlar = analizVar ? await this.db.alanlar() : [];
      const sema = analizVar ? await this.db.jsonSema() : null;
      const calisir = jobs.filter((j) => promptlar.has(j.kind));
      if (calisir.length > 0) {
        const r = await this.proc.processBatch(calisir, s, promptlar, fiyat, this.ctrl.signal, alanlar, sema);
        this.toplamMaliyet += r.maliyet;
        if (r.basarili > 0) { this.sonBasari = Date.now(); this.sonHata = null; this.hizCarpani = 1; }
        if (r.basarili === 0 && r.hata > 0) {
          this.hizCarpani = Math.min(16, this.hizCarpani * 2);
          log.warn("Parti tamamen başarısız, yavaşlanıyor", {
            carpan: `${this.hizCarpani}x`, beklemeSn: Math.round(doluMs * this.hizCarpani / 1000),
          });
        }
      }
    } finally {
      this.calisiyor = false;
    }
    return doluMs * this.hizCarpani;
  }

  /**
   * Eski düzen anahtarı (ai_gizli) — sürümü değiştiyse yeniden okunur —
   * ve kasa hazırsa kasaya taşınması.
   */
  private async anahtarTazele(s: AiSettings | null): Promise<void> {
    const r = await this.db.openaiAnahtari(this.anahtarSurum);
    if (r && r.surum !== this.anahtarSurum) {
      this.anahtarSurum = r.surum;
      this.eskiAnahtar = r.anahtar?.trim() || null;
    }
    this.zincir.eskiAnahtarAyarla(this.eskiAnahtar, s);
    if (this.eskiAnahtar) await this.kasayaTasi().catch((err) => {
      log.error("OpenAI anahtarı kasaya taşınamadı (eski yoldan devam)", { err });
    });
  }

  private async kasayaTasi(): Promise<void> {
    const anahtar = this.eskiAnahtar;
    if (!anahtar || this.tasimaDenendi === this.anahtarSurum) return;
    if (!this.depo.kasaHazir || this.depo.eskiDb) return;
    const k = this.depo.kayit("openai");
    if (!k || k.tur !== "ai") return; // veritabanı 29c değil
    this.tasimaDenendi = this.anahtarSurum;

    if (!k.sirlar.api_anahtari) {
      const sifreli = await this.depo.sifrele(k, "api_anahtari", anahtar);
      if (!sifreli) return;
      await this.db.sirYazServis("openai", "api_anahtari", sifreli, ipucu(anahtar));
      await this.depo.yenile(true);
      const yeni = this.depo.kayit("openai");
      if (yeni?.sirlar.api_anahtari !== anahtar) {
        log.error("Kasaya yazılan OpenAI anahtarı çözülerek doğrulanamadı; düz metin SİLİNMEDİ");
        return;
      }
    }
    /* Kasada (taşınmış ya da panelden girilmiş) anahtar var: düz metin gereksiz */
    if (await this.db.anahtarTasindi(this.anahtarSurum)) {
      log.info("OpenAI anahtarı kasaya taşındı, veritabanındaki düz metin silindi");
      this.eskiAnahtar = null;
      this.zincir.eskiAnahtarAyarla(null, null);
    }
  }
}
