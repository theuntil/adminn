"use client";
/**
 * 67 · SERVİSLER › YAPAY ZEKÂ — tek sayfa, Bildirimler ve Abonelik ile aynı düzen: üstte sekmeler; sağda aç/kapa anahtarı
 * ve "Haberi işle". Sekmeler: Genel · Kuyruk · Görevler · Kurallar · İstatistik · Ayarlar · Bağlantı.
 * Bağlantı: sağlayıcılar (sıra = öncelik; sürükle-bırak, düzenle, kaldır, yedek ekle, hepsini sına, bağlantıyı kes),
 * sağlık ve kota, bağlantı ayarları (manifest), çalışma günlüğü — iki eşit sütunda.
 * Veri ve işlemler servis sayfasından (prototip AdminServices) gelir; yazılar ve düğmeler gerçek işleme bağlıdır.
 */
import React from "react";

import { RENK } from "@/components/admin/ayar/kit";
import { apiOku, type PanelApi } from "@/components/admin/bildirim/ortak";
import { Bolum, BolumBos, Izgara } from "@/components/admin/ortak/Bolum";
import { BaglantiAyarlari, CalismaGunlugu, DurumUyarisi, SaglikKota, saglayiciSatirlari, type SaglayiciDb } from "@/components/admin/saglayici/SaglayiciSekmeleri";
import AiAyarlari from "./AiAyarlari";
import AiDurumu from "./AiDurumu";
import AiGenel from "./AiGenel";
import AiGorevleri from "./AiGorevleri";
import AiIstatistik from "./AiIstatistik";
import AiKurallar from "./AiKurallar";
import AiKuyruk from "./AiKuyruk";
import HaberIsle from "./HaberIsle";

export const AI_SEKMELER = [
  ["genel", "Genel"], ["kuyruk", "Kuyruk"], ["gorevler", "Görevler"], ["kurallar", "Kurallar"], ["istatistik", "İstatistik"],
  ["ayarlar", "Ayarlar"], ["baglanti", "Bağlantı"],
] as const;
export type AiSekme = (typeof AI_SEKMELER)[number][0];
export const aiSekmeMi = (x: unknown): x is AiSekme => AI_SEKMELER.some(([k]) => k === x);

/** Servis sayfasının sağlayıcı satırı (prototip AdminServices › detail().provs) */
interface Saglayici {
  name?: unknown; n?: unknown; meta?: unknown; role?: unknown; rBg?: unknown; rFg?: unknown; nBg?: unknown; nFg?: unknown; duzenlenir?: unknown;
  dragStart?: unknown; dragOver?: unknown; dragEnd?: unknown; drop?: unknown; edit?: unknown; rm?: unknown;
}
const metin = (x: unknown): string => (typeof x === "string" ? x : typeof x === "number" ? String(x) : "");
const islev = <T extends unknown[]>(x: unknown): ((...a: T) => void) | null => (typeof x === "function" ? (x as (...a: T) => void) : null);

function Anahtar({ acik, degis }: { acik: boolean; degis: (() => void) | null }) {
  return (
    <button type="button" role="switch" aria-checked={acik} aria-label={`Yapay zekâ: ${acik ? "Açık" : "Kapalı"}`} disabled={!degis}
      onClick={() => degis?.()} className="kb-ai-anahtar">
      <span>{acik ? "Açık" : "Kapalı"}</span>
      <span aria-hidden="true" className="kb-ai-anahtar-iz" data-acik={acik ? "1" : undefined}><span /></span>
    </button>
  );
}

function SimgeDugme({ etiket, yol, tikla, tehlike }: { etiket: string; yol: string; tikla: () => void; tehlike?: boolean }) {
  return (
    <button type="button" aria-label={etiket} title={etiket} onClick={tikla} className="kb-ai-simge-dugme" data-tehlike={tehlike ? "1" : undefined}>
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={yol} /></svg>
    </button>
  );
}

