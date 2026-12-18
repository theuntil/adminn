/**
 * İÇ KÖPRÜ (30m) — yalnız 127.0.0.1, yönetim konteynerinin içinden.
 *
 *   /posta/v1/<işlem>   panel → web postası (PostaKoprusu; üç kilit)        x-kb-kopru: panel sırrı
 *   /depo/v1/<işlem>    panel → depolama: imzalı yükleme, silme, sınama     x-kb-kopru: panel sırrı
 *   /ic/v1/<işlem>      kimlik API'si → web sitesinin ayar paketi, taşıma    x-kb-kopru: kimlik sırrı
 *   /guvenlik/v1/<işlem> panel → tarayıcının CSP ihlal raporu (32 · G-01)  x-kb-kopru: panel sırrı
 *
 * ┌─ NEDEN BURADA ⚠️ ─────────────────────────────────────────────────┐
 * │ Depolama anahtarları kasada; kasayı yalnız bot çözüyor. Panel R2    │
 * │ anahtarını GÖRMÜYOR (eskiden ortamında S3_* vardı): imzayı bot      │
 * │ üretiyor, panel yalnız imzalı adresi alıyor. Yetki kararı (kim,     │
 * │ hangi öneke, ne kadar) panelde; köprü yine de anahtar biçimini,     │
 * │ türü ve boyutu ayrıca denetliyor (panelde bir açık olsa bile kova   │
 * │ başka yollara yazılmasın).                                         │
 * │ Sırlar açılış başına süreç yöneticisinde üretiliyor; panel sırrı    │
 * │ kimlik uçlarını, kimlik sırrı depo uçlarını AÇMAZ.                  │
 * └────────────────────────────────────────────────────────────────────┘
 */
import { createHash, timingSafeEqual } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { log } from "../lib/logger.js";
import type { PostaKoprusu } from "../posta/kopru.js";

export interface DepoIslemleri {
  imzala(p: { key: string; contentType: string; bytes: number; disposition: "attachment" | null }): Promise<{ url: string; publicUrl: string; expiresIn: number }>;
  sil(key: string): Promise<void>;
  sina(): Promise<{ ok: boolean; ms: number; ipucu?: string }>;
  durum(): { hazir: boolean; kaynak: string; sorun: string | null; cdnBase: string; kova: string | null };
  /** yama 317: tarayıcı yüklemesi için kova CORS kuralı */
  corsOku(): Promise<{ ok: boolean; kaynaklar: string[]; ipucu?: string }>;
  corsYaz(kaynaklar: string[]): Promise<{ ok: boolean; kaynaklar: string[]; ipucu?: string }>;
  /** 35: tarayıcı yükleme izni sınaması (ön istek; anahtar yetkisi gerekmez). kaydet: nabız bu listeyi izler */
  corsSina(kaynaklar: string[], kaydet: boolean): Promise<{ ok: boolean; sonuclar: Array<{ kaynak: string; izinli: boolean }>; ipucu?: string }>;
}

/**
 * CORS kaynağı: yalnız şema + alan adı (+ bağlantı noktası). Sonda "/" ya da yol OLMAZ —
 * tarayıcı Origin başlığını öyle gönderir; "https://panel/" kuralı hiç eşleşmez.
 */
export function corsKaynagi(ham: unknown): string | null {
  if (typeof ham !== "string") return null;
  const t = ham.trim().replace(/\/+$/, "");
  if (t.length > 200 || !/^https?:\/\/[a-z0-9.-]+(:\d{1,5})?$/i.test(t)) return null;
  return t.toLowerCase();
}

export interface IcKopruSecenek {
  panelSirri: string;
  kimlikSirri: string;
  posta: PostaKoprusu | null;
  depo: DepoIslemleri;
  webPaketi: () => Promise<unknown>;
  webTasi: (g: Record<string, unknown>) => Promise<Record<string, string>>;
  /** 32 (G-01): panelin topladığı CSP ihlal raporları (servis yetkisiyle veritabanına) */
  cspRaporu?: (raporlar: CspRaporSatiri[]) => Promise<number>;
}

export interface CspRaporSatiri {
  yonerge: string | null;
  engellenen: string | null;
  belge: string | null;
  ornek: string | null;
  kip: "rapor" | "zorla";
}

/** Panelden gelen rapor listesini sıkı biçimde süzer (en çok 10; alanlar kısaltılır) */
export function cspRaporlariniSuz(ham: unknown): CspRaporSatiri[] {
  if (!Array.isArray(ham)) return [];
  const metin = (v: unknown, n: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null);
  return ham.slice(0, 10).filter((x) => x && typeof x === "object").map((x) => {
    const o = x as Record<string, unknown>;
    return {
      yonerge: metin(o.yonerge, 120), engellenen: metin(o.engellenen, 300), belge: metin(o.belge, 300),
      ornek: metin(o.ornek, 120), kip: o.kip === "rapor" ? "rapor" : "zorla",
    };
  });
}

