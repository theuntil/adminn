# Groq

## Ne işe yarar
Groq'un çok hızlı çıkarım servisini OpenAI uyumlu uçtan kullanır.

## Anahtarı nereden alırım
1. console.groq.com'da **API Keys** sayfasından anahtar oluştur.
2. Panelde anahtarı yaz, **Kaydet**, **Sına**; modeli listeden seç.

## Panelde hangi alan ne
- **API adresi**: hazır (`https://api.groq.com/openai/v1`).

## Sınırlar
- Ücretsiz katmanda dakikalık ve günlük token sınırları vardır.
- Groq modelleri zaman zaman emekliye ayırır; sınama erişilebilir modelleri listeler.

## Sık hatalar
- **Kimlik reddedildi (401)**: anahtar yanlış ya da iptal edilmiş.
- **Model bulunamadı**: model adı hesabında yok; sınamanın önerdiği modellerden birini seç.
- **Kota doldu (429)**: bakiye ya da dakikalık sınır; bot yeniden dener, sürerse yedek sağlayıcı ekle.

## Resmî bağlantılar
- [Groq konsolu](https://console.groq.com/keys)
- [Groq belgeleri](https://console.groq.com/docs)
