"use client";
/**
 * Ayarlar › Marka › Renkler (41).
 *
 * Vurgu rengi, koyu tema vurgusu, bağlantı rengi ve son dakika rengi. Boş seçenek sitenin öntanımlısı
 * (siyah/beyaz; son dakika kırmızı). Seçim hemen kaydedilir (admin_update_settings); sağdaki önizleme
 * sitenin aynı kurallarıyla (lib/marka-renk) açık ve koyu temada nasıl görüneceğini gösterir.
 */
import React from "react";

import { apiOku } from "@/components/admin/bildirim/ortak";
import { hataMetni } from "@/lib/hata";
import {
  BOS_RENKLER, RENK_AYARLARI, renkDuzelt, renkleriOku, renkYamasi, temaRenkleri,
  type MarkaRenkleri as Renkler, type RenkAlani, type RenkAyarTanimi,
} from "@/lib/marka-renk";

const P = { koyu: "#163300", yazi: "#0E0F0C", gri: "#454745", cizgi: "#E8EAE5", zemin: "#F6F7F4" };
const SUTUNLAR = "vurgu_rengi, vurgu_rengi_koyu, baglanti_rengi, son_dakika_rengi";

export default function MarkaRenkleri(props: { db?: unknown; api?: unknown }) {
  const api = apiOku(props.api);
  const sb = api?.sb() ?? null;
  const [r, setR] = React.useState<Renkler | null>(null);
  const [okumaHatasi, setOkumaHatasi] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState<RenkAlani | null>(null);
  const zaman = React.useRef<Partial<Record<RenkAlani, ReturnType<typeof setTimeout>>>>({});

  React.useEffect(() => {
    if (!sb) return;
    let iptal = false;
    void (async () => {
      const { data, error } = await sb.from("site_settings").select(SUTUNLAR).maybeSingle();
      if (iptal) return;
      if (error) { setOkumaHatasi(hataMetni(error)); return; }
      setR(renkleriOku(data));
    })();
    return () => { iptal = true; };
  }, [sb]);

  React.useEffect(() => {
    const z = zaman.current;
    return () => { for (const t of Object.values(z)) if (t) clearTimeout(t); };
  }, []);

  if (!api) return null;

  const kaydet = async (alan: RenkAlani, deger: string | null) => {
    if (!sb) return;
    const yama = renkYamasi(alan, deger);
    if (!yama) { api.toast("error", "Renk geçersiz", "#RRGGBB biçiminde bir renk seç."); return; }
    setMesgul(alan);
    const onceki = r;
    setR((x) => (x ? { ...x, [alan]: deger ? renkDuzelt(deger) : null } : x));
    const { data, error } = await sb.rpc("admin_update_settings", { p_patch: yama });
    setMesgul(null);
    if (error) {
      setR(onceki);
      api.toast("error", "Renk kaydedilemedi", hataMetni(error));
      return;
    }
    setR(renkleriOku(data));
    api.toast("success", "Renk kaydedildi", "Site birkaç saniye içinde yeni renkle açılır.");
  };

  /* özel renk: sürüklerken her adımda değil, durunca kaydedilir */
  const ozel = (alan: RenkAlani, deger: string) => {
    const d = renkDuzelt(deger);
    if (!d) return;
    setR((x) => (x ? { ...x, [alan]: d } : x));
    const z = zaman.current;
    if (z[alan]) clearTimeout(z[alan]);
    z[alan] = setTimeout(() => { void kaydet(alan, d); }, 700);
  };

  if (okumaHatasi) {
    return <div role="alert" style={{ padding: "14px 16px", borderRadius: 16, background: "#FBE6E7", color: "#A11F26", fontSize: 14 }}>{okumaHatasi}</div>;
  }
  const renk = r ?? BOS_RENKLER;
  return (
    <section aria-label="Renkler" style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 12 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ fontFamily: "Wise, Inter, sans-serif", fontSize: 26, lineHeight: 1.1 }}>Renkler</span>
        <span style={{ fontSize: 14, color: P.gri }}>Boş bırakılan renk sitenin öntanımlısıdır: siyah/beyaz, son dakika kırmızı.</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 20, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }} aria-busy={!r}>
          {RENK_AYARLARI.map((t) => (
            <RenkSatiri key={t.alan} t={t} deger={renk[t.alan]} kapali={!r || mesgul === t.alan}
              sec={(d) => void kaydet(t.alan, d)} ozel={(d) => ozel(t.alan, d)} />
          ))}
        </div>
        <Onizleme r={renk} />
      </div>
    </section>
  );
}

