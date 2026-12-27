/* ══════════════════════════════════════════════════════════════
   SOSYAL MEDYA GÖMÜLERİ — panel (45) · Instagram · X · YouTube · TikTok · Facebook (46)

   Veritabanı her öğeyi `{platform, tur, kimlik}` olarak saklıyor
   (yama 276 · bölüm 38); bağlantıyı sunucu çözüyor (`gomu_cozumle`),
   tetikleyici her yazımda doğruluyor, yinelenenleri ayıklıyor, en
   çok 10 öğe kabul ediyor (fazlası reddediliyor, kırpılmıyor).

   ┌─ SİTEDEKİYLE AYNI DESENLER ⚠️ ─────────────────────────────┐
   │ Doğrulayıcı, anahtar ve adres kurucu sitenin `lib/gomu.ts`  │
   │ dosyasının tipli kopyası (kuzeybati-web). Biri değişirse    │
   │ öbürü ve sunucudaki `gomu_gecerli` de: üçü aynı kararı      │
   │ vermeli. Panel ayrıca tür adlarını, hata metinlerini (sitenin│
   │ `gomu.*` sözlüğüyle aynı) ve kayıt yükünü kuruyor.           │
   └──────────────────────────────────────────────────────────────┘

   46: eklerken küçük önizleme — YouTube'da küçük resim (dokununca
   oynatıcı), Instagram/X/TikTok/Facebook'ta platformun KENDİ kökenindeki
   çerçeve (sandbox; platform betiği panele girmez), hesapta sade kart.
   Adres yalnız bu üç alandan kuruluyor.
   ══════════════════════════════════════════════════════════════ */

export type GomuPlatform = "instagram" | "x" | "youtube" | "tiktok" | "facebook";
export type GomuTur = "gonderi" | "reel" | "video" | "kisa" | "hesap";

export interface Gomu {
  platform: GomuPlatform;
  tur: GomuTur;
  kimlik: string;
}

/** Sunucunun `gomu_cozumle` hata kodları */
export type GomuHata = "bos" | "adres" | "platform" | "bicim" | "hikaye" | "liste" | "kisa";
/** Panelin kendi durumları: ağ/sunucu, yinelenen, sınır, eklenmemiş bağlantıyla kayıt */
export type GomuUyari = GomuHata | "sunucu" | "var" | "enFazla" | "bekleyen";

export const GOMU_EN_FAZLA = 10;

