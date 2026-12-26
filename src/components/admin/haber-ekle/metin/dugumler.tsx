"use client";
/**
 * Haber metni editörünün özel düğümleri (58): alıntı (satır içi içerikli tek blok), metin içi görsel ve haber kartı.
 * Görsel ve kart birer atom: seçilir, sürüklenir, Sil ile kalkar. Görünümleri React'te (NodeView).
 */
import React from "react";
import { Node, mergeAttributes, textblockTypeInputRule } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type ReactNodeViewProps } from "@tiptap/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, TextIcon } from "@hugeicons/core-free-icons";
import { GOVDE_SINIR, gorselAnahtariGecerli, kimlikGecerli } from "@/lib/haber-govde";
import { kapakAdres, type MedyaSatiri } from "@/lib/medya-adres";

/* ── alıntı: paragraf gibi, <blockquote> olarak ── */
export const Alinti = Node.create({
  name: "alinti",
  group: "block",
  content: "inline*",
  defining: true,
  parseHTML() {
    return [
      /* yapıştırılan <blockquote><p>…</p></blockquote>: her paragraf bir alıntı */
      { tag: "blockquote p", priority: 60 },
      { tag: "blockquote", getAttrs: (el) => (el instanceof HTMLElement && el.querySelector("p, div, li") ? false : null) },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ["blockquote", mergeAttributes(HTMLAttributes, { class: "kb-me-alinti" }), 0];
  },
  addKeyboardShortcuts() {
    return { "Mod-Shift-b": () => this.editor.commands.toggleNode(this.name, "paragraph") };
  },
  addInputRules() {
    return [textblockTypeInputRule({ find: /^\s*>\s$/, type: this.type })];
  },
});

/* ══════════════════════════ GÖRSEL ══════════════════════════ */

export type GorselOzellik = {
  id: string | null; key: string | null; kucuk: string | null; w: number | null; h: number | null;
  alt: string; caption: string; yukleme: string | null; yerel: string | null;
};

export interface GorselSecenek {
  cdn: () => string;
  /** yüklemesi süren geçici kimlikler */
  suren: Set<string>;
  /** biten yüklemeler (geçici kimlik → gerçek özellikler): "yinele" yer tutucuyu geri getirirse tamamlanır */
  biten: Map<string, Partial<GorselOzellik>>;
}

const metin = (v: unknown): string => (typeof v === "string" ? v : "");
const sayi = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null);

export function gorselOzellik(a: Record<string, unknown>): GorselOzellik {
  return {
    id: kimlikGecerli(a.id) ? a.id : null,
    key: gorselAnahtariGecerli(a.key) ? a.key : null,
    kucuk: gorselAnahtariGecerli(a.kucuk) ? a.kucuk : null,
    w: sayi(a.w), h: sayi(a.h),
    alt: metin(a.alt), caption: metin(a.caption),
    yukleme: typeof a.yukleme === "string" ? a.yukleme : null,
    yerel: typeof a.yerel === "string" && a.yerel.startsWith("blob:") ? a.yerel : null,
  };
}

