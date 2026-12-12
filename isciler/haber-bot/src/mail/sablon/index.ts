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
 * ⚠ VARSAYILAN AÇIK TEMA.
 *
 * Şablon eskiden koyu temaya sabitti. Posta kutularının çoğu
 * beyaz zeminli açılıyor ve koyu bir kart orada yamalı
 * duruyordu. Ayrıca Gmail ve Outlook koyu modda renkleri
 * kendileri çeviriyor; iki kat çevrim okunmaz sonuç veriyordu.
 *
 * Artık taban açık; koyu mod `prefers-color-scheme` ile
 * destekleyen istemcilerde devreye giriyor.
 */
/*
 * ┌─ RENK YOK: SİYAH, BEYAZ, GRİ ⚠️ ───────────────────────────┐
 * │ Palette kırmızı bir vurgu rengi vardı (#B3221E) ve bütün   │
 * │ düğmeler onunla basılıyordu. Üç sorun:                      │
 * │                                                               │
 * │ 1. KOYU MODDA BOZULUYOR. Gmail ve Outlook koyu modda        │
 * │    renkleri kendileri çeviriyor; kırmızı düğme kiminde      │
 * │    kahverengi kiminde camgöbeği çıkıyordu.                   │
 * │ 2. SPAM İŞARETİ. Kırmızı büyük düğme, posta sağlayıcıların  │
 * │    reklam/kimlik avı örüntülerine benziyor.                  │
 * │ 3. KODU GÖLGELİYOR. Renkli düğmenin yanında 6 haneli kod    │
 * │    ikincil duruyordu — oysa postanın tek işi o kod.          │
 * │                                                               │
 * │ Artık tek vurgu TON: açık temada siyah düğme, koyu temada   │
 * │ beyaz. Her istemcide aynı görünüyor, çevrim bozmuyor.        │
 * │ (Spotify ve Apple'ın işlem postaları da böyle.)              │
 * └───────────────────────────────────────────────────────────────┘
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

const C = {
  /* Zemin neredeyse beyaz: kart ile arasında hafif bir ton farkı */
  bg: "#F6F6F7", card: "#FFFFFF", text: "#0A0A0B",
  muted: "#6E7276", border: "#E8E9EB",
  codeBg: "#F4F4F5",
  /* 33: gövde paragrafları — bütün postalarda tek renk (alt bilgi ve notlar soluk kalır) */
  govde: "#3D4044",
  /* Düğme: açık temada siyah zemin, beyaz yazı */
  dugme: "#0A0A0B", dugmeYazi: "#FFFFFF",
};

/* Koyu mod karşılıkları — düğme tersine dönüyor */
const D = {
  bg: "#000000", card: "#111113", text: "#F7F7F8",
  muted: "#9A9EA3", border: "#26272B", codeBg: "#1B1C1F", govde: "#D4D7DA",
  dugme: "#FFFFFF", dugmeYazi: "#0A0A0B",
};

/*
 * Koyu mod kuralları.
 *
 * Satır içi stil `!important` olmadan ezilemiyor; e-posta
 * istemcilerinde sınıf tabanlı geçiş bu yüzden zorunlu.
 */
const DARK_CSS = `
@media (prefers-color-scheme: dark) {
  .kb-body  { background:${D.bg} !important; }
  .kb-card  { background:${D.card} !important; border-color:${D.border} !important; }
  .kb-text  { color:${D.text} !important; }
  .kb-muted { color:${D.muted} !important; }
  .kb-govde { color:${D.govde} !important; }
  .kb-code  { background:${D.codeBg} !important; border-color:${D.border} !important; }
  /*
   * ⚠ DÜĞME KOYU MODDA TERSİNE DÖNÜYOR.
   *   Açık temada siyah zemin + beyaz yazı; koyu temada beyaz
   *   zemin + siyah yazı. Tek renkli bir düğme koyu zeminde ya
   *   kayboluyor ya da istemcinin kendi çevrimine kalıyordu.
   */
  .kb-btn   { background:${D.dugme} !important; }
  .kb-btn a { color:${D.dugmeYazi} !important; }
  /*
   * ⚠ RAPOR NOKTALARI DA TERSİNE DÖNÜYOR.
   *   Açık temada koyudan açığa, koyu temada açıktan koyuya.
   *   Yoksa en koyu nokta koyu zeminde kayboluyordu.
   */
  .kb-n1 { background:#FAFAFA !important; }
  .kb-n2 { background:#B9BDC1 !important; }
  .kb-n3 { background:#7A7F84 !important; }
  .kb-n4 { background:#4A4E52 !important; }
  /*
   * ⚠ "filter: invert(1)" KALDIRILDI — RENKLI LOGOYU BOZUYORDU.
   *   (Bu blok bir sablon dizgisinin ICINDE — ters tirnak
   *    kullanilamaz, dizgiyi erken kapatir.)
   * Ölçüldü: kırmızı bir marka işareti koyu modda CAMGÖBEĞİ
   * çıkıyordu. Tersine çevirmek koyu/açık sorununu çözmüyor,
   * rengi değiştiriyor.
   *
   * Artık iki logo basılıyor ve koyu modda yer değiştiriyorlar;
   * sitenin başlığındaki yöntemin aynısı. Medya sorgusunu
   * desteklemeyen istemci (Gmail) yalnızca AÇIK tema logosunu
   * goruyor, cunku koyu olan satir ici "display:none" ile
   * geliyor — yani en kotu durumda eskisi gibi davraniyor,
   * rengi bozulmuş bir logo değil.
   */
  .kb-logo-a { display:none !important; }
  .kb-logo-k { display:inline-block !important; }
  /*
   * Satır içi border-color koyu modda ezilmiyor: istatistik
   * raporundaki tablo çizgileri açık tema rengiyle kalıyor ve
   * koyu zeminde parlak çizgiler oluşuyordu. Çizgisi olan her
   * hücre bu sınıfı alıyor.
   * (Bu blok bir şablon dizgisinin İÇİNDE — ters tırnak
   *  kullanılamaz, dizgiyi sonlandırır.)
   */
  .kb-cizgi { border-color:${D.border} !important; }
}`;

