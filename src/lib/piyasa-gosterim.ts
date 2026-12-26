/**
 * Sitede gösterilen piyasa değerleri (31) — Servisler › Piyasalar › Gösterim ve sağlayıcı ekleme sihirbazının
 * "Sitede ne görünsün?" adımı.
 *
 * site_settings.ticker_symbols: [{ key, label, source }] — kayan şerit, ana sayfadaki piyasa kartı ve kategori şeridi
 * bu listeden beslenir. Anahtarlar Yahoo biçiminde (eski kayıtlarla uyumlu):
 *   döviz USDTRY=X · parite EURUSD=X · maden GRAMALTIN · kripto BTC-USD (sitede TL değeri)
 * Çözüm kuralları web sitesindekiyle AYNI (kuzeybati-web/src/lib/piyasa/sembol.ts): karşılığı olmayan anahtar
 * (BIST endeksi, vadeli emtia) sitede görünmez; panel bunu satırda söyler.
 *
 * Seçenekler önce sağlayıcının son verisinden (piyasa_anlik), veri yoksa yaygın kodlardan. Değerler yalnız gerçek
 * veriden gösterilir; uydurma değer yok.
 */

export type PiyasaTuru = "doviz" | "parite" | "maden" | "kripto";
/** 36: MarketCore'dan seçilenlerde `source: "marketcore"`, `key` sağlayıcının sembolü, `sinif` varlık sınıfı */
export interface TickerSembolu { key: string; label: string; source: string; sinif?: string }

export type Cozum =
  | { tur: "doviz" | "maden" | "kripto"; kod: string }
  | { tur: "parite"; kod: string; karsi: string }
  | { tur: "yok"; kod: string };

const MADEN_ESLESME: Record<string, string> = {
  GRAMALTIN: "altin", ALTIN: "altin", XAU: "altin", "GC=F": "altin", "XAUUSD=X": "altin", GUMUS: "gumus", XAG: "gumus", "SI=F": "gumus",
  "XAGUSD=X": "gumus", PLATIN: "platin", "PL=F": "platin", PALADYUM: "paladyum", "PA=F": "paladyum",
};
const DESTEKSIZ = /^(XU\d+|BIST|XU100\.IS|BZ=F|CL=F|NG=F|\^)/i;
const KRIPTO = /^(BTC|ETH|XRP|SOL|ADA|DOGE|AVAX|TRX|DOT|MATIC|LTC|SHIB|PEPE|BNB|LINK|ATOM|UNI|XLM|ETC|FIL|NEAR)$/;

/** Web sitesinin çözümüyle aynı */
export function sembolCoz(key: string): Cozum {
  const ham = (key ?? "").trim();
  if (!ham) return { tur: "yok", kod: "" };
  const k = ham.toUpperCase();
  if (DESTEKSIZ.test(k)) return { tur: "yok", kod: k };
  if (MADEN_ESLESME[k]) return { tur: "maden", kod: MADEN_ESLESME[k]! };
  const kripto = k.match(/^([A-Z]{2,6})[-/]?(USD|USDT|TRY)$/);
  const sade = kripto ? kripto[1]! : k;
  if (KRIPTO.test(sade)) return { tur: "kripto", kod: sade };
  const doviz = k.replace(/=X$/, "").replace(/[-/]/g, "").replace(/TRY$/, "");
  if (/^[A-Z]{3}$/.test(doviz)) return { tur: "doviz", kod: doviz };
  const p = /^([A-Z]{3})([A-Z]{3})$/.exec(k.replace(/=X$/, "").replace(/[-/]/g, ""));
  if (p && p[1] !== p[2]) return { tur: "parite", kod: p[1]!, karsi: p[2]! };
  return { tur: "yok", kod: k };
}

/** Aynı varlığı gösteren anahtarlar (USD, USDTRY=X, USD/TRY) tek kimlikte buluşur */
export function sembolKimligi(key: string): string {
  const c = sembolCoz(key);
  return c.tur === "parite" ? `parite:${c.kod}${c.karsi}` : `${c.tur}:${c.kod}`;
}

