/**
 * STALWART JMAP İSTEMCİSİ (yama 317i · 30s) — e-postanın tek kaynağı.
 *
 * Yönetim (urn:stalwart:jmap, x:<Nesne>/…) ve posta (urn:ietf:params:jmap:mail) aynı uçtan,
 * Admin rolündeki servis hesabının API anahtarıyla (Bearer) gider. Anahtar "impersonate"
 * yetkisi taşıdığı için başka bir hesabın kutusuna accountId verilerek erişilir (Stalwart 1.2.4:
 * AccessToken::is_member → Impersonate); ayrı servis parolası gerekmez.
 *
 * ┌─ GÜVENLİK 🔒 ─────────────────────────────────────────────────┐
 * │ • Yalnız panelde yazılan https adrese gidilir. Oturum yanıtındaki│
 * │   apiUrl/uploadUrl/downloadUrl KULLANILMAZ (sunucunun "genel    │
 * │   adres" ayarı yanlışsa başka yere gitmesin): yollar sabit.      │
 * │ • Alan adı özel ağa çıkıyorsa istek atılmaz (SSRF).              │
 * │ • Yönlendirme izlenmez; anahtar başka sunucuya taşınmaz.         │
 * │ • Her çağrı 15 sn (yükleme/indirme 60 sn) zaman aşımlı.          │
 * │ • Hata iletisinde anahtar yok; sunucunun açıklaması kısaltılır.  │
 * └──────────────────────────────────────────────────────────────┘
 */
import { isIP } from "node:net";
import { lookup } from "node:dns/promises";
import { ozelIp } from "../../saglayici/guvenli-adres.js";
import type { HataKodu as SaglayiciHataKodu } from "../../saglayici/hata-kodu.js";

export const KULLAN_YONETIM = ["urn:ietf:params:jmap:core", "urn:stalwart:jmap"];
export const KULLAN_POSTA = [
  "urn:ietf:params:jmap:core", "urn:ietf:params:jmap:mail", "urn:ietf:params:jmap:submission",
  "urn:ietf:params:jmap:vacationresponse",
];
export const KULLAN_HEPSI = [...new Set([...KULLAN_YONETIM, ...KULLAN_POSTA])];

export type HataKodu =
  | "ulasilamadi" | "kimlik" | "yetki" | "yok" | "cakisma" | "gecersiz" | "kota" | "sinir" | "sunucu"
  | "zaman" | "surum" | "bagli" | "boyut" | "gonderen" | "alici";

/** Stalwart hatası: Türkçe ileti + kod (kod yönlendirme kararında kullanılır) */
export class StalwartHatasi extends Error {
  constructor(message: string, readonly kod: HataKodu, readonly durum = 0, readonly tip: string | null = null) {
    super(message);
    this.name = "StalwartHatasi";
  }
  /** Hesap/anahtar/sunucu kaynaklı mı (sunucu bir süre dinlendirilir; iş yeniden denenir) */
  get altyapi(): boolean {
    return ["ulasilamadi", "kimlik", "yetki", "sunucu", "zaman", "surum", "sinir"].includes(this.kod);
  }
}

export interface StalwartAyar {
  /** https://mail.alanadi.com (yol yok) */
  taban: string;
  anahtar: string;
}

export interface Oturum {
  /** API anahtarının hesabı (posta hesabı kimliği) */
  hesap: string | null;
  kullanici: string;
  /** Sunucu düzeyindeki ve anahtarın kendi hesabındaki yetenekler (birleşik) */
  yetenekler: string[];
  /** Yönetim API'si (urn:stalwart:jmap) bu anahtarın hesabında var mı */
  yonetim: boolean;
  /** Sunucu sınırları (core yeteneği) */
  enCokCagri: number;
  enCokNesne: number;
  enCokYukleme: number;
}

export type Cagri = [string, Record<string, unknown>, string];
export type Yanit = [string, Record<string, unknown>, string];

export interface SetHatasi { type?: string; description?: string; properties?: string[] }

export interface StalwartSecenek {
  fetch?: typeof fetch;
  /** Ad çözümleyici (sınavda sahte) */
  coz?: (host: string) => Promise<Array<{ address: string }>>;
  /** Sınav: özel ağ adresine izin (yalnız sahte sunucu) */
  ozelAgaIzin?: boolean;
  zamanAsimiMs?: number;
  aktarimMs?: number;
  simdi?: () => number;
}

