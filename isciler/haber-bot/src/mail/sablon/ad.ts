/* ══════════════════════════════════════════════════════════════
   ALICI ADI — POSTAYA YALNIZ "AD" OLARAK GİREBİLİYORSA

   ┌─ ÜYELİKLE İSTENMEYEN POSTA ⚠️ ───────────────────────────────┐
   │ Hoş geldin, bülten onayı ve doğrulama postaları BAŞKASININ   │
   │ adresine de gidebiliyor: kayıt ve abonelik formu adresin    │
   │ sahibi olunduğunu sormuyor. Ad alanı ise serbest metin.     │
   │                                                               │
   │   ad   : "Ödülünüz hazır: odul-kazan.example/al"              │
   │   posta: "Hoş geldin Ödülünüz hazır: odul-kazan.example/al"   │
   │          — Kuzeybatı Haber'in kendi adresinden, kurbana.      │
   │                                                               │
   │ Bağlantıya, adrese ya da telefon numarasına benzeyen ad      │
   │ postaya HİÇ girmiyor; şablon adsız selamlamayı kullanıyor.   │
   │ Gerçek adların neredeyse hiçbiri bu kurala takılmıyor;       │
   │ takılan ("J.R. Tolkien") yalnızca adsız selamlanıyor.         │
   │                                                               │
   │ Görünmez yön/sıfır genişlik karakterleri de siliniyor:       │
   │ U+202E ile ad tersine dizilip bağlantı gizlenebiliyordu.     │
   │ NFKC tam genişlikli "／", "．" gibi benzerleri düz karaktere │
   │ çeviriyor; kural onları da yakalıyor.                         │
   └───────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */

// eslint-disable-next-line no-control-regex -- denetim karakterlerini SİLMEK için
const GORUNMEZ = /[\u0000-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;

/* Bağlantı, adres, numara ya da biçim karakteri */
const SUPHELI = /https?|www|[/\\:@<>[\]{}|=_~#%&?+*$^"`;]|\.\S{2,}|\p{Nd}{3,}/iu;

/** Postada gösterilebilecek ad; gösterilemiyorsa boş dizge */
export function guvenliAd(ham: unknown): string {
  if (typeof ham !== "string") return "";
  const ad = ham.normalize("NFKC").replace(GORUNMEZ, "").replace(/\s+/g, " ").trim();
  if (!ad || ad.length > 50 || SUPHELI.test(ad)) return "";
  return ad;
}

/* `deger()` `ad` yoksa `name` ve `to_name`a bakıyor; üçü birlikte süzülüyor */
const AD_ALANLARI = ["ad", "name", "to_name"] as const;

/** Yükün kopyası — ad alanları süzülmüş */
export function adlariSuz<T extends Record<string, unknown>>(yuk: T): T {
  const kopya: Record<string, unknown> = { ...yuk };
  for (const k of AD_ALANLARI) {
    if (k in kopya) kopya[k] = guvenliAd(kopya[k]);
  }
  return kopya as T;
}

/**
 * Ad boşken selamlamadaki yer tutucu, önündeki virgül ve boşlukla
 * birlikte kalkıyor:
 *   "Merhaba {{ad}},"        → "Merhaba,"
 *   "Здравствуйте, {{ad}}!"  → "Здравствуйте!"
 *   "مرحبًا {{ad}}،"          → "مرحبًا،"
 */
export function adsizSelam(metin: string): string {
  /* 38: panelin eski değişken düğmesiyle kaydedilen tek parantezli `{ad}` de (bkz. index.ts › YER_TUTUCU) */
  return metin.replace(/[ \t]*,?[ \t]*(?:\{\{\s*(?:ad|name|to_name)\s*\}\}|(?<!\{)\{\s*ad\s*\}(?!\}))/gi, "");
}
