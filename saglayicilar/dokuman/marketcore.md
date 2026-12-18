# MarketCore

## Ne işe yarar
Kendi sunucunda çalışan MarketCore'dan döviz, maden, kripto ve seri verilerini alır.

## Anahtarı nereden alırım
1. MarketCore yönetim panelinde yeni bir **gizli anahtar** oluştur: `mk_live_` ile başlar.
2. Anahtarın **quotes** ve **candles** yetkisi olmalı (seriler için candles).
3. `mk_pub_` ile başlayan anahtar tarayıcı anahtarıdır; burada çalışmaz.

## Panelde hangi alan ne
- **API adresi**: MarketCore sunucunun https adresi.
- **Gizli anahtar**: yalnız bot kullanır.

## Sınırlar
- Sunucunun kapasitesine bağlıdır.

## Sık hatalar
- **Yetki yok**: anahtarda quotes ya da candles yetkisi eksik.
- **Adres geçersiz**: http değil https kullan; adres sonunda / olmasın.
