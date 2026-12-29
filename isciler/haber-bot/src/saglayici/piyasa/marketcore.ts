/**
 * MarketCore (kendi sunucunuzda) — MarketCore Belgeleri v1.1 (yama 278).
 *
 *   GET /v1/me                                  anahtarın projesi, yetkileri  → sınama
 *   GET /v1/rates?quote=TRY&assets=USD,EUR,…    kur tablosu (rate, changePct) → kurlar
 *   GET /v1/rates?quote=TRY&assets=GAU,XAU,…    kıymetli madenler             → madenler
 *   GET /v1/rates?quote=TRY|USD&assets=BTC,…    kripto TL ve USD              → kripto
 *   GET /v1/candles/{USDTRY}?resolution=1d&from=… günlük kapanışlar           → seri
 *   GET /v1/asset-classes + /v1/symbols          varlık sınıfları ve semboller → katalog (36)
 *   GET /v1/quotes?symbols=…                     panelde seçilenlerin fiyatı  → teklif (36)
 * Kimlik: `Authorization: Bearer mk_live_…` (gizli anahtar; asla tarayıcıya).
 * Yanıt: { data, meta }; zaman Unix ms. 429'da Retry-After.
 * Altın türleri (çeyrek, cumhuriyet…) MarketCore'da yok: o tür
 * Piyasalar'dan geliyor; ikisi de yoksa uygulama gram altından hesaplar.
 */
import type { RateLimiter } from "../../lib/rate-limit.js";
import { ayarMetin } from "../http.js";
import type { SaglayiciKaydi, SinamaSonucu } from "../tipler.js";
import { jsonGetir } from "./ortak.js";
import type {
  KatalogSembolu, KatalogVeri, KriptoVeri, KurlarVeri, MadenlerVeri, PiyasaSaglayici, PiyasaTur, TarihliNokta, TeklifSatiri,
} from "./tipler.js";
import { TROY_ONS_GRAM, istanbulGunu, sayi } from "./tipler.js";

export const MC_DOVIZ = [
  "USD", "EUR", "GBP", "CHF", "JPY", "SAR", "AUD", "CAD", "DKK", "SEK", "NOK",
  "KWD", "RUB", "CNY", "AZN", "BGN", "RON", "QAR", "AED", "IRR", "PKR",
];
export const MC_KRIPTO = ["BTC", "ETH", "XRP", "SOL", "BNB", "ADA", "DOGE", "AVAX", "TRX", "DOT", "LTC", "LINK"];
/* MarketCore varlık kodu → sitenin maden kimliği; GAU zaten TL/gram */
const MC_MADEN: Array<{ kod: string; id: string; ad: string; gram: boolean }> = [
  { kod: "GAU", id: "altin", ad: "Altın", gram: true },
  { kod: "XAG", id: "gumus", ad: "Gümüş", gram: false },
  { kod: "XPT", id: "platin", ad: "Platin", gram: false },
  { kod: "XPD", id: "paladyum", ad: "Paladyum", gram: false },
];

interface McOran { asset: string; name?: string; type?: string; rate?: number | null; changePct?: number | null; time?: number }

const ARALIK: Record<PiyasaTur, number> = {
  kurlar: 120, madenler: 120, kripto: 60, altinlar: 3600, seri: 6 * 3600, katalog: 6 * 3600, teklif: 60,
};

/** MarketCore varlık sınıflarının Türkçe adları (bilinmeyen sınıf kendi adıyla) */
export const SINIF_ADI: Record<string, string> = {
  forex: "Döviz", crypto: "Kripto", metal: "Madenler", bist: "Borsa İstanbul", stock: "Hisseler", index: "Endeksler",
  commodity: "Emtia", bond: "Tahvil", macro: "Makro", fund: "Fonlar", etf: "ETF",
};
const EN_COK_SEMBOL = 3000;
const metin = (x: unknown): string => (typeof x === "string" ? x.trim() : "");

export class MarketCoreSaglayici implements PiyasaSaglayici {
  readonly yetenekler = new Set<PiyasaTur>(["kurlar", "madenler", "kripto", "seri", "katalog", "teklif"]);

