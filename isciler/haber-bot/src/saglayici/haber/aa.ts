/**
 * AA — Anadolu Ajansı Abone Haber API (yama 278).
 *
 * ┌─ KURALLAR (AA belgesi, bölüm 3) ─────────────────────────────┐
 * │ • Her istekte Basic Auth; giriş ucu yok. Bilgi sınaması:      │
 * │   GET /abone/subscription 200 + dolu sonuç.                    │
 * │ • İKİ İSTEK ARASI EN AZ 500 ms — TEK, PAYLAŞILAN kısıcı        │
 * │   ("aa:api", 550 ms). Medya indirmeleri de aynı kısıcıdan      │
 * │   geçiyor (medyaIstegi). Paralel istek YOK.                    │
 * │ • Arama ile indirme aynı çıkış IP'sinden: ikisini de bu bot    │
 * │   yapıyor; AA bağlantısı hiçbir zaman okura verilmiyor.        │
 * │ • Kapsam dışı biçim 403: o belge atlanıyor, tur sürüyor.       │
 * │ • Hız sınırı ihlalinde 200 ile kısa metin ("…sn sonra tekrar   │
 * │   deneyiniz") gelebiliyor: geçici hata sayılıyor.              │
 * │ • Bütün tarihler UTC (YYYY-MM-DDTHH:MM:SSZ).                    │
 * └──────────────────────────────────────────────────────────────┘
 *
 * YOKLAMA: pencere = son başarılı bitiş − 3 dk → şimdi (ilk turda
 * `ilk_pencere_dk`). Pencere en fazla 24 saat. Veritabanında olan
 * kimlikler hiç indirilmiyor. Geçici hata olan turda pencere
 * ilerlemiyor (kaçan haber olmasın); kalıcı hatalı belge atlanıyor.
 *
 * 32 (M-02): bilinen haberin aramadaki tarihi kayıttaki kaynak sürümünden yeniyse belge yeniden alınır
 * (turda en çok 20): yeni sürüm haberi günceller — yayındaysa "İnceleme gerekli" işaretlenir, bekleyen son
 * dakika bildirimi durur; belge iptal edilmişse (pubStatus canceled/withheld) haber silinmez, işaretlenir.
 * Doğrudan yayın öntanımda KAPALI (haber editör onayına düşer).
 */
import { BotError } from "../../lib/errors.js";
import { log } from "../../lib/logger.js";
import { RateLimiter, sleep, withRetry } from "../../lib/rate-limit.js";
import type { ParseResult, ParsedItem } from "../../parser/types.js";
import { ayarMantik, ayarMetin, ayarSayi, kodListesi, metinOku, zamanliFetch } from "../http.js";
import type {
  HaberGetirBaglami, HaberGetirSonucu, HaberSaglayici, MedyaIstekAyari, SaglayiciKaydi, SinamaSonucu,
} from "../tipler.js";
import { AA_TABAN, newsmlCoz } from "./aa-newsml.js";

export const AA_KISICI = "aa:api";
export const AA_ARALIK_MS = 550;
const SAYFA = 100;
const EN_FAZLA_SAYFA = 10;
const ORTUSME_MS = 3 * 60_000;
const EN_UZUN_PENCERE_MS = 24 * 3600_000;
/** 32 (M-02): turda yeniden alınacak en çok güncellenmiş belge (abonelik kotası) */
const GUNCELLEME_TAVANI = 20;

export interface AaSonucSatiri { id: string; type: string; date?: string; title?: string; group_id?: string }

interface AaJson<T> { response?: { success?: boolean; code?: number; message?: string }; data?: T }

const HIZ_METNI = /sn sonra tekrar|saniye sonra tekrar|tekrar deneyiniz/i;

function utc(d: Date): string {
  return d.toISOString().replace(/\.\d{3}Z$/, "Z");
}

export class AaIstemcisi {
  constructor(
    private readonly kullanici: string,
    private readonly parola: string,
    private readonly kisici: RateLimiter,
    private readonly fetchFn: typeof fetch = globalThis.fetch,
  ) {}

  get yetki(): string {
    return "Basic " + Buffer.from(`${this.kullanici}:${this.parola}`, "utf8").toString("base64");
  }