const ADRES = /^https:\/\/([A-Za-z0-9]([A-Za-z0-9.-]{0,251}[A-Za-z0-9])?)(:\d{1,5})?\/?$/;
const ADRES_SINAV = /^https?:\/\/([A-Za-z0-9]([A-Za-z0-9.-]{0,251}[A-Za-z0-9])?)(:\d{1,5})?\/?$/;
const DNS_ONBELLEK_MS = 5 * 60_000;
const OTURUM_ONBELLEK_MS = 10 * 60_000;

/** Stalwart hatası → sağlayıcı hata kodu (panel düz Türkçe açıklar; ileti metninden tahmin edilmez) */
export function stalwartHataKodu(e: StalwartHatasi): SaglayiciHataKodu {
  const m: Record<HataKodu, SaglayiciHataKodu> = {
    kimlik: "KIMLIK_REDDEDILDI", yetki: "KIMLIK_REDDEDILDI", ulasilamadi: "AG_ZAMAN_ASIMI", zaman: "AG_ZAMAN_ASIMI",
    sinir: "KOTA_ASILDI", sunucu: "SUNUCU_HATASI", surum: "ADRES_HATALI", yok: "BULUNAMADI", gecersiz: "BICIM_UYUMSUZ",
    cakisma: "BICIM_UYUMSUZ", kota: "KOTA_ASILDI", bagli: "BICIM_UYUMSUZ", boyut: "BICIM_UYUMSUZ", gonderen: "KIMLIK_REDDEDILDI",
    alici: "BICIM_UYUMSUZ",
  };
  return m[e.kod] ?? "BILINMEYEN";
}

/** Kısa, tek satır, anahtarsız sunucu metni */
export function kisa(m: unknown, anahtar?: string): string {
  let s = String(m ?? "").replace(/\s+/g, " ").trim();
  if (anahtar && anahtar.length >= 6) s = s.split(anahtar).join("••••");
  return s.slice(0, 200);
}

/** SetError → Türkçe ileti ve kod (Stalwart 1.2.4 tipleri) */
export function setHatasi(e: SetHatasi | undefined, ne: string): StalwartHatasi {
  /* 75: türsüz hata "bilinmiyor" diye yazılıyordu (panelde "hata bilinmiyor" okunuyordu): türün bildirilmediği söylenir */
  const tip = typeof e?.type === "string" && e.type ? e.type : "tür bildirilmedi";
  const acik = kisa(e?.description);
  const ozellik = Array.isArray(e?.properties) ? e!.properties!.join(", ") : "";
  switch (tip) {
    case "primaryKeyViolation":
      return new StalwartHatasi(`${ne}: bu adres sunucuda zaten kullanılıyor (hesap, takma ad ya da liste)`, "cakisma", 0, tip);
    case "invalidProperties":
      if (/secret|password/i.test(ozellik)) {
        return new StalwartHatasi(`${ne}: parola sunucunun parola kuralına uymuyor (daha uzun ve harf, rakam, işaret karışık bir parola deneyin)`, "gecersiz", 0, tip);
      }
      return new StalwartHatasi(`${ne}: geçersiz alan${ozellik ? ` (${ozellik})` : ""}${acik ? ` — ${acik}` : ""}`, "gecersiz", 0, tip);
    case "validationFailed":
    case "invalidPatch":
    case "invalidForeignKey":
      return new StalwartHatasi(`${ne}: sunucu kabul etmedi${acik ? ` — ${acik}` : ""}`, "gecersiz", 0, tip);
    case "forbidden":
      return new StalwartHatasi(`${ne}: API anahtarının bu işleme yetkisi yok${acik ? ` — ${acik}` : ""}`, "yetki", 0, tip);
    case "notFound":
      return new StalwartHatasi(`${ne}: sunucuda bulunamadı (listeyi yenileyin)`, "yok", 0, tip);
    case "overQuota":
      return new StalwartHatasi(`${ne}: kota dolu`, "kota", 0, tip);
    case "objectIsLinked":
      return new StalwartHatasi(`${ne}: başka bir kayıt buna bağlı${acik ? ` — ${acik}` : ""}`, "bagli", 0, tip);
    case "tooLarge":
      return new StalwartHatasi(`${ne}: çok büyük`, "boyut", 0, tip);
    case "rateLimit":
      return new StalwartHatasi(`${ne}: sunucu gönderim sınırına takıldı; biraz sonra yeniden deneyin`, "sinir", 0, tip);
    case "forbiddenFrom":
    case "forbiddenMailFrom":
      return new StalwartHatasi(`${ne}: gönderen adresi bu hesaba ait değil${acik ? ` — ${acik}` : ""}`, "gonderen", 0, tip);
    case "forbiddenToSend":
      return new StalwartHatasi(`${ne}: sunucu gönderimi reddetti${acik ? ` — ${acik}` : ""}`, "gonderen", 0, tip);
    case "invalidRecipients":
    case "noRecipients":
      return new StalwartHatasi(`${ne}: alıcı geçersiz${acik ? ` — ${acik}` : ""}`, "alici", 0, tip);
    case "singleton":
    case "willDestroy":
    default:
      return new StalwartHatasi(`${ne}: sunucu hatası (${tip})${acik ? ` — ${acik}` : ""}`, "sunucu", 0, tip);
  }
}