/*
 * DAR EKRAN — KARELER ALT ALTA
 *
 * ┌─ NEDEN AYRI BİR BLOK ⚠️ ──────────────────────────────────┐
 * │ İstatistik kareleri 2 sütunlu bir tablo. 480 px'lik kapta │
 * │ rahat duruyor ama 320-360 px'lik bir telefonda iki kare   │
 * │ yan yana sıkışıyor: 28 piksellik sayı kutuya sığmıyor ve  │
 * │ etiket satırı ikiye bölünüyordu.                           │
 * │                                                              │
 * │ Medya sorgusunu destekleyen istemcilerde (Apple Mail, iOS  │
 * │ Mail, Gmail uygulaması) kareler tam genişliğe geçiyor.     │
 * │                                                              │
 * │ ⚠ OUTLOOK BU BLOĞU YOK SAYIYOR ve 2 sütunlu tabloyu       │
 * │   koruyor — zaten masaüstünde dar ekran sorunu yok.        │
 * │ ⚠ Bu blok bir şablon dizgisinin İÇİNDE: ters tırnak       │
 * │   kullanılamaz, dizgiyi erken kapatır.                     │
 * └──────────────────────────────────────────────────────────────┘
 */
const DAR_CSS = `
@media only screen and (max-width: 460px) {
  .kb-kare {
    display:block !important;
    width:100% !important;
    max-width:100% !important;
    padding:5px 0 !important;
  }
  .kb-kare > table { width:100% !important; }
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
 * │ BİLMİYOR.                                                     │
 * │                                                               │
 * │ Önce `MAIL_LOGO_URL` diye elle girilen bir ortam değişkeni  │
 * │ vardı; yönetici onu girmeyi unutursa ya da panelden logoyu  │
 * │ değiştirip burayı güncellemezse mail sessizce LOGOSUZ ya da │
 * │ ESKİ logoyla gidiyordu.                                       │
 * │                                                               │
 * │ Artık sitenin `/api/marka-logo` ucuna gidiliyor; o uç        │
 * │ panelde seçili logoya yönlendiriyor. Site adresi zaten       │
 * │ payload'da var, ek ayar gerekmiyor.                           │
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

const LOGO_STIL = "height:30px;width:auto;max-width:200px;border:0;";

function header(ortak?: string | null): string {
  const logo = cizimLogo;
  const bizim = logo
    ? `<img class="kb-logo-a" src="${esc(logo.acik)}" alt="${esc(MARKA)}" height="30" style="${LOGO_STIL}display:inline-block;">${logo.koyu ? `
    <img class="kb-logo-k" src="${esc(logo.koyu)}" alt="${esc(MARKA)}" height="30" style="${LOGO_STIL}display:none;">` : ""}`
    : MARKA ? `<span class="kb-text" style="font-size:17px;font-weight:700;letter-spacing:-.02em;color:${C.text};">${esc(MARKA)}</span>` : "";
  if (!bizim && !ortak) return "";
  const ic = ortak
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;"><tr>
      ${bizim ? `<td style="padding:0 12px;vertical-align:middle;">${bizim}</td>
      <td class="kb-muted" style="padding:0 2px;font-size:15px;color:${C.muted};vertical-align:middle;">&times;</td>` : ""}
      <td style="padding:0 12px;vertical-align:middle;"><img src="${esc(ortak)}" alt="" height="30" style="${LOGO_STIL}display:inline-block;"></td>
    </tr></table>`
    : bizim;
  return `  <tr><td style="padding:0 0 24px;text-align:center;">${ic}</td></tr>
`;
}

/**
 * ORTAK DÜZEN
 *
 * Tek sütun, tek kart, altta ince bir alt bilgi. Bütün
 * şablonlar bunu kullanıyor ki mailler arasında biçim farkı
 * olmasın.
 */
