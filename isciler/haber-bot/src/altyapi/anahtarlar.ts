import { createECDH, createHash, createPrivateKey, createSign } from "node:crypto";
import { env } from "../config/env.js";
import { log } from "../lib/logger.js";
import { hataKodu } from "../saglayici/hata-kodu.js";
import type { SaglayiciKaydi, SinamaSonucu } from "../saglayici/tipler.js";
import { StalwartIstemcisi, StalwartHatasi, kisa as stalwartKisa, stalwartHataKodu } from "../posta/stalwart/jmap.js";
import { StalwartYonetim } from "../posta/stalwart/yonetim.js";
import { siteKok } from "./adresler.js";

/* ══════════════════════════════════════════════════════════════
   ALTYAPI ANAHTARLARI (yama 287)

   Cloudflare (CDN temizliği), Firebase (FCM: Android ve iOS push)
   ve Web Push (VAPID) bilgileri panelde: Sağlayıcılar › Altyapı.
   Sırlar tarayıcıda kasa anahtarıyla şifreleniyor; burada depodan
   çözülmüş hâlleri okunuyor. Hiçbiri günlüğe yazılmıyor.

   ┌─ KURAL: PANEL AÇIKSA YALNIZ PANEL ⚠️ ────────────────────────┐
   │ Satır panelde AÇIKSA yalnız oradaki bilgi kullanılıyor. Eksik │
   │ ya da çözülemeyen bilgi varsa özellik KAPALI kalıyor ve       │
   │ sebebi sağlıkta görünüyor. Ortama sessizce dönülmüyor:        │
   │ VAPID'de site panelin açık anahtarıyla abone ederken bot      │
   │ ortamdaki başka bir çiftle imzalasaydı hiçbir tarayıcı        │
   │ bildirim almazdı. Satır KAPALIYSA eski ortam değişkenleri     │
   │ (geçiş dönemi); panelde girip ortamdan silmek önerilir.       │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */

export type AnahtarKaynagi = "panel" | "ortam" | "yok";

export interface FcmBilgi {
  projectId: string;
  clientEmail: string;
  privateKey: string;
  tokenUrl: string;
  baseUrl: string;
}
export interface VapidBilgi { publicKey: string; privateKey: string; subject: string }
export interface CloudflareBilgi { zoneId: string; apiToken: string }

export interface Cozum<T> {
  kaynak: AnahtarKaynagi;
  deger: T | null;
  /** Panel açık ama kullanılamıyorsa sebep (sır içermez) */
  sorun: string | null;
  /** Bilgi değişince önbellekleri (erişim jetonu, VAPID kurulumu) sıfırlamak için */
  izi: string;
}

/** Depodan okuma (SaglayiciDeposu bu imzaya uyuyor) */
export interface KayitOkuyucu {
  kayit(id: string): SaglayiciKaydi | undefined;
  yenile(zorla?: boolean): Promise<void>;
}

let okuyucu: KayitOkuyucu | null = null;

/** Açılışta bir kez: depo bağlanmazsa yalnız ortam kullanılır */
export function altyapiBagla(o: KayitOkuyucu | null): void { okuyucu = o; }

/** Önbellek eskiyse depoyu tazele (hata atmaz) */
export async function altyapiYenile(): Promise<void> {
  try { await okuyucu?.yenile(); } catch { /* depo kendi uyarısını basıyor */ }
}

const PROJE = /^[a-z][a-z0-9-]{4,29}$/;
const SERVIS_EPOSTA = /^[a-z0-9-]{1,64}@[a-z0-9-]{1,64}\.iam\.gserviceaccount\.com$/;
const ZONE = /^[0-9a-f]{32}$/;
const VAPID_ACIK = /^B[A-Za-z0-9_-]{86}$/;
const VAPID_OZEL = /^[A-Za-z0-9_-]{43}$/;
const VAPID_KONU = /^(mailto:[^@\s]+@[^@\s]+\.[A-Za-z]{2,}|https:\/\/[A-Za-z0-9.-]+(\/\S*)?)$/;

function metin(v: unknown): string { return typeof v === "string" ? v.trim() : ""; }

function iz(...parca: string[]): string {
  return createHash("sha256").update(parca.join("\u0000")).digest("hex").slice(0, 16);
}

const YOK = <T>(): Cozum<T> => ({ kaynak: "yok", deger: null, sorun: null, izi: "yok" });
const panelSorun = <T>(sorun: string): Cozum<T> => ({ kaynak: "panel", deger: null, sorun, izi: "sorun" });

/* ── PEM ve servis hesabı ───────────────────────────────────── */

/**
 * Yapıştırırken satır sonları kaybolmuş (tek satırlık alan) ya da
 * `\n` kaçışlı PEM'i düzeltir. PEM değilse null.
 */
