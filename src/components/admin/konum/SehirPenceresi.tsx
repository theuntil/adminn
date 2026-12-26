"use client";
/**
 * 51 · ŞEHİR PENCERESİ — panelde şehir seçilen HER yerde aynı pencere (haber eklemedeki konum penceresiyle
 * aynı görünüm: büyük başlık, arama, Türkiye / Dünya, yuvarlak rozet, sağda seçim dairesi, altta "Tamam").
 *
 *   tek seçim  → kişinin şehri (Yazarlar / Kullanıcılar / Ekip › Düzenle)
 *   çok seçim  → bildirim kitlesi (Bildirimler › Gönder, haberin bildirimi)
 *
 * Liste admin_sehir_liste (şehirler; Türkiye'nin illeri ve yurt dışı); sayfa başına bir kez okunur.
 * Arama Türkçe katlamalı (büyük/küçük ve aksan farkı yok), il plakasıyla da bulur ("34" → İstanbul).
 * Seçim kimlikle (varsayılan) ya da adla (anahtar="ad": bildirim kitlesi şehir adı tutar) taşınır.
 */
import React from "react";
import { createPortal } from "react-dom";

import type { SupabaseClient } from "@supabase/supabase-js";

import { aramaSirasi, sehirEslesir, sehirlerOku, type SehirOzeti } from "@/lib/sehir";
import { AramaKutusu, KonumRozeti, R, Sekmeler } from "./ortak";

export type { SehirOzeti };

/** Pencerenin istediği tek şey veritabanı istemcisi (panel api'si bunu taşır) */
export interface SehirKaynagi { sb: () => SupabaseClient | null }
function kaynakOku(x: unknown): SehirKaynagi | null {
  const a = x as Partial<SehirKaynagi> | null | undefined;
  return a && typeof a.sb === "function" ? (a as SehirKaynagi) : null;
}

/* sayfa başına bir okuma (pencere her açılışta yeniden istek atmaz) */
let ortakListe: Promise<SehirOzeti[]> | null = null;
export function sehirListesi(api: SehirKaynagi): Promise<SehirOzeti[]> {
  if (!ortakListe) {
    const sb = api.sb();
    ortakListe = (sb
      ? Promise.resolve(sb.rpc("admin_sehir_liste")).then(({ data, error }) => { if (error) throw error; return sehirlerOku(data); })
      : Promise.reject(new Error("Oturum yok")))
      .catch((e: unknown) => { ortakListe = null; throw e; });
  }
  return ortakListe;
}

