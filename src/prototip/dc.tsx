"use client";
/**
 * PROTOTİP ÇALIŞMA ZAMANI — Claude Design `.dc.html` şablonlarının React karşılığı.
 *
 * Panel, MASTER_DOCUMENTATION/SOURCE'taki prototipin BİREBİR çevirisidir:
 * şablonlar `scripts/prototip/dc2tsx.py` ile `sablon/*.tsx`e otomatik çevrilir
 * (elle düzenlenmez), mantık sınıfları `bilesen/*.tsx`te (prototipten alınıp
 * gerçek veriye uyarlanır). Bu dosya şablonların kullandığı yardımcılar:
 *
 *   a(x)   öznitelik/biçem içi bağlama (boş → "")
 *   c(x)   metin çocuğu (dize/sayı; boolean ve boş çizilmez)
 *   ok(x)  <sc-if> koşulu (JS doğruluğu)
 *   L(x)   <sc-for> listesi (dizi değilse boş)
 *   S(css) satır içi biçem dizgisi → React biçem nesnesi (önbellekli)
 *   H(tür, css)  style-hover / style-focus / style-active → sınıf adı
 *   cx(...) sınıf adlarını birleştir
 *   Dc     <dc-import name="…"> (kayıttan bileşen)
 *   kapsam(bu)  şablon kapsamı: renderVals() + props + örnek yöntemleri
 */
import React from "react";

/** Prototipin `DCLogic` taban sınıfı: React sınıf bileşeni (state, setState, props, yaşam döngüsü) */
export class DCLogic<P = Record<string, any>, S = Record<string, any>> extends React.Component<P & Record<string, any>, S & Record<string, any>> {}

const BOS: readonly unknown[] = Object.freeze([]);

export function a(x: unknown): string {
  return x === null || x === undefined ? "" : String(x);
}

export function c(x: unknown): React.ReactNode {
  if (x === null || x === undefined || typeof x === "boolean") return null;
  if (typeof x === "string" || typeof x === "number") return x;
  if (React.isValidElement(x)) return x;
  return String(x);
}

export function ok(x: unknown): boolean {
  return !!x;
}

export function L(x: unknown): any[] {
  return Array.isArray(x) ? x : (BOS as any[]);
}

export function cx(...p: unknown[]): string | undefined {
  const s = p.filter((x) => typeof x === "string" && x).join(" ");
  return s || undefined;
}

/* ── Satır içi biçem ─────────────────────────────────────────────── */

/** "a:b;c:url(x;y)" → [["a","b"],["c","url(x;y)"]] — tırnak ve parantez içindeki ; bölmez */
export function cssCiftleri(css: string): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  let bas = 0;
  let derin = 0;
  let q: string | null = null;
  const ekle = (parca: string) => {
    const k = parca.indexOf(":");
    if (k < 0) return;
    const ad = parca.slice(0, k).trim();
    const deger = parca.slice(k + 1).trim();
    if (ad && deger !== "") out.push([ad, deger]);
  };
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (q) {
      if (ch === q && css[i - 1] !== "\\") q = null;
      continue;
    }
    if (ch === '"' || ch === "'") q = ch;
    else if (ch === "(") derin++;
    else if (ch === ")") derin = Math.max(0, derin - 1);
    else if (ch === ";" && derin === 0) {
      ekle(css.slice(bas, i));
      bas = i + 1;
    }
  }
  ekle(css.slice(bas));
  return out;
}

function deve(s: string): string {
  return s.replace(/-([a-z])/g, (_, h: string) => h.toUpperCase());
}

/** CSS özellik adı → React adı (--değişken olduğu gibi; satıcı önekleri React kuralıyla) */
export function reactOzellik(ad: string): string {
  if (ad.startsWith("--")) return ad;
  const k = ad.toLowerCase();
  if (k.startsWith("-ms-")) return "ms" + deve(k.slice(3));
  if (k.startsWith("-webkit-")) return "Webkit" + deve(k.slice(7)).replace(/^./, (h) => h.toUpperCase()).slice(0);
  if (k.startsWith("-moz-")) return "Moz" + deve(k.slice(4)).replace(/^./, (h) => h.toUpperCase()).slice(0);
  return deve(k);
}

