import "server-only";
import { renkNormalle } from "./panel-renk";
import { panelSimgeleriKur, type PanelSimgeleri } from "./panel-simge";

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

/* ══════════════════════════════════════════════════════════════
   54: PANELİN SEKME SİMGESİ = SİTENİN FAVICON'U

   Ayarlar › Marka'daki favicon (koyu tema dosyası varsa o da) okura
   açık `public_site_settings`ten (anon) okunuyor; adres CDN tabanından
   (lib/panel-simge.ts). Bir dakika önbellekte: değişiklik en geç bir
   dakikada sekmeye yansır. Okunamazsa simge yok (tarayıcı öntanımı) —
   panel açılışı bundan etkilenmez.
   ══════════════════════════════════════════════════════════════ */
let simge: (PanelSimgeleri & { bitis: number }) | null = null;

export async function panelSimgeleri(): Promise<PanelSimgeleri> {
  if (simge && simge.bitis > Date.now()) return simge;
  const c = await getConfigAsync();
  if (!c.supabaseUrl || !c.supabaseAnonKey) return { acik: null, koyu: null };
  try {
    const r = await fetch(`${c.supabaseUrl}/rest/v1/public_site_settings?select=favicon_key,favicon_dark_key&limit=1`, {
      headers: { apikey: c.supabaseAnonKey, authorization: `Bearer ${c.supabaseAnonKey}`, accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) return yedekSimge();
    const j: unknown = await r.json();
    simge = { ...panelSimgeleriKur(c.cdnBase, Array.isArray(j) ? j[0] : null), bitis: Date.now() + 60_000 };
    return simge;
  } catch {
    return yedekSimge();
  }
}

/** Okunamadı: eldeki değer (yoksa simgesiz) 30 sn daha kullanılır — her istekte yeniden beklenmesin */
function yedekSimge(): PanelSimgeleri {
  simge = { acik: simge?.acik ?? null, koyu: simge?.koyu ?? null, bitis: Date.now() + 30_000 };
  return simge;
}


/*
 * 62: kurumun varsayılan panel rengi (yama 342 · panel_varsayilan_renk, oturumsuz) — ilk boyama betiği yeni cihazda,
 * çıkıştan sonra, davet ve kurulum ekranlarında bununla açar. Bir dakika önbellekte; okunamazsa eldeki değer
 * (yoksa null: yeşil) 30 sn daha. Dönen değer doğrulanır (hazır renk kodu ya da #rrggbb).
 */
let kurumRengi: { renk: string | null; bitis: number } | null = null;
export async function panelKurumRengi(): Promise<string | null> {
  if (kurumRengi && kurumRengi.bitis > Date.now()) return kurumRengi.renk;
  const c = await getConfigAsync();
  if (!c.supabaseUrl || !c.supabaseAnonKey) return null;
  try {
    const r = await fetch(`${c.supabaseUrl}/rest/v1/rpc/panel_varsayilan_renk`, {
      method: "POST",
      headers: { apikey: c.supabaseAnonKey, authorization: `Bearer ${c.supabaseAnonKey}`, accept: "application/json", "content-type": "application/json" },
      body: "{}",
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) throw new Error(String(r.status));
    const j: unknown = await r.json();
    kurumRengi = { renk: renkNormalle(typeof j === "string" ? j : ""), bitis: Date.now() + 60_000 };
  } catch {
    kurumRengi = { renk: kurumRengi?.renk ?? null, bitis: Date.now() + 30_000 };
  }
  return kurumRengi.renk;
}
