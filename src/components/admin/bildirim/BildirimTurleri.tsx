"use client";
/**
 * Bildirimler › Ayarlar › Bildirim kutusu türleri (yama 313, yalnız yönetici).
 *
 * Her tür için: kime gider (roller — türün olası rolleri içinden),
 * kutu açık mı, push gönderilebilir mi, e-posta (kapalı / isteyene /
 * herkese öntanımlı). Kişiler kendi tercihleriyle ayrıca kapatabilir.
 * Kapatılamaz türler (Hesap güvenliği, Yönetimden ileti) kapanmaz ve
 * rolleri daraltılamaz. Değişiklik anında kaydedilir (admin_bildirim_turu_kaydet).
 */
import React from "react";

import { turKaydet, turleriGetir, type TurAyari } from "./islemler";
import { Anahtar, apiOku, Iskelet, TurSimgesi } from "./ortak";

const ROL_AD: Record<string, string> = { reader: "Okur", author: "Yazar", editor: "Editör", admin: "Yönetici", reklam: "Reklam hesabı" };
/* Panelde atanabilen roller (editör veritabanında var ama panelde atanmıyor: gösterilmez, listede korunur) */
const GORUNEN_ROLLER = ["reader", "author", "admin", "reklam"];
const EPOSTA: Array<[string, string]> = [["kapali", "Kapalı"], ["istege", "İsteyene"], ["acik", "Herkese (kapatılabilir)"]];

function epostaDurumu(t: TurAyari): string {
  if (!t.eposta) return "kapali";
  return t.eposta_varsayilan ? "acik" : "istege";
}

export default function BildirimTurleri(props: { api?: unknown }) {
  const api = apiOku(props.api);
  const sb = api?.sb() ?? null;
  const [turler, setTurler] = React.useState<TurAyari[] | null>(null);
  const [hata, setHata] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!sb) return;
    turleriGetir(sb).then((v) => { setTurler(v); setHata(null); })
      .catch((e: unknown) => setHata(e instanceof Error ? e.message : "Türler alınamadı."));
  }, [sb]);

  if (!api || !sb) return null;

  const kaydet = async (t: TurAyari, p: Record<string, unknown>, yerel: Partial<TurAyari>) => {
    const onceki = turler;
    setTurler((l) => (l ? l.map((x) => (x.kod === t.kod ? { ...x, ...yerel } : x)) : l));
    setMesgul(t.kod);
    try {
      const v = await turKaydet(sb, { kod: t.kod, ...p });
      if (v.length) setTurler(v);
    } catch (e) {
      setTurler(onceki);
      api.toast("error", "Kaydedilemedi", e instanceof Error ? e.message : undefined);
    } finally {
      setMesgul(null);
    }
  };

  return (
    <section style={{ background: "#fff", border: "1px solid #E8EAE5", borderRadius: 24, boxShadow: "0 2px 12px rgba(14,15,12,.04)",
      padding: "18px 8px 8px", marginBottom: 20 }}>
      <div style={{ padding: "0 12px 12px" }}>
        <span style={{ fontSize: 18, fontWeight: 600 }}>Bildirim kutusu türleri</span>
      </div>
      {hata ? <div style={{ padding: "12px 16px", color: "#CB272F", fontSize: 14 }}>{hata}</div>
        : turler === null ? <Iskelet satir={5} />
        : turler.map((t) => {
          const e = epostaDurumu(t);
          return (
            <div key={t.kod} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14, padding: "14px 12px",
              borderTop: "1px solid #F0F1EE", opacity: mesgul === t.kod ? 0.6 : 1 }}>
              <span style={{ display: "flex", alignItems: "flex-start", gap: 12, flex: "1 1 260px", minWidth: 0 }}>
                <TurSimgesi tur={t.kod} />
                <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
                  <span style={{ fontSize: 14, fontWeight: 700 }}>
                    {t.ad}
                    {t.kapatilamaz ? <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 700, color: "#163300", background: "#E2F6D5", borderRadius: 999, padding: "2px 8px" }}>Kapatılamaz</span> : null}
                  </span>
                  <span style={{ fontSize: 12, color: "#6A6C6A" }}>Son 7 gün: {t.son7.toLocaleString("tr-TR")}</span>
                </span>
              </span>
              <span style={{ display: "flex", gap: 6, flexWrap: "wrap", flex: "1 1 220px" }} aria-label={`${t.ad}: roller`}>
                {t.olasi_roller.filter((r) => GORUNEN_ROLLER.includes(r)).map((r) => {
                  const secili = t.roller.includes(r);
                  const kilitli = t.kapatilamaz || mesgul === t.kod;
                  return (
                    <button key={r} type="button" aria-pressed={secili} disabled={kilitli}
                      title={t.kapatilamaz ? "Bu tür her role gider" : secili ? `${ROL_AD[r] ?? r} alır` : `${ROL_AD[r] ?? r} almaz`}
                      onClick={() => {
                        const yeni = secili ? t.roller.filter((x) => x !== r) : [...t.roller, r];
                        void kaydet(t, { roller: yeni }, { roller: yeni });
                      }}
                      style={{ height: 30, padding: "0 10px", borderRadius: 999, fontSize: 12, fontWeight: 600,
                        border: `1px solid ${secili ? "#163300" : "#C9CCC5"}`, background: secili ? "#163300" : "#fff",
                        color: secili ? "#fff" : "#454745", cursor: kilitli ? "default" : "pointer", opacity: t.kapatilamaz ? 0.7 : 1 }}>
                      {ROL_AD[r] ?? r}
                    </button>
                  );
                })}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 18, flex: "none" }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#454745" }}>
                  Kutu <Anahtar acik={t.uygulama} kilitli={t.kapatilamaz} etiket={`${t.ad}: kutu`}
                    degis={(v) => void kaydet(t, { uygulama: v }, { uygulama: v })} />
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#454745" }}>
                  Push <Anahtar acik={t.push} kilitli={!t.uygulama} etiket={`${t.ad}: push`}
                    degis={(v) => void kaydet(t, { push: v }, { push: v })} />
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#454745" }}>
                  E-posta
                  <select value={e} disabled={!t.uygulama} aria-label={`${t.ad}: e-posta`}
                    title={t.eposta_ozel ? "Bu türün kendi e-posta şablonu var (Mail › Şablonlar)" : undefined}
                    onChange={(ev) => {
                      const d = ev.target.value;
                      const p = { eposta: d !== "kapali", eposta_varsayilan: d === "acik" };
                      void kaydet(t, p, p);
                    }}
                    style={{ height: 34, padding: "0 8px", borderRadius: 10, border: "1px solid #C9CCC5", background: "#fff", fontSize: 13 }}>
                    {EPOSTA.map(([k, ad]) => <option key={k} value={k}>{ad}</option>)}
                  </select>
                </label>
              </span>
            </div>
          );
        })}
    </section>
  );
}
