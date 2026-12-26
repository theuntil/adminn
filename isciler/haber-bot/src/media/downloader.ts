import { createWriteStream } from "node:fs";
import { mkdir, rm, stat, open } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { Readable, Transform } from "node:stream";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { env, redactUrl } from "../config/env.js";
import { log } from "../lib/logger.js";
import { BotError, classifyHttp, classifyNetwork } from "../lib/errors.js";
import { RateLimiter } from "../lib/rate-limit.js";
import { guvenliAdres } from "../saglayici/guvenli-adres.js";
import { guvenliIstek } from "../saglayici/guvenli-baglanti.js";
import type { MedyaIstekAyari } from "../saglayici/tipler.js";
import { BOT_TANITICI } from "../config/tanitici.js";

/** yama 278: İHA dışındaki sağlayıcıların medyası (AA, RSS) */
export interface MedyaSahibi {
  medyaIstegi(url: URL): Promise<MedyaIstekAyari | null>;
}

/**
 * SSRF koruması.
 *
 * source_url DB'den geliyor ve DB'ye feed'den giriyor. Feed ele
 * geçirilse veya birisi media tablosuna satır ekleyebilse,
 * worker'a "http://169.254.169.254/latest/meta-data" gibi bir adres
 * verip iç ağ taraması yaptırabilirdi. Bu yüzden host beyaz listesi.
 * (DB tarafında da CHECK constraint var — iki katman.)
 */
const ALLOWED_HOST_RE = /(^|\.)iha\.com\.tr$/i;

export function assertSafeUrl(raw: string): URL {
  let u: URL;
  try { u = new URL(raw); } catch {
    throw new BotError("Geçersiz medya URL'i", {
      kind: "media_fetch", retryable: false, code: "BAD_URL",
    });
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") {
    throw new BotError(`İzin verilmeyen protokol: ${u.protocol}`, {
      kind: "media_fetch", retryable: false, code: "BAD_PROTOCOL",
    });
  }
  if (!ALLOWED_HOST_RE.test(u.hostname)) {
    throw new BotError(`İzin verilmeyen host: ${u.hostname}`, {
      kind: "media_fetch", retryable: false, code: "HOST_NOT_ALLOWED",
    });
  }
  return u;
}

/**
 * Dosyanın İLK BAYTLARINDAN gerçek biçimi doğrular.
 *
 * Beyan edilen `Content-Type` saldırganın yazdığı bir dizgedir;
 * dosyanın kendisi değil. Tanınan imzalar:
 *   JPEG  FF D8 FF
 *   PNG   89 50 4E 47 0D 0A 1A 0A
 *   GIF   47 49 46 38            ("GIF8")
 *   WEBP  52 49 46 46 .... 57 45 42 50   ("RIFF"…"WEBP")
 *   AVIF/HEIF, MP4, MOV  → 4..11. baytta "ftyp"
 *   Matroska/WebM  1A 45 DF A3
 *
 * ⚠ Tanınmayan imza REDDEDİLİYOR. Eski davranış "beyan neyse
 *   odur" idi ve HTML/SVG dosyaları `.jpg` olarak CDN'e
 *   çıkabiliyordu.
 */
async function sihirliBaytDogrula(
  yol: string,
  tur: "image" | "video",
  safe: string,
): Promise<void> {
  const fh = await open(yol, "r");
  try {
    const b = Buffer.alloc(16);
    const { bytesRead } = await fh.read(b, 0, 16, 0);
    if (bytesRead < 12) {
      throw new BotError("Dosya biçimi tanınmadı (çok kısa)", {
        kind: "media_fetch", retryable: false, code: "BAD_MAGIC",
        context: { url: safe },
      });
    }

    const ftyp = b.subarray(4, 8).toString("latin1") === "ftyp";
    const gorsel =
      (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) ||                   // JPEG
      (b[0] === 0x89 && b.subarray(1, 4).toString("latin1") === "PNG") ||    // PNG
      b.subarray(0, 4).toString("latin1") === "GIF8" ||                      // GIF
      (b.subarray(0, 4).toString("latin1") === "RIFF" &&
       b.subarray(8, 12).toString("latin1") === "WEBP") ||                   // WEBP
      ftyp;                                                                  // AVIF/HEIF
    const video =
      ftyp ||                                                                // MP4/MOV
      (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3);     // WebM

    const uygun = tur === "image" ? gorsel : video;
    if (!uygun) {
      throw new BotError("Dosya içeriği bildirilen türe uymuyor", {
        kind: "media_fetch", retryable: false, code: "BAD_MAGIC",
        context: { url: safe, ilkBaytlar: b.subarray(0, 8).toString("hex") },
      });
    }
  } finally {
    await fh.close();
  }
}

