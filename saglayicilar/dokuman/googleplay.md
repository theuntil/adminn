# Google Play

## Ne işe yarar
Mobil uygulama sayfasındaki **Platform dağılımı** kartında Android satırına yayındaki (üretim kanalı) sürümü ve son değerlendirmelerin ortalama puanını getirir; kartın üstündeki **Mağaza puanı** da buradan beslenir. Rapor kovasını da verirsen aynı satırda **toplam indirme** (toplam kullanıcı kurulumu) ve mağazanın **genel puanı** görünür.

## Anahtarı nereden alırım
1. console.cloud.google.com › uygulamanın bağlı olduğu proje › **API'ler ve Hizmetler** › **Google Play Android Developer API**'yi etkinleştir.
2. **IAM ve Yönetici** › **Hizmet hesapları** › **Hizmet hesabı oluştur** (rol vermene gerek yok) › **Anahtarlar** › **Anahtar ekle** › **JSON**. İnen dosyayı sakla.
3. play.google.com/console › **Kullanıcılar ve izinler** › **Yeni kullanıcıları davet et**: hizmet hesabının e-posta adresini (…@….iam.gserviceaccount.com) yaz. **Uygulama bilgilerini görüntüleme ve toplu raporları indirme (salt okunur)** iznini ver; puan için **Yorumları yanıtlama** iznini de ekle (bot yalnız okur, yanıt göndermez; vermezsen sürüm görünür, son yorum puanı görünmez).
4. Kurulum sayıları için (isteğe bağlı) görüntüleme iznini **hesap izni** olarak ver (tek uygulamaya değil, **Hesap izinleri** sekmesinde): toplu raporlar ancak böyle okunur. Sonra Play Console › **Raporları indir** › **İstatistikler** sayfasında **Cloud Storage URI'sini kopyala** (gs://pubsite_prod_… ) ve rapor kovası alanına yapıştır.
5. JSON dosyasının içeriğini olduğu gibi yapıştır; **paket adını** (com.… biçiminde) ya da uygulamanın Google Play bağlantısını yaz.

## Panelde hangi alan ne
- **Paket adı ya da Google Play bağlantısı**: play.google.com/store/apps/details?id=com.ornek.haber adresi de kabul edilir.
- **Rapor kovası (Cloud Storage URI)**: kurulum sayıları ve genel puan için; boş bırakılırsa yalnız sürüm ve son yorum puanı okunur.
- **Servis hesabı anahtarı**: tarayıcıda şifrelenir, yalnız bot çözer; panel ve site göremez.

## Sınırlar
- Rapor kovası yoksa puan, Google'ın verdiği **son yorumların** (yaklaşık son bir hafta, yalnız yazılı yorumu olanlar) ortalamasıdır. Kova varsa mağazanın genel puanı raporlardan okunur.
- Google raporları günde bir kez ve birkaç gün gecikmeyle yayımlar: en yeni gün çoğunlukla 2–7 gün öncesidir. Kova ilk kez bağlandığında raporların oluşması birkaç gün sürebilir.
- Veri altı saatte bir tazelenir. Yeni bir hizmet hesabına izin verildikten sonra Google'ın bunu tanıması 24 saate kadar sürebilir.

## Sık hatalar
- **Google anahtarı kabul etmedi**: anahtar silinmiş ya da JSON eksik yapıştırılmış.
- **Bu uygulamaya erişim izni yok (403)**: hizmet hesabı Play Console'da davet edilmemiş ya da izni henüz işlenmedi.
- **Puan için yorum izni yok**: hizmet hesabına "Yorumları yanıtlama" izni verilmemiş; sürüm yine okunur.
- **Uygulama bulunamadı (404)**: paket adı yanlış ya da uygulama bu geliştirici hesabında değil.
- **Rapor kovasına erişim yok (403)**: görüntüleme izni hesap düzeyinde verilmemiş ya da kova adı başka bir geliştirici hesabının.
- **Rapor bulunamadı**: kova adı ya da paket adı yanlış; yeni bağlanan hesapta raporlar henüz oluşmamış olabilir.

## Resmî bağlantılar
- [Google Play Console](https://play.google.com/console)
- [Google Play Developer API](https://developers.google.com/android-publisher)
- [Raporları indirme ve dışa aktarma](https://support.google.com/googleplay/android-developer/answer/6135870)
