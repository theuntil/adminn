/**
 * Sağlayıcı türlerinin panel şeması (yama 278; yama 316: manifestlerden).
 *
 * Tek kaynak `saglayicilar/turler/*.json` (manifest) ve `saglayicilar/dokuman/*.md`; bu dosya üretilmiş
 * modülden (`lib/saglayici/turler.gen.ts`) panelin kullandığı biçimi kurar. Ayar alanları düz metin
 * (panelde görünür), SIR alanları tarayıcıda kasa anahtarıyla şifrelenip yazılır, bir daha gösterilmez.
 * Alan adları işçideki (haber-bot) bağdaştırıcıların okuduğu adlarla AYNI olmalı.
 */
import { TUR_MANIFESTLERI, type SaglayiciTipKodu } from "./saglayici/turler.gen";
import type { AyarAlani, SirAlaniManifest, TurManifesti } from "./saglayici/manifest";

export type { AyarAlani, AyarTuru } from "./saglayici/manifest";
export type SaglayiciTip = SaglayiciTipKodu;

export interface SirAlani extends Omit<SirAlaniManifest, "bicim" | "bicimBayrak"> {
  /** Biçim denetimi (istek atmadan önce) */
  bicim?: RegExp;
}

export interface TurSemasi {
  baslik: string;
  /** 31: hizmet (haber, piyasa, ai, mail, guvenlik, altyapi, icerik) */
  hizmet: TurManifesti["hizmet"];
  aciklama: string;
  /** Piyasa ve yapay zekâ: hangi verileri veriyor */
  veriler?: string[];
  ayarlar: AyarAlani[];
  sirlar: SirAlani[];
  /** Sınamada işçinin denediği adımlar */
  sina?: TurManifesti["sina"];
  /** 51: birlikte girilmesi gereken alanlar */
  birlikte: NonNullable<TurManifesti["birlikte"]>;
}

function semaKur(m: TurManifesti): TurSemasi {
  return {
    baslik: m.baslik,
    hizmet: m.hizmet,
    aciklama: m.aciklama,
    ...(m.veriler ? { veriler: m.veriler } : {}),
    ayarlar: m.ayarlar,
    sirlar: m.sirlar.map(({ bicim, bicimBayrak, ...s }) => ({ ...s, ...(bicim ? { bicim: new RegExp(bicim, bicimBayrak ?? "") } : {}) })),
    ...(m.sina ? { sina: m.sina } : {}),
    birlikte: m.birlikte ?? [],
  };
}

export const SEMA = Object.fromEntries(TUR_MANIFESTLERI.map((m) => [m.tip, semaKur(m)])) as Record<SaglayiciTip, TurSemasi>;

/** Ayar değerini panelde göstermek için (öntanımla) */
export function ayarDegeri(ayar: Record<string, unknown>, a: AyarAlani): string | number | boolean {
  const v = ayar[a.ad];
  if (v === undefined || v === null || v === "") return a.ontanim ?? (a.tur === "anahtar" ? false : "");
  if (a.tur === "anahtar") return v === true || v === "true";
  return typeof v === "number" ? v : String(v);
}

/** Kaydetmeden önce denetim; hata varsa ileti */
export function ayarDenetle(a: AyarAlani, v: unknown): string | null {
  if (a.tur === "url") {
    const t = String(v ?? "").trim();
    if (!t) return null;
    try {
      const u = new URL(t);
      if (u.protocol !== "https:") return `${a.etiket}: https:// ile başlamalı`;
      /* veritabanı kuralıyla aynı: gömülü kullanıcı/parola, ters bölü, boşluk yok */
      if (u.username || u.password || !/^https:\/\/[A-Za-z0-9.-]+(:\d{1,5})?([/?][^\s\\]*)?$/.test(t)) {
        return `${a.etiket}: https://alanadi/... biçiminde olmalı (içinde kullanıcı adı ya da parola olamaz)`;
      }
    } catch {
      return `${a.etiket}: geçerli bir adres değil`;
    }
  }
  if (a.tur === "sayi") {
    const n = Number(v);
    if (String(v ?? "").trim() === "") return null;
    if (!Number.isFinite(n)) return `${a.etiket}: sayı olmalı`;
    if (a.alt !== undefined && n < a.alt) return `${a.etiket}: en az ${a.alt}`;
    if (a.ust !== undefined && n > a.ust) return `${a.etiket}: en çok ${a.ust}`;
  }
  if (a.tur === "sunucu") {
    const t = String(v ?? "").replace(/^ +| +$/g, "");
    if (!t) return a.zorunlu ? `${a.etiket} gerekli` : null;
    const sema = a.sema ?? "smtp";
    if (!new RegExp(`^${sema}s?://[A-Za-z0-9.-]{1,253}(:[0-9]{1,5})?/?$`).test(t)) {
      return `${a.etiket}: sunucu adı yalnız harf, rakam, nokta ve tire olabilir`;
    }
  }
  if (a.tur === "eposta") {
    const t = String(v ?? "").trim();
    if (!t) return a.zorunlu ? `${a.etiket} gerekli` : null;
    if (!/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(t)) return `${a.etiket}: geçerli bir e-posta adresi olmalı`;
  }
  if (a.zorunlu && a.tur !== "anahtar" && String(v ?? "").trim() === "") return `${a.etiket} gerekli`;
  /* 51: manifestteki biçim (veritabanı da aynı kuralı uygular) */
  if (a.bicim && a.tur === "metin" && String(v ?? "").trim() !== "" && !new RegExp(a.bicim).test(String(v))) {
    return a.bicimIletisi ?? `${a.etiket}: biçimi geçersiz`;
  }
  if (a.tur === "secim" && String(v ?? "").trim() !== "" && a.secenekler && !a.secenekler.some((s) => s.deger === String(v))) {
    return `${a.etiket}: geçerli bir seçenek değil`;
  }
  if (a.tur === "liste") {
    const parcalar = String(v ?? "").split(",").map((x) => x.trim()).filter(Boolean);
    if (parcalar.length > 100) return `${a.etiket}: en çok 100 öğe`;
    if (parcalar.some((x) => x.length > 100)) return `${a.etiket}: her öğe en çok 100 karakter`;
  }
  if (a.tur === "kodlar") {
    const t = String(v ?? "").trim();
    if (t && !/^\d{1,4}(\s*,\s*\d{1,4})*$/.test(t)) return `${a.etiket}: virgülle ayrılmış sayılar olmalı`;
  }
  return null;
}

/** Zorunlu sırlardan eksik olanlar */
export function eksikSirlar(tip: SaglayiciTip, kayitli: Array<{ alan: string; cozulebilir: boolean }>): string[] {
  const var_ = new Set(kayitli.filter((s) => s.cozulebilir).map((s) => s.alan));
  return SEMA[tip].sirlar.filter((s) => !s.istege && !var_.has(s.ad)).map((s) => s.etiket);
}