/* ── katalog (sağlayıcı verisi yokken yaygın kodlar; veri gelince ondan) ── */
export const DOVIZ_ADLARI: Record<string, string> = {
  USD: "Amerikan doları", EUR: "Euro", GBP: "İngiliz sterlini", CHF: "İsviçre frangı", JPY: "Japon yeni", CAD: "Kanada doları",
  AUD: "Avustralya doları", SAR: "Suudi riyali", AED: "BAE dirhemi", QAR: "Katar riyali", KWD: "Kuveyt dinarı", RUB: "Rus rublesi",
  CNY: "Çin yuanı", AZN: "Azerbaycan manatı", DKK: "Danimarka kronu", SEK: "İsveç kronu", NOK: "Norveç kronu", BGN: "Bulgar levası",
  RON: "Rumen leyi", KRW: "Güney Kore wonu", PKR: "Pakistan rupisi", IRR: "İran riyali",
};
/** Şeritte kısa ad (Türk haber sitelerindeki alışkanlık); öbürleri kodla */
const DOVIZ_KISA: Record<string, string> = { USD: "Dolar", EUR: "Euro", GBP: "Sterlin", CHF: "Frank", JPY: "Yen" };
export const PARITELER: ReadonlyArray<readonly [string, string]> = [
  ["EUR", "USD"], ["GBP", "USD"], ["USD", "JPY"], ["USD", "CHF"], ["USD", "CAD"], ["AUD", "USD"],
  ["EUR", "GBP"], ["EUR", "CHF"], ["EUR", "JPY"], ["GBP", "JPY"], ["USD", "CNY"], ["USD", "RUB"],
];
export const MADENLER: ReadonlyArray<readonly [string, string, string]> = [
  ["GRAMALTIN", "altin", "Gram altın"], ["GUMUS", "gumus", "Gümüş"], ["PLATIN", "platin", "Platin"], ["PALADYUM", "paladyum", "Paladyum"],
];
export const KRIPTO_ADLARI: Record<string, string> = {
  BTC: "Bitcoin", ETH: "Ethereum", XRP: "XRP", SOL: "Solana", BNB: "BNB", ADA: "Cardano", DOGE: "Dogecoin", AVAX: "Avalanche",
  TRX: "TRON", DOT: "Polkadot", LTC: "Litecoin", LINK: "Chainlink", MATIC: "Polygon", SHIB: "Shiba Inu", ATOM: "Cosmos",
  XLM: "Stellar", UNI: "Uniswap", ETC: "Ethereum Classic", FIL: "Filecoin", NEAR: "NEAR", PEPE: "Pepe",
};

export interface KatalogOgesi { key: string; tur: PiyasaTuru; kod: string; ad: string; etiket: string; source: string }

/* ── sağlayıcının son verisi (piyasa_anlik) ── */
export interface AnlikSatir { tur: string; veri: unknown }
export interface PiyasaVerisi {
  kurlar: Map<string, { tl: number; pct: number; ad?: string }>;
  madenler: Map<string, { tl: number; pct: number }>;
  kripto: Map<string, { tl: number; pct: number; ad?: string }>;
  tarih: string | null;
}

const sayi = (x: unknown): number | null => (typeof x === "number" && Number.isFinite(x) ? x : null);
const dizi = (x: unknown): unknown[] => {
  if (Array.isArray(x)) return x;
  const d = (x as { data?: unknown } | null)?.data;
  return Array.isArray(d) ? d : [];
};

/** TCMB kurunun 1 biriminin TL karşılığı (JPY 100 birim üzerinden yayınlanır) — web'in birimTl'iyle aynı */
function birimTl(k: Record<string, unknown>): number | null {
  const bir = sayi(k.oneUnitTry);
  if (bir !== null) return bir;
  const satis = sayi(k.forexSelling);
  const birim = sayi(k.unit);
  return satis === null ? null : satis / (birim && birim > 0 ? birim : 1);
}

