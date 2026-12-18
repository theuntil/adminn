/**
 * E-POSTA HTML TEMİZLEYİCİ (YAMA 306) — web postasında okunan iletiler.
 *
 * İzin listesi yaklaşımı: bilinen biçim etiketleri ve öznitelikleri kalır,
 * gerisi atılır. Çıktı panelde ayrıca SANDBOX'LI bir iframe'de (betik yok,
 * ayrı köken) ve sıkı CSP ile gösterilir; bu temizleyici ikinci savunma.
 *
 *   • script, iframe, object, embed, form öğeleri, svg, math, meta, link,
 *     base, title … İÇERİKLERİYLE atılır; bilinmeyen etiket açılır (yalnız
 *     metni kalır).
 *   • on* öznitelikleri, javascript:/vbscript:/data: bağlantıları atılır;
 *     bağlantılar yeni sekmede, noopener noreferrer nofollow açılır.
 *   • Uzak görseller (http/https) YÜKLENMEZ: src → data-kb-src (izleme
 *     pikseli okunduğunu bildirmesin). Kişi "Görselleri göster" derse panel
 *     src'ye çevirir. CSS url(...) her durumda atılır.
 *   • cid: görselleri çağıranın verdiği haritadan (data:image/…) gelir.
 *   • <style> içeriği kalır ama @import, url(), expression, behavior,
 *     -moz-binding ve "<" atılır.
 */
import { Parser } from "htmlparser2";

const ICERIGIYLE_AT = new Set([
  "script", "iframe", "frame", "frameset", "object", "embed", "applet", "noscript", "noembed", "noframes",
  "svg", "math", "template", "title", "meta", "link", "base", "audio", "video", "source", "track", "canvas",
  "map", "dialog", "portal", "input", "button", "select", "textarea", "option", "optgroup", "datalist",
  "output", "progress", "meter", "xml", "param", "picture", "slot",
]);

const IZINLI = new Set([
  "a", "abbr", "address", "article", "aside", "b", "bdi", "bdo", "big", "blockquote", "br", "caption", "center",
  "cite", "code", "col", "colgroup", "dd", "del", "details", "dfn", "div", "dl", "dt", "em", "figcaption",
  "figure", "font", "footer", "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr", "i", "img", "ins", "kbd",
  "li", "main", "mark", "nav", "ol", "p", "pre", "q", "s", "samp", "section", "small", "span", "strike",
  "strong", "sub", "summary", "sup", "table", "tbody", "td", "tfoot", "th", "thead", "time", "tr", "tt", "u",
  "ul", "var", "wbr", "label", "legend", "fieldset",
]);

const BOS = new Set(["br", "hr", "img", "wbr", "col"]);

const GENEL_OZ = new Set([
  "align", "alt", "bgcolor", "border", "cellpadding", "cellspacing", "class", "color", "colspan", "dir", "face",
  "height", "hspace", "id", "lang", "rowspan", "size", "style", "title", "valign", "vspace", "width", "nowrap",
  "headers", "scope", "abbr", "span", "start", "reversed", "datetime", "summary", "role",
]);

