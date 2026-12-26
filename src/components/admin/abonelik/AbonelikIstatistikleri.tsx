"use client";
/**
 * 51 · Abonelik › İstatistikler (/abonelik/istatistikler) — aboneler, hareket, teslim ve tercihler.
 *
 * 68: Wise sayfa dili (Yapay zekâ ve Bildirimler istatistikleriyle aynı parçalar): üstte özet kartları (ilk kart vurgu),
 * altında eşit sütunlu bölümler (ortak/Bolum). Gönderimi açıp kapatma buradan kalktı: bütün bülten ayarları Abonelik
 * ayarları sayfasında (/abonelik/ayarlar); burada yalnız durum ve oraya geçiş var.
 *
 *   Dönem (7 · 30 · 90 gün) bütün sayfayı kapsar. Kartlar: aktif abone (günlük / haftalık dağılımı), dönemde yeni, ayrılan
 *   ve teslim başarısı. Bölümler: abone hareketi, gönderilen bülten, sıklık, şehirler, kategoriler, gönderim saati,
 *   aboneliğin kaynağı. Her grafiğin "Tablo" görünümü var (değer yalnız grafiğe kalmaz). İlk yüklemede iskelet; dönem
 *   değişince önceki görünüm soluk kalır (sayfa zıplamaz). Tek istek: admin_bulten_istatistik (bulten.yonet).
 */
import React from "react";

import { apiOku, type PanelApi } from "@/components/admin/bildirim/ortak";
import { RENK, Segment } from "@/components/admin/ayar/kit";
import OzetKartlari, { OzetDagilim, OzetIskelet } from "@/components/admin/ortak/OzetKartlari";
import { Bolum, BolumBos, CubukGrafik, HalkaGrafik, Izgara, ListeIskeleti, ListeSatiri, SatirSimge, SeriAdi } from "@/components/admin/ortak/Bolum";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import {
  enCokSehir, gunEtiketi, istatistikOku, oranMetni, pay, sayiKisa, type BultenIstatistik, type Donem,
} from "@/lib/bulten-istatistik";
import { G, Olcer, SiraliCubuklar, Tablo } from "./grafik";

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const sayi = (n: number) => n.toLocaleString("tr-TR");

export async function istatistikGetir(api: PanelApi, gun: Donem): Promise<BultenIstatistik> {
  const sb = api.sb();
  if (!sb) throw new Error("Oturum yok; sayfayı yenileyin");
  const { data, error } = await sb.rpc("admin_bulten_istatistik", { p: { gun } });
  if (error) throw new Error(hataMetni(error));
  const v = istatistikOku(data);
  if (!v) throw new Error("İstatistik okunamadı");
  return v;
}

const SIMGE = {
  yeni: "M12 5v14M5 12h14",
  ayrilan: "M5 12h14",
  teslim: "M4 6h16v12H4zM4 7l8 6 8-6",
  gonderim: "M4 12l16-8-6 16-2.5-6.5z",
  ayar: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
} as const;

/** Bölümün sağındaki "Tablo" düğmesi (grafik ↔ tablo) */
function TabloDugmesi({ acik, degis }: { acik: boolean; degis: () => void }) {
  return (
    <button type="button" onClick={degis} aria-pressed={acik} className="kb-ab-tablo-dugme"
      style={{ background: acik ? RENK.koyu : RENK.kul, color: acik ? "#fff" : RENK.koyu }}>Tablo</button>
  );
}

function useTablolar() {
  const [acik, setAcik] = React.useState<Record<string, boolean>>({});
  return {
    acik: (k: string) => !!acik[k],
    dugme: (k: string) => <TabloDugmesi acik={!!acik[k]} degis={() => setAcik((x) => ({ ...x, [k]: !x[k] }))} />,
  };
}

const DONEM_SECENEK: ReadonlyArray<readonly ["7" | "30" | "90", string]> = [["7", "7 gün"], ["30", "30 gün"], ["90", "90 gün"]];

