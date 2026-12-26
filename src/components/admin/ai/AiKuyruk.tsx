"use client";
/**
 * Servisler › Yapay zekâ › Kuyruk (67 · ortak özet kartlarıyla): üstte beş kart süzgeçtir (işleniyor, sırada, hatalı,
 * bekletilen, son 24 saatte biten) — seçili kart koyu; "Tümü" hepsini gösterir. Altında işler: başlık (haberi açar),
 * görev, deneme, zaman, hata metni ve iş başına işlem (yeniden dene, beklet, devam, iptal, yeniden çalıştır:
 * admin_ai_is_islem — çalışan işe dokunulmaz). Açık süzgeçte liste 5 sn'de bir tazelenir.
 */
import React from "react";

import { RENK } from "@/components/admin/ayar/kit";
import { apiOku } from "@/components/admin/bildirim/ortak";
import { Bolum, BolumBos, ListeIskeleti } from "@/components/admin/ortak/Bolum";
import OzetKartlari, { OzetIskelet } from "@/components/admin/ortak/OzetKartlari";
import {
  binlik, DURUM_ADI, goreli, isIslemleri, ISLEM_ADI, isListesiOku, KUYRUK_SUZGECLERI, kullanimOku, para, sure,
  type Is, type IsIslemi, type Kullanim, type KuyrukSuzgeci,
} from "@/lib/ai-yonetim";
import { isMetni } from "./AiGenel";
import { DurumSimgesi, hata, HataKutusu, KucukDugme, useGorevAdlari, useTazele } from "./ortak";

const BOYUT = 30;
const KART_SIMGESI: Record<Exclude<KuyrukSuzgeci, "hepsi">, string> = {
  simdi: "M12 3a9 9 0 1 0 9 9M12 7v5l3 2",
  sirada: "M4 6h16M4 12h16M4 18h10",
  hatali: "M12 8v5M12 16.5h.01M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.6h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  bekletilen: "M9 6v12M15 6v12",
  biten: "M5 12.5l4.5 4.5L19 7",
};
const BASLIK: Record<KuyrukSuzgeci, string> = {
  simdi: "İşlenen işler", sirada: "Sıradaki işler", hatali: "Hatalı işler", bekletilen: "Bekletilen işler", biten: "Biten işler", hepsi: "Bütün işler",
};

function zamanMetni(i: Is, simdi: number): string {
  if (i.durum === "running") return `başladı ${goreli(i.basladi, simdi)}`;
  if (i.durum === "pending") {
    const t = i.sonraki ? Date.parse(i.sonraki) : NaN;
    return Number.isFinite(t) && t > simdi + 30_000 ? `${goreli(i.sonraki, simdi)} yeniden denenecek` : `eklendi ${goreli(i.olustu, simdi)}`;
  }
  return goreli(i.bitti ?? i.olustu, simdi);
}