export function piyasaVerisiOku(satirlar: readonly AnlikSatir[]): PiyasaVerisi {
  const v: PiyasaVerisi = { kurlar: new Map(), madenler: new Map(), kripto: new Map(), tarih: null };
  for (const s of satirlar) {
    if (s.tur === "kurlar") {
      v.tarih = typeof (s.veri as { date?: unknown } | null)?.date === "string" ? String((s.veri as { date: string }).date) : v.tarih;
      for (const x of dizi(s.veri)) {
        const k = x as Record<string, unknown>;
        const kod = typeof k.code === "string" ? k.code.toUpperCase() : "";
        const tl = birimTl(k);
        if (/^[A-Z]{3}$/.test(kod) && tl !== null) {
          v.kurlar.set(kod, { tl, pct: sayi((k.change as { pct?: unknown } | null)?.pct) ?? 0, ...(typeof k.name === "string" && k.name ? { ad: k.name } : {}) });
        }
      }
    } else if (s.tur === "madenler") {
      for (const x of dizi(s.veri)) {
        const m = x as { id?: unknown; noData?: unknown; spot?: { tryPerGram?: unknown; changePct?: unknown } | null };
        const tl = sayi(m.spot?.tryPerGram);
        if (typeof m.id === "string" && !m.noData && tl !== null) v.madenler.set(m.id.toLowerCase(), { tl, pct: sayi(m.spot?.changePct) ?? 0 });
      }
    } else if (s.tur === "kripto") {
      for (const x of dizi(s.veri)) {
        const c = x as { symbol?: unknown; try?: unknown; changePct24h?: unknown; name?: unknown };
        const tl = sayi(c.try);
        if (typeof c.symbol === "string" && tl !== null) {
          v.kripto.set(c.symbol.toUpperCase(), { tl, pct: sayi(c.changePct24h) ?? 0, ...(typeof c.name === "string" && c.name ? { ad: c.name } : {}) });
        }
      }
    }
  }
  return v;
}

export const veriVarMi = (v: PiyasaVerisi | null) => !!v && (v.kurlar.size > 0 || v.madenler.size > 0 || v.kripto.size > 0);

/** Seçilebilecekler: sağlayıcı verisi varsa yalnız onda olanlar (veri olmayan sitede görünmez), yoksa yaygın kodlar */
export function katalog(v: PiyasaVerisi | null): Record<PiyasaTuru, KatalogOgesi[]> {
  const veri = veriVarMi(v);
  const dovizKodlari = veri && v!.kurlar.size ? [...v!.kurlar.keys()] : Object.keys(DOVIZ_ADLARI);
  const sirali = [...new Set([...Object.keys(DOVIZ_ADLARI).filter((k) => dovizKodlari.includes(k)), ...dovizKodlari.sort()])].filter((k) => k !== "TRY" && k !== "XDR");
  const doviz = sirali.map((kod) => ({
    key: `${kod}TRY=X`, tur: "doviz" as const, kod, ad: DOVIZ_ADLARI[kod] ?? v?.kurlar.get(kod)?.ad ?? kod, etiket: DOVIZ_KISA[kod] ?? kod, source: "yahoo",
  }));
  const varKur = (k: string) => !veri || !v!.kurlar.size || v!.kurlar.has(k);
  const parite = PARITELER.filter(([a, b]) => varKur(a) && varKur(b)).map(([a, b]) => ({
    key: `${a}${b}=X`, tur: "parite" as const, kod: `${a}${b}`, ad: `${DOVIZ_ADLARI[a] ?? a} / ${DOVIZ_ADLARI[b] ?? b}`, etiket: `${a}/${b}`, source: "yahoo",
  }));
  const maden = MADENLER.filter(([, id]) => !veri || !v!.madenler.size || v!.madenler.has(id)).map(([key, id, ad]) => ({
    key, tur: "maden" as const, kod: id, ad: "TL / gram", etiket: ad, source: "derived",
  }));
  const kriptoKodlari = Object.keys(KRIPTO_ADLARI).filter((k) => !veri || !v!.kripto.size || v!.kripto.has(k));
  const kripto = kriptoKodlari.map((kod) => ({
    key: `${kod}-USD`, tur: "kripto" as const, kod, ad: KRIPTO_ADLARI[kod] ?? kod, etiket: kod, source: "yahoo",
  }));
  return { doviz, parite, maden, kripto };
}

