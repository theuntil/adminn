# Anthropic Claude

## Ne işe yarar
Haber analizi ve çeviri için Claude modellerini kullanır. Anahtar yalnız api.anthropic.com'a gider.

## Anahtarı nereden alırım
1. console.anthropic.com'a gir, **API Keys** sayfasında **Create Key** ile anahtar oluştur (`sk-ant-` ile başlar).
2. **Plans & Billing** bölümünden kredi yükle ve harcama sınırı koy.
3. Panelde anahtarı yaz, **Kaydet ve sına**. Model boşsa sınama hesabındaki önerilen modeli seçer ve ona gerçek bir istek gönderir.

## Panelde hangi alan ne
- **Analiz modeli / Çeviri modeli**: boş bırakılırsa önerilen model seçilir; çeviri boşsa analiz modeli kullanılır.
- **Düşünme düzeyi**: düşünme çıktı olarak ücretlenir; haber için "Düşük" yeterli.

## Sınırlar
- Dakikalık istek ve token sınırları hesabının kullanım katmanına bağlıdır.

## Sık hatalar
- **Kimlik reddedildi (401)**: anahtar yanlış ya da iptal edilmiş.
- **Kredi yetersiz**: hesapta kredi kalmamış.
- **Aşırı yük (529)**: Anthropic geçici olarak yoğun; bot yeniden dener, sürerse yedek sağlayıcı ekle.

## Resmî bağlantılar
- [API anahtarları](https://console.anthropic.com/settings/keys)
- [Claude API belgeleri](https://docs.claude.com)
