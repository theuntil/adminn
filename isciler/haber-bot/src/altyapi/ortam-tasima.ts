/**
 * ESKİ ORTAMDAN PANELE TAŞIMA (30m · YAMA 311)
 *
 * Eski kurulumda Dokploy'a yazılan bilgiler (S3_*, CDN_BASE, CLOUDFLARE_*,
 * FCM_*, VAPID_*, IHA_*, SITE_URL) açılışta BİR KEZ panele taşınıyor:
 * sırlar kasaya şifreli, düz ayarlar sağlayıcı satırına. Sonra Dokploy'dan
 * silinebilir; hiçbir şey kaybolmuyor.
 *
 * ┌─ YALNIZ BOŞ YERE ⚠️ ──────────────────────────────────────────┐
 * │ Panelde açılmış bir satıra, girilmiş bir sırra ya da adrese   │
 * │ dokunulmuyor (veritabanı işlevi de aynı kuralı uyguluyor).    │
 * │ Sırasıyla: ayar (satır kapalı kalır) → sırlar kasaya → depodan│
 * │ çözülerek doğrulama → ancak o zaman satır açılır. Doğrulama    │
 * │ tutmazsa satır kapalı kalır ve bot ortamla çalışmaya devam     │
 * │ eder (eski davranış).                                          │
 * └──────────────────────────────────────────────────────────────┘
 * ⚠ Değerler hiçbir iletiye ya da kayda girmez; yalnız ne taşındığı.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { env } from "../config/env.js";
import { ipucu } from "../kasa/kasa.js";
import { log } from "../lib/logger.js";
import type { SaglayiciDeposu } from "../saglayici/depo.js";
import type { SaglayiciKaydi } from "../saglayici/tipler.js";
import { cloudflarePanelden, fcmPanelden, r2Panelden, vapidPanelden, icerikPanelden } from "./anahtarlar.js";

const BEKLEME_MS = 5 * 60_000;
const R2_UC = /^https:\/\/([0-9a-f]{32})\.r2\.cloudflarestorage\.com$/;

export interface TasimaDb {
  ayarYaz(id: string, ayar: Record<string, unknown>, etkin: boolean | null): Promise<boolean>;
  sirYaz(id: string, alan: string, sifreli: string, ipucu: string | null): Promise<void>;
  adresYaz(site: string | null, panel: string | null, android: string | null): Promise<Record<string, boolean>>;
}

export class TasimaDbSupabase implements TasimaDb {
  constructor(private readonly sb: SupabaseClient) {}
  async ayarYaz(id: string, ayar: Record<string, unknown>, etkin: boolean | null): Promise<boolean> {
    const { data, error } = await this.sb.rpc("kb_saglayici_tasima_ayar", { p_id: id, p_ayar: ayar, p_etkin: etkin });
    if (error) throw new Error(`kb_saglayici_tasima_ayar: ${error.message}`);
    return data === true;
  }
  async sirYaz(id: string, alan: string, sifreli: string, ip: string | null): Promise<void> {
    const { error } = await this.sb.rpc("kb_saglayici_sir_yaz_servis", { p_saglayici: id, p_alan: alan, p_sifreli: sifreli, p_ipucu: ip });
    if (error) throw new Error(`kb_saglayici_sir_yaz_servis: ${error.message}`);
  }
  async adresYaz(site: string | null, panel: string | null, android: string | null): Promise<Record<string, boolean>> {
    const { data, error } = await this.sb.rpc("kb_adres_tasi", { p_site_url: site, p_panel_url: panel, p_android_sha256: android });
    if (error) throw new Error(`kb_adres_tasi: ${error.message}`);
    return (data ?? {}) as Record<string, boolean>;
  }
}

interface Aday {
  id: "r2" | "cloudflare" | "fcm" | "vapid" | "skor" | "eczane";
  ad: string;
  /** ortam değişkenleri adı (iletide; değer değil) */
  degiskenler: string;
  ayar: Record<string, unknown>;
  sirlar: Record<string, string>;
  dogrula: (k: SaglayiciKaydi) => string | null;
}

