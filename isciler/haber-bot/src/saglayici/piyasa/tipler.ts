/**
 * Piyasa verisi — sitenin beklediği şekiller (yama 278).
 *
 * ⚠ BU ŞEKİLLER SİTEYLE BİREBİR AYNI OLMALI:
 *   kuzeybati-web/src/lib/piyasa/client.ts (Kur, Maden, Kripto,
 *   TarihliNokta). Site anlık görüntüyü DOĞRUDAN bu biçimde okuyor;
 *   iOS uygulaması da sitenin /api/piyasa ucundan aynı alanları.
 *   Maden kimlikleri: altin, gumus, platin, paladyum (küçük harf).
 */
import type { SaglayiciKaydi, SinamaSonucu } from "../tipler.js";

export interface Degisim { diff?: number | null; pct?: number | null }

export interface Kur {
  code: string;
  name?: string | null;
  forexBuying?: number | null;
  forexSelling?: number | null;
  banknoteBuying?: number | null;
  banknoteSelling?: number | null;
  unit?: number | null;
  oneUnitTry?: number | null;
  crossRateUsd?: number | null;
  change?: Degisim | null;
}

export interface Maden {
  id: string;
  name?: string | null;
  date?: string | null;
  spot?: {
    tryPerGram?: number | null;
    tryPerKg?: number | null;
    usdPerOunce?: number | null;
    changePct?: number | null;
  } | null;
  noData?: boolean;
}

export interface Kripto {
  symbol: string;
  name?: string | null;
  usd?: number | null;
  try?: number | null;
  changePct24h?: number | null;
  lastUpdated?: string | null;
}

export interface TarihliNokta { tarih: string; deger: number }

export interface KurlarVeri { date: string | null; data: Kur[] }
export interface MadenlerVeri { data: Maden[] }
export interface KriptoVeri { usdTry: number | null; usdTryDate: string | null; data: Kripto[] }
export interface AltinlarVeri { data: unknown[] }
export interface SeriVeri { data: TarihliNokta[] }

export type PiyasaTur = "kurlar" | "madenler" | "kripto" | "altinlar" | "seri" | "katalog" | "teklif";

/*
 * 36: sağlayıcının kendi listesi (MarketCore /v1/asset-classes + /v1/symbols). Panel seçilebilecekleri buradan
 * gösterir (sabit kod listesi değil); site seçilenlerin fiyatını "teklif" görüntüsünden alır.
 */
export interface KatalogSinifi { tur: string; ad: string; adet: number }
export interface KatalogSembolu { s: string; n: string; k: string; t: string; b: string | null; q: string | null; l: string | null }
export interface KatalogVeri { siniflar: KatalogSinifi[]; data: KatalogSembolu[]; toplam: number }
export interface TeklifSatiri { symbol: string; price: number; changePercent: number | null; time: number | null; marketStatus: string | null; currency?: string | null }

export interface PiyasaSaglayici {
  readonly kayit: SaglayiciKaydi;
  readonly yetenekler: ReadonlySet<PiyasaTur>;
  /** Tür başına yenileme aralığı (sn) — sağlayıcının kotasına göre */
  aralikSn(tur: PiyasaTur): number;
  eksik(): string | null;
  kurlar?(signal?: AbortSignal): Promise<KurlarVeri | null>;
  madenler?(signal?: AbortSignal): Promise<MadenlerVeri | null>;
  kripto?(signal?: AbortSignal): Promise<KriptoVeri | null>;
  altinlar?(signal?: AbortSignal): Promise<AltinlarVeri | null>;
  seri?(kod: string, gun: number, signal?: AbortSignal): Promise<TarihliNokta[] | null>;
  /** 78: maden ve kripto serisi (altin, gumus, BTC…) ve sağlayıcının kendi sembolünün serisi */
  ekSeri?(kod: string, gun: number, signal?: AbortSignal): Promise<TarihliNokta[] | null>;
  sembolSerisi?(sembol: string, gun: number, signal?: AbortSignal): Promise<TarihliNokta[] | null>;
  katalog?(signal?: AbortSignal): Promise<KatalogVeri | null>;
  teklifler?(semboller: string[], signal?: AbortSignal): Promise<TeklifSatiri[] | null>;
  sina(signal?: AbortSignal): Promise<SinamaSonucu>;
}

export const TROY_ONS_GRAM = 31.1034768;

/** Sonlu sayı ya da null ("41,23" de kabul) */
export function sayi(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v.trim().replace(/\s/g, "").replace(",", "."));
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** Unix ms → İstanbul günü (YYYY-MM-DD) */
export function istanbulGunu(ms: number): string {
  const d = new Date(ms + 3 * 3600_000);
  return d.toISOString().slice(0, 10);
}

/** 78: panelde seçilen sembolün seri kodu — veritabanındaki kb_piyasa_kodu ile aynı kural */
export function seciliSeriKodu(sembol: string): string {
  return "MC" + sembol.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20);
}
