/**
 * Sağlayıcı örneklerinin kaydı (yama 278).
 *
 * Depodaki kayıtlardan bağdaştırıcı nesneleri kuruyor ve kayıt
 * değişmedikçe aynı nesneyi veriyor (istemci, durum, geri çekilme
 * sayacı korunsun). Medya indirici "bu adres kimin?" sorusunu da
 * buraya soruyor.
 */
import { createHash } from "node:crypto";
import type { FeedFetcher } from "../fetch/feed-fetcher.js";
import type { RateLimiter } from "../lib/rate-limit.js";
import type { SaglayiciDeposu } from "./depo.js";
import { AaSaglayici } from "./haber/aa.js";
import { IhaSaglayici } from "./haber/iha.js";
import { RssSaglayici } from "./haber/rss.js";
import type { HaberSaglayici, MedyaIstekAyari, SaglayiciKaydi } from "./tipler.js";

function imza(k: SaglayiciKaydi): string {
  /* sırların kendisi değil özeti: imza loga düşse de sır sızmasın */
  const sir = createHash("sha256").update(JSON.stringify(Object.entries(k.sirlar).sort())).digest("hex");
  return JSON.stringify([k.tip, k.etkin, k.oncelik, k.ayar, k.kaynakSlug, k.ortamdan ?? false, sir, k.cozulemeyen]);
}

export class SaglayiciYonetici {
  private haber = new Map<string, { imza: string; s: HaberSaglayici }>();

  constructor(
    private readonly depo: SaglayiciDeposu,
    private readonly fetcher: FeedFetcher,
    private readonly kisici: RateLimiter,
    private readonly fetchFn: typeof fetch = globalThis.fetch,
  ) {}

  kur(k: SaglayiciKaydi): HaberSaglayici | null {
    switch (k.tip) {
      case "iha": return new IhaSaglayici(k, this.fetcher);
      case "aa": return new AaSaglayici(k, this.kisici, this.fetchFn);
      case "rss": return new RssSaglayici(k, this.kisici, this.fetchFn);
      default: return null;
    }
  }

  /** Etkin haber sağlayıcıları (öncelik sırasıyla) */
  haberSaglayicilari(): HaberSaglayici[] {
    const out: HaberSaglayici[] = [];
    const goruldu = new Set<string>();
    for (const k of this.depo.haberKayitlari()) {
      goruldu.add(k.id);
      const i = imza(k);
      const var_ = this.haber.get(k.id);
      if (var_ && var_.imza === i) {
        /* nesne aynı; kalıcı durum (pencere vb.) güncellenmiş olabilir */
        Object.assign(var_.s.kayit.durum, k.durum);
        out.push(var_.s);
        continue;
      }
      const s = this.kur(k);
      if (!s) continue;
      this.haber.set(k.id, { imza: i, s });
      out.push(s);
    }
    for (const id of [...this.haber.keys()]) if (!goruldu.has(id)) this.haber.delete(id);
    return out;
  }

  /** Sınama için tek sağlayıcı (kapalı olsa da) */
  haberSaglayicisi(id: string): HaberSaglayici | null {
    const k = this.depo.kayit(id);
    return k && k.tur === "haber" ? this.kur(k) : null;
  }

  /** SinanabilirBulucu */
  sinanacak(id: string): HaberSaglayici | null {
    return this.haberSaglayicisi(id);
  }

  /**
   * Medya adresi bir sağlayıcının mı: istek ayarı (null = hiçbiri sahip değil).
   *
   * ⚠ DEPO BURADA DA TAZELENİYOR. Medya döngüsü tur döngüsünden
   *   bağımsız (ve kiralamayı tutmayan yedek kopyada da) çalışıyor;
   *   kayıt boşken AA görseli "izinsiz alan" diye kalıcı düşüyordu.
   */
  async medyaIstegi(url: URL): Promise<MedyaIstekAyari | null> {
    await this.depo.yenile();
    this.haberSaglayicilari();
    for (const { s } of this.haber.values()) {
      const a = s.medyaIstegi?.(url);
      if (a) return a;
    }
    return null;
  }
}
