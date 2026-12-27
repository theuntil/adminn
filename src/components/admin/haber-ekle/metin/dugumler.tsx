"use client";
/**
 * Haber metni editörünün özel düğümleri (58): alıntı (satır içi içerikli tek blok), metin içi görsel ve haber kartı.
 * Görsel ve kart birer atom: seçilir, sürüklenir, Sil ile kalkar. Görünümleri React'te (NodeView).
 * 73: video, ses ve dosya düğümleri (görselle aynı yükleme düzeni: yer tutucu → yükleniyor → kayıt).
 */
import React from "react";
import { Node, mergeAttributes, textblockTypeInputRule } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type ReactNodeViewProps } from "@tiptap/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, File02Icon, MusicNote01Icon, TextIcon } from "@hugeicons/core-free-icons";
import {
  GOVDE_SINIR, boyutMetni, dosyaUzantisi, gorselAnahtariGecerli, kimlikGecerli, medyaAnahtariGecerli, mimeGecerli, sureMetni,
} from "@/lib/haber-govde";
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
  /** biten yüklemeler (geçici kimlik → gerçek özellikler): "yinele" yer tutucuyu geri getirirse tamamlanır (73: video, ses, dosya da) */
  biten: Map<string, Record<string, unknown>>;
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
    return { cdn: () => "", suren: new Set<string>(), biten: new Map<string, Record<string, unknown>>() };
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

/* ══════════════════════════ 73 · VİDEO, SES, DOSYA ══════════════════════════ */

export type MedyaOzellik = {
  id: string | null; key: string | null; mime: string | null; poster: string | null; ad: string | null;
  boyut: number | null; sure: number | null; w: number | null; h: number | null; caption: string;
  yukleme: string | null; yerel: string | null;
};

export function medyaOzellik(a: Record<string, unknown>): MedyaOzellik {
  return {
    id: kimlikGecerli(a.id) ? a.id : null,
    key: medyaAnahtariGecerli(a.key) ? a.key : null,
    mime: mimeGecerli(a.mime) ? a.mime : null,
    poster: medyaAnahtariGecerli(a.poster) ? a.poster : null,
    ad: typeof a.ad === "string" && a.ad.trim() ? a.ad.slice(0, GOVDE_SINIR.dosyaAdi) : null,
    boyut: sayi(a.boyut), sure: sayi(a.sure), w: sayi(a.w), h: sayi(a.h),
    caption: metin(a.caption),
    yukleme: typeof a.yukleme === "string" ? a.yukleme : null,
    yerel: typeof a.yerel === "string" && a.yerel.startsWith("blob:") ? a.yerel : null,
  };
}

/** Görselle aynı seçenekler (cdn, süren ve biten yüklemeler) */
export type MedyaSecenek = GorselSecenek;

/** Ortak kabuk: yükleniyor / yarım durumu, altyazı, kaldır düğmesi */
function MedyaKabugu({ tur, a, s, updateAttributes, deleteNode, selected, children }: {
  tur: "video" | "ses" | "dosya"; a: MedyaOzellik; s: MedyaSecenek; updateAttributes: (x: Record<string, unknown>) => void;
  deleteNode: () => void; selected: boolean; children: React.ReactNode;
}) {
  React.useEffect(() => {
    if (a.id || !a.yukleme) return;
    const t = s.biten.get(a.yukleme);
    if (t) updateAttributes({ ...t, yukleme: null, yerel: null });
  }, [a.id, a.yukleme, s.biten, updateAttributes]);
  const suruyor = !a.id && !!a.yukleme && s.suren.has(a.yukleme);
  const yarim = !a.id && !suruyor;
  const ad = tur === "video" ? "Video" : tur === "ses" ? "Ses dosyası" : "Dosya";
  return (
    <NodeViewWrapper as="figure" className={`kb-me-medya kb-me-${tur}${selected ? " secili" : ""}`} data-drag-handle="">
      <div className="kb-me-medya-kutu" contentEditable={false}>
        {children}
        {suruyor ? <div className="kb-me-gorsel-durum" role="status"><span className="kb-me-donen" aria-hidden />Yükleniyor…</div> : null}
        {yarim ? <div className="kb-me-gorsel-durum hata" role="alert">Yükleme tamamlanmadı · kaldırıp yeniden ekle</div> : null}
        <div className="kb-me-gorsel-arac">
          <button type="button" onClick={() => deleteNode()} aria-label={`${ad} kaldır`} title={`${ad} kaldır`}>
            <HugeiconsIcon icon={Delete02Icon} size={17} strokeWidth={1.9} aria-hidden />
          </button>
        </div>
      </div>
      {a.id ? (
        <div className="kb-me-gorsel-alt" contentEditable={false}>
          <input className="kb-me-altyazi" value={a.caption} maxLength={GOVDE_SINIR.altyazi} placeholder="Altyazı ekle (isteğe bağlı)"
            aria-label={`${ad} altyazısı`} onChange={(e) => updateAttributes({ caption: e.target.value })} />
        </div>
      ) : null}
    </NodeViewWrapper>
  );
}