/** JMAP yöntem hatası (["error", {type}]) */
function yontemHatasi(ad: string, o: Record<string, unknown>): StalwartHatasi {
  const tip = typeof o.type === "string" && o.type ? o.type : "tür bildirilmedi";
  const acik = kisa(o.description);
  switch (tip) {
    case "forbidden":
      return new StalwartHatasi(`Posta sunucusu ${ad} çağrısını reddetti: API anahtarının yetkisi yok (servis hesabının rolü Administrator olmalı)`, "yetki", 403, tip);
    case "accountNotFound":
      return new StalwartHatasi("Posta sunucusunda hesap bulunamadı (listeyi yenileyin)", "yok", 404, tip);
    case "unknownMethod":
    case "unknownCapability":
      return new StalwartHatasi(`Posta sunucusu ${ad} yöntemini tanımıyor (Stalwart 1.2 ya da sonrası gerekli)`, "surum", 400, tip);
    case "invalidArguments":
    case "invalidResultReference":
      return new StalwartHatasi(`Posta sunucusu isteği kabul etmedi (${ad})${acik ? `: ${acik}` : ""}`, "gecersiz", 400, tip);
    case "requestTooLarge":
    case "tooLarge":
      return new StalwartHatasi("İstek çok büyük", "boyut", 413, tip);
    case "overQuota":
      return new StalwartHatasi("Kota dolu", "kota", 400, tip);
    case "anchorNotFound":
    case "cannotCalculateChanges":
    case "stateMismatch":
      return new StalwartHatasi(`Liste değişti; yeniden deneyin (${tip})`, "gecersiz", 409, tip);
    default:
      return new StalwartHatasi(`Posta sunucusu hatası (${ad}: ${tip})${acik ? ` — ${acik}` : ""}`, "sunucu", 500, typeof o.type === "string" ? o.type : null);
  }
}

export class StalwartIstemcisi {
  readonly taban: string;
  private readonly host: string;
  private readonly getir: typeof fetch;
  private dnsTamam = 0;
  private oturumOnbellek: { o: Oturum; at: number } | null = null;

  constructor(private readonly ayar: StalwartAyar, private readonly s: StalwartSecenek = {}) {
    const ham = String(ayar.taban ?? "").trim();
    const m = (s.ozelAgaIzin ? ADRES_SINAV : ADRES).exec(ham);
    if (!m) throw new StalwartHatasi("Posta sunucusu adresi https://mail.alanadiniz.com biçiminde olmalı (yol olmadan)", "gecersiz");
    if (!ayar.anahtar || /\s/.test(ayar.anahtar)) throw new StalwartHatasi("Stalwart API anahtarı girilmemiş", "kimlik");
    this.taban = ham.replace(/\/+$/, "");
    this.host = m[1].toLowerCase();
    this.getir = s.fetch ?? globalThis.fetch;
  }

