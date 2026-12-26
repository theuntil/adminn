"use client";
/**
 * 33 — KABUĞUN ONAY VE FORM PENCERELERİ (api.confirm, api.modal) panelin tek pencere tasarımında (ortak/AdimliPencere):
 * başlık Wise, altında kısa satır, alanlar, altta "Vazgeç" ve işlem düğmesi (geri alınamaz işlemde kırmızı).
 * Pencerenin durumu (alan değerleri, hatalar, onay) kabukta (HaberAdmin); burası yalnız çizer.
 */
import React from "react";
import { AdimliPencere, AdimBasligi } from "./AdimliPencere";

const R = { koyu: "var(--kb-ana, #163300)", kul: "var(--kb-notr, #EDF0EA)", cizgi: "#C9CCC5", kirmizi: "#CB272F", yazi: "#0E0F0C", zemin: "var(--kb-notr-acik, #F6F7F4)" };

interface Secim { label: string; on?: boolean; pick?: () => void; toggle?: () => void; bg?: string; fg?: string }
interface Alan {
  key: string; label?: string; placeholder?: string; hint?: string;
  isText?: boolean; inputType?: string; autoComplete?: string; isArea?: boolean; isSelect?: boolean; options?: string[];
  isSeg?: boolean; segs?: Secim[]; isChecks?: boolean; checks?: Secim[];
  value?: unknown; onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  hasErr?: boolean; err?: string | null;
}
interface PencereTanimi { title?: string; body?: string; confirm?: string; tone?: string; cancel?: string; fields?: Alan[] }

const kutu = (hata: boolean): React.CSSProperties => ({
  width: "100%", boxSizing: "border-box", borderRadius: 12, border: `1px solid ${hata ? R.kirmizi : R.cizgi}`, fontSize: 16, outline: "none",
  fontFamily: "inherit", color: R.yazi, background: "#fff",
});

/* 62: tek alanlı pencerede alan adı başlıkla aynıysa görünmez (ekran okuyucu için kalır): "Ad soyad / Ad soyad" yok */
function AlanCiz({ f, baslikla }: { f: Alan; baslikla?: boolean }) {
  const id = React.useId();
  const deger = typeof f.value === "string" || typeof f.value === "number" ? String(f.value) : "";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {f.label ? <label htmlFor={id} className={baslikla ? "sr-only" : undefined} style={baslikla ? undefined : { fontSize: 14, fontWeight: 600 }}>{f.label}</label> : null}
      {f.isText ? (
        <input id={id} type={f.inputType === "password" ? "password" : "text"} autoComplete={f.autoComplete} value={deger} onChange={f.onChange}
          placeholder={f.placeholder} className="kb-girdi" style={{ ...kutu(!!f.hasErr), height: 52, padding: "0 16px" }} />
      ) : null}
      {f.isArea ? (
        <textarea id={id} value={deger} onChange={f.onChange} placeholder={f.placeholder} rows={4} className="kb-girdi"
          style={{ ...kutu(!!f.hasErr), padding: "14px 16px", resize: "vertical", lineHeight: 1.5 }} />
      ) : null}
      {f.isSelect ? (
        <select id={id} value={deger} onChange={f.onChange} className="kb-girdi" style={{ ...kutu(!!f.hasErr), height: 52, padding: "0 16px" }}>
          {(f.options ?? []).map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : null}
      {f.isSeg ? (
        <div role="radiogroup" aria-label={f.label} style={{ display: "flex", gap: 4, padding: 4, borderRadius: 999, background: R.kul }}>
          {(f.segs ?? []).map((sg) => {
            /* 61: seçili parçanın zemini panel rengi (değişkenli ya da düz yazılmış) */
            const secili = String(sg.bg ?? "").includes("163300");
            return (
              <button key={sg.label} type="button" role="radio" aria-checked={secili} onClick={sg.pick}
                style={{ flex: 1, height: 40, borderRadius: 999, border: "none", background: secili ? R.koyu : "transparent", color: secili ? "#fff" : R.koyu,
                  fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>{sg.label}</button>
            );
          })}
        </div>
      ) : null}
      {f.isChecks ? (
        <div style={{ display: "flex", flexDirection: "column", borderRadius: 16, border: "1px solid #E8EAE5", padding: 4, maxHeight: 280, overflowY: "auto" }}>
          {(f.checks ?? []).map((ck) => (
            <button key={ck.label} type="button" role="checkbox" aria-checked={!!ck.on} onClick={ck.toggle}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, border: "none", background: "transparent", borderRadius: 12, cursor: "pointer",
                textAlign: "left", fontFamily: "inherit" }}>
              <span aria-hidden style={{ width: 22, height: 22, borderRadius: 7, border: `2px solid ${ck.on ? R.koyu : R.cizgi}`, background: ck.on ? R.koyu : "#fff",
                display: "grid", placeItems: "center", flex: "none" }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: ck.on ? 1 : 0 }}>
                  <path d="M5 12.5l4.5 4.5L19 7" />
                </svg>
              </span>
              <span style={{ flex: 1, fontSize: 15, color: R.yazi }}>{ck.label}</span>
            </button>
          ))}
        </div>
      ) : null}
      {f.hint ? <span style={{ fontSize: 13, color: "#6A6C6A" }}>{f.hint}</span> : null}
      {f.hasErr && f.err ? <span role="alert" style={{ fontSize: 14, color: R.kirmizi }}>{f.err}</span> : null}
    </div>
  );
}

export default function KabukPenceresi(props: { md?: unknown; kapat?: unknown; onayla?: unknown }) {
  const md = (props.md ?? {}) as PencereTanimi;
  const kapat = typeof props.kapat === "function" ? (props.kapat as () => void) : () => undefined;
  const onayla = typeof props.onayla === "function" ? (props.onayla as () => void) : () => undefined;
  const baslik = String(md.title ?? "");
  return (
    <AdimliPencere etiket={baslik} adim={0} toplam={1} yon={1} kapat={kapat}
      ikincil={{ metin: md.cancel || "Vazgeç", tikla: kapat }}
      birincil={{ metin: String(md.confirm ?? "Tamam"), tikla: onayla, tehlike: md.tone === "danger" }}>
      <AdimBasligi baslik={baslik} alt={md.body ? <span style={{ whiteSpace: "pre-line" }}>{md.body}</span> : undefined} />
      {(md.fields ?? []).length ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {(md.fields ?? []).map((f, _i, l) => <AlanCiz key={f.key} f={f}
            baslikla={l.length === 1 && !!f.label && f.label.trim().toLocaleLowerCase("tr") === baslik.trim().toLocaleLowerCase("tr")} />)}
        </div>
      ) : null}
    </AdimliPencere>
  );
}
