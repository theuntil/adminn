/* ══════════════════════════════════════════════════════════════
   HATA DİLİ — veritabanı / ağ hatası → yöneticinin anlayacağı Türkçe

   ⚠ Panel her yerde `t.error(error.message)` gösteriyordu: kural
     ihlalinde yönetici "new row for relation site_settings violates
     check constraint chk_ss_hero" okuyordu. Kendi fonksiyonlarımızın
     mesajları zaten Türkçe (22023, P0001) — onlar olduğu gibi geçiyor.
   ══════════════════════════════════════════════════════════════ */

/** Supabase/PostgREST hatasının kullandığımız kısmı */
export interface VeriHatasi {
  code?: string | null;
  message?: string | null;
  details?: string | null;
}

/**
 * Kısıt adı → yöneticiye gösterilecek sebep.
 * ⚠ Sınırlar veritabanındaki kısıtlarla AYNI olmalı
 *   (`site_settings`, `ai_settings`). Kısıt değişirse burası da.
 */
const KISIT: Record<string, string> = {
  chk_ss_hero: "Manşet sayısı 1 ile 12 arasında olmalı.",
  chk_ss_catcount: "Kategori başına haber sayısı 1 ile 24 arasında olmalı.",
  chk_ss_clen: "En fazla karakter 100 ile 20.000 arasında olmalı.",
  chk_ss_crate: "Saatlik yorum hakkı 1 ile 200 arasında olmalı.",
  chk_ss_speed: "Piyasa şeridi hızı 5 ile 300 saniye arasında olmalı.",
  chk_ss_diller: "Varsayılan dil, açık diller arasında olmalı.",
  chk_ss_locale: "Geçersiz dil seçimi.",
  site_settings_ads_rail_speed_sec_check: "Şerit hızı 0,4 ile 20 saniye arasında olmalı.",
  site_settings_ads_siralama_chk: "Geçersiz sıralama seçimi.",
  site_settings_sd_gun: "Son dakika süresi 0 ile 365 gün arasında olmalı.",
  site_settings_son_dakika_hiz_chk: "Son dakika hızı 1,5 ile 30 saniye arasında olmalı.",
  site_settings_store_url: "Mağaza adresi https:// ile başlamalı (ör. https://apps.apple.com/…).",
  site_settings_sunum_platform_chk: "Platform oranlarının toplamı %100'ü geçemez.",
  site_settings_sunum_sinir_chk: "Günlük en fazla değer, en az değerden küçük olamaz.",
  site_settings_sunum_dagilim_chk: "Dağılım biçimi bozuk.",
  /* AI ve bot ayarları — pencereler bu sınırları zaten denetliyor */
  chk_email: "Geçerli bir e-posta adresi gir.",
  ai_baslik_dilleri_ok: "Başlık dilleri listesi geçersiz.",
  chk_ai_out: "En fazla çıktı 500 ile 32.000 arasında olmalı.",
  chk_poll_dolu: "Kuyruk doluyken bekleme 0,2 ile 60 saniye arasında olmalı.",
  chk_poll_bos: "Kuyruk boşken bekleme 5 ile 600 saniye arasında olmalı.",
  chk_acool: "Aynı hata için bekleme 1 ile 1440 dakika arasında olmalı.",
  /* Posta ayarları */
  mail_daily_range: "Günlük tavan 0 ile 200.000 arasında olmalı.",
  mail_smtp_port_ok: "SMTP portu 1 ile 65535 arasında olmalı.",
  mail_imap_port_ok: "IMAP portu 1 ile 65535 arasında olmalı.",
  mail_batch_range: "Parti boyutu 1 ile 200 arasında olmalı.",
  mail_settings_sys_smtp_port_check: "Sistem postası portu 1 ile 65535 arasında olmalı.",
  /* Davet ve haber bildirimi (yama 276 · bölüm 20, 22) */
  davetler_eposta_bicim: "Geçerli bir e-posta adresi yazın.",
  davetler_bekleyen_eposta_idx: "Bu adrese zaten bekleyen bir davet var.",
  hbp_baslik_uzunluk: "Bildirim başlığı en fazla 120 karakter olabilir.",
  hbp_metin_uzunluk: "Bildirim metni en fazla 300 karakter olabilir.",
  ss_push_davet_ilk_sn: "İlk gösterim 0–300 saniye arasında olmalı.",
  ss_push_davet_tekrar_sn: "Sonraki gösterim 0–600 saniye arasında olmalı.",
  ss_push_davet_bekleme_gun: "Tekrar sorma aralığı 1–365 gün arasında olmalı.",
  ss_push_davet_en_cok: "En fazla sorma sayısı 1–20 arasında olmalı.",
  ss_push_davet_yer: "Gösterim yeri geçersiz.",
};

/** Veritabanı / ağ hatasını yöneticinin anlayacağı Türkçeye çevirir */
export function hataMetni(e: VeriHatasi | null | undefined): string {
  if (!e) return "Kaydedilemedi.";
  const kod = e.code ?? "";
  const mesaj = e.message ?? "";

  if (kod === "23514") {
    const ad = /constraint "([^"]+)"/.exec(mesaj)?.[1] ?? "";
    return KISIT[ad] ?? "Bu değer kurala uymuyor.";
  }
  /* Benzersizlik: bilinen dizin adı varsa anlamlı metin; kendi mesajlarımız olduğu gibi geçer */
  if (kod === "23505") {
    const ad = /constraint "([^"]+)"/.exec(mesaj)?.[1] ?? "";
    if (ad) return KISIT[ad] ?? "Bu kayıt zaten var.";
  }
  if (kod === "22P02") return "Sayı ya da biçim geçersiz.";
  if (kod === "22003") return "Sayı izin verilen sınırın dışında.";
  if (kod === "22007" || kod === "22008") return "Tarih geçersiz.";
  if (kod === "23502") return "Bu alan boş bırakılamaz.";
  /*
   * ⚠ KENDİ YETKİ MESAJLARIMIZ GEÇİYOR. Her 42501 "yetkin yok"
   *   diye gösteriliyordu; "Kurucu hesabını yalnız kurucu
   *   değiştirebilir", "Son yönetici rolden çıkarılamaz" gibi
   *   NEDEN söyleyen mesajlar kayboluyordu. Ham Postgres izin
   *   hatası ("permission denied for table …") ve kısa "Yetkisiz"
   *   yine genel metne çevriliyor.
   */
  if (kod === "42501") {
    if (/^giri[sş] gerekli$/i.test(mesaj.trim())) return "Oturumun süresi doldu. Sayfayı yenileyip tekrar dene.";
    const kendi = mesaj && !/permission denied|must be owner|row-level security|^yetkisiz$/i.test(mesaj.trim());
    return kendi ? mesaj : "Bu işlem için yetkin yok.";
  }
  if (kod === "PGRST301" || /jwt/i.test(mesaj)) return "Oturumun süresi doldu. Sayfayı yenileyip tekrar dene.";
  if (/failed to fetch|networkerror|load failed|fetch failed/i.test(mesaj)) {
    return "Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.";
  }
  /* Kendi fonksiyonlarımızın mesajları zaten Türkçe (22023, P0001) */
  return mesaj || "Kaydedilemedi.";
}