const MB = 1024 * 1024;

/** Panelin kabul ettiği türler (kuzeybati-admin/src/lib/r2.ts TURLER) */
const TURLER = new Set([
  "image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "video/mp4",
  "application/pdf", "application/zip", "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain", "text/csv",
]);
const HABER_YOLU = /^news\/\d{4}\/\d{2}\/\d{2}\/[0-9a-f-]{36}\/[A-Za-z0-9._-]{1,80}$/;
/* 46: reklam görseli nötr "kg/" klasöründe (reklam engelleyiciler "reklam" geçen adresi engelliyordu); eski reklam/ silinebilir */
const ONEKLI = /^(kg|reklam|avatar|library|kapak|editor|mail|konu|varlik)\/([0-9a-f-]{36}\/)?[A-Za-z0-9._-]{1,120}$/;
const SILINEBILIR = /^(news|media|kg|reklam|avatar|library|kapak|editor|mail|konu|varlik)\/[A-Za-z0-9._/-]{1,250}$/;

/** Yükleme anahtarı panelin ürettiği biçimlerden biri mi */
export function yuklemeAnahtariGecerli(key: string): boolean {
  if (typeof key !== "string" || key.length > 300 || key.includes("..") || key.includes("//")) return false;
  return HABER_YOLU.test(key) || ONEKLI.test(key);
}

export function silmeAnahtariGecerli(key: string): boolean {
  if (typeof key !== "string" || key.length > 300 || key.includes("..") || key.includes("//") || key.endsWith("/")) return false;
  return SILINEBILIR.test(key);
}

class IstekHatasi extends Error {
  constructor(ileti: string, readonly durum = 400) { super(ileti); }
}

export class IcKopru {
  private sunucu: Server | null = null;
  private readonly panelOzet: Buffer;
  private readonly kimlikOzet: Buffer | null;
  istek = 0;

  constructor(private readonly s: IcKopruSecenek) {
    if (!s.panelSirri || s.panelSirri.length < 32) throw new Error("Köprü sırrı en az 32 karakter olmalı");
    this.panelOzet = createHash("sha256").update(s.panelSirri).digest();
    this.kimlikOzet = s.kimlikSirri && s.kimlikSirri.length >= 32 ? createHash("sha256").update(s.kimlikSirri).digest() : null;
  }

  baslat(port: number, host = "127.0.0.1"): Promise<void> {
    return new Promise((ok, red) => {
      const sv = createServer((req, res) => { void this.isle(req, res); });
      sv.requestTimeout = 150_000;
      sv.headersTimeout = 15_000;
      sv.keepAliveTimeout = 5_000;
      sv.once("error", red);
      sv.listen(port, host, () => { this.sunucu = sv; sv.off("error", red); ok(); });
    });
  }

  get adres(): { port: number } | null {
    const a = this.sunucu?.address();
    return a && typeof a === "object" ? { port: a.port } : null;
  }

  async durdur(): Promise<void> {
    const sv = this.sunucu;
    this.sunucu = null;
    if (sv) await new Promise<void>((ok) => sv.close(() => ok()));
  }

  private sirKimin(ham: unknown): "panel" | "kimlik" | null {
    if (typeof ham !== "string" || ham.length < 32 || ham.length > 200) return null;
    const o = createHash("sha256").update(ham).digest();
    if (timingSafeEqual(o, this.panelOzet)) return "panel";
    if (this.kimlikOzet && timingSafeEqual(o, this.kimlikOzet)) return "kimlik";
    return null;
  }

