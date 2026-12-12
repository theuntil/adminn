/* ═══════════════════════════════════════════════════════════════
   KODDAKİ ŞABLONLARIN DÖRT DİLDEKİ METİNLERİ

   ┌─ EN/RU/AR ABONEYE TÜRKÇE BÜLTEN GİDİYORDU ⚠️ ──────────────┐
   │ Bülten (günlük ve son dakika) ile bülten hoş geldin maili  │
   │ yalnız koddaki şablonla çiziliyor ve `render()` dil        │
   │ almıyordu. Ölçüldü: İngilizce ve Arapça aboneye "Günün     │
   │ haberleri", "Son dakika: …" konulu, `<html lang="tr">`     │
   │ mailler gitti; bağlantılar Türkçe sayfaya açılıyordu.      │
   │                                                              │
   │ Artık kuyruktaki işin dili (`mail_queue.locale`) buraya     │
   │ geliyor: konu, başlıklar, düğmeler, alt bilgi, tarih ve    │
   │ bağlantılar o dilde; Arapça sağdan sola çiziliyor.          │
   │ Haber başlığı/özeti zaten veritabanından abonenin dilinde  │
   │ geliyor (yama 276, `bulten_kuyrukla`).                       │
   └──────────────────────────────────────────────────────────────┘

   ⚠ Panelden düzenlenen şablonlar (doğrulama, şifre, hoş geldin,
     bülten onayı, haber durumu) veritabanından ve kendi dilinde
     geliyor; buradaki karşılıkları yalnız o satır silinirse
     kullanılan YEDEKTİR.
   ═══════════════════════════════════════════════════════════════ */

import { metinlerKur } from "./kalip.js";

/*
 * ┌─ DİLLER VERİTABANINDA (yama 314) ─────────────────────────────────────────┐
 * │ Sitenin dilleri panelden (Ayarlar › Dil). Kodda dört dilin (tr, en, ru, ar) │
 * │ e-posta metni hazır (METIN); öteki dil (fr, fa…) metnini dil paketinden     │
 * │ alıyor (kalip.ts — eksik kalıp Türkçe). Panelde değiştirilen Türkçe metin    │
 * │ de paketten. Dilin yönü, tarih biçimi, adres öneki ve yol parçaları         │
 * │ `kb_dil_kaydi_bot()` kaydından; kayıt yoksa (sınav, eski veritabanı) kodun   │
 * │ dört dili ve eski yol parçaları.                                             │
 * └──────────────────────────────────────────────────────────────────────────────┘
 */
export type Dil = string;
type YerlesikDil = "tr" | "en" | "ru" | "ar";
const YERLESIK: readonly YerlesikDil[] = ["tr", "en", "ru", "ar"];
const yerlesikMi = (d: string): d is YerlesikDil => (YERLESIK as readonly string[]).includes(d);
const SAGDAN_SOLA = new Set(["ar", "fa", "he", "ur", "ps", "ckb", "dv", "yi", "sd", "ug"]);

type Parca = "news" | "account" | "signup";
type Yollar = { seg?: Partial<Record<string, string>> };
export interface BotDili {
  kod: string;
  yon: "ltr" | "rtl";
  etiket: string;
  varsayilan: boolean;
  yollar: Yollar;
  yerlesik: boolean;
  /** posta.* metinleri: Türkçede panelin değişiklikleri, öteki dilde çeviri paketi */
  posta: Record<string, string>;
}
interface Kayit {
  varsayilan: string;
  diller: Map<string, BotDili>;
  temel: Yollar;
  yedek: Yollar;
  metinler: Map<string, Metinler>;
}
let KAYIT: Kayit | null = null;
let SON_OKUMA = 0;

function nesne(x: unknown): Record<string, unknown> {
  return x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {};
}
function metinHaritasi(x: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(nesne(x))) if (typeof v === "string") out[k] = v;
  return out;
}
function yollarOku(x: unknown): Yollar {
  return { seg: metinHaritasi(nesne(x).seg) };
}