const IG_KOD = /^[A-Za-z0-9_-]{5,64}$/;
const IG_AD = /^[a-z0-9._]{1,30}$/;
const X_NO = /^[1-9][0-9]{0,18}$/;
const X_AD = /^[A-Za-z0-9_]{1,15}$/;
const YT_NO = /^[A-Za-z0-9_-]{11}$/;
const YT_TUTAMAK = /^@[^/?#%&=+\s<>"'\\\u0000-\u001f\u007f]{3,30}$/u;
const YT_KANAL = /^UC[A-Za-z0-9_-]{22}$/;
const YT_ESKI = /^(c|user)\/[A-Za-z0-9._-]{1,100}$/;
/* 46: TikTok ve Facebook — sunucudaki gomu_gecerli / gomu_tt_kullanici_mi / gomu_fb_sayfa_mi ile AYNI */
const TT_NO = /^[1-9][0-9]{8,24}$/;
const TT_AD = /^[a-z0-9._]{2,24}$/;
const FB_NO = /^[1-9][0-9]{4,24}$/;
const FB_SAYFA = /^[A-Za-z0-9.]{1,80}$/;
const FB_GONDERI = /^([A-Za-z0-9.]{1,80})\/posts\/[A-Za-z0-9]{1,100}$/;
const FB_AYRILMIS = new Set([
  "about", "ads", "apps", "bookmarks", "business", "careers", "checkpoint", "developers", "dialog",
  "events", "friends", "fundraisers", "gaming", "games", "groups", "hashtag", "help", "home", "home.php",
  "jobs", "l.php", "legal", "live", "login", "login.php", "marketplace", "media", "memories", "messages",
  "notifications", "pages", "people", "permalink.php", "photo", "photo.php", "photos", "plugins",
  "policies", "privacy", "profile.php", "public", "r.php", "recover", "reg", "reel", "reels", "saved",
  "search", "settings", "share", "sharer", "sharer.php", "stories", "story.php", "video.php", "videos",
  "watch", "posts", "pg", "tr", "en",
]);
const ttAdMi = (k: string) => TT_AD.test(k) && !k.startsWith(".") && !k.endsWith(".");
const fbSayfaMi = (k: string) => FB_SAYFA.test(k) && !k.startsWith(".") && !k.endsWith(".") && !k.includes("..") && !FB_AYRILMIS.has(k.toLowerCase());

/* Platformların ayrılmış yolları — sunucudaki `gomu_ig_kullanici_mi` / `gomu_x_kullanici_mi` ile AYNI */
const IG_AYRILMIS = new Set([
  "about", "accounts", "api", "ar", "challenge", "developer", "developers",
  "direct", "direct_v2", "directory", "emails", "embed", "embed.js", "explore",
  "graphql", "help", "i", "igtv", "legal", "lite", "location", "locations",
  "nametag", "oauth", "p", "press", "privacy", "qr", "reel", "reels", "s",
  "session", "sessions", "static", "stories", "terms", "threads", "topics",
  "tv", "web", "your_activity",
]);
const X_AYRILMIS = new Set([
  "about", "account", "ar", "articles", "bookmarks", "communities", "compose",
  "connect", "de", "display", "download", "embed", "en", "es", "explore",
  "followers", "following", "fr", "grok", "hashtag", "help", "home", "i",
  "i18n", "intent", "it", "ja", "jobs", "likes", "lists", "live", "login",
  "logout", "media", "messages", "notifications", "oauth", "onboarding",
  "places", "premium", "privacy", "pt", "rules", "ru", "safety", "search",
  "session", "sessions", "settings", "share", "signup", "spaces", "status",
  "statuses", "topics", "tos", "tr", "verified", "who_to_follow", "widgets",
]);

/** Tek öğe: geçerliyse temiz kopya, değilse null (sunucudaki `gomu_gecerli` ile aynı kural) */
export function gomuGecerli(x: unknown): Gomu | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const p = o.platform, t = o.tur, k = o.kimlik;
  if (typeof p !== "string" || typeof t !== "string" || typeof k !== "string") return null;
  if (p === "youtube") {
    if ((t === "video" || t === "kisa") && YT_NO.test(k)) return { platform: p, tur: t, kimlik: k };
    if (t === "hesap" && (YT_TUTAMAK.test(k) || YT_KANAL.test(k) || YT_ESKI.test(k))) {
      return { platform: p, tur: t, kimlik: k };
    }
    return null;
  }
  if (p === "instagram") {
    if ((t === "gonderi" || t === "reel") && IG_KOD.test(k)) return { platform: p, tur: t, kimlik: k };
    const ad = k.toLowerCase();
    if (t === "hesap" && IG_AD.test(ad) && !ad.startsWith(".") && !ad.endsWith(".")
        && !ad.includes("..") && !IG_AYRILMIS.has(ad)) {
      return { platform: p, tur: t, kimlik: ad };
    }
    return null;
  }
  if (p === "x") {
    if (t === "gonderi" && X_NO.test(k)) return { platform: p, tur: t, kimlik: k };
    if (t === "hesap" && X_AD.test(k) && !X_AYRILMIS.has(k.toLowerCase())) return { platform: p, tur: t, kimlik: k };
    return null;
  }
  if (p === "tiktok") {
    if (t === "video" && TT_NO.test(k)) return { platform: p, tur: t, kimlik: k };
    const ad = k.toLowerCase();
    if (t === "hesap" && ttAdMi(ad)) return { platform: p, tur: t, kimlik: ad };
    return null;
  }
  if (p === "facebook") {
    if (t === "gonderi") {
      const m = FB_GONDERI.exec(k);
      return m && fbSayfaMi(m[1]!) ? { platform: p, tur: t, kimlik: k } : null;
    }
    if ((t === "video" || t === "reel") && FB_NO.test(k)) return { platform: p, tur: t, kimlik: k };
    if (t === "hesap" && fbSayfaMi(k)) return { platform: p, tur: t, kimlik: k };
    return null;
  }
  return null;
}

