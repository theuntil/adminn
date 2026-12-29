# Anadolu Ajansı (AA)

## Ne işe yarar
AA'nın abone haber API'sinden (api.aa.com.tr) haber, fotoğraf ve isteğe bağlı video alır. Haberler seçtiğin dil, kategori, öncelik ve paketlere göre süzülür; fotoğraflar abonelikteki boyutta indirilip kendi depona (R2) yazılır, okura AA bağlantısı verilmez.

## Bilgileri nereden alırım
1. AA'nın abonelik (pazarlama) biriminden **API kullanıcı adı** ve **parola** iste. Bu bilgiler AA ile yaptığın sözleşmeye bağlıdır; herkese açık bir kayıt sayfası yoktur.
2. AA erişimi IP iznine bağladıysa sunucunun **çıkış IP adresini** AA'ya bildir. Sınama botun kendi IP adresinden yapılır.
3. Panelde kullanıcı adını ve parolayı yaz, **Kaydet**, ardından **Sına**.

## Panelde hangi alan ne
- **Dil, kategoriler, öncelikler, paketler**: listeden seç (AA'nın kodları adlarıyla gösterilir). Hiçbiri seçili olmayan süzgeç "hepsi" demektir; dilde en az biri seçilir.
- **Son dakika sayılan öncelikler**: bu önceliklerdeki haber son dakika olarak işaretlenir.
- **Yoklama aralığı**: botun AA'ya kaç saniyede bir soracağı (en az 30 sn).
- **İlk turda geriye bakış**: bağlantı ilk açıldığında kaç dakika geriye gidileceği.
- **Fotoğraf boyutu**: abonelikte baskı (print) boyutu varsa otomatik olarak o seçilir.
- **Doğrudan yayınla / Taslak olarak al**: kapalıysa haberler onay kuyruğuna düşer.

## Sınırlar
- İstekler arasında en az 500 ms beklenir (AA kuralı).
- Fotoğraf ve video indirmeleri abonelik kotandan düşer; video varsayılan olarak kapalıdır.

## Sık hatalar
- **Kimlik reddedildi**: kullanıcı adı ya da parola yanlış, ya da abonelik süresi dolmuş. AA'ya danış.
- **Erişim engellendi (403)**: sunucunun IP adresi AA'nın izin listesinde değil.
- **Haber gelmiyor**: süzgeçler çok dar olabilir; kategori ve öncelik alanlarını boşaltıp yeniden sına.

## Resmî bağlantılar
- [Anadolu Ajansı](https://www.aa.com.tr)
