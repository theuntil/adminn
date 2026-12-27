/**
 * Kuyruktaki işin postaya çizimi (yama 281: kuzeybati-mail'in tek çizim
 * yolu buraya taşındı, panelden yazılan posta da panelin tasarımıyla).
 *
 * Sıra:
 *   1. `raw` (panelden elle yazılan): başlık, karşı kurum logosu, üst görsel (elle.ts).
 *   2. Panelde düzenlenmiş veritabanı şablonu (mail_sablon_getir) + marka.
 *   3. Koddaki şablon.
 * 33: üçü de tek kabukta (index.ts › postaKabugu). Logo yalnız sitede logo varsa ve Ayarlar › E-posta › Logo
 * açıksa; yoksa marka adı. Ayarlar › E-posta › Altbilgi her postanın altına eklenir.
 */
import type { CalismaAyari, KuyrukIsi, MailDb } from "../db.js";
import { mailHtml } from "./elle.js";
import { elleSeridi, knownTemplates, logoAdresi, render, renderDb, type Brand, type DbTemplate, type LogoAdresi } from "./index.js";
import { env } from "./ortam.js";
import { dilKaydiTazele, dilKodu } from "./metinler.js";

export const BILINEN_SABLONLAR: readonly string[] = knownTemplates;

export interface Cizilmis {
  konu: string;
  html: string;
  metin: string;
}

export interface LogoBilgisi {
  koyu: string | null;
  acik: string | null;
}

/** Postadaki logo: sitenin logo anahtarları + Ayarlar › E-posta › Logo (kapalıysa ya da sitede logo yoksa null) */
export function postaLogosu(c: CalismaAyari, logo: LogoBilgisi | null): LogoAdresi | null {
  const site = (c.brand?.site_url ?? env.siteUrl ?? "").replace(/\/+$/, "");
  return logoAdresi(site, logo, c.brand?.logo_goster !== false);
}

export function markaKur(c: CalismaAyari, logo: LogoBilgisi | null = null): Brand {
  return {
    name: c.brand?.name ?? null,
    logo_url: c.brand?.logo_url ?? null,
    site_url: c.brand?.site_url ?? env.siteUrl,
    footer_note: c.brand?.footer_note ?? null,
    signature_html: c.brand?.signature_html ?? null,
    logo: postaLogosu(c, logo),
  };
}

/** R2 anahtarını tam adrese çevir (zaten tamsa olduğu gibi) */
export function tamAdres(k: unknown): string | null {
  if (typeof k !== "string" || !k.trim()) return null;
  if (/^https:\/\//.test(k)) return k;
  if (/^http:\/\//.test(k)) return null;
  const cdn = env.cdnBase;
  return cdn ? `${cdn}/${k.replace(/^\/+/, "")}` : null;
}

function elleYazilan(is: KuyrukIsi, c: CalismaAyari, logo: LogoBilgisi | null): Cizilmis | null {
  const p = is.payload ?? {};
  if (typeof p.body !== "string" || !p.body.trim()) return null;
  const konu = typeof p.subject === "string" && p.subject.trim() ? p.subject : "(konusuz)";
  const htmlMi = p.is_html === true;
  const html = mailHtml({
    subject: konu,
    heading: typeof p.heading === "string" ? p.heading : null,
    body: p.body,
    isHtml: htmlMi,
    partnerLogo: tamAdres(p.partner_logo),
    heroImage: tamAdres(c.brand?.hero_image_key),
    logo: postaLogosu(c, logo),
    serit: elleSeridi(p),
    brand: {
      name: c.brand?.name ?? null, site_url: c.brand?.site_url ?? env.siteUrl ?? null,
      footer_note: c.brand?.footer_note ?? null, signature_html: c.brand?.signature_html ?? null,
    },
  });
  const metin = htmlMi ? p.body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : p.body;
  return { konu, html, metin };
}

/**
 * 38: panelin "Bana deneme gönder"i (admin_mail_template_deneme) düzenleyicideki metni yükte taşır; posta veritabanındaki
 * kayıtlı satırla değil o metinle, aynı kabukta çizilir. Yalnız veritabanı işlevi yazar (kuyruk servis rolüne açık).
 */
function denemeSablonu(payload: Record<string, unknown>): Record<string, unknown> | null {
  const d = payload._deneme_sablon;
  if (!d || typeof d !== "object" || Array.isArray(d)) return null;
  const x = d as Record<string, unknown>;
  if (typeof x.konu !== "string" || !x.konu.trim() || typeof x.govde !== "string" || !x.govde.trim()) return null;
  return { konu: x.konu, govde: x.govde, buton: typeof x.buton === "string" && x.buton.trim() ? x.buton : null, onizleme: null };
}

export async function ciz(db: MailDb, is: KuyrukIsi, c: CalismaAyari, logo: LogoBilgisi | null): Promise<Cizilmis | null> {
  if (is.template === "raw") {
    const e = elleYazilan(is, c, logo);
    if (e) return e;
  }
  const brand = markaKur(c, logo);
  /* yama 314: sitenin dilleri veritabanında — kayıt dakikada bir tazelenir; kuyruktaki dil
     sitede yoksa (silinmiş dil) varsayılan dil */
  await dilKaydiTazele(() => db.dilKaydi());
  const dil = dilKodu(is.locale);
  const { _deneme_sablon: _, ...payload } = (is.payload ?? {}) as Record<string, unknown>;
  const deneme = denemeSablonu((is.payload ?? {}) as Record<string, unknown>);
  let tpl: Record<string, unknown> | null = deneme;
  if (!tpl) {
    try {
      tpl = await db.sablonGetir(is.template, dil);
    } catch {
      tpl = null;   /* şablon okunamadı: koddaki yedek */
    }
  }
  const r = tpl
    ? renderDb({ ...(tpl as unknown as DbTemplate), anahtar: is.template, locale: (tpl.locale as string | undefined) ?? dil },
               payload, brand)
    : render(is.template, payload, brand.site_url ?? env.siteUrl, dil, brand.name, { logo: brand.logo, altNot: brand.footer_note });
  if (!r) return null;
  /* deneme postası konusunda belli (gelen kutusunda gerçek postayla karışmasın) */
  const konu = payload._deneme === true && !r.subject.startsWith("[Deneme]") ? `[Deneme] ${r.subject}` : r.subject;
  return { konu, html: r.html, metin: r.text };
}
