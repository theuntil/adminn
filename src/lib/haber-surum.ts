/**
 * HABER SÜRÜMLERİ (32 · M-02) — yayındaki haberin önceki hâlleri (admin_haber_surumleri).
 *
 * Her satır haberin DEĞİŞİKLİKTEN ÖNCEKİ hâlidir; neyin değiştiği bir sonraki (daha yeni) hâlle — en yeni
 * sürüm için haberin bugünkü hâliyle — karşılaştırılarak bulunur. Saf modül: sınanabilir.
 */
export type SurumKaynagi = "panel" | "kaynak" | "sistem";

export interface HaberSurumu {
  id: number;
  zaman: string;
  kaynak: SurumKaynagi;
  baslik: string;
  ozet: string;
  metin: string;
  degistiren: string | null;
}

export interface SurumSatiri extends HaberSurumu {
  /** bu sürümden sonra değişen alanlar */
  degisen: Array<"Başlık" | "Özet" | "Metin">;
}

const t = (x: unknown) => (typeof x === "string" ? x : "");
const esit = (a: string, b: string) => a.replace(/\s+/g, " ").trim() === b.replace(/\s+/g, " ").trim();

export function surumleriOku(x: unknown): HaberSurumu[] {
  if (!Array.isArray(x)) return [];
  return x.flatMap((r): HaberSurumu[] => {
    if (!r || typeof r !== "object") return [];
    const s = r as Record<string, unknown>;
    const id = Number(s.id);
    if (!Number.isFinite(id) || typeof s.zaman !== "string") return [];
    const kaynak: SurumKaynagi = s.kaynak === "kaynak" || s.kaynak === "sistem" ? s.kaynak : "panel";
    return [{ id, zaman: s.zaman, kaynak, baslik: t(s.baslik), ozet: t(s.ozet), metin: t(s.metin), degistiren: typeof s.degistiren === "string" ? s.degistiren : null }];
  });
}

/** Yeniden eskiye sıralı sürümler + bugünkü hâl → her sürümden sonra neyin değiştiği */
export function surumSatirlari(surumler: HaberSurumu[], simdiki: { baslik: string; ozet: string; metin: string }): SurumSatiri[] {
  const sirali = [...surumler].sort((a, b) => Date.parse(b.zaman) - Date.parse(a.zaman) || b.id - a.id);
  return sirali.map((s, i) => {
    const sonra = i === 0 ? simdiki : sirali[i - 1]!;
    const degisen: SurumSatiri["degisen"] = [];
    if (!esit(s.baslik, sonra.baslik)) degisen.push("Başlık");
    if (!esit(s.ozet, sonra.ozet)) degisen.push("Özet");
    if (!esit(s.metin, sonra.metin)) degisen.push("Metin");
    return { ...s, degisen };
  });
}

export function kaynakAdi(k: SurumKaynagi, kim: string | null): string {
  if (k === "kaynak") return "Haber kaynağı güncelledi";
  if (k === "sistem") return "Sistem";
  return kim ?? "Panel";
}