  private simdi(): number { return (this.s.simdi ?? Date.now)(); }

  /** Ad özel ağa çıkıyor mu (beş dakikada bir) */
  private async adresDenetle(): Promise<void> {
    if (this.s.ozelAgaIzin) return;
    if (this.simdi() - this.dnsTamam < DNS_ONBELLEK_MS) return;
    if (isIP(this.host)) {
      if (ozelIp(this.host)) throw new StalwartHatasi("Posta sunucusu adresi özel ağda; istek atılmadı", "ulasilamadi");
    } else {
      let adresler: Array<{ address: string }>;
      try {
        adresler = await (this.s.coz ?? ((h: string) => lookup(h, { all: true, verbatim: true })))(this.host);
      } catch {
        throw new StalwartHatasi(`Posta sunucusunun adı çözülemedi: ${this.host}`, "ulasilamadi");
      }
      if (adresler.length === 0 || adresler.some((a) => ozelIp(a.address))) {
        throw new StalwartHatasi("Posta sunucusunun adı özel ağa çıkıyor; istek atılmadı", "ulasilamadi");
      }
    }
    this.dnsTamam = this.simdi();
  }

  private async istek(yol: string, init: RequestInit, ms: number, signal?: AbortSignal): Promise<Response> {
    await this.adresDenetle();
    const ctrl = new AbortController();
    const zaman = setTimeout(() => ctrl.abort(), ms);
    const iptal = () => ctrl.abort();
    signal?.addEventListener("abort", iptal, { once: true });
    let r: Response;
    try {
      r = await this.getir(`${this.taban}${yol}`, {
        ...init,
        redirect: "manual",
        headers: { ...(init.headers as Record<string, string> | undefined), authorization: `Bearer ${this.ayar.anahtar}` },
        signal: ctrl.signal,
      });
    } catch (e) {
      const ad = e instanceof Error ? e.name : "";
      if (ad === "AbortError" || ad === "TimeoutError") {
        throw new StalwartHatasi(signal?.aborted ? "İstek iptal edildi" : "Posta sunucusu zamanında yanıt vermedi", "zaman");
      }
      throw new StalwartHatasi("Posta sunucusuna ulaşılamadı (adres, sertifika ya da ağ)", "ulasilamadi");
    } finally {
      clearTimeout(zaman);
      signal?.removeEventListener("abort", iptal);
    }
    if (r.status >= 300 && r.status < 400) {
      throw new StalwartHatasi("Posta sunucusu başka adrese yönlendirdi; adres yanlış olabilir (https ve tam alan adı)", "ulasilamadi", r.status);
    }
    if (r.status === 401) {
      throw new StalwartHatasi("Posta sunucusu API anahtarını reddetti (yanlış, süresi dolmuş ya da bu sunucunun IP'sine izin yok)", "kimlik", 401);
    }
    if (r.status === 403) throw new StalwartHatasi("API anahtarının yetkisi yok (servis hesabının rolü Administrator olmalı)", "yetki", 403);
    if (r.status === 429) throw new StalwartHatasi("Posta sunucusu istek sınırına takıldı; biraz sonra yeniden deneyin", "sinir", 429);
    if (r.status === 404) throw new StalwartHatasi("Posta sunucusunda JMAP uç noktası yok (adres Stalwart'ın web adresi mi?)", "surum", 404);
    if (r.status === 413) throw new StalwartHatasi("İstek çok büyük", "boyut", 413);
    if (r.status >= 500) throw new StalwartHatasi(`Posta sunucusu hata verdi (HTTP ${r.status})`, "sunucu", r.status);
    if (!r.ok) {
      let acik = "";
      try { const j = await r.json() as { detail?: unknown; title?: unknown }; acik = kisa(j.detail ?? j.title, this.ayar.anahtar); } catch { /* gövde yok */ }
      throw new StalwartHatasi(`Posta sunucusu isteği kabul etmedi (HTTP ${r.status})${acik ? `: ${acik}` : ""}`, "gecersiz", r.status);
    }
    return r;
  }

