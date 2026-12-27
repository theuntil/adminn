/**
 * WEB POSTASI KÖPRÜSÜ (YAMA 306 · 317i) — panel sunucusu → bot → Stalwart (JMAP Mail).
 *
 * Panel, Stalwart API anahtarını GÖRMÜYOR (kasa yalnız işçilerde). Okuma ve gönderme bu köprüden
 * geçiyor; ileti içeriği veritabanına hiç yazılmıyor.
 *
 *   POST http://127.0.0.1:<POSTA_KOPRU_PORT>/posta/v1/<işlem>
 *     x-kb-kopru:        süreç yöneticisinin her açılışta ürettiği ortak sır
 *     authorization:     Bearer <kişinin Supabase oturum belirteci>
 *     x-kb-posta-bilet:  posta_erisim_bileti() ile alınan kısa ömürlü bilet
 *
 * ┌─ ÜÇ KİLİT 🔒 ────────────────────────────────────────────────┐
 * │ 1. Ortak sır: yalnız aynı konteynerdeki panel süreci çağırır.  │
 * │ 2. Oturum: belirteç Supabase'de doğrulanır (kimlik).           │
 * │ 3. Bilet: veritabanı yetkiyi ve kutuyu (Stalwart hesabı) söyler;│
 * │    kişi bilet sahibiyle aynı olmalı. Başkasının kutusu SALT     │
 * │    OKUNUR: gönderme, taşıma, silme, bayrak, klasör işlemi       │
 * │    reddedilir; açılan ileti "okundu" olmaz.                     │
 * └──────────────────────────────────────────────────────────────┘
 * ⚠ Kalıcı silme ve boşaltma yalnız Çöp ve Spam klasörlerinde; özel klasörler (Gelen, Gönderilmiş,
 *   Taslaklar, Çöp, Spam, Arşiv) adlandırılamaz ve silinemez.
 * ⚠ Kayıt (admin_log): gönderim (alıcı SAYISI, kurum dışı alıcı sayısı, ek sayısı, boyut), kalıcı silme, boşaltma, klasör işlemleri
 *   ve başkasının kutusunda açılan ileti (kimlik). Adres, konu ve metin yazılmaz.
 */
import { createHash, timingSafeEqual } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { log } from "../lib/logger.js";
import { PostaFonksiyonYok, type BiletBilgisi, type KopruDb, type PostaMarkasi } from "./db.js";
import { mailHtml } from "../mail/sablon/elle.js";
import { logoAdresi } from "../mail/sablon/index.js";
import { siteKok } from "../altyapi/adresler.js";
import { htmlTemizle } from "./html-temizle.js";
import type { PostaDepo } from "./isci.js";
import { StalwartHatasi, StalwartIstemcisi, type StalwartSecenek } from "./stalwart/jmap.js";
import { StalwartKutu, type Ek, type GonderEki, type Klasor, type KlasorRolu } from "./stalwart/kutu.js";
import { uzakGorselAdresleri, uzakGorselleriGetir, type UzakGorselSecenek } from "./uzak-gorsel.js";

const MB = 1024 * 1024;
const YAZMA = new Set(["gonder", "taslak", "taslak_sil", "tasi", "sil", "bosalt", "bayrak", "klasor_olustur", "klasor_adlandir", "klasor_sil",
  /* 61: toplu işlem (seçilenler ya da klasördeki tümü) */ "toplu"]);
/* 39: "gorseller" — açık iletinin uzak görselleri bot üzerinden (uzak-gorsel.ts); salt okunur kutuda da.
   61: "ozet" — bildirim kartı için gönderen, konu, tarih (gövde yok; okundu olmaz) */
