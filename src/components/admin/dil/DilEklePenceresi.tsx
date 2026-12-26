"use client";
/**
 * 33 — AYARLAR › DİL › DİL EKLE: panelin adımlı pencere tasarımında.
 *
 *   Dil (arama + bayraklı liste) → Çeviri (arayüz metinleri, haberler) → Hazır
 *
 * Liste ulke_dilleri tablosundan (dilin konuşulduğu ülkeler → bayrak), adlar tarayıcının dil bilgisinden. Dil taslak
 * eklenir (admin_dil_ekle); seçildiyse arayüz metinlerinin çevirisi başlar (admin_dil_cevir) ve haber çevirisi açılır
 * (admin_update_ai). Yön, bölge etiketi ve bayrak sonra Bilgiler'den değişir.
 */
import React from "react";
import { AdimliPencere, AdimBasligi, SecimKarti, radyoOklari } from "@/components/admin/ortak/AdimliPencere";
import type { PanelApi } from "@/components/admin/bildirim/ortak";
import { dilAra, dilKatalogu, dilOnerisi, listeDegis, type DilOzeti, type KatalogDili } from "@/lib/dil-yonetimi";
import { hataMetni, type VeriHatasi } from "@/lib/hata";

const R = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", gri: "#454745", soluk: "#6A6C6A", zemin: "var(--kb-notr-acik, #F6F7F4)", cizgi: "#E8EAE5", kirmizi: "#A8200D" };

type Arayuz = "yz" | "elle";
type Haber = "tam" | "baslik" | "yok";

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
  const yzVar = ozet.yz;
  const [arayuz, setArayuz] = React.useState<Arayuz>(yzVar ? "yz" : "elle");
  const [haber, setHaber] = React.useState<Haber>(yzVar && ozet.ai?.acik ? "tam" : "yok");
  const [mesgul, setMesgul] = React.useState(false);
  const [hataMesaji, setHataMesaji] = React.useState<string | null>(null);
  const [sonuc, setSonuc] = React.useState<{ ceviri: boolean; uyari: string | null } | null>(null);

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
  /*
   * 55: SEÇENEK ADIMI YALNIZ SEÇİM VARKEN. Yapay zekâ yoksa arayüz metinleri için tek seçenek ("Elle çevireceğim")
   * kalıyordu, haber çevirisi de yoktu: boş bir onay adımıydı. O durumda dil seçilince doğrudan eklenir.
   */
  const secimVar = yzVar;
  const SON = secimVar ? 2 : 1;

  const ekle = async () => {
    const sb = api.sb();
    if (!sb || !secili || mesgul) return;
    setMesgul(true); setHataMesaji(null);
    try {
      const { error } = await sb.rpc("admin_dil_ekle", {
        p: { kod: secili.kod, ad: secili.ad, ad_tr: secili.adTr, yon: secili.yon, etiket: secili.etiket, bayrak: secili.bayrak },
      });
      if (error) throw error;
      let uyari: string | null = null;
      let ceviri = false;
      if (yzVar && arayuz === "yz") {
        const { error: e2 } = await sb.rpc("admin_dil_cevir", { p_dil: secili.kod, p_kapsam: "eksik" });
        if (e2) uyari = `Çeviri başlatılamadı: ${hata(e2)}`; else ceviri = true;
      }
      if (yzVar && ozet.ai && haber !== "yok") {
        /* 36: haberin tamamının çevirisi bir yapay zekâ görevi (Servisler › Yapay zekâ › Görevler); başlık çevirisi analizin parçası */
        const { error: e3 } = haber === "tam"
          ? await sb.rpc("admin_ai_gorev_kaydet", { p: { tur: "ceviri", hedef_dil: secili.kod, ad: `${secili.adTr ?? secili.ad} çevirisi`, grup: "zorunlu" } })
          : await sb.rpc("admin_update_ai", { p_patch: { baslik_dilleri: listeDegis(ozet.ai.baslikDilleri, secili.kod, true) } });
        if (e3) uyari = [uyari, `Haber çevirisi açılamadı: ${hata(e3)}`].filter(Boolean).join(" · ");
      }
      setSonuc({ ceviri, uyari });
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
      geri={secimVar && adim === 1 ? () => git(0) : null}
      birincil={adim === 0
        ? (secimVar ? { metin: "Devam", tikla: () => { if (secili) git(1); }, kapali: !secili }
          : { metin: mesgul ? "Ekleniyor…" : "Ekle", tikla: () => { if (secili) void ekle(); }, kapali: !secili, mesgul })
        : secimVar && adim === 1 ? { metin: mesgul ? "Ekleniyor…" : "Ekle", tikla: () => { void ekle(); }, mesgul }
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
                      onClick={() => setSecili(d)} onDoubleClick={() => { setSecili(d); if (secimVar) git(1); }}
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
          {!secimVar && hataMesaji ? <span role="alert" style={{ fontSize: 14, color: R.kirmizi }}>{hataMesaji}</span> : null}
        </>
      ) : secimVar && adim === 1 && secili ? (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Bayrak kod={secili.kod} bayrak={secili.bayrak} boy={52} />
            <AdimBasligi baslik={ad} alt={secili.ad !== secili.adTr ? <span dir={secili.yon}>{secili.ad}</span> : undefined} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: R.gri }}>Arayüz metinleri</span>
            <div role="radiogroup" aria-label="Arayüz metinleri" onKeyDown={radyoOklari} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 10 }}>
              <SecimKarti secili={arayuz === "yz"} sec={() => setArayuz("yz")} ad="Yapay zekâ çevirsin" simge="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
              <SecimKarti secili={arayuz === "elle"} sec={() => setArayuz("elle")} ad="Elle çevireceğim" simge="M4 20h4L19 9l-4-4L4 16v4z" />
            </div>
          </div>
          {yzVar && ozet.ai ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: R.gri }}>Haberler</span>
              <div role="radiogroup" aria-label="Haberler" onKeyDown={radyoOklari} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 150px), 1fr))", gap: 10 }}>
                <SecimKarti secili={haber === "tam"} sec={() => setHaber("tam")} ad="Tamamı" />
                <SecimKarti secili={haber === "baslik"} sec={() => setHaber("baslik")} ad="Yalnız başlık" />
                <SecimKarti secili={haber === "yok"} sec={() => setHaber("yok")} ad="Çevirme" />
              </div>
            </div>
          ) : null}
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
          <AdimBasligi baslik={`${ad} eklendi`} alt={sonuc?.ceviri ? "Çeviri başladı. Bitince yayınla." : "Taslakta. Çevirince yayınla."} />
          {sonuc?.uyari ? <span role="alert" style={{ fontSize: 14, color: R.kirmizi }}>{sonuc.uyari}</span> : null}
        </div>
      ) : null}
    </AdimliPencere>
  );
}
