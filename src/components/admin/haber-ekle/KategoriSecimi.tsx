"use client";
/**
 * Haber düzenleme › Kategori (45) — yan sütunda kısa seçici.
 *
 * Düzenleme ekranında kategori büyük kart ızgarasıydı (~600 px): sayfa çok
 * uzuyordu. Burada yerel `<select>` (klavye, ekran okuyucu ve telefonda doğal
 * seçim listesi kendiliğinden doğru). 46: renk noktası kalktı (sade).
 * Alt kategoriler ana kategorinin altında grup olarak. Haber ekleme akışındaki
 * büyük kart ızgarası olduğu gibi duruyor.
 */
import React from "react";

interface Kat { id: string; name: string; parent: string | null }

function katlariOku(x: unknown): Kat[] {
  if (!Array.isArray(x)) return [];
  const l: Kat[] = [];
  for (const t of x) {
    if (!t || typeof t !== "object") continue;
    const o = t as Record<string, unknown>;
    if (typeof o.id !== "string" || typeof o.name !== "string") continue;
    l.push({
      id: o.id, name: o.name,
      parent: typeof o.parent === "string" && o.parent ? o.parent : null,
    });
  }
  return l;
}

export default function KategoriSecimi(props: { kategoriler?: unknown; deger?: unknown; degis?: unknown; hata?: unknown }) {
  const kat = React.useMemo(() => katlariOku(props.kategoriler), [props.kategoriler]);
  const deger = typeof props.deger === "string" ? props.deger : "";
  const degis = typeof props.degis === "function" ? (props.degis as (id: string) => void) : null;
  const hata = props.hata === true;
  const id = React.useId();

  const kokler = kat.filter((t) => !t.parent || !kat.some((x) => x.id === t.parent));
  const secili = kat.find((t) => t.id === deger) ?? null;

  return (
    <div className="kb-hd-kat">
      {/* görünen başlık kartın h2'si; alanın adı ekran okuyucuya */}
      <label className="sr-only" htmlFor={id}>Kategori</label>
      <div className="kb-hd-secim" data-hata={hata ? "1" : undefined}>
        <select id={id} value={deger} onChange={(e) => degis?.(e.target.value)} disabled={!degis}
          aria-invalid={hata || undefined} aria-describedby={hata ? `${id}-hata` : undefined}>
          {!secili ? <option value="" disabled>Kategori seç</option> : null}
          {kokler.map((t) => {
            const alt = kat.filter((x) => x.parent === t.id);
            if (!alt.length) return <option key={t.id} value={t.id}>{t.name}</option>;
            return (
              <optgroup key={t.id} label={t.name}>
                <option value={t.id}>{t.name}</option>
                {alt.map((x) => <option key={x.id} value={x.id}>{t.name} › {x.name}</option>)}
              </optgroup>
            );
          })}
        </select>
        <svg className="kb-hd-ok" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
      {hata ? <span className="kb-hd-hata" id={`${id}-hata`} role="alert">Bir kategori seç.</span> : null}
    </div>
  );
}