/** Satır boş mu: kapalı, sırrı yok (çözülemeyen dahil) */
function bos(k: SaglayiciKaydi | undefined): k is SaglayiciKaydi {
  return Boolean(k && !k.etkin && Object.keys(k.sirlar).length === 0 && k.cozulemeyen.length === 0);
}

export class OrtamTasiyici {
  private son = Number.NEGATIVE_INFINITY;
  private bitti = false;
  private soylendi = new Set<string>();

  constructor(
    private readonly db: TasimaDb,
    private readonly depo: Pick<SaglayiciDeposu, "kasaHazir" | "veritabaniEski" | "yenile" | "ham" | "sifrele">,
    private readonly simdi: () => number = Date.now,
    /** sınavlar ortamı elle veriyor */
    private readonly ortam: { s3: typeof env.s3; cloudflare: typeof env.cloudflare; push: typeof env.push; iha: typeof env.iha; siteUrl: string | null } = {
      s3: env.s3, cloudflare: env.cloudflare, push: env.push, iha: env.iha,
      siteUrl: process.env.SITE_URL?.trim() || null,
    },
  ) {}

  private birKez(anahtar: string, ileti: string): void {
    if (this.soylendi.has(anahtar)) return;
    this.soylendi.add(anahtar);
    log.info(ileti);
  }

  /** Taşınacak adaylar (ortamda tam olanlar) */
  adaylar(): Aday[] {
    const o = this.ortam;
    const out: Aday[] = [];
    const s3 = o.s3;
    if (s3.endpoint && s3.bucket && s3.accessKeyId && s3.secretAccessKey && s3.cdnBase) {
      const m = R2_UC.exec(s3.endpoint.replace(/\/+$/, ""));
      out.push({
        id: "r2", ad: "depolama (R2)", degiskenler: "S3_*, CDN_BASE",
        ayar: {
          ...(m ? { hesap: m[1] } : { adres: s3.endpoint.replace(/\/+$/, "") }),
          kova: s3.bucket, genel_adres: s3.cdnBase.replace(/\/+$/, ""), bolge: s3.region || "auto",
        },
        sirlar: { erisim_anahtari: s3.accessKeyId, gizli_anahtar: s3.secretAccessKey },
        dogrula: (k) => r2Panelden({ ...k, etkin: true }).sorun,
      });
    }
    if (o.cloudflare.zoneId && o.cloudflare.apiToken) {
      out.push({
        id: "cloudflare", ad: "Cloudflare", degiskenler: "CLOUDFLARE_ZONE_ID, CLOUDFLARE_API_TOKEN",
        ayar: { zone_id: o.cloudflare.zoneId }, sirlar: { api_token: o.cloudflare.apiToken },
        dogrula: (k) => cloudflarePanelden(k).sorun,
      });
    }
    const f = o.push.fcm;
    if (f.projectId && f.clientEmail && f.privateKey) {
      out.push({
        id: "fcm", ad: "Firebase (FCM)", degiskenler: "FCM_PROJECT_ID, FCM_CLIENT_EMAIL, FCM_PRIVATE_KEY",
        ayar: { project_id: f.projectId, client_email: f.clientEmail }, sirlar: { servis_hesabi: f.privateKey },
        dogrula: (k) => fcmPanelden(k, { tokenUrl: f.tokenUrl, baseUrl: f.baseUrl }).sorun,
      });
    }
    const v = o.push.vapid;
    if (v.publicKey && v.privateKey) {
      out.push({
        id: "vapid", ad: "Web Push (VAPID)", degiskenler: "VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT",
        ayar: { public_key: v.publicKey, subject: v.subject }, sirlar: { ozel_anahtar: v.privateKey },
        dogrula: (k) => vapidPanelden(k).sorun,
      });
    }
    return out;
  }

