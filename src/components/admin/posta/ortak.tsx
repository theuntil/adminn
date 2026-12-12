"use client";
/**
 * Posta ekranlarının ortak parçaları (yama 317i · 30s): Mail sayfası (web postası, hesaplar, kayıt) ve
 * Ayarlar › E-posta (bağlantı, gönderen, DNS). Panelin görsel dili: koyu yeşil #163300, açık yeşil #9FE870.
 */
import React from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

import { apiOku, type PanelApi } from "@/components/admin/bildirim/ortak";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { izinVar } from "@/lib/yetki";
import type { Ton } from "@/lib/posta-yonetim";

export const R = {
  koyu: "#163300", acik: "#9FE870", gri: "#454745", soluk: "#6A6C6A", zemin: "#F6F7F4", yuzey: "#EDF0EA", cizgi: "#E8EAE5",
  cerceve: "#C9CCC5", kirmizi: "#A11F26", kirmiziZemin: "#FBE6E7", sari: "#6B4500", sariZemin: "#FFF1D1", yesilZemin: "#E2F6D5", yazi: "#0E0F0C",
};

/** Kabuğun api nesnesinden posta ekranlarının kullandığı kısım */
export interface PostaApi extends PanelApi {
  yenile: () => Promise<unknown> | unknown;
  setDb: (anahtar: string, deger: unknown) => void;
  confirm?: (baslik: string, metin: string, dugme: string, tamam: () => void, ton?: "danger" | "neutral") => void;
}

export function postaApiOku(x: unknown): PostaApi | null {
  const a = apiOku(x);
  if (!a) return null;
  const p = x as Partial<PostaApi>;
  return {
    ...a,
    sb: a.sb, ben: a.ben, go: a.go, toast: a.toast,
    yenile: typeof p.yenile === "function" ? p.yenile : () => undefined,
    setDb: typeof p.setDb === "function" ? p.setDb : () => undefined,
    confirm: typeof p.confirm === "function" ? p.confirm : undefined,
  };
}

/**
 * Kabuk her çizimde yeni bir api nesnesi verebilir: kimliği sabit bir ön yüz (hep en son api'ye gider).
 * Böylece api'ye bağlı geri çağrılar ve etkiler her çizimde yeniden kurulmaz.
 */
export function useSabitPostaApi(x: unknown): PostaApi | null {
  const ref = React.useRef<PostaApi | null>(null);
  ref.current = postaApiOku(x);
  const var_ = ref.current !== null;
  return React.useMemo<PostaApi | null>(() => {
    if (!var_) return null;
    const a = () => ref.current!;
    return {
      sb: () => a().sb(), ben: () => a().ben(), go: (s, id) => a().go(s, id), toast: (t, b, m) => a().toast(t, b, m),
      yenile: () => a().yenile(), setDb: (k, v) => a().setDb(k, v),
      confirm: (b, m, d, f, ton) => { const c = a().confirm; if (c) c(b, m, d, f, ton); else if (typeof window !== "undefined" && window.confirm(`${b}\n\n${m}`)) f(); },
    };
  }, [var_]);
}

export const postaYoneticisi = (api: PanelApi | null): boolean => !!api && izinVar(api.ben()?.izinler, "posta.yonet");
export const ayarYoneticisi = (api: PanelApi | null): boolean => !!api && izinVar(api.ben()?.izinler, "ayar.yonet");

export const hata = (e: unknown): string =>
  e instanceof Error ? e.message : hataMetni(e as VeriHatasi | null);

export function sbAl(api: PanelApi): SupabaseClient {
  const sb = api.sb();
  if (!sb) throw new Error("Oturum yok; sayfayı yenileyin");
  return sb;
}

/** Onay: kabuğun onay penceresi, yoksa tarayıcınınki */
export function onayla(api: PostaApi, baslik: string, metin: string, dugme: string, tamam: () => void, ton: "danger" | "neutral" = "danger"): void {
  if (api.confirm) { api.confirm(baslik, metin, dugme, tamam, ton); return; }
  if (typeof window !== "undefined" && window.confirm(`${baslik}\n\n${metin}`)) tamam();
}

export const dugme = (tur: "ana" | "koyu" | "ikincil" | "tehlike" | "duz" = "ikincil", kucuk = false): React.CSSProperties => ({
  height: kucuk ? 36 : 44, padding: kucuk ? "0 14px" : "0 20px", borderRadius: 999, border: "none", cursor: "pointer",
  whiteSpace: "nowrap", fontSize: kucuk ? 13 : 14, fontWeight: 600, flex: "none", fontFamily: "inherit",
  background: tur === "ana" ? R.acik : tur === "koyu" ? R.koyu : tur === "tehlike" ? R.kirmiziZemin : tur === "duz" ? "transparent" : R.yuzey,
  color: tur === "koyu" ? R.acik : tur === "tehlike" ? R.kirmizi : R.koyu,
});

