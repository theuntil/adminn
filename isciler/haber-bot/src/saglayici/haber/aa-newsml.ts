/**
 * AA NewsML-G2 2.9 ayrıştırıcı (yama 278).
 *
 * ┌─ BELGEDEN (AA Abone API, bölüm 10) ──────────────────────────┐
 * │ newsMessage → itemSet → newsItem; metin contentSet/inlineXML │
 * │ içinde NITF. AA'nın birebir örneği yok: alan yolları iki      │
 * │ bağımsız istemcinin okuduğu yollardan. Bu yüzden ayrıştırıcı  │
 * │ HOŞGÖRÜLÜ: ad alanı önekleri atılıyor, newsItem tek ya da     │
 * │ dizi olabiliyor, alan eksikse haber yine işleniyor.           │
 * │   başlık   contentMeta/headline                               │
 * │   spot     nitf/body/body.head/abstract                        │
 * │   metin    nitf/body/body.content (<p> paragrafları)           │
 * │   zaman    itemMeta/versionCreated (yedek contentCreated)      │
 * │   kategori contentMeta/subject[@qcode^='AAcat:']/name[tr]      │
 * │   şehir    contentMeta/located[@type='cptype:city']/name[tr]   │
 * │   medya    itemMeta/link[@rel='irel:seeAlso']/@residref        │
 * │ ⚠ SAAT DİLİMİ: belge Z ekli (UTC) görmüş, eski kılavuz TR saati │
 * │   diyor. Damga Z ya da ±hh:mm taşıyorsa ona uyuluyor; yoksa    │
 * │   Türkiye saati (UTC+3) sayılıyor.                             │
 * │ ⚠ İPTAL: pubStatus "canceled" olan haber işlenmiyor.           │
 * └──────────────────────────────────────────────────────────────┘
 */
import { XMLParser } from "fast-xml-parser";
import { contentHash, decodeEntities, normalizeWhitespace, stripTags } from "../../lib/text.js";
import { clampFuture } from "../../lib/dates.js";
import type { BodyBlock, ParsedItem, ParsedMedia } from "../../parser/types.js";

export const AA_TABAN = "https://api.aa.com.tr/abone";

const DIZI = new Set(["newsItem", "subject", "located", "link", "name", "broader", "urgency"]);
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
  /* NITF gövdesini AYRI okuyoruz (karışık içerik); burada derinlik sınırı yeter */
  stopNodes: ["*.inlineXML"],
});

/* AAcat kodlarının Türkçe adı (name yoksa) */
const AACAT: Record<string, string> = {
  POL: "Politika", EKO: "Ekonomi", SPO: "Spor", SAG: "Sağlık",
  KUL: "Kültür-Sanat", DUN: "Dünya", TEK: "Bilim-Teknoloji", GEN: "Genel",
  GUN: "Gündem", YAS: "Yaşam", EGT: "Eğitim", CEV: "Çevre",
};

export interface NewsmlSecenek {
  id: string;
  fotograf: boolean;
  video: boolean;
  fotoBoyutu: string;
  videoBoyutu: string;
  /** AA önceliği bu kümedeyse son dakika (öntanım "1" = Flaş) */
  sonDakikaOncelikleri: Set<string>;
}

export type NewsmlSonuc =
  | { ok: true; item: ParsedItem }
  | { ok: false; sebep: "iptal" | "bos" | "bozuk"; ileti: string };

type Dugum = Record<string, unknown>;

function metin(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)) return metin(v[0]);
  if (typeof v === "object") {
    const o = v as Dugum;
    if ("#text" in o) return metin(o["#text"]);
  }
  return "";
}

function dizi<T = Dugum>(v: unknown): T[] {
  if (v == null) return [];
  return (Array.isArray(v) ? v : [v]) as T[];
}

/** xml:lang = tr olan ad; yoksa ilk ad */
function trAd(adlar: unknown): string {
  const liste = dizi<Dugum>(adlar);
  const tr = liste.find((n) => /^tr/i.test(String(n?.["@_lang"] ?? "")));
  /* ayrıştırıcı varlıkları zaten çözdü: yeniden çözme ("&amp;lt;" → "<" olmasın) */
  return normalizeWhitespace(metin(tr ?? liste[0]));
}