function GorselGorunum({ node, updateAttributes, deleteNode, selected, extension }: ReactNodeViewProps) {
  const s = extension.options as GorselSecenek;
  const a = gorselOzellik(node.attrs as Record<string, unknown>);
  const [altAcik, setAltAcik] = React.useState(false);
  /* yinele: yükleme bitmişken yer tutucu geri geldiyse gerçek görsele dön */
  React.useEffect(() => {
    if (a.id || !a.yukleme) return;
    const t = s.biten.get(a.yukleme);
    if (t) updateAttributes({ ...t, yukleme: null, yerel: null });
  }, [a.id, a.yukleme, s.biten, updateAttributes]);
  const kok = s.cdn();
  const adres = a.key && kok ? `${kok}/${a.kucuk ?? a.key}` : a.yerel;
  const suruyor = !a.id && !!a.yukleme && s.suren.has(a.yukleme);
  const yarim = !a.id && !suruyor;
  const oran = a.w && a.h ? `${a.w} / ${a.h}` : undefined;
  return (
    <NodeViewWrapper as="figure" className={`kb-me-gorsel${selected ? " secili" : ""}`} data-drag-handle="">
      <div className="kb-me-gorsel-kutu" contentEditable={false} style={oran ? { aspectRatio: oran } : undefined}>
        {adres ? <img src={adres} alt={a.alt || a.caption || ""} draggable={false} /> : <div className="kb-me-gorsel-bos" />}
        {suruyor ? (
          <div className="kb-me-gorsel-durum" role="status"><span className="kb-me-donen" aria-hidden />Yükleniyor…</div>
        ) : null}
        {yarim ? (
          <div className="kb-me-gorsel-durum hata" role="alert">Yükleme tamamlanmadı · kaldırıp yeniden ekle</div>
        ) : null}
        <div className="kb-me-gorsel-arac">
          {a.id ? (
            <button type="button" className={altAcik || a.alt ? "acik" : ""} onClick={() => setAltAcik((x) => !x)}
              aria-pressed={altAcik} aria-label="Görme engelliler için açıklama" title="Görme engelliler için açıklama">
              <HugeiconsIcon icon={TextIcon} size={17} strokeWidth={1.9} aria-hidden />
              <span>Açıklama</span>
            </button>
          ) : null}
          <button type="button" onClick={() => deleteNode()} aria-label="Görseli kaldır" title="Görseli kaldır">
            <HugeiconsIcon icon={Delete02Icon} size={17} strokeWidth={1.9} aria-hidden />
          </button>
        </div>
      </div>
      {a.id ? (
        <div className="kb-me-gorsel-alt" contentEditable={false}>
          <input className="kb-me-altyazi" value={a.caption} maxLength={GOVDE_SINIR.altyazi} placeholder="Altyazı ekle (isteğe bağlı)"
            aria-label="Görsel altyazısı" onChange={(e) => updateAttributes({ caption: e.target.value })} />
          {altAcik || a.alt ? (
            <input className="kb-me-aciklama" value={a.alt} maxLength={GOVDE_SINIR.alt}
              placeholder="Görselde ne var? Görme engelli okur için kısa açıklama" aria-label="Görsel açıklaması (alternatif metin)"
              onChange={(e) => updateAttributes({ alt: e.target.value })} autoFocus={altAcik && !a.alt} />
          ) : null}
        </div>
      ) : null}
    </NodeViewWrapper>
  );
}

