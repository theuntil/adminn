# Firebase Cloud Messaging (FCM)

## Ne işe yarar
Android ve iOS uygulamalarına anlık bildirim gönderir. Servis hesabı anahtarı tarayıcıda şifrelenir; yalnız bot çözer.

## Anahtarı nereden alırım
1. console.firebase.google.com › projen › **Proje ayarları** › **Hizmet hesapları**.
2. **Yeni özel anahtar oluştur** ile JSON dosyasını indir.
3. JSON dosyasının içeriğini olduğu gibi yapıştır (ya da dosyayı seç). Dosyayı başka yerde saklama.

## Panelde hangi alan ne
- **Proje kimliği / Servis hesabı**: boşsa JSON dosyasından okunur.
- **Servis hesabı anahtarı**: JSON'un tamamı ya da yalnız private_key değeri.

## Sınırlar
- Bildirim gönderimi FCM HTTP v1 API'si ile yapılır; jeton adresi sabittir.

## Sık hatalar
- **Kimlik reddedildi**: anahtar silinmiş ya da başka projeye ait.
- **Bildirim gitmiyor**: mobil uygulama başka bir Firebase projesiyle derlenmiş; proje kimliklerini karşılaştır.

## Resmî bağlantılar
- [Firebase konsolu](https://console.firebase.google.com)
- [FCM HTTP v1 API](https://firebase.google.com/docs/cloud-messaging)
