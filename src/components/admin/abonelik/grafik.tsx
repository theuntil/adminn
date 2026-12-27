"use client";
/**
 * 51 · Abonelik istatistiklerinin grafik parçaları (Wise dili; dataviz yöntemi):
 *   · renkler doğrulandı (validate_palette: #2f7d12 ↔ #6a4ce2, açık zeminde bütün denetimler geçti)
 *   · ince çubuk (en çok 24 px), veri ucu 4 px yuvarlak, taban düz; 2 px zemin aralığı; çizgiler 1 px düz
 *   · her grafikte üzerine gelince / klavyeyle odakta ipucu ve "Tablo" görünümü (değer yalnız ipucuna kalmaz)
 *   · yazılar metin renginde (seri rengi yalnız işarette); ilk yüklemede çubuklar büyüyerek gelir
 */
import React from "react";

import { temizUst } from "@/lib/bulten-istatistik";

export const G = {
  /* 62: birincil seri panel renginde (--kb-seri: yeşilde #2f7d12, öbür renklerde aynı tonun okunur koyuluğu) */
  seri1: "var(--kb-seri, #2f7d12)", seri2: "#6a4ce2", iz: "var(--kb-yumusak, #E2F6D5)",
  yazi: "#0E0F0C", ikincil: "#6A6C6A", izgara: "#E8EAE5", taban: "#C9CCC5", zemin: "#fff", koyu: "var(--kb-ana, #163300)", kul: "var(--kb-notr, #EDF0EA)",
};

const sayi = (n: number) => n.toLocaleString("tr-TR");

/** Çubukların büyüyerek gelmesi: ilk çizimden bir kare sonra açılır (hareket azaltılmışsa hemen) */
export function useAcilis(): boolean {
  const [acik, setAcik] = React.useState(false);
  React.useEffect(() => {
    const az = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (az) { setAcik(true); return; }
    const k = requestAnimationFrame(() => requestAnimationFrame(() => setAcik(true)));
    return () => cancelAnimationFrame(k);
  }, []);
  return acik;
}

