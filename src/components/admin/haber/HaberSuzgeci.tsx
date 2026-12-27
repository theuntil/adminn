"use client";
/**
 * 68 · Haberler › ayrıntılı süzgeç. İki yerde kullanılır:
 *   kip "dugme"  — durum sekmelerinin sonundaki düğme (etkin süzgeç sayısıyla); basınca Wise pencere açılır: kategori (alt
 *                  kategoriler dahil), yazar, kaynak, nereden geldiği, tarih (alan + hazır ya da özel aralık), anahtar kelime,
 *                  adres, etiket, özellikler ve sıralama. Altta canlı sonuç sayısı: "Sonuçları göster (N)".
 *   kip "cipler" — uygulanan süzgecin çipleri (her biri tek tek kaldırılır) ve "Temizle".
 * Süzgeç nesnesi Haberler sayfasında (AdminNews) durur; sorgu admin_panel_haberler'e ek alanlarla gider (lib/haber-suzgec).
 * Yazar ve kaynak listeleri admin_haber_suzgec_secenek'ten (yazar hesabı yalnız kendi haberlerini gördüğü için bu ikisi yok).
 * 69: Wise düzeni, simetrik — kategoriler haber ekleme akışındaki gibi kapak görselli kartlar; seçenekler eşit genişlikte
 *     ızgarada, tek seçimler eşit bölmeli düğme grubunda.
 */
import React from "react";

import { Pencere } from "@/components/admin/ortak/AdimliPencere";
import { apiOku } from "@/components/admin/bildirim/ortak";
import { izinVar } from "@/lib/yetki";
import {
  bosSuzgec, etkinSayisi, OZELLIK_ADI, SIRALAMA_ADI, suzgecCipleri, suzgecYuku, TARIH_ALANI_ADI, TARIH_HAZIR_ADI, tarihSorunu,
  type HaberSuzgeci as Suzgec, type Ozellik, type Siralama, type TarihAlani, type TarihHazir,
} from "@/lib/haber-suzgec";

interface Secenek { id: string; ad: string; ust?: string | null; renk?: string | null; kapak?: string | null }
interface Secenekler { yazarlar: Secenek[]; kaynaklar: Secenek[] }

const SIMGE = "M4 5h16l-6 7.5V18l-4 2v-7.5z";

function secenekOku(x: unknown): Secenek[] {
  if (!Array.isArray(x)) return [];
  return x.flatMap((o) => {
    if (!o || typeof o !== "object") return [];
    const r = o as Record<string, unknown>;
    return typeof r.id === "string" && typeof r.ad === "string" ? [{ id: r.id, ad: r.ad }] : [];
  });
}

function suzgecMi(x: unknown): x is Suzgec {
  return !!x && typeof x === "object" && Array.isArray((x as Suzgec).kategoriler);
}

const TIK = "M5 12.5l4.5 4.5L19 7";

function aramaSuz(secenekler: Secenek[], ara: string): Secenek[] {
  const q = ara.trim().toLocaleLowerCase("tr");
  return q ? secenekler.filter((s) => s.ad.toLocaleLowerCase("tr").includes(q) || (s.ust ?? "").toLocaleLowerCase("tr").includes(q)) : secenekler;
}

function Baslik({ etiket, sayi }: { etiket: string; sayi?: number }) {
  return <span className="kb-hs-etiket">{etiket}{sayi ? <b>{sayi}</b> : null}</span>;
}

/** 69: kategoriler kapak görselli kartlar (haber ekleme akışındaki kategori adımı gibi); çoklu seçim, 12'den fazlaysa arama */
function KategoriKartlari({ secenekler, secili, degis }: { secenekler: Secenek[]; secili: string[]; degis: (l: string[]) => void }) {
  const [ara, setAra] = React.useState("");
  const gorunen = aramaSuz(secenekler, ara);
  return (
    <div className="kb-hs-blok" role="group" aria-label="Kategori">
      <Baslik etiket="Kategori" sayi={secili.length} />
      {secenekler.length > 12 ? (
        <input className="kb-hs-ara" type="search" value={ara} onChange={(e) => setAra(e.target.value)} placeholder="Kategori ara" aria-label="Kategori ara" />
      ) : null}
      <div className="kb-hs-kartlar">
        {gorunen.map((s) => {
          const on = secili.includes(s.id);
          return (
            <button key={s.id} type="button" role="checkbox" aria-checked={on} className="kb-hs-kart" data-kb-tema-yok=""
              aria-label={s.ust ? `${s.ust} › ${s.ad}` : s.ad}
              style={{ backgroundColor: s.renk || "var(--kb-notr, #EDF0EA)", backgroundImage: s.kapak ? `url(${JSON.stringify(s.kapak)})` : undefined }}
              onClick={() => degis(on ? secili.filter((x) => x !== s.id) : [...secili, s.id])}>
              <span className="kb-hs-kart-ad">{s.ust ? <span className="kb-hs-ust">{s.ust} ›</span> : null}{s.ad}</span>
              {on ? (
                <span className="kb-hs-kart-tik" aria-hidden="true">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d={TIK} /></svg>
                </span>
              ) : null}
            </button>
          );
        })}
        {!gorunen.length ? <span className="kb-hs-yok">Eşleşen yok</span> : null}
      </div>
    </div>
  );
}

