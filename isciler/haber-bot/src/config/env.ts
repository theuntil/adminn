/**
 * Ortam değişkenleri — açılışta doğrulanır.
 *
 * TASARIM: Eksik/bozuk env varsa bot BAŞLAMAZ (fail-fast).
 * Yarı çalışan bot, hiç çalışmayan bottan tehlikelidir:
 * haberleri alır ama medyayı kaydedemez, sen de fark etmezsin.
 *
 * Çalışma zamanı ayarları (aralık, kalite, video eşikleri) burada DEĞİL —
 * onlar bot_settings tablosunda, panelden değiştirilebilir.
 * Burada sadece sırlar ve altyapı adresleri var.
 */

function required(key: string): string {
  const v = process.env[key]?.trim();
  if (!v) {
    throw new Error(
      `Eksik ortam değişkeni: ${key}\n\n` +
      `  .env dosyası var mı ve bu değişken dolu mu kontrol et.\n` +
      `  Yerelde çalıştırırken:  npm start   (otomatik .env okur)\n` +
      `  veya:                   node --env-file=.env dist/index.js\n` +
      `  Docker'da .env otomatik yüklenir (env_file).\n`,
    );
  }
  return v;
}

function optional(key: string, fallback = ""): string {
  return process.env[key]?.trim() || fallback;
}

function num(key: string, fallback: number): number {
  const raw = process.env[key]?.trim();
  if (!raw) return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n)) throw new Error(`${key} sayı olmalı, gelen: ${raw}`);
  return n;
}

function bool(key: string, fallback: boolean): boolean {
  const raw = process.env[key]?.trim().toLowerCase();
  if (!raw) return fallback;
  return ["1", "true", "yes", "evet"].includes(raw);
}

function assertUrl(key: string, value: string): string {
  try { new URL(value); } catch { throw new Error(`${key} geçerli URL değil: ${value}`); }
  return value.replace(/\/+$/, "");
}

