/**
 * Bildirim kutusu türleri — panel ayar ekranının saf yardımcıları (43).
 *
 * `components/admin/bildirim/BildirimTurleri.tsx` kullanıyor; React'siz
 * olduğu için `test-bildirim-tur.ts` doğrudan sınıyor.
 */

/** Türün e-posta ayarı (kapalı / isteyene / herkese öntanımlı) */
export type EpostaDurumu = "kapali" | "istege" | "acik";

export function epostaDurumu(t: { eposta: boolean; eposta_varsayilan: boolean }): EpostaDurumu {
  if (!t.eposta) return "kapali";
  return t.eposta_varsayilan ? "acik" : "istege";
}

/** Seçilen durumun sunucuya giden alanları (admin_bildirim_turu_kaydet) */
export function epostaYamasi(d: EpostaDurumu): { eposta: boolean; eposta_varsayilan: boolean } {
  return { eposta: d !== "kapali", eposta_varsayilan: d === "acik" };
}

export type TurGrubu = "herkes" | "yazar" | "yonetim" | "reklam";

export const TUR_GRUPLARI: ReadonlyArray<{ k: TurGrubu; ad: string; alt: string }> = [
  { k: "herkes", ad: "Herkese", alt: "Okurlar dâhil bütün hesaplar" },
  { k: "yazar", ad: "Yazarlara", alt: "Haber yazan ekip üyeleri" },
  { k: "yonetim", ad: "Yönetime", alt: "Editörler ve yöneticiler" },
  { k: "reklam", ad: "Reklam hesaplarına", alt: "Reklam veren hesaplar" },
];

/** Tür hangi gruba düşer: panel dışı türler herkese; panel türleri olası rollerine göre */
export function turGrubu(t: { panel: boolean; olasi_roller: readonly string[] }): TurGrubu {
  if (!t.panel) return "herkes";
  if (t.olasi_roller.includes("author")) return "yazar";
  if (t.olasi_roller.includes("reklam") && !t.olasi_roller.includes("admin")) return "reklam";
  return "yonetim";
}
