"use client";
/**
 * Servisler › Yapay zekâ › Genel (67 · Bildirimler › Genel bakış diliyle): üstte ortak özet kartları (bugün işlenen —
 * başarılı/hatalı/atlanan dağılımı, kuyruk, 30 gün maliyet, ortalama süre); altında iki eşit sütun: "Şu an" (işlenen ve
 * sıradaki işler, 5 sn'de bir) ve "Son işlenenler" (önem 0–100, editör puanı, çocuk kararı); en altta "Son 7 gün"
 * (başarılı ve hatalı çağrılar) ve "Önem dağılımı" (son 7 gün, beş bant). Kartlar ilgili sekmeye geçer.
 */
import React from "react";

import { RENK } from "@/components/admin/ayar/kit";
import { apiOku } from "@/components/admin/bildirim/ortak";
import { Bolum, BolumBos, CubukGrafik, HalkaGrafik, Izgara, ListeIskeleti, ListeSatiri, SeriAdi } from "@/components/admin/ortak/Bolum";
import OzetKartlari, { OzetDagilim, OzetIskelet } from "@/components/admin/ortak/OzetKartlari";
import {
  anlikSira, BANT_ADI, binlik, DURUM_ADI, goreli, gorevIstatistigiOku, isListesiOku, kullanimOku, kullanimToplami, para,
  sonSonuclarOku, sure, type GorevIstatistigi, type Is, type Kullanim, type SonSonuc,
} from "@/lib/ai-yonetim";
import { BANT_RENGI, DurumSimgesi, KucukDugme, OnemRozeti, useGorevAdlari, useTazele } from "./ortak";

export function isMetni(i: Is, ad: { gorev: (id: string) => string; dil: (kod: string) => string }): string {
  if (i.tur === "ceviri") return i.dil ? `Çeviri · ${ad.dil(i.dil)}` : "Çeviri";
  return i.gorevler.length ? i.gorevler.map(ad.gorev).join(", ") : "Analiz";
}

const KISA_GUN = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"] as const;
const gunAdi = (gun: string) => {
  const d = new Date(`${gun}T12:00:00`);
  return Number.isFinite(d.getTime()) ? KISA_GUN[d.getDay()]! : gun;
};
const SIMGE = {
  kuyruk: "M4 6h16M4 12h16M4 18h10",
  maliyet: "M12 3v18M16.5 7.5c0-1.9-2-3-4.5-3s-4.5 1.2-4.5 3.2c0 4.6 9 2.6 9 7.4 0 2-2 3.4-4.5 3.4s-4.5-1.2-4.5-3",
  sure: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
} as const;