export default function SehirPenceresi(props: {
  api?: unknown;
  /** seçili şehir kimlikleri */
  deger: readonly string[];
  /** çok seçim (bildirim kitlesi); yoksa tek seçim */
  cok?: boolean;
  /** seçim neyle taşınır: kimlik (varsayılan) ya da şehir adı */
  anahtar?: "id" | "ad";
  /** yalnız Türkiye'nin illeri (sekme gizli) */
  yalnizYurtici?: boolean;
  baslik?: string;
  /** seçim yokken alt satırdaki yazı (ör. bültende "Tüm Türkiye") */
  bosSecim?: string;
  degis: (ids: string[], sehirler: SehirOzeti[]) => void;
  kapat: () => void;
}) {
  const api = kaynakOku(props.api);
  const [liste, setListe] = React.useState<SehirOzeti[] | null>(null);
  const [hata, setHata] = React.useState<string | null>(null);
  const [secim, setSecim] = React.useState<string[]>(() => [...props.deger]);
  const [q, setQ] = React.useState("");
  const [kapsam, setKapsam] = React.useState<"tr" | "dunya">("tr");
  const { kapat } = props;
  const kutu = React.useRef<HTMLDivElement | null>(null);
  const kapatRef = React.useRef(kapat);
  React.useLayoutEffect(() => { kapatRef.current = kapat; });

  const ilkSecim = React.useRef(props.deger);
  const adlaIlk = props.anahtar === "ad";
  React.useEffect(() => {
    if (!api) return;
    let canli = true;
    sehirListesi(api).then((l) => {
      if (!canli) return;
      setListe(l);
      /* seçili tek şehir yurt dışındaysa Dünya sekmesiyle açılır */
      const ilk = ilkSecim.current[0];
      const s = ilk ? l.find((x) => (adlaIlk ? x.ad.toLocaleLowerCase("tr") === ilk.toLocaleLowerCase("tr") : x.id === ilk)) : null;
      if (s && !s.yurtici) setKapsam("dunya");
    })
      .catch((e: unknown) => { if (canli) setHata(e instanceof Error ? e.message : "Şehirler okunamadı"); });
    return () => { canli = false; };
  }, [api, adlaIlk]);

  /* arama ya da sekme değişince liste başa döner; açılışta seçili satır görünür (ortaya kaydırılır, bir kez).
     Sıra önemli: aynı çizimde ikisi birden çalışırsa önce başa dönülür, sonra seçili satıra gidilir. */
  const listeKutusu = React.useRef<HTMLDivElement | null>(null);
  const kaydirildi = React.useRef(false);
  React.useEffect(() => { if (listeKutusu.current) listeKutusu.current.scrollTop = 0; }, [q, kapsam]);
  React.useEffect(() => {
    if (!liste || kaydirildi.current) return;
    kaydirildi.current = true;
    listeKutusu.current?.querySelector<HTMLElement>("[aria-selected=true]")?.scrollIntoView({ block: "center" });
  }, [liste, kapsam]);

  /* Esc yalnız bu pencereyi kapatır: yakalama evresinde durdurulur, alttaki pencere (Profili düzenle) açık kalır.
     Açılınca odak aramada; kapanınca pencereyi açan düğmeye döner. */
  React.useEffect(() => {
    const onceki = document.activeElement as HTMLElement | null;
    const tus = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); kapatRef.current(); } };
    window.addEventListener("keydown", tus, true);
    kutu.current?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
    return () => { window.removeEventListener("keydown", tus, true); onceki?.focus?.({ preventScroll: true }); };
  }, []);

  /* tuşlar alttaki pencereye geçmez (Enter orada "Kaydet" demek); Tab pencerenin içinde döner */
  const tusla = (e: React.KeyboardEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (e.key !== "Tab" || !kutu.current) return;
    const l = [...kutu.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled])")].filter((x) => x.offsetParent !== null);
    if (!l.length) return;
    const ilk = l[0]!, son = l[l.length - 1]!;
    const aktif = document.activeElement;
    if (e.shiftKey && (aktif === ilk || aktif === kutu.current)) { e.preventDefault(); son.focus(); }
    else if (!e.shiftKey && aktif === son) { e.preventDefault(); ilk.focus(); }
  };

  if (!api) return null;
  const tum = (liste ?? []).filter((s) => !props.yalnizYurtici || s.yurtici);
  const aranan = q.trim();
  const gorunen = aranan
    ? tum.filter((s) => sehirEslesir(s, aranan))
    : tum.filter((s) => (props.yalnizYurtici || kapsam === "tr" ? s.yurtici : !s.yurtici));
  const plakayla = /^\d{1,2}$/.test(aranan);
  const sirali = [...gorunen].sort((a, b) => (plakayla ? (a.plaka ?? 99) - (b.plaka ?? 99)
    : aranan ? aramaSirasi(a, aranan) - aramaSirasi(b, aranan) : 0) || a.ad.localeCompare(b.ad, "tr"));
  const adla = props.anahtar === "ad";
  const anah = (s: SehirOzeti) => (adla ? s.ad : s.id);
  const esit = (a: string, b: string) => (adla ? a.toLocaleLowerCase("tr") === b.toLocaleLowerCase("tr") : a === b);
  const secili = (s: SehirOzeti) => secim.some((x) => esit(x, anah(s)));
  const degistir = (s: SehirOzeti) => {
    const a = anah(s);
    setSecim((l) => (l.some((x) => esit(x, a)) ? l.filter((x) => !esit(x, a)) : props.cok ? [...l, a] : [a]));
  };
  const secilenler = secim.map((x) => tum.find((s) => esit(x, anah(s)))).filter((s): s is SehirOzeti => !!s);
  /* liste okunamadıysa seçim olduğu gibi kalır (bilinmeyen şehirler düşürülmez) */
  const tamam = () => { if (liste !== null && !hata) props.degis(secilenler.map(anah), secilenler); kapat(); };

  /* belgenin köküne çizilir: açan pencerenin kutusu (taşma, açılış hareketi) bu pencereyi kırpmaz */
  return createPortal(
    /* olaylar React ağacında portaldan açan pencereye kabarmaz: açan pencerenin "dışına tıklayınca kapan"ı (ör. Bildirim
       gönder) şehir seçerken kendini kapatıyordu */
    <div data-flow="1" onMouseDown={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) kapat(); }}
      onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()} onKeyDown={tusla}
      style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(14,15,12,.45)", display: "grid", placeItems: "center", padding: 24, animation: "fadeIn .18s ease" }}>
      <div ref={kutu} tabIndex={-1} role="dialog" aria-modal="true" aria-label={props.baslik ?? "Şehir"} className="kb-pencere kb-pencere-adimli"
        style={{ outline: "none", height: "min(640px, calc(100dvh - 48px))", background: "#fff", borderRadius: 32, display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 30px 80px rgba(14,15,12,.3)",
          animation: "modalIn .28s cubic-bezier(.2,.9,.3,1.1)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, padding: "22px 22px 14px", borderBottom: "1px solid #F0F1EE" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ flex: 1, fontFamily: "Wise, Inter, sans-serif", fontSize: 34, lineHeight: 1 }}>{props.baslik ?? "Şehir"}</span>
            <button type="button" onClick={kapat} aria-label="Kapat"
              style={{ width: 40, height: 40, borderRadius: 999, border: "none", background: "var(--kb-notr, #EDF0EA)", cursor: "pointer", display: "grid", placeItems: "center", color: R.koyu }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          {props.cok && secilenler.length ? (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {secilenler.map((s) => (
                <span key={s.id} style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 34, padding: "0 6px 0 12px", borderRadius: 999, background: "var(--kb-notr, #EDF0EA)", color: R.koyu, fontSize: 13, fontWeight: 600 }}>
                  {s.ad}
                  <button type="button" onClick={() => degistir(s)} aria-label={`${s.ad} kaldır`}
                    style={{ width: 22, height: 22, borderRadius: 999, border: "none", cursor: "pointer", background: "#fff", color: "inherit", display: "grid", placeItems: "center" }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
                  </button>
                </span>
              ))}
            </div>
          ) : null}
          <AramaKutusu deger={q} degis={setQ} yer={props.yalnizYurtici ? "İl ara" : "İl ya da ülke ara"} />
          {!aranan && !props.yalnizYurtici ? <Sekmeler secenekler={[["tr", "Türkiye"], ["dunya", "Dünya"]] as const} deger={kapsam} degis={setKapsam} /> : null}
        </div>

        <div ref={listeKutusu} role="listbox" aria-multiselectable={props.cok ? true : undefined} aria-label="Şehirler" style={{ flex: 1, overflowY: "auto", padding: "8px 10px" }}>
          {hata ? <div role="alert" style={{ padding: 16, color: R.kirmizi, fontSize: 14 }}>Şehirler okunamadı: {hata}</div>
            : liste === null ? (
              <div role="status" aria-label="Şehirler okunuyor" style={{ display: "flex", flexDirection: "column" }}>
                {[62, 48, 70, 40, 56, 66].map((g, i) => (
                  <div key={i} aria-hidden style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", minHeight: 52, boxSizing: "border-box" }}>
                    <span className="kb-isk" style={{ width: 32, height: 32, flex: "none", animationDelay: `${i * 80}ms` }} />
                    <span style={{ flex: 1, minWidth: 0 }}><span className="kb-isk" style={{ display: "block", width: `${g}%`, height: 11, animationDelay: `${i * 80}ms` }} /></span>
                    <span className="kb-isk" style={{ width: 24, height: 24, flex: "none", animationDelay: `${i * 80}ms` }} />
                  </div>
                ))}
              </div>
            ) : sirali.length === 0 ? (
              <div style={{ padding: "32px 16px", textAlign: "center", color: R.soluk, fontSize: 14 }}>Sonuç yok</div>
            ) : sirali.map((s) => {
              const on = secili(s);
              return (
                <button key={s.id} type="button" role="option" aria-selected={on} onClick={() => degistir(s)}
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", border: "none", borderRadius: 16,
                    background: on ? "var(--kb-acik, #F6FBF1)" : "transparent", cursor: "pointer", textAlign: "left", color: R.yazi, font: "inherit" }}>
                  <KonumRozeti ulke={s.ulke ?? "TR"} bayrak={!s.yurtici} tur={s.yurtici ? "il" : "ulke"} plaka={s.plaka} />
                  <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: on ? 700 : 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.ad}</span>
                  <span aria-hidden style={{ width: 24, height: 24, borderRadius: 999, flex: "none", display: "grid", placeItems: "center", fontSize: 13,
                    background: on ? R.koyu : "transparent", color: R.acik, border: on ? "none" : `1.5px solid ${R.cizgi}` }}>{on ? "✓" : ""}</span>
                </button>
              );
            })}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 20px 20px", borderTop: "1px solid #F0F1EE" }}>
          <span style={{ flex: 1, fontSize: 13, color: R.soluk, minWidth: 0 }}>
            {secilenler.length ? (props.cok ? `${secilenler.length} şehir` : secilenler[0]!.ad) : props.bosSecim ?? (props.cok ? "Seçim yok: bütün şehirler" : "Şehir seçilmedi")}
          </span>
          {secim.length ? (
            <button type="button" onClick={() => setSecim([])}
              style={{ height: 44, padding: "0 18px", borderRadius: 999, border: "none", background: "var(--kb-notr, #EDF0EA)", color: R.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
              Temizle
            </button>
          ) : null}
          <button type="button" onClick={tamam}
            style={{ height: 52, padding: "0 28px", borderRadius: 999, border: "none", background: R.acik, color: R.koyu, fontSize: 16, fontWeight: 600, cursor: "pointer" }}>
            Tamam
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/**
 * Formdaki şehir alanı: seçili şehir (rozetle) ya da boş metin; basınca pencere açılır. Tek seçim.
 * Kişinin şehri kimlikle, abonenin ve akış formlarının şehri adla taşınır (anahtar="ad").
 */
export function SehirAlani({ api, deger, degis, etiket = "Şehir", anahtar = "id", yalnizYurtici, bosMetin = "Şehir seç" }: {
  api: unknown; deger: string | null | undefined; degis?: (deger: string | null, ad: string | null) => void;
  etiket?: string; anahtar?: "id" | "ad"; yalnizYurtici?: boolean; bosMetin?: string;
}) {
  const kaynak = kaynakOku(api);
  const [acik, setAcik] = React.useState(false);
  const [liste, setListe] = React.useState<SehirOzeti[] | null>(null);
  React.useEffect(() => {
    if (!kaynak) return;
    let canli = true;
    sehirListesi(kaynak).then((l) => { if (canli) setListe(l); }).catch(() => { if (canli) setListe([]); });
    return () => { canli = false; };
  }, [kaynak]);
  if (!kaynak) return null;
  const d = deger || null;
  const adla = anahtar === "ad";
  const secili = d ? liste?.find((s) => (adla ? s.ad.toLocaleLowerCase("tr") === d.toLocaleLowerCase("tr") : s.id === d)) ?? null : null;
  /* adla taşınan eski kayıt listede yoksa adı yine görünür */
  const gorunen = secili?.ad ?? (adla ? d : null);
  return (
    <>
      <button type="button" onClick={() => setAcik(true)} aria-haspopup="dialog" aria-label={`${etiket}: ${gorunen ?? bosMetin}`}
        style={{ width: "100%", minWidth: 0, height: 52, display: "flex", alignItems: "center", gap: 12, padding: "0 16px 0 10px", borderRadius: 16,
          border: `1px solid ${R.cizgi}`, background: "#fff", cursor: "pointer", font: "inherit", color: R.yazi, textAlign: "left" }}>
        {secili
          ? <KonumRozeti ulke={secili.ulke ?? "TR"} bayrak={!secili.yurtici} tur={secili.yurtici ? "il" : "ulke"} plaka={secili.plaka} boy={32} />
          : <KonumRozeti ulke="TR" bayrak={false} tur="ilce" plaka={null} boy={32} />}
        <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: gorunen ? 600 : 500, color: gorunen ? R.yazi : R.soluk,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {gorunen ?? (d && liste === null ? "…" : bosMetin)}
        </span>
        <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={R.soluk} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
      </button>
      {acik ? (
        <SehirPenceresi api={kaynak} deger={d ? [d] : []} baslik={etiket} anahtar={anahtar} yalnizYurtici={yalnizYurtici}
          bosSecim={bosMetin === "Şehir seç" ? undefined : bosMetin}
          degis={(l, s) => degis?.(l[0] ?? null, s[0]?.ad ?? null)} kapat={() => setAcik(false)} />
      ) : null}
    </>
  );
}
