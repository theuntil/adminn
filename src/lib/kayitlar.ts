/* ══════════════════════════════════════════════════════════════
   KAYITLAR (30k · YAMA 300) — denetim izinin saf yardımcıları

   · `aramaCoz`: kutuya yazılan metinden `ip:<adres>` süzgecini ayırır
     (prototip: başka sayfalardan `ip:` ile gelinir).
   · `csvSatirlari`: CSV dışa aktarma. Hücreler tırnaklı; formül
     enjeksiyonuna karşı `= + - @` ve sekme/satır başı ile başlayan
     hücreye `'` öneki (Excel/Sheets formül olarak çalıştırmasın).
   · `eylemAdi`: teknik eylem adının Türkçesi.
   Sınavı: test-kayitlar.ts
   ══════════════════════════════════════════════════════════════ */

export type KayitGrubu = "yayin" | "silme" | "ayar" | "sistem" | "diger";

export interface KayitSatiri {
  id: number;
  action: string;
  target: string | null;
  detail: Record<string, unknown> | null;
  created_at: string;
  ip: string | null;
  actor_id: string | null;
  actor_name: string;
  actor_username: string | null;
  actor_role: string | null;
  grup: KayitGrubu;
}

export const GRUPLAR: { k: "" | KayitGrubu; ad: string }[] = [
  { k: "", ad: "Tümü" }, { k: "yayin", ad: "Yayın" }, { k: "silme", ad: "Silme" },
  { k: "ayar", ad: "Ayar" }, { k: "sistem", ad: "Sistem" }, { k: "diger", ad: "Diğer" },
];

/** "ip:1.2.3.4 haber" → { ip: "1.2.3.4", q: "haber" } */
export function aramaCoz(ham: string): { q: string; ip: string } {
  let ip = "";
  const q = ham.replace(/(?:^|\s)ip:(\S+)/i, (_, adres: string) => { ip = adres; return " "; }).trim().replace(/\s+/g, " ");
  return { q, ip };
}

