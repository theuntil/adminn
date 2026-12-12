# Cloudflare

## Ne işe yarar
Silinen görsel ve videoları Cloudflare önbelleğinden de düşürür (yüklemeler uzun süre önbellekte tutulur). Belirteç tarayıcıda şifrelenir; yalnız bot çözer.

## Anahtarı nereden alırım
1. dash.cloudflare.com › **My Profile** › **API Tokens** › **Create Token** › **Custom token**.
2. İzinler: **Zone › Cache Purge › Purge**. IP engelleri de Cloudflare'e yazılacaksa **Zone › Firewall Services › Edit**.
3. Kaynak olarak yalnız sitenin alan adını seç.
4. **Zone ID**: alan adının **Overview** sayfasında, sağ alttaki API bölümünde.

## Panelde hangi alan ne
- **Zone kimliği**: 32 karakterlik alan adı kimliği.
- **API belirteci**: yalnız gereken izinlerle, yalnız bu alan adı için.

## Sınırlar
- Önbellek temizleme isteklerinin dakikalık sınırı vardır; bot silmeleri toplu gönderir.

## Sık hatalar
- **Kimlik reddedildi (403)**: belirteçte Cache Purge izni yok ya da başka alan adına bağlı.
- **Zone bulunamadı**: Zone ID yanlış kopyalanmış.

## Resmî bağlantılar
- [Cloudflare API belirteçleri](https://dash.cloudflare.com/profile/api-tokens)
- [Belirteç oluşturma](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