  constructor(
    readonly kayit: SaglayiciKaydi,
    private readonly kisici: RateLimiter,
    private readonly fetchFn: typeof fetch = globalThis.fetch,
  ) {}

  aralikSn(tur: PiyasaTur): number { return ARALIK[tur]; }

  private get taban(): string { return ayarMetin(this.kayit.ayar.adres); }

  eksik(): string | null {
    if (!this.taban) return "MarketCore API adresi girilmemiş (https://api.alanadiniz.com)";
    if (this.kayit.sirlar.api_anahtari) return null;
    if (this.kayit.cozulemeyen.length > 0) return "Şifreli anahtar çözülemedi; panelden yeniden girin";
    return "MarketCore gizli anahtarı (mk_live_…) girilmemiş";
  }

  private getir<T>(yol: string, signal?: AbortSignal): Promise<T | null> {
    return jsonGetir<T>({
      taban: this.taban, yol, signal, fetchFn: this.fetchFn,
      basliklar: { Authorization: `Bearer ${this.kayit.sirlar.api_anahtari}` },
      kisici: this.kisici, kisiciAnahtari: `piyasa:${this.kayit.id}`, aralikMs: 150,
    });
  }

  private async oranlar(quote: "TRY" | "USD", varliklar: string[], signal?: AbortSignal): Promise<McOran[]> {
    const q = new URLSearchParams({ quote, assets: varliklar.join(",") });
    const d = await this.getir<{ data?: McOran[] }>(`/v1/rates?${q}`, signal);
    return Array.isArray(d?.data) ? d!.data! : [];
  }

  async kurlar(signal?: AbortSignal): Promise<KurlarVeri | null> {
    const satirlar = (await this.oranlar("TRY", MC_DOVIZ, signal))
      .filter((r) => (r.type ?? "fiat") === "fiat" && sayi(r.rate) !== null);
    if (satirlar.length === 0) return null;
    const enYeni = Math.max(...satirlar.map((r) => Number(r.time) || 0));
    return {
      date: enYeni > 0 ? istanbulGunu(enYeni) : null,
      data: satirlar.map((r) => {
        const oran = sayi(r.rate)!;
        return {
          code: r.asset.toUpperCase(), name: r.name ?? null,
          forexBuying: oran, forexSelling: oran, banknoteBuying: null, banknoteSelling: null,
          unit: 1, oneUnitTry: oran, crossRateUsd: null,
          change: { pct: sayi(r.changePct), diff: null },
        };
      }),
    };
  }

  async madenler(signal?: AbortSignal): Promise<MadenlerVeri | null> {
    const satirlar = await this.oranlar("TRY", MC_MADEN.map((m) => m.kod), signal);
    const usd = await this.oranlar("USD", MC_MADEN.filter((m) => !m.gram).map((m) => m.kod).concat("XAU"), signal)
      .catch(() => [] as McOran[]);
    const data = [];
    for (const m of MC_MADEN) {
      const r = satirlar.find((x) => x.asset.toUpperCase() === m.kod);
      const oran = sayi(r?.rate);
      if (oran === null) continue;
      const gram = m.gram ? oran : oran / TROY_ONS_GRAM;
      const onsKodu = m.kod === "GAU" ? "XAU" : m.kod;
      const ons = sayi(usd.find((x) => x.asset.toUpperCase() === onsKodu)?.rate);
      data.push({
        id: m.id, name: r?.name ?? m.ad,
        date: r?.time ? new Date(r.time).toISOString() : null,
        spot: { tryPerGram: gram, tryPerKg: gram * 1000, usdPerOunce: ons, changePct: sayi(r?.changePct) },
      });
    }
    return data.length ? { data } : null;
  }

