"use client";
/**
 * 33 — AYARLAR › DİL › DİL EKLE: panelin adımlı pencere tasarımında.
 *
 *   Dil (arama + bayraklı liste) → Hazır
 *
 * Liste ulke_dilleri tablosundan (dilin konuşulduğu ülkeler → bayrak), adlar tarayıcının dil bilgisinden. Dil taslak
 * eklenir (admin_dil_ekle). 69: ekleme adımında çeviri seçeneği yok (yapay zekâ çevirisi başlatılmaz, haber çevirisi
 * açılmaz); metinler dilin sayfasından çevrilir. Yön, bölge etiketi ve bayrak sonra Bilgiler'den değişir.
 */
import React from "react";
import { AdimliPencere, AdimBasligi, radyoOklari } from "@/components/admin/ortak/AdimliPencere";
import type { PanelApi } from "@/components/admin/bildirim/ortak";
import { dilAra, dilKatalogu, dilOnerisi, type DilOzeti, type KatalogDili } from "@/lib/dil-yonetimi";
import { hataMetni, type VeriHatasi } from "@/lib/hata";

const R = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", soluk: "#6A6C6A", zemin: "var(--kb-notr-acik, #F6F7F4)", cizgi: "#E8EAE5", kirmizi: "#A8200D" };

function Bayrak({ kod, bayrak, boy = 36 }: { kod: string; bayrak: string; boy?: number }) {
  const [yok, setYok] = React.useState(false);
  return bayrak && !yok ? (
    <img src={`/assets/flags/${bayrak}.svg`} alt="" width={boy} height={boy} loading="lazy" onError={() => setYok(true)}
      style={{ width: boy, height: boy, borderRadius: 999, objectFit: "cover", flex: "none", background: "var(--kb-notr, #EDF0EA)" }} />
  ) : (
    <span aria-hidden style={{ width: boy, height: boy, borderRadius: 999, background: "var(--kb-notr, #EDF0EA)", color: R.koyu, display: "grid", placeItems: "center", fontSize: boy * 0.32, fontWeight: 800, flex: "none" }}>
      {kod.toUpperCase()}
    </span>
  );
}

const hata = (e: unknown): string =>
  hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));

