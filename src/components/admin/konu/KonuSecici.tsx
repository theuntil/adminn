"use client";
/**
 * 74 — HABER EKLEME VE DÜZENLEME › YAYIN › KONU: haberin bağlanacağı konular (en çok 10). Ara ve seç; yoksa yazdığın
 * adla hızlıca aç (Olay ya da Kişi). Seçmemek de olur. Bağları kayıttan sonra editör yazar (admin_haber_konulari_yaz);
 * burada yalnız seçim tutulur. Uçlar: admin_konu_secenek, admin_konu_hizli.
 */
import React from "react";

import { cagir, type ErisimApi } from "@/components/admin/erisim/ortak";
import { cdn, hata, IKON, Simge } from "@/components/admin/kisi/ortak";
import { gorselAdresi } from "@/lib/kisi";
import { seceneklerOku, secenekOku, TUR_ADI, type KonuSecenegi, type KonuTuru } from "@/lib/konu";

import { KISI_IKON, OLAY_IKON } from "./ortak";

export interface SeciliKonu { id: string; ad: string; tur: KonuTuru; durum: string; avatarKey: string | null }
const SINIR = 10;

function seciliOku(x: unknown): SeciliKonu[] {
  if (!Array.isArray(x)) return [];
  const out: SeciliKonu[] = [];
  for (const k of x) {
    const s = secenekOku(k);
    if (s && !out.some((o) => o.id === s.id)) out.push({ id: s.id, ad: s.ad, tur: s.tur, durum: s.durum, avatarKey: s.avatarKey });
  }
  return out;
}

