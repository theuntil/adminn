/**
 * Piyasa anlık görüntü döngüsü (yama 278).
 *
 * ┌─ NASIL ──────────────────────────────────────────────────────┐
 * │ Her veri türü (kurlar, madenler, kripto, altınlar, döviz      │
 * │ serileri) zamanı gelince ÖNCELİK SIRASIYLA o türü veren etkin │
 * │ sağlayıcılara soruluyor; ilk dolu yanıt `piyasa_anlik`'e      │
 * │ yazılıyor. Biri düşerse sıradaki deneniyor (yedekleme).       │
 * │ Üç kez üst üste düşen sağlayıcı 5 dk atlanıyor (devre kesici)│
 * │ ki her türde boşuna zaman aşımı beklenmesin.                 │
 * │ Site bu tabloyu okuyor: trafik ne olursa olsun sağlayıcıya   │
 * │ sabit sayıda istek gidiyor, sitede anahtar kalmıyor.         │
 * │ Açılışta mevcut görüntülerin yaşı okunuyor: yeniden başlatma  │
 * │ kotayı boşuna harcamasın.                                    │
 * └──────────────────────────────────────────────────────────────┘
 */
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BotError } from "../../lib/errors.js";
import { log } from "../../lib/logger.js";
import type { RateLimiter } from "../../lib/rate-limit.js";
import type { SaglayiciDeposu } from "../depo.js";
import { kalemSayisi, type OlcumKaydedici } from "../olcum.js";
import type { SaglayiciKaydi, SinamaSonucu } from "../tipler.js";
import { CoinGeckoSaglayici } from "./coingecko.js";
import { MarketCoreSaglayici } from "./marketcore.js";
import { PiyasalarSaglayici } from "./piyasalar.js";
import { TcmbSaglayici } from "./tcmb.js";
import { seciliSeriKodu } from "./tipler.js";
import type { PiyasaSaglayici, PiyasaTur } from "./tipler.js";
import { calismaAyari, denemeli, tavanIletisi, turkiyeGunu } from "../calisma.js";

/* yama 316: manifestteki öntanımlarla aynı (saglayicilar/turler/{piyasalar,marketcore,tcmb,coingecko}.json) */
export const PIYASA_CALISMA = { zamanAsimiSn: 15, yenidenDeneme: 1 } as const;

export const SERI_KODLARI = ["USD", "EUR", "GBP", "CHF", "JPY", "SAR", "AUD", "CAD", "CNY", "RUB", "AZN", "KWD", "QAR", "AED"];
export const SERI_GUN = 400;
/** 78: grafiği olan maden ve kriptolar (geçmişi sağlayıcıdan; vermeyen sağlayıcı atlanır) */
export const EK_SERI_KODLARI = ["altin", "gumus", "platin", "paladyum", "BTC", "ETH", "XRP", "SOL", "BNB"];
/** 78: panelde seçilenlerin geçmişi en çok bu kadar sembol için istenir (gerisi gün gün birikir) */
export const SECILI_SERI_SINIRI = 120;
/** 37: kaynağın vermediği seri (boş yanıt) yeniden ne zaman sorulur */
export const VERI_YOK_ARALIK_MS = 12 * 3600_000;
const ANLIK_TURLER: PiyasaTur[] = ["kurlar", "madenler", "kripto", "altinlar"];
const KESICI_ESIK = 3;
const KESICI_SURE_MS = 5 * 60_000;

/** 78: anahtarın yetkisi olmayan ya da tanınmayan sembol (kalıcı hata) "veri yok" sayılır: sağlayıcının kesicisi açılmaz */
async function kaliciysaYok<T>(soz: Promise<T | null> | undefined): Promise<T | null> {
  if (!soz) return null;
  try {
    return await soz;
  } catch (e) {
    if (e instanceof BotError && !e.retryable) return null;
    throw e;
  }
}

interface Kesici { ardisik: number; acikKadar: number; sonDurumYazimi: number; sonHata: string | null }

