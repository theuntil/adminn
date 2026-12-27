/**
 * Postadaki marka adı (yama 313): koda gömülü marka yok. Site adı boşsa sitenin
 * alan adı kullanılır ("https://www.ornek.com/x" → "ornek.com"); o da yoksa boş.
 */
export function alanAdindanMarka(site: string | null | undefined): string {
  try {
    return site ? new URL(site).hostname.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
}
