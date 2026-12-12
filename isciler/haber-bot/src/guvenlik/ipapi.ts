/**
 * IP Yönetim API'si istemcisi (yama 282) — panelin eski `/api/ip-engel`
 * rotasındaki çağrılar buraya taşındı; anahtar artık panele inmiyor.
 *
 * ┌─ DOKÜMANTASYONUN KURALLARI (Sunucu seviyesi Block API) ───────┐
 * │ • Yalnız `ip` ve `duration` (30m/24h/7d; yoksa kalıcı).         │
 * │ • Saniyede en çok 1 istek: dakikada 60, TÜM projelerde ortak.   │
 * │ • Zaman aşımı en az 30 sn: API Cloudflare'i bekleyip yanıtlıyor.│
 * │ • 401 / 403 JSON: TEKRAR DENEME. 15 dakikada 5 hatalı anahtar   │
 * │   API'yi 1 saat kilitliyor (tüm projeler için). 401 alınan      │
 * │   anahtarla bir daha denenmez (veritabanında işaretlenir).      │
 * │ • 403 HTML / düz metin: WAF ya da Traefik reddediyor (erişim    │
 * │   ayarı); tekrar deneme.                                         │
 * │ • 429: 60 sn bekle. 5xx, zaman aşımı, ağ hatası: artan aralıkla.│
 * │ • DELETE engelli olmayan adreste hata verebilir: GET ile         │
 * │   doğrulanır, `blocked:false` ise başarı.                        │
 * └──────────────────────────────────────────────────────────────┘
 *
 * ⚠ ANAHTAR YÖNLENDİRMEYLE BAŞKA SUNUCUYA GİTMESİN: fetch farklı
 *   kökene yönlendirmede yalnız Authorization başlığını siler;
 *   `x-api-key` gider. Yönlendirme izlenmiyor (redirect: "manual").
 * ⚠ ANAHTAR DÜZ HTTP'DE YALNIZ İÇ AĞA: veritabanı da aynı kuralı
 *   uyguluyor (kb_ic_adres_mi); burada Node'un çözdüğü adres üzerinde
 *   bir kez daha (sayısal yazımlar 0x7f000001 vb. çözülmüş hâliyle).
 * ⚠ ANAHTAR HİÇBİR LOGA, İLETİYE, SONUCA YAZILMAZ.
 */
import { BlockList, isIP } from "node:net";

export type Sure = "30m" | "24h" | "7d";
export const SURELER: readonly Sure[] = ["30m", "24h", "7d"];

/** Doğrulama sorgusunda kullanılan belgeleme adresi (RFC 5737) — asla engelli olmaz */
export const SINAMA_IP = "203.0.113.50";

export interface IpApiAyar {
  adres: string;
  anahtar: string | null;
  zamanAsimiMs: number;
}

export interface IpApiYanit {
  ok: boolean;
  /** HTTP durumu; 0: ağ hatası / zaman aşımı / gönderilmedi */
  durum: number;
  veri: Record<string, unknown>;
  /** Kullanıcıya gösterilebilir ileti (anahtar içermez) */
  mesaj: string;
  /** Yeniden denenebilir mi (5xx, zaman aşımı, ağ) */
  gecici: boolean;
  /** 401: anahtar reddedildi — bu anahtarla bir daha denenmemeli */
  anahtarRed: boolean;
  /** 403 JSON: API istemciyi kilitledi (5 hatalı anahtar) */
  kilit: boolean;
  /** 429 */
  hizSiniri: boolean;
  sureMs: number;
}

export class AdresHatasi extends Error {
  constructor(m: string) { super(m); this.name = "AdresHatasi"; }
}

const IC_AG = new BlockList();
IC_AG.addSubnet("10.0.0.0", 8, "ipv4");
IC_AG.addSubnet("172.16.0.0", 12, "ipv4");
IC_AG.addSubnet("192.168.0.0", 16, "ipv4");
IC_AG.addSubnet("127.0.0.0", 8, "ipv4");

/**
 * Adres güvenli mi: https her yerde; http yalnız iç ağda (özel IPv4,
 * localhost, host.docker.internal, tek parçalı servis adı). Kullanıcı
 * adı/parola gömülü adres hiç kabul edilmez.
 */
export function adresDenetle(ham: string): URL {
  let u: URL;
  try {
    u = new URL(ham.trim());
  } catch {
    throw new AdresHatasi("API adresi geçersiz");
  }
  if (u.username || u.password) throw new AdresHatasi("Adreste kullanıcı adı/parola olamaz");
  if (u.protocol === "https:") return u;
  if (u.protocol !== "http:") throw new AdresHatasi("Adres http(s) olmalı");
  const h = u.hostname.toLowerCase();
  if (h === "localhost" || h === "host.docker.internal") return u;
  if (isIP(h) === 4) {
    if (IC_AG.check(h, "ipv4")) return u;
    throw new AdresHatasi("http yalnız iç ağ adresinde (anahtar şifresiz gönderilmez)");
  }
  if (isIP(h) === 0 && /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(h) && /[a-z]/.test(h)) return u;
  throw new AdresHatasi("http yalnız iç ağ adresinde (anahtar şifresiz gönderilmez)");
}

