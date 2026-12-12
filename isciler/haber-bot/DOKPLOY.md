# Dokploy'a Kurulum

> **30c'den beri bu işçi Yönetim konteynerinin içinde çalışıyor.** Ayrı konteyner,
> ayrı Dockerfile ve Redis yok; kurulum ve ortam değişkenleri:
> [`kuzeybati-admin/DOKPLOY.md`](../../DOKPLOY.md) ve [`.env.example`](../../.env.example).
> Bu klasördeki kurulum anlatımları (Dokploy, Redis, `kurulum.sh`) eski düzene aittir;
> kod, sınavlar ve sağlayıcı belgeleri günceldir. Sınavlar: bu klasörde `npm test`.


Sıfırdan üretime alma adımları. Sırayla takip et.

---

## 1. Supabase hazırlığı

Veritabanı için **tek dosya** var: `kurulum.sql`. Tablolar,
RLS, RPC'ler ve botun kontrol katmanı (bot_settings, bot_runs,
bot_failures, watchdog) hepsi onun içinde.

```
docker exec -i kuzeybat-supabase-ruetth-db-1 \
  psql -U postgres -d postgres -v ON_ERROR_STOP=1 < /root/kurulum.sql
```

⚠ Burada beş SQL dosyasını sırayla çalıştırmayı söyleyen bir
tablo vardı (`supabase_kurulum.sql`, `bot_kontrol.sql`,
`yama-01-slug.sql`, `yama-02-video-kurtarma.sql`,
`watchdog.sql`). Dosyaların çoğu artık yok, duranlar da 227
yama eskiydi: çalıştırmak botun durum takibini geriye alırdı.
**Geri koymayın.**

Sonra ayarları düzelt:

```sql
update public.bot_settings set
  is_enabled          = true,
  alert_email         = 'gercek@adresin.com',   -- ÖNEMLİ
  max_items_per_run   = 500,
  media_concurrency   = 8,
  image_fallback_webp = false                   -- ~%30 depolama tasarrufu
where id;
```

---

## 2. Repo'yu hazırla

```bash
git init
git add .
git commit -m "haber bot"
git remote add origin <repo-url>
git push -u origin main
```

⚠️ `.env` **commit edilmez** — `.gitignore`'da. Değişkenleri Dokploy
arayüzünden gireceksin.

---

## 3. Dokploy'da servis oluştur

**Projects → Create Project → Create Service → Compose**

- **Source:** Git → repo URL'in, branch `main`
- **Compose Path:** `docker-compose.yml`
- **Build Path:** `/` (kök)

---

## 4. Ortam değişkenleri

Dokploy → servisin → **Environment** sekmesi. Aşağıdakileri gir:

```env
# Sır kasası (29b): paneldeki sağlayıcı parolalarını yalnız bu anahtar çözer.
# Üretmek ve saklamak için aşağıdaki "Sır kasası" bölümüne bakın.
KB_KASA_ANAHTARI=
# Yalnız anahtar değiştirirken, geçiş süresince:
# KB_KASA_ANAHTARI_ESKI=

# Yapay zekâ işçisi bu serviste (29c). Yalnız geri dönüşte, eski
# kuzeybat-ai çalışırken kapatmak için: AI_ISCI=0
# AI_ISCI=1

# E-posta işçisi bu serviste (29e). 0: posta kuyrukta bekler.
# MAIL_ISCI=1

# IP engel işçisi bu serviste (30a): sunucu güvenlik duvarı ve
# Cloudflare'e yazma. 0: engeller yalnız sitede geçerli olur.
# IP_ISCI=1

# İHA (29b'den beri İSTEĞE BAĞLI): bilgiler panelde
# (Sağlayıcılar › İHA) girildiyse bunlar kullanılmaz. Panel boşken
# yedek olarak çalışır; üçü birden dolu ya da üçü birden boş olmalı.
IHA_RSS_URL=https://abonerss.iha.com.tr/xml/standartrss
IHA_USER_CODE=
IHA_USER_NAME=
IHA_USER_PASSWORD=
IHA_MIN_INTERVAL_MS=33000
IHA_REFERER=https://www.iha.com.tr/

SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=

S3_ENDPOINT=https://59af34f812e988f0cfe7aa4805316551.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=haber-medya
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
CDN_BASE=https://medya.kuzeybatihaber.com.tr

# Silinen görsel CDN önbelleğinden de silinsin (bkz. aşağıdaki not)
CLOUDFLARE_ZONE_ID=
CLOUDFLARE_API_TOKEN=

# SMTP_* yok (30u): bot uyarıları posta kuyruğundan, panelin posta sunucusuyla gider.

LOG_LEVEL=info
INSTANCE_ID=dokploy-bot-1
```