/** Uzak kaynak (görsel) adresi: yalnız http/https; denetim karakteri yok */
function uzakAdres(v: string): string | null {
  const t = v.trim();
  if (t.length > 2048 || /[\u0000-\u001f\u007f\s<>"'`\\]/.test(t)) return null;
  if (t.startsWith("//")) return `https:${t}`;
  return /^https?:\/\/[^/]+/i.test(t) ? t : null;
}

const VERI_GORSEL = /^data:image\/(png|jpeg|jpg|gif|webp);base64,[A-Za-z0-9+/=\s]+$/i;

function baglanti(v: string): string | null {
  const t = v.trim().replace(/[\u0000-\u001f\u007f]/g, "");
  if (!t || t.length > 4096) return null;
  if (t.startsWith("#")) return /^#[A-Za-z0-9_.:-]{0,200}$/.test(t) ? t : null;
  const k = t.toLowerCase();
  if (k.startsWith("http://") || k.startsWith("https://") || k.startsWith("mailto:") || k.startsWith("tel:")) {
    return /[<>"'`\s\\]/.test(t) ? t.replace(/[<>"'`\s\\]/g, encodeURIComponent) : t;
  }
  return null;
}

/** Biçim metni (style özniteliği ya da <style> içeriği): tehlikeli yapılar atılır */
export function stilTemizle(css: string, blok = false): string {
  let s = css.replace(/[\u0000-\u0008\u000b\u000e-\u001f\u007f]/g, "");
  /* kaçışlı yazımlar (\75 rl( gibi) çözülmeden önce düz yazıma indirilir ki süzgeç atlanmasın */
  s = s.replace(/\\([0-9a-f]{1,6})\s?/gi, (_m, h: string) => {
    const n = parseInt(h, 16);
    return n > 0 && n < 0x110000 && n !== 0x3c ? String.fromCodePoint(n) : "";
  }).replace(/\\(.)/g, "$1");
  s = s.replace(/\/\*[\s\S]*?\*\//g, "");
  s = s.replace(/@import[^;]*;?/gi, "")
    .replace(/url\s*\([^)]*\)?/gi, "none")
    .replace(/expression\s*\(/gi, "(")
    .replace(/(?:-moz-binding|behavior)\s*:[^;}]*/gi, "")
    .replace(/(?:javascript|vbscript)\s*:/gi, "")
    .replace(/image-set\s*\(/gi, "(");
  s = s.replace(/[<>]/g, "");
  if (!blok) s = s.replace(/[{}]/g, "");
  return s.slice(0, blok ? 200_000 : 4_000).trim();
}

const kac = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface TemizlemeSonucu {
  html: string;
  /** Yüklenmeyen uzak görsel var mı ("Görselleri göster" düğmesi için) */
  uzakGorsel: boolean;
  /** Atılan tehlikeli öğe/öznitelik sayısı (günlük için; içerik değil) */
  atilan: number;
}

export interface TemizlemeSecenek {
  /** cid → data:image/… (çağıran doğrular ve sınırlar) */
  cid?: Map<string, string>;
  enFazla?: number;
}

export function htmlTemizle(girdi: string, s: TemizlemeSecenek = {}): TemizlemeSonucu {
  const enFazla = s.enFazla ?? 2_000_000;
  const parcalar: string[] = [];
  let uzunluk = 0;
  let uzakGorsel = false;
  let atilan = 0;
  let atlaDerinlik = 0;
  let stilIcinde = false;
  let stilMetni = "";
  const yigin: string[] = [];
  let doldu = false;

  const yaz = (t: string) => {
    if (doldu) return;
    if (uzunluk + t.length > enFazla) { doldu = true; return; }
    parcalar.push(t); uzunluk += t.length;
  };

  const parser = new Parser({
    onopentag(ad, oz) {
      if (atlaDerinlik > 0) { if (!BOS.has(ad)) atlaDerinlik++; return; }
      if (ad === "style") { stilIcinde = true; stilMetni = ""; return; }
      if (ICERIGIYLE_AT.has(ad)) { atilan++; if (!BOS.has(ad)) atlaDerinlik = 1; return; }
      if (!IZINLI.has(ad)) { if (!["html", "head", "body", "form", "o:p"].includes(ad)) atilan++; return; }
      const cikti: string[] = [];
      for (const [ham, deger] of Object.entries(oz)) {
        const k = ham.toLowerCase();
        if (k.startsWith("on") || k.startsWith("xmlns") || k.includes(":")) { atilan++; continue; }
        if (k === "href" && ad === "a") {
          const b = baglanti(deger);
          if (!b) { atilan++; continue; }
          cikti.push(`href="${kac(b)}"`);
          if (!b.startsWith("#")) cikti.push('target="_blank"', 'rel="noopener noreferrer nofollow"');
          continue;
        }
        if (k === "name" && ad === "a") { if (/^[A-Za-z0-9_.:-]{1,100}$/.test(deger)) cikti.push(`name="${kac(deger)}"`); continue; }
        if (k === "src" && ad === "img") {
          const v = deger.trim();
          if (/^cid:/i.test(v)) {
            const d = s.cid?.get(v.slice(4).replace(/^<|>$/g, "").trim());
            if (d) cikti.push(`src="${kac(d)}"`); else cikti.push('data-kb-eksik="1"');
            continue;
          }
          if (VERI_GORSEL.test(v) && v.length <= 2_800_000) { cikti.push(`src="${kac(v.replace(/\s+/g, ""))}"`); continue; }
          const u = uzakAdres(v);
          if (u) { uzakGorsel = true; cikti.push(`data-kb-src="${kac(u)}"`); } else atilan++;
          continue;
        }
        if (k === "background") {
          const u = uzakAdres(deger);
          if (u) uzakGorsel = true;
          continue;
        }
        if (k === "style") {
          const st = stilTemizle(deger);
          if (st) cikti.push(`style="${kac(st)}"`);
          continue;
        }
        if (k === "type" && (ad === "ol" || ad === "ul" || ad === "li")) {
          if (/^(1|a|A|i|I|disc|circle|square)$/.test(deger)) cikti.push(`type="${kac(deger)}"`);
          continue;
        }
        if (GENEL_OZ.has(k)) {
          const v = deger.replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, 500);
          if (k === "id" && !/^[A-Za-z0-9_.:-]{1,100}$/.test(v)) continue;
          if ((k === "class" || k === "role") && !/^[A-Za-z0-9_ -]{0,300}$/.test(v)) continue;
          cikti.push(`${k}="${kac(v)}"`);
        }
      }
      yaz(`<${ad}${cikti.length ? " " + cikti.join(" ") : ""}>`);
      if (!BOS.has(ad)) yigin.push(ad);
    },
    ontext(t) {
      if (atlaDerinlik > 0) return;
      if (stilIcinde) { stilMetni += t; return; }
      yaz(kac(t));
    },
    onclosetag(ad) {
      if (atlaDerinlik > 0) { if (!BOS.has(ad)) atlaDerinlik--; return; }
      if (ad === "style" && stilIcinde) {
        stilIcinde = false;
        const st = stilTemizle(stilMetni, true);
        if (st) yaz(`<style>${st}</style>`);
        stilMetni = "";
        return;
      }
      if (BOS.has(ad)) return;
      const i = yigin.lastIndexOf(ad);
      if (i < 0) return;
      while (yigin.length > i) yaz(`</${yigin.pop()}>`);
    },
  }, { decodeEntities: true, lowerCaseTags: true, lowerCaseAttributeNames: true, recognizeSelfClosing: true });

  parser.write(girdi.length > 5_000_000 ? girdi.slice(0, 5_000_000) : girdi);
  parser.end();
  while (yigin.length) yaz(`</${yigin.pop()}>`);
  return { html: parcalar.join(""), uzakGorsel, atilan };
}
