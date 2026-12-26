"use client";
/**
 * 30y — YAZMA PENCERESİ (tipli; prototipin tasarımı): alıcılar etiket (AliciGirdisi), dosya ekle ya da sürükle-bırak,
 * Ctrl/⌘+Enter ile gönder, Esc ile kapat (değiştiyse taslak sorulur). Gönder'e basınca pencere hemen kapanır;
 * gönderim arkada sürer (useWebPosta › gonder), olmazsa pencere nedeniyle geri açılır.
 * Telefonda (≤ 900 px) tam ekran (kabuğun Mail kuralı: .ml-compose).
 */
import React from "react";

import type { Kisi } from "@/lib/posta-liste";
import AliciGirdisi from "./AliciGirdisi";
import type { Yazma } from "./useWebPosta";

const R = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", kul: "var(--kb-notr, #EDF0EA)", gri: "#454745", soluk: "#6A6C6A", kirmizi: "#A11F26" };

const boyut = (b: number): string => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} MB`);

export default function YazmaPenceresi({ y, hesap, rehber, degis, gonder, kapat, vazgec, taslak, dosyaEkle }: {
  y: Yazma;
  hesap: string;
  rehber: readonly Kisi[];
  degis: (p: Partial<Yazma>) => void;
  gonder: () => void;
  kapat: () => void;
  vazgec: () => void;
  taslak: () => void;
  dosyaEkle: (dosyalar: File[]) => void;
}) {
  const metin = React.useRef<HTMLTextAreaElement | null>(null);
  const [surukle, setSurukle] = React.useState(false);
  const sayac = React.useRef(0);
  const ilkOdak = React.useRef(y.kime.trim() ? "metin" : "kime");
  const kapatRef = React.useRef(kapat);
  kapatRef.current = kapat;

  /* yanıt ve iletmede imleç metnin başında (alıntının üstünde) */
  React.useEffect(() => {
    if (ilkOdak.current !== "metin" || !metin.current) return;
    metin.current.focus();
    metin.current.setSelectionRange(0, 0);
    metin.current.scrollTop = 0;
  }, []);

  const baslik = y.yanit ? "Yanıt" : y.ilet ? "İlet" : y.taslakId || y.yerelId ? "Taslak" : "Yeni mail";
  const dosyalar = [
    ...y.dosyalar.map((f, i) => ({ ad: f.name, boyut: boyut(f.size), sil: () => degis({ dosyalar: y.dosyalar.filter((_, j) => j !== i) }) })),
    ...(y.ilet && y.ilet.ekler.length && y.ilet.ekleriGonder ? [{
      ad: `İletilen postanın ekleri (${y.ilet.ekler.length})`, boyut: boyut(y.ilet.ekler.reduce((t, e) => t + e.boyut, 0)),
      sil: () => degis({ ilet: { ...y.ilet!, ekleriGonder: false } }),
    }] : []),
  ];

  const tus = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) { e.preventDefault(); gonder(); return; }
    if (e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); kapatRef.current(); }
  };
  const dosyaVar = (e: React.DragEvent) => Array.from(e.dataTransfer.types).includes("Files");

  return (
    <div className="ml-compose" role="dialog" aria-label={baslik} onKeyDown={tus}
      onDragEnter={(e) => { if (!dosyaVar(e)) return; e.preventDefault(); sayac.current++; setSurukle(true); }}
      onDragOver={(e) => { if (dosyaVar(e)) e.preventDefault(); }}
      onDragLeave={(e) => { if (!dosyaVar(e)) return; sayac.current = Math.max(0, sayac.current - 1); if (!sayac.current) setSurukle(false); }}
      onDrop={(e) => { if (!dosyaVar(e)) return; e.preventDefault(); sayac.current = 0; setSurukle(false); dosyaEkle(Array.from(e.dataTransfer.files)); }}
      style={{ position: "fixed", right: 32, bottom: 24, zIndex: 58, width: 560, maxWidth: "calc(100vw - 48px)", maxHeight: "calc(100dvh - 48px)", background: "#fff", borderRadius: 24,
        boxShadow: "0 24px 70px rgba(14,15,12,.28)", overflow: "hidden", display: "flex", flexDirection: "column", animation: "kbYazmaIn .32s cubic-bezier(.22,1,.36,1)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "14px 16px 14px 22px", background: R.koyu, color: "#fff", flex: "none" }}>
        <span style={{ fontSize: 15, fontWeight: 600, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{baslik} · {hesap}</span>
        <button type="button" onClick={kapat} aria-label="Kapat" title="Kapat (Esc)"
          style={{ width: 32, height: 32, borderRadius: 999, border: "none", background: "rgba(255,255,255,.12)", color: "#fff", display: "grid", placeItems: "center", cursor: "pointer", flex: "none" }}>
          <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>
      {y.hata ? (
        <div role="alert" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 22px", background: "#FBE6E7", color: R.kirmizi, fontSize: 14, lineHeight: 1.4, flex: "none" }}>
          <span style={{ flex: 1 }}>{y.hata}</span>
          <button type="button" onClick={() => degis({ hata: null })} aria-label="Uyarıyı kapat"
            style={{ border: "none", background: "transparent", color: "inherit", cursor: "pointer", fontSize: 16, lineHeight: 1, padding: 4 }}>×</button>
        </div>
      ) : null}
      <div style={{ flex: "none", display: "flex", flexDirection: "column" }}>
        <AliciGirdisi etiket="Kime" deger={y.kime} degis={(v) => degis({ kime: v, hata: null })} rehber={rehber} odak={ilkOdak.current === "kime"}
          sag={!y.ccAcik ? (
            <button type="button" onClick={() => degis({ ccAcik: true })}
              style={{ height: 32, padding: "0 12px", borderRadius: 999, border: "none", background: R.kul, color: R.koyu, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Cc · Bcc</button>
          ) : null} />
        {y.ccAcik ? (
          <>
            <AliciGirdisi etiket="Cc" deger={y.cc} degis={(v) => degis({ cc: v, hata: null })} rehber={rehber} />
            <AliciGirdisi etiket="Bcc" deger={y.bcc} degis={(v) => degis({ bcc: v, hata: null })} rehber={rehber} />
          </>
        ) : null}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 22px", borderBottom: "1px solid #F0F1EE" }}>
          <span style={{ fontSize: 14, color: R.soluk, width: 40, flex: "none" }}>Konu</span>
          <input value={y.konu} aria-label="Konu" onChange={(e) => degis({ konu: e.target.value.replace(/[\r\n]+/g, " ").slice(0, 300) })}
            style={{ flex: 1, minWidth: 0, height: 48, border: "none", outline: "none", fontSize: 15, fontFamily: "inherit", background: "transparent" }} />
        </div>
      </div>
      {dosyalar.length ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "12px 22px 0", flex: "none" }}>
          {dosyalar.map((f, i) => (
            <span key={`${f.ad}-${i}`} style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 34, maxWidth: "100%", padding: "0 6px 0 12px", borderRadius: 999,
              background: R.kul, fontSize: 13, fontWeight: 600, color: R.koyu, animation: "kbEtiketIn .18s ease" }}>
              <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.ad} · {f.boyut}</span>
              <button type="button" onClick={f.sil} aria-label={`${f.ad} ekini kaldır`}
                style={{ width: 24, height: 24, borderRadius: 999, border: "none", background: "#fff", cursor: "pointer", color: R.gri, flex: "none" }}>×</button>
            </span>
          ))}
        </div>
      ) : null}
      <textarea ref={metin} value={y.metin} aria-label="Posta metni" onChange={(e) => degis({ metin: e.target.value })} rows={9} placeholder="Mesajını yaz…"
        style={{ flex: 1, minHeight: 160, padding: "16px 22px", border: "none", outline: "none", fontSize: 15, lineHeight: 1.6, resize: "none", fontFamily: "inherit" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderTop: "1px solid #F0F1EE", flex: "none" }}>
        <button type="button" onClick={gonder} title="Gönder (Ctrl/⌘ + Enter)" className="kb-gonder"
          style={{ height: 44, padding: "0 22px", borderRadius: 999, border: "none", background: R.acik, color: R.koyu, fontSize: 15, fontWeight: 600, cursor: "pointer",
            display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "inherit" }}>
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l16-8-6 16-2-7z" /></svg>
          Gönder
        </button>
        <label style={{ height: 44, padding: "0 16px", borderRadius: 999, background: R.kul, color: R.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer",
          display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}>
          Dosya ekle
          <input type="file" multiple onChange={(e) => { const l = Array.from(e.target.files ?? []); e.target.value = ""; if (l.length) dosyaEkle(l); }} style={{ display: "none" }} />
        </label>
        <span style={{ flex: 1 }} />
        <button type="button" onClick={taslak} className="kb-hafif"
          style={{ height: 44, padding: "0 14px", borderRadius: 999, border: "none", background: "transparent", color: R.gri, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Taslak</button>
        <button type="button" onClick={vazgec} aria-label="Vazgeç ve sil" title="Vazgeç ve sil" className="kb-hafif-kirmizi"
          style={{ width: 44, height: 44, borderRadius: 999, border: "none", background: "transparent", color: R.kirmizi, cursor: "pointer", display: "grid", placeItems: "center", flex: "none" }}>
          <svg aria-hidden width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
        </button>
      </div>
      {surukle ? (
        <div aria-hidden style={{ position: "absolute", inset: 8, borderRadius: 18, border: `2px dashed ${R.koyu}`, background: "rgba(var(--kb-yumusak-rgb, 226,246,213),.92)", display: "grid", placeItems: "center",
          color: R.koyu, fontSize: 16, fontWeight: 700, pointerEvents: "none", animation: "fadeIn .12s ease" }}>
          Dosyaları buraya bırak
        </div>
      ) : null}
    </div>
  );
}