function imza(k: SaglayiciKaydi): string {
  const sir = createHash("sha256").update(JSON.stringify(Object.entries(k.sirlar).sort())).digest("hex");
  return JSON.stringify([k.tip, k.oncelik, k.ayar, sir, k.cozulemeyen]);
}

export class PiyasaDongusu {
  private nesneler = new Map<string, { imza: string; s: PiyasaSaglayici }>();
  private sonraki = new Map<string, number>();
  private geriCekilme = new Map<string, number>();
  private kesiciler = new Map<string, Kesici>();
  private acilisOkundu = false;
  /** yama 316: birincile dönülmeyecekse veri türünün son başarılı sağlayıcısı */
  private yapiskan = new Map<string, string>();
  private tavanYazildi = new Map<string, string>();

  constructor(
    private readonly sb: SupabaseClient,
    private readonly depo: SaglayiciDeposu,
    private readonly kisici: RateLimiter,
    private readonly fetchFn: typeof fetch = globalThis.fetch,
    private readonly yaz: (tur: string, veri: unknown, saglayici: string) => Promise<void> =
      async (tur, veri, saglayici) => {
        const { error } = await this.sb.rpc("kb_piyasa_anlik_yaz", { p_tur: tur, p_veri: veri, p_saglayici: saglayici });
        if (error) throw new Error(`kb_piyasa_anlik_yaz: ${error.message}`);
      },
    /** yama 280: sağlayıcı ölçümleri */
    private readonly olcum?: OlcumKaydedici,
    /** sınavlar için: yeniden deneme beklemesi */
    private readonly bekletme?: (ms: number) => Promise<void>,
  ) {}

  kur(k: SaglayiciKaydi): PiyasaSaglayici | null {
    switch (k.tip) {
      case "piyasalar": return new PiyasalarSaglayici(k, this.kisici, this.fetchFn);
      case "marketcore": return new MarketCoreSaglayici(k, this.kisici, this.fetchFn);
      case "tcmb": return new TcmbSaglayici(k, this.kisici, this.fetchFn);
      case "coingecko": return new CoinGeckoSaglayici(k, this.kisici, this.fetchFn);
      default: return null;
    }
  }

  /** Etkin ve hazır sağlayıcılar, öncelik sırasıyla */
  saglayicilar(): PiyasaSaglayici[] {
    const out: PiyasaSaglayici[] = [];
    const goruldu = new Set<string>();
    for (const k of this.depo.piyasaKayitlari()) {
      goruldu.add(k.id);
      const i = imza(k);
      let n = this.nesneler.get(k.id);
      if (!n || n.imza !== i) {
        const s = this.kur(k);
        if (!s) continue;
        n = { imza: i, s };
        this.nesneler.set(k.id, n);
        this.kesiciler.delete(k.id);
      }
      if (!n.s.eksik()) out.push(n.s);
    }
    for (const id of [...this.nesneler.keys()]) if (!goruldu.has(id)) this.nesneler.delete(id);
    return out;
  }

  /** SinanabilirBulucu: kapalı olsa da */
  sinanacak(id: string): { sina(signal?: AbortSignal): Promise<SinamaSonucu> } | null {
    const k = this.depo.kayit(id);
    return k && k.tur === "piyasa" ? this.kur(k) : null;
  }

  private kesici(id: string): Kesici {
    let k = this.kesiciler.get(id);
    if (!k) { k = { ardisik: 0, acikKadar: 0, sonDurumYazimi: 0, sonHata: null }; this.kesiciler.set(id, k); }
    return k;
  }

  private async acilisYaslari(): Promise<void> {
    if (this.acilisOkundu) return;
    this.acilisOkundu = true;
    const { data, error } = await this.sb.from("piyasa_anlik").select("tur, alindi, saglayici");
    if (error || !Array.isArray(data)) return;
    for (const r of data as Array<{ tur: string; alindi: string; saglayici: string }>) {
      const s = this.nesneler.get(r.saglayici)?.s;
      const tur = (r.tur.startsWith("seri:") ? "seri" : r.tur) as PiyasaTur;
      const aralik = s ? s.aralikSn(tur) : 60;
      const yas = Date.now() - new Date(r.alindi).getTime();
      if (Number.isFinite(yas) && yas >= 0) this.sonraki.set(r.tur, Date.now() + Math.max(0, aralik * 1000 - yas));
    }
  }