/**
 * Aynı gönderi/hesap mı: YouTube video↔kısa ve Instagram gönderi↔reel aynı
 * kimlikte AYNI öğe (sunucu da öyle ayıklıyor); hesapta büyük/küçük harf yok.
 */
export function gomuAnahtari(g: Gomu): string {
  return g.tur === "hesap"
    ? `${g.platform}|h|${g.kimlik.toLowerCase()}`
    : `${g.platform}|g|${g.kimlik}`;
}

/** Veritabanından gelen ham değer → temiz liste (bozuk öğe atlanır, aynısı bir kez, en çok 10) */
export function gomuleriOku(ham: unknown): Gomu[] {
  if (!Array.isArray(ham)) return [];
  const gorulen = new Set<string>();
  const sonuc: Gomu[] = [];
  for (const x of ham) {
    const g = gomuGecerli(x);
    if (!g) continue;
    const a = gomuAnahtari(g);
    if (gorulen.has(a)) continue;
    gorulen.add(a);
    sonuc.push(g);
    if (sonuc.length >= GOMU_EN_FAZLA) break;
  }
  return sonuc;
}

const kod = encodeURIComponent;

/** Platformdaki asıl adres (yeni sekmede açılır) — yalnız üç alandan */
export function gomuAdresi(g: Gomu): string {
  switch (g.platform) {
    case "instagram":
      if (g.tur === "hesap") return `https://www.instagram.com/${kod(g.kimlik)}/`;
      return `https://www.instagram.com/${g.tur === "reel" ? "reel" : "p"}/${kod(g.kimlik)}/`;
    case "x":
      return g.tur === "hesap"
        ? `https://x.com/${kod(g.kimlik)}`
        : `https://x.com/i/status/${kod(g.kimlik)}`;
    case "youtube":
      if (g.tur === "kisa") return `https://www.youtube.com/shorts/${kod(g.kimlik)}`;
      if (g.tur === "video") return `https://www.youtube.com/watch?v=${kod(g.kimlik)}`;
      if (g.kimlik.startsWith("@")) return `https://www.youtube.com/@${kod(g.kimlik.slice(1))}`;
      if (g.kimlik.startsWith("UC")) return `https://www.youtube.com/channel/${kod(g.kimlik)}`;
      {
        const [on, ad] = g.kimlik.split("/");
        return `https://www.youtube.com/${on === "user" ? "user" : "c"}/${kod(ad ?? "")}`;
      }
    case "tiktok":
      return g.tur === "hesap" ? `https://www.tiktok.com/@${kod(g.kimlik)}` : `https://www.tiktok.com/@/video/${kod(g.kimlik)}`;
    case "facebook":
      return facebookAdresi(g);
  }
}

/** Facebook'taki asıl adres (gömme eklentisi de bunu ister) */
export function facebookAdresi(g: Gomu): string {
  if (g.tur === "video") return `https://www.facebook.com/watch/?v=${kod(g.kimlik)}`;
  if (g.tur === "reel") return `https://www.facebook.com/reel/${kod(g.kimlik)}`;
  if (g.tur === "gonderi") {
    const [sayfa, , no] = g.kimlik.split("/");
    return `https://www.facebook.com/${kod(sayfa ?? "")}/posts/${kod(no ?? "")}`;
  }
  return FB_NO.test(g.kimlik) ? `https://www.facebook.com/profile.php?id=${kod(g.kimlik)}` : `https://www.facebook.com/${kod(g.kimlik)}`;
}

