"use client";
/**
 * 55 · ÖZET KARTLARI — sayfaların üstündeki istatistik kartlarının ortak tasarımı (Bildirimler › Genel bakış ile aynı):
 * ilk kart isteğe bağlı "vurgu" (koyu yeşil, büyük sayı), diğerleri açık tonlu kart; etiket, beyaz daire içinde simge,
 * Wise rakamla değer ve kısa açıklama. Basılabilen kart düğmedir (klavye ve ekran okuyucu); "seçim" kipinde kartlar
 * süzgeç gibi davranır, seçili kart vurgu görünümüne geçer (aria-pressed).
 */
import React from "react";

export interface OzetKarti {
  /** React anahtarı (verilmezse etiket) */
  anahtar?: string;
  etiket: string;
  deger: string;
  aciklama?: string;
  /** 24×24 SVG yolu (stroke) */
  ikon?: string;
  /** kartın açık tonu (vurgu kartında kullanılmaz) */
  ton?: string;
  /** koyu yeşil, büyük sayılı kart */
  vurgu?: boolean;
  /** seçim kipinde seçili */
  secili?: boolean;
  /** basınca (yoksa kart düz bir kutudur) */
  tikla?: () => void;
  /** vurgu kartında sayının altına ek içerik (ör. dağılım çubuğu) */
  ek?: React.ReactNode;
  /** değerin altında küçük hap (ör. önceki döneme göre değişim; renkleri anlamlı) */
  rozet?: { metin: string; arka: string; renk: string };
}

const OK = "M7 17L17 7M9 7h8v8";

/** Uzun değer kartı taşırmasın: karakter sayısına göre Wise boyu */
function degerBoyu(deger: string, vurgu: boolean): string {
  const n = deger.length;
  if (vurgu) return n > 10 ? "clamp(34px,5vw,44px)" : n > 7 ? "clamp(40px,6vw,56px)" : "clamp(48px,7vw,68px)";
  return n > 12 ? "28px" : n > 8 ? "36px" : n > 5 ? "44px" : "56px";
}

function Kart({ k, secim }: { k: OzetKarti; secim: boolean }) {
  const koyu = !!k.vurgu || (secim && !!k.secili);
  const icerik = (
    <>
      <span className="kb-ozet-ust">
        <span className="kb-ozet-etiket">{k.etiket}</span>
        <span className="kb-ozet-simge" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={koyu ? 2 : 1.9} strokeLinecap="round" strokeLinejoin="round">
            <path d={k.ikon ?? OK} />
          </svg>
        </span>
      </span>
      <span className="kb-ozet-alt">
        <span className="kb-ozet-deger" style={{ "--kb-ozet-boy": degerBoyu(k.deger, koyu && !secim) } as React.CSSProperties}>{k.deger}</span>
        {k.ek ? <span className="kb-ozet-ek">{k.ek}</span> : null}
        {k.rozet ? <span className="kb-ozet-rozet" style={{ background: k.rozet.arka, color: k.rozet.renk }}>{k.rozet.metin}</span> : null}
        {k.aciklama ? <span className="kb-ozet-aciklama">{k.aciklama}</span> : null}
      </span>
    </>
  );
  const sinif = `kb-ozet-kart${koyu ? " kb-ozet-kart--koyu" : ""}${k.vurgu ? " kb-ozet-kart--genis" : ""}`;
  const stil: React.CSSProperties | undefined = koyu ? undefined : { background: k.ton ?? "var(--kb-notr-acik, #F6F7F4)" };
  if (k.tikla) {
    return (
      <button type="button" className={sinif} style={stil} onClick={k.tikla} aria-pressed={secim ? !!k.secili : undefined}>
        {icerik}
      </button>
    );
  }
  return <div className={sinif} style={stil}>{icerik}</div>;
}

/** `etiket`: grubun ekran okuyucu adı (prototipte `<Dc ad=…>` adı `ad` olduğu için ayrı ad) */
export default function OzetKartlari({ kartlar, etiket, secim = false }: { kartlar: OzetKarti[]; etiket?: string; secim?: boolean }) {
  if (!Array.isArray(kartlar) || !kartlar.length) return null;
  return (
    <div className="kb-ozet" role={etiket ? "group" : undefined} aria-label={etiket}>
      {kartlar.map((k) => <Kart key={k.anahtar ?? k.etiket} k={k} secim={secim} />)}
    </div>
  );
}

/** Yüklenirken aynı yerleşimde iskelet (sayfa zıplamaz) */
export function OzetIskelet({ adet = 4, vurgu = true }: { adet?: number; vurgu?: boolean }) {
  return (
    <div className="kb-ozet" aria-hidden="true">
      {Array.from({ length: adet }, (_, i) => (
        <div key={i} className={`kb-ozet-kart kb-ozet-kart--iskelet${vurgu && i === 0 ? " kb-ozet-kart--genis" : ""}`}>
          <span className="kb-isk" style={{ width: "46%", height: 12, animationDelay: `${i * 90}ms` }} />
          <span className="kb-isk" style={{ width: "58%", height: 40, animationDelay: `${i * 90}ms` }} />
        </div>
      ))}
    </div>
  );
}

/** Vurgu kartının altındaki dağılım (Bildirimler'deki platform noktaları gibi): ad ve yüzde; renk yalnız işaret */
export function OzetDagilim({ parcalar }: { parcalar: ReadonlyArray<{ ad: string; sayi: number; renk: string }> }) {
  const toplam = parcalar.reduce((t, p) => t + Math.max(0, p.sayi), 0);
  return (
    <span style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", fontSize: 13, color: "rgba(255,255,255,.86)" }}>
      {parcalar.map((p) => (
        <span key={p.ad} style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
          <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 999, background: p.renk, flex: "none" }} />
          {p.ad} %{toplam ? Math.round((Math.max(0, p.sayi) / toplam) * 100) : 0}
        </span>
      ))}
    </span>
  );
}