/** En çok kaç yönlendirme izlenir */
const MAX_REDIRECT = 5;

/**
 * Yönlendirmeleri ELDE izleyen getirici.
 *
 * ┌─ HER ADIM YENİDEN SÜZÜLÜYOR ⚠️ ────────────────────────────┐
 * │ `redirect: "follow"` ile yalnızca İLK adres beyaz listeden │
 * │ geçiyordu. İzinli bir `iha.com.tr` adresi 302 ile başka    │
 * │ yere işaret ederse fetch oraya KENDİ gidiyor ve host       │
 * │ kontrolü bir daha çalışmıyordu. Yani tek bir 302, worker'ı │
 * │ `http://169.254.169.254/latest/meta-data` gibi iç adrese   │
 * │ götürüp gövdeyi diske, ardından CDN'e yazdırabiliyordu.    │
 * │                                                              │
 * │ Artık `redirect: "manual"` ve her `Location` değeri         │
 * │ `assertSafeUrl` ile yeniden doğrulanıyor.                   │
 * │ ⚠ `redirect: "follow"` geri YAZILMAMALI.                   │
 * └──────────────────────────────────────────────────────────────┘
 */
async function izlenenGetir(
  ilk: URL,
  signal: AbortSignal,
  kind: "image" | "video",
  istek: MedyaIstekAyari | null = null,
): Promise<Response> {
  let u = ilk;

  for (let adim = 0; adim <= MAX_REDIRECT; adim += 1) {
    /* 63: guvenliIstek — ad bağlantı anında da denetlenir (DNS yeniden bağlama) */
    const res = await globalThis.fetch(u.toString(), guvenliIstek({
      redirect: "manual",
      signal,
      headers: {
        /* İHA'da hotlink koruması olabilir — Referer olmadan 403 döner.
           Başka sağlayıcıya İHA Referer'ı gitmesin (yama 278). */
        ...(istek ? {} : { "Referer": env.iha.referer }),
        "User-Agent": BOT_TANITICI,
        "Accept": kind === "image"
          ? "image/avif,image/webp,image/jpeg,image/*;q=0.8,*/*;q=0.5"
          : "video/mp4,video/*;q=0.9,*/*;q=0.5",
        /* Kimlik (AA Basic) YALNIZ ilk alan adına: yönlendirmede taşınmaz */
        ...(istek && u.host === ilk.host ? istek.basliklar : {}),
      },
    }));

    const yonlendirme = res.status >= 300 && res.status < 400;
    if (!yonlendirme) return res;

    const konum = res.headers.get("location");
    /* Gövde tüketilmezse bağlantı açık kalır */
    await res.body?.cancel().catch(() => {});

    if (!konum) {
      throw new BotError(`Yönlendirme ${res.status} ama Location yok`, {
        kind: "media_fetch", retryable: false, code: "BAD_REDIRECT",
        context: { url: redactUrl(u.toString()) },
      });
    }

    /* Göreli adres olabilir; mutlaklaştırıp YENİDEN süzülüyor */
    let sonraki: URL;
    try { sonraki = new URL(konum, u); } catch {
      throw new BotError("Yönlendirme adresi geçersiz", {
        kind: "media_fetch", retryable: false, code: "BAD_REDIRECT",
      });
    }
    u = istek ? await guvenliAdres(sonraki.toString(), "media_fetch") : assertSafeUrl(sonraki.toString());
  }

  throw new BotError(`Yönlendirme sınırı aşıldı (${MAX_REDIRECT})`, {
    kind: "media_fetch", retryable: false, code: "TOO_MANY_REDIRECTS",
    context: { url: redactUrl(ilk.toString()) },
  });
}

const IMAGE_TYPES = /^image\/(jpeg|jpg|png|webp|avif|gif|tiff|bmp)/i;
const VIDEO_TYPES = /^(video\/|application\/octet-stream)/i;

export interface DownloadResult {
  path: string;
  bytes: number;
  contentType: string;
  durationMs: number;
  cleanup: () => Promise<void>;
}

export class MediaDownloader {
  constructor(private limiter: RateLimiter, private sahip: MedyaSahibi | null = null) {}

