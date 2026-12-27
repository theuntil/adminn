"use client";
import { cn } from "@/lib/utils";

/* ══════════════════════════════════════════════════════════════
   HABER EKLE (30f) — ortak tipler, yardımcılar ve küçük parçalar

   Prototip: NewsComposer.dc.html. Ölçüler prototipten birebir;
   renkler panelin tema değişkenlerine eşlendi (koyu temada da doğru).
   ══════════════════════════════════════════════════════════════ */

export type AdimAnahtari = "cat" | "title" | "body" | "cover" | "media" | "pub" | "lang" | "review";

export const ADIMLAR: [AdimAnahtari, string][] = [
  ["cat", "Kategori"], ["title", "Başlık"], ["body", "Metin"], ["cover", "Kapak"],
  ["media", "Medya"], ["pub", "Yayın"], ["lang", "Diller"], ["review", "Kontrol"],
];

export interface Medya {
  id: string;
  type: string;
  status?: string;
  storage_key: string | null;
  poster_key: string | null;
  caption: string | null;
  credit: string | null;
  sort_order: number;
  duration_sec?: number | null;
  width?: number | null;
  height?: number | null;
  variants?: Record<string, unknown> | null;
  /** Yükleme sürerken yerel önizleme */
  yerel?: string;
  ad?: string;
  boyut?: number;
}

export interface Kategori { id: string; name: string; slug: string; color: string | null; cover_key: string | null; parent_id: string | null }
export interface Sehir { id: string; name: string; slug: string; plate_code: number | null; is_domestic: boolean }
export interface Kaynak { id: string; ad: string; tam_ad: string; slug: string; logo: string | null; ajans: boolean }
export interface Yazar { id: string; ad: string; username: string | null; avatar: string | null; unvan: string | null; rol: string }

export type PushKitle = "herkes" | "kategori" | "sehir";
export type Platform = "ios" | "android" | "web";

export interface Ceviri { baslik: string; ozet: string; icerik: string; ai?: boolean }

export interface Form {
  id: string | null;
  category_id: string;
  title: string;
  summary: string;
  tags: string[];
  tagInput: string;
  body: string;
  cover: Medya | null;
  caption: string;
  medya: Medya[];
  by: "kaynak" | "yazar";
  source_id: string;
  author_id: string;
  son_dakika: boolean;
  vitrin: boolean;
  vitrinMod: "suresiz" | "tarih";
  vitrinBitis: string;
  push: boolean;
  pushBaslik: string;
  pushMetin: string;
  pushKitle: PushKitle;
  pushKategoriler: string[];
  pushSehirler: string[];
  pushPlatform: Platform[];
  yorum_acik: boolean;
  cocuk: "evet" | "hayir";
  cocukSebep: string;
  city_id: string;
  zaman: "hemen" | "planla";
  tarih: string;
  ceviriler: Record<string, Ceviri>;
}

export function bosForm(): Form {
  return {
    id: null, category_id: "", title: "", summary: "", tags: [], tagInput: "", body: "",
    cover: null, caption: "", medya: [], by: "kaynak", source_id: "", author_id: "",
    son_dakika: false, vitrin: false, vitrinMod: "suresiz", vitrinBitis: "",
    push: false, pushBaslik: "", pushMetin: "", pushKitle: "herkes", pushKategoriler: [], pushSehirler: [],
    pushPlatform: ["ios", "android", "web"],
    yorum_acik: true, cocuk: "evet", cocukSebep: "", city_id: "", zaman: "hemen", tarih: "", ceviriler: {},
  };
}

export function kelimeSayisi(t: string): number {
  return t.replace(/^#{2,3}\s+/gm, "").trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Metin → gövde blokları. Boş satır paragrafı ayırır; "## " ile başlayan
 * paragraf ara başlık (sitedeki ve düzenleyicideki kuralın aynısı).
 */
export function blokla(metin: string): { type: string; text: string }[] {
  return metin
    .split(/\n{2,}/)
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => {
      const b = /^#{2,3}\s+([\s\S]+)$/.exec(x);
      return b
        ? { type: "heading", text: b[1].replace(/\s*\n\s*/g, " ").trim() }
        : { type: "paragraph", text: x };
    })
    .filter((b) => b.text.length > 0);
}

/**
 * Gövde blokları → düzenleyici metni (blokla'nın tersi, 45): paragraflar boş satırla,
 * ara başlık "## " ile. Yazarın onay bekleyen sürümü (article_drafts.body) forma böyle açılır.
 */
export function bloklardanMetin(bloklar: unknown): string {
  if (!Array.isArray(bloklar)) return "";
  return bloklar
    .map((b) => {
      if (!b || typeof b !== "object") return "";
      const o = b as Record<string, unknown>;
      const ham = typeof o.text === "string" ? o.text
        : typeof o.content === "string" ? o.content
        : typeof o.html === "string" ? o.html.replace(/<[^>]+>/g, " ") : "";
      const m = ham.trim();
      if (!m) return "";
      return o.type === "heading" ? `## ${m.replace(/\s*\n\s*/g, " ")}` : m;
    })
    .filter(Boolean)
    .join("\n\n");
}

/** "4 Ara 2026 14:30" */
export function tarihYaz(v: string): string {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" }).replace(/\./g, "")
    + " " + d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
}

/** datetime-local değeri geçmişte mi */
export function gecmisMi(v: string): boolean {
  const d = new Date(v);
  return !Number.isNaN(d.getTime()) && d.getTime() < Date.now();
}

/* ---- Küçük parçalar (prototipteki ortak kalıplar) ------------------ */

/** Prototipin satır içi SVG yolları */
export function Yol({ d, boyut = 18, kalinlik = 1.9, dolgu = "none", className }: {
  d: string; boyut?: number; kalinlik?: number; dolgu?: string; className?: string;
}) {
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 24 24" fill={dolgu} style={{ fill: dolgu }} stroke="currentColor" strokeWidth={kalinlik}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d={d} />
    </svg>
  );
}