  private async durumBildir(s: PiyasaSaglayici, ok: boolean, ileti: string | null): Promise<void> {
    const k = this.kesici(s.kayit.id);
    /* dakikada en çok bir yazım: kripto her dakika dönüyor */
    if (Date.now() - k.sonDurumYazimi < 60_000 && ok) return;
    k.sonDurumYazimi = Date.now();
    await this.depo.durumYaz(s.kayit.id, ok, ileti).catch(() => {});
  }

  /** Bir veri türü (ya da seri) için yedeklemeli çekim */
  private async cek(
    anahtar: string, tur: PiyasaTur, liste: PiyasaSaglayici[],
    calistir: (s: PiyasaSaglayici, signal: AbortSignal) => Promise<unknown | null>, signal: AbortSignal,
  ): Promise<void> {
    let adaylar = liste.filter((s) => s.yetenekler.has(tur));
    if (adaylar.length === 0) return;
    /* 37: seride "veri yok" (kaynak o kuru vermiyor, ör. SAR) hata değildir: sayılmaz, kesici açılmaz, uyarı gitmez */
    let denenen = 0, veriYok = 0;
    /* yama 316: birincil "birincile dön" kapalıysa son çalışan yedekle devam */
    const y = this.yapiskan.get(anahtar);
    if (y && adaylar.length > 1 && !calismaAyari(adaylar[0].kayit.ayar, PIYASA_CALISMA).birincileDon) {
      const t = adaylar.find((x) => x.kayit.id === y);
      if (t) adaylar = [t, ...adaylar.filter((x) => x !== t)];
    }
    for (const s of adaylar) {
      if (signal.aborted) return;
      const k = this.kesici(s.kayit.id);
      if (k.acikKadar > Date.now()) continue;
      denenen++;
      const C = calismaAyari(s.kayit.ayar, PIYASA_CALISMA);
      const g = this.olcum?.gunluk;
      if (g?.doldu(s.kayit.id, C.gunlukTavan)) {
        const gun = turkiyeGunu(Date.now());
        if (this.tavanYazildi.get(s.kayit.id) !== gun) {
          this.tavanYazildi.set(s.kayit.id, gun);
          await this.depo.durumYaz(s.kayit.id, false, tavanIletisi(g.sayi(s.kayit.id), C.gunlukTavan), null, "KOTA_ASILDI").catch(() => {});
        }
        continue;
      }
      const t0 = Date.now();
      let sayildi = false;
      try {
        /* yama 316: yanıt bekleme süresi ve geçici hatada yeniden deneme (sağlayıcının ayarı) */
        const veri = await denemeli((sig) => calistir(s, sig), {
          deneme: C.yenidenDeneme, zamanAsimiMs: C.zamanAsimiMs, signal,
          ...(this.bekletme ? { beklet: this.bekletme } : {}),
        });
        if (veri == null) {
          if (tur === "seri") {
            this.olcum?.kaydet(s.kayit.id, { ok: true, ms: Date.now() - t0, oge: 0 });
            sayildi = true;
            veriYok++;
            continue;
          }
          throw new Error("boş yanıt");
        }
        /* yama 280: sağlayıcının yanıtı ölçülüyor (veritabanı yazımı değil) */
        this.olcum?.kaydet(s.kayit.id, { ok: true, ms: Date.now() - t0, oge: kalemSayisi(veri) });
        sayildi = true;
        await this.yaz(anahtar, veri, s.kayit.id);
        k.ardisik = 0;
        k.sonHata = null;
        this.yapiskan.set(anahtar, s.kayit.id);
        this.sonraki.set(anahtar, Date.now() + s.aralikSn(tur) * 1000);
        this.geriCekilme.delete(anahtar);
        await this.durumBildir(s, true, null);
        return;
      } catch (e) {
        const ileti = e instanceof Error ? e.message : String(e);
        if (this.yapiskan.get(anahtar) === s.kayit.id) this.yapiskan.delete(anahtar);
        if (!sayildi && !signal.aborted) this.olcum?.kaydet(s.kayit.id, { ok: false, ms: Date.now() - t0 });
        k.ardisik++;
        k.sonHata = ileti;
        if (k.ardisik >= KESICI_ESIK) {
          k.acikKadar = Date.now() + KESICI_SURE_MS;
          log.warn("Piyasa sağlayıcısı 5 dk atlanacak (üst üste hata)", {
            saglayici: s.kayit.id, tur: anahtar, ardisik: k.ardisik, hata: ileti,
          });
        } else {
          log.warn("Piyasa sağlayıcısı başarısız, sıradakine geçiliyor", {
            saglayici: s.kayit.id, tur: anahtar, hata: ileti,
          });
        }
        await this.durumBildir(s, false, `${anahtar}: ${ileti}`);
      }
    }
    /* 37: denenen her kaynakta bu seri yok: yarım gün sonra yeniden bakılır (geri çekilme ve hata yok) */
    if (denenen > 0 && veriYok === denenen) {
      this.sonraki.set(anahtar, Date.now() + VERI_YOK_ARALIK_MS);
      this.geriCekilme.delete(anahtar);
      return;
    }
    /* hepsi düştü: 1, 2, 4 … 15 dk sonra yeniden */
    const n = (this.geriCekilme.get(anahtar) ?? 0) + 1;
    this.geriCekilme.set(anahtar, n);
    this.sonraki.set(anahtar, Date.now() + Math.min(15 * 60_000, 60_000 * 2 ** (n - 1)));
  }