export default function DilEklePenceresi({ api, ozet, kapat, bitti }: {
  api: PanelApi; ozet: DilOzeti; kapat: () => void; bitti: (kod: string) => void;
}) {
  const [adim, setAdim] = React.useState(0);
  const [yon, setYon] = React.useState<1 | -1>(1);
  const [katalog, setKatalog] = React.useState<KatalogDili[] | null>(null);
  const [ara, setAra] = React.useState("");
  const [secili, setSecili] = React.useState<KatalogDili | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [hataMesaji, setHataMesaji] = React.useState<string | null>(null);

  const mevcut = React.useMemo(() => ozet.diller.map((d) => d.kod), [ozet.diller]);
  React.useEffect(() => {
    let iptal = false;
    void (async () => {
      const sb = api.sb();
      let satirlar: { dil: string; ulke: string; sira: number | null }[] = [];
      if (sb) {
        const { data } = await sb.from("ulke_dilleri").select("dil, ulke, sira").limit(2000);
        satirlar = (data ?? []) as typeof satirlar;
      }
      if (!iptal) setKatalog(dilKatalogu(satirlar, mevcut));
    })();
    return () => { iptal = true; };
  }, [api, mevcut]);

  /* listede yoksa kodla: "xh" gibi; tarayıcı adını biliyorsa */
  const sonuclar = React.useMemo(() => {
    const l = katalog ? dilAra(katalog, ara) : [];
    const k = ara.trim().toLowerCase();
    if (/^[a-z]{2,3}$/.test(k) && !mevcut.includes(k) && !l.some((d) => d.kod === k)) {
      const o = dilOnerisi(k);
      if (o && o.adTr !== k) l.unshift({ ...o, sik: false, ulkeler: [] });
    }
    return l;
  }, [katalog, ara, mevcut]);

  const git = (n: number) => { setYon(n > adim ? 1 : -1); setAdim(n); setHataMesaji(null); };
  /* 69: seçenek adımı yok — dil seçilince doğrudan taslak olarak eklenir */
  const SON = 1;

  const ekle = async () => {
    const sb = api.sb();
    if (!sb || !secili || mesgul) return;
    setMesgul(true); setHataMesaji(null);
    try {
      const { error } = await sb.rpc("admin_dil_ekle", {
        p: { kod: secili.kod, ad: secili.ad, ad_tr: secili.adTr, yon: secili.yon, etiket: secili.etiket, bayrak: secili.bayrak },
      });
      if (error) throw error;
      git(SON);
    } catch (e) {
      setHataMesaji(hata(e));
    } finally {
      setMesgul(false);
    }
  };

  const ad = secili ? secili.adTr : "";
  return (
    <AdimliPencere etiket="Dil ekle" adim={adim} toplam={SON + 1} yon={yon} kapat={adim === SON && secili ? () => bitti(secili.kod) : kapat}
      geri={null}
      birincil={adim === 0
        ? { metin: mesgul ? "Ekleniyor…" : "Ekle", tikla: () => { if (secili) void ekle(); }, kapali: !secili, mesgul }
        : { metin: "Dile git", tikla: () => { if (secili) bitti(secili.kod); } }}>
      {adim === 0 ? (
        <>
          <AdimBasligi baslik="Hangi dil?" />
          <div style={{ display: "flex", alignItems: "center", gap: 10, height: 52, padding: "0 16px", borderRadius: 999, border: `1px solid ${R.cizgi}`, background: "#fff" }}>
            <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={R.soluk} strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            <input value={ara} onChange={(e) => setAra(e.target.value)} placeholder="Dil ara" aria-label="Dil ara" spellCheck={false}
              style={{ flex: 1, minWidth: 0, border: "none", outline: "none", fontSize: 16, background: "transparent", fontFamily: "inherit" }} />
          </div>
          {katalog === null ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ height: 56, borderRadius: 16, background: R.zemin }} />)}
            </div>
          ) : sonuclar.length === 0 ? (
            <span style={{ padding: "18px 4px", fontSize: 15, color: R.soluk }}>Sonuç yok</span>
          ) : (
            <div role="radiogroup" aria-label="Diller" onKeyDown={radyoOklari}
              style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: 340, overflowY: "auto", margin: "0 -6px", padding: "2px 6px" }}>
              {!ara.trim() ? <span style={{ fontSize: 13, fontWeight: 600, color: R.soluk, padding: "4px 6px" }}>Sık eklenenler</span> : null}
              {sonuclar.map((d, i) => {
                const s = secili?.kod === d.kod;
                const ayrac = !ara.trim() && i > 0 && sonuclar[i - 1]!.sik && !d.sik;
                return (
                  <React.Fragment key={d.kod}>
                    {ayrac ? <span style={{ fontSize: 13, fontWeight: 600, color: R.soluk, padding: "12px 6px 4px" }}>Bütün diller</span> : null}
                    <button type="button" role="radio" aria-checked={s} tabIndex={s || (!secili && i === 0) ? 0 : -1}
                      onClick={() => setSecili(d)}
                      style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 12px", borderRadius: 16, textAlign: "left", cursor: "pointer", fontFamily: "inherit",
                        border: `2px solid ${s ? R.koyu : "transparent"}`, background: s ? "var(--kb-acik, #F6FBF1)" : "transparent", color: "inherit" }}>
                      <Bayrak kod={d.kod} bayrak={d.bayrak} />
                      <span style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 16, fontWeight: 600 }}>{d.adTr}</span>
                        {d.ad !== d.adTr ? <span style={{ fontSize: 14, color: R.soluk }} dir={d.yon}>{d.ad}</span> : null}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: R.soluk, letterSpacing: ".04em" }}>{d.kod.toUpperCase()}</span>
                      {s ? (
                        <span aria-hidden style={{ width: 22, height: 22, borderRadius: 999, background: R.koyu, color: "#fff", display: "grid", placeItems: "center", flex: "none" }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
                        </span>
                      ) : null}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          )}
          {hataMesaji ? <span role="alert" style={{ fontSize: 14, color: R.kirmizi }}>{hataMesaji}</span> : null}
        </>
      ) : secili ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 18, paddingTop: 20 }}>
          <span style={{ position: "relative" }}>
            <Bayrak kod={secili.kod} bayrak={secili.bayrak} boy={84} />
            <span aria-hidden style={{ position: "absolute", right: -4, bottom: -4, width: 32, height: 32, borderRadius: 999, background: R.acik, color: R.koyu, display: "grid", placeItems: "center",
              border: "3px solid #fff", animation: "ssPop .5s ease" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
            </span>
          </span>
          <AdimBasligi baslik={`${ad} eklendi`} alt="Taslakta. Çevirince yayınla." />
        </div>
      ) : null}
    </AdimliPencere>
  );
}
