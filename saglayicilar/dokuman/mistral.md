# Mistral

## Ne işe yarar
Avrupa merkezli Mistral modellerini analiz ve çeviri için kullanır.

## Anahtarı nereden alırım
1. console.mistral.ai'de **API Keys** sayfasından anahtar oluştur.
2. Faturalandırma planını etkinleştir.
3. Panelde anahtarı yaz, **Kaydet**, **Sına**; modeli listeden seç.

## Panelde hangi alan ne
- **API adresi**: hazır (`https://api.mistral.ai/v1`).

## Sınırlar
- Ücretsiz katmanda dakikalık istek sınırı düşüktür.

## Sık hatalar
- **Kimlik reddedildi (401)**: anahtar yanlış ya da iptal edilmiş.
- **Model bulunamadı**: model adı hesabında yok; sınamanın önerdiği modellerden birini seç.
- **Kota doldu (429)**: bakiye ya da dakikalık sınır; bot yeniden dener, sürerse yedek sağlayıcı ekle.

## Resmî bağlantılar
- [Mistral konsolu](https://console.mistral.ai/api-keys)
- [Mistral belgeleri](https://docs.mistral.ai)