  /** 36: panelde seçilen MarketCore sembolleri ve sitede gösterilecek sınıflar (site_settings) */
  private async secim(): Promise<{ semboller: Array<{ key: string; label: string; sinif: string | null }>; siniflar: string[] | null }> {
    let data: unknown = null;
    try {
      const r = await this.sb.from("site_settings").select("ticker_symbols, piyasa_siniflari").maybeSingle();
      if (r.error) return { semboller: [], siniflar: null };
      data = r.data;
    } catch {
      return { semboller: [], siniflar: null };
    }
    if (!data) return { semboller: [], siniflar: null };
    const d = data as { ticker_symbols?: unknown; piyasa_siniflari?: unknown };
    const semboller = (Array.isArray(d.ticker_symbols) ? d.ticker_symbols : [])
      .map((x) => (x ?? {}) as Record<string, unknown>)
      .filter((x) => x.source === "marketcore" && typeof x.key === "string")
      .map((x) => ({ key: String(x.key), label: typeof x.label === "string" ? x.label : String(x.key), sinif: typeof x.sinif === "string" ? x.sinif : null }))
      .slice(0, 200);
    const siniflar = Array.isArray(d.piyasa_siniflari) ? d.piyasa_siniflari.filter((x): x is string => typeof x === "string").slice(0, 30) : null;
    return { semboller, siniflar };
  }

  /** Seçilenler dakikada bir okunur (tur her birkaç saniyede bir döner) */
  private seciliSeri: { an: number; liste: Array<{ key: string }> } = { an: 0, liste: [] };
  private async seriSembolleri(): Promise<Array<{ key: string }>> {
    if (Date.now() - this.seciliSeri.an > 60_000) {
      this.seciliSeri = { an: Date.now(), liste: (await this.secim()).semboller.slice(0, SECILI_SERI_SINIRI) };
    }
    return this.seciliSeri.liste;
  }