/*
 * YAMA 276 · BÖLÜM 19: KODDAKİ ŞABLONLAR DA SİTE LOGOSUYLA.
 * Şablonlar `layout()`a kök adres geçmiyordu (`undefined`); başlık
 * logo yerine düz marka adı basıyordu. `render()` çizimden hemen
 * önce sitenin kökünü buraya yazıyor; açıkça verilen kök önceliklidir.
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
  /** kartın üstünde görsel (panelden yazılan posta) */
  ust?: string | null;
  /** karşı kurumun logosu */
  ortak?: string | null;
}

/**
 * 33: TEK KABUK — koddaki şablonlar, panelde düzenlenen şablonlar ve panelden yazılan postalar aynı düzende:
 * logo (ya da marka adı), tek kart, alt bilgi. Ayarlar › E-posta › Altbilgi her postanın altına eklenir.
 */
function kabuk(o: KabukSecenek): string {
  const dil = o.dil ?? "tr";
  const altlar = [o.footer ?? "", cizimAltNot ? esc(cizimAltNot) : ""].filter((x) => x.trim());
  const gizli = o.onizleme
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(o.onizleme)}</div>
`
    : "";
  const ust = o.ust
    ? `<img src="${esc(o.ust)}" alt="" width="384" style="display:block;width:100%;max-width:384px;height:auto;border:0;border-radius:14px;margin:0 0 24px;">
    `
    : "";
  return `<!doctype html>
<html lang="${esc(dil)}" dir="${yon(dil)}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(o.title)}</title>
<style>${DARK_CSS}${DAR_CSS}</style></head>
<body class="kb-body" style="margin:0;padding:32px 16px;background:${C.bg};font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
${gizli}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:440px;margin:0 auto;">
${header(o.ortak)}  <tr><td class="kb-card" style="background:${C.card};border-radius:20px;padding:36px 28px;">
    ${ust}${o.body}
  </td></tr>
  <tr><td class="kb-muted" style="padding:20px 10px 0;text-align:center;color:${C.muted};font-size:12px;line-height:1.65;">
    ${altlar.join("<br>")}
  </td></tr>
</table></body></html>`;
}

function layout(
  title: string, body: string, footer?: string, _kok?: string, dil: Dil = "tr",
): string {
  return kabuk({ title, body, footer, dil });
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

/** Postadaki başlık ve paragraf (panelden yazılan posta da kullanır) */
export function baslikHtml(t: string): string {
  return h(t);
}
export function paragrafHtml(t: string, kacir = true): string {
  return `<p class="kb-govde" style="margin:0 0 14px;font-size:15px;line-height:1.65;color:${C.govde};">${kacir ? esc(t) : t}</p>`;
}
export const GOVDE_RENGI = C.govde;

/**
 * KOD KUTUSU
 *
 * Rakamlar arası boşluk bilinçli: 6 haneli kod tek blok hâlinde
 * okunması zor. Seçilebilir olması da önemli — kullanıcı kopyalayıp
 * yapıştırabilmeli.
 */
function codeBox(code: string): string {
  /*
   * ⚠ TAM GENİŞLİK VE SAYFANIN EN BÜYÜK ÖĞESİ.
   *   Kutu eskiden içeriğe göreydi ve 34 punto bir sayı 320
   *   piksellik telefonda kenarlara dayanıyordu. Şimdi kart
   *   genişliğinde; kod postanın merkezinde ve tek işi o.
   *
   * ⚠ SON RAKAMDA FAZLA BOŞLUK OLUŞMASIN.
   *   `letter-spacing` her karakterden SONRA boşluk koyuyor,
   *   yani son rakamın sağında da bir boşluk kalıyor ve sayı
   *   ortalanmış görünmüyordu. Soldan eşit paya için
   *   `text-indent` ile o boşluk kadar geri alınıyor.
   */
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:26px 0;">
    <tr><td class="kb-code" align="center" style="background:${C.codeBg};border-radius:14px;padding:22px 12px;">
      <div class="kb-text" style="font-size:36px;font-weight:700;letter-spacing:.26em;text-indent:.26em;color:${C.text};font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;line-height:1.1;">${esc(code)}</div>
    </td></tr></table>`;
}

/*
 * ⚠ TAM GENİŞLİK DEĞİL, İÇERİĞE GÖRE.
 *   Tam genişlik düğme telefonda iyi duruyor ama masaüstünde
 *   480 piksellik kartta "kabul et" tuşu gibi saldırgan
 *   görünüyordu. Yazısı kadar + rahat bir dolgu.
 */
function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px auto 8px;">
    <tr><td class="kb-btn" style="background:${C.dugme};border-radius:999px;">
      <a href="${esc(href)}" style="display:inline-block;padding:14px 30px;color:${C.dugmeYazi};font-size:15px;font-weight:600;text-decoration:none;letter-spacing:-.01em;">${esc(label)}</a>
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
    + `<a href="${esc(bultenSayfasi(site, dil, "bulten-tercih", t))}" style="color:${C.muted};">${esc(m.tercihleriDegistir)}</a>`
    + `<span style="display:block;height:10px;line-height:10px;">&nbsp;</span>`
    + `<a href="${esc(bultenSayfasi(site, dil, "bulten-cikis", t))}"`
    + ` style="color:${C.muted};text-decoration:underline;font-size:12px;">${esc(m.abonelikIptal)}</a>`;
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

