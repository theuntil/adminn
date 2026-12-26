"use client";
/**
 * Ayarlar › Marka › Renkler (41; 52: tek sütun, sade satırlar, önizlemesiz).
 *
 * Vurgu rengi, koyu tema vurgusu, bağlantı rengi ve son dakika rengi. Her satır o anki rengi gösterir;
 * basınca seçenekler açılır (aynı anda tek satır). Boş seçenek sitenin öntanımlısı (siyah/beyaz; son
 * dakika kırmızı). Seçim hemen kaydedilir (admin_update_settings); özel renk sürüklerken değil, durunca.
 */
import React from "react";

import { apiOku } from "@/components/admin/bildirim/ortak";
import { hataMetni } from "@/lib/hata";
import {
  BOS_RENKLER, KIRMIZI, RENK_AYARLARI, SIYAH, renkDuzelt, renkleriOku, renkYamasi,
  type MarkaRenkleri as Renkler, type RenkAlani, type RenkAyarTanimi,
} from "@/lib/marka-renk";

/* 62: düğmeler panel renginde (sitenin renk seçenekleri ve önizlemesi kendi renklerinde) */
const P = { koyu: "var(--kb-ana, #163300)", yazi: "#0E0F0C", gri: "#454745", soluk: "#6A6C6A", cizgi: "#E8EAE5", zemin: "#F6F7F4", kenar: "#C9CCC5" };
const SUTUNLAR = "vurgu_rengi, vurgu_rengi_koyu, baglanti_rengi, son_dakika_rengi";

/** Satırdaki daire: seçili renk; öntanımlıda sitenin kullandığı renk (vurgu: siyah/beyaz yarım daire) */
function daireRengi(alan: RenkAlani, r: Renkler): string | "ikili" {
  const d = r[alan];
  if (d) return d;
  if (alan === "vurgu_rengi") return "ikili";
  if (alan === "vurgu_rengi_koyu") return r.vurgu_rengi ?? "ikili";
  if (alan === "baglanti_rengi") return SIYAH;
  return KIRMIZI;
}

export default function MarkaRenkleri(props: { db?: unknown; api?: unknown }) {
  const api = apiOku(props.api);
  const sb = api?.sb() ?? null;
  const [r, setR] = React.useState<Renkler | null>(null);
  const [okumaHatasi, setOkumaHatasi] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState<RenkAlani | null>(null);
  const [acik, setAcik] = React.useState<RenkAlani | null>(null);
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

  const renk = r ?? BOS_RENKLER;
  return (
    <section aria-label="Renkler" style={{ display: "flex", flexDirection: "column", gap: 14, paddingTop: 12 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ fontFamily: "Wise, Inter, sans-serif", fontSize: 26, lineHeight: 1.1 }}>Renkler</span>
      </div>
      {okumaHatasi ? (
        <div role="alert" style={{ padding: "14px 16px", borderRadius: 16, background: "#FBE6E7", color: "#A11F26", fontSize: 14 }}>{okumaHatasi}</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }} aria-busy={!r}>
          {RENK_AYARLARI.map((t) => (
            <RenkSatiri key={t.alan} t={t} r={renk} acik={acik === t.alan} hazir={!!r} kapali={!r || mesgul === t.alan}
              ac={() => setAcik((x) => (x === t.alan ? null : t.alan))}
              sec={(d) => void kaydet(t.alan, d)} ozel={(d) => ozel(t.alan, d)} />
          ))}
        </div>
      )}
    </section>
  );
}

function Daire({ renk, boy }: { renk: string | "ikili"; boy: number }) {
  const beyaz = renk !== "ikili" && renk.toUpperCase() === "#FFFFFF";
  return (
    <span aria-hidden="true" style={{
      width: boy, height: boy, borderRadius: 999, flex: "none", display: "block",
      background: renk === "ikili" ? `linear-gradient(135deg, ${SIYAH} 0 50%, #FFFFFF 50% 100%)` : renk,
      boxShadow: renk === "ikili" || beyaz ? `inset 0 0 0 1px ${P.kenar}` : "none",
    }} />
  );
}

