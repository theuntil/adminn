# Haber Bot — haber ve piyasa sağlayıcıları → Supabase + Cloudflare R2

> **30c'den beri bu işçi Yönetim konteynerinin içinde çalışıyor.** Ayrı konteyner,
> ayrı Dockerfile ve Redis yok; kurulum ve ortam değişkenleri:
> [`kuzeybati-admin/DOKPLOY.md`](../../DOKPLOY.md) ve [`.env.example`](../../.env.example).
> Bu klasördeki kurulum anlatımları (Dokploy, Redis, `kurulum.sh`) eski düzene aittir;
> kod, sınavlar ve sağlayıcı belgeleri günceldir. Sınavlar: bu klasörde `npm test`.


Haberleri sağlayıcılardan (İHA, Anadolu Ajansı, RSS/Atom) çeker, medyayı
sıkıştırıp R2'ye yükler, piyasa verisini (Piyasalar, MarketCore, TCMB,
CoinGecko) siteye hazırlar, yapay zekâ işlerini (analiz, çeviri; OpenAI,
Anthropic, OpenAI uyumlu servisler — 29c'den beri, eski `kuzeybat-ai` yerine)
çalıştırır, bütün e-postaları gönderir ve personel posta hesaplarını yönetir (30s'den
beri tek kaynak: kendi posta sunucusu Stalwart; yedek SMTP), hata olursa mail atar. Tüm ayarlar panelden
değiştirilebilir. Sağlayıcılar ve sır kasası: [docs/saglayicilar](docs/saglayicilar/README.md).

`npm test` (bütün sınav dosyaları; hepsi geçmeli, ağ gerekmez — Redis ister)

---

## Kurulum

### 1. Bağımlılıklar

```bash
npm install
npm test          # hepsi geçmeli
npm run build
```

### 2. Ortam değişkenleri

```bash
cp .env.example .env
```

Doldurulacaklar: `KB_KASA_ANAHTARI` (sır kasası), `SUPABASE_SERVICE_ROLE_KEY`,
R2 anahtarları, SMTP şifresi. İHA bilgileri 29b'den beri panelde
(Sağlayıcılar › İHA); `IHA_*` yalnız yedek.

⚠️ `.env` git'e **commit edilmez**. `service_role` anahtarı asla
`NEXT_PUBLIC_` ile başlayan bir değişkene konmaz — RLS'i bypass eder.

### 3. Watchdog

`watchdog.sql` dosyasını Supabase SQL Editor'de çalıştır.
Bot ölürse kendi ölümünü bildiremez; bu görev Supabase içinde,
bottan bağımsız çalışır.

### 4. Dokploy

- Yeni **Compose** servisi → repo'yu bağla
- Environment → `.env` içeriğini yapıştır
- Deploy

### 5. Botu aç

```sql
update public.bot_settings set
  is_enabled  = true,
  alert_email = 'senin@mail.com'
where id;
```

---

## İzleme

```sql
-- Genel sağlık
select * from public.bot_health;

-- Son turlar
select id, status, items_created, items_updated, media_done,
       duration_ms, error_message
  from public.bot_runs order by started_at desc limit 20;

-- Açık hatalar
select kind, error_message, attempts, haber_kodu, last_seen_at
  from public.bot_failures
 where status in ('open','retrying') order by last_seen_at desc;

-- Medyası eksik haberler
select haber_kodu, title, media_state, media_attempts
  from public.articles
 where media_state in ('pending','retrying','no_media')
   and deleted_at is null
 order by published_at desc;

-- Sıkıştırma verimi
select count(*),
       pg_size_pretty(sum(bytes_in))  as ham,
       pg_size_pretty(sum(bytes_out)) as sikistirilmis,
       round(100 - avg(bytes_out::numeric / nullif(bytes_in,0)) * 100) as tasarruf_yuzde
  from public.media where status = 'ready';
```

Container sağlığı: `curl http://localhost:8080/health` (`olcum.bekleyen`: henüz
veritabanına yazılmamış ölçüm kovası; normalde 0 ile birkaç arası).

### Sağlayıcı ölçümleri (2026-11-29d)

Bot her haber, piyasa ve yapay zekâ isteğini sağlayıcı başına sayar: istek, başarılı,
hata, toplam süre ve öğe (yeni haber ya da veri kalemi). Sayılar bellekte toplanıp
**dakikada bir** `kb_saglayici_olcum_yaz` ile `saglayici_olcum` tablosuna saatlik kova
olarak eklenir; panel **Sağlayıcılar** kartlarındaki 7 günlük çizgi ve her sağlayıcının
İstatistik sekmesi buradan gelir. Yazamazsa kovaları geri koyar ve bir sonraki dakika
dener (en fazla 5000 kova bekletir). Veritabanı 29d'den eskiyse 10 dakikada bir
yoklar, ölçümsüz çalışmaya devam eder. Ölçüm hiçbir zaman haber akışını durdurmaz.
Yeni ortam değişkeni yok. Kovalar 180 gün tutulur.

```sql
-- Son iki saat, sağlayıcı başına
select saglayici_id, sum(istek) istek, sum(hata) hata, sum(oge) oge,
       round(sum(sure_ms)::numeric / nullif(sum(istek), 0)) ort_ms
  from public.saglayici_olcum where saat > now() - interval '2 hours'
 group by 1 order by 2 desc;
```

### E-posta işçisi (2026-11-29e · 30s: tek kaynak posta sunucusu)

Kuyruğu (`mail_queue`) beş saniyede bir yoklar. 30s'den beri e-postanın tek kaynağı kendi
posta sunucumuzdur (Stalwart, JMAP): sistem postası ve panelden yazılan postalar posta
sunucusundan, seçilen sistem göndereni adına gider; sunucu yanıt vermezse **yedek SMTP**
hesabından. Personel hesapları, ortak kutular, listeler ve kurallar panel komutuyla
(`posta_komutlari`) bu serviste uygulanır; web postası panelin iç köprüsünden gelir.
Geri dönen ve şikâyet raporları sistem göndereninin kutusundan beş dakikada bir okunur.
Her gönderim sağlayıcı ölçümüne yazılır. Ayrıntı: [DOKPLOY.md](DOKPLOY.md) › E-posta işçisi.

```sql
-- İşçi ayakta mı, ne durumda
select isci, surum, son_sinyal, durum from public.mail_worker_nabiz;
-- Son 24 saat
select status, count(*) from public.mail_queue
 where created_at > now() - interval '24 hours' group by 1;
-- Neden bekliyor (panelde de görünüyor)
select public.mail_tani();
```

### IP engel işçisi (2026-12-04-30a)

Panelde (Engelleme) konan, kaldırılan ve süresi dolan engelleri sunucu güvenlik
duvarına ve Cloudflare'e **IP Yönetim API'si** üzerinden bu işçi yazar (üç saniyede bir
yoklar; otomatik engeller de panelin açılmasını beklemez). API anahtarı kasada
(Sağlayıcılar › Güvenlik › IP Yönetim API ya da Engelleme › Ayarlar › Sunucu); panel
anahtarı hiç görmez. Dokümanın kuralları uygulanır: saniyede en çok bir istek, en az 30 sn
zaman aşımı, 401 alan anahtarla bir daha denenmez (5 hatalı deneme API'yi bütün projelere
kilitler), 429'da 60 sn, 403 kilidinde 1 saat beklenir; her deneme `ip_uygulama_kaydi`na
yazılır. `IP_ISCI=0` kapatır (engeller yalnız sitede geçerli olur).

```sql
-- İşçi ayakta mı, anahtar nerede, son durum
select isci_adi, isci_surum, isci_nabiz, isci_durum, anahtar_red_at, anahtar_red_mesaj
  from public.ip_engel_ayar where id;
-- Sunucuya gitmeyi bekleyenler
select vpc_durum, count(*) from public.ip_bans group by 1;
-- Son denemeler
select zaman, islem, host(ip), basarili, durum_kodu, mesaj
  from public.ip_uygulama_kaydi order by zaman desc limit 20;
```

---

## Panelden yönetilen ayarlar

Hepsi `bot_settings` tablosunda, **restart gerektirmez** — bot her
turda okur.

| Alan | Ne yapar |
|---|---|
| `is_enabled` | Ana açma/kapama |
| `poll_interval_sec` | Feed aralığı (min 30, DB zorlar) |
| `media_enabled` / `image_enabled` / `video_enabled` | Katman bazlı kapatma |
| `image_quality` | AVIF kalitesi (20–95, varsayılan 52) |
| `image_variants` | Üretilecek boyutlar |
| `video_crf_short` / `video_crf_long` | Video kalitesi |
| `video_skip_over_sec` | Bu süreden uzun video transcode edilmez |
| `alerts_enabled` | Mail bildirimi aç/kapa |
| `alert_cooldown_min` | Aynı hata için sessizlik penceresi |
| `alert_daily_cap` | Günlük mail tavanı (SMTP limitini korur) |

Sağlayıcılar (hangi haber/piyasa kaynağı açık, öncelikleri, ayarları ve
şifreli bilgileri) `saglayicilar` tablosunda; panelde **Sağlayıcılar**
sayfası. Bot bir dakika içinde yeni ayarla çalışır.

---

## Tasarım kararları

**Haber atlamama — üç katman.** Bozuk item turu çökertmez (parser
izolasyonu); feed'deki tüm kodlar her turda DB ile karşılaştırılır
(watermark'a güvenilmez, IHA geriye dönük haber ekleyebiliyor);
yazma patlarsa ham veri dead letter'da saklanır.

**`filesize=0` kaydedilir, atlanmaz.** IHA fotoğrafı haberden
dakikalar sonra yüklüyor. Kayıt açılmazsa fotoğraf geldiğinde onu
bekleyen bir satır olmaz ve haber kalıcı medyasız kalır.

**İçerik hash'i değişmediyse DB'ye dokunulmaz.** 60 saniyede bir
çalışan bir botta bu, günde ~1.400 gereksiz yazma ve aynı sayıda
ISR revalidate'i önler.

**`is_manually_edited`.** Editör bir IHA haberini düzenlediğinde bot
metni bir daha ezmez, sadece medyayı senkronlar. Bu bayrak olmasa
KVKK için silinen plaka 60 saniye sonra geri gelirdi.

**Medya URL'i saklanmaz, sadece `storage_key`.** CDN domain'i veya
bucket değişirse tek env değişkeni güncellenir.

**Video kademeli.** ≤5 dk CRF 26, 5–20 dk CRF 28, >20 dk transcode
yok (sadece poster). Uzun videoyu 720p'ye indirmek 10+ dk CPU yer.

**Advisory lock.** Deploy sırasında eski/yeni container üst üste
binerse iki poller aynı anda feed çekip 30 sn limitini delerdi.

**Mail bastırma DB'de, bellekte değil.** İki container çalışırsa
bellekteki cooldown her birinde ayrı olur ve çift mail gider.

---

## Sorun giderme

**Bot çalışmıyor** → `select is_enabled, paused_until, pause_reason
from bot_settings;`

**Medya gelmiyor** → `select status, count(*), last_error from media
group by status, last_error;`
`HTML_RESPONSE` görüyorsan `IHA_REFERER` yanlış olabilir.

**Mail gelmiyor** → `select * from alert_log order by sent_at desc
limit 10;` · `delivered=false` ise `smtp_error` sütununa bak.

**Disk doluyor** → `docker exec <container> du -sh /tmp/haberbot`
Normalde birkaç MB olmalı; büyükse bir transcode takılmış demektir.

**Şifre değişti** → Bot 401/403'te `critical` mail atar ve 15 dakika
kendini durdurur. `.env`'i güncelleyip yeniden deploy et.
