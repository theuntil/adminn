"use client";
/**
 * HABER METNİ EDİTÖRÜ (58)
 *
 * Metin seçilince (dokunmatikte basılı tutup seçince) koyu araç çubuğu açılır: kalın, italik, bağlantı, büyük ve küçük
 * başlık, alıntı, listeler, biçimi temizle. Üstte sabit araç çubuğu aynı işleri ve eklemeleri (görsel, haber kartı,
 * ayırıcı, geri al) taşır; paragrafta "/" yazınca komut menüsü açılır. Görsel sürükle-bırak ve yapıştırmayla da gelir.
 * 73: video, ses (MP3, M4A…) ve dosya (PDF, TXT, Word, Excel…) da metne girer: düğmeyle, "/" komutuyla, sürükle-bırakla.
 *
 * Kayıt biçimi `articles.body` blokları (lib/haber-govde.ts): her değişiklikte bloklar ve düz metin forma gider.
 * Sunucu her kaydı yeniden doğrular (yama 338); buradaki denetimler kullanıcıya erken söylemek için.
 *
 * Klavye: Ctrl/⌘+B kalın · Ctrl/⌘+I italik · Ctrl/⌘+K bağlantı · Ctrl/⌘+Alt+2/3 başlık · Ctrl/⌘+Shift+B alıntı ·
 *         Ctrl/⌘+Shift+8/7 listeler · Ctrl/⌘+Z/Y geri al/yinele · Alt+F10 araç çubuğuna geç.
 */
import React from "react";
import { createPortal } from "react-dom";
import { EditorContent, useEditor, useEditorState, type Editor as TiptapEditor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import { Extension, type JSONContent } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import { ListItem } from "@tiptap/extension-list";
import { Placeholder } from "@tiptap/extensions";
import { NodeSelection } from "@tiptap/pm/state";
import { Fragment, Slice, type Node as PmDugum } from "@tiptap/pm/model";
import type { SupabaseClient } from "@supabase/supabase-js";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  ArrowTurnBackwardIcon, ArrowTurnForwardIcon, Attachment01Icon, Cancel01Icon, Delete02Icon, Heading02Icon, Heading03Icon,
  Image01Icon, LeftToRightListBulletIcon, LeftToRightListNumberIcon, Link01Icon, LinkSquare02Icon, MusicNote01Icon, News01Icon,
  ParagraphIcon, QuoteDownIcon, SolidLine01Icon, TextBoldIcon, TextClearIcon, TextItalicIcon, Tick02Icon, Video01Icon,
} from "@hugeicons/core-free-icons";
import { apiOku, type PanelApi } from "@/components/admin/bildirim/ortak";
import {
  baglantiDuzelt, baglantiGuvenli, ekKimlikleri, eskiIsaretVar, eskiIsaretleriCevir, govdeDuzMetin, govdeOku,
  type GovdeBlok,
} from "@/lib/haber-govde";
import { MEDYA_KABUL, medyaSinifla, type GovdeMedyaTuru, type MedyaSinifi } from "@/lib/govde-medya";
import { belgedenGovde, govdedenBelge } from "@/lib/haber-govde-belge";
import { gorselSorunu } from "@/lib/gorsel-hazirla";
import {
  Alinti, Dosya, Gorsel, HaberKarti, MEDYA_DUGUMLERI, Ses, Video, kartBilgisi,
  type GorselOzellik, type GorselSecenek, type KartBilgi, type KartDeposu,
} from "./dugumler";
import { SlashKomut, type Komut, type KomutDurumu } from "./komutlar";
import { govdeGorseliYukle, govdeMedyasiYukle } from "./yukleme";
import HaberSecici from "./HaberSecici";

export type EditorProps = {
  api?: unknown;
  /** ilk bloklar (bileşen yeniden kurulunca okunur) */
  govde?: unknown;
  /** (bloklar, düz metin) */
  degis?: unknown;
  /** taslak kimliği (görsel yüklemeden önce gerekir) */
  kimlikAl?: unknown;
  /** kırmızı çerçeve (form hatası) */
  hata?: unknown;
  /** dolu ise görsel eklenemez (nedeni) */
  gorselKapali?: unknown;
  /** sürmekte olan yükleme sayısı (+1/-1): form kayıttan önce bekler */
  yukleme?: unknown;
};

const KONFIG = () => (typeof window !== "undefined" ? window.__KB_CONFIG : undefined);
const cdnAl = () => String(KONFIG()?.cdnBase ?? "").replace(/\/+$/, "");
const siteAl = () => String(KONFIG()?.siteUrl ?? "").replace(/\/+$/, "") || null;

function hataMetni(e: unknown): string {
  if (e instanceof Error && e.message) return e.message;
  if (e && typeof e === "object" && "message" in e && typeof (e as { message: unknown }).message === "string") return (e as { message: string }).message;
  return "Beklenmeyen bir hata oluştu";
}

/* ── kart önizleme deposu: kimlikler toplu istenir (admin_haber_kartlari) ── */
type Depo = KartDeposu & { koy: (k: KartBilgi) => void };