/** Bizim bitiş zamanımızdan API süresi: kısa olanı yukarı yuvarla; 7 günden uzunsa kalıcı */
export function sureEsle(bitis: string | null, simdi: number = Date.now()): Sure | null {
  if (!bitis) return null;
  const kalan = Date.parse(bitis) - simdi;
  if (!Number.isFinite(kalan)) return null;
  if (kalan <= 30 * 60_000) return "30m";
  if (kalan <= 24 * 3_600_000) return "24h";
  if (kalan <= 7 * 86_400_000) return "7d";
  return null;
}

/** Tek bir IPv4/IPv6 adresi mi (CIDR yok) */
export function tekAdres(ip: string): boolean {
  return isIP(ip) !== 0;
}

type Fetch = typeof globalThis.fetch;

export interface IstemciSecenek {
  fetch?: Fetch;
  simdi?: () => number;
  uyu?: (ms: number) => Promise<void>;
  /** İki istek arası en az (ms); doküman: saniyede 1 */
  aralikMs?: number;
}

export class IpApiIstemcisi {
  private sonIstek = Number.NEGATIVE_INFINITY;
  private sira: Promise<void> = Promise.resolve();
  /** 429 ya da 403 kilidi: bu ana kadar hiç istek yok */
  private bekleKadar = 0;
  private readonly f: Fetch;
  private readonly simdi: () => number;
  private readonly uyu: (ms: number) => Promise<void>;
  private readonly aralik: number;

  constructor(s: IstemciSecenek = {}) {
    this.f = s.fetch ?? globalThis.fetch;
    this.simdi = s.simdi ?? Date.now;
    this.uyu = s.uyu ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
    this.aralik = s.aralikMs ?? 1_100;
  }

  /** Kilit/hız sınırı yüzünden beklenen an (yoksa 0) */
  get bekleme(): number { return this.bekleKadar > this.simdi() ? this.bekleKadar : 0; }

  /** Elle (ör. panel "yeniden dene") beklemeyi kaldır */
  beklemeyiKaldir(): void { this.bekleKadar = 0; }

  private bosYanit(m: Partial<IpApiYanit>): IpApiYanit {
    return {
      ok: false, durum: 0, veri: {}, mesaj: "", gecici: false, anahtarRed: false,
      kilit: false, hizSiniri: false, sureMs: 0, ...m,
    };
  }

  /**
   * Tek çağrı. Sıraya girer (saniyede 1), kilitliyken hiç gitmez.
   * `anahtarli` false ise başlık eklenmez (sağlık).
   */
  async cagir(ayar: IpApiAyar, yol: string, yontem: "GET" | "POST" | "DELETE",
              govde?: Record<string, unknown>, anahtarli = true): Promise<IpApiYanit> {
    let u: URL;
    try {
      u = adresDenetle(ayar.adres);
    } catch (e) {
      return this.bosYanit({ mesaj: e instanceof Error ? e.message : String(e) });
    }
    if (anahtarli && !ayar.anahtar) return this.bosYanit({ mesaj: "API anahtarı tanımlı değil" });
    if (this.bekleKadar > this.simdi()) {
      const sn = Math.ceil((this.bekleKadar - this.simdi()) / 1000);
      return this.bosYanit({ mesaj: `API beklemede (${sn} sn)`, gecici: true, hizSiniri: true });
    }

    /* sıra: aynı anda tek istek, aralarında en az `aralik` */
    const once = this.sira;
    let birak!: () => void;
    this.sira = new Promise<void>((r) => { birak = r; });
    await once;
    try {
      const bekle = this.sonIstek + this.aralik - this.simdi();
      if (bekle > 0) await this.uyu(bekle);
      this.sonIstek = this.simdi();
      return await this.gonder(u, ayar, yol, yontem, govde, anahtarli);
    } finally {
      birak();
    }
  }

