/**
 * Sağlayıcı ölçümleri (yama 280).
 *
 * ┌─ NASIL ──────────────────────────────────────────────────────┐
 * │ Her sağlayıcı çağrısı (haber turu, piyasa çekimi, yapay zekâ │
 * │ isteği) burada saat başına toplanıyor: istek, başarılı, hata, │
 * │ toplam süre, getirilen kayıt. Dakikada bir toplu olarak       │
 * │ `kb_saglayici_olcum_yaz`'a gidiyor; panel grafikleri oradan.  │
 * │                                                              │
 * │ ⚠ ÖLÇÜM İŞİ DÜŞÜRMEZ. `kaydet` bellekte sayar, hiç beklemez   │
 * │   ve hata atmaz. Yazım hatası loglanır, kovalar tamponda      │
 * │   kalır ve bir sonraki denemede yine gönderilir.              │
 * │ ⚠ TAMPON SINIRLI. Veritabanı uzun süre yazılamazsa en eski    │
 * │   kovalar düşer (bellek büyümesin); veritabanı da 3 günden    │
 * │   eskisini zaten kabul etmiyor.                               │
 * │ ⚠ ESKİ VERİTABANI. Fonksiyon yoksa (29d öncesi kurulum) yazım │
 * │   10 dakika susar, sonra yeniden dener: kurulum.sql sonradan  │
 * │   çalıştırılırsa yeniden başlatmadan devreye girer.           │
 * │ ⚠ SIR YOK. Kovada yalnız sağlayıcı kimliği ve sayılar var.    │
 * └──────────────────────────────────────────────────────────────┘
 */
import { log } from "../lib/logger.js";
import { GunlukSayac } from "./calisma.js";

export interface OlcumKaydi {
  ok: boolean;
  /** İsteğin süresi (ms) */
  ms?: number;
  /** Getirilen kayıt: yeni haber, piyasa kalemi */
  oge?: number;
}

/** Çağrı yerlerinin bildiği tek şey: kaydet */
export interface OlcumKaydedici {
  kaydet(id: string, r: OlcumKaydi): void;
  /** yama 316: bugünkü istek sayısı (günlük istek tavanı) */
  readonly gunluk?: GunlukSayac;
}

export interface OlcumSatiri {
  id: string;
  saat: string;
  istek: number;
  basarili: number;
  hata: number;
  sure_ms: number;
  oge: number;
}

/** Yazıcı bu hatayı atarsa veritabanında fonksiyon yok demektir */
export class OlcumFonksiyonuYok extends Error {
  constructor() {
    super("kb_saglayici_olcum_yaz yok (kurulum 2026-11-29d değil)");
    this.name = "OlcumFonksiyonuYok";
  }
}

const SAAT_MS = 3_600_000;
/** Veritabanının tek seferde kabul ettiği en çok satır */
export const OLCUM_PARTI = 2000;
/** Tamponda tutulan en çok kova */
export const OLCUM_TAMPON = 5000;
const SUSMA_MS = 10 * 60_000;

const kimlikGecerli = (id: string) => /^[a-z0-9][a-z0-9-]{1,47}$/.test(id);
const sayi = (n: number | undefined, ust: number) =>
  Number.isFinite(n) ? Math.min(ust, Math.max(0, Math.round(n as number))) : 0;

export class OlcumToplayici implements OlcumKaydedici {
  private kovalar = new Map<string, OlcumSatiri>();
  readonly gunluk: GunlukSayac;
  private zamanlayici: ReturnType<typeof setInterval> | null = null;
  private suren: Promise<void> | null = null;
  private susKadar = 0;
  private dusen = 0;

  constructor(
    private readonly yazici: (satirlar: OlcumSatiri[]) => Promise<void>,
    private readonly simdi: () => number = Date.now,
  ) {
    this.gunluk = new GunlukSayac(simdi);
  }

