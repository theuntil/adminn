/**
 * PANELDEN YAZILAN POSTA (Mail › Yeni ileti)
 *
 * 33 · 38: ayrı tasarım yok — bütün postalar tek kabukta ve aynı bloklarla (index.ts › postaKabugu): logo (sitede
 * varsa; yoksa marka adı), ince koyu çizgi, başlık, gövde, alt bilgi. Panelden yazılan postada ek olarak: karşı
 * kurumun logosu bizimkinin yanında ("×"), postanın üst görseli başlığın altında (şeridin yerinde), metin
 * (paragraflar ya da HTML) ve imza.
 */
import { alanAdindanMarka } from "./marka.js";
import { baslikHtml, imzaHtml, paragrafHtml, postaKabugu, seritHtml, ustGorselHtml, type Ikon, type LogoAdresi, type Ton } from "./index.js";

function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function paragraflar(metin: string): string {
  return metin
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => paragrafHtml(esc(b).replace(/\n/g, "<br>"), false))
    .join("");
}

export interface MailGovde {
  subject: string;
  heading: string | null;
  body: string;
  isHtml: boolean;
  /** Karşı kurumun logosu — tam URL */
  partnerLogo: string | null;
  /** Kartın başındaki görsel — tam URL */
  heroImage: string | null;
  /** Bizim logomuz (sitede logo yoksa ya da ayarda kapalıysa null: marka adı yazılır) */
  logo: LogoAdresi | null;
  /** 39: önem şeridi (panelde ton seçildiyse); üst görsel varsa çizilmez (görsel postanın şeridi) */
  serit?: [Ikon, Ton] | null;
  brand: {
    name: string | null; site_url: string | null;
    footer_note: string | null; signature_html: string | null;
  };
}

export function mailHtml(g: MailGovde): string {
  const marka = (g.brand.name ?? "").trim() || alanAdindanMarka(g.brand.site_url);
  const govde = g.isHtml ? g.body : paragraflar(g.body);
  const baslik = g.heading && g.heading.trim() ? baslikHtml(g.heading.trim()) : "";
  const ust = g.heroImage
    ? ustGorselHtml(g.heroImage)
    : g.serit ? seritHtml(g.serit[0], g.serit[1], "tr", g.brand.site_url) : "";
  const imza = g.brand.signature_html ? imzaHtml(g.brand.signature_html) : "";
  const site = (g.brand.site_url ?? "").replace(/\/+$/, "");
  const siteSatiri = /^https?:\/\//i.test(site)
    ? `<a href="${esc(site)}" class="kb-muted" style="color:inherit;text-decoration:underline;">${esc(site.replace(/^https?:\/\//, ""))}</a>`
    : "";
  return postaKabugu({
    title: g.subject, body: baslik + ust + govde + imza, footer: siteSatiri, dil: "tr",
    ortak: g.partnerLogo, marka, logo: g.logo, altNot: g.brand.footer_note,
  });
}
