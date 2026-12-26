/**
 * Haber kaynağı süzgeçleri (yama 316 · Faz 6 · denetim 6.4.1, haber ortak şeması).
 *
 * Kaynaktan gelen haberler veritabanına yazılmadan önce kaynağın ayarlarına göre süzülür:
 *   en_fazla           turda en çok N haber (en yeniler)
 *   ilk_pencere_dk     kaynak ilk kez çalışırken bundan eski haberler alınmaz
 *   dahil_kelimeler    boş değilse yalnız bu kelimelerden birini içerenler (başlık + metin)
 *   haric_kelimeler    bu kelimelerden birini içerenler alınmaz
 *   tekrar_esigi       son 48 saatte başlığı bu oranda (%) benzeyen YENİ haber alınmaz (0 = kapalı)
 *   fotograf / video   kapalıysa o tür medya alınmaz (metindeki yeri de kalkar)
 *   video_en_uzun_dk, video_en_buyuk_mb   aşan video alınmaz (0 = genel ayar)
 *   telif_alt_metin    görsel açıklamasına "Foto: <kaynak>" eklenir
 * Saf işlevler: ağ ve veritabanı yok (sınavı kolay).
 */
import type { ParsedItem } from "../../parser/types.js";
import { ayarMantik, ayarMetin, ayarSayi } from "../http.js";

export interface HaberSuzgeci {
  enFazla: number;
  /** yalnız ilk turda; null = uygulanmaz */
  ilkPencereDk: number | null;
  dahil: string[];
  haric: string[];
  tekrarEsigi: number;
  fotograf: boolean;
  video: boolean;
  videoEnUzunSn: number;
  videoEnBuyukBayt: number;
  telifAltMetin: boolean;
  imza: string;
}

const kucuk = (s: string) => s.toLocaleLowerCase("tr");

export function kelimeler(v: unknown): string[] {
  return [...new Set(ayarMetin(v).split(",").map((x) => kucuk(x.trim())).filter((x) => x.length >= 2))].slice(0, 100);
}

/** Kaynağın kısa imzası: "AA — Anadolu Ajansı" → "AA" */
export const kisaImza = (ad: string) => (ad.split(/\s[—–-]\s/)[0] ?? ad).trim().slice(0, 60);

export function haberSuzgeci(ayar: Record<string, unknown> | null | undefined, ad: string, ilkTur: boolean,
  ontanim: { video?: boolean } = {}): HaberSuzgeci {
  const a = ayar ?? {};
  return {
    enFazla: ayarSayi(a.en_fazla, 50, 1, 200),
    ilkPencereDk: ilkTur ? ayarSayi(a.ilk_pencere_dk, 60, 5, 1440) : null,
    dahil: kelimeler(a.dahil_kelimeler),
    haric: kelimeler(a.haric_kelimeler),
    /* 36: panelde ayar yok — benzer haber eşiği sabit %85 (eski kayıttaki değer etkisiz) */
    tekrarEsigi: 85,
    fotograf: ayarMantik(a.fotograf, true),
    video: ayarMantik(a.video, ontanim.video ?? false),
    videoEnUzunSn: ayarSayi(a.video_en_uzun_dk, 0, 0, 240) * 60,
    videoEnBuyukBayt: ayarSayi(a.video_en_buyuk_mb, 0, 0, 4096) * 1024 * 1024,
    telifAltMetin: ayarMantik(a.telif_alt_metin, true),
    imza: kisaImza(ad),
  };
}

const DURAK = new Set(["ve", "ile", "bir", "bu", "şu", "da", "de", "ki", "mi", "için", "gibi", "olarak", "daha", "en", "çok", "the", "of", "a"]);

export function baslikKelimeleri(baslik: string): Set<string> {
  return new Set(kucuk(baslik).replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length >= 2 && !DURAK.has(w)));
}