export default function AiKuyruk(props: { api?: unknown; suzgec?: unknown }) {
  const api = apiOku(props.api);
  const ad = useGorevAdlari(api);
  const ilk = KUYRUK_SUZGECLERI.some((s) => s.k === props.suzgec) ? (props.suzgec as KuyrukSuzgeci) : "simdi";
  const [suzgec, setSuzgec] = React.useState<KuyrukSuzgeci>(ilk);
  const [ara, setAra] = React.useState("");
  const [aranan, setAranan] = React.useState("");
  const [isler, setIsler] = React.useState<Is[] | null | undefined>(undefined);
  const [toplam, setToplam] = React.useState(0);
  const [sayfa, setSayfa] = React.useState(1);
  const [kullanim, setKullanim] = React.useState<Kullanim | null>(null);
  const [mesgul, setMesgul] = React.useState<number | null>(null);
  const [okumaHatasi, setOkumaHatasi] = React.useState<string | null>(null);
  const [simdi, setSimdi] = React.useState(() => Date.now());
  const istek = React.useRef(0);

  React.useEffect(() => { const z = setTimeout(() => setAranan(ara.trim()), 300); return () => clearTimeout(z); }, [ara]);

  const oku = React.useCallback(async (kacSayfa: number) => {
    const sb = api?.sb();
    if (!sb) return;
    const no = ++istek.current;
    const durum = KUYRUK_SUZGECLERI.find((s) => s.k === suzgec)?.durum ?? null;
    const [l, k] = await Promise.all([
      sb.rpc("admin_ai_isler", { p: { ...(durum ? { durum } : {}), ...(aranan ? { ara: aranan } : {}), boyut: Math.min(100, BOYUT * kacSayfa) } }),
      sb.rpc("admin_ai_istatistik", { p_gun: 1 }),
    ]);
    if (no !== istek.current) return;
    if (l.error) { setOkumaHatasi(hata(l.error)); setIsler((x) => x ?? null); }
    else {
      const v = isListesiOku(l.data);
      setIsler(v.isler);
      setToplam(v.toplam);
      setOkumaHatasi(null);
    }
    if (!k.error) setKullanim(kullanimOku(k.data));
    setSimdi(Date.now());
  }, [api, suzgec, aranan]);

  React.useEffect(() => { setIsler(undefined); setSayfa(1); void oku(1); }, [oku]);
  const canli = suzgec === "simdi" || suzgec === "sirada" || suzgec === "hepsi" || !!isler?.some((i) => i.durum === "running" || i.durum === "pending");
  useTazele(() => { void oku(sayfa); }, 5000, !!api && canli);

  if (!api) return null;

  const islem = async (i: Is, x: IsIslemi) => {
    const sb = api.sb();
    if (!sb || mesgul) return;
    setMesgul(i.id);
    try {
      const { error } = await sb.rpc("admin_ai_is_islem", { p_job_id: i.id, p_islem: x });
      if (error) throw error;
      api.toast("success", x === "iptal" ? "İş iptal edildi" : x === "beklet" ? "İş bekletildi" : "İş sıraya alındı", i.baslik ?? undefined);
      await oku(sayfa);
    } catch (e) {
      api.toast("error", "İşlem yapılamadı", hata(e));
    } finally {
      setMesgul(null);
    }
  };

  const q = kullanim?.kuyruk;
  const kart = (k: Exclude<KuyrukSuzgeci, "hepsi">, deger: number, aciklama: string, ton?: string) => ({
    anahtar: k, etiket: KUYRUK_SUZGECLERI.find((s) => s.k === k)?.ad ?? k, deger: binlik(deger), ikon: KART_SIMGESI[k], aciklama,
    ton: ton ?? "var(--kb-notr-acik, #F6F7F4)", secili: suzgec === k, tikla: () => setSuzgec(suzgec === k ? "hepsi" : k),
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {q && kullanim ? (
        <OzetKartlari secim etiket="Kuyruk süzgeci" kartlar={[
          kart("simdi", q.calisan, q.calisan ? "Şu an işleniyor" : "Boşta"),
          kart("sirada", q.bekleyen, q.bekleyen ? "İşlenmeyi bekliyor" : "Sıra boş"),
          kart("hatali", q.basarisiz, q.basarisiz ? "Yeniden denenebilir" : "Hata yok", q.basarisiz ? "#FBE9EA" : undefined),
          kart("bekletilen", q.beklemede, q.beklemede ? "Elle devam bekliyor" : "Bekleyen yok"),
          kart("biten", kullanim.son24.biten, "Son 24 saat", "var(--kb-yumusak, #E2F6D5)"),
        ]} />
      ) : <OzetIskelet adet={5} vurgu={false} />}

      <Bolum liste baslik={BASLIK[suzgec]} alt={isler && toplam ? `${binlik(toplam)} iş` : undefined} sag={<>
        <button type="button" aria-pressed={suzgec === "hepsi"} onClick={() => setSuzgec("hepsi")} className="kb-ai-cip">Tümü</button>
        <input type="search" value={ara} onChange={(e) => setAra(e.target.value)} placeholder="Başlık ya da hata" aria-label="Kuyrukta ara" spellCheck={false}
          className="kb-ai-ara" />
      </>}>
        {okumaHatasi ? <div style={{ padding: "4px 16px 10px" }}><HataKutusu metin={`Kuyruk okunamadı: ${okumaHatasi}`} yeniden={() => void oku(sayfa)} /></div> : null}
        {isler === undefined ? <ListeIskeleti satir={5} /> : !isler?.length ? (
          <BolumBos baslik={aranan ? "Eşleşen iş yok" : suzgec === "simdi" ? "Şu an işlenen iş yok" : suzgec === "sirada" ? "Sırada iş yok" : suzgec === "hatali" ? "Hatalı iş yok"
            : suzgec === "bekletilen" ? "Bekletilen iş yok" : "İş yok"} />
        ) : (
          <ul aria-label="İşler" style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" }}>
            {isler.map((i) => {
              const islemler = isIslemleri(i.durum);
              const hatali = (i.durum === "failed" || i.durum === "blocked" || i.durum === "skipped") && i.hata;
              return (
                <li key={i.id} className="kb-bl-satir" style={{ alignItems: "flex-start" }}>
                  <DurumSimgesi durum={i.durum} boyut={40} />
                  <span className="kb-bl-satir-metin" style={{ gap: 4 }}>
                    {i.haber ? (
                      <button type="button" onClick={() => api.go("newsDetail", i.haber)} className="kb-ai-baslik-dugme">{i.baslik ?? "(başlıksız)"}</button>
                    ) : <span className="kb-bl-satir-baslik">{i.baslik ?? "(silinmiş haber)"}</span>}
                    <span style={{ fontSize: 12.5, color: RENK.soluk, display: "flex", flexWrap: "wrap", gap: "2px 8px" }}>
                      <span style={{ fontWeight: 600, color: RENK.gri }}>{DURUM_ADI[i.durum]}</span>
                      <span>{isMetni(i, ad)}</span>
                      {i.deneme > 0 && i.durum !== "done" ? <span>{i.deneme}/{i.enCok || "—"} deneme</span> : null}
                      <span>{zamanMetni(i, simdi)}</span>
                      {i.durum === "done" && i.sureMs !== null ? <span>{sure(i.sureMs)}</span> : null}
                      {i.durum === "done" && i.maliyet ? <span>{para(i.maliyet)}</span> : null}
                    </span>
                    {hatali ? (
                      <span style={{ fontSize: 12.5, lineHeight: 1.45, color: i.durum === "failed" ? "#A11F26" : RENK.sari, overflowWrap: "anywhere" }}>{i.hata}</span>
                    ) : null}
                  </span>
                  {islemler.length ? (
                    <span style={{ display: "inline-flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end", flex: "0 1 auto", alignSelf: "center" }}>
                      {islemler.map((x) => (
                        <KucukDugme key={x} tikla={() => void islem(i, x)} kapali={mesgul !== null} tur={x === "iptal" ? "tehlike" : x === "yeniden" || x === "devam" ? "ana" : "ikincil"}>
                          {mesgul === i.id ? "…" : ISLEM_ADI[x]}
                        </KucukDugme>
                      ))}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
        {isler && isler.length < toplam && isler.length < 100 ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "8px 0 10px" }}>
            <KucukDugme tikla={() => { const s = sayfa + 1; setSayfa(s); void oku(s); }}>Daha fazla ({binlik(toplam - isler.length)})</KucukDugme>
          </div>
        ) : null}
      </Bolum>
    </div>
  );
}
