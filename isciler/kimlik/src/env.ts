/**
 * ORTAM DEĞİŞKENLERİ
 *
 * Eksik bir değişkenle başlamaz: yarım yapılandırmayla çalışıp
 * sessizce mail göndermemektense açılışta net hata vermek daha
 * iyi. Dokploy'da servis kırmızı yanar, sebebi loglarda yazar.
 */
function need(name: string): string {
  const v = process.env[name]?.trim();
  if (!v) {
    console.error(`[env] ${name} tanımlı değil — servis başlatılamıyor.`);
    process.exit(1);
  }
  return v;
}

function opt(name: string, fallback: string): string {
  return process.env[name]?.trim() || fallback;
}

/*
 * ┌─ DAĞITIM TUZAĞIYDI ⚠️ ──────────────────────────────────────┐
 * │ Bu servis servis anahtarını `SUPABASE_SERVICE_KEY` adıyla   │
 * │ isterken `haber-bot` ve `kuzeybat-ai` aynı anahtarı         │
 * │ `SUPABASE_SERVICE_ROLE_KEY` adıyla istiyordu. Sunucudaki    │
 * │ tek `.env`e ortak ad yazılınca mail servisi açılışta        │
 * │ ölüyordu:                                                     │
 * │   [env] SUPABASE_SERVICE_KEY tanımlı değil — servis         │
 * │   başlatılamıyor.                                             │
 * │                                                               │
 * │ Artık İKİ AD DA kabul ediliyor. Ortak ad                     │
 * │ (`SUPABASE_SERVICE_ROLE_KEY`) önce bakılıyor; eski ad hâlâ   │
 * │ çalışıyor, yani mevcut kurulumlar bozulmuyor.               │
 * └───────────────────────────────────────────────────────────────┘
 */
function needBirI(...adlar: string[]): string {
  for (const ad of adlar) {
    const v = process.env[ad]?.trim();
    if (v) return v;
  }
  console.error(
    `[env] ${adlar.join(" ya da ")} tanımlı değil — servis başlatılamıyor.`,
  );
  process.exit(1);
}

/*
 * ┌─ SAYISAL AYARLAR DOĞRULANMIYORDU ⚠️ ──────────────────────────┐
 * │ `Number(opt("PORT", "8080"))` yazılıydı ve hiçbir denetim    │
 * │ yoktu. Ölçülen sonuçlar:                                       │
 * │                                                                 │
 * │ • `PORT=abc` → `server.listen(NaN)` → `ERR_SOCKET_BAD_PORT`.  │
 * │   Bu `main()` içinde, `setInterval`dan ÖNCE atılıyor ve       │
 * │   `void main()` olduğu için `unhandledRejection` dinleyicisine│
 * │   düşüyor: SÜREÇ AYAKTA KALIYOR, hiçbir port dinlemiyor,     │
 * │   hiçbir tur koşmuyor, kuyruk hiç akmıyor. Konteyner         │
 * │   "çalışıyor" görünüyor.                                       │
 * │ • `POLL_MS=abc` → `setInterval(fn, NaN)` → 200 ms'de 115 kez │
 * │   ateşliyor (~575/sn), bir çekirdek sürekli dolu.             │
 * │ • `RECOVER_MINUTES=abc` → `make_interval(mins => NaN)` ile    │
 * │   her turda Postgres hatası.                                   │
 * │                                                                 │
 * │ Bu dosyanın kendi açıklaması şöyle diyor: "Yarım              │
 * │ yapılandırmayla çalışıp sessizce mail göndermemektense        │
 * │ açılışta net hata vermek daha iyi." Sayısal alanlar bu        │
 * │ ilkeyi almamıştı. (`haber-bot/src/config/env.ts` içindeki     │
 * │ `num()` tam bunu yapıyor.)                                      │
 * └─────────────────────────────────────────────────────────────────┘
 *
 * ⚠ ARALIK DA DENETLENİYOR.
 *   `PORT=0` geçerli bir sayı ama "rastgele port" demek; mail
 *   servisi sabit portta dinlemek zorunda. `POLL_MS=1` de
 *   geçerli bir sayı ve veritabanını saniyede binlerce kez
 *   yoklardı.
 */
function sayi(
  key: string, fallback: number,
  sinir: { enaz: number; encok: number },
): number {
  const raw = process.env[key]?.trim();
  if (!raw) return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n)) {
    throw new Error(`${key} sayı olmalı, gelen: ${raw}`);
  }
  if (n < sinir.enaz || n > sinir.encok) {
    throw new Error(
      `${key} ${sinir.enaz}–${sinir.encok} aralığında olmalı, gelen: ${n}`,
    );
  }
  return n;
}

