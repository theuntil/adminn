"use client";
/**
 * Yerleşik servis sayfası (36) — hava durumu, namaz vakitleri, deprem, tarihte bugün.
 *
 * İstatistik: servis sayfasının gerçek görüntülenmesi (admin_hizmet_istatistik; page_views, her dilin adresiyle).
 * Ayarlar: servisin sitede nasıl çalışacağı (site_settings.hizmet_ayar; lib/hizmet-ayar.ts, site aynı listeyi okur).
 * Görünüm: servisin sitede nerede görüneceği (site_settings.hizmet_gorunum; yazılmayan yer açık).
 * Değişiklikler panelin ortak kayıt çubuğuyla tek seferde kaydedilir.
 */
import React from "react";

import { apiOku, Iskelet } from "@/components/admin/bildirim/ortak";
import { AyarKarti, AyarSatiri, CipSecici, Dugme, KayitCubugu, RENK, SecenekKartlari, Segment } from "@/components/admin/ayar/kit";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { gorunumOku, HIZMET_YERLERI, hizmetAnahtari, type HizmetGorunumu } from "@/lib/hizmet-gorunum";
import {
  hizmetAyarBirlestir, hizmetAyarFarki, hizmetAyarOku, NAMAZ_YONTEMLERI, OLAY_TURLERI,
  type HizmetAyarAnahtari, type HizmetAyarlari, type OlayTuru,
} from "@/lib/hizmet-ayar";

interface Istatistik { gun: number; toplam: number; bugun: number; tekil: number; ortalama_sn: number | null; gunluk: Array<{ gun: string; adet: number }> }

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const sayi = (n: number) => n.toLocaleString("tr-TR");
const sure = (sn: number | null) => (sn === null ? "—" : sn < 60 ? `${sn} sn` : `${Math.floor(sn / 60)} dk ${sn % 60} sn`);

function istatistikOku(x: unknown): Istatistik | null {
  const o = (x ?? null) as Record<string, unknown> | null;
  if (!o || typeof o.toplam !== "number") return null;
  return {
    gun: Number(o.gun) || 7, toplam: Number(o.toplam) || 0, bugun: Number(o.bugun) || 0, tekil: Number(o.tekil) || 0,
    ortalama_sn: typeof o.ortalama_sn === "number" ? o.ortalama_sn : null,
    gunluk: (Array.isArray(o.gunluk) ? o.gunluk : []).map((g) => {
      const r = (g ?? {}) as Record<string, unknown>;
      return { gun: String(r.gun ?? ""), adet: Number(r.adet) || 0 };
    }),
  };
}

