import { env } from "./ortam.js";
import { alanAdindanMarka } from "./marka.js";
import {
  metin, dilKodu, yon, anaSayfa, haberAdresi, hesapAdresi, bultenSayfasi, kayitAdresi,
  tarihEtiketi as tarihYazisi, type Dil,
} from "./metinler.js";
import { adlariSuz, adsizSelam } from "./ad.js";
/**
 * MAİL ŞABLONLARI
 *
 * Değerler HTML'e girmeden önce kaçırılır: kullanıcı adı gövdeye
 * yazılıyor, kaçırılmazsa HTML enjeksiyonu olur.
 */
export interface Payload { [k: string]: unknown }
export interface Rendered { subject: string; html: string; text: string }

function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/*
 * ┌─ 38: POSTA TASARIMI — TEK SİSTEM ─────────────────────────────────────────┐
 * │ Bütün postalar aynı düzende (kullanıcının verdiği ekran görüntüsünün        │
 * │ düzeni; logo, renk ve yazılar bizim):                                       │
 * │                                                                              │
 * │            [ logo ]                    ← ortada; logo yoksa marka adı       │
 * │   ─────────────────────────────        ← ince koyu çizgi                    │
 * │   bağlam satırı (isteğe bağlı)         ← gri, iki çizgi arasında            │
 * │   ─────────────────────────────                                             │
 * │   Merhaba Ayşe,                        ← selam: gri, 16 px                  │
 * │   Büyük kalın başlık                   ← 30 px                              │
 * │   [██████████████████████ (●✓) )       ← sağ ucu yuvarlak şerit, koyu       │
 * │                                          yeşil daire, açık yeşil işaret     │
 * │   gövde paragrafları                                                        │
 * │   Bölüm başlığı                                                             │
 * │   Etiket (gri) / Değer (kalın)         ← ayrıntılar                          │
 * │   Yeşil kalın bağlantı / düğme                                              │
 * │   ─────────────────────────────                                             │
 * │   alt bilgi                                                                 │
 * │                                                                              │
 * │ Koddaki şablonlar, panelde düzenlenen şablonlar (renderDb) ve panelden      │
 * │ yazılan posta (elle.ts) bu kabuğu ve bu blokları kullanır; ayrı bir tasarım │
 * │ yok. Yeni bir posta türü eklenirken de yalnız bu bloklar kullanılmalı.      │
 * │                                                                              │
 * │ ⚠ RESİM YOK: şerit, daire ve işaret HTML/CSS ile çiziliyor. Gmail ve        │
 * │   Outlook tanımadığı göndericinin görsellerini engelliyor; görsele bağlı    │
 * │   bir süs "bazen görünen" süstür (bkz. istatistik raporu notu).             │
 * │ ⚠ YAZI TİPİ: posta istemcileri web yazı tipi yüklemiyor; sistem yazı tipi.  │
 * │   Outlook masaüstü (Word motoru) yığının ilkini bulamayınca Times'a          │
 * │   düşüyor — mso koşullu stili ona Arial veriyor.                            │
 * └──────────────────────────────────────────────────────────────────────────────┘
 */
/*
 * Marka adı tek yerde: alt bilgi, başlık şeridi ve konu
 * satırları hep bunu kullanıyor. Üç ayrı yere yazılı olduğu
 * için biri değişince diğerleri eski kalıyordu.
 */
/*
 * yama 313: marka adı koda gömülü değil — çizim sırasında site ayarından (site adı) gelir;
 * site adı yoksa sitenin alan adı. render() başında kurulur, sonunda boşaltılır.
 */
let MARKA = "";

const FONT = "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

/* Açık tema (taban) */
const C = {
  bg: "#FFFFFF", card: "#FFFFFF", text: "#0E0F0C",
  /* gövde paragrafları ve selam */
  govde: "#454745",
  /* etiket, alt bilgi, bağlam satırı */
  muted: "#6A6C6A",
  /* ince açık çizgi, kart kenarı */
  border: "#E8EAE5",
  /* logonun altındaki ince koyu çizgi */
  koyuCizgi: "#0E0F0C",
  /* kod kutusu, rapor kartları, rozet zemini */
  codeBg: "#F2F4EF",
  /* 40: rapor kartları — markanın iki yeşili (düğmeyle aynı), açık yeşil kart, kart içi çizgi ve çubuk izi */
  orman: "#163300", lime: "#9FE870", acikYesil: "#E2F6D5", kartCizgi: "#E3E7DF",
  /* son dakika rozeti: koyu yeşil zemin, açık yeşil yazı */
  daire: "#163300", isaret: "#9FE870",
  /* yeşil kalın bağlantı */
  link: "#163300",
  /* düğme: açık yeşil zemin, koyu yeşil yazı (iki temada aynı) */
  dugme: "#9FE870", dugmeYazi: "#163300",
};

/* Koyu mod karşılıkları (prefers-color-scheme destekleyen istemciler) */
const D = {
  bg: "#0E0F0C", text: "#F3F5F1", govde: "#C9CCC5", muted: "#A0A39F",
  border: "#2E312C", koyuCizgi: "#F3F5F1", codeBg: "#1D201B", link: "#9FE870",
};

/*
 * Koyu mod kuralları.
 *
 * Satır içi stil `!important` olmadan ezilemiyor; e-posta
 * istemcilerinde sınıf tabanlı geçiş bu yüzden zorunlu.
 * `[data-ogsc]`: Outlook.com koyu modda öğelere bu özniteliği koyuyor.
 * (Bu blok bir şablon dizgisinin İÇİNDE — ters tırnak kullanılamaz.)
 */
const DARK_CSS = `
@media (prefers-color-scheme: dark) {
  .kb-body  { background:${D.bg} !important; }
  .kb-text  { color:${D.text} !important; }
  .kb-muted { color:${D.muted} !important; }
  .kb-govde { color:${D.govde} !important; }
  .kb-link  { color:${D.link} !important; }
  .kb-code  { background:${D.codeBg} !important; border-color:${D.border} !important; }
  .kb-cizgi { border-color:${D.border} !important; }
  .kb-cizgi-z { background:${D.border} !important; }
  .kb-koyu-cizgi { background:${D.koyuCizgi} !important; }
  /*
   * 40: RAPOR KARTLARI — açık kartlar koyulaşır; koyu yeşil kart (orman) iki temada aynı;
   * açık yeşil kart koyu yeşile döner, yazısı açık yeşil olur.
   */
  .kb-kart { background:${D.codeBg} !important; }
  .kb-kart-cizgi { border-color:${D.border} !important; }
  .kb-cubuk-iz { background:${D.border} !important; }
  .kb-kart-yesil { background:#1F3314 !important; }
  .kb-yesil-yazi { color:#9FE870 !important; }
  .kb-yesil-soluk { color:#B8CCA8 !important; }
  .kb-yesil-hap { background:#9FE870 !important; color:#163300 !important; }
  .kb-sira { background:#1F3314 !important; color:#9FE870 !important; }
  /*
   * İKİ LOGO, KOYU MODDA YER DEĞİŞTİRİYOR ("filter: invert" renkli
   * logoyu bozuyordu). Medya sorgusunu desteklemeyen istemci yalnız
   * açık tema logosunu görüyor; koyu olan satır içi "display:none".
   */
  .kb-logo-a { display:none !important; }
  .kb-logo-k { display:inline-block !important; }
}
[data-ogsc] .kb-text  { color:${D.text} !important; }
[data-ogsc] .kb-muted { color:${D.muted} !important; }
[data-ogsc] .kb-govde { color:${D.govde} !important; }
[data-ogsc] .kb-link  { color:${D.link} !important; }`;

/*
 * DAR EKRAN
 *
 * ⚠ RAPORUN DÖNEM KARTLARI ALT ALTA: 2 sütunlu kartlar 320-360 px'lik
 *   telefonda sıkışıyor, sayı karta sığmıyordu. Medya sorgusunu
 *   destekleyen istemcilerde (Apple Mail, iOS Mail, Gmail uygulaması)
 *   kartlar tam genişliğe geçiyor; Outlook bu bloğu yok sayıyor ve
 *   2 sütunu koruyor — masaüstünde dar ekran sorunu yok.
 * ⚠ Başlık telefonda bir kademe küçülüyor, dış boşluk daralıyor.
 * ⚠ Bu blok bir şablon dizgisinin İÇİNDE: ters tırnak kullanılamaz.
 */
const DAR_CSS = `
@media only screen and (max-width: 480px) {
  .kb-dis { padding:28px 18px !important; }
  .kb-h1 { font-size:28px !important; }
  .kb-kare {
    display:block !important;
    width:100% !important;
    max-width:100% !important;
    padding:0 0 12px !important;
  }
  .kb-kare > table { width:100% !important; }
  .kb-kart { padding:4px 16px !important; }
}`;

/*
 * BAŞLIK
 *
 * ⚠ METİN DEĞİL LOGO.
 * Başlıkta "Kuzeybatı Haber" yazıyordu; panelden logo
 * değiştirilince mailler eski markayla kalıyordu. Artık
 * panelde seçili logo basılıyor.
 *
 * ┌─ LOGO ADRESİ SİTEDEN ÇÖZÜLÜYOR ⚠️ ─────────────────────────┐
 * │ Logo CDN'de duruyor ve adresi `site_settings.logo_light_key`│
 * │ + CDN tabanından kuruluyor. Mail servisi CDN tabanını       │
 * │ BİLMİYOR. Sitenin `/api/marka-logo` ucuna gidiliyor; o uç   │
 * │ panelde seçili logoya yönlendiriyor.                         │
 * │                                                               │
 * │ `MAIL_LOGO_URL` artık okunmuyor (YAMA 276 · BÖLÜM 19; 30v:  │
 * │   kimlik servisinden de kalktı): logo yalnız site ayarından. │
 * └───────────────────────────────────────────────────────────────┘
 */
/*
 * 33: LOGO YALNIZ SİTEDE LOGO VARSA. `/api/marka-logo` logo tanımsızken 404 döner; eskiden site adresi olan her
 * postaya bu adres basılıyordu ve logo yüklenmemiş sitede postalar kırık görselle gidiyordu. Çizim bağlamı
 * (cizimLogo) sitenin logo anahtarlarından ve Ayarlar › E-posta › Logo ayarından kurulur; yoksa marka adı yazılır.
 * Karşı kurum logosu (panelden yazılan posta) bizimkinin yanına "×" ile.
 */
export interface LogoAdresi { acik: string; koyu: string | null }

let cizimLogo: LogoAdresi | null = null;
let cizimAltNot: string | null = null;

