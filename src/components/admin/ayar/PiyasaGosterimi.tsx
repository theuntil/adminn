"use client";
/**
 * Piyasa gösterimi (31) — sitede hangi kurlar, pariteler, altın ve kripto değerlerinin hangi sırayla görüneceği.
 *
 * Yer: Servisler › Piyasalar (Genel sekmesi) ve sağlayıcı ekleme sihirbazının "Sitede ne görünsün?" adımı (kip
 * "sihirbaz": her değişiklik hemen kaydedilir). Liste kayan şeridi, ana sayfadaki piyasa kartını ve kategori
 * şeridini besler (site_settings.ticker_symbols); şerit açık/kapalı ve hızı da burada.
 *
 * Seçenekler ve değerler sağlayıcının son verisinden (piyasa_anlik); veri yokken yaygın kodlar seçilebilir, değer
 * gösterilmez. Kayıt: admin_update_settings (ayar.yonet).
 */
import React from "react";

import { apiOku, Iskelet } from "@/components/admin/bildirim/ortak";
import { AyarKarti, AyarSatiri, Dugme, KayitCubugu, RENK, SayiGirdisi, SecenekKartlari } from "@/components/admin/ayar/kit";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import {
  degerYazisi, guncelDeger, katalog, piyasaVerisiOku, sembolCoz, sembolHatasi, sembolKimligi, sembolleriOku, veriVarMi,
  EN_FAZLA_SEMBOL, SERIT_HIZLARI, SERIT_SINIR, TUR_ADI, type AnlikSatir, type KatalogOgesi, type PiyasaTuru, type PiyasaVerisi, type TickerSembolu,
} from "@/lib/piyasa-gosterim";

interface Gosterim { ticker_enabled: boolean; ticker_speed_sec: number; ticker_symbols: TickerSembolu[] }

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const ayni = (a: Gosterim, b: Gosterim) => a.ticker_enabled === b.ticker_enabled && a.ticker_speed_sec === b.ticker_speed_sec
  && JSON.stringify(a.ticker_symbols) === JSON.stringify(b.ticker_symbols);
const TURLER: ReadonlyArray<readonly [PiyasaTuru, string]> = [["doviz", "Döviz"], ["parite", "Pariteler"], ["maden", "Altın"], ["kripto", "Kripto"]];

