# Stalwart (kendi posta sunucunuz)

## Ne işe yarar
E-postanın tek kaynağıdır. Personel hesaplarını açar ve yönetir (parola, takma ad, kota, dondurma, silme, ortak kutu, dağıtım listesi, yönlendirme, otomatik yanıt). Paneldeki web postası ve sitenin sistem postaları (doğrulama, şifre sıfırlama, davet, bülten, rapor) da aynı sunucudan gider. Başka e-posta sağlayıcısı yoktur: sunucuya ulaşılamazsa sistem postaları kuyrukta bekler ve sunucu dönünce gider.

## Anahtarı nereden alırım
1. Stalwart web arayüzünde (https://mail.alanadiniz.com/admin) **Directory › Accounts › Create** ile bir servis hesabı aç (ör. panel-api); rolü **Administrator** olsun. Kişisel yönetici hesabınızı kullanmayın.
2. Çıkış yapıp bu hesapla giriş yap: **Account › Credentials › API Keys › Create**. Permissions: **Inherit**. Allowed IPs: panelin sunucusunun IP'si.
3. Ekranda bir kez görünen anahtarı (API_…) buraya yapıştır ve **Bağlan ve sına**'ya bas.

## Panelde hangi alan ne
- **Sunucu adresi**: Stalwart'ın https adresi (ör. https://mail.alanadiniz.com), yol olmadan.
- **Alan adı**: personel adresleri ad@bu-alan olur.
- **Gönderen adresi**: Ayarlar › E-posta › Genel › Ayarlar'dan seçilir; Stalwart'taki bir hesap ya da takma ad olmalı. Parolası gerekmez. Seçilmeden sistem postaları gitmez.
- **Yeni hesap kotası**: panelden açılan hesabın disk kotası (MB; 0 sınırsız).
- **Saatlik gönderim sınırı**: gönderen başına; Stalwart'ta bir gönderim kısıtı kuralı olarak uygulanır; gönderen adresi (sistem postaları) bu sınıra girmez.

## Sınırlar
- Anahtar yalnız botta çözülür; panel ve tarayıcı görmez. Bot yalnız bu sunucuya istek atar.
- Başka bir kişinin kutusunu panelde yalnız sahip ve yöneticiler açar: salt okunur, gerekçe istenmez, kutu sahibine bildirim gitmez; her açılış denetim kaydına yazılır. Kurucunun kutusunu yalnız kurucu açar.
- Gönderim izleme günlükleri (teslim raporları) Stalwart'ın ücretli sürümündedir; panel geri dönen postaları gönderen kutusundaki teslim raporlarından okur.

## Sık hatalar
- **Kimlik reddedildi (401)**: anahtar yanlış, süresi dolmuş ya da Allowed IPs panelin IP'sini içermiyor.
- **Yetki yok (403)**: servis hesabının rolü Administrator değil; başka kutuya erişim için impersonate yetkisi gerekir.
- **Alan adı bulunamadı**: Stalwart'ta bu alan adı tanımlı değil (Directory › Domains).
- **Sunucuya bağlanılamadı**: adres https değil, yanlış ya da sunucu herkese açık değil.

## Resmî bağlantılar
- [Stalwart belgeleri](https://stalw.art/docs)
- [API anahtarları](https://stalw.art/docs/auth/authentication/api-key/)