/** "2026-05-02T12:40:48Z" / "+03:00" / bölgesiz (TR saati) */
export function aaTarih(ham: string): Date | null {
  const t = ham.trim();
  if (!t) return null;
  const bolgeli = /([zZ]|[+-]\d{2}:?\d{2})$/.test(t);
  const d = new Date(bolgeli ? t : `${t.replace(" ", "T")}+03:00`);
  return Number.isFinite(d.getTime()) ? clampFuture(d) : null;
}

/** NITF parçasının ham XML'ini bul (ad alanı önekli olabilir) */
function hamParca(xml: string, ad: string): string | null {
  const kacis = ad.replace(/\./g, "\\.");
  const m = xml.match(new RegExp(`<(?:[\\w-]+:)?${kacis}\\b[^>]*>([\\s\\S]*?)</(?:[\\w-]+:)?${kacis}>`, "i"));
  return m ? m[1] : null;
}

/* Satır içi etiketler boşluksuz silinir; ötekiler boşlukla */
const SATIR_ICI = /<\/?(?:[\w-]+:)?(?:b|i|em|strong|span|a|u|s|small|sup|sub|mark|abbr|cite|q|font|tt)\b[^>]*>/gi;

/* Ham XML parçası: önce etiketler, sonra varlıklar — BİR KEZ */
function paragrafMetni(html: string): string {
  return normalizeWhitespace(decodeEntities(stripTags(html.replace(/<br\s*\/?>/gi, "\n").replace(SATIR_ICI, ""))));
}

function paragraflar(govdeHam: string): string[] {
  const p = [...govdeHam.matchAll(/<(?:[\w-]+:)?p\b[^>]*>([\s\S]*?)<\/(?:[\w-]+:)?p>/gi)]
    .map((m) => paragrafMetni(m[1]))
    .filter(Boolean);
  if (p.length > 0) return p;
  /* <p> yoksa: satır aralarından böl */
  return paragrafMetni(govdeHam).split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
}