function RenkSatiri({ t, deger, kapali, sec, ozel }: {
  t: RenkAyarTanimi; deger: string | null; kapali: boolean; sec: (d: string | null) => void; ozel: (d: string) => void;
}) {
  const secenekte = deger !== null && t.secenekler.includes(deger);
  const halka = (on: boolean) => `0 0 0 2px #fff, 0 0 0 4px ${on ? P.yazi : "transparent"}`;
  return (
    <div role="radiogroup" aria-label={t.baslik} style={{ display: "flex", flexDirection: "column", gap: 10, padding: "14px 0", borderTop: `1px solid ${P.cizgi}` }}>
      <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: P.yazi }}>{t.baslik}</span>
        <span style={{ fontSize: 13, color: P.gri }}>{t.aciklama}</span>
      </span>
      <span style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <button type="button" role="radio" aria-checked={deger === null} disabled={kapali} onClick={() => sec(null)}
          style={{ height: 32, padding: "0 12px", borderRadius: 999, border: `1px solid ${deger === null ? P.yazi : "#C9CCC5"}`, background: deger === null ? P.yazi : "#fff",
            color: deger === null ? "#fff" : P.yazi, fontSize: 13, fontWeight: 600, cursor: kapali ? "default" : "pointer" }}>
          {t.ontanim}
        </button>
        {t.secenekler.map((c) => (
          <button key={c} type="button" role="radio" aria-checked={deger === c} aria-label={c} title={c} disabled={kapali} onClick={() => sec(c)}
            style={{ width: 28, height: 28, borderRadius: 999, border: c === "#FFFFFF" ? "1px solid #C9CCC5" : "none", background: c, cursor: kapali ? "default" : "pointer",
              boxShadow: halka(deger === c), transition: "box-shadow .15s" }} />
        ))}
        <label title="Özel renk" style={{ position: "relative", width: 28, height: 28, borderRadius: 999, cursor: kapali ? "default" : "pointer", overflow: "hidden",
          background: deger && !secenekte ? deger : "conic-gradient(#E11D48, #EA580C, #FFEB69, #9FE870, #A0E1E1, #1F4FD1, #6D28D9, #E11D48)",
          boxShadow: halka(!!deger && !secenekte) }}>
          <input type="color" aria-label={`${t.baslik}: özel renk`} disabled={kapali} value={(deger ?? "#000000").toLowerCase()}
            onChange={(e) => ozel(e.target.value)} style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", height: "100%", cursor: "inherit" }} />
        </label>
        {deger && !secenekte ? <span style={{ fontSize: 12.5, color: P.gri, fontVariantNumeric: "tabular-nums" }}>{deger}</span> : null}
      </span>
    </div>
  );
}

/** Sitenin açık ve koyu temada bu renklerle görünüşü (aynı kurallar) */
function Onizleme({ r }: { r: Renkler }) {
  return (
    <div aria-label="Önizleme" style={{ display: "grid", gap: 12 }}>
      {(["acik", "koyu"] as const).map((tema) => {
        const c = temaRenkleri(r, tema);
        const ikincil = tema === "koyu" ? "#1F221E" : "#FFFFFF";
        return (
          <div key={tema} style={{ borderRadius: 20, padding: 16, background: c.zemin, color: c.yazi, display: "grid", gap: 12, border: tema === "acik" ? `1px solid ${P.cizgi}` : "none" }}>
            <span style={{ fontSize: 12, fontWeight: 700, opacity: 0.7 }}>{tema === "acik" ? "Açık tema" : "Koyu tema"}</span>
            <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <span style={{ height: 30, padding: "0 12px", borderRadius: 999, background: c.dolgu, color: c.dolguYazi, fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center" }}>Gündem</span>
              <span style={{ height: 30, padding: "0 12px", borderRadius: 999, fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center", opacity: 0.75 }}>Spor</span>
              <span style={{ height: 30, padding: "0 12px", borderRadius: 999, fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center", opacity: 0.75 }}>Ekonomi</span>
            </span>
            <span style={{ display: "grid", gap: 6, padding: 14, borderRadius: 16, background: ikincil }}>
              <span style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: ".04em", textTransform: "uppercase", color: c.sonDakika }}>Son dakika</span>
              <span style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}>Sahil yolunda yenileme çalışması başladı</span>
              <span style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", paddingTop: 4 }}>
                <span style={{ height: 34, padding: "0 16px", borderRadius: 999, background: c.dolgu, color: c.dolguYazi, fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center" }}>Abone ol</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: c.baglanti }}>Tüm şehirler →</span>
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
