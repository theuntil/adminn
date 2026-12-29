import { log } from "../lib/logger.js";

/**
 * YETİM DOSYA TARAMASI — TUR TUR, KALDIĞI YERDEN.
 *
 * ┌─ BÜYÜK DEPODA YENİ KLASÖRLERE HİÇ SIRA GELMİYORDU ⚠️ ──────────┐
 * │ Eski tarama günde bir `media/` önekini BAŞTAN 50 bin nesne     │
 * │ listeliyordu. Liste alfabetik; yüz binlerce dosyalık depoda    │
 * │ hep en eski 50 bine bakıyor, sonrasını hiç görmüyordu.         │
 * │ `news/` (panelden yüklenen haber medyası) hiç taranmıyordu:    │
 * │ kalıcı silinen taslağın klasörü sonsuza kadar kalıyordu.        │
 * │                                                                   │
 * │ Artık her önek için imleç veritabanında (`depo_tarama`):       │
 * │ her çalışma sınırlı sayıda nesneyi kaldığı yerden listeliyor,   │
 * │ sona gelince tur tamamlanıyor. Tur sürerken tarama yarım        │
 * │ saatte bir çalışıyor (`should_run_orphan_sweep`).                │
 * └───────────────────────────────────────────────────────────────────┘
 *
 * ⚠ 24 SAATTEN YENİ KLASÖRE DOKUNULMUYOR: bot dosyayı yükleyip satırı
 *   sonra yazıyor, panel de yüklemeyi kayıttan önce yapıyor. Arada
 *   "yetim" görünen taze klasör silinmesin.
 * ⚠ KARAR VERİTABANINDA: `media/` klasörü bir medya satırında mı
 *   (`storage_keys_exist`), `news/<haber>/` klasörünün haberi var mı
 *   (`haber_klasoru_yetimlerini_kuyruga`). Burada yalnız listeleniyor.
 */

export type TaramaOneki = "media/" | "news/";

/**
 * 53 · TEK DOSYALI ÖNEKLER: alan görselleri, reklam görselleri, kapaklar, avatarlar, konu dosyaları, kitaplık.
 * `editor/` ve `mail/` YOK: haber metninde ve postada adresle duruyorlar, hiçbir satırda anahtar olarak değil.
 */
export type TekOnek = "varlik/" | "kg/" | "reklam/" | "avatar/" | "kapak/" | "konu/" | "library/";
export const TEK_ONEKLER: readonly TekOnek[] = ["varlik/", "kg/", "reklam/", "avatar/", "kapak/", "konu/", "library/"];

export interface Nesne {
  key: string;
  degisti: Date | null;
}

export interface Sayfa {
  nesneler: Nesne[];
  sonAnahtar: string | null;
  bitti: boolean;
}

export type Listeleyici = (onek: string, sonraki: string | undefined, enCok: number) => Promise<Sayfa>;

export type Rpc = (
  ad: string,
  arg: Record<string, unknown>,
) => Promise<{ data: unknown; error: { message: string; code?: string } | null }>;

export interface TaramaSonucu {
  onek: TaramaOneki | TekOnek;
  taranan: number;
  yetim: number;
  bitti: boolean;
  /** Veritabanı taramayı bilmiyor (eski kurulum) */
  desteksiz?: boolean;
}

/** Klasör derinliği: `media/YYYY/MM/DD/KOD/ANAHTAR` (6) · `news/YYYY/MM/DD/<haber>/` (5 + "/") */
const DERINLIK: Record<TaramaOneki, number> = { "media/": 6, "news/": 5 };

/**
 * Nesneleri klasöre indir; her klasörün EN YENİ dosyasının zamanı.
 * Klasör derinliğinden sığ anahtarlar (köke atılmış dosya) atlanıyor.
 */
