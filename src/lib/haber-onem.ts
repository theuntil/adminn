/**
 * 67 · EDİTÖRÜN ÖNEM PUANI (0–100): haber ekleme ve düzenlemede yayınlama izni olan seçer (yama 347, haber_onem).
 *   admin_haber_detay › onem: { deger, elle, yz }  — deger geçerli puan (elle ise editörün), yz yapay zekânın kendi puanı
 *   admin_haber_kaydet › p.onem: 0–100 ya da null (null = yapay zekâya bırak); yalnız değiştiyse gönderilir
 * Bantlar lib/ai-yonetim ile aynı: yerel 0–29 · il 30–59 · Türkiye 60–79 · gündem 80–89 · olağanüstü 90–100.
 */
import { BANT_ADI, onemBandi, type OnemBandi } from "./ai-yonetim";

export interface OnemDurumu {
  /** editörün puanı (yoksa null: yapay zekânınki geçerli) */
  elle: number | null;
  /** yapay zekânın kendi puanı (henüz analiz yoksa null) */
  yz: number | null;
}

/** 0–100 tamsayı ya da null (sayı olmayan, sonsuz, NaN → null; aralık dışı sınıra çekilir) */
export function onemDegeri(x: unknown): number | null {
  const n = typeof x === "number" ? x : typeof x === "string" && x.trim() !== "" ? Number(x) : NaN;
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(100, Math.round(n)));
}

/** admin_haber_detay › onem */
export function onemDurumuOku(x: unknown): OnemDurumu {
  const o = x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {};
  const deger = onemDegeri(o.deger);
  return { elle: o.elle === true ? deger : null, yz: onemDegeri(o.yz) };
}

/** Kayıt yükü: yalnız değiştiyse { onem } (null = editör puanını kaldır) */
export function onemAlani(f: { onem?: unknown; onemIlk?: unknown } | null | undefined): { onem?: number | null } {
  const yeni = onemDegeri(f?.onem);
  const ilk = onemDegeri(f?.onemIlk);
  return yeni === ilk ? {} : { onem: yeni };
}

/** Ekranda gösterilen puan: editörünki, yoksa yapay zekânınki */
export function gorunenOnem(d: OnemDurumu): number | null {
  return d.elle ?? d.yz;
}

/** Ekran okuyucu metni ("72 · Türkiye geneli", yapay zekânınsa sonuna eklenir) */
export function onemMetni(d: OnemDurumu): string {
  const g = gorunenOnem(d);
  if (g === null) return "Belirlenmedi · yapay zekâ belirler";
  return `${g} · ${BANT_ADI[onemBandi(g)]}${d.elle === null ? " · yapay zekâ" : ""}`;
}

export { BANT_ADI, onemBandi, type OnemBandi };