`REDIS_URL` girme — compose zaten `redis://redis:6379` veriyor.

### Sır kasası (KB_KASA_ANAHTARI) — 29b

Panelde **Sağlayıcılar** sayfasında girilen İHA/AA parolaları ve piyasa anahtarları
tarayıcıda bu kasanın açık anahtarıyla şifrelenip veritabanına yazılır; **yalnız haber
botu** özel anahtarla çözer. Panel ve veritabanı düz hâlini hiç görmez.

**İlk kurulum (bir kez):**

1. Bot ayaktayken sunucuda anahtar üretin:
   ```bash
   docker exec -it <haber-bot konteyneri> node dist/kasa/anahtar-uret.js
   ```
   Çıktıdaki `KB_KASA_ANAHTARI=kbk1.…` satırının tamamını kopyalayın. (Anahtar yalnız
   ekrana yazılır; hiçbir yere kaydedilmez.)
2. Dokploy › haber-bot › **Environment**'a yapıştırın, **Deploy**.
3. Anahtarı bir **parola yöneticisinde yedekleyin**. Kaybolursa veri kaybı olmaz ama
   panelde girilmiş bütün sağlayıcı bilgilerinin yeniden girilmesi gerekir.
4. Bot açılınca açık anahtarını veritabanına bildirir; panelde Sağlayıcılar sayfasında
   **"Sır kasası hazır"** ve kimlik görünür. Artık gizli bilgi girilebilir.

**Anahtar değiştirme (sızma şüphesi ya da dönemsel):**

1. Yeni anahtar üretin (yukarıdaki komut).
2. Environment'ta eski değeri `KB_KASA_ANAHTARI_ESKI`'ye taşıyın, yeniyi
   `KB_KASA_ANAHTARI`'ye yazın, **Deploy**.
3. Bot eski anahtarla yazılmış kayıtları birkaç dakika içinde yeni anahtarla yeniden
   şifreler (logda: *Eski kasa anahtarıyla yazılmış sırlar yeni anahtarla şifrelendi*).
4. Panelde hiçbir bilgi "Eski anahtarla yazılmış" görünmüyorsa `KB_KASA_ANAHTARI_ESKI`'yi
   silip yeniden Deploy edin.

### Yapay zekâ işçisi (29c)

29c'den beri haber analizi ve çevirisi bu serviste çalışır; ayrı `kuzeybat-ai` konteyneri
gerekmez. Sağlayıcılar ve anahtarları panelde (**Sağlayıcılar › Yapay zekâ**: OpenAI,
Anthropic, OpenAI uyumlu servisler), iş akışı **Yapay zekâ** sayfasında.

* Eski düz metin OpenAI anahtarı (`ai_gizli`) kasa hazırsa ilk dakikada **kasaya taşınır**:
  şifrelenip yazılır, çözülerek doğrulanır, düz metin silinir. Logda:
  `OpenAI anahtarı kasaya taşındı, veritabanındaki düz metin silindi`.
* Kasa yokken eski anahtarla çalışmaya devam eder (panelde "Çalışıyor · eski anahtarla").
* Bu dağıtımdan sonra Dokploy'da **kuzeybat-ai**'yi durdurun (Stop). İkisi birlikte
  çalışırsa iş çakışmaz (iş kapma kilitli) ama panelde işçi durumu iki kaynaktan
  yazıldığı için gidip gelir; taşımadan sonra eski işçi anahtarsız kalır.
* Geri dönüş: kuzeybat-ai'yi başlatın, bu serviste `AI_ISCI=0` yapıp Deploy edin.
  Eski işçi düz metin anahtar ister ve 29c veritabanı panelden düz metin kabul etmez
  (kasa kuruluyken). Anahtar sunucuda psql ile yazılır: sürüm notu 2026-11-29c › Geri alma.
* `OPENAI_API_KEY` ortam değişkeni hiçbir serviste kullanılmaz.

⚠ Anahtarı başka servise (web, panel, AI, mail) **koymayın**; Git'e, sohbete, loga yazmayın.
Anahtar yokken bot çalışmaya devam eder: İHA ortamdaki `IHA_*` ile çeker, panel
gizli bilgi girişini kapalı gösterir.

Alıcı mail adresi burada **değil**, `bot_settings.alert_email`'de
(panelden değiştirilebilsin diye).

### E-posta işçisi (29e · 30s: tek kaynak posta sunucusu)

30s'den beri e-postanın **tek kaynağı kendi posta sunucumuzdur (Stalwart 1.2.x, JMAP)**. Bağlantı
panelde: **Ayarlar › E-posta** (sunucu adresi `https://…`, alan adı, API anahtarı; anahtar
kasada şifreli, yalnız bu işçi çözer).

