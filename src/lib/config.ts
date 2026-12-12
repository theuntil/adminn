import "server-only";

/**
 * ÇALIŞMA ANINDA YAPILANDIRMA
 *
 * `NEXT_PUBLIC_*` değişkenleri Next.js tarafından DERLEME anında
 * koda gömülür. Bu Docker'da iki sorun çıkarıyordu:
 *
 *   • Dokploy compose-interpolation sırasında değişkenleri her
 *     zaman vermiyor → "variable is not set" uyarısı → boş değer
 *     imaja gömülüyor
 *   • Değer değişince imajı yeniden derlemek gerekiyor
 *
 * Bu yüzden ayarlar sunucuda okunup istemciye PROP olarak
 * geçiriliyor. Panel zaten sunucuda render ediliyor; ek maliyeti
 * yok ve imaj ortamdan bağımsız oluyor.
 */
export interface PublicConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  siteUrl: string;
  cdnBase: string;
}

export function getConfig(): PublicConfig {
  // `??` DEĞİL `||`: boş dize de yedeğe düşsün. Dokploy tanımsız
  // değişkeni boş dize olarak geçiriyor ve `??` onu "değer var"
  // sayıyordu.
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  /**
   * DERLEME SIRASINDA FIRLATMA.
   *
   * Next.js `/_not-found` sayfasını statik olarak üretiyor ve bu
   * sırada kök layout çalışıyor. Burada hata fırlatılınca derleme
   * şu hatayla duruyordu:
   *
   *   Export encountered an error on /_not-found/page
   *   Next.js build worker exited with code: 1
   *
   * Derleme anında ortam değişkenleri henüz verilmemiş olabilir;
   * bu normaldir. Eksik değer boş dize olarak geçilir, gerçek
   * hata istemci Supabase'e bağlanmaya çalıştığında —
   * yani ÇALIŞMA anında — anlaşılır bir mesajla verilir.
   */

  return {
    supabaseUrl: url.replace(/\/+$/, ""),
    supabaseAnonKey: key,
    /* yama 313: öntanımlı (marka) adres yok — asıl kaynak panel (Ayarlar › Genel › Alan adı) */
    siteUrl: (process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, ""),
    /*
     * ⚠ `||` KULLANILIYOR, `??` DEĞİL.
     * `??` yalnızca `undefined`/`null` yakalıyor. Değişken boş
     * dizge olarak tanımlıysa (`CDN_BASE=`) yedek hiç devreye
     * girmiyor, adres `/reklam/x.jpg` gibi köksüz kalıyordu.
     */
    cdnBase: (process.env.CDN_BASE?.trim()
              || process.env.NEXT_PUBLIC_CDN_BASE?.trim()
              || "").replace(/\/+$/, ""),
  };
}

/* ══════════════════════════════════════════════════════════════
   30m: CDN VE SİTE ADRESİ PANELDEN

   Eskiden CDN_BASE ve SITE_URL ortam değişkeniydi (CDN derleme anında
   panele gömülüyordu). Artık Servisler › Altyapı › Depolama'nın genel
   adresi ve Ayarlar › Genel › Alan adı; okura açık `kb_genel_yapilandirma`
   ile okunuyor (anon). Değer bir dakika önbellekte; veritabanında yoksa
   (depolama henüz ayarlanmadı) ortam/öntanım kalır.
   ══════════════════════════════════════════════════════════════ */
let genel: { cdn: string | null; site: string | null; bitis: number } | null = null;

async function genelOku(url: string, anon: string): Promise<{ cdn: string | null; site: string | null } | null> {
  if (genel && genel.bitis > Date.now()) return genel;
  try {
    const r = await fetch(`${url}/rest/v1/rpc/kb_genel_yapilandirma`, {
      method: "POST",
      headers: { apikey: anon, authorization: `Bearer ${anon}`, "content-type": "application/json" },
      body: "{}",
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) return genel;
    const j = (await r.json()) as { cdn?: unknown; site?: unknown };
    const temiz = (x: unknown) => (typeof x === "string" && /^https:\/\//.test(x) ? x.replace(/\/+$/, "") : null);
    genel = { cdn: temiz(j.cdn), site: temiz(j.site), bitis: Date.now() + 60_000 };
    return genel;
  } catch {
    return genel;
  }
}

/** Çalışma anı yapılandırması: ortam (Supabase, süreç yöneticisinden) + panel (CDN, site adresi) */
export async function getConfigAsync(): Promise<PublicConfig> {
  const c = getConfig();
  if (!c.supabaseUrl || !c.supabaseAnonKey) return c;
  const g = await genelOku(c.supabaseUrl, c.supabaseAnonKey);
  return { ...c, cdnBase: g?.cdn || c.cdnBase, siteUrl: g?.site || c.siteUrl };
}