export function klasorlereAyir(onek: TaramaOneki, nesneler: readonly Nesne[]): Map<string, number> {
  const d = DERINLIK[onek];
  const out = new Map<string, number>();
  for (const n of nesneler) {
    if (!n.key.startsWith(onek)) continue;
    const parcalar = n.key.split("/");
    if (parcalar.length < d + 1 || parcalar.slice(0, d).some((p) => p === "")) continue;
    const klasor = onek === "news/"
      ? parcalar.slice(0, d).join("/") + "/"
      : parcalar.slice(0, d).join("/");
    /* Zamanı bilinmeyen dosya "yeni" sayılıyor: emin olunamayan klasör silinmesin */
    const t = n.degisti ? n.degisti.getTime() : Number.POSITIVE_INFINITY;
    const onceki = out.get(klasor);
    if (onceki === undefined || t > onceki) out.set(klasor, t);
  }
  return out;
}

export class YetimTarayici {
  constructor(
    private readonly rpc: Rpc,
    private readonly listele: Listeleyici,
    private readonly ayar: { butce?: number; yasEsigiMs?: number; simdi?: () => number; parca?: number } = {},
  ) {}

  async onekTara(onek: TaramaOneki, signal?: AbortSignal): Promise<TaramaSonucu> {
    const butce = this.ayar.butce ?? 20_000;
    const esik = (this.ayar.simdi?.() ?? Date.now()) - (this.ayar.yasEsigiMs ?? 24 * 3600_000);
    const parca = this.ayar.parca ?? 200;

    const im = await this.rpc("depo_tarama_imlec", { p_onek: onek });
    if (im.error) {
      log.warn("Depo taraması imleci okunamadı", { onek, hata: im.error.message });
      return { onek, taranan: 0, yetim: 0, bitti: false, desteksiz: true };
    }
    const imlec = typeof im.data === "string" && im.data ? im.data : undefined;

    const sayfa = await this.listele(onek, imlec, butce);
    const klasorler = [...klasorlereAyir(onek, sayfa.nesneler)]
      .filter(([, t]) => t < esik)
      .map(([k]) => k);

    let yetim = 0;
    for (let i = 0; i < klasorler.length; i += parca) {
      if (signal?.aborted) break;
      const dilim = klasorler.slice(i, i + parca);
      if (onek === "media/") {
        const { data, error } = await this.rpc("storage_keys_exist", { p_keys: dilim });
        if (error) { log.warn("Yetim sorgusu başarısız", { onek, hata: error.message }); break; }
        const eksik = ((data ?? []) as { storage_key: string; exists_in_db: boolean }[])
          .filter((r) => !r.exists_in_db)
          .map((r) => r.storage_key);
        if (eksik.length > 0) {
          const e = await this.rpc("enqueue_orphans", { p_keys: eksik });
          if (e.error) { log.warn("Yetimler kuyruğa alınamadı", { onek, hata: e.error.message }); break; }
          yetim += eksik.length;
        }
      } else {
        const { data, error } = await this.rpc("haber_klasoru_yetimlerini_kuyruga", { p_klasorler: dilim });
        if (error) { log.warn("Haber klasörü yetim sorgusu başarısız", { onek, hata: error.message }); break; }
        yetim += Number(data ?? 0) || 0;
      }
    }

    /* Yarıda kesildiyse imleç ilerlemiyor: aynı sayfa bir dahaki sefere yeniden */
    if (signal?.aborted) return { onek, taranan: 0, yetim, bitti: false };

    const ilerle = await this.rpc("depo_tarama_ilerle", {
      p_onek: onek,
      p_imlec: sayfa.bitti ? "" : (sayfa.sonAnahtar ?? imlec ?? ""),
      p_taranan: sayfa.nesneler.length,
      p_yetim: yetim,
      p_bitti: sayfa.bitti,
    });
    if (ilerle.error) log.warn("Depo taraması imleci yazılamadı", { onek, hata: ilerle.error.message });

    return { onek, taranan: sayfa.nesneler.length, yetim, bitti: sayfa.bitti };
  }

