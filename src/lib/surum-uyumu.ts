/**
 * Panel ↔ veritabanı sürüm uyumu (yama 317k · 30u).
 *
 * Panel ile veritabanı farklı paketlerden olunca (ör. eski kurulum.sql + yeni panel ya da yükseltme yarıda kalmış)
 * ekranlar sessizce bozuluyordu: eski e-posta bölümleri, görünmeyen yeni bölümler, çalışmayan onboarding adımları.
 * Veritabanı `kb_surum()` ile son TAMAMLANAN kurulumun uyum düzeyini ve son koşunun yarım kalıp kalmadığını söyler;
 * panel uyumsuzlukta bozuk ekran yerine ne yapılacağını yazar.
 */

/** Bu panelin istediği en düşük veritabanı uyum düzeyi (yama 317k = 318 · 317l (30v–30z) = 319 · 317n (31: haber botu ayarları) = 320 ·
 *  318 (32: denetim raporu — güvenlik panosu, çocuk kararı, sürümler, kasa yedeği) = 321 · 319 (33: iki adım, posta) = 322 ·
 *  320 (34: depolama zorunlu, satırsız ayar yedeği, Supabase Storage yok) = 323 ·
 *  323 (38: yapay zekâ model kataloğu, kapatılan OpenAI modelleri) = 326 · 324 (38: e-posta şablonu denemesi, aç/kapat) = 327 ·
 *  325 (39: e-posta önem şeridi, panelde gerçek önizleme) = 328 · 326 (41: marka renkleri) = 329 ·
 *  327 (44: panel haber listesinde kapak — atlanan videonun afişi) = 330 ·
 *  328 (45: haber çevirisi silme — panel temizlenen çeviriyi boş gönderir; eski yapı boş satır yazardı) = 331 ·
 *  329 (46: kişi sayfası uçları, şifre/e-posta bileti, reklam görseli nötr klasör, TikTok ve Facebook gömüleri) = 332) */
export const GEREKEN_UYUM = 333;
/** Bu panelin paket sürümü (paketteki SURUM dosyasıyla aynı) */
export const PANEL_SURUMU = "2026-12-18-49";

export interface SurumDurumu {
  /** veritabanında kb_surum yok: 30u'dan eski kurulum */
  eksik: boolean;
  uyum: number;
  surum: string | null;
  /** son kurulum/yükseltme koşusu yarıda kaldı */
  yarim: boolean;
}

interface RpcHata { code?: string | null; message?: string | null }

/**
 * kb_surum çağrısının sonucunu oku. null: karar verilemez (yetki yok, ağ hatası) — panel engellenmez.
 * İşlev yoksa (PostgREST PGRST202 ya da PostgreSQL 42883) veritabanı eskidir.
 */
export function surumOku(r: { data?: unknown; error?: RpcHata | null } | null | undefined): SurumDurumu | null {
  if (!r) return null;
  const h = r.error;
  if (h) {
    const kod = String(h.code ?? "");
    const ileti = String(h.message ?? "");
    if (kod === "PGRST202" || kod === "42883" || /kb_surum.*(does not exist|bulunamad|not find)|could not find the function public\.kb_surum/i.test(ileti)) {
      return { eksik: true, uyum: 0, surum: null, yarim: false };
    }
    return null;
  }
  const d = r.data;
  if (!d || typeof d !== "object" || Array.isArray(d)) return null;
  const o = d as Record<string, unknown>;
  const uyum = typeof o.uyum === "number" && Number.isFinite(o.uyum) ? Math.trunc(o.uyum) : 0;
  const surum = typeof o.surum === "string" && /^[0-9A-Za-z._-]{3,40}$/.test(o.surum) ? o.surum : null;
  return { eksik: false, uyum, surum, yarim: o.yarim === true };
}

/** Panel açılmalı mı (false: sürüm uyarısı gösterilir) */
export function surumUyumlu(s: SurumDurumu | null, gereken = GEREKEN_UYUM): boolean {
  if (!s) return true;
  return !s.eksik && !s.yarim && s.uyum >= gereken;
}

/** 30x: pakette tek SQL dosyası var (kurulum.sql): boş veritabanına kurar, kurulu sistemde veriyi koruyarak tamamlar */
export interface SurumMetni { baslik: string; metin: string; dosya: "kurulum.sql" | null; }

/** Kullanıcıya ne söylenecek */
export function surumMetni(s: SurumDurumu, panel = PANEL_SURUMU): SurumMetni {
  if (s.yarim) {
    return {
      baslik: "Veritabanı kurulumu yarıda kalmış",
      metin: `Son koşu tamamlanmadı; panel bu hâlde güvenle açılamaz. Bu paketin (${panel}) kurulum.sql dosyasını yeniden çalıştırın: veri silinmez, kaldığı yerden tamamlanır. Hata verirse son satırlarını iletin.`,
      dosya: "kurulum.sql",
    };
  }
  const db = s.eksik ? "30u'dan eski bir sürüm" : s.surum ?? `uyum ${s.uyum}`;
  return {
    baslik: "Veritabanı bu panelin gerisinde",
    metin: `Panel ${panel}, veritabanı ${db}. Panel ile veritabanı aynı paketten olmalı. Bu paketin kurulum.sql dosyasını çalıştırın: kurulu sistemde veriler korunur, eksikler tamamlanır.`,
    dosya: "kurulum.sql",
  };
}