  /**
   * ┌─ yama 278 · İHA DIŞI MEDYA ───────────────────────────────┐
   * │ İHA alanları eskisi gibi. Başka alan adı ancak etkin bir   │
   * │ sağlayıcı sahiplenirse (AA: api.aa.com.tr; RSS: akışın     │
   * │ kendi alanı + paneldeki medya alanları) ve DNS'i özel ağa  │
   * │ çıkmıyorsa indiriliyor. Sağlayıcı şu an hazır değilse      │
   * │ (ör. kasa anahtarı yok) hata GEÇİCİ: medya sonra deneniyor.│
   * └────────────────────────────────────────────────────────────┘
   */
  private async adresCoz(ham: string): Promise<{ u: URL; istek: MedyaIstekAyari | null }> {
    try {
      return { u: assertSafeUrl(ham), istek: null };
    } catch (e) {
      if (!(e instanceof BotError) || e.code !== "HOST_NOT_ALLOWED" || !this.sahip) throw e;
      const istek = await this.sahip.medyaIstegi(new URL(ham));
      if (!istek) throw e;
      if (istek.beklet) {
        throw new BotError(`Sağlayıcı hazır değil: ${istek.beklet}`, {
          kind: "media_fetch", retryable: true, code: "PROVIDER_NOT_READY",
        });
      }
      return { u: await guvenliAdres(ham, "media_fetch"), istek };
    }
  }

