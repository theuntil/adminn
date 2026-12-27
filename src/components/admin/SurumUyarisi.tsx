"use client";
/**
 * Sürüm uyarısı (yama 317k · 30u): veritabanı panelin gerisindeyse ya da son yükseltme yarıda kaldıysa panel
 * bozuk ekranlar yerine bunu gösterir. Yalnız panel kullanıcısına (kb_surum) ya da eski veritabanında görünür.
 */
import React from "react";
import { PANEL_SURUMU, surumMetni, type SurumDurumu } from "@/lib/surum-uyumu";

const R = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", gri: "#454745", zemin: "var(--kb-notr, #EDF0EA)", cizgi: "#E8EAE5" };

export default function SurumUyarisi({ durum, eposta, cikis }: { durum: SurumDurumu; eposta?: string; cikis: () => void }) {
  const m = surumMetni(durum);
  const [kopyalandi, setKopyalandi] = React.useState(false);
  const komut = `psql "<bağlantı>" -q -v ON_ERROR_STOP=1 -f ${m.dosya ?? "kurulum.sql"}`;
  const kopyala = () => {
    void navigator.clipboard?.writeText(komut).then(() => { setKopyalandi(true); setTimeout(() => setKopyalandi(false), 1500); }, () => undefined);
  };
  const satir = (k: string, v: string) => (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "12px 0", borderTop: `1px solid ${R.cizgi}`, fontSize: 15 }}>
      <span style={{ color: R.gri }}>{k}</span>
      <span style={{ fontWeight: 600, textAlign: "right", overflowWrap: "anywhere" }}>{v}</span>
    </div>
  );
  return (
    <main role="alert" aria-live="polite" style={{ minHeight: "100dvh", display: "grid", placeItems: "center", background: "var(--kb-notr-acik, #F6F7F4)", padding: 16, boxSizing: "border-box",
                                                   fontFamily: "Inter, system-ui, sans-serif", color: "#0E0F0C" }}>
      <div style={{ width: "min(560px, 100%)", background: "#fff", borderRadius: 28, padding: "32px 28px", display: "flex", flexDirection: "column", gap: 16,
                    boxShadow: "0 1px 2px rgba(14,15,12,.04)" }}>
        <span aria-hidden style={{ width: 52, height: 52, borderRadius: 999, background: "#FFF4CC", display: "grid", placeItems: "center", color: "#4A3600" }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
          </svg>
        </span>
        <h1 style={{ margin: 0, fontFamily: "Wise, Inter, sans-serif", fontSize: 30, lineHeight: 1.05 }}>{m.baslik}</h1>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: R.gri }}>{m.metin}</p>
        <div>
          {satir("Panel", PANEL_SURUMU)}
          {satir("Veritabanı", durum.eksik ? "30u'dan eski" : durum.surum ?? `uyum ${durum.uyum}`)}
          {durum.yarim ? satir("Son koşu", "yarıda kaldı") : null}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "stretch", flexWrap: "wrap" }}>
          <code style={{ flex: 1, minWidth: 220, background: R.zemin, borderRadius: 14, padding: "12px 14px", fontSize: 13, overflowWrap: "anywhere" }}>{komut}</code>
          <button type="button" onClick={kopyala}
            style={{ border: "none", borderRadius: 999, padding: "0 18px", minHeight: 44, background: R.zemin, color: R.koyu, fontWeight: 600, cursor: "pointer" }}>
            {kopyalandi ? "Kopyalandı" : "Kopyala"}
          </button>
        </div>
        <span style={{ fontSize: 13, color: R.gri, lineHeight: 1.5 }}>
          Bittikten sonra bu sayfayı yenileyin. Ayrıntı: paketteki KURULUM.md.
          {eposta ? ` · Oturum: ${eposta}` : ""}
        </span>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" onClick={() => window.location.reload()}
            style={{ border: "none", borderRadius: 999, padding: "0 22px", minHeight: 48, background: R.acik, color: R.koyu, fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
            Yeniden dene
          </button>
          <button type="button" onClick={cikis}
            style={{ border: "none", borderRadius: 999, padding: "0 22px", minHeight: 48, background: R.zemin, color: R.koyu, fontWeight: 600, fontSize: 15, cursor: "pointer" }}>
            Çıkış yap
          </button>
        </div>
      </div>
    </main>
  );
}