/** Bileşenin seçili listesi `admin_haber_konulari` satırlarıyla aynı biçimde döner (id, ad, tur, durum, avatar_key) */
export default function KonuSecici(props: { api?: unknown; secili?: unknown; degis?: unknown; kapali?: unknown }) {
  const api = props.api as ErisimApi | undefined;
  const degis = typeof props.degis === "function" ? (props.degis as (v: Array<Record<string, unknown>>) => void) : null;
  const secili = React.useMemo(() => seciliOku(props.secili), [props.secili]);
  const kapali = props.kapali === true;
  const [ara, setAra] = React.useState("");
  const [acik, setAcik] = React.useState(false);
  const [sonuc, setSonuc] = React.useState<KonuSecenegi[] | null>(null);
  const [yeniTur, setYeniTur] = React.useState<KonuTuru>("olay");
  const [mesgul, setMesgul] = React.useState(false);
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const istek = React.useRef(0);
  const kutu = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!acik || !api) return;
    const n = ++istek.current;
    const t = window.setTimeout(async () => {
      try {
        const v = seceneklerOku(await cagir(api, "admin_konu_secenek", { p_ara: ara.trim() || null }));
        if (n === istek.current) { setSonuc(v); setHata(null); }
      } catch (e) {
        if (n === istek.current) setHata(hata(e));
      }
    }, ara ? 200 : 0);
    return () => window.clearTimeout(t);
  }, [api, ara, acik]);

  React.useEffect(() => {
    if (!acik) return;
    const disari = (e: MouseEvent) => { if (kutu.current && !kutu.current.contains(e.target as Node)) setAcik(false); };
    document.addEventListener("mousedown", disari);
    return () => document.removeEventListener("mousedown", disari);
  }, [acik]);

  if (!api || !degis) return null;
  const yaz = (l: SeciliKonu[]) => degis(l.map((k) => ({ id: k.id, ad: k.ad, tur: k.tur, durum: k.durum, avatar_key: k.avatarKey })));
  const ekle = (k: KonuSecenegi | SeciliKonu) => {
    if (secili.some((s) => s.id === k.id)) return;
    if (secili.length >= SINIR) { setHata(`Bir haber en çok ${SINIR} konuya bağlanabilir`); return; }
    yaz([...secili, { id: k.id, ad: k.ad, tur: k.tur, durum: k.durum, avatarKey: k.avatarKey }]);
    setAra("");
  };
  const temiz = ara.trim();
  const tamEslesme = (sonuc ?? []).some((s) => s.ad.toLocaleLowerCase("tr") === temiz.toLocaleLowerCase("tr"));
  const olustur = async () => {
    if (temiz.length < 2) return;
    setMesgul(true);
    try {
      const k = secenekOku(await cagir(api, "admin_konu_hizli", { p: { ad: temiz, tur: yeniTur } }));
      if (!k) throw new Error("Konu açılamadı");
      ekle(k);
      api.toast("success", k.durum === "yayinda" ? "Konu açıldı" : "Konu taslak olarak açıldı", k.durum === "yayinda" ? k.ad : "Konu yöneticisi yayına alınca okura görünür.");
    } catch (e) {
      setHata(hata(e));
    } finally {
      setMesgul(false);
    }
  };
  const gorunen = (sonuc ?? []).filter((s) => !secili.some((x) => x.id === s.id));

  return (
    <div className="kb-ks" ref={kutu}>
      {secili.length ? (
        <ul className="kb-ks-cipler" aria-label="Seçili konular">
          {secili.map((k) => {
            const av = gorselAdresi(cdn(), k.avatarKey, null);
            return (
              <li key={k.id} className="kb-ks-cip">
                <span className="kb-ks-cip-ikon" data-tur={k.tur} aria-hidden>{av ? <img src={av} alt="" /> : <Simge d={k.tur === "kisi" ? KISI_IKON : OLAY_IKON} boyut={13} />}</span>
                <span className="kb-ks-cip-ad">{k.ad}</span>
                {k.durum === "taslak" ? <span className="kb-ks-taslak" title="Konu taslakta: yayına alınınca okura görünür">Taslak</span> : null}
                {!kapali ? <button type="button" onClick={() => yaz(secili.filter((s) => s.id !== k.id))} aria-label={`${k.ad} konusunu kaldır`}><Simge d={IKON.kapat} boyut={13} /></button> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
      {!kapali && secili.length < SINIR ? (
        <div className="kb-ks-giris">
          <input value={ara} onChange={(e) => { setAra(e.target.value); setAcik(true); setHata(null); }} onFocus={() => setAcik(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setAcik(false);
              if (e.key === "Enter") { e.preventDefault(); const ilk = gorunen[0]; if (ilk && (tamEslesme || !temiz)) ekle(ilk); else if (temiz.length >= 2 && !tamEslesme) void olustur(); }
            }}
            placeholder={secili.length ? "Başka konu ekle" : "Konu ara ya da yeni konu yaz"} aria-label="Konu ara" aria-expanded={acik} role="combobox" aria-controls="kb-ks-liste" aria-autocomplete="list" />
          {acik ? (
            <div className="kb-ks-acilir" id="kb-ks-liste" role="listbox" aria-label="Konular">
              {gorunen.map((s) => (
                <button key={s.id} type="button" role="option" aria-selected={false} className="kb-ks-secenek" onClick={() => ekle(s)}>
                  <span className="kb-ks-cip-ikon" data-tur={s.tur} aria-hidden>{gorselAdresi(cdn(), s.avatarKey, null) ? <img src={gorselAdresi(cdn(), s.avatarKey, null)!} alt="" /> : <Simge d={s.tur === "kisi" ? KISI_IKON : OLAY_IKON} boyut={13} />}</span>
                  <span className="kb-ks-secenek-ad">{s.ad}</span>
                  <span className="kb-ks-secenek-alt">{TUR_ADI[s.tur]} · {s.haberAdet} haber{s.durum === "taslak" ? " · taslak" : ""}</span>
                </button>
              ))}
              {sonuc && !gorunen.length && !temiz ? <p className="kb-ks-bos">Henüz konu yok. Bir ad yazıp yeni konu aç.</p> : null}
              {temiz.length >= 2 && !tamEslesme ? (
                <div className="kb-ks-yeni">
                  <span className="kb-ks-yeni-baslik">“{temiz}” adında yeni konu</span>
                  <span className="kb-vt-segment" role="radiogroup" aria-label="Yeni konunun türü">
                    {(["olay", "kisi"] as const).map((k) => (
                      <button key={k} type="button" role="radio" aria-checked={yeniTur === k} onClick={() => setYeniTur(k)}>{TUR_ADI[k]}</button>
                    ))}
                  </span>
                  <button type="button" className="kb-vt-dugme" data-tur="ana" onClick={() => void olustur()} disabled={mesgul} aria-busy={mesgul || undefined}>
                    {mesgul ? <span className="kb-donen" aria-hidden /> : <Simge d={IKON.arti} boyut={14} kalin={2.2} />}Aç ve ekle
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
      {hataMetni ? <span className="kb-vt-hata" role="alert">{hataMetni}</span> : null}
    </div>
  );
}
