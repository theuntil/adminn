"use client";
/**
 * Kişi sayfası (46) — ortak parçalar: renkler, kart, düğme, rozet, satır, liste kancası, onay ve görsel adresi.
 * Tasarım panelin Wise dili: beyaz kart (24 px köşe), yeşil birincil düğme, gri ikincil, kırmızı tehlike.
 */
import React from "react";

import type { SupabaseClient } from "@supabase/supabase-js";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { kapakAdres, type MedyaSatiri } from "@/lib/medya-adres";
import { basHarfler, gorselAdresi, listeOku, sayiMetni, type KapakNesnesi, type ListeSatirlari, type ListeTuru, type Ton } from "@/lib/kisi";
import type { PanelApi } from "@/components/admin/bildirim/ortak";

export const R = {
  koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", yazi: "#0E0F0C", gri: "#454745", soluk: "#6A6C6A", zemin: "var(--kb-notr-acik, #F6F7F4)",
  kul: "var(--kb-notr, #EDF0EA)", cizgi: "#E8EAE5", kirmizi: "#A11F26", kirmiziZemin: "#FBE6E7", sari: "#6B4500", sariZemin: "#FFF1D1",
  mavi: "#0B4F55", maviZemin: "#DDF3F3", yesilZemin: "var(--kb-yumusak, #E2F6D5)",
};

export const TON: Record<Ton, [string, string]> = {
  iyi: ["var(--kb-basari-zemin, #E2F6D5)", "var(--kb-basari-yazi, #163300)"], uyari: [R.sariZemin, R.sari], kotu: [R.kirmiziZemin, R.kirmizi], notr: [R.kul, R.gri], bilgi: [R.maviZemin, R.mavi],
};

export const hata = (e: unknown): string =>
  hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));

export function cdn(): string {
  return typeof window !== "undefined" ? (window.__KB_CONFIG?.cdnBase ?? "") : "";
}

export function kapakUrl(k: KapakNesnesi | null): string | null {
  if (!k) return null;
  const u = kapakAdres(cdn(), k as unknown as MedyaSatiri, "thumb");
  return u || null;
}

export function sbAl(api: PanelApi): SupabaseClient {
  const sb = api.sb();
  if (!sb) throw new Error("Oturum yok; sayfayı yenileyin");
  return sb;
}

/** RPC: hata metniyle reddeder */
export async function cagir<T = unknown>(api: PanelApi, ad: string, arg?: Record<string, unknown>): Promise<T> {
  const { data, error } = await sbAl(api).rpc(ad, arg ?? {});
  if (error) throw new Error(hataMetni(error));
  return data as T;
}

type Onay = (baslik: string, metin: string, dugme: string, tamam: () => void, ton?: "danger" | "neutral") => void;
export function onayOku(x: unknown): Onay {
  const c = (x as { confirm?: unknown } | null | undefined)?.confirm;
  if (typeof c === "function") return c as Onay;
  return (baslik, metin, _d, tamam) => { if (typeof window !== "undefined" && window.confirm(`${baslik}\n\n${metin}`)) tamam(); };
}

/* ── görsel parçalar ── */

export const kart: React.CSSProperties = {
  background: "#fff", border: `1px solid ${R.cizgi}`, borderRadius: 24, padding: 24, minWidth: 0,
  boxShadow: "0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04)", display: "flex", flexDirection: "column", gap: 16,
};

export function dugme(tur: "ana" | "ikincil" | "tehlike" | "hayalet" = "ikincil", kucuk = false): React.CSSProperties {
  return {
    height: kucuk ? 34 : 42, padding: kucuk ? "0 14px" : "0 18px", borderRadius: 999, border: "none", cursor: "pointer",
    whiteSpace: "nowrap", fontSize: kucuk ? 13 : 14, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 6,
    flex: "none", fontFamily: "inherit",
    background: tur === "ana" ? R.acik : tur === "tehlike" ? R.kirmiziZemin : tur === "hayalet" ? "transparent" : R.kul,
    color: tur === "tehlike" ? R.kirmizi : R.koyu,
  };
}

export const girdi: React.CSSProperties = {
  width: "100%", minWidth: 0, height: 48, padding: "0 14px", borderRadius: 12, border: "1px solid #C9CCC5",
  background: "#fff", fontSize: 15, color: R.yazi, outline: "none", fontFamily: "inherit", boxSizing: "border-box",
};

