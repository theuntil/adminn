"use client";
/**
 * 30y — MAIL'İN ALT BİLDİRİMİ (Wise): koyu hap, ortada altta. Gönderiliyor (dönen işaret) → Gönderildi (onay);
 * taşıma ve silmede "Geri al". Ekran okuyucuya duyurulur (status). Yalnız bir bildirim: yenisi eskisinin yerini alır.
 */
import React from "react";

import type { AltBildirim as Bildirim } from "./useWebPosta";

/** yazmaAcik: yazma penceresi açıkken bildirim onun düğmelerini örtmez (masaüstünde sol altta, telefonda alt çubuğun üstünde) — temel.css */
/** durdur: fare üstündeyken ya da klavye odağındayken kapanma süresi durur (okumaya ve "Geri al"a yetişilsin) */
export default function AltBildirim({ b, kapat, yazmaAcik = false, durdur }: { b: Bildirim | null; kapat: () => void; yazmaAcik?: boolean; durdur?: (dur: boolean) => void }) {
  return (
    <div role="status" aria-live="polite" style={{ position: "fixed", inset: 0, zIndex: 59, pointerEvents: "none" }}>
      {b ? (
        <div key={b.id} className="kb-alt-bildirim" data-yazma={yazmaAcik ? "1" : "0"}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") durdur?.(true); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") durdur?.(false); }}
          onFocus={() => durdur?.(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) durdur?.(false); }}
          style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 52, maxWidth: "calc(100vw - 32px)", width: "max-content", padding: "8px 8px 8px 18px",
            borderRadius: 999, pointerEvents: "auto", background: b.tur === "hata" ? "#A11F26" : "var(--kb-ana, #163300)", color: "#fff", boxShadow: "0 18px 50px rgba(14,15,12,.3)" }}>
          {b.tur === "bekliyor" ? <span aria-hidden className="kb-donen" style={{ borderColor: "rgba(255,255,255,.3)", borderTopColor: "var(--kb-vurgu, #9FE870)" }} />
            : b.tur === "basari" ? (
              <span aria-hidden style={{ width: 22, height: 22, borderRadius: 999, background: "var(--kb-vurgu, #9FE870)", color: "var(--kb-ana, #163300)", display: "grid", placeItems: "center", flex: "none", animation: "kbOnayIn .4s ease" }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
              </span>
            ) : b.tur === "hata" ? <span aria-hidden style={{ fontWeight: 800, flex: "none" }}>!</span> : null}
          <span style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.35, minWidth: 0, overflowWrap: "anywhere" }}>{b.metin}</span>
          {b.eylem ? (
            <button type="button" onClick={b.eylem.fn}
              style={{ height: 36, padding: "0 16px", borderRadius: 999, border: "none", background: "rgba(255,255,255,.12)", color: "var(--kb-vurgu, #9FE870)", fontSize: 14, fontWeight: 700, cursor: "pointer", flex: "none", fontFamily: "inherit" }}>
              {b.eylem.etiket}
            </button>
          ) : null}
          {b.tur !== "bekliyor" ? (
            <button type="button" onClick={kapat} aria-label="Bildirimi kapat"
              style={{ width: 36, height: 36, borderRadius: 999, border: "none", background: "transparent", color: "rgba(255,255,255,.75)", cursor: "pointer", display: "grid", placeItems: "center", flex: "none" }}>
              <svg aria-hidden width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          ) : <span style={{ width: 10 }} />}
        </div>
      ) : null}
    </div>
  );
}

/** Klasör iskeleti: masaüstünde 46 px satırlar, telefonda yatay haplar (temel.css › kb-isk-klasor) */
export function KlasorIskeleti() {
  return (
    <>
      {[72, 58, 64, 50, 56, 60, 52].map((g, i) => (
        <span key={i} aria-hidden className="kb-isk-klasor" style={{ display: "flex", alignItems: "center", gap: 12, height: 46, padding: "0 14px", flex: "none" }}>
          <span className="kb-isk" style={{ width: 18, height: 18, borderRadius: 6, flex: "none", animationDelay: `${i * 70}ms` }} />
          <span className="kb-isk kb-isk-klasor-ad" style={{ height: 11, width: `${g}%`, animationDelay: `${i * 70}ms` }} />
        </span>
      ))}
    </>
  );
}

/** Okuma iskeleti: postanın metni yüklenirken (satırlar metnin ölçüsünde) */
export function OkumaIskeleti() {
  return (
    <div aria-hidden style={{ display: "flex", flexDirection: "column", gap: 12, paddingTop: 4 }}>
      {[96, 88, 92, 60, 0, 94, 82, 70].map((g, i) => (g ? <span key={i} className="kb-isk" style={{ height: 12, width: `${g}%`, animationDelay: `${i * 50}ms` }} /> : <span key={i} style={{ height: 8 }} />))}
    </div>
  );
}

/** Genel liste iskeleti (Denetim kaydı ve benzeri): satırın ölçüsünde, simge (yuvarlak ya da nokta) ve iki satır */
export function ListeIskeleti({ satir = 6, simge = 44, dolgu = "14px 16px" }: { satir?: number; simge?: number; dolgu?: string }) {
  return (
    <div aria-hidden>
      {Array.from({ length: satir }, (_, i) => (
        <div key={i} style={{ display: "flex", alignItems: simge > 16 ? "center" : "flex-start", gap: 14, padding: dolgu, borderBottom: "1px solid #F0F1EE" }}>
          <span className="kb-isk" style={{ width: simge, height: simge, flex: "none", marginTop: simge > 16 ? 0 : 6, animationDelay: `${i * 60}ms` }} />
          <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
            <span style={{ height: 20, display: "flex", alignItems: "center" }}><span className="kb-isk" style={{ height: 11, width: `${[58, 44, 66, 50, 62, 40][i % 6]}%`, animationDelay: `${i * 60}ms` }} /></span>
            <span style={{ height: 18, display: "flex", alignItems: "center" }}><span className="kb-isk" style={{ height: 9, width: `${[76, 64, 82, 70, 60, 74][i % 6]}%`, opacity: 0.7, animationDelay: `${i * 60 + 60}ms` }} /></span>
          </span>
        </div>
      ))}
    </div>
  );
}