/** Çoklu seçim, eşit genişlikte ızgara (12'den fazlaysa arama) */
function CipSecimi({ etiket, secenekler, secili, degis }: { etiket: string; secenekler: Secenek[]; secili: string[]; degis: (l: string[]) => void }) {
  const [ara, setAra] = React.useState("");
  const gorunen = aramaSuz(secenekler, ara);
  return (
    <div className="kb-hs-blok" role="group" aria-label={etiket}>
      <Baslik etiket={etiket} sayi={secili.length} />
      {secenekler.length > 12 ? (
        <input className="kb-hs-ara" type="search" value={ara} onChange={(e) => setAra(e.target.value)} placeholder={`${etiket} ara`} aria-label={`${etiket} ara`} />
      ) : null}
      <div className="kb-hs-izgara">
        {gorunen.slice(0, 60).map((s) => {
          const on = secili.includes(s.id);
          return (
            <button key={s.id} type="button" className="kb-hs-cip" aria-pressed={on} title={s.ad} onClick={() => degis(on ? secili.filter((x) => x !== s.id) : [...secili, s.id])}>
              <span className="kb-hs-cip-ad">{s.ust ? <span className="kb-hs-ust">{s.ust} ›</span> : null}{s.ad}</span>
            </button>
          );
        })}
        {!gorunen.length ? <span className="kb-hs-yok">Eşleşen yok</span> : null}
      </div>
    </div>
  );
}

