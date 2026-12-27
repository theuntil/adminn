"use client";
/**
 * Haber konumu seçici (yama 317): ara ya da gez (Türkiye › il › ilçe › mahalle; Dünya › ülke › …),
 * birden çok konum, biri birincil. Atalar seçilmez: "Finike" seçilince haber Antalya ve Türkiye
 * sayfalarında da çıkar (sunucudaki kapsama tablosu).
 * Uçlar: konum_ara · konum_cocuklari (ikisi de okura açık başvuru verisi)
 */
import React from "react";

import { apiOku } from "@/components/admin/bildirim/ortak";
import {
  birincilYap, dugumlerOku, fazlaAtalar, konumBaglami, konumlarOku, secimdenCikar, secimeEkle,
  type Konum, type KonumDugumu,
} from "@/lib/konum";
import { AramaKutusu, KonumRozeti, Ok, R, Sekmeler } from "./ortak";

const dugumdenKonum = (d: KonumDugumu, yol: readonly KonumDugumu[]): Konum => ({
  id: d.id, ad: d.ad, tur: d.tur, yol: d.yol, ulke: d.ulke, plaka: d.plaka, bayrak: d.bayrak, birincil: false,
  atalar: yol.map((a) => ({ id: a.id, ad: a.ad, tur: a.tur, yol: a.yol })),
});