function Saglayicilar({ liste, ekle, ozet, eklenir, sina, kes, duzenle, bagla }: {
  liste: readonly Saglayici[]; ekle: (() => void) | null; ozet: string; eklenir: boolean; sina: (() => void) | null; kes: (() => void) | null; duzenle: (() => void) | null;
  bagla: (() => void) | null;
}) {
  /* bağlı sağlayıcı yokken "test et / bağlantıyı kes / yedek ekle" anlamsız: yalnız "Bağla" */
  const bagli = liste.length > 0;
  return (
    <Bolum liste baslik="Sağlayıcılar" sag={bagli ? <>
      {duzenle ? <SimgeDugme etiket="Düzenle" yol="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" tikla={duzenle} /> : null}
      {sina ? <SimgeDugme etiket="Hepsini test et" yol="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" tikla={sina} /> : null}
      {kes ? <SimgeDugme etiket="Bağlantıyı kes" yol="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3" tikla={kes} tehlike /> : null}
    </> : null}>
      {!bagli ? <BolumBos baslik="Sağlayıcı bağlı değil" eylem={bagla ? <button type="button" onClick={bagla} className="kb-ai-ana">Bağla</button> : null} /> : (
        <ol aria-label="Sağlayıcılar (öncelik sırası)" style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" }}>
          {liste.map((p, i) => {
            const ad = metin(p.name);
            const duz = p.duzenlenir === true ? islev(p.edit) : null;
            const kaldir = islev(p.rm);
            return (
              <li key={`${ad}-${i}`} draggable onDragStart={islev<[React.DragEvent]>(p.dragStart) ?? undefined} onDragOver={islev<[React.DragEvent]>(p.dragOver) ?? undefined}
                onDrop={islev<[React.DragEvent]>(p.drop) ?? undefined} onDragEnd={islev(p.dragEnd) ?? undefined} className="kb-bl-satir" style={{ cursor: "grab" }}>
                <span aria-hidden="true" style={{ color: "#A8ACA4", fontSize: 15, letterSpacing: -2, flex: "none" }}>⋮⋮</span>
                <span aria-hidden="true" className="kb-bl-simge" style={{ width: 32, height: 32, background: metin(p.nBg) || RENK.kul, color: metin(p.nFg) || RENK.koyu, fontSize: 13, fontWeight: 800 }}>
                  {metin(p.n)}
                </span>
                <span className="kb-bl-satir-metin">
                  <span className="kb-bl-satir-baslik">{ad}</span>
                  {metin(p.meta) ? <span className="kb-bl-satir-alt">{metin(p.meta)}</span> : null}
                </span>
                <span className="kb-bl-hap" style={{ background: metin(p.rBg) || RENK.kul, color: metin(p.rFg) || RENK.koyu }}>{metin(p.role)}</span>
                {duz ? <SimgeDugme etiket={`${ad}: anahtarı düzenle`} yol="M4 20h4L19 9l-4-4L4 16z" tikla={duz} /> : null}
                {kaldir && liste.length > 1 ? <SimgeDugme etiket={`${ad}: kaldır`} yol="M6 6l12 12M18 6L6 18" tikla={kaldir} tehlike /> : null}
              </li>
            );
          })}
        </ol>
      )}
      {liste.length > 1 && ozet ? <span style={{ padding: "8px 16px 10px", fontSize: 13, color: RENK.soluk }}>{ozet}</span> : null}
      {bagli && eklenir && ekle ? (
        <div style={{ padding: "8px 16px 12px" }}>
          <button type="button" onClick={ekle} className="kb-ai-ekle">+ Yedek sağlayıcı</button>
        </div>
      ) : null}
    </Bolum>
  );
}

function Baglanti({ api, yenileIslevi, db, idler, duzenle, liste, ekle, ozet, eklenir, sina, kes, bagla }: {
  api: PanelApi; yenileIslevi: (() => void) | null; db: SaglayiciDb; idler: string[]; duzenle: ((id: string) => void) | null; liste: readonly Saglayici[];
  ekle: (() => void) | null; ozet: string; eklenir: boolean; sina: (() => void) | null; kes: (() => void) | null; bagla: (() => void) | null;
}) {
  const satirlar = saglayiciSatirlari(db, idler);
  const [secili, setSecili] = React.useState<string | null>(null);
  const s = satirlar.find((x) => x.id === secili) ?? satirlar[0] ?? null;
  const yenile = React.useCallback(() => { yenileIslevi?.(); }, [yenileIslevi]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {s ? satirlar.map((x) => <DurumUyarisi key={x.id} s={x} nabiz={db.isciNabiz ?? null} api={api} duzenle={duzenle} yenile={yenile} adli={satirlar.length > 1} />) : null}
      {satirlar.length > 1 ? (
        <div role="radiogroup" aria-label="Sağlayıcı seç" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {satirlar.map((x, i) => (
            <button key={x.id} type="button" role="radio" aria-checked={s?.id === x.id} onClick={() => setSecili(x.id)} className="kb-ai-cip">
              {x.ad}{i === 0 ? " · birincil" : ` · yedek ${i}`}
            </button>
          ))}
        </div>
      ) : null}
      <Izgara>
        <Saglayicilar liste={liste} ekle={ekle} ozet={ozet} eklenir={eklenir} sina={sina} kes={kes} duzenle={s && duzenle ? () => duzenle(s.id) : null} bagla={bagla} />
        {s ? <SaglikKota s={s} api={api} /> : <Bolum baslik="Sağlık ve kota"><BolumBos baslik="Sağlayıcı bağlı değil" /></Bolum>}
      </Izgara>
      {s ? (
        <Izgara hizala="start">
          <BaglantiAyarlari s={s} api={api} yenile={yenile} />
          <CalismaGunlugu s={s} api={api} />
        </Izgara>
      ) : null}
    </div>
  );
}