export function pemDuzelt(ham: string): string | null {
  const s = ham.trim().replace(/\\n/g, "\n").replace(/\r/g, "");
  const m = /-----BEGIN ([A-Z ]{3,40})-----([\s\S]*?)-----END \1-----/.exec(s);
  if (!m) return null;
  const govde = m[2].replace(/\s+/g, "");
  if (!govde || !/^[A-Za-z0-9+/]+={0,2}$/.test(govde)) return null;
  const satirlar = govde.match(/.{1,64}/g) ?? [];
  return `-----BEGIN ${m[1]}-----\n${satirlar.join("\n")}\n-----END ${m[1]}-----\n`;
}

export interface ServisHesabi { privateKey: string; clientEmail: string | null; projectId: string | null }

/**
 * Gizli alana Google'ın verdiği JSON dosyasının tamamı ya da yalnız
 * private_key yapıştırılabiliyor.
 *
 * ⚠ JSON'DAKİ `token_uri` KULLANILMIYOR. İmzalı JWT o adrese
 *   gönderiliyor; yapıştırılan dosya başka bir adres gösterseydi
 *   bir saat geçerli imzalı kimlik oraya sızardı. Adres sabit.
 */
export function servisHesabiCoz(ham: string): ServisHesabi | null {
  const t = ham.trim();
  if (t.startsWith("{")) {
    let j: Record<string, unknown>;
    try {
      const p = JSON.parse(t) as unknown;
      if (!p || typeof p !== "object" || Array.isArray(p)) return null;
      j = p as Record<string, unknown>;
    } catch { return null; }
    const pem = typeof j.private_key === "string" ? pemDuzelt(j.private_key) : null;
    if (!pem) return null;
    return { privateKey: pem, clientEmail: metin(j.client_email) || null, projectId: metin(j.project_id) || null };
  }
  const pem = pemDuzelt(t);
  return pem ? { privateKey: pem, clientEmail: null, projectId: null } : null;
}

const rsaOnbellek = new Map<string, boolean>();
/** Anahtar okunabiliyor ve RSA mı (FCM servis hesabı RSA 2048) */
function rsaMi(pem: string): boolean {
  const k = iz(pem);
  const var_ = rsaOnbellek.get(k);
  if (var_ !== undefined) return var_;
  let ok = false;
  try { ok = createPrivateKey(pem).asymmetricKeyType === "rsa"; } catch { ok = false; }
  if (rsaOnbellek.size > 20) rsaOnbellek.clear();
  rsaOnbellek.set(k, ok);
  return ok;
}

/* ── VAPID ──────────────────────────────────────────────────── */

/** Özel anahtar bu açık anahtarın eşi mi (P-256, base64url) */
export function vapidCiftiTutarli(acik: string, ozel: string): boolean {
  if (!VAPID_ACIK.test(acik) || !VAPID_OZEL.test(ozel)) return false;
  try {
    const ecdh = createECDH("prime256v1");
    ecdh.setPrivateKey(Buffer.from(ozel, "base64url"));
    return ecdh.getPublicKey().equals(Buffer.from(acik, "base64url"));
  } catch {
    return false;
  }
}

/* ── Çözüm (kayıt + ortam) ─────────────────────────────────── */

type OrtamFcm = { projectId: string; clientEmail: string; privateKey: string; tokenUrl: string; baseUrl: string };
type OrtamVapid = { publicKey: string; privateKey: string; subject: string };
type OrtamCf = { zoneId: string; apiToken: string };

/** Paneldeki kayıttan FCM (açık olup olmamasına bakmadan: sınama da kullanıyor) */
export function fcmPanelden(k: SaglayiciKaydi, o: Pick<OrtamFcm, "tokenUrl" | "baseUrl">): Cozum<FcmBilgi> {
  const ham = k.sirlar.servis_hesabi;
  if (!ham) {
    return panelSorun(k.cozulemeyen.includes("servis_hesabi")
      ? "Servis hesabı anahtarı çözülemedi: panelden yeniden girin"
      : "Servis hesabı anahtarı girilmemiş");
  }
  const sh = servisHesabiCoz(ham);
  if (!sh) return panelSorun("Servis hesabı anahtarı tanınmadı: JSON dosyasının tamamını ya da private_key değerini yapıştırın");
  const ayarProje = metin(k.ayar.project_id);
  const ayarEposta = metin(k.ayar.client_email);
  if (ayarProje && sh.projectId && ayarProje !== sh.projectId) {
    return panelSorun("Proje kimliği, yapıştırılan JSON dosyasındakiyle aynı değil");
  }
  if (ayarEposta && sh.clientEmail && ayarEposta !== sh.clientEmail) {
    return panelSorun("Servis hesabı e-postası, yapıştırılan JSON dosyasındakiyle aynı değil");
  }
  const projectId = ayarProje || sh.projectId || "";
  const clientEmail = ayarEposta || sh.clientEmail || "";
  if (!projectId || !clientEmail) {
    return panelSorun("Proje kimliği ve servis hesabı e-postası gerekli (JSON dosyasının tamamı yapıştırılırsa oradan alınır)");
  }
  /* ⚠ proje kimliği istek yoluna giriyor: biçim dışıysa kullanılmıyor */
  if (!PROJE.test(projectId)) return panelSorun("Proje kimliği geçersiz");
  if (!SERVIS_EPOSTA.test(clientEmail)) return panelSorun("Servis hesabı e-postası geçersiz");
  if (!rsaMi(sh.privateKey)) return panelSorun("Özel anahtar okunamadı (RSA PEM değil)");
  return {
    kaynak: "panel",
    deger: { projectId, clientEmail, privateKey: sh.privateKey, tokenUrl: o.tokenUrl, baseUrl: o.baseUrl },
    sorun: null,
    izi: iz("panel", projectId, clientEmail, sh.privateKey),
  };
}

