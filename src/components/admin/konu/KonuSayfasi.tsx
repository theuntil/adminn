"use client";
/**
 * 74 — KONULAR: bir olayın ya da kişinin haberlerini ve araştırma medyasını (görsel, video, ses, belge) toplayan dosyalar.
 *   /konular            liste (arama) ve yeni konu (+)
 *   /konular/<kimlik>   konunun sayfası (KonuAyrintisi)
 * 75: liste sade — tür ve durum süzgeçleri kalktı (durum kartın üstünde yazıyor), yeni konu artı düğmesiyle tam sayfa
 * adımlı akışta açılır (YeniKonuAkisi: tür → ad → görseller; görseller ortak kırpma penceresinden).
 * Uçlar: admin_konu_liste, admin_konu_kaydet (yetki kategori.yonet).
 */
import React from "react";

import { apiOku, cagir } from "@/components/admin/erisim/ortak";
import { Bolum } from "@/components/admin/ortak/Bolum";
import BosDurum from "@/components/admin/ortak/BosDurum";
import { cdn, hata, IKON, Simge, Uyari, Yukleniyor } from "@/components/admin/kisi/ortak";
import { gorselAdresi } from "@/lib/kisi";
import { DURUM_ADI, konuKimligiMi, listeOku, TUR_ADI, type KonuListesi, type KonuOzeti } from "@/lib/konu";

import KonuAyrintisi from "./KonuAyrintisi";
import { KISI_IKON, OLAY_IKON, type KonuApi } from "./ortak";
import YeniKonuAkisi from "./YeniKonuAkisi";
const ARA = "M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM21 21l-4.3-4.3";
const SAYFA = 24;

export default function KonuSayfasi(props: { api?: unknown; rid?: unknown }) {
  const api = apiOku(props.api);
  const rid = typeof props.rid === "string" ? props.rid : null;
  if (!api) return null;
  if (konuKimligiMi(rid)) return <KonuAyrintisi key={rid} api={api} id={rid} />;
  return <Liste api={api} />;
}

function Liste({ api }: { api: KonuApi }) {
  const [ara, setAra] = React.useState("");
  const [veri, setVeri] = React.useState<KonuListesi | null>(null);
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const [daha, setDaha] = React.useState(false);
  const [yeni, setYeni] = React.useState(false);
  const istek = React.useRef(0);

  const getir = React.useCallback(async (offset: number) => {
    const n = ++istek.current;
    try {
      const v = listeOku(await cagir(api, "admin_konu_liste", { p: { q: ara.trim() || null, limit: SAYFA, offset } }));
      if (n !== istek.current) return;
      setVeri((once) => (offset && once ? { ...v, satirlar: [...once.satirlar, ...v.satirlar.filter((s) => !once.satirlar.some((o) => o.id === s.id))] } : v));
      setHata(null);
    } catch (e) {
      if (n === istek.current) setHata(hata(e));
    } finally {
      if (n === istek.current) setDaha(false);
    }
  }, [api, ara]);

  React.useEffect(() => {
    const t = window.setTimeout(() => void getir(0), ara ? 250 : 0);
    return () => window.clearTimeout(t);
  }, [getir, ara]);

  return (
    <div className="kb-kn">
      <div className="kb-kn-ust">
        <label className="kb-vt-ara kb-kn-ara">
          <Simge d={ARA} boyut={16} />
          <input type="search" value={ara} onChange={(e) => setAra(e.target.value)} placeholder="Konu ara" aria-label="Konu ara" />
        </label>
        <button type="button" className="kb-kn-arti" onClick={() => setYeni(true)} aria-label="Yeni konu" title="Yeni konu" aria-haspopup="dialog">
          <Simge d={IKON.arti} boyut={22} kalin={2.2} />
        </button>
      </div>

      {yeni ? <YeniKonuAkisi api={api} kapat={() => setYeni(false)} /> : null}

      {hataMetni && !veri ? <Uyari ton="kotu">{hataMetni}</Uyari> : null}
      {!veri && !hataMetni ? <Bolum><Yukleniyor satir={4} /></Bolum> : null}
      {veri ? (
        veri.satirlar.length ? (
          <>
            <ul className="kb-kn-izgara" aria-label="Konular">
              {veri.satirlar.map((k) => <KonuKarti key={k.id} k={k} ac={() => api.go("subjects", k.id)} />)}
            </ul>
            {veri.satirlar.length < veri.toplam ? (
              <div className="kb-kn-daha">
                <button type="button" className="kb-vt-dugme" disabled={daha} onClick={() => { setDaha(true); void getir(veri.satirlar.length); }}>
                  {daha ? <span className="kb-donen" aria-hidden /> : null}Daha fazla göster · {veri.satirlar.length}/{veri.toplam}
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <BosDurum cerceve simge={ara.trim() ? "search" : "puzzle"} baslik={ara.trim() ? "Eşleşen konu yok" : "Henüz konu yok"}
            eylem={ara.trim() ? undefined : "Yeni konu"} eylemTikla={() => setYeni(true)} />
        )
      ) : null}
    </div>
  );
}

function KonuKarti({ k, ac }: { k: KonuOzeti; ac: () => void }) {
  const kapak = gorselAdresi(cdn(), k.kapakKey, null);
  const avatar = gorselAdresi(cdn(), k.avatarKey, null);
  const mozaik = !kapak ? k.onizleme.slice(0, 4).map((o) => gorselAdresi(cdn(), o.key, null)).filter((u): u is string => Boolean(u)) : [];
  return (
    <li>
      <button type="button" className="kb-kn-kart" onClick={ac} aria-label={`${k.ad}, ${TUR_ADI[k.tur]}, ${DURUM_ADI[k.durum]}`}>
        <span className="kb-kn-kart-kapak" data-mozaik={mozaik.length > 1 ? String(Math.min(mozaik.length, 4)) : undefined} aria-hidden>
          {kapak ? <img src={kapak} alt="" loading="lazy" /> : mozaik.length ? mozaik.map((u, i) => <img key={i} src={u} alt="" loading="lazy" />)
            : <span className="kb-kn-kart-bos kb-kapak-varsayilan" />}
          {k.durum !== "yayinda" ? <span className="kb-kn-durum" data-durum={k.durum}>{DURUM_ADI[k.durum]}</span> : null}
        </span>
        <span className="kb-kn-kart-avatar" data-tur={k.tur} aria-hidden>
          {avatar ? <img src={avatar} alt="" loading="lazy" /> : <Simge d={k.tur === "kisi" ? KISI_IKON : OLAY_IKON} boyut={20} />}
        </span>
        <span className="kb-kn-kart-govde">
          <span className="kb-kn-kart-ad">{k.ad}</span>
          <span className="kb-kn-kart-alt">
            <span className="kb-kn-kart-tur">{TUR_ADI[k.tur]}</span>
            <span>{k.haberAdet} haber</span>
            <span>{k.medyaAdet} dosya</span>
          </span>
        </span>
      </button>
    </li>
  );
}
