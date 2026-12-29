/**
 * Haber gövdesi ↔ editör belgesi (58). Editör (TipTap/ProseMirror) belgeyi JSON olarak verir; kayıt `articles.body`
 * blok dizisidir (lib/haber-govde.ts). İki yön de burada ve saf: sınanabilir, editörsüz çalışır.
 *
 * Düğümler: paragraph · heading(2|3) · alinti · bulletList/orderedList › listItem › paragraph · horizontalRule ·
 *           gorsel (metin içi görsel) · haberKarti · hardBreak · text · 73: video · ses · dosya.
 *           İşaretler: bold · italic · link.
 */
import type { JSONContent } from "@tiptap/core";
import {
  GOVDE_SINIR, baglantiDuzelt, baglantiGuvenli, bicimVar, gorselAnahtariGecerli, kimlikGecerli, liste, medyaAnahtariGecerli,
  mimeGecerli, parcalarMetni, parcalariSadelestir,
  type DosyaBlok, type GovdeBlok, type GorselBlok, type ListeOgesi, type Parca, type SesBlok, type VideoBlok,
} from "./haber-govde";

type Isaret = { type: string; attrs?: Record<string, unknown> };

function icerik(p: readonly Parca[] | undefined, metin: string): JSONContent[] {
  const kaynak: readonly Parca[] = p && p.length ? p : [{ t: metin }];
  const out: JSONContent[] = [];
  for (const x of kaynak) {
    const marks: Isaret[] = [];
    if (x.b) marks.push({ type: "bold" });
    if (x.i) marks.push({ type: "italic" });
    if (x.a) marks.push({ type: "link", attrs: { href: x.a } });
    x.t.split("\n").forEach((s, i) => {
      if (i > 0) out.push({ type: "hardBreak" });
      if (s) out.push(marks.length ? { type: "text", text: s, marks } : { type: "text", text: s });
    });
  }
  return out;
}

/** Bloklar → editör belgesi */
export function govdedenBelge(bloklar: readonly GovdeBlok[]): JSONContent {
  const content: JSONContent[] = [];
  for (const b of bloklar) {
    switch (b.type) {
      case "paragraph":
        content.push({ type: "paragraph", content: icerik(b.runs, b.text) });
        break;
      case "heading":
        content.push({ type: "heading", attrs: { level: b.level === 3 ? 3 : 2 }, content: [{ type: "text", text: b.text }] });
        break;
      case "quote":
        content.push({ type: "alinti", content: icerik(b.runs, b.text) });
        break;
      case "list":
        content.push({
          type: b.ordered ? "orderedList" : "bulletList",
          content: b.items.map((x) => ({ type: "listItem", content: [{ type: "paragraph", content: icerik(x.runs, x.text) }] })),
        });
        break;
      case "image":
        content.push({
          type: "gorsel",
          attrs: { id: b.id, key: b.key ?? null, kucuk: b.kucuk ?? null, w: b.w ?? null, h: b.h ?? null, alt: b.alt ?? "", caption: b.caption ?? "" },
        });
        break;
      case "article":
        content.push({ type: "haberKarti", attrs: { id: b.id } });
        break;
      case "divider":
        content.push({ type: "horizontalRule" });
        break;
      case "video":
        content.push({
          type: "video",
          attrs: { id: b.id, key: b.key ?? null, mime: b.mime ?? null, poster: b.poster ?? null, w: b.w ?? null, h: b.h ?? null, sure: b.sure ?? null, caption: b.caption ?? "" },
        });
        break;
      case "audio":
        content.push({ type: "ses", attrs: { id: b.id, key: b.key ?? null, mime: b.mime ?? null, ad: b.ad ?? null, sure: b.sure ?? null, caption: b.caption ?? "" } });
        break;
      case "file":
        content.push({ type: "dosya", attrs: { id: b.id, key: b.key ?? null, mime: b.mime ?? null, ad: b.ad ?? null, boyut: b.boyut ?? null, caption: b.caption ?? "" } });
        break;
    }
  }
  if (content.length === 0) content.push({ type: "paragraph" });
  return { type: "doc", content };
}

function parcalar(c: readonly JSONContent[] | undefined): Parca[] {
  const out: Parca[] = [];
  for (const n of c ?? []) {
    if (n.type === "text" && typeof n.text === "string" && n.text) {
      const p: Parca = { t: n.text };
      for (const m of (n.marks ?? []) as Isaret[]) {
        if (m.type === "bold") p.b = true;
        else if (m.type === "italic") p.i = true;
        else if (m.type === "link") {
          /* yapıştırılan "www.ornek.com" gibi adres de kayda güvenli biçimde gider (javascript:, data: atılır) */
          const h = typeof m.attrs?.href === "string" ? baglantiDuzelt(m.attrs.href) : null;
          if (h && baglantiGuvenli(h)) p.a = h;
        }
      }
      out.push(p);
    } else if (n.type === "hardBreak") {
      out.push({ t: "\n" });
    }
  }
  return kirp(parcalariSadelestir(out));
}

/** Baştaki ve sondaki boşluk/satır sonu atılır (parçalar korunur) */
function kirp(p: Parca[]): Parca[] {
  const out = p.map((x) => ({ ...x }));
  while (out.length && !out[0]!.t.replace(/^\s+/, "")) out.shift();
  if (out.length) out[0]!.t = out[0]!.t.replace(/^\s+/, "");
  while (out.length && !out[out.length - 1]!.t.replace(/\s+$/, "")) out.pop();
  if (out.length) out[out.length - 1]!.t = out[out.length - 1]!.t.replace(/\s+$/, "");
  return out.filter((x) => x.t.length > 0);
}