  private async ham(yol: string, init: RequestInit, zamanAsimiMs: number, signal?: AbortSignal): Promise<Response> {
    await this.kisici.acquire(AA_KISICI, AA_ARALIK_MS, signal);
    return zamanliFetch(`${AA_TABAN}${yol}`, {
      ...init,
      redirect: "manual",
      headers: { ...(init.headers as Record<string, string> | undefined), Authorization: this.yetki },
    }, zamanAsimiMs, signal, "feed_fetch", this.fetchFn);
  }

  private durumHatasi(status: number, yol: string): BotError {
    if (status === 401) {
      return new BotError("AA kullanıcı adı ya da parola hatalı (401)", {
        kind: "feed_fetch", retryable: false, critical: true, code: "AA_401", context: { yol },
      });
    }
    if (status === 403) {
      return new BotError("AA bu içeriğe ya da biçime izin vermiyor (403, abonelik kapsamı)", {
        kind: "feed_fetch", retryable: false, code: "AA_403", context: { yol },
      });
    }
    if (status === 429) {
      return new BotError("AA hız sınırı (429)", { kind: "feed_fetch", retryable: true, code: "AA_429" });
    }
    if (status >= 500) {
      return new BotError(`AA sunucu hatası (${status})`, { kind: "feed_fetch", retryable: true, code: `AA_${status}` });
    }
    return new BotError(`AA beklenmeyen yanıt (${status})`, { kind: "feed_fetch", retryable: false, code: `AA_${status}` });
  }

  /** JSON uç (search, subscription, discover) — `response.success` de denetleniyor */
  async json<T>(yol: string, govde?: Record<string, string>, signal?: AbortSignal): Promise<T> {
    return withRetry(async () => {
      const res = await this.ham(yol, govde
        ? {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
          body: new URLSearchParams(govde).toString(),
        }
        : { method: "GET", headers: { Accept: "application/json" } }, 30_000, signal);
      if (!res.ok) {
        await res.body?.cancel().catch(() => {});
        throw this.durumHatasi(res.status, yol);
      }
      const metin = await metinOku(res, 8 * 1024 * 1024);
      let j: AaJson<T>;
      try { j = JSON.parse(metin) as AaJson<T>; } catch {
        if (HIZ_METNI.test(metin)) {
          throw new BotError("AA hız sınırı metni döndü", { kind: "feed_fetch", retryable: true, code: "AA_HIZ" });
        }
        throw new BotError("AA JSON yerine başka bir şey döndü", { kind: "feed_parse", retryable: true, code: "AA_JSON" });
      }
      const kod = Number(j.response?.code ?? 200);
      if (j.response?.success === false || kod >= 400) throw this.durumHatasi(kod, yol);
      return (j.data ?? {}) as T;
    }, { attempts: 3, baseMs: 1000, capMs: 8000, signal });
  }

  /** NewsML belgesi (metin). Hata durumunda AA JSON döndürebiliyor. */
  async belge(id: string, bicim: string, signal?: AbortSignal): Promise<string> {
    const yol = `/document/${id}/${bicim}`;
    return withRetry(async () => {
      const res = await this.ham(yol, { method: "GET", headers: { Accept: "application/xml, text/xml, */*" } }, 30_000, signal);
      if (!res.ok) {
        await res.body?.cancel().catch(() => {});
        throw this.durumHatasi(res.status, yol);
      }
      const tur = (res.headers.get("content-type") ?? "").toLowerCase();
      const metin = await metinOku(res, 8 * 1024 * 1024);
      if (tur.includes("json")) {
        let j: AaJson<unknown> | null = null;
        try { j = JSON.parse(metin) as AaJson<unknown>; } catch { /* aşağıda */ }
        throw this.durumHatasi(Number(j?.response?.code ?? 500), yol);
      }
      if (!/<(?:[\w-]+:)?(newsMessage|newsItem)\b/.test(metin.slice(0, 4000))) {
        if (HIZ_METNI.test(metin.slice(0, 400))) {
          const sn = Number(metin.match(/(\d+[.,]?\d*)\s*sn/)?.[1]?.replace(",", ".") ?? 1);
          await sleep(Math.min(5000, Math.max(600, sn * 1000)));
          throw new BotError("AA hız sınırı metni döndü", { kind: "feed_fetch", retryable: true, code: "AA_HIZ" });
        }
        throw new BotError("AA belgesi NewsML değil", { kind: "item_parse", retryable: false, code: "AA_BICIM" });
      }
      return metin;
    }, { attempts: 3, baseMs: 1000, capMs: 8000, signal });
  }

