/**
 * RSS / Atom sağlayıcısı (yama 278).
 *
 * ┌─ DAVRANIŞ ───────────────────────────────────────────────────┐
 * │ • RSS 2.0, RSS 1.0 (RDF) ve Atom okunuyor.                    │
 * │ • Koşullu istek (ETag / Last-Modified): akış değişmediyse 304 │
 * │   geliyor, hiç ayrıştırma yok.                                 │
 * │ • Haber kodu: "<sağlayıcı>:<guid ya da bağlantının özeti>" —   │
 * │   aynı haber ikinci kez girmiyor, başka akışla çakışmıyor.     │
 * │ • Öntanım: haber ONAY KUYRUĞUNA düşüyor (yayinla=false).        │
 * │   Üçüncü taraf içerik editör görmeden yayına girmesin.         │
 * │ • Atıf: panelde seçilen kaynak (sources) adıyla.               │
 * │ • Görseller: enclosure, media:content, media:thumbnail ve      │
 * │   metindeki ilk <img>. Yalnız akışın kendi alan adı ve panelde │
 * │   yazılan medya alanlarından (SSRF koruması, guvenli-adres).   │
 * │ ⚠ Yalnız yayın hakkınız olan akışları ekleyin.                 │
 * └──────────────────────────────────────────────────────────────┘
 */
import { createHash } from "node:crypto";
import { XMLParser } from "fast-xml-parser";
import { BotError, classifyHttp } from "../../lib/errors.js";
import { RateLimiter, withRetry } from "../../lib/rate-limit.js";
import { clampFuture } from "../../lib/dates.js";
import { contentHash, decodeEntities, normalizeWhitespace, stripTags } from "../../lib/text.js";
import type { BodyBlock, ParseResult, ParsedItem, ParsedMedia } from "../../parser/types.js";
import { alanIzinli, guvenliAdres, kokAlan } from "../guvenli-adres.js";
import { guvenliIstek } from "../guvenli-baglanti.js";
import { ayarMantik, ayarMetin, ayarSayi, metinOku, zamanliFetch } from "../http.js";
import type {
  HaberGetirBaglami, HaberGetirSonucu, HaberSaglayici, MedyaIstekAyari, SaglayiciKaydi, SinamaSonucu,
} from "../tipler.js";
import { BOT_TANITICI } from "../../config/tanitici.js";

const EN_FAZLA_BAYT = 8 * 1024 * 1024;
const DIZI = new Set(["item", "entry", "category", "link", "enclosure", "content", "thumbnail", "group"]);
const ayristirici = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  removeNSPrefix: true,
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true,
  isArray: (ad) => DIZI.has(ad),
  processEntities: true,
  htmlEntities: true,
  cdataPropName: "#cdata",
});

type Dugum = Record<string, unknown>;

function metin(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)) return metin(v[0]);
  if (typeof v === "object") {
    const o = v as Dugum;
    if ("#cdata" in o) return metin(o["#cdata"]);
    if ("#text" in o) return metin(o["#text"]);
  }
  return "";
}

function dizi<T = Dugum>(v: unknown): T[] {
  if (v == null) return [];
  return (Array.isArray(v) ? v : [v]) as T[];
}

/* Satır içi etiketler boşluksuz silinir ("açıldı</i>." → "açıldı."), ötekiler boşlukla */
const SATIR_ICI = /<\/?(?:b|i|em|strong|span|a|u|s|small|sup|sub|mark|abbr|cite|q|font|time)\b[^>]*>/gi;

/* HTML → düz metin (etiket önce, varlık BİR KEZ) */
export function htmlMetin(html: string): string {
  return normalizeWhitespace(decodeEntities(stripTags(html.replace(/<br\s*\/?>/gi, "\n").replace(SATIR_ICI, ""))));
}

function htmlParagraflar(html: string): string[] {
  if (!/<[a-z][\s\S]*>/i.test(html)) {
    return decodeEntities(html).split(/\n{2,}/).map((x) => normalizeWhitespace(x)).filter(Boolean);
  }
  const bloklar = html
    .replace(/<(script|style|iframe|noscript)[\s\S]*?<\/\1>/gi, " ")
    .split(/<\/(?:p|div|h[1-6]|li|blockquote)>|<br\s*\/?>\s*<br\s*\/?>/i)
    .map(htmlMetin)
    .filter((x) => x.length > 1);
  return bloklar.length ? bloklar : [htmlMetin(html)].filter(Boolean);
}

