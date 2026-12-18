# Kişisel veri envanteri

Sürüm **2026-12-12-32**. Sistemin hangi kişisel veriyi nerede, ne için ve ne kadar tuttuğunun teknik listesi —
aydınlatma metnini ve veri işleme kaydınızı (KVKK / GDPR) hazırlarken kaynak olarak kullanın. Hukuki metin
değildir; metni siteniz adına siz (ya da hukuk danışmanınız) yazarsınız: panelde **Ayarlar › Politikalar**.

Süreler veritabanındaki zamanlanmış görevlerle uygulanır (pg_cron; yoksa işçi günde bir çalıştırır).

## Okur ve hesap

| Veri | Nerede | Amaç | Saklama | Silme / erişim |
|---|---|---|---|---|
| E-posta, ad, profil ve kapak fotoğrafı, dil, tercihler | `auth.users`, `profiles` | hesap | hesap silinene kadar | Hesabım › Hesabı sil; yönetici › Kullanıcılar |
| Giriş yöntemi (e-posta, Google, Apple, geçiş anahtarı) | `auth.identities` | giriş | hesapla | hesapla silinir |
| Oturumlar: son IP (açık), IP özeti, ülke, tarayıcı, işletim sistemi | `hesap_oturum` | oturum ve cihaz takibi, şüpheli giriş | son görülmeden 180 gün | otomatik; hesapla silinir |
| Giriş geçmişi: olay, yöntem, başarı, cihaz ve ağ özeti | `giris_gecmisi` | güvenlik, hatalı şifre kilidi | 180 gün | otomatik |
| Giriş ve doğrulama kodları (özet) | `giris_kodlari` | e-postayla giriş | 2 gün | otomatik |
| Yorum metni, IP özeti (HMAC), tarayıcı bilgisi | `comments` | yorum, kötüye kullanım | yorum silinene kadar | okur kendi yorumunu siler; yönetici |
| Beğeni, kayıt, takip, şikâyet | `article_likes`, `saved_articles`, `yorum_begenileri`, `takipler`, `sikayetler` | site işlevi | hesapla | okur geri alır; hesapla silinir |
| Bülten aboneliği: e-posta, tercihler, onay zamanı, IP özeti | `newsletter_subscribers` | bülten (çift onay) | abonelik süresince; çıkışta işaretlenir | bülten altındaki bağlantı; yönetici › Abonelik › sil |
| Bildirim cihazları (push abonelik bilgisi) | `cihazlar` | anlık bildirim | cihaz geçersizleşene ya da silinene kadar | uygulama/tarayıcı izni; yönetici |
| Kişisel bildirim kutusu | `bildirim_kutusu` | site içi bildirim | hesapla | hesapla silinir |
| Onaylanan politikalar (sürüm, zaman) | `policy_consents` | rıza kaydı | hesapla | hesapla silinir |
| Mobil uygulama kurulumu (anonim kimlik, sürüm, platform) | `uygulama_kurulumlari` | sürüm istatistiği | son görülmeden 400 gün | otomatik |
| Yükleme kotası ve yükleme denetimi (dosya yolu, sonuç) | `yukleme_kotasi`, `yukleme_denetimi` | kötüye kullanım, dosya denetimi | 7 gün / 90 gün | otomatik |

**Verilerimi indir:** okur Hesabım › **Verilerimi indir** ile yukarıdakilerin kendisine ait olanlarını JSON olarak
alır (saatte en çok 3). Şifre, kod, jeton ve özet alanları dosyaya yazılmaz.

## Ziyaretçi ve güvenlik

| Veri | Nerede | Amaç | Saklama |
|---|---|---|---|
| Canlı trafik: IP (açık), sayfa, ülke, tarayıcı, oturum kimliği | `canli_ziyaret` | anlık trafik, otomatik IP engeli | 24 saat |
| IP olayları ve engel önerileri | `ip_olay`, `ip_oneri` | saldırı tespiti | 30 gün |
| IP yasağı: özet (HMAC), maskeli ipucu, açık adres (yalnız panelden yasaklananda) | `ip_bans` | engelleme | yasak süresince; açık adres süre dolunca/kaldırılınca **90 gün** sonra silinir (Ayarlar › Güvenlik › Ham IP saklama) |
| Hız sınırı sayaçları (anahtar özet) | `hiz_sinirlari` | kaba kuvvet koruması | 2 gün |
| Tarayıcı içerik politikası raporları (adres, sorgusuz) | `csp_raporlari` | güvenlik | 30 gün |
| Panel işlem kaydı (kim, ne, ne zaman) | Kayıtlar | denetim izi | süresiz (denetim izi silinmez) |

IP özeti biberli HMAC-SHA256'dır; biber veritabanında hiçbir role açık olmayan tabloda durur. Bu bir **takma
adlandırmadır** (anonimleştirme değil): aydınlatma metninde "IP adresiniz özetlenerek saklanır" diye yazın.

## Ekip ve posta

| Veri | Nerede | Saklama |
|---|---|---|
| Ekip davetleri (e-posta, rol) | `davetler` | kabul/iptalden 30 gün |
| Personel posta kutuları ve iletiler | kendi posta sunucunuz (Stalwart) | sunucunun ayarı |
| Posta komutları ve erişim biletleri | `posta_komutlari`, `posta_erisim_biletleri` | 90 gün (trafik 7 gün) / 1 gün |

## Veriyi işleyen hizmetler

| Hizmet | Ne gider |
|---|---|
| Supabase (kendi sunucunuz) | bütün veritabanı |
| Cloudflare R2 / CDN | yüklenen görseller ve medya; ziyaretçi isteği (konum başlıkları açıksa ülke/il) |
| Yapay zekâ sağlayıcısı (OpenAI, Anthropic …) | yalnız haber metni; okur verisi gönderilmez |
| Firebase (anlık bildirim) | cihaz bildirim anahtarı ve bildirim metni |
| Google / Apple ile giriş | yalnız o yolla giren okurun kimliği |
| Kendi posta sunucunuz | sistem e-postaları ve bülten |

## Yedekler

Veritabanı dökümleri (`pg_dump`) yukarıdaki verinin hepsini içerir: şifreli ve erişimi kısıtlı yerde tutun, saklama
sürenizi aydınlatma metnine yazın. Kasa yedeği yalnız şifreleme anahtarını (parolayla şifreli) içerir, kişisel veri
içermez.
