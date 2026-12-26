"use client";
/** Konum ekranlarının ortak parçaları (yama 317): bayrak/plaka rozeti, satır, renkler */
import React from "react";

import { bayrakEmoji, type KonumTuru } from "@/lib/konum";

export const R = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", gri: "#454745", soluk: "#6A6C6A", zemin: "var(--kb-notr-acik, #F6F7F4)", cizgi: "#E8EAE5", kirmizi: "#A8200D", yazi: "#0E0F0C" };

/** Ülkede bayrak dosyası (panel varlıkları), yoksa emoji; ilde plaka; ötekilerde konum simgesi (46: nokta yerine) */
export function KonumRozeti({ ulke, bayrak, tur, plaka, boy = 32 }: { ulke: string; bayrak: boolean; tur: KonumTuru; plaka: number | null; boy?: number }) {
  const [yok, setYok] = React.useState(false);
  const kutu: React.CSSProperties = { width: boy, height: boy, borderRadius: 999, flex: "none", display: "grid", placeItems: "center", background: "var(--kb-notr, #EDF0EA)", color: R.koyu };
  if (tur === "ulke") {
    return bayrak && !yok
      ? <img src={`/assets/flags/${ulke.toLowerCase()}.svg`} alt="" width={boy} height={boy} style={{ ...kutu, objectFit: "cover" }} onError={() => setYok(true)} />
      : <span aria-hidden style={{ ...kutu, fontSize: boy * 0.55 }}>{bayrakEmoji(ulke) || ulke}</span>;
  }
  if (tur === "il" && plaka) return <span aria-hidden style={{ ...kutu, fontSize: boy * 0.36, fontWeight: 800 }}>{String(plaka).padStart(2, "0")}</span>;
  return (
    <span aria-hidden style={kutu}>
      <svg width={boy * 0.5} height={boy * 0.5} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z" /><path d="M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
      </svg>
    </span>
  );
}

export const Ok = () => (
  <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#868685" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}><path d="M9 6l6 6-6 6" /></svg>
);

export const girdi: React.CSSProperties = {
  width: "100%", minWidth: 0, height: 48, padding: "0 16px 0 44px", borderRadius: 999, border: `1px solid ${R.cizgi}`,
  background: "#fff", fontSize: 15, color: R.yazi, outline: "none", fontFamily: "inherit",
};

export function AramaKutusu({ deger, degis, yer }: { deger: string; degis: (v: string) => void; yer: string }) {
  return (
    <label style={{ position: "relative", display: "block" }}>
      <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={R.soluk} strokeWidth="2" strokeLinecap="round" style={{ position: "absolute", left: 16, top: 15 }}>
        <circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" />
      </svg>
      <input style={girdi} value={deger} onChange={(e) => degis(e.target.value)} placeholder={yer} aria-label={yer} />
    </label>
  );
}

/** Küçük sekme düğmesi (Türkiye / Dünya) */
export function Sekmeler<T extends string>({ secenekler, deger, degis }: { secenekler: readonly (readonly [T, string])[]; deger: T; degis: (v: T) => void }) {
  return (
    <div role="tablist" style={{ display: "inline-flex", gap: 2, padding: 4, borderRadius: 999, background: "var(--kb-notr, #EDF0EA)", alignSelf: "flex-start" }}>
      {secenekler.map(([k, ad]) => (
        <button key={k} type="button" role="tab" aria-selected={deger === k} onClick={() => degis(k)}
          style={{ height: 34, padding: "0 16px", borderRadius: 999, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600,
                   background: deger === k ? R.koyu : "transparent", color: deger === k ? "#fff" : R.koyu }}>{ad}</button>
      ))}
    </div>
  );
}