export const girdi = (hataVar = false): React.CSSProperties => ({
  width: "100%", minWidth: 0, height: 46, padding: "0 14px", borderRadius: 12, border: `1px solid ${hataVar ? R.kirmizi : R.cerceve}`,
  background: "#fff", fontSize: 15, color: R.yazi, outline: "none", fontFamily: "inherit",
});

export const kart: React.CSSProperties = {
  display: "flex", flexDirection: "column", gap: 16, padding: 20, borderRadius: 24, border: `1px solid ${R.cizgi}`, background: "#fff", minWidth: 0,
  /* sekme değişince yumuşak giriş (temel.css: pageIn; hareket azaltmada durur) */
  animation: "pageIn .25s ease",
};

export const baslikStili: React.CSSProperties = { margin: 0, fontFamily: "Wise, Inter, sans-serif", fontSize: 26, lineHeight: 1.1, fontWeight: 400 };

export function Alan({ etiket, hata: h, ipucu, children }: { etiket: string; hata?: string | null; ipucu?: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
      <span style={{ fontSize: 14, fontWeight: 600, color: R.yazi }}>{etiket}</span>
      {children}
      {h ? <span style={{ fontSize: 13, color: R.kirmizi }}>{h}</span> : ipucu ? <span style={{ fontSize: 13, color: R.soluk, lineHeight: 1.4 }}>{ipucu}</span> : null}
    </label>
  );
}

