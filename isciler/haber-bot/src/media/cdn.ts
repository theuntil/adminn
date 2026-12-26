import { log } from "../lib/logger.js";

/**
 * CDN ÖNBELLEK TEMİZLİĞİ (Cloudflare, isteğe bağlı).
 *
 * ┌─ SİLİNEN GÖRSEL HÂLÂ AÇILIYORDU ⚠️ ──────────────────────────┐
 * │ Yüklemeler `Cache-Control: max-age=31536000, immutable` ile │
 * │ yazılıyor. Temizleyici dosyayı R2'den siliyordu ama          │
 * │ Cloudflare'in kenar sunucuları kopyayı bir yıla kadar        │
 * │ vermeye devam ediyordu: "silinen haberin görseli duruyor".   │
 * │                                                                │
 * │ Silinen her anahtarın adresi burada önbellekten de siliniyor.│
 * │ Yapılandırma yoksa hiçbir şey yapılmıyor (eski davranış).    │
 * └────────────────────────────────────────────────────────────────┘
 *
 * ⚠ TEK ÇAĞRIDA EN ÇOK 30 ADRES (Free/Pro/Business). Sınır aşılırsa
 *   Cloudflare isteği bütünüyle reddediyor.
 * ⚠ 429 gelirse bir kez bekleyip yeniden deneniyor; olmazsa yalnız
 *   günlüğe yazılıyor — önbellek temizliği silmeyi BAŞARISIZ SAYMIYOR
 *   (dosya R2'den gitti; kopya en geç süresi dolunca düşer).
 * ⚠ BELİRTEÇ HİÇBİR GÜNLÜĞE YAZILMIYOR.
 */
export const CDN_PARTI = 30;

export interface CdnSecenek {
  zoneId: string;
  apiToken: string;
  /** CDN kökü, ör. https://medya.ornek.com (sonunda / yok) */
  cdnBase: string;
  /** Sınavlar için; öntanımlı `fetch` */
  fetchFn?: typeof fetch;
  /** Sınavlar için; öntanımlı `setTimeout` beklemesi */
  bekle?: (ms: number) => Promise<void>;
  /** İki çağrı arası (hız sınırına saygı) */
  aralikMs?: number;
}

export interface CdnSonuc {
  istenen: number;
  temizlenen: number;
  hata: number;
}

const varsayilanBekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Anahtardan CDN adresi: her bölüm ayrı kodlanıyor, `/` korunuyor */
export function cdnAdresi(cdnBase: string, key: string): string {
  const kok = cdnBase.replace(/\/+$/, "");
  const yol = key.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/");
  return `${kok}/${yol}`;
}

/**
 * yama 287: bilgi panelden (Sağlayıcılar › Altyapı) değişebildiği için
 * seçenek bir işlev de olabiliyor; her temizlikte o anki değer okunuyor.
 */
export type CdnKaynagi = CdnSecenek | null | (() => CdnSecenek | null);

export class CdnTemizleyici {
  private readonly fetchFn: typeof fetch;
  private readonly bekle: (ms: number) => Promise<void>;
  private readonly aralikMs: number;
  private readonly kaynak: () => CdnSecenek | null;

  constructor(s: CdnKaynagi, private readonly hazirla?: () => Promise<void>) {
    const sabit = typeof s === "function" ? null : s;
    this.kaynak = typeof s === "function" ? s : () => sabit;
    this.fetchFn = sabit?.fetchFn ?? fetch;
    this.bekle = sabit?.bekle ?? varsayilanBekle;
    this.aralikMs = sabit?.aralikMs ?? 250;
  }

  /** Yapılandırılmış mı (bölge + belirteç + kök) */
  get acik(): boolean {
    const s = this.kaynak();
    return Boolean(s?.zoneId && s.apiToken && s.cdnBase);
  }

  async temizle(keys: readonly string[], signal?: AbortSignal): Promise<CdnSonuc> {
    const temiz = [...new Set(keys.map((k) => k.trim()).filter(Boolean))];
    const sonuc: CdnSonuc = { istenen: temiz.length, temizlenen: 0, hata: 0 };
    if (temiz.length === 0) return sonuc;
    if (this.hazirla) await this.hazirla().catch(() => undefined);
    const s = this.kaynak();
    if (!s?.zoneId || !s.apiToken || !s.cdnBase) return sonuc;

    for (let i = 0; i < temiz.length; i += CDN_PARTI) {
      if (signal?.aborted) break;
      const parti = temiz.slice(i, i + CDN_PARTI);
      const adresler = parti.map((k) => cdnAdresi(s.cdnBase, k));
      const ok = await this.gonder(s, adresler);
      if (ok) sonuc.temizlenen += parti.length;
      else sonuc.hata += parti.length;
      if (i + CDN_PARTI < temiz.length) await this.bekle(this.aralikMs);
    }

    if (sonuc.hata > 0) {
      log.warn("CDN önbelleği kısmen temizlenemedi", { istenen: sonuc.istenen, hata: sonuc.hata });
    } else {
      log.debug("CDN önbelleği temizlendi", { adres: sonuc.temizlenen });
    }
    return sonuc;
  }

  /** Bir parti; 429 ve 5xx'te bir kez yeniden */
  private async gonder(s: CdnSecenek, adresler: string[]): Promise<boolean> {
    const url = `https://api.cloudflare.com/client/v4/zones/${encodeURIComponent(s.zoneId)}/purge_cache`;
    for (let deneme = 0; deneme < 2; deneme++) {
      try {
        const yanit = await this.fetchFn(url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${s.apiToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ files: adresler }),
          signal: AbortSignal.timeout(10_000),
        });
        if (yanit.status === 429 || yanit.status >= 500) {
          const sonra = Number(yanit.headers.get("retry-after"));
          await this.bekle(Number.isFinite(sonra) && sonra > 0 ? Math.min(sonra, 30) * 1000 : 2000);
          continue;
        }
        const govde = (await yanit.json().catch(() => null)) as
          | { success?: boolean; errors?: { code?: number; message?: string }[] }
          | null;
        if (yanit.ok && govde?.success !== false) return true;
        log.warn("CDN temizleme isteği reddedildi", {
          durum: yanit.status,
          hata: govde?.errors?.[0]?.message ?? null,
          kod: govde?.errors?.[0]?.code ?? null,
        });
        return false;
      } catch (e) {
        if (deneme === 0) { await this.bekle(1000); continue; }
        log.warn("CDN temizleme isteği gönderilemedi", { hata: e instanceof Error ? e.message : String(e) });
        return false;
      }
    }
    return false;
  }
}