/** İki başlığın benzerliği (%, kelime kümesi Dice katsayısı) */
export function baslikBenzerligi(a: string | Set<string>, b: string | Set<string>): number {
  const x = typeof a === "string" ? baslikKelimeleri(a) : a;
  const y = typeof b === "string" ? baslikKelimeleri(b) : b;
  if (x.size === 0 || y.size === 0) return 0;
  let ortak = 0;
  for (const w of x) if (y.has(w)) ortak++;
  return Math.round((200 * ortak) / (x.size + y.size));
}

export interface SonBaslik { kod: string | null; baslik: string }

export interface SuzmeSonucu {
  items: ParsedItem[];
  elenen: { fazla: number; eski: number; kelime: number; tekrar: number; medya: number };
}

/**
 * Haberleri süz. `varOlan`: veritabanında zaten olan kodlar (güncellemedir: tekrar ve ilk pencere
 * süzgeci onlara uygulanmaz, yalnız yeni haberlere).
 */
export function suz(items: ParsedItem[], s: HaberSuzgeci,
  ctx: { simdi: number; sonBasliklar: SonBaslik[]; varOlan?: Set<string> }): SuzmeSonucu {
  const elenen = { fazla: 0, eski: 0, kelime: 0, tekrar: 0, medya: 0 };
  const sirali = [...items].sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0));
  const secilen = sirali.slice(0, s.enFazla);
  elenen.fazla = sirali.length - secilen.length;
  const sinir = s.ilkPencereDk != null ? ctx.simdi - s.ilkPencereDk * 60_000 : null;
  const kumeler = s.tekrarEsigi > 0
    ? ctx.sonBasliklar.map((b) => ({ kod: b.kod, k: baslikKelimeleri(b.baslik) })) : [];
  const cikti: ParsedItem[] = [];
  for (const it of secilen) {
    const yeni = !ctx.varOlan?.has(it.haberKodu);
    if (yeni && sinir != null && it.publishedAt && it.publishedAt.getTime() < sinir) { elenen.eski++; continue; }
    if (s.dahil.length || s.haric.length) {
      const metin = kucuk(`${it.title ?? ""}\n${it.summary ?? ""}\n${it.bodyText ?? ""}`);
      if (s.dahil.length && !s.dahil.some((w) => metin.includes(w))) { elenen.kelime++; continue; }
      if (s.haric.some((w) => metin.includes(w))) { elenen.kelime++; continue; }
    }
    if (yeni && s.tekrarEsigi > 0) {
      const k = baslikKelimeleri(it.title ?? "");
      if (kumeler.some((b) => b.kod !== it.haberKodu && baslikBenzerligi(k, b.k) >= s.tekrarEsigi)) { elenen.tekrar++; continue; }
      kumeler.push({ kod: it.haberKodu, k });
    }
    cikti.push(medyaSuz(it, s, elenen));
  }
  return { items: cikti, elenen };
}

function medyaSuz(it: ParsedItem, s: HaberSuzgeci, elenen: SuzmeSonucu["elenen"]): ParsedItem {
  if (!Array.isArray(it.media) || it.media.length === 0) return it;
  const kalan = it.media.filter((m) => {
    if (m.type === "image") return s.fotograf;
    if (!s.video) return false;
    if (s.videoEnUzunSn > 0 && m.durationSec != null && m.durationSec > s.videoEnUzunSn) return false;
    if (s.videoEnBuyukBayt > 0 && m.sourceBytes > s.videoEnBuyukBayt) return false;
    return true;
  });
  elenen.medya += it.media.length - kalan.length;
  const anahtarlar = new Set(kalan.map((m) => m.externalKey));
  const etiket = `Foto: ${s.imza}`;
  const medya = kalan.map((m) => {
    if (!s.telifAltMetin || m.type !== "image" || !s.imza) return m;
    const c = (m.caption ?? "").trim();
    if (kucuk(c).includes(kucuk(s.imza))) return m;
    return { ...m, caption: c ? `${c} (${etiket})` : etiket };
  });
  if (kalan.length === it.media.length && medya.every((m, i) => m === it.media[i])) return it;
  const body = kalan.length === it.media.length ? it.body
    : (it.body ?? []).filter((b) => b.type !== "media" || anahtarlar.has(b.mediaKey));
  return { ...it, media: medya, body };
}