  /**
   * ┌─ 53 · TEK DOSYALI ÖNEKLER — KALDIĞI YERDEN ⚠️ ─────────────────────┐
   * │ Alan değişince ya da kayıt silinince tetikleyici eski dosyayı       │
   * │ kuyruğa atıyor. Bu tur geride kalanları topluyor: kaydedilmeden     │
   * │ bırakılan yüklemeler (pencere kapandı, kayıt düştü) ve 53'ten önce  │
   * │ R2'nin reddettiği çoklu silme yüzünden hiç silinemeyenler.          │
   * │                                                                       │
   * │ ⚠ KARAR VERİTABANINDA (`depo_yetimleri`): dosya ya da ÜST YOLU      │
   * │   (videonun türevleri `library/a.mp4/video.mp4`) bir alanda,         │
   * │   kitaplıkta, kapak galerisinde ya da bir medya satırında            │
   * │   kullanılıyorsa yetim değil.                                         │
   * │ ⚠ 24 SAATTEN YENİ ya da zamanı bilinmeyen dosyaya dokunulmuyor.     │
   * │ ⚠ Sorgu düşerse imleç İLERLEMİYOR: aynı sayfa bir dahaki sefere.    │
   * └───────────────────────────────────────────────────────────────────────┘
   */
  async tekDosyaTara(onek: TekOnek, signal?: AbortSignal): Promise<TaramaSonucu> {
    const butce = this.ayar.butce ?? 20_000;
    const esik = (this.ayar.simdi?.() ?? Date.now()) - (this.ayar.yasEsigiMs ?? 24 * 3600_000);
    const parca = this.ayar.parca ?? 200;

    const im = await this.rpc("depo_tarama_imlec", { p_onek: onek });
    if (im.error) {
      log.warn("Depo taraması imleci okunamadı", { onek, hata: im.error.message });
      return { onek, taranan: 0, yetim: 0, bitti: false, desteksiz: true };
    }
    const imlec = typeof im.data === "string" && im.data ? im.data : undefined;

    const sayfa = await this.listele(onek, imlec, butce);
    const adaylar = sayfa.nesneler
      .filter((n) => n.key.startsWith(onek) && n.degisti !== null && n.degisti.getTime() < esik)
      .map((n) => n.key);

    let yetim = 0;
    for (let i = 0; i < adaylar.length; i += parca) {
      if (signal?.aborted) return { onek, taranan: 0, yetim, bitti: false };
      const dilim = adaylar.slice(i, i + parca);
      const { data, error } = await this.rpc("depo_yetimleri", { p_keys: dilim });
      if (error) {
        log.warn("Yetim sorgusu başarısız", { onek, hata: error.message });
        return { onek, taranan: 0, yetim, bitti: false };
      }
      const istenen = new Set(dilim);
      const bulunan = (Array.isArray(data) ? data : []).filter((k): k is string => typeof k === "string" && istenen.has(k));
      if (bulunan.length > 0) {
        const e = await this.rpc("enqueue_orphans", { p_keys: bulunan });
        if (e.error) {
          log.warn("Yetimler kuyruğa alınamadı", { onek, hata: e.error.message });
          return { onek, taranan: 0, yetim, bitti: false };
        }
        yetim += bulunan.length;
      }
    }

    const ilerle = await this.rpc("depo_tarama_ilerle", {
      p_onek: onek,
      p_imlec: sayfa.bitti ? "" : (sayfa.sonAnahtar ?? imlec ?? ""),
      p_taranan: sayfa.nesneler.length,
      p_yetim: yetim,
      p_bitti: sayfa.bitti,
    });
    if (ilerle.error) log.warn("Depo taraması imleci yazılamadı", { onek, hata: ilerle.error.message });

    return { onek, taranan: sayfa.nesneler.length, yetim, bitti: sayfa.bitti };
  }
}