const KUTU: ReadonlyArray<{ ad: string; ic: string; tint: string }> = [
  { ad: "Son 7 gün", ic: "M4 6h16M4 12h16M4 18h10", tint: "#E6F0FF" },
  { ad: "Bugün", ic: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", tint: "var(--kb-yumusak, #E2F6D5)" },
  { ad: "Tekil ziyaretçi", ic: "M16 19v-1a4 4 0 0 0-8 0v1M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", tint: "#FFF1D1" },
  { ad: "Ortalama süre", ic: "M5 12.5l4.5 4.5L19 7", tint: "var(--kb-notr, #EDF0EA)" },
];

/** Panelin servis anahtarı → ayar anahtarı (dört yerleşik servis) */
function ayarAnahtari(k: string): HizmetAyarAnahtari | null {
  return k === "weather" || k === "prayer" || k === "quake" || k === "onthisday" ? k : null;
}

/** Servisin ayar satırları; `degis` taslağı günceller */
function AyarSatirlari<K extends HizmetAyarAnahtari>({ anahtar, deger, degis }: {
  anahtar: K; deger: HizmetAyarlari[K]; degis: (v: HizmetAyarlari[K]) => void;
}) {
  if (anahtar === "weather") {
    const d = deger as HizmetAyarlari["weather"];
    const yaz = (v: HizmetAyarlari["weather"]) => degis(v as HizmetAyarlari[K]);
    return (
      <>
        <AyarSatiri baslik="Günlük tahmin"
          denetim={<Segment etiket="Günlük tahmin" deger={String(d.gun) as "3" | "5" | "7"}
            secenekler={[["3", "3 gün"], ["5", "5 gün"], ["7", "7 gün"]]} degis={(v) => yaz({ ...d, gun: Number(v) as 3 | 5 | 7 })} />} />
        <AyarSatiri baslik="Saatlik tahmin"
          denetim={<Dugme acik={d.saatlik} etiket="Saatlik tahmin" degis={(v) => yaz({ ...d, saatlik: v })} />} />
      </>
    );
  }
  if (anahtar === "prayer") {
    const d = deger as HizmetAyarlari["prayer"];
    const yaz = (v: HizmetAyarlari["prayer"]) => degis(v as HizmetAyarlari[K]);
    return (
      <>
        <AyarSatiri baslik="Hesaplama yöntemi"
          alt={<SecenekKartlari etiket="Hesaplama yöntemi" enDar={200} deger={String(d.yontem)}
            secenekler={NAMAZ_YONTEMLERI.map((y) => ({ deger: String(y.deger), etiket: y.ad }))}
            degis={(v) => yaz({ ...d, yontem: Number(v) as HizmetAyarlari["prayer"]["yontem"] })} />} />
        <AyarSatiri baslik="İkindi vakti"
          denetim={<Segment etiket="İkindi vakti" deger={d.ikindi} secenekler={[["standart", "Standart"], ["hanefi", "Hanefi"]]}
            degis={(v) => yaz({ ...d, ikindi: v })} />} />
        {/* 51: ramazan modu — sitede ana sayfadaki şeridin başında iftara / sahura kalan süre */}
        <AyarSatiri baslik="Ramazan modu" bilgi="Açıkken ana sayfadaki üst şeridin başında iftara kalan süre görünür; iftardan sonra sahura kalan süre."
          denetim={<Dugme acik={d.ramazan} etiket="Ramazan modu" degis={(v) => yaz({ ...d, ramazan: v })} />} />
      </>
    );
  }
  if (anahtar === "quake") {
    const d = deger as HizmetAyarlari["quake"];
    const yaz = (v: HizmetAyarlari["quake"]) => degis(v as HizmetAyarlari[K]);
    return (
      <>
        <AyarSatiri baslik="En küçük büyüklük"
          denetim={<Segment etiket="En küçük büyüklük" deger={String(d.min) as "1" | "2" | "3" | "4"}
            secenekler={[["1", "1+"], ["2", "2+"], ["3", "3+"], ["4", "4+"]]} degis={(v) => yaz({ ...d, min: Number(v) as 1 | 2 | 3 | 4 })} />} />
        <AyarSatiri baslik="Dönem"
          denetim={<Segment etiket="Dönem" deger={String(d.gun) as "1" | "3" | "7"}
            secenekler={[["1", "24 saat"], ["3", "3 gün"], ["7", "7 gün"]]} degis={(v) => yaz({ ...d, gun: Number(v) as 1 | 3 | 7 })} />} />
      </>
    );
  }
  const d = deger as HizmetAyarlari["onthisday"];
  const yaz = (v: HizmetAyarlari["onthisday"]) => degis(v as HizmetAyarlari[K]);
  return (
    <>
      <AyarSatiri baslik="İçerik"
        alt={<CipSecici etiket="İçerik" secenekler={OLAY_TURLERI} secili={d.turler}
          degis={(v) => { if (v.length) yaz({ ...d, turler: v as OlayTuru[] }); }} />} />
      <AyarSatiri baslik="Ana sayfa kutusu"
        denetim={<Segment etiket="Ana sayfa kutusu" deger={String(d.adet) as "3" | "5"}
          secenekler={[["3", "3 kayıt"], ["5", "5 kayıt"]]} degis={(v) => yaz({ ...d, adet: Number(v) as 3 | 5 })} />} />
    </>
  );
}

export default function YerlesikServis(props: { api?: unknown; anahtar?: unknown }) {
  const api = apiOku(props.api);
  const panelAnahtari = typeof props.anahtar === "string" ? props.anahtar : null;
  const anahtar = panelAnahtari ? hizmetAnahtari(panelAnahtari) : null;
  const ayarKey = panelAnahtari ? ayarAnahtari(panelAnahtari) : null;
  const [ist, setIst] = React.useState<Istatistik | null | undefined>(undefined);
  const [kayitli, setKayitli] = React.useState<HizmetGorunumu | null>(null);
  const [kayitliAyar, setKayitliAyar] = React.useState<unknown>(undefined);
  const [taslak, setTaslak] = React.useState<Record<string, boolean>>({});
  const [ayarTaslak, setAyarTaslak] = React.useState<HizmetAyarlari[HizmetAyarAnahtari] | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [sunucuHatasi, setSunucuHatasi] = React.useState<string | null>(null);

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb || !anahtar) return;
    const [i, s] = await Promise.all([
      sb.rpc("admin_hizmet_istatistik", { p_hizmet: anahtar, p_gun: 7 }),
      sb.from("site_settings").select("hizmet_gorunum, hizmet_ayar").maybeSingle(),
    ]);
    setIst(i.error ? null : istatistikOku(i.data));
    const satir = s.error ? null : (s.data as { hizmet_gorunum?: unknown; hizmet_ayar?: unknown } | null);
    setKayitli(gorunumOku(satir?.hizmet_gorunum));
    setKayitliAyar(s.error ? null : (satir?.hizmet_ayar ?? null));
  }, [api, anahtar]);
  React.useEffect(() => { void oku().catch(() => setIst(null)); }, [oku]);

  if (!api || !anahtar) return null;
  const yerler = HIZMET_YERLERI[anahtar] ?? [];
  const acikMi = (yer: string) => (yer in taslak ? taslak[yer]! : kayitli?.[anahtar]?.[yer] !== false);
  const ayarHazir = kayitliAyar !== undefined;
  const ayarDeger = ayarKey ? (ayarTaslak ?? hizmetAyarOku(kayitliAyar)[ayarKey]) : null;
  const ayarFark = ayarKey && ayarTaslak ? hizmetAyarFarki(kayitliAyar, ayarKey, ayarTaslak) : 0;
  const degisen = Object.keys(taslak).filter((y) => taslak[y] !== (kayitli?.[anahtar]?.[y] !== false)).length + ayarFark;

  const kaydet = async (): Promise<boolean> => {
    const sb = api.sb();
    if (!sb || !kayitli) return false;
    setMesgul(true);
    setSunucuHatasi(null);
    try {
      const yama: Record<string, unknown> = {};
      if (Object.keys(taslak).length) yama.hizmet_gorunum = { ...kayitli, [anahtar]: { ...(kayitli[anahtar] ?? {}), ...taslak } };
      if (ayarKey && ayarTaslak && ayarFark) yama.hizmet_ayar = hizmetAyarBirlestir(kayitliAyar, ayarKey, ayarTaslak);
      if (Object.keys(yama).length) {
        const { error } = await sb.rpc("admin_update_settings", { p_patch: yama });
        if (error) throw error;
      }
      if (yama.hizmet_gorunum) setKayitli(yama.hizmet_gorunum as HizmetGorunumu);
      if (yama.hizmet_ayar) setKayitliAyar(yama.hizmet_ayar);
      setTaslak({});
      setAyarTaslak(null);
      api.toast("success", "Kaydedildi");
      return true;
    } catch (e) {
      setSunucuHatasi(hata(e));
      return false;
    } finally {
      setMesgul(false);
    }
  };

  const enCok = Math.max(1, ...(ist?.gunluk ?? []).map((g) => g.adet));
  const degerler = ist ? [sayi(ist.toplam), sayi(ist.bugun), sayi(ist.tekil), sure(ist.ortalama_sn)] : [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {ayarKey && ayarDeger ? (
        <AyarKarti simge="diger" baslik="Ayarlar">
          {ayarHazir ? (
            <AyarSatirlari anahtar={ayarKey} deger={ayarDeger} degis={(v) => setAyarTaslak(v)} />
          ) : <div style={{ padding: "8px 0 16px" }}><Iskelet satir={2} /></div>}
        </AyarKarti>
      ) : null}

      {yerler.length ? (
        <AyarKarti simge="yayin" baslik="Sitede görünüm">
          {yerler.map((y) => (
            <AyarSatiri key={y.yer} baslik={y.ad}
              denetim={<Dugme acik={acikMi(y.yer)} etiket={y.ad} degis={(v) => setTaslak((t) => ({ ...t, [y.yer]: v }))} />} />
          ))}
        </AyarKarti>
      ) : null}

      {ist === undefined ? <Iskelet satir={3} /> : ist === null ? (
        <div role="status" style={{ padding: "12px 16px", borderRadius: 16, background: RENK.kul, color: RENK.gri, fontSize: 14 }}>İstatistik okunamadı.</div>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
            {KUTU.map((k, i) => (
              <div key={k.ad} style={{ background: "#fff", border: `1px solid ${RENK.cizgi}`, borderRadius: 20, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span aria-hidden="true" style={{ width: 32, height: 32, borderRadius: 999, background: k.tint, color: RENK.koyu, display: "grid", placeItems: "center" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={k.ic} /></svg>
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: RENK.gri }}>{k.ad}</span>
                </span>
                <span style={{ fontSize: 26, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{degerler[i]}</span>
              </div>
            ))}
          </div>
          <section aria-label="Son 7 gün" style={{ background: "#fff", border: `1px solid ${RENK.cizgi}`, borderRadius: 24, padding: 20 }}>
            <div role="img" aria-label={`Günlük görüntülenme: ${ist.gunluk.map((g) => `${g.gun} ${g.adet}`).join(", ")}`}
              style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120 }}>
              {ist.gunluk.map((g) => (
                <span key={g.gun} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%", justifyContent: "flex-end" }}>
                  <span style={{ fontSize: 11, color: RENK.soluk, fontVariantNumeric: "tabular-nums" }}>{g.adet ? sayi(g.adet) : ""}</span>
                  <span style={{ width: "100%", maxWidth: 44, height: `${Math.max(4, Math.round((g.adet / enCok) * 84))}px`, borderRadius: 8, background: g.adet ? RENK.acik : RENK.kul, transition: "height .4s cubic-bezier(.3,1,.5,1)" }} />
                  <span style={{ fontSize: 11, color: RENK.soluk }}>{new Date(`${g.gun}T12:00:00`).toLocaleDateString("tr-TR", { weekday: "short" })}</span>
                </span>
              ))}
            </div>
          </section>
        </>
      )}

      <KayitCubugu sayi={degisen} mesgul={mesgul} kaydet={kaydet}
        vazgec={() => { setTaslak({}); setAyarTaslak(null); setSunucuHatasi(null); }} hata={sunucuHatasi} />
    </div>
  );
}
