/**
 * İlk kurulum sihirbazı (yama 317) — ekrandan bağımsız kararlar: adımlar, alan denetimleri,
 * sağlayıcı ayarları ve sunucu yanıtlarını okuma. Ekran: components/admin/kurulum/KurulumSihirbazi.tsx
 *
 * Sıra kullanıcının isteğiyle: site (ad, alan adı, slogan, logo, renk) → e-posta (kendi posta sunucusu Stalwart,
 * Cloudflare'den ÖNCE) → depolama (R2) → yapay zekâ → bildirim → ekip → web sitesi → hazır.
 * Logo depolama ister: depolama bağlı değilken seçilen görsel bekler, Depolama adımı çalışınca yüklenir.
 *
 * ┌─ SIR YOK ⚠️ ─────────────────────────────────────────────────────┐
 * │ Burada yalnız biçim denetimi var. Parola ve anahtarlar ekranda    │
 * │ kasanın açık anahtarıyla şifrelenir (islemler.kaydetTam); bu       │
 * │ modül onları saklamaz, günlüğe yazmaz.                             │
 * └──────────────────────────────────────────────────────────────────┘
 */
import { SEMA } from "./saglayici-sema";

export type AdimKodu = "site" | "eposta" | "depo" | "yz" | "bildirim" | "ekip" | "web" | "bitti";

export interface AdimTanimi { kod: AdimKodu; ad: string; istege: boolean }

export const ADIMLAR: readonly AdimTanimi[] = [
  { kod: "site", ad: "Site", istege: false },
  { kod: "eposta", ad: "E-posta", istege: false },
  { kod: "depo", ad: "Depolama", istege: false },
  { kod: "yz", ad: "Yapay zekâ", istege: true },
  { kod: "bildirim", ad: "Bildirim", istege: true },
  { kod: "ekip", ad: "Ekip", istege: true },
  { kod: "web", ad: "Web sitesi", istege: false },
  { kod: "bitti", ad: "Hazır", istege: false },
];

export const adimSirasi = (k: AdimKodu): number => ADIMLAR.findIndex((a) => a.kod === k);

/* ── alan adı ve e-posta ─────────────────────────────────────────── */

const ALAN = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;
const EPOSTA = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

