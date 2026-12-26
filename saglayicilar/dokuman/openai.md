# OpenAI

## Ne işe yarar
Haber analizi (özet, önem puanı, çocuğa uygunluk, etiketler) ve çeviri için OpenAI modellerini kullanır. Anahtar tarayıcıda şifrelenir ve yalnız api.openai.com'a gider.

## Anahtarı nereden alırım
1. platform.openai.com'a gir, **API keys** sayfasında **Create new secret key** ile anahtar oluştur (`sk-` ile başlar). Anahtar yalnız bir kez gösterilir.
2. **Billing** bölümünde ödeme yöntemi ekle ve aylık harcama sınırı koy.
3. Panelde anahtarı yaz, **Kaydet ve sına**. Model boşsa sınama hesabındaki önerilen modeli (haber için ucuz ve hızlı olanı) seçer, ona gerçek bir istek gönderir; başarılıysa yapay zekâ açılır.

## Panelde hangi alan ne
- **Analiz modeli / Çeviri modeli**: boş bırakılırsa önerilen model seçilir; başkasını istersen sınamanın önerdiği modellerden seç. Çeviri boşsa analiz modeli kullanılır.
- **Düşünme düzeyi**: akıl yürüten modellerde; düşünme çıktı olarak ücretlenir, haber için "Düşük" yeterli.
- **Organizasyon**: birden çok organizasyonun varsa `org-…` kimliği (isteğe bağlı).

## Sınırlar
- İstek ve dakikalık token sınırları hesabının kullanım katmanına bağlıdır.
- Harcama, Yapay zekâ sayfasındaki kullanım tablosunda görünür.

## Sık hatalar
- **Kimlik reddedildi (401)**: anahtar yanlış, silinmiş ya da başka projeye ait.
- **Kota doldu (429)**: ödeme yöntemi yok ya da aylık sınıra ulaşıldı.
- **Model bulunamadı**: seçilen model hesabında yok ya da OpenAI kapattı (11 Aralık 2026'da gpt-5, gpt-5-mini ve gpt-5-nano kapatıldı); sınamanın önerdiği modellerden birini seç.
- **İstek reddedildi (400)**: model bir ayarı desteklemiyor. İşçi sıcaklık, düşünme düzeyi ve token sınırını modele göre kendisi uyarlar; sürerse farklı bir model seç.

## Resmî bağlantılar
- [API anahtarları](https://platform.openai.com/api-keys)
- [OpenAI API belgeleri](https://platform.openai.com/docs)