const biçemOnbellek = new Map<string, React.CSSProperties>();

export function S(css: string): React.CSSProperties {
  let o = biçemOnbellek.get(css);
  if (o) return o;
  const n: Record<string, string> = {};
  for (const [ad, deger] of cssCiftleri(css)) {
    const r = reactOzellik(ad);
    /* "-webkit-x" → "WebkitX": deve() ilk harfi küçük bırakır; düzelt */
    n[r.startsWith("Webkit") || r.startsWith("Moz") ? r.replace(/^(Webkit|Moz)(.)/, (_, o1: string, h: string) => o1 + h.toUpperCase()) : r] = deger;
  }
  o = n as React.CSSProperties;
  if (biçemOnbellek.size > 5000) biçemOnbellek.clear();
  biçemOnbellek.set(css, o);
  return o;
}

/* ── Sözde sınıf biçemleri (style-hover/focus/active) ─────────────── */

const kurallar = new Set<string>();
let durumSayfasi: CSSStyleSheet | null = null;

function ozet(s: string): string {
  /* FNV-1a 32 bit */
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

/**
 * Satır içi biçemin üstüne çıkabilmek için kurallar `!important`; sınıf adı
 * dizgiden türetildiği için sunucu ve tarayıcıda aynı (hidrasyon uyumlu).
 */
export function H(tur: "hover" | "focus" | "active", css: string): string | undefined {
  if (!css || !css.trim()) return undefined;
  const ad = "dc" + tur[0] + ozet(tur + "|" + css);
  if (typeof document !== "undefined" && !kurallar.has(ad)) {
    kurallar.add(ad);
    try {
      if (!durumSayfasi) {
        const el = document.createElement("style");
        el.id = "dc-durum";
        document.head.appendChild(el);
        durumSayfasi = el.sheet;
      }
      const govde = cssCiftleri(css).map(([k, v]) => `${k}:${v} !important`).join(";");
      durumSayfasi?.insertRule(`.${ad}:${tur}{${govde}}`, durumSayfasi.cssRules.length);
    } catch {
      /* geçersiz biçem: yok say (prototip de çizmezdi) */
    }
  }
  return ad;
}

/* ── <dc-import> ─────────────────────────────────────────────────── */

let kayit: Record<string, React.ComponentType<any>> = {};

export function dcKaydet(k: Record<string, React.ComponentType<any>>): void {
  kayit = { ...kayit, ...k };
}

export function Dc({ ad, ...p }: { ad: string } & Record<string, any>) {
  const C = kayit[ad];
  if (!C) return null;
  return <C {...p} />;
}

/* ── Şablon kapsamı ──────────────────────────────────────────────── */

export function kapsam(bu: any): any {
  const vals = (typeof bu.renderVals === "function" ? bu.renderVals() : null) || {};
  const props = bu.props || {};
  return new Proxy(vals, {
    get(t: any, k: string | symbol) {
      if (typeof k !== "string") return undefined;
      if (k in t) return t[k];
      if (k in props) return props[k];
      /* GERÇEK: prototipte "g" (örnek marka) yazan logo kutuları sitenin baş harfini gösterir */
      if (k === "siteBasHarf") {
        const ad = String(props.db?.settings?.siteName || (globalThis as any).__KB_CONFIG?.siteName || "").trim();
        return (ad[0] || "•").toLocaleUpperCase("tr");
      }
      /* 52: bildirim önizlemelerindeki uygulama simgesi (Mobil uygulama › Web tanıtımı); yoksa "" ve baş harf görünür */
      if (k === "uygulamaSimgesi") return String(props.db?.settings?.appIcon || "");
      const x = bu[k];
      return typeof x === "function" ? x.bind(bu) : x;
    },
  });
}
