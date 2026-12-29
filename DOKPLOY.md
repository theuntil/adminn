# Yönetim konteyneri — Dokploy kurulumu (30m)

Dokploy'da **üç konteyner** var:

| Konteyner | Ne çalışıyor |
|---|---|
| **Supabase** | Veritabanı, kimlik doğrulama, PostgREST, zamanlanmış görevler (pg_cron) |
| **Web** (`kuzeybati-web`) | Okurun gördüğü site |
| **Yönetim** (`kuzeybati-admin`, bu klasör) | Yönetim paneli **ve** bot, kimlik/posta servisi |

**30m: Yönetim ve web konteynerlerine hiçbir ortam değişkeni girilmez.** Supabase bağlantısı ilk açılışta panelin kurulum ekranından, geri kalan her şey (R2/CDN, Cloudflare, Firebase, Web Push, posta sunucusu (Stalwart) ve yedek SMTP, İHA, kaynaklar, yapay zekâ, skor, eczane, site ve panel adresi) panelden girilir. Anahtarlar kasada şifreli durur, ekranda maskelidir.

Konteynerin içinde üç süreç var. Süreç yöneticisi (`calistir/yonetici.mjs`) hepsini başlatıyor, çökeni yeniden başlatıyor ve logları ayırıyor:

| Süreç | Kullanıcı | Port | İşi |
|---|---|---|---|
| `panel` | `kbpanel` | 3000 (alan adı) | Yönetim paneli |
| `bot` | `kbbot` | 8080 (içeride) · 8082 (yalnız 127.0.0.1) | Haber çekme, medya ve video, yapay zekâ, piyasa, e-posta (tek sağlayıcı, kendi posta sunucumuz: hesaplar, web postası, sistem postası, bülten, rapor), push, IP engeli; panelin depolama imzası ve web sitesinin ayar paketi |
| `kimlik` | `kbkimlik` | 8081 (yalnız iç ağ) | Şifre sıfırlama, giriş kodu, e-posta doğrulama, hesap silme (postaları kuyruğa yazar; göndermez); web sitesinin bağlantısı ve ayar paketi |

## Güvenlik düzeni

- **Veri birimi** (`veri` → `/app/veri`, yalnız root, 0700): `baglanti.json` (Supabase adresi ve iki anahtar), `kasa.anahtar` (kasanın çözme anahtarı). Süreç yöneticisi root çalışır ve her sürece yalnız işine yarayanı verir.
- **Ayrı kullanıcılar:** panel, bot ve kimlik ayrı Linux kullanıcılarıyla çalışır. Panel servis anahtarını ve kasa anahtarını **görmez** (ortamında yok, diski okuyamaz, diğer süreçlerin ortamını okuyamaz). R2 yüklemelerini panel değil bot imzalar.
- **İç sırlar her açılışta yeniden üretilir** (panel ↔ bot köprüsü, kimlik ↔ bot köprüsü, panel → kimlik, panel → süreç yöneticisi); hiçbiri diske ya da Dokploy'a yazılmaz.
- **Kurulum kodu** yalnız Dokploy loglarında görünür (log dosyasına yazılmaz). Supabase bağlantısını sonradan değiştirmek yönetici oturumu ister; süreç yöneticisi oturumu doğrudan Supabase'e sorar.
- **Web sitesi** yönetime panelden alınan tek kullanımlık **bağlantı koduyla** bağlanır; kendi sırrını kendisi üretir (yönetime yalnız özeti gider). Panelde Ayarlar › Altyapı'dan her bağlantı tek tıkla kesilir. Sitenin anahtarı hesap silme gibi yönetici uçlarını **açamaz**.
- **32:** konteyner bütün Linux yetkilerini bırakır (`cap_drop: ALL`; yalnız CHOWN, FOWNER, SETUID, SETGID, KILL). Kimlik servisi panelin iç sırrını yalnız 127.0.0.1'den kabul eder; yanlış anahtarla 10 dakikada 20 deneme kaynağı 15 dakika kilitler. Ayrıntı: `isciler/haber-bot/GUVENLIK.md`.

## Sıfırdan kurulum

1. **Application Type:** Compose. **Compose File:** `./docker-compose.yml`. Dokploy'un Compose sürümü **2.24 ya da yenisi** olmalı (`env_file: required: false`).
2. **Environment:** boş bırakın. **Build args:** yok.
3. **Domains:** panel alan adı → servis `yonetim`, port **3000**. 8081'e ve 8082'ye alan adı **bağlamayın**.
4. **Deploy.** Dokploy › Yönetim › **Logs**'ta şu kutu çıkar:

   ```
   ║  KURULUM KODU:  XXXX-XXXX-XXXX   ║
   ```

5. Panelin adresini açın → **Sistem kurulumu**: kodu girin → Supabase adresi, herkese açık (anon) anahtar, servis (service_role) anahtarı → **Bağlantıyı sına** (sağlık, anahtar türleri, şema) → **Kaydet ve başlat**. Panel, bot ve kimlik normal kipte açılır; kurulum kodu silinir.
6. Veritabanında hiç yönetici yoksa **İlk kurulum** ekranı açılır (ilk yönetici kodu: `kurulum.sql` çıktısında). Sonra kurulum sihirbazı: site, depolama (R2/CDN), hizmetler, ekip.
7. **Web sitesi:** Ayarlar › Altyapı › **Bağlantı kodu oluştur** → web sitesinin adresini açın → kodu girin (bkz. `kuzeybati-web/DOKPLOY.md`).