/** Tek seçim: az seçenekte eşit bölmeli düğme grubu, çokta eşit ızgara */
function TekSecim<T extends string>({ etiket, deger, secenekler, degis, bolmeli }: {
  etiket: string; deger: T; secenekler: ReadonlyArray<readonly [T, string]>; degis: (v: T) => void; bolmeli?: boolean;
}) {
  return (
    <div className="kb-hs-blok" role="radiogroup" aria-label={etiket}>
      <Baslik etiket={etiket} />
      <div className={bolmeli ? "kb-hs-bolme" : "kb-hs-izgara"} style={bolmeli ? { gridTemplateColumns: `repeat(${secenekler.length}, minmax(0, 1fr))` } : undefined}>
        {secenekler.map(([k, ad]) => (
          <button key={k || "hepsi"} type="button" role="radio" aria-checked={deger === k} className={bolmeli ? "kb-hs-bolme-oge" : "kb-hs-cip"} onClick={() => degis(k)}>
            <span className="kb-hs-cip-ad">{ad}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function HaberSuzgeci(props: {
  api?: unknown; kip?: unknown; suzgec?: unknown; degis?: unknown; durum?: unknown; kategoriler?: unknown;
}) {
  const api = apiOku(props.api);
  const kip = props.kip === "cipler" ? "cipler" : "dugme";
  const suzgec = suzgecMi(props.suzgec) ? props.suzgec : bosSuzgec();
  const degis = typeof props.degis === "function" ? (props.degis as (s: Suzgec) => void) : () => undefined;
  const durum = typeof props.durum === "string" ? props.durum : "tumu";
  const kategoriler = React.useMemo<Secenek[]>(() => (Array.isArray(props.kategoriler) ? props.kategoriler : []).flatMap((o: unknown) => {
    if (!o || typeof o !== "object") return [];
    const r = o as Record<string, unknown>;
    return typeof r.id === "string" && typeof r.ad === "string"
      ? [{ id: r.id, ad: r.ad, ust: typeof r.ust === "string" ? r.ust : null,
          renk: typeof r.renk === "string" ? r.renk : null, kapak: typeof r.kapak === "string" && r.kapak ? r.kapak : null }]
      : [];
  }), [props.kategoriler]);
  const tam = !!api && izinVar(api.ben()?.izinler, "haber.yaz");
  const okunmaIzni = !!api && izinVar(api.ben()?.izinler, "istatistik.gor");

  const [acik, setAcik] = React.useState(false);
  const [t, setT] = React.useState<Suzgec>(suzgec);
  const [sec, setSec] = React.useState<Secenekler | null>(null);
  const [sayi, setSayi] = React.useState<number | null>(null);

  /* pencere açılınca taslak uygulanan süzgeçten başlar; yazar/kaynak listeleri bir kez okunur */
  const suzgecRef = React.useRef(suzgec);
  suzgecRef.current = suzgec;
  const secRef = React.useRef(sec);
  secRef.current = sec;
  const ac = () => { setT(suzgecRef.current); setAcik(true); };
  React.useEffect(() => {
    if (!acik) return;
    const sb = api?.sb();
    if (!sb || secRef.current || !tam) return;
    let canli = true;
    void Promise.resolve(sb.rpc("admin_haber_suzgec_secenek")).then(({ data }) => {
      const o = (data ?? {}) as Record<string, unknown>;
      if (canli) setSec({ yazarlar: secenekOku(o.yazarlar), kaynaklar: secenekOku(o.kaynaklar) });
    }, () => { if (canli) setSec({ yazarlar: [], kaynaklar: [] }); });
    return () => { canli = false; };
  }, [acik, api, tam]);

  /* canlı sonuç sayısı (taslak değişince, 300 ms sonra) */
  const yukAnahtari = JSON.stringify(suzgecYuku(t));
  React.useEffect(() => {
    if (!acik) return;
    const sb = api?.sb();
    if (!sb) return;
    let canli = true;
    setSayi(null);
    const z = window.setTimeout(() => {
      void Promise.resolve(sb.rpc("admin_panel_haberler", { p: { ...JSON.parse(yukAnahtari), durum, limit: 1 } })).then(({ data, error }) => {
        if (canli) setSayi(error ? null : Number((data as { toplam?: unknown } | null)?.toplam ?? 0) || 0);
      }, () => undefined);
    }, 300);
    return () => { canli = false; window.clearTimeout(z); };
  }, [acik, yukAnahtari, durum, api]);

  if (!api) return null;

  const adlar = {
    kategori: new Map(kategoriler.map((k) => [k.id, k.ad])),
    yazar: new Map((sec?.yazarlar ?? []).map((k) => [k.id, k.ad])),
    kaynak: new Map((sec?.kaynaklar ?? []).map((k) => [k.id, k.ad])),
  };

  if (kip === "cipler") {
    const cipler = suzgecCipleri(suzgec, adlar);
    if (!cipler.length) return null;
    return (
      <div className="kb-hs-etkin" role="group" aria-label="Uygulanan süzgeç">
        {cipler.map((c) => (
          <span key={c.anahtar} className="kb-hs-etkin-cip">
            {c.metin}
            <button type="button" aria-label={`${c.metin} süzgecini kaldır`} onClick={() => degis(c.kaldir(suzgec))}>
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </span>
        ))}
        <button type="button" className="kb-hs-temizle" onClick={() => degis(bosSuzgec())}>Temizle</button>
      </div>
    );
  }

  const n = etkinSayisi(suzgec);
  const set = (p: Partial<Suzgec>) => setT((x) => ({ ...x, ...p }));
  const sorun = tarihSorunu(t);
  const siralamalar = (Object.keys(SIRALAMA_ADI) as Siralama[]).filter((k) => k !== "okunma" || okunmaIzni).map((k) => [k, SIRALAMA_ADI[k]] as const);

  return (
    <>
      <button type="button" className="kb-hs-dugme" data-etkin={n ? "1" : undefined} aria-haspopup="dialog" onClick={ac}
        aria-label={n ? `Ayrıntılı süzgeç, ${n} süzgeç uygulandı` : "Ayrıntılı süzgeç"} title="Ayrıntılı süzgeç">
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={SIMGE} /></svg>
        Süzgeç
        {n ? <span className="kb-hs-sayi">{n}</span> : null}
      </button>
      {acik ? (
        <Pencere baslik="Ayrıntılı süzgeç" kapat={() => setAcik(false)}
          ikincil={{ metin: "Temizle", tikla: () => setT({ ...bosSuzgec(), siralama: t.siralama }), kapali: etkinSayisi(t) === 0 }}
          birincil={{ metin: sayi === null ? "Sonuçları göster" : `Sonuçları göster (${sayi.toLocaleString("tr-TR")})`, kapali: !!sorun,
            tikla: () => { degis(t); setAcik(false); } }}>
          {/* odak kutunun kendisinde (telefonda arama alanına düşüp klavye açılmasın) */}
          <div className="kb-hs" data-odak tabIndex={-1}>
            {kategoriler.length ? <KategoriKartlari secenekler={kategoriler} secili={t.kategoriler} degis={(l) => set({ kategoriler: l })} /> : null}
            {tam && sec?.yazarlar.length ? <CipSecimi etiket="Yazar" secenekler={sec.yazarlar} secili={t.yazarlar} degis={(l) => set({ yazarlar: l })} /> : null}
            {tam && sec?.kaynaklar.length ? <CipSecimi etiket="Kaynak" secenekler={sec.kaynaklar} secili={t.kaynaklar} degis={(l) => set({ kaynaklar: l })} /> : null}
            <TekSecim etiket="Nereden" deger={t.kaynakTuru} degis={(v) => set({ kaynakTuru: v })} bolmeli
              secenekler={[["", "Hepsi"], ["panel", "Panelde yazılan"], ["ajans", "Ajanstan gelen"]]} />
            <div className="kb-hs-blok" role="group" aria-label="Tarih">
              <Baslik etiket="Tarih" />
              <div className="kb-hs-bolme" role="radiogroup" aria-label="Tarih alanı" style={{ gridTemplateColumns: `repeat(${Object.keys(TARIH_ALANI_ADI).length}, minmax(0, 1fr))` }}>
                {(Object.keys(TARIH_ALANI_ADI) as TarihAlani[]).map((k) => (
                  <button key={k} type="button" role="radio" aria-checked={t.tarihAlani === k} className="kb-hs-bolme-oge" onClick={() => set({ tarihAlani: k })}>
                    <span className="kb-hs-cip-ad">{TARIH_ALANI_ADI[k]}</span>
                  </button>
                ))}
              </div>
              <div className="kb-hs-izgara kb-hs-izgara--uc">
                {(Object.keys(TARIH_HAZIR_ADI) as Array<Exclude<TarihHazir, "">>).map((k) => (
                  <button key={k} type="button" aria-pressed={t.tarihHazir === k} className="kb-hs-cip" onClick={() => set({ tarihHazir: t.tarihHazir === k ? "" : k })}>
                    <span className="kb-hs-cip-ad">{TARIH_HAZIR_ADI[k]}</span>
                  </button>
                ))}
              </div>
              {t.tarihHazir === "ozel" ? (
                <div className="kb-hs-tarihler">
                  <label><span>Başlangıç</span><input type="date" value={t.tarihBas} max={t.tarihSon || undefined} onChange={(e) => set({ tarihBas: e.target.value })} /></label>
                  <label><span>Bitiş</span><input type="date" value={t.tarihSon} min={t.tarihBas || undefined} onChange={(e) => set({ tarihSon: e.target.value })} /></label>
                  {sorun ? <span role="alert" className="kb-hs-sorun">{sorun}</span> : null}
                </div>
              ) : null}
            </div>
            <div className="kb-hs-blok kb-hs-metinler">
              <label><span className="kb-hs-etiket">Anahtar kelime</span>
                <input type="search" value={t.kelime} maxLength={200} onChange={(e) => set({ kelime: e.target.value })} placeholder="Başlık, spot ya da metinde" /></label>
              <label><span className="kb-hs-etiket">Adres</span>
                <input type="search" value={t.slug} maxLength={200} onChange={(e) => set({ slug: e.target.value })} placeholder="haber-adresi" spellCheck={false} /></label>
              <label><span className="kb-hs-etiket">Etiket</span>
                <input type="search" value={t.etiket} maxLength={100} onChange={(e) => set({ etiket: e.target.value })} placeholder="#etiket" /></label>
            </div>
            <div className="kb-hs-blok" role="group" aria-label="Özellik">
              <Baslik etiket="Özellik" sayi={t.ozellikler.length} />
              <div className="kb-hs-izgara">
                {(Object.keys(OZELLIK_ADI) as Ozellik[]).map((k) => {
                  const on = t.ozellikler.includes(k);
                  return (
                    <button key={k} type="button" aria-pressed={on} className="kb-hs-cip" onClick={() => set({ ozellikler: on ? t.ozellikler.filter((x) => x !== k) : [...t.ozellikler, k] })}>
                      <span className="kb-hs-cip-ad">{OZELLIK_ADI[k]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <TekSecim etiket="Sıralama" deger={t.siralama} degis={(v) => set({ siralama: v })} secenekler={siralamalar} />
          </div>
        </Pencere>
      ) : null}
    </>
  );
}
