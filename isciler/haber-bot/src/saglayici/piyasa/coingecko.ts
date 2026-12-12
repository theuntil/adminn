/**
 * CoinGecko — kripto (yama 278).
 *
 *   GET https://api.coingecko.com/api/v3/simple/price
 *       ?ids=bitcoin,ethereum&vs_currencies=usd,try
 *       &include_24hr_change=true&include_last_updated_at=true
 *   { "bitcoin": { "usd": 76975, "usd_24h_change": -1.40, "try": …,
 *                  "try_24h_change": …, "last_updated_at": 1779092258 } }
 * Demo anahtarı (isteğe bağlı): `x-cg-demo-api-key`. Pro plan
 * (ayar.plan = "pro"): pro-api.coingecko.com + `x-cg-pro-api-key`.
 * Anahtarsız da çalışır ama hız sınırı düşük: aralık 120 sn.
 */
import type { RateLimiter } from "../../lib/rate-limit.js";
import { ayarMetin } from "../http.js";
import type { SaglayiciKaydi, SinamaSonucu } from "../tipler.js";
import { jsonGetir } from "./ortak.js";
import type { KriptoVeri, PiyasaSaglayici, PiyasaTur } from "./tipler.js";
import { sayi } from "./tipler.js";

export const CG_KIMLIK: Record<string, { sembol: string; ad: string }> = {
  bitcoin: { sembol: "BTC", ad: "Bitcoin" },
  ethereum: { sembol: "ETH", ad: "Ethereum" },
  ripple: { sembol: "XRP", ad: "XRP" },
  solana: { sembol: "SOL", ad: "Solana" },
  binancecoin: { sembol: "BNB", ad: "BNB" },
  cardano: { sembol: "ADA", ad: "Cardano" },
  dogecoin: { sembol: "DOGE", ad: "Dogecoin" },
  "avalanche-2": { sembol: "AVAX", ad: "Avalanche" },
  tron: { sembol: "TRX", ad: "TRON" },
  polkadot: { sembol: "DOT", ad: "Polkadot" },
  litecoin: { sembol: "LTC", ad: "Litecoin" },
  chainlink: { sembol: "LINK", ad: "Chainlink" },
  tether: { sembol: "USDT", ad: "Tether" },
};

type CgYanit = Record<string, Record<string, number | null | undefined>>;

/** simple/price yanıtı → kripto (ağsız) */
export function coingeckoCoz(d: CgYanit | null): KriptoVeri | null {
  if (!d || typeof d !== "object") return null;
  const data = [];
  let usdTry: number | null = null;
  for (const [kimlik, v] of Object.entries(d)) {
    const k = CG_KIMLIK[kimlik];
    if (!k || !v) continue;
    const tl = sayi(v.try), usd = sayi(v.usd);
    if (kimlik === "tether" && tl !== null && usd !== null && usd > 0) usdTry = tl / usd;
    if (tl === null) continue;
    data.push({
      symbol: k.sembol, name: k.ad, try: tl, usd,
      changePct24h: sayi(v.try_24h_change) ?? sayi(v.usd_24h_change),
      lastUpdated: sayi(v.last_updated_at) ? new Date(sayi(v.last_updated_at)! * 1000).toISOString() : null,
    });
  }
  if (data.length === 0) return null;
  /* USDT≈USD: sitenin kripto kutusunda dolar kuru olarak yalnız yaklaşık */
  return { usdTry, usdTryDate: usdTry !== null ? new Date().toISOString() : null, data: data.filter((x) => x.symbol !== "USDT") };
}

export class CoinGeckoSaglayici implements PiyasaSaglayici {
  readonly yetenekler = new Set<PiyasaTur>(["kripto"]);

  constructor(
    readonly kayit: SaglayiciKaydi,
    private readonly kisici: RateLimiter,
    private readonly fetchFn: typeof fetch = globalThis.fetch,
  ) {}

  private get pro(): boolean { return ayarMetin(this.kayit.ayar.plan) === "pro"; }

  aralikSn(): number { return this.kayit.sirlar.api_anahtari ? 60 : 120; }

  eksik(): string | null {
    if (this.pro && !this.kayit.sirlar.api_anahtari) return "Pro plan seçili ama anahtar girilmemiş";
    if (this.kayit.cozulemeyen.length > 0) return "Şifreli anahtar çözülemedi; panelden yeniden girin";
    return null;
  }

  async kripto(signal?: AbortSignal): Promise<KriptoVeri | null> {
    const anahtar = this.kayit.sirlar.api_anahtari;
    const q = new URLSearchParams({
      ids: Object.keys(CG_KIMLIK).join(","), vs_currencies: "usd,try",
      include_24hr_change: "true", include_last_updated_at: "true",
    });
    const d = await jsonGetir<CgYanit>({
      taban: this.pro ? "https://pro-api.coingecko.com/api/v3" : "https://api.coingecko.com/api/v3",
      yol: `/simple/price?${q}`, signal, fetchFn: this.fetchFn,
      basliklar: anahtar ? { [this.pro ? "x-cg-pro-api-key" : "x-cg-demo-api-key"]: anahtar } : {},
      kisici: this.kisici, kisiciAnahtari: "piyasa:coingecko", aralikMs: 2000,
    });
    return coingeckoCoz(d);
  }

  async sina(signal?: AbortSignal): Promise<SinamaSonucu> {
    const eksik = this.eksik();
    if (eksik) return { ok: false, ileti: eksik };
    try {
      const k = await this.kripto(signal);
      return k
        ? { ok: true, ileti: `Bağlantı tamam: ${k.data.length} kripto para`, ayrinti: { kripto: k.data.length, usdTry: k.usdTry } }
        : { ok: false, ileti: "CoinGecko yanıtı boş" };
    } catch (e) {
      return { ok: false, ileti: e instanceof Error ? e.message : String(e) };
    }
  }
}
