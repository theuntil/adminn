/**
 * 74 — KONU: bir olayın ya da kişinin haberleri ve araştırma medyası (görsel, video, ses; 75: belge) tek dosyada.
 * Veritabanı yanıtlarının okunması, dosya sınıflama ve sayfa adresi. Uçlar (yama 352): admin_konu_liste,
 * admin_konu_detay, admin_konu_kaydet, admin_konu_hizli, admin_konu_secenek, admin_konu_sil, admin_konu_medya_ekle,
 * admin_konu_medya_guncelle, admin_konu_medya_sirala, admin_konu_medya_sil, admin_konu_haberleri,
 * admin_haber_konulari, admin_haber_konulari_yaz; 75 (yama 353): admin_konu_ozet.
 */
import { medyaSinifla } from "@/lib/govde-medya";
import { GORSEL_TURLERI } from "@/lib/gorsel-dosya";

export type KonuTuru = "olay" | "kisi";
export type KonuDurumu = "taslak" | "yayinda" | "arsiv";
export type KonuMedyaTuru = "gorsel" | "video" | "ses" | "belge";

export interface KonuOzeti {
  id: string; slug: string; ad: string; aciklama: string | null; tur: KonuTuru; durum: KonuDurumu; oneCikar: boolean;
  kapakKey: string | null; avatarKey: string | null; haberAdet: number; medyaAdet: number;
  onizleme: Array<{ tur: KonuMedyaTuru; key: string }>; guncellendi: string | null;
}

export interface KonuSayilari { hepsi: number; yayinda: number; taslak: number; arsiv: number; olay: number; kisi: number }

export interface KonuListesi { satirlar: KonuOzeti[]; toplam: number; sayilar: KonuSayilari }

export interface KonuMedyasi {
  id: string; tur: KonuMedyaTuru; key: string; kucukKey: string | null; ad: string; mime: string; bayt: number;
  w: number | null; h: number | null; sure: number | null; baslik: string | null; aciklama: string | null; sira: number;
}

export interface KonuAyrinti {
  id: string; slug: string; ad: string; aciklama: string | null; tur: KonuTuru; durum: KonuDurumu; oneCikar: boolean;
  kapakKey: string | null; avatarKey: string | null; seoBaslik: string | null; seoAciklama: string | null;
  haberAdet: number; medya: KonuMedyasi[]; medyaSinir: number; guncellendi: string | null;
}

export interface KonuSecenegi {
  id: string; ad: string; slug: string; tur: KonuTuru; durum: KonuDurumu; avatarKey: string | null; kapakKey: string | null;
  haberAdet: number;
}

export interface KonuHaberi {
  id: string; slug: string | null; baslik: string; durum: string; yayin: string | null; sabit: boolean; kategori: string | null;
  kapak: Record<string, unknown> | null;
}

const nesne = (x: unknown): Record<string, unknown> | null => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : null);
const metin = (x: unknown): string | null => (typeof x === "string" && x.trim() ? x : null);
const sayi = (x: unknown, yedek = 0): number => {
  const n = typeof x === "number" ? x : typeof x === "string" ? Number(x) : NaN;
  return Number.isFinite(n) ? n : yedek;
};
const pozitif = (x: unknown): number | null => {
  const n = sayi(x, NaN);
  return Number.isFinite(n) && n > 0 ? n : null;
};

export const turOku = (x: unknown): KonuTuru => (x === "kisi" ? "kisi" : "olay");
export const durumOku = (x: unknown): KonuDurumu => (x === "yayinda" || x === "arsiv" ? x : "taslak");
const medyaTuruOku = (x: unknown): KonuMedyaTuru => (x === "video" || x === "ses" || x === "belge" ? x : "gorsel");

export const TUR_ADI: Record<KonuTuru, string> = { olay: "Olay", kisi: "Kişi" };
export const DURUM_ADI: Record<KonuDurumu, string> = { taslak: "Taslak", yayinda: "Yayında", arsiv: "Arşivde" };
export const MEDYA_ADI: Record<KonuMedyaTuru, string> = { gorsel: "Görsel", video: "Video", ses: "Ses", belge: "Belge" };

