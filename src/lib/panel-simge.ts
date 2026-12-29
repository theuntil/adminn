/**
 * 54 · PANELİN SEKME SİMGESİ = SİTENİN FAVICON'U (Ayarlar › Marka › Favicon; koyu tema için ayrı dosya varsa o da).
 *
 * Saf yardımcılar (sınav: test-panel-simge.ts). Değer okura açık `public_site_settings`ten geliyor (sitenin kendi
 * favicon'u: gizli bir şey değil); adres CDN tabanından kuruluyor. Yalnız temiz depo anahtarı ya da https adresi
 * kabul ediliyor — yol çıkışı, şema enjeksiyonu, boşluk ya da tırnak taşıyan değer simge yapılmıyor.
 */

export interface PanelSimgeleri {
  acik: string | null;
  koyu: string | null;
}

const ANAHTAR = /^[A-Za-z0-9][A-Za-z0-9._\-/]{0,299}$/;

/** Depo anahtarı (ör. `varlik/favicon-1a2b.png`) ya da https adresi → simge adresi; uygunsuzsa null */
export function simgeAdresi(cdn: string, deger: unknown): string | null {
  if (typeof deger !== "string") return null;
  const k = deger.trim();
  if (!k) return null;
  if (/^https:\/\//i.test(k)) {
    try {
      const u = new URL(k);
      return u.protocol === "https:" && !u.username && !u.password ? u.href : null;
    } catch {
      return null;
    }
  }
  if (!ANAHTAR.test(k) || k.includes("..") || k.includes("//")) return null;
  const taban = cdn.trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(taban)) return null;
  return `${taban}/${k}`;
}

/** Ayar satırından iki simge: koyu tema dosyası yoksa açık olan her ikisinde (sitedeki kural) */
export function panelSimgeleriKur(cdn: string, satir: unknown): PanelSimgeleri {
  const s = satir && typeof satir === "object" ? (satir as Record<string, unknown>) : {};
  const acik = simgeAdresi(cdn, s.favicon_key);
  if (!acik) return { acik: null, koyu: null };
  return { acik, koyu: simgeAdresi(cdn, s.favicon_dark_key) ?? acik };
}