/** Kart: başlık, alt başlık, sağda "Tablo" düğmesi; altında grafik ya da tablo */
export function GrafikKarti({ baslik, alt, sag, tablo, children, genis }: {
  baslik: string; alt?: React.ReactNode; sag?: React.ReactNode; tablo?: React.ReactNode; children: React.ReactNode; genis?: boolean;
}) {
  const [tabloAcik, setTabloAcik] = React.useState(false);
  const kimlik = React.useId();
  return (
    <section aria-labelledby={kimlik} className="kb-ab-kart" style={{ gridColumn: genis ? "1 / -1" : undefined, background: "#fff", border: `1px solid ${G.izgara}`, borderRadius: 24,
      padding: 24, display: "flex", flexDirection: "column", gap: 18, minWidth: 0, boxShadow: "0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04)" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 200px", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
          <h3 id={kimlik} style={{ margin: 0, fontSize: 18, fontWeight: 600, letterSpacing: "-0.01em", color: G.yazi }}>{baslik}</h3>
          {alt ? <span style={{ fontSize: 13.5, color: G.ikincil, lineHeight: 1.45 }}>{alt}</span> : null}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {sag}
          {tablo ? (
            <button type="button" onClick={() => setTabloAcik((x) => !x)} aria-pressed={tabloAcik}
              style={{ height: 32, padding: "0 12px", borderRadius: 999, border: "none", background: tabloAcik ? G.koyu : G.kul, color: tabloAcik ? "#fff" : G.koyu,
                fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>Tablo</button>
          ) : null}
        </div>
      </div>
      {tabloAcik && tablo ? tablo : children}
    </section>
  );
}

/** Basit tablo görünümü (her grafiğin erişilebilir ikizi) */
export function Tablo({ basliklar, satirlar }: { basliklar: string[]; satirlar: Array<Array<React.ReactNode>> }) {
  return (
    <div style={{ maxHeight: 320, overflow: "auto", borderRadius: 14, border: `1px solid ${G.izgara}` }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5, fontVariantNumeric: "tabular-nums" }}>
        <thead>
          <tr>{basliklar.map((b, i) => (
            <th key={b} scope="col" style={{ position: "sticky", top: 0, background: "var(--kb-notr-acik, #F6F7F4)", textAlign: i ? "right" : "left", padding: "10px 14px",
              fontWeight: 600, color: G.ikincil, borderBottom: `1px solid ${G.izgara}` }}>{b}</th>
          ))}</tr>
        </thead>
        <tbody>
          {satirlar.map((s, i) => (
            <tr key={i}>{s.map((h, j) => (
              <td key={j} style={{ padding: "9px 14px", textAlign: j ? "right" : "left", borderTop: i ? `1px solid ${G.izgara}` : undefined, color: G.yazi }}>{h}</td>
            ))}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Lejant: çubuk grafiğinde dikdörtgen işaret */
export function Lejant({ ogeler }: { ogeler: Array<{ ad: string; renk: string }> }) {
  return (
    <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }} aria-hidden="true">
      {ogeler.map((o) => (
        <span key={o.ad} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, color: G.ikincil, fontWeight: 600 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: o.renk }} />{o.ad}
        </span>
      ))}
    </div>
  );
}

export interface Sutun { anahtar: string; etiket: string; uzunEtiket?: string; ust: number; alt?: number }

/**
 * Sütun grafiği. `alt` verilirse ıraksak: üstte birinci seri, tabanın altında ikinci seri (aynı ölçek).
 * İpucu: üzerine gelince ya da grafik odaktayken ← → ile; ipucunda önce değer, sonra ad.
 */
export function SutunGrafigi({ veri, adlar, renkler, yukseklik = 180, etiketAraligi, birim }: {
  veri: Sutun[]; adlar: [string, string?]; renkler: [string, string?]; yukseklik?: number; etiketAraligi?: number; birim?: string;
}) {
  const acik = useAcilis();
  const [aktif, setAktif] = React.useState<number | null>(null);
  const kutu = React.useRef<HTMLDivElement | null>(null);
  const iraksak = veri.some((d) => d.alt !== undefined);
  const ustEn = temizUst(Math.max(0, ...veri.map((d) => d.ust)));
  const altEnHam = iraksak ? Math.max(0, ...veri.map((d) => d.alt ?? 0)) : 0;
  const altEn = altEnHam > 0 ? temizUst(altEnHam) : 0;
  const toplam = ustEn + altEn;
  const ustH = Math.round(yukseklik * (ustEn / toplam));
  const altH = yukseklik - ustH;
  const aralik = etiketAraligi ?? Math.max(1, Math.ceil(veri.length / 6));
  const tus = (e: React.KeyboardEvent) => {
    if (!veri.length) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      setAktif((i) => Math.min(veri.length - 1, Math.max(0, (i ?? veri.length - 1) + (e.key === "ArrowRight" ? 1 : -1))));
    } else if (e.key === "Home") { e.preventDefault(); setAktif(0); }
    else if (e.key === "End") { e.preventDefault(); setAktif(veri.length - 1); }
  };
  const a = aktif !== null ? veri[aktif] : null;
  const solYuzde = aktif !== null ? ((aktif + 0.5) / veri.length) * 100 : 0;
  const ozet = `${adlar[0]}${adlar[1] ? ` ve ${adlar[1]}` : ""}, ${veri.length} sütun. Ok tuşlarıyla gezilir.`;

  return (
    <div style={{ display: "flex", gap: 10, minWidth: 0 }}>
      {/* y ekseni: 0 ve üst sınırlar */}
      <div aria-hidden="true" style={{ position: "relative", width: 34, height: yukseklik, flex: "none", fontSize: 11, color: G.ikincil, fontVariantNumeric: "tabular-nums", textAlign: "right" }}>
        <span style={{ position: "absolute", right: 0, top: -7 }}>{sayi(ustEn)}</span>
        <span style={{ position: "absolute", right: 0, top: ustH - 7 }}>0</span>
        {altEn ? <span style={{ position: "absolute", right: 0, top: yukseklik - 7 }}>−{sayi(altEn)}</span> : null}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div ref={kutu} tabIndex={0} role="group" aria-label={ozet} onKeyDown={tus} onFocus={() => setAktif((i) => i ?? veri.length - 1)}
          onBlur={() => setAktif(null)} onPointerLeave={() => setAktif(null)}
          className="kb-ab-grafik" style={{ position: "relative", height: yukseklik, outline: "none", borderRadius: 6 }}>
          {/* ızgara: üst, orta, taban (1 px, düz) */}
          <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1, background: G.izgara }} />
          <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: Math.round(ustH / 2), height: 1, background: G.izgara }} />
          {altEn ? <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 1, background: G.izgara }} /> : null}
          <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: ustH, height: 1, background: G.taban, zIndex: 1 }} />
          <div style={{ position: "absolute", inset: 0, display: "flex" }}>
            {veri.map((d, i) => {
              const hu = ustEn ? (d.ust / ustEn) * ustH : 0;
              const ha = altEn ? ((d.alt ?? 0) / altEn) * altH : 0;
              const on = aktif === i;
              const gecikme = `${Math.min(i * 12, 500)}ms`;
              return (
                <div key={d.anahtar} onPointerEnter={() => setAktif(i)} style={{ flex: "1 1 0", minWidth: 0, position: "relative", cursor: "default",
                  background: on ? "rgba(14,15,12,.04)" : "transparent", borderRadius: 4 }}>
                  {/* üst seri: taban düz, uç 4 px yuvarlak; 2 px zemin aralığı */}
                  <span aria-hidden="true" style={{ position: "absolute", left: "50%", bottom: yukseklik - ustH, width: "min(24px, calc(100% - 2px))", height: Math.max(d.ust > 0 ? 2 : 0, hu),
                    transform: `translateX(-50%) scaleY(${acik ? 1 : 0})`, transformOrigin: "bottom", transition: `transform .6s cubic-bezier(.22,1,.36,1) ${gecikme}`,
                    background: renkler[0], borderRadius: "4px 4px 0 0", opacity: aktif === null || on ? 1 : 0.55 }} />
                  {iraksak ? (
                    <span aria-hidden="true" style={{ position: "absolute", left: "50%", top: ustH + 1, width: "min(24px, calc(100% - 2px))", height: Math.max((d.alt ?? 0) > 0 ? 2 : 0, ha),
                      transform: `translateX(-50%) scaleY(${acik ? 1 : 0})`, transformOrigin: "top", transition: `transform .6s cubic-bezier(.22,1,.36,1) ${gecikme}`,
                      background: renkler[1] ?? G.seri2, borderRadius: "0 0 4px 4px", opacity: aktif === null || on ? 1 : 0.55 }} />
                  ) : null}
                </div>
              );
            })}
          </div>
          {a ? (
            <div role="status" style={{ position: "absolute", top: -8, left: `${solYuzde}%`, transform: `translate(${solYuzde > 70 ? "-100%" : solYuzde < 30 ? "0" : "-50%"}, -100%)`,
              background: G.yazi, color: "#fff", borderRadius: 12, padding: "8px 12px", fontSize: 12.5, lineHeight: 1.45, whiteSpace: "nowrap", pointerEvents: "none", zIndex: 3,
              boxShadow: "0 8px 24px rgba(14,15,12,.18)" }}>
              <div style={{ color: "rgba(255,255,255,.72)", marginBottom: 2 }}>{a.uzunEtiket ?? a.etiket}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span aria-hidden="true" style={{ width: 12, height: 3, borderRadius: 2, background: renkler[0] }} />
                <b style={{ fontWeight: 700 }}>{sayi(a.ust)}{birim ?? ""}</b><span style={{ color: "rgba(255,255,255,.72)" }}>{adlar[0]}</span>
              </div>
              {iraksak && adlar[1] ? (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span aria-hidden="true" style={{ width: 12, height: 3, borderRadius: 2, background: renkler[1] ?? G.seri2 }} />
                  <b style={{ fontWeight: 700 }}>{sayi(a.alt ?? 0)}{birim ?? ""}</b><span style={{ color: "rgba(255,255,255,.72)" }}>{adlar[1]}</span>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
        {/* x ekseni bandı (yükseklik kutuya dahil) */}
        <div aria-hidden="true" style={{ position: "relative", height: 22, marginTop: 6 }}>
          {veri.map((d, i) => (i % aralik === 0 || i === veri.length - 1) && !(i !== veri.length - 1 && veri.length - 1 - i < aralik / 2) ? (
            <span key={d.anahtar} style={{ position: "absolute", left: `${((i + 0.5) / veri.length) * 100}%`, transform: `translateX(${i === 0 ? "-20%" : i === veri.length - 1 ? "-80%" : "-50%"})`,
              fontSize: 11, color: G.ikincil, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{d.etiket}</span>
          ) : null)}
        </div>
      </div>
    </div>
  );
}

/** Sıralı yatay çubuklar: ad solda, çubuk ve değeri sağda (tek renk; en büyük önce) */
export function SiraliCubuklar({ satirlar, renk = G.seri1, bos }: {
  satirlar: Array<{ ad: string; n: number; isaret?: string | null; alt?: string }>; renk?: string; bos: string;
}) {
  const acik = useAcilis();
  const en = Math.max(1, ...satirlar.map((s) => s.n));
  if (!satirlar.length) return <p style={{ margin: 0, padding: "18px 0", color: G.ikincil, fontSize: 14 }}>{bos}</p>;
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
      {satirlar.map((s, i) => (
        <li key={s.ad} className="kb-ab-sira" style={{ display: "grid", gridTemplateColumns: "minmax(92px, 34%) 1fr", alignItems: "center", gap: 12 }}
          aria-label={`${s.ad}: ${sayi(s.n)}${s.alt ? `, ${s.alt}` : ""}`}>
          <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, fontSize: 14, color: G.yazi }}>
            {s.isaret ? <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 999, background: s.isaret, flex: "none" }} /> : null}
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={s.ad}>{s.ad}</span>
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
            <span aria-hidden="true" style={{ flex: "0 1 auto", width: `${Math.max(2, (s.n / en) * 82)}%`, height: 12, background: renk, borderRadius: "0 4px 4px 0",
              transform: `scaleX(${acik ? 1 : 0})`, transformOrigin: "left", transition: `transform .6s cubic-bezier(.22,1,.36,1) ${i * 40}ms` }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: G.yazi, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{sayi(s.n)}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Uzun bölümlü çubuk: bir bütünün parçaları (≤ 6), payı sığıyorsa içinde; lejant adları sırayla verir */
export function BolumluCubuk({ parcalar, etiket }: { parcalar: Array<{ ad: string; n: number; renk: string }>; etiket: string }) {
  const acik = useAcilis();
  const toplam = parcalar.reduce((t, p) => t + p.n, 0);
  const gorunen = parcalar.filter((p) => p.n > 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div role="img" aria-label={`${etiket}: ${parcalar.map((p) => `${p.ad} ${sayi(p.n)} (%${toplam ? Math.round((p.n / toplam) * 100) : 0})`).join(", ")}`}
        style={{ display: "flex", gap: 2, height: 28, borderRadius: 4, overflow: "hidden", background: toplam ? "transparent" : G.kul }}>
        {gorunen.map((p, i) => {
          const y = toplam ? (p.n / toplam) * 100 : 0;
          return (
            <span key={p.ad} style={{ width: `${y}%`, background: p.renk, borderRadius: 4, display: "flex", alignItems: "center", paddingLeft: y >= 12 ? 10 : 0,
              color: "#fff", fontSize: 12.5, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden",
              transform: `scaleX(${acik ? 1 : 0})`, transformOrigin: "left", transition: `transform .6s cubic-bezier(.22,1,.36,1) ${i * 80}ms` }}>
              {y >= 12 ? `%${Math.round(y)}` : null}
            </span>
          );
        })}
      </div>
      <Lejant ogeler={parcalar.map((p) => ({ ad: `${p.ad} · ${sayi(p.n)}`, renk: p.renk }))} />
    </div>
  );
}

/** İnce ölçer: aynı rampanın açık izi üzerinde dolu kısım */
export function Olcer({ ad, n, toplam, renk = G.seri1, iz = G.iz }: { ad: string; n: number; toplam: number; renk?: string; iz?: string }) {
  const acik = useAcilis();
  const y = toplam > 0 ? Math.min(100, (n / toplam) * 100) : 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, justifyContent: "space-between" }}>
        <span style={{ fontSize: 14, color: G.yazi, fontWeight: 600 }}>{ad}</span>
        <span style={{ fontSize: 13, color: G.ikincil }}><b style={{ color: G.yazi }}>{sayi(n)}</b> abone · %{Math.round(y)}</span>
      </div>
      <div role="meter" aria-label={ad} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(y)} style={{ height: 8, borderRadius: 999, background: iz, overflow: "hidden" }}>
        <span style={{ display: "block", height: "100%", width: `${y}%`, background: renk, borderRadius: 999,
          transform: `scaleX(${acik ? 1 : 0})`, transformOrigin: "left", transition: "transform .7s cubic-bezier(.22,1,.36,1)" }} />
      </div>
    </div>
  );
}