const ISLEMLER = new Set(["durum", "klasorler", "iletiler", "ara", "yildizli", "ileti", "ek", "kota", "gorseller", "ozet", ...YAZMA]);
/** 61: toplu işlem eylemleri: okundu, okunmadı, arşiv, çöp, gelen kutusuna geri al, kalıcı sil (yalnız Çöp/Spam) */
const TOPLU_EYLEM = new Set(["okundu", "okunmadi", "arsiv", "cop", "gelen", "kalici"]);
/** klasördeki tümünde bir çağrıda en çok bu kadar ileti (istemci "kalan" sıfırlanana dek yineler) */
const TOPLU_PARCA = 100, TOPLU_TUR = 5, TOPLU_SURE_MS = 20_000;
const EPOSTA = /^[^\s@<>"(),;:\\[\]]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const YASAK_UZANTI = /\.(exe|com|scr|pif|bat|cmd|vbs|vbe|js|jse|wsf|wsh|msi|msp|hta|cpl|jar|ps1|psm1|reg|lnk|dll|sys|apk|app|dmg|iso|img)$/i;
const ICERIK_TURU = /^[a-z0-9][a-z0-9.+-]{0,60}\/[a-z0-9][a-z0-9.+-]{0,80}$/;
const KIMLIK = /^[A-Za-z0-9_-]{1,64}$/;
const BLOB = /^[A-Za-z0-9_-]{1,200}$/;

export type { KlasorRolu };

export class KopruHatasi extends Error {
  constructor(ileti: string, readonly durum = 400, readonly kod: string | null = null) {
    super(ileti);
    this.name = "KopruHatasi";
  }
}

class Pencere {
  private m = new Map<string, number[]>();
  constructor(private readonly sinir: number, private readonly ms: number) {}
  al(anahtar: string, simdi: number): boolean {
    const d = (this.m.get(anahtar) ?? []).filter((t) => simdi - t < this.ms);
    if (d.length >= this.sinir) { this.m.set(anahtar, d); return false; }
    d.push(simdi);
    this.m.set(anahtar, d);
    if (this.m.size > 5_000) {
      for (const [k, v] of this.m) if (!v.length || simdi - v[v.length - 1] >= this.ms) this.m.delete(k);
    }
    return true;
  }
}

class Onbellek<T> {
  private m = new Map<string, { v: T; bit: number }>();
  constructor(private readonly ms: number, private readonly enCok = 1_000) {}
  al(k: string, simdi: number): T | undefined {
    const x = this.m.get(k);
    if (!x) return undefined;
    if (x.bit <= simdi) { this.m.delete(k); return undefined; }
    return x.v;
  }
  koy(k: string, v: T, simdi: number): void {
    if (this.m.size >= this.enCok) {
      for (const [a, x] of this.m) if (x.bit <= simdi) this.m.delete(a);
      if (this.m.size >= this.enCok) this.m.delete(this.m.keys().next().value as string);
    }
    this.m.set(k, { v, bit: simdi + this.ms });
  }
  sil(k: string): void { this.m.delete(k); }
}

const ozet = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

export interface KopruSecenek {
  sir: string;
  db: KopruDb;
  depo: Pick<PostaDepo, "yenile" | "kayit">;
  /** Oturum belirtecini doğrular; geçerliyse kişi kimliği (uuid) */
  kullaniciBul: (jwt: string) => Promise<string | null>;
  /** sınavda: sahte Stalwart (fetch, ad çözümleyici, özel ağ izni) */
  stalwart?: StalwartSecenek;
  simdi?: () => number;
  /** Aynı anda Stalwart'a giden en çok istek */
  esZaman?: number;
  /** 39: uzak görsel getirme (sınavda sahte fetch, özel ağ izni) */
  gorsel?: UzakGorselSecenek;
}

interface Baglam {
  b: BiletBilgisi;
  hesap: string;
  kutu: StalwartKutu;
  g: Record<string, unknown>;
  res: ServerResponse;
}

const metinAl = (v: unknown, ad: string, enCok: number, zorunlu = true): string => {
  if (typeof v !== "string" || (zorunlu && !v.trim())) {
    if (!zorunlu && (v === undefined || v === null)) return "";
    throw new KopruHatasi(`${ad} eksik`);
  }
  if (v.length > enCok) throw new KopruHatasi(`${ad} çok uzun`);
  return v;
};
/** Sayfalama çapası (30y): son okunan iletinin kimliği; yoksa ya da biçimsizse sayfa numarası kullanılır */
const sonraAl = (v: unknown): string | null => (typeof v === "string" && KIMLIK.test(v) ? v : null);
const kimlikAl = (v: unknown, ad = "Kimlik"): string => {
  if (typeof v !== "string" || !KIMLIK.test(v)) throw new KopruHatasi(`${ad} geçersiz`);
  return v;
};
const idlerAl = (v: unknown): string[] => {
  if (!Array.isArray(v) || v.length < 1 || v.length > 100) throw new KopruHatasi("1–100 ileti seçin");
  return [...new Set(v.map((x) => kimlikAl(x, "İleti kimliği")))];
};
const adresler = (v: unknown, ad: string): string[] => {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v) || v.length > 100) throw new KopruHatasi(`${ad} geçersiz`);
  const out: string[] = [];
  for (const x of v) {
    const a = typeof x === "string" ? x.trim().toLowerCase() : "";
    if (!EPOSTA.test(a) || a.length > 254) throw new KopruHatasi(`${ad}: "${String(x).slice(0, 80)}" geçerli bir adres değil`);
    if (!out.includes(a)) out.push(a);
  }
  return out;
};
const klasorAdi = (v: unknown): string => {
  const ad = metinAl(v, "Klasör adı", 100).trim();
  if (!ad || /[/\\\u0000-\u001f\u007f]/.test(ad)) throw new KopruHatasi("Klasör adında / \\ ve denetim karakteri olamaz");
  return ad;
};

export class PostaKoprusu {
  private sunucu: Server | null = null;
  private readonly sirOzet: Buffer;
  private readonly kisiler = new Onbellek<string>(60_000, 2_000);
  private readonly biletler = new Onbellek<BiletBilgisi | null>(15_000, 2_000);
  private readonly klasorOnbellek = new Onbellek<Klasor[]>(30_000, 500);
  /* 53: şablonlu giden posta için marka (5 dk) */
  private marka: { deger: PostaMarkasi | null; at: number } | null = null;
  private readonly okunanlar = new Onbellek<true>(30 * 60_000, 5_000);
  private readonly genel = new Pencere(300, 5 * 60_000);
  private readonly gonderSaat = new Pencere(30, 60 * 60_000);
  private readonly gonderGun = new Pencere(300, 24 * 60 * 60_000);
  /* 39: uzak görsel isteği kişi başına dakikada 20 */
  private readonly gorselPencere = new Pencere(20, 60_000);
  private istemci: { iz: string; kutu: StalwartKutu } | null = null;
  private calisan = 0;
  private readonly bekleyen: (() => void)[] = [];
  istek = 0;
  hata = 0;

  constructor(private readonly s: KopruSecenek) {
    if (!s.sir || s.sir.length < 32) throw new Error("Köprü sırrı en az 32 karakter olmalı");
    this.sirOzet = createHash("sha256").update(s.sir, "utf8").digest();
  }

  private simdi(): number { return (this.s.simdi ?? Date.now)(); }

  baslat(port: number, host = "127.0.0.1"): Promise<void> {
    return new Promise((ok, red) => {
      const sv = createServer((req, res) => { void this.isle(req, res); });
      sv.requestTimeout = 150_000;
      sv.headersTimeout = 15_000;
      sv.keepAliveTimeout = 5_000;
      sv.once("error", red);
      sv.listen(port, host, () => { this.sunucu = sv; sv.off("error", red); ok(); });
    });
  }

  get adres(): { port: number } | null {
    const a = this.sunucu?.address();
    return a && typeof a === "object" ? { port: a.port } : null;
  }

  async durdur(): Promise<void> {
    const sv = this.sunucu;
    this.sunucu = null;
    if (sv) await new Promise<void>((ok) => sv.close(() => ok()));
  }