  private async gonder(u: URL, ayar: IpApiAyar, yol: string, yontem: "GET" | "POST" | "DELETE",
                       govde: Record<string, unknown> | undefined, anahtarli: boolean): Promise<IpApiYanit> {
    const hedef = `${u.origin}${u.pathname.replace(/\/+$/, "")}${yol}`;
    const basliklar: Record<string, string> = { accept: "application/json" };
    if (anahtarli && ayar.anahtar) basliklar["x-api-key"] = ayar.anahtar;
    if (govde) basliklar["content-type"] = "application/json";
    const ctrl = new AbortController();
    const sure = Math.max(30_000, Math.min(120_000, ayar.zamanAsimiMs || 30_000));
    const zaman = setTimeout(() => ctrl.abort(), sure);
    const bas = this.simdi();
    try {
      const r = await this.f(hedef, {
        method: yontem,
        headers: basliklar,
        body: govde ? JSON.stringify(govde) : undefined,
        redirect: "manual",
        signal: ctrl.signal,
      });
      const ms = this.simdi() - bas;
      const tur = r.headers.get("content-type") ?? "";
      const metin = await r.text().catch(() => "");
      let veri: Record<string, unknown> = {};
      let json = false;
      if (/json/i.test(tur)) {
        try {
          const j = JSON.parse(metin) as unknown;
          if (j && typeof j === "object" && !Array.isArray(j)) { veri = j as Record<string, unknown>; json = true; }
        } catch { /* JSON değil */ }
      }
      if (r.status >= 300 && r.status < 400) {
        return this.bosYanit({ durum: r.status, sureMs: ms,
          mesaj: `Yönlendirme izlenmedi (HTTP ${r.status}) — API adresini kontrol edin` });
      }
      const ok = r.ok && (!json || veri.success !== false);
      const hata = typeof veri.error === "string" ? veri.error.slice(0, 200) : "";
      if (ok) return { ...this.bosYanit({}), ok: true, durum: r.status, veri, sureMs: ms };

      if (r.status === 401) {
        return this.bosYanit({ durum: 401, veri, sureMs: ms, anahtarRed: true,
          mesaj: hata || "API anahtarı reddedildi (401) — anahtarı düzeltin; bu anahtarla yeniden denenmeyecek" });
      }
      if (r.status === 403 && json) {
        this.bekleKadar = this.simdi() + 60 * 60_000;
        return this.bosYanit({ durum: 403, veri, sureMs: ms, kilit: true,
          mesaj: hata || "API istemciyi kilitledi (çok fazla hatalı anahtar) — 1 saat beklenecek" });
      }
      if (r.status === 403) {
        return this.bosYanit({ durum: 403, sureMs: ms,
          mesaj: "Erişim reddedildi (403, WAF/Traefik) — bu sunucunun IP'si API'de izinli değil" });
      }
      if (r.status === 429) {
        this.bekleKadar = this.simdi() + 60_000;
        return this.bosYanit({ durum: 429, veri, sureMs: ms, gecici: true, hizSiniri: true,
          mesaj: "Hız sınırı (429) — 60 sn beklenecek" });
      }
      const gecici = r.status >= 500 || r.status === 408;
      return this.bosYanit({ durum: r.status, veri, sureMs: ms, gecici,
        mesaj: hata || `HTTP ${r.status}${json ? "" : " (JSON değil)"}` });
    } catch (e) {
      const ms = this.simdi() - bas;
      const zamanAsimi = e instanceof Error && e.name === "AbortError";
      return this.bosYanit({ sureMs: ms, gecici: true,
        mesaj: zamanAsimi ? `Zaman aşımı (${Math.round(sure / 1000)} sn)` : "Ağ hatası: API'ye ulaşılamadı" });
    } finally {
      clearTimeout(zaman);
    }
  }

  /* ── işlemler ─────────────────────────────────────────────── */

  saglik(ayar: IpApiAyar): Promise<IpApiYanit> {
    return this.cagir(ayar, "/api/v1/health", "GET", undefined, false);
  }

  durum(ayar: IpApiAyar, ip: string): Promise<IpApiYanit> {
    return this.cagir(ayar, `/api/v1/blocks/${encodeURIComponent(ip)}`, "GET");
  }

  liste(ayar: IpApiAyar): Promise<IpApiYanit> {
    return this.cagir(ayar, "/api/v1/blocks", "GET");
  }

  /**
   * Engelle. ⚠ YALNIZ `ip` VE `duration` gönderiliyor (fazladan alan
   * reddediliyor). Kalıcı hata (400 vb.) alınırsa adresin zaten engelli
   * olup olmadığına bakılıyor: engelliyse amaç gerçekleşmiş.
   */
  async engelle(ayar: IpApiAyar, ip: string, sure: Sure | null): Promise<IpApiYanit & { dogrulandi: boolean }> {
    const g = await this.cagir(ayar, "/api/v1/blocks", "POST", sure ? { ip, duration: sure } : { ip });
    if (g.ok || g.gecici || g.anahtarRed || g.kilit || g.durum === 0 || g.durum === 403) {
      return { ...g, dogrulandi: false };
    }
    const d = await this.durum(ayar, ip);
    if (d.ok && d.veri.blocked === true) {
      return { ...g, ok: true, mesaj: "", dogrulandi: true, sureMs: g.sureMs + d.sureMs };
    }
    return { ...g, dogrulandi: false };
  }

  /** Kaldır. DELETE hata verirse GET ile doğrula: `blocked:false` ise başarı (doküman, kural 8) */
  async kaldir(ayar: IpApiAyar, ip: string): Promise<IpApiYanit & { dogrulandi: boolean }> {
    const g = await this.cagir(ayar, `/api/v1/blocks/${encodeURIComponent(ip)}`, "DELETE");
    if (g.ok || g.anahtarRed || g.kilit || g.hizSiniri) return { ...g, dogrulandi: false };
    const d = await this.durum(ayar, ip);
    if (d.ok && d.veri.blocked === false) {
      return { ...g, ok: true, gecici: false, mesaj: "", dogrulandi: true, sureMs: g.sureMs + d.sureMs };
    }
    return { ...g, dogrulandi: false };
  }
}
