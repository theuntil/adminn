# Kuzeybatı Haber — Kimlik servisi

Yönetim konteynerinin içinde `kimlik` süreci olarak çalışır (yalnız iç ağ, `:8081`). Web sunucusu
`MAIL_API_URL=http://kuzeybati-kimlik:8081` ile ulaşır. Kurulum ve ortam: [`kuzeybati-admin/DOKPLOY.md`](../../DOKPLOY.md).
Sınavlar: bu klasörde `npm test`.

## Ne yapar

- Şifre sıfırlama (istek, kod denetimi, yeni şifre), e-posta koduyla giriş, kayıt sonrası otomatik onay,
  e-posta denetimi, hesap silme.
- Web sitesinin bağlantı kodu ve ayar paketi (`/web/v1/*`).
- `POST /api/send`: sitenin sistem postası istekleri.

## E-posta: tek sağlayıcı (30v)

Bu servis posta **çizmez ve göndermez**; SMTP, IMAP ya da posta parolası görmez. Her posta isteği
`mail_queue`'ya yazılır; botun e-posta işçisi şablonu çizer ve **yalnız kendi posta sunucumuzdan (Stalwart)**
gönderir. Rapor ve bülten sırası da bottadır. Eski kuyruk işçisi, IMAP eşitlemesi ve ortamdaki `SMTP_*` yolu
kaldırıldı; ortamda `SMTP_*` kaldıysa servis açılışta bir kez "kullanılmıyor" diye günlüğe yazar.

## Ortam

| Değişken | Ne |
|---|---|
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Süreç yöneticisi verir (kasadan); elle girilmez |
| `KIMLIK_IC_SIRRI`, `KOPRU_URL`, `KOPRU_KIMLIK_SIRRI` | Panel ve köprüyle iç ağ kimliği (süreç yöneticisi) |
| `PORT` | Öntanım 8080 (konteynerde 8081) |
| `API_RATE_MAX`, `API_RATE_WINDOW_MS`, `API_ALLOW_IPS`, `TRUST_PROXY_HOPS` | Hız sınırı ve ağ |

## HTTP API

### `POST /api/send`

```json
{ "template": "welcome", "to": "okur@ornek.com", "to_name": "Ahmet", "payload": { "name": "Ahmet" }, "locale": "tr" }
```

Yanıt `{ "status": "sent", "queued": true }` — posta kuyrukta, bot gönderiyor. Kuyruk almadıysa (aynı alıcıya
aynı şablondan bekleyen var ya da posta kapalı): `{ "status": "skipped", "reason": "mail_disabled_or_duplicate" }`.

| Kod | Anlamı |
|---|---|
| `200` | Gönderime alındı (ya da `skipped`) |
| `400` | Bilinmeyen şablon ya da geçersiz e-posta |
| `401` | Anahtar yok veya yanlış |
| `403` | IP listede değil |
| `405` | POST dışı yöntem |
| `413` | Gövde 16 KB'den büyük |
| `429` | Hız sınırı |
| `502` | Kuyruğa yazılamadı (ayrıntı servis günlüğünde) |
| `503` | Posta panelden kapalı |

Şablonlar: `verify_email`, `password_reset`, `login_code`, `davet`, `welcome`, `newsletter_confirm`,
`newsletter_welcome`, `newsletter_daily`, `article_status`, `istatistik_raporu`. Bilinmeyen şablon reddedilir.

### `GET /health`

Kimlik gerektirmez, bilgi sızdırmaz (Docker ve Dokploy sağlık denetimi).

### `GET /status`

Yalnız panelin iç sırrıyla; yanlışsa **404** (ucun varlığı bile sızdırılmaz).

## Güvenlik

| Önlem | Neden |
|---|---|
| `timingSafeEqual` | Anahtar karşılaştırması süre ölçümüyle çözülemesin |
| Hız sınırı (yanlış anahtar ayrı kovada) | Anahtar sızsa bile sınırsız istek olmasın; yanlış anahtar meşru istekleri kilitlemesin |
| IP listesi | İkinci katman |
| 16 KB gövde sınırı | Bellek tüketme saldırısı |
| Şablon beyaz listesi | Rastgele içerik kuyruğa yazılamaz |
| Hata ayrıntısı yanıtta yok | Sunucu, şema ve hesap adları çağırana sızmaz (günlükte var) |
| Kayıtsız adreste aynı yanıt | Şifre sıfırlama ve giriş kodu adres taramasına kapalı |
| Alıcı adresi günlükte maskeli | `ok***@ornek.com` |
