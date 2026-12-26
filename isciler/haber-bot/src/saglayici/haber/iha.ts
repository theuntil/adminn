/**
 * İHA sağlayıcısı (yama 278).
 *
 * Çekme ve ayrıştırma AYNEN eskisi (FeedFetcher + parseIhaFeed;
 * 33 sn kuralı, hız sınırı metni, gzip, boyut sınırı). Tek fark:
 * kullanıcı kodu/adı/parolası panelden (kasa) geliyor; panelde
 * yoksa ortamdaki IHA_* (depo karar veriyor).
 */
import { buildFeedUrl, env, redactUrl } from "../../config/env.js";
import { ontanimAdres } from "../../kasa/kasa.js";
import type { FeedFetcher } from "../../fetch/feed-fetcher.js";
import { BotError } from "../../lib/errors.js";
import { hataKodu } from "../hata-kodu.js";
import { parseIhaFeed } from "../../parser/iha-parser.js";
import { ayarMetin, ayarSayi } from "../http.js";
import type { HaberGetirBaglami, HaberGetirSonucu, HaberSaglayici, SaglayiciKaydi, SinamaSonucu } from "../tipler.js";
import { BOT_TANITICI } from "../../config/tanitici.js";

const ALANLAR = ["kullanici_kodu", "kullanici_adi", "parola"] as const;

export class IhaSaglayici implements HaberSaglayici {
  readonly giris = { tur: "iha" } as const;
  /*
   * 64: kaynağın kendi çekme sıklığı (kaynak sihirbazı: dakika ve saat seçenekleri; aralik_sn 60 sn – 6 sa).
   *   Bot turundan (poll_interval_sec) sık olamaz: sağlayıcı her turda "zamanı geldi mi" diye bakılıyor.
   *   Ayar yoksa 60 sn (eski davranış: her tur, öntanım tur 60 sn). 33 sn kuralı yine fetcher'da.
   */
  readonly aralikSn: number;
  /* 36: hız kilidinin beklemesi tur zaman aşımına sayılmasın */
  readonly ekSureMs = env.iha.minIntervalMs;

  constructor(readonly kayit: SaglayiciKaydi, private readonly fetcher: FeedFetcher) {
    this.aralikSn = ayarSayi(kayit.ayar.aralik_sn, 60, 60, 21_600);
  }

  eksik(): string | null {
    const yok = ALANLAR.filter((a) => !this.kayit.sirlar[a]);
    if (yok.length === 0) return null;
    if (this.kayit.cozulemeyen.length > 0) {
      return "Şifreli bilgi çözülemedi (kasa anahtarı yok ya da değişmiş); panelden yeniden girin";
    }
    return `İHA bilgileri eksik: ${yok.join(", ")}`;
  }

  adres(): string {
    const s = this.kayit.sirlar;
    /*
     * ⚠ Panel bilgileri YALNIZ bağlı oldukları adrese gider (kasa:
     *   sırrın AAD'sinde alan adı var). Ayar boşsa öntanımlı İHA adresi;
     *   ortamdaki IHA_RSS_URL yalnız ortam bilgileriyle kullanılıyor.
     */
    return buildFeedUrl({
      adres: ayarMetin(this.kayit.ayar.adres)
        || (this.kayit.ortamdan ? env.iha.baseUrl : (ontanimAdres("iha") ?? env.iha.baseUrl)),
      kod: s.kullanici_kodu, ad: s.kullanici_adi, parola: s.parola,
    });
  }

  async getir(ctx: HaberGetirBaglami): Promise<HaberGetirSonucu> {
    const s = ctx.settings;
    const feed = await this.fetcher.fetch({
      timeoutSec: s.request_timeout_sec,
      maxRetries: s.feed_max_retries,
      userAgent: s.feed_user_agent,
      retryBackoffMs: s.feed_retry_backoff_ms,
      signal: ctx.signal,
      url: this.adres(),
    });
    const parsed = parseIhaFeed(feed.xml);
    if (parsed.items.length === 0 && parsed.errors.length === 0) {
      throw new BotError("Feed hiç haber içermiyor", {
        kind: "feed_parse", retryable: true, code: "NO_ITEMS",
      });
    }
    return { sonuc: parsed };
  }

  async sina(signal?: AbortSignal): Promise<SinamaSonucu> {
    const eksik = this.eksik();
    if (eksik) return { ok: false, ileti: eksik };
    try {
      const feed = await this.fetcher.fetch({
        timeoutSec: 30, maxRetries: 0, userAgent: BOT_TANITICI,
        signal, url: this.adres(),
      });
      const p = parseIhaFeed(feed.xml);
      return {
        ok: p.items.length > 0,
        ileti: p.items.length > 0
          ? `Bağlantı tamam: akışta ${p.items.length} haber var`
          : "Bağlandı ama akış boş geldi",
        ayrinti: {
          haber: p.items.length, hatali: p.errors.length, bayt: feed.bytes,
          kaynak: this.kayit.ortamdan ? "ortam değişkenleri" : "panel", adres: redactUrl(this.adres()),
        },
      };
    } catch (e) {
      /* 36: yapısal kod (hız sınırı, kimlik, biçim) metinden tahmin edilmesin */
      return { ok: false, ileti: e instanceof Error ? e.message : String(e), kod: hataKodu(e) };
    }
  }
}