  ozet(): Record<string, unknown> { return { istek: this.istek, hata: this.hata, calisan: this.calisan }; }

  private sirDogru(v: unknown): boolean {
    if (typeof v !== "string" || v.length < 32 || v.length > 512) return false;
    const o = createHash("sha256").update(v, "utf8").digest();
    return timingSafeEqual(o, this.sirOzet);
  }

  private json(res: ServerResponse, durum: number, govde: Record<string, unknown>): void {
    if (res.headersSent) { res.destroy(); return; }
    const ham = JSON.stringify(govde);
    res.writeHead(durum, {
      "content-type": "application/json; charset=utf-8", "cache-control": "no-store",
      "content-length": Buffer.byteLength(ham), "x-content-type-options": "nosniff",
    });
    res.end(ham);
  }

  private govdeOku(req: IncomingMessage, sinir: number): Promise<Record<string, unknown>> {
    return new Promise((ok, red) => {
      const parcalar: Buffer[] = [];
      let n = 0;
      let bitti = false;
      req.on("data", (c: Buffer) => {
        if (bitti) return;
        n += c.length;
        if (n > sinir) { bitti = true; req.pause(); red(new KopruHatasi("İstek çok büyük (ekler en çok 20 MB)", 413)); return; }
        parcalar.push(c);
      });
      req.on("end", () => {
        if (bitti) return;
        bitti = true;
        try {
          const v = n ? JSON.parse(Buffer.concat(parcalar).toString("utf8")) : {};
          if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error("nesne değil");
          ok(v as Record<string, unknown>);
        } catch {
          red(new KopruHatasi("İstek gövdesi geçersiz"));
        }
      });
      req.on("error", () => { if (!bitti) { bitti = true; red(new KopruHatasi("İstek okunamadı")); } });
    });
  }

  private async sira<T>(fn: () => Promise<T>): Promise<T> {
    const sinir = this.s.esZaman ?? 6;
    if (this.calisan >= sinir) {
      await new Promise<void>((ok, red) => {
        const z = setTimeout(() => {
          const i = this.bekleyen.indexOf(sonraki);
          if (i >= 0) this.bekleyen.splice(i, 1);
          red(new KopruHatasi("Posta servisi şu an yoğun; birkaç saniye sonra yeniden deneyin", 503));
        }, 20_000);
        const sonraki = () => { clearTimeout(z); ok(); };
        this.bekleyen.push(sonraki);
      });
    }
    this.calisan++;
    try {
      return await fn();
    } finally {
      this.calisan--;
      this.bekleyen.shift()?.();
    }
  }

  private async kisi(jwt: string): Promise<string | null> {
    const k = ozet(jwt);
    const v = this.kisiler.al(k, this.simdi());
    if (v) return v;
    const id = await this.s.kullaniciBul(jwt).catch(() => null);
    if (id) this.kisiler.koy(k, id, this.simdi());
    return id;
  }

  private async bilet(bilet: string): Promise<BiletBilgisi | null> {
    const k = ozet(bilet);
    const v = this.biletler.al(k, this.simdi());
    if (v !== undefined) return v;
    const b = await this.s.db.biletDogrula(bilet);
    this.biletler.koy(k, b, this.simdi());
    return b;
  }

  /** Stalwart istemcisi (kayıt değişince yenilenir) */
  private async kutuIstemcisi(): Promise<StalwartKutu> {
    await this.s.depo.yenile();
    const k = this.s.depo.kayit("stalwart");
    if (!k || !k.etkin) throw new KopruHatasi("Posta sunucusu bağlı değil (Ayarlar › E-posta)", 503, "kapali");
    const a = k.ayar ?? {};
    const taban = typeof a.adres === "string" ? a.adres.trim() : "";
    const anahtar = k.sirlar.api_anahtari;
    if (!taban || !anahtar) {
      throw new KopruHatasi(k.cozulemeyen.includes("api_anahtari")
        ? "Stalwart API anahtarı çözülemedi (kasa anahtarı değişmiş olabilir); anahtarı yeniden girin"
        : "Posta sunucusunun adresi ya da API anahtarı girilmemiş (Ayarlar › E-posta)", 503, "anahtar_yok");
    }
    const iz = ozet(`${taban}|${anahtar}`);
    if (this.istemci?.iz !== iz) {
      try {
        this.istemci = { iz, kutu: new StalwartKutu(new StalwartIstemcisi({ taban, anahtar }, this.s.stalwart)) };
      } catch (e) {
        throw new KopruHatasi(e instanceof Error ? e.message : "Posta sunucusu adresi geçersiz", 503, "kapali");
      }
    }
    return this.istemci.kutu;
  }