export const IC = {
  bell: "M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  chat: "M4 5h16v11H8l-4 4z",
  push: "M7 3h10v18H7zM11 18h2",
  img: "M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M15 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2",
  vid: "M4 6h11v12H4zM15 10l5-3v10l-5-3",
  aud: "M9 18V6l10-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  oynat: "M8 5.5v13l11-6.5z",
  yukle: "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4",
  cop: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  tik: "M5 12.5l4.5 4.5L19 7",
  konum: "M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  asagi: "M6 9l6 6 6-6",
  ileri: "M9 6l6 6-6 6",
  geri: "M15 6l-6 6 6 6",
  kapat: "M6 6l12 12M18 6 6 18",
  ara: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  cocuk: "M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 22v-7l-2-1 2-5h8l2 5-2 1v7M10 22v-4h4v4",
  ceviri: "M4 6h8M8 4v2c0 4-2 7-5 8M5 10c1 2 3 4 6 5M13 20l4-9 4 9M14.5 17h5",
  yildiz: "M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z",
} as const;

/** Hap seçici (prototipteki `pill`): seçili koyu, diğerleri şeffaf */
export function Hap<T extends string>({ secenekler, deger, onSec, className, tam = false }: {
  secenekler: { v: T; ad: string; pasif?: boolean }[];
  deger: T;
  onSec: (v: T) => void;
  className?: string;
  /** Eşit sütunlu (tam genişlik) */
  tam?: boolean;
}) {
  return (
    <div role="radiogroup" className={cn("rounded-full bg-yuzey-2 p-1", tam ? "grid" : "flex w-fit flex-wrap", className)}
      style={tam ? { gridTemplateColumns: `repeat(${secenekler.length}, minmax(0, 1fr))` } : undefined}>
      {secenekler.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={deger === o.v} disabled={o.pasif}
          onClick={() => !o.pasif && onSec(o.v)}
          className={cn(
            "h-10 cursor-pointer rounded-full px-[18px] text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-orman/40",
            deger === o.v ? "bg-orman text-orman-yazi" : "bg-transparent text-orman",
            o.pasif && "cursor-not-allowed opacity-45",
          )}>
          {o.ad}
        </button>
      ))}
    </div>
  );
}

/** Anahtarlı satır (prototipteki `pubToggles`) */
export function AnahtarSatiri({ ad, aciklama, ikon, acik, tehlike = false, onDegis, pasif = false }: {
  ad: string; aciklama: string; ikon: string; acik: boolean; tehlike?: boolean;
  onDegis: () => void; pasif?: boolean;
}) {
  return (
    <button type="button" role="switch" aria-checked={acik} onClick={onDegis}
      className={cn("flex w-full cursor-pointer items-center gap-3.5 rounded-[14px] px-3.5 py-3 text-left outline-none hover:bg-yuzey focus-visible:ring-2 focus-visible:ring-orman/40",
        pasif && "opacity-60")}>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full",
        acik ? (tehlike ? "bg-hata-zemin text-destructive" : "bg-nane text-orman") : "bg-yuzey-2 text-yazi-2")}>
        <Yol d={ikon} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{ad}</span>
        <span className="text-[13px] text-yazi-2">{aciklama}</span>
      </span>
      <span className={cn("h-8 w-[52px] shrink-0 rounded-full p-[3px] transition-colors",
        acik ? (tehlike ? "bg-destructive" : "bg-orman") : "bg-input")}>
        <span className="block size-[26px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,.18)] transition-transform duration-300 [transition-timing-function:cubic-bezier(.3,1.4,.5,1)]"
          style={{ transform: `translateX(${acik ? 20 : 0}px)` }} />
      </span>
    </button>
  );
}

/** Adım kartı: akışta çerçevesiz, ortalı */
export function Alan({ etiket, sag, children, className }: {
  etiket?: React.ReactNode; sag?: React.ReactNode; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {(etiket || sag) && (
        <div className="flex items-center justify-between gap-2.5">
          {etiket && <span className="text-sm font-semibold">{etiket}</span>}
          {sag}
        </div>
      )}
      {children}
    </div>
  );
}

export const girdiSinifi =
  "rounded-[10px] border border-input bg-background px-4 outline-none transition-[border-color,box-shadow] focus:border-orman focus:shadow-[0_0_0_1px_var(--orman)] placeholder:text-yazi-4";

export function HataSatiri({ children }: { children: React.ReactNode }) {
  return <span role="alert" className="text-sm font-semibold text-destructive">{children}</span>;
}