/** "https://Ornek.com.tr/haber" → "ornek.com.tr" (şema, yol, port ve sondaki nokta atılır) */
export function alanAdiDuzelt(ham: string): string {
  return ham.trim().toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/[/?#].*$/, "").replace(/:\d+$/, "").replace(/\.$/, "");
}

export const alanAdiGecerli = (x: string): boolean => x.length <= 253 && ALAN.test(x);
export const epostaGecerli = (x: string): boolean => x.length <= 254 && EPOSTA.test(x.trim());

export interface SiteFormu { ad: string; slogan: string; alan: string }
export type Hatalar<T> = Partial<Record<keyof T, string>>;

export function siteHatalari(f: SiteFormu): Hatalar<SiteFormu> {
  const h: Hatalar<SiteFormu> = {};
  const ad = f.ad.trim();
  if (!ad) h.ad = "Site adı gerekli";
  else if (ad.length > 80) h.ad = "En çok 80 karakter";
  if (f.slogan.trim().length > 160) h.slogan = "En çok 160 karakter";
  const alan = alanAdiDuzelt(f.alan);
  if (!alan) h.alan = "Alan adı gerekli";
  else if (!alanAdiGecerli(alan)) h.alan = "Ör. alanadiniz.com";
  return h;
}

/* ── logo ve favicon ─────────────────────────────────────────────── */

const GORSEL_TURU = /^image\/(png|jpeg|webp|avif|gif|svg\+xml|x-icon|vnd\.microsoft\.icon)$/;
export const GORSEL_EN_COK = 5 * 1048576;

/** Seçilen görsel yüklenebilir mi (tür ve boyut); uygunsa null */
export function gorselHatasi(d: { type: string; size: number }): string | null {
  if (!GORSEL_TURU.test(d.type)) return "Bu dosya türü yüklenemez";
  if (d.size > GORSEL_EN_COK) return "Görsel en çok 5 MB";
  return null;
}

export const VURGU_RENKLERI: readonly string[] = ["#9FE870", "#FFC091", "#A0E1E1", "#FFD7EF", "#FFEB69", "#163300"];

/* ── e-posta (yama 317i: tek kaynak kendi posta sunucusu, Stalwart) ─── */

/** 30x: sihirbazda yalnız bağlantı (gönderen seçimi Ayarlar › E-posta'da) */
export interface EpostaFormu {
  /** Stalwart yönetim adresi (https, yol yok) */
  sunucu: string;
  /** Stalwart API anahtarı (yönetici hesabının; izinler Inherit) */
  anahtar: string;
}

const API_ANAHTARI = /^[A-Za-z0-9_.~+/=-]{16,512}$/;

/** "posta.ornek.com" → "https://posta.ornek.com" (sondaki / atılır) */
export function sunucuDuzelt(ham: string): string {
  const s = ham.trim();
  if (!s) return "";
  return (/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `https://${s}`).replace(/\/+$/, "");
}

export function epostaHatalari(f: EpostaFormu, kayitli: { anahtar: boolean; adDegisti: boolean }): Hatalar<EpostaFormu> {
  const h: Hatalar<EpostaFormu> = {};
  const s = sunucuDuzelt(f.sunucu);
  let u: URL | null = null;
  try { u = s ? new URL(s) : null; } catch { u = null; }
  if (!s) h.sunucu = "Sunucu adresi gerekli (ör. https://posta.alanadiniz.com)";
  else if (!u || u.protocol !== "https:" || u.username || u.password || u.pathname !== "/" || u.search || u.hash) h.sunucu = "Yalnız https:// sunucu adresi (yol olmadan)";
  const a = f.anahtar.trim();
  if (!a && (!kayitli.anahtar || kayitli.adDegisti)) h.anahtar = kayitli.adDegisti ? "Sunucu adresi değişti; anahtarı yeniden gir" : "API anahtarı gerekli";
  else if (a && !API_ANAHTARI.test(a)) h.anahtar = "Anahtar biçimi tanınmadı (16–512 karakter, boşluksuz)";
  return h;
}

/** Stalwart sağlayıcı satırının ayarı (önceki ayar korunur; alan adı sitenin alan adı) */
export function stalwartAyari(f: EpostaFormu, alan: string, onceki: Record<string, unknown> = {}): Record<string, unknown> {
  return { ...onceki, adres: sunucuDuzelt(f.sunucu), alan_adi: alanAdiDuzelt(alan) };
}

/* ── depolama (Cloudflare R2) ────────────────────────────────────── */

export interface DepoFormu { hesap: string; erisim: string; gizli: string; kova: string; genel: string }

export function depoHatalari(f: DepoFormu, kayitli: { erisim: boolean; gizli: boolean }): Hatalar<DepoFormu> {
  const h: Hatalar<DepoFormu> = {};
  if (!/^[0-9a-f]{32}$/.test(f.hesap.trim().toLowerCase())) h.hesap = "32 karakter (0-9, a-f)";
  if (!f.erisim.trim() && !kayitli.erisim) h.erisim = "Gerekli";
  if (!f.gizli.trim() && !kayitli.gizli) h.gizli = "Gerekli";
  if (!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(f.kova.trim())) h.kova = "Küçük harf, rakam ve tire";
  if (!/^https:\/\/[A-Za-z0-9.-]+(\/[A-Za-z0-9._~-]+)*\/?$/.test(f.genel.trim())) h.genel = "https:// ile başlayan adres";
  return h;
}

export function depoAyari(f: DepoFormu, onceki: Record<string, unknown> = {}): Record<string, unknown> {
  const a: Record<string, unknown> = { ...onceki, hesap: f.hesap.trim().toLowerCase(), kova: f.kova.trim(), genel_adres: f.genel.trim().replace(/\/+$/, "") };
  delete a.adres;
  return a;
}

/* ── yapay zekâ ──────────────────────────────────────────────────── */

export type YzTipi = "openai" | "anthropic";
export const YZ_TIPLERI: readonly YzTipi[] = ["openai", "anthropic"];

export interface YzFormu { tip: YzTipi; anahtar: string; model: string }

export function yzHatalari(f: YzFormu, kayitliAnahtar: boolean): Hatalar<YzFormu> {
  const h: Hatalar<YzFormu> = {};
  const a = f.anahtar.trim();
  const bicim = SEMA[f.tip].sirlar.find((s) => s.ad === "api_anahtari");
  if (!a && !kayitliAnahtar) h.anahtar = "API anahtarı gerekli";
  else if (a && bicim?.bicim && !bicim.bicim.test(a)) h.anahtar = bicim.bicimIletisi ?? "Anahtar biçimi tanınmadı";
  if (!/^[A-Za-z0-9][A-Za-z0-9._:/-]{1,99}$/.test(f.model.trim())) h.model = "Model adı gerekli";
  return h;
}

/** Sınama sonucundaki model önerileri (bot: ayrinti.oneri) */
export function modelOnerileri(sonuc: unknown): string[] {
  const o = (sonuc && typeof sonuc === "object" ? (sonuc as { ayrinti?: { oneri?: unknown } }).ayrinti?.oneri : null);
  return Array.isArray(o) ? o.filter((x): x is string => typeof x === "string" && x.length > 0 && x.length < 100).slice(0, 8) : [];
}

/* ── web push (VAPID) ────────────────────────────────────────────── */

const b64url = (b: ArrayBuffer | Uint8Array): string => {
  const u = b instanceof Uint8Array ? b : new Uint8Array(b);
  let s = "";
  for (const c of u) s += String.fromCharCode(c);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

/** Tarayıcıda (ve Node 20'de) P-256 anahtar çifti: açık 87 karakter (B…), özel 43 karakter — bot aynı biçimi bekler */
export async function vapidCiftiUret(): Promise<{ acik: string; ozel: string }> {
  const c = globalThis.crypto?.subtle;
  if (!c) throw new Error("Tarayıcı anahtar üretemiyor (güvenli bağlantı gerekir)");
  const cift = await c.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const ham = await c.exportKey("raw", cift.publicKey);
  const jwk = await c.exportKey("jwk", cift.privateKey);
  if (!jwk.d) throw new Error("Özel anahtar okunamadı");
  return { acik: b64url(ham), ozel: jwk.d };
}

export const vapidKonusu = (eposta: string, alan: string): string =>
  epostaGecerli(eposta) ? `mailto:${eposta.trim().toLowerCase()}` : `https://${alanAdiDuzelt(alan)}`;

/* ── ekip ────────────────────────────────────────────────────────── */

export function davetHatasi(eposta: string, eklenmis: readonly string[]): string | null {
  const e = eposta.trim().toLowerCase();
  if (!epostaGecerli(e)) return "Geçerli bir e-posta yaz";
  if (eklenmis.includes(e)) return "Bu adres listede";
  return null;
}

/* ── web sitesi bağlantısı ───────────────────────────────────────── */

export interface WebIstemcisi { id: string; ad: string; adres: string; sonGorulme: string | null; olusturuldu: string | null; iptal: boolean }

const metin = (x: unknown): string => (typeof x === "string" ? x : "");

export function webIstemcileriOku(x: unknown): WebIstemcisi[] {
  const l = x && typeof x === "object" ? (x as { istemciler?: unknown }).istemciler : null;
  return (Array.isArray(l) ? l : []).map((r) => {
    const o = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
    return { id: metin(o.id), ad: metin(o.ad), adres: metin(o.adres), sonGorulme: metin(o.son_gorulme) || null,
             olusturuldu: metin(o.olusturuldu) || null, iptal: !!o.iptal };
  }).filter((w) => w.id);
}

export function webKoduOku(x: unknown): { kod: string; sonGecerlilik: string } | null {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const kod = metin(o.kod), son = metin(o.son_gecerlilik);
  return kod && son ? { kod, sonGecerlilik: son } : null;
}

/** Kod oluşturulduktan sonra bağlanan (iptal edilmemiş) ilk site */
export function yeniBaglanan(l: readonly WebIstemcisi[], sonra: number): WebIstemcisi | null {
  return l.find((w) => !w.iptal && w.olusturuldu !== null && Date.parse(w.olusturuldu) >= sonra - 5_000) ?? null;
}

/* ── özet ────────────────────────────────────────────────────────── */

export type AdimSonucu = "tamam" | "atlandi" | "hata";

export function eksikZorunlular(d: Partial<Record<AdimKodu, AdimSonucu>>): AdimKodu[] {
  return ADIMLAR.filter((a) => !a.istege && a.kod !== "bitti" && d[a.kod] !== "tamam").map((a) => a.kod);
}
