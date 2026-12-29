# Piyasalar

## Ne işe yarar
Döviz, maden, kripto, altın türleri ve döviz serilerini tek API'den verir. Bot verileri belirli aralıklarla çeker ve anlık tabloya yazar; site ve mobil uygulama yalnız bu tabloyu okur, API anahtarı okura hiç gitmez.

## Anahtarı nereden alırım
1. Piyasa veri sağlayıcının sana verdiği **API anahtarını** (x-api-key) al.
2. Sağlayıcı IP izni istiyorsa sunucunun çıkış IP adresini bildir.
3. Adres boş kalırsa sağlayıcının öntanımlı adresi (piyasa.rovandcloud.com) kullanılır.

## Panelde hangi alan ne
- **API adresi**: sağlayıcı başka bir adres verdiyse buraya yaz (https).
- **API anahtarı**: tarayıcıda şifrelenir; yalnız bot çözer.

## Sınırlar
- Sağlayıcının istek sınırı sözleşmene bağlıdır; birden çok piyasa sağlayıcısı ekleyip yedek sırası verebilirsin.

## Sık hatalar
- **Kimlik reddedildi**: anahtar yanlış ya da süresi dolmuş.
- **Veri eski**: bot kapalı olabilir; Ayarlar › Altyapı'dan süreçleri denetle.

## Resmî bağlantılar
- [Piyasalar API](https://piyasa.rovandcloud.com)