/**
 * Önizleme çerçevesi (sitedeki `cerceveAdresi` ile aynı): Instagram gönderi/reel/hesap, X gönderisi, TikTok
 * videosu, Facebook gönderisi/videosu/Reels'i. YouTube (küçük resim + oynatıcı) ve öteki hesaplar (kart) için null.
 */
export function cerceveAdresi(g: Gomu): string | null {
  if (g.platform === "instagram") {
    if (g.tur === "hesap") return `https://www.instagram.com/${kod(g.kimlik)}/embed/`;
    return `https://www.instagram.com/${g.tur === "reel" ? "reel" : "p"}/${kod(g.kimlik)}/embed/`;
  }
  if (g.platform === "x" && g.tur === "gonderi") return `https://platform.twitter.com/embed/Tweet.html?id=${kod(g.kimlik)}&dnt=true&lang=tr`;
  if (g.platform === "tiktok" && g.tur === "video") return `https://www.tiktok.com/player/v1/${kod(g.kimlik)}?description=1&music_info=1&rel=0`;
  if (g.platform === "facebook" && g.tur !== "hesap") {
    const eklenti = g.tur === "gonderi" ? "post" : "video";
    const genislik = g.tur === "reel" ? 320 : g.tur === "video" ? 560 : 500;
    return `https://www.facebook.com/plugins/${eklenti}.php?href=${kod(facebookAdresi(g))}&show_text=${g.tur === "gonderi" ? "true" : "false"}&width=${genislik}`;
  }
  return null;
}

/** YouTube küçük resmi ve oynatıcısı (çerezsiz) */
export const ytKapak = (id: string) => `https://i.ytimg.com/vi/${kod(id)}/hqdefault.jpg`;
export const ytOynatici = (id: string) => `https://www.youtube-nocookie.com/embed/${kod(id)}?autoplay=1&rel=0&playsinline=1`;

/*
 * 50: "ig" — Instagram gönderisi yalnız görselle (api/gomu/ig, lib/ig-onizleme.ts);
 * hesaplar (Instagram dahil) çerçevesiz profil kartı. Instagram profil çerçevesi
 * son gönderileri çekmeye çalışıp konsola hata döküyor, gönderi çerçevesi beğeni
 * ve yorum satırlarıyla sayfada ayrı bir site gibi duruyordu.
 */
export type OnizlemeTuru = "youtube" | "cerceve" | "hesap" | "ig";
export function onizlemeTuru(g: Gomu): OnizlemeTuru {
  if (g.tur === "hesap") return "hesap";
  if (g.platform === "youtube") return "youtube";
  if (g.platform === "instagram" && g.tur === "gonderi") return "ig";
  return cerceveAdresi(g) ? "cerceve" : "hesap";
}

/** 50: Instagram gönderisinin görseli (panelin kendi kökeninden; yalnız personel) */
export const igGorselAdresi = (id: string) => `/api/gomu/ig/${kod(id)}`;

/**
 * Önizleme kutusunun gerçek ölçüsü (çerçeve bu ölçüde çizilir, kutuya sığacak kadar küçültülür).
 * Dikey içerik 9:16, video 16:9; gönderi çerçeveleri platformun asgari genişliğinde.
 */
export function onizlemeOlcusu(g: Gomu): { genislik: number; yukseklik: number } {
  if (g.platform === "youtube") return g.tur === "kisa" ? { genislik: 270, yukseklik: 480 } : { genislik: 480, yukseklik: 270 };
  if (g.platform === "tiktok") return { genislik: 325, yukseklik: 578 };
  if (g.platform === "facebook") {
    if (g.tur === "reel") return { genislik: 320, yukseklik: 569 };
    if (g.tur === "video") return { genislik: 560, yukseklik: 315 };
    return { genislik: 500, yukseklik: 600 };
  }
  if (g.platform === "x") return { genislik: 550, yukseklik: 640 };
  return g.tur === "hesap" ? { genislik: 400, yukseklik: 520 } : { genislik: 400, yukseklik: 640 };
}