/** kb_dil_kaydi_bot() yanıtını kaydet; bozuk ya da boş yanıt son kaydı değiştirmez */
export function dilKaydiAyarla(ham: unknown): boolean {
  const o = nesne(ham);
  const diller = new Map<string, BotDili>();
  for (const h of Array.isArray(o.diller) ? o.diller : []) {
    const d = nesne(h);
    const kod = typeof d.kod === "string" ? d.kod : "";
    if (!/^[a-z]{2,3}$/.test(kod)) continue;
    diller.set(kod, {
      kod,
      yon: d.yon === "rtl" ? "rtl" : "ltr",
      etiket: typeof d.etiket === "string" && d.etiket ? d.etiket : kod,
      varsayilan: d.varsayilan === true,
      yollar: yollarOku(d.yollar),
      yerlesik: d.yerlesik === true,
      posta: metinHaritasi(d.posta),
    });
  }
  if (diller.size === 0) return false;
  const v = typeof o.varsayilan === "string" && diller.has(o.varsayilan) ? o.varsayilan
    : [...diller.values()].find((d) => d.varsayilan)?.kod ?? [...diller.keys()][0]!;
  KAYIT = { varsayilan: v, diller, temel: yollarOku(o.temel_yollar), yedek: yollarOku(o.yedek_yollar), metinler: new Map() };
  return true;
}

/** Kaydı tazele (en çok dakikada bir okunur; okunamazsa son kayıt kalır) */
export async function dilKaydiTazele(oku: () => Promise<unknown>, tazeMs = 60_000): Promise<void> {
  if (KAYIT && Date.now() - SON_OKUMA < tazeMs) return;
  SON_OKUMA = Date.now();
  try {
    dilKaydiAyarla(await oku());
  } catch {
    /* eski kayıt (ya da kodun dört dili) sürer */
  }
}

/** Sınavlar için: kaydı boşalt */
export function _dilKaydiSifirla(): void {
  KAYIT = null;
  SON_OKUMA = 0;
}

/** "en-US", "FR", null → sitenin dili (kayıttaki) ya da varsayılan dil */
export function dilKodu(ham: unknown): Dil {
  const s = String(ham ?? "").trim().toLowerCase();
  const adaylar = [s.slice(0, 3), s.slice(0, 2)].filter((x) => /^[a-z]{2,3}$/.test(x));
  if (KAYIT) {
    for (const a of adaylar) if (KAYIT.diller.has(a)) return a;
    return KAYIT.varsayilan;
  }
  for (const a of adaylar) if (yerlesikMi(a)) return a;
  return "tr";
}

export function yon(dil: Dil): "rtl" | "ltr" {
  const d = KAYIT?.diller.get(dil);
  if (d) return d.yon;
  return SAGDAN_SOLA.has(dil) ? "rtl" : "ltr";
}

/* Kayıt yokken kodun eski yol parçaları (web: i18n/config — eskiden segments.news / account / signup) */
const ESKI_YOL: Record<YerlesikDil, Record<Parca, string>> = {
  tr: { news: "haber", account: "hesabim", signup: "kayit" },
  en: { news: "news", account: "account", signup: "signup" },
  ru: { news: "novosti", account: "akkaunt", signup: "registraciya" },
  ar: { news: "khabar", account: "hisabi", signup: "tasjil" },
};

function onek(dil: Dil): string {
  return dil === (KAYIT?.varsayilan ?? "tr") ? "" : `/${dil}`;
}
function parca(dil: Dil, ad: Parca): string {
  if (KAYIT) {
    const v = KAYIT.diller.get(dil)?.yollar.seg?.[ad];
    if (v) return v;
    return (dil === "tr" ? KAYIT.temel : KAYIT.yedek).seg?.[ad] ?? (yerlesikMi(dil) ? ESKI_YOL[dil][ad] : ad);
  }
  return yerlesikMi(dil) ? ESKI_YOL[dil][ad] : ad;
}