  async kripto(signal?: AbortSignal): Promise<KriptoVeri | null> {
    const [tl, usd, kur] = await Promise.all([
      this.oranlar("TRY", MC_KRIPTO, signal),
      this.oranlar("USD", MC_KRIPTO, signal),
      this.oranlar("TRY", ["USD"], signal),
    ]);
    const data = [];
    for (const s of MC_KRIPTO) {
      const t = tl.find((x) => x.asset.toUpperCase() === s);
      const u = usd.find((x) => x.asset.toUpperCase() === s);
      const tlDeger = sayi(t?.rate);
      if (tlDeger === null) continue;
      data.push({
        symbol: s, name: t?.name ?? null, try: tlDeger, usd: sayi(u?.rate),
        changePct24h: sayi(t?.changePct),
        lastUpdated: t?.time ? new Date(t.time).toISOString() : null,
      });
    }
    if (data.length === 0) return null;
    const usdTry = sayi(kur[0]?.rate);
    return {
      usdTry, usdTryDate: kur[0]?.time ? new Date(kur[0].time).toISOString() : null, data,
    };
  }

  async seri(kod: string, gun: number, signal?: AbortSignal): Promise<TarihliNokta[] | null> {
    const k = kod.toUpperCase();
    if (!/^[A-Z]{3}$/.test(k)) return null;
    return this.sembolSerisi(`${k}TRY`, gun, signal);
  }

  /** 78: maden (TL/gram) ve kripto (TL) günlük serisi — sitenin kendi koduyla (altin, gumus, BTC…) */
  async ekSeri(kod: string, gun: number, signal?: AbortSignal): Promise<TarihliNokta[] | null> {
    const maden = MC_MADEN.find((m) => m.id === kod);
    if (maden) {
      const s = await this.sembolSerisi(`${maden.kod}TRY`, gun, signal);
      return s && !maden.gram ? s.map((n) => ({ ...n, deger: n.deger / TROY_ONS_GRAM })) : s;
    }
    return MC_KRIPTO.includes(kod) ? this.sembolSerisi(`${kod}TRY`, gun, signal) : null;
  }

  /** 78: sağlayıcının kendi sembolünün günlük kapanışları (panelde seçilen değerler: XU100, EURUSD …) */
  async sembolSerisi(sembol: string, gun: number, signal?: AbortSignal): Promise<TarihliNokta[] | null> {
    const k = sembol.toUpperCase();
    if (!/^[A-Z0-9._:-]{2,20}$/.test(k)) return null;
    const q = new URLSearchParams({
      resolution: "1d", from: String(Date.now() - gun * 86_400_000), limit: String(Math.min(5000, gun + 10)),
    });
    const d = await this.getir<{ data?: Array<{ t?: number; c?: number }> }>(`/v1/candles/${encodeURIComponent(k)}?${q}`, signal);
    const mumlar = Array.isArray(d?.data) ? d!.data! : [];
    const gunluk = new Map<string, number>();
    for (const m of mumlar) {
      const c = sayi(m.c);
      if (!m.t || c === null || c <= 0) continue;
      gunluk.set(istanbulGunu(m.t), c);
    }
    const out = [...gunluk.entries()].map(([tarih, deger]) => ({ tarih, deger }))
      .sort((a, b) => a.tarih.localeCompare(b.tarih));
    return out.length ? out : null;
  }

