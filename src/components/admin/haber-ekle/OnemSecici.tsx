"use client";
/**
 * 67 · ÖNEM PUANI SEÇİCİ (haber ekleme › Yayın ve düzenleme › Yayın): yatay kaydırıcı 0–100. Kaydırdıkça sayı ve bant
 * (Yerel · İl geneli · Türkiye geneli · Gündem · Olağanüstü) canlı değişir; tıklama ya da klavyeyle atlayınca sayı akarak
 * gelir (hareket azaltılmışsa doğrudan). Editör seçmezse yapay zekânın puanı geçerlidir (soluk gösterilir); "Yapay zekâya
 * bırak" editörün puanını kaldırır. Yerel <input type="range">: dokunmatik, klavye (oklar, PageUp/PageDown, Home/End)
 * ve ekran okuyucu (aria-valuetext) kendiliğinden. Kayıt: admin_haber_kaydet › onem (lib/haber-onem, yalnız değişince).
 */
import React from "react";

import { BANT_ADI, onemBandi, onemDegeri, onemMetni, type OnemBandi } from "@/lib/haber-onem";

/** bant rengi: zemin, yazı ve iz dolgusu (panel rengine uyar; olağanüstü kırmızı her temada kırmızı) */
const BANT: Record<OnemBandi, { zemin: string; yazi: string; dolgu: string }> = {
  yerel: { zemin: "var(--kb-notr, #EDF0EA)", yazi: "#454745", dolgu: "#A8ACA4" },
  il: { zemin: "var(--kb-yumusak, #E2F6D5)", yazi: "var(--kb-ana, #163300)", dolgu: "var(--kb-orta, #9BD77A)" },
  ulusal: { zemin: "var(--kb-vurgu, #9FE870)", yazi: "var(--kb-ana, #163300)", dolgu: "var(--kb-vurgu, #9FE870)" },
  gundem: { zemin: "var(--kb-ana, #163300)", yazi: "var(--kb-vurgu, #9FE870)", dolgu: "var(--kb-ana, #163300)" },
  olaganustu: { zemin: "#CB272F", yazi: "#fff", dolgu: "#CB272F" },
};
const SINIRLAR = [30, 60, 80, 90] as const;

/** Sayı atlayınca kısa bir akışla gelir (sürüklerken adım adım zaten akar) */
function useAkanSayi(hedef: number | null): number | null {
  const [gorunen, setGorunen] = React.useState(hedef);
  /* akış yarıdayken yeni hedef gelirse ekrandaki sayıdan sürer (zıplamaz) */
  const ekran = React.useRef(hedef);
  React.useEffect(() => {
    const bas = ekran.current;
    const yaz = (n: number | null) => { ekran.current = n; setGorunen(n); };
    if (hedef === null || bas === null || Math.abs(hedef - bas) <= 2
      || (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)) {
      yaz(hedef);
      return;
    }
    const t0 = performance.now();
    const sure = 220;
    let kare = 0;
    const adim = (t: number) => {
      const p = Math.min(1, (t - t0) / sure);
      const e = 1 - (1 - p) ** 3;
      yaz(Math.round(bas + (hedef - bas) * e));
      if (p < 1) kare = requestAnimationFrame(adim);
    };
    kare = requestAnimationFrame(adim);
    return () => cancelAnimationFrame(kare);
  }, [hedef]);
  return gorunen;
}

export default function OnemSecici(props: { deger?: unknown; yz?: unknown; degis?: unknown; kimlik?: unknown }) {
  const elle = onemDegeri(props.deger);
  const yz = onemDegeri(props.yz);
  const degis = typeof props.degis === "function" ? (props.degis as (n: number | null) => void) : null;
  const kimlik = typeof props.kimlik === "string" && props.kimlik ? props.kimlik : "kb-onem";
  const deger = elle ?? yz;
  const bos = deger === null;
  const akan = useAkanSayi(deger);
  const bant = onemBandi(deger ?? 50);
  const renk = BANT[bant];
  const [basili, setBasili] = React.useState(false);

  return (
    <div className="kb-onem" data-elle={elle !== null ? "1" : undefined} data-bos={bos ? "1" : undefined}>
      <div className="kb-onem-ust">
        <label htmlFor={kimlik} className="kb-onem-etiket">Önem puanı</label>
        {elle !== null ? (
          <button type="button" className="kb-onem-birak" onClick={() => degis?.(null)} disabled={!degis}>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4v6h6M5.6 15a7 7 0 1 0 1.2-8.2L4 10" />
            </svg>
            Yapay zekâya bırak
          </button>
        ) : (
          <span className="kb-onem-kim">{yz !== null ? "Yapay zekâ" : "Otomatik"}</span>
        )}
      </div>
      <div className="kb-onem-deger" aria-hidden="true">
        <span className="kb-onem-sayi" data-basili={basili ? "1" : undefined}>{akan ?? "—"}</span>
        <span className="kb-onem-bant" style={{ background: bos ? "var(--kb-notr, #EDF0EA)" : renk.zemin, color: bos ? "#6A6C6A" : renk.yazi }}>
          {bos ? "Belirlenmedi" : BANT_ADI[bant]}
        </span>
      </div>
      {/* dolgu ve bant sınırları kaydırıcının topuzuyla hizalı: topuz merkezi 13 px … (genişlik − 13 px) arasında gezer */}
      <div className="kb-onem-iz" style={{ "--kb-onem-oran": String((deger ?? 50) / 100), "--kb-onem-dolgu": bos ? "transparent" : renk.dolgu,
        "--kb-onem-topuz": bos ? "#C9CCC5" : renk.dolgu } as React.CSSProperties}>
        <span className="kb-onem-cizgi" aria-hidden="true">
          <span className="kb-onem-dolu" />
          {SINIRLAR.map((s) => <span key={s} className="kb-onem-sinir" style={{ left: `calc(13px + (100% - 26px) * ${s / 100})` }} />)}
        </span>
        <input id={kimlik} type="range" min={0} max={100} step={1} value={deger ?? 50} disabled={!degis}
          aria-valuetext={onemMetni({ elle, yz })}
          onChange={(e) => degis?.(onemDegeri(e.currentTarget.valueAsNumber))}
          onPointerDown={() => setBasili(true)} onPointerUp={() => setBasili(false)} onPointerCancel={() => setBasili(false)} onBlur={() => setBasili(false)}
          className="kb-onem-girdi" />
      </div>
    </div>
  );
}
