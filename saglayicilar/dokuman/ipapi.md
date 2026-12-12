# IP Yönetim API

## Ne işe yarar
Panelde verdiğin IP engellerini sunucunun güvenlik duvarına ve Cloudflare'e yazan yönetim servisine bağlanır. Anahtar tarayıcıda şifrelenir; yalnız bot çözer.

## Bilgileri nereden alırım
1. Sunucundaki IP yönetim servisinin adresini ve **x-api-key** anahtarını servisi kuran kişiden al (64 karakterlik küçük harf onaltılık).
2. Servis aynı sunucudaysa adres `http://172.17.0.1:8787` olabilir; başka sunucudaysa yalnız https kabul edilir.
3. **Kaydet**, ardından **Sına**.

## Panelde hangi alan ne
- **API adresi**: servisin adresi.
- **Zaman aşımı**: en az 30 sn; servis Cloudflare eşitlemesini bekleyip yanıt verir.

## Sınırlar
- 15 dakikada 5 hatalı anahtar denemesi API'yi bütün projeler için 1 saat kilitler: anahtarı yapıştırırken dikkat et.

## Sık hatalar
- **Kimlik reddedildi**: anahtar yanlış; art arda denemekten kaçın (kilit).
- **Bağlantı kurulamadı**: servis kapalı ya da adres yanlış.