export function Simge({ d, boyut = 18, kalin = 1.9 }: { d: string; boyut?: number; kalin?: number }) {
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={kalin} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
      <path d={d} />
    </svg>
  );
}

export const IKON = {
  kisi: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  at: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-4 7.5",
  posta: "M3 6h18v12H3zM3 7l9 6 9-6",
  telefon: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  konum: "M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  anahtar: "M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0 1 15 7z",
  kalkan: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  cikis: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  engel: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8",
  goz: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  cop: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  kalem: "M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 6.5l3 3",
  kamera: "M4 7h3l2-3h6l2 3h3v12H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  yorum: "M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.6A8 8 0 1 1 21 12z",
  kalp: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  yer: "M6 4h12v17l-6-4-6 4z",
  ekle: "M15 19a6 6 0 0 0-12 0M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6",
  bayrak: "M5 21V4h11l-1.5 4L16 12H5",
  belge: "M7 3h7l5 5v13H7zM14 3v5h5",
  gonder: "M4 12l16-8-6 16-2.5-6.5z",
  ayar: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  saat: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  cihaz: "M4 5h16v10H4zM8 19h8M12 15v4",
  mobil: "M7 3h10v18H7zM11 18h2",
  zil: "M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
  dis: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  tamam: "M5 12.5l4.5 4.5L19 7",
  kapat: "M6 6l12 12M18 6L6 18",
  ok: "M9 6l6 6-6 6",
  arti: "M12 5v14M5 12h14",
  kilit: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  baglanti: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  dunya: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z",
  yenile: "M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5",
  grafik: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  nabiz: "M3 12h4l3-8 4 16 3-8h4",
};

export function Rozet({ ton = "notr", children, title }: { ton?: Ton; children: React.ReactNode; title?: string }) {
  const [bg, fg] = TON[ton];
  return (
    <span title={title} style={{ height: 26, padding: "0 10px", borderRadius: 999, background: bg, color: fg, fontSize: 12.5, fontWeight: 700,
      display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap", flex: "none" }}>{children}</span>
  );
}

export function Avatar({ ad, url, boyut = 40, renk = R.kul }: { ad: string; url: string | null; boyut?: number; renk?: string }) {
  const [bozuk, setBozuk] = React.useState(false);
  React.useEffect(() => setBozuk(false), [url]);
  return (
    <span aria-hidden="true" style={{ width: boyut, height: boyut, borderRadius: 999, background: renk, color: R.koyu, flex: "none", overflow: "hidden",
      display: "grid", placeItems: "center", fontWeight: 700, fontSize: Math.round(boyut * 0.36) }}>
      {url && !bozuk ? <img src={url} alt="" onError={() => setBozuk(true)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : basHarfler(ad)}
    </span>
  );
}

export function KisiAvatari({ ad, avatarKey, avatarTam, boyut = 40 }: { ad: string; avatarKey: string | null; avatarTam: string | null; boyut?: number }) {
  return <Avatar ad={ad} url={gorselAdresi(cdn(), avatarKey, avatarTam)} boyut={boyut} />;
}

/** Kart başlığı — 49: Ayarlar kartlarıyla aynı düzen (solda simge dairesi, başlık, açıklama, sağda düğmeler) */
export function KartBasligi({ baslik, alt, sag, simge }: { baslik: string; alt?: React.ReactNode; sag?: React.ReactNode; simge?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px 14px", flexWrap: "wrap" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, flex: "1 1 220px", minWidth: 0 }}>
        {simge ? (
          <span aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 999, background: R.kul, color: R.koyu, display: "grid", placeItems: "center", flex: "none" }}>
            <Simge d={simge} boyut={21} />
          </span>
        ) : null}
        <div style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600, letterSpacing: "-0.01em", color: R.yazi }}>{baslik}</h3>
          {alt ? <span style={{ fontSize: 14, color: R.soluk, lineHeight: 1.45 }}>{alt}</span> : null}
        </div>
      </div>
      {sag ? <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>{sag}</div> : null}
    </div>
  );
}

/**
 * Bilgi satırı: simge, ad, değer, sağda isteğe bağlı düğme.
 * 49: `git` verilirse bütün satır bir bağlantı gibi çalışır (Wise listesi: sağda ok), ilgili bölümü açar.
 */