  /** Bellekte sayar; hiç beklemez, hata atmaz */
  kaydet(id: string, r: OlcumKaydi): void {
    try {
      if (!kimlikGecerli(id)) return;
      const an = this.simdi();
      const saat = new Date(Math.floor(an / SAAT_MS) * SAAT_MS).toISOString();
      const anahtar = `${id}|${saat}`;
      let k = this.kovalar.get(anahtar);
      if (!k) {
        if (this.kovalar.size >= OLCUM_TAMPON) this.enEskiyiDusur();
        k = { id, saat, istek: 0, basarili: 0, hata: 0, sure_ms: 0, oge: 0 };
        this.kovalar.set(anahtar, k);
      }
      k.istek += 1;
      this.gunluk.artir(id);
      if (r.ok) k.basarili += 1;
      else k.hata += 1;
      k.sure_ms += sayi(r.ms, 3_600_000);
      k.oge += sayi(r.oge, 1_000_000);
    } catch {
      /* ölçüm hiçbir koşulda işi düşürmez */
    }
  }

  /** Bekleyen kova sayısı (sağlık çıktısı) */
  get bekleyen(): number {
    return this.kovalar.size;
  }

  private enEskiyiDusur(): void {
    let eskiAnahtar: string | null = null;
    let eskiSaat = "";
    for (const [a, k] of this.kovalar) {
      if (eskiAnahtar === null || k.saat < eskiSaat) { eskiAnahtar = a; eskiSaat = k.saat; }
    }
    if (eskiAnahtar) {
      this.kovalar.delete(eskiAnahtar);
      this.dusen++;
    }
  }

  /** Tampondakini yaz; başarısızsa kovalar geri konur (üstüne eklenir) */
  async bosalt(): Promise<void> {
    if (this.suren) return this.suren;
    if (this.kovalar.size === 0) return;
    if (this.simdi() < this.susKadar) return;
    this.suren = this.yaz().finally(() => { this.suren = null; });
    return this.suren;
  }

  private async yaz(): Promise<void> {
    const parti: OlcumSatiri[] = [];
    for (const [a, k] of this.kovalar) {
      parti.push(k);
      this.kovalar.delete(a);
      if (parti.length >= OLCUM_PARTI) break;
    }
    try {
      await this.yazici(parti);
      if (this.dusen > 0) {
        log.warn("Ölçüm tamponu dolmuştu, en eski kovalar düştü", { kova: this.dusen });
        this.dusen = 0;
      }
    } catch (e) {
      /* geri koy: bu arada aynı saate yeni sayım geldiyse topla */
      for (const k of parti) {
        const a = `${k.id}|${k.saat}`;
        const var_ = this.kovalar.get(a);
        if (var_) {
          var_.istek += k.istek; var_.basarili += k.basarili; var_.hata += k.hata;
          var_.sure_ms += k.sure_ms; var_.oge += k.oge;
        } else {
          if (this.kovalar.size >= OLCUM_TAMPON) this.enEskiyiDusur();
          this.kovalar.set(a, k);
        }
      }
      if (e instanceof OlcumFonksiyonuYok) {
        if (this.susKadar === 0) log.warn("Sağlayıcı ölçümleri yazılamıyor: veritabanı 2026-11-29d değil (10 dk sonra yeniden)");
        this.susKadar = this.simdi() + SUSMA_MS;
        return;
      }
      log.warn("Sağlayıcı ölçümleri yazılamadı (sonra yeniden denenecek)", {
        error: e instanceof Error ? e.message : String(e), kova: parti.length,
      });
    }
  }

  baslat(araMs = 60_000): void {
    if (this.zamanlayici) return;
    this.zamanlayici = setInterval(() => { void this.bosalt(); }, araMs);
    this.zamanlayici.unref?.();
  }

  /** Kapanış: zamanlayıcıyı durdur, kalanı bir kez daha yazmayı dene */
  async durdur(): Promise<void> {
    if (this.zamanlayici) { clearInterval(this.zamanlayici); this.zamanlayici = null; }
    this.susKadar = 0;
    await this.bosalt().catch(() => {});
  }
}

/** Piyasa yanıtındaki kalem sayısı (dizi ya da { data: [...] }) */
export function kalemSayisi(veri: unknown): number {
  if (Array.isArray(veri)) return veri.length;
  if (veri && typeof veri === "object") {
    const d = (veri as Record<string, unknown>).data;
    if (Array.isArray(d)) return d.length;
    const ic = Object.values(veri as Record<string, unknown>).find(Array.isArray);
    if (Array.isArray(ic)) return ic.length;
    return 1;
  }
  return veri == null ? 0 : 1;
}
