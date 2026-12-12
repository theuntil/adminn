# Kurulum sırası

## Tek SQL dosyası var: `kurulum.sql`

Veritabanının **tamamı** tek dosyada ve her çalıştırmada baştan
sona akıyor: tablolar, RLS, RPC'ler, botun kontrol katmanı
(`bot_settings`, `bot_runs`, `bot_failures`, watchdog) ve
bugüne kadarki 227 yamanın hepsi.

```
docker exec -i kuzeybat-supabase-ruetth-db-1 \
  psql -U postgres -d postgres -v ON_ERROR_STOP=1 < /root/kurulum.sql
```

Tekrar çalıştırılabilir; var olan veriyi ve panelden değiştirilen
ayarları korur.

## ⚠ ESKİ YAMA LİSTESİ KALDIRILDI — GERİ KOYMAYIN

Bu dosyada 14 SQL dosyasını "bu sırayla çalıştır" diyen bir
tablo vardı (`supabase_kurulum.sql`, `bot_kontrol.sql`,
`yama-01-slug.sql` … `watchdog.sql`).

Üç sorunu vardı:

1. **Dosyaların çoğu artık yok.** Liste 14 dosya sayıyordu,
   pakette yalnızca biri duruyordu. Talimatı izleyen kişi
   ikinci adımda tıkanıyordu.
2. **Duran dosya da tehlikeliydi.** `bot_kontrol.sql` botun
   kontrol katmanını kuruyordu; aynı tablolar ve işlevler
   `kurulum.sql` içinde ve **227 yama daha yeni**. Eskisini
   çalıştırmak botun durum takibini geriye alırdı.
3. Numaralı yamalar 1–11 aralığındaydı; bugün 227'deyiz.

`bot_kontrol.sql` paketten çıkarıldı. İçeriğinin tamamının
`kurulum.sql` içinde olduğu, kurulu veritabanındaki 15 nesne
(tablo + işlev) tek tek aranarak doğrulandı.