export function BilgiSatiri({ simge, ad, deger, alt, eylem, git, gitAd, ton }: {
  simge: string; ad: string; deger: React.ReactNode; alt?: React.ReactNode; eylem?: React.ReactNode;
  git?: () => void; gitAd?: string; ton?: "kotu" | "uyari";
}) {
  const renk = ton === "kotu" ? [R.kirmiziZemin, R.kirmizi] : ton === "uyari" ? [R.sariZemin, R.sari] : [R.kul, R.koyu];
  const ic = (
    <>
      <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 999, background: renk[0], color: renk[1], display: "grid", placeItems: "center", flex: "none" }}>
        <Simge d={simge} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: "1 1 180px", minWidth: 0 }}>
        <span style={{ fontSize: 13, color: R.soluk }}>{ad}</span>
        <span style={{ fontSize: 15, fontWeight: 600, color: R.yazi, overflowWrap: "anywhere" }}>{deger}</span>
        {alt ? <span style={{ fontSize: 12.5, color: R.soluk, lineHeight: 1.4 }}>{alt}</span> : null}
      </span>
    </>
  );
  const satir: React.CSSProperties = { display: "flex", alignItems: "center", gap: "10px 14px", padding: "12px 4px", borderTop: `1px solid ${R.cizgi}`, minWidth: 0 };
  if (git && !eylem) {
    return (
      <button type="button" onClick={git} aria-label={gitAd} className="kb-kisi-git"
        style={{ border: "none", ...satir, width: "100%", background: "transparent", textAlign: "left", font: "inherit", color: "inherit", cursor: "pointer" }}>
        {ic}
        <span aria-hidden="true" style={{ color: R.soluk, flex: "none", display: "grid", placeItems: "center" }}><Simge d={IKON.ok} boyut={18} /></span>
      </button>
    );
  }
  return (
    <div style={{ ...satir, flexWrap: "wrap" }}>
      {ic}
      {/* dar ekranda düğmeler alt satıra iner (yana taşmaz) */}
      {eylem ? <span style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end", flex: "0 1 auto", maxWidth: "100%", marginLeft: "auto" }}>{eylem}</span> : null}
    </div>
  );
}

export function Bos({ simge, baslik, metin }: { simge: string; baslik: string; metin?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "36px 16px", textAlign: "center", color: R.soluk }}>
      <span style={{ width: 56, height: 56, borderRadius: 999, background: R.zemin, color: R.koyu, display: "grid", placeItems: "center" }}>
        <Simge d={simge} boyut={24} />
      </span>
      <strong style={{ fontSize: 15, color: R.yazi }}>{baslik}</strong>
      {metin ? <span style={{ fontSize: 13.5, maxWidth: 380, lineHeight: 1.5 }}>{metin}</span> : null}
    </div>
  );
}

export function Uyari({ ton = "uyari", children }: { ton?: Ton; children: React.ReactNode }) {
  const [bg, fg] = TON[ton];
  return <div role={ton === "kotu" ? "alert" : "status"} style={{ padding: "12px 16px", borderRadius: 16, background: bg, color: fg, fontSize: 14, lineHeight: 1.45 }}>{children}</div>;
}

export function Yukleniyor({ satir = 4 }: { satir?: number }) {
  return (
    <div role="status" aria-label="Yükleniyor" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {Array.from({ length: satir }, (_, i) => (
        <div key={i} style={{ display: "flex", gap: 12, padding: "12px 4px", alignItems: "center" }}>
          <span style={{ width: 40, height: 40, borderRadius: 12, background: R.kul, flex: "none" }} />
          <span style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
            <span style={{ height: 12, width: `${60 - i * 7}%`, borderRadius: 6, background: R.kul }} />
            <span style={{ height: 10, width: `${85 - i * 9}%`, borderRadius: 5, background: "#F0F1EE" }} />
          </span>
        </div>
      ))}
    </div>
  );
}