/** Bir sembolün güncel değeri (yalnız gerçek veriden; yoksa null) */
export function guncelDeger(key: string, v: PiyasaVerisi | null): { deger: number; pct: number } | null {
  if (!v) return null;
  const c = sembolCoz(key);
  if (c.tur === "doviz") { const k = v.kurlar.get(c.kod); return k ? { deger: k.tl, pct: k.pct } : null; }
  if (c.tur === "maden") { const m = v.madenler.get(c.kod); return m ? { deger: m.tl, pct: m.pct } : null; }
  if (c.tur === "kripto") { const k = v.kripto.get(c.kod); return k ? { deger: k.tl, pct: k.pct } : null; }
  if (c.tur === "parite") {
    const a = c.kod === "TRY" ? { tl: 1, pct: 0 } : v.kurlar.get(c.kod);
    const b = c.karsi === "TRY" ? { tl: 1, pct: 0 } : v.kurlar.get(c.karsi);
    if (!a || !b || !(a.tl > 0) || !(b.tl > 0)) return null;
    return { deger: a.tl / b.tl, pct: ((1 + a.pct / 100) / (1 + b.pct / 100) - 1) * 100 };
  }
  return null;
}

/** Sitedeki gibi basamak (web: fiyatBasamak): ≥1000 tam, ≥10 iki, 0,01–10 dört, mikro fiyatlar altı–sekiz */
export function degerYazisi(n: number): string {
  const m = Math.abs(n);
  const b = m === 0 ? 2 : m >= 1000 ? 0 : m >= 10 ? 2 : m >= 0.01 ? 4 : m >= 0.0001 ? 6 : 8;
  return n.toLocaleString("tr-TR", { minimumFractionDigits: b, maximumFractionDigits: b });
}

/*
 * 64: 24 sınırı kalktı — teknik bir zorunluluk değildi (işçi seçilenlerin fiyatını 200'lük isteklerle alır;
 * veritabanında sınır yok). 500 yalnız aşırıyı önleyen tavan. Şerit, ana sayfa şeridi ve ekonomi sayfasının
 * kısa listesi yalnız ilk değerleri gösterir (sitede SERIT_EN_FAZLA ve kendi sınırları); Piyasalar sayfası hepsini.
 */
export const EN_FAZLA_SEMBOL = 500;
/** Kayan şeritte akan değer sayısı (site: components/site/TickerBar.tsx ile aynı) */
export const SERIT_EN_FAZLA = 40;
export const TUR_ADI: Record<PiyasaTuru, string> = { doviz: "Döviz", parite: "Parite", maden: "Altın ve madenler", kripto: "Kripto" };

/** Kayıtlı listeyi okur: bozuk satırlar atılır, aynı varlık ikinci kez eklenmez */
export function sembolleriOku(x: unknown): TickerSembolu[] {
  const l: TickerSembolu[] = [];
  const gorulen = new Set<string>();
  for (const s of Array.isArray(x) ? x : []) {
    const o = s as { key?: unknown; label?: unknown; source?: unknown } | null;
    const key = typeof o?.key === "string" ? o.key.trim() : "";
    if (!key || key.length > 40) continue;
    const mc = (o as { source?: unknown } | null)?.source === "marketcore";
    const kimlik = mc ? `mc:${key.toUpperCase()}` : sembolCoz(key).tur === "yok" ? `yok:${key.toUpperCase()}` : sembolKimligi(key);
    if (gorulen.has(kimlik)) continue;
    gorulen.add(kimlik);
    const sinif = (o as { sinif?: unknown } | null)?.sinif;
    l.push({
      key, label: typeof o?.label === "string" && o.label.trim() ? o.label.trim().slice(0, 24) : key, source: typeof o?.source === "string" ? o.source : "yahoo",
      ...(mc && typeof sinif === "string" && /^[a-z0-9_-]{2,30}$/.test(sinif) ? { sinif } : {}),
    });
  }
  return l;
}