  async abonelik(signal?: AbortSignal): Promise<Array<Record<string, unknown>>> {
    const d = await this.json<{ result?: Array<Record<string, unknown>> }>("/subscription", undefined, signal);
    return Array.isArray(d.result) ? d.result : [];
  }

  async ara(p: {
    baslangic: Date; bitis: Date; dil: string; kategoriler: string; oncelikler: string;
    paketler: string; offset: number; limit: number;
  }, signal?: AbortSignal): Promise<{ result: AaSonucSatiri[]; total: number }> {
    const govde: Record<string, string> = {
      start_date: utc(p.baslangic),
      end_date: utc(p.bitis),
      filter_type: "1",
      offset: String(p.offset),
      limit: String(p.limit),
    };
    if (p.dil) govde.filter_language = p.dil;
    if (p.kategoriler) govde.filter_category = p.kategoriler;
    if (p.oncelikler) govde.filter_priority = p.oncelikler;
    if (p.paketler) govde.filter_package = p.paketler;
    const d = await this.json<{ result?: AaSonucSatiri[]; total?: number }>("/search", govde, signal);
    return { result: Array.isArray(d.result) ? d.result : [], total: Number(d.total ?? 0) };
  }
}

/** Abonelikteki izinli boyutlar: tür → boyutlar (2 = fotoğraf, 3 = video) */
export function izinliBoyutlar(satirlar: Array<Record<string, unknown>>): { foto: string[]; video: string[] } {
  const foto = new Set<string>(), video = new Set<string>();
  for (const r of satirlar) {
    for (const b of Array.isArray(r.photo_size) ? r.photo_size : []) foto.add(String(b));
    for (const b of Array.isArray(r.video_size) ? r.video_size : []) video.add(String(b));
  }
  return { foto: [...foto], video: [...video] };
}

export class AaSaglayici implements HaberSaglayici {
  readonly giris;
  readonly aralikSn: number;
  private istemci: AaIstemcisi | null = null;

  constructor(
    readonly kayit: SaglayiciKaydi,
    private readonly kisici: RateLimiter,
    private readonly fetchFn: typeof fetch = globalThis.fetch,
  ) {
    this.giris = {
      tur: "genel" as const,
      kaynak: kayit.kaynakSlug || "aa",
      /* 32 (M-02): öntanım kapalı — manifestle aynı (yükseltilen sitede ayar açıkça yazılı: davranış değişmez) */
      yayinla: ayarMantik(kayit.ayar.yayinla, false),
    };
    this.aralikSn = ayarSayi(kayit.ayar.aralik_sn, 60, 30, 3600);
  }

  eksik(): string | null {
    const s = this.kayit.sirlar;
    if (s.kullanici && s.parola) return null;
    if (this.kayit.cozulemeyen.length > 0) {
      return "Şifreli bilgi çözülemedi (kasa anahtarı yok ya da değişmiş); panelden yeniden girin";
    }
    return "AA kullanıcı adı ve parolası girilmemiş";
  }

  private ist(): AaIstemcisi {
    if (!this.istemci) {
      this.istemci = new AaIstemcisi(this.kayit.sirlar.kullanici, this.kayit.sirlar.parola, this.kisici, this.fetchFn);
    }
    return this.istemci;
  }

  /** Fotoğraf boyutu: ayar "otomatik" ise abonelikte print varsa print, yoksa web */
  private boyutlar(izin: { foto: string[]; video: string[] } | null): { foto: string; video: string } {
    const istenen = ayarMetin(this.kayit.ayar.foto_boyutu, "otomatik");
    const foto = istenen !== "otomatik" ? istenen
      : !izin || izin.foto.length === 0 ? "print"
        : izin.foto.includes("print") ? "print" : izin.foto[0];
    const video = !izin || izin.video.length === 0 ? "sd" : izin.video.includes("sd") ? "sd" : izin.video[0];
    return { foto, video };
  }