/** Haber kartlarının ortak rozeti: siyah dolu ya da gri çerçeveli. */
function rozet(metin: string, koyu: boolean): string {
  return `<span style="display:inline-block;background:${koyu ? C.dugme : C.codeBg};`
    + `color:${koyu ? C.dugmeYazi : C.muted};border-radius:999px;`
    + `padding:3px 9px;font-size:11px;font-weight:600;letter-spacing:.01em;`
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
    ? `<span class="kb-muted" style="display:inline-block;font-size:11.5px;`
      + `color:${C.muted};padding:3px 0;">${esc(tarih)}</span>`
    : "";

  const gorselSatiri = adres
    ? `<tr><td style="padding:0 0 14px;">
         <a href="${esc(link)}" style="text-decoration:none;">
           <img src="${esc(adres)}" alt="" width="384"
                style="display:block;width:100%;max-width:384px;height:auto;
                       border:0;border-radius:14px;">
         </a>
       </td></tr>`
    : "";

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"
                 style="margin:0 0 14px;">
    <tr><td class="kb-code" style="background:${C.codeBg};border-radius:16px;padding:16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${gorselSatiri}
        <tr><td style="padding:0 0 8px;">${rozetler}${tarihSatiri}</td></tr>
        <tr><td>
          <a href="${esc(link)}" class="kb-text"
             style="display:block;font-size:21px;font-weight:700;line-height:1.24;
                    letter-spacing:-.022em;color:${C.text};text-decoration:none;">${esc(x.baslik)}</a>
          ${x.ozet
            ? `<p class="kb-muted" style="margin:8px 0 0;font-size:14px;line-height:1.55;color:${C.muted};">${esc(x.ozet)}</p>`
            : ""}
        </td></tr>
      </table>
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
    + ` style="display:block;font-size:15.5px;font-weight:700;line-height:1.35;`
    + ` letter-spacing:-.015em;color:${C.text};text-decoration:none;">${esc(x.baslik)}</a>`
    + (x.ozet
      ? `<p class="kb-muted" style="margin:5px 0 0;font-size:13px;line-height:1.5;color:${C.muted};">${esc(x.ozet)}</p>`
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
           <td width="76" valign="top" style="width:76px;padding:0 12px 0 0;">
             <a href="${esc(link)}" style="text-decoration:none;">
               <img src="${esc(adres)}" alt="" width="76" height="76"
                    style="display:block;width:76px;height:76px;object-fit:cover;
                           border:0;border-radius:10px;">
             </a>
           </td>
           <td valign="top">${yazi}</td>
         </tr>
       </table>`
    : yazi;

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"
                 style="margin:0 0 12px;">
    <tr><td class="kb-code" style="background:${C.codeBg};border-radius:14px;padding:12px;">
      ${ic}
    </td></tr></table>`;
}

/*
 * ⚠ BAŞLIK SOLA YATIK, ORTALANMIŞ DEĞİL.
 *   Ortalanmış başlık + ortalanmış paragraf + ortalanmış düğme
 *   bir "duyuru afişi" hissi veriyordu. İşlem postası bir
 *   bildirim; Apple ve Spotify da sola yatık yazıyor. Yalnızca
 *   kod kutusu ve düğme ortada.
 *
 * ⚠ `letter-spacing:-.022em` — iOS'un kendi başlık sıkılığı.
 *   Varsayılan harf aralığı 22 puntoda dağınık duruyor.
 */
const h = (t: string) =>
  `<h1 class="kb-text" style="margin:0 0 8px;font-size:22px;font-weight:700;color:${C.text};letter-spacing:-.022em;line-height:1.25;">${esc(t)}</h1>`;
const p = (t: string) =>
  `<p class="kb-govde" style="margin:0 0 14px;font-size:15px;line-height:1.65;color:${C.govde};">${esc(t)}</p>`;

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
        h(m.merhaba(name)) +
        p(m.edP) +
        codeBox(code) +
        p(m.edSure) +
        p(m.edZorunluDegil),
        esc(m.yoksay), undefined, dil),
      text: `${m.merhaba(name)},\n\n${m.edP}\n${code}\n\n${m.edSure}\n${m.edZorunluDegil}`,
    };
  },

  /** Şifre sıfırlama — yalnızca kod, bağlantı YOK */
  password_reset: (pl, _site, dil) => {
    const m = metin(dil);
    const code = String(pl.code ?? pl.kod ?? "");
    return {
      subject: `${code} — ${m.sdKonu}`,
      html: layout(m.sdBaslik,
        h(m.sdBaslik) +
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
        h(m.merhaba(name)) +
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
    const satirlar = [
      ["Zaman", zaman], ["Cihaz", cihaz], ["Ağ", ag],
    ].map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#6b6f68">${esc(k)}</td><td style="padding:4px 0;font-weight:600">${esc(v)}</td></tr>`).join("");
    return {
      subject: konu,
      html: layout(konu,
        h(ad ? `Merhaba ${ad},` : "Merhaba,") +
        p("Hesabınla panele daha önce görmediğimiz bir cihazdan giriş yapıldı.") +
        `<table role="presentation" style="border-collapse:collapse;font-size:14px;margin:8px 0 16px">${satirlar}</table>` +
        p("Bu sen değilsen hemen şifreni değiştir, Profil › Güvenlik'ten açık oturumları kapat ve yöneticine haber ver."),
        esc("Bu uyarıyı Ayarlar › Güvenlik › Yeni cihaz uyarısı açık olduğu için alıyorsun."), undefined, "tr"),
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
      html: layout(m.konu, h(m.selam(ad)) + p(m.govde) + button(link, m.dugme), esc(m.alt), undefined, dil),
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
    const konu = `${MARKA} ekibine davet edildin`;
    return {
      subject: konu,
      html: layout(konu,
        h("Ekibe katıl") +
        p(`${eden} seni ${MARKA} paneline ${rol} olarak davet etti.`) +
        button(link, "Daveti kabul et") +
        (son ? p(`Bağlantı ${son} tarihine kadar geçerli ve tek kullanımlık.`) : ""),
        esc("Bu daveti beklemiyorsan bu postayı yok sayabilirsin."), undefined, "tr"),
      text: `${eden} seni ${MARKA} paneline ${rol} olarak davet etti.\n\nDaveti kabul et: ${link}\n${son ? `\nBağlantı ${son} tarihine kadar geçerli.` : ""}`,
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
    const satir = (k: string, v: string) =>
      `<tr><td style="padding:4px 12px 4px 0;color:#6b6f68;vertical-align:top">${esc(k)}</td><td style="padding:4px 0;font-weight:600">${esc(v)}</td></tr>`;
    const satirlar = [
      satir("Rollerin", erisimVar ? roller.join(", ") : "Rol yok — panele giremezsin"),
      ...(eklenen.length ? [satir("Eklenen", eklenen.join(", "))] : []),
      ...(cikan.length ? [satir("Kaldırılan", cikan.join(", "))] : []),
    ].join("");
    const selam = ad ? `Merhaba ${ad},` : "Merhaba,";
    const giris = erisimVar ? `${eden}, ${MARKA} panelindeki rollerini güncelledi.` : `${eden}, ${MARKA} paneline erişimini kaldırdı.`;
    const uyari = "Bu değişikliği beklemiyorsan site sahibine ya da yöneticine haber ver.";
    return {
      subject: konu,
      html: layout(konu,
        h(selam) + p(giris) +
        `<table role="presentation" style="border-collapse:collapse;font-size:14px;margin:8px 0 16px">${satirlar}</table>` +
        (erisimVar && panelOk ? button(panel, "Panele git") : "") +
        p(uyari),
        esc("Bu posta, hesabındaki rol değişikliğinin kaydı olarak gönderildi."), undefined, "tr"),
      text: `${selam}\n\n${giris}\nRollerin: ${erisimVar ? roller.join(", ") : "Rol yok — panele giremezsin"}` +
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
    const selam = ad ? `Merhaba ${ad},` : "Merhaba,";
    const metin = askida
      ? "Hesabın askıya alındı; şu an panele giriş yapamazsın. Açık oturumların da kapatıldı."
      : "Hesabın yeniden açıldı; panele giriş yapabilirsin.";
    const uyari = askida
      ? "Bunun bir hata olduğunu düşünüyorsan site sahibine ya da yöneticine haber ver."
      : "Bu değişikliği beklemiyorsan site sahibine ya da yöneticine haber ver.";
    return {
      subject: konu,
      html: layout(konu,
        h(selam) + p(metin) + (!askida && panelOk ? button(panel, "Panele git") : "") + p(uyari),
        esc("Bu posta, hesabının durumundaki değişikliğin kaydı olarak gönderildi."), undefined, "tr"),
      text: `${selam}\n\n${metin}` + (!askida && panelOk ? `\n\nPanel: ${panel}` : "") + `\n\n${uyari}`,
    };
  },

  welcome: (pl, site, dil) => {
    const m = metin(dil);
    const name = String(pl.name ?? pl.ad ?? "");
    const kok = anaSayfa(site, dil);
    return {
      subject: m.hgKonu(MARKA),
      html: layout(m.hgKonu(MARKA),
        h(m.hgBaslik(name)) +
        p(m.hgP) +
        button(kok, m.hgDugme), undefined, undefined, dil),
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
        h(m.boBaslik(ad)) +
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
        h(m.bhBaslik(ad)) +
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
      : manset(oku(liste[0]), site, tarihEtiketi(dil), dil)
        + liste.slice(1).map((ham) => haberKarti(oku(ham), site, dil)).join("");

    /*
     * ⚠ SON DAKİKADA BAŞLIK TEKRARLANMIYOR.
     *   Üstte "Son dakika" yazıp hemen altındaki manşette aynı
     *   haberi büyük puntoyla yazmak iki kez aynı şeyi söylemek
     *   oluyordu. Tek haberlik son dakika postasında üst başlık
     *   atlanıyor; manşetin kendisi başlık.
     */
    const ustBaslik = sonDakikaTuru && liste.length === 1
      ? ""
      : h(sonDakikaTuru ? baslik : (ad ? `${baslik}, ${ad}` : baslik));

    const govde =
      ustBaslik +
      (liste.length === 0
        ? h(baslik) + p(m.haberYok)
        : "") +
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
        : button(anaSayfa(site, dil), m.tumHaberler));

    return {
      subject: sonDakikaTuru && liste.length === 1
        ? m.sonDakikaKonu(String((liste[0] as Record<string, unknown>)?.baslik ?? ""))
        : baslik,
      html: layout(baslik, govde, bultenAltBilgi(site, pl.token, dil), undefined, dil),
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
    return {
      subject: durum,
      html: layout(m.hdBaslik,
        h(durum) +
        p(title) +
        p(ok ? m.hdOkP : m.hdRedP) +
        (not ? p(not) : "") +
        button(hedef, m.hdDugme),
        esc(m.hdAltBilgi), undefined, dil),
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
      html: layout(baslik, h(baslik) + (govde ? p(govde) : "") + button(hedef, m.bdDugme), esc(alt), undefined, dil),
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
     * ┌─ İKON GÖRSELLERİ TAMAMEN KALDIRILDI ⚠️ ───────────────────┐
     * │ Kartların içinde `${site}/icon/mail/*.png` çağrılıyordu.  │
     * │ Dosyalar sunucuda duruyor ve 200 dönüyor — ölçüldü —      │
     * │ ama e-postada GÖRÜNMÜYORDU.                                │
     * │                                                              │
     * │ Sebep dosya değil, ORTAM: Gmail tanımadığı göndericide    │
     * │ görselleri öntanımlı olarak engelliyor, Outlook masaüstü  │
     * │ de öyle, kurumsal geçitler büsbütün siliyor. Yani dış      │
     * │ görsele bağlı her ikon "bazen çalışan" bir ikondur.        │
     * │                                                              │
     * │ Kullanıcı tam olarak bunu istedi: "gerekirse kullanma ama │
     * │ mailde en azından bozuk bir şey olmasın."                  │
     * │                                                              │
     * │ Artık vurgu HTML ile çiziliyor: yuvarlak bir renk noktası │
     * │ (tablo hücresi + `border-radius`). Görsel engelliyse bile  │
     * │ bozulacak bir şey yok, çünkü görsel yok.                   │
     * │                                                              │
     * │ ⚠ Buraya `<img>` ile ikon GERİ KONMAMALI. Gerekirse       │
     * │   Unicode değil, yine CSS ile çizilmeli.                   │
     * └──────────────────────────────────────────────────────────────┘
     */

    /*
     * ┌─ KART NOKTALARI: RENK YOK, TON VAR ⚠️ ─────────────────────┐
     * │ Dört renkli nokta vardı — kırmızı, mavi, yeşil, mor —      │
     * │ ve ilki palette kalkan `#B3221E` kırmızısıydı. Diğer       │
     * │ şablonlardan renk kalktığı hâlde rapor renkli kalmıştı.    │
     * │                                                              │
     * │ ⚠ RENK GERİ KONMAMALI. Üç sebep, diğer şablonlarla aynı:  │
     * │   1. Koyu modda istemciler rengi kendileri çeviriyor;      │
     * │      aynı nokta kiminde kahverengi kiminde camgöbeği.      │
     * │   2. Renkli noktalar rapora "reklam" havası veriyor.       │
     * │   3. Nokta bir ANLAM taşımıyordu — yalnızca kartları       │
     * │      birbirinden ayırıyordu; onu ton da yapıyor.           │
     * │                                                              │
     * │ Dört nötr ton açıktan koyuya sıralı. Sınıf adı var ki      │
     * │ koyu modda tersine dönebilsin: koyu zeminde açık tonlar.   │
     * └──────────────────────────────────────────────────────────────┘
     */
    const TON = ["kb-n1", "kb-n2", "kb-n3", "kb-n4"] as const;

    /* Açık temada satır içi değer — `<style>` çalışmazsa bu kalır */
    const TON_ACIK: Record<string, string> = {
      "kb-n1": "#0A0A0B", "kb-n2": "#4B4F53",
      "kb-n3": "#8A8F94", "kb-n4": "#C4C8CC",
    };

    /* ── Yuvarlak nokta — görsel DEĞİL, tablo hücresi ── */
    const nokta = (sinif: string) => `
      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
        <tr><td width="10" height="10" class="${sinif}" style="width:10px;height:10px;line-height:10px;font-size:0;background:${TON_ACIK[sinif] ?? "#0A0A0B"};border-radius:5px;">&nbsp;</td></tr>
      </table>`;

    /*
     * ┌─ KARE KART — SİMETRİ İÇİN SABİT YÜKSEKLİK ⚠️ ────────────┐
     * │ `height` satır içinde: Outlook `min-height` tanımıyor.    │
     * │ İki kart yan yana aynı yükseklikte durmazsa ızgara        │
     * │ kayıyor; rapor dağınık görünüyordu.                        │
     * │                                                              │
     * │ Hücre dolgusu ve yazı ölçüleri İKİ KARTTA DA aynı —        │
     * │ simetriyi sağlayan şey bu, görsel değil.                   │
     * └──────────────────────────────────────────────────────────────┘
     */
    const kare = (
      /* Artık renk değil SINIF adı — bkz. TON */
      renk: string, deger: string, etiket: string, ikincil: string,
      /* Tek kalan kart satırı tek başına doldurur — bkz. `izgara` */
      tam = false,
    ) => `
      <td ${tam ? `colspan="2" width="100%"` : `width="50%"`} valign="top" class="kb-kare" style="padding:6px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="kb-code"
               style="background:${C.codeBg};border:1px solid ${C.border};border-radius:16px;">
          <tr><td height="132" valign="top" style="padding:18px 18px 16px;">
            ${nokta(renk)}
            <div class="kb-text" style="margin-top:18px;font-size:28px;font-weight:800;line-height:1.05;color:${C.text};font-variant-numeric:tabular-nums;letter-spacing:-.025em;">${esc(deger)}</div>
            <div class="kb-text" style="margin-top:7px;font-size:13.5px;font-weight:600;line-height:1.3;color:${C.text};">${esc(etiket)}</div>
            <div class="kb-muted" style="margin-top:3px;font-size:12px;line-height:1.35;color:${C.muted};">${esc(ikincil)}</div>
          </td></tr>
        </table>
      </td>`;

    /*
     * ⚠ KARELER İKİŞER İKİŞER SATIRA BÖLÜNÜYOR.
     * Hepsi tek `<tr>` içinde olsaydı Outlook'ta yan yana
     * dizilip taşardı; `<table>` ızgarası satır satır kurulur.
     * Tek kalan kare için boş bir hücre konuyor, yoksa son
     * kare satırın tamamına yayılıyor ve simetri bozuluyor.
     */
    const izgara = (kareler: string[]) => {
      const satirlar: string[] = [];
      for (let i = 0; i < kareler.length; i += 2) {
        /*
         * ⚠ TEK KALAN KART SATIRI DOLDURUYOR.
         * Önce boş bir hücre konuyordu; 3 ya da 7 günlük
         * raporda son kart solda asılı kalıyor, sağında
         * görünür bir boşluk oluyordu — rapor bozuk gibi
         * duruyordu. Şimdi son kart `colspan="2"` ile tam
         * genişlikte: kasıtlı bir vurgu gibi okunuyor.
         */
        if (!kareler[i + 1]) { satirlar.push(`<tr>${kareler[i]}</tr>`); break; }
        satirlar.push(`<tr>${kareler[i]}${kareler[i + 1]}</tr>`);
      }
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"
                     style="margin:0 -6px 16px;">${satirlar.join("")}</table>`;
    };

    const gunKareleri = gunler.map((g, i) =>
      kare(TON[i % TON.length]!, sayi(g.goruntulenme), String(g.etiket ?? ""),
        `${sayi(g.ziyaretci)} ziyaretçi · ${String(g.tarih ?? "")}`,
        /* Çift sayıda değilse SON kart tam genişlik */
        gunler.length % 2 === 1 && i === gunler.length - 1));

    const donemKareleri = [
      kare(TON[0]!, sayi(hafta.goruntulenme), "Son 7 gün",
        `${sayi(hafta.ziyaretci)} ziyaretçi`),
      kare(TON[1]!, sayi(ay.goruntulenme), "Son 30 gün",
        `${sayi(ay.ziyaretci)} ziyaretçi`),
    ];

    /* ── Bölüm başlığı — ince bir çizgi ve etiket ── */
    const bolum = (t: string) => `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:10px 0 8px;">
        <tr>
          <td valign="middle" style="padding-right:10px;white-space:nowrap;">
            <span class="kb-text" style="font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:${C.text};">${esc(t)}</span>
          </td>
          <td valign="middle" class="kb-cizgi" style="border-top:1px solid ${C.border};font-size:0;line-height:0;">&nbsp;</td>
        </tr>
      </table>`;

    /* ── En çok okunanlar — sıralama, ölçü değil: liste kalıyor ── */
    const topListe = (baslikMetni: string, liste: Top[]) => {
      if (!liste.length) return "";
      const satirlar = liste.map((t, i) => `
        <tr>
          <td valign="top" class="kb-cizgi" style="padding:11px 0;border-top:1px solid ${C.border};width:24px;">
            <span class="kb-muted" style="font-size:12.5px;font-weight:800;color:${C.muted};font-variant-numeric:tabular-nums;">${i + 1}</span>
          </td>
          <td class="kb-cizgi" style="padding:11px 10px;border-top:1px solid ${C.border};">
            <a href="${esc(kok)}/haber/${encodeURIComponent(String(t.slug ?? ""))}"
               class="kb-text"
               style="font-size:14px;font-weight:600;line-height:1.45;color:${C.text};text-decoration:none;">${esc(t.baslik ?? "")}</a>
          </td>
          <td align="right" valign="top" class="kb-cizgi" style="padding:11px 0;border-top:1px solid ${C.border};white-space:nowrap;">
            <span class="kb-muted" style="font-size:12.5px;font-weight:700;color:${C.muted};font-variant-numeric:tabular-nums;">${sayi(t.okuma)}</span>
          </td>
        </tr>`).join("");
      return bolum(baslikMetni) + `
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;border-collapse:collapse;">
          ${satirlar}
        </table>`;
    };

    const baslik = haftalik ? "Haftalık istatistik raporu" : "Günlük istatistik raporu";

    /*
     * ⚠ "PANELDE AÇ" DÜĞMESİ YOK.
     * Rapor okunmak için var, tıklanmak için değil; kırmızı bir
     * eylem düğmesi sayfanın tek vurgusunu sayılardan alıp
     * kendine çekiyordu. Panel adresi alt bilgide duruyor.
     */
    const govde =
      `<h1 class="kb-text" style="margin:0 0 4px;font-size:22px;font-weight:800;color:${C.text};letter-spacing:-.025em;">${esc(baslik)}</h1>` +
      `<p class="kb-muted" style="margin:0 0 20px;font-size:12.5px;color:${C.muted};">` +
        `${marka ? esc(marka) + " · " : ""}${esc(olusturuldu)}</p>` +
      (B.has("days") ? bolum("Son günler") + izgara(gunKareleri) : "") +
      (B.has("totals") ? bolum("Dönem toplamları") + izgara(donemKareleri) : "") +
      (B.has("today") ? topListe("Bugünün en çok okunanları", topBugun) : "") +
      (B.has("week") ? topListe("Son 7 günün en çok okunanları", topHafta) : "");

    /* ── Düz metin karşılığı ── */
    const metinSatir = (g: Gun) =>
      `  ${g.etiket} (${g.tarih}): ${sayi(g.goruntulenme)} görüntülenme, ${sayi(g.ziyaretci)} ziyaretçi`;
    const metinTop = (ad: string, l: Top[]) =>
      l.length
        ? `\n${ad}:\n` + l.map((t, i) =>
            `  ${i + 1}. ${t.baslik} (${sayi(t.okuma)}) — ${kok}/haber/${t.slug}`).join("\n")
        : "";

    const text =
      `${baslik} — ${marka} (${olusturuldu})\n\n` +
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
        "Bu raporu mail ayarlarındaki alıcı listesinde olduğun için aldın.", kok),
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

function doldur(metin: string, degerler: Payload): string {
  return metin.replace(/\{\{\s*([a-zA-Z_]+)\s*\}\}/g, (_, k: string) =>
    esc(deger(degerler, k.toLowerCase()) ?? ""));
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
    .replace(/\{\{\s*([a-zA-Z_]+)\s*\}\}/g, (_, k: string) =>
      String(deger(degerler, k.toLowerCase()) ?? ""))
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
      return `<p class="kb-govde" style="margin:0 0 14px;font-size:15px;line-height:1.65;color:${C.govde};">${
        blok.replace(/\n/g, "<br>")
      }</p>`;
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
      if (brand.signature_html) {
        govde += `<div style="margin-top:20px;font-size:14px;line-height:1.6;color:${C.muted};">${brand.signature_html}</div>`;
      }
      return {
        subject: konu,
        html: layoutMarka(konu, govde, brand, tpl.onizleme, tpl.locale),
        text: payload.body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
      };
    }
  }

  const site = brand.site_url ?? "";
  const marka = (brand.name ?? "").trim() || alanAdindanMarka(site);

  // `marka` ve `site` her şablonda kullanılabilsin
  const degerler: Payload = { ...payload, marka, site };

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
  const bloklar = govdeMetin.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const ilk = bloklar[0] ?? "";
  const baslikMi = bloklar.length > 1 && ilk.length <= 80 && !ilk.includes("\n") && !/^\d{4,8}$/.test(ilk);
  let govde = baslikMi
    ? `<h1 class="kb-text" style="margin:0 0 8px;font-size:22px;font-weight:700;color:${C.text};letter-spacing:-.022em;line-height:1.25;">${ilk}</h1>`
      + paragraflar(bloklar.slice(1).join("\n\n"))
    : paragraflar(govdeMetin);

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
      govde += button(hedef, doldur(tpl.buton, degerler));
    } else if (!KODLU_SABLON.has(tpl.anahtar ?? "")) {
      /*
       * Hoş geldin, bülten onayı gibi şablonlarda "siteye git"
       * anlamlı bir hedef; yükte adres olmasa da düğme kalıyor.
       */
      govde += button(site, doldur(tpl.buton, degerler));
    }
  }
  if (brand.signature_html) {
    govde += `<div style="margin-top:20px;font-size:14px;line-height:1.6;color:${C.muted};">${brand.signature_html}</div>`;
  }

  const html = layoutMarka(konu, govde, brand, tpl.onizleme, tpl.locale);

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
  locale?: string,
): string {
  const dil = dilKodu(locale);
  const marka = (brand.name ?? "").trim() || alanAdindanMarka(brand.site_url);
  /* 33: tek kabuk — logo yalnız sitede varsa; Altbilgi ayarı alt satıra eklenir (yerine geçmez) */
  return postaKabugu({
    title, body, dil, onizleme, footer: esc(metin(dil).hesapAltBilgi(marka)),
    marka, logo: brand.logo ?? null, altNot: brand.footer_note,
  });
}
