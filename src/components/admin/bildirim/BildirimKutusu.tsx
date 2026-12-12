"use client";
/**
 * Bildirim kutusu sayfası (yama 313) — /bildirim-kutusu[/tercihler]
 *
 *  • Gelen kutusu: tür süzgeci, okunmamışlar, sayfalama, okundu/sil
 *  • Tercihler: türe göre kutu · push · e-posta; sessiz saatler; push ana anahtarı
 *    (site ve uygulamadaki tercihlerle AYNI kayıt: bildirim_kisisel_tercih)
 *
 * Kapatılamaz türler (Hesap güvenliği, Yönetimden ileti) kutudan kapanmaz;
 * push ve e-postaları kişinin seçimi.
 */
import React from "react";

import { kutuHedefi, turSuzgecleri, type KutuSatiri, type Tercihler, type TurTercihi } from "@/lib/bildirim-kutu";
import { bildirimSil, KUTU_OLAYI, kutuListesi, okunduSay, tercihKaydet, tercihleriGetir } from "./islemler";
import { Anahtar, apiOku, Bos, Cip, Iskelet, Satir, siteKoku } from "./ortak";

const KART: React.CSSProperties = {
  background: "#fff", border: "1px solid #E8EAE5", borderRadius: 24, boxShadow: "0 2px 12px rgba(14,15,12,.04)",
};
const SAATLER = Array.from({ length: 24 }, (_, i) => i);
const ss = (n: number) => `${String(n).padStart(2, "0")}:00`;

export default function BildirimKutusu(props: { api?: unknown; view?: string; rid?: string | null }) {
  const api = apiOku(props.api);
  const sekme = props.rid === "tercihler" ? "tercihler" : "kutu";
  const sekmeler: Array<[string, string]> = [["kutu", "Gelen kutusu"], ["tercihler", "Tercihler"]];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div role="tablist" aria-label="Bildirim kutusu" style={{ display: "flex", gap: 6, padding: 4, borderRadius: 999, background: "#EDF0EA", alignSelf: "flex-start" }}>
        {sekmeler.map(([k, ad]) => (
          <button key={k} type="button" role="tab" aria-selected={sekme === k}
            onClick={() => api?.go("kutu", k === "kutu" ? null : k)}
            style={{ height: 36, padding: "0 16px", borderRadius: 999, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
              background: sekme === k ? "#163300" : "transparent", color: sekme === k ? "#fff" : "#163300" }}>
            {ad}
          </button>
        ))}
      </div>
      {api ? (sekme === "kutu" ? <Kutu api={api} /> : <TercihFormu api={api} />) : null}
    </div>
  );
}