function ozetOku(x: unknown): KonuOzeti | null {
  const o = nesne(x);
  const id = metin(o?.id);
  if (!o || !id) return null;
  const onizleme: KonuOzeti["onizleme"] = [];
  for (const m of Array.isArray(o.medya_onizleme) ? o.medya_onizleme : []) {
    const mo = nesne(m);
    const key = metin(mo?.key);
    if (mo && key) onizleme.push({ tur: medyaTuruOku(mo.tur), key });
  }
  return {
    id, slug: metin(o.slug) ?? "", ad: metin(o.ad) ?? "Adsız konu", aciklama: metin(o.aciklama), tur: turOku(o.tur),
    durum: durumOku(o.durum), oneCikar: o.one_cikar === true, kapakKey: metin(o.kapak_key), avatarKey: metin(o.avatar_key),
    haberAdet: Math.max(0, sayi(o.haber_adet)), medyaAdet: Math.max(0, sayi(o.medya_adet)), onizleme,
    guncellendi: metin(o.updated_at),
  };
}

export function listeOku(x: unknown): KonuListesi {
  const o = nesne(x) ?? {};
  const s = nesne(o.sayilar) ?? {};
  return {
    satirlar: (Array.isArray(o.satirlar) ? o.satirlar : []).map(ozetOku).filter((k): k is KonuOzeti => k !== null),
    toplam: Math.max(0, sayi(o.toplam)),
    sayilar: {
      hepsi: Math.max(0, sayi(s.hepsi)), yayinda: Math.max(0, sayi(s.yayinda)), taslak: Math.max(0, sayi(s.taslak)),
      arsiv: Math.max(0, sayi(s.arsiv)), olay: Math.max(0, sayi(s.olay)), kisi: Math.max(0, sayi(s.kisi)),
    },
  };
}

