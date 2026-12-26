# Diğer OpenAI uyumlu servis

## Ne işe yarar
OpenAI'nin sohbet API'siyle konuşan herhangi bir servisi (kendi vLLM ya da Ollama sunucun, bir yapay zekâ ağ geçidi…) analiz ve çeviri için kullanır.

## Anahtarı nereden alırım
1. Servisin panelinden bir **API anahtarı** al.
2. Servisin belgesindeki **taban adresi** bul: çoğunlukla `…/v1` ile biter.
3. Panelde adresi ve anahtarı yaz, **Kaydet**, **Sına**; modeli sınamanın listesinden seç.

## Panelde hangi alan ne
- **API adresi**: https ile başlayan taban adres. Adres değişirse anahtar yeniden girilir (anahtar adrese bağlı şifrelenir).
- **JSON modu**: servis desteklemiyorsa bot kendisi kapatıp yeniden dener.

## Sınırlar
- Özel ağ adresleri (127.0.0.1, 10.x, 192.168.x) güvenlik nedeniyle kabul edilmez.
- En fazla 20 uyumlu servis eklenebilir.

## Sık hatalar
- **404**: adres `/v1` ile bitmiyor ya da yanlış yol.
- **Model bulunamadı**: model adı servisin listesinde yok.

## Resmî bağlantılar
- [OpenAI sohbet API'si başvurusu](https://platform.openai.com/docs/api-reference/chat)