function tarih(ham: string): Date | null {
  const t = ham.trim();
  if (!t) return null;
  const d = new Date(t);
  return Number.isFinite(d.getTime()) ? clampFuture(d) : null;
}

export interface RssAyar {
  saglayiciId: string;
  enFazla: number;
  kategori: string | null;
  sehir: string | null;
  izinliKokler: string[];
}

export interface RssAyristirma {
  sonuc: ParseResult;
  baslik: string | null;
}

/** Ham akış → normalize haberler (ağsız; sınav burayı kullanıyor) */
export function rssCoz(xml: string, a: RssAyar): RssAyristirma {
  let kok: Dugum;
  try {
    kok = ayristirici.parse(xml) as Dugum;
  } catch (e) {
    throw new BotError(`Akış okunamadı: ${(e as Error).message.slice(0, 120)}`, {
      kind: "feed_parse", retryable: false, code: "RSS_BOZUK",
    });
  }
  const rss = kok.rss as Dugum | undefined;
  const kanal = (rss?.channel ?? (kok.RDF as Dugum | undefined)?.channel) as Dugum | undefined;
  const atom = kok.feed as Dugum | undefined;
  const ogeler: Dugum[] = rss ? dizi<Dugum>(kanal?.item)
    : kok.RDF ? dizi<Dugum>((kok.RDF as Dugum).item)
      : atom ? dizi<Dugum>(atom.entry) : [];
  if (!rss && !kok.RDF && !atom) {
    throw new BotError("Bu bir RSS/Atom akışı değil", { kind: "feed_parse", retryable: false, code: "RSS_DEGIL" });
  }
  const kanalBasligi = normalizeWhitespace(metin(kanal?.title ?? atom?.title)) || null;

  const items: ParsedItem[] = [];
  const errors: ParseResult["errors"] = [];
  ogeler.forEach((o, index) => {
    try {
      const baslik = htmlMetin(metin(o.title));
      const baglanti = (() => {
        if (typeof o.link === "string") return o.link.trim();
        for (const l of dizi<Dugum | string>(o.link)) {
          if (typeof l === "string") return l.trim();
          const rel = String((l as Dugum)["@_rel"] ?? "alternate");
          if (rel === "alternate" && (l as Dugum)["@_href"]) return String((l as Dugum)["@_href"]);
        }
        return "";
      })();
      const guid = metin(o.guid) || metin(o.id) || baglanti;
      if (!baslik || !guid) {
        errors.push({ index, haberKodu: null, message: "Başlık ya da kimlik yok", raw: null });
        return;
      }
      const ozetHam = metin(o.description) || metin(o.summary);
      const icerikHam = metin(o.encoded) || metin(dizi(o.content)[0]);
      const paragraf = htmlParagraflar(icerikHam || ozetHam);
      const ozet = htmlMetin(ozetHam) || null;
      const zaman = tarih(metin(o.pubDate) || metin(o.published) || metin(o.updated) || metin(o.date));

      const kategori = a.kategori
        ?? (normalizeWhitespace(metin(dizi(o.category)[0]) || String((dizi<Dugum>(o.category)[0] ?? {})["@_term"] ?? "")) || null);

      /* görseller */
      const adaylar: string[] = [];
      for (const e of dizi<Dugum>(o.enclosure)) {
        if (/^image\//i.test(String(e["@_type"] ?? "image/")) && e["@_url"]) adaylar.push(String(e["@_url"]));
      }
      const medyaDugumleri = [...dizi<Dugum>(o.content), ...dizi<Dugum>(o.group).flatMap((g) => dizi<Dugum>(g.content))];
      for (const m of medyaDugumleri) {
        const tur = String(m["@_medium"] ?? m["@_type"] ?? "");
        if (m["@_url"] && (/image/i.test(tur) || tur === "")) adaylar.push(String(m["@_url"]));
      }
      for (const t of dizi<Dugum>(o.thumbnail)) if (t["@_url"]) adaylar.push(String(t["@_url"]));
      for (const img of `${icerikHam} ${ozetHam}`.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
        adaylar.push(decodeEntities(img[1]));
      }

      const medya: ParsedMedia[] = [];
      const gorulen = new Set<string>();
      for (const ham of adaylar) {
        let u: URL;
        try { u = new URL(ham, baglanti || undefined); } catch { continue; }
        if (u.protocol !== "https:" && u.protocol !== "http:") continue;
        if (!alanIzinli(u.hostname, a.izinliKokler)) continue;
        const adres = u.toString();
        if (gorulen.has(adres)) continue;
        gorulen.add(adres);
        medya.push({
          externalKey: `${a.saglayiciId}:${createHash("sha1").update(adres).digest("hex").slice(0, 16)}`,
          type: "image", url: adres, sourceBytes: 1, caption: null, order: medya.length,
          durationSec: null, posterUrl: null,
        });
        if (medya.length >= 3) break;
      }

      const haberKodu = `${a.saglayiciId}:${createHash("sha1").update(guid).digest("hex").slice(0, 16)}`;
      const govde: BodyBlock[] = paragraf.map((text) => ({ type: "paragraph", text }));
      const govdeMetni = paragraf.join("\n\n");
      const title = baslik.slice(0, 300);
      const kisaOzet = ozet ? ozet.slice(0, 2000) : null;
      items.push({
        haberKodu, title, summary: kisaOzet, body: govde, bodyText: govdeMetni,
        kategori, ustKategori: null, sehir: a.sehir, sonDakika: false,
        publishedAt: zaman, updatedAt: zaman, photoAddedAt: null, media: medya,
        contentHash: contentHash({
          title, summary: kisaOzet, bodyText: govdeMetni, kategori, ustKategori: null,
          sehir: a.sehir, sonDakika: false,
        }),
        raw: { kaynak: "rss", saglayici: a.saglayiciId, guid: guid.slice(0, 500), link: baglanti.slice(0, 1000) },
      });
    } catch (e) {
      errors.push({ index, haberKodu: null, message: (e as Error).message, raw: null });
    }
  });

  items.sort((x, y) => (y.publishedAt?.getTime() ?? 0) - (x.publishedAt?.getTime() ?? 0));
  return {
    sonuc: { items: items.slice(0, a.enFazla), errors, channelTitle: kanalBasligi, totalSeen: ogeler.length },
    baslik: kanalBasligi,
  };
}

export class RssSaglayici implements HaberSaglayici {
  readonly giris;
  readonly aralikSn: number;

  constructor(
    readonly kayit: SaglayiciKaydi,
    private readonly kisici: RateLimiter,
    private readonly fetchFn: typeof fetch = globalThis.fetch,
  ) {
    this.giris = {
      tur: "genel" as const,
      kaynak: kayit.kaynakSlug ?? "",
      yayinla: ayarMantik(kayit.ayar.yayinla, false),
    };
    this.aralikSn = ayarSayi(kayit.ayar.aralik_sn, 300, 60, 86_400);
  }

  private get adres(): string { return ayarMetin(this.kayit.ayar.adres); }

  izinliKokler(): string[] {
    const kokler: string[] = [];
    try { kokler.push(kokAlan(new URL(this.adres).hostname)); } catch { /* eksik() söyler */ }
    for (const x of ayarMetin(this.kayit.ayar.medya_alanlari).split(/[\s,;]+/)) {
      if (/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(x)) kokler.push(x.toLowerCase());
    }
    return kokler;
  }

  eksik(): string | null {
    if (!this.adres) return "RSS adresi yok";
    if (!this.kayit.kaynakSlug) return "Kaynak seçilmemiş (sitede atıf için gerekli)";
    if (this.kayit.cozulemeyen.length > 0) return "Şifreli bilgi çözülemedi; panelden yeniden girin";
    return null;
  }

  private basliklar(): Record<string, string> {
    const b: Record<string, string> = {
      "User-Agent": BOT_TANITICI,
      Accept: "application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.8, */*;q=0.5",
    };
    const s = this.kayit.sirlar;
    if (s.kullanici && s.parola) {
      b.Authorization = "Basic " + Buffer.from(`${s.kullanici}:${s.parola}`, "utf8").toString("base64");
    }
    return b;
  }

  async cek(signal?: AbortSignal, kosullu = true): Promise<{ xml: string | null; etag: string | null; degisim: string | null }> {
    const u = await guvenliAdres(this.adres);
    await this.kisici.acquire(`rss:${u.hostname}`, 2000, signal);
    const h = this.basliklar();
    if (kosullu) {
      if (typeof this.kayit.durum.etag === "string") h["If-None-Match"] = this.kayit.durum.etag;
      if (typeof this.kayit.durum.son_degisim === "string") h["If-Modified-Since"] = this.kayit.durum.son_degisim;
    }
    return withRetry(async () => {
      /*
       * ⚠ YÖNLENDİRME ELLE: otomatik izlemede istek özel ağa GİTTİKTEN
       *   sonra fark ediliyordu. Her adımda adres denetleniyor; kimlik
       *   başlığı yalnız ilk alan adına gidiyor.
       */
      let adres = u;
      let res: Response | null = null;
      for (let adim = 0; adim <= 3; adim++) {
        const bas = adres.host === u.host ? h : { ...h, Authorization: "" };
        if (!bas.Authorization) delete bas.Authorization;
        /* 63: guvenliIstek — ad bağlantı anında da denetlenir (DNS yeniden bağlama) */
        res = await zamanliFetch(adres.toString(), guvenliIstek({ method: "GET", headers: bas, redirect: "manual" }),
          30_000, signal, "feed_fetch", this.fetchFn);
        if (res.status < 300 || res.status >= 400 || res.status === 304) break;
        const konum = res.headers.get("location");
        await res.body?.cancel().catch(() => {});
        if (!konum || adim === 3) {
          throw new BotError("Akış yönlendirmesi izlenemedi", { kind: "feed_fetch", retryable: false, code: "BAD_REDIRECT" });
        }
        adres = await guvenliAdres(new URL(konum, adres).toString());
      }
      if (!res) throw new BotError("Yanıt yok", { kind: "feed_fetch", retryable: true, code: "NO_RESPONSE" });
      if (res.status === 304) {
        await res.body?.cancel().catch(() => {});
        return { xml: null, etag: null, degisim: null };
      }
      if (!res.ok) {
        await res.body?.cancel().catch(() => {});
        throw classifyHttp(res.status, "feed_fetch");
      }
      const xml = await metinOku(res, EN_FAZLA_BAYT);
      return { xml, etag: res.headers.get("etag"), degisim: res.headers.get("last-modified") };
    }, { attempts: 2, baseMs: 2000, capMs: 10_000, signal });
  }

  private secenek(): RssAyar {
    return {
      saglayiciId: this.kayit.id,
      enFazla: ayarSayi(this.kayit.ayar.en_fazla, 30, 1, 100),
      kategori: ayarMetin(this.kayit.ayar.kategori) || null,
      sehir: ayarMetin(this.kayit.ayar.sehir) || null,
      izinliKokler: this.izinliKokler(),
    };
  }

  async getir(ctx: HaberGetirBaglami): Promise<HaberGetirSonucu> {
    const r = await this.cek(ctx.signal);
    if (r.xml === null) {
      return { sonuc: { items: [], errors: [], channelTitle: null, totalSeen: 0 } };
    }
    const { sonuc } = rssCoz(r.xml, this.secenek());
    const durum: Record<string, unknown> = {};
    if (r.etag) durum.etag = r.etag.slice(0, 200);
    if (r.degisim) durum.son_degisim = r.degisim.slice(0, 100);
    return { sonuc, durum: Object.keys(durum).length ? durum : undefined };
  }

  async sina(signal?: AbortSignal): Promise<SinamaSonucu> {
    const eksik = this.eksik();
    if (eksik) return { ok: false, ileti: eksik };
    try {
      const r = await this.cek(signal, false);
      const { sonuc, baslik } = rssCoz(r.xml ?? "", this.secenek());
      const gorselli = sonuc.items.filter((i) => i.media.length > 0).length;
      return {
        ok: sonuc.items.length > 0,
        ileti: sonuc.items.length > 0
          ? `Akış okundu: ${sonuc.totalSeen} öğe${baslik ? ` (${baslik})` : ""}`
          : "Akış okundu ama haber yok",
        ayrinti: {
          oge: sonuc.totalSeen, alinacak: sonuc.items.length, gorselli, hatali: sonuc.errors.length,
          ilkBaslik: sonuc.items[0]?.title ?? null, medyaAlanlari: this.izinliKokler(),
        },
      };
    } catch (e) {
      return { ok: false, ileti: e instanceof Error ? e.message : String(e) };
    }
  }

  /** Bu akışın izinli alanlarındaki medya: yalnız hız kısıcı (kimlik yok) */
  medyaIstegi(url: URL): MedyaIstekAyari | null {
    if (!alanIzinli(url.hostname, this.izinliKokler())) return null;
    return { basliklar: {}, kisiciAnahtari: `rss-medya:${url.hostname}`, aralikMs: 250, metinGecici: false };
  }
}