  async tur(signal: AbortSignal): Promise<void> {
    await this.depo.yenile();
    if (this.depo.veritabaniEski) return;
    const liste = this.saglayicilar();
    if (liste.length === 0) return;
    await this.acilisYaslari();
    const simdi = Date.now();

    for (const tur of ANLIK_TURLER) {
      if ((this.sonraki.get(tur) ?? 0) > simdi) continue;
      await this.cek(tur, tur, liste, (s, sig) => {
        switch (tur) {
          case "kurlar": return s.kurlar?.(sig) ?? Promise.resolve(null);
          case "madenler": return s.madenler?.(sig) ?? Promise.resolve(null);
          case "kripto": return s.kripto?.(sig) ?? Promise.resolve(null);
          case "altinlar": return s.altinlar?.(sig) ?? Promise.resolve(null);
          default: return Promise.resolve(null);
        }
      }, signal);
    }

    /* 36: sağlayıcının kendi listesi (panelde seçim için) ve seçilenlerin fiyatı (site için) */
    if ((this.sonraki.get("katalog") ?? 0) <= Date.now()) {
      await this.cek("katalog", "katalog", liste, (s, sig) => s.katalog?.(sig) ?? Promise.resolve(null), signal);
    }
    if ((this.sonraki.get("teklif") ?? 0) <= Date.now()) {
      const secim = await this.secim();
      if (secim.semboller.length) {
        await this.cek("teklif", "teklif", liste, async (s, sig) => {
          const d = await (s.teklifler?.(secim.semboller.map((x) => x.key), sig) ?? Promise.resolve(null));
          if (!d) return null;
          const fiyat = new Map(d.map((x) => [x.symbol, x]));
          return {
            siniflar: secim.siniflar,
            data: secim.semboller.flatMap((x) => {
              const f = fiyat.get(x.key.toUpperCase());
              return f ? [{ ...f, label: x.label, sinif: x.sinif }] : [];
            }),
          };
        }, signal);
      } else {
        this.sonraki.set("teklif", Date.now() + 60_000);
      }
    }

    for (const kod of SERI_KODLARI) {
      const anahtar = `seri:${kod}`;
      if ((this.sonraki.get(anahtar) ?? 0) > Date.now()) continue;
      await this.cek(anahtar, "seri", liste, async (s, sig) => {
        const noktalar = await (s.seri?.(kod, SERI_GUN, sig) ?? Promise.resolve(null));
        return noktalar && noktalar.length ? { data: noktalar } : null;
      }, signal);
    }

    /*
     * 78: maden, kripto ve panelde seçilen değerlerin günlük geçmişi. Önceden yalnız döviz serisi alınıyordu; seçilen
     * bir değerin (XU100, parite, hisse) grafiği uygulamada hiç çizilmiyordu. Görüntü yazılınca veritabanı seriyi
     * geçmişe işler (kb_piyasa_seri_isle).
     */
    const ekListe = liste.filter((s) => s.ekSeri);
    if (ekListe.length) {
      for (const kod of EK_SERI_KODLARI) {
        const anahtar = `seri:${kod}`;
        if ((this.sonraki.get(anahtar) ?? 0) > Date.now()) continue;
        await this.cek(anahtar, "seri", ekListe, async (s, sig) => {
          const noktalar = await kaliciysaYok(s.ekSeri?.(kod, SERI_GUN, sig));
          return noktalar && noktalar.length ? { data: noktalar } : null;
        }, signal);
      }
    }
    const sembolListe = liste.filter((s) => s.sembolSerisi);
    if (sembolListe.length) {
      for (const x of await this.seriSembolleri()) {
        if (signal.aborted) return;
        const anahtar = `seri:${seciliSeriKodu(x.key)}`;
        if (anahtar === "seri:MC" || (this.sonraki.get(anahtar) ?? 0) > Date.now()) continue;
        await this.cek(anahtar, "seri", sembolListe, async (s, sig) => {
          const noktalar = await kaliciysaYok(s.sembolSerisi?.(x.key, SERI_GUN, sig));
          return noktalar && noktalar.length ? { data: noktalar } : null;
        }, signal);
      }
    }
  }
}
