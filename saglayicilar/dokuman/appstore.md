# App Store

## Ne işe yarar
Mobil uygulama sayfasındaki **Platform dağılımı** kartında iOS satırına mağazadaki güncel sürümü, ortalama puanı ve değerlendirme sayısını getirir; kartın üstündeki **Mağaza puanı** da buradan beslenir. App Store Connect API anahtarını da verirsen aynı satırda uygulamanın **toplam indirme sayısı** (yayınlandığından bu yana) görünür.

## Bilgileri nereden alırım
1. App Store'da uygulamanın sayfasını aç (ör. apps.apple.com/tr/app/…/id1234567890), adresin tamamını kopyala ya da yalnız `id` sonrasındaki rakamları al. Sürüm ve puan için bu yeter; anahtar gerekmez.
2. İndirme sayıları için (isteğe bağlı) appstoreconnect.apple.com › **Kullanıcılar ve Erişim** › **Entegrasyonlar** › **App Store Connect API** › **Ekip Anahtarları** sekmesine gir. Hesap sahibi ilk kez **Erişim iste** demeli.
3. **Anahtar oluştur** (+): bir ad yaz, erişim olarak **Finans** seç (Satış ve Raporlar ya da Yönetici de olur). Kişisel (bireysel) anahtar satış raporlarını okuyamaz; ekip anahtarı gerekir. Oluşan satırdaki **Anahtar kimliğini** (10 karakter) ve listenin üstündeki **Issuer ID**'yi kopyala.
4. **API anahtarını indir**: AuthKey_….p8 dosyası yalnız bir kez indirilebilir. Bir metin düzenleyiciyle aç, tamamını (BEGIN ve END satırlarıyla) özel anahtar alanına yapıştır.
5. **Satıcı numarası**: App Store Connect › **Ödemeler ve Mali Raporlar** sayfasının sol üstündeki rakamlar.

## Panelde hangi alan ne
- **App Store bağlantısı ya da uygulama kimliği**: mağaza sayfasının adresi ya da rakamlardan oluşan kimlik.
- **Mağaza ülkesi**: puan ve sürüm hangi ülke mağazasından okunsun (öntanımlı Türkiye, `tr`).
- **Issuer ID**, **Anahtar kimliği**, **Satıcı numarası**, **Özel anahtar (.p8)**: indirme sayıları için; dördü birlikte girilir. Hiçbiri girilmezse yalnız sürüm ve puan okunur.
- Özel anahtar tarayıcıda şifrelenir, yalnız bot çözer; panel ve site göremez, bir daha gösterilmez. Değiştirmek için yenisini yapıştırman yeter.

## Sınırlar
- Sürüm ve puan altı saatte bir tazelenir; yeni sürümün Apple'ın aramasına yansıması birkaç saat sürebilir.
- Toplam indirme Apple'ın satış özetlerinden hesaplanır (ilk indirmeler; iadeler düşülür): geçmiş yıllar yıllık, bu yılın geçmiş ayları aylık, bu ay günlük özetten. İlk okumada geçmiş raporlar alınır (birkaç dakika "Hesaplanıyor"); sonra yalnız yeni günler okunur. Bir günün raporu ertesi sabah (Pasifik saatiyle 05.00 civarı) hazır olur; bu yüzden toplam düne kadardır.
- Anahtar yalnız rapor okumak için kullanılır; bot App Store Connect'te hiçbir şeyi değiştirmez.

## Sık hatalar
- **Uygulama bulunamadı**: kimlik yanlış ya da uygulama seçilen ülkenin mağazasında yayında değil; ülkeyi değiştirip yeniden sına.
- **Puan görünmüyor**: o ülkede henüz yeterli değerlendirme yok.
- **Anahtar kabul edilmedi (401)**: Issuer ID, anahtar kimliği ve .p8 dosyası aynı anahtarın olmalı; anahtar iptal edildiyse yenisini oluştur.
- **Satış raporlarına erişim yok (403)**: anahtar ekip anahtarı olmalı ve erişimi Finans, Satış ve Raporlar ya da Yönetici olmalı.
- **İstek reddedildi (400)**: satıcı numarası yanlış; Ödemeler ve Mali Raporlar sayfasındaki numarayı gir.
- **Özel anahtar okunamadı**: .p8 dosyasının yalnız bir kısmı yapıştırılmış; dosyanın tamamını yapıştır.

## Resmî bağlantılar
- [App Store Connect](https://appstoreconnect.apple.com)
- [App Store Connect API anahtarları](https://developer.apple.com/documentation/appstoreconnectapi/creating-api-keys-for-app-store-connect-api)
- [Satış ve Eğilimler raporlarını indirme](https://developer.apple.com/documentation/appstoreconnectapi/get-v1-salesreports)
- [Raporların içeriği](https://developer.apple.com/help/app-store-connect/view-sales-and-trends/download-and-view-reports)
- [iTunes Search API](https://performance-partners.apple.com/search-api)
