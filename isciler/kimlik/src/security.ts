import { timingSafeEqual, createHash } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { ipKovasi } from "./ip-kova.js";

/**
 * API ANAHTARI DOĞRULAMA
 *
 * `a === b` KULLANILMAZ. Dize karşılaştırması ilk farklı
 * karakterde durur; saldırgan yanıt süresini ölçerek anahtarı
 * karakter karakter çözebilir (zamanlama saldırısı).
 *
 * `timingSafeEqual` her zaman aynı sürede çalışır. Uzunluk farkı
 * da bilgi sızdırdığı için önce iki taraf da SHA-256 ile sabit
 * uzunluğa indirilir.
 */
export function safeKeyMatch(given: string | undefined, expected: string): boolean {
  if (!given) return false;
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

/**
 * IP BAŞINA HIZ SINIRI
 *
 * Anahtar sızsa bile sınırsız mail gönderilemesin. Bellekte
 * tutulur: tek konteyner için yeterli, kalıcılık gerekmiyor.
 */
export class RateLimiter {
  private hits = new Map<string, { count: number; reset: number }>();

  constructor(
    private readonly max: number,
    private readonly windowMs: number,
  ) {}

  check(anahtar: string): { ok: boolean; retryAfter: number } {
    /* 32: IPv6'da /64 önekine göre (adres değiştirerek yeni kova alınamaz); IPv4 ve IP olmayan anahtar aynen */
    const key = ipKovasi(anahtar);
    const now = Date.now();
    const rec = this.hits.get(key);

    if (!rec || now > rec.reset) {
      this.hits.set(key, { count: 1, reset: now + this.windowMs });
      // Süresi geçmiş kayıtlar birikmesin
      if (this.hits.size > 10_000) {
        for (const [k, v] of this.hits) if (now > v.reset) this.hits.delete(k);
      }
      return { ok: true, retryAfter: 0 };
    }

    rec.count += 1;
    if (rec.count > this.max) {
      return { ok: false, retryAfter: Math.ceil((rec.reset - now) / 1000) };
    }
    return { ok: true, retryAfter: 0 };
  }
}

/** Basit e-posta biçim kontrolü */
export function validEmail(v: unknown): v is string {
  return typeof v === "string"
    && v.length <= 254
    && /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v);
}

/**
 * İstek gövdesini sınırlı boyutla oku.
 *
 * Sınırsız okuma bellek tüketme saldırısına açıktır: tek bir
 * istek gigabaytlarca veri gönderip servisi düşürebilir.
 *
 * 32 (G-10): sınır aşılınca yalnız reddetmiyor, AKIŞI DA KESİYOR — eskiden kalan baytlar okunmaya devam
 * ediyordu. `content-length` beyanı sınırı aşıyorsa hiç okunmuyor. Yanıt nesnesi verilirse 413 yanıtı
 * `Connection: close` taşır ve yanıt gidince bağlantı kapanır (yanıtsız kalırsa 5 sn sonra).
 */
export function readBody(
  req: IncomingMessage,
  limitBytes: number,
  res?: ServerResponse,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const kes = () => {
      req.pause();
      if (res && !res.headersSent) res.setHeader("Connection", "close");
      if (res) res.once("finish", () => req.destroy());
      setTimeout(() => { if (!req.destroyed) req.destroy(); }, 5_000).unref();
      reject(new Error("payload_too_large"));
    };
    const beyan = Number(req.headers["content-length"] ?? "");
    if (Number.isFinite(beyan) && beyan > limitBytes) { kes(); return; }
    let size = 0;
    let bitti = false;
    const chunks: Buffer[] = [];

    const veri = (c: Buffer) => {
      if (bitti) return;
      size += c.length;
      if (size > limitBytes) {
        bitti = true;
        req.off("data", veri);
        kes();
        return;
      }
      chunks.push(c);
    };
    req.on("data", veri);
    req.on("end", () => { if (!bitti) resolve(Buffer.concat(chunks).toString("utf8")); });
    req.on("error", (e) => { if (!bitti) { bitti = true; reject(e); } });
  });
}

/**
 * HATALI KİMLİK KİLİDİ (32 · G-08)
 *
 * Yanlış anahtarla gelen istek sayılır: bir adresten 10 dakikada `esik` (öntanım 20) hatalı deneme olursa
 * adres 15 dakika kilitlenir — o sürede doğru anahtar da kabul edilmez (anahtar tahmini yavaşlar, aynı ağdaki
 * ele geçmiş bir konteyner bunu sınırsız deneyemez). Bellekte; LRU 5000 adres.
 */
export class HataKilidi {
  private kayit = new Map<string, { sayi: number; bas: number; kilit: number }>();

  constructor(
    private readonly esik = 20,
    private readonly pencereMs = 10 * 60_000,
    private readonly kilitMs = 15 * 60_000,
    private readonly saat: () => number = () => Date.now(),
  ) {}

  /** Kilitliyse kalan saniye, değilse 0 */
  kilitli(ip: string): number {
    const k = this.kayit.get(ip);
    if (!k) return 0;
    const simdi = this.saat();
    return k.kilit > simdi ? Math.ceil((k.kilit - simdi) / 1000) : 0;
  }

  hata(ip: string): void {
    const simdi = this.saat();
    let k = this.kayit.get(ip);
    if (!k || simdi - k.bas > this.pencereMs) k = { sayi: 0, bas: simdi, kilit: 0 };
    k.sayi += 1;
    if (k.sayi >= this.esik) k.kilit = simdi + this.kilitMs;
    this.kayit.delete(ip);
    this.kayit.set(ip, k);
    if (this.kayit.size > 5000) {
      const ilk = this.kayit.keys().next().value;
      if (ilk !== undefined) this.kayit.delete(ilk);
    }
  }
}

/** Bağlantı yerel mi (aynı konteynerdeki panel 127.0.0.1 üzerinden gelir) */
export function yerelAdres(adres: string | null | undefined): boolean {
  const a = (adres ?? "").replace(/^::ffff:/, "");
  return a === "127.0.0.1" || a === "::1";
}
