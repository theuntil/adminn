"use client";
/**
 * Piyasa gösterimi — sitede hangi değerlerin hangi sırayla görüneceği (şerit, ana sayfa kartı, piyasalar sayfası).
 *
 * 36: MarketCore bağlıysa seçilebilecekler MarketCore'un KENDİ listesinden (piyasa_anlik 'katalog': varlık sınıfları
 * ve semboller); sabit kod listesi yalnız katalog yokken (başka sağlayıcı) kullanılır. Yönetici sitede görünecek
 * sınıfları seçer (site_settings.piyasa_siniflari). Değişiklikler panelin ortak kayıt çubuğuyla kaydedilir; seçim
 * listeleri sabit yükseklikte kayar, ekleyip çıkarınca sayfa zıplamaz.
 *
 * Yer: Servisler › Piyasalar ve sağlayıcı sihirbazının "Sitede ne görünsün?" adımı (kip "sihirbaz": her değişiklik
 * hemen kaydedilir). Kayıt: admin_update_settings (ayar.yonet).
 *
 * 64: 24 değer sınırı kalktı (tavan 500); kategoride "Tümünü seç". Sıra: kategoriler → değerler → seçilenler → şerit;
 *     sihirbazda yalnız değerler (seçim) — gerisi Servisler › Piyasalar'da.
 * Şeritte ilk SERIT_EN_FAZLA değer akar (sitede aynı sınır), Piyasalar sayfası hepsini gösterir.
 */
import React from "react";

import { apiOku, Iskelet } from "@/components/admin/bildirim/ortak";
import { AyarKarti, AyarSatiri, Dugme, KayitCubugu, RENK, SecenekKartlari } from "@/components/admin/ayar/kit";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import {
  degerYazisi, gorunenSiniflar, guncelDeger, katalog, mcKatalogOku, mcTeklifOku, piyasaVerisiOku, sembolCoz, sembolHatasi, sembolKimligi, sembolleriOku,
  EN_FAZLA_SEMBOL, SERIT_EN_FAZLA, SERIT_HIZLARI, SERIT_SINIR, TUR_ADI, type AnlikSatir, type KatalogOgesi, type McKatalog, type McSembol, type PiyasaTuru, type PiyasaVerisi, type TickerSembolu,
} from "@/lib/piyasa-gosterim";

interface Gosterim { ticker_enabled: boolean; ticker_speed_sec: number; ticker_symbols: TickerSembolu[]; piyasa_siniflari: string[] | null }

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const ayni = (a: Gosterim, b: Gosterim) => a.ticker_enabled === b.ticker_enabled && a.ticker_speed_sec === b.ticker_speed_sec
  && JSON.stringify(a.ticker_symbols) === JSON.stringify(b.ticker_symbols) && JSON.stringify(a.piyasa_siniflari) === JSON.stringify(b.piyasa_siniflari);
const LISTE_YUKSEKLIGI = 520;
const TURLER: ReadonlyArray<readonly [PiyasaTuru, string]> = [["doviz", "Döviz"], ["parite", "Pariteler"], ["maden", "Altın"], ["kripto", "Kripto"]];

function Degisim({ pct }: { pct: number }) {
  const art = pct > 0.0001, az = pct < -0.0001;
  return (
    <span style={{ fontSize: 12, fontWeight: 700, color: art ? "var(--kb-basari, #2F7D12)" : az ? RENK.kirmizi : RENK.soluk, whiteSpace: "nowrap" }}>
      {art ? "▲" : az ? "▼" : "•"} %{Math.abs(pct).toLocaleString("tr-TR", { maximumFractionDigits: 2, minimumFractionDigits: 2 })}
    </span>
  );
}