## 30l'den yükseltme (ortamdaki değerler kendiliğinden içeri alınır)

1. **Veritabanı yedeği** (`pg_dump`), sonra paketteki `kurulum.sql` (aynı veritabanında; veriler korunur).
2. **Yönetim'i bu sürümle dağıtın, ortam değişkenlerine DOKUNMADAN.** İlk açılışta:
   - `SUPABASE_*` ve `KB_KASA_ANAHTARI(_ESKI)` veri birimine taşınır (log: `ortamdan taşındı`);
   - bot `S3_*`, `CDN_BASE`, `CLOUDFLARE_*`, `FCM_*`, `VAPID_*`, `IHA_*` ve `SITE_URL`'i panele (kasaya) taşır — **yalnız panelde boş olan yerlere**, şifreyi çözerek doğruladıktan sonra. Panelde dolu olan değer ezilmez.
3. **Web'i bu sürümle dağıtın** (ortamı yine olduğu gibi): site eski `MAIL_API_KEY` ile kodsuz bağlanır, skor/eczane anahtarlarını ve Android parmak izini panele taşır.
4. **Denetleyin:** Ayarlar › Altyapı (Supabase bağlı, kasa hazır, web sitesi listede), Servisler › Altyapı (Depolama, Cloudflare… dolu), Kayıtlar (`Eski ortam değişkenleri panele taşındı`).
5. **İki konteynerin Environment'ını silin** ve yeniden dağıtın. Bundan sonra kaynak panel; ortam bir daha okunmaz.

**Geri dönüş:** 30l imajına dönüp ortam değişkenlerini geri koymak yeter; veritabanındaki yeni tablolar eski sürümü etkilemez.

## Veri birimini yedekleyin

`veri` birimi küçüktür (iki dosya) ama önemlidir:
- silinirse panel yeniden **Sistem kurulumu** ister (Supabase bilgileri yeniden girilir);
- kasa anahtarı yeni üretilir: panelde girilmiş anahtarlar (R2, Cloudflare, posta sunucusu API anahtarı, İHA…) **yeniden girilmelidir**. İçerik ve haberler etkilenmez.

Yedek: panelde **Ayarlar › Güvenlik › Kasa yedeği** (kasa anahtarı parolayla şifreli iner; disk kaybında Environment'a `KB_KASA_YEDEGI` + `KB_KASA_YEDEK_PAROLASI` eklenip dağıtılır, geri yüklenince ikisi silinir). Birimin tamamı: `docker run --rm -v <proje>_veri:/v -v $PWD:/y alpine tar czf /y/yonetim-veri.tgz -C /v .` (dosya gizli anahtar içerir; güvenli yerde saklayın).

## Durum ve sorun giderme

- **Panelde:** Ayarlar › Altyapı — Supabase bağlantısı (maskeli), web siteleri (son görülme, sürüm, bağlantıyı kes), kasa, veri diskinin kalıcı olup olmadığı, süreçler ve kullanıcıları.
- **Kurulum kodunu kaybettim:** konteyneri yeniden başlatın; kod (aynı) loglara yeniden yazılır. 10 yanlış denemeden sonra 15 dakika beklenir.
- **"Veri diski kalıcı DEĞİL" uyarısı:** compose'taki `veri` birimi bağlanmamış; konteyner yeniden oluşturulunca bağlantı ve kasa kaybolur.
- **Bir süreci kapatmak:** `ISCI_BOT=0` ya da `ISCI_KIMLIK=0` (isteğe bağlı tek değişkenler; `.env.example` › 2).
- **Supabase'i taşıdım:** Ayarlar › Altyapı › **Bağlantıyı değiştir** (önce sınanır; servis anahtarını boş bırakırsanız eskisi kalır). Yeni veritabanı web sitelerini tanımaz: siteleri yeni kodla yeniden bağlayın.

## Kaynak sınırı

4,5 CPU / 6 GB. Video dönüştürme eşzamanlılığı panelden (bot ayarları) değişir. Sınırı kaldırmayın: tek video dönüştürmesi bütün çekirdekleri doldurup sunucuyu (Supabase dahil) kilitleyebilir.

## Klasör düzeni

```
kuzeybati-admin/
  src/, public/            panel (Next.js)
  isciler/haber-bot/       bot (kendi package.json'ı ve sınavları: npm test)
  isciler/kimlik/          kimlik API'si (kendi package.json'ı ve sınavları: npm test)
  calistir/yonetici.mjs    süreç yöneticisi (kurulum kipi, veri birimi, ayrı kullanıcılar)
  calistir/saglik.mjs      Docker sağlık denetimi
  Dockerfile               panel, bot, kimlik, çalışma (bookworm-slim, ffmpeg, tini)
  docker-compose.yml       tek servis: yonetim (birimler: veri, bot-tmp, loglar)
```