export default function AiGenel(props: { api?: unknown; sec?: unknown; isle?: unknown }) {
  const api = apiOku(props.api);
  const sec = typeof props.sec === "function" ? (props.sec as (k: string) => void) : null;
  const isle = typeof props.isle === "function" ? (props.isle as () => void) : null;
  const ad = useGorevAdlari(api);
  const [kullanim, setKullanim] = React.useState<Kullanim | null | undefined>(undefined);
  const [isler, setIsler] = React.useState<Is[] | null | undefined>(undefined);
  const [sonlar, setSonlar] = React.useState<SonSonuc[] | null | undefined>(undefined);
  const [onem, setOnem] = React.useState<GorevIstatistigi | null | undefined>(undefined);
  const [simdi, setSimdi] = React.useState(() => Date.now());

  const kuyrukOku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb) return;
    const { data, error } = await sb.rpc("admin_ai_isler", { p: { durum: ["running", "pending"], boyut: 8 } });
    setIsler(error ? null : anlikSira(isListesiOku(data).isler).slice(0, 5));
    setSimdi(Date.now());
  }, [api]);
  const ozetOku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb) return;
    const [k, s, g] = await Promise.all([
      sb.rpc("admin_ai_istatistik", { p_gun: 30 }), sb.rpc("admin_ai_son_sonuclar", { p_limit: 5 }), sb.rpc("admin_ai_gorev_istatistik", { p_gun: 7 }),
    ]);
    setKullanim(k.error ? null : kullanimOku(k.data));
    setSonlar(s.error ? null : sonSonuclarOku(s.data));
    setOnem(g.error ? null : gorevIstatistigiOku(g.data));
  }, [api]);
  React.useEffect(() => { void kuyrukOku(); void ozetOku(); }, [kuyrukOku, ozetOku]);
  useTazele(() => { void kuyrukOku(); }, 5000, !!api);
  useTazele(() => { void ozetOku(); }, 20000, !!api);

  if (!api) return null;
  const toplam = kullanim ? kullanimToplami(kullanim.gunluk) : null;
  const k24 = kullanim?.son24;
  const kuyrukta = kullanim ? kullanim.kuyruk.bekleyen + kullanim.kuyruk.calisan : 0;
  const yedi = kullanim ? kullanim.gunluk.slice(-7) : [];
  const yediCagri = yedi.reduce((t, g) => t + g.cagri, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {kullanim ? (
        <OzetKartlari etiket="Yapay zekâ özeti" kartlar={[
          { anahtar: "islenen", etiket: "Bugün işlenen", deger: binlik(k24?.biten ?? 0), vurgu: true, tikla: sec ? () => sec("kuyruk") : undefined,
            ek: (k24?.biten ?? 0) + (k24?.hata ?? 0) + (k24?.atlanan ?? 0) > 0 ? (
              <OzetDagilim parcalar={[
                { ad: "Başarılı", sayi: k24?.biten ?? 0, renk: "var(--kb-vurgu, #9FE870)" },
                { ad: "Hatalı", sayi: k24?.hata ?? 0, renk: "#FF8A8F" },
                { ad: "Atlanan", sayi: k24?.atlanan ?? 0, renk: "#C9CCC5" },
              ]} />
            ) : undefined,
            aciklama: (k24?.biten ?? 0) + (k24?.hata ?? 0) + (k24?.atlanan ?? 0) > 0 ? undefined : "Son 24 saatte işlenen haber yok" },
          { anahtar: "kuyruk", etiket: "Kuyrukta", deger: binlik(kuyrukta), ikon: SIMGE.kuyruk, tikla: sec ? () => sec("kuyruk") : undefined,
            ton: kullanim.kuyruk.basarisiz ? "#FBE9EA" : "var(--kb-notr-acik, #F6F7F4)",
            aciklama: kullanim.kuyruk.calisan ? `${binlik(kullanim.kuyruk.calisan)} işleniyor${kullanim.kuyruk.basarisiz ? ` · ${binlik(kullanim.kuyruk.basarisiz)} hatalı` : ""}`
              : kullanim.kuyruk.basarisiz ? `${binlik(kullanim.kuyruk.basarisiz)} hatalı iş` : kuyrukta ? "Sırada bekliyor" : "Kuyruk boş" },
          { anahtar: "maliyet", etiket: "Maliyet", deger: para(toplam?.maliyet ?? 0), ikon: SIMGE.maliyet, ton: "var(--kb-yumusak, #E2F6D5)",
            tikla: sec ? () => sec("istatistik") : undefined, aciklama: `Son 30 gün · ${binlik(toplam?.cagri ?? 0)} çağrı` },
          { anahtar: "sure", etiket: "Ortalama süre", deger: sure(k24?.ortMs ?? null), ikon: SIMGE.sure, ton: "var(--kb-notr-acik, #F6F7F4)",
            aciklama: "Son 24 saat" },
        ]} />
      ) : kullanim === null ? (
        <BolumBos baslik="Özet okunamadı. Ayar yönetme izni gerekir." />
      ) : <OzetIskelet />}

      <Izgara>
        <Bolum liste baslik="Şu an" sag={<>
          {isle ? <KucukDugme tikla={isle} tur="ana">Haberi işle</KucukDugme> : null}
          {sec ? <KucukDugme tikla={() => sec("kuyruk")}>Kuyruk</KucukDugme> : null}
        </>}>
          {isler === undefined ? <ListeIskeleti satir={3} /> : isler === null ? <BolumBos baslik="Kuyruk okunamadı" />
            : !isler.length ? <BolumBos baslik="Şu an işlenen haber yok" /> : (
              <ul aria-label="Şu anki işler" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {isler.map((i) => (
                  <li key={i.id}>
                    <ListeSatiri simge={<DurumSimgesi durum={i.durum} boyut={40} />} baslik={i.baslik ?? "(başlıksız)"}
                      alt={`${DURUM_ADI[i.durum]} · ${isMetni(i, ad)}${i.deneme > 1 ? ` · ${i.deneme}. deneme` : ""}`}
                      sag={goreli(i.durum === "running" ? i.basladi : i.olustu, simdi)}
                      tikla={i.haber ? () => api.go("newsDetail", i.haber) : undefined} />
                  </li>
                ))}
              </ul>
            )}
        </Bolum>

        <Bolum liste baslik="Son işlenenler" sag={sec ? <KucukDugme tikla={() => sec("istatistik")}>İstatistik</KucukDugme> : null}>
          {sonlar === undefined ? <ListeIskeleti satir={3} /> : sonlar === null ? <BolumBos baslik="Sonuçlar okunamadı" />
            : !sonlar.length ? <BolumBos baslik="Henüz işlenen haber yok" /> : (
              <ul aria-label="Son işlenen haberler" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {sonlar.map((x) => (
                  <li key={x.haber}>
                    <ListeSatiri simge={<OnemRozeti yuzde={x.onem} boyut={40} />} baslik={x.baslik ?? "(başlıksız)"}
                      alt={<span style={{ color: x.cocuk === false ? "#A11F26" : x.cocuk === null ? RENK.sari : undefined }}>
                        {x.elle ? "Önem editörün · " : ""}{x.cocuk === true ? "Çocuğa uygun" : x.cocuk === false ? "Çocuğa uygun değil" : "Çocuk kararı bekliyor"}
                      </span>}
                      sag={goreli(x.zaman, simdi)} tikla={() => api.go("newsDetail", x.haber)} />
                  </li>
                ))}
              </ul>
            )}
        </Bolum>
      </Izgara>

      <Izgara>
        <Bolum baslik="Son 7 gün" sag={<><SeriAdi renk={RENK.koyu} ad="Başarılı" /><SeriAdi renk="#FFB3A1" ad="Hatalı" /></>}>
          {kullanim === undefined ? <ListeIskeleti satir={2} /> : !kullanim || !yediCagri ? <BolumBos baslik="Son 7 günde çağrı yok" /> : (
            <CubukGrafik renkB="#FFB3A1" ozet={`Son 7 gün: ${binlik(yediCagri)} çağrı`}
              gunler={yedi.map((g) => ({ anahtar: g.gun, etiket: gunAdi(g.gun), a: Math.max(0, g.cagri - g.hata), b: g.hata,
                ipucu: `${binlik(g.cagri)} çağrı${g.hata ? ` · ${binlik(g.hata)} hata` : ""} · ${para(g.maliyet)}` }))} />
          )}
        </Bolum>
        <Bolum baslik="Önem dağılımı" alt={onem && onem.onem.ortalama !== null ? `Son 7 gün · ortalama ${onem.onem.ortalama}` : "Son 7 gün"}>
          {onem === undefined ? <ListeIskeleti satir={2} /> : !onem || !onem.onem.toplam ? <BolumBos baslik="Puanlanan haber yok" /> : (
            <HalkaGrafik merkez={binlik(onem.onem.toplam)} merkezAlt="haber"
              dilimler={onem.onem.bantlar.slice().reverse().map((b) => ({ anahtar: b.bant, ad: `${BANT_ADI[b.bant]} · ${b.ad}`, deger: b.sayi, renk: BANT_RENGI[b.bant] }))} />
          )}
        </Bolum>
      </Izgara>
    </div>
  );
}