export function anaSayfa(site: string, dil: Dil): string {
  return `${site}${onek(dil)}`;
}

export function haberAdresi(site: string, dil: Dil, slug: string): string {
  return `${site}${onek(dil)}/${parca(dil, "news")}/${encodeURIComponent(slug)}`;
}

export function hesapAdresi(site: string, dil: Dil, sorgu = ""): string {
  return `${site}${onek(dil)}/${parca(dil, "account")}${sorgu}`;
}

/* yama 312: kayıt sayfası (web: segments.signup) — aboneyi siteye davet */
export function kayitAdresi(site: string, dil: Dil, eposta = ""): string {
  return `${site}${onek(dil)}/${parca(dil, "signup")}${eposta ? `?eposta=${encodeURIComponent(eposta)}` : ""}`;
}

/** Bülten sayfaları dil önekiyle açılıyor; yol parçaları çevrilmiyor. */
export function bultenSayfasi(
  site: string, dil: Dil,
  sayfa: "bulten-tercih" | "bulten-onay" | "bulten-cikis",
  token: unknown,
): string {
  return `${site}${onek(dil)}/${sayfa}?token=${encodeURIComponent(String(token ?? ""))}`;
}

const ESKI_INTL: Record<YerlesikDil, string> = { tr: "tr-TR", en: "en-GB", ru: "ru-RU", ar: "ar" };

/** Tarih ve sayı biçimi için BCP 47 etiketi (geçersizse Türkçe) */
export function intlEtiketi(dil: Dil): string {
  const e = KAYIT?.diller.get(dil)?.etiket ?? (yerlesikMi(dil) ? ESKI_INTL[dil] : dil);
  try {
    return Intl.getCanonicalLocales(e)[0] ?? "tr-TR";
  } catch {
    return "tr-TR";
  }
}

/** Bülten manşetinin tarih satırı: "20 Kasım · 21:05" (Türkiye saati) */
export function tarihEtiketi(dil: Dil, d: Date = new Date()): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat(intlEtiketi(dil), {
      timeZone: "Europe/Istanbul",
      day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
      hour12: false,
      numberingSystem: "latn",
    }).formatToParts(d).map((x) => [x.type, x.value]),
  ) as Record<string, string>;
  return `${p.day} ${p.month} · ${p.hour}:${p.minute}`;
}

/**
 * Dilin e-posta metinleri: kodda yerleşik dil (en, ru, ar) koddan; Türkçe koddan (panelde
 * değiştirilen kalıp varsa paketten); öteki dil paketinden (eksik kalıp Türkçe).
 */
export function metin(dil: Dil): Metinler {
  if (!KAYIT) return yerlesikMi(dil) ? METIN[dil] : METIN.tr;
  const hazir = KAYIT.metinler.get(dil);
  if (hazir) return hazir;
  const tr = KAYIT.diller.get("tr")?.posta ?? {};
  const d = KAYIT.diller.get(dil);
  const m = dil === "tr"
    ? (Object.keys(tr).length ? metinlerKur(tr) : METIN.tr)
    : yerlesikMi(dil)
      ? METIN[dil]
      : metinlerKur({ ...tr, ...(d?.posta ?? {}) });
  KAYIT.metinler.set(dil, m);
  return m;
}

