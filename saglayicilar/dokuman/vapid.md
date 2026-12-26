# Web Push (VAPID)

## Ne işe yarar
Tarayıcı bildirimleri için anahtar çifti. Site aboneliklerde açık anahtarı kullanır, bot gönderirken özel anahtarla imzalar.

## Anahtarı nereden alırım
1. Bir bilgisayarda `npx web-push generate-vapid-keys` komutunu çalıştır; açık (Public) ve özel (Private) anahtarı verir.
2. Daha önce kullandığın bir anahtar çifti varsa aynısını gir; yeni çift üretirsen tarayıcılar siteyi yeniden açana dek bildirim almaz.
3. İletişim adresi olarak `mailto:destek@alanadiniz.com` biçiminde bir adres yaz.

## Panelde hangi alan ne
- **Açık anahtar**: B ile başlayan 87 karakter.
- **Özel anahtar**: 43 karakter (base64url).
- **İletişim adresi**: push servisleri sorun olursa buraya yazar.

## Sık hatalar
- **Abonelik geçersiz (410)**: tarayıcı aboneliği bitmiş; bot o aboneliği kendiliğinden siler.
- **İmza reddedildi**: açık ve özel anahtar aynı çiftten değil.

## Resmî bağlantılar
- [Web Push protokolü](https://web.dev/articles/push-notifications-overview)
