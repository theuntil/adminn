/**
 * TCMB gösterge kurları — anahtarsız, resmî (yama 278).
 *
 *   GET https://www.tcmb.gov.tr/kurlar/today.xml
 *   <Tarih_Date Tarih="27.11.2026" Date="11/27/2026" Bulten_No="2026/224">
 *     <Currency CrossOrder="0" Kod="USD" CurrencyCode="USD">
 *       <Unit>1</Unit><Isim>ABD DOLARI</Isim><CurrencyName>US DOLLAR</CurrencyName>
 *       <ForexBuying>…</ForexBuying><ForexSelling>…</ForexSelling>
 *       <BanknoteBuying>…</BanknoteBuying><BanknoteSelling>…</BanknoteSelling>
 *       <CrossRateUSD/><CrossRateOther/>
 *     </Currency> …
 * Günde bir yayımlanıyor (15.30 civarı); hafta sonu son iş gününün
 * bülteni. Yalnız döviz: madenler/kripto başka sağlayıcıdan.
 * ⚠ Değişim yüzdesi yok: bir önceki bülteni saklamadan hesaplanmıyor.
 */
import { XMLParser } from "fast-xml-parser";
import type { RateLimiter } from "../../lib/rate-limit.js";
import { BotError } from "../../lib/errors.js";
import { adresBicimi } from "../guvenli-adres.js";
import { metinOku, zamanliFetch } from "../http.js";
import type { SaglayiciKaydi, SinamaSonucu } from "../tipler.js";
import type { Kur, KurlarVeri, PiyasaSaglayici, PiyasaTur } from "./tipler.js";
import { sayi } from "./tipler.js";

const ADRES = "https://www.tcmb.gov.tr/kurlar/today.xml";
const ayr = new XMLParser({
  ignoreAttributes: false, attributeNamePrefix: "@_", parseTagValue: false, trimValues: true,
  isArray: (ad) => ad === "Currency",
});

/** today.xml → kurlar (ağsız; sınav burayı kullanıyor) */
export function tcmbCoz(xml: string): KurlarVeri | null {
  const kok = ayr.parse(xml) as { Tarih_Date?: Record<string, unknown> };
  const t = kok.Tarih_Date;
  if (!t) return null;
  const m = String(t["@_Date"] ?? "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const date = m ? `${m[3]}-${m[1]}-${m[2]}` : null;
  const data: Kur[] = [];
  for (const c of (t.Currency as Array<Record<string, unknown>> | undefined) ?? []) {
    const code = String(c["@_CurrencyCode"] ?? c["@_Kod"] ?? "").toUpperCase();
    if (!/^[A-Z]{3}$/.test(code) || code === "XDR") continue;
    const unit = sayi(c.Unit) ?? 1;
    const fa = sayi(c.ForexBuying), fs = sayi(c.ForexSelling);
    if (fa === null && fs === null) continue;
    data.push({
      code, name: String(c.Isim ?? c.CurrencyName ?? "") || null,
      forexBuying: fa, forexSelling: fs,
      banknoteBuying: sayi(c.BanknoteBuying), banknoteSelling: sayi(c.BanknoteSelling),
      unit, oneUnitTry: fs !== null ? fs / (unit > 0 ? unit : 1) : null,
      crossRateUsd: sayi(c.CrossRateUSD), change: null,
    });
  }
  return data.length ? { date, data } : null;
}

export class TcmbSaglayici implements PiyasaSaglayici {
  readonly yetenekler = new Set<PiyasaTur>(["kurlar"]);

  constructor(
    readonly kayit: SaglayiciKaydi,
    private readonly kisici: RateLimiter,
    private readonly fetchFn: typeof fetch = globalThis.fetch,
  ) {}

  aralikSn(): number { return 1800; }
  eksik(): string | null { return null; }

  async kurlar(signal?: AbortSignal): Promise<KurlarVeri | null> {
    await this.kisici.acquire("piyasa:tcmb", 2000, signal);
    const res = await zamanliFetch(adresBicimi(ADRES).toString(), {
      method: "GET", headers: { Accept: "application/xml, text/xml" }, redirect: "error",
    }, 15_000, signal, "feed_fetch", this.fetchFn);
    if (!res.ok) {
      await res.body?.cancel().catch(() => {});
      throw new BotError(`TCMB ${res.status} döndürdü`, {
        kind: "feed_fetch", retryable: res.status >= 500 || res.status === 429, code: `HTTP_${res.status}`,
      });
    }
    return tcmbCoz(await metinOku(res, 2 * 1024 * 1024));
  }

  async sina(signal?: AbortSignal): Promise<SinamaSonucu> {
    try {
      const k = await this.kurlar(signal);
      return k
        ? { ok: true, ileti: `Bağlantı tamam: ${k.data.length} kur (bülten ${k.date ?? "?"})`, ayrinti: { kur: k.data.length, tarih: k.date } }
        : { ok: false, ileti: "TCMB yanıtı okunamadı" };
    } catch (e) {
      return { ok: false, ileti: e instanceof Error ? e.message : String(e) };
    }
  }
}