export function Izgara({ children, en = 240 }: { children: React.ReactNode; en?: number }) {
  return <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${en}px), 1fr))`, gap: 14 }}>{children}</div>;
}

const TON_RENK: Record<Ton, [string, string]> = {
  yesil: [R.yesilZemin, R.koyu], sari: [R.sariZemin, R.sari], kirmizi: [R.kirmiziZemin, R.kirmizi], gri: [R.yuzey, R.gri],
};

export function Rozet({ metin, ton = "gri" }: { metin: string; ton?: Ton }) {
  const [bg, fg] = TON_RENK[ton];
  return (
    <span style={{ height: 24, padding: "0 10px", borderRadius: 999, background: bg, color: fg, fontSize: 12, fontWeight: 700,
      display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis" }}>
      {metin}
    </span>
  );
}

export function Uyari({ ton = "sari", children }: { ton?: "sari" | "kirmizi" | "yesil" | "gri"; children: React.ReactNode }) {
  const [bg, fg] = TON_RENK[ton];
  return (
    <div role={ton === "kirmizi" ? "alert" : "status"} style={{ padding: "12px 16px", borderRadius: 16, background: bg, color: fg, fontSize: 14, lineHeight: 1.5, overflowWrap: "anywhere" }}>
      {children}
    </div>
  );
}

/** Posta ekranlarının ortak biçemleri (React 19: aynı href bir kez eklenir) */
export function PostaStili() {
  return (
    <style href="kb-posta" precedence="kb">{
      "@keyframes kbDon{to{transform:rotate(360deg)}}"
      + ".kbp-satir:hover{background:#F6F7F4}"
      + ".kbp-girdi:focus{border-color:#163300!important;box-shadow:0 0 0 1px #163300}"
      + ".kbp-secici:focus-within{outline:2px solid #163300;outline-offset:3px;border-radius:8px}"
      + "@media(max-width:900px){.kbp-iki{grid-template-columns:minmax(0,1fr)!important}.kbp-gizle-m{display:none!important}}"
    }</style>
  );
}

export function Donen({ boyut = 16 }: { boyut?: number }) {
  return (
    <span aria-hidden style={{ width: boyut, height: boyut, borderRadius: 999, border: `2px solid ${R.koyu}`, borderTopColor: "transparent",
      display: "inline-block", animation: "kbDon 0.8s linear infinite", flex: "none" }} />
  );
}

export function KotaCubugu({ yuzde, en = 90 }: { yuzde: number | null; en?: number | string }) {
  const y = yuzde === null ? 0 : Math.max(2, Math.min(100, yuzde));
  return (
    <span aria-hidden style={{ flex: "none", width: en, height: 6, borderRadius: 999, background: R.yuzey, overflow: "hidden", display: "inline-block" }}>
      <span style={{ display: "block", height: "100%", width: `${y}%`, borderRadius: 999, background: (yuzde ?? 0) >= 90 ? "#CB272F" : R.koyu }} />
    </span>
  );
}

const PALET = ["#9FE870", "#FFD7EF", "#E6F0FF", "#FFF1D1", "#E2F6D5", "#FFE4CC", "#E6E0FF", "#EDF0EA"];
export function renk(anahtar: string): string {
  let h = 0;
  for (let i = 0; i < anahtar.length; i++) h = (h * 31 + anahtar.charCodeAt(i)) >>> 0;
  return PALET[h % PALET.length]!;
}

export const basHarf = (ad: string): string =>
  (ad || "?").replace(/@.*$/, "").split(/[\s._-]+/).map((x) => x[0] ?? "").filter(Boolean).slice(0, 2).join("").toLocaleUpperCase("tr") || "?";

export function Avatar({ ad, anahtar, boyut = 40 }: { ad: string; anahtar: string; boyut?: number }) {
  return (
    <span aria-hidden style={{ width: boyut, height: boyut, borderRadius: 999, background: renk(anahtar), color: R.koyu, display: "grid",
      placeItems: "center", fontWeight: 800, fontSize: boyut * 0.36, flex: "none" }}>
      {basHarf(ad)}
    </span>
  );
}

export function goreliZaman(iso: string | null | undefined, simdi = Date.now()): string {
  if (!iso) return "—";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "—";
  const dk = Math.round((simdi - t) / 60_000);
  if (dk < 1) return "az önce";
  if (dk < 60) return `${dk} dk önce`;
  if (dk < 60 * 24) return `${Math.round(dk / 60)} sa önce`;
  return new Date(t).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

/** Erişilebilir pencere: Esc kapatır, açılınca ilk alana odaklanır, arka plan tıklanınca kapanır */
export function Pencere({ baslik, aciklama, kapat, children, alt }: {
  baslik: string; aciklama?: React.ReactNode; kapat: () => void; children?: React.ReactNode; alt?: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    const onceki = document.activeElement as HTMLElement | null;
    const ilk = ref.current?.querySelector<HTMLElement>("input, textarea, select, button:not([data-kapat])");
    ilk?.focus();
    const tus = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); kapat(); } };
    window.addEventListener("keydown", tus);
    return () => { window.removeEventListener("keydown", tus); onceki?.focus?.(); };
  }, [kapat]);
  return (
    /* pencere rolü kutuda (perdede değil): kabuğun dar ekran kuralı köşe ve yükseklik sınırını kutuya verir */
    <div onMouseDown={(e) => { if (e.target === e.currentTarget) kapat(); }}
      style={{ position: "fixed", inset: 0, zIndex: 70, background: "rgba(14,15,12,.45)", display: "grid", placeItems: "center", padding: 16, animation: "fadeIn .18s ease" }}>
      /* 30y: genişlik bütün pencerelerle aynı (temel.css › kb-pencere) */
      <div ref={ref} role="dialog" aria-modal="true" aria-label={baslik} className="kb-pencere" style={{ maxHeight: "calc(100vh - 32px)", overflow: "auto", background: "#fff", borderRadius: 32,
        padding: 32, display: "flex", flexDirection: "column", gap: 16, boxShadow: "0 30px 80px rgba(14,15,12,.25)", animation: "modalIn .28s cubic-bezier(.2,.9,.3,1.1)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
            <h2 style={{ margin: 0, fontSize: 22, lineHeight: 1.2, fontWeight: 700 }}>{baslik}</h2>
            {aciklama ? <div style={{ fontSize: 14, lineHeight: 1.5, color: R.gri }}>{aciklama}</div> : null}
          </div>
          <button type="button" data-kapat aria-label="Kapat" onClick={kapat} style={{ ...dugme("ikincil", true), width: 36, padding: 0 }}>✕</button>
        </div>
        {children}
        {alt ? <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", flexWrap: "wrap" }}>{alt}</div> : null}
      </div>
    </div>
  );
}

/** Kısa ömürlü işlem bayrağı: aynı anda tek iş, bitince bırakılır */
export function useMesgul(): [boolean, <T>(f: () => Promise<T>) => Promise<T | undefined>] {
  const [m, setM] = React.useState(false);
  const ref = React.useRef(false);
  const calistir = React.useCallback(async <T,>(f: () => Promise<T>): Promise<T | undefined> => {
    if (ref.current) return undefined;
    ref.current = true;
    setM(true);
    try {
      return await f();
    } finally {
      ref.current = false;
      setM(false);
    }
  }, []);
  return [m, calistir];
}

export function Bos({ baslik, metin, children }: { baslik: string; metin?: string; children?: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "40px 16px", textAlign: "center" }}>
      <span style={{ fontSize: 17, fontWeight: 700 }}>{baslik}</span>
      {metin ? <span style={{ fontSize: 14, lineHeight: 1.5, color: R.gri, maxWidth: 460 }}>{metin}</span> : null}
      {children}
    </div>
  );
}
