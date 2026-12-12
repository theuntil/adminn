/**
 * PANELİN İÇERİK GÜVENLİK POLİTİKASI (30m: çalışma anında)
 *
 * ┌─ NEDEN ARTIK next.config.mjs'TE DEĞİL ⚠️ ─────────────────────┐
 * │ `headers()` derleme anında pişiyordu: Supabase ve CDN adresi  │
 * │ derleme ortamından okunuyordu. 30m'de ikisi de çalışma anında │
 * │ geliyor (Supabase süreç yöneticisinden, CDN panelden); bu     │
 * │ yüzden politika her istekte middleware'de kuruluyor. Aynı      │
 * │ imaj her kurulumda doğru politikayı veriyor.                   │
 * └────────────────────────────────────────────────────────────────┘
 * Rapor kipi (engellemiyor); zorlayıcı moda geçişte `upgrade-insecure-requests`
 * geri eklenmeli. Saf işlev: sınanabiliyor (test-csp).
 */
/* yama 313: gömülü üretim adresi yok — Supabase adresi çalışma anındaki bağlantıdan */

function kok(u: string | null | undefined): string | null {
  if (!u) return null;
  try {
    const x = new URL(u);
    if (x.protocol !== "https:" && x.protocol !== "http:") return null;
    return `${x.protocol}//${x.host}`;
  } catch {
    return null;
  }
}

export function panelCsp(supabaseUrl: string | null | undefined, cdnBase: string | null | undefined): string {
  const sb = kok(supabaseUrl);
  const baglanti = [...new Set([
    ...(sb ? [sb, sb.replace(/^https?:/, "wss:")] : []),
  ])];
  /* ⚠ Yollu kaynak SONU "/" İLE BİTMELİ: "https://cdn/haber-medya" yalnız o tek adresi kapsar */
  let cdn = "";
  if (cdnBase) {
    try {
      const x = new URL(cdnBase);
      if (x.protocol === "https:") cdn = `${x.protocol}//${x.host}${x.pathname.replace(/\/*$/, "/")}`;
    } catch { /* geçersiz: eklenmez */ }
  }
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    ["img-src 'self' data: blob:", cdn,
      "https://lh3.googleusercontent.com", "https://*.googleusercontent.com",
      "https://avatars.githubusercontent.com", "https://i.ytimg.com"].filter(Boolean).join(" "),
    /* yama 317: medya tarayıcıdan doğrudan R2'ye yükleniyor (imzalı adres <hesap>.r2.cloudflarestorage.com) */
    ["connect-src 'self'", ...baglanti, ...(sb ? ["https://*.r2.cloudflarestorage.com"] : [])].join(" "),
    ["media-src 'self' blob:", cdn].filter(Boolean).join(" "),
    "frame-src 'self' https://www.youtube-nocookie.com https://www.instagram.com https://platform.twitter.com",
    "worker-src 'self' blob:",
  ].join("; ");
}