  /** JMAP oturumu (/jmap/session): anahtarın geçerliliği, hesabı ve sınırlar */
  async oturum(zorla = false, signal?: AbortSignal): Promise<Oturum> {
    if (!zorla && this.oturumOnbellek && this.simdi() - this.oturumOnbellek.at < OTURUM_ONBELLEK_MS) return this.oturumOnbellek.o;
    const r = await this.istek("/jmap/session", { method: "GET", headers: { accept: "application/json" } }, this.s.zamanAsimiMs ?? 15_000, signal);
    let j: Record<string, unknown>;
    try { j = await r.json() as Record<string, unknown>; } catch {
      throw new StalwartHatasi("Posta sunucusunun oturum yanıtı okunamadı (adres Stalwart mı?)", "surum");
    }
    const yet = j.capabilities && typeof j.capabilities === "object" ? Object.keys(j.capabilities as object) : [];
    if (!yet.includes("urn:ietf:params:jmap:core")) {
      throw new StalwartHatasi("Bu adres bir JMAP sunucusu değil (Stalwart'ın web adresini yazın)", "surum");
    }
    const core = ((j.capabilities as Record<string, unknown>)["urn:ietf:params:jmap:core"] ?? {}) as Record<string, unknown>;
    const birincil = (j.primaryAccounts && typeof j.primaryAccounts === "object" ? j.primaryAccounts : {}) as Record<string, unknown>;
    const sayi = (v: unknown, o: number) => (typeof v === "number" && v > 0 ? v : o);
    const hesap = typeof birincil["urn:ietf:params:jmap:mail"] === "string" ? birincil["urn:ietf:params:jmap:mail"] as string
      : typeof birincil["urn:ietf:params:jmap:core"] === "string" ? birincil["urn:ietf:params:jmap:core"] as string : null;
    /* Stalwart 1.2 kendi yeteneklerini (urn:stalwart:jmap) sunucu düzeyinde değil HESAP düzeyinde bildirir:
       primaryAccounts ve accounts[<id>].accountCapabilities (belge: "per-account ones under each entry in accounts").
       Anahtarın kendi hesabının (ve kişisel hesapların) yetenekleri sayılır; başkasıyla paylaşılan hesabınki sayılmaz. */
    const hesapYet = new Set<string>(Object.keys(birincil).filter((k) => typeof birincil[k] === "string"));
    const hesaplar = (j.accounts && typeof j.accounts === "object" ? j.accounts : {}) as Record<string, unknown>;
    for (const [id, h] of Object.entries(hesaplar)) {
      const ho = (h && typeof h === "object" ? h : {}) as Record<string, unknown>;
      if (id !== hesap && ho.isPersonal !== true) continue;
      const ay = ho.accountCapabilities;
      if (ay && typeof ay === "object") for (const k of Object.keys(ay as object)) hesapYet.add(k);
    }
    const tum = [...new Set([...yet, ...hesapYet])];
    const o: Oturum = {
      hesap,
      kullanici: typeof j.username === "string" ? j.username : "",
      yetenekler: tum,
      yonetim: tum.includes("urn:stalwart:jmap"),
      enCokCagri: sayi(core.maxCallsInRequest, 16),
      enCokNesne: Math.min(500, sayi(core.maxObjectsInGet, 500)),
      enCokYukleme: sayi(core.maxSizeUpload, 50_000_000),
    };
    this.oturumOnbellek = { o, at: this.simdi() };
    return o;
  }

  /** JMAP isteği: yanıtlar sırayla; yöntem hatası atılır */
  async cagir(calls: Cagri[], using: string[] = KULLAN_HEPSI, signal?: AbortSignal): Promise<Yanit[]> {
    const out = await this.cagirTum(calls, using, signal);
    for (const y of out) {
      if (Array.isArray(y) && y[0] === "error") {
        const ad = calls.find((c) => c[2] === y[2])?.[0] ?? "?";
        throw yontemHatasi(ad, (y[1] ?? {}) as Record<string, unknown>);
      }
    }
    return out;
  }