export const env = {
  nodeEnv: optional("NODE_ENV", "production"),
  isDev: optional("NODE_ENV") === "development",
  logLevel: optional("LOG_LEVEL", "info") as "debug" | "info" | "warn" | "error",
  /** "pretty" = okunabilir (varsayılan), "json" = log toplayıcı için */
  logFormat: (optional("LOG_FORMAT", "pretty") === "json" ? "json" : "pretty") as "pretty" | "json",
  /** Aynı DB'ye bakan birden fazla instance'ı ayırt etmek için */
  instanceId: optional("INSTANCE_ID", `bot-${process.pid}`),

  // ---- IHA ------------------------------------------------
  /*
   * ┌─ yama 278 · İHA BİLGİLERİ ARTIK PANELDEN DE GELEBİLİR ──────┐
   * │ Panel › Sağlayıcılar › İHA'ya girilen kullanıcı kodu, adı ve │
   * │ parola (şifreli, kasa) önce geliyor. Burası YEDEK: panelde   │
   * │ bilgi yoksa ya da veritabanı henüz 29b değilse bot bunlarla  │
   * │ çalışmaya devam ediyor. Bu yüzden zorunlu değiller; dördü de │
   * │ boş bırakılabilir ama yarım bırakılamaz (validateEnv).       │
   * └──────────────────────────────────────────────────────────────┘
   */
  iha: {
    baseUrl: assertUrl("IHA_RSS_URL",
      optional("IHA_RSS_URL", "https://abonerss.iha.com.tr/xml/standartrss")),
    userCode: optional("IHA_USER_CODE"),
    userName: optional("IHA_USER_NAME"),
    userPassword: optional("IHA_USER_PASSWORD"),
    /**
     * Sağlayıcı kuralı: istekler arası minimum 30 saniye.
     *
     * 33 sn kullanıyoruz — 3 sn güvenlik payı. Canlıda tam 30 sn'de
     * bile "en az 30 saniye olmalıdır" hatası alındı; IHA süreyi
     * kendi tarafında ölçüyor ve ağ gecikmesi/saat kayması sınırı
     * delebiliyor. Bu değer 30000'in ALTINA indirilemez.
     */
    minIntervalMs: Math.max(30_000, num("IHA_MIN_INTERVAL_MS", 33_000)),
    /** Medya sunucusu hotlink koruması yapıyor olabilir */
    referer: optional("IHA_REFERER", "https://www.iha.com.tr/"),
  },

  // ---- Supabase -------------------------------------------
  /*
   * 30m: Dokploy'a yazılmıyor. Süreç yöneticisi /app/veri/baglanti.json'dan
   * (panelin kurulum ekranında girilen) verip başlatıyor.
   */
  supabase: {
    url: assertUrl("SUPABASE_URL", required("SUPABASE_URL")),
    /** service_role: RLS'i bypass eder. ASLA istemciye gitmez. */
    serviceKey: required("SUPABASE_SERVICE_ROLE_KEY"),
    /** Herkese açık anahtar: yalnız web sitesinin ayar paketine konuyor */
    anonKey: optional("SUPABASE_ANON_KEY"),
  },

  // ---- R2 (S3 uyumlu) — ESKİ YEDEK -------------------------
  /*
   * ┌─ 30m: DEPOLAMA PANELDE ⚠️ ─────────────────────────────────┐
   * │ Servisler › Altyapı › Depolama (sağlayıcı "r2"): hesap, kova,│
   * │ genel adres (CDN) ve anahtarlar kasada. Burası yalnız eski   │
   * │ kurulumun ortamı: panelde kayıt yoksa bot bunları açılışta  │
   * │ bir kez panele (kasaya) taşıyor; sonra Dokploy'dan silinir.  │
   * │ Hiçbiri zorunlu değil: depolama hiç ayarlanmamışsa medya     │
   * │ işleri bekler, bot çalışmaya devam eder.                     │
   * └──────────────────────────────────────────────────────────────┘
   */
  s3: {
    endpoint: optional("S3_ENDPOINT").replace(/\/+$/, ""),
    region: optional("S3_REGION", "auto"),
    bucket: optional("S3_BUCKET"),
    accessKeyId: optional("S3_ACCESS_KEY_ID"),
    secretAccessKey: optional("S3_SECRET_ACCESS_KEY"),
    /** Public CDN kökü — DB'de tam URL saklanmaz, burada birleşir */
    cdnBase: optional("CDN_BASE").replace(/\/+$/, ""),
  },

  // ---- Cloudflare önbelleği (isteğe bağlı) -----------------
  /*
   * ⚠ SİLİNEN DOSYA CDN'DE BİR YIL KALIYORDU.
   *   Yüklemeler `Cache-Control: max-age=31536000, immutable` ile
   *   yazılıyor; R2'den silinen görsel Cloudflare'in kenar
   *   sunucularından gelmeye devam ediyordu ("silinen haberin
   *   görseli hâlâ açılıyor"). İkisi de doluysa temizleyici
   *   sildiği her dosyanın adresini önbellekten de siliyor.
   *   Boşsa yalnız R2'den silinir (eski davranış).
   *
   *   CLOUDFLARE_ZONE_ID   : CDN alan adının bölgesi (Overview → Zone ID)
   *   CLOUDFLARE_API_TOKEN : yalnız "Zone → Cache Purge → Purge" yetkili belirteç
   */
  cloudflare: {
    zoneId: optional("CLOUDFLARE_ZONE_ID"),
    apiToken: optional("CLOUDFLARE_API_TOKEN"),
  },

  // ---- Redis ----------------------------------------------
  redis: {
    url: optional("REDIS_URL", "redis://127.0.0.1:6379"),
    prefix: optional("REDIS_PREFIX", "haberbot"),
  },

  /* SMTP_* (eski ortam yolu) 30u'da kalktı: tek posta akışı — uyarılar posta kuyruğundan, kendi posta sunucumuzla */

  // ---- Geçici dosyalar ------------------------------------
  tmpDir: optional("TMP_DIR", "/tmp/haberbot"),
  /** Disk koruması: paylaşımlı sunucuda /tmp dolarsa Supabase de yazamaz */
  tmpMaxBytes: num("TMP_MAX_BYTES", 10 * 1024 ** 3),

  // ---- Bildirim gönderimi ---------------------------------
  /*
   * ⚠ ÜÇ PROTOKOL, TEK İŞÇİ.
   *   Android ve iOS artık FCM ile, tarayıcılar VAPID web push
   *   ile, eski uygulama kurulumları ise Expo ile gidiyor.
   *   Her biri AYRI yapılandırma istiyor ama hiçbiri zorunlu
   *   değil: anahtarı olmayan protokol kapalı sayılıyor ve o
   *   protokolün cihazları "hata" olarak işaretlenip yeniden
   *   denenmiyor — sonsuz kuyruk döngüsü olmasın.
   *
   *   ⚠ FCM ÖZEL ANAHTARI .env İÇİNDE TEK SATIR OLMAK ZORUNDA.
   *     Google'ın verdiği JSON'daki `\n` kaçışları olduğu gibi
   *     bırakılıyor; aşağıda gerçek satır sonuna çevriliyor.
   *     Çok satırlı yapıştırılan anahtar .env ayrıştırıcısını
   *     bozuyor ve bot "invalid_grant" ile açılmıyordu.
   */
  push: {
    fcm: {
      projectId: optional("FCM_PROJECT_ID"),
      clientEmail: optional("FCM_CLIENT_EMAIL"),
      privateKey: optional("FCM_PRIVATE_KEY").replace(/\\n/g, "\n"),
      /* Sınavda gerçek Google'a gitmemek için */
      tokenUrl: optional("FCM_TOKEN_URL", "https://oauth2.googleapis.com/token"),
      baseUrl: optional("FCM_BASE_URL", "https://fcm.googleapis.com"),
    },
    vapid: {
      publicKey: optional("VAPID_PUBLIC_KEY"),
      privateKey: optional("VAPID_PRIVATE_KEY"),
      /* RFC 8292: iletişim adresi; "mailto:" ya da site adresi */
      /* yama 313: marka adresi gömülü değil — yoksa site adresi (https: de geçerli konu) */
      subject: optional("VAPID_SUBJECT", optional("SITE_URL", "")),
    },
    expo: {
      baseUrl: optional("EXPO_BASE_URL", "https://exp.host"),
    },
    /** Tek turda kaç cihaza gönderilecek */
    yigin: num("PUSH_YIGIN", 400),
    /** Aynı anda kaç istek açık kalacak */
    eszaman: num("PUSH_ESZAMAN", 12),
    /** Her isteğin zaman aşımı */
    zamanAsimiMs: num("PUSH_ZAMAN_ASIMI_MS", 30_000),
    /** Kural motoru kaç saniyede bir bakacak */
    kuralAraligiSn: num("PUSH_KURAL_ARALIGI_SN", 60),
    /**
     * Derin bağlantıların önüne eklenecek adres.
     *
     * ⚠ VERİTABANI GÖRELİ YOL TUTUYOR ("/haber/slug").
     *   Bildirime tıklandığında tarayıcının açacağı adres tam
     *   olmak zorunda; göreli yol web push'ta hiçbir şey
     *   açmıyordu — hata da vermiyordu.
     */
    /* 30m: asıl değer panelde (Ayarlar › Alan adları); bu yalnız eski ortam/öntanım (altyapi/adresler.ts) */
    /* yama 313: öntanımlı (marka) adres yok — asıl kaynak panel (Ayarlar › Genel › Alan adı) */
    siteUrl: optional("SITE_URL") ? assertUrl("SITE_URL", optional("SITE_URL")) : "",
    /*
     * ⚠ "EN FAZLA DENEME" BURADA DEĞİL.
     *   Tekrar sayısını hem botta hem veritabanında tutmaya
     *   başlamıştım: ikisi farklı olduğunda hangisinin
     *   geçerli olduğu belirsiz kalıyordu. Sayı tek yerde,
     *   `bildirim_teslim_sonuc` içinde.
     */
  },

  // ---- Sağlık ---------------------------------------------
  healthPort: num("HEALTH_PORT", 8080),
  /*
   * 30k denetimi: sağlık ucu yalnız konteynerin içinden okunuyor (Docker
   * sağlık denetimi, süreç yöneticisi, panel 127.0.0.1 üzerinden). Tüm
   * arayüzlerde dinlemesi, Dokploy'un ortak ağındaki her konteynerin bot
   * durumunu (kuyruklar, hata sayıları) okuyabilmesi demekti.
   */
  healthHost: (process.env.HEALTH_HOST ?? "").trim() || "127.0.0.1",

  // ---- Sır kasası (yama 278) --------------------------------
  /*
   * Panelde tarayıcıda şifrelenen sağlayıcı sırlarını ÇÖZEN tek
   * anahtar. Üretmek: `node dist/kasa/anahtar-uret.js`.
   * Değiştirirken eskisi KB_KASA_ANAHTARI_ESKI'ye taşınır; bot eski
   * kayıtları onunla çözüp yeni anahtarla yeniden şifreler.
   */
  /** yama 281: e-posta işçisi bu süreçte (MAIL_ISCI=0 kapatır; geri dönüşte) */
  mail: {
    etkin: optional("MAIL_ISCI", "1") !== "0",
  },

  /**
   * yama 282: IP engel işçisi bu süreçte (IP_ISCI=0 kapatır). Sunucu güvenlik
   * duvarına ve Cloudflare'e yazma artık yalnız burada; kapalıysa engeller
   * yalnız sitede geçerli olur, sunucuya gitmez.
   */
  ip: {
    etkin: optional("IP_ISCI", "1") !== "0",
  },

  /** yama 294 · 317i: personel posta hesapları (Stalwart, tek kaynak) işçisi; POSTA_ISCI=0 kapatır */
  posta: {
    etkin: optional("POSTA_ISCI", "1") !== "0",
    /**
     * YAMA 306: web postası köprüsü (yalnız 127.0.0.1). Sırrı yönetim
     * konteynerinin süreç yöneticisi her açılışta üretip panelle bota verir;
     * yoksa köprü kapalı kalır (panelde web postası açılmaz).
     */
    kopruPort: num("POSTA_KOPRU_PORT", 8082),
    kopruSirri: optional("POSTA_KOPRU_SIRRI"),
    /** 30m: kimlik API'sinin köprü sırrı (web sitesi ayar paketi); süreç yöneticisi verir */
    kimlikSirri: optional("KOPRU_KIMLIK_SIRRI"),
  },

  /** yama 279: yapay zekâ işçisi bu süreçte (AI_ISCI=0 kapatır) */
  ai: {
    etkin: optional("AI_ISCI", "1") !== "0",
  },
  kasa: {
    anahtar: optional("KB_KASA_ANAHTARI"),
    eski: optional("KB_KASA_ANAHTARI_ESKI"),
  },
} as const;