  private izinOku(): { foto: string[]; video: string[] } | null {
    const a = this.kayit.durum.abonelik as { foto?: unknown; video?: unknown; alindi?: unknown } | undefined;
    if (!a || typeof a.alindi !== "string") return null;
    if (Date.now() - new Date(a.alindi).getTime() > 24 * 3600_000) return null;
    return {
      foto: Array.isArray(a.foto) ? a.foto.map(String) : [],
      video: Array.isArray(a.video) ? a.video.map(String) : [],
    };
  }

  async getir(ctx: HaberGetirBaglami): Promise<HaberGetirSonucu> {
    const ayar = this.kayit.ayar;
    const ek: Record<string, unknown> = {};

    /* Abonelik kapsamı günde bir (hangi boyutlar izinli) */
    let izin = this.izinOku();
    if (!izin) {
      izin = izinliBoyutlar(await this.ist().abonelik(ctx.signal));
      ek.abonelik = { ...izin, alindi: new Date().toISOString() };
    }
    const boyut = this.boyutlar(izin);

    const simdi = new Date();
    const sonBitis = typeof this.kayit.durum.son_bitis === "string"
      ? new Date(this.kayit.durum.son_bitis) : null;
    let baslangic = sonBitis && Number.isFinite(sonBitis.getTime())
      ? new Date(sonBitis.getTime() - ORTUSME_MS)
      : new Date(simdi.getTime() - ayarSayi(ayar.ilk_pencere_dk, 60, 5, 1440) * 60_000);
    if (simdi.getTime() - baslangic.getTime() > EN_UZUN_PENCERE_MS) {
      baslangic = new Date(simdi.getTime() - EN_UZUN_PENCERE_MS);
    }

    const filtre = {
      dil: kodListesi(ayar.dil) || "1",
      kategoriler: kodListesi(ayar.kategoriler),
      oncelikler: kodListesi(ayar.oncelikler),
      paketler: kodListesi(ayar.paketler),
    };
    const satirlar: AaSonucSatiri[] = [];
    let sayfaSiniri = false;
    for (let s = 0; s < EN_FAZLA_SAYFA; s++) {
      const r = await this.ist().ara({ baslangic, bitis: simdi, ...filtre, offset: s * SAYFA, limit: SAYFA }, ctx.signal);
      satirlar.push(...r.result);
      if (r.result.length < SAYFA) break;
      if (s === EN_FAZLA_SAYFA - 1) sayfaSiniri = true;
    }

    const benzersiz = [...new Map(
      satirlar.filter((x) => x && typeof x.id === "string" && /^aa:text:/i.test(x.id)).map((x) => [x.id, x]),
    ).values()];
    const var_ = await ctx.varOlanlar(benzersiz.map((x) => x.id));
    const enFazla = Math.max(1, Math.min(ctx.settings.max_items_per_run || 50, 60));
    const yeni = benzersiz.filter((x) => !var_.has(x.id));
    const islenecek = yeni.slice(0, enFazla);

    /* 32 (M-02): bilinen haberlerden AA'da daha yeni sürümü olanlar (kayıttaki kaynak sürümüyle kıyas) */
    let guncellenecek: AaSonucSatiri[] = [];
    const bilinen = benzersiz.filter((x) => var_.has(x.id) && typeof x.date === "string");
    if (ctx.kaynakZamanlari && bilinen.length) {
      const z = await ctx.kaynakZamanlari(this.giris.kaynak, bilinen.map((x) => x.id)).catch(() => new Map<string, string | null>());
      guncellenecek = bilinen.filter((x) => {
        const kayitli = z.get(x.id);
        const aaZaman = Date.parse(x.date!);
        return typeof kayitli === "string" && Number.isFinite(aaZaman) && aaZaman > Date.parse(kayitli) + 1000;
      }).slice(0, GUNCELLEME_TAVANI);
    }

    const sonDakika = new Set(kodListesi(ayar.son_dakika_oncelikleri ?? "1").split(",").filter(Boolean));
    const secenek = {
      fotograf: ayarMantik(ayar.fotograf, true),
      video: ayarMantik(ayar.video, false),
      fotoBoyutu: boyut.foto,
      videoBoyutu: boyut.video,
      sonDakikaOncelikleri: sonDakika,
    };

    const items: ParsedItem[] = [];
    const errors: ParseResult["errors"] = [];
    let geciciHata = false;
    for (const [i, x] of [...islenecek, ...guncellenecek].entries()) {
      const guncelleme = i >= islenecek.length;
      try {
        const xml = await this.ist().belge(x.id, "newsml29", ctx.signal);
        const r = newsmlCoz(xml, { id: x.id, ...secenek });
        if (r.ok) items.push(r.item);
        else if (r.sebep === "iptal") {
          /* yeni gelen iptal belgesi alınmaz; yayındaki haberin iptali işaretlenir (silinmez) */
          if (guncelleme && ctx.kaynakIptal) {
            await ctx.kaynakIptal(this.giris.kaynak, x.id, "Ajans haberi iptal etti").catch((e) =>
              log.warn("AA iptali işaretlenemedi", { kod: x.id, hata: e instanceof Error ? e.message : String(e) }));
          }
        } else errors.push({ index: i, haberKodu: x.id, message: r.ileti, raw: null });
      } catch (e) {
        const be = e instanceof BotError ? e : null;
        if (be?.code === "AA_401") throw e;
        if (be?.retryable !== false) geciciHata = true;
        errors.push({ index: i, haberKodu: x.id, message: e instanceof Error ? e.message : String(e), raw: null });
      }
    }

    /*
     * ⚠ PENCERE YALNIZ HER ŞEY ALINDIYSA İLERLİYOR.
     *   Geçici hata, tur sınırı (enFazla) ya da sayfa sınırı varsa
     *   bitiş ilerlemiyor: sonraki tur aynı pencereyi yeniden
     *   arıyor, veritabanında olanlar yine indirilmiyor.
     */
    const hepsiAlindi = !geciciHata && yeni.length <= enFazla && !sayfaSiniri;
    if (hepsiAlindi) ek.son_bitis = simdi.toISOString();
    if (!hepsiAlindi) {
      log.info("AA penceresi bu tur kapanmadı (sonraki turda sürecek)", {
        yeni: yeni.length, islenen: islenecek.length, geciciHata, sayfaSiniri,
      });
    }

    return {
      sonuc: { items, errors, channelTitle: "AA", totalSeen: benzersiz.length },
      durum: Object.keys(ek).length ? ek : undefined,
    };
  }

