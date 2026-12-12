/**
 * Kuyruktaki işin postaya çizimi (yama 281: kuzeybati-mail'in tek çizim
 * yolu buraya taşındı, panelden yazılan posta da panelin tasarımıyla).
 *
 * Sıra:
 *   1. `raw` (panelden elle yazılan): panelin posta tasarımı (elle.ts) —
 *      başlık, karşı kurum logosu, üst görsel, bizim logomuz. Önceden panel
 *      bunu kendisi gönderiyordu; görünüm aynı kalsın.
 *   2. Panelde düzenlenmiş veritabanı şablonu (mail_sablon_getir) + marka.
 *   3. Koddaki şablon.
 */
import type { CalismaAyari, KuyrukIsi, MailDb } from "../db.js";
import { mailHtml } from "./elle.js";
import { knownTemplates, render, renderDb, type Brand, type DbTemplate } from "./index.js";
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

export function markaKur(c: CalismaAyari): Brand {
  return {
    name: c.brand?.name ?? null,
    logo_url: c.brand?.logo_url ?? null,
    site_url: c.brand?.site_url ?? env.siteUrl,
    footer_note: c.brand?.footer_note ?? null,
    signature_html: c.brand?.signature_html ?? null,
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
  const site = (c.brand?.site_url ?? env.siteUrl ?? "").replace(/\/+$/, "");
  const logoKey = logo?.koyu ?? logo?.acik ?? null;
  const logoPng = site && logoKey ? `${site}/api/marka-logo${logo?.koyu ? "?tema=dark" : ""}` : null;
  const html = mailHtml({
    subject: konu,
    heading: typeof p.heading === "string" ? p.heading : null,
    body: p.body,
    isHtml: htmlMi,
    partnerLogo: tamAdres(p.partner_logo),
    heroImage: tamAdres(c.brand?.hero_image_key),
    ourLogo: logoPng ?? tamAdres(logoKey) ?? tamAdres(c.brand?.logo_url),
    brand: {
      name: c.brand?.name ?? null, site_url: c.brand?.site_url ?? null,
      footer_note: c.brand?.footer_note ?? null, signature_html: c.brand?.signature_html ?? null,
    },
  });
  const metin = htmlMi ? p.body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : p.body;
  return { konu, html, metin };
}

export async function ciz(db: MailDb, is: KuyrukIsi, c: CalismaAyari, logo: LogoBilgisi | null): Promise<Cizilmis | null> {
  if (is.template === "raw") {
    const e = elleYazilan(is, c, logo);
    if (e) return e;
  }
  const brand = markaKur(c);
  /* yama 314: sitenin dilleri veritabanında — kayıt dakikada bir tazelenir; kuyruktaki dil
     sitede yoksa (silinmiş dil) varsayılan dil */
  await dilKaydiTazele(() => db.dilKaydi());
  const dil = dilKodu(is.locale);
  let tpl: Record<string, unknown> | null = null;
  try {
    tpl = await db.sablonGetir(is.template, dil);
  } catch {
    tpl = null;   /* şablon okunamadı: koddaki yedek */
  }
  const payload = (is.payload ?? {}) as Record<string, unknown>;
  const r = tpl
    ? renderDb({ ...(tpl as unknown as DbTemplate), anahtar: is.template, locale: (tpl.locale as string | undefined) ?? dil },
               payload, brand)
    : render(is.template, payload, brand.site_url ?? env.siteUrl, dil, brand.name);
  return r ? { konu: r.subject, html: r.html, metin: r.text } : null;
}
