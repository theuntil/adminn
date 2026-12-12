/**
 * Ortak çalışma ayarları (yama 316 · Faz 6 · denetim 6.4.1).
 *
 * Panelde her sağlayıcının "Çalışma" ve "Kota" ayarları (saglayicilar/ortak.json şablonundan):
 *   zaman_asimi_sn       isteğin en uzun süresi (aşılırsa kesilir, hata sayılır)
 *   yeniden_deneme       geçici hatada aynı isteğin ek deneme sayısı (beklemeler 2, 4, 8 sn)
 *   birincile_don        zincirde (yapay zekâ, piyasa, posta) yedeğe geçtikten sonra birincile dönülsün mü
 *   gunluk_istek_tavani  Türkiye günü başına en çok istek (0 = sınırsız); dolunca istek gönderilmez
 * Uyarı eşiği ve kanalı veritabanında uygulanır (tg_bildirim_saglayici), işçide değil.
 */
import { isRetryable } from "../lib/errors.js";
import { ayarMantik, ayarSayi } from "./http.js";

export interface CalismaAyari {
  zamanAsimiMs: number;
  yenidenDeneme: number;
  birincileDon: boolean;
  gunlukTavan: number;
}

export interface CalismaOntanimi {
  zamanAsimiSn: number;
  yenidenDeneme: number;
}

export function calismaAyari(ayar: Record<string, unknown> | null | undefined, o: CalismaOntanimi): CalismaAyari {
  const a = ayar ?? {};
  return {
    zamanAsimiMs: ayarSayi(a.zaman_asimi_sn, o.zamanAsimiSn, 5, 300) * 1000,
    yenidenDeneme: ayarSayi(a.yeniden_deneme, o.yenidenDeneme, 0, 5),
    birincileDon: ayarMantik(a.birincile_don, true),
    gunlukTavan: ayarSayi(a.gunluk_istek_tavani, 0, 0, 1_000_000),
  };
}

const GUN_BICIMI = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" });

/** Türkiye günü (YYYY-AA-GG): tavan gece yarısı (Türkiye saati) sıfırlanır */
export function turkiyeGunu(t: number): string {
  return GUN_BICIMI.format(new Date(t));
}

/**
 * Sağlayıcı başına bugünkü istek sayısı. Ölçüm toplayıcısı her isteği buraya da sayar; işçi açılırken
 * veritabanındaki bugünkü ölçümle tohumlanır (yeniden başlayınca tavan sıfırlanmasın).
 */
export class GunlukSayac {
  private gun = "";
  private sayilar = new Map<string, number>();

  constructor(private readonly simdi: () => number = Date.now) {}

  /* saat okunamazsa (bozuk saat) gün değişmemiş sayılır: sayaç hiçbir koşulda işi düşürmez */
  private dondur(): void {
    let g: string;
    try { g = turkiyeGunu(this.simdi()); } catch { return; }
    if (g !== this.gun) {
      this.gun = g;
      this.sayilar.clear();
    }
  }

  /** Veritabanından gelen bugünkü sayılar (büyüğü kalır: bu arada sayılanlar kaybolmasın) */
  tohumla(veri: Record<string, unknown>): void {
    this.dondur();
    for (const [id, n] of Object.entries(veri ?? {})) {
      const v = Number(n);
      if (Number.isFinite(v) && v > 0) this.sayilar.set(id, Math.max(this.sayilar.get(id) ?? 0, Math.round(v)));
    }
  }

  artir(id: string): void {
    this.dondur();
    this.sayilar.set(id, (this.sayilar.get(id) ?? 0) + 1);
  }

  sayi(id: string): number {
    this.dondur();
    return this.sayilar.get(id) ?? 0;
  }

  /** Tavan doldu mu (0 = sınırsız) */
  doldu(id: string, tavan: number): boolean {
    return tavan > 0 && this.sayi(id) >= tavan;
  }
}

export const tavanIletisi = (n: number, tavan: number) =>
  `Günlük istek tavanı doldu (${n}/${tavan}); gece yarısı (Türkiye saati) yeniden başlar.`;

export class TavanDoldu extends Error {
  readonly code = "KOTA_ASILDI";
  constructor(n: number, tavan: number) {
    super(tavanIletisi(n, tavan));
    this.name = "TavanDoldu";
  }
}

const bekle = (ms: number, signal?: AbortSignal) => new Promise<void>((coz, red) => {
  if (signal?.aborted) { red(signal.reason ?? new Error("Durduruldu")); return; }
  const z = setTimeout(() => { signal?.removeEventListener("abort", iptal); coz(); }, ms);
  const iptal = () => { clearTimeout(z); red(signal?.reason ?? new Error("Durduruldu")); };
  signal?.addEventListener("abort", iptal, { once: true });
});

export interface DenemeSecenegi {
  deneme: number;
  zamanAsimiMs: number;
  /** dış iptal (kapanış): bu iptalde yeniden denenmez */
  signal?: AbortSignal;
  /** geçici mi (öntanım: BotError sınıflaması; zaman aşımı geçici) */
  gecici?: (e: unknown) => boolean;
  /** sınavlar için */
  beklet?: (ms: number, signal?: AbortSignal) => Promise<void>;
  /** her deneme öncesi (tavan sayacı vb.) */
  denemeOncesi?: (no: number) => void;
}

const zamanAsimiMi = (e: unknown) => {
  const o = e as { name?: unknown; code?: unknown } | null;
  return !!o && (o.name === "TimeoutError" || o.name === "AbortError" || o.code === "TIMEOUT" || o.code === "ABORT_ERR");
};

/**
 * İşi zaman aşımıyla çalıştırır; geçici hatada `deneme` kez daha dener (2, 4, 8 sn bekleyerek).
 * Kalıcı hata (401/403/404, biçim) ve dış iptal hemen fırlatılır.
 */
export async function denemeli<T>(is: (signal: AbortSignal) => Promise<T>, s: DenemeSecenegi): Promise<T> {
  const gecici = s.gecici ?? ((e: unknown) => zamanAsimiMi(e) || isRetryable(e));
  const beklet = s.beklet ?? bekle;
  let son: unknown = null;
  for (let i = 0; i <= Math.max(0, s.deneme); i++) {
    if (s.signal?.aborted) throw s.signal.reason ?? new Error("Durduruldu");
    if (i > 0) await beklet(Math.min(8000, 1000 * 2 ** i), s.signal);
    s.denemeOncesi?.(i);
    const sinirli = s.zamanAsimiMs > 0 ? AbortSignal.timeout(s.zamanAsimiMs) : null;
    const sinyal = sinirli && s.signal ? AbortSignal.any([s.signal, sinirli]) : (sinirli ?? s.signal ?? new AbortController().signal);
    try {
      return await is(sinyal);
    } catch (e) {
      son = sinirli?.aborted && !s.signal?.aborted
        ? Object.assign(new Error(`İstek zaman aşımına uğradı (${Math.round(s.zamanAsimiMs / 1000)} sn)`), { name: "TimeoutError", cause: e })
        : e;
      if (s.signal?.aborted || !gecici(son)) throw son;
    }
  }
  throw son;
}