/** Sitenin logo anahtarlarından postadaki logo adresleri; logo yoksa, kapalıysa ya da site adresi yoksa null */
export function logoAdresi(kok: string | null | undefined, anahtar: { koyu: string | null; acik: string | null } | null | undefined,
  goster = true): LogoAdresi | null {
  const k = String(kok ?? "").trim().replace(/\/+$/, "");
  if (!goster || !/^https?:\/\/[^\s"'<>]+$/i.test(k) || !anahtar || (!anahtar.acik && !anahtar.koyu)) return null;
  return { acik: `${k}/api/marka-logo`, koyu: anahtar.acik && anahtar.koyu ? `${k}/api/marka-logo?tema=dark` : null };
}

const LOGO_STIL = "height:32px;width:auto;max-width:200px;border:0;";

function header(ortak?: string | null): string {
  const logo = cizimLogo;
  const bizim = logo
    ? `<img class="kb-logo-a" src="${esc(logo.acik)}" alt="${esc(MARKA)}" height="32" style="${LOGO_STIL}display:inline-block;">${logo.koyu ? `
    <img class="kb-logo-k" src="${esc(logo.koyu)}" alt="${esc(MARKA)}" height="32" style="${LOGO_STIL}display:none;">` : ""}`
    : MARKA ? `<span class="kb-text" style="font-family:${FONT};font-size:20px;font-weight:700;letter-spacing:-.02em;color:${C.text};">${esc(MARKA)}</span>` : "";
  if (!bizim && !ortak) return "";
  const ic = ortak
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;"><tr>
      ${bizim ? `<td style="padding:0 12px;vertical-align:middle;">${bizim}</td>
      <td class="kb-muted" style="padding:0 2px;font-family:${FONT};font-size:15px;color:${C.muted};vertical-align:middle;">&times;</td>` : ""}
      <td style="padding:0 12px;vertical-align:middle;"><img src="${esc(ortak)}" alt="" height="32" style="${LOGO_STIL}display:inline-block;"></td>
    </tr></table>`
    : bizim;
  return `    <tr><td class="kb-logo" align="center" style="padding:0 0 24px;text-align:center;">${ic}</td></tr>
`;
}

/** İnce yatay çizgi: tablo hücresinin zemini (kenar çizgisi Outlook'ta kalınlaşıyor) */
function cizgi(koyu: boolean): string {
  return `    <tr><td class="${koyu ? "kb-koyu-cizgi" : "kb-cizgi-z"}" height="1" style="height:1px;line-height:1px;font-size:1px;background:${koyu ? C.koyuCizgi : C.border};">&nbsp;</td></tr>
`;
}

/*
 * YAMA 276 · BÖLÜM 19: KODDAKİ ŞABLONLAR DA SİTE LOGOSUYLA.
 * `render()` çizimden hemen önce sitenin kökünü buraya yazıyor.
 */
let cizimKoku: string | undefined;

interface KabukSecenek {
  title: string;
  body: string;
  /** postaya özgü alt satır (kaçırılmış HTML) */
  footer?: string;
  dil?: Dil;
  /** posta kutusu listesinde konunun yanında görünen gizli satır */
  onizleme?: string | null;
  /** karşı kurumun logosu */
  ortak?: string | null;
  /** logonun altında, iki çizgi arasındaki gri bağlam satırı (düz metin; kaçırılır) */
  baglam?: string | null;
}

/**
 * 33 · 38: TEK KABUK — koddaki şablonlar, panelde düzenlenen şablonlar ve panelden yazılan postalar aynı düzende.
 * Ayarlar › E-posta › Altbilgi her postanın altına eklenir.
 */
function kabuk(o: KabukSecenek): string {
  const dil = o.dil ?? "tr";
  const altlar = [o.footer ?? "", cizimAltNot ? esc(cizimAltNot) : ""].filter((x) => x.trim());
  const gizli = o.onizleme
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${esc(o.onizleme)}</div>
`
    : "";
  const baglam = o.baglam && o.baglam.trim()
    ? `    <tr><td class="kb-muted" style="padding:14px 0;font-family:${FONT};font-size:14px;line-height:1.45;color:${C.muted};">${esc(o.baglam.trim())}</td></tr>
${cizgi(false)}`
    : "";
  return `<!doctype html>
<html lang="${esc(dil)}" dir="${yon(dil)}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(o.title)}</title>
<style>${DARK_CSS}${DAR_CSS}</style>
<!--[if mso]><style>body,table,td,p,a,h1,h2,div,span{font-family:Arial,Helvetica,sans-serif !important;}</style><![endif]-->
</head>
<body class="kb-body" style="margin:0;padding:0;background:${C.bg};-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%;">
${gizli}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="kb-body" style="background:${C.bg};">
<tr><td class="kb-dis" align="center" style="padding:40px 24px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="kb-kap" style="max-width:560px;margin:0 auto;">
${header(o.ortak)}${cizgi(true)}${baglam}    <tr><td class="kb-icerik" style="padding:32px 0 16px;font-family:${FONT};">
      ${o.body}
    </td></tr>
${cizgi(false)}    <tr><td class="kb-muted kb-alt" style="padding:20px 0 0;font-family:${FONT};font-size:13px;line-height:1.65;color:${C.muted};">
      ${altlar.join("<br>")}
    </td></tr>
  </table>
</td></tr>
</table></body></html>`;
}

function layout(
  title: string, body: string, footer?: string, _kok?: string, dil: Dil = "tr", baglam?: string | null,
): string {
  return kabuk({ title, body, footer, dil, baglam });
}

/**
 * Panelden yazılan posta (elle.ts) ve çizim bağlamı dışından çağrılar için: marka, logo ve alt notla tek kabuk.
 */
export function postaKabugu(o: KabukSecenek & { marka: string; logo: LogoAdresi | null; altNot: string | null }): string {
  const once = { MARKA, cizimLogo, cizimAltNot };
  MARKA = o.marka; cizimLogo = o.logo; cizimAltNot = o.altNot && o.altNot.trim() ? o.altNot.trim() : null;
  try {
    return kabuk(o);
  } finally {
    MARKA = once.MARKA; cizimLogo = once.cizimLogo; cizimAltNot = once.cizimAltNot;
  }
}

/* ══════════════════════════════════════════════════════════
   GÖVDE BLOKLARI — bütün postalar yalnız bunları kullanır
   ══════════════════════════════════════════════════════════ */

/*
 * ⚠ METİN SOLA YATIK (sağdan sola dilde sağa), ORTALANMIŞ DEĞİL.
 *   Ortalanmış başlık + paragraf + düğme "duyuru afişi" gibi
 *   duruyordu. Yalnız logo ortada.
 */
/** Büyük kalın başlık */
const h = (t: string) => hHam(esc(t));
/** Başlık — metin zaten kaçırılmış (panel şablonu) */
function hHam(kacirilmis: string): string {
  return `<h1 class="kb-text kb-h1" style="margin:0 0 24px;font-family:${FONT};font-size:32px;line-height:1.15;font-weight:700;letter-spacing:-.02em;color:${C.text};">${kacirilmis}</h1>`;
}
/** Gövde paragrafı */
const p = (t: string) => pHam(esc(t));
function pHam(kacirilmis: string): string {
  return `<p class="kb-govde" style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:1.55;color:${C.govde};">${kacirilmis}</p>`;
}
/** Selam satırı ("Merhaba Ayşe,") — gri, başlığın üstünde */
function selamHam(kacirilmis: string): string {
  return `<p class="kb-govde kb-selam" style="margin:0 0 6px;font-family:${FONT};font-size:16px;line-height:1.5;color:${C.govde};">${kacirilmis}</p>`;
}
/** Dilin selamı, sonunda virgül (sağdan sola dilde Arapça virgül) */
function selam(dil: Dil, ad: string): string {
  const s = metin(dil).merhaba(ad).trim();
  return selamHam(esc(/[,،:!]$/.test(s) ? s : `${s}${yon(dil) === "rtl" ? "،" : ","}`));
}

/*
 * ┌─ 39: ŞERİT — DOKULU ARKA PLAN + 3B SİMGE ─────────────────────────────┐
 * │ Önem tonu (kullanıcının verdiği üç doku görseli, sitenin /posta/      │
 * │ klasöründe):                                                           │
 * │   bilgi  → sarı  (bilgilendirme, önemli değil: kod, davet, bülten…)    │
 * │   basari → yeşil (başarılı işlem: hoş geldin, onaylandı, açıldı…)      │
 * │   onemli → kırmızı (önemli ya da hata: güvenlik uyarısı, reddedildi,   │
 * │            askıya alındı, son dakika…)                                 │
 * │ Simge postanın konusuna göre paneldeki 3B simgelerden (/posta/ikon/).  │
 * │ Görsel engellenirse (Gmail/Outlook tanımadığı göndericide) şerit tonun │
 * │ düz rengiyle kalır, simge görünmez — düzen bozulmaz. Site adresi        │
 * │ bilinmiyorsa (kurulmamış site) yalnız düz renk.                        │
 * │ Görselleri değiştirmek: web › public/posta/ (aynı adlarla).             │
 * └──────────────────────────────────────────────────────────────────────────┘
 */
export type Ton = "bilgi" | "basari" | "onemli";
export const TONLAR: readonly Ton[] = ["bilgi", "basari", "onemli"];
export type Ikon = "account" | "briefcase" | "convert" | "fence" | "gear" | "globe" | "headset" | "heart"
  | "language" | "lock" | "pay" | "plane" | "puzzle" | "satellite" | "search" | "target";
export const IKONLAR: readonly Ikon[] = ["account", "briefcase", "convert", "fence", "gear", "globe", "headset", "heart",
  "language", "lock", "pay", "plane", "puzzle", "satellite", "search", "target"];
/** Görsel engellendiğinde şeridin rengi (görselin ortalama rengi) */
const SERIT_RENK: Record<Ton, string> = { bilgi: "#FACB4B", basari: "#2F7612", onemli: "#EE5751" };

export function tonMu(x: unknown): x is Ton {
  return typeof x === "string" && (TONLAR as readonly string[]).includes(x);
}
export function ikonMu(x: unknown): x is Ikon {
  return typeof x === "string" && (IKONLAR as readonly string[]).includes(x);
}

/**
 * ŞERİT — sağ ucu yuvarlak, dokulu arka plan, sağ uçta 3B simge. Sağdan sola dilde aynası.
 *
 * 44: TEK GÖRSEL, POSTAYA GÖMÜLÜ. Doku ve simge botta tek görsele birleştiriliyor
 * (mail/serit-gorsel.ts) ve gönderimde satır içi ek (cid:) oluyor; önizlemede data:.
 * Burada yalnız yer tutucu yazılıyor: `kb-serit:<ton>-<ikon>-<ltr|rtl>` (önek
 * serit-gorsel.ts › SERIT_ONEK ile aynı). Görsel üretilemezse yer tutucu şeridin düz
 * renginde kutuya döner. Önceden doku CSS arka planı, simge uzak görseldi: site adresi
 * bilinmeyince hiç yazılmıyor, istemciler uzak görseli ve arka planı çizmiyordu.
 * ⚠ Outlook masaüstü `border-radius`'u tanımıyor: orada köşeli çıkar.
 * `kok` artık kullanılmıyor (imza geriye uyumlu: panel şablonu ve elle yazılan posta da çağırıyor).
 */
export function seritHtml(ikon: Ikon, ton: Ton, dil: Dil, kok?: string | null | undefined): string {
  void kok;
  const rtl = yon(dil) === "rtl";
  const r = rtl ? "999px 0 0 999px" : "0 999px 999px 0";
  const anahtar = `${ton}-${ikon}-${rtl ? "rtl" : "ltr"}`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
  <tr><td class="kb-serit kb-serit-${ton}" style="padding:0;background-color:${SERIT_RENK[ton]};border-radius:${r};line-height:0;font-size:0;"><img class="kb-serit-gorsel" src="kb-serit:${anahtar}" alt="" width="560" height="112" style="display:block;width:100%;max-width:560px;height:auto;border:0;outline:none;border-radius:${r};"></td></tr></table>`;
}

/** Çizim bağlamındaki sitenin köküyle şerit (koddaki şablonlar) */
function serit(ikon: Ikon, ton: Ton, dil: Dil = "tr"): string {
  return seritHtml(ikon, ton, dil, cizimKoku);
}

/** Bölüm başlığı ("Giriş bilgileri") */
function bolumBasligi(t: string): string {
  return `<h2 class="kb-text" style="margin:32px 0 16px;font-family:${FONT};font-size:18px;line-height:1.3;font-weight:700;color:${C.text};">${esc(t)}</h2>`;
}

/** Ayrıntılar: gri etiket, altında kalın değer; boş değerli satır çizilmez */
function ayrintilar(satirlar: Array<[string, string]>): string {
  const dolu = satirlar.filter(([, v]) => String(v ?? "").trim());
  if (!dolu.length) return "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 8px;">${dolu.map(([k, v]) => `
  <tr><td style="padding:0 0 16px;font-family:${FONT};">
    <div class="kb-muted" style="font-size:14px;line-height:1.4;color:${C.muted};">${esc(k)}</div>
    <div class="kb-text" style="margin-top:2px;font-size:16px;line-height:1.45;font-weight:600;color:${C.text};word-break:break-word;">${esc(v)}</div>
  </td></tr>`).join("")}
</table>`;
}

/** Yeşil kalın bağlantı */
function baglanti(href: string, label: string): string {
  return `<p style="margin:4px 0 24px;font-family:${FONT};font-size:16px;line-height:1.5;"><a class="kb-link" href="${esc(href)}" style="color:${C.link};font-weight:700;text-decoration:underline;">${esc(label)}</a></p>`;
}

/** Kartın üstündeki görsel (panelden yazılan postanın üst görseli) */
export function ustGorselHtml(src: string): string {
  return `<img src="${esc(src)}" alt="" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:16px;margin:0 0 28px;">`;
}

/** Postadaki başlık ve paragraf (panelden yazılan posta da kullanır) */
export function baslikHtml(t: string): string {
  return h(t);
}
export function paragrafHtml(t: string, kacir = true): string {
  return pHam(kacir ? esc(t) : t);
}
/** İmza (panelde yazılan HTML; kaçırılmaz) */
export function imzaHtml(html: string): string {
  return `<div class="kb-govde" style="margin-top:24px;font-family:${FONT};font-size:14px;line-height:1.6;color:${C.govde};">${html}</div>`;
}
export const GOVDE_RENGI = C.govde;

/**
 * KOD KUTUSU — postanın en büyük öğesi
 *
 * Rakamlar arası boşluk bilinçli: 6 haneli kod tek blok hâlinde
 * okunması zor. Seçilebilir olması da önemli — kullanıcı kopyalayıp
 * yapıştırabilmeli.
 *
 * ⚠ SON RAKAMDA FAZLA BOŞLUK OLUŞMASIN: `letter-spacing` her karakterden
 *   SONRA boşluk koyuyor; `text-indent` ile o boşluk kadar geri alınıyor.
 */
function codeBox(code: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;">
    <tr><td class="kb-code" align="center" style="background:${C.codeBg};border-radius:16px;padding:24px 12px;">
      <div class="kb-text" style="font-size:36px;font-weight:700;letter-spacing:.26em;text-indent:.26em;color:${C.text};font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;line-height:1.1;">${esc(code)}</div>
    </td></tr></table>`;
}

/*
 * DÜĞME — içeriğe göre genişlik (tam genişlik masaüstünde saldırgan duruyordu).
 * Açık yeşil zemin, koyu yeşil yazı: iki temada da okunuyor, istemcinin renk
 * çevrimine kalmıyor.
 */
function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;">
    <tr><td class="kb-btn" style="background:${C.dugme};border-radius:999px;">
      <a href="${esc(href)}" style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:16px;font-weight:700;line-height:1.2;color:${C.dugmeYazi};text-decoration:none;">${esc(label)}</a>
    </td></tr></table>`;
}

/* ══════════════════════════════════════════════════════════
   BÜLTEN PARÇALARI

   Yalnızca bülten şablonları kullanıyor; ortak düzenin
   (`layout`) içine giriyorlar.
   ══════════════════════════════════════════════════════════ */

function bultenTercihBaglantisi(site: string, token: unknown, dil: Dil = "tr"): string {
  return bultenSayfasi(site, dil, "bulten-tercih", token);
}

/*
 * ⚠ ÇIKIŞ BAĞLANTISI HER BÜLTENDE ŞART.
 *   Yasal zorunluluk (KVKK / CAN-SPAM) ve pratik gereklilik:
 *   çıkış yolu görünmeyen bülten "spam" işaretleniyor ve
 *   alan adının gönderim itibarı düşüyor. Tek tık, oturum
 *   gerektirmiyor.
 */
function bultenAltBilgi(site: string, token: unknown, dil: Dil = "tr"): string {
  const m = metin(dil);
  const t = String(token ?? "").trim();
  if (!t) return esc(m.bultenAltBilgi(MARKA));

  /*
   * ┌─ "ABONELİKTEN ÇIK" EN ALTTA, TEK BAŞINA ⚠️ ────────────────┐
   * │ Önce iki bağlantı yan yanaydı:                              │
   * │   Tercihlerini değiştir · Abonelikten çık                   │
   * │ Aynı boyda, aynı renkte, nokta ile ayrılmış iki yazı        │
   * │ arasında çıkış bağlantısını bulmak zordu — ve bulamayan     │
   * │ okur maili "spam" işaretliyor. Artık tercih satırı üstte,   │
   * │ çıkış ise altında ayrı bir satırda ve altı çizili.           │
   * │                                                               │
   * │ ⚠ ADRES `/bulten-cikis` SAYFASI. Maildeki başlıkta duran    │
   * │   `/api/bulten/cikis` ucu POST bekliyor (RFC 8058, posta    │
   * │   istemcisinin kendi düğmesi için); insanın tıkladığı       │
   * │   bağlantı sayfaya gitmeli, yoksa 405 görürdü.               │
   * └───────────────────────────────────────────────────────────────┘
   */
  return `${esc(m.bultenAltBilgi(MARKA))}<br>`
    + `<a class="kb-muted" href="${esc(bultenSayfasi(site, dil, "bulten-tercih", t))}" style="color:${C.muted};text-decoration:underline;">${esc(m.tercihleriDegistir)}</a>`
    + `<span style="display:block;height:10px;line-height:10px;">&nbsp;</span>`
    + `<a class="kb-muted" href="${esc(bultenSayfasi(site, dil, "bulten-cikis", t))}"`
    + ` style="color:${C.muted};text-decoration:underline;font-size:13px;">${esc(m.abonelikIptal)}</a>`;
}

/** yama 312: bülten alt bilgisinin düz metin hâli (sade metin abone + çok parçalı postanın metin kısmı) */
function bultenAltBilgiMetni(site: string, token: unknown, dil: Dil = "tr"): string {
  const m = metin(dil);
  const t = String(token ?? "").trim();
  if (!t) return m.bultenAltBilgi(MARKA);
  return [
    m.bultenAltBilgi(MARKA),
    `${m.tercihleriDegistir}: ${bultenSayfasi(site, dil, "bulten-tercih", t)}`,
    `${m.abonelikIptal}: ${bultenSayfasi(site, dil, "bulten-cikis", t)}`,
  ].join("\n");
}

/**
 * BÜLTEN GÖRSELİNİN TAM ADRESİ
 *
 * Veritabanı depo anahtarını gönderiyor (`news/.../k.jpg`);
 * kök `CDN_BASE` ortam değişkeninden geliyor (bkz. env.ts).
 *
 * ⚠ ZATEN MUTLAK OLAN ADRES OLDUĞU GİBİ BIRAKILIYOR.
 *   Eski kuyrukta bekleyen maillerin yükü tam adres taşıyor;
 *   başına bir kök daha eklemek onları kırardı.
 */
/*
 * ┌─ KLASÖR ANAHTARI DOSYA SANILIYORDU ⚠️ (yama 276 · Y6) ─────┐
 * │ Bot görseli KLASÖR olarak saklıyor:                         │
 * │   media/2026/11/20/<kod>/<kod>_01/{thumb,card,full}.avif    │
 * │ Veritabanı klasörün adını gönderiyor; kök eklenip olduğu    │
 * │ gibi kullanılınca adres 404 veriyordu — günlük bültenin ve  │
 * │ son dakikanın BÜTÜN görselleri kırıktı (uçtan uca ölçüldü). │
 * │                                                               │
 * │ ⚠ AVIF DEĞİL, JPEG. Gmail ve Outlook dahil posta            │
 * │   istemcilerinin çoğu AVIF göstermiyor; bot her görsele     │
 * │   posta için `posta.jpg` kopyası da yazıyor. Kopyası henüz   │
 * │   olmayan eski görsel veritabanından hiç gelmiyor.            │
 * │ ⚠ UZANTILI ANAHTAR (panelden yüklenen tek dosya) ve tam     │
 * │   adres olduğu gibi kalıyor; yalnız uzantısız klasöre        │
 * │   dosya adı ekleniyor.                                        │
 * └───────────────────────────────────────────────────────────────┘
 */
const UZANTI = /\.[a-z0-9]{2,5}$/i;
function gorselAdresi(ham: string | null): string | null {
  const v = (ham ?? "").trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) {
    try {
      const u = new URL(v);
      if (!UZANTI.test(u.pathname)) u.pathname = `${u.pathname.replace(/\/+$/, "")}/posta.jpg`;
      return u.toString();
    } catch {
      return null;
    }
  }
  if (!env.cdnBase) return null;
  const yol = v.replace(/^\/+/, "").replace(/\/+$/, "");
  if (yol.includes("..")) return null;
  return `${env.cdnBase.replace(/\/+$/, "")}/${UZANTI.test(yol) ? yol : `${yol}/posta.jpg`}`;
}

/*
 * HABER KARTI
 *
 * ⚠ KIRMIZI YOK — "son dakika" bile.
 *   Rozet siyah zemin beyaz yazı. Kırmızı bir şerit posta
 *   kutusunda uyarı/hata gibi okunuyor ve markanın geri
 *   kalanıyla çelişiyordu.
 *
 * ⚠ TABLO DÜZENİ, FLEX DEĞİL.
 *   Outlook `display:flex` tanımıyor; kart bir sütuna
 *   yığılıyordu. Tek hücreli tablo her istemcide aynı.
 *
 * ⚠ GÖRSEL YOKSA HİÇ `<img>` BASILMIYOR.
 *   Boş `src` çoğu istemcide kırık resim simgesi çiziyor.
 */
/**
 * Manşetin rozet satırındaki tarih: "19 Kasım · 14:32".
 *
 * ⚠ SUNUCUNUN SAATİ DEĞİL, İSTANBUL SAATİ.
 *   Kap UTC çalışıyor; biçimlendirme zorlanmazsa okur maili
 *   üç saat geride damgalanmış görüyordu.
 */
function tarihEtiketi(dil: Dil = "tr", d: Date = new Date()): string {
  return tarihYazisi(dil, d);
}

/** Haber kartlarının ortak rozeti: koyu yeşil dolu (son dakika) ya da açık zeminli. */
function rozet(metin: string, koyu: boolean): string {
  return `<span class="${koyu ? "" : "kb-code kb-muted"}" style="display:inline-block;background:${koyu ? C.daire : C.codeBg};`
    + `color:${koyu ? C.isaret : C.muted};border-radius:999px;font-family:${FONT};`
    + `padding:3px 10px;font-size:11px;font-weight:700;letter-spacing:.02em;line-height:1.5;`
    + `margin:0 6px 4px 0;">${esc(metin)}</span>`;
}

/**
 * MANŞET
 *
 * ┌─ İLK HABER KÜÇÜK KARTTA DEĞİL ⚠️ ─────────────────────────┐
 * │ Bütün haberler aynı 76 piksellik küçük görselli kartla     │
 * │ çiziliyordu — SON DAKİKA maili bile. Tek haberlik bir son  │
 * │ dakika postası açıldığında okuru karşılayan şey, kartın    │
 * │ köşesinde pul büyüklüğünde bir fotoğraf ve 15 puntoluk bir │
 * │ başlıktı; "son dakika" hissi hiç yoktu.                     │
 * │                                                              │
 * │ Manşet: görsel tam genişlikte ve üstte, başlık 25 punto,    │
 * │ altında özet. Son dakika postasında tek kart bu; günlük     │
 * │ bültende yalnızca BİRİNCİ haber böyle, kalanlar eski        │
 * │ küçük kartlar — hepsini manşet yapmak sekiz haberlik        │
 * │ bülteni yine metrelerce uzatırdı.                            │
 * │                                                              │
 * │ ⚠ GÖRSEL YOKSA MANŞET YİNE ÇALIŞIYOR: resim hücresi hiç    │
 * │   basılmıyor, başlık en üste geçiyor.                       │
 * │                                                              │
 * │ ⚠ `width` HEM ÖZNİTELİK HEM STİL — Outlook stildeki        │
 * │   genişliği yok sayıp özniteliğe bakıyor.                   │
 * └────────────────────────────────────────────────────────────┘
 */
function manset(
  x: {
    baslik: string; slug: string; ozet: string | null;
    sehir: string | null; kategori: string | null;
    sonDakika: boolean; gorsel: string | null;
  },
  site: string,
  tarih?: string,
  dil: Dil = "tr",
): string {
  const link = haberAdresi(site, dil, x.slug);
  const adres = gorselAdresi(x.gorsel);

  const rozetler = [
    x.sonDakika ? rozet(metin(dil).sonDakikaRozet, true) : "",
    x.sehir ? rozet(x.sehir, false) : "",
    x.kategori ? rozet(x.kategori, false) : "",
  ].join("");

  const tarihSatiri = tarih
    ? `<span class="kb-muted" style="display:inline-block;font-family:${FONT};font-size:12px;`
      + `color:${C.muted};padding:3px 0;">${esc(tarih)}</span>`
    : "";

  const gorselSatiri = adres
    ? `<tr><td style="padding:0 0 16px;">
         <a href="${esc(link)}" style="text-decoration:none;">
           <img src="${esc(adres)}" alt="" width="560"
                style="display:block;width:100%;max-width:560px;height:auto;
                       border:0;border-radius:16px;">
         </a>
       </td></tr>`
    : "";

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"
                 style="margin:0 0 8px;">
    ${gorselSatiri}
    <tr><td style="padding:0 0 8px;">${rozetler}${tarihSatiri}</td></tr>
    <tr><td style="padding:0 0 24px;font-family:${FONT};">
      <a href="${esc(link)}" class="kb-text"
         style="display:block;font-size:22px;font-weight:700;line-height:1.25;
                letter-spacing:-.015em;color:${C.text};text-decoration:none;">${esc(x.baslik)}</a>
      ${x.ozet
        ? `<p class="kb-govde" style="margin:8px 0 0;font-size:15px;line-height:1.55;color:${C.govde};">${esc(x.ozet)}</p>`
        : ""}
    </td></tr></table>`;
}

function haberKarti(
  x: {
    baslik: string; slug: string; ozet: string | null;
    sehir: string | null; kategori: string | null;
    sonDakika: boolean; gorsel: string | null;
  },
  site: string,
  dil: Dil = "tr",
): string {
  const link = haberAdresi(site, dil, x.slug);

  const rozetler = [
    x.sonDakika ? rozet(metin(dil).sonDakikaRozet, true) : "",
    x.sehir ? rozet(x.sehir, false) : "",
    x.kategori ? rozet(x.kategori, false) : "",
  ].join("");

  const adres = gorselAdresi(x.gorsel);

  const yazi =
    `${rozetler ? `<div style="margin:0 0 6px;">${rozetler}</div>` : ""}`
    + `<a href="${esc(link)}" class="kb-text"`
    + ` style="display:block;font-family:${FONT};font-size:16px;font-weight:700;line-height:1.35;`
    + ` letter-spacing:-.01em;color:${C.text};text-decoration:none;">${esc(x.baslik)}</a>`
    + (x.ozet
      ? `<p class="kb-muted" style="margin:5px 0 0;font-family:${FONT};font-size:14px;line-height:1.5;color:${C.muted};">${esc(x.ozet)}</p>`
      : "");

  /*
   * ┌─ GÖRSEL SOLDA, KÜÇÜK ⚠️ ───────────────────────────────────┐
   * │ Önce kapak kartın üstünde tam genişlikteydi: sekiz haberli │
   * │ bir bülten telefonda metrelerce uzuyor, okur listeyi       │
   * │ göremiyordu. Artık 76 piksellik kare bir küçük görsel      │
   * │ başlığın solunda; kart yüksekliği yarıdan aza indi.         │
   * │                                                               │
   * │ ⚠ İKİ HÜCRELİ TABLO — `float` ya da `flex` DEĞİL.          │
   * │   Outlook (Word motoru) ikisini de tanımıyor; görsel        │
   * │   başlığın üstüne düşerdi.                                   │
   * │                                                               │
   * │ ⚠ `width` HEM ÖZNİTELİK HEM STİL OLARAK YAZILI.            │
   * │   Outlook stildeki genişliği yok sayıp özniteliğe bakıyor;  │
   * │   yalnızca stil verilince görsel kendi doğal boyutunda      │
   * │   açılıp satırı taşırıyordu.                                 │
   * │                                                               │
   * │ ⚠ GÖRSEL YOKSA HÜCRE DE YOK: boş bir hücre 76 piksellik    │
   * │   bir girinti bırakıyordu ve kartlar hizasız duruyordu.     │
   * └───────────────────────────────────────────────────────────────┘
   */
  const ic = adres
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
         <tr>
           <td width="80" valign="top" style="width:80px;padding:0 14px 0 0;">
             <a href="${esc(link)}" style="text-decoration:none;">
               <img src="${esc(adres)}" alt="" width="80" height="80"
                    style="display:block;width:80px;height:80px;object-fit:cover;
                           border:0;border-radius:12px;">
             </a>
           </td>
           <td valign="top">${yazi}</td>
         </tr>
       </table>`
    : yazi;

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0;">
    <tr><td class="kb-cizgi" style="border-top:1px solid ${C.border};padding:16px 0;">
      ${ic}
    </td></tr></table>`;
}

/*
 * 38: ŞABLON TÜRÜNÜN ŞERİDİ VE BAŞLIĞI — koddaki şablon ve panelde düzenlenen şablon aynı
 * şeridi ve aynı başlığı kullanır (panel şablonunda başlık metni yok; türün başlığı dilin metninden).
 */
/*
 * 39: POSTANIN KONUSUNA GÖRE SİMGE, ÖNEMİNE GÖRE TON (bilgi sarı · başarılı yeşil · önemli/hata kırmızı).
 * Simgeler şeridin rengiyle karışmayacak biçimde seçildi (yeşil şeritte yeşil simge yok, kırmızıda kırmızı yok).
 */
const SABLON_SERIDI: Record<string, [Ikon, Ton]> = {
  verify_email: ["account", "bilgi"],
  password_reset: ["lock", "bilgi"],
  login_code: ["lock", "bilgi"],
  welcome: ["heart", "basari"],
  newsletter_confirm: ["target", "bilgi"],
  newsletter_welcome: ["plane", "basari"],
  site_davet: ["heart", "bilgi"],
  davet: ["briefcase", "bilgi"],
  yeni_cihaz: ["lock", "onemli"],
  bildirim: ["satellite", "bilgi"],
  istatistik_raporu: ["search", "bilgi"],
  newsletter_daily: ["globe", "bilgi"],
};

/** Panelden yazılan postada ton seçilip simge seçilmediyse */
const TON_IKONU: Record<Ton, Ikon> = { bilgi: "globe", basari: "heart", onemli: "lock" };

/**
 * Panelden yazılan postanın şeridi (40: otomatik — panelde renk/simge seçimi yok): bilgi + dünya. Yükte geçerli
 * `ton` varsa (API) o ton; simge verilmediyse tonun simgesi.
 */
export function elleSeridi(yuk: Payload): [Ikon, Ton] {
  if (!tonMu(yuk.ton)) return ["globe", "bilgi"];
  return [ikonMu(yuk.ikon) ? yuk.ikon : TON_IKONU[yuk.ton], yuk.ton];
}

/** Duruma bağlı türlerin şeridi (onay/red, askı/açılış) */
function durumSeridi(anahtar: string, degerler: Payload): [Ikon, Ton] | null {
  switch (anahtar) {
    case "article_status":
      if (degerler.approved === true) return ["plane", "basari"];
      if (degerler.approved === false) return ["search", "onemli"];
      return null;
    case "hesap_durum":
      return String(degerler.durum ?? "") === "askida" ? ["lock", "onemli"] : ["heart", "basari"];
    case "raw":
      return elleSeridi(degerler);
    default:
      return null;
  }
}

function sablonSeridi(anahtar: string, degerler: Payload): [Ikon, Ton] | null {
  return durumSeridi(anahtar, degerler) ?? SABLON_SERIDI[anahtar] ?? null;
}

function sablonBasligi(anahtar: string, m: ReturnType<typeof metin>, degerler: Payload, marka: string): string | null {
  switch (anahtar) {
    case "verify_email": return m.edBaslik;
    case "password_reset": return m.sdBaslik;
    case "login_code": return m.gkBaslik;
    case "welcome": return m.hgKonu(marka);
    case "newsletter_confirm": return m.boBaslik("");
    case "article_status":
      return degerler.approved === true ? m.hdYayinda : degerler.approved === false ? m.hdYayinlanmadi : null;
    default: return null;
  }
}

type Renderer = (payload: Payload, siteUrl: string, dil: Dil) => Rendered;

const templates: Record<string, Renderer> = {
  /*
   * E-POSTA DOĞRULAMA — YALNIZCA KOD
   *
   * ┌─ BAĞLANTI DÜĞMESİ KALDIRILDI ⚠️ ──────────────────────────┐
   * │ Şablon hem kodu hem "E-postamı doğrula" düğmesini          │
   * │ gösteriyordu. İki sorun çıkardı:                             │
   * │                                                               │
   * │ 1. DÜĞME KODU GÖLGELEDİ. Okur rengi ve boyutuyla öne çıkan │
   * │    düğmeye basıyor, kodu hiç görmüyordu. Uygulamada kod     │
   * │    isteyen ekran bekliyorken "kod gelmiyor" diye            │
   * │    bildirildi — oysa kod e-postanın içindeydi.               │
   * │ 2. UYGULAMADA BAĞLANTI İŞE YARAMIYOR. Düğme siteyi açıyor; │
   * │    mobil uygulamadan doğrulama isteyen okur tarayıcıya      │
   * │    düşüyor ve uygulamaya geri dönemiyordu.                   │
   * │                                                               │
   * │ Artık `password_reset` ile aynı dili konuşuyor: tek kod,    │
   * │ tek iş. `/eposta-dogrula?token=` ucu DURUYOR — eski         │
   * │ e-postalardaki bağlantılar çalışmaya devam ediyor, yalnızca │
   * │ yeni e-postalarda önerilmiyor.                               │
   * └───────────────────────────────────────────────────────────────┘
   */
  verify_email: (pl, _site, dil) => {
    const m = metin(dil);
    const name = String(pl.name ?? pl.ad ?? "");
    const code = String(pl.code ?? pl.kod ?? "");
    return {
      subject: `${code} — ${m.edKonu}`,
      html: layout(m.edBaslik,
        selam(dil, name) +
        h(m.edBaslik) +
        serit(...SABLON_SERIDI.verify_email!, dil) +
        p(m.edP) +
        codeBox(code) +
        /*
         * 38: "Doğrulama zorunlu değil; yapmasan da yorum yapabilirsin" cümlesi kalktı — yeni kurulumda e-posta
         * doğrulaması açık ve doğrulanmamış okur yorum yazamıyor; posta yanlış bilgi veriyordu (metin anahtarı
         * dil paketlerinde duruyor, kullanılmıyor).
         */
        p(m.edSure),
        esc(m.yoksay), undefined, dil),
      text: `${m.merhaba(name)},\n\n${m.edP}\n${code}\n\n${m.edSure}\n${m.yoksay}`,
    };
  },

  /** Şifre sıfırlama — yalnızca kod, bağlantı YOK */
  password_reset: (pl, _site, dil) => {
    const m = metin(dil);
    const code = String(pl.code ?? pl.kod ?? "");
    const name = String(pl.name ?? pl.ad ?? "");
    return {
      subject: `${code} — ${m.sdKonu}`,
      html: layout(m.sdBaslik,
        selam(dil, name) +
        h(m.sdBaslik) +
        serit(...SABLON_SERIDI.password_reset!, dil) +
        p(m.sdP) +
        codeBox(code) +
        p(m.sdSure),
        esc(m.sdUyari), undefined, dil),
      text: `${m.sdBaslik}: ${code}\n\n${m.sdSure}\n${m.sdUyari}`,
    };
  },

  /** yama 295: e-posta koduyla giriş — yalnız kod, bağlantı YOK */
  login_code: (pl, _site, dil) => {
    const m = metin(dil);
    const name = String(pl.name ?? pl.ad ?? "");
    const code = String(pl.code ?? pl.kod ?? "");
    return {
      subject: `${code} — ${m.gkKonu}`,
      html: layout(m.gkBaslik,
        selam(dil, name) +
        h(m.gkBaslik) +
        serit(...SABLON_SERIDI.login_code!, dil) +
        p(m.gkP) +
        codeBox(code) +
        p(m.gkSure),
        esc(m.gkUyari), undefined, dil),
      text: `${m.merhaba(name)},\n\n${m.gkP}\n${code}\n\n${m.gkSure}\n${m.gkUyari}`,
    };
  },

  /*
   * DAVET (yama 276 · bölüm 20)
   *
   * Yönetici e-posta + rol yazınca gider. Bağlantı tek kullanımlık
   * ve 7 gün geçerli; veritabanı yalnız özetini tutuyor, bağlantı
   * kuyrukta yalnız gönderilene kadar duruyor. Ekip içi posta:
   * Türkçe.
   */
  /*
   * YENİ CİHAZ UYARISI (yama 312 · Ayarlar › Güvenlik › "Yeni cihaz uyarısı")
   *
   * Personel tanınmayan bir tarayıcıdan girince erişim jetonu kancası
   * kuyruğa yazıyor. Tam IP yok (yalnız /24 ya da /48 ağ); tarayıcı
   * kimliği kısaltılmış. Ekip içi posta: Türkçe.
   */
  yeni_cihaz: (pl) => {
    const ad = String(pl.ad ?? "");
    const cihaz = String(pl.cihaz ?? "").slice(0, 160) || "bilinmeyen tarayıcı";
    const ag = String(pl.ag ?? "") || "bilinmiyor";
    const zaman = String(pl.zaman ?? "");
    const konu = `${MARKA} paneline yeni bir cihazdan giriş yapıldı`;
    return {
      subject: konu,
      html: layout(konu,
        selam("tr", ad) +
        h("Yeni bir cihazdan giriş yapıldı") +
        serit(...SABLON_SERIDI.yeni_cihaz!, "tr") +
        p("Hesabınla panele daha önce görmediğimiz bir cihazdan giriş yapıldı.") +
        bolumBasligi("Giriş bilgileri") +
        ayrintilar([["Zaman", zaman], ["Cihaz", cihaz], ["Ağ", ag]]) +
        p("Bu sen değilsen hemen şifreni değiştir, Profil › Güvenlik'ten açık oturumları kapat ve yöneticine haber ver."),
        esc("Bu uyarıyı Ayarlar › Güvenlik › Yeni cihaz uyarısı açık olduğu için alıyorsun."), undefined, "tr", "Hesap güvenliği"),
      text: `${ad ? `Merhaba ${ad},` : "Merhaba,"}\n\nHesabınla panele yeni bir cihazdan giriş yapıldı.\nZaman: ${zaman}\nCihaz: ${cihaz}\nAğ: ${ag}\n\nBu sen değilsen hemen şifreni değiştir ve açık oturumları kapat.`,
    };
  },

  /* yama 312: panel › Abonelik › abone › "Siteye davet et" — aboneye üyelik daveti (aboneliğin dilinde) */
  site_davet: (pl, site, dil) => {
    const ad = String(pl.ad ?? "").trim();
    const eposta = String(pl.eposta ?? "").trim();
    const link = kayitAdresi(site, dil, eposta);
    /* yama 314: metinler dilin paketinden (kodda yerleşik dört dil; öteki dil çeviri paketinden) */
    const d = metin(dil);
    const m = { konu: d.svKonu(MARKA), selam: d.svSelam, govde: d.svGovde(MARKA), dugme: d.svDugme, alt: d.svAlt };
    return {
      subject: m.konu,
      html: layout(m.konu,
        selamHam(esc(m.selam(ad))) + h(m.konu) + serit(...SABLON_SERIDI.site_davet!, dil) + p(m.govde) + button(link, m.dugme),
        esc(m.alt), undefined, dil),
      text: `${m.selam(ad)}\n\n${m.govde}\n\n${m.dugme}: ${link}\n\n--\n${m.alt}`,
    };
  },

  davet: (pl) => {
    const link = String(pl.baglanti ?? "");
    if (!/^https?:\/\/[^\s"'<>]+\/davet\/[0-9a-f]{64}$/.test(link)) {
      throw new Error("Davet bağlantısı yok ya da bozuk (yeniden gönderin)");
    }
    const rol = String(pl.rol_adi ?? "Ekip üyesi");
    const eden = String(pl.davet_eden ?? "Yönetici");
    const son = String(pl.son_tarih ?? "");
    /* 73: kayıtlı hesaba istek — kişi mevcut hesabıyla kabul eder; davetle verilen izinler */
    const mevcut = pl.mevcut_hesap === true;
    const izinler = (Array.isArray(pl.izinler) ? pl.izinler : []).map((v) => String(v ?? "").trim().slice(0, 80)).filter(Boolean).slice(0, 12);
    const konu = mevcut ? `${MARKA} ekibine katılma isteği` : `${MARKA} ekibine davet edildin`;
    const govde = mevcut
      ? `${eden} seni ${MARKA} paneline ${rol} olarak eklemek istiyor. Kabul etmek için mevcut hesabınla giriş yap.`
      : `${eden} seni ${MARKA} paneline ${rol} olarak davet etti.`;
    const dugme = mevcut ? "İsteği kabul et" : "Daveti kabul et";
    return {
      subject: konu,
      html: layout(konu,
        selam("tr", String(pl.ad ?? "").trim()) +
        h("Ekibe katıl") +
        serit(...SABLON_SERIDI.davet!, "tr") +
        p(govde) +
        bolumBasligi(mevcut ? "İstek bilgileri" : "Davet bilgileri") +
        ayrintilar([["Rol", rol], ["İzinler", izinler.join(", ")], ["Davet eden", eden], ["Son geçerlilik", son]]) +
        button(link, dugme) +
        (son ? p(`Bağlantı ${son} tarihine kadar geçerli ve tek kullanımlık.`) : ""),
        esc(mevcut ? "Bu isteği beklemiyorsan bu postayı yok sayabilirsin; hesabında bir şey değişmez." : "Bu daveti beklemiyorsan bu postayı yok sayabilirsin."),
        undefined, "tr", mevcut ? "Ekip isteği" : "Ekip daveti"),
      text: `${govde}\n${izinler.length ? `\nİzinler: ${izinler.join(", ")}\n` : ""}\n${dugme}: ${link}\n${son ? `\nBağlantı ${son} tarihine kadar geçerli.` : ""}`,
    };
  },

  /*
   * ROL DEĞİŞTİ (yama 315 · Ekip › Rolleri düzenle)
   *
   * Rol değişikliği kişiye postayla bildirilir ve denetim kaydına yazılır (Faz 5 · F).
   * Veritabanı (kb_roller_yaz) adları yazıyor: yeni roller, eklenen, çıkarılan, değiştiren.
   * Rolü kalmayan kişiye "erişimin kaldırıldı" gider. Ekip içi posta: Türkçe.
   */
  rol_degisti: (pl) => {
    const ad = String(pl.ad ?? "").trim();
    const eden = String(pl.eden ?? "").trim().slice(0, 120) || "Yönetici";
    const liste = (x: unknown) => (Array.isArray(x) ? x : []).map((v) => String(v ?? "").trim().slice(0, 60)).filter(Boolean).slice(0, 20);
    const roller = liste(pl.roller), eklenen = liste(pl.eklenen), cikan = liste(pl.cikan);
    const panel = String(pl.panel ?? "").trim().replace(/\/+$/, "");
    const panelOk = /^https?:\/\/[^\s"'<>]+$/i.test(panel);
    const erisimVar = roller.length > 0;
    const konu = erisimVar ? `${MARKA} panelindeki rollerin değişti` : `${MARKA} paneline erişimin kaldırıldı`;
    const satirlar: Array<[string, string]> = [
      ["Rollerin", erisimVar ? roller.join(", ") : "Rol yok — panele giremezsin"],
      ["Eklenen", eklenen.join(", ")],
      ["Kaldırılan", cikan.join(", ")],
    ];
    const selamMetni = ad ? `Merhaba ${ad},` : "Merhaba,";
    const giris = erisimVar ? `${eden}, ${MARKA} panelindeki rollerini güncelledi.` : `${eden}, ${MARKA} paneline erişimini kaldırdı.`;
    const uyari = "Bu değişikliği beklemiyorsan site sahibine ya da yöneticine haber ver.";
    return {
      subject: konu,
      html: layout(konu,
        selam("tr", ad) +
        h(erisimVar ? "Rollerin değişti" : "Panel erişimin kaldırıldı") +
        serit(erisimVar ? "gear" : "account", erisimVar ? "bilgi" : "onemli", "tr") +
        p(giris) +
        bolumBasligi("Değişiklik") +
        ayrintilar(satirlar) +
        (erisimVar && panelOk ? button(panel, "Panele git") : "") +
        p(uyari),
        esc("Bu posta, hesabındaki rol değişikliğinin kaydı olarak gönderildi."), undefined, "tr", "Ekip hesabı"),
      text: `${selamMetni}\n\n${giris}\nRollerin: ${erisimVar ? roller.join(", ") : "Rol yok — panele giremezsin"}` +
        (eklenen.length ? `\nEklenen: ${eklenen.join(", ")}` : "") + (cikan.length ? `\nKaldırılan: ${cikan.join(", ")}` : "") +
        (erisimVar && panelOk ? `\n\nPanel: ${panel}` : "") + `\n\n${uyari}`,
    };
  },

  /*
   * HESAP DURUMU (yama 315 · Ekip › Askıya al / Yeniden aç)
   *
   * Ekip üyesinin hesabı askıya alınınca ya da yeniden açılınca kişiye bildirilir
   * (tg_ekip_hesap_durum). Okur hesapları için gönderilmez. Ekip içi posta: Türkçe.
   */
  hesap_durum: (pl) => {
    const durum = String(pl.durum ?? "");
    if (durum !== "askida" && durum !== "acik") throw new Error("Bilinmeyen hesap durumu");
    const ad = String(pl.ad ?? "").trim();
    const panel = String(pl.panel ?? "").trim().replace(/\/+$/, "");
    const panelOk = /^https?:\/\/[^\s"'<>]+$/i.test(panel);
    const askida = durum === "askida";
    const konu = askida ? `${MARKA} panelindeki hesabın askıya alındı` : `${MARKA} panelindeki hesabın yeniden açıldı`;
    const selamMetni = ad ? `Merhaba ${ad},` : "Merhaba,";
    const aciklama = askida
      ? "Hesabın askıya alındı; şu an panele giriş yapamazsın. Açık oturumların da kapatıldı."
      : "Hesabın yeniden açıldı; panele giriş yapabilirsin.";
    const uyari = askida
      ? "Bunun bir hata olduğunu düşünüyorsan site sahibine ya da yöneticine haber ver."
      : "Bu değişikliği beklemiyorsan site sahibine ya da yöneticine haber ver.";
    return {
      subject: konu,
      html: layout(konu,
        selam("tr", ad) +
        h(askida ? "Hesabın askıya alındı" : "Hesabın yeniden açıldı") +
        serit(...durumSeridi("hesap_durum", { durum: askida ? "askida" : "acik" })!, "tr") +
        p(aciklama) + (!askida && panelOk ? button(panel, "Panele git") : "") + p(uyari),
        esc("Bu posta, hesabının durumundaki değişikliğin kaydı olarak gönderildi."), undefined, "tr", "Ekip hesabı"),
      text: `${selamMetni}\n\n${aciklama}` + (!askida && panelOk ? `\n\nPanel: ${panel}` : "") + `\n\n${uyari}`,
    };
  },

  welcome: (pl, site, dil) => {
    const m = metin(dil);
    const name = String(pl.name ?? pl.ad ?? "");
    const kok = anaSayfa(site, dil);
    return {
      subject: m.hgKonu(MARKA),
      html: layout(m.hgKonu(MARKA),
        selam(dil, name) +
        h(m.hgKonu(MARKA)) +
        serit(...SABLON_SERIDI.welcome!, dil) +
        p(m.hgP) +
        button(kok, m.hgDugme), esc(m.hesapAltBilgi(MARKA)), undefined, dil),
      text: `${m.hgBaslik(name)}\n\n${m.hgP}\n${kok}`,
    };
  },

  newsletter_confirm: (pl, site, dil) => {
    const m = metin(dil);
    const link = bultenSayfasi(site, dil, "bulten-onay", pl.token);
    const ad = String(pl.ad ?? "").trim();
    return {
      subject: m.boKonu,
      html: layout(m.boKonu,
        (ad ? selam(dil, ad) : "") +
        h(m.boBaslik("")) +
        serit(...SABLON_SERIDI.newsletter_confirm!, dil) +
        p(m.boP) +
        button(link, m.boDugme),
        esc(m.yoksay), undefined, dil),
      text: `${m.boKonu}: ${link}`,
    };
  },

  newsletter_welcome: (pl, site, dil) => {
    const m = metin(dil);
    const ad = String(pl.ad ?? "").trim();
    const tercih = bultenTercihBaglantisi(site, pl.token, dil);
    return {
      subject: m.bhKonu,
      html: layout(m.bhKonu,
        (ad ? selam(dil, ad) : "") +
        h(m.bhKonu) +
        serit(...SABLON_SERIDI.newsletter_welcome!, dil) +
        p(m.bhP1) +
        p(m.bhP2) +
        button(tercih, m.bhDugme),
        bultenAltBilgi(site, pl.token, dil), undefined, dil),
      text: `${m.bhMetin} ${tercih}`,
    };
  },

  /* ══════════════════════════════════════════════════════════
     BÜLTEN

     Gövde tamamen `payload.haberler` dizisinden kuruluyor;
     hangi haberin gireceğine veritabanı karar veriyor
     (`bulten_kuyrukla`). Şablonun işi yalnızca çizmek.

     ⚠ GÖRSEL ADRESİ ARTIK DEPO ANAHTARI OLARAK GELİYOR
       (`news/2026/11/18/<id>/k.jpg`). Kökü `gorselAdresi()`
       ekliyor ve o da `CDN_BASE` ortam değişkenini okuyor —
       sitenin, panelin ve mobilin okuduğu değişkenin aynısı.
       Eskiden adres `bulten_ayar.cdn_base` alanındaydı ve
       panelden doldurulmadıkça bültene hiç fotoğraf girmiyordu
       (bkz. YAMA 260).
     ══════════════════════════════════════════════════════════ */
  newsletter_daily: (pl, site, dil) => {
    const m = metin(dil);
    const liste = Array.isArray(pl.haberler) ? pl.haberler : [];
    const sonDakikaTuruMu = Boolean(pl.son_dakika_turu);
    /* Panelin başlığı Türkçe yazılıyor; veritabanı onu yalnız Türkçe
       aboneye gönderiyor. Boşsa şablonun kendi dilindeki başlığı. */
    const baslik = String(pl.baslik ?? "").trim()
      || (sonDakikaTuruMu ? m.sonDakika : m.gununHaberleri);
    const ad = String(pl.ad ?? "").trim();
    const altNot = String(pl.alt_not ?? "").trim();
    const sonDakikaTuru = Boolean(pl.son_dakika_turu);

    const oku = (ham: unknown) => {
      const x = (ham ?? {}) as Record<string, unknown>;
      return {
        baslik: String(x.baslik ?? ""),
        slug: String(x.slug ?? ""),
        ozet: x.ozet == null ? null : String(x.ozet),
        sehir: x.sehir == null ? null : String(x.sehir),
        kategori: x.kategori == null ? null : String(x.kategori),
        sonDakika: Boolean(x.son_dakika),
        gorsel: x.gorsel == null ? null : String(x.gorsel),
      };
    };

    /*
     * ⚠ İLK HABER MANŞET, KALANLAR KÜÇÜK KART.
     *   Hepsi küçük kart olunca bültenin bir "manşeti" yoktu;
     *   hepsi manşet olunca sekiz haber telefonda metrelerce
     *   uzuyordu. Biri büyük, gerisi liste.
     */
    const kartlar = liste.length === 0
      ? ""
      : manset(oku(liste[0]), site, undefined, dil)
        + liste.slice(1).map((ham) => haberKarti(oku(ham), site, dil)).join("");

    /*
     * ⚠ SON DAKİKADA BAŞLIK TEKRARLANMIYOR.
     *   Üstte "Son dakika" yazıp hemen altındaki manşette aynı
     *   haberi büyük puntoyla yazmak iki kez aynı şeyi söylemek
     *   oluyordu. Tek haberlik son dakika postasında üst başlık
     *   atlanıyor; manşetin kendisi başlık.
     */
    /* 38: selam ayrı satırda (gri), başlık tek; haber yokken başlık iki kez basılıyordu */
    const ustBaslik = sonDakikaTuru && liste.length === 1 ? "" : h(baslik);

    /* 39: şerit — günün haberleri bilgi (sarı, dünya), son dakika önemli (kırmızı, uydu) */
    const govde =
      (ad ? selam(dil, ad) : "") +
      ustBaslik +
      serit(...(sonDakikaTuru ? ["satellite", "onemli"] as [Ikon, Ton] : SABLON_SERIDI.newsletter_daily!), dil) +
      (liste.length === 0 ? p(m.haberYok) : "") +
      kartlar +
      (altNot ? p(altNot) : "") +
      /*
       * ⚠ TEK HABERLİK SON DAKİKADA DÜĞME HABERE GİDİYOR.
       *   Önce her durumda site köküne gidiyordu: okur "son
       *   dakika" maili açıp düğmeye basınca ana sayfaya
       *   düşüyor ve o haberi bir de orada aramak zorunda
       *   kalıyordu.
       */
      (sonDakikaTuru && liste.length === 1
        ? button(haberAdresi(site, dil, oku(liste[0]).slug), m.haberinTamami)
        /* 38: bültenin asıl içeriği haberler; "Tüm haberler" ikincil eylem — yeşil kalın bağlantı */
        : baglanti(anaSayfa(site, dil), m.tumHaberler));

    return {
      subject: sonDakikaTuru && liste.length === 1
        ? m.sonDakikaKonu(String((liste[0] as Record<string, unknown>)?.baslik ?? ""))
        : baslik,
      /* 38: gönderim zamanı logonun altındaki bağlam satırında (manşetin rozet satırında değil) */
      html: layout(baslik, govde, bultenAltBilgi(site, pl.token, dil), undefined, dil, tarihEtiketi(dil)),
      /* yama 312: metin kısmı tam bülten — "Sade metin" abone yalnız bunu alıyor
         (selam, etiket, özet, bağlantı, alt not, tercih ve çıkış bağlantısı) */
      text: [
        sonDakikaTuru ? baslik : (ad ? `${baslik}, ${ad}` : baslik), "",
        ...(liste.length === 0 ? [m.haberYok, ""] : liste.flatMap((ham, i) => {
          const x = oku(ham);
          const etiket = [x.sonDakika ? m.sonDakika : "", x.kategori ?? "", x.sehir ?? ""]
            .map((s) => s.trim()).filter(Boolean).join(" · ");
          const ozet = (x.ozet ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
          return [
            `${i + 1}. ${x.baslik}`,
            ...(etiket ? [`   ${etiket}`] : []),
            ...(ozet ? [`   ${ozet}`] : []),
            `   ${haberAdresi(site, dil, x.slug)}`,
            "",
          ];
        })),
        ...(altNot ? [altNot, ""] : []),
        `${m.tumHaberler}: ${anaSayfa(site, dil)}`,
        "", "--", bultenAltBilgiMetni(site, pl.token, dil),
      ].join("\n"),
    };
  },

  article_status: (pl, site, dil) => {
    const m = metin(dil);
    const title = String(pl.title ?? pl.baslik ?? "");
    const ok = Boolean(pl.approved);
    const not = String(pl.not ?? "").trim();
    /*
     * YAMA 296: yazar panelde çalışıyor — veritabanı panel adresi biliniyorsa
     *   `link`i panelin o haberine kuruyor (https://panel/haberler/<id>[/duzenle]).
     *   Yalnız mutlak https kabul; yoksa eskisi gibi site Hesabım (personeli panele
     *   yönlendirir). Yük yalnız veritabanı tetiğinden geliyor (mail_enqueue servise kapalı).
     */
    const panel = String(pl.link ?? "").trim();
    const hedef = /^https:\/\/[^\s"'<>]+$/i.test(panel) ? panel : hesapAdresi(site, dil, "?tab=articles");
    const durum = ok ? m.hdYayinda : m.hdYayinlanmadi;
    const ad = String(pl.ad ?? pl.name ?? "").trim();
    return {
      subject: durum,
      html: layout(m.hdBaslik,
        (ad ? selam(dil, ad) : "") +
        h(durum) +
        serit(...durumSeridi("article_status", { approved: ok })!, dil) +
        (title ? `<p class="kb-text" style="margin:0 0 16px;font-family:${FONT};font-size:18px;line-height:1.4;font-weight:700;color:${C.text};">${esc(title)}</p>` : "") +
        p(ok ? m.hdOkP : m.hdRedP) +
        (not ? p(not) : "") +
        button(hedef, m.hdDugme),
        esc(m.hdAltBilgi), undefined, dil, m.hdBaslik),
      text: `${durum}: ${title}${not ? `\n${not}` : ""}\n${hedef}`,
    };
  },

  /*
   * BİLDİRİM KUTUSU POSTASI (yama 313)
   *
   * Kutuya düşen bir bildirimin e-posta kopyası. Tür açık mı, kişi
   * e-postayı istemiş mi, saatlik tavan — hepsi veritabanında süzülüyor
   * (kb_bildirim_eposta); buraya yalnız gönderilecek olan geliyor.
   * Bağlantı yalnız mutlak https kabul; değilse sitenin bildirim kutusu.
   * Başlık ve metin okurun yazdığı parçaları taşıyabilir: kaçırılıyor.
   */
  bildirim: (pl, site, dil) => {
    const m = metin(dil);
    const baslik = String(pl.baslik ?? "").trim().slice(0, 160) || m.bdVarsayilan;
    const govde = String(pl.metin ?? "").trim().slice(0, 400);
    const turAd = String(pl.tur_ad ?? "").trim().slice(0, 80);
    const link = String(pl.link ?? "").trim();
    const hedef = /^https:\/\/[^\s"'<>]+$/i.test(link) ? link : hesapAdresi(site, dil, "?tab=bildirimler");
    const alt = m.bdAltBilgi(turAd);
    return {
      subject: baslik,
      html: layout(baslik,
        h(baslik) + serit(...SABLON_SERIDI.bildirim!, dil) + (govde ? p(govde) : "") + button(hedef, m.bdDugme),
        esc(alt), undefined, dil, turAd || null),
      text: `${baslik}${govde ? `\n${govde}` : ""}\n\n${m.bdDugme}: ${hedef}\n\n--\n${alt}`,
    };
  },

  /* ══════════════════════════════════════════════════════════
     İSTATİSTİK RAPORU

     Panelden açılan, günlük ya da haftalık giden özet.
     Gövde tamamen `payload`tan geliyor; sayılar veritabanında
     hesaplanıyor (bkz. `mail_rapor_verisi`).

     ⚠ SAYILAR GERÇEK — sunum modu YOK SAYILIYOR. Sunum açıkken
       panel ölçekli, bu mail gerçek sayı gösterir.

     ┌─ TABLO DEĞİL, KARE KART IZGARASI ⚠️ ─────────────────────┐
     │ Önceki sürüm üç sütunlu bir tablo + iki dönem kartı +    │
     │ iki sıralama listesi + bir düğme taşıyordu. Telefonda    │
     │ sütunlar sıkışıyor, sayılar başlıklarla karışıyordu.     │
     │                                                            │
     │ Artık her ölçü kendi karesinde: ikon, büyük sayı, küçük  │
     │ etiket. Göz tek bir hizada aşağı iniyor.                  │
     │                                                            │
     │ ⚠ IZGARA `<table>` İLE KURULUYOR, CSS GRID İLE DEĞİL.    │
     │   Outlook (Word motoru) `display:grid` ve `flex`         │
     │   tanımıyor; ızgara tek sütuna çöküyordu.                 │
     └────────────────────────────────────────────────────────────┘

     ┌─ RAPORDA HİÇ DIŞ GÖRSEL YOK ⚠️ ──────────────────────────┐
     │ Kartlarda `${site}/icon/mail/*.png` ikonları vardı.      │
     │ Dosyalar sunucuda duruyor ve 200 dönüyor (ölçüldü) ama  │
     │ e-postada görünmüyorlardı: Gmail tanımadığı göndericide │
     │ görselleri öntanımlı engelliyor, Outlook masaüstü de    │
     │ öyle, kurumsal geçitler tamamen siliyor.                │
     │                                                            │
     │ Satır içi `<svg>` de çare değil — Gmail onu siliyor.    │
     │ Bu yüzden vurgu artık HTML ile çiziliyor: renkli bir    │
     │ nokta (tablo hücresi + `border-radius`). Görsel açık mı │
     │ kapalı mı, fark etmiyor; bozulacak bir şey yok.         │
     │                                                            │
     │ ⚠ Buraya `<img>` ikon GERİ KONMAMALI.                   │
     └────────────────────────────────────────────────────────────┘
     ══════════════════════════════════════════════════════════ */
  istatistik_raporu: (pl, site, _dil) => {
    const kok = String(pl.site_url ?? site ?? "").replace(/\/+$/, "");
    const haftalik = String(pl.siklik ?? "gunluk") === "haftalik";
    const olusturuldu = String(pl.olusturuldu ?? "");
    const marka = String(pl.marka ?? "");

    type Gun = { etiket?: string; tarih?: string; goruntulenme?: number; ziyaretci?: number };
    type Ozet = { bas?: string; bit?: string; goruntulenme?: number; ziyaretci?: number };
    type Top = { slug?: string; baslik?: string; okuma?: number };

    const gunler: Gun[] = Array.isArray(pl.gunler) ? (pl.gunler as Gun[]) : [];
    const hafta = (pl.hafta ?? {}) as Ozet;
    const ay = (pl.ay ?? {}) as Ozet;
    const topBugun: Top[] = Array.isArray(pl.top_bugun) ? (pl.top_bugun as Top[]) : [];
    const topHafta: Top[] = Array.isArray(pl.top_hafta) ? (pl.top_hafta as Top[]) : [];
    /* yama 312: panel › Ayarlar › E-posta › Günlük rapor › bölümler (boş/eksik = hepsi) */
    const TUM = ["days", "totals", "today", "week"];
    const secili = Array.isArray(pl.bolumler) ? (pl.bolumler as unknown[]).filter((x): x is string => typeof x === "string" && TUM.includes(x)) : [];
    const B = new Set(secili.length ? secili : TUM);

    /*
     * ⚠ `toLocaleString` KULLANILMIYOR.
     * Tam ICU olmayan bir Node yapısında "tr-TR" sessizce
     * İngilizce biçime düşüyor ve rapor "27,111" gibi çıkıyor.
     * Ayracı kendimiz koyuyoruz: her ortamda aynı sonuç.
     */
    const sayi = (n: unknown) =>
      String(Math.max(0, Math.round(Number(n) || 0)))
        .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    /*
     * ┌─ 40: WISE KARTLARI ──────────────────────────────────────────┐
     * │ Büyük gri kareler beğenilmedi ("Wise'sal değil"). Her bölüm   │
     * │ artık TEK kart:                                                 │
     * │  • Son günler: açık kartta gün satırları; her satırda açık    │
     * │    yeşil çubuk (en yüksek gün = tam çubuk) ve sayılar.         │
     * │  • Dönem toplamları: koyu yeşil (7 gün) ve açık yeşil (30 gün)│
     * │    iki kart; ziyaretçi sayısı hap içinde.                       │
     * │  • En çok okunanlar: sıra yuvarlak içinde (birinci açık yeşil),│
     * │    başlık, sağda okuma.                                          │
     * │ Renkler markanın iki yeşili (düğmeyle aynı); koyu modda açık   │
     * │ kartlar koyulaşır (DARK_CSS: kb-kart, kb-kart-yesil, kb-sira). │
     * │ ⚠ Kartlarda <img> YOK: Gmail/Outlook tanımadığı göndericide    │
     * │   görseli engeller; çubuk ve yuvarlaklar tablo hücresi.         │
     * │ ⚠ Eksi kenar boşluğu YOK (eski ızgara sağda 12 px kısa          │
     * │   kalıyordu): kartlar arası boşluk hücre dolgusuyla.            │
     * └──────────────────────────────────────────────────────────────────┘
     */
    const sinif = (ad: string) => (ad ? ` class="${ad}"` : "");
    const cizgi = `border-top:1px solid ${C.kartCizgi};`;

    /** Bölümün kartı: açık zemin, yuvarlak köşe; içinde satırlar */
    const kart = (satirlar: string) => `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 8px;border-collapse:separate;">
        <tr><td class="kb-kart" style="background:${C.codeBg};border-radius:16px;padding:4px 20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${satirlar}</table>
        </td></tr>
      </table>`;
    const bosSatir = (t: string) =>
      `<tr><td class="kb-muted" style="padding:16px 0;font-size:14px;line-height:1.5;color:${C.muted};">${esc(t)}</td></tr>`;
    const aciklama = (t: string) =>
      `<p class="kb-muted" style="margin:-8px 0 14px;font-family:${FONT};font-size:13.5px;line-height:1.45;color:${C.muted};">${esc(t)}</p>`;

    /* ── çubuk: iz + dolu kısım (yüzde) — görsel değil, tablo ── */
    const cubuk = (yuzde: number) => {
      const y = Math.max(0, Math.min(100, Math.round(yuzde)));
      const dolu = y > 0
        ? `<table role="presentation" width="${y}%" cellpadding="0" cellspacing="0" style="border-collapse:separate;"><tr><td style="background:${C.lime};border-radius:5px;height:10px;line-height:10px;font-size:0;">&nbsp;</td></tr></table>`
        : "&nbsp;";
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;"><tr><td class="kb-cubuk-iz" style="background:${C.kartCizgi};border-radius:5px;height:10px;line-height:10px;font-size:0;">${dolu}</td></tr></table>`;
    };

    const enCok = Math.max(1, ...gunler.map((g) => Math.max(0, Number(g.goruntulenme) || 0)));
    const gunSatirlari = gunler.map((g, i) => {
      const v = Math.max(0, Number(g.goruntulenme) || 0);
      const ust = i ? cizgi : "";
      return `
        <tr>
          <td width="36%" valign="middle" class="kb-kart-cizgi" style="padding:14px 12px 14px 0;${ust}width:36%;">
            <div class="kb-text" style="font-size:15px;font-weight:600;line-height:1.3;color:${C.text};">${esc(String(g.etiket ?? ""))}</div>
            <div class="kb-muted" style="margin-top:2px;font-size:12.5px;line-height:1.3;color:${C.muted};">${i === 0 ? "şu ana kadar" : esc(String(g.tarih ?? ""))}</div>
          </td>
          <td width="36%" valign="middle" class="kb-kart-cizgi" style="padding:14px 12px;${ust}width:36%;">${cubuk((v / enCok) * 100)}</td>
          <td width="28%" valign="middle" align="right" class="kb-kart-cizgi" style="padding:14px 0 14px 12px;${ust}width:28%;white-space:nowrap;">
            <div class="kb-text" style="font-size:16px;font-weight:700;line-height:1.25;color:${C.text};font-variant-numeric:tabular-nums;">${sayi(v)}</div>
            <div class="kb-muted" style="margin-top:2px;font-size:12.5px;line-height:1.3;color:${C.muted};font-variant-numeric:tabular-nums;">${sayi(g.ziyaretci)} ziyaretçi</div>
          </td>
        </tr>`;
    }).join("");

    /* ── dönem kartı: koyu yeşil (orman) ya da açık yeşil; aynı yükseklik ── */
    const donem = (o: Ozet, etiket: string, koyu: boolean, sol: boolean) => {
      const zemin = koyu ? C.orman : C.acikYesil;
      const vurgu = koyu ? C.lime : C.orman;
      const soluk = koyu ? "#C9D8BE" : "#3D5A26";
      const aralik = [o.bas, o.bit].filter((x) => typeof x === "string" && x).join(" – ");
      return `
        <td width="50%" valign="top" class="kb-kare" style="padding:0 ${sol ? 6 : 0}px 0 ${sol ? 0 : 6}px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;">
            <tr><td height="172" valign="top" class="${koyu ? "kb-kart-orman" : "kb-kart-yesil"}" style="height:172px;background:${zemin};border-radius:16px;padding:20px;">
              <div${sinif(koyu ? "" : "kb-yesil-yazi")} style="font-size:14px;font-weight:700;line-height:1.3;color:${vurgu};">${esc(etiket)}</div>
              ${aralik ? `<div${sinif(koyu ? "" : "kb-yesil-soluk")} style="margin-top:2px;font-size:12px;line-height:1.3;color:${soluk};">${esc(aralik)}</div>` : ""}
              <div${sinif(koyu ? "" : "kb-yesil-yazi")} style="margin-top:18px;font-size:32px;font-weight:800;line-height:1.05;letter-spacing:-.02em;color:${koyu ? "#FFFFFF" : C.orman};font-variant-numeric:tabular-nums;">${sayi(o.goruntulenme)}</div>
              <div${sinif(koyu ? "" : "kb-yesil-soluk")} style="margin-top:4px;font-size:13px;line-height:1.3;color:${soluk};">görüntülenme</div>
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:14px;border-collapse:separate;"><tr>
                <td${sinif(koyu ? "" : "kb-yesil-hap")} style="background:${koyu ? C.lime : C.orman};color:${koyu ? C.orman : C.lime};border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:700;line-height:1.2;white-space:nowrap;font-variant-numeric:tabular-nums;">${sayi(o.ziyaretci)} ziyaretçi</td>
              </tr></table>
            </td></tr>
          </table>
        </td>`;
    };
    const donemKartlari = `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="kb-izgara" style="margin:0 0 8px;border-collapse:separate;">
        <tr>${donem(hafta, "Son 7 gün", true, true)}${donem(ay, "Son 30 gün", false, false)}</tr>
      </table>`;

    /* 38: bölüm başlığı bütün postalarla aynı (bolumBasligi) */

    /* ── En çok okunanlar: sıra yuvarlak içinde (birinci açık yeşil), başlık, okuma ── */
    const topListe = (baslikMetni: string, liste: Top[], bos: string) => {
      const satirlar = liste.map((t, i) => {
        const ust = i ? cizgi : "";
        return `
        <tr>
          <td width="44" valign="middle" class="kb-kart-cizgi" style="width:44px;padding:12px 12px 12px 0;${ust}">
            <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:separate;"><tr>
              <td align="center" valign="middle" width="32" height="32"${sinif(i === 0 ? "" : "kb-sira")} style="width:32px;height:32px;border-radius:16px;background:${i === 0 ? C.lime : C.acikYesil};color:${C.orman};font-size:14px;font-weight:800;line-height:32px;text-align:center;font-variant-numeric:tabular-nums;">${i + 1}</td>
            </tr></table>
          </td>
          <td valign="middle" class="kb-kart-cizgi" style="padding:12px 0;${ust}">
            <a href="${esc(kok)}/haber/${encodeURIComponent(String(t.slug ?? ""))}" class="kb-text"
               style="font-size:15px;font-weight:600;line-height:1.4;color:${C.text};text-decoration:none;">${esc(t.baslik ?? "")}</a>
          </td>
          <td align="right" valign="middle" class="kb-kart-cizgi" style="padding:12px 0 12px 12px;${ust}white-space:nowrap;">
            <div class="kb-text" style="font-size:15px;font-weight:700;line-height:1.25;color:${C.text};font-variant-numeric:tabular-nums;">${sayi(t.okuma)}</div>
            <div class="kb-muted" style="margin-top:2px;font-size:12px;line-height:1.3;color:${C.muted};">okuma</div>
          </td>
        </tr>`;
      }).join("");
      return bolumBasligi(baslikMetni) + kart(satirlar || bosSatir(bos));
    };

    const baslik = haftalik ? "Haftalık istatistik raporu" : "Günlük istatistik raporu";
    /* 40: tek cümlelik özet — günlükte dün (tam gün), haftalıkta son 7 gün */
    const dun = gunler[1];
    const ozet = haftalik
      ? `Son 7 günde ${sayi(hafta.goruntulenme)} görüntülenme ve ${sayi(hafta.ziyaretci)} ziyaretçi.`
      : !dun ? ""
        : Number(dun.goruntulenme) > 0 ? `Dün ${sayi(dun.goruntulenme)} görüntülenme ve ${sayi(dun.ziyaretci)} ziyaretçi.`
          : "Dün sitede ziyaret kaydı yok.";

    /*
     * ⚠ "PANELDE AÇ" DÜĞMESİ YOK.
     * Rapor okunmak için var, tıklanmak için değil; bir eylem
     * düğmesi sayfanın tek vurgusunu sayılardan alıp kendine
     * çekiyordu. Panel adresi alt bilgide duruyor.
     */
    /* 38: marka ve oluşturulma zamanı logonun altındaki bağlam satırında */
    const govde =
      h(baslik) +
      serit(...SABLON_SERIDI.istatistik_raporu!, "tr") +
      (ozet ? p(ozet) : "") +
      (B.has("days") ? bolumBasligi("Son günler") + aciklama("Görüntülenme ve tekil ziyaretçi") + kart(gunSatirlari || bosSatir("Henüz veri yok.")) : "") +
      (B.has("totals") ? bolumBasligi("Dönem toplamları") + donemKartlari : "") +
      (B.has("today") ? topListe("Bugünün en çok okunanları", topBugun, "Bugün henüz okunan haber yok.") : "") +
      (B.has("week") ? topListe("Son 7 günün en çok okunanları", topHafta, "Son 7 günde okunan haber yok.") : "");

    /* ── Düz metin karşılığı ── */
    const metinSatir = (g: Gun, i: number) =>
      `  ${g.etiket}${i === 0 ? " (şu ana kadar)" : ""} (${g.tarih}): ${sayi(g.goruntulenme)} görüntülenme, ${sayi(g.ziyaretci)} ziyaretçi`;
    const metinTop = (ad: string, l: Top[]) =>
      l.length
        ? `\n${ad}:\n` + l.map((t, i) =>
            `  ${i + 1}. ${t.baslik} (${sayi(t.okuma)}) — ${kok}/haber/${t.slug}`).join("\n")
        : "";

    const text =
      `${baslik} — ${marka} (${olusturuldu})\n\n` + (ozet ? `${ozet}\n\n` : "") +
      (B.has("days") ? gunler.map(metinSatir).join("\n") + "\n" : "") +
      (B.has("totals")
        ? `\n  Son 7 gün (${hafta.bas} – ${hafta.bit}): ${sayi(hafta.goruntulenme)} görüntülenme, ${sayi(hafta.ziyaretci)} ziyaretçi` +
          `\n  Son 30 gün (${ay.bas} – ${ay.bit}): ${sayi(ay.goruntulenme)} görüntülenme, ${sayi(ay.ziyaretci)} ziyaretçi\n`
        : "") +
      (B.has("today") ? metinTop("Bugünün en çok okunanları", topBugun) : "") +
      (B.has("week") ? metinTop("Son 7 günün en çok okunanları", topHafta) : "");

    return {
      subject: `${baslik} · ${olusturuldu}`,
      html: layout(baslik, govde,
        "Bu raporu mail ayarlarındaki alıcı listesinde olduğun için aldın.", kok, "tr",
        [marka, olusturuldu].map((x) => x.trim()).filter(Boolean).join(" · ") || null),
      text,
    };
  },
};

export function render(
  template: string, payload: Payload, siteUrl: string, locale?: string, marka?: string | null,
  /** 33: logo (logoAdresi ile; yoksa marka adı yazılır) ve Ayarlar › E-posta › Altbilgi */
  secenek?: { logo?: LogoAdresi | null; altNot?: string | null },
): Rendered | null {
  const site = siteUrl.replace(/\/+$/, "");
  cizimKoku = site || undefined;
  MARKA = (marka ?? "").trim() || alanAdindanMarka(site);
  cizimLogo = secenek?.logo ?? null;
  cizimAltNot = secenek?.altNot && secenek.altNot.trim() ? secenek.altNot.trim() : null;
  try {
    /* yama 276: ad alanı bağlantı taşıyorsa postaya girmiyor (bkz. ad.ts) */
    return templates[template]?.(adlariSuz(payload), site, dilKodu(locale ?? payload.dil)) ?? null;
  } finally {
    cizimKoku = undefined;
    MARKA = "";
    cizimLogo = null;
    cizimAltNot = null;
  }
}

export const knownTemplates = Object.keys(templates);

/* ══════════════════════════════════════════════════════════════
   VERİTABANINDAN GELEN ŞABLON

   Panelden düzenlenen metin buraya gelir ve yukarıdaki
   `layout()` sarmalayıcısıyla birleştirilir. Böylece marka
   görünümü tek yerde kalır: logo ya da renk değişince beş
   şablonu tek tek düzenlemek gerekmez.

   ┌─ KAÇIRMA ⚠️ ─────────────────────────────────────────────┐
   │ Şablon metni PANELDEN geliyor ama değişken değerleri      │
   │ KULLANICIDAN geliyor (ad, haber başlığı). Değerler HTML'e │
   │ girmeden kaçırılır; kaçırılmazsa kullanıcı adına script   │
   │ yazan biri okurun posta kutusunda kod çalıştırabilir.     │
   └────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */

export interface DbTemplate {
  /*
   * ⚠ Şablon anahtarı (`verify_email` gibi). İsteğe bağlı:
   *   `mail_sablon_al` RPC'si döndürmüyorsa çağıran yeri
   *   doldurabilsin diye. Boşsa kodlu-şablon kuralı uygulanmıyor,
   *   yani eski davranış korunuyor.
   */
  anahtar?: string;
  /*
   * ⚠ DİL — `lang` VE `dir` BUNDAN GELİYOR.
   *   `<html lang="tr">` sabitti ve `dir` hiç yoktu. Arapça bir
   *   şablon soldan sağa diziliyor, ekran okuyucu da metni
   *   Türkçe sanıyordu. İsteğe bağlı: gelmezse "tr" varsayılıyor,
   *   yani eski davranış korunuyor.
   */
  locale?: string;
  konu: string;
  govde: string;
  buton: string | null;
  onizleme: string | null;
}

export interface Brand {
  name: string | null;
  logo_url: string | null;
  site_url: string | null;
  footer_note: string | null;
  signature_html: string | null;
  /** 33: postadaki logo (logoAdresi); yoksa marka adı */
  logo?: LogoAdresi | null;
}

/** {{degisken}} yerine değeri koyar — DEĞER KAÇIRILIR */
/*
 * ┌─ ÖLÇÜLEN HATA: KOD BOŞ GİDİYORDU ⚠️ ───────────────────────┐
 * │ Paneldeki şablonlar TÜRKÇE yer tutucu kullanıyor —          │
 * │ `{{ad}}`, `{{kod}}` — çünkü panel Türkçe ve yönetici doğal  │
 * │ olarak böyle yazıyor. Ama veritabanı yükü İNGİLİZCE anahtar │
 * │ taşıyor:                                                      │
 * │                                                               │
 * │   jsonb_build_object('code', …, 'token', …, 'name', …)        │
 * │                                                               │
 * │ İkisi hiç karşılaşmıyordu. Okura giden posta şöyleydi:        │
 * │                                                               │
 * │   Merhaba ,                                                    │
 * │   Hesabını doğrulamak için aşağıdaki kodu kullan:             │
 * │   (boş)                                                        │
 * │                                                               │
 * │ Yani doğrulama ve şifre postalarında KOD HİÇ GÖRÜNMÜYORDU.   │
 * │                                                               │
 * │ Çözüm: eş anlamlı anahtarlar. Türkçesi de İngilizcesi de     │
 * │ çalışıyor. Şablonu düzeltmek yetmezdi — yönetici panelden    │
 * │ yeni bir şablon yazarken yine Türkçe yer tutucu yazacak.     │
 * └───────────────────────────────────────────────────────────────┘
 */
/*
 * ┌─ KODLU POSTADA DÜĞME OLMAZ ⚠️ ─────────────────────────────┐
 * │ Bu iki şablonun tek işi 6 haneli kodu göstermek. Panelden  │
 * │ yanlışlıkla bir düğme tanımlansa bile çizilmiyor.           │
 * │                                                               │
 * │ Ölçülen hata: `verify_email` şablonunda "Doğrula" düğmesi   │
 * │ vardı, yükte adres yoktu ve düğme SİTE KÖKÜNE gidiyordu.    │
 * │ Okur düğmeye basıyor, ana sayfaya düşüyor, hiçbir şey        │
 * │ doğrulanmıyordu — üstelik asıl iş olan kod gözden kaçıyordu.│
 * │                                                               │
 * │ Veri tarafında da temizlendi (yama 226) ama kural burada    │
 * │ duruyor: panelden yeniden eklenirse yine çizilmeyecek.       │
 * └───────────────────────────────────────────────────────────────┘
 */
const KODLU_SABLON = new Set(["verify_email", "password_reset", "login_code"]);

const ES_ANLAM: Record<string, string[]> = {
  kod: ["code"],
  ad: ["name", "to_name"],
  baslik: ["title"],
  adres: ["link", "url"],
  link: ["url"],
  eposta: ["email", "to_email"],
  durum: ["status"],
  jeton: ["token"],
};

function deger(degerler: Payload, k: string): unknown {
  const v = degerler[k];
  if (v !== undefined && v !== null && v !== "") return v;
  for (const alt of ES_ANLAM[k] ?? []) {
    const a = degerler[alt];
    if (a !== undefined && a !== null && a !== "") return a;
  }
  /*
   * ⚠ TERS YÖN DE ÇALIŞIYOR.
   *   Şablon `{{code}}` yazarsa ve yük `kod` taşıyorsa da
   *   bulunsun; iki dilli bir yük yüzünden boş posta gitmesin.
   */
  for (const [tr, enler] of Object.entries(ES_ANLAM)) {
    if (enler.includes(k)) {
      const a = degerler[tr];
      if (a !== undefined && a !== null && a !== "") return a;
    }
  }
  return "";
}

/*
 * ┌─ 38: TEK SÜSLÜ PARANTEZLİ DEĞİŞKEN ⚠️ ──────────────────────┐
 * │ Paneldeki şablon düzenleyicisinin değişken düğmeleri `{ad}` │
 * │ ekliyordu; çizim yalnız `{{ad}}` tanıyordu. Düğmeyle eklenen │
 * │ değişken postada olduğu gibi "{ad}" yazıyordu. Düğme düzeldi │
 * │ (`{{ad}}`); o düğmeyle kaydedilmiş şablonlar da bozuk         │
 * │ gitmesin diye bilinen değişken adları tek parantezle de       │
 * │ dolduruluyor. Tek geçiş: konan değer yeniden taranmaz.         │
 * └────────────────────────────────────────────────────────────────┘
 */
const YER_TUTUCU = /\{\{\s*([a-zA-Z_]+)\s*\}\}|(?<!\{)\{\s*(ad|kod|link|site|marka|baslik|durum|not|sonuc|eposta|adres|jeton)\s*\}(?!\})/g;

function doldur(metin: string, degerler: Payload): string {
  return metin.replace(YER_TUTUCU, (_, k1: string | undefined, k2: string | undefined) =>
    esc(deger(degerler, String(k1 ?? k2 ?? "").toLowerCase()) ?? ""));
}

/* ══════════════════════════════════════════════════════════════
   KONU SATIRI İÇİN DOLDURMA — HTML KAÇIRMADAN

   ┌─ ÖLÇÜLEN HATA ⚠️ ──────────────────────────────────────────┐
   │ Konu da `doldur()` ile hazırlanıyordu, yani değerler HTML  │
   │ olarak kaçırılıyordu. Ama konu satırı HTML DEĞİL: adı      │
   │ "Ali & Veli" olan okura giden postanın konusunda           │
   │   "Merhaba Ali &amp; Veli"                                   │
   │ yazıyordu. Tırnak işaretli bir başlık `&quot;` oluyordu.    │
   │                                                               │
   │ ⚠ SATIR SONU DA TEMİZLENİYOR. Değerin içindeki CR/LF       │
   │   posta başlığını bölmeye çalışan klasik yoldur. Nodemailer │
   │   konuyu zaten kodluyor, yani enjeksiyon mümkün değil; ama  │
   │   kodlanmış bir satır sonu konuda çöp karakter olarak       │
   │   görünüyordu. Boşluğa çevriliyor.                           │
   └───────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */
function doldurDuz(metin: string, degerler: Payload): string {
  return metin
    .replace(YER_TUTUCU, (_, k1: string | undefined, k2: string | undefined) =>
      String(deger(degerler, String(k1 ?? k2 ?? "").toLowerCase()) ?? ""))
    .replace(/[\r\n]+/g, " ")
    .trim();
}

/** Ham metni (kaçırılmış) HTML paragraflarına çevirir */
function paragraflar(metin: string): string {
  return metin
    .split(/\n{2,}/)
    .map((blok) => blok.trim())
    .filter(Boolean)
    .map((blok) => {
      /*
       * Tek başına duran 4-8 haneli sayı KOD KUTUSU olarak
       * çizilir. Doğrulama kodunu düz paragrafta göstermek
       * okunurluğu düşürüyordu ve kullanıcı seçip kopyalarken
       * yanındaki metni de alıyordu.
       */
      if (/^\d{4,8}$/.test(blok)) return codeBox(blok);
      return pHam(blok.replace(/\n/g, "<br>"));
    })
    .join("");
}

export function renderDb(
  tpl: DbTemplate,
  payload: Payload,
  brand: Brand,
): Rendered {
  /* yama 276: ad alanı bağlantı taşıyorsa postaya girmiyor (bkz. ad.ts);
     ad boş kalınca "Merhaba {{ad}}," selamı "Merhaba," oluyor */
  payload = adlariSuz(payload);
  if (!deger(payload, "ad")) {
    tpl = {
      ...tpl,
      konu: adsizSelam(tpl.konu),
      govde: adsizSelam(tpl.govde),
      buton: tpl.buton == null ? null : adsizSelam(tpl.buton),
    };
    if (typeof payload.body === "string") payload = { ...payload, body: adsizSelam(payload.body) };
    if (typeof payload.subject === "string") payload = { ...payload, subject: adsizSelam(payload.subject) };
  }

  /*
   * `raw` = PANELDEN ELLE YAZILAN MAİL.
   *
   * Gövde şablonda değil, payload'da. Şablonun gövdesi
   * ("İçerik panelde yazılır.") yalnızca yer tutucu; onu
   * kullanırsak kullanıcının yazdığı metin kaybolur.
   */
  if (typeof payload.body === "string" && payload.body.trim()) {
    const htmlMi = payload.is_html === true;
    tpl = {
      ...tpl,
      konu: typeof payload.subject === "string" ? payload.subject : tpl.konu,
      govde: payload.body,
      // Elle yazılan mailde düğme yok
      buton: null,
    };
    if (htmlMi) {
      // HTML modunda gövde OLDUĞU GİBİ geçer, paragrafa bölünmez
      const konu = doldur(tpl.konu, { ...payload, marka: brand.name ?? "", site: brand.site_url ?? "" });
      let govde = payload.body;
      if (typeof payload.heading === "string" && payload.heading.trim()) {
        govde = h(payload.heading) + govde;
      }
      if (brand.signature_html) govde += imzaHtml(brand.signature_html);
      return {
        subject: konu,
        html: layoutMarka(konu, govde, brand, tpl.onizleme, tpl.locale),
        text: payload.body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
      };
    }
  }

  const site = (brand.site_url ?? "").replace(/\/+$/, "");
  const marka = (brand.name ?? "").trim() || alanAdindanMarka(site);
  const dil = dilKodu(tpl.locale);

  // `marka` ve `site` her şablonda kullanılabilsin
  const degerler: Payload = { ...payload, marka, site };

  /*
   * ┌─ 38: BÜLTEN ONAYI DÜĞMESİ ANA SAYFAYA GİDİYORDU ⚠️ ─────────┐
   * │ Veritabanı onay postasının yüküne yalnız jetonu koyuyor     │
   * │ (`token`, `ad`); `link` yok. Panel şablonu ({{link}} ve    │
   * │ "Aboneliği onayla" düğmesi) koddakinin önüne geçtiği için  │
   * │ düğme adres bulamıyor ve SİTE KÖKÜNE gidiyordu: okur        │
   * │ düğmeye basıyor, abonelik hiç onaylanmıyordu.               │
   * │ Artık türün adresi koddaki şablonla aynı yoldan kuruluyor  │
   * │ (jeton → dilin onay sayfası; hoş geldin → dilin ana sayfası).│
   * └───────────────────────────────────────────────────────────────┘
   */
  if (!String(deger(degerler, "adres") ?? "").trim() && site) {
    const jeton = String(deger(degerler, "jeton") ?? "").trim();
    if (tpl.anahtar === "newsletter_confirm" && jeton) degerler.link = bultenSayfasi(site, dil, "bulten-onay", jeton);
    else if (tpl.anahtar === "welcome") degerler.link = anaSayfa(site, dil);
  }

  /* ⚠ Konu HTML değil — `doldurDuz` kullanılıyor, `doldur` değil */
  const konu = doldurDuz(tpl.konu, degerler);

  // ⚠ Gövde ÖNCE doldurulur (değerler kaçırılır), SONRA
  // paragrafa çevrilir. Ters sırada yapılırsa kaçırılmış
  // değerdeki &amp; tekrar kaçırılır ve "&amp;amp;" görünür.
  const govdeMetin = doldur(tpl.govde, degerler);
  /*
   * 33: BAŞLIK KONU DEĞİL. Konu ("482913 — şifre değiştirme kodun") başlık olarak basılıyordu; koddaki şablonlar
   * ise selamı ya da kısa adı başlık yapıyor. İki tasarım farklı görünüyordu. Artık gövdenin ilk satırı kısaysa
   * (selam, "Son bir adım" gibi) başlık, gerisi paragraf; kodlu satır kod kutusu.
   */
  /*
   * 38: koddaki şablonla aynı düzen — ilk blok selamsa ("Merhaba Ayşe,") gri selam satırı; büyük başlık
   * şablonun türünden (dilin metni: "E-posta doğrulama", "Şifre değiştirme"…); türün şeridi; gerisi paragraf,
   * tek başına duran 4-8 haneli satır kod kutusu. Türün başlığı yoksa (bilinmeyen tür) kısa ilk blok başlık.
   */
  const bloklar = govdeMetin.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const ilk = bloklar[0] ?? "";
  const selamMi = bloklar.length > 1 && ilk.length <= 60 && !ilk.includes("\n") && /[,،:!]$/.test(ilk);
  let kalan = selamMi ? bloklar.slice(1) : bloklar;
  let govde = selamMi ? selamHam(ilk) : "";
  const turBasligi = sablonBasligi(tpl.anahtar ?? "", metin(dil), degerler, marka);
  if (turBasligi) {
    govde += h(turBasligi);
  } else if (kalan.length > 1 && kalan[0]!.length <= 80 && !kalan[0]!.includes("\n") && !/^\d{4,8}$/.test(kalan[0]!)) {
    govde += hHam(kalan[0]!);
    kalan = kalan.slice(1);
  }
  const seridi = sablonSeridi(tpl.anahtar ?? "", degerler);
  if (seridi) govde += seritHtml(seridi[0], seridi[1], dil, site);
  govde += paragraflar(kalan.join("\n\n"));

  /*
   * ┌─ HEDEFİ OLMAYAN DÜĞME ÇİZİLMİYOR ⚠️ ──────────────────────┐
   * │ Eskiden `degerler.link` yoksa düğme SİTE KÖKÜNE gidiyordu. │
   * │ Doğrulama postasının yükünde `link` yok, dolayısıyla okur  │
   * │ "Doğrula" düğmesine basıyor ve ana sayfaya düşüyordu —      │
   * │ hiçbir şey doğrulanmıyor, hata da görünmüyordu. Ölçüldü,   │
   * │ bildirilen davranış tam olarak bu.                           │
   * │                                                               │
   * │ Artık gerçek bir adres yoksa düğme hiç çizilmiyor. Kodlu   │
   * │ postalarda zaten istenen bu: tek iş, tek kod.                │
   * └───────────────────────────────────────────────────────────────┘
   */
  if (tpl.buton) {
    const ham = String(deger(degerler, "adres") ?? "").trim();
    /* yama 276: site adresi ayarlarda boşken veritabanı göreli yol
       gönderebiliyor ("/hesabim?tab=articles"); kökle tamamlanıyor.
       "//" ile başlayan (protokolsüz dış adres) kabul edilmiyor. */
    const hedef = /^\/(?!\/)/.test(ham) ? `${site.replace(/\/+$/, "")}${ham}` : ham;
    if (/^https?:\/\//i.test(hedef)) {
      govde += button(hedef, doldurDuz(tpl.buton, degerler));
    } else if (!KODLU_SABLON.has(tpl.anahtar ?? "") && /^https?:\/\//i.test(site)) {
      /*
       * Hoş geldin, bülten onayı gibi şablonlarda "siteye git"
       * anlamlı bir hedef; yükte adres olmasa da düğme kalıyor.
       */
      govde += button(anaSayfa(site, dil), doldurDuz(tpl.buton, degerler));
    }
  }
  if (brand.signature_html) govde += imzaHtml(brand.signature_html);

  const html = layoutMarka(konu, govde, brand, tpl.onizleme, tpl.locale,
    tpl.anahtar === "article_status" ? metin(dil).hdBaslik : null);

  // Düz metin sürümü: HTML okumayan istemciler için
  const text = govdeMetin.replace(/\s*\n\s*/g, "\n").trim();

  return { subject: konu, html, text };
}

/** Marka bilgisiyle sarmalayıcı — logo ve alt bilgi panelden gelir */
/*
 * ⚠ SAĞDAN SOLA YAZILAN DİLLER VE ALT BİLGİ DİLE GÖRE.
 *   `dir` yoksa Arapça/Farsça posta soldan sağa diziliyor: noktalama satırın yanlış ucunda
 *   kalıyor. "Bu e-postayı … hesabın olduğu için aldın." satırı eskiden sabit Türkçeydi.
 *   yama 314: yön ve alt bilgi dilin kaydından ve metinlerinden (metinler.ts › yon, metin).
 *   ⚠ PANELDEN YAZILAN `footer_note` VARSA O KAZANIR.
 */
function layoutMarka(
  title: string, body: string, brand: Brand, onizleme: string | null,
  locale?: string, baglam?: string | null,
): string {
  const dil = dilKodu(locale);
  const marka = (brand.name ?? "").trim() || alanAdindanMarka(brand.site_url);
  /* 33: tek kabuk — logo yalnız sitede varsa; Altbilgi ayarı alt satıra eklenir (yerine geçmez) */
  return postaKabugu({
    title, body, dil, onizleme, footer: esc(metin(dil).hesapAltBilgi(marka)),
    marka, logo: brand.logo ?? null, altNot: brand.footer_note, baglam,
  });
}
