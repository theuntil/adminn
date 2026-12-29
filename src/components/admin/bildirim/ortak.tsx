"use client";
/**
 * Bildirim kutusu — zil, sayfa ve tür ayarlarının ortak parçaları (yama 313).
 * Panelin görsel dili: koyu yeşil #163300, açık yeşil #9FE870, yüzey #EDF0EA.
 */
import React from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

import { goreliZaman, turRengi, turSimgesi, type KutuSatiri } from "@/lib/bildirim-kutu";
import type { Izinler, PanelKipi } from "@/lib/yetki";

/** Kabuğun `api` nesnesinden kullanılan kısım */
export interface PanelApi {
  sb: () => SupabaseClient | null;
  /* yama 315: hangi sayfanın açılacağı izinlerden (lib/yetki.ts) */
  ben: () => { id: string; rol: PanelKipi; izinler: Izinler } | null;
  go: (page: string, id?: string | null) => void;
  /* yama 317: metin yerine Error verilirse iletisi ve (varsa) istek kaydı tostun "Ayrıntı"sına girer */
  toast: (tur: "success" | "error" | "info", baslik: string, metin?: string | Error) => void;
}

export function apiOku(x: unknown): PanelApi | null {
  const a = x as Partial<PanelApi> | null | undefined;
  if (!a || typeof a.sb !== "function" || typeof a.ben !== "function" || typeof a.go !== "function" || typeof a.toast !== "function") return null;
  return a as PanelApi;
}

export function siteKoku(): string | null {
  if (typeof window === "undefined") return null;
  const u = window.__KB_CONFIG?.siteUrl;
  return u && /^https:\/\//i.test(u) ? u.replace(/\/+$/, "") : null;
}

export function Anahtar({ acik, kilitli, etiket, degis }: { acik: boolean; kilitli?: boolean; etiket: string; degis: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={acik}
      aria-label={etiket}
      title={kilitli ? `${etiket} (değiştirilemez)` : etiket}
      disabled={kilitli}
      onClick={() => { if (!kilitli) degis(!acik); }}
      style={{
        width: 40, height: 24, borderRadius: 999, border: "none", padding: 2, flex: "none",
        background: acik ? "var(--kb-ana, #163300)" : "#C9CCC5", opacity: kilitli ? 0.45 : 1,
        cursor: kilitli ? "not-allowed" : "pointer", transition: "background .25s",
      }}
    >
      <span style={{
        display: "block", width: 20, height: 20, borderRadius: 999, background: "#fff",
        boxShadow: "0 1px 4px rgba(0,0,0,.2)", transform: `translateX(${acik ? 16 : 0}px)`,
        transition: "transform .3s cubic-bezier(.3,1.4,.5,1)",
      }} />
    </button>
  );
}

export function Cip({ secili, etiket, sayi, sec }: { secili: boolean; etiket: string; sayi?: number; sec: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={secili}
      onClick={sec}
      style={{
        height: 32, padding: "0 12px", borderRadius: 999, border: "none", flex: "none",
        background: secili ? "var(--kb-ana, #163300)" : "#F0F1EE", color: secili ? "#fff" : "var(--kb-ana, #163300)",
        fontSize: 13, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap",
      }}
    >
      {etiket}{sayi ? <span style={{ marginLeft: 6, opacity: 0.8 }}>{sayi}</span> : null}
    </button>
  );
}

export function TurSimgesi({ tur, boyut = 36 }: { tur: string; boyut?: number }) {
  const r = turRengi(tur);
  return (
    <span aria-hidden="true" style={{ width: boyut, height: boyut, borderRadius: 999, background: r.bg, color: r.fg, display: "grid", placeItems: "center", flex: "none" }}>
      <svg width={boyut * 0.5} height={boyut * 0.5} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
        <path d={turSimgesi(tur)} />
      </svg>
    </span>
  );
}

/** Tek bildirim satırı (zil ve sayfa) */
export function Satir({ s, simdi, ac, eylemler, turAdi = true }: { s: KutuSatiri; simdi: number; ac: () => void; eylemler?: React.ReactNode; turAdi?: boolean }) {
  const [ust, setUst] = React.useState(false);
  return (
    <div
      onMouseEnter={() => setUst(true)}
      onMouseLeave={() => setUst(false)}
      style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "10px 12px", borderRadius: 14,
        background: ust ? "var(--kb-notr-acik, #F6F7F4)" : s.okundu ? "transparent" : "var(--kb-acik, #F4FAEF)", transition: "background .15s" }}
    >
      <button
        type="button"
        onClick={ac}
        style={{ display: "flex", alignItems: "flex-start", gap: 12, flex: 1, minWidth: 0, border: "none", background: "transparent",
          padding: 0, textAlign: "left", cursor: "pointer", color: "#0E0F0C", font: "inherit" }}
      >
        <TurSimgesi tur={s.tur} />
        <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: 1 }}>
          <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: s.okundu ? 600 : 700, lineHeight: 1.35, flex: 1, minWidth: 0 }}>{s.metin?.baslik || s.tur_ad || "Bildirim"}</span>
            <span style={{ fontSize: 12, color: "#6A6C6A", flex: "none" }}>{goreliZaman(s.zaman, simdi)}</span>
          </span>
          {s.metin?.metin ? (
            <span style={{ fontSize: 13, lineHeight: 1.4, color: "#454745", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
              {s.metin.metin}
            </span>
          ) : null}
          {turAdi && s.tur_ad && s.tur_ad !== s.metin?.baslik ? <span style={{ fontSize: 12, color: "#6A6C6A" }}>{s.tur_ad}</span> : null}
        </span>
        {!s.okundu ? <span aria-label="Okunmadı" style={{ width: 8, height: 8, borderRadius: 999, background: "var(--kb-ana, #163300)", marginTop: 6, flex: "none" }} /> : null}
      </button>
      {eylemler}
    </div>
  );
}

export function Iskelet({ satir = 3 }: { satir?: number }) {
  return (
    <div role="status" aria-label="Yükleniyor" style={{ display: "flex", flexDirection: "column", gap: 6, padding: 4 }}>
      {Array.from({ length: satir }, (_, i) => (
        <div key={i} style={{ display: "flex", gap: 12, padding: "10px 12px" }}>
          <span style={{ width: 36, height: 36, borderRadius: 999, background: "var(--kb-notr, #EDF0EA)", flex: "none" }} />
          <span style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
            <span style={{ height: 12, width: "55%", borderRadius: 6, background: "var(--kb-notr, #EDF0EA)" }} />
            <span style={{ height: 10, width: "85%", borderRadius: 5, background: "#F0F1EE" }} />
          </span>
        </div>
      ))}
    </div>
  );
}

export function Bos({ baslik, metin }: { baslik: string; metin?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "32px 16px", textAlign: "center" }}>
      <span aria-hidden="true" style={{ width: 48, height: 48, borderRadius: 999, background: "var(--kb-notr, #EDF0EA)", color: "var(--kb-ana, #163300)", display: "grid", placeItems: "center" }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0" />
        </svg>
      </span>
      <span style={{ fontSize: 15, fontWeight: 700, color: "#0E0F0C" }}>{baslik}</span>
      {metin ? <span style={{ fontSize: 13, color: "#454745", maxWidth: 280, lineHeight: 1.45 }}>{metin}</span> : null}
    </div>
  );
}