function depoKur(sbAl: () => SupabaseClient | null): Depo {
  const veri = new Map<string, KartBilgi | null>();
  const bekleyen = new Set<string>();
  const dinleyen = new Set<() => void>();
  let zaman: ReturnType<typeof setTimeout> | null = null;
  const yay = () => dinleyen.forEach((f) => f());
  const cek = async () => {
    zaman = null;
    const ids = [...bekleyen];
    bekleyen.clear();
    const sb = sbAl();
    if (!sb || ids.length === 0) return;
    const { data, error } = await sb.rpc("admin_haber_kartlari", { p_ids: ids });
    const gelen = new Set<string>();
    if (!error && Array.isArray(data)) {
      for (const x of data as Record<string, unknown>[]) {
        const k = kartBilgisi(x, cdnAl());
        if (k) { veri.set(k.id, k); gelen.add(k.id); }
      }
    }
    /* okunamadıysa "bulunamadı" denmez: başlıksız yayında kart gibi gösterilir, kaydı sunucu denetler */
    for (const id of ids) {
      if (!gelen.has(id)) veri.set(id, error ? { id, slug: null, title: "Önizleme alınamadı", yayinda: true, kategori: null, published_at: null, kapak: null } : null);
    }
    yay();
  };
  return {
    al: (id) => veri.get(id),
    iste: (id) => {
      if (veri.has(id) || bekleyen.has(id)) return;
      bekleyen.add(id);
      if (!zaman) zaman = setTimeout(() => void cek(), 40);
    },
    abone: (fn) => {
      dinleyen.add(fn);
      return () => { dinleyen.delete(fn); };
    },
    koy: (k) => { veri.set(k.id, k); yay(); },
  };
}

/* ── araç çubuğu düğmesi: kapalıyken de odaklanır (aria-disabled), basınca bir şey yapmaz ── */
function Dugme({ simge, ad, kisayol, etkin, kapali, tikla, metin, durak }: {
  simge: IconSvgElement; ad: string; kisayol?: string; etkin?: boolean; kapali?: boolean; tikla: () => void; metin?: string;
  /** araç çubuğunun sekme durağı */
  durak?: boolean;
}) {
  return (
    <button type="button" className={`kb-me-dugme${etkin ? " etkin" : ""}${metin ? " metinli" : ""}`} aria-label={ad}
      aria-pressed={etkin === undefined ? undefined : etkin} aria-disabled={kapali || undefined}
      title={kisayol ? `${ad} (${kisayol})` : ad}
      onMouseDown={(e) => e.preventDefault()} onClick={() => { if (!kapali) tikla(); }} tabIndex={durak ? 0 : -1}>
      <HugeiconsIcon icon={simge} size={18} strokeWidth={1.9} aria-hidden />
      {metin ? <span>{metin}</span> : null}
    </button>
  );
}

/** Araç çubuğunda ok tuşlarıyla gezinme (tek sekme durağı) */
function okTuslari(e: React.KeyboardEvent<HTMLDivElement>) {
  const l = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("button")];
  const i = l.indexOf(document.activeElement as HTMLButtonElement);
  let j = -1;
  if (e.key === "ArrowRight") j = (i + 1) % l.length;
  else if (e.key === "ArrowLeft") j = (i - 1 + l.length) % l.length;
  else if (e.key === "Home") j = 0;
  else if (e.key === "End") j = l.length - 1;
  if (j < 0 || !l[j]) return;
  e.preventDefault();
  l.forEach((b, k) => (b.tabIndex = k === j ? 0 : -1));
  l[j]!.focus();
}

/** Ekleme: seçili bir görsel ya da kart varsa onun YERİNE değil ARDINA (seçim metindeyse imlecin yerine) */
function ekleSecimeGore(e: TiptapEditor, icerik: JSONContent | JSONContent[]) {
  const sec = e.state.selection;
  if (sec instanceof NodeSelection) e.chain().focus().insertContentAt(sec.to, icerik).run();
  else e.chain().focus().insertContent(icerik).run();
}

const MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const CTRL = MAC ? "⌘" : "Ctrl";