/** Kaydetmeden önce denetim: boş etiket, çok uzun etiket, sınırı aşan liste */
export function sembolHatasi(l: readonly TickerSembolu[]): string | null {
  if (l.length > EN_FAZLA_SEMBOL) return `En çok ${EN_FAZLA_SEMBOL} değer gösterilebilir`;
  if (l.some((s) => !s.label.trim())) return "Her değerin bir adı olmalı";
  if (l.some((s) => s.label.trim().length > 24)) return "Ad en çok 24 karakter olabilir";
  return null;
}

/** Şerit hızı (bir turun süresi; kısa = hızlı) — site_settings.chk_ss_speed 5–300 sn */
export const SERIT_HIZLARI = [{ sn: 80, ad: "Yavaş" }, { sn: 50, ad: "Normal" }, { sn: 30, ad: "Hızlı" }] as const;
export const SERIT_SINIR = [5, 300] as const;

/* ── 36: MarketCore'un kendi listesi (piyasa_anlik 'katalog') ve seçilenlerin fiyatı ('teklif') ── */
export interface McSinif { tur: string; ad: string; adet: number }
export interface McSembol { sembol: string; ad: string; kisa: string; sinif: string; logo: string | null }
export interface McKatalog { siniflar: McSinif[]; semboller: McSembol[] }

export function mcKatalogOku(satirlar: readonly AnlikSatir[]): McKatalog | null {
  const r = satirlar.find((s) => s.tur === "katalog");
  const v = (r?.veri ?? null) as { siniflar?: unknown; data?: unknown } | null;
  if (!v || !Array.isArray(v.data) || !v.data.length) return null;
  const semboller: McSembol[] = [];
  for (const x of v.data) {
    const o = (x ?? {}) as Record<string, unknown>;
    const s = typeof o.s === "string" ? o.s : "";
    if (!/^[A-Z0-9._:-]{2,20}$/.test(s)) continue;
    const logo = typeof o.l === "string" && /^https:\/\//.test(o.l) ? o.l : null;
    semboller.push({ sembol: s, ad: typeof o.n === "string" ? o.n : s, kisa: typeof o.k === "string" && o.k ? o.k : s, sinif: typeof o.t === "string" ? o.t : "diger", logo });
  }
  const siniflar: McSinif[] = (Array.isArray(v.siniflar) ? v.siniflar : []).flatMap((x) => {
    const o = (x ?? {}) as Record<string, unknown>;
    return typeof o.tur === "string" && o.tur ? [{ tur: o.tur, ad: typeof o.ad === "string" && o.ad ? o.ad : o.tur, adet: Number(o.adet) || 0 }] : [];
  });
  /* yalnız sembolü olan sınıflar, katalogdaki sırayla */
  const dolu = new Set(semboller.map((s) => s.sinif));
  const sirali = siniflar.filter((c) => dolu.has(c.tur));
  for (const tur of dolu) if (!sirali.some((c) => c.tur === tur)) sirali.push({ tur, ad: tur, adet: semboller.filter((s) => s.sinif === tur).length });
  return semboller.length ? { siniflar: sirali, semboller } : null;
}

export function mcTeklifOku(satirlar: readonly AnlikSatir[]): Map<string, { deger: number; pct: number }> {
  const m = new Map<string, { deger: number; pct: number }>();
  const r = satirlar.find((s) => s.tur === "teklif");
  for (const x of dizi(r?.veri)) {
    const o = (x ?? {}) as Record<string, unknown>;
    const fiyat = sayi(o.price);
    if (typeof o.symbol === "string" && fiyat !== null) m.set(o.symbol.toUpperCase(), { deger: fiyat, pct: sayi(o.changePercent) ?? 0 });
  }
  return m;
}

/** Sınıf seçimi: kayıtlı liste yoksa katalogdaki bütün sınıflar */
export function gorunenSiniflar(k: McKatalog, kayitli: readonly string[] | null): string[] {
  const hepsi = k.siniflar.map((c) => c.tur);
  return kayitli && kayitli.length ? hepsi.filter((x) => kayitli.includes(x)) : hepsi;
}