export default function AbonelikIstatistikleri(props: { api?: unknown }) {
  const api = React.useMemo(() => apiOku(props.api), [props.api]);
  const [gun, setGun] = React.useState<Donem>(30);
  const [v, setV] = React.useState<BultenIstatistik | null>(null);
  const [yukleniyor, setYukleniyor] = React.useState(true);
  const [yukHata, setYukHata] = React.useState<string | null>(null);
  const tablo = useTablolar();

  const yukle = React.useCallback(async (g: Donem) => {
    if (!api) return;
    setYukleniyor(true);
    try {
      setV(await istatistikGetir(api, g));
      setYukHata(null);
    } catch (e) {
      setYukHata(hata(e));
    } finally {
      setYukleniyor(false);
    }
  }, [api]);
  React.useEffect(() => { void yukle(gun); }, [gun, yukle]);

  if (!api) return null;

  const ust = (
    <div className="kb-ab-ust">
      {yukHata && v ? <span role="alert" style={{ fontSize: 13, color: "#A11F26", flex: "1 1 auto" }}>{yukHata}</span> : <span style={{ flex: "1 1 auto" }} />}
      <Segment etiket="Dönem" deger={String(gun) as "7" | "30" | "90"} secenekler={DONEM_SECENEK} degis={(d) => setGun(Number(d) as Donem)} />
    </div>
  );

  if (!v) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {ust}
        {yukHata ? (
          <div role="alert" style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", borderRadius: 18, background: "#FBE6E7", color: "#A11F26", fontSize: 14 }}>
            <span style={{ flex: 1 }}>{yukHata}</span>
            <button type="button" onClick={() => void yukle(gun)} style={{ height: 36, padding: "0 16px", borderRadius: 999, border: "none", background: "#fff", color: "#A11F26", fontWeight: 600, cursor: "pointer" }}>Yeniden dene</button>
          </div>
        ) : (
          <>
            <OzetIskelet />
            <Izgara>
              <Bolum baslik="Abone hareketi"><ListeIskeleti satir={3} /></Bolum>
              <Bolum baslik="Gönderilen bülten"><ListeIskeleti satir={3} /></Bolum>
            </Izgara>
          </>
        )}
      </div>
    );
  }

  const o = v.ozet;
  const t = v.teslim;
  const sehir = enCokSehir(v);
  const tercihli = o.gunluk + o.haftalik;
  const net = o.yeni - o.ayrilan;
  const toplamGonderilen = v.seri.reduce((x, d) => x + d.gonderilen, 0);
  const aralik = v.seri.length ? `${gunEtiketi(v.seri[0]!.gun)} – ${gunEtiketi(v.seri[v.seri.length - 1]!.gun)}` : `Son ${v.gun} gün`;
  const kaynaklar = v.kaynaklar.slice(0, 5);
  const digerKaynak = v.kaynaklar.slice(5).reduce((x, k) => x + k.n, 0);
  const KAYNAK_RENK = [RENK.koyu, "var(--kb-vurgu, #9FE870)", G.seri2, "#F0B44C", "#A0E1E1", "#C9CCC5"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, opacity: yukleniyor ? 0.55 : 1, transition: "opacity .2s ease" }} aria-busy={yukleniyor}>
      {ust}

      <OzetKartlari etiket="Abonelik özeti" kartlar={[
        { anahtar: "aktif", etiket: "Aktif abone", deger: sayiKisa(o.aktif), vurgu: true,
          ek: tercihli ? <OzetDagilim parcalar={[{ ad: "Günlük", sayi: o.gunluk, renk: "var(--kb-vurgu, #9FE870)" }, { ad: "Haftalık", sayi: o.haftalik, renk: "#B9A8FF" }]} /> : undefined,
          aciklama: o.bekleyen ? `${sayi(o.bekleyen)} onay bekliyor` : o.uye ? `${sayi(o.uye)} sitede üye` : undefined },
        { anahtar: "yeni", etiket: `Yeni · ${v.gun} gün`, deger: o.yeni ? `+${sayi(o.yeni)}` : "0", ikon: SIMGE.yeni, ton: "var(--kb-yumusak, #E2F6D5)",
          aciklama: `Son 7 günde ${sayi(o.haftaYeni)}` },
        { anahtar: "ayrilan", etiket: `Ayrılan · ${v.gun} gün`, deger: sayi(o.ayrilan), ikon: SIMGE.ayrilan,
          aciklama: `Net ${net > 0 ? "+" : net < 0 ? "−" : ""}${sayi(Math.abs(net))}` },
        { anahtar: "teslim", etiket: "Teslim başarısı", deger: oranMetni(t.oran), ikon: SIMGE.teslim, ton: t.oran !== null && t.oran < 90 ? "#FFF1D1" : undefined,
          aciklama: `${sayi(t.gonderilen)} gönderildi · ${sayi(t.basarisiz)} gönderilemedi` },
      ]} />

      <Bolum baslik="Abone hareketi" alt={aralik}
        sag={<><SeriAdi renk={G.seri1} ad="Yeni" /><SeriAdi renk={G.seri2} ad="Ayrılan" />{tablo.dugme("hareket")}</>}>
        {tablo.acik("hareket") ? (
          <Tablo basliklar={["Gün", "Yeni", "Ayrılan"]} satirlar={[...v.seri].reverse().map((d) => [gunEtiketi(d.gun, true), sayi(d.yeni), sayi(d.cikan)])} />
        ) : !v.seri.length ? <BolumBos baslik="Bu dönemde hareket yok" /> : (
          <CubukGrafik renkA={G.seri1} renkB={G.seri2} yukseklik={170} ozet={`Abone hareketi: ${sayi(o.yeni)} yeni, ${sayi(o.ayrilan)} ayrılan`}
            gunler={v.seri.map((d) => ({ anahtar: d.gun, etiket: gunEtiketi(d.gun), a: d.yeni, b: d.cikan,
              ipucu: `${gunEtiketi(d.gun, true)} · ${sayi(d.yeni)} yeni · ${sayi(d.cikan)} ayrılan` }))} />
        )}
      </Bolum>

      <Izgara>
        <Bolum baslik="Gönderilen bülten" alt={`${sayi(toplamGonderilen)} e-posta${t.kuyrukta ? ` · ${sayi(t.kuyrukta)} kuyrukta` : ""}`}
          sag={tablo.dugme("gonderilen")}>
          {tablo.acik("gonderilen") ? (
            <Tablo basliklar={["Gün", "Gönderilen"]} satirlar={[...v.seri].reverse().map((d) => [gunEtiketi(d.gun, true), sayi(d.gonderilen)])} />
          ) : (
            <CubukGrafik renkA={G.seri1} ozet={`Gönderilen bülten: toplam ${sayi(toplamGonderilen)}`}
              gunler={v.seri.map((d) => ({ anahtar: d.gun, etiket: gunEtiketi(d.gun), a: d.gonderilen, ipucu: `${gunEtiketi(d.gun, true)} · ${sayi(d.gonderilen)} e-posta` }))} />
          )}
        </Bolum>
        <Bolum baslik="Sıklık" alt={`${sayi(tercihli)} aktif abonenin tercihi`} sag={tablo.dugme("siklik")}>
          {tablo.acik("siklik") ? (
            <Tablo basliklar={["Tercih", "Abone", "Pay"]} satirlar={[
              ["Günlük", sayi(o.gunluk), `%${pay(o.gunluk, tercihli)}`], ["Haftalık", sayi(o.haftalik), `%${pay(o.haftalik, tercihli)}`],
              ["Son dakika açık", sayi(o.sonDakika), `%${pay(o.sonDakika, o.aktif)}`]]} />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <HalkaGrafik merkez={sayiKisa(tercihli)} merkezAlt="abone" boyut={150} dilimler={[
                { anahtar: "gunluk", ad: "Günlük", deger: o.gunluk, renk: G.seri1 },
                { anahtar: "haftalik", ad: "Haftalık", deger: o.haftalik, renk: G.seri2 },
              ]} />
              <Olcer ad="Son dakika haberleri açık" n={o.sonDakika} toplam={o.aktif} />
            </div>
          )}
        </Bolum>
      </Izgara>

      <Izgara>
        <Bolum baslik="Şehirler" sag={tablo.dugme("sehir")}
          alt={sehir ? `En çok ${sehir.ad} · ${sayi(v.sehirSayisi)} şehir${v.tumTurkiye ? ` · ${sayi(v.tumTurkiye)} abone tüm Türkiye` : ""}` : `${sayi(v.tumTurkiye)} abone tüm Türkiye`}>
          {tablo.acik("sehir") ? (
            <Tablo basliklar={["Şehir", "Abone"]} satirlar={[...v.sehirler.map((s) => [s.ad, sayi(s.n)]), ...(v.tumTurkiye ? [["Tüm Türkiye", sayi(v.tumTurkiye)]] : [])]} />
          ) : <SiraliCubuklar satirlar={v.sehirler} bos="Şehir seçen abone yok; aboneler bütün Türkiye’nin haberlerini alıyor." />}
        </Bolum>
        <Bolum baslik="Kategoriler" sag={tablo.dugme("kategori")} alt={`${sayi(v.tumKategoriler)} abone bütün kategorileri alıyor`}>
          {tablo.acik("kategori") ? (
            <Tablo basliklar={["Kategori", "Abone"]} satirlar={[...v.kategoriler.map((k) => [k.ad, sayi(k.n)]), ...(v.tumKategoriler ? [["Bütün kategoriler", sayi(v.tumKategoriler)]] : [])]} />
          ) : <SiraliCubuklar satirlar={v.kategoriler.map((k) => ({ ad: k.ad, n: k.n, isaret: k.renk }))} bos="Kategori seçen abone yok." />}
        </Bolum>
      </Izgara>

      <Izgara>
        <Bolum baslik="Gönderim saati" alt="Günlük bülten alanların seçtiği saat (Türkiye saati)" sag={tablo.dugme("saat")}>
          {tablo.acik("saat") ? (
            <Tablo basliklar={["Saat", "Abone"]} satirlar={v.saatler.filter((s) => s.n > 0).map((s) => [`${String(s.saat).padStart(2, "0")}:00`, sayi(s.n)])} />
          ) : (
            <CubukGrafik renkA={G.seri1} ozet={`Gönderim saati: ${v.saatler.filter((s) => s.n > 0).length} farklı saat`}
              gunler={v.saatler.map((s) => ({ anahtar: String(s.saat), etiket: `${String(s.saat).padStart(2, "0")}:00`, a: s.n, ipucu: `${String(s.saat).padStart(2, "0")}:00 · ${sayi(s.n)} abone` }))} />
          )}
        </Bolum>
        <Bolum baslik="Nereden abone oldu" sag={tablo.dugme("kaynak")}>
          {tablo.acik("kaynak") ? (
            <Tablo basliklar={["Kaynak", "Abone"]} satirlar={v.kaynaklar.map((k) => [k.ad, sayi(k.n)])} />
          ) : (
            <HalkaGrafik merkez={sayiKisa(o.aktif)} merkezAlt="abone" boyut={150} dilimler={[
              ...kaynaklar.map((k, i) => ({ anahtar: k.kaynak, ad: k.ad, deger: k.n, renk: KAYNAK_RENK[i] ?? RENK.kenar })),
              ...(digerKaynak ? [{ anahtar: "diger", ad: "Diğer", deger: digerKaynak, renk: RENK.kenar }] : []),
            ]} />
          )}
        </Bolum>
      </Izgara>

      <Bolum liste baslik="Gönderim">
        <ListeSatiri
          simge={<SatirSimge yol={SIMGE.gonderim} zemin={v.gonderim.acik && v.postaAcik ? "var(--kb-yumusak, #E2F6D5)" : "#FFF1D1"} renk={v.gonderim.acik && v.postaAcik ? RENK.koyu : "#6B4500"} />}
          baslik={!v.postaAcik ? "E-posta gönderimi kapalı" : v.gonderim.acik ? "Bülten gönderimi açık" : "Bülten gönderimi kapalı"}
          alt={!v.postaAcik ? "Ayarlar › E-posta kapalı; bülten kuyruğa yazılmaz."
            : v.gonderim.sonTur ? `Son tur ${new Date(v.gonderim.sonTur).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${sayi(v.gonderim.sonTurAdet)} e-posta`
            : "Henüz tur çalışmadı"}
          sag={<SatirSimge yol={SIMGE.ayar} boyut={36} />}
          tikla={() => api.go("subscriptionSettings")} etiket="Abonelik ayarları" />
      </Bolum>
    </div>
  );
}