export function vapidPanelden(k: SaglayiciKaydi): Cozum<VapidBilgi> {
  const ozel = metin(k.sirlar.ozel_anahtar);
  if (!ozel) {
    return panelSorun(k.cozulemeyen.includes("ozel_anahtar")
      ? "Özel anahtar çözülemedi: panelden yeniden girin"
      : "Özel anahtar girilmemiş");
  }
  const acik = metin(k.ayar.public_key);
  const konu = metin(k.ayar.subject);
  if (!VAPID_ACIK.test(acik)) return panelSorun("Açık anahtar eksik ya da geçersiz");
  if (!VAPID_KONU.test(konu)) return panelSorun("İletişim adresi (mailto: ya da https://) eksik");
  if (!vapidCiftiTutarli(acik, ozel)) return panelSorun("Özel anahtar bu açık anahtarın eşi değil");
  return { kaynak: "panel", deger: { publicKey: acik, privateKey: ozel, subject: konu }, sorun: null, izi: iz("panel", acik, ozel, konu) };
}

export function cloudflarePanelden(k: SaglayiciKaydi): Cozum<CloudflareBilgi> {
  const zone = metin(k.ayar.zone_id);
  if (!ZONE.test(zone)) return panelSorun("Zone kimliği eksik ya da geçersiz");
  const belirtec = metin(k.sirlar.api_token);
  if (!belirtec) {
    return panelSorun(k.cozulemeyen.includes("api_token")
      ? "API belirteci çözülemedi: panelden yeniden girin"
      : "API belirteci girilmemiş");
  }
  return { kaynak: "panel", deger: { zoneId: zone, apiToken: belirtec }, sorun: null, izi: iz("panel", zone, belirtec) };
}

/* Kayıt açıksa panel, değilse ortam (sınavlar ortamı elle veriyor) */
export function fcmSec(k: SaglayiciKaydi | undefined, o: OrtamFcm): Cozum<FcmBilgi> {
  if (k?.etkin) return fcmPanelden(k, o);
  if (o.projectId && o.clientEmail && o.privateKey) {
    return { kaynak: "ortam", deger: { ...o }, sorun: null, izi: iz("ortam", o.projectId, o.clientEmail, o.privateKey) };
  }
  return YOK();
}

export function vapidSec(k: SaglayiciKaydi | undefined, o: OrtamVapid): Cozum<VapidBilgi> {
  if (k?.etkin) return vapidPanelden(k);
  /* yama 313: ortamda iletişim adresi (VAPID_SUBJECT ya da SITE_URL) yoksa web push kurulmaz */
  if (o.publicKey && o.privateKey && VAPID_KONU.test(o.subject)) {
    return { kaynak: "ortam", deger: { ...o }, sorun: null, izi: iz("ortam", o.publicKey, o.privateKey, o.subject) };
  }
  return YOK();
}

export function cloudflareSec(k: SaglayiciKaydi | undefined, o: OrtamCf): Cozum<CloudflareBilgi> {
  if (k?.etkin) return cloudflarePanelden(k);
  if (o.zoneId && o.apiToken) {
    return { kaynak: "ortam", deger: { ...o }, sorun: null, izi: iz("ortam", o.zoneId, o.apiToken) };
  }
  return YOK();
}

export function fcmCoz(): Cozum<FcmBilgi> { return fcmSec(okuyucu?.kayit("fcm"), env.push.fcm); }
export function vapidCoz(): Cozum<VapidBilgi> { return vapidSec(okuyucu?.kayit("vapid"), env.push.vapid); }
export function cloudflareCoz(): Cozum<CloudflareBilgi> { return cloudflareSec(okuyucu?.kayit("cloudflare"), env.cloudflare); }