export default function KonumSecici(props: { api?: unknown; deger?: unknown; degis?: (l: Konum[]) => void; kapat?: () => void }) {
  const api = apiOku(props.api);
  const sb = api?.sb() ?? null;
  const [secim, setSecim] = React.useState<Konum[]>(() => konumlarOku(props.deger));
  const [q, setQ] = React.useState("");
  const [sonuc, setSonuc] = React.useState<Konum[] | null>(null);
  const [kapsam, setKapsam] = React.useState<"tr" | "dunya">("tr");
  const [ulkeler, setUlkeler] = React.useState<KonumDugumu[] | null>(null);
  const [yol, setYol] = React.useState<KonumDugumu[]>([]);
  const [liste, setListe] = React.useState<KonumDugumu[] | null>(null);
  const [hata, setHata] = React.useState<string | null>(null);

  /* ülkeler (Türkiye ilk) */
  React.useEffect(() => {
    if (!sb) return;
    void sb.rpc("konum_cocuklari", { p_ust: null }).then(({ data, error }) => {
      if (error) { setHata(error.message); return; }
      const l = dugumlerOku(data);
      setUlkeler(l);
      const tr = l.find((x) => x.ulke === "TR");
      if (tr) setYol([tr]);
    });
  }, [sb]);

  /* gezilen konumun alt konumları */
  const ust = yol.length ? yol[yol.length - 1]! : null;
  React.useEffect(() => {
    if (!sb) return;
    if (!ust) { setListe(ulkeler); return; }
    let iptal = false;
    setListe(null);
    void sb.rpc("konum_cocuklari", { p_ust: ust.id }).then(({ data, error }) => {
      if (iptal) return;
      if (error) { setHata(error.message); return; }
      setListe(dugumlerOku(data));
    });
    return () => { iptal = true; };
  }, [sb, ust, ulkeler]);

  /* arama (yazmayı bırakınca) */
  React.useEffect(() => {
    if (!sb) return;
    const t = q.trim();
    if (t.length < 2) { setSonuc(null); return; }
    let iptal = false;
    const zaman = setTimeout(() => {
      void sb.rpc("konum_ara", { p_q: t, p_ulke: null, p_limit: 25 }).then(({ data, error }) => {
        if (iptal) return;
        if (error) { setHata(error.message); return; }
        setSonuc(konumlarOku(data));
      });
    }, 220);
    return () => { iptal = true; clearTimeout(zaman); };
  }, [sb, q]);

  if (!api || !sb) return null;

  const secili = (id: string) => secim.some((x) => x.id === id);
  const degistir = (k: Konum) => setSecim((l) => (l.some((x) => x.id === k.id) ? secimdenCikar(l, k.id) : secimeEkle(l, k)));
  const kapsamDegis = (k: "tr" | "dunya") => {
    setKapsam(k);
    const tr = (ulkeler ?? []).find((x) => x.ulke === "TR");
    setYol(k === "tr" && tr ? [tr] : []);
  };
  const fazla = new Set(fazlaAtalar(secim));
  const kok = kapsam === "tr" ? 1 : 0;

  const satir = (k: Konum, altVar: boolean, gir: (() => void) | null, baglam: string) => {
    const on = secili(k.id);
    return (
      <div key={k.id} style={{ display: "flex", alignItems: "center", gap: 4, borderRadius: 16, background: on ? "var(--kb-acik, #F6FBF1)" : "transparent" }}>
        <button type="button" onClick={() => degistir(k)} aria-pressed={on}
          style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", border: "none", background: "transparent", cursor: "pointer", textAlign: "left", color: R.yazi }}>
          <KonumRozeti ulke={k.ulke} bayrak={k.bayrak} tur={k.tur} plaka={k.plaka} />
          <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
            <span style={{ fontSize: 15, fontWeight: on ? 700 : 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{k.ad}</span>
            {baglam ? <span style={{ fontSize: 12.5, color: R.soluk }}>{baglam}</span> : null}
          </span>
          <span aria-hidden style={{ width: 24, height: 24, borderRadius: 999, flex: "none", display: "grid", placeItems: "center", fontSize: 13,
            background: on ? R.koyu : "transparent", color: R.acik, border: on ? "none" : `1.5px solid ${R.cizgi}` }}>{on ? "✓" : ""}</span>
        </button>
        {altVar && gir ? (
          <button type="button" onClick={gir} aria-label={`${k.ad} içine gir`}
            style={{ width: 40, height: 40, borderRadius: 999, border: "none", background: "transparent", cursor: "pointer", display: "grid", placeItems: "center" }}><Ok /></button>
        ) : <span style={{ width: 40 }} />}
      </div>
    );
  };

  return (
    <div data-flow="1" onClick={() => props.kapat?.()} style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(14,15,12,.45)", display: "grid", placeItems: "center", padding: 24, animation: "fadeIn .18s ease" }}>
      <div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Konum" className="kb-pencere kb-pencere-adimli"
        style={{ height: "min(640px, calc(100vh - 48px))", background: "#fff", borderRadius: 32, display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 30px 80px rgba(14,15,12,.3)",
          animation: "modalIn .28s cubic-bezier(.2,.9,.3,1.1)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, padding: "22px 22px 14px", borderBottom: "1px solid #F0F1EE" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ flex: 1, fontFamily: "Wise, Inter, sans-serif", fontSize: 34, lineHeight: 1 }}>Konum</span>
            <button type="button" onClick={() => props.kapat?.()} aria-label="Kapat"
              style={{ width: 40, height: 40, borderRadius: 999, border: "none", background: "var(--kb-notr, #EDF0EA)", cursor: "pointer", display: "grid", placeItems: "center", color: R.koyu }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          {secim.length ? (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {secim.map((k) => (
                <span key={k.id} style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 34, padding: "0 6px 0 12px", borderRadius: 999,
                  background: k.birincil ? R.koyu : fazla.has(k.id) ? "#FFF1D1" : "var(--kb-notr, #EDF0EA)", color: k.birincil ? "#fff" : R.koyu, fontSize: 13, fontWeight: 600 }}
                  title={fazla.has(k.id) ? "Alt konumu da seçili" : undefined}>
                  <button type="button" onClick={() => setSecim((l) => birincilYap(l, k.id))} aria-label={`${k.ad} birincil`} aria-pressed={k.birincil}
                    style={{ border: "none", background: "none", color: "inherit", cursor: "pointer", fontSize: 13, fontWeight: 600, padding: 0 }}>
                    {k.birincil ? "★ " : ""}{k.ad}
                  </button>
                  <button type="button" onClick={() => setSecim((l) => secimdenCikar(l, k.id))} aria-label={`${k.ad} kaldır`}
                    style={{ width: 22, height: 22, borderRadius: 999, border: "none", cursor: "pointer", background: k.birincil ? "rgba(255,255,255,.15)" : "#fff", color: "inherit", display: "grid", placeItems: "center" }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
                  </button>
                </span>
              ))}
            </div>
          ) : null}
          <AramaKutusu deger={q} degis={setQ} yer="İl, ilçe ya da ülke ara" />
          {!sonuc ? <Sekmeler secenekler={[["tr", "Türkiye"], ["dunya", "Dünya"]] as const} deger={kapsam} degis={kapsamDegis} /> : null}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "8px 10px" }}>
          {hata ? <div role="alert" style={{ padding: 16, color: R.kirmizi, fontSize: 14 }}>{hata}</div>
            : sonuc ? (
              sonuc.length ? sonuc.map((k) => satir(k, false, null, konumBaglami(k)))
                : <div style={{ padding: "32px 16px", textAlign: "center", color: R.soluk, fontSize: 14 }}>Sonuç yok</div>
            ) : (
              <>
                {yol.length > kok ? (
                  <nav aria-label="Konum yolu" style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap", padding: "6px 8px 10px" }}>
                    <button type="button" onClick={() => setYol(yol.slice(0, kok))} style={{ border: "none", background: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, color: R.koyu, padding: 4 }}>
                      {kapsam === "tr" ? "Türkiye" : "Dünya"}
                    </button>
                    {yol.slice(kok).map((d, i) => (
                      <React.Fragment key={d.id}>
                        <span aria-hidden style={{ color: R.soluk }}>›</span>
                        <button type="button" onClick={() => setYol(yol.slice(0, kok + i + 1))}
                          style={{ border: "none", background: "none", cursor: "pointer", fontSize: 13, fontWeight: i === yol.length - kok - 1 ? 700 : 600, color: R.koyu, padding: 4 }}>{d.ad}</button>
                      </React.Fragment>
                    ))}
                  </nav>
                ) : null}
                {liste === null ? (
                  /* 30y: okunurken satır ölçüsünde iskelet (yazı yerine; veri gelince yükseklik atlamaz) */
                  <div role="status" aria-label="Konumlar okunuyor" style={{ display: "flex", flexDirection: "column" }}>
                    {[62, 48, 70, 40, 56, 66].map((g, i) => (
                      <div key={i} aria-hidden style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 56px 10px 12px", minHeight: 52, boxSizing: "border-box" }}>
                        <span className="kb-isk" style={{ width: 32, height: 32, flex: "none", animationDelay: `${i * 80}ms` }} />
                        <span style={{ flex: 1, minWidth: 0 }}><span className="kb-isk" style={{ display: "block", width: `${g}%`, height: 11, animationDelay: `${i * 80}ms` }} /></span>
                        <span className="kb-isk" style={{ width: 24, height: 24, flex: "none", animationDelay: `${i * 80}ms` }} />
                      </div>
                    ))}
                  </div>
                )
                  : liste.filter((d) => d.etkin).map((d) => satir(dugumdenKonum(d, yol), d.alt, () => setYol([...yol, d]), ""))}
              </>
            )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 20px 20px", borderTop: "1px solid #F0F1EE" }}>
          <span style={{ flex: 1, fontSize: 13, color: R.soluk }}>{secim.length ? `${secim.length} konum` : ""}</span>
          <button type="button" onClick={() => { props.degis?.(secim); props.kapat?.(); }}
            style={{ height: 52, padding: "0 28px", borderRadius: 999, border: "none", background: R.acik, color: R.koyu, fontSize: 16, fontWeight: 600, cursor: "pointer" }}>
            Tamam
          </button>
        </div>
      </div>
    </div>
  );
}