* **Sistem postası** (doğrulama, şifre, davet, bülten, rapor) ve panelden yazılan postalar posta
  sunucusundan, seçilen **gönderen adresi** adına gider (Ayarlar › E-posta › Gönderen adresi; gönderen
  hesabının parolası yoktur, istek API anahtarıyla yapılır). Gönderen seçilmemişse ya da sunucu yanıt
  vermezse postalar kuyrukta bekler, sonra gider. Başka sağlayıcı yok.
* **Personel hesapları, ortak kutular, dağıtım listeleri, yönlendirme ve otomatik yanıt:** panel komutu
  (`posta_komutlari`) → bu işçi → Stalwart yönetim API'si. Hesap listesi 10 dakikada bir eşitlenir
  (panelde **Eşitle** ile hemen); DNS kayıtları sunucudan 6 saatte bir okunur.
* **Web postası:** panel iç köprüden (8082) bu işçiye; erişim bileti tek kişilik ve süreli; başkasının
  kutusu salt okunur, gerekçeli ve kayıtlı.
* **Geri dönen (DSN) ve şikâyet (ARF) raporları** sistem göndereninin kutusundan okunur (5 dakikada bir);
  kural açıksa adres bülten listesinden düşer. Web kancası yok.
* Adres `https` ve genel olmalı: iç ağa çıkan adlar (SSRF) ve yönlendirmeler reddedilir.
* Alıcı hatası o postayı düşürür; sunucu hatasında posta kuyrukta yeniden denenir (hesap hatası 10
  dakika, art arda 3 geçici hata 2 dakika dinlendirir).
* Posta adresleri logda maskelidir (`ok***@ornek.com`); kod ve bağlantılar gönderilince kuyruktaki iş
  yükünden silinir.
* **Emekli (30s):** Hostinger (ana API ve Mail API), posta kutusu (IMAP) ve e-posta API'leri (Resend,
  Postmark, SendGrid, Mailgun, Brevo) ve yedek SMTP (30v). Eski satırlar kurulumda arşive taşınır
  (`arsiv.eski_kayit`; silinmez) ve kullanılmaz.
* Geri dönüş: `MAIL_ISCI=0` → posta kuyrukta bekler.

### IP engel işçisi (30a)

* Panelin eski `/api/ip-engel` rotası kaldırıldı: anahtar artık panele inmiyor. Engelle,
  kaldır, süresi dolanı temizle, sağlık, sunucudaki liste ve adres sorgusu bu işçide.
* **Ağ:** bu konteyner IP Yönetim API'sine ulaşabilmeli. Aynı sunucudaysa
  `http://172.17.0.1:8787` (Docker köprüsü) ya da servis adı; başka sunucudaysa
  yalnız `https://`. Düz http iç ağ dışında reddedilir (anahtar şifresiz gitmez).
  **Çıkış IP'si** API'nin izin listesinde olmalı (403 HTML = WAF reddi).
* Ayarlardaki düz metin anahtar (30a öncesi) kasa hazırsa ilk dakikada **kasaya taşınır**:
  şifrelenip yazılır, çözülerek doğrulanır, düz metin silinir. Logda:
  `IP API anahtarı kasaya taşındı; düz metin silindi`.
* **401:** anahtar o hâliyle bir daha denenmez (API 15 dakikada 5 hatalı denemede bütün
  projeleri 1 saat kilitler). Panelde yeni anahtar girilince ya da "Yeniden dene"ye
  basılınca biter.
* Geri dönüş: `IP_ISCI=0` → engeller yalnız sitede geçerli, sunucuya gitmez; kuyruk
  bekler, kaybolmaz.

### Cloudflare önbellek temizliği (CLOUDFLARE_ZONE_ID / CLOUDFLARE_API_TOKEN)

> **30g (yama 287):** Bu bilgiler artık panelde: **Sağlayıcılar › Altyapı ›
> Cloudflare** (belirteç kasada şifreli, "Bağlantıyı sına" ile denenir). Orada
> açıkken aşağıdaki ortam değişkenleri okunmaz; yalnız panelde kapalıyken
> geçiş yedeği olarak kullanılır. Aynısı FCM_* ve VAPID_* için de geçerli
> (Altyapı › Firebase, Altyapı › Web Push).

Görseller R2'ye **bir yıllık `immutable` önbellekle** yükleniyor. Bu iki
değişken boşsa bot silinen dosyayı yalnız R2'den siler; Cloudflare'in
kenar sunucuları aynı adresi bir yıla kadar sunmaya devam eder
("sildiğim haberin görseli hâlâ açılıyor"). İkisi doluysa bot sildiği her
dosyanın adresini önbellekten de temizler.

1. **Zone ID:** Cloudflare → `kuzeybatihaber.com.tr` → Overview → sağ
   sütunda *Zone ID*.
