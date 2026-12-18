# OpenRouter

## Ne işe yarar
Yüzlerce modele tek anahtarla erişim sağlayan OpenAI uyumlu ağ geçidi. Analiz ve çeviri için kullanılır.

## Anahtarı nereden alırım
1. openrouter.ai'de hesap aç ve **Keys** sayfasında yeni anahtar oluştur.
2. **Credits** bölümünden bakiye yükle.
3. Panelde anahtarı yaz, **Kaydet**, **Sına**; modeli listeden seç.

## Panelde hangi alan ne
- **API adresi**: hazır (`https://openrouter.ai/api/v1`).
- **Modeller**: OpenRouter'da modeller `sağlayıcı/model` biçimindedir; sınamanın listesinden seç.

## Sınırlar
- Ücretsiz modellerde günlük istek sınırı düşüktür.
- Fiyatlar modele göre değişir; Yapay zekâ sayfasındaki kullanımı izle.

## Sık hatalar
- **Kimlik reddedildi (401)**: anahtar yanlış ya da iptal edilmiş.
- **Model bulunamadı**: model adı hesabında yok; sınamanın önerdiği modellerden birini seç.
- **Kota doldu (429)**: bakiye ya da dakikalık sınır; bot yeniden dener, sürerse yedek sağlayıcı ekle.

## Resmî bağlantılar
- [API anahtarları](https://openrouter.ai/settings/keys)
- [OpenRouter belgeleri](https://openrouter.ai/docs)
