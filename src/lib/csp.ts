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
 * 32 (G-01): istek başına NONCE + 'strict-dynamic' — satır içi betik ancak bu isteğin nonce'unu taşıyorsa
 * çalışır ('unsafe-inline' yalnız CSP2 tarayıcılar için geri dönüş; CSP3 tarayıcı nonce görünce onu YOK
 * SAYAR). Kip panelden: "zorla" (öntanım, engeller; upgrade-insecure-requests) ya da "rapor" (yalnız bildirir).
 * İhlal raporu /api/csp-rapor'a (report-uri + Reporting-Endpoints). Saf işlev: sınanabiliyor (test-csp).
 */
export type CspKip = "rapor" | "zorla";

export interface CspSecenek {
  /** Bu isteğin nonce'u (base64); yoksa eski 'unsafe-inline' politikası (kurulum kipi) */
  nonce?: string | null;
  /**
   * 37: CDN kökü sunucuda hiç okunamadı (Supabase'e ulaşılamadı). Görseller tümden kararmasın diye YALNIZ
   * img-src ve media-src https kaynaklara açılır; betik, bağlantı ve çerçeve kuralları değişmez.
   */
  cdnBilinmiyor?: boolean;
  kip?: CspKip;
  /** İhlal raporu yolu (aynı köken) */
  rapor?: string | null;
  /**
   * 33: sayfa HTTPS ile mi geldi (vekil başlığı dahil). "upgrade-insecure-requests" YALNIZ o zaman eklenir:
   * düz HTTP ile açılan bir kurulumda (ör. http://ip) bu yönerge sitenin kendi dosyalarını https'e çevirip
   * sayfayı bozardı. Verilmezse eklenmez.
   */
  https?: boolean;
  /**
   * 39: sitenin kökü (Ayarlar › Alan adları). E-posta önizlemesi postayı çerçevede gösterir; postadaki logo ve şerit
   * görselleri sitenin adresinden gelir. YALNIZ img-src'ye eklenir (https); betik, bağlantı ve çerçeve değişmez.
   */
  site?: string | null;
}

/** 16 baytlık rastgele nonce (base64) */
export function nonceUret(): string {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  let s = "";
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s);
}

/** Yanıt başlığının adı kipe göre */
export function cspBaslikAdi(kip: CspKip | undefined): "Content-Security-Policy" | "Content-Security-Policy-Report-Only" {
  return kip === "rapor" ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy";
}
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

export function panelCsp(supabaseUrl: string | null | undefined, cdnBase: string | null | undefined, sec: CspSecenek = {}): string {
  const nonce = sec.nonce && /^[A-Za-z0-9+/=]{16,64}$/.test(sec.nonce) ? sec.nonce : null;
  const sb = kok(supabaseUrl);
  const baglanti = [...new Set([
    /* 33: canlı bağlantı aynı şemanın soket karşılığı (https → wss, http → ws) */
    ...(sb ? [sb, sb.replace(/^https:/, "wss:").replace(/^http:/, "ws:")] : []),
  ])];
  /* ⚠ Yollu kaynak SONU "/" İLE BİTMELİ: "https://cdn/haber-medya" yalnız o tek adresi kapsar */
  let cdn = "";
  if (cdnBase) {
    try {
      const x = new URL(cdnBase);
      if (x.protocol === "https:") cdn = `${x.protocol}//${x.host}${x.pathname.replace(/\/*$/, "/")}`;
    } catch { /* geçersiz: eklenmez */ }
  }
  const site = sec.site ? kok(sec.site) : null;
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    nonce ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-inline'` : "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    ["img-src 'self' data: blob:", cdn || (sec.cdnBilinmiyor ? "https:" : ""), site && site.startsWith("https://") ? site : "",
      "https://lh3.googleusercontent.com", "https://*.googleusercontent.com",
      "https://avatars.githubusercontent.com", "https://i.ytimg.com"].filter(Boolean).join(" "),
    /* yama 317: medya tarayıcıdan doğrudan R2'ye yükleniyor (imzalı adres <hesap>.r2.cloudflarestorage.com) */
    ["connect-src 'self'", ...baglanti, ...(sb ? ["https://*.r2.cloudflarestorage.com"] : [])].join(" "),
    ["media-src 'self' blob:", cdn || (sec.cdnBilinmiyor ? "https:" : "")].filter(Boolean).join(" "),
    /* 46: haber yazmada sosyal medya önizlemesi (platformun kendi kökeni, sandbox) — TikTok ve Facebook eklendi */
    "frame-src 'self' https://www.youtube-nocookie.com https://www.instagram.com https://platform.twitter.com https://www.tiktok.com https://www.facebook.com",
    "worker-src 'self' blob:",
    ...(nonce && sec.kip !== "rapor" && sec.https === true ? ["upgrade-insecure-requests"] : []),
    ...(sec.rapor && /^\/[a-z0-9/-]{1,60}$/.test(sec.rapor) ? [`report-uri ${sec.rapor}`, "report-to csp"] : []),
  ].join("; ");
}
