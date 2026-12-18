# RSS ya da Atom akışı

## Ne işe yarar
Herhangi bir sitenin RSS 2.0, RSS 1.0 ya da Atom akışından haber alır. Yalnızca **yayın hakkın olan** akışları ekle. Görseller yalnız akışın kendi alan adından ve senin yazdığın ek alanlardan alınır.

## Bilgileri nereden alırım
1. Kaynağın sitesinde RSS adresini bul: çoğunlukla `…/rss`, `…/feed` ya da sayfa altındaki RSS simgesi.
2. Sitede atıf için kaynağın ajansını seç (haberin imzası bu adla görünür).
3. Akış parolalıysa kullanıcı adını ve parolayı da yaz.
4. **Kaydet**, ardından **Sına**.

## Panelde hangi alan ne
- **Akış adresi**: https ile başlayan tam adres.
- **Yoklama aralığı** ve **turda en fazla haber**: botun ne sıklıkla ve en çok kaç haber alacağı.
- **Sabit kategori / şehir**: akıştaki kategori yerine her habere verilecek kategori ya da şehir.
- **Ek görsel alanları**: görseller başka bir alan adındaysa (CDN), virgülle.
- **Doğrudan yayınla / Taslak olarak al**: öntanımda haberler onay kuyruğuna düşer.

## Sınırlar
- En fazla 50 RSS akışı eklenebilir.
- Çok sık yoklama kaynağın sunucusunu yorar; 5 dakikadan kısa aralık önerilmez.

## Sık hatalar
- **Biçim çözülemedi**: adres bir HTML sayfasına gidiyor; RSS adresinin kendisini yaz.
- **Görsel gelmiyor**: görseller başka alan adında; "Ek görsel alanları"na o alanı ekle.
- **Aynı haber iki kez**: kaynak haber kimliğini değiştiriyor; tekrar eşiğini yükselt.

## Resmî bağlantılar
- [RSS 2.0 belirtimi](https://www.rssboard.org/rss-specification)