/** Sağlık ucu için: kaynak ve sorun (sır yok) */
export function altyapiDurumu(): Record<"r2" | "cloudflare" | "fcm" | "vapid", { kaynak: AnahtarKaynagi; hazir: boolean; sorun: string | null }> {
  const ozet = <T>(c: Cozum<T>) => ({ kaynak: c.kaynak, hazir: c.deger !== null, sorun: c.sorun });
  return { r2: ozet(r2Coz()), cloudflare: ozet(cloudflareCoz()), fcm: ozet(fcmCoz()), vapid: ozet(vapidCoz()) };
}

/* ══════════════════════════════════════════════════════════════
   DEPOLAMA (YAMA 311) — Cloudflare R2

   Servisler › Altyapı › Depolama: hesap kimliği (ya da S3 uç adresi),
   kova, genel adres (okurun gördüğü CDN kökü) düz ayar; erişim
   anahtarı ve gizli anahtar kasada. Kural öbürleriyle aynı: satır
   AÇIKSA yalnız panel, KAPALIYSA eski S3_* ortamı (geçiş).
   ══════════════════════════════════════════════════════════════ */

export interface R2Bilgi {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  /** Okurun gördüğü kök (sondaki / yok); boş olabilir (eski ortamda CDN_BASE yoksa) */
  cdnBase: string;
}
export interface OrtamS3 {
  endpoint: string; region: string; bucket: string; accessKeyId: string; secretAccessKey: string; cdnBase: string;
}

