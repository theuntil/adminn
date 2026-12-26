"use client";
/**
 * Sağlayıcının kurulum dokümanı (yama 316 · Faz 6 · PDF 6.3.5): ekle/düzenle ekranının sağ sütunu ve
 * sağlayıcı sayfasının Doküman sekmesi. Metin `saglayicilar/dokuman/<kart>.md` (üretilmiş modül, ayrı
 * yüklenir); çizim md.ts ağacından React öğesiyle — HTML enjekte edilmez, bağlantı yalnız https.
 */
import React from "react";

import { mdCoz, type Blok, type Satirici } from "@/lib/saglayici/md";

const R = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", metin: "#0E0F0C", gri: "#454745", soluk: "#6A6C6A", zemin: "var(--kb-notr-acik, #F6F7F4)", cizgi: "#E8EAE5" };

/** Dokümanlar bir kez yüklenir (yaklaşık 50 KB; panelin ilk yüküne girmez) */
let onbellek: Readonly<Record<string, string>> | null = null;
let yukleniyor: Promise<Readonly<Record<string, string>>> | null = null;
function dokumanlariYukle(): Promise<Readonly<Record<string, string>>> {
  if (onbellek) return Promise.resolve(onbellek);
  yukleniyor ??= import("@/lib/saglayici/dokumanlar.gen").then((m) => (onbellek = m.DOKUMANLAR));
  return yukleniyor;
}

function SatirIci({ p }: { p: Satirici[] }) {
  return (
    <>
      {p.map((x, i) => {
        if (x.tur === "kalin") return <strong key={i} style={{ color: R.metin }}>{x.metin}</strong>;
        if (x.tur === "kod") {
          return (
            <code key={i} style={{ fontFamily: "ui-monospace,Menlo,monospace", fontSize: "0.92em", padding: "1px 6px", borderRadius: 6,
                                   background: "var(--kb-notr, #EDF0EA)", color: R.koyu, overflowWrap: "anywhere" }}>{x.metin}</code>
          );
        }
        if (x.tur === "baglanti") {
          return (
            <a key={i} href={x.adres} target="_blank" rel="noopener noreferrer"
               style={{ color: R.koyu, fontWeight: 600, textUnderlineOffset: 3, overflowWrap: "anywhere" }}>{x.metin} ↗</a>
          );
        }
        return <React.Fragment key={i}>{x.metin}</React.Fragment>;
      })}
    </>
  );
}

function BlokCiz({ b, ilk }: { b: Blok; ilk: boolean }) {
  if (b.tur === "baslik") {
    if (b.duzey === 1) {
      return <span style={{ fontFamily: "Wise,Inter,sans-serif", fontSize: 24, lineHeight: 1.1, color: R.metin }}><SatirIci p={b.parca} /></span>;
    }
    return (
      <span style={{ marginTop: ilk ? 0 : 6, fontSize: 15, fontWeight: 700, color: R.metin }}>
        <SatirIci p={b.parca} />
      </span>
    );
  }
  if (b.tur === "paragraf") {
    return <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: R.gri }}><SatirIci p={b.parca} /></p>;
  }
  if (b.sirali) {
    return (
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
        {b.ogeler.map((o, i) => (
          <li key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <span aria-hidden style={{ width: 24, height: 24, borderRadius: 999, background: R.koyu, color: R.acik, display: "grid",
                                       placeItems: "center", fontSize: 12, fontWeight: 800, flex: "none" }}>{i + 1}</span>
            <span style={{ fontSize: 14, lineHeight: 1.55, color: R.gri, minWidth: 0 }}><SatirIci p={o} /></span>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
      {b.ogeler.map((o, i) => (
        <li key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <span aria-hidden style={{ width: 6, height: 6, borderRadius: 999, background: R.koyu, flex: "none", marginTop: 8 }} />
          <span style={{ fontSize: 14, lineHeight: 1.55, color: R.gri, minWidth: 0 }}><SatirIci p={o} /></span>
        </li>
      ))}
    </ul>
  );
}

export interface SaglayiciDokumanProps {
  /** Kartın anahtarı (ör. "stalwart", "aa") */
  anahtar?: unknown;
  /** Sol sütundaki güvenlik notları (dokümanın altında) */
  notlar?: unknown;
  /** Doküman sekmesinde: yükseklik sınırı yok */
  tam?: unknown;
}

export default function SaglayiciDokuman({ anahtar, notlar, tam }: SaglayiciDokumanProps) {
  const kart = typeof anahtar === "string" ? anahtar : "";
  const [md, setMd] = React.useState<string | null>(onbellek?.[kart] ?? null);
  const [hata, setHata] = React.useState(false);
  React.useEffect(() => {
    let canli = true;
    dokumanlariYukle().then((d) => { if (canli) { setMd(d[kart] ?? null); setHata(false); } }, () => { if (canli) setHata(true); });
    return () => { canli = false; };
  }, [kart]);
  const bloklar = React.useMemo(() => (md ? mdCoz(md) : []), [md]);
  const notListesi = Array.isArray(notlar) ? notlar.filter((x): x is string => typeof x === "string" && !!x.trim()) : [];

  return (
    <aside aria-label="Kurulum dokümanı"
      style={{ display: "flex", flexDirection: "column", gap: 12, padding: 20, borderRadius: 24, background: R.zemin, minWidth: 0,
               ...(tam === true ? {} : { maxHeight: "min(72vh, 760px)", overflowY: "auto" }) }}>
      <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: R.soluk }}>Kurulum dokümanı</span>
      {hata && <span style={{ fontSize: 14, color: R.gri }}>Doküman yüklenemedi; sayfayı yenile.</span>}
      {!hata && md === null && !kart && <span style={{ fontSize: 14, color: R.gri }}>Sağlayıcı seçilmedi.</span>}
      {!hata && md === null && kart ? (
        /* 30y: doküman okunurken yazı yerine paragraf iskeleti */
        <div role="status" aria-label="Doküman okunuyor" style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 2 }}>
          <span aria-hidden className="kb-isk" style={{ display: "block", width: "46%", height: 16 }} />
          {[96, 88, 92, 60].map((g, i) => <span key={i} aria-hidden className="kb-isk" style={{ display: "block", width: `${g}%`, height: 10, animationDelay: `${(i + 1) * 80}ms` }} />)}
          <span aria-hidden className="kb-isk" style={{ display: "block", width: "38%", height: 14, marginTop: 6, animationDelay: "400ms" }} />
          {[90, 72].map((g, i) => <span key={`b${i}`} aria-hidden className="kb-isk" style={{ display: "block", width: `${g}%`, height: 10, animationDelay: `${(i + 6) * 80}ms` }} />)}
        </div>
      ) : null}
      {bloklar.map((b, i) => <BlokCiz key={i} b={b} ilk={i === 0} />)}
      {notListesi.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 6, paddingTop: 14, borderTop: `1px solid ${R.cizgi}` }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: R.metin }}>Bilgiler nerede saklanır?</span>
          {notListesi.map((n, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <span aria-hidden style={{ width: 20, height: 20, borderRadius: 999, background: R.koyu, color: R.acik, display: "grid",
                                         placeItems: "center", flex: "none", marginTop: 1 }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
              </span>
              <span style={{ fontSize: 14, lineHeight: 1.5, color: R.gri }}>{n}</span>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