/**
 * Hesabın kısa adı: "@kuzeybatihaber", "c/Ad" → "Ad", kanal kimliği → null.
 * Görünmez biçim karakterleri (Unicode Cf) atılıyor: bir ad başka bir ad gibi görünemez.
 */
export function hesapAdi(g: Gomu): string | null {
  if (g.tur !== "hesap") return null;
  let ham: string | null;
  if (g.platform === "youtube") {
    if (g.kimlik.startsWith("@")) ham = g.kimlik;
    else if (g.kimlik.startsWith("UC")) ham = null;
    else ham = g.kimlik.split("/")[1] ?? null;
  } else if (g.platform === "facebook") {
    /* sayısal profil kimliği ad değil */
    ham = FB_NO.test(g.kimlik) ? null : g.kimlik;
  } else {
    ham = `@${g.kimlik}`;
  }
  if (ham === null) return null;
  const temiz = ham.replace(/\p{Cf}/gu, "");
  return temiz === "" || temiz === "@" ? null : temiz;
}

/* ── panel metinleri (sitenin `gomu.*` sözlüğüyle aynı) ─────────────── */

const TUR_ADI: Record<GomuPlatform, Partial<Record<GomuTur, string>>> = {
  instagram: { gonderi: "Instagram gönderisi", reel: "Instagram Reels", hesap: "Instagram hesabı" },
  x: { gonderi: "X gönderisi", hesap: "X hesabı" },
  youtube: { video: "YouTube videosu", kisa: "YouTube Shorts", hesap: "YouTube kanalı" },
  tiktok: { video: "TikTok videosu", hesap: "TikTok hesabı" },
  facebook: { gonderi: "Facebook gönderisi", video: "Facebook videosu", reel: "Facebook Reels", hesap: "Facebook sayfası" },
};

export const PLATFORM_ADI: Record<GomuPlatform, string> = {
  instagram: "Instagram", x: "X", youtube: "YouTube", tiktok: "TikTok", facebook: "Facebook",
};

/** "Instagram gönderisi", "X hesabı", "YouTube Shorts"… */
export function gomuTurAdi(g: Gomu): string {
  return TUR_ADI[g.platform][g.tur] ?? g.platform;
}

/** Satırdaki bağlantı metni */
export function gomuAcEtiketi(g: Gomu): string {
  switch (g.platform) {
    case "instagram": return "Instagram'da aç";
    case "x": return "X'te aç";
    case "tiktok": return "TikTok'ta aç";
    case "facebook": return "Facebook'ta aç";
    default: return g.tur === "hesap" ? "YouTube'da aç" : "YouTube'da izle";
  }
}

/** Satırda görünen kimlik: hesapta @ad, gönderide kod/numara; kanal kimliğinde "Kanal" */
export function gomuGorunenKimlik(g: Gomu): string {
  if (g.tur === "hesap") return hesapAdi(g) ?? (g.platform === "youtube" ? "Kanal" : g.platform === "facebook" ? `Profil ${g.kimlik}` : g.kimlik);
  if (g.platform === "facebook" && g.tur === "gonderi") return g.kimlik.split("/")[0] ?? g.kimlik;
  return g.kimlik;
}