  /** Web sitesinin eski ortamından gelenler (kimlik API'si üzerinden): skor ve eczane anahtarları */
  static webAdaylari(g: Record<string, unknown>): Aday[] {
    const out: Aday[] = [];
    for (const tip of ["skor", "eczane"] as const) {
      const x = g[tip] as { adres?: unknown; anahtar?: unknown } | undefined;
      const anahtar = typeof x?.anahtar === "string" ? x.anahtar.trim() : "";
      if (!anahtar || anahtar.length > 400) continue;
      const adres = typeof x?.adres === "string" && /^https:\/\/[A-Za-z0-9.-]+(:[0-9]{1,5})?(\/[A-Za-z0-9._~-]+)*\/?$/.test(x.adres.trim())
        ? x.adres.trim().replace(/\/+$/, "") : "";
      out.push({
        id: tip, ad: tip === "skor" ? "Skor API" : "Nöbetçi eczane API",
        degiskenler: tip === "skor" ? "SKOR_API_URL, SKOR_API_KEY" : "ECZANE_API_URL, ECZANE_API_KEY",
        ayar: adres ? { adres } : {}, sirlar: { api_anahtari: anahtar },
        dogrula: (k) => icerikPanelden(k).sorun,
      });
    }
    return out;
  }

  /** Bir adayı taşı. Dönen: "tasindi" | "dolu" (panel kendi bilgisini taşıyor) | "hata" */
  async tasi(a: Aday): Promise<"tasindi" | "dolu" | "hata"> {
    const k = this.depo.ham(a.id);
    /* yama 313: boş kurulumda satır yok — ayar yazımı satırı kapalı açar (veritabanında) */
    if (k && !bos(k)) return "dolu";
    try {
      /* 1) ayar (satır kapalı kalır) — sır bağlamı bu ayarın alan adına bağlanacak */
      if (!(await this.db.ayarYaz(a.id, a.ayar, null))) return "dolu";
      const baglamKaydi = { id: a.id, tip: k?.tip ?? a.id, ayar: a.ayar };
      /* 2) sırlar */
      for (const [alan, deger] of Object.entries(a.sirlar)) {
        const sifreli = await this.depo.sifrele(baglamKaydi, alan, deger);
        if (!sifreli) return "hata";
        await this.db.sirYaz(a.id, alan, sifreli, ipucu(deger));
      }
      /* 3) depodan çözerek doğrula */
      await this.depo.yenile(true);
      const yeni = this.depo.ham(a.id);
      if (!yeni) return "hata";
      for (const [alan, deger] of Object.entries(a.sirlar)) {
        if (yeni.sirlar[alan] !== deger) {
          log.error("Ortamdan taşınan sır çözülerek doğrulanamadı; satır kapalı bırakıldı (ortamla devam)", { saglayici: a.id, alan });
          return "hata";
        }
      }
      const sorun = a.dogrula(yeni);
      if (sorun) {
        log.error("Ortamdan taşınan bilgi panelde kullanılamıyor; satır kapalı bırakıldı (ortamla devam)", { saglayici: a.id, sorun });
        return "hata";
      }
      /* 4) aç */
      if (!(await this.db.ayarYaz(a.id, a.ayar, true))) return "dolu";
      await this.depo.yenile(true);
      return "tasindi";
    } catch (e) {
      log.error("Ortamdan panele taşıma başarısız (sonra yeniden)", { saglayici: a.id, err: e instanceof Error ? e.message : "?" });
      return "hata";
    }
  }

  /** İHA: satırın durumuna dokunmadan yalnız eksik sırlar */
  private async ihaTasi(): Promise<"tasindi" | "dolu" | "yok" | "hata"> {
    const i = this.ortam.iha;
    if (!i.userCode || !i.userName || !i.userPassword) return "yok";
    const k = this.depo.ham("iha");
    const alanlar: Record<string, string> = { kullanici_kodu: i.userCode, kullanici_adi: i.userName, parola: i.userPassword };
    if (k && (Object.keys(alanlar).every((a) => k.sirlar[a]) || k.cozulemeyen.length)) return "dolu";
    /* yama 313: boş kurulumda İHA satırı yok — ilk sır yazımı onu kapalı açar (veritabanında) */
    const baglam = k ?? { id: "iha", tip: "iha", ayar: {} };
    try {
      for (const [alan, deger] of Object.entries(alanlar)) {
        if (k?.sirlar[alan]) continue;
        const sifreli = await this.depo.sifrele(baglam, alan, deger);
        if (!sifreli) return "hata";
        await this.db.sirYaz("iha", alan, sifreli, ipucu(deger));
      }
      await this.depo.yenile(true);
      const yeni = this.depo.ham("iha");
      return yeni && Object.entries(alanlar).every(([a, d]) => yeni.sirlar[a] === d) ? "tasindi" : "hata";
    } catch (e) {
      log.error("İHA bilgileri panele taşınamadı (ortamla devam)", { err: e instanceof Error ? e.message : "?" });
      return "hata";
    }
  }