export interface Metinler {
  merhaba: (ad: string) => string;
  yoksay: string;
  /* bülten */
  sonDakikaRozet: string;
  gununHaberleri: string;
  sonDakika: string;
  sonDakikaKonu: (baslik: string) => string;
  haberYok: string;
  haberinTamami: string;
  tumHaberler: string;
  bultenAltBilgi: (marka: string) => string;
  tercihleriDegistir: string;
  abonelikIptal: string;
  /* bülten hoş geldin */
  bhKonu: string;
  bhBaslik: (ad: string) => string;
  bhP1: string;
  bhP2: string;
  bhDugme: string;
  bhMetin: string;
  /* bülten onayı (yedek) */
  boKonu: string;
  boBaslik: (ad: string) => string;
  boP: string;
  boDugme: string;
  /* hoş geldin (yedek) */
  hgKonu: (marka: string) => string;
  hgBaslik: (ad: string) => string;
  hgP: string;
  hgDugme: string;
  /* doğrulama (yedek) */
  edKonu: string;
  edBaslik: string;
  edP: string;
  edSure: string;
  edZorunluDegil: string;
  /* şifre (yedek) */
  sdKonu: string;
  sdBaslik: string;
  sdP: string;
  sdSure: string;
  sdUyari: string;
  /* yama 295: e-posta koduyla giriş */
  gkKonu: string;
  gkBaslik: string;
  gkP: string;
  gkSure: string;
  gkUyari: string;
  /* haber durumu (yedek) */
  hdBaslik: string;
  hdYayinda: string;
  hdYayinlanmadi: string;
  hdOkP: string;
  hdRedP: string;
  hdDugme: string;
  hdAltBilgi: string;
  /* bildirim kutusu postası (yama 313) */
  bdVarsayilan: string;
  bdDugme: string;
  bdAltBilgi: (tur: string) => string;
  /* yama 314: panelden yazılan şablonların alt bilgisi ve siteye davet (eskiden index.ts'te dört dilli harita) */
  hesapAltBilgi: (marka: string) => string;
  svKonu: (marka: string) => string;
  svSelam: (ad: string) => string;
  svGovde: (marka: string) => string;
  svDugme: string;
  svAlt: string;
}

