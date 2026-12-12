"use client";
/**
 * 33 — PANELİN TEK TAM SAYFA ONBOARDING TASARIMI (kurulum sihirbazı, iki adımlı doğrulama kurulumu, davetin son
 * sayfası). Üstte marka harfi ve akışın adı, ortada adım çubuğu (en çok dört ad görünür, şerit kayar), sağda çıkış;
 * ortada 3B simge, Wise başlık, tek satır alt başlık ve içerik; altta Geri + ana düğme.
 *
 * Davet kabulünün ilk adımları (prototip şablonu) aynı ölçüleri kullanır; yeni tam sayfa akışlar buradan geçer.
 */
import React from "react";
import { akisCubugu, type AkisCubugu } from "@/lib/akis-cubugu";

export const OB = { koyu: "#163300", acik: "#9FE870", kul: "#EDF0EA", yazi: "#0E0F0C", gri: "#454745", ayrac: "#E8EAE5", kirmizi: "#CB272F", cizgi: "#C9CCC5" };

export const OB_BICEM = `
@keyframes ssIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes ssSpin{to{transform:rotate(360deg)}}
@keyframes ssPop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}
.kss-kok[role="dialog"]{border-radius:0!important;max-height:none!important}
.kss-girdi:focus,.kss-ekli:focus-within{border-color:#163300!important;box-shadow:0 0 0 1px #163300}
.kss-yukle:hover{border-color:#163300!important}
.kss-ana{transition:background-color .25s ease,transform .12s ease}
.kss-ana:active{transform:scale(.98)}
.kss-satir{transition:background-color .15s ease}
.kss-satir:hover{background:#F6F7F4!important}
@media(max-width:760px){.kss-h1{font-size:44px!important}.kss-simge{width:76px!important;height:76px!important}.kss-govde{padding:24px 18px 40px!important;gap:22px!important}.kss-alt{padding:12px 14px 16px!important}}
@media(prefers-reduced-motion:reduce){.kss-kok,.kss-kok *{animation:none!important;transition:none!important}}
`;

export const DONEN = (boy: number) => (
  <span aria-hidden style={{ width: boy, height: boy, borderRadius: 999, border: `2px solid ${OB.cizgi}`, borderTopColor: OB.koyu, display: "inline-block",
    animation: "ssSpin .7s linear infinite", flex: "none" }} />
);

