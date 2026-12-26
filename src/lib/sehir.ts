/**
 * 51 · Panelin ortak şehir penceresinin saf parçaları: admin_sehir_liste okuyucusu, Türkçe katlama,
 * arama eşleşmesi (ad ya da il plakası) ve arama sırası. Sınaması: test-sehir.ts.
 */
export interface SehirOzeti { id: string; ad: string; plaka: number | null; yurtici: boolean; ulke: string | null }

export function sehirlerOku(x: unknown): SehirOzeti[] {
  if (!Array.isArray(x)) return [];
  return x.filter((r): r is Record<string, unknown> => !!r && typeof r === "object" && !Array.isArray(r))
    .filter((r) => typeof r.id === "string" && typeof r.name === "string")
    .map((r) => ({ id: r.id as string, ad: r.name as string, plaka: typeof r.plate_code === "number" ? r.plate_code : null,
      yurtici: r.is_domestic === true, ulke: typeof r.country_code === "string" ? r.country_code : null }));
}

export const sehirKatla = (s: string) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u")
  .replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u").trim();

/** Arama: ad (katlanmış) ya da il plakası */
export function sehirEslesir(s: SehirOzeti, q: string): boolean {
  const k = sehirKatla(q);
  if (!k) return true;
  if (/^\d{1,2}$/.test(k)) {
    if (!s.yurtici || s.plaka === null) return false;
    const p = String(s.plaka);
    return p.padStart(2, "0").startsWith(k) || p === k;
  }
  return sehirKatla(s.ad).includes(k);
}

/** Arama sırası: tam eşleşme, baştan eşleşme, sözcük başı, içinde geçen; aynı sırada önce Türkiye'nin illeri */
export function aramaSirasi(s: SehirOzeti, q: string): number {
  const k = sehirKatla(q), a = sehirKatla(s.ad);
  const derece = a === k ? 0 : a.startsWith(k) ? 1 : a.split(/[\s-]+/).some((p) => p.startsWith(k)) ? 2 : 3;
  return derece * 2 + (s.yurtici ? 0 : 1);
}