export function newsmlCoz(xml: string, s: NewsmlSecenek): NewsmlSonuc {
  let kok: Dugum;
  try {
    kok = ayristirici.parse(xml) as Dugum;
  } catch (e) {
    return { ok: false, sebep: "bozuk", ileti: `XML okunamadı: ${(e as Error).message.slice(0, 120)}` };
  }
  const mesaj = (kok.newsMessage ?? null) as Dugum | null;
  const ogeler = mesaj
    ? dizi<Dugum>((mesaj.itemSet as Dugum | undefined)?.newsItem)
    : dizi<Dugum>(kok.newsItem);
  const oge = ogeler[0];
  if (!oge) return { ok: false, sebep: "bozuk", ileti: "newsItem yok" };

  const itemMeta = (oge.itemMeta ?? {}) as Dugum;
  const contentMeta = (oge.contentMeta ?? {}) as Dugum;

  const durum = metin((itemMeta.pubStatus as Dugum | undefined)?.["@_qcode"] ?? itemMeta.pubStatus);
  if (/canceled|cancelled|withheld/i.test(durum)) {
    return { ok: false, sebep: "iptal", ileti: `AA haberi iptal etmiş (${durum})` };
  }

  const baslik = normalizeWhitespace(metin(contentMeta.headline));
  const spot = (() => {
    const h = hamParca(xml, "abstract");
    return h ? paragrafMetni(h) : "";
  })();
  const govdeHam = hamParca(xml, "body.content") ?? "";
  const paragrafListesi = govdeHam ? paragraflar(govdeHam) : [];

  if (!baslik && paragrafListesi.length === 0) {
    return { ok: false, sebep: "bos", ileti: "Başlık da metin de yok" };
  }

  const zaman = aaTarih(metin(itemMeta.versionCreated))
    ?? aaTarih(metin(contentMeta.contentCreated))
    ?? aaTarih(metin(itemMeta.firstCreated));

  /* kategori: AAcat: önekli konu */
  let kategori: string | null = null;
  for (const konu of dizi<Dugum>(contentMeta.subject)) {
    const kod = String(konu["@_qcode"] ?? "");
    if (!/^AAcat:/i.test(kod)) continue;
    kategori = trAd(konu.name) || AACAT[kod.slice(6).toUpperCase()] || kod.slice(6);
    break;
  }

  /* şehir: cptype:city; ülke: aynı yerin broader'ı (30q — konum eşleştirmesi yurt dışı haberi ülkeye bağlar) */
  let sehir: string | null = null;
  let ulke: string | null = null;
  for (const yer of dizi<Dugum>(contentMeta.located)) {
    if (!/city/i.test(String(yer["@_type"] ?? ""))) continue;
    sehir = trAd(yer.name) || null;
    const ust = dizi<Dugum>(yer.broader).find((b) => !b?.["@_type"] || /country/i.test(String(b["@_type"])));
    ulke = ust ? trAd(ust.name) || null : null;
    break;
  }
  /* şehirsiz haber: yalnız ülke verilmiş olabilir (cptype:country) */
  if (!ulke) {
    const yer = dizi<Dugum>(contentMeta.located).find((y) => /country/i.test(String(y?.["@_type"] ?? "")));
    if (yer) ulke = trAd(yer.name) || null;
  }

  /* öncelik: urgency (1 = Flaş) */
  const oncelik = metin(dizi(contentMeta.urgency)[0]).trim();
  const sonDakika = oncelik !== "" && s.sonDakikaOncelikleri.has(oncelik);

  /* medya: seeAlso bağlantıları */
  const medya: ParsedMedia[] = [];
  const gorulen = new Set<string>();
  for (const bag of dizi<Dugum>(itemMeta.link)) {
    const rel = String(bag["@_rel"] ?? "");
    const ref = String(bag["@_residref"] ?? "").trim();
    if (!/seeAlso/i.test(rel) || !/^aa:[a-z]+:\d{8}:\d+$/i.test(ref) || gorulen.has(ref)) continue;
    gorulen.add(ref);
    const tur = ref.split(":")[1].toLowerCase();
    if ((tur === "picture" || tur === "graphic") && s.fotograf) {
      const boyut = tur === "graphic" ? "raster" : s.fotoBoyutu;
      medya.push({
        externalKey: ref, type: "image",
        url: `${AA_TABAN}/document/${ref}/${boyut}`,
        /* boyut bilinmiyor ama dosya hazır: 1 = "indirilebilir" */
        sourceBytes: 1, caption: null, order: medya.length,
        durationSec: null, posterUrl: null,
      });
    } else if (tur === "video" && s.video) {
      medya.push({
        externalKey: ref, type: "video",
        url: `${AA_TABAN}/document/${ref}/${s.videoBoyutu}`,
        sourceBytes: 1, caption: null, order: medya.length,
        durationSec: null, posterUrl: null,
      });
    }
  }

  const govde: BodyBlock[] = paragrafListesi.map((text) => ({ type: "paragraph", text }));
  const govdeMetni = paragrafListesi.join("\n\n");
  const ozet = spot || null;
  const title = (baslik || paragrafListesi[0] || "").slice(0, 300);

  const item: ParsedItem = {
    haberKodu: s.id,
    title,
    summary: ozet ? ozet.slice(0, 2000) : null,
    body: govde,
    bodyText: govdeMetni,
    kategori,
    ustKategori: null,
    sehir,
    ulke,
    sonDakika,
    publishedAt: zaman,
    updatedAt: zaman,
    photoAddedAt: null,
    media: medya,
    contentHash: contentHash({
      title, summary: ozet, bodyText: govdeMetni, kategori, ustKategori: null, sehir, sonDakika,
    }),
    /* Ham XML'in başı: ayrıştırıcı düzelirse yeniden işlenebilsin (boyut sınırlı) */
    raw: { kaynak: "aa", id: s.id, oncelik: oncelik || null, xml: xml.slice(0, 8000) },
  };
  return { ok: true, item };
}