/** Basılınca meşgul olan düğme (çift tıklama işlemi iki kez yapmaz) */
export function IslemDugmesi({ tur = "ikincil", kucuk = true, simge, children, calis, kapali, title }: {
  tur?: "ana" | "ikincil" | "tehlike" | "hayalet"; kucuk?: boolean; simge?: string; children: React.ReactNode;
  calis: () => Promise<unknown> | void; kapali?: boolean; title?: string;
}) {
  const [mesgul, setMesgul] = React.useState(false);
  const canli = React.useRef(true);
  React.useEffect(() => () => { canli.current = false; }, []);
  return (
    <button type="button" title={title} disabled={kapali || mesgul} aria-busy={mesgul || undefined}
      onClick={() => {
        const r = calis();
        if (r && typeof (r as Promise<unknown>).finally === "function") {
          setMesgul(true);
          void (r as Promise<unknown>).catch(() => undefined).finally(() => { if (canli.current) setMesgul(false); });
        }
      }}
      style={{ ...dugme(tur, kucuk), opacity: kapali ? 0.5 : 1, cursor: kapali ? "not-allowed" : mesgul ? "progress" : "pointer" }}>
      {mesgul ? <span className="kb-donen" aria-hidden="true" /> : simge ? <Simge d={simge} boyut={15} kalin={2.1} /> : null}
      {children}
    </button>
  );
}

/* ── sayfalı liste kancası ── */

export interface ListeDurumu<T> {
  satirlar: T[]; toplam: number; yukleniyor: boolean; hata: string | null; okunamadi: boolean;
  daha: () => void; yenile: () => void; dahaVar: boolean;
}

export function useKisiListesi<K extends ListeTuru>(api: PanelApi | null, id: string, tur: K, acik: boolean, boyut = 20): ListeDurumu<ListeSatirlari[K]> {
  const [satirlar, setSatirlar] = React.useState<ListeSatirlari[K][]>([]);
  const [toplam, setToplam] = React.useState(0);
  const [sayfa, setSayfa] = React.useState(0);
  const [yukleniyor, setYukleniyor] = React.useState(false);
  const [hataMetniD, setHata] = React.useState<string | null>(null);
  const [okunamadi, setOkunamadi] = React.useState(false);
  const istek = React.useRef(0);

  const getir = React.useCallback(async (s: number, ekle: boolean) => {
    if (!api) return;
    const no = ++istek.current;
    setYukleniyor(true);
    setHata(null);
    try {
      const v = listeOku(tur, await cagir(api, "admin_hesap_liste", { p: { id, tur, sayfa: s, boyut } }));
      if (no !== istek.current) return;
      setSatirlar((once) => (ekle ? [...once, ...v.satirlar] : v.satirlar));
      setToplam(v.toplam);
      setSayfa(s);
      setOkunamadi(v.okunamadi);
    } catch (e) {
      if (no === istek.current) setHata(hata(e));
    } finally {
      if (no === istek.current) setYukleniyor(false);
    }
  }, [api, id, tur, boyut]);

  React.useEffect(() => {
    if (acik && sayfa === 0) void getir(1, false);
  }, [acik, sayfa, getir]);
  React.useEffect(() => { setSatirlar([]); setSayfa(0); setToplam(0); }, [id]);

  return {
    satirlar, toplam, yukleniyor, hata: hataMetniD, okunamadi,
    dahaVar: satirlar.length < toplam,
    daha: () => { if (!yukleniyor) void getir(sayfa + 1, true); },
    yenile: () => { void getir(1, false); },
  };
}

export function DahaFazla({ l }: { l: Pick<ListeDurumu<unknown>, "dahaVar" | "yukleniyor" | "daha" | "satirlar" | "toplam"> }) {
  if (!l.dahaVar) return null;
  return (
    <div style={{ display: "flex", justifyContent: "center", paddingTop: 8 }}>
      <button type="button" onClick={l.daha} disabled={l.yukleniyor} style={{ ...dugme("ikincil"), minWidth: 200, justifyContent: "center" }}>
        {l.yukleniyor ? <span className="kb-donen" aria-hidden="true" /> : null}
        Daha fazla göster · {l.satirlar.length}/{l.toplam}
      </button>
    </div>
  );
}

/**
 * 48: bölüm seçici (Wise) — `ana`: gri zemin üstünde beyaz seçili parça (Ekip sayfasıyla aynı);
 * `alt`: çipler (Kullanıcılar süzgeçleriyle aynı), sayı yanında. Ok tuşları, Home ve End ile gezilir;
 * yalnız seçili sekme sekme sırasındadır (WAI-ARIA sekme deseni).
 */
