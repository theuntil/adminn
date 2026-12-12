# DeepSeek

## Ne işe yarar
DeepSeek modellerini OpenAI uyumlu uçtan analiz ve çeviri için kullanır.

## Anahtarı nereden alırım
1. platform.deepseek.com'da **API Keys** sayfasından anahtar oluştur.
2. Hesaba bakiye yükle.
3. Panelde anahtarı yaz, **Kaydet**, **Sına**; modeli listeden seç.

## Panelde hangi alan ne
- **API adresi**: hazır (`https://api.deepseek.com/v1`).

## Sınırlar
- Yoğun saatlerde yanıt süresi uzayabilir.

## Sık hatalar
- **Kimlik reddedildi (401)**: anahtar yanlış ya da iptal edilmiş.
- **Model bulunamadı**: model adı hesabında yok; sınamanın önerdiği modellerden birini seç.
- **Kota doldu (429)**: bakiye ya da dakikalık sınır; bot yeniden dener, sürerse yedek sağlayıcı ekle.

## Resmî bağlantılar
- [DeepSeek platformu](https://platform.deepseek.com/api_keys)
- [DeepSeek API belgeleri](https://api-docs.deepseek.com)
