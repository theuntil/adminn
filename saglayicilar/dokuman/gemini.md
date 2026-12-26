# Google Gemini

## Ne işe yarar
Gemini modellerini Google'ın OpenAI uyumlu ucundan analiz ve çeviri için kullanır.

## Anahtarı nereden alırım
1. aistudio.google.com'da **Get API key** ile anahtar oluştur.
2. Faturalandırmayı Google Cloud projesinde etkinleştir (ücretsiz katmanın sınırları düşüktür).
3. Panelde anahtarı yaz, **Kaydet**, **Sına**; modeli listeden seç.

## Panelde hangi alan ne
- **API adresi**: hazır (`https://generativelanguage.googleapis.com/v1beta/openai`).

## Sınırlar
- Ücretsiz katmanda istek sınırları düşüktür ve veriler modeli iyileştirmek için kullanılabilir; haber için ücretli katman önerilir.

## Sık hatalar
- **Kimlik reddedildi (401)**: anahtar yanlış ya da iptal edilmiş.
- **Model bulunamadı**: model adı hesabında yok; sınamanın önerdiği modellerden birini seç.
- **Kota doldu (429)**: bakiye ya da dakikalık sınır; bot yeniden dener, sürerse yedek sağlayıcı ekle.

## Resmî bağlantılar
- [Google AI Studio API anahtarı](https://aistudio.google.com/apikey)
- [Gemini OpenAI uyumluluğu](https://ai.google.dev/gemini-api/docs/openai)
