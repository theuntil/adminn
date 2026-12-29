"use client";
/**
 * 78 — haber ayrıntısının altında ESKİ SÜRÜMLER: yayındaki haberin önceki hâlleri (kim, ne zaman, neyi değiştirdi).
 * Satıra basınca sürümün kendi sayfası açılır (/haberler/surum/<no>, HaberSurumu). Sürüm yoksa bölüm çizilmez.
 * Uç: admin_haber_surum_listesi (metin taşımaz; haber.yaz).
 */
import React from "react";

import { apiOku } from "@/components/admin/bildirim/ortak";
import { Bolum } from "@/components/admin/ortak/Bolum";
import { cdn, IKON, KisiAvatari, Simge } from "@/components/admin/kisi/ortak";
import { gorselAdresi } from "@/lib/kisi";
import { surumKimi, surumListesiOku, type SurumOzeti } from "@/lib/haber-ai";

const ILERI = "M9 6l6 6-6 6";
const KAYNAK = "M4 4v6h6M20 20v-6h-6M5.6 15a7 7 0 0 0 12.6 2.2M18.4 9A7 7 0 0 0 5.8 6.8";
export const surumZamani = (iso: string) => new Date(iso).toLocaleString("tr-TR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function SurumAvatari({ s, boyut = 44 }: { s: Pick<SurumOzeti, "kaynak" | "kim">; boyut?: number }) {
  if (s.kaynak !== "panel" || !s.kim) return <span className="kb-sr-simge" style={{ width: boyut, height: boyut }} aria-hidden><Simge d={KAYNAK} boyut={Math.round(boyut * 0.44)} /></span>;
  return <KisiAvatari ad={s.kim.ad} avatarKey={s.kim.avatar} avatarTam={gorselAdresi(cdn(), s.kim.avatar, null)} boyut={boyut} />;
}

export default function HaberSurumListesi(props: { api?: unknown; haber?: unknown }) {
  const api = apiOku(props.api);
  const haber = typeof props.haber === "string" ? props.haber : "";
  const [liste, setListe] = React.useState<SurumOzeti[]>([]);
  const [hepsi, setHepsi] = React.useState(false);
  React.useEffect(() => {
    const sb = api?.sb();
    if (!sb || !haber) return;
    let iptal = false;
    void Promise.resolve(sb.rpc("admin_haber_surum_listesi", { p_id: haber })).then(({ data, error }) => { if (!iptal) setListe(error ? [] : surumListesiOku(data)); }, () => undefined);
    return () => { iptal = true; };
  }, [api, haber]);
  if (!api || !liste.length) return null;
  const gorunen = hepsi ? liste : liste.slice(0, 5);
  return (
    <Bolum liste baslik="Eski sürümler" etiket="Eski sürümler" sag={<span className="kb-sr-sayi">{liste.length} sürüm</span>}>
      <ul className="kb-sr-liste">
        {gorunen.map((s) => (
          <li key={s.id}>
            <button type="button" className="kb-sr-satir" onClick={() => api.go("newsVersion", String(s.id))} aria-label={`${surumKimi(s)}, ${surumZamani(s.zaman)}; değişen: ${s.degisen.join(", ") || "yok"}`}>
              <SurumAvatari s={s} />
              <span className="kb-sr-metin">
                <b>{surumKimi(s)}</b>
                <span>{surumZamani(s.zaman)}</span>
              </span>
              <span className="kb-sr-degisen">{s.degisen.map((d) => <span key={d}>{d}</span>)}</span>
              <Simge d={ILERI} boyut={18} />
            </button>
          </li>
        ))}
      </ul>
      {liste.length > gorunen.length ? (
        <div className="kb-ak-daha"><button type="button" className="kb-vt-dugme" onClick={() => setHepsi(true)}><Simge d={IKON.arti} boyut={14} />Tümünü göster</button></div>
      ) : null}
    </Bolum>
  );
}
