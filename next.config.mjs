/** @type {import('next').NextConfig} */
/*
 * ┌─ 30m: DERLEME ANINDA DEĞER YOK ⚠️ ─────────────────────────────┐
 * │ Supabase adresi süreç yöneticisinden, CDN kökü panelden geliyor │
 * │ (çalışma anında). İçerik güvenlik politikası bu yüzden artık    │
 * │ burada değil, `src/middleware.ts` + `src/lib/csp.ts`'te: her     │
 * │ istekte güncel adreslerle kuruluyor. Burada yalnız adrese bağlı │
 * │ olmayan başlıklar kaldı. Aynı imaj her kurulumda çalışır.        │
 * └──────────────────────────────────────────────────────────────────┘
 */
const nextConfig = {
  // Docker: yalnızca gerekli dosyalarla küçük imaj
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,

  // Medya zaten bot tarafında AVIF'e çevrildi ve boyutlandırıldı.
  // Next'in optimizer'ından geçirmek ikinci kez sıkıştırma demek:
  // kalite düşer, sunucu CPU yakar. Doğrudan CDN'den servis ediyoruz.
  images: {
    unoptimized: true,
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)",
          },

          /*
           * ┌─ HSTS PANELDE DE GEREKLİ ⚠️ ────────────────────────┐
           * │ Site paketinde HSTS vardı, panelde YOKTU. Panel     │
           * │ AYRI bir alan adında (admin.kuzeybatihaber.cloud),  │
           * │ yani sitenin `includeSubDomains` başlığı onu        │
           * │ KAPSAMIYOR.                                           │
           * │                                                       │
           * │ Sonuç: yöneticinin paneli ilk kez açtığı istek düz  │
           * │ HTTP gidebiliyordu; açık bir wifi ya da ISP o isteği│
           * │ HTTPS'e çıkmadan yakalayıp personel oturum çerezini │
           * │ alabilirdi.                                           │
           * │                                                       │
           * │ ⚠ `preload` eklemeden önce tüm alt alan adlarının  │
           * │   HTTPS olduğundan emin ol.                          │
           * └───────────────────────────────────────────────────────┘
           */
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },

          /*
           * Açılan pencerelerle bağ koparılıyor: `window.opener`
           * üzerinden panele erişim kalmasın.
           */
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Resource-Policy", value: "same-site" },

          /* CSP: çalışma anında, src/middleware.ts (30m) */
        ],
      },
    ];
  },
};

export default nextConfig;
