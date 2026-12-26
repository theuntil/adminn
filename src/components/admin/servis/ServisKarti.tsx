"use client";
/**
 * Servis kartı (yama 313) — az bilgi: logo, ad, tek satır, durum.
 * Kartın tamamı tıklanır: bağlıysa servisin sayfası, değilse bağlama sihirbazı.
 */
import React from "react";

import type { ServisKartModeli, Ton } from "@/lib/servis-kartlari";

const TON_RENK: Record<Ton, [string, string]> = {
  iyi: ["var(--kb-basari-zemin, #E2F6D5)", "var(--kb-basari-yazi, #163300)"],
  uyari: ["#FFF1D1", "#6B4500"],
  hata: ["#FBE6E7", "#A8200D"],
  notr: ["var(--kb-notr, #EDF0EA)", "#454745"],
};

export function ServisLogosu({ k, boyut = 48 }: { k: Pick<ServisKartModeli, "logo" | "ikon" | "renk" | "ad">; boyut?: number }) {
  if (k.logo) {
    return (
      <span aria-hidden="true" style={{ width: boyut, height: boyut, borderRadius: 14, background: "#fff", boxShadow: "inset 0 0 0 1px #E8EAE5",
        display: "grid", placeItems: "center", flex: "none", overflow: "hidden" }}>
        <span style={{ width: "68%", height: "68%", backgroundImage: `url(${k.logo})`, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center" }} />
      </span>
    );
  }
  return (
    <span aria-hidden="true" style={{ width: boyut, height: boyut, borderRadius: 999, background: k.renk, color: "var(--kb-ana, #163300)", display: "grid", placeItems: "center", flex: "none" }}>
      <svg width={boyut * 0.42} height={boyut * 0.42} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
        <path d={k.ikon} />
      </svg>
    </span>
  );
}

export function DurumRozeti({ durum, ton }: { durum: string; ton: Ton }) {
  const [bg, fg] = TON_RENK[ton];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 26, padding: "0 10px", borderRadius: 999, background: bg, color: fg,
      fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", flex: "none" }}>
      <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: 999, background: fg }} />
      {durum}
    </span>
  );
}

export default function ServisKarti({ k, ac }: { k: ServisKartModeli; ac: () => void }) {
  const [ust, setUst] = React.useState(false);
  return (
    <button
      type="button"
      onClick={ac}
      onMouseEnter={() => setUst(true)}
      onMouseLeave={() => setUst(false)}
      aria-label={`${k.ad}: ${k.durum}`}
      style={{ display: "flex", flexDirection: "column", gap: 14, padding: 18, borderRadius: 24, textAlign: "left", font: "inherit", color: "#0E0F0C",
        background: "#fff", border: `1px solid ${ust ? "var(--kb-ana, #163300)" : "#E8EAE5"}`, boxShadow: "0 2px 12px rgba(14,15,12,.04)", cursor: "pointer",
        transition: "border-color .15s", minWidth: 0 }}
    >
      <span style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, width: "100%" }}>
        <ServisLogosu k={k} />
        <DurumRozeti durum={k.durum} ton={k.ton} />
      </span>
      <span style={{ display: "flex", alignItems: "flex-end", gap: 10, width: "100%" }}>
        <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: 1 }}>
          <span style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{k.ad}</span>
          <span title={k.alt} style={{ fontSize: 13, color: "#454745", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{k.alt}</span>
        </span>
        {k.hedef.tur === "sihirbaz" ? (
          <span style={{ height: 34, padding: "0 14px", borderRadius: 999, background: "var(--kb-vurgu, #9FE870)", color: "var(--kb-ana, #163300)", fontSize: 13, fontWeight: 700,
            display: "inline-flex", alignItems: "center", flex: "none" }}>Bağla</span>
        ) : (
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#868685" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
            <path d="M9 6l6 6-6 6" />
          </svg>
        )}
      </span>
    </button>
  );
}

/** Kart ızgarası */
export function KartIzgarasi({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,260px),1fr))", gap: 16 }}>{children}</div>;
}