  async isle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    this.istek++;
    try {
      if (req.method !== "POST") throw new KopruHatasi("Yalnız POST", 405);
      const yol = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
      const m = /^\/posta\/v1\/([a-z_]{2,30})$/.exec(yol);
      if (!m || !ISLEMLER.has(m[1])) throw new KopruHatasi("Bilinmeyen işlem", 404);
      const islem = m[1];
      if (!this.sirDogru(req.headers["x-kb-kopru"])) throw new KopruHatasi("Köprü erişimi reddedildi", 401, "kopru");
      if (!String(req.headers["content-type"] ?? "").toLowerCase().startsWith("application/json")) {
        throw new KopruHatasi("İçerik türü application/json olmalı", 415);
      }
      const g = await this.govdeOku(req, islem === "gonder" ? 30 * MB : 256 * 1024);
      const yetki = String(req.headers.authorization ?? "");
      const jwt = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(yetki)?.[1] ?? null;
      const biletHam = String(req.headers["x-kb-posta-bilet"] ?? "");
      if (!jwt) throw new KopruHatasi("Oturum bulunamadı; yeniden giriş yapın", 401, "oturum");
      if (!/^[0-9a-f]{64}$/.test(biletHam)) throw new KopruHatasi("Web postası bileti yok", 401, "bilet");
      const kisi = await this.kisi(jwt);
      if (!kisi) throw new KopruHatasi("Oturum geçersiz; yeniden giriş yapın", 401, "oturum");
      if (!this.genel.al(kisi, this.simdi())) throw new KopruHatasi("Çok fazla istek; bir dakika bekleyin", 429);
      const b = await this.bilet(biletHam);
      if (!b) throw new KopruHatasi("Web postası oturumunun süresi doldu; kutuyu yeniden açın", 401, "bilet");
      if (b.kullanici_id !== kisi) throw new KopruHatasi("Bilet bu oturuma ait değil", 403, "bilet");
      if (YAZMA.has(islem) && b.salt_okunur) {
        throw new KopruHatasi(b.baskasinin
          ? "Başkasının kutusu salt okunur: gönderme, taşıma ve silme kapalı"
          : "Bu kutuda yalnız okuma iznin var: gönderme, taşıma ve silme kapalı", 403, "salt_okunur");
      }
      if (islem === "durum") {
        return this.json(res, 200, {
          ok: true, adres: b.adres, salt_okunur: b.salt_okunur, baskasinin: b.baskasinin, bitis: b.bitis,
          gorunen_ad: b.gorunen_ad, imza: b.salt_okunur ? null : b.imza, web_postasi: Boolean(b.kaynak_id), tur: b.hesap_turu,
        });
      }
      if (!b.kaynak_id) {
        throw new KopruHatasi("Bu kutu posta sunucusuyla eşitlenmedi (Ayarlar › E-posta › Eşitle)", 409, "kaynak_yok");
      }
      const kutu = await this.kutuIstemcisi();
      const c: Baglam = { b, hesap: b.kaynak_id, kutu, g, res };
      if (islem === "gorseller") return await this.gorseller(c);
      await this.sira(() => this.yap(islem, c));
    } catch (e) {
      this.hata++;
      if (e instanceof KopruHatasi) {
        return this.json(res, e.durum, { ok: false, ileti: e.message, ...(e.kod ? { kod: e.kod } : {}) });
      }
      if (e instanceof StalwartHatasi) {
        const d = e.kod === "yok" ? 404 : e.kod === "sinir" ? 429 : e.kod === "boyut" ? 413
          : e.kod === "gecersiz" || e.kod === "cakisma" || e.kod === "bagli" || e.kod === "kota" || e.kod === "gonderen" || e.kod === "alici" ? 422
          : 502;
        return this.json(res, d, { ok: false, ileti: e.message, kod: e.kod });
      }
      if (e instanceof PostaFonksiyonYok) {
        return this.json(res, 503, { ok: false, ileti: "Veritabanı güncel değil (2026-12-10-30s kurulumu gerekli)" });
      }
      log.error("Web postası köprüsü beklenmeyen hata", { err: e instanceof Error ? e.name : "?" });
      return this.json(res, 500, { ok: false, ileti: "Beklenmeyen hata; bot günlüğüne bakın" });
    }
  }

  /** 53: düz metnin şablonlu HTML karşılığı; marka okunamazsa null (posta düz metin gider, gönderim düşmez) */
  private async sablonluHtml(konu: string, metin: string): Promise<string | null> {
    try {
      const simdi = this.simdi();
      if (!this.marka || simdi - this.marka.at > 5 * 60_000) {
        this.marka = { deger: this.s.db.markaOku ? await this.s.db.markaOku() : null, at: simdi };
      }
      const m = this.marka.deger;
      if (!m) return null;
      const site = (m.siteUrl ?? siteKok() ?? "").replace(/\/+$/, "");
      return mailHtml({
        subject: konu || "(konusuz)", heading: null, body: metin, isHtml: false, partnerLogo: null, heroImage: null,
        logo: logoAdresi(site, m.logo, m.logoGoster), serit: null,
        brand: { name: m.ad, site_url: site || null, footer_note: m.altNot, signature_html: null },
      });
    } catch (e) {
      log.warn("Posta şablonu uygulanamadı; düz metin gidiyor", { err: e instanceof Error ? e.name : "?" });
      return null;
    }
  }

  private async klasorler(c: Baglam, zorla = false): Promise<Klasor[]> {
    const v = zorla ? undefined : this.klasorOnbellek.al(c.hesap, this.simdi());
    if (v) return v;
    const liste = await c.kutu.klasorler(c.hesap);
    this.klasorOnbellek.koy(c.hesap, liste, this.simdi());
    return liste;
  }

  private async klasor(c: Baglam, id: string): Promise<Klasor> {
    const k = (await this.klasorler(c)).find((x) => x.id === id)
      ?? (await this.klasorler(c, true)).find((x) => x.id === id);
    if (!k) throw new KopruHatasi("Klasör bulunamadı; listeyi yenileyin", 404);
    return k;
  }

  private async rolKlasoru(c: Baglam, rol: KlasorRolu): Promise<string | null> {
    return (await this.klasorler(c)).find((k) => k.rol === rol)?.id ?? null;
  }

  private async kaydet(b: BiletBilgisi, eylem: string, ayrinti: Record<string, unknown>): Promise<void> {
    await this.s.db.kayit(b.kullanici_id, eylem, b.adres, ayrinti).catch((e) => {
      log.warn("Web postası işlem kaydı yazılamadı", { eylem, err: e instanceof Error ? e.name : "?" });
    });
  }

  /**
   * 61: TOPLU İŞLEM. Seçilenler (en çok 100 kimlik; yalnız bu klasördekiler) ya da klasördeki tümü (hepsi: true;
   * isteğe bağlı arama süzgeciyle). Tümünde her çağrı en çok 500 iletiyi 100'lük parçalarla işler ve "kalan"ı
   * döner; istemci kalan sıfırlanana dek yineler (uzun istek yok, ilerleme gösterilir). Kalıcı silme yalnız Çöp ve
   * Spam'de ve kayda yazılır (yalnız sayı).
   */
  private async toplu(c: Baglam): Promise<void> {
    const { g, kutu, hesap, b, res } = c;
    const eylem = typeof g.eylem === "string" ? g.eylem : "";
    if (!TOPLU_EYLEM.has(eylem)) throw new KopruHatasi("Toplu işlem geçersiz");
    const k = await this.klasor(c, kimlikAl(g.klasor, "Klasör"));
    const copMu = k.rol === "trash" || k.rol === "junk";
    if (eylem === "kalici" && !copMu) throw new KopruHatasi("Kalıcı silme yalnız Çöp kutusu ve Spam'de; önce çöpe taşıyın", 403);
    const hedefRol: KlasorRolu | null = eylem === "arsiv" ? "archive" : eylem === "cop" ? "trash" : eylem === "gelen" ? "inbox" : null;
    if (hedefRol && k.rol === hedefRol) throw new KopruHatasi("Postalar zaten bu klasörde");
    let hedef: string | null = null;
    if (hedefRol) {
      hedef = await this.rolKlasoru(c, hedefRol);
      if (!hedef && hedefRol === "archive") {
        const l = await this.klasorler(c);
        hedef = l.find((x) => !x.ust && /^(arşiv|arsiv|archive)$/i.test(x.ad.trim()))?.id ?? null;
        if (!hedef) hedef = await kutu.klasorOlustur(hesap, "Arşiv", null, "archive");
        this.klasorOnbellek.sil(hesap);
      }
      if (!hedef) throw new KopruHatasi("Bu kutuda hedef klasör yok", 409);
    }
    const uygula = async (ids: string[]): Promise<number> => {
      if (!ids.length) return 0;
      if (eylem === "okundu") await kutu.bayrak(hesap, ids, ["$seen"], []);
      else if (eylem === "okunmadi") await kutu.bayrak(hesap, ids, [], ["$seen"]);
      else if (eylem === "kalici") return kutu.sil(hesap, ids);
      else await kutu.tasi(hesap, ids, hedef as string);
      return ids.length;
    };
    let islenen = 0, kalan = 0;
    if (g.hepsi !== true) {
      /* yalnız bu klasördeki iletiler (başka klasördeki kimlikle işlem yapılmasın) */
      islenen = await uygula(await kutu.klasordekiler(hesap, idlerAl(g.idler), k.id));
    } else {
      const q = typeof g.ara === "string" && g.ara.trim() ? metinAl(g.ara, "Arama", 200).trim() : null;
      const suzgec: Record<string, unknown> = { inMailbox: k.id, ...(q ? { text: q } : {}),
        ...(eylem === "okundu" ? { notKeyword: "$seen" } : eylem === "okunmadi" ? { hasKeyword: "$seen" } : {}) };
      const bitis = this.simdi() + TOPLU_SURE_MS;
      for (let tur = 0; tur < TOPLU_TUR; tur++) {
        const { idler, toplam } = await kutu.sorgu(hesap, suzgec, TOPLU_PARCA);
        if (!idler.length) { kalan = 0; break; }
        const n = await uygula(idler);
        islenen += n;
        kalan = Math.max(0, toplam - idler.length);
        /* sunucu parçayı işlemediyse (ör. silinemeyen) döngü aynı iletilerde dönmesin */
        if (n === 0 || kalan === 0 || this.simdi() > bitis) break;
      }
    }
    this.klasorOnbellek.sil(hesap);
    if (eylem === "kalici" && islenen > 0) await this.kaydet(b, "posta_kalici_silme", { adet: islenen, klasor: k.rol, toplu: true });
    return this.json(res, 200, { ok: true, islenen, kalan, ...(hedef ? { hedef } : {}) });
  }

  private async yap(islem: string, c: Baglam): Promise<void> {
    const { g, kutu, hesap, b, res } = c;
    switch (islem) {
      case "klasorler":
        return this.json(res, 200, { ok: true, klasorler: await this.klasorler(c, g.yenile === true) });
      case "kota": {
        const k = await kutu.kota(hesap);
        return this.json(res, 200, { ok: true, kota: k });
      }
      case "iletiler": {
        const k = await this.klasor(c, kimlikAl(g.klasor, "Klasör"));
        const q = typeof g.ara === "string" && g.ara.trim() ? metinAl(g.ara, "Arama", 200).trim() : null;
        const r = await kutu.iletiler(hesap, { inMailbox: k.id, ...(q ? { text: q } : {}) }, Number(g.sayfa) || 1, Number(g.adet) || 50, sonraAl(g.sonra));
        return this.json(res, 200, { ok: true, ...r });
      }
      case "ara": {
        /* klasör verilirse yalnız orada; verilmezse bütün klasörlerde, Çöp ve Spam hariç (30y: silinen posta aramada kalmaz) */
        const q = metinAl(g.ara, "Arama", 200).trim();
        const k = typeof g.klasor === "string" && g.klasor ? (await this.klasor(c, kimlikAl(g.klasor, "Klasör"))).id : null;
        const haric = k ? [] : (await this.klasorler(c)).filter((x) => x.rol === "trash" || x.rol === "junk").map((x) => x.id);
        const r = await kutu.iletiler(hesap, k ? { inMailbox: k, text: q } : { text: q, ...(haric.length ? { inMailboxOtherThan: haric } : {}) },
          Number(g.sayfa) || 1, Number(g.adet) || 50, sonraAl(g.sonra));
        return this.json(res, 200, { ok: true, ...r });
      }
      case "yildizli": {
        const haric = (await this.klasorler(c)).filter((k) => k.rol === "trash" || k.rol === "junk").map((k) => k.id);
        const r = await kutu.iletiler(hesap, { hasKeyword: "$flagged", ...(haric.length ? { inMailboxOtherThan: haric } : {}) },
          Number(g.sayfa) || 1, Number(g.adet) || 50, sonraAl(g.sonra));
        return this.json(res, 200, { ok: true, ...r });
      }
      case "ileti": return this.ileti(c);
      case "ozet": {
        const o = await kutu.ozet(hesap, kimlikAl(g.id, "İleti kimliği"));
        if (!o) throw new KopruHatasi("İleti bulunamadı (silinmiş ya da taşınmış olabilir)", 404);
        return this.json(res, 200, { ok: true, ozet: o });
      }
      case "toplu": return this.toplu(c);
      case "ek": return this.ek(c);
      case "bayrak": {
        const ekle = Array.isArray(g.ekle) ? g.ekle.filter((x): x is string => typeof x === "string") : [];
        const cikar = Array.isArray(g.cikar) ? g.cikar.filter((x): x is string => typeof x === "string") : [];
        await kutu.bayrak(hesap, idlerAl(g.idler), ekle, cikar);
        /* 53: okundu/okunmadı klasör sayılarını değiştirir — önbellekteki sayı eskimesin */
        this.klasorOnbellek.sil(hesap);
        return this.json(res, 200, { ok: true });
      }
      case "tasi": {
        const idler = idlerAl(g.idler);
        let hedef: string | null = null;
        if (typeof g.hedef_rol === "string") {
          const rol = g.hedef_rol as KlasorRolu;
          if (!["inbox", "trash", "junk", "archive"].includes(rol)) throw new KopruHatasi("Hedef geçersiz");
          hedef = await this.rolKlasoru(c, rol);
          if (!hedef && rol === "archive") {
            /* Arşiv klasörü yoksa bir kez açılır ("archive" rolüyle). 30y: önceki sürümün rolsüz açtığı "Arşiv" varsa o
               kullanılır — aynı adla ikinci klasör açılamaz (sunucu reddeder), arşivleme ikinci kez bozulmasın */
            const l = await this.klasorler(c);
            hedef = l.find((k) => !k.ust && /^(arşiv|arsiv|archive)$/i.test(k.ad.trim()))?.id ?? null;
            if (!hedef) hedef = await kutu.klasorOlustur(hesap, "Arşiv", null, "archive");
            this.klasorOnbellek.sil(hesap);
          }
          if (!hedef) throw new KopruHatasi("Bu kutuda hedef klasör yok", 409);
        } else {
          hedef = (await this.klasor(c, kimlikAl(g.hedef, "Hedef klasör"))).id;
        }
        await kutu.tasi(hesap, idler, hedef);
        /* 53: taşıma iki klasörün sayısını değiştirir (Gelen'den Çöp'e taşınan posta "2" diye kalıyordu) */
        this.klasorOnbellek.sil(hesap);
        return this.json(res, 200, { ok: true, hedef });
      }
      case "sil": {
        const k = await this.klasor(c, kimlikAl(g.klasor, "Klasör"));
        if (k.rol !== "trash" && k.rol !== "junk") {
          throw new KopruHatasi("Kalıcı silme yalnız Çöp kutusu ve Spam'de; önce çöpe taşıyın", 403);
        }
        /* yalnız bu klasördeki iletiler (başka klasördeki ileti kimliğiyle kalıcı silinmesin) */
        const silinecek = await kutu.klasordekiler(hesap, idlerAl(g.idler), k.id);
        const n = await kutu.sil(hesap, silinecek);
        this.klasorOnbellek.sil(hesap);
        await this.kaydet(b, "posta_kalici_silme", { adet: n, klasor: k.rol });
        return this.json(res, 200, { ok: true, adet: n });
      }
      case "bosalt": {
        const k = await this.klasor(c, kimlikAl(g.klasor, "Klasör"));
        if (k.rol !== "trash" && k.rol !== "junk") throw new KopruHatasi("Yalnız Çöp kutusu ve Spam boşaltılır", 403);
        const n = await kutu.bosalt(hesap, k.id);
        this.klasorOnbellek.sil(hesap);
        await this.kaydet(b, "posta_klasor_bosaltma", { klasor: k.rol, adet: n });
        return this.json(res, 200, { ok: true, adet: n });
      }
      case "klasor_olustur": {
        const ad = klasorAdi(g.ad);
        const ust = typeof g.ust === "string" && g.ust ? (await this.klasor(c, kimlikAl(g.ust, "Üst klasör"))).id : null;
        const id = await kutu.klasorOlustur(hesap, ad, ust);
        this.klasorOnbellek.sil(hesap);
        await this.kaydet(b, "posta_klasor_olusturma", {});
        return this.json(res, 200, { ok: true, klasor: id });
      }
      case "klasor_adlandir":
      case "klasor_sil": {
        const k = await this.klasor(c, kimlikAl(g.klasor, "Klasör"));
        if (k.rol) throw new KopruHatasi("Gelen, Gönderilmiş, Taslaklar, Çöp, Spam ve Arşiv değiştirilemez", 403);
        if (islem === "klasor_adlandir") {
          await kutu.klasorAdlandir(hesap, k.id, klasorAdi(g.ad));
          this.klasorOnbellek.sil(hesap);
          await this.kaydet(b, "posta_klasor_adlandirma", {});
          return this.json(res, 200, { ok: true });
        }
        await kutu.klasorSil(hesap, k.id);
        this.klasorOnbellek.sil(hesap);
        await this.kaydet(b, "posta_klasor_silme", {});
        return this.json(res, 200, { ok: true });
      }
      case "gonder": return this.gonder(c);
      case "taslak": {
        const kime = adresler(g.kime, "Alıcı"), cc = adresler(g.cc, "Bilgi (Cc)"), bcc = adresler(g.bcc, "Gizli (Bcc)");
        if (new Set([...kime, ...cc, ...bcc]).size > 50) throw new KopruHatasi("Bir postada en çok 50 alıcı");
        const konu = metinAl(g.konu ?? "", "Konu", 300, false).replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
        const metin = metinAl(g.metin ?? "", "Metin", 500_000, false).replace(/\r\n?/g, "\n");
        if (!kime.length && !cc.length && !bcc.length && !konu && !metin.trim()) throw new KopruHatasi("Taslak boş");
        const eski = typeof g.id === "string" && g.id ? kimlikAl(g.id, "Taslak") : null;
        const id = await kutu.taslakKaydet(hesap, { kimden: { adres: b.adres, ad: b.gorunen_ad }, kime, cc, bcc, konu, metin, eski });
        this.klasorOnbellek.sil(hesap);
        return this.json(res, 200, { ok: true, id });
      }
      case "taslak_sil": {
        const n = await kutu.taslakSil(hesap, kimlikAl(g.id, "Taslak"));
        this.klasorOnbellek.sil(hesap);
        return this.json(res, 200, { ok: true, adet: n });
      }
      default:
        throw new KopruHatasi("Bilinmeyen işlem", 404);
    }
  }

  private async ileti(c: Baglam): Promise<void> {
    const { g, kutu, hesap, b } = c;
    const id = kimlikAl(g.id, "İleti kimliği");
    const o = await kutu.ileti(hesap, id);
    /* cid: görseller (imza logoları): en çok 8, her biri 1 MB; yalnız raster görsel */
    const cid = new Map<string, string>();
    if (o.html && /cid:/i.test(o.html)) {
      const adaylar = o.ekler.filter((e) => e.cid && /^image\/(png|jpe?g|gif|webp)$/.test(e.tur)
        && e.boyut <= MB && o.html!.includes(e.cid)).slice(0, 8);
      for (const e of adaylar) {
        try {
          const veri = await kutu.c.indirBayt(hesap, e.id, MB);
          cid.set(e.cid!, `data:${e.tur === "image/jpg" ? "image/jpeg" : e.tur};base64,${veri.toString("base64")}`);
        } catch { /* görsel gelmezse yer tutucu kalır */ }
      }
    }
    const temiz = o.html ? htmlTemizle(o.html, { cid }) : { html: "", uzakGorsel: false, atilan: 0 };
    /* kendi kutusu: açınca okundu; başkasının kutusu: dokunulmaz (JMAP okumak "okundu" yapmaz) */
    if (o.okunmadi && !b.salt_okunur && g.okundu !== false) {
      await kutu.bayrak(hesap, [id], ["$seen"], []).catch(() => undefined);
      o.okunmadi = false;
      this.klasorOnbellek.sil(hesap);
    }
    if (b.baskasinin) {
      const iz = `${b.kullanici_id}|${b.adres}|${id}`;
      if (!this.okunanlar.al(iz, this.simdi())) {
        this.okunanlar.koy(iz, true, this.simdi());
        await this.kaydet(b, "posta_baskasinin_iletisi", { ileti: id });
      }
    }
    const { html: _h, metin, ...ileti } = o;
    void _h;
    return this.json(c.res, 200, { ok: true, ileti, metin, html: temiz.html, uzak_gorsel: temiz.uzakGorsel });
  }

  /**
   * 39: "Görselleri göster" — yalnız bu iletinin uzak görselleri (iletinin temizlenmiş HTML'inden; panelin verdiği
   * adres kullanılmaz), bot üzerinden; panele data: adresi olarak. Görseller posta sunucusu sırası dışında alınır.
   */
  private async gorseller(c: Baglam): Promise<void> {
    const { g, kutu, hesap, b, res } = c;
    if (!this.gorselPencere.al(b.kullanici_id, this.simdi())) throw new KopruHatasi("Çok fazla görsel isteği; bir dakika bekleyin", 429);
    const id = kimlikAl(g.id, "İleti kimliği");
    const o = await this.sira(() => kutu.ileti(hesap, id));
    const adresler = o.html ? uzakGorselAdresleri(htmlTemizle(o.html, { cid: new Map() }).html) : [];
    const gorseller = adresler.length ? await uzakGorselleriGetir(adresler, this.s.gorsel ?? {}) : {};
    return this.json(res, 200, { ok: true, gorseller, istenen: adresler.length });
  }

  private async ek(c: Baglam): Promise<void> {
    const { g, kutu, hesap, res } = c;
    const blob = typeof g.id === "string" && BLOB.test(g.id) ? g.id : null;
    if (!blob) throw new KopruHatasi("Ek kimliği geçersiz");
    const ad = typeof g.ad === "string" ? g.ad.slice(0, 255) : "ek";
    const tur = typeof g.tur === "string" && ICERIK_TURU.test(g.tur.toLowerCase()) ? g.tur.toLowerCase() : "application/octet-stream";
    const r = await kutu.c.indir(hesap, blob, ad, tur);
    const sinir = 30 * MB;
    const beyan = Number(r.headers.get("content-length") ?? 0);
    if (beyan > sinir) { await r.body?.cancel().catch(() => {}); throw new KopruHatasi("Ek 30 MB'tan büyük; telefon ya da masaüstü posta uygulamasıyla açın", 413); }
    res.writeHead(200, {
      "content-type": tur, "cache-control": "no-store", "x-content-type-options": "nosniff",
      ...(beyan > 0 ? { "content-length": String(beyan) } : {}),
    });
    if (!r.body) { res.end(); return; }
    const okuyucu = r.body.getReader();
    let n = 0;
    try {
      for (;;) {
        const { done, value } = await okuyucu.read();
        if (done) break;
        n += value.byteLength;
        if (n > sinir) { await okuyucu.cancel().catch(() => {}); res.destroy(); return; }
        if (!res.write(value)) await new Promise<void>((ok) => res.once("drain", () => ok()));
      }
      res.end();
    } catch {
      res.destroy();
    }
  }

  private async gonder(c: Baglam): Promise<void> {
    const { g, kutu, hesap, b, res } = c;
    const simdi = this.simdi();
    const kime = adresler(g.kime, "Alıcı"), cc = adresler(g.cc, "Bilgi (Cc)"), bcc = adresler(g.bcc, "Gizli (Bcc)");
    const tumAlicilar = [...new Set([...kime, ...cc, ...bcc])];
    const toplamAlici = tumAlicilar.length;
    if (!toplamAlici || !kime.length) throw new KopruHatasi("En az bir alıcı yazın");
    /* yama 317j: kayıtta yalnız SAYI — kurum dışı alıcı (kutunun alan adı dışında) kaç kişi; adres yazılmaz */
    const kutuAlani = b.adres.slice(b.adres.lastIndexOf("@") + 1).toLowerCase();
    const disAlici = tumAlicilar.filter((a) => a.slice(a.lastIndexOf("@") + 1).toLowerCase() !== kutuAlani).length;
    if (toplamAlici > 50) throw new KopruHatasi("Bir postada en çok 50 alıcı");
    const konu = metinAl(g.konu ?? "", "Konu", 300, false).replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
    const metin = metinAl(g.metin ?? "", "Metin", 500_000, false).replace(/\r\n?/g, "\n");
    const ekler: GonderEki[] = [];
    let ekBoyut = 0;
    const ekHam = Array.isArray(g.ekler) ? g.ekler : [];
    if (ekHam.length > 20) throw new KopruHatasi("En çok 20 ek");
    for (const x of ekHam) {
      if (!x || typeof x !== "object") throw new KopruHatasi("Ek geçersiz");
      const e = x as Record<string, unknown>;
      const ad = metinAl(e.ad, "Ek adı", 255).replace(/[\u0000-\u001f\u007f"\\/]/g, "_").trim();
      if (!ad) throw new KopruHatasi("Ek adı boş");
      if (YASAK_UZANTI.test(ad)) throw new KopruHatasi(`"${ad}" çalıştırılabilir dosya; güvenlik için gönderilmez (zip içinde de olmaz)`);
      const tur = typeof e.tur === "string" && ICERIK_TURU.test(e.tur.toLowerCase()) ? e.tur.toLowerCase() : "application/octet-stream";
      const icerik = metinAl(e.icerik, "Ek içeriği", 28 * MB);
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(icerik)) throw new KopruHatasi(`"${ad}" okunamadı`);
      const veri = Buffer.from(icerik, "base64");
      ekBoyut += veri.length;
      if (ekBoyut > 20 * MB) throw new KopruHatasi("Ekler toplam 20 MB'ı geçemez");
      ekler.push({ ad, tur, veri });
    }
    const yanitId = g.yanit && typeof g.yanit === "object" ? kimlikAl((g.yanit as Record<string, unknown>).id, "Yanıtlanan ileti") : null;
    const iletId = g.ilet && typeof g.ilet === "object" ? kimlikAl((g.ilet as Record<string, unknown>).id, "İletilen ileti") : null;
    if (yanitId && iletId) throw new KopruHatasi("Yanıt ve iletme birlikte olmaz");
    let yanit: { mesaj_id: string | null; referanslar: string[] } | null = null;
    if (yanitId) {
      const o = await kutu.ileti(hesap, yanitId);
      yanit = { mesaj_id: o.mesaj_id, referanslar: o.referanslar };
    }
    /* İletilen postanın ekleri: aynı hesaptaki blob'lar (yeniden yüklenmez; toplam 20 MB) */
    const blobEkler: Ek[] = [];
    if (iletId && (g.ilet as Record<string, unknown>).ekler === true) {
      const o = await kutu.ileti(hesap, iletId);
      for (const e of o.ekler.filter((x) => !x.satir_ici).slice(0, 20 - ekler.length)) {
        if (ekBoyut + e.boyut > 20 * MB) throw new KopruHatasi("İletilen postanın ekleri 20 MB sınırını aşıyor; ekleri çıkarıp yeniden deneyin");
        ekBoyut += e.boyut;
        blobEkler.push(e);
      }
    }
    if (!metin.trim() && !ekler.length && !blobEkler.length) throw new KopruHatasi("Posta boş");
    if (!this.gonderSaat.al(b.kullanici_id, simdi) || !this.gonderGun.al(b.kullanici_id, simdi)) {
      throw new KopruHatasi("Gönderim sınırı: saatte 30, günde 300 posta", 429);
    }
    /* 53: kutunun ayarı açıksa (öntanımlı) sitenin posta şablonu — logo, alt bilgi; düz metin de gider */
    const html = b.sablon ? await this.sablonluHtml(konu, metin) : null;
    const r = await kutu.gonder(hesap, {
      kimden: { adres: b.adres, ad: b.gorunen_ad }, kime, cc, bcc, konu, metin, ekler, blobEkler, yanit, html,
    });
    if (yanitId) await kutu.bayrak(hesap, [yanitId], ["$answered"], []).catch(() => undefined);
    /* taslaktan gönderildiyse taslak silinir (yalnız Taslaklar'daysa) */
    const taslakId = g.taslak && typeof g.taslak === "object" ? (g.taslak as Record<string, unknown>).id : null;
    if (typeof taslakId === "string" && KIMLIK.test(taslakId)) {
      await kutu.taslakSil(hesap, taslakId).catch(() => undefined);
      this.klasorOnbellek.sil(hesap);
    }
    await this.kaydet(b, "posta_gonderim", {
      alici: toplamAlici, dis_alici: disAlici, ek: ekler.length + blobEkler.length, boyut: ekBoyut + Buffer.byteLength(metin),
      yanit: Boolean(yanitId), ilet: Boolean(iletId), reddedilen: r.reddedilen.length,
    });
    return this.json(res, 200, {
      ok: true, alici: toplamAlici,
      reddedilen: r.reddedilen.map((x) => ({ adres: x.adres, yanit: x.yanit })),
    });
  }
}