export function AdimCubugu({ c }: { c: AkisCubugu }) {
  const kay = "cubic-bezier(.22,1,.36,1)";
  const maske = "linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent)";
  return (
    <div className="fl-step" role="progressbar" aria-label="Adımlar" aria-valuemin={1} aria-valuemax={c.toplam} aria-valuenow={c.simdi} aria-valuetext={c.metin}
      style={{ width: `min(${c.genislik}, 40vw)`, minWidth: 0, justifySelf: "center", padding: "4px 0" }}>
      <div style={{ position: "relative", height: 6 }}>
        <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: c.dolu, borderRadius: 999, background: OB.koyu, transition: `width .45s ${kay}` }} />
        <span style={{ position: "absolute", left: c.kalanSol, right: 0, top: 0, bottom: 0, borderRadius: 999, background: "#8E918B", transition: `left .45s ${kay}` }} />
      </div>
      <div style={{ overflow: "hidden", margin: "0 -72px", padding: "10px 72px 0", pointerEvents: "none", WebkitMaskImage: maske, maskImage: maske }}>
        <div style={{ display: "flex", justifyContent: "space-between", width: c.seritGenislik, transform: c.kaydir, transition: `transform .45s ${kay}` }}>
          {c.noktalar.map((n) => (
            <span key={n.i} className="fl-lab" data-on={n.on} aria-hidden
              style={{ width: 0, display: "flex", justifyContent: "center", whiteSpace: "nowrap", fontSize: 13, lineHeight: "18px", fontWeight: n.kalinlik, color: n.renk,
                opacity: n.opaklik, transition: "color .25s ease, opacity .3s ease" }}>{n.etiket}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface ObDugme { metin: string; tikla: () => void; kapali?: boolean; mesgul?: boolean; vurgu?: boolean }

export function OnboardingSayfasi({ etiket, basHarf, adimlar, aktif, bitti = false, cikis, simge, baslik, alt, geri, birincil, bag, altSatir, kapaniyor, icerikAnahtari, children }: {
  /** üst soldaki akış adı ("Kurulum", "Ekibe katıl", "Güvenlik") */
  etiket: string;
  /** sitenin baş harfi */
  basHarf: string;
  adimlar: readonly string[];
  /** 0'dan */
  aktif: number;
  bitti?: boolean;
  /** sağ üstteki düğme ("Sonra tamamla", "Çık") */
  cikis?: { metin: string; tikla: () => void } | null;
  /** /assets/3d/<simge>.webp */
  simge: string;
  baslik: string;
  alt?: React.ReactNode;
  geri?: (() => void) | null;
  birincil?: ObDugme | null;
  /** ana düğmenin solunda altı çizili bağlantı düğmesi */
  bag?: { metin: string; tikla: () => void } | null;
  /** alt satırın tamamı özelse (verilirse geri/birincil/bag yok sayılır) */
  altSatir?: React.ReactNode;
  kapaniyor?: boolean;
  /** aynı adım çubuğu konumunda içerik değişiyorsa (bir adımın alt adımları) giriş canlandırması için */
  icerikAnahtari?: string;
  children?: React.ReactNode;
}) {
  const cubuk = akisCubugu(adimlar, aktif + 1, bitti);
  const anahtar = icerikAnahtari ?? cubuk.anahtar;
  const kaydirici = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => { kaydirici.current?.scrollTo({ top: 0 }); }, [anahtar, bitti]);
  const mesgul = !!birincil?.mesgul;
  return (
    <div className="kss-kok" data-flow="1" role="dialog" aria-modal="true" aria-label={etiket}
      style={{ position: "fixed", inset: 0, zIndex: 55, background: "#fff", display: "flex", flexDirection: "column", fontFamily: "Inter, system-ui, sans-serif", color: OB.yazi,
        animation: "ssIn .35s ease", opacity: kapaniyor ? 0 : 1, transition: "opacity .25s" }}>
      <style>{OB_BICEM}</style>
      <div ref={kaydirici} data-step={cubuk.anahtar} style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", display: "flex", flexDirection: "column" }}>
        <div className="fl-head" style={{ flex: "none", display: "grid", gridTemplateColumns: "minmax(0,1fr) auto minmax(0,1fr)", alignItems: "center", gap: 24, padding: "18px 32px", borderBottom: `1px solid ${OB.ayrac}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 150 }}>
            <span aria-hidden style={{ width: 32, height: 32, borderRadius: 999, background: OB.acik, color: OB.koyu, display: "grid", placeItems: "center", fontWeight: 800 }}>{basHarf}</span>
            <span style={{ fontSize: 15, fontWeight: 600, color: OB.gri }}>{etiket}</span>
          </div>
          {adimlar.length > 1 ? <AdimCubugu c={cubuk} /> : <span />}
          <div style={{ justifySelf: "end", minWidth: 150, display: "flex", justifyContent: "flex-end" }}>
            {cikis ? (
              <button type="button" onClick={cikis.tikla}
                style={{ height: 40, padding: "0 16px", borderRadius: 999, border: "none", background: OB.kul, color: OB.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>{cikis.metin}</button>
            ) : null}
          </div>
        </div>

        <div className="kss-govde" style={{ flex: "none", width: "100%", maxWidth: 880, boxSizing: "border-box", margin: "auto", padding: "40px 32px 60px", display: "flex", flexDirection: "column", gap: 30 }}>
          <div key={`b-${anahtar}`} style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 12, animation: "ssIn .35s ease" }}>
            <img className="kss-simge" src={`/assets/3d/${simge}.webp`} alt="" width={104} height={104} decoding="async" style={{ width: 104, height: 104, objectFit: "contain" }} />
            <h1 className="kss-h1" style={{ margin: 0, fontFamily: "Wise, Inter, sans-serif", fontSize: 60, lineHeight: 0.92, fontWeight: 400, textWrap: "balance" }}>{baslik}</h1>
            {alt ? <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5, color: OB.gri, textWrap: "balance" }}>{alt}</p> : null}
          </div>
          <div key={`i-${anahtar}`} style={{ animation: "ssIn .35s ease" }}>{children}</div>
        </div>
      </div>

      <div className="kss-alt" style={{ padding: "16px 24px 28px", display: "flex", justifyContent: "center", borderTop: `1px solid ${OB.ayrac}` }}>
        {altSatir ?? (
          <div style={{ width: "100%", maxWidth: 640, display: "flex", gap: 10 }}>
            {geri ? (
              <button type="button" disabled={mesgul} onClick={geri}
                style={{ height: 56, padding: "0 28px", borderRadius: 999, border: "none", background: OB.kul, color: OB.koyu, fontSize: 16, fontWeight: 600, cursor: mesgul ? "default" : "pointer", opacity: mesgul ? 0.6 : 1 }}>Geri</button>
            ) : null}
            {bag ? (
              <button type="button" disabled={mesgul} onClick={bag.tikla}
                style={{ height: 56, padding: "0 22px", borderRadius: 999, border: "none", background: "transparent", color: OB.koyu, fontSize: 16, fontWeight: 600, cursor: "pointer",
                  textDecoration: "underline", textUnderlineOffset: 3 }}>{bag.metin}</button>
            ) : null}
            {birincil ? (
              <button type="button" className="kss-ana" disabled={mesgul || birincil.kapali} aria-busy={mesgul || undefined} onClick={birincil.tikla}
                style={{ flex: 1, height: 56, borderRadius: 999, border: "none", background: birincil.vurgu === false ? OB.kul : OB.acik, color: OB.koyu, fontSize: 16, fontWeight: 600,
                  cursor: mesgul || birincil.kapali ? "default" : "pointer", opacity: mesgul || birincil.kapali ? 0.7 : 1,
                  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                {mesgul ? DONEN(16) : null}{birincil.metin}
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

export type { AkisCubugu };
