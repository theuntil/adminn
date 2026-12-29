"use client";
/**
 * 30y — ALICI ALANI (Kime, Cc, Bcc): adresler etiket olur. Enter, Tab, virgül, noktalı virgül ya da alandan çıkınca
 * yazılan etiketlenir; yapıştırılan liste bölünür; Backspace önce son etiketi seçer, ikincisinde siler; geçersiz adres
 * kırmızı. Yazarken rehberden öneri (ad ya da adres; ↑ ↓ ile seç, Enter/Tab ile ekle).
 * Alanın değeri düz metin kalır ("Ad <adres>, adres, …"): taslak ve gönderim aynı biçimi okur (lib/posta-kutu › alicilarCoz).
 */
import React from "react";

import { aliciBirlestir, aliciEkle, aliciOnerileri, aliciParcala, type Kisi } from "@/lib/posta-liste";

export default function AliciGirdisi({ etiket, deger, degis, rehber, odak = false, sag }: {
  etiket: string;
  deger: string;
  degis: (metin: string) => void;
  rehber: readonly Kisi[];
  odak?: boolean;
  /** satırın sağı (ör. "Cc · Bcc" düğmesi) */
  sag?: React.ReactNode;
}) {
  const { etiketler, yazilan } = aliciParcala(deger);
  const girdi = React.useRef<HTMLInputElement | null>(null);
  const [secili, setSecili] = React.useState<number | null>(null);
  const [isaret, setIsaret] = React.useState(0);
  const [acik, setAcik] = React.useState(false);
  const liste = React.useId();
  const oneriler = acik ? aliciOnerileri(rehber, yazilan, etiketler.map((e) => e.adres)) : [];

  React.useEffect(() => { if (odak) girdi.current?.focus(); }, [odak]);
  React.useEffect(() => { setIsaret(0); }, [yazilan]);

  const onEk = aliciBirlestir(etiketler, "");
  const yaz = (v: string) => {
    setSecili(null);
    setAcik(true);
    if (/[,;\n]/.test(v)) degis(aliciEkle(onEk, v));
    else degis(onEk + v);
  };
  const ekle = (k?: Kisi) => {
    if (k) { degis(aliciBirlestir([...etiketler, { ham: k.adres, adres: k.adres, ad: k.ad, gecerli: true }], "")); setAcik(false); return true; }
    if (!yazilan.trim()) return false;
    degis(aliciEkle(onEk, `${yazilan},`));
    setAcik(false);
    return true;
  };
  const sil = (i: number) => {
    degis(aliciBirlestir(etiketler.filter((_, j) => j !== i), yazilan));
    setSecili(null);
    girdi.current?.focus();
  };
  const tus = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (oneriler.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setIsaret((i) => (i + (e.key === "ArrowDown" ? 1 : oneriler.length - 1)) % oneriler.length);
      return;
    }
    if (e.key === "Escape" && oneriler.length) { e.stopPropagation(); setAcik(false); return; }
    if (e.key === "Enter" || (e.key === "Tab" && !e.shiftKey && yazilan.trim())) {
      if (e.metaKey || e.ctrlKey) return;
      if (ekle(oneriler[isaret])) e.preventDefault();
      return;
    }
    if (e.key === "Backspace" && !yazilan && etiketler.length) {
      e.preventDefault();
      if (secili === etiketler.length - 1) sil(secili);
      else setSecili(etiketler.length - 1);
      return;
    }
    setSecili(null);
  };

  return (
    <div style={{ position: "relative", display: "flex", alignItems: "flex-start", gap: 10, padding: "0 22px", borderBottom: "1px solid #F0F1EE" }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); girdi.current?.focus(); } }}>
      <span style={{ fontSize: 14, color: "#6A6C6A", width: 40, lineHeight: "48px", flex: "none" }}>{etiket}</span>
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, padding: "8px 0", minHeight: 48 }}
        onMouseDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); girdi.current?.focus(); } }}>
        {etiketler.map((t, i) => (
          <span key={`${t.adres}-${i}`} title={t.gecerli ? t.adres : "Geçersiz adres"}
            style={{ display: "inline-flex", alignItems: "center", gap: 4, height: 32, maxWidth: "100%", padding: "0 4px 0 12px", borderRadius: 999, fontSize: 14,
              background: !t.gecerli ? "#FBE6E7" : secili === i ? "var(--kb-ana, #163300)" : "var(--kb-notr, #EDF0EA)", color: !t.gecerli ? "#A11F26" : secili === i ? "#fff" : "var(--kb-ana, #163300)",
              fontWeight: 500, animation: "kbEtiketIn .18s ease", transition: "background-color .12s, color .12s" }}>
            <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.gecerli ? t.ad || t.adres : t.ham}</span>
            <button type="button" aria-label={`${t.gecerli ? t.adres : t.ham} alıcısını kaldır`} onClick={() => sil(i)}
              style={{ width: 24, height: 24, borderRadius: 999, border: "none", background: "transparent", color: "inherit", cursor: "pointer", display: "grid", placeItems: "center", flex: "none", opacity: 0.75 }}>
              <svg aria-hidden width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </span>
        ))}
        <input ref={girdi} value={yazilan} aria-label={etiket} role="combobox" aria-expanded={oneriler.length > 0} aria-controls={liste} aria-autocomplete="list"
          aria-activedescendant={oneriler.length ? `${liste}-${isaret}` : undefined} inputMode="email" autoComplete="off" spellCheck={false}
          placeholder={etiketler.length ? "" : etiket === "Kime" ? "Alıcı ekle" : "E-posta adresi"}
          onChange={(e) => yaz(e.target.value)} onKeyDown={tus} onFocus={() => setAcik(true)}
          onBlur={() => { setSecili(null); setTimeout(() => setAcik(false), 120); if (yazilan.includes("@")) ekle(); }}
          onPaste={(e) => {
            const t = e.clipboardData.getData("text");
            if (/[,;\n]|\s\S+@/.test(t.trim())) { e.preventDefault(); degis(aliciEkle(onEk, `${yazilan}${t},`)); setAcik(false); }
          }}
          style={{ flex: "1 0 64px", minWidth: 64, width: 64, height: 32, border: "none", outline: "none", fontSize: 15, background: "transparent", color: "#0E0F0C", fontFamily: "inherit" }} />
      </div>
      {sag ? <div style={{ display: "flex", alignItems: "center", height: 48, flex: "none" }}>{sag}</div> : null}
      {oneriler.length ? (
        <div id={liste} role="listbox" aria-label="Öneriler"
          style={{ position: "absolute", top: "100%", left: 72, right: 16, zIndex: 3, marginTop: 4, background: "#fff", borderRadius: 16, boxShadow: "0 16px 40px rgba(14,15,12,.18)",
            border: "1px solid #E8EAE5", padding: 6, display: "flex", flexDirection: "column", animation: "fadeIn .12s ease" }}>
          {oneriler.map((k, i) => (
            <div key={k.adres} id={`${liste}-${i}`} role="option" aria-selected={i === isaret}
              onMouseDown={(e) => { e.preventDefault(); ekle(k); girdi.current?.focus(); }} onMouseEnter={() => setIsaret(i)}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 12, cursor: "pointer", background: i === isaret ? "var(--kb-notr-acik, #F6F7F4)" : "transparent" }}>
              <span aria-hidden style={{ width: 30, height: 30, borderRadius: 999, background: "var(--kb-yumusak, #E2F6D5)", color: "var(--kb-ana, #163300)", display: "grid", placeItems: "center", fontSize: 13, fontWeight: 700, flex: "none" }}>
                {(k.ad || k.adres).trim()[0]?.toLocaleUpperCase("tr") ?? "?"}
              </span>
              <span style={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
                {k.ad ? <span style={{ fontSize: 14, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{k.ad}</span> : null}
                <span style={{ fontSize: 13, color: "#6A6C6A", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{k.adres}</span>
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