  /** 36: sağlayıcının bütün sınıfları ve sembolleri (sayfa sayfa; en çok 3000 sembol, görüntü 1 MB altında) */
  async katalog(signal?: AbortSignal): Promise<KatalogVeri | null> {
    const s = await this.getir<{ data?: unknown }>("/v1/asset-classes", signal);
    const ham = Array.isArray(s?.data) ? (s!.data as unknown[]) : [];
    const siniflar = ham.map((x) => {
      const o = (x ?? {}) as Record<string, unknown>;
      const tur = metin(o.type ?? o.id ?? o.key ?? o.class ?? x).toLowerCase();
      return { tur, ad: SINIF_ADI[tur] ?? (metin(o.name ?? o.label) || tur), adet: Number(o.count ?? o.total ?? o.symbols ?? 0) || 0 };
    }).filter((x) => /^[a-z0-9_-]{2,30}$/.test(x.tur));
    const data: KatalogSembolu[] = [];
    let toplam = 0;
    for (let ofs = 0; ofs < EN_COK_SEMBOL; ofs += 1000) {
      const q = new URLSearchParams({ limit: "1000", offset: String(ofs) });
      const d = await this.getir<{ data?: Array<Record<string, unknown>>; meta?: { total?: number } }>(`/v1/symbols?${q}`, signal);
      const sayfa = Array.isArray(d?.data) ? d!.data! : [];
      toplam = Number(d?.meta?.total) || Math.max(toplam, ofs + sayfa.length);
      for (const r of sayfa) {
        const sembol = metin(r.symbol).toUpperCase();
        if (!/^[A-Z0-9._:-]{2,20}$/.test(sembol)) continue;
        const logo = metin(r.logo);
        data.push({
          s: sembol, n: metin(r.name).slice(0, 80) || sembol, k: metin(r.shortName).slice(0, 24) || sembol,
          t: metin(r.type).toLowerCase() || "diger", b: metin(r.base) || null, q: metin(r.quote) || null,
          l: /^https:\/\//.test(logo) && logo.length <= 300 ? logo : null,
        });
      }
      if (sayfa.length < 1000 || data.length >= toplam) break;
    }
    if (!data.length) return null;
    /* sınıf listesi boş geldiyse sembollerden */
    const sinifListesi = siniflar.length ? siniflar : [...new Set(data.map((x) => x.t))].map((tur) => ({ tur, ad: SINIF_ADI[tur] ?? tur, adet: 0 }));
    for (const c of sinifListesi) if (!c.adet) c.adet = data.filter((x) => x.t === c.tur).length;
    return { siniflar: sinifListesi, data: data.slice(0, EN_COK_SEMBOL), toplam };
  }

  /** 36: seçilen sembollerin anlık fiyatı (istek başına en çok 200 sembol) */
  async teklifler(semboller: string[], signal?: AbortSignal): Promise<TeklifSatiri[] | null> {
    const temiz = [...new Set(semboller.map((x) => x.toUpperCase()).filter((x) => /^[A-Z0-9._:-]{2,20}$/.test(x)))];
    if (!temiz.length) return null;
    const out: TeklifSatiri[] = [];
    for (let i = 0; i < temiz.length; i += 200) {
      const q = new URLSearchParams({ symbols: temiz.slice(i, i + 200).join(",") });
      const d = await this.getir<{ data?: Array<Record<string, unknown>> }>(`/v1/quotes?${q}`, signal);
      for (const r of Array.isArray(d?.data) ? d!.data! : []) {
        const fiyat = sayi(r.price);
        if (fiyat === null) continue;
        out.push({
          symbol: metin(r.symbol).toUpperCase(), price: fiyat, changePercent: sayi(r.changePercent),
          time: typeof r.time === "number" ? r.time : null, marketStatus: metin(r.marketStatus) || null,
          currency: /^[A-Z]{3,5}$/.test(metin(r.currency || r.quote).toUpperCase()) ? metin(r.currency || r.quote).toUpperCase() : null,
        });
      }
    }
    return out.length ? out : null;
  }

  async sina(signal?: AbortSignal): Promise<SinamaSonucu> {
    const eksik = this.eksik();
    if (eksik) return { ok: false, ileti: eksik };
    try {
      const me = await this.getir<{ data?: Record<string, unknown> }>("/v1/me", signal);
      if (!me?.data) return { ok: false, ileti: "MarketCore /v1/me boş döndü" };
      const d = me.data;
      const yetki = Array.isArray(d.scopes) ? (d.scopes as unknown[]).map(String) : [];
      const gerekli = ["quotes", "candles"];
      const eksikYetki = yetki.length ? gerekli.filter((y) => !yetki.includes(y)) : [];
      return {
        ok: eksikYetki.length === 0,
        ileti: eksikYetki.length
          ? `Anahtarın şu yetkileri yok: ${eksikYetki.join(", ")}`
          : "Bağlantı tamam: MarketCore anahtarı geçerli",
        ayrinti: {
          proje: (d.project as Record<string, unknown> | undefined)?.name ?? d.project ?? null,
          yetkiler: yetki, limitler: d.limits ?? null, bugun: d.usage ?? null,
        },
      };
    } catch (e) {
      return { ok: false, ileti: e instanceof Error ? e.message : String(e) };
    }
  }
}