export const GOMU_METNI: Record<GomuUyari, string> = {
  bos: "Bağlantıyı yapıştırın.",
  adres: "Bu bir bağlantı değil. Gönderinin ya da hesabın adresini kopyalayıp yapıştırın.",
  platform: "Yalnız Instagram, X, YouTube, TikTok ve Facebook bağlantıları eklenebilir.",
  bicim: "Bu bağlantı bir gönderi, video ya da hesap değil.",
  hikaye: "Hikâyeler eklenemez (24 saatte siliniyor). Gönderi, Reels ya da video bağlantısı yapıştırın.",
  liste: "Oynatma listesi eklenemez. Tek bir videonun bağlantısını yapıştırın.",
  kisa: "Kısa paylaşım bağlantısı açılamıyor. Gönderiyi tarayıcıda açıp adres çubuğundaki tam bağlantıyı yapıştırın.",
  sunucu: "Bağlantı şu an kontrol edilemedi. Biraz sonra yeniden deneyin.",
  var: "Bu paylaşım zaten ekli.",
  enFazla: `En fazla ${GOMU_EN_FAZLA} paylaşım eklenebilir.`,
  bekleyen: "Sosyal medya bağlantısı eklenemedi. Düzeltin ya da alanı boşaltın.",
};

const SUNUCU_HATALARI = new Set<GomuHata>(["bos", "adres", "platform", "bicim", "hikaye", "liste", "kisa"]);

/**
 * `gomu_cozumle` yanıtı → öğe ya da hata kodu. Beklenmeyen biçim (eski sunucu,
 * bozuk yanıt) "sunucu" sayılıyor: okura anlamlı bir cümle gider, öğe eklenmez.
 */
export function cozumOku(yanit: unknown): { gomu: Gomu } | { hata: GomuHata | "sunucu" } {
  if (yanit && typeof yanit === "object" && !Array.isArray(yanit)) {
    const h = (yanit as Record<string, unknown>).hata;
    if (typeof h === "string") return { hata: SUNUCU_HATALARI.has(h as GomuHata) ? (h as GomuHata) : "sunucu" };
  }
  const g = gomuGecerli(yanit);
  return g ? { gomu: g } : { hata: "sunucu" };
}

/** Listeye ekle: aynısı varsa "var", sınırdaysa "enFazla" (liste değişmez) */
export function gomuEkle(liste: readonly Gomu[], g: Gomu): { liste: Gomu[] } | { hata: "var" | "enFazla" } {
  if (liste.some((x) => gomuAnahtari(x) === gomuAnahtari(g))) return { hata: "var" };
  if (liste.length >= GOMU_EN_FAZLA) return { hata: "enFazla" };
  return { liste: [...liste, g] };
}

/** Bir sıra yukarı (-1) ya da aşağı (+1); kenardaysa liste aynen döner */
export function gomuTasi(liste: readonly Gomu[], i: number, yon: -1 | 1): Gomu[] {
  const j = i + yon;
  if (i < 0 || i >= liste.length || j < 0 || j >= liste.length) return [...liste];
  const yeni = [...liste];
  [yeni[i], yeni[j]] = [yeni[j]!, yeni[i]!];
  return yeni;
}

export function gomuKaldir(liste: readonly Gomu[], i: number): Gomu[] {
  return liste.filter((_, k) => k !== i);
}

/** İki liste aynı sırada aynı öğeler mi */
export function gomulerAyni(a: readonly Gomu[], b: readonly Gomu[]): boolean {
  return a.length === b.length && a.every((x, i) => {
    const y = b[i]!;
    return x.platform === y.platform && x.tur === y.tur && x.kimlik === y.kimlik;
  });
}

/**
 * KAYIT YÜKÜ (veri kaybı yok):
 *   • liste değişmediyse `gomuler` anahtarı HİÇ gönderilmez — sunucu haberin
 *     (ya da bekleyen sürümün) gömülerini olduğu gibi korur;
 *   • değiştiyse sıralı `{platform, tur, kimlik}` dizisi; hepsi kaldırıldıysa [].
 */
export function gomuYuku(ilk: readonly Gomu[], simdi: readonly Gomu[]): { gomuler?: Gomu[] } {
  if (gomulerAyni(ilk, simdi)) return {};
  return { gomuler: simdi.map((g) => ({ platform: g.platform, tur: g.tur, kimlik: g.kimlik })) };
}
