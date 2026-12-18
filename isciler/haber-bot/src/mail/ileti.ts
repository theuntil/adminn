/**
 * E-posta gönderimi: ortak tipler ve hata sınıfları (yama 281).
 *
 * ┌─ HATA ÜÇ TÜRLÜ ───────────────────────────────────────────────┐
 * │ • ALICI (kalici): adres yok/reddedildi, içerik reddedildi.     │
 * │   Yedeğe geçilmez, yeniden denenmez: başka hesap da aynı alıcıya│
 * │   gönderemez.                                                  │
 * │ • HESAP (hesap): kimlik/anahtar yanlış, kota, gönderen         │
 * │   doğrulanmamış. Sıradaki hesaba geçilir; bu hesap bir süre     │
 * │   dinlendirilir.                                               │
 * │ • GEÇİCİ: ağ, zaman aşımı, 4xx/5xx sunucu. Sıradaki hesaba      │
 * │   geçilir; hepsi düşerse iş sonra yeniden denenir.              │
 * └──────────────────────────────────────────────────────────────┘
 */
import type { SinamaSonucu } from "../saglayici/tipler.js";

export interface Adres {
  adres: string;
  ad?: string | null;
}

export interface Ek {
  dosyaAdi: string;
  icerik: Buffer;
  tur: string;
}

/** 44: HTML'nin içinde `cid:` ile gösterilen satır içi görsel (şerit) */
export interface GomuluEk extends Ek {
  cid: string;
}

export interface Ileti {
  gonderen: Adres;
  alici: Adres;
  yanitAdresi?: string | null;
  konu: string;
  html: string;
  metin: string;
  ekler?: Ek[];
  /** 44: satır içi görseller (Content-ID; ek listesinde görünmez) */
  gomulu?: GomuluEk[];
  basliklar?: Record<string, string>;
  yanitlanan?: string | null;
}

export interface GonderimSonucu {
  /** Sağlayıcının ileti kimliği (Message-ID ya da API kimliği) */
  ileti?: string | null;
}

export type HataTuru = "alici" | "hesap" | "gecici";

export class GonderimHatasi extends Error {
  constructor(message: string, readonly tur: HataTuru, readonly kod?: string | number) {
    super(message);
    this.name = "GonderimHatasi";
  }
  get kalici(): boolean { return this.tur === "alici"; }
}

export interface Gonderici {
  /** Sağlayıcı kimliği (ölçüm, kayıt) */
  readonly id: string;
  /** Gönderen adresi bu hesapta hangi adres (zorunlu ya da öntanımlı) */
  readonly gonderenAdres: string;
  readonly gonderenAd: string | null;
  gonder(ileti: Ileti, signal?: AbortSignal): Promise<GonderimSonucu>;
  sina(signal?: AbortSignal): Promise<SinamaSonucu>;
  kapat?(): Promise<void> | void;
}

/** Sırrı ya da adresi taşıyabilecek metni kısalt ve maskele (log ve panel için) */
export function guvenliMetin(m: unknown, sirlar: string[] = []): string {
  let s = (m instanceof Error ? m.message : String(m ?? "")).replace(/\s+/g, " ").trim();
  for (const sir of sirlar) {
    if (sir && sir.length >= 4) s = s.split(sir).join("••••");
  }
  return s.slice(0, 400);
}

/** Alıcı adresini loga yazmak için maskele: ah***@ornek.com */
export function maskeAdres(adres: string | null | undefined): string {
  if (!adres) return "?";
  const [ad, alan] = adres.split("@");
  if (!alan) return "***";
  return `${ad.slice(0, 2)}***@${alan}`;
}

/** HTTP durumundan hata türü (API'ler) */
export function httpTuru(durum: number): HataTuru {
  if (durum === 401 || durum === 403 || durum === 402 || durum === 429) return "hesap";
  if (durum >= 500 || durum === 408) return "gecici";
  return "alici";
}