function RenkSatiri({ t, r, acik, hazir, kapali, ac, sec, ozel }: {
  t: RenkAyarTanimi; r: Renkler; acik: boolean; hazir: boolean; kapali: boolean;
  ac: () => void; sec: (d: string | null) => void; ozel: (d: string) => void;
}) {
  const kimlik = React.useId();
  const deger = r[t.alan];
  const secenekte = deger !== null && t.secenekler.includes(deger);
  /* seçili seçenek: zeminle aynı renkte ara halka + koyu dış halka (seçili değilken halka yok) */
  const halka = (on: boolean) => (on ? `0 0 0 3px ${P.zemin}, 0 0 0 5px ${P.yazi}` : "none");
  const alt = deger ? deger : `Öntanımlı · ${t.ontanim.toLocaleLowerCase("tr-TR")}`;
  return (
    <div style={{ borderRadius: 24, background: acik ? P.zemin : "transparent", transition: "background .2s" }}>
      <button type="button" onClick={ac} aria-expanded={acik} aria-controls={kimlik} disabled={!hazir} className="kb-renk-satir"
        style={{ width: "100%", display: "flex", alignItems: "center", gap: 16, padding: "14px 16px", border: "none", background: "transparent",
          borderRadius: 24, cursor: hazir ? "pointer" : "default", textAlign: "left", font: "inherit", color: P.yazi }}>
        <Daire renk={daireRengi(t.alan, r)} boy={40} />
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 16, fontWeight: 600 }}>{t.baslik}</span>
          <span style={{ fontSize: 13.5, color: P.soluk, fontVariantNumeric: "tabular-nums" }}>{hazir ? alt : "Okunuyor…"}</span>
        </span>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#868685" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          style={{ flex: "none", transform: acik ? "rotate(180deg)" : "none", transition: "transform .2s" }}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {acik ? (
        <div id={kimlik} role="radiogroup" aria-label={t.baslik}
          style={{ display: "flex", flexDirection: "column", gap: 14, padding: "0 16px 18px 72px", animation: "fadeIn .18s ease" }}>
          <span style={{ fontSize: 13.5, lineHeight: 1.45, color: P.gri }}>{t.aciklama}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <button type="button" role="radio" aria-checked={deger === null} disabled={kapali} onClick={() => sec(null)}
              style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", background: deger === null ? P.koyu : "var(--kb-notr, #EDF0EA)",
                color: deger === null ? "#fff" : P.koyu, fontSize: 13.5, fontWeight: 600, cursor: kapali ? "default" : "pointer", fontFamily: "inherit" }}>
              {t.ontanim}
            </button>
            {t.secenekler.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={deger === c} aria-label={c} title={c} disabled={kapali} onClick={() => sec(c)}
                style={{ width: 36, height: 36, borderRadius: 999, border: c === "#FFFFFF" ? `1px solid ${P.kenar}` : "none", background: c, padding: 0,
                  cursor: kapali ? "default" : "pointer", boxShadow: halka(deger === c), transition: "box-shadow .15s" }} />
            ))}
            <label title="Özel renk" style={{ position: "relative", width: 36, height: 36, borderRadius: 999, cursor: kapali ? "default" : "pointer", overflow: "hidden",
              background: deger && !secenekte ? deger : "conic-gradient(#E11D48, #EA580C, #FFEB69, #9FE870, #A0E1E1, #1F4FD1, #6D28D9, #E11D48)",
              boxShadow: halka(!!deger && !secenekte), flex: "none" }}>
              <input type="color" aria-label={`${t.baslik}: özel renk`} disabled={kapali} value={(deger ?? "#000000").toLowerCase()}
                onChange={(e) => ozel(e.target.value)} style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", height: "100%", cursor: "inherit" }} />
            </label>
          </span>
        </div>
      ) : null}
    </div>
  );
}