export default function AiSayfasi(props: {
  api?: unknown; db?: unknown; idler?: unknown; sekme?: unknown; sec?: unknown; duzenle?: unknown; acik?: unknown; anahtar?: unknown;
  sina?: unknown; kes?: unknown; bagla?: unknown; saglayicilar?: unknown; yedekEkle?: unknown; yedekOzeti?: unknown; yedekEklenir?: unknown;
}) {
  const api = apiOku(props.api);
  const db = (props.db ?? {}) as SaglayiciDb;
  const idler = Array.isArray(props.idler) ? props.idler.filter((x): x is string => typeof x === "string") : [];
  const [ic, setIc] = React.useState<AiSekme>("genel");
  const sekme: AiSekme = aiSekmeMi(props.sekme) ? props.sekme : ic;
  const secIslev = islev<[string]>(props.sec);
  const sec = React.useCallback((k: string) => { if (!aiSekmeMi(k)) return; setIc(k); secIslev?.(k); }, [secIslev]);
  const [isle, setIsle] = React.useState(false);
  const liste = Array.isArray(props.saglayicilar) ? (props.saglayicilar as Saglayici[]) : [];
  if (!api) return null;
  const sekmeTusu = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const i = AI_SEKMELER.findIndex(([k]) => k === sekme);
    const y = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? AI_SEKMELER.length - 1 : null;
    if (y === null) return;
    e.preventDefault();
    const k = AI_SEKMELER[(y + AI_SEKMELER.length) % AI_SEKMELER.length]![0];
    sec(k);
    requestAnimationFrame(() => document.getElementById(`kb-ai-sekme-${k}`)?.focus());
  };
  return (
    <div className="kb-ai">
      <div className="kb-ai-ust">
        <div role="tablist" aria-label="Yapay zekâ" className="kb-ai-sekmeler" onKeyDown={sekmeTusu}>
          {AI_SEKMELER.map(([k, ad]) => (
            <button key={k} id={`kb-ai-sekme-${k}`} type="button" role="tab" aria-selected={sekme === k} aria-controls="kb-ai-panel" tabIndex={sekme === k ? 0 : -1}
              onClick={() => sec(k)} className="kb-ai-sekme">{ad}</button>
          ))}
        </div>
        <span className="kb-ai-ust-sag">
          <Anahtar acik={props.acik === true} degis={islev(props.anahtar)} />
          <button type="button" onClick={() => setIsle(true)} className="kb-ai-ana">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l1.9 4.7L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6-4.6-1.9 4.6-1.8zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
            </svg>
            Haberi işle
          </button>
        </span>
      </div>
      <div id="kb-ai-panel" role="tabpanel" aria-labelledby={`kb-ai-sekme-${sekme}`} className="kb-ai-panel">
        {sekme === "genel" ? (
          <>
            <AiDurumu api={props.api} db={props.db} bagla={islev(props.bagla) ?? undefined} sina={islev(props.sina) ?? undefined} />
            <AiGenel api={props.api} sec={sec} isle={() => setIsle(true)} />
          </>
        ) : sekme === "kuyruk" ? <AiKuyruk api={props.api} />
          : sekme === "gorevler" ? <AiGorevleri api={props.api} />
          : sekme === "kurallar" ? <AiKurallar api={props.api} />
          : sekme === "istatistik" ? <AiIstatistik api={props.api} />
          : sekme === "ayarlar" ? <AiAyarlari api={props.api} />
          : <Baglanti api={api} yenileIslevi={islev((props.api as { yenile?: unknown } | null | undefined)?.yenile)} db={db} idler={idler} duzenle={islev<[string]>(props.duzenle)} liste={liste} ekle={islev(props.yedekEkle)}
              ozet={metin(props.yedekOzeti)} eklenir={props.yedekEklenir === true} sina={islev(props.sina)} kes={islev(props.kes)}
              bagla={islev(props.bagla)} />}
      </div>
      {isle ? <HaberIsle api={api} kapat={() => setIsle(false)} bitti={() => undefined} /> : null}
    </div>
  );
}