const R2_HESAP = /^[0-9a-f]{32}$/;
const R2_KOVA = /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/;
const HTTPS_KOK = /^https:\/\/[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?(:[0-9]{1,5})?$/;
const HTTPS_GENEL = /^https:\/\/[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?(:[0-9]{1,5})?(\/[A-Za-z0-9._~-]+)*$/;

export function r2Panelden(k: SaglayiciKaydi): Cozum<R2Bilgi> {
  const hesap = metin(k.ayar.hesap);
  const adres = metin(k.ayar.adres).replace(/\/+$/, "");
  const kova = metin(k.ayar.kova);
  const genel = metin(k.ayar.genel_adres).replace(/\/+$/, "");
  const bolge = metin(k.ayar.bolge) || "auto";
  const endpoint = adres || (R2_HESAP.test(hesap) ? `https://${hesap}.r2.cloudflarestorage.com` : "");
  if (!endpoint) return panelSorun("Hesap kimliği (ya da uç adres) girilmemiş");
  if (!HTTPS_KOK.test(endpoint)) return panelSorun("Uç adres https://… biçiminde olmalı");
  if (!R2_KOVA.test(kova)) return panelSorun("Kova adı girilmemiş ya da geçersiz");
  if (!HTTPS_GENEL.test(genel)) return panelSorun("Genel adres (CDN) girilmemiş ya da geçersiz");
  const id = metin(k.sirlar.erisim_anahtari);
  const gizli = metin(k.sirlar.gizli_anahtar);
  if (!id || !gizli) {
    const cozulemedi = k.cozulemeyen.includes("erisim_anahtari") || k.cozulemeyen.includes("gizli_anahtar");
    return panelSorun(cozulemedi ? "Erişim anahtarları çözülemedi: panelden yeniden girin" : "Erişim anahtarları girilmemiş");
  }
  return {
    kaynak: "panel",
    deger: { endpoint, region: bolge, bucket: kova, accessKeyId: id, secretAccessKey: gizli, cdnBase: genel },
    sorun: null,
    izi: iz("panel", endpoint, bolge, kova, id, gizli, genel),
  };
}

export function r2Sec(k: SaglayiciKaydi | undefined, o: OrtamS3): Cozum<R2Bilgi> {
  if (k?.etkin) return r2Panelden(k);
  if (o.endpoint && o.bucket && o.accessKeyId && o.secretAccessKey) {
    return {
      kaynak: "ortam",
      deger: { endpoint: o.endpoint, region: o.region || "auto", bucket: o.bucket, accessKeyId: o.accessKeyId,
               secretAccessKey: o.secretAccessKey, cdnBase: o.cdnBase.replace(/\/+$/, "") },
      sorun: null,
      izi: iz("ortam", o.endpoint, o.region, o.bucket, o.accessKeyId, o.secretAccessKey, o.cdnBase),
    };
  }
  return YOK();
}

export function r2Coz(): Cozum<R2Bilgi> { return r2Sec(okuyucu?.kayit("r2"), env.s3); }

/**
 * Görsel adreslerinin kökü (sondaki / yok). Depolama panelde açıksa
 * genel adres; değilse eski CDN_BASE; ikisi de yoksa boş.
 */
export function cdnKok(): string {
  const c = r2Coz();
  if (c.deger?.cdnBase) return c.deger.cdnBase;
  return env.s3.cdnBase.replace(/\/+$/, "");
}

/* ══════════════════════════════════════════════════════════════
   SİTENİN İÇERİK SERVİSLERİ (YAMA 311) — skor ve nöbetçi eczane

   Anahtarları eskiden web konteynerinin ortamındaydı (SKOR_API_KEY,
   ECZANE_API_KEY). Artık Servisler › İçerik'te; bot çözüp web sitesinin
   ayar paketine koyuyor (kimlik API'si üzerinden, iç ağda).
   ══════════════════════════════════════════════════════════════ */

export interface IcerikBilgi { adres: string; anahtar: string }
const ICERIK_ONTANIM: Record<"skor" | "eczane", string> = {
  skor: "https://skor.rovand.cloud",
  eczane: "https://api.nobetecza.com",
};

export function icerikPanelden(k: SaglayiciKaydi): Cozum<IcerikBilgi> {
  const tip = k.tip === "eczane" ? "eczane" : "skor";
  const adres = (metin(k.ayar.adres) || ICERIK_ONTANIM[tip]).replace(/\/+$/, "");
  if (!HTTPS_GENEL.test(adres)) return panelSorun("Adres https://… biçiminde olmalı");
  const anahtar = metin(k.sirlar.api_anahtari);
  if (!anahtar) {
    return panelSorun(k.cozulemeyen.includes("api_anahtari")
      ? "API anahtarı çözülemedi: panelden yeniden girin"
      : "API anahtarı girilmemiş");
  }
  return { kaynak: "panel", deger: { adres, anahtar }, sorun: null, izi: iz("panel", tip, adres, anahtar) };
}

/** Panelde açıksa bilgi; kapalıysa yok (bu servislerin bot tarafında ortam yedeği yok) */
export function icerikCoz(tip: "skor" | "eczane"): Cozum<IcerikBilgi> {
  const k = okuyucu?.kayit(tip);
  if (k?.etkin) return icerikPanelden(k);
  return YOK();
}

/* ══════════════════════════════════════════════════════════════
   BAĞLANTI SINAMASI (panelde "Bağlantıyı sına")

   Panelin kaydındaki bilgiyle, satır kapalı olsa da yapılıyor:
   önce sınayıp sonra açmak mümkün olsun.
   ══════════════════════════════════════════════════════════════ */

export interface AltyapiSinamaSecenek {
  fetchFn?: typeof fetch;
  /** yama 317i: sınavda sahte Stalwart (ad çözümleyici, özel ağ izni) */
  stalwart?: import("../posta/stalwart/jmap.js").StalwartSecenek;
  /** Cloudflare sınaması bu adresi önbellekten düşürüyor (zararsız) */
  cdnBase?: string;
  /** 31: CDN kökü yoksa (ya da r2.dev ise) sitenin kökü denenir */
  siteBase?: string;
  /** 31: hesaba ait belirteç doğrulaması için Cloudflare hesap kimliği (R2'den) */
  hesap?: string;
  tokenUrl?: string;
  baseUrl?: string;
}

function b64url(x: Buffer | string): string {
  return Buffer.from(x).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * Google servis hesabıyla imzalı JWT (OAuth "jwt-bearer" takası için). `kapsam`: istenen yetki;
 * `tokenUrl`: SABİT jeton adresi (yapıştırılan dosyadaki token_uri kullanılmaz: imzalı kimlik oraya sızmasın).
 */
export function googleJwt(b: { clientEmail: string; privateKey: string; tokenUrl: string }, kapsam: string,
  simdi = Math.floor(Date.now() / 1000)): string {
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const body = b64url(JSON.stringify({
    iss: b.clientEmail,
    scope: kapsam,
    aud: b.tokenUrl,
    iat: simdi,
    exp: simdi + 3600,
  }));
  const imza = createSign("RSA-SHA256").update(`${head}.${body}`).sign(b.privateKey);
  return `${head}.${body}.${b64url(imza)}`;
}

/** Servis hesabıyla imzalı JWT (jeton.ts ile aynı kural) */
export function fcmJwt(b: Pick<FcmBilgi, "clientEmail" | "privateKey" | "tokenUrl">, simdi = Math.floor(Date.now() / 1000)): string {
  return googleJwt(b, "https://www.googleapis.com/auth/firebase.messaging", simdi);
}

async function govdeOku(r: Response): Promise<Record<string, unknown> | null> {
  try {
    const j = (await r.json()) as unknown;
    return j && typeof j === "object" ? (j as Record<string, unknown>) : null;
  } catch { return null; }
}

/**
 * 31: önbellek sınamasının adresi. CDN kökü r2.dev ise (Cloudflare'in ortak alanı, kullanıcının zone'unda değil)
 * ya da yoksa sitenin kökü kullanılır; ikisi de yoksa boş (yalnız belirteç doğrulanır).
 */
export function cfSinamaKoku(cdn: string, site: string): string {
  const temiz = (x: string) => x.trim().replace(/\/+$/, "");
  const c = temiz(cdn);
  if (/^https?:\/\//i.test(c) && !/^https?:\/\/[^/]*\.r2\.dev(?:[/:]|$)/i.test(c)) return c;
  const w = temiz(site);
  return /^https?:\/\//i.test(w) ? w : "";
}

/** R2 uç adresinden Cloudflare hesap kimliği (32 onaltılık) */
export function cfHesapKimligi(endpoint: string): string {
  const m = /^https:\/\/([0-9a-f]{32})\.(?:[a-z]+\.)?r2\.cloudflarestorage\.com/i.exec(endpoint.trim());
  return m ? m[1]!.toLowerCase() : "";
}

/** Cloudflare: belirteç + zone + önbellek temizleme izni */
export async function cloudflareSina(k: SaglayiciKaydi, s: AltyapiSinamaSecenek = {}, signal?: AbortSignal): Promise<SinamaSonucu> {
  const c = cloudflarePanelden(k);
  if (!c.deger) return { ok: false, ileti: c.sorun ?? "Bilgi eksik" };
  const f = s.fetchFn ?? fetch;
  const kok = cfSinamaKoku(s.cdnBase ?? cdnKok(), s.siteBase ?? siteKok());
  const zaman = AbortSignal.timeout(15_000);
  const sinyal = signal ? AbortSignal.any([signal, zaman]) : zaman;
  const yetki = { Authorization: `Bearer ${c.deger.apiToken}` };
  try {
    /*
     * Kök biliniyorsa asıl işi deniyoruz: var olmayan bir dosyayı önbellekten düşürmek zararsız ve izni doğruluyor.
     * Kök yoksa yalnız belirtecin geçerliliği sınanıyor: önce kullanıcı belirteci, olmazsa (31) hesaba ait
     * belirteç (Account API token; /user/tokens/verify onları tanımaz ve "geçersiz" der).
     */
    let r: Response;
    if (kok) {
      r = await f(`https://api.cloudflare.com/client/v4/zones/${c.deger.zoneId}/purge_cache`, {
        method: "POST",
        headers: { ...yetki, "Content-Type": "application/json" },
        body: JSON.stringify({ files: [`${kok}/__kb_sinama.txt`] }),
        signal: sinyal,
      });
    } else {
      r = await f("https://api.cloudflare.com/client/v4/user/tokens/verify", { headers: yetki, signal: sinyal });
      const hesap = s.hesap ?? cfHesapKimligi(r2Coz().deger?.endpoint ?? "");
      if (!r.ok && hesap) {
        r = await f(`https://api.cloudflare.com/client/v4/accounts/${hesap}/tokens/verify`, { headers: yetki, signal: sinyal });
      }
    }
    const g = await govdeOku(r);
    if (r.ok && g?.success !== false) {
      return {
        ok: true,
        ileti: kok ? "Önbellek temizleme izni doğrulandı" : "Belirteç geçerli (medya adresi özel alan adında olmadığı için temizleme denenmedi)",
        ayrinti: { zone: `…${c.deger.zoneId.slice(-6)}` },
      };
    }
    const hata = Array.isArray(g?.errors) ? (g!.errors as Array<{ code?: number; message?: string }>)[0] : undefined;
    const ileti = r.status === 403 || hata?.code === 10000
      ? "Belirtecin bu alan adında önbellek temizleme (Cache Purge) izni yok ya da Zone ID başka hesaba ait"
      : r.status === 400 && (hata?.code === 1001 || hata?.code === 7003)
        ? "Zone kimliği bulunamadı"
        : r.status === 401 || hata?.code === 1000
          ? "Belirteç geçersiz ya da süresi dolmuş"
          : `Cloudflare isteği reddetti (HTTP ${r.status}${hata?.code ? `, kod ${hata.code}` : ""})`;
    return { ok: false, ileti };
  } catch (e) {
    const ad = e instanceof Error ? e.name : "";
    return { ok: false, ileti: ad === "TimeoutError" || ad === "AbortError" ? "Cloudflare yanıt vermedi" : "Cloudflare'e bağlanılamadı" };
  }
}

/**
 * FCM: erişim jetonu + gerçek göndermeden doğrulama.
 * `validate_only` iletiyi göndermiyor; proje kimliğini ve
 * gönderme iznini sınıyor.
 */
export async function fcmSina(k: SaglayiciKaydi, s: AltyapiSinamaSecenek = {}, signal?: AbortSignal): Promise<SinamaSonucu> {
  const c = fcmPanelden(k, { tokenUrl: s.tokenUrl ?? env.push.fcm.tokenUrl, baseUrl: s.baseUrl ?? env.push.fcm.baseUrl });
  if (!c.deger) return { ok: false, ileti: c.sorun ?? "Bilgi eksik" };
  const f = s.fetchFn ?? fetch;
  const zaman = AbortSignal.timeout(20_000);
  const sinyal = signal ? AbortSignal.any([signal, zaman]) : zaman;
  let jeton: string;
  try {
    const r = await f(c.deger.tokenUrl, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: fcmJwt(c.deger),
      }).toString(),
      signal: sinyal,
    });
    const g = await govdeOku(r);
    /* ⚠ Google'ın hata metni anahtar parçası içerebilir: yalnız kod */
    if (!r.ok || typeof g?.access_token !== "string") {
      const kod = typeof g?.error === "string" ? g.error : `HTTP ${r.status}`;
      return { ok: false, ileti: kod === "invalid_grant" ? "Google anahtarı kabul etmedi (silinmiş ya da yanlış hesap)" : `Erişim jetonu alınamadı (${kod})` };
    }
    jeton = g.access_token;
  } catch {
    return { ok: false, ileti: "Google'a bağlanılamadı" };
  }
  try {
    const r = await f(`${c.deger.baseUrl}/v1/projects/${c.deger.projectId}/messages:send`, {
      method: "POST",
      headers: { authorization: `Bearer ${jeton}`, "content-type": "application/json" },
      body: JSON.stringify({
        validate_only: true,
        message: { topic: "kb-sinama", notification: { title: "Sınama", body: "Gönderilmez" } },
      }),
      signal: sinyal,
    });
    if (r.ok) {
      return { ok: true, ileti: "Jeton alındı, gönderme izni doğrulandı (ileti gönderilmedi)", ayrinti: { proje: c.deger.projectId } };
    }
    const g = await govdeOku(r);
    const durum = typeof (g?.error as { status?: unknown } | undefined)?.status === "string"
      ? String((g!.error as { status: string }).status) : `HTTP ${r.status}`;
    return {
      ok: false,
      ileti: r.status === 403 || durum === "PERMISSION_DENIED"
        ? "Servis hesabının bu projede bildirim gönderme izni yok (Firebase Cloud Messaging API açık mı?)"
        : r.status === 404 || durum === "NOT_FOUND"
          ? "Proje bulunamadı: proje kimliğini denetleyin"
          : `Doğrulama reddedildi (${durum})`,
    };
  } catch {
    return { ok: false, ileti: "Firebase'e bağlanılamadı" };
  }
}

/** VAPID: yerel denetim (abonelik olmadan gönderim sınanamaz) */
export function vapidSina(k: SaglayiciKaydi): SinamaSonucu {
  const c = vapidPanelden(k);
  if (!c.deger) return { ok: false, ileti: c.sorun ?? "Bilgi eksik" };
  return { ok: true, ileti: "Anahtar çifti tutarlı; site aboneliklerde bu açık anahtarı kullanır", ayrinti: { acik: `${c.deger.publicKey.slice(0, 8)}…` } };
}

/**
 * R2: küçük bir dosya yazıp silerek (açılıştaki doğrulamayla aynı iş).
 * İmza ve istek @aws-sdk/client-s3 ile; anahtarlar iletiye girmez.
 */
export async function r2Sina(k: SaglayiciKaydi, s: {
  depoSina?: (b: R2Bilgi) => Promise<{ ok: boolean; ms: number; ipucu?: string; oneriBolge?: "eu"; kod?: import("../saglayici/hata-kodu.js").HataKodu; genel?: boolean; uyari?: string }>;
} = {}): Promise<SinamaSonucu> {
  const c = r2Panelden(k);
  if (!c.deger) return { ok: false, ileti: c.sorun ?? "Bilgi eksik" };
  const sina = s.depoSina ?? (await import("../media/storage.js")).depoBilgiyleSina;
  const r = await sina(c.deger);
  /* 31: kova AB bölgesindeyse panel önerilen bölgeyle yeniden kaydeder (ayrinti.oneri_bolge).
     75: genel adres de sınanır (yazılan dosya okurun adresinden okunur); gösteremiyorsa kodla ve nedeniyle hata */
  if (r.ok) {
    if (r.uyari) return { ok: true, ileti: `Kovaya yazıldı ve silindi (${r.ms} ms). ${r.uyari}`, ayrinti: { kova: c.deger.bucket, genel_uyari: r.uyari } };
    return { ok: true, ileti: r.genel ? `Kovaya yazıldı, genel adresten okundu ve silindi (${r.ms} ms)` : `Kovaya yazıldı ve silindi (${r.ms} ms)`, ayrinti: { kova: c.deger.bucket } };
  }
  return {
    ok: false, ileti: r.ipucu ?? "Depolamaya yazılamadı",
    ...(r.oneriBolge ? { ayrinti: { oneri_bolge: r.oneriBolge }, kod: "BULUNAMADI" as const } : r.kod ? { kod: r.kod } : {}),
  };
}

/** Skor ve eczane: anahtarla küçük bir okuma (gövde kullanılmıyor) */
export async function icerikSina(k: SaglayiciKaydi, s: AltyapiSinamaSecenek = {}, signal?: AbortSignal): Promise<SinamaSonucu> {
  const c = icerikPanelden(k);
  if (!c.deger) return { ok: false, ileti: c.sorun ?? "Bilgi eksik" };
  const f = s.fetchFn ?? fetch;
  const zaman = AbortSignal.timeout(15_000);
  const sinyal = signal ? AbortSignal.any([signal, zaman]) : zaman;
  /* Site bu servisleri nasıl çağırıyorsa öyle (kuzeybati-web/src/lib/sports.ts, pharmacy.ts): X-Api-Key başlığı */
  const yol = k.tip === "eczane" ? "/v1/iller" : "/api.php?type=all";
  try {
    const r = await f(`${c.deger.adres}${yol}`, {
      headers: { "x-api-key": c.deger.anahtar, accept: "application/json" },
      signal: sinyal,
    });
    if (r.status === 401 || r.status === 403) return { ok: false, ileti: "Anahtar reddedildi" };
    if (r.status >= 500) return { ok: false, ileti: `Servis yanıt veremedi (HTTP ${r.status})` };
    return { ok: true, ileti: r.ok ? "Anahtar kabul edildi" : `Servise ulaşıldı (HTTP ${r.status}); anahtar reddedilmedi`, ayrinti: { adres: new URL(c.deger.adres).host } };
  } catch (e) {
    const ad = e instanceof Error ? e.name : "";
    return { ok: false, ileti: ad === "TimeoutError" || ad === "AbortError" ? "Servis yanıt vermedi" : "Servise bağlanılamadı" };
  }
}

/** yama 317i: Stalwart bağlantı sınaması (salt okuma; hiçbir şey yazılmaz) */
export async function stalwartSina(k: SaglayiciKaydi, s: AltyapiSinamaSecenek = {}): Promise<SinamaSonucu> {
  const a = k.ayar ?? {};
  const taban = typeof a.adres === "string" ? a.adres.trim() : "";
  const alan = typeof a.alan_adi === "string" ? a.alan_adi.trim().toLowerCase() : "";
  const anahtar = k.sirlar.api_anahtari;
  if (!taban || !alan) return { ok: false, ileti: "Eksik: sunucu adresi ya da alan adı" };
  if (!anahtar) return { ok: false, ileti: k.cozulemeyen.includes("api_anahtari") ? "API anahtarı çözülemedi (yeniden girin)" : "Eksik: API anahtarı" };
  try {
    const c = new StalwartIstemcisi({ taban, anahtar }, { ...(s.fetchFn ? { fetch: s.fetchFn } : {}), ...(s.stalwart ?? {}) });
    return await new StalwartYonetim(c, alan).sina();
  } catch (e) {
    if (e instanceof StalwartHatasi) return { ok: false, ileti: e.message, kod: stalwartHataKodu(e) };
    /* 75: beklenmeyen hata türü ve kısa nedeni (anahtar maskeli) — eskiden yalnız "sınanamadı" yazıyordu ve panel
       bunu "bilinmeyen hata" diye gösteriyordu */
    const neden = stalwartKisa(e instanceof Error ? `${e.name}: ${e.message}` : String(e), anahtar).slice(0, 160);
    log.warn("Stalwart sınaması beklenmedik hatayla bitti", { err: e instanceof Error ? e.name : typeof e });
    return { ok: false, ileti: `Posta sunucusu sınanamadı (${neden || "neden bildirilmedi"})`, kod: hataKodu(e) };
  }
}

/** SinamaIscisi'ne takılan bulucu */
export class AltyapiSinayici {
  constructor(private readonly depo: KayitOkuyucu, private readonly s: AltyapiSinamaSecenek = {}) {}

  sinanacak(id: string): { sina(signal?: AbortSignal): Promise<SinamaSonucu> } | null {
    const k = this.depo.kayit(id);
    if (k && k.tur === "icerik" && (k.tip === "skor" || k.tip === "eczane")) {
      return { sina: (sig) => icerikSina(k, this.s, sig) };
    }
    if (!k || k.tur !== "altyapi") return null;
    /* yama 311: depolama */
    if (k.tip === "r2") return { sina: () => r2Sina(k) };
    if (k.tip === "cloudflare") return { sina: (sig) => cloudflareSina(k, this.s, sig) };
    if (k.tip === "fcm") return { sina: (sig) => fcmSina(k, this.s, sig) };
    if (k.tip === "vapid") return { sina: async () => vapidSina(k) };
    /* yama 317i: Stalwart (e-postanın tek kaynağı) — anahtar, alan adı, hesaplar, kutu erişimi (salt okuma) */
    if (k.tip === "stalwart") return { sina: () => stalwartSina(k, this.s) };
    return null;
  }
}