export default function HaberMetniEditoru(props: EditorProps) {
  const api: PanelApi | null = apiOku(props.api);
  const apiRef = React.useRef(api);
  apiRef.current = api;
  const degisRef = React.useRef(props.degis);
  degisRef.current = props.degis;
  const kimlikRef = React.useRef(props.kimlikAl);
  kimlikRef.current = props.kimlikAl;
  const yuklemeRef = React.useRef(props.yukleme);
  yuklemeRef.current = props.yukleme;
  const kapaliRef = React.useRef(typeof props.gorselKapali === "string" ? props.gorselKapali : "");
  kapaliRef.current = typeof props.gorselKapali === "string" ? props.gorselKapali : "";

  /* ilk bloklar yalnız kuruluşta okunur (form başka habere geçince bileşen yeniden kurulur) */
  const [ilk] = React.useState(() => govdeOku(props.govde));
  const [eski, setEski] = React.useState(() => eskiIsaretVar(ilk));
  /* habere yüklenmiş ekler (görsel, video, ses, dosya): başka haberden yapıştırılan ek bağlanamaz */
  const bilinen = React.useRef(new Set<string>(ekKimlikleri(ilk)));
  const gorselSecenek = React.useRef<GorselSecenek>({ cdn: cdnAl, suren: new Set(), biten: new Map() });
  const depo = React.useMemo(() => depoKur(() => apiRef.current?.sb() ?? null), []);
  const dosyaRef = React.useRef<HTMLInputElement>(null);
  /* 73: video, ses, dosya seçimi (tek gizli alan; kabul edilen türler düğmeye göre) */
  const medyaRef = React.useRef<HTMLInputElement>(null);
  const medyaBeklenen = React.useRef<GovdeMedyaTuru | undefined>(undefined);
  const medyaYukleRef = React.useRef<(d: File[], beklenen?: GovdeMedyaTuru, konum?: number) => void>(() => undefined);
  const aracRef = React.useRef<HTMLDivElement>(null);
  const [komut, setKomut] = React.useState<KomutDurumu | null>(null);
  const [komutSira, setKomutSira] = React.useState(0);
  const komutTus = React.useRef<((e: KeyboardEvent) => boolean) | null>(null);
  const [secici, setSecici] = React.useState(false);
  const [baglanti, setBaglanti] = React.useState<{ deger: string; hata: string | null } | null>(null);
  const baglantiAcRef = React.useRef<() => void>(() => undefined);
  const yukleRef = React.useRef<(d: File[], konum?: number) => void>(() => undefined);
  const komutlarRef = React.useRef<readonly Komut[]>([]);
  const dokunmatik = React.useMemo(() => typeof window !== "undefined" && !!window.matchMedia?.("(pointer: coarse)").matches, []);
  /* sayfanın üstünde yapışık duran şeritlerin (başlık, bölüm çubuğu, araç çubuğu) alt kenarı; imleç bunun altında kalmalı */
  const ortuRef = React.useRef(0);

  const toast = React.useCallback((tur: "success" | "error" | "info", baslik: string, metin?: string) => apiRef.current?.toast(tur, baslik, metin), []);

  const Kisayollar = React.useMemo(() => Extension.create({
    name: "kbKisayol",
    addKeyboardShortcuts() {
      return {
        "Mod-k": () => { baglantiAcRef.current(); return true; },
        "Alt-F10": () => {
          const b = aracRef.current?.querySelector<HTMLButtonElement>("button[tabindex='0']") ?? aracRef.current?.querySelector<HTMLButtonElement>("button");
          if (b) b.focus();
          return true;
        },
      };
    },
  }), []);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [
      StarterKit.configure({
        heading: false, blockquote: false, code: false, codeBlock: false, strike: false, underline: false, listItem: false,
        dropcursor: { color: "var(--kb-vurgu, #9FE870)", width: 3 },
        link: {
          openOnClick: false, autolink: true, linkOnPaste: true, markdownLinks: true, defaultProtocol: "https",
          protocols: [],
          isAllowedUri: (url) => baglantiGuvenli(baglantiDuzelt(url, siteAl()) ?? ""),
          shouldAutoLink: (url) => !!baglantiDuzelt(url, siteAl()),
          HTMLAttributes: { rel: "noopener noreferrer", target: null },
        },
      }),
      Heading.extend({ marks: "" }).configure({ levels: [2, 3] }),
      ListItem.extend({ content: "paragraph" }),
      Alinti,
      Gorsel.configure(gorselSecenek.current),
      Video.configure(gorselSecenek.current),
      Ses.configure(gorselSecenek.current),
      Dosya.configure(gorselSecenek.current),
      HaberKarti.configure({ depo }),
      Placeholder.configure({
        placeholder: ({ node }) => (node.type.name === "heading" ? "Ara başlık" : node.type.name === "alinti" ? "Alıntı" : "Yazmaya başla… Komutlar için “/” yaz"),
        showOnlyCurrent: true,
      }),
      SlashKomut.configure({ komutlar: () => komutlarRef.current, durum: (d) => { setKomut(d); setKomutSira(0); }, tus: () => komutTus.current }),
      Kisayollar,
    ],
    content: govdedenBelge(ilk),
    editorProps: {
      attributes: {
        class: "kb-me-icerik", role: "textbox", "aria-multiline": "true", "aria-label": "Haber metni", lang: "tr", spellcheck: "true",
      },
      /* yazarken imleç yapışık şeritlerin altında kalırsa sayfa kaydırılır (tarayıcı yalnız ekran dışını görür) */
      handleScrollToSelection: (view) => {
        const ortu = ortuRef.current;
        if (ortu <= 0) return false;
        let ust: number;
        try {
          ust = view.coordsAtPos(view.state.selection.head).top;
        } catch {
          return false;
        }
        if (ust >= ortu + 4) return false;
        window.scrollBy({ top: ust - ortu - 24 });
        return true;
      },
      handlePaste: (_view, event) => {
        const veri = event.clipboardData;
        if (!veri) return false;
        const hepsi = [...veri.files];
        if (hepsi.length === 0 || veri.getData("text/plain").trim()) return false;
        event.preventDefault();
        const gorseller = hepsi.filter((f) => f.type.startsWith("image/"));
        const oteki = hepsi.filter((f) => !f.type.startsWith("image/"));
        if (gorseller.length) yukleRef.current(gorseller);
        if (oteki.length) medyaYukleRef.current(oteki);
        return true;
      },
      handleDrop: (view, event, _slice, moved) => {
        if (moved) return false;
        const hepsi = [...(event.dataTransfer?.files ?? [])];
        if (hepsi.length === 0) return false;
        event.preventDefault();
        const yer = view.posAtCoords({ left: event.clientX, top: event.clientY });
        const gorseller = hepsi.filter((f) => f.type.startsWith("image/"));
        const oteki = hepsi.filter((f) => !f.type.startsWith("image/"));
        if (gorseller.length) yukleRef.current(gorseller, yer?.pos);
        if (oteki.length) medyaYukleRef.current(oteki, undefined, yer?.pos);
        return true;
      },
      /* başka haberin görseli, videosu, sesi ya da dosyası (kopyala-yapıştır) bu habere bağlanamaz: atılır */
      transformPasted: (slice) => {
        let atildi = false;
        const suz = (f: Fragment): Fragment => {
          const ogeler: PmDugum[] = [];
          f.forEach((n) => {
            if (n.type.name === "gorsel" || (MEDYA_DUGUMLERI as readonly string[]).includes(n.type.name)) {
              const id = typeof n.attrs.id === "string" ? n.attrs.id : "";
              if (!id || !bilinen.current.has(id)) { atildi = true; return; }
            }
            ogeler.push(n.isLeaf || n.isText ? n : n.copy(suz(n.content)));
          });
          return Fragment.fromArray(ogeler);
        };
        const yeni = new Slice(suz(slice.content), slice.openStart, slice.openEnd);
        if (atildi) toast("info", "Ek eklenmedi", "Başka haberden kopyalanan görsel ya da dosya bu habere bağlanamaz; yeniden yükle.");
        return yeni;
      },
    },
    onUpdate: ({ editor: e }) => {
      const b = belgedenGovde(e.getJSON());
      const f = degisRef.current;
      if (typeof f === "function") f(b, govdeDuzMetin(b));
    },
  }, []);

  const durum = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      if (!e) return null;
      return {
        kalin: e.isActive("bold"), italik: e.isActive("italic"), baglanti: e.isActive("link"),
        h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }), alinti: e.isActive("alinti"),
        madde: e.isActive("bulletList"), sira: e.isActive("orderedList"),
        geri: e.can().undo(), ileri: e.can().redo(),
        metinde: !(e.state.selection instanceof NodeSelection) && !e.isActive("heading"),
        bos: e.state.selection.empty,
        href: e.isActive("link") ? String(e.getAttributes("link").href ?? "") : "",
      };
    },
  });

  /* ── görsel yükleme ── */
  const yerTutucuBul = React.useCallback((e: TiptapEditor, gecici: string): number | null => {
    let yer: number | null = null;
    e.state.doc.descendants((n, pos) => {
      if (yer != null) return false;
      if ((n.type.name === "gorsel" || (MEDYA_DUGUMLERI as readonly string[]).includes(n.type.name)) && n.attrs.yukleme === gecici) {
        yer = pos;
        return false;
      }
      return true;
    });
    return yer;
  }, []);

  const yukle = React.useCallback(async (dosyalar: File[], konum?: number) => {
    const e = editor;
    const sb = apiRef.current?.sb();
    if (!e || !sb) return;
    if (kapaliRef.current) { toast("info", "Görsel eklenemez", kapaliRef.current); return; }
    const uygun: File[] = [];
    for (const d of dosyalar) {
      const s = gorselSorunu(d);
      if (s) toast("error", "Görsel eklenmedi", s);
      else uygun.push(d);
    }
    if (uygun.length === 0) return;
    const kimlikAl = kimlikRef.current;
    let makale: string;
    try {
      if (typeof kimlikAl !== "function") throw new Error("Taslak açılamadı");
      makale = String(await (kimlikAl as () => Promise<string>)());
    } catch (x) {
      toast("error", "Taslak açılamadı", hataMetni(x));
      return;
    }
    const sec = gorselSecenek.current;
    const isler = uygun.map((d) => ({ d, gecici: "y" + Math.random().toString(36).slice(2, 12), yerel: URL.createObjectURL(d) }));
    for (const i of isler) sec.suren.add(i.gecici);
    const dugumler: JSONContent[] = isler.map((i) => ({ type: "gorsel", attrs: { yukleme: i.gecici, yerel: i.yerel } }));
    if (konum != null) e.chain().insertContentAt(konum, dugumler).run();
    else ekleSecimeGore(e, dugumler);
    const sayac = yuklemeRef.current;
    for (const i of isler) {
      if (typeof sayac === "function") (sayac as (n: number) => void)(1);
      try {
        const r = await govdeGorseliYukle(sb, i.d, makale);
        sec.biten.set(i.gecici, r);
        if (r.id) bilinen.current.add(r.id);
        sec.suren.delete(i.gecici);
        const yer = yerTutucuBul(e, i.gecici);
        if (yer != null && !e.isDestroyed) {
          const n = e.state.doc.nodeAt(yer);
          const tr = e.state.tr.setNodeMarkup(yer, undefined, { ...(n?.attrs ?? {}), ...r, yukleme: null, yerel: null });
          tr.setMeta("addToHistory", false);
          e.view.dispatch(tr);
        }
      } catch (x) {
        sec.suren.delete(i.gecici);
        const yer = yerTutucuBul(e, i.gecici);
        if (yer != null && !e.isDestroyed) {
          const n = e.state.doc.nodeAt(yer);
          const tr = e.state.tr.delete(yer, yer + (n?.nodeSize ?? 1));
          tr.setMeta("addToHistory", false);
          e.view.dispatch(tr);
        }
        toast("error", "Görsel yüklenemedi", `${i.d.name}: ${hataMetni(x)}`);
      } finally {
        if (typeof sayac === "function") (sayac as (n: number) => void)(-1);
        setTimeout(() => URL.revokeObjectURL(i.yerel), 60_000);
      }
    }
  }, [editor, yerTutucuBul, toast]);
  yukleRef.current = (d, k) => void yukle(d, k);

  /* ── 73: video, ses, dosya yükleme (görselle aynı düzen: yer tutucu → yükleniyor → kayıt) ── */
  const medyaYukle = React.useCallback(async (dosyalar: File[], beklenen?: GovdeMedyaTuru, konum?: number) => {
    const e = editor;
    const sb = apiRef.current?.sb();
    if (!e || !sb) return;
    if (kapaliRef.current) { toast("info", "Dosya eklenemez", kapaliRef.current); return; }
    const uygun: Array<{ d: File; s: MedyaSinifi }> = [];
    for (const d of dosyalar) {
      const s = medyaSinifla(d, beklenen);
      if ("sorun" in s) toast("error", "Dosya eklenmedi", s.sorun);
      else uygun.push({ d, s });
    }
    if (uygun.length === 0) return;
    let makale: string;
    try {
      const kimlikAl = kimlikRef.current;
      if (typeof kimlikAl !== "function") throw new Error("Taslak açılamadı");
      makale = String(await (kimlikAl as () => Promise<string>)());
    } catch (x) {
      toast("error", "Taslak açılamadı", hataMetni(x));
      return;
    }
    const sec = gorselSecenek.current;
    const isler = uygun.map((u) => ({ ...u, gecici: "m" + Math.random().toString(36).slice(2, 12),
      yerel: u.s.tur === "video" ? URL.createObjectURL(u.d) : null }));
    for (const i of isler) sec.suren.add(i.gecici);
    const dugumler: JSONContent[] = isler.map((i) => ({
      type: i.s.tur, attrs: { yukleme: i.gecici, yerel: i.yerel, ad: i.s.ad, mime: i.s.mime, boyut: i.d.size },
    }));
    if (konum != null) e.chain().insertContentAt(konum, dugumler).run();
    else ekleSecimeGore(e, dugumler);
    const sayac = yuklemeRef.current;
    for (const i of isler) {
      if (typeof sayac === "function") (sayac as (n: number) => void)(1);
      try {
        const r = await govdeMedyasiYukle(sb, i.d, i.s, makale);
        sec.biten.set(i.gecici, r);
        if (r.id) bilinen.current.add(r.id);
        sec.suren.delete(i.gecici);
        const yer = yerTutucuBul(e, i.gecici);
        if (yer != null && !e.isDestroyed) {
          const n = e.state.doc.nodeAt(yer);
          const tr = e.state.tr.setNodeMarkup(yer, undefined, { ...(n?.attrs ?? {}), ...r, yukleme: null, yerel: null });
          tr.setMeta("addToHistory", false);
          e.view.dispatch(tr);
        }
      } catch (x) {
        sec.suren.delete(i.gecici);
        const yer = yerTutucuBul(e, i.gecici);
        if (yer != null && !e.isDestroyed) {
          const n = e.state.doc.nodeAt(yer);
          const tr = e.state.tr.delete(yer, yer + (n?.nodeSize ?? 1));
          tr.setMeta("addToHistory", false);
          e.view.dispatch(tr);
        }
        toast("error", "Dosya yüklenemedi", `${i.s.ad}: ${hataMetni(x)}`);
      } finally {
        if (typeof sayac === "function") (sayac as (n: number) => void)(-1);
        const y = i.yerel;
        if (y) setTimeout(() => URL.revokeObjectURL(y), 60_000);
      }
    }
  }, [editor, yerTutucuBul, toast]);
  medyaYukleRef.current = (d, b, k) => void medyaYukle(d, b, k);

  const gorselSec = React.useCallback(() => {
    if (kapaliRef.current) { toast("info", "Görsel eklenemez", kapaliRef.current); return; }
    dosyaRef.current?.click();
  }, [toast]);

  /** Video, Ses ya da Dosya düğmesi: seçim penceresi o türün dosyalarını gösterir (Dosya: ses ve belge) */
  const medyaSec = React.useCallback((tur: GovdeMedyaTuru) => {
    if (kapaliRef.current) { toast("info", "Dosya eklenemez", kapaliRef.current); return; }
    const g = medyaRef.current;
    if (!g) return;
    medyaBeklenen.current = tur === "dosya" ? undefined : tur;
    g.accept = tur === "dosya" ? `${MEDYA_KABUL.dosya},${MEDYA_KABUL.ses}` : MEDYA_KABUL[tur];
    g.click();
  }, [toast]);

  /* ── bağlantı ── */
  const baglantiAc = React.useCallback(() => {
    const e = editor;
    if (!e) return;
    if (e.isActive("link")) e.chain().focus().extendMarkRange("link").run();
    else if (e.state.selection.empty) { toast("info", "Bağlantı", "Bağlantı vermek için önce metni seç."); return; }
    const h = e.getAttributes("link").href;
    setBaglanti({ deger: typeof h === "string" ? h : "", hata: null });
  }, [editor, toast]);
  baglantiAcRef.current = baglantiAc;

  const baglantiUygula = () => {
    const e = editor;
    if (!e || !baglanti) return;
    const h = baglantiDuzelt(baglanti.deger, siteAl());
    if (!h) { setBaglanti({ ...baglanti, hata: "Geçerli bir adres yaz: https://…, e-posta ya da /yol" }); return; }
    e.chain().focus().extendMarkRange("link").setLink({ href: h }).run();
    setBaglanti(null);
  };
  const baglantiKaldir = () => {
    editor?.chain().focus().extendMarkRange("link").unsetLink().run();
    setBaglanti(null);
  };

  /* ── haber kartı ── */
  const haberEkle = React.useCallback(() => setSecici(true), []);
  const haberSecildi = (k: KartBilgi) => {
    depo.koy(k);
    setSecici(false);
    if (editor) ekleSecimeGore(editor, { type: "haberKarti", attrs: { id: k.id } });
  };

  /* ── komutlar ("/" menüsü ve araç çubuğu aynı işler) ── */
  komutlarRef.current = [
    { kod: "p", ad: "Paragraf", aciklama: "Düz metin", simge: ParagraphIcon, ara: "metin duz yazi", calistir: (e) => e.chain().focus().setParagraph().run() },
    { kod: "h2", ad: "Büyük başlık", aciklama: "Bölüm başlığı", simge: Heading02Icon, ara: "baslik ara h2", calistir: (e) => e.chain().focus().setHeading({ level: 2 }).run() },
    { kod: "h3", ad: "Küçük başlık", aciklama: "Alt başlık", simge: Heading03Icon, ara: "baslik ara h3", calistir: (e) => e.chain().focus().setHeading({ level: 3 }).run() },
    { kod: "alinti", ad: "Alıntı", aciklama: "Söz ya da açıklama", simge: QuoteDownIcon, ara: "alinti soz", calistir: (e) => e.chain().focus().setNode("alinti").run() },
    { kod: "madde", ad: "Madde listesi", aciklama: "Noktalı liste", simge: LeftToRightListBulletIcon, ara: "liste madde", calistir: (e) => e.chain().focus().toggleBulletList().run() },
    { kod: "sira", ad: "Numaralı liste", aciklama: "1, 2, 3", simge: LeftToRightListNumberIcon, ara: "liste numara sira", calistir: (e) => e.chain().focus().toggleOrderedList().run() },
    { kod: "gorsel", ad: "Görsel", aciklama: "Bilgisayardan ya da telefondan yükle", simge: Image01Icon, ara: "gorsel resim foto fotograf", calistir: () => gorselSec() },
    { kod: "video", ad: "Video", aciklama: "MP4, WebM ya da MOV (en çok 200 MB)", simge: Video01Icon, ara: "video film klip mp4", calistir: () => medyaSec("video") },
    { kod: "ses", ad: "Ses", aciklama: "MP3, M4A, WAV… (en çok 100 MB)", simge: MusicNote01Icon, ara: "ses mp3 kayit podcast muzik", calistir: () => medyaSec("ses") },
    { kod: "dosya", ad: "Dosya", aciklama: "PDF, TXT, Word, Excel… (en çok 50 MB)", simge: Attachment01Icon, ara: "dosya belge pdf txt ek word excel", calistir: () => medyaSec("dosya") },
    { kod: "haber", ad: "Haber kartı", aciklama: "Sitedeki bir haberi kart olarak ekle", simge: News01Icon, ara: "haber kart alinti iliskili", calistir: () => haberEkle() },
    { kod: "ayirici", ad: "Ayırıcı", aciklama: "Bölümleri ayıran çizgi", simge: SolidLine01Icon, ara: "ayirici cizgi", calistir: (e) => e.chain().focus().setHorizontalRule().run() },
  ];

  komutTus.current = (ev: KeyboardEvent) => {
    if (!komut || komut.ogeler.length === 0) return false;
    const n = komut.ogeler.length;
    if (ev.key === "ArrowDown") { setKomutSira((i) => (i + 1) % n); return true; }
    if (ev.key === "ArrowUp") { setKomutSira((i) => (i - 1 + n) % n); return true; }
    if (ev.key === "Enter" || ev.key === "Tab") {
      const k = komut.ogeler[Math.min(komutSira, n - 1)];
      if (k) komut.sec(k);
      return true;
    }
    return false;
  };

  /*
   * Düzenleme sayfasında başlık ve bölüm çubuğu sayfanın üstüne yapışık: araç çubuğu
   * onların altına yapışsın (yoksa altlarında kalıp görünmez). Ekleme akışında bölüm
   * çubuğu yok; araç çubuğu kendi kaydırma alanının en üstüne yapışır.
   */
  React.useEffect(() => {
    const arac = aracRef.current;
    if (!editor || !arac) return;
    const duzen = arac.closest(".nc-duzen");
    const bolumler = duzen?.parentElement?.querySelector<HTMLElement>(":scope > nav.nc-atla") ?? null;
    if (!bolumler) {
      arac.style.removeProperty("--kb-me-ust");
      ortuRef.current = 0;
      return;
    }
    const olc = () => {
      const ust = Number.parseFloat(getComputedStyle(bolumler).top);
      const alt = Math.ceil((Number.isFinite(ust) ? ust : 0) + bolumler.getBoundingClientRect().height);
      arac.style.setProperty("--kb-me-ust", `${alt}px`);
      ortuRef.current = alt + arac.getBoundingClientRect().height;
    };
    olc();
    const gozcu = new ResizeObserver(olc);
    gozcu.observe(bolumler);
    gozcu.observe(arac);
    return () => {
      gozcu.disconnect();
      ortuRef.current = 0;
    };
  }, [editor]);

  if (!editor) return <div className="kb-me kb-me-iskelet-kutu" aria-busy="true" />;
  const d = durum;
  const hata = props.hata === true;
  const gorselKapali = kapaliRef.current;

  return (
    <div className={`kb-me${hata ? " hatali" : ""}`}
      /* Ctrl/⌘+K editörde bağlantıdır: panelin komut penceresine (pencere düzeyindeki kısayol) gitmesin */
      onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") e.stopPropagation(); }}>
      {eski ? (
        <div className="kb-me-eski" role="note">
          <span>Bu metinde eski biçim işaretleri var (<code>**kalın**</code>, <code>[bağlantı](…)</code>). Sitede düz yazı olarak görünüyorlar.</span>
          <span className="kb-me-eski-dugmeler">
            <button type="button" onClick={() => {
              editor.commands.setContent(govdedenBelge(eskiIsaretleriCevir(belgedenGovde(editor.getJSON()))), { emitUpdate: true });
              setEski(false);
            }}>Biçime dönüştür</button>
            <button type="button" className="ikincil" onClick={() => setEski(false)} aria-label="Uyarıyı kapat">
              <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} aria-hidden />
            </button>
          </span>
        </div>
      ) : null}

      <div className="kb-me-arac" role="toolbar" aria-label="Metin biçimi ve ekleme" ref={aracRef} onKeyDown={okTuslari}
        onFocus={(e) => {
          const t = e.target;
          if (!(t instanceof HTMLButtonElement)) return;
          e.currentTarget.querySelectorAll<HTMLButtonElement>("button").forEach((b) => (b.tabIndex = b === t ? 0 : -1));
        }}>
        <div className="kb-me-grup">
          <Dugme durak simge={TextBoldIcon} ad="Kalın" kisayol={`${CTRL}+B`} etkin={!!d?.kalin} kapali={!d?.metinde} tikla={() => editor.chain().focus().toggleBold().run()} />
          <Dugme simge={TextItalicIcon} ad="İtalik" kisayol={`${CTRL}+I`} etkin={!!d?.italik} kapali={!d?.metinde} tikla={() => editor.chain().focus().toggleItalic().run()} />
          <Dugme simge={Link01Icon} ad="Bağlantı" kisayol={`${CTRL}+K`} etkin={!!d?.baglanti} kapali={!d?.metinde} tikla={baglantiAc} />
        </div>
        <span className="kb-me-ayrac" aria-hidden />
        <div className="kb-me-grup">
          <Dugme simge={Heading02Icon} ad="Büyük başlık" kisayol={`${CTRL}+Alt+2`} etkin={!!d?.h2} tikla={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
          <Dugme simge={Heading03Icon} ad="Küçük başlık" kisayol={`${CTRL}+Alt+3`} etkin={!!d?.h3} tikla={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} />
          <Dugme simge={QuoteDownIcon} ad="Alıntı" kisayol={`${CTRL}+Shift+B`} etkin={!!d?.alinti} tikla={() => editor.chain().focus().toggleNode("alinti", "paragraph").run()} />
          <Dugme simge={LeftToRightListBulletIcon} ad="Madde listesi" kisayol={`${CTRL}+Shift+8`} etkin={!!d?.madde} tikla={() => editor.chain().focus().toggleBulletList().run()} />
          <Dugme simge={LeftToRightListNumberIcon} ad="Numaralı liste" kisayol={`${CTRL}+Shift+7`} etkin={!!d?.sira} tikla={() => editor.chain().focus().toggleOrderedList().run()} />
        </div>
        <span className="kb-me-ayrac" aria-hidden />
        <div className="kb-me-grup">
          <Dugme simge={Image01Icon} ad={gorselKapali ? `Görsel eklenemez: ${gorselKapali}` : "Görsel ekle"} metin="Görsel" tikla={gorselSec} kapali={!!gorselKapali} />
          <Dugme simge={Video01Icon} ad={gorselKapali ? `Video eklenemez: ${gorselKapali}` : "Video ekle"} metin="Video" tikla={() => medyaSec("video")} kapali={!!gorselKapali} />
          <Dugme simge={Attachment01Icon} ad={gorselKapali ? `Dosya eklenemez: ${gorselKapali}` : "Ses ya da dosya ekle (MP3, PDF, TXT…)"} metin="Dosya" tikla={() => medyaSec("dosya")} kapali={!!gorselKapali} />
          <Dugme simge={News01Icon} ad="Haber kartı ekle" metin="Haber" tikla={haberEkle} />
          <Dugme simge={SolidLine01Icon} ad="Ayırıcı ekle" tikla={() => ekleSecimeGore(editor, { type: "horizontalRule" })} />
        </div>
        <span className="kb-me-ayrac" aria-hidden />
        <div className="kb-me-grup">
          <Dugme simge={ArrowTurnBackwardIcon} ad="Geri al" kisayol={`${CTRL}+Z`} kapali={!d?.geri} tikla={() => editor.chain().focus().undo().run()} />
          <Dugme simge={ArrowTurnForwardIcon} ad="Yinele" kisayol={MAC ? "⌘+Shift+Z" : "Ctrl+Y"} kapali={!d?.ileri} tikla={() => editor.chain().focus().redo().run()} />
        </div>
      </div>

      <BubbleMenu editor={editor} className="kb-me-balon" role="toolbar" aria-label="Seçili metin"
        options={{ placement: dokunmatik ? "bottom" : "top", offset: 10, flip: true, shift: { padding: 8 } }}
        shouldShow={({ editor: e, state, from, to }) => {
          if (!e.isEditable) return false;
          if (state.selection instanceof NodeSelection) return false;
          if (from !== to) return state.doc.textBetween(from, to, " ").trim().length > 0;
          return e.isActive("link");
        }}>
        {baglanti ? (
          <form className="kb-me-baglanti" onSubmit={(e) => { e.preventDefault(); baglantiUygula(); }}>
            <input autoFocus value={baglanti.deger} placeholder="https://… ya da /gundem/haber" aria-label="Bağlantı adresi"
              aria-invalid={!!baglanti.hata} onChange={(e) => setBaglanti({ deger: e.target.value, hata: null })}
              onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); setBaglanti(null); editor.commands.focus(); } }} />
            <button type="submit" aria-label="Bağlantıyı uygula" title="Uygula"><HugeiconsIcon icon={Tick02Icon} size={18} strokeWidth={2} aria-hidden /></button>
            {d?.baglanti ? (
              <button type="button" onClick={baglantiKaldir} aria-label="Bağlantıyı kaldır" title="Bağlantıyı kaldır"><HugeiconsIcon icon={Delete02Icon} size={18} strokeWidth={1.9} aria-hidden /></button>
            ) : null}
            <button type="button" onClick={() => { setBaglanti(null); editor.commands.focus(); }} aria-label="Vazgeç" title="Vazgeç"><HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={2} aria-hidden /></button>
            {baglanti.hata ? <span className="kb-me-baglanti-hata" role="alert">{baglanti.hata}</span> : null}
          </form>
        ) : d?.bos && d.baglanti ? (
          <div className="kb-me-baglanti-ozet">
            <span title={d.href}>{d.href}</span>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={baglantiAc}>Düzenle</button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const h = d.href;
              const s = siteAl();
              if (baglantiGuvenli(h)) window.open(h.startsWith("/") && s ? s + h : h, "_blank", "noopener,noreferrer");
            }} aria-label="Bağlantıyı yeni sekmede aç" title="Aç"><HugeiconsIcon icon={LinkSquare02Icon} size={17} strokeWidth={1.9} aria-hidden /></button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={baglantiKaldir} aria-label="Bağlantıyı kaldır" title="Kaldır"><HugeiconsIcon icon={Delete02Icon} size={17} strokeWidth={1.9} aria-hidden /></button>
          </div>
        ) : (
          <>
            <Dugme simge={TextBoldIcon} ad="Kalın" kisayol={`${CTRL}+B`} etkin={!!d?.kalin} kapali={!d?.metinde} tikla={() => editor.chain().focus().toggleBold().run()} />
            <Dugme simge={TextItalicIcon} ad="İtalik" kisayol={`${CTRL}+I`} etkin={!!d?.italik} kapali={!d?.metinde} tikla={() => editor.chain().focus().toggleItalic().run()} />
            <Dugme simge={Link01Icon} ad="Bağlantı" kisayol={`${CTRL}+K`} etkin={!!d?.baglanti} kapali={!d?.metinde} tikla={baglantiAc} />
            <span className="kb-me-ayrac" aria-hidden />
            <Dugme simge={Heading02Icon} ad="Büyük başlık" etkin={!!d?.h2} tikla={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
            <Dugme simge={Heading03Icon} ad="Küçük başlık" etkin={!!d?.h3} tikla={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} />
            <Dugme simge={QuoteDownIcon} ad="Alıntı" etkin={!!d?.alinti} tikla={() => editor.chain().focus().toggleNode("alinti", "paragraph").run()} />
            <Dugme simge={LeftToRightListBulletIcon} ad="Madde listesi" etkin={!!d?.madde} tikla={() => editor.chain().focus().toggleBulletList().run()} />
            <span className="kb-me-ayrac" aria-hidden />
            <Dugme simge={TextClearIcon} ad="Biçimi temizle" tikla={() => editor.chain().focus().unsetAllMarks().clearNodes().run()} />
          </>
        )}
      </BubbleMenu>

      <EditorContent editor={editor} className="kb-me-alan" />

      <input ref={dosyaRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" multiple hidden
        onChange={(e) => {
          const l = [...(e.target.files ?? [])];
          e.target.value = "";
          if (l.length) void yukle(l);
        }} />
      <input ref={medyaRef} type="file" multiple hidden
        onChange={(e) => {
          const l = [...(e.target.files ?? [])];
          e.target.value = "";
          if (l.length) void medyaYukle(l, medyaBeklenen.current);
        }} />

      {komut && komut.ogeler.length > 0 && komut.konum && typeof document !== "undefined"
        ? createPortal(
          <div className="kb-me-komut" role="listbox" aria-label="Ekle"
            style={{ left: Math.min(komut.konum.left, window.innerWidth - 300), top: komut.konum.bottom + 8 > window.innerHeight - 260 ? Math.max(8, komut.konum.top - 8 - 320) : komut.konum.bottom + 8 }}>
            {komut.ogeler.map((k, i) => (
              <button type="button" role="option" aria-selected={i === komutSira} key={k.kod} className={i === komutSira ? "secili" : ""}
                onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setKomutSira(i)} onClick={() => komut.sec(k)}>
                <span className="kb-me-komut-simge"><HugeiconsIcon icon={k.simge} size={18} strokeWidth={1.8} aria-hidden /></span>
                <span className="kb-me-komut-metin"><b>{k.ad}</b><span>{k.aciklama}</span></span>
              </button>
            ))}
          </div>, document.body)
        : null}

      {secici ? <HaberSecici api={api} kapat={() => { setSecici(false); editor.commands.focus(); }} sec={haberSecildi} cdn={cdnAl()} /> : null}
    </div>
  );
}

export type { GorselOzellik, GovdeBlok };