  /**
   * 61: JMAP isteği — yöntem hataları ATILMAZ, ["error", {type}, kimlik] olarak döner. Birçok hesabı tek istekte
   * yoklayan tarama bir hesabın hatasıyla ötekilerini kaybetmesin diye.
   */
  async cagirTum(calls: Cagri[], using: string[] = KULLAN_HEPSI, signal?: AbortSignal): Promise<Yanit[]> {
    if (calls.length === 0) return [];
    const r = await this.istek("/jmap/", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ using, methodCalls: calls }),
    }, this.s.zamanAsimiMs ?? 15_000, signal);
    let j: { methodResponses?: unknown };
    try { j = await r.json() as { methodResponses?: unknown }; } catch {
      throw new StalwartHatasi("Posta sunucusunun yanıtı okunamadı", "sunucu");
    }
    if (!Array.isArray(j.methodResponses)) throw new StalwartHatasi("Posta sunucusunun yanıtı beklenen biçimde değil", "sunucu");
    return j.methodResponses as Yanit[];
  }

  /** Tek çağrının yanıtı (adı ve kimliği eşleşen) */
  static yanit(yanitlar: Yanit[], kimlik: string): Record<string, unknown> {
    const y = yanitlar.find((x) => x[2] === kimlik && x[0] !== "error");
    if (!y) throw new StalwartHatasi(`Posta sunucusu ${kimlik} yanıtını vermedi`, "sunucu");
    return y[1];
  }

  /** Blob yükle (ek, ham ileti) */
  async yukle(hesap: string, veri: Uint8Array, tur: string, signal?: AbortSignal): Promise<{ blobId: string; size: number; type: string }> {
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(hesap)) throw new StalwartHatasi("Hesap kimliği geçersiz", "gecersiz");
    const r = await this.istek(`/jmap/upload/${encodeURIComponent(hesap)}/`, {
      method: "POST",
      headers: { "content-type": /^[a-z0-9][a-z0-9.+-]{0,60}\/[a-z0-9][a-z0-9.+;= -]{0,120}$/i.test(tur) ? tur : "application/octet-stream" },
      body: veri,
    }, this.s.aktarimMs ?? 60_000, signal);
    const j = await r.json().catch(() => null) as { blobId?: unknown; size?: unknown; type?: unknown } | null;
    if (!j || typeof j.blobId !== "string") throw new StalwartHatasi("Dosya posta sunucusuna yüklenemedi", "sunucu");
    return { blobId: j.blobId, size: typeof j.size === "number" ? j.size : veri.byteLength, type: typeof j.type === "string" ? j.type : tur };
  }

  /** Blob indir (akış). En çok `enCok` bayt. */
  async indir(hesap: string, blobId: string, ad: string, tur: string, signal?: AbortSignal): Promise<Response> {
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(hesap) || !/^[A-Za-z0-9_-]{1,200}$/.test(blobId)) {
      throw new StalwartHatasi("Ek kimliği geçersiz", "gecersiz");
    }
    const adi = encodeURIComponent(ad.replace(/[\u0000-\u001f\u007f/\\]/g, "_").slice(0, 120) || "ek");
    const t = /^[a-z0-9][a-z0-9.+-]{0,60}\/[a-z0-9][a-z0-9.+-]{0,80}$/i.test(tur) ? tur : "application/octet-stream";
    return this.istek(`/jmap/download/${encodeURIComponent(hesap)}/${blobId}/${adi}?accept=${encodeURIComponent(t)}`,
      { method: "GET" }, this.s.aktarimMs ?? 60_000, signal);
  }

  /** Blob'u belleğe oku (sınırla) */
  async indirBayt(hesap: string, blobId: string, enCok: number, signal?: AbortSignal): Promise<Buffer> {
    const r = await this.indir(hesap, blobId, "ileti", "application/octet-stream", signal);
    const uz = Number(r.headers.get("content-length") ?? 0);
    if (uz > enCok) { await r.body?.cancel().catch(() => undefined); throw new StalwartHatasi("Dosya çok büyük", "boyut"); }
    if (!r.body) return Buffer.alloc(0);
    const okuyucu = r.body.getReader();
    const parcalar: Uint8Array[] = [];
    let n = 0;
    for (;;) {
      const { done, value } = await okuyucu.read();
      if (done) break;
      n += value.byteLength;
      if (n > enCok) { await okuyucu.cancel().catch(() => undefined); throw new StalwartHatasi("Dosya çok büyük", "boyut"); }
      parcalar.push(value);
    }
    return Buffer.concat(parcalar);
  }
}