export function medyaOku(x: unknown): KonuMedyasi | null {
  const o = nesne(x);
  const id = metin(o?.id);
  const key = metin(o?.storage_key);
  if (!o || !id || !key) return null;
  return {
    id, tur: medyaTuruOku(o.tur), key, kucukKey: metin(o.kucuk_key), ad: metin(o.file_name) ?? key.replace(/^.*\//, ""),
    mime: metin(o.mime_type) ?? "", bayt: Math.max(0, sayi(o.bytes)), w: pozitif(o.width), h: pozitif(o.height),
    sure: pozitif(o.sure), baslik: metin(o.baslik), aciklama: metin(o.aciklama), sira: sayi(o.sira),
  };
}

export function ayrintiOku(x: unknown): KonuAyrinti | null {
  const o = nesne(x);
  const id = metin(o?.id);
  if (!o || !id) return null;
  return {
    id, slug: metin(o.slug) ?? "", ad: metin(o.ad) ?? "Adsız konu", aciklama: metin(o.aciklama), tur: turOku(o.tur),
    durum: durumOku(o.durum), oneCikar: o.one_cikar === true, kapakKey: metin(o.kapak_key), avatarKey: metin(o.avatar_key),
    seoBaslik: metin(o.seo_title), seoAciklama: metin(o.seo_description), haberAdet: Math.max(0, sayi(o.haber_adet)),
    medya: (Array.isArray(o.medya) ? o.medya : []).map(medyaOku).filter((m): m is KonuMedyasi => m !== null),
    medyaSinir: sayi(o.medya_sinir, 300) || 300, guncellendi: metin(o.updated_at),
  };
}

export function secenekOku(x: unknown): KonuSecenegi | null {
  const o = nesne(x);
  const id = metin(o?.id);
  if (!o || !id) return null;
  return {
    id, ad: metin(o.ad) ?? "Adsız konu", slug: metin(o.slug) ?? "", tur: turOku(o.tur), durum: durumOku(o.durum),
    avatarKey: metin(o.avatar_key), kapakKey: metin(o.kapak_key), haberAdet: Math.max(0, sayi(o.haber_adet)),
  };
}

export function seceneklerOku(x: unknown): KonuSecenegi[] {
  return (Array.isArray(x) ? x : []).map(secenekOku).filter((k): k is KonuSecenegi => k !== null);
}

export function haberleriOku(x: unknown): { satirlar: KonuHaberi[]; toplam: number } {
  const o = nesne(x) ?? {};
  const satirlar: KonuHaberi[] = [];
  for (const h of Array.isArray(o.satirlar) ? o.satirlar : []) {
    const r = nesne(h);
    const id = metin(r?.id);
    if (!r || !id) continue;
    satirlar.push({
      id, slug: metin(r.slug), baslik: metin(r.baslik) ?? "Başlıksız haber", durum: metin(r.durum) ?? "", yayin: metin(r.yayin_tarihi),
      sabit: r.sabit === true, kategori: metin(r.kategori), kapak: nesne(r.kapak),
    });
  }
  return { satirlar, toplam: Math.max(0, sayi(o.toplam)) };
}

/* ── arşive dosya ── */

export type KonuDosyaSinifi = { tur: KonuMedyaTuru; mime: string; ad: string };

/** 74: konu arşivine girebilir mi (görsel, video, ses; 75: belge); kurallar yükleme ucuyla ve veritabanıyla aynı */
export function konuDosyaSinifla(d: { name: string; type: string; size: number }): KonuDosyaSinifi | { sorun: string } {
  const tur = (d.type || "").toLowerCase().split(";")[0]!.trim();
  if (tur.startsWith("image/")) {
    if (!GORSEL_TURLERI.includes(tur)) return { sorun: `${d.name}: görsel JPEG, PNG, WebP, AVIF ya da GIF olmalı` };
    if (!(d.size > 0)) return { sorun: `${d.name}: dosya boş` };
    if (d.size > 25 * 1048576) return { sorun: `${d.name}: görsel en fazla 25 MB` };
    return { tur: "gorsel", mime: tur, ad: d.name };
  }
  const s = medyaSinifla(d);
  if ("sorun" in s) return s;
  return { tur: s.tur === "video" ? "video" : s.tur === "ses" ? "ses" : "belge", mime: s.mime, ad: s.ad };
}

/** Konu arşivinin seçim penceresi */
export const KONU_KABUL = "image/jpeg,image/png,image/webp,image/avif,image/gif,.mp4,.m4v,.webm,.mov,video/mp4,video/webm,video/quicktime,.mp3,.m4a,.aac,.ogg,.oga,.opus,.wav,audio/*,.pdf,.txt,.csv,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx";

/* ── 75: belge türü (kart rengi ve etiketi) ── */
export type BelgeTuru = "pdf" | "word" | "excel" | "sunum" | "metin" | "tablo" | "arsiv";

export const BELGE_ADI: Record<BelgeTuru, string> = {
  pdf: "PDF", word: "Word", excel: "Excel", sunum: "PowerPoint", metin: "Metin", tablo: "CSV", arsiv: "ZIP",
};

/** İçerik türünden (yoksa dosya adının uzantısından) belge türü */
export function belgeTuru(mime: string, ad = ""): BelgeTuru {
  const m = mime.toLowerCase();
  const uz = /\.([a-z0-9]{2,5})$/i.exec(ad)?.[1]?.toLowerCase() ?? "";
  if (m === "application/pdf" || uz === "pdf") return "pdf";
  if (m.includes("wordprocessingml") || m === "application/msword" || uz === "doc" || uz === "docx") return "word";
  if (m.includes("spreadsheetml") || m === "application/vnd.ms-excel" || uz === "xls" || uz === "xlsx") return "excel";
  if (m.includes("presentationml") || m === "application/vnd.ms-powerpoint" || uz === "ppt" || uz === "pptx") return "sunum";
  if (m === "text/csv" || uz === "csv") return "tablo";
  if (m === "application/zip" || uz === "zip") return "arsiv";
  return "metin";
}

/** Önizlemesi tarayıcıda üretilebilen belge (PDF'in ilk sayfası, metnin ilk satırları) */
export function belgeOnizlenir(t: BelgeTuru): boolean {
  return t === "pdf" || t === "metin" || t === "tablo";
}

/* ── 75: konunun özeti (admin_konu_ozet) ── */
export interface KonuOkunan {
  id: string; slug: string | null; baslik: string; durum: string; yayin: string | null; kategori: string | null;
  okuma: number; okuma24: number; kapak: Record<string, unknown> | null;
}

export interface KonuOzetVerisi {
  haber: number; yayinda: number; okuma: number; okuma24: number; begeni: number; yorum: number; enCok: KonuOkunan[];
}

export function konuOzetiOku(x: unknown): KonuOzetVerisi {
  const o = nesne(x) ?? {};
  const enCok: KonuOkunan[] = [];
  for (const h of Array.isArray(o.en_cok) ? o.en_cok : []) {
    const r = nesne(h);
    const id = metin(r?.id);
    if (!r || !id) continue;
    enCok.push({
      id, slug: metin(r.slug), baslik: metin(r.baslik) ?? "Başlıksız haber", durum: metin(r.durum) ?? "", yayin: metin(r.yayin_tarihi),
      kategori: metin(r.kategori), okuma: Math.max(0, sayi(r.okuma)), okuma24: Math.max(0, sayi(r.okuma_24s)), kapak: nesne(r.kapak),
    });
  }
  return {
    haber: Math.max(0, sayi(o.haber)), yayinda: Math.max(0, sayi(o.yayinda)), okuma: Math.max(0, sayi(o.okuma)),
    okuma24: Math.max(0, sayi(o.okuma_24s)), begeni: Math.max(0, sayi(o.begeni)), yorum: Math.max(0, sayi(o.yorum)), enCok,
  };
}

/** Sayı metni: 1234 → "1.234", 15300 → "15,3 B" */
export function sayiMetni(n: number): string {
  if (!(n > 0)) return "0";
  if (n < 10_000) return n.toLocaleString("tr-TR");
  if (n < 1_000_000) return `${(n / 1000).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} B`;
  return `${(n / 1_000_000).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} Mn`;
}

/** Süre metni: 75 → "1:15", 3725 → "1:02:05" */
export function sureMetni(sn: number | null): string {
  if (sn === null || !Number.isFinite(sn) || sn <= 0) return "";
  const t = Math.round(sn);
  const s = t % 60, d = Math.floor(t / 60) % 60, sa = Math.floor(t / 3600);
  const p = (n: number) => String(n).padStart(2, "0");
  return sa ? `${sa}:${p(d)}:${p(s)}` : `${d}:${p(s)}`;
}

/** Bayt metni: 1536 → "1,5 KB" */
export function baytMetni(b: number): string {
  if (!(b > 0)) return "";
  const birim = ["B", "KB", "MB", "GB"];
  let i = 0, v = b;
  while (v >= 1024 && i < birim.length - 1) { v /= 1024; i++; }
  return `${v.toLocaleString("tr-TR", { maximumFractionDigits: i ? 1 : 0 })} ${birim[i]}`;
}

/** `kimlikler` içinde `kimlik`i `yer` konumuna taşır */
export function tasi(kimlikler: string[], kimlik: string, yer: number): string[] {
  const i = kimlikler.indexOf(kimlik);
  if (i < 0) return kimlikler;
  const hedef = Math.max(0, Math.min(kimlikler.length - 1, yer));
  if (hedef === i) return kimlikler;
  const yeni = kimlikler.slice();
  yeni.splice(i, 1);
  yeni.splice(hedef, 0, kimlik);
  return yeni;
}

/* ── adres: /konular (liste), /konular/<kimlik> (ayrıntı) ── */
const KIMLIK = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function konuKimligiMi(x: unknown): x is string {
  return typeof x === "string" && KIMLIK.test(x);
}

/** 76 · "Hakkında" uzun metin: veritabanı 20.000 karaktere kadar saklar (admin_konu_kaydet) */
export const ACIKLAMA_SINIRI = 20_000;

/** Uzun metin → paragraflar (boş satır ya da satır sonu ayırır; baştaki/sondaki boşluk atılır, boş paragraf yok) */
export function paragraflar(metin: string): string[] {
  return metin.replace(/\r\n?/g, "\n").split(/\n+/).map((x) => x.trim()).filter(Boolean);
}

/** Sitedeki konu sayfası */
export function konuSitesi(site: string | null, slug: string): string | null {
  return site && slug ? `${site}/konu/${encodeURIComponent(slug)}` : null;
}