  private json(res: ServerResponse, durum: number, veri: unknown): void {
    if (res.headersSent) return;
    res.writeHead(durum, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
    res.end(JSON.stringify(veri));
  }

  private govdeOku(req: IncomingMessage, enCok: number): Promise<Record<string, unknown>> {
    return new Promise((ok, red) => {
      let boy = 0;
      const parcalar: Buffer[] = [];
      req.on("data", (p: Buffer) => {
        boy += p.length;
        if (boy > enCok) { red(new IstekHatasi("Gövde çok büyük", 413)); req.destroy(); return; }
        parcalar.push(p);
      });
      req.on("end", () => {
        try {
          const j = JSON.parse(Buffer.concat(parcalar).toString("utf8") || "{}") as unknown;
          ok(j && typeof j === "object" && !Array.isArray(j) ? (j as Record<string, unknown>) : {});
        } catch { red(new IstekHatasi("JSON değil")); }
      });
      req.on("error", red);
    });
  }

  async isle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    this.istek++;
    const yol = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
    /* web postası: kendi kilitleriyle (oturum + bilet) */
    if (yol.startsWith("/posta/v1/")) {
      if (!this.s.posta) return this.json(res, 503, { error: "Web postası kapalı", kod: "kapali" });
      return this.s.posta.isle(req, res);
    }
    try {
      if (req.method !== "POST") throw new IstekHatasi("Yalnız POST", 405);
      const kim = this.sirKimin(req.headers["x-kb-kopru"]);
      const m = /^\/(depo|ic|guvenlik)\/v1\/([a-z_-]{2,30})$/.exec(yol);
      if (!m) throw new IstekHatasi("Bilinmeyen işlem", 404);
      if ((m[1] === "depo" || m[1] === "guvenlik") && kim !== "panel") throw new IstekHatasi("Köprü erişimi reddedildi", 401);
      if (m[1] === "ic" && kim !== "kimlik") throw new IstekHatasi("Köprü erişimi reddedildi", 401);
      const g = await this.govdeOku(req, 64 * 1024);
      const islem = m[2];

      if (m[1] === "depo") {
        if (islem === "durum") return this.json(res, 200, this.s.depo.durum());
        if (islem === "sina") return this.json(res, 200, await this.s.depo.sina());
        if (islem === "imzala") {
          const key = String(g.key ?? "");
          const contentType = String(g.contentType ?? "");
          const bytes = Number(g.bytes);
          if (!yuklemeAnahtariGecerli(key)) throw new IstekHatasi("Geçersiz yükleme yolu");
          if (!TURLER.has(contentType)) throw new IstekHatasi("Desteklenmeyen dosya türü");
          if (!Number.isFinite(bytes) || bytes <= 0 || bytes > 200 * MB) throw new IstekHatasi("Dosya boyutu geçersiz");
          if (contentType === "video/mp4" && !/^(news|editor)\//.test(key)) throw new IstekHatasi("Video yalnız haber medyasında");
          if (!contentType.startsWith("image/") && contentType !== "video/mp4" && !key.startsWith("mail/")) {
            throw new IstekHatasi("Bu tür yalnız posta ekinde");
          }
          const d = this.s.depo.durum();
          if (!d.hazir) throw new IstekHatasi(d.sorun ? `Depolama kullanılamıyor: ${d.sorun}` : "Depolama ayarlanmadı (Servisler › Altyapı › Depolama)", 503);
          const disposition = g.disposition === "attachment" ? "attachment" : null;
          return this.json(res, 200, await this.s.depo.imzala({ key, contentType, bytes, disposition }));
        }
        if (islem === "cors-oku") return this.json(res, 200, await this.s.depo.corsOku());
        if (islem === "cors-yaz" || islem === "cors-sina") {
          const ham = Array.isArray(g.kaynaklar) ? g.kaynaklar : [];
          const duz = ham.map(corsKaynagi);
          const kaynaklar = [...new Set(duz.filter((x): x is string => !!x))];
          if (!kaynaklar.length || kaynaklar.length > 20 || duz.some((x) => !x)) {
            throw new IstekHatasi("Geçersiz kaynak listesi (https://alan-adi biçiminde, en çok 20)");
          }
          const d = this.s.depo.durum();
          if (!d.hazir) throw new IstekHatasi(d.sorun ? `Depolama kullanılamıyor: ${d.sorun}` : "Depolama ayarlanmadı", 503);
          if (islem === "cors-sina") return this.json(res, 200, await this.s.depo.corsSina(kaynaklar, g.kaydet === true));
          return this.json(res, 200, await this.s.depo.corsYaz(kaynaklar));
        }
        if (islem === "sil") {
          const key = String(g.key ?? "");
          if (!silmeAnahtariGecerli(key)) throw new IstekHatasi("Geçersiz anahtar");
          await this.s.depo.sil(key);
          return this.json(res, 200, { ok: true });
        }
        throw new IstekHatasi("Bilinmeyen işlem", 404);
      }

      if (m[1] === "guvenlik") {
        if (islem === "csp-rapor") {
          const r = cspRaporlariniSuz(g.raporlar);
          const n = r.length && this.s.cspRaporu ? await this.s.cspRaporu(r) : 0;
          return this.json(res, 200, { ok: true, yazilan: n });
        }
        throw new IstekHatasi("Bilinmeyen işlem", 404);
      }

      if (islem === "web-paketi") return this.json(res, 200, await this.s.webPaketi());
      if (islem === "web-tasima") return this.json(res, 200, await this.s.webTasi(g));
      throw new IstekHatasi("Bilinmeyen işlem", 404);
    } catch (e) {
      if (e instanceof IstekHatasi) return this.json(res, e.durum, { error: e.message });
      const ad = (e as { name?: string })?.name ?? "";
      log.warn("İç köprü isteği başarısız", { yol, hata: ad || "?" });
      /* ⚠ ayrıntı (adres, anahtar) dönmüyor */
      return this.json(res, 502, { error: ad === "BotError" ? (e as Error).message : "İşlem tamamlanamadı" });
    }
  }
}
