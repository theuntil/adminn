/**
 * Piyasalar (piyasa.rovandcloud.com) — sitenin bugün kullandığı
 * sağlayıcı; uçlar ve ayrıştırma kuzeybati-web/src/lib/piyasa/client.ts
 * ile AYNI (yama 278'de bota taşındı).
 *
 *   GET /v1/rates             döviz (TCMB tabanlı)      → kurlar
 *   GET /v1/metals            kıymetli madenler          → madenler
 *   GET /v1/crypto            kripto (USD + TRY)         → kripto
 *   GET /v1/gold              altın türleri (ham)        → altinlar
 *   GET /v1/series?codes=TP.DK.USD.S.YTL&start=…&frequency=1  → seri
 * Kimlik: `x-api-key` başlığı.
 */
import type { RateLimiter } from "../../lib/rate-limit.js";
import { ayarMetin } from "../http.js";
import type { SaglayiciKaydi, SinamaSonucu } from "../tipler.js";
import { jsonGetir } from "./ortak.js";
import type {
  AltinlarVeri, Kripto, KriptoVeri, Kur, KurlarVeri, Maden, MadenlerVeri, PiyasaSaglayici, PiyasaTur, TarihliNokta,
} from "./tipler.js";
import { sayi } from "./tipler.js";

const ARALIK: Record<PiyasaTur, number> = {
  /* sitenin eski önbellek süreleriyle aynı: kota kullanımı artmasın */
  kurlar: 1800, madenler: 1800, kripto: 60, altinlar: 1800, seri: 86_400, katalog: 24 * 3600, teklif: 3600,
};

function gunOnce(n: number): string {
  return new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);
}

function isoGun(ham: string): string | null {
  const t = ham.trim();
  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = t.match(/^(\d{2})[-./](\d{2})[-./](\d{4})/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  return null;
}

/** TCMB EVDS satırları → tarihli noktalar (sitenin dovizSerisiTarihli mantığı) */
export function piyasalarSeriCoz(satirlar: Record<string, unknown>[], seriKodu: string): TarihliNokta[] {
  const alan = seriKodu.replace(/\./g, "_");
  const out: TarihliNokta[] = [];
  for (const satir of satirlar) {
    let tarihHam: unknown;
    for (const [ad, deger] of Object.entries(satir)) {
      const k = ad.toLowerCase();
      if (k.includes("tarih") || k === "date") { tarihHam = deger; break; }
    }
    const tarih = isoGun(String(tarihHam ?? ""));
    const v = satir[alan] ?? satir[seriKodu];
    const n = sayi(v);
    if (tarih && n !== null && n > 0) out.push({ tarih, deger: n });
  }
  return out.sort((a, b) => a.tarih.localeCompare(b.tarih));
}

export class PiyasalarSaglayici implements PiyasaSaglayici {
  readonly yetenekler = new Set<PiyasaTur>(["kurlar", "madenler", "kripto", "altinlar", "seri"]);

  constructor(
    readonly kayit: SaglayiciKaydi,
    private readonly kisici: RateLimiter,
    private readonly fetchFn: typeof fetch = globalThis.fetch,
  ) {}

  aralikSn(tur: PiyasaTur): number { return ARALIK[tur]; }

  private get taban(): string {
    return ayarMetin(this.kayit.ayar.adres) || "https://piyasa.rovandcloud.com";
  }

  eksik(): string | null {
    if (this.kayit.sirlar.api_anahtari) return null;
    if (this.kayit.cozulemeyen.length > 0) return "Şifreli anahtar çözülemedi; panelden yeniden girin";
    return "API anahtarı girilmemiş";
  }

  private getir<T>(yol: string, signal?: AbortSignal): Promise<T | null> {
    return jsonGetir<T>({
      taban: this.taban, yol, signal, fetchFn: this.fetchFn,
      basliklar: { "x-api-key": this.kayit.sirlar.api_anahtari },
      kisici: this.kisici, kisiciAnahtari: `piyasa:${this.kayit.id}`, aralikMs: 300,
    });
  }

  async kurlar(signal?: AbortSignal): Promise<KurlarVeri | null> {
    const d = await this.getir<{ date?: string | null; data?: Kur[] }>("/v1/rates", signal);
    if (!d?.data?.length) return null;
    return { date: d.date ?? null, data: d.data };
  }

  async madenler(signal?: AbortSignal): Promise<MadenlerVeri | null> {
    const d = await this.getir<{ data?: Maden[] }>("/v1/metals", signal);
    if (!d?.data?.length) return null;
    return { data: d.data };
  }

  async kripto(signal?: AbortSignal): Promise<KriptoVeri | null> {
    const d = await this.getir<{ usdTry?: number | null; usdTryDate?: string | null; data?: Kripto[] }>("/v1/crypto", signal);
    if (!d?.data?.length) return null;
    return { usdTry: d.usdTry ?? null, usdTryDate: d.usdTryDate ?? null, data: d.data };
  }

  async altinlar(signal?: AbortSignal): Promise<AltinlarVeri | null> {
    const d = await this.getir<unknown>("/v1/gold", signal);
    let liste: unknown[] = [];
    if (Array.isArray(d)) liste = d;
    else if (d && typeof d === "object") {
      const ic = (d as { data?: unknown }).data;
      if (Array.isArray(ic)) liste = ic;
      else if (ic && typeof ic === "object") liste = Object.values(ic as Record<string, unknown>);
    }
    return liste.length ? { data: liste } : null;
  }

  async seri(kod: string, gun: number, signal?: AbortSignal): Promise<TarihliNokta[] | null> {
    const k = kod.toUpperCase();
    if (!/^[A-Z]{3}$/.test(k)) return null;
    const seriKodu = `TP.DK.${k}.S.YTL`;
    const q = new URLSearchParams({ codes: seriKodu, start: gunOnce(gun), frequency: "1" });
    const d = await this.getir<{ data?: Record<string, unknown>[] }>(`/v1/series?${q}`, signal);
    if (!d?.data?.length) return null;
    const noktalar = piyasalarSeriCoz(d.data, seriKodu);
    return noktalar.length ? noktalar : null;
  }

  async sina(signal?: AbortSignal): Promise<SinamaSonucu> {
    const eksik = this.eksik();
    if (eksik) return { ok: false, ileti: eksik };
    try {
      const k = await this.kurlar(signal);
      return k
        ? { ok: true, ileti: `Bağlantı tamam: ${k.data.length} döviz kuru (${k.date ?? "tarih yok"})`,
          ayrinti: { kur: k.data.length, tarih: k.date } }
        : { ok: false, ileti: "Bağlandı ama kur verisi boş geldi" };
    } catch (e) {
      return { ok: false, ileti: e instanceof Error ? e.message : String(e) };
    }
  }
}