  /** Açılışta ve sonra 5 dakikada bir, iş bitene dek. Hata atmaz. */
  async calis(): Promise<void> {
    if (this.bitti) return;
    if (this.simdi() - this.son < BEKLEME_MS) return;
    this.son = this.simdi();
    if (this.depo.veritabaniEski) return;
    const adaylar = this.adaylar();
    const ihaVar = Boolean(this.ortam.iha.userCode && this.ortam.iha.userName && this.ortam.iha.userPassword);
    if (!adaylar.length && !ihaVar && !this.ortam.siteUrl) { this.bitti = true; return; }
    if (!this.depo.kasaHazir) {
      this.birKez("kasa", "Ortamdaki eski bilgiler panele taşınamıyor: kasa anahtarı yok");
      return;
    }
    await this.depo.yenile(true);
    const tasinan: string[] = [];
    const silinebilir: string[] = [];
    let kalan = false;
    for (const a of adaylar) {
      const s = await this.tasi(a);
      if (s === "tasindi") { tasinan.push(a.ad); silinebilir.push(a.degiskenler); }
      else if (s === "dolu") {
        this.birKez(`dolu:${a.id}`, `${a.ad}: panelde kendi bilgisi var; ortamdaki ${a.degiskenler} kullanılmıyor (Dokploy'dan silinebilir)`);
      } else kalan = true;
    }
    const iha = ihaVar ? await this.ihaTasi() : "yok";
    if (iha === "tasindi") { tasinan.push("İHA"); silinebilir.push("IHA_USER_*"); }
    else if (iha === "dolu") this.birKez("dolu:iha", "İHA: panelde kendi bilgisi var; ortamdaki IHA_USER_* kullanılmıyor (Dokploy'dan silinebilir)");
    else if (iha === "hata") kalan = true;
    if (this.ortam.siteUrl) {
      try {
        const r = await this.db.adresYaz(this.ortam.siteUrl, null, null);
        if (r.site_url) { tasinan.push("site adresi"); silinebilir.push("SITE_URL"); }
      } catch (e) {
        log.warn("Site adresi panele taşınamadı", { err: e instanceof Error ? e.message : "?" });
        kalan = true;
      }
    }
    if (tasinan.length) {
      log.info(`Ortamdan panele taşındı: ${tasinan.join(", ")}. Dokploy › Environment'taki ${silinebilir.join(", ")} artık silinebilir.`);
    }
    this.bitti = !kalan;
  }

  /** Web sitesinin eski ortamından gelen anahtarlar (kimlik API'si çağırır) */
  async webTasi(g: Record<string, unknown>): Promise<Record<string, string>> {
    const sonuc: Record<string, string> = {};
    if (!this.depo.kasaHazir) return { hata: "kasa_yok" };
    await this.depo.yenile(true);
    for (const a of OrtamTasiyici.webAdaylari(g)) {
      sonuc[a.id] = await this.tasi(a);
    }
    const android = typeof g.android_sha256 === "string" ? g.android_sha256.slice(0, 1000) : null;
    const panel = typeof g.panel_url === "string" ? g.panel_url.slice(0, 200) : null;
    const site = typeof g.site_url === "string" ? g.site_url.slice(0, 200) : null;
    if (android || panel || site) {
      try {
        const r = await this.db.adresYaz(site, panel, android);
        for (const [k, v] of Object.entries(r)) sonuc[k] = v ? "tasindi" : "dolu";
      } catch {
        sonuc.adresler = "hata";
      }
    }
    const t = Object.entries(sonuc).filter(([, v]) => v === "tasindi").map(([k]) => k);
    if (t.length) log.info(`Web sitesinin eski ortamından panele taşındı: ${t.join(", ")}`);
    return sonuc;
  }
}