export default function PiyasaGosterimi(props: { api?: unknown; db?: unknown; kip?: unknown }) {
  const api = apiOku(props.api);
  const sihirbaz = props.kip === "sihirbaz";
  const [kayitli, setKayitli] = React.useState<Gosterim | null | undefined>(undefined);
  const [t, setT] = React.useState<Gosterim | null>(null);
  const [veri, setVeri] = React.useState<PiyasaVerisi | null>(null);
  const [mcK, setMcK] = React.useState<McKatalog | null>(null);
  const [mcT, setMcT] = React.useState<Map<string, { deger: number; pct: number }>>(() => new Map());
  const [sekme, setSekme] = React.useState<PiyasaTuru>("doviz");
  const [mcSekme, setMcSekme] = React.useState<string>("");
  const [ara, setAra] = React.useState("");
  const [mesgul, setMesgul] = React.useState(false);
  const [sunucuHatasi, setSunucuHatasi] = React.useState<string | null>(null);
  const [durum, setDurum] = React.useState<"" | "kaydediliyor" | "kaydedildi">("");
  const zamanlayici = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  /* sihirbazda bekleyen kayıt: adım kapanırsa (Devam) beklemeden yazılır */
  const bekleyen = React.useRef<Gosterim | null>(null);
  const yazici = React.useRef<((g: Gosterim) => Promise<boolean>) | null>(null);

  React.useEffect(() => {
    const sb = api?.sb();
    if (!sb) return;
    let iptal = false;
    void Promise.all([
      sb.from("site_settings").select("ticker_enabled,ticker_speed_sec,ticker_symbols,piyasa_siniflari").maybeSingle(),
      sb.from("piyasa_anlik").select("tur,veri").in("tur", ["kurlar", "madenler", "kripto", "katalog", "teklif"]),
    ]).then(([s, p]) => {
      if (iptal) return;
      if (s.error || !s.data) { setKayitli(null); return; }
      const d = s.data as { ticker_enabled?: unknown; ticker_speed_sec?: unknown; ticker_symbols?: unknown; piyasa_siniflari?: unknown };
      const g: Gosterim = {
        ticker_enabled: d.ticker_enabled !== false, ticker_speed_sec: Number(d.ticker_speed_sec) || 50, ticker_symbols: sembolleriOku(d.ticker_symbols),
        piyasa_siniflari: Array.isArray(d.piyasa_siniflari) ? d.piyasa_siniflari.filter((x): x is string => typeof x === "string") : null,
      };
      setKayitli(g);
      setT(g);
      const satirlar = (p.error ? [] : (p.data ?? [])) as AnlikSatir[];
      setVeri(p.error ? null : piyasaVerisiOku(satirlar));
      setMcK(mcKatalogOku(satirlar));
      setMcT(mcTeklifOku(satirlar));
    }, () => { if (!iptal) setKayitli(null); });
    return () => { iptal = true; };
  }, [api]);
  React.useEffect(() => () => {
    if (zamanlayici.current) clearTimeout(zamanlayici.current);
    if (bekleyen.current && yazici.current) void yazici.current(bekleyen.current);
  }, []);

  if (!api) return null;
  if (kayitli === undefined || !t) return kayitli === null
    ? <div role="alert" style={{ padding: 16, borderRadius: 16, background: "#FBE6E7", color: "#5E1014", fontSize: 14 }}>Piyasa ayarları okunamadı. Ayar yönetme izni gerekir.</div>
    : <Iskelet satir={5} />;

  const yaz = async (g: Gosterim): Promise<boolean> => {
    const sb = api.sb();
    if (!sb) return false;
    const h = sembolHatasi(g.ticker_symbols)
      ?? (g.ticker_speed_sec < SERIT_SINIR[0] || g.ticker_speed_sec > SERIT_SINIR[1] || !Number.isInteger(g.ticker_speed_sec) ? `Şerit hızı ${SERIT_SINIR[0]}–${SERIT_SINIR[1]} sn olmalı` : null);
    if (h) { setSunucuHatasi(h); return false; }
    const { error } = await sb.rpc("admin_update_settings", { p_patch: {
      ticker_enabled: g.ticker_enabled, ticker_speed_sec: g.ticker_speed_sec,
      ticker_symbols: g.ticker_symbols.map((s) => ({ key: s.key, label: s.label.trim(), source: s.source, ...(s.sinif ? { sinif: s.sinif } : {}) })),
      ...(g.piyasa_siniflari ? { piyasa_siniflari: g.piyasa_siniflari } : {}),
    } });
    if (error) { setSunucuHatasi(hata(error)); return false; }
    setSunucuHatasi(null);
    setKayitli(g);
    return true;
  };
  yazici.current = yaz;
  const degistir = (g: Gosterim) => {
    setT(g);
    if (!sihirbaz) return;
    /* sihirbazda her değişiklik kaydedilir (sihirbazın Devam'ı ayrıca kaydetmez) */
    if (zamanlayici.current) clearTimeout(zamanlayici.current);
    setDurum("kaydediliyor");
    bekleyen.current = g;
    zamanlayici.current = setTimeout(() => {
      bekleyen.current = null;
      void yaz(g).then((ok) => setDurum(ok ? "kaydedildi" : ""));
    }, 600);
  };
  const kaydet = async (): Promise<boolean> => {
    setMesgul(true);
    try {
      const ok = await yaz(t);
      if (ok) api.toast("success", "Piyasa gösterimi kaydedildi", "Site birkaç dakika içinde yeni listeyi gösterir.");
      return ok;
    } finally {
      setMesgul(false);
    }
  };

  const K = katalog(veri);
  const kimlik = (s: Pick<TickerSembolu, "key" | "source">) => (s.source === "marketcore" ? `mc:${s.key.toUpperCase()}` : sembolKimligi(s.key));
  const secili = new Set(t.ticker_symbols.map(kimlik));
  const gorunurSinif = mcK ? gorunenSiniflar(mcK, t.piyasa_siniflari) : [];
  const aktifSinif = mcK ? (gorunurSinif.includes(mcSekme) ? mcSekme : gorunurSinif[0] ?? "") : "";
  const sinifAdi = (tur: string | undefined) => mcK?.siniflar.find((c) => c.tur === tur)?.ad ?? tur ?? "";
  const mcDeger = (s: TickerSembolu) => (s.source === "marketcore" ? mcT.get(s.key.toUpperCase()) ?? null : guncelDeger(s.key, veri));
  const mcEkleCikar = (o: McSembol) => {
    const k = `mc:${o.sembol}`;
    if (secili.has(k)) degistir({ ...t, ticker_symbols: t.ticker_symbols.filter((s) => kimlik(s) !== k) });
    else if (!doluMu) degistir({ ...t, ticker_symbols: [...t.ticker_symbols, { key: o.sembol, label: o.kisa.slice(0, 24), source: "marketcore", sinif: o.sinif }] });
  };
  const sinifDegis = (tur: string) => {
    if (!mcK) return;
    const simdiki = gorunenSiniflar(mcK, t.piyasa_siniflari);
    const yeni = simdiki.includes(tur) ? simdiki.filter((x) => x !== tur) : mcK.siniflar.map((c) => c.tur).filter((x) => x === tur || simdiki.includes(x));
    if (!yeni.length) return;
    degistir({ ...t, piyasa_siniflari: yeni });
  };
  const doluMu = t.ticker_symbols.length >= EN_FAZLA_SEMBOL;
  const ekleCikar = (o: KatalogOgesi) => {
    const k = sembolKimligi(o.key);
    if (secili.has(k)) degistir({ ...t, ticker_symbols: t.ticker_symbols.filter((s) => kimlik(s) !== k) });
    else if (!doluMu) degistir({ ...t, ticker_symbols: [...t.ticker_symbols, { key: o.key, label: o.etiket, source: o.source }] });
  };
  const tasi = (i: number, y: -1 | 1) => {
    const l = [...t.ticker_symbols];
    const j = i + y;
    if (j < 0 || j >= l.length) return;
    [l[i], l[j]] = [l[j]!, l[i]!];
    degistir({ ...t, ticker_symbols: l });
  };
  const hizKarti = String(t.ticker_speed_sec);
  const q = ara.trim().toLocaleLowerCase("tr");
  const gorunen = K[sekme].filter((o) => !q || `${o.kod} ${o.ad} ${o.etiket}`.toLocaleLowerCase("tr").includes(q));
  const mcGorunen = mcK ? mcK.semboller.filter((o) => o.sinif === aktifSinif
    && (!q || `${o.sembol} ${o.ad} ${o.kisa}`.toLocaleLowerCase("tr").includes(q))) : [];
  /* 64: etkin sekmedeki (aramayla daralmış) değerlerin hepsi birden seçilir ya da bırakılır */
  const gorunenSecim: Array<{ kimlik: string; ekle: TickerSembolu }> = mcK
    ? mcGorunen.map((o) => ({ kimlik: `mc:${o.sembol}`, ekle: { key: o.sembol, label: o.kisa.slice(0, 24), source: "marketcore", sinif: o.sinif } }))
    : gorunen.map((o) => ({ kimlik: sembolKimligi(o.key), ekle: { key: o.key, label: o.etiket, source: o.source } }));
  const hepsiSecili = gorunenSecim.length > 0 && gorunenSecim.every((x) => secili.has(x.kimlik));
  const tumunuSec = () => {
    if (hepsiSecili) {
      const cik = new Set(gorunenSecim.map((x) => x.kimlik));
      degistir({ ...t, ticker_symbols: t.ticker_symbols.filter((x) => !cik.has(kimlik(x))) });
      return;
    }
    const yer = Math.max(0, EN_FAZLA_SEMBOL - t.ticker_symbols.length);
    const yeni = gorunenSecim.filter((x) => !secili.has(x.kimlik)).slice(0, yer).map((x) => x.ekle);
    if (yeni.length) degistir({ ...t, ticker_symbols: [...t.ticker_symbols, ...yeni] });
  };
  const sayac = Object.fromEntries(TURLER.map(([k]) => [k, t.ticker_symbols.filter((s) => { const c = sembolCoz(s.key); return s.source !== "marketcore" && c.tur === k; }).length])) as Record<PiyasaTuru, number>;
  const mcSayac = (tur: string) => t.ticker_symbols.filter((s) => s.source === "marketcore" && s.sinif === tur).length;
  const kaydirma: React.CSSProperties = { maxHeight: LISTE_YUKSEKLIGI, overflowY: "auto", overscrollBehavior: "contain" };
  const sekmeDugmesi = (secili: boolean): React.CSSProperties => ({
    height: 36, padding: "0 14px", borderRadius: 999, border: "none", cursor: "pointer", whiteSpace: "nowrap", fontSize: 14, fontWeight: 600,
    background: secili ? RENK.koyu : "transparent", color: secili ? "#fff" : RENK.koyu, display: "inline-flex", alignItems: "center", gap: 6,
  });

  const kategoriler = mcK ? (
    <AyarKarti simge="filtre" baslik="Sitede görünen kategoriler">
      <div role="group" aria-label="Sitede görünen kategoriler" style={{ display: "flex", gap: 8, flexWrap: "wrap", padding: "4px 0 16px" }}>
        {mcK.siniflar.map((c) => {
          const acik = gorunurSinif.includes(c.tur);
          return (
            <button key={c.tur} type="button" role="switch" aria-checked={acik} aria-label={`${c.ad}: sitede göster`} onClick={() => sinifDegis(c.tur)}
              style={{ height: 40, padding: "0 16px 0 12px", borderRadius: 999, cursor: "pointer", fontSize: 14, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 8,
                border: `${acik ? 2 : 1}px solid ${acik ? RENK.koyu : RENK.cizgi}`, background: acik ? "var(--kb-acik, #F6FBF1)" : "#fff", color: RENK.yazi, fontFamily: "inherit" }}>
              <span aria-hidden="true" style={{ width: 20, height: 20, borderRadius: 999, display: "grid", placeItems: "center", fontSize: 11, fontWeight: 800,
                background: acik ? RENK.koyu : RENK.kul, color: acik ? RENK.acik : "transparent" }}>✓</span>
              {c.ad}
              <span style={{ fontSize: 12, color: RENK.soluk, fontWeight: 600 }}>{c.adet.toLocaleString("tr-TR")}</span>
            </button>
          );
        })}
      </div>
    </AyarKarti>
  ) : null;

  const liste = (
    <AyarKarti simge="piyasa" baslik="Seçilenler"
      sag={<span style={{ height: 28, padding: "0 12px", borderRadius: 999, background: RENK.kul, fontSize: 13, fontWeight: 700, display: "inline-flex", alignItems: "center", fontVariantNumeric: "tabular-nums" }}>{t.ticker_symbols.length.toLocaleString("tr-TR")} seçili</span>}>
      {!t.ticker_symbols.length ? (
        <div style={{ padding: "18px 0 14px", borderTop: `1px solid ${RENK.cizgi}`, fontSize: 14, color: RENK.soluk, lineHeight: 1.5 }}>Henüz değer seçilmedi.</div>
      ) : (
        <ol aria-label="Gösterilen değerler" style={{ listStyle: "none", margin: 0, padding: 0, ...kaydirma }}>
          {t.ticker_symbols.map((s, i) => {
            const mc = s.source === "marketcore";
            const c = sembolCoz(s.key);
            const yok = !mc && c.tur === "yok";
            const d = mcDeger(s);
            return (
              <li key={`${s.source}:${s.key}`} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderTop: `1px solid ${RENK.cizgi}`, flexWrap: "wrap" }}>
                <span style={{ width: 24, fontSize: 13, fontWeight: 700, color: RENK.soluk, textAlign: "center", flex: "none" }}>{i + 1}</span>
                <span style={{ flex: "1 1 160px", minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                  <input aria-label={`${s.key} adı`} value={s.label} maxLength={24} spellCheck={false}
                    onChange={(e) => degistir({ ...t, ticker_symbols: t.ticker_symbols.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })}
                    style={{ height: 38, padding: "0 10px", borderRadius: 10, border: `1px solid ${s.label.trim() ? RENK.kenar : RENK.kirmizi}`, fontSize: 15, fontWeight: 600, color: RENK.yazi, outline: "none", fontFamily: "inherit", maxWidth: 220 }} />
                  <span style={{ fontSize: 12, color: yok ? RENK.sari : RENK.soluk }}>
                    {yok ? `${s.key} · bu kaynakta yok, sitede görünmez` : mc ? `${sinifAdi(s.sinif)} · ${s.key}` : `${TUR_ADI[c.tur as PiyasaTuru] ?? ""} · ${s.key}`}
                  </span>
                </span>
                <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2, minWidth: 84 }}>
                  {d ? <><b style={{ fontSize: 15, fontVariantNumeric: "tabular-nums" }}>{degerYazisi(d.deger)}</b><Degisim pct={d.pct} /></> : <span style={{ fontSize: 13, color: RENK.soluk }}>—</span>}
                </span>
                <span style={{ display: "inline-flex", gap: 4, flex: "none" }}>
                  {([["↑", -1, "yukarı"], ["↓", 1, "aşağı"]] as const).map(([ok, y, ad]) => (
                    <button key={ad} type="button" aria-label={`${s.label || s.key} ${ad}`} disabled={(y === -1 && i === 0) || (y === 1 && i === t.ticker_symbols.length - 1)} onClick={() => tasi(i, y)}
                      style={{ width: 34, height: 34, borderRadius: 999, border: "none", background: RENK.kul, color: RENK.koyu, fontSize: 15, cursor: "pointer", opacity: (y === -1 && i === 0) || (y === 1 && i === t.ticker_symbols.length - 1) ? 0.35 : 1 }}>{ok}</button>
                  ))}
                  <button type="button" aria-label={`${s.label || s.key} kaldır`} onClick={() => degistir({ ...t, ticker_symbols: t.ticker_symbols.filter((_, j) => j !== i) })}
                    style={{ width: 34, height: 34, borderRadius: 999, border: "none", background: "#FBE6E7", color: "#A11F26", fontSize: 16, cursor: "pointer" }}>×</button>
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </AyarKarti>
  );

  const secimKarti = (sec: boolean, kapali: boolean, baslik: string, alt: string, deger: { deger: number; pct: number } | null, logo: string | null, tikla: () => void, anahtar: string) => (
    <button key={anahtar} type="button" aria-pressed={sec} disabled={kapali} onClick={tikla} title={alt}
      style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 3, padding: "10px 12px", minHeight: 74, borderRadius: 16,
        border: `${sec ? 2 : 1}px solid ${sec ? RENK.koyu : RENK.cizgi}`, margin: sec ? 0 : 1, background: sec ? "var(--kb-acik, #F6FBF1)" : "#fff", cursor: kapali ? "not-allowed" : "pointer",
        opacity: kapali ? 0.5 : 1, textAlign: "left", fontFamily: "inherit", color: RENK.yazi }}>
      <span style={{ display: "flex", alignItems: "center", gap: 6, maxWidth: "100%" }}>
        {logo ? <img src={logo} alt="" width={18} height={18} loading="lazy" referrerPolicy="no-referrer" style={{ borderRadius: 999, flex: "none" }} /> : null}
        <span style={{ fontSize: 15, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{baslik}</span>
      </span>
      <span style={{ fontSize: 12, color: RENK.soluk, lineHeight: 1.3, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{alt}</span>
      {deger ? <span style={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{degerYazisi(deger.deger)}</span> : null}
      {sec ? (
        <span aria-hidden="true" style={{ position: "absolute", top: 8, right: 8, width: 22, height: 22, borderRadius: 999, background: RENK.koyu, color: RENK.acik, display: "grid", placeItems: "center", fontSize: 12, fontWeight: 800 }}>✓</span>
      ) : null}
    </button>
  );

  const ekle = (
    <AyarKarti simge="diger" baslik="Değerler"
      sag={<button type="button" onClick={tumunuSec} disabled={!gorunenSecim.length || (!hepsiSecili && doluMu)}
        style={{ height: 34, padding: "0 14px", borderRadius: 999, border: "none", background: hepsiSecili ? RENK.kul : RENK.koyu, color: hepsiSecili ? RENK.koyu : "#fff",
          fontSize: 13, fontWeight: 700, cursor: !gorunenSecim.length || (!hepsiSecili && doluMu) ? "default" : "pointer", opacity: !gorunenSecim.length || (!hepsiSecili && doluMu) ? 0.5 : 1, fontFamily: "inherit", whiteSpace: "nowrap" }}>
        {hepsiSecili ? "Seçimi kaldır" : "Tümünü seç"}</button>}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", padding: "4px 0 12px" }}>
        <div role="tablist" aria-label="Kategori" style={{ display: "flex", gap: 4, padding: 4, borderRadius: 999, background: RENK.kul, overflowX: "auto", maxWidth: "100%" }}>
          {mcK
            ? gorunurSinif.map((tur) => (
              <button key={tur} type="button" role="tab" aria-selected={aktifSinif === tur} onClick={() => setMcSekme(tur)} style={sekmeDugmesi(aktifSinif === tur)}>
                {sinifAdi(tur)}{mcSayac(tur) ? <span style={{ fontSize: 12, opacity: 0.8 }}>{mcSayac(tur)}</span> : null}
              </button>
            ))
            : TURLER.map(([k, ad]) => (
              <button key={k} type="button" role="tab" aria-selected={sekme === k} onClick={() => setSekme(k)} style={sekmeDugmesi(sekme === k)}>
                {ad}{sayac[k] ? <span style={{ fontSize: 12, opacity: 0.8 }}>{sayac[k]}</span> : null}
              </button>
            ))}
        </div>
        <input aria-label="Ara" value={ara} onChange={(e) => setAra(e.target.value)} placeholder="Ara: kod ya da ad" spellCheck={false}
          style={{ flex: "1 1 160px", minWidth: 0, height: 40, padding: "0 14px", borderRadius: 999, border: `1px solid ${RENK.kenar}`, fontSize: 14, outline: "none", fontFamily: "inherit" }} />
      </div>
      {/* 64: tavan dolunca seçenekler soluk; nedeni tek satır */}
      {doluMu ? <p role="status" style={{ margin: "0 0 12px", fontSize: 13, color: RENK.soluk }}>En çok {EN_FAZLA_SEMBOL.toLocaleString("tr-TR")} değer seçilebilir; yenisi için birini kaldır.</p> : null}
      <div role="group" aria-label="Seçenekler" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 150px), 1fr))", gap: 8, paddingBottom: 14, alignContent: "start", ...kaydirma, height: LISTE_YUKSEKLIGI }}>
        {mcK
          ? mcGorunen.slice(0, 240).map((o) => {
            const sec = secili.has(`mc:${o.sembol}`);
            return secimKarti(sec, !sec && doluMu, o.kisa, o.ad, mcT.get(o.sembol) ?? null, o.logo, () => mcEkleCikar(o), o.sembol);
          })
          : gorunen.map((o) => {
            const sec = secili.has(sembolKimligi(o.key));
            return secimKarti(sec, !sec && doluMu, o.tur === "parite" || o.tur === "maden" ? o.etiket : o.kod, o.ad, guncelDeger(o.key, veri), null, () => ekleCikar(o), o.key);
          })}
        {(mcK ? !mcGorunen.length : !gorunen.length) ? <span style={{ gridColumn: "1 / -1", padding: 12, fontSize: 14, color: RENK.soluk }}>Eşleşen yok.</span> : null}
        {mcK && mcGorunen.length > 240 ? <span style={{ gridColumn: "1 / -1", padding: 12, fontSize: 13, color: RENK.soluk }}>{(mcGorunen.length - 240).toLocaleString("tr-TR")} değer daha var; aramayla daralt.</span> : null}
      </div>
    </AyarKarti>
  );

  const onizleme = (
    <div aria-label="Şerit önizlemesi" style={{ display: "flex", alignItems: "center", gap: 18, height: 44, padding: "0 16px", borderRadius: 14, background: "#0E0F0C", color: "#fff", overflow: "hidden", whiteSpace: "nowrap",
      opacity: t.ticker_enabled ? 1 : 0.45, maskImage: "linear-gradient(90deg,#000 85%,transparent)", WebkitMaskImage: "linear-gradient(90deg,#000 85%,transparent)" }}>
      {t.ticker_symbols.filter((s) => s.source === "marketcore" || sembolCoz(s.key).tur !== "yok").slice(0, SERIT_EN_FAZLA).map((s) => {
        const d = mcDeger(s);
        return (
          <span key={`${s.source}:${s.key}`} style={{ display: "inline-flex", alignItems: "baseline", gap: 6, fontSize: 13 }}>
            <span style={{ opacity: 0.75 }}>{s.label}</span>
            <b style={{ fontVariantNumeric: "tabular-nums" }}>{d ? degerYazisi(d.deger) : "—"}</b>
            {d ? <span style={{ fontSize: 11, color: d.pct > 0.0001 ? "#9FE870" : d.pct < -0.0001 ? "#FF8A8F" : "#B8BBB5" }}>{d.pct > 0.0001 ? "▲" : d.pct < -0.0001 ? "▼" : "•"}</span> : null}
          </span>
        );
      })}
      {!t.ticker_symbols.length ? <span style={{ fontSize: 13, opacity: 0.6 }}>Şerit boş</span> : null}
    </div>
  );

  const hizlar = [...SERIT_HIZLARI.map((x) => ({ deger: String(x.sn), etiket: x.ad, alt: `${x.sn} sn`, ...(x.sn === 50 ? { rozet: "Önerilen" } : {}) })),
    ...(SERIT_HIZLARI.some((x) => x.sn === t.ticker_speed_sec) ? [] : [{ deger: String(t.ticker_speed_sec), etiket: "Şu anki", alt: `${t.ticker_speed_sec} sn` }])];
  const serit = (
    <AyarKarti simge="serit" baslik="Kayan şerit">
      <AyarSatiri baslik="Şeridi göster" denetim={<Dugme acik={t.ticker_enabled} etiket="Şeridi göster" degis={(v) => degistir({ ...t, ticker_enabled: v })} />} />
      <AyarSatiri baslik="Hız" kapali={!t.ticker_enabled} alt={
        <SecenekKartlari etiket="Şerit hızı" deger={hizKarti} enDar={110}
          degis={(v) => { const n = Number(v); if (n >= SERIT_SINIR[0] && n <= SERIT_SINIR[1]) degistir({ ...t, ticker_speed_sec: n }); }}
          secenekler={hizlar} />
      } />
      <div style={{ padding: "4px 0 14px", display: "flex", flexDirection: "column", gap: 8 }}>
        {onizleme}
        {t.ticker_symbols.length > SERIT_EN_FAZLA ? (
          <span style={{ fontSize: 13, color: RENK.soluk }}>Şeritte ilk {SERIT_EN_FAZLA} değer akar; hepsi Piyasalar sayfasında.</span>
        ) : null}
      </div>
    </AyarKarti>
  );

  const degisen = ayni(t, kayitli ?? t) ? 0
    : (t.ticker_enabled !== kayitli?.ticker_enabled ? 1 : 0) + (t.ticker_speed_sec !== kayitli?.ticker_speed_sec ? 1 : 0)
      + (JSON.stringify(t.ticker_symbols) !== JSON.stringify(kayitli?.ticker_symbols) ? 1 : 0)
      + (JSON.stringify(t.piyasa_siniflari) !== JSON.stringify(kayitli?.piyasa_siniflari) ? 1 : 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, width: "100%" }}>
      {sihirbaz ? (
        <div aria-live="polite" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 20, fontSize: 13, color: sunucuHatasi ? RENK.kirmizi : RENK.soluk }}>
          {sunucuHatasi ? sunucuHatasi : durum === "kaydediliyor" ? "Kaydediliyor…" : durum === "kaydedildi" ? "✓ Kaydedildi" : `${t.ticker_symbols.length} değer seçili`}
        </div>
      ) : null}
      {/* 64: sihirbazda yalnız değer seçimi (kategori sekmeleri, arama, Tümünü seç) ve seçili sayısı — sıra, adlar,
          sitede görünen kategoriler ve şerit Servisler › Piyasalar'da (aynı bileşen, aynı kayıt) */}
      {sihirbaz ? ekle : (
        <>
          {kategoriler}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: 14, alignItems: "start" }}>
            {ekle}
            {liste}
          </div>
          {serit}
        </>
      )}
      {sihirbaz ? null : (
        <KayitCubugu sayi={degisen} mesgul={mesgul} kaydet={kaydet} vazgec={() => { setT(kayitli ?? t); setSunucuHatasi(null); }} hata={sunucuHatasi} />
      )}
    </div>
  );
}