  async sina(signal?: AbortSignal): Promise<SinamaSonucu> {
    const eksik = this.eksik();
    if (eksik) return { ok: false, ileti: eksik };
    try {
      const satirlar = await this.ist().abonelik(signal);
      if (satirlar.length === 0) {
        return { ok: false, ileti: "Giriş başarılı ama abonelikte içerik yok (AA'ya sorun)" };
      }
      const izin = izinliBoyutlar(satirlar);
      const turler = [...new Set(satirlar.map((r) => Number(r.type)))].sort();
      const ad: Record<number, string> = { 1: "haber", 2: "fotoğraf", 3: "video", 4: "dosya", 5: "grafik" };
      const kota = satirlar.map((r) => `${ad[Number(r.type)] ?? r.type}:${Number(r.download_limit) === 0 ? "sınırsız" : r.download_limit}`);
      const arsiv = Math.max(...satirlar.map((r) => Number(r.archive_days) || 0));
      return {
        ok: true,
        ileti: `Bağlantı tamam: ${turler.map((t) => ad[t] ?? t).join(", ")} aboneliği`,
        ayrinti: {
          fotografBoyutlari: izin.foto, videoBoyutlari: izin.video,
          kota, arsivGun: arsiv, secilenFotoBoyutu: this.boyutlar(izin).foto,
        },
      };
    } catch (e) {
      return { ok: false, ileti: e instanceof Error ? e.message : String(e) };
    }
  }

  /** api.aa.com.tr medyası: Basic başlığı + paylaşılan kısıcı */
  medyaIstegi(url: URL): MedyaIstekAyari | null {
    if (url.hostname !== "api.aa.com.tr") return null;
    const eksik = this.eksik();
    if (eksik) return { basliklar: {}, kisiciAnahtari: AA_KISICI, aralikMs: AA_ARALIK_MS, metinGecici: true, beklet: eksik };
    return { basliklar: { Authorization: this.ist().yetki }, kisiciAnahtari: AA_KISICI, aralikMs: AA_ARALIK_MS, metinGecici: true };
  }
}