2. **API Token:** Cloudflare → My Profile → API Tokens → Create Token →
   *Custom token*. Yetki: **Zone → Cache Purge → Purge**. Zone Resources:
   *Include → Specific zone → kuzeybatihaber.com.tr*. Başka yetki verme.
3. İkisini Environment'a gir, **Redeploy**.

Doğrulama: açılış logunda `Bot AÇIK … cdn-temizlik:✓` görünmeli.
`✗` ise ya da `CDN temizliği KAPALI` uyarısı çıkıyorsa değişkenler
konteynere ulaşmamış demektir.

Bu temizlik **yalnız bundan sonra silinenler** için çalışır. Daha önce
silinip önbellekte kalan dosyalar için Cloudflare → Caching →
Configuration → *Purge Everything* (tek sefer) ya da süresinin dolmasını
beklemek gerekir.

---

## 5. Deploy

**Deploy** butonuna bas. İlk derleme 3–6 dakika sürer (ffmpeg
kurulumu + sharp ikili dosyaları).

Derleme sırasında şunları görmelisin — çıkmıyorsa imaj bozuk:

```
ffmpeg + ffprobe OK
sharp OK vips 8.x.x
```

---

## 6. Doğrulama

**Logs** sekmesinde beklenen açılış:

```
Haber botu başlıyor
Redis bağlandı                    ← Dokploy'da Redis VAR, bu satır çıkmalı
R2 bağlantısı doğrulandı
SMTP bağlantısı doğrulandı
ffmpeg hazır — video işleme aktif  ← ÖNEMLİ
Bot AÇIK
Sağlık sunucusu dinliyor
Feed alındı
Ingest planı
Medya partisi tamamlandı
```

"Redis yok" veya "ffmpeg YOK" görüyorsan compose düzgün ayağa
kalkmamıştır.

Supabase'den kontrol:

```sql
select * from public.bot_health;
select type, status, count(*) from media group by type, status;
```

`type='video'` satırlarında `ready` görmelisin.

---

## 7. İzleme

```sql
-- Son turlar
select id, status, items_created, media_done, duration_ms, error_message
  from bot_runs order by started_at desc limit 20;

-- Açık hatalar
select kind, left(error_message,80), attempts, last_seen_at
  from bot_failures where status in ('open','retrying')
 order by last_seen_at desc;

-- Sıkıştırma verimi
select type, count(*),
       pg_size_pretty(sum(bytes_in))  as ham,
       pg_size_pretty(sum(bytes_out)) as sikistirilmis,
       round(100 - sum(bytes_out)::numeric / nullif(sum(bytes_in),0) * 100) as tasarruf
  from media where status = 'ready' group by type;
```

---

## Sorun giderme

**Derleme "sharp" hatası veriyor**
Dokploy sunucusunda ağ kısıtı olabilir; sharp ikili dosya indiriyor.
`docker system prune -af` ile önbelleği temizleyip tekrar dene.

**"ffmpeg YOK" uyarısı**
İmaj eski. Dokploy → Redeploy, "Force rebuild" işaretli olsun.

**Videolar pending'de takılı**
`select last_error from media where type='video' and status='pending' limit 5;`
`ffmpeg yok — bekliyor` yazıyorsa imaj sorunu; başka bir hata varsa
onu paylaş.

**Bot iki kez çalışıyor gibi**
Advisory lock devrede, ikinci instance tur atlar. Loglarda
"Başka instance çalışıyor" görürsün — normaldir.

**Disk doluyor**
`docker exec <container> du -sh /tmp/haberbot` — normalde birkaç MB.
Büyükse bir transcode takılmış; container'ı yeniden başlat.

**Silinen haberin görseli hâlâ açılıyor**
Önce açılış loguna bak: `cdn-temizlik:✗` ise yukarıdaki *Cloudflare önbellek
temizliği* bölümünü uygula. Sonra silme kuyruğunu kontrol et:
```sql
select status, count(*), min(created_at) as en_eski, max(processed_at) as son_islem
  from public.storage_deletions group by status;
select storage_key, attempts, left(last_error, 120)
  from public.storage_deletions where status = 'failed'
 order by created_at desc limit 20;
```
`pending` birikiyorsa bot çalışmıyor ya da `delete_after` henüz gelmemiş;
`failed` varsa `last_error` sebebi söyler (çoğunlukla R2 anahtarı).

**Mail gelmiyor**
`select * from alert_log order by sent_at desc limit 10;`
`delivered=false` ise `smtp_error` sütununa bak.

---

## Güncelleme

```bash
git add . && git commit -m "guncelleme" && git push
```

Dokploy → **Redeploy**. Graceful shutdown sayesinde mevcut tur
tamamlanır, yarım medya kalmaz.
