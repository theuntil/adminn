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
 *  329 (46: kişi sayfası uçları, şifre/e-posta bileti, reklam görseli nötr klasör, TikTok ve Facebook gömüleri) = 332 ·
 *  333 (53: medya silme yeniden kuyrukta ve yetim taraması, kayıtta kullanıcı adı, posta kutusu ayarı ve şablonu) = 336 ·
 *  334 (54: ana sayfa sıraları ve video rafı kalıcı, menüde beş kategori) = 337 ·
 *  335 (55: künye listesi, imtiyaz sahibi sayfası, haber adresi ve eski adres yönlendirmesi, hesap silmede haber kararı
 *  ve posta kutusu, mağaza düz ayarı) = 338 ·
 *  336 (56: yeni haber eski adresleri almaz, künye hesap satırı yalnız ekip/yazar) = 339 ·
 *  337 (57: haberde kısmi kayıt — hızlı işlemler yalnız durumu gönderir; anahtarsız servisler yeni kurulumda açık) = 340 ·
 *  338 (58: biçimli haber metni, metin içi görsel ve haber kartı; gövde doğrulaması ve düz metni) = 341 ·
 *  339 (59: istatistik izni — yazarın kendi haberi, izinsize sayı yok; panel özeti izinleri; yayında olmayan haberin çevirisi) = 342 ·
 *  340 (60: yazar kaydında çocuk kararı; başkasının posta kutusu gerekçesiz ve bildirimsiz, 60 dk bilet) = 343 ·
 *  341 (61: posta kutusuna birden çok kişi, parolayı yalnız sahip görür, hesap silmede kutu kararı, yeni e-posta
 *  bildirimi, kişinin panel rengi ve teması) = 344 ·
 *  342 (62: kurumun panel rengi oturumsuz okunur — giriş, davet ve kurulum ekranı kurumun renginde) = 345 ·
 *  343 (63: davet penceresinin kurumsal posta yoklaması hatasız; yapay zekâ ek alan tanımları okura kapalı) = 346 ·
 *  344 (64: kaynağın fotoğraf ve video kalitesi medya işçisine; haber ayrıntısında yorum yanıtı; yazarın bekleyen
 *  değişikliğinin tam ayrıntısı) = 347 · 345 (65: yorum sorguları büyük veride — dizin, sayaç, haber ayrıntısında
 *  yorum sayısı) = 348 · 346 (66: profil oturumları, erişim kayıtları ve cihaz özeti, yapay zekâ görev talimatı ve kuralları,
 *  bildirim bağlantısı ve önizlemesi) = 349 · 347 (67: editörün önem puanı, Erişim'in platform dağılımı) = 350 · 348 (68: bekleyen
 *  sürümde medya ve konum, haber süzgeci, mail gizliliği, servis ayarı tek yerde) = 351 · 349 (69: kayan reklam web ve
 *  mobil uygulamada ayrı açılır, uygulama akış bandı) = 352 · 350 (70: reklam gösterimi ve yerleşim tıklaması
 *  sayılır) = 353 · 351 (73: kayıtlı hesaba ekip daveti ve kişiye özel izinler, metinde video/ses/dosya, piyasa
 *  verisinin kaynağı) = 354 · 352 (74: hesap e-postası ve oturumla şifre değişimi, piyasa serisi, mobil girişler, şikâyette
 *  yazar, il okuma, kategori/şehir vitrini, konu dosyaları ve medya arşivi) = 355 · 353 (75: konu belgeleri ve özeti,
 *  konu silinince dosyaların kuyruğa girmesi, takılı posta isteğinin yeniden kullanılmaması) = 356 ·
 *  354 (76: profil görseli yükleme bileti, silinen konunun takipleri, uzun konu açıklaması) = 357 ·
 *  355 (77: profil görseli için siteden bağımsız ikinci yol) = 358 ·
 *  356 (78: akış sırası panelden, seçilen piyasa değerlerinin geçmişi, haberin yapay zekâ alanları elle) = 359) */
export const GEREKEN_UYUM = 359;
/** Bu panelin paket sürümü (paketteki SURUM dosyasıyla aynı) */
export const PANEL_SURUMU = "2026-12-28-78";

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