function Kutu({ api }: { api: NonNullable<ReturnType<typeof apiOku>> }) {
  const sb = api.sb();
  const ben = api.ben();
  const [suzgec, setSuzgec] = React.useState("tum");
  const [satirlar, setSatirlar] = React.useState<KutuSatiri[] | null>(null);
  const [sonraki, setSonraki] = React.useState<string | null>(null);
  const [okunmamis, setOkunmamis] = React.useState(0);
  const [hata, setHata] = React.useState<string | null>(null);
  const [tercih, setTercih] = React.useState<Tercihler | null>(null);
  const [devam, setDevam] = React.useState(false);
  const [simdi, setSimdi] = React.useState(() => Date.now());

  const yukle = React.useCallback(async (once: string | null) => {
    if (!sb) return;
    try {
      const l = await kutuListesi(sb, { limit: 30, once, okunmamis: suzgec === "okunmamis",
        tur: suzgec !== "tum" && suzgec !== "okunmamis" ? suzgec : null });
      setSatirlar((eski) => (once && eski ? [...eski, ...l.satirlar.filter((s) => !eski.some((e) => e.id === s.id))] : l.satirlar));
      setSonraki(l.sonraki);
      setOkunmamis(l.okunmamis);
      setHata(null);
      setSimdi(Date.now());
    } catch (e) {
      setHata(e instanceof Error ? e.message : "Bildirimler alınamadı.");
    }
  }, [sb, suzgec]);

  React.useEffect(() => { setSatirlar(null); void yukle(null); }, [yukle]);
  React.useEffect(() => {
    if (sb) void tercihleriGetir(sb).then(setTercih).catch(() => undefined);
  }, [sb]);
  /* zil ya da başka sekme değiştirdi → ilk sayfayı tazele */
  React.useEffect(() => {
    const d = () => void yukle(null);
    window.addEventListener(KUTU_OLAYI, d);
    return () => window.removeEventListener(KUTU_OLAYI, d);
  }, [yukle]);

  if (!sb || !ben) return null;

  const ac = (s: KutuSatiri) => {
    if (!s.okundu) void oku(s);
    const h = kutuHedefi(s, ben.izinler, siteKoku());
    if (h.tur === "panel") api.go(h.rota.page, h.rota.id);
    else if (h.tur === "site") window.open(h.adres, "_blank", "noopener,noreferrer");
  };
  const oku = async (s: KutuSatiri) => {
    setSatirlar((l) => (l ? l.map((x) => (x.id === s.id ? { ...x, okundu: true } : x)) : l));
    setOkunmamis((n) => Math.max(0, n - 1));
    try { await okunduSay(sb, [s.id]); } catch { /* bir sonraki yüklemede düzelir */ }
  };
  const sil = async (s: KutuSatiri) => {
    try {
      await bildirimSil(sb, s.id);
      setSatirlar((l) => (l ? l.filter((x) => x.id !== s.id) : l));
      if (!s.okundu) setOkunmamis((n) => Math.max(0, n - 1));
    } catch (e) {
      api.toast("error", "Silinemedi", e instanceof Error ? e.message : undefined);
    }
  };
  const tumunuOku = async () => {
    try {
      const n = await okunduSay(sb, null);
      setSatirlar((l) => (l ? l.map((x) => ({ ...x, okundu: true })) : l));
      setOkunmamis(0);
      api.toast("success", n ? `${n} bildirim okundu sayıldı` : "Okunmamış bildirim yok");
    } catch (e) {
      api.toast("error", "İşaretlenemedi", e instanceof Error ? e.message : undefined);
    }
  };
  const ikonDugme = (etiket: string, yol: string, f: () => void) => (
    <button type="button" aria-label={etiket} title={etiket} onClick={f}
      style={{ width: 32, height: 32, borderRadius: 999, border: "none", background: "transparent", color: "#454745",
        display: "grid", placeItems: "center", cursor: "pointer", flex: "none" }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={yol} /></svg>
    </button>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", flex: "1 1 320px", minWidth: 0, scrollbarWidth: "none" }}>
          <Cip secili={suzgec === "tum"} etiket="Tümü" sec={() => setSuzgec("tum")} />
          <Cip secili={suzgec === "okunmamis"} etiket="Okunmamış" sayi={okunmamis} sec={() => setSuzgec("okunmamis")} />
          {turSuzgecleri(tercih).map((t) => <Cip key={t.kod} secili={suzgec === t.kod} etiket={t.ad} sec={() => setSuzgec(t.kod)} />)}
        </div>
        <button type="button" disabled={okunmamis === 0} onClick={() => void tumunuOku()}
          style={{ height: 38, padding: "0 16px", borderRadius: 999, border: "1px solid #E8EAE5", background: "#fff",
            color: okunmamis ? "#163300" : "#A1A3A0", fontSize: 14, fontWeight: 600, cursor: okunmamis ? "pointer" : "default", flex: "none" }}>
          Tümünü okundu say
        </button>
      </div>
      <section style={{ ...KART, padding: 8 }}>
        {hata ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: 28, textAlign: "center" }}>
            <span style={{ fontSize: 15, color: "#CB272F", fontWeight: 700 }}>Bildirimler alınamadı</span>
            <span style={{ fontSize: 13, color: "#454745" }}>{hata}</span>
            <button type="button" onClick={() => void yukle(null)}
              style={{ height: 36, padding: "0 16px", borderRadius: 999, border: "1px solid #163300", background: "#fff", color: "#163300", fontWeight: 600, cursor: "pointer" }}>
              Yeniden dene
            </button>
          </div>
        ) : satirlar === null ? (
          <Iskelet satir={5} />
        ) : satirlar.length === 0 ? (
          <Bos baslik={suzgec === "tum" ? "Bildirim yok" : "Bu süzgeçte bildirim yok"} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {satirlar.map((s) => (
              <Satir key={s.id} s={s} simdi={simdi} ac={() => ac(s)} eylemler={
                <span style={{ display: "flex", gap: 2, alignSelf: "center" }}>
                  {!s.okundu ? ikonDugme("Okundu say", "M5 12l5 5 9-11", () => void oku(s)) : null}
                  {ikonDugme("Sil", "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13", () => void sil(s))}
                </span>
              } />
            ))}
            {sonraki ? (
              <button type="button" disabled={devam}
                onClick={async () => { setDevam(true); await yukle(sonraki); setDevam(false); }}
                style={{ margin: "8px auto 4px", height: 38, padding: "0 18px", borderRadius: 999, border: "1px solid #E8EAE5",
                  background: "#fff", color: "#163300", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                {devam ? "Yükleniyor…" : "Daha eski bildirimler"}
              </button>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}

function TercihFormu({ api }: { api: NonNullable<ReturnType<typeof apiOku>> }) {
  const sb = api.sb();
  const [t, setT] = React.useState<Tercihler | null>(null);
  const [hata, setHata] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!sb) return;
    tercihleriGetir(sb).then((v) => { setT(v); setHata(v ? null : "Tercihler alınamadı."); })
      .catch((e: unknown) => setHata(e instanceof Error ? e.message : "Tercihler alınamadı."));
  }, [sb]);

  if (!sb) return null;

  const kaydet = async (anahtar: string, p: Record<string, unknown>, onceki: Tercihler) => {
    setMesgul(anahtar);
    try {
      const v = await tercihKaydet(sb, p);
      if (v) setT(v);
    } catch (e) {
      setT(onceki);
      api.toast("error", "Kaydedilemedi", e instanceof Error ? e.message : undefined);
    } finally {
      setMesgul(null);
    }
  };
  const kanal = (kod: string, k: "uygulama" | "push" | "eposta", v: boolean) => {
    if (!t) return;
    const onceki = t;
    setT({ ...t, turler: { ...t.turler, [kod]: { ...t.turler[kod], [k]: v } } });
    void kaydet(kod + k, { turler: { [kod]: { [k]: v } } }, onceki);
  };

  if (hata) return <section style={{ ...KART, padding: 24, color: "#CB272F", fontSize: 14 }}>{hata}</section>;
  if (!t) return <section style={{ ...KART, padding: 8 }}><Iskelet satir={6} /></section>;

  const turler = Object.entries(t.turler).sort(([ka, a], [kb, b]) => a.sira - b.sira || ka.localeCompare(kb));
  const sutun = "minmax(0,1fr) 64px 64px 64px";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: 20, alignItems: "start" }}>
      <section style={{ ...KART, padding: "18px 8px 8px", gridColumn: "1 / -1" }}>
        <div style={{ padding: "0 12px 12px" }}>
          <span style={{ fontSize: 18, fontWeight: 600 }}>Bildirim tercihleri</span>
        </div>
        <div role="row" style={{ display: "grid", gridTemplateColumns: sutun, gap: 8, padding: "6px 12px", fontSize: 12, fontWeight: 700, color: "#6A6C6A" }}>
          <span>Tür</span><span style={{ textAlign: "center" }}>Kutu</span><span style={{ textAlign: "center" }}>Push</span><span style={{ textAlign: "center" }}>E-posta</span>
        </div>
        {turler.map(([kod, v]: [string, TurTercihi]) => (
          <div key={kod} role="row" style={{ display: "grid", gridTemplateColumns: sutun, gap: 8, alignItems: "center", padding: "12px", borderTop: "1px solid #F0F1EE",
            opacity: mesgul && mesgul.startsWith(kod) ? 0.6 : 1 }}>
            <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>
                {v.ad}
                {v.kapatilamaz ? <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 700, color: "#163300", background: "#E2F6D5", borderRadius: 999, padding: "2px 8px" }}>Kapatılamaz</span> : null}
              </span>
            </span>
            <span style={{ display: "grid", placeItems: "center" }}>
              <Anahtar acik={v.uygulama} kilitli={v.kapatilamaz} etiket={`${v.ad}: kutu`} degis={(x) => kanal(kod, "uygulama", x)} />
            </span>
            <span style={{ display: "grid", placeItems: "center" }}>
              {v.push_mumkun
                ? <Anahtar acik={v.push && v.uygulama} kilitli={!v.uygulama} etiket={`${v.ad}: push`} degis={(x) => kanal(kod, "push", x)} />
                : <span title="Bu tür için push gönderilmiyor" style={{ fontSize: 12, color: "#A1A3A0" }}>—</span>}
            </span>
            <span style={{ display: "grid", placeItems: "center" }}>
              {v.eposta_mumkun
                ? <Anahtar acik={v.eposta && v.uygulama} kilitli={!v.uygulama} etiket={`${v.ad}: e-posta`} degis={(x) => kanal(kod, "eposta", x)} />
                : <span title="Bu tür için e-posta gönderilmiyor" style={{ fontSize: 12, color: "#A1A3A0" }}>—</span>}
            </span>
          </div>
        ))}
      </section>
      <section style={{ ...KART, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ flex: 1, fontSize: 16, fontWeight: 700 }}>Anlık bildirimler (push)</span>
          <Anahtar acik={t.push_acik} etiket="Anlık bildirimler" degis={(x) => {
            const onceki = t;
            setT({ ...t, push_acik: x });
            void kaydet("push_acik", { push_acik: x }, onceki);
          }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>Sessiz saatler</span>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {(["sessiz_bas", "sessiz_bit"] as const).map((k, i) => (
              <label key={k} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#454745" }}>
                {i === 0 ? "Başlangıç" : "Bitiş"}
                <select value={t[k] ?? 0} aria-label={i === 0 ? "Sessiz saat başlangıcı" : "Sessiz saat bitişi"}
                  onChange={(e) => {
                    const onceki = t;
                    const yeni = { ...t, [k]: Number(e.target.value) };
                    setT(yeni);
                    void kaydet("sessiz", { sessiz_bas: yeni.sessiz_bas ?? 0, sessiz_bit: yeni.sessiz_bit ?? 0 }, onceki);
                  }}
                  style={{ height: 40, padding: "0 12px", borderRadius: 10, border: "1px solid #C9CCC5", background: "#fff", fontSize: 14 }}>
                  {SAATLER.map((h) => <option key={h} value={h}>{ss(h)}</option>)}
                </select>
              </label>
            ))}
            <span style={{ fontSize: 12, color: "#6A6C6A" }}>{t.sessiz_bas === t.sessiz_bit ? "Sessiz saat yok" : `${ss(t.sessiz_bas ?? 0)}–${ss(t.sessiz_bit ?? 0)}`}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