function VideoGorunum({ node, updateAttributes, deleteNode, selected, extension }: ReactNodeViewProps) {
  const s = extension.options as MedyaSecenek;
  const a = medyaOzellik(node.attrs as Record<string, unknown>);
  const kok = s.cdn();
  const adres = a.key && kok ? `${kok}/${a.key}` : a.yerel;
  const kapak = a.poster && kok ? `${kok}/${a.poster}` : undefined;
  const oran = a.w && a.h ? `${a.w} / ${a.h}` : "16 / 9";
  return (
    <MedyaKabugu tur="video" a={a} s={s} updateAttributes={updateAttributes} deleteNode={deleteNode} selected={selected}>
      <div className="kb-me-video-alan" style={{ aspectRatio: oran }}>
        {adres ? (
          <video src={adres} poster={kapak} controls={!!a.id} muted={!a.id} preload="metadata" playsInline aria-label={a.caption || "Video"} />
        ) : <div className="kb-me-gorsel-bos" />}
      </div>
    </MedyaKabugu>
  );
}

function SesGorunum({ node, updateAttributes, deleteNode, selected, extension }: ReactNodeViewProps) {
  const s = extension.options as MedyaSecenek;
  const a = medyaOzellik(node.attrs as Record<string, unknown>);
  const kok = s.cdn();
  const adres = a.key && kok ? `${kok}/${a.key}` : null;
  return (
    <MedyaKabugu tur="ses" a={a} s={s} updateAttributes={updateAttributes} deleteNode={deleteNode} selected={selected}>
      <div className="kb-me-dosya-kart">
        <span className="kb-me-dosya-simge" aria-hidden><HugeiconsIcon icon={MusicNote01Icon} size={22} strokeWidth={1.8} /></span>
        <span className="kb-me-dosya-metin">
          <b>{a.ad ?? "Ses dosyası"}</b>
          <span>{[sureMetni(a.sure ?? undefined), "Ses"].filter(Boolean).join(" · ")}</span>
          {adres && a.id ? <audio src={adres} controls preload="none" aria-label={a.ad ?? "Ses"} /> : null}
        </span>
      </div>
    </MedyaKabugu>
  );
}

function DosyaGorunum({ node, updateAttributes, deleteNode, selected, extension }: ReactNodeViewProps) {
  const s = extension.options as MedyaSecenek;
  const a = medyaOzellik(node.attrs as Record<string, unknown>);
  const uz = dosyaUzantisi(a.ad ?? undefined, a.key ?? undefined);
  return (
    <MedyaKabugu tur="dosya" a={a} s={s} updateAttributes={updateAttributes} deleteNode={deleteNode} selected={selected}>
      <div className="kb-me-dosya-kart">
        <span className="kb-me-dosya-simge" aria-hidden>
          {uz ? <span className="kb-me-dosya-uzanti">{uz}</span> : <HugeiconsIcon icon={File02Icon} size={22} strokeWidth={1.8} />}
        </span>
        <span className="kb-me-dosya-metin">
          <b>{a.ad ?? "Dosya"}</b>
          <span>{[uz, boyutMetni(a.boyut ?? undefined)].filter(Boolean).join(" · ") || "Dosya"}</span>
        </span>
      </div>
    </MedyaKabugu>
  );
}

function medyaDugumu(ad: "video" | "ses" | "dosya", gorunum: (p: ReactNodeViewProps) => React.ReactElement) {
  const isaret = `data-kb-${ad}`;
  return Node.create<MedyaSecenek>({
    name: ad,
    group: "block",
    atom: true,
    draggable: true,
    selectable: true,
    isolating: true,
    addOptions() {
      return { cdn: () => "", suren: new Set<string>(), biten: new Map<string, Record<string, unknown>>() };
    },
    addAttributes() {
      const veri = (k: string, sayisal = false) => ({
        default: null,
        parseHTML: (el: HTMLElement) => {
          const v = el.getAttribute(`data-${k}`);
          if (v == null || v === "") return null;
          return sayisal ? Number(v) || null : v;
        },
        renderHTML: (o: Record<string, unknown>) => (o[k] == null ? {} : { [`data-${k}`]: String(o[k]) }),
      });
      return {
        id: {
          default: null,
          parseHTML: (el: HTMLElement) => el.getAttribute(isaret) || null,
          renderHTML: (o: Record<string, unknown>) => ({ [isaret]: String(o.id ?? "") }),
        },
        key: veri("key"), mime: veri("mime"), poster: veri("poster"), ad: veri("ad"),
        boyut: veri("boyut", true), sure: veri("sure", true), w: veri("w", true), h: veri("h", true),
        caption: { ...veri("caption"), default: "" },
        yukleme: { default: null, rendered: false, parseHTML: () => null },
        yerel: { default: null, rendered: false, parseHTML: () => null },
      };
    },
    parseHTML() {
      return [{ tag: `figure[${isaret}]` }];
    },
    renderHTML({ HTMLAttributes }) {
      return ["figure", mergeAttributes(HTMLAttributes, { class: `kb-me-medya kb-me-${ad}` })];
    },
    addNodeView() {
      return ReactNodeViewRenderer(gorunum);
    },
  });
}

export const Video = medyaDugumu("video", VideoGorunum);
export const Ses = medyaDugumu("ses", SesGorunum);
export const Dosya = medyaDugumu("dosya", DosyaGorunum);
/** Görsel dışındaki ek düğümleri */
export const MEDYA_DUGUMLERI = ["video", "ses", "dosya"] as const;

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