/** `tur`: ana (açık seçili), alt (süzgeç hapları), sayfa (67: sayfa sekmeleri — Bildirimler ve Yapay zekâ gibi koyu seçili) */
export function SekmeCubugu<T extends string>({ kimlik, etiket, tur, secili, sec, secenekler }: {
  kimlik: string; etiket: string; tur: "ana" | "alt" | "sayfa"; secili: T; sec: (k: T) => void;
  secenekler: Array<{ kod: T; ad: string; sayi?: number | null }>;
}) {
  const dugmeler = React.useRef(new Map<string, HTMLButtonElement>());
  /* dar ekranda yana kayan şeritte seçili sekme görünür kalsın (adresten ya da sayı kutusundan açılınca da) */
  React.useEffect(() => {
    const el = dugmeler.current.get(secili);
    const kap = el?.parentElement;
    if (!el || !kap || kap.scrollWidth <= kap.clientWidth + 1) return;
    const r = kap.getBoundingClientRect();
    const d = el.getBoundingClientRect();
    if (d.left < r.left) kap.scrollLeft += d.left - r.left - 16;
    else if (d.right > r.right) kap.scrollLeft += d.right - r.right + 16;
  }, [secili]);
  const tus = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    const son = secenekler.length - 1;
    const yeni = e.key === "ArrowRight" ? (i >= son ? 0 : i + 1) : e.key === "ArrowLeft" ? (i <= 0 ? son : i - 1)
      : e.key === "Home" ? 0 : e.key === "End" ? son : -1;
    if (yeni < 0) return;
    e.preventDefault();
    const hedef = secenekler[yeni];
    if (!hedef) return;
    sec(hedef.kod);
    dugmeler.current.get(hedef.kod)?.focus();
  };
  const ana = tur === "ana";
  if (tur === "sayfa") {
    return (
      <div role="tablist" aria-label={etiket} className="kb-sayfa-sekmeler">
        {secenekler.map((o, i) => {
          const s = o.kod === secili;
          return (
            <button key={o.kod} ref={(el) => { if (el) dugmeler.current.set(o.kod, el); else dugmeler.current.delete(o.kod); }}
              type="button" role="tab" id={`${kimlik}-${o.kod}`} aria-selected={s} aria-controls={`${kimlik}-panel`} tabIndex={s ? 0 : -1}
              onClick={() => sec(o.kod)} onKeyDown={(e) => tus(e, i)} className="kb-sayfa-sekme">
              {o.ad}
              {o.sayi !== null && o.sayi !== undefined ? <span className="kb-sayfa-sekme-sayi">{sayiMetni(o.sayi)}</span> : null}
            </button>
          );
        })}
      </div>
    );
  }
  return (
    <div role="tablist" aria-label={etiket} className={ana ? "kb-kisi-bolumler" : "kb-kisi-altlar"}
      style={ana
        ? { display: "flex", gap: 2, padding: 4, borderRadius: 999, background: R.kul, alignSelf: "flex-start", maxWidth: "100%", overflowX: "auto", scrollbarWidth: "none" }
        : { display: "flex", gap: 8, flexWrap: "wrap" }}>
      {secenekler.map((o, i) => {
        const s = o.kod === secili;
        return (
          <button key={o.kod} ref={(el) => { if (el) dugmeler.current.set(o.kod, el); else dugmeler.current.delete(o.kod); }}
            type="button" role="tab" id={`${kimlik}-${o.kod}`} aria-selected={s} aria-controls={`${kimlik}-panel`} tabIndex={s ? 0 : -1}
            onClick={() => sec(o.kod)} onKeyDown={(e) => tus(e, i)}
            style={ana
              ? { height: 40, padding: "0 16px", borderRadius: 999, border: "none", flex: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: 600,
                  whiteSpace: "nowrap", color: R.koyu, background: s ? "#fff" : "transparent", boxShadow: s ? "0 1px 4px rgba(0,0,0,.08)" : "none",
                  transition: "background-color .2s ease, box-shadow .2s ease" }
              : { height: 36, padding: "0 14px", borderRadius: 999, border: "none", flex: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: 600,
                  whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: 6, color: s ? "#fff" : R.koyu, background: s ? R.koyu : R.kul,
                  transition: "background-color .2s ease, color .2s ease" }}>
            {o.ad}
            {!ana && o.sayi !== null && o.sayi !== undefined ? <span style={{ opacity: 0.7 }}>{sayiMetni(o.sayi)}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