export const env = {
  // Supabase — kimlik işlemleri ve posta kuyruğu için
  supabaseUrl: need("SUPABASE_URL"),
  // SERVICE ROLE anahtarı: şifre/giriş kodu ve kuyruk uçları yalnızca ona açık
  // Ortak ad önce; eski ad geriye dönük uyumluluk için duruyor.
  supabaseKey: needBirI("SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SERVICE_KEY"),

  /*
   * yama 317l (30v): SMTP_*, MAIL_FROM, CDN_BASE, MAIL_LOGO_URL, POLL_MS, BULTEN_MS, RECOVER_MINUTES kalktı.
   * Bu servis posta göndermez (kuyruğa yazar); çizim, gönderim, bülten ve rapor bottadır, tek sağlayıcı
   * kendi posta sunucumuzdur. Ortamda kalan SMTP_* açılışta bir kez "kullanılmıyor" diye günlüğe yazılır.
   */

  // Sağlık ucunda görünen ad
  workerName: opt("WORKER_NAME", `kimlik-${process.pid}`),

  // HTTP sunucusu
  port: sayi("PORT", 8080, { enaz: 1, encok: 65535 }),

  /**
   * HTTP API ANAHTARI — İSTEĞE BAĞLI
   *
   * TANIMLI DEĞİLSE `/api/send` ucu HİÇ AÇILMAZ; servis yalnızca
   * kuyruğu çeker. Bu en güvenli kurulum, saldırı yüzeyi sıfır.
   *
   * Tanımlarsan uç açılır ve yalnızca bu anahtarla çağrılabilir.
   * Anahtar üretmek için:  openssl rand -hex 32
   */
  apiKey: process.env.MAIL_API_KEY?.trim() || null,

  /*
   * ┌─ 30m: ANAHTAR ARTIK ORTAMDA DEĞİL ⚠️ ───────────────────────┐
   * │ Panel bu API'yi süreç yöneticisinin açılış başına ürettiği   │
   * │ iç sırla, web sitesi panelden aldığı bağlantı koduyla        │
   * │ eşleşip kendi sırrıyla (kbw1.…) çağırıyor (bkz. web.ts).     │
   * │ MAIL_API_KEY yalnız eski web kurulumu için kalıyor: ortamda   │
   * │ duruyorsa site onunla kodsuz bağlanabiliyor.                  │
   * └──────────────────────────────────────────────────────────────┘
   */
  icSirri: process.env.KIMLIK_IC_SIRRI?.trim() || null,
  /** Botun iç köprüsü (web sitesinin ayar paketi) */
  kopruUrl: (process.env.KOPRU_URL?.trim() || "").replace(/\/+$/, "") || null,
  kopruSirri: process.env.KOPRU_KIMLIK_SIRRI?.trim() || null,

  // Anahtar doğru olsa bile IP başına dakikada kaç istek
  apiRateMax: Number(opt("API_RATE_MAX", "60")),
  apiRateWindowMs: Number(opt("API_RATE_WINDOW_MS", "60000")),

  /**
   * İZİNLİ IP'LER — isteğe bağlı ikinci katman.
   *
   * Virgülle ayrılmış liste. Doluysa yalnızca bu adreslerden
   * gelen istek kabul edilir; anahtar sızsa bile başka yerden
   * kullanılamaz.
   */
  apiAllowIps: (process.env.API_ALLOW_IPS ?? "")
    .split(",").map((x) => x.trim()).filter(Boolean),

  /**
   * GÜVENİLEN VEKİL SAYISI — `X-Forwarded-For` kaç hop geriden
   * okunacak.
   *
   * ┌─ 0 = BAŞLIĞA HİÇ GÜVENİLMEZ (ÖNTANIMLI) 🔒 ───────────────┐
   * │ ÖLÇÜLEN AÇIK: istemci IP'si `X-Forwarded-For` başlığının  │
   * │ İLK değerinden okunuyordu. O değer tam olarak saldırganın │
   * │ yazdığı şeydir; üstelik hem `API_ALLOW_IPS` listesinin    │
   * │ hem iki hız sınırının ANAHTARI oydu. Yani başlığı her     │
   * │ istekte değiştiren biri:                                   │
   * │   • IP beyaz listesini atlıyor,                            │
   * │   • dakikada 5 isteklik sıfırlama sınırını atlıyor ve      │
   * │     6 haneli kodu deneyerek hesabı ele geçirebiliyordu.    │
   * │                                                              │
   * │ Servis Docker ağının içinde; gerçek kaynak soketin kendisi.│
   * │ Önüne gerçekten vekil koyarsan hop sayısını BURADA yaz.    │
   * │ ⚠ Başlığın ilk değerini okuyan kod geri KONMAMALI.        │
   * └──────────────────────────────────────────────────────────────┘
   */
  trustProxyHops: Math.max(0, Number(opt("TRUST_PROXY_HOPS", "0")) || 0),
};