function metinli(c: readonly JSONContent[] | undefined): { text: string; runs?: Parca[] } | null {
  const p = parcalar(c);
  const text = parcalarMetni(p);
  if (!text.trim()) return null;
  return bicimVar(p) ? { text, runs: p } : { text };
}

const kisa = (v: unknown, sinir: number): string | undefined => {
  if (typeof v !== "string") return undefined;
  const t = v.replace(/\s+/g, " ").trim().slice(0, sinir);
  return t || undefined;
};

const olcu = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isFinite(v) && v > 0 && v < 100000 ? Math.round(v) : undefined;
const sureOku = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isFinite(v) && v > 0 && v < 1e7 ? Math.round(v * 100) / 100 : undefined;
const baytOku = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isFinite(v) && v > 0 && v < 1e11 ? Math.round(v) : undefined;

/** Editör belgesi → bloklar (yüklemesi süren görsel ve boş satırlar yazılmaz) */
export function belgedenGovde(doc: JSONContent | null | undefined): GovdeBlok[] {
  const out: GovdeBlok[] = [];
  for (const n of doc?.content ?? []) {
    switch (n.type) {
      case "paragraph": {
        const m = metinli(n.content);
        if (m) out.push({ type: "paragraph", ...m });
        break;
      }
      case "heading": {
        const t = parcalarMetni(parcalar(n.content)).replace(/\s+/g, " ").trim().slice(0, GOVDE_SINIR.baslik);
        if (t) out.push(n.attrs?.level === 3 ? { type: "heading", text: t, level: 3 } : { type: "heading", text: t });
        break;
      }
      case "alinti": {
        const m = metinli(n.content);
        if (m) out.push({ type: "quote", ...m });
        break;
      }
      case "bulletList":
      case "orderedList": {
        const items: ListeOgesi[] = [];
        for (const li of n.content ?? []) {
          const c = (li.content ?? []).flatMap((p, i) => (i > 0 ? [{ type: "hardBreak" }, ...(p.content ?? [])] : p.content ?? []));
          const m = metinli(c);
          if (m) items.push(m);
        }
        if (items.length) out.push(liste(items, n.type === "orderedList"));
        break;
      }
      case "horizontalRule":
        out.push({ type: "divider" });
        break;
      case "gorsel": {
        const a = n.attrs ?? {};
        if (!kimlikGecerli(a.id)) break;
        const g: GorselBlok = { type: "image", id: String(a.id).toLowerCase() };
        if (gorselAnahtariGecerli(a.key)) g.key = a.key;
        if (gorselAnahtariGecerli(a.kucuk)) g.kucuk = a.kucuk;
        const w = olcu(a.w), h = olcu(a.h);
        if (w && h) { g.w = w; g.h = h; }
        const alt = kisa(a.alt, GOVDE_SINIR.alt), cap = kisa(a.caption, GOVDE_SINIR.altyazi);
        if (alt) g.alt = alt;
        if (cap) g.caption = cap;
        out.push(g);
        break;
      }
      case "haberKarti": {
        const id = n.attrs?.id;
        if (kimlikGecerli(id)) out.push({ type: "article", id: id.toLowerCase() });
        break;
      }
      /* 73: video, ses, dosya — yüklemesi süren (kimliksiz) yazılmaz; sunucu satırdan yeniden yazar */
      case "video": {
        const a = n.attrs ?? {};
        if (!kimlikGecerli(a.id)) break;
        const v: VideoBlok = { type: "video", id: String(a.id).toLowerCase() };
        if (medyaAnahtariGecerli(a.key)) v.key = a.key;
        if (mimeGecerli(a.mime)) v.mime = a.mime;
        if (medyaAnahtariGecerli(a.poster)) v.poster = a.poster;
        const w = olcu(a.w), h = olcu(a.h);
        if (w && h) { v.w = w; v.h = h; }
        const s = sureOku(a.sure);
        if (s) v.sure = s;
        const cap = kisa(a.caption, GOVDE_SINIR.altyazi);
        if (cap) v.caption = cap;
        out.push(v);
        break;
      }
      case "ses": {
        const a = n.attrs ?? {};
        if (!kimlikGecerli(a.id)) break;
        const x: SesBlok = { type: "audio", id: String(a.id).toLowerCase() };
        if (medyaAnahtariGecerli(a.key)) x.key = a.key;
        if (mimeGecerli(a.mime)) x.mime = a.mime;
        const ad = kisa(a.ad, GOVDE_SINIR.dosyaAdi);
        if (ad) x.ad = ad;
        const s = sureOku(a.sure);
        if (s) x.sure = s;
        const cap = kisa(a.caption, GOVDE_SINIR.altyazi);
        if (cap) x.caption = cap;
        out.push(x);
        break;
      }
      case "dosya": {
        const a = n.attrs ?? {};
        if (!kimlikGecerli(a.id)) break;
        const f: DosyaBlok = { type: "file", id: String(a.id).toLowerCase() };
        if (medyaAnahtariGecerli(a.key)) f.key = a.key;
        if (mimeGecerli(a.mime)) f.mime = a.mime;
        const ad = kisa(a.ad, GOVDE_SINIR.dosyaAdi);
        if (ad) f.ad = ad;
        const b = baytOku(a.boyut);
        if (b) f.boyut = b;
        const cap = kisa(a.caption, GOVDE_SINIR.altyazi);
        if (cap) f.caption = cap;
        out.push(f);
        break;
      }
      default:
        break;
    }
  }
  return out;
}

/** Bloğun editörden geçmiş (kayıtta gidecek) hâli: formun ilk hâli bununla kurulur, "değişti mi" yanılmaz */
export function govdeNormal(bloklar: readonly GovdeBlok[]): GovdeBlok[] {
  return belgedenGovde(govdedenBelge(bloklar));
}