/** İHA bilgileri ortamda eksiksiz mi (panel yedeği) */
export function ihaOrtamTam(): boolean {
  return Boolean(env.iha.userCode && env.iha.userName && env.iha.userPassword);
}

/** Kimlik bilgileri query string'de — bu URL asla loglanmaz */
export function buildFeedUrl(k?: {
  adres?: string | null; kod: string; ad: string; parola: string;
}): string {
  const u = new URL(k?.adres || env.iha.baseUrl);
  u.searchParams.set("UserCode", k ? k.kod : env.iha.userCode);
  u.searchParams.set("UserName", k ? k.ad : env.iha.userName);
  u.searchParams.set("UserPassword", k ? k.parola : env.iha.userPassword);
  return u.toString();
}

/** Log ve hata mesajlarında kullanılacak güvenli sürüm */
export function redactUrl(url: string): string {
  try {
    const u = new URL(url);
    for (const k of ["UserPassword", "UserCode", "UserName", "param1", "token", "sig"]) {
      if (u.searchParams.has(k)) u.searchParams.set(k, "***");
    }
    return u.toString();
  } catch {
    return "***";
  }
}

/** Açılışta çağrılır; env bozuksa burada patlar */
export function validateEnv(): void {
  if (env.iha.minIntervalMs < 30_000) {
    throw new Error("IHA_MIN_INTERVAL_MS 30000'in altına indirilemez (sağlayıcı limiti)");
  }
  const ihaDolu = [env.iha.userCode, env.iha.userName, env.iha.userPassword].filter(Boolean).length;
  if (ihaDolu > 0 && ihaDolu < 3) {
    throw new Error(
      "İHA ortam bilgileri yarım: IHA_USER_CODE, IHA_USER_NAME ve IHA_USER_PASSWORD " +
      "üçü birlikte verilmeli (ya da üçü de boş bırakılıp panelden girilmeli)",
    );
  }
  if (!env.supabase.serviceKey.startsWith("eyJ") && !env.supabase.serviceKey.startsWith("sb_secret_")
      && env.supabase.serviceKey.length < 40) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY geçersiz görünüyor");
  }
  /* 30m: eski ortam depolaması yarım bırakılmasın (panel kaydı yoksa taşınıyor) */
  const s3Dolu = [env.s3.endpoint, env.s3.bucket, env.s3.accessKeyId, env.s3.secretAccessKey].filter(Boolean).length;
  if (s3Dolu > 0 && s3Dolu < 4) {
    throw new Error("Eski ortam depolaması yarım: S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID ve S3_SECRET_ACCESS_KEY " +
      "dördü birlikte verilmeli ya da hepsi silinmeli (depolama artık Servisler › Altyapı › Depolama'da)");
  }
  if (env.s3.endpoint) { try { new URL(env.s3.endpoint); } catch { throw new Error("S3_ENDPOINT geçerli URL değil"); } }
  if (env.s3.cdnBase) { try { new URL(env.s3.cdnBase); } catch { throw new Error("CDN_BASE geçerli URL değil"); } }

  /*
   * ⚠ YARIM YAPILANDIRMA, HİÇ YAPILANDIRMAMAKTAN KÖTÜ.
   *   FCM için üç alandan ikisi doldurulduğunda bot sessizce
   *   açılıyor, her gönderim "yapılandırılmadı" diye
   *   işaretleniyor ve kimse bildirim almıyordu. Eksik olan
   *   alan açılışta söyleniyor.
   */
  const f = env.push.fcm;
  const fcmDolu = [f.projectId, f.clientEmail, f.privateKey].filter(Boolean).length;
  if (fcmDolu > 0 && fcmDolu < 3) {
    throw new Error(
      "FCM yapılandırması yarım: FCM_PROJECT_ID, FCM_CLIENT_EMAIL ve " +
      "FCM_PRIVATE_KEY üçü birlikte verilmeli (ya da üçü de boş bırakılmalı)",
    );
  }
  if (fcmDolu === 3 && !f.privateKey.includes("BEGIN PRIVATE KEY")) {
    throw new Error(
      "FCM_PRIVATE_KEY bir PEM anahtarı değil. Google'ın verdiği JSON'daki " +
      "private_key alanını, \\n kaçışlarıyla birlikte tek satır olarak koy.",
    );
  }

  const v = env.push.vapid;
  const vapidDolu = [v.publicKey, v.privateKey].filter(Boolean).length;
  if (vapidDolu === 1) {
    throw new Error("VAPID_PUBLIC_KEY ve VAPID_PRIVATE_KEY birlikte verilmeli");
  }
}