export const Gorsel = Node.create<GorselSecenek>({
  name: "gorsel",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,
  isolating: true,
  addOptions() {
    return { cdn: () => "", suren: new Set<string>(), biten: new Map<string, Partial<GorselOzellik>>() };
  },
  addAttributes() {
    const veri = (ad: string, sayisal = false) => ({
      default: null,
      parseHTML: (el: HTMLElement) => {
        const v = el.getAttribute(`data-${ad}`);
        if (v == null || v === "") return null;
        return sayisal ? Number(v) || null : v;
      },
      renderHTML: (o: Record<string, unknown>) => (o[ad] == null ? {} : { [`data-${ad}`]: String(o[ad]) }),
    });
    return {
      id: {
        default: null,
        parseHTML: (el: HTMLElement) => el.getAttribute("data-kb-gorsel") || null,
        renderHTML: (o: Record<string, unknown>) => ({ "data-kb-gorsel": String(o.id ?? "") }),
      },
      key: veri("key"), kucuk: veri("kucuk"), w: veri("w", true), h: veri("h", true),
      alt: { ...veri("alt"), default: "" }, caption: { ...veri("caption"), default: "" },
      /* geçici: panoya yazılmaz */
      yukleme: { default: null, rendered: false, parseHTML: () => null },
      yerel: { default: null, rendered: false, parseHTML: () => null },
    };
  },
  parseHTML() {
    return [{ tag: "figure[data-kb-gorsel]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["figure", mergeAttributes(HTMLAttributes, { class: "kb-me-gorsel" })];
  },
  addNodeView() {
    return ReactNodeViewRenderer(GorselGorunum);
  },
});

/* ══════════════════════════ HABER KARTI ══════════════════════════ */

export type KartBilgi = {
  id: string; slug: string | null; title: string | null; yayinda: boolean; kategori: string | null;
  published_at: string | null; kapak: string | null;
};

/** admin_haber_karti_ara / admin_haber_kartlari satırı → kart bilgisi */
export function kartBilgisi(x: Record<string, unknown>, cdn: string): KartBilgi | null {
  if (typeof x.id !== "string") return null;
  const kapakNesne = x.kapak && typeof x.kapak === "object" ? (x.kapak as MedyaSatiri) : null;
  const kapak = (kapakNesne ? kapakAdres(cdn, kapakNesne, "thumb") : "") || (typeof x.cover_url === "string" && /^https:\/\//.test(x.cover_url) ? x.cover_url : "");
  return {
    id: x.id, slug: typeof x.slug === "string" ? x.slug : null, title: typeof x.title === "string" ? x.title : null,
    yayinda: x.yayinda === true, kategori: typeof x.kategori === "string" ? x.kategori : null,
    published_at: typeof x.published_at === "string" ? x.published_at : null, kapak: kapak || null,
  };
}

/** Kart önizlemeleri: kimlik → bilgi (null: bulunamadı); yoksa toplu istenir */
export interface KartDeposu {
  al: (id: string) => KartBilgi | null | undefined;
  iste: (id: string) => void;
  abone: (fn: () => void) => () => void;
}

export interface KartSecenek {
  depo: KartDeposu | null;
}

function zamanYaz(v: string | null): string {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

export function KartOnizleme({ k, kaldir }: { k: KartBilgi; kaldir?: () => void }) {
  return (
    <span className="kb-me-kart-ic">
      <span className="kb-me-kart-gorsel" aria-hidden>{k.kapak ? <img src={k.kapak} alt="" draggable={false} /> : null}</span>
      <span className="kb-me-kart-metin">
        <span className="kb-me-kart-ust">
          {k.kategori ? <b>{k.kategori}</b> : null}
          {k.published_at ? <span>{zamanYaz(k.published_at)}</span> : null}
        </span>
        <span className="kb-me-kart-baslik">{k.title ?? "Yayında olmayan haber"}</span>
        {!k.yayinda ? <span className="kb-me-kart-uyari">Yayında değil: sitede kart görünmez</span> : null}
      </span>
      {kaldir ? (
        <button type="button" className="kb-me-kart-sil" onClick={kaldir} aria-label="Haber kartını kaldır" title="Haber kartını kaldır">
          <HugeiconsIcon icon={Delete02Icon} size={17} strokeWidth={1.9} aria-hidden />
        </button>
      ) : null}
    </span>
  );
}

function KartGorunum({ node, deleteNode, selected, extension }: ReactNodeViewProps) {
  const depo = (extension.options as KartSecenek).depo;
  const id = kimlikGecerli(node.attrs.id) ? (node.attrs.id as string) : "";
  const abone = React.useCallback((fn: () => void) => (depo ? depo.abone(fn) : () => undefined), [depo]);
  const k = React.useSyncExternalStore(abone, () => (depo && id ? depo.al(id) : null), () => undefined);
  React.useEffect(() => {
    if (depo && id && k === undefined) depo.iste(id);
  }, [depo, id, k]);
  return (
    <NodeViewWrapper className={`kb-me-kart${selected ? " secili" : ""}`} data-drag-handle="">
      <div contentEditable={false} className="kb-me-kart-kutu">
        {k ? (
          <KartOnizleme k={k} kaldir={() => deleteNode()} />
        ) : k === null ? (
          <span className="kb-me-kart-ic bos">
            <span className="kb-me-kart-metin"><span className="kb-me-kart-baslik">Haber bulunamadı (silinmiş olabilir)</span></span>
            <button type="button" className="kb-me-kart-sil" onClick={() => deleteNode()} aria-label="Haber kartını kaldır">
              <HugeiconsIcon icon={Delete02Icon} size={17} strokeWidth={1.9} aria-hidden />
            </button>
          </span>
        ) : (
          <span className="kb-me-kart-ic yukleniyor" aria-busy="true"><span className="kb-me-kart-gorsel" /><span className="kb-me-kart-metin"><span className="kb-me-iskelet" /><span className="kb-me-iskelet kisa" /></span></span>
        )}
      </div>
    </NodeViewWrapper>
  );
}

export const HaberKarti = Node.create<KartSecenek>({
  name: "haberKarti",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,
  isolating: true,
  addOptions() {
    return { depo: null };
  },
  addAttributes() {
    return {
      id: {
        default: null,
        parseHTML: (el: HTMLElement) => el.getAttribute("data-kb-haber") || null,
        renderHTML: (o: Record<string, unknown>) => ({ "data-kb-haber": String(o.id ?? "") }),
      },
    };
  },
  parseHTML() {
    return [{ tag: "div[data-kb-haber]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { class: "kb-me-kart" })];
  },
  addNodeView() {
    return ReactNodeViewRenderer(KartGorunum);
  },
});
