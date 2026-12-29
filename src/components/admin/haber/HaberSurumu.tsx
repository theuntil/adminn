"use client";
/**
 * 78 — BİR ESKİ SÜRÜM (/haberler/surum/<no>): kim, ne zaman, ne değişti.
 *   Değişiklikler  başlık, özet ve metinde kelime farkı (silinen çizili, eklenen vurgulu)
 *   Bu sürüm       haberin değişiklikten önceki hâli, olduğu gibi
 * Üstte sürümler arasında geçiş. Uç: admin_haber_surum (haber.yaz).
 */
import React from "react";

import { apiOku } from "@/components/admin/bildirim/ortak";
import { Bolum, ListeIskeleti } from "@/components/admin/ortak/Bolum";
import BosDurum from "@/components/admin/ortak/BosDurum";
import { SekmeCubugu, Simge } from "@/components/admin/kisi/ortak";
import { kelimeFarki } from "@/lib/metin-farki";
import { surumAyrintisiOku, surumKimi, type SurumAyrintisi } from "@/lib/haber-ai";

import { MetinFarki, Parcalar } from "./DegisiklikAyrintisi";
import { SurumAvatari, surumZamani } from "./HaberSurumListesi";

const GERI = "M15 18l-6-6 6-6";
const ILERI = "M9 6l6 6-6 6";
const esit = (a: string, b: string) => a.replace(/\s+/g, " ").trim() === b.replace(/\s+/g, " ").trim();

export default function HaberSurumu(props: { api?: unknown; surum?: unknown }) {
  const api = apiOku(props.api);
  const no = typeof props.surum === "string" && /^\d{1,18}$/.test(props.surum) ? props.surum : null;
  const [v, setV] = React.useState<SurumAyrintisi | null | undefined>(undefined);
  const [bolum, setBolum] = React.useState<"fark" | "tam">("fark");
  React.useEffect(() => {
    const sb = api?.sb();
    if (!sb) return;
    if (!no) { setV(null); return; }
    let iptal = false;
    void Promise.resolve(sb.rpc("admin_haber_surum", { p_id: Number(no) })).then(({ data, error }) => { if (!iptal) setV(error ? null : surumAyrintisiOku(data)); }, () => { if (!iptal) setV(null); });
    return () => { iptal = true; };
  }, [api, no]);
  if (!api) return null;
  if (v === undefined) return <div className="kb-sr"><Bolum liste><ListeIskeleti satir={1} /></Bolum><Bolum liste><ListeIskeleti satir={5} /></Bolum></div>;
  if (v === null) return <BosDurum cerceve simge="search" baslik="Sürüm bulunamadı" eylem="Haberler" eylemTikla={() => api.go("news")} />;

  const b = !esit(v.baslik, v.sonra.baslik), o = !esit(v.ozet, v.sonra.ozet), m = !esit(v.metin, v.sonra.metin);
  return (
    <div className="kb-sr">
      <div className="kb-sr-ust-satir">
        <button type="button" className="kb-kn-geri" onClick={() => api.go("newsDetail", v.haber)}><Simge d={GERI} boyut={16} />Haber</button>
        <span className="kb-sr-gecis" role="group" aria-label="Sürümler">
          <button type="button" disabled={v.onceki === null} onClick={() => api.go("newsVersion", String(v.onceki))} aria-label="Daha eski sürüm" title="Daha eski"><Simge d={GERI} boyut={18} /></button>
          <span>{v.sira} / {v.toplam}</span>
          <button type="button" disabled={v.sonraki === null} onClick={() => api.go("newsVersion", String(v.sonraki))} aria-label="Daha yeni sürüm" title="Daha yeni"><Simge d={ILERI} boyut={18} /></button>
        </span>
      </div>
      <section className="kb-sr-kim" aria-label="Değişikliği yapan">
        <SurumAvatari s={v} boyut={64} />
        <span className="kb-sr-kim-metin">
          <h1>{surumKimi(v)}</h1>
          <span>{surumZamani(v.zaman)}</span>
        </span>
        <span className="kb-sr-degisen">{[b ? "Başlık" : null, o ? "Özet" : null, m ? "Metin" : null].filter(Boolean).map((x) => <span key={x}>{x}</span>)}</span>
      </section>
      <SekmeCubugu kimlik="kb-sr-sekme" etiket="Görünüm" tur="ana" secili={bolum} sec={setBolum} secenekler={[{ kod: "fark", ad: "Değişiklikler" }, { kod: "tam", ad: "Bu sürüm" }]} />
      <article id="kb-sr-sekme-panel" role="tabpanel" aria-labelledby={`kb-sr-sekme-${bolum}`} className="kb-sr-haber">
        {bolum === "fark" ? (
          b || o || m ? (
            <>
              {b ? <h2><Parcalar p={kelimeFarki(v.baslik, v.sonra.baslik)} /></h2> : <h2>{v.baslik}</h2>}
              {o ? <p className="kb-sr-spot"><Parcalar p={kelimeFarki(v.ozet, v.sonra.ozet)} /></p> : null}
              {m ? <MetinFarki eski={v.metin} yeni={v.sonra.metin} /> : null}
            </>
          ) : <p className="kb-vt-yok">Yazı aynı; yalnız biçim ya da görsel yerleşimi değişti.</p>
        ) : (
          <>
            <h2>{v.baslik || "(başlıksız)"}</h2>
            {v.ozet ? <p className="kb-sr-spot">{v.ozet}</p> : null}
            {v.metin.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p, i) => <p key={i} className="kb-fk-p">{p}</p>)}
          </>
        )}
      </article>
    </div>
  );
}
