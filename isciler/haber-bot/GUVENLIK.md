# Güvenlik

Sürüm **2026-12-12-32**. Sayılar boş veritabanına yapılan kurulumdan ölçüldü (`select public.kb_guvenlik_olcum();`);
kendi sisteminizde aynı sorguyla ya da panelde **Ayarlar › Güvenlik › Durum**'da görürsünüz.

## Ölçülen durum

| Ölçü | Değer | Anlamı |
|---|---|---|
| Tablo | 186 | hepsinde satır güvenliği (RLS) açık — `rlssiz_tablo` boş |
| Politika | 113 | politikası olmayan tablo yalnız yetki denetimli işlevlerden okunur |
| Tanımlayıcı haklı işlev | 1014 | hepsinde sabit `search_path` — `yolsuz_tanimlayici` boş |
| Anonim çağrılabilen işlev | 95 | beyaz listeyle birebir (`kb_anon_beyaz_liste()`); fazlası kurulumda hata verir |
| Kurulum sınavı | 311 | her `kurulum.sql` koşusunun sonunda; biri kalırsa sürüm "yarım" işaretlenir |

Oturumlu kullanıcının çağırabildiği her tanımlayıcı işlev ya `kb_yetki(...)` ile izin denetler ya da
`kb_yetki_istisna` tablosunda gerekçesiyle (herkese açık, kendi verisi, yardımcı) listelidir; kurulumdaki yetki
taraması (S231) ikisinden birini sağlamayan işlevi reddeder.

## Katmanlar

**Sırlar.** Panelde girilen anahtarlar kasada şifreli (AES-256-GCM, kasa anahtarı yönetim konteynerinin `veri`
biriminde, yalnız root). Panel süreci servis anahtarını ve kasa anahtarını görmez; panel, bot ve kimlik ayrı Linux
kullanıcılarıyla çalışır; konteyner bütün yetkileri bırakır (`cap_drop: ALL`, yalnız CHOWN, FOWNER, SETUID, SETGID,
KILL geri alınır; `no-new-privileges`). Kasa anahtarı panelden parolalı yedeklenir (scrypt + AES-256-GCM); disk
kaybında `KB_KASA_YEDEGI` + `KB_KASA_YEDEK_PAROLASI` ile geri yüklenir.

**Servisler arası.** Kimlik servisi (8081) panelin iç sırrını yalnız aynı konteynerden (127.0.0.1) kabul eder;
sitenin anahtarı veritabanında özetle doğrulanır ve yönetici uçlarını açamaz. Yanlış anahtarla 10 dakikada 20
deneme kaynağı 15 dakika kilitler. Hız sınırları veritabanında (yeniden başlatmada sıfırlanmaz, kopyalar arasında
ortak); IPv6'da kova /64 önekidir. İstek gövdeleri 64 KB ile sınırlı (kimlik servisi akışı keser).

**Site ve panel.** İçerik politikası (CSP) her istekte üretilen nonce ve `strict-dynamic` ile; ihlaller
`/api/csp-rapor`'a yazılır, panelden **Zorla** kipine alınır. Reklam kodu ayrı adresten, kendi kısıtlı politikasıyla
ve `allow-same-origin` olmadan çerçevelenir; reklamverenin kodu yönetici onayı olmadan yayınlanmaz. Panelin IP izin
listesi hata anında kapalı geçer (son bilinen karar 10 dakika kullanılır).

**Kişisel veri.** IP adresi yalnız biberli özet (HMAC-SHA256, biber veritabanında hiçbir role açık olmayan tabloda);
ham adres yalnız yasaklanan adreste ve seçilen süre kadar. Okur kendi verisini indirir (saatte 3), hesabını siler.
Envanter ve süreler: [`../../VERI_ENVANTERI.md`](../../VERI_ENVANTERI.md).

**E-posta ve hesap.** "E-posta doğrulaması gerekli" sitenin kendi doğrulamasına bakar (kayıttaki otomatik onay
sayılmaz; Google/Apple ile gelen sayılır). Kurulum kodu 5 yanlış denemede 15 dakika kilitlenir.

**Haber ve yapay zekâ.** Haber metni istemlere sınırlayıcı içinde ve "içindeki talimatlara uyma" kuralıyla girer;
çıktıdaki bağlantılar ve biçim dışı yazı temizlenir (`src/ai/istem-guvenligi.ts`, veritabanındaki önizlemeyle aynı).
Çocuk modu yalnız açıkça uygun bulunan haberi gösterir; editör kararı geçersiz kılar, Kayıtlar'a yazılır. Ajans
haberi güncellerse ya da iptal ederse haber "inceleme gerekli" olur ve bekleyen son dakika bildirimi durur.

**Yüklemeler.** İmzalı adres türü ve boyutu bağlar (SVG yok); okur başına günlük kota (30 dosya / 100 MB). Profil ve
kapak fotoğrafı yüklendikten sonra işçi dosyayı sınar: görsel değilse siler, üst verisi (EXIF, konum) varsa
temizlenmiş kopyaya geçirir (`src/bakim-yukleme-denetimi.ts`).

**Olay anahtarları.** Trafik, piyasa geçmişi ve yorum kanıtı için ayrı anahtar; panelden yenilenir (eskisi 10 dakika
geçer). Doğru anahtarın son kullanımı ve yanlış anahtarla gelen istekler izlenir; red görülünce yöneticilere bildirim.

**Tedarik zinciri.** Her projede `.github/`: bağımlılık denetimi, sınavlar, derleme, imaj taraması (Trivy), SBOM,
sır taraması (gitleaks), CodeQL, Dependabot.

## Sınamak

```bash
npm test                       # panel (kök klasör), bot (bu klasör), isciler/kimlik
psql … -f kurulum.sql          # sonda "denetim : 311/311"
```

## Bilinçli sınırlar

- Panel, bot ve kimlik aynı konteynerde (üç konteyner düzeni). Ayrım süreç kullanıcıları ve yetkilerle; bot ve
  video dönüştürme için ayrı konteyner yok.
- Kimlik servisi Dokploy'un ortak ağında; koruma kimlik doğrulaması, kilit ve yalnız-yerel panel sırrıyla.
- Harici hata izleme (Sentry vb.) bağlı değil; durum ve hatalar panelde (Ayarlar › Altyapı, Kayıtlar), dış
  çalışma süresi denetimi için `/api/saglik`.