  /**
   * Medyayı DİSKE indirir, belleğe değil.
   *
   * Neden: 82 MB video × 3 paralel = 250 MB bellek, artı ffmpeg'in
   * kendi kullanımı. Container limiti aşılır, OOM-kill gelir.
   * Diske yazıp ffmpeg'e dosya yolu vermek hem güvenli hem hızlı.
   */
  async download(opts: {
    url: string;
    kind: "image" | "video";
    maxBytes: number;
    timeoutSec: number;
    ratePerSec: number;
    signal?: AbortSignal;
  }): Promise<DownloadResult> {
    const { u, istek } = await this.adresCoz(opts.url);
    const safe = redactUrl(opts.url);
    const started = Date.now();

    // Medya sunucusu için ayrı hız sınırı (feed limitinden bağımsız)
    const minInterval = Math.max(1, Math.round(1000 / Math.max(0.1, opts.ratePerSec)));
    if (istek) await this.limiter.acquire(istek.kisiciAnahtari, istek.aralikMs, opts.signal);
    else await this.limiter.acquire("iha:media", minInterval, opts.signal);

    await mkdir(env.tmpDir, { recursive: true });
    const tmpPath = join(env.tmpDir, `dl-${randomUUID()}`);

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), opts.timeoutSec * 1000);
    const onAbort = () => ctrl.abort();
    opts.signal?.addEventListener("abort", onAbort, { once: true });

    const cleanup = async () => { await rm(tmpPath, { force: true }).catch(() => {}); };

    try {
      /*
       * ┌─ YÖNLENDİRME HER ADIMDA DOĞRULANIYOR ⚠️ ──────────────┐
       * │ `redirect: "follow"` ile yalnızca İLK adres beyaz     │
       * │ listeden geçiyordu. Beslemede bulunan izinli bir      │
       * │ iha.com.tr adresi 302 ile başka yere işaret ederse    │
       * │ fetch oraya kendi gidiyordu ve host kontrolü bir daha │
       * │ ÇALIŞMIYORDU. Yani tek bir 302, worker'ı              │
       * │ 169.254.169.254/latest/meta-data gibi iç adreslere    │
       * │ götürüp gövdeyi diske, ardından CDN'e yazdırıyordu.   │
       * │                                                         │
       * │ Artık yönlendirme ELDE sürülüyor: her `Location`      │
       * │ `assertSafeUrl` ile yeniden süzülüyor, en çok         │
       * │ `MAX_REDIRECT` adım atılıyor.                          │
       * │ ⚠ `redirect: "follow"` geri YAZILMAMALI.              │
       * └─────────────────────────────────────────────────────────┘
       */
      const res = await izlenenGetir(u, ctrl.signal, opts.kind, istek);

      if (!res.ok) throw classifyHttp(res.status, "media_fetch", safe);

      const ct = (res.headers.get("content-type") ?? "").toLowerCase();

      /**
       * İçerik tipi doğrulaması.
       * IHA hata durumunda HTML döndürüyor. Bunu .jpg diye kaydedersen
       * sharp patlar veya daha kötüsü bozuk dosya CDN'e gider.
       */
      /* AA: hız sınırında 200 ile kısa metin dönüyor — geçici, sonra dene */
      if (istek?.metinGecici && /^(text\/plain|application\/json)/.test(ct)) {
        await res.body?.cancel().catch(() => {});
        throw new BotError("Sağlayıcı medya yerine metin döndürdü (muhtemelen hız sınırı)", {
          kind: "media_fetch", retryable: true, code: "PROVIDER_TEXT",
          context: { url: safe, contentType: ct },
        });
      }
      if (ct.includes("text/html")) {
        throw new BotError("Medya yerine HTML döndü (muhtemelen hata sayfası)", {
          kind: "media_fetch", retryable: true, code: "HTML_RESPONSE",
          context: { url: safe, contentType: ct },
        });
      }
      /*
       * ⚠ BAŞLIK YOKSA DA REDDEDİLİYOR.
       * Koşul `if (ct && ...)` idi: `Content-Type` başlığı HİÇ
       * göndermeyen bir yanıt denetimi tamamen atlıyordu. Bir
       * sunucunun başlığı atlaması tek satırlık bir iş.
       */
      const expected = opts.kind === "image" ? IMAGE_TYPES : VIDEO_TYPES;
      if (!ct) {
        throw new BotError("İçerik tipi bildirilmedi", {
          kind: "media_fetch", retryable: false, code: "NO_CONTENT_TYPE",
          context: { url: safe },
        });
      }
      if (!expected.test(ct)) {
        throw new BotError(`Beklenmeyen içerik tipi: ${ct}`, {
          kind: "media_fetch", retryable: false, code: "BAD_CONTENT_TYPE",
          context: { url: safe },
        });
      }

      // İndirmeden önce boyut kontrolü — 500 MB'lik dosyayı hiç başlatma
      const declared = Number(res.headers.get("content-length") ?? 0);
      if (declared > opts.maxBytes) {
        throw new BotError(`Dosya çok büyük: ${declared} bayt`, {
          kind: "media_fetch", retryable: false, code: "TOO_LARGE",
          context: { url: safe, declared, max: opts.maxBytes },
        });
      }
      if (!res.body) {
        throw new BotError("Yanıt gövdesi boş", {
          kind: "media_fetch", retryable: true, code: "NO_BODY",
        });
      }

      // Akış halinde diske yaz, sayarak sınırı uygula
      let written = 0;
      const limiter = new TransformSizeGuard(opts.maxBytes, () => { written = limiter.total; });

      await pipeline(
        Readable.fromWeb(res.body as any),
        limiter.stream,
        createWriteStream(tmpPath),
      );
      written = limiter.total;

      if (written === 0) {
        throw new BotError("İndirilen dosya boş (0 bayt)", {
          kind: "media_fetch", retryable: true, code: "EMPTY_FILE",
        });
      }

      /*
       * ⚠ BEYAN DEĞİL, DOSYANIN KENDİSİ.
       * Buraya kadarki tek tür denetimi sunucunun BEYAN ETTİĞİ
       * `Content-Type` idi. `image/jpeg` diye sunulan bir dosya
       * aslında HTML, SVG ya da betik olabilir ("polyglot") ve
       * CDN kökenine öyle çıkıyordu. Artık ilk baytlar okunup
       * gerçek biçim doğrulanıyor.
       */
      await sihirliBaytDogrula(tmpPath, opts.kind, safe);

      const st = await stat(tmpPath);
      log.debug("Medya indirildi", {
        url: safe, bytes: st.size, contentType: ct, ms: Date.now() - started,
      });

      return {
        path: tmpPath,
        bytes: st.size,
        contentType: ct,
        durationMs: Date.now() - started,
        cleanup,
      };
    } catch (err) {
      await cleanup();
      if (err instanceof BotError) throw err;
      throw classifyNetwork(err, "media_fetch");
    } finally {
      clearTimeout(timer);
      opts.signal?.removeEventListener("abort", onAbort);
    }
  }
}

/** Akışta bayt sayan ve sınırı aşınca kesen geçiş katmanı */
class TransformSizeGuard {
  total = 0;
  stream: Transform;

  constructor(maxBytes: number, onEnd?: () => void) {
    const self = this;
    this.stream = new Transform({
      transform(chunk: Buffer, _enc, cb) {
        self.total += chunk.length;
        if (self.total > maxBytes) {
          cb(new BotError(`İndirme boyut sınırını aştı (>${maxBytes})`, {
            kind: "media_fetch", retryable: false, code: "TOO_LARGE",
          }));
          return;
        }
        cb(null, chunk);
      },
      flush(cb) { onEnd?.(); cb(); },
    });
  }
}
