"use client";

/**
 * Bildirim tostları (yama 317).
 *
 * Kısa kalır: başlık + tek satır. Hata tostunda isteğin kaydı varsa küçük bir
 * "Ayrıntı" düğmesi çıkar; açılınca kısa günlük (istek, HTTP durumu, kod, ileti,
 * ipucu, saat) ve "Kopyala". Ayrıntı açıkken tost kendiliğinden kapanmaz.
 * Görünüm prototipin koyu hap tostu (Wise).
 */
import * as React from "react";
import { kayitMetni, kayitSatirlari, type HataKaydi } from "@/lib/hata-gunlugu";

export interface Tost {
  id: string;
  title: string;
  desc?: string;
  hasDesc?: boolean;
  icon: string;
  bg: string;
  /** simge rengi (62: başarıda anlamlı yeşil, hatada kırmızı) */
  fg?: string;
  anim: string;
  close: () => void;
  kayit?: HataKaydi | null;
  acik?: boolean;
  ac?: () => void;
}

const kucukDugme: React.CSSProperties = {
  height: 26, padding: "0 10px", borderRadius: 999, border: "1px solid rgba(255,255,255,.22)",
  background: "transparent", color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer", flex: "none",
};

function TostSatiri({ t }: { t: Tost }) {
  const [kopyalandi, setKopyalandi] = React.useState(false);
  const durdur = (e: React.SyntheticEvent) => e.stopPropagation();
  const kopyala = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!t.kayit) return;
    void navigator.clipboard?.writeText(kayitMetni(t.kayit)).then(() => {
      setKopyalandi(true);
      window.setTimeout(() => setKopyalandi(false), 1500);
    }, () => undefined);
  };
  return (
    <div role="status" onClick={t.close}
      style={{ pointerEvents: "auto", cursor: "pointer", boxSizing: "border-box", minWidth: "min(320px,100%)", maxWidth: "min(520px,100%)",
        borderRadius: t.acik ? 22 : 999, background: "#0E0F0C", color: "#fff", boxShadow: "0 14px 40px rgba(14,15,12,.3)",
        animation: t.anim, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px 10px 10px" }}>
        <span style={{ width: 36, height: 36, borderRadius: 999, background: t.bg, color: t.fg ?? "var(--kb-ana, #163300)", display: "grid", placeItems: "center", flex: "none" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={t.icon} />
          </svg>
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>{t.title}</div>
          {t.desc ? <div style={{ fontSize: 13, color: "#C9CCC5", overflowWrap: "anywhere" }}>{t.desc}</div> : null}
        </div>
        {t.kayit && t.ac ? (
          <button type="button" aria-expanded={!!t.acik} style={kucukDugme} onClick={(e) => { e.stopPropagation(); t.ac?.(); }}>
            {t.acik ? "Gizle" : "Ayrıntı"}
          </button>
        ) : null}
      </div>
      {t.kayit && t.acik ? (
        <div onClick={durdur} style={{ cursor: "text", padding: "0 16px 14px 58px", display: "flex", flexDirection: "column", gap: 8 }}>
          <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "max-content 1fr", gap: "3px 12px",
            fontFamily: "ui-monospace,SFMono-Regular,Menlo,monospace", fontSize: 12, color: "#C9CCC5" }}>
            {kayitSatirlari(t.kayit).map(([a, b]) => (
              <React.Fragment key={a}>
                <dt style={{ color: "#868685" }}>{a}</dt>
                <dd style={{ margin: 0, overflowWrap: "anywhere", userSelect: "text" }}>{b}</dd>
              </React.Fragment>
            ))}
          </dl>
          <div><button type="button" style={kucukDugme} onClick={kopyala}>{kopyalandi ? "Kopyalandı" : "Kopyala"}</button></div>
        </div>
      ) : null}
    </div>
  );
}

export default function Tostlar({ tostlar }: { tostlar?: Tost[] | null }) {
  const liste = tostlar ?? [];
  return (
    <>
      {liste.map((t) => <TostSatiri key={t.id} t={t} />)}
    </>
  );
}