const ETIKET: Record<string, string> = {
  user_update: "Kullanıcı güncellendi", user_deleted_full: "Kullanıcı silindi", user_deleted: "Kullanıcı silindi",
  user_anonymized: "Kullanıcı anonimleştirildi", user_active: "Hesap açıldı/kapatıldı", role_change: "Rol değişti",
  account_deleted: "Hesap silindi", article_create: "Haber oluşturuldu", article_update: "Haber güncellendi",
  article_delete: "Haber silindi", article_slug: "Haber adresi değişti", draft_approve: "Haber onaylandı",
  author_publish: "Yazar yayın yetkisi", degisiklik_red: "Değişiklik reddedildi", ajans_birlestir: "Ajanslar birleştirildi",
  comment_approve_all: "Bütün yorumlar onaylandı", comment_bulk_onayla: "Yorumlar onaylandı",
  comment_bulk_reddet: "Yorumlar reddedildi", comment_bulk_sil: "Yorumlar silindi",
  settings_update: "Site ayarı değişti", settings: "Ayar değişti", maintenance_on: "Bakım modu açıldı",
  maintenance_off: "Bakım modu kapatıldı", mail_config_update: "Mail ayarı değişti", mail_settings: "Mail ayarı değişti",
  mail_send: "Mail gönderildi", mail_reply: "Mail yanıtlandı", mail_forward: "Mail iletildi", mail_delete: "Mail silindi",
  mail_template_save: "Mail şablonu kaydedildi", nav_create: "Menü öğesi eklendi", nav_update: "Menü öğesi güncellendi",
  nav_delete: "Menü öğesi silindi", nav_reorder: "Menü sırası değişti", page_create: "Sayfa oluşturuldu",
  page_update: "Sayfa güncellendi", page_delete: "Sayfa silindi", ad_create: "Reklam eklendi", ad_update: "Reklam güncellendi",
  ad_delete: "Reklam silindi", reklam_ekle: "Reklam eklendi", reklam_guncelle: "Reklam güncellendi", reklam_sil: "Reklam silindi",
  prompt_save: "AI istemi kaydedildi", ai_toggle: "AI açıldı/kapatıldı", bot_toggle: "Bot açıldı/kapatıldı",
  source_create: "Ajans eklendi", source_update: "Ajans güncellendi", source_delete: "Ajans silindi",
  category_create: "Kategori eklendi", category_update: "Kategori güncellendi", category_delete: "Kategori silindi",
  ip_ban: "IP engellendi", ip_unban: "IP engeli kaldırıldı", mfa_sifirla: "2 adımlı doğrulama sıfırlandı",
  qr_create: "QR kod oluşturuldu", qr_update: "QR kod güncellendi", qr_delete: "QR kod silindi",
  policy_create: "Politika eklendi", policy_update: "Politika güncellendi", policy_delete: "Politika silindi",
  yorum_yasagi_kondu: "Okur susturuldu", yorum_yasagi_kaldirildi: "Susturma kaldırıldı",
  posta_kutusu_olustur: "Posta kutusu oluşturuldu", davet_iptal: "Davet iptal edildi", kurulum_sihirbaz: "Kurulum adımı",
  /* 30k · yama 302: kayıtlarda geçen bütün eylemlerin Türkçe adı */
  posta_kutusu_ata: "Posta kutusu personele bağlandı", posta_takma_ekle: "Takma ad eklendi", posta_takma_sil: "Takma ad silindi",
  posta_trafik: "Posta trafiğine bakıldı", mail_iptal: "Mail gönderimi iptal edildi", mail_yeniden: "Mail yeniden kuyruğa alındı",
  mail_sync_reset: "Posta eşitlemesi sıfırlandı", ai_alan_doldur: "AI alanları dolduruldu", ai_anahtar_degisti: "AI anahtarı değişti",
  ai_anahtar_silindi: "AI anahtarı silindi", ai_baslik_doldur: "AI başlıkları dolduruldu", ai_eksik_ceviri: "Eksik çeviriler kuyruğa alındı",
  ai_field_create: "AI alanı eklendi", ai_field_delete: "AI alanı silindi", ai_field_update: "AI alanı güncellendi",
  ai_is_iptal: "AI işi iptal edildi", ai_is_beklet: "AI işi bekletildi", ai_is_devam: "AI işi sürdürüldü", ai_is_calistir: "AI işi çalıştırıldı",
  ai_settings: "AI ayarı değişti", article_author_revision: "Haber yazara düzeltmeye gönderildi", auth_temizle: "Oturum kayıtları temizlendi",
  author_stats: "Yazar istatistiği görüntülendi", bildirim_ekle: "Bildirim hazırlandı", bildirim_gonder: "Bildirim gönderildi",
  bildirim_iptal: "Bildirim iptal edildi", bildirim_kisisel_ayar: "Kişisel bildirim ayarı değişti", bildirim_test_cihaz: "Test bildirimi gönderildi",
  bot_settings: "Bot ayarı değişti", category_mapped: "Kategori eşlendi", category_unmap: "Kategori eşlemesi kaldırıldı",
  cihaz_ayir: "Cihaz hesaptan ayrıldı", cihaz_sil: "Cihaz silindi", city_create: "Şehir eklendi", city_mapped: "Şehir eşlendi",
  city_unmap: "Şehir eşlemesi kaldırıldı", city_update: "Şehir güncellendi", davet_yeniden: "Davet yeniden gönderildi",
  eslestirme_doldur: "Eşleştirmeler dolduruldu", eslestirme_otomatik: "Otomatik eşleştirme", gecis_geri_al: "Geçiş geri alındı",
  giris_kilidi_ac: "Giriş kilidi açıldı", haber_bildirim_plani: "Haber bildirimi planlandı", haber_kategori: "Haber kategorisi değişti",
  ip_anahtar_red_temizle: "IP reddi temizlendi", ip_kaldir: "IP kaydı kaldırıldı", ip_olay_anahtari_yenile: "IP olay anahtarı yenilendi",
  ip_seviye: "IP güven düzeyi değişti", kurucu_devret: "Kurucu yetkisi devredildi", kurulum_kurucu: "Kurucu hesap oluşturuldu",
  media_add: "Medya eklendi", media_caption: "Medya açıklaması değişti", media_delete: "Medya silindi",
  okur_guveni: "Okur güvenilir yapıldı", okur_guveni_kaldirildi: "Okur güveni kaldırıldı", reklam_sira: "Reklam sırası değişti",
  remap_articles: "Haberler yeniden eşlendi", saglayici_sirala: "Sağlayıcı sırası değişti", sehir_il_yapildi: "Şehir il yapıldı",
  sehir_otomatik: "Şehirler otomatik eşlendi", sikayet_yoksayildi: "Şikâyet yok sayıldı", sikayet_icerik_silindi: "Şikâyet: içerik silindi",
  sikayet_kullanici_engellendi: "Şikâyet: kullanıcı engellendi", source_social: "Ajans sosyal hesapları değişti",
  user_social: "Kullanıcı sosyal hesapları değişti", yazar_gorunurluk: "Yazar görünürlüğü değişti",
  yorum_guvenlik_degisti: "Yorum güvenliği değişti", yorum_guvenlik_duzey: "Yorum güvenlik düzeyi değişti",
  /* yama 303 */
  oturumlari_kapat: "Bütün cihazlardan çıkarıldı", eposta_dogrulandi_elle: "E-posta elle doğrulandı",
  sifre_kodu_gonder: "Şifre sıfırlama kodu gönderildi", mfa_yedek_uret: "Yedek kodlar oluşturuldu",
  mfa_yedek_kullanildi: "Yedek kodla 2 adım kapatıldı",
  /* 46: kişi sayfası */
  oturum_kapat: "Bir oturum kapatıldı", profil_oturum_kapat: "Kendi oturumunu kapattı", eposta_dogrulama_gonder: "Doğrulama bağlantısı gönderildi",
  kisi_parola_istendi: "Yeni şifre istendi", kisi_parola_belirlendi: "Yeni şifre belirlendi",
  kisi_eposta_istendi: "Giriş e-postası değişikliği istendi", kisi_eposta_degisti: "Giriş e-postası değişti",
  cihaz_durdur: "Cihaz bildirimi durduruldu", cihaz_baslat: "Cihaz bildirimi açıldı",
  posta_kutusu_sil: "Posta kutusu silindi", posta_kutusu_sifre: "Posta kutusu parolası değişti",
  degisiklik_onay: "Değişiklik onaylandı", mail_sent: "Mail gönderildi", mail_failed: "Mail gönderilemedi",
  article_author_create: "Yazar haber oluşturdu", article_author_save: "Yazar haberi kaydetti",
  /* yama 304 */
  abone_davet: "Bültene abone daveti (onay bağlantısı)", davet_olustur: "Davet gönderildi", davet_kabul: "Davet kabul edildi", davet_kurumsal: "Davete kurumsal e-posta izni",
  /* yama 306: web postası ve kutu kuralları */
  posta_baskasinin_kutusu: "Başkasının posta kutusu açıldı (salt okunur)",
  posta_baskasinin_iletisi: "Başkasının kutusunda ileti açıldı", posta_ortak_kutu: "Ortak posta kutusu açıldı",
  posta_gonderim: "Web postasından posta gönderildi", posta_kalici_silme: "Posta kalıcı silindi",
  posta_klasor_bosaltma: "Posta klasörü boşaltıldı", posta_klasor_olusturma: "Posta klasörü oluşturuldu",
  posta_klasor_adlandirma: "Posta klasörü yeniden adlandırıldı", posta_klasor_silme: "Posta klasörü silindi",
  posta_mailapi_ac: "Web postası (Mail API) anahtarı oluşturuldu", posta_mailapi_kapat: "Web postası (Mail API) anahtarı iptal edildi",
  /* yama 317i (30s): tek kaynak Stalwart */
  posta_ad_degistir: "Posta adresi değişti", posta_kota: "Posta kotası değişti", posta_gorunen_ad: "Görünen ad değişti",
  posta_dondur: "Posta hesabı donduruldu", posta_coz: "Posta hesabının dondurması kaldırıldı",
  posta_ortak_kutu_olustur: "Ortak posta kutusu açıldı", posta_grup_sil: "Ortak posta kutusu silindi", posta_grup_uye: "Ortak kutu üyeliği değişti",
  posta_liste_olustur: "Dağıtım listesi açıldı", posta_liste_guncelle: "Dağıtım listesi güncellendi", posta_liste_sil: "Dağıtım listesi silindi",
  posta_sistem_gonderen: "Sistem postası göndereni değişti", posta_eski_kayit_kaldir: "Eski posta kayıtları kaldırıldı",
  posta_kisitlama: "Gönderim sınırı uygulandı",
  /* Tur 61: kutuya birden çok kişi, kutu silme kararı, panel rengi */
  posta_paylasilan_kutu: "Paylaşılan posta kutusu açıldı", posta_erisim_ver: "Posta kutusuna kişi bağlandı",
  posta_erisim_degistir: "Posta kutusu erişimi değişti", posta_erisim_kaldir: "Posta kutusu erişimi kaldırıldı",
  posta_kutusu_sahipsiz: "Hesap silindi, posta kutusu sahipsiz kaldı", panel_varsayilan_renk: "Panelin varsayılan rengi değişti",
  hesap_haberleri_kuruma: "Silinen hesabın haberleri kuruma geçti", hesap_haberleri_sil: "Silinen hesabın haberleri silindi",
  posta_yonlendirme_ekle: "Yönlendirme eklendi", posta_yonlendirme_sil: "Yönlendirme kaldırıldı",
  posta_yonlendirme_kopya: "Yönlendirmede kopya ayarı değişti", posta_yonlendirme_onay: "Yönlendirme onayı yeniden gönderildi",
  posta_yanit_kaydet: "Otomatik yanıt kaydedildi", posta_yanit_sil: "Otomatik yanıt kapatıldı",
  posta_yakala_ekle: "Tümünü yakala açıldı", posta_yakala_sil: "Tümünü yakala kapatıldı", posta_yakala_onay: "Tümünü yakala onayı yeniden gönderildi",
  /* 30m · yama 311: ortam değişkensiz kurulum */
  kurulum_supabase: "Supabase bağlantısı kaydedildi", kurulum_web_kodu: "Web sitesi bağlantı kodu oluşturuldu",
  kurulum_web_bagla: "Web sitesi bağlandı", kurulum_web_kes: "Web sitesi bağlantısı kesildi",
  kurulum_ortam_tasima: "Eski ortam değişkenleri panele taşındı", settings_alan_adlari: "Site ve panel adresi değişti",
  /* 67 · yama 347: editörün önem puanı; eksik kalan haber kararlarının adları (yama 318) */
  haber_onem: "Haberin önem puanı değişti", haber_cocuk_karari: "Haberin çocuk kararı değişti",
  haber_duzeltme_notu: "Haberin düzeltme notu değişti", haber_incelendi: "Kaynağın değiştirdiği haber incelendi",
};

export function eylemAdi(eylem: string): string {
  return ETIKET[eylem] ?? eylem.replace(/_/g, " ");
}

function hucre(v: unknown): string {
  let s = v === null || v === undefined ? "" : typeof v === "string" ? v : JSON.stringify(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

/** CSV metni (başlık + satırlar), Excel Türkçe için UTF-8 BOM'u çağıran ekler */
export function csvMetni(satirlar: KayitSatiri[]): string {
  const bas = ["Zaman", "Kişi", "Rol", "İşlem", "Eylem kodu", "Hedef", "IP", "Ayrıntı"];
  const govde = satirlar.map((r) => [
    new Date(r.created_at).toISOString(), r.actor_name, r.actor_role ?? "", eylemAdi(r.action), r.action,
    r.target ?? "", r.ip ?? "", r.detail && Object.keys(r.detail).length ? r.detail : "",
  ].map(hucre).join(","));
  return [bas.map(hucre).join(","), ...govde].join("\r\n");
}