function Degisim({ pct }: { pct: number }) {
  const art = pct > 0.0001, az = pct < -0.0001;
  return (
    <span style={{ fontSize: 12, fontWeight: 700, color: art ? "#2F7D12" : az ? RENK.kirmizi : RENK.soluk, whiteSpace: "nowrap" }}>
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
  const [sekme, setSekme] = React.useState<PiyasaTuru>("doviz");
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
      sb.from("site_settings").select("ticker_enabled,ticker_speed_sec,ticker_symbols").maybeSingle(),
      sb.from("piyasa_anlik").select("tur,veri"),
    ]).then(([s, p]) => {
      if (iptal) return;
      if (s.error || !s.data) { setKayitli(null); return; }
      const d = s.data as { ticker_enabled?: unknown; ticker_speed_sec?: unknown; ticker_symbols?: unknown };
      const g: Gosterim = {
        ticker_enabled: d.ticker_enabled !== false, ticker_speed_sec: Number(d.ticker_speed_sec) || 50, ticker_symbols: sembolleriOku(d.ticker_symbols),
      };
      setKayitli(g);
      setT(g);
      setVeri(p.error ? null : piyasaVerisiOku((p.data ?? []) as AnlikSatir[]));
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
      ticker_symbols: g.ticker_symbols.map((s) => ({ key: s.key, label: s.label.trim(), source: s.source })),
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
  const kaydet = async () => {
    setMesgul(true);
    try {
      if (await yaz(t)) api.toast("success", "Piyasa gösterimi kaydedildi", "Site birkaç dakika içinde yeni listeyi gösterir.");
    } finally {
      setMesgul(false);
    }
  };

  const K = katalog(veri);
  const secili = new Set(t.ticker_symbols.map((s) => sembolKimligi(s.key)));
  const doluMu = t.ticker_symbols.length >= EN_FAZLA_SEMBOL;
  const ekleCikar = (o: KatalogOgesi) => {
    const k = sembolKimligi(o.key);
    if (secili.has(k)) degistir({ ...t, ticker_symbols: t.ticker_symbols.filter((s) => sembolKimligi(s.key) !== k) });
    else if (!doluMu) degistir({ ...t, ticker_symbols: [...t.ticker_symbols, { key: o.key, label: o.etiket, source: o.source }] });
  };
  const tasi = (i: number, y: -1 | 1) => {
    const l = [...t.ticker_symbols];
    const j = i + y;
    if (j < 0 || j >= l.length) return;
    [l[i], l[j]] = [l[j]!, l[i]!];
    degistir({ ...t, ticker_symbols: l });
  };
  const hizKarti = SERIT_HIZLARI.some((x) => x.sn === t.ticker_speed_sec) ? String(t.ticker_speed_sec) : "ozel";
  const q = ara.trim().toLocaleLowerCase("tr");
  const gorunen = K[sekme].filter((o) => !q || `${o.kod} ${o.ad} ${o.etiket}`.toLocaleLowerCase("tr").includes(q));
  const veriYok = !veriVarMi(veri);
  const tarih = veri?.tarih ? new Date(veri.tarih).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) : null;
  const sayac = Object.fromEntries(TURLER.map(([k]) => [k, t.ticker_symbols.filter((s) => { const c = sembolCoz(s.key); return c.tur === k; }).length])) as Record<PiyasaTuru, number>;

  const liste = (
    <AyarKarti simge="piyasa" baslik="Sitede gösterilenler" metin={t.ticker_symbols.length ? "Şerit ve piyasa kartı bu sırayla gösterir. Adı değiştirebilir, sırayı oklarla düzenleyebilirsin." : undefined}
      sag={<span style={{ height: 28, padding: "0 12px", borderRadius: 999, background: RENK.kul, fontSize: 13, fontWeight: 700, display: "inline-flex", alignItems: "center" }}>{t.ticker_symbols.length} / {EN_FAZLA_SEMBOL}</span>}>
      {!t.ticker_symbols.length ? (
        <div style={{ padding: "18px 0 14px", borderTop: `1px solid ${RENK.cizgi}`, fontSize: 14, color: RENK.soluk, lineHeight: 1.5 }}>
          Henüz değer seçilmedi. Aşağıdan ekle; liste boşken şerit ve piyasa kartı sitede görünmez.
        </div>
      ) : (
        <ol aria-label="Gösterilen değerler" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {t.ticker_symbols.map((s, i) => {
            const c = sembolCoz(s.key);
            const d = guncelDeger(s.key, veri);
            return (
              <li key={s.key} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderTop: `1px solid ${RENK.cizgi}`, flexWrap: "wrap" }}>
                <span style={{ width: 28, fontSize: 13, fontWeight: 700, color: RENK.soluk, textAlign: "center", flex: "none" }}>{i + 1}</span>
                <span style={{ flex: "1 1 180px", minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                  <input aria-label={`${s.key} adı`} value={s.label} maxLength={24} spellCheck={false}
                    onChange={(e) => degistir({ ...t, ticker_symbols: t.ticker_symbols.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })}
                    style={{ height: 38, padding: "0 10px", borderRadius: 10, border: `1px solid ${s.label.trim() ? RENK.kenar : RENK.kirmizi}`, fontSize: 15, fontWeight: 600, color: RENK.yazi, outline: "none", fontFamily: "inherit", maxWidth: 240 }} />
                  <span style={{ fontSize: 12, color: c.tur === "yok" ? RENK.sari : RENK.soluk }}>
                    {c.tur === "yok" ? "Bu kaynakta yok; sitede görünmez" : `${TUR_ADI[c.tur]} · ${s.key}`}
                  </span>
                </span>
                <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2, minWidth: 90 }}>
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

  const ekle = (
    <AyarKarti simge="diger" baslik="Değer ekle" metin={veriYok ? "Sağlayıcıdan veri gelince yalnız verisi olanlar ve güncel değerler görünür." : `Sağlayıcının ${tarih ? `${tarih} tarihli ` : ""}verisinden. Seçtiğin listenin sonuna eklenir.`}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", padding: "4px 0 12px" }}>
        <div role="tablist" aria-label="Tür" style={{ display: "flex", gap: 4, padding: 4, borderRadius: 999, background: RENK.kul, overflowX: "auto", maxWidth: "100%" }}>
          {TURLER.map(([k, ad]) => (
            <button key={k} type="button" role="tab" aria-selected={sekme === k} onClick={() => setSekme(k)}
              style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", cursor: "pointer", whiteSpace: "nowrap", fontSize: 14, fontWeight: 600,
                background: sekme === k ? RENK.koyu : "transparent", color: sekme === k ? "#fff" : RENK.koyu, display: "inline-flex", alignItems: "center", gap: 6 }}>
              {ad}{sayac[k] ? <span style={{ fontSize: 12, opacity: 0.8 }}>{sayac[k]}</span> : null}
            </button>
          ))}
        </div>
        <input aria-label="Ara" value={ara} onChange={(e) => setAra(e.target.value)} placeholder="Ara: kod ya da ad" spellCheck={false}
          style={{ flex: "1 1 180px", minWidth: 0, height: 40, padding: "0 14px", borderRadius: 999, border: `1px solid ${RENK.kenar}`, fontSize: 14, outline: "none", fontFamily: "inherit" }} />
      </div>
      <div role="group" aria-label={`${TUR_ADI[sekme]} seçenekleri`} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 160px), 1fr))", gap: 8, paddingBottom: 14 }}>
        {gorunen.map((o) => {
          const s = secili.has(sembolKimligi(o.key));
          const d = guncelDeger(o.key, veri);
          const kapali = !s && doluMu;
          return (
            <button key={o.key} type="button" aria-pressed={s} disabled={kapali} onClick={() => ekleCikar(o)} title={o.ad}
              style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 3, padding: "10px 12px", minHeight: 74, borderRadius: 16,
                border: `${s ? 2 : 1}px solid ${s ? RENK.koyu : RENK.cizgi}`, margin: s ? 0 : 1, background: s ? "#F6FBF1" : "#fff", cursor: kapali ? "not-allowed" : "pointer",
                opacity: kapali ? 0.5 : 1, textAlign: "left", fontFamily: "inherit", color: RENK.yazi }}>
              <span style={{ fontSize: 15, fontWeight: 700 }}>{o.tur === "parite" ? o.etiket : o.tur === "maden" ? o.etiket : o.kod}</span>
              <span style={{ fontSize: 12, color: RENK.soluk, lineHeight: 1.3, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{o.ad}</span>
              {d ? <span style={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{degerYazisi(d.deger)}</span> : null}
              {s ? (
                <span aria-hidden="true" style={{ position: "absolute", top: 8, right: 8, width: 22, height: 22, borderRadius: 999, background: RENK.koyu, color: RENK.acik, display: "grid", placeItems: "center", fontSize: 12, fontWeight: 800 }}>✓</span>
              ) : null}
            </button>
          );
        })}
        {!gorunen.length ? <span style={{ gridColumn: "1 / -1", padding: 12, fontSize: 14, color: RENK.soluk }}>Eşleşen yok.</span> : null}
      </div>
    </AyarKarti>
  );

  const onizleme = (
    <div aria-label="Şerit önizlemesi" style={{ display: "flex", alignItems: "center", gap: 18, height: 44, padding: "0 16px", borderRadius: 14, background: "#0E0F0C", color: "#fff", overflow: "hidden", whiteSpace: "nowrap",
      opacity: t.ticker_enabled ? 1 : 0.45, maskImage: "linear-gradient(90deg,#000 85%,transparent)", WebkitMaskImage: "linear-gradient(90deg,#000 85%,transparent)" }}>
      {t.ticker_symbols.filter((s) => sembolCoz(s.key).tur !== "yok").map((s) => {
        const d = guncelDeger(s.key, veri);
        return (
          <span key={s.key} style={{ display: "inline-flex", alignItems: "baseline", gap: 6, fontSize: 13 }}>
            <span style={{ opacity: 0.75 }}>{s.label}</span>
            <b style={{ fontVariantNumeric: "tabular-nums" }}>{d ? degerYazisi(d.deger) : "—"}</b>
            {d ? <span style={{ fontSize: 11, color: d.pct > 0.0001 ? "#9FE870" : d.pct < -0.0001 ? "#FF8A8F" : "#B8BBB5" }}>{d.pct > 0.0001 ? "▲" : d.pct < -0.0001 ? "▼" : "•"}</span> : null}
          </span>
        );
      })}
      {!t.ticker_symbols.length ? <span style={{ fontSize: 13, opacity: 0.6 }}>Şerit boş</span> : null}
    </div>
  );

  const serit = (
    <AyarKarti simge="serit" baslik="Kayan şerit" metin="Sitenin üstündeki fiyat şeridi.">
      <AyarSatiri baslik="Şeridi göster" metin="Kapalıyken ana sayfadaki piyasa kartı ve kategori şeridi yine bu listeden gösterilir."
        denetim={<Dugme acik={t.ticker_enabled} etiket="Şeridi göster" degis={(v) => degistir({ ...t, ticker_enabled: v })} />} />
      <AyarSatiri baslik="Hız" metin="Şeridin bir turu ne kadar sürsün." kapali={!t.ticker_enabled} alt={
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <SecenekKartlari etiket="Şerit hızı" deger={hizKarti} enDar={110}
            degis={(v) => degistir({ ...t, ticker_speed_sec: v === "ozel" ? (hizKarti === "ozel" ? t.ticker_speed_sec : 40) : Number(v) })}
            secenekler={[...SERIT_HIZLARI.map((x) => ({ deger: String(x.sn), etiket: x.ad, alt: `${x.sn} sn`, ...(x.sn === 50 ? { rozet: "Önerilen" } : {}) })), { deger: "ozel", etiket: "Özel", alt: "5–300 sn" }]} />
          {hizKarti === "ozel" ? (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <SayiGirdisi etiket="Şerit hızı (sn)" deger={t.ticker_speed_sec} birim="sn" alt={SERIT_SINIR[0]} ust={SERIT_SINIR[1]} adim={1}
                degis={(v) => degistir({ ...t, ticker_speed_sec: v === "" ? 0 : v })} />
            </div>
          ) : null}
        </div>
      } />
      <div style={{ padding: "4px 0 14px" }}>{onizleme}</div>
    </AyarKarti>
  );

  const degisen = ayni(t, kayitli ?? t) ? 0
    : (t.ticker_enabled !== kayitli?.ticker_enabled ? 1 : 0) + (t.ticker_speed_sec !== kayitli?.ticker_speed_sec ? 1 : 0)
      + (JSON.stringify(t.ticker_symbols) !== JSON.stringify(kayitli?.ticker_symbols) ? 1 : 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, width: "100%" }}>
      {sihirbaz ? (
        <div aria-live="polite" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 20, fontSize: 13, color: sunucuHatasi ? RENK.kirmizi : RENK.soluk }}>
          {sunucuHatasi ? sunucuHatasi : durum === "kaydediliyor" ? "Kaydediliyor…" : durum === "kaydedildi" ? "✓ Kaydedildi · sonra Servisler › Piyasalar'dan değiştirebilirsin" : `${t.ticker_symbols.length} değer seçili`}
        </div>
      ) : null}
      {liste}
      {ekle}
      {serit}
      {sihirbaz ? null : (
        <KayitCubugu sayi={degisen} mesgul={mesgul} kaydet={() => void kaydet()} vazgec={() => { setT(kayitli ?? t); setSunucuHatasi(null); }} hata={sunucuHatasi} />
      )}
    </div>
  );
}