export const METIN: Record<YerlesikDil, Metinler> = {
  tr: {
    merhaba: (ad) => (ad ? `Merhaba ${ad}` : "Merhaba"),
    yoksay: "Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin.",
    sonDakikaRozet: "SON DAKİKA",
    gununHaberleri: "Günün haberleri",
    sonDakika: "Son dakika",
    sonDakikaKonu: (b) => `Son dakika: ${b}`,
    haberYok: "Bu dönemde senin seçtiğin ölçütlere uyan haber çıkmadı.",
    haberinTamami: "Haberin tamamını oku",
    tumHaberler: "Tüm haberler",
    bultenAltBilgi: (m) => `Bu bülteni ${m} aboneliğin için aldın.`,
    tercihleriDegistir: "Tercihlerini değiştir",
    abonelikIptal: "Abonelikten çık",
    bhKonu: "Bülten aboneliğin başladı",
    bhBaslik: (ad) => (ad ? `Hoş geldin ${ad}` : "Aboneliğin başladı"),
    bhP1: "Seçtiğin şehir ve kategorilere göre haberleri göndereceğiz.",
    bhP2: "Gönderim saatini, sıklığını ve şehirlerini istediğin zaman değiştirebilirsin.",
    bhDugme: "Tercihlerimi aç",
    bhMetin: "Bülten aboneliğin başladı.\nTercihlerin:",
    boKonu: "Bülten aboneliğini onayla",
    boBaslik: (ad) => (ad ? `Son bir adım ${ad}` : "Son bir adım"),
    boP: "Günün öne çıkan haberlerini almak için aboneliğini onayla.",
    boDugme: "Aboneliği onayla",
    hgKonu: (m) => `${m} ailesine hoş geldin`,
    hgBaslik: (ad) => (ad ? `Hoş geldin ${ad}` : "Hoş geldin"),
    hgP: "Hesabın hazır. Artık haberleri kaydedebilir, yorum yapabilir ve şehrine göre hava durumu, namaz vakti ve nöbetçi eczane bilgisine ulaşabilirsin.",
    hgDugme: "Siteye git",
    edKonu: "e-posta doğrulama kodun",
    edBaslik: "E-posta doğrulama",
    edP: "E-posta adresini doğrulamak için aşağıdaki kodu gir.",
    edSure: "Kod 24 saat geçerli.",
    edZorunluDegil: "Doğrulama zorunlu değil; yapmasan da yorum yapabilir, haber kaydedebilirsin.",
    sdKonu: "şifre değiştirme kodun",
    sdBaslik: "Şifre değiştirme",
    sdP: "Aşağıdaki kodu siteye gir.",
    sdSure: "Kod 10 dakika geçerli.",
    sdUyari: "Bu isteği sen yapmadıysan şifreni değiştirme.",
    gkKonu: "giriş kodun",
    gkBaslik: "Giriş kodu",
    gkP: "Hesabına girmek için aşağıdaki kodu gir.",
    gkSure: "Kod 10 dakika geçerli ve tek kullanımlık.",
    gkUyari: "Bu isteği sen yapmadıysan kodu kimseyle paylaşma; hesabına kimse giremez.",
    hdBaslik: "Haber durumu",
    hdYayinda: "Haberin yayında",
    hdYayinlanmadi: "Haberin yayınlanmadı",
    hdOkP: "Gönderdiğin haber onaylandı ve yayına alındı.",
    hdRedP: "Gönderdiğin haber bu hâliyle yayınlanmadı. Düzenleyip yeniden gönderebilirsin.",
    hdDugme: "Haberlerime git",
    hdAltBilgi: "Bu bildirimi editör olduğun için aldın.",
    bdVarsayilan: "Yeni bildirimin var",
    bdDugme: "Bildirimi aç",
    bdAltBilgi: (tur) => `Bu postayı ${tur ? `“${tur}” ` : ""}bildirimlerinde e-postayı açık tuttuğun için aldın. Bildirim tercihlerinden kapatabilirsin.`,
    hesapAltBilgi: (m) => `Bu e-postayı ${m} hesabın olduğu için aldın.`,
    svKonu: (m) => `${m ? m + " · " : ""}Ücretsiz üye ol`,
    svSelam: (a) => (a ? `Merhaba ${a},` : "Merhaba,"),
    svGovde: () => "Bültenimizi okuduğun için teşekkürler. Sitemize ücretsiz üye olursan haberleri kaydedebilir, yorum yazabilir, yazar ve konu takip edebilir, bildirim tercihlerini tek yerden yönetebilirsin.",
    svDugme: "Üye ol",
    svAlt: "Bu daveti bülten aboneliğin nedeniyle aldın. İstemiyorsan yok sayabilirsin; aboneliğin değişmez.",
  },
  en: {
    merhaba: (ad) => (ad ? `Hi ${ad}` : "Hi"),
    yoksay: "If you didn't request this, you can ignore this email.",
    sonDakikaRozet: "BREAKING",
    gununHaberleri: "Today's news",
    sonDakika: "Breaking news",
    sonDakikaKonu: (b) => `Breaking: ${b}`,
    haberYok: "No stories matched your preferences in this period.",
    haberinTamami: "Read the full story",
    tumHaberler: "All news",
    bultenAltBilgi: (m) => `You received this newsletter because you subscribed to ${m}.`,
    tercihleriDegistir: "Change your preferences",
    abonelikIptal: "Unsubscribe",
    bhKonu: "Your newsletter subscription has started",
    bhBaslik: (ad) => (ad ? `Welcome, ${ad}` : "Your subscription has started"),
    bhP1: "We'll send you news for the cities and categories you chose.",
    bhP2: "You can change the delivery time, frequency and cities at any time.",
    bhDugme: "Open my preferences",
    bhMetin: "Your newsletter subscription has started.\nYour preferences:",
    boKonu: "Confirm your newsletter subscription",
    boBaslik: (ad) => (ad ? `One last step, ${ad}` : "One last step"),
    boP: "Confirm your subscription to receive the day's top stories.",
    boDugme: "Confirm subscription",
    hgKonu: (m) => `Welcome to ${m}`,
    hgBaslik: (ad) => (ad ? `Welcome, ${ad}` : "Welcome"),
    hgP: "Your account is ready. You can now save articles, leave comments and see the weather, prayer times and on-duty pharmacies for your city.",
    hgDugme: "Go to the site",
    edKonu: "your verification code",
    edBaslik: "Email verification",
    edP: "Enter the code below to verify your email address.",
    edSure: "The code is valid for 24 hours.",
    edZorunluDegil: "Verification is optional; you can still comment and save articles without it.",
    sdKonu: "your password change code",
    sdBaslik: "Password change",
    sdP: "Enter the code below on the site.",
    sdSure: "The code is valid for 10 minutes.",
    sdUyari: "If you didn't request this, don't change your password.",
    gkKonu: "your sign-in code",
    gkBaslik: "Sign-in code",
    gkP: "Enter the code below to sign in to your account.",
    gkSure: "The code is valid for 10 minutes and can be used once.",
    gkUyari: "If you didn't request this, don't share the code with anyone; nobody can sign in without it.",
    hdBaslik: "Article status",
    hdYayinda: "Your article is live",
    hdYayinlanmadi: "Your article was not published",
    hdOkP: "Your article was approved and published.",
    hdRedP: "Your article wasn't published as submitted. You can edit it and send it again.",
    hdDugme: "Go to my articles",
    hdAltBilgi: "You received this because you write for us.",
    bdVarsayilan: "You have a new notification",
    bdDugme: "Open notification",
    bdAltBilgi: (tur) => `You received this because email is on for ${tur ? `“${tur}” ` : "these "}notifications. You can turn it off in your notification settings.`,
    hesapAltBilgi: (m) => `You received this email because you have a ${m} account.`,
    svKonu: (m) => (m ? `Join ${m}` : "Join us"),
    svSelam: (a) => (a ? `Hello ${a},` : "Hello,"),
    svGovde: (m) => `Thanks for reading our newsletter. With a free ${m} account you can save stories, comment, follow writers and topics, and manage your notifications in one place.`,
    svDugme: "Create account",
    svAlt: "You received this invitation because you subscribe to our newsletter. You can ignore it; your subscription won't change.",
  },
  ru: {
    merhaba: (ad) => (ad ? `Здравствуйте, ${ad}` : "Здравствуйте"),
    yoksay: "Если вы этого не запрашивали, просто проигнорируйте письмо.",
    sonDakikaRozet: "СРОЧНО",
    gununHaberleri: "Новости дня",
    sonDakika: "Срочные новости",
    sonDakikaKonu: (b) => `Срочно: ${b}`,
    haberYok: "За этот период нет новостей, подходящих под ваши настройки.",
    haberinTamami: "Читать полностью",
    tumHaberler: "Все новости",
    bultenAltBilgi: (m) => `Вы получили эту рассылку, потому что подписались на ${m}.`,
    tercihleriDegistir: "Изменить настройки",
    abonelikIptal: "Отписаться",
    bhKonu: "Ваша подписка на рассылку оформлена",
    bhBaslik: (ad) => (ad ? `Добро пожаловать, ${ad}` : "Подписка оформлена"),
    bhP1: "Мы будем присылать новости по выбранным вами городам и рубрикам.",
    bhP2: "Время отправки, частоту и города можно изменить в любой момент.",
    bhDugme: "Открыть настройки",
    bhMetin: "Ваша подписка на рассылку оформлена.\nНастройки:",
    boKonu: "Подтвердите подписку на рассылку",
    boBaslik: (ad) => (ad ? `Остался один шаг, ${ad}` : "Остался один шаг"),
    boP: "Подтвердите подписку, чтобы получать главные новости дня.",
    boDugme: "Подтвердить подписку",
    hgKonu: (m) => `Добро пожаловать в ${m}`,
    hgBaslik: (ad) => (ad ? `Добро пожаловать, ${ad}` : "Добро пожаловать"),
    hgP: "Ваш аккаунт готов. Теперь вы можете сохранять новости, оставлять комментарии и смотреть погоду, время намаза и дежурные аптеки в своём городе.",
    hgDugme: "Перейти на сайт",
    edKonu: "код подтверждения",
    edBaslik: "Подтверждение e-mail",
    edP: "Введите код ниже, чтобы подтвердить адрес e-mail.",
    edSure: "Код действует 24 часа.",
    edZorunluDegil: "Подтверждение необязательно: комментировать и сохранять новости можно и без него.",
    sdKonu: "код для смены пароля",
    sdBaslik: "Смена пароля",
    sdP: "Введите этот код на сайте.",
    sdSure: "Код действует 10 минут.",
    sdUyari: "Если вы не запрашивали смену пароля, ничего не меняйте.",
    gkKonu: "ваш код для входа",
    gkBaslik: "Код для входа",
    gkP: "Введите этот код, чтобы войти в аккаунт.",
    gkSure: "Код действует 10 минут и только один раз.",
    gkUyari: "Если вы не запрашивали вход, никому не сообщайте код — без него войти нельзя.",
    hdBaslik: "Статус новости",
    hdYayinda: "Ваша новость опубликована",
    hdYayinlanmadi: "Ваша новость не опубликована",
    hdOkP: "Отправленная вами новость одобрена и опубликована.",
    hdRedP: "Новость не опубликована в текущем виде. Вы можете отредактировать её и отправить снова.",
    hdDugme: "К моим новостям",
    hdAltBilgi: "Вы получили это уведомление как автор.",
    bdVarsayilan: "У вас новое уведомление",
    bdDugme: "Открыть уведомление",
    bdAltBilgi: (tur) => `Вы получили это письмо, потому что для уведомлений ${tur ? `«${tur}» ` : ""}включена почта. Отключить можно в настройках уведомлений.`,
    hesapAltBilgi: (m) => `Вы получили это письмо, потому что у вас есть аккаунт ${m}.`,
    svKonu: (m) => `Присоединяйтесь к ${m}`,
    svSelam: (a) => (a ? `Здравствуйте, ${a}!` : "Здравствуйте!"),
    svGovde: (m) => `Спасибо, что читаете нашу рассылку. С бесплатной учётной записью ${m} вы сможете сохранять новости, комментировать, подписываться на авторов и темы и управлять уведомлениями.`,
    svDugme: "Зарегистрироваться",
    svAlt: "Вы получили это приглашение как подписчик рассылки. Его можно проигнорировать — подписка не изменится.",
  },
  ar: {
    merhaba: (ad) => (ad ? `مرحبًا ${ad}` : "مرحبًا"),
    yoksay: "إذا لم تطلب ذلك، يمكنك تجاهل هذه الرسالة.",
    sonDakikaRozet: "عاجل",
    gununHaberleri: "أخبار اليوم",
    sonDakika: "أخبار عاجلة",
    sonDakikaKonu: (b) => `عاجل: ${b}`,
    haberYok: "لم تُنشر أخبار تطابق تفضيلاتك خلال هذه الفترة.",
    haberinTamami: "اقرأ الخبر كاملًا",
    tumHaberler: "كل الأخبار",
    bultenAltBilgi: (m) => `وصلتك هذه النشرة لأنك مشترك في ${m}.`,
    tercihleriDegistir: "تغيير تفضيلاتك",
    abonelikIptal: "إلغاء الاشتراك",
    bhKonu: "بدأ اشتراكك في النشرة",
    bhBaslik: (ad) => (ad ? `أهلًا بك يا ${ad}` : "بدأ اشتراكك"),
    bhP1: "سنرسل إليك الأخبار حسب المدن والفئات التي اخترتها.",
    bhP2: "يمكنك تغيير وقت الإرسال وتكراره والمدن في أي وقت.",
    bhDugme: "افتح تفضيلاتي",
    bhMetin: "بدأ اشتراكك في النشرة.\nتفضيلاتك:",
    boKonu: "أكّد اشتراكك في النشرة",
    boBaslik: (ad) => (ad ? `خطوة أخيرة يا ${ad}` : "خطوة أخيرة"),
    boP: "أكّد اشتراكك لتصلك أبرز أخبار اليوم.",
    boDugme: "تأكيد الاشتراك",
    hgKonu: (m) => `أهلًا بك في ${m}`,
    hgBaslik: (ad) => (ad ? `أهلًا بك يا ${ad}` : "أهلًا بك"),
    hgP: "حسابك جاهز. يمكنك الآن حفظ الأخبار والتعليق عليها، ومتابعة حالة الطقس ومواقيت الصلاة والصيدليات المناوبة في مدينتك.",
    hgDugme: "انتقل إلى الموقع",
    edKonu: "رمز التأكيد",
    edBaslik: "تأكيد البريد الإلكتروني",
    edP: "أدخل الرمز أدناه لتأكيد بريدك الإلكتروني.",
    edSure: "الرمز صالح لمدة 24 ساعة.",
    edZorunluDegil: "التأكيد اختياري؛ يمكنك التعليق وحفظ الأخبار من دونه.",
    sdKonu: "رمز تغيير كلمة المرور",
    sdBaslik: "تغيير كلمة المرور",
    sdP: "أدخل الرمز أدناه في الموقع.",
    sdSure: "الرمز صالح لمدة 10 دقائق.",
    sdUyari: "إذا لم تطلب ذلك، فلا تغيّر كلمة المرور.",
    gkKonu: "رمز تسجيل الدخول",
    gkBaslik: "رمز تسجيل الدخول",
    gkP: "أدخل الرمز أدناه لتسجيل الدخول إلى حسابك.",
    gkSure: "الرمز صالح لمدة 10 دقائق ولمرة واحدة فقط.",
    gkUyari: "إذا لم تطلب ذلك، فلا تشارك الرمز مع أحد؛ لا يمكن لأحد الدخول بدونه.",
    hdBaslik: "حالة الخبر",
    hdYayinda: "نُشر خبرك",
    hdYayinlanmadi: "لم يُنشر خبرك",
    hdOkP: "تمت الموافقة على الخبر الذي أرسلته ونُشر.",
    hdRedP: "لم يُنشر الخبر بصيغته الحالية. يمكنك تعديله وإرساله مجددًا.",
    hdDugme: "انتقل إلى أخباري",
    hdAltBilgi: "وصلك هذا الإشعار لأنك من كتّابنا.",
    bdVarsayilan: "لديك إشعار جديد",
    bdDugme: "فتح الإشعار",
    bdAltBilgi: (tur) => `وصلتك هذه الرسالة لأن البريد مفعّل لإشعارات ${tur ? `«${tur}» ` : ""}. يمكنك إيقافه من إعدادات الإشعارات.`,
    hesapAltBilgi: (m) => `وصلتك هذه الرسالة لأن لديك حسابًا في ${m}.`,
    svKonu: (m) => `انضم إلى ${m}`,
    svSelam: (a) => (a ? `مرحبًا ${a}،` : "مرحبًا،"),
    svGovde: (m) => `شكرًا لقراءتك نشرتنا. بحساب مجاني في ${m} يمكنك حفظ الأخبار والتعليق ومتابعة الكتّاب والمواضيع وإدارة إشعاراتك من مكان واحد.`,
    svDugme: "إنشاء حساب",
    svAlt: "وصلتك هذه الدعوة لأنك مشترك في النشرة. يمكنك تجاهلها؛ لن يتغير اشتراكك.",
  },
};
