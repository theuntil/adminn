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
import BosDurum from "@/components/admin/ortak/BosDurum";

import { kutuHedefi, type KutuSatiri, type Tercihler, type TurTercihi } from "@/lib/bildirim-kutu";
import { bildirimSil, KUTU_OLAYI, kutuListesi, okunduSay, tercihKaydet, tercihleriGetir } from "./islemler";
import { Anahtar, apiOku, Iskelet, Satir, siteKoku, TurSimgesi } from "./ortak";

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
      <div role="tablist" aria-label="Bildirim kutusu" style={{ display: "flex", gap: 6, padding: 4, borderRadius: 999, background: "var(--kb-notr, #EDF0EA)", alignSelf: "flex-start" }}>
        {sekmeler.map(([k, ad]) => (
          <button key={k} type="button" role="tab" aria-selected={sekme === k}
            onClick={() => api?.go("kutu", k === "kutu" ? null : k)}
            style={{ height: 36, padding: "0 16px", borderRadius: 999, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
              background: sekme === k ? "var(--kb-ana, #163300)" : "transparent", color: sekme === k ? "#fff" : "var(--kb-ana, #163300)" }}>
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
  const [satirlar, setSatirlar] = React.useState<KutuSatiri[] | null>(null);
  const [sonraki, setSonraki] = React.useState<string | null>(null);
  const [okunmamis, setOkunmamis] = React.useState(0);
  const [hata, setHata] = React.useState<string | null>(null);
  const [devam, setDevam] = React.useState(false);
  const [simdi, setSimdi] = React.useState(() => Date.now());

  const yukle = React.useCallback(async (once: string | null) => {
    if (!sb) return;
    try {
      const l = await kutuListesi(sb, { limit: 30, once, okunmamis: false, tur: null });
      setSatirlar((eski) => (once && eski ? [...eski, ...l.satirlar.filter((s) => !eski.some((e) => e.id === s.id))] : l.satirlar));
      setSonraki(l.sonraki);
      setOkunmamis(l.okunmamis);
      setHata(null);
      setSimdi(Date.now());
    } catch (e) {
      setHata(e instanceof Error ? e.message : "Bildirimler alınamadı.");
    }
  }, [sb]);

  React.useEffect(() => { setSatirlar(null); void yukle(null); }, [yukle]);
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
        <span style={{ flex: "1 1 200px", fontSize: 14, color: "#454745" }}>
          {okunmamis > 0 ? <><b style={{ color: "var(--kb-ana, #163300)" }}>{okunmamis}</b> okunmamış bildirim</> : "Hepsi okundu"}
        </span>
        <button type="button" disabled={okunmamis === 0} onClick={() => void tumunuOku()}
          style={{ height: 38, padding: "0 16px", borderRadius: 999, border: "1px solid #E8EAE5", background: "#fff",
            color: okunmamis ? "var(--kb-ana, #163300)" : "#A1A3A0", fontSize: 14, fontWeight: 600, cursor: okunmamis ? "pointer" : "default", flex: "none" }}>
          Tümünü okundu say
        </button>
      </div>
      <section style={{ ...KART, padding: 8 }}>
        {hata ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: 28, textAlign: "center" }}>
            <span style={{ fontSize: 15, color: "#CB272F", fontWeight: 700 }}>Bildirimler alınamadı</span>
            <span style={{ fontSize: 13, color: "#454745" }}>{hata}</span>
            <button type="button" onClick={() => void yukle(null)}
              style={{ height: 36, padding: "0 16px", borderRadius: 999, border: "1px solid var(--kb-ana, #163300)", background: "#fff", color: "var(--kb-ana, #163300)", fontWeight: 600, cursor: "pointer" }}>
              Yeniden dene
            </button>
          </div>
        ) : satirlar === null ? (
          <Iskelet satir={5} />
        ) : satirlar.length === 0 ? (
          <BosDurum simge="plane" baslik="Bildirim yok" />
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
                  background: "#fff", color: "var(--kb-ana, #163300)", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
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
  const sessizYok = t.sessiz_bas === t.sessiz_bit;
  const pushDegis = (x: boolean) => {
    const onceki = t;
    setT({ ...t, push_acik: x });
    void kaydet("push_acik", { push_acik: x }, onceki);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* üstte iki eş kart: anlık bildirim ana anahtarı ve sessiz saatler */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", gap: 16 }}>
        <section style={{ ...KART, padding: 20, display: "flex", alignItems: "center", gap: 14 }}>
          <KanalSimgesi kanal="push" acik={t.push_acik} />
          <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ fontSize: 16, fontWeight: 700 }}>Anlık bildirimler</span>
            <span style={{ fontSize: 13, color: "#6A6C6A" }}>{t.push_acik ? "Açık" : "Kapalı"}</span>
          </span>
          <Anahtar acik={t.push_acik} etiket="Anlık bildirimler" degis={pushDegis} />
        </section>
        <section style={{ ...KART, padding: 20, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <KanalSimgesi kanal="sessiz" acik={!sessizYok} />
          <span style={{ flex: "1 1 120px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ fontSize: 16, fontWeight: 700 }}>Sessiz saatler</span>
            <span style={{ fontSize: 13, color: "#6A6C6A" }}>{sessizYok ? "Yok" : `${ss(t.sessiz_bas ?? 0)} – ${ss(t.sessiz_bit ?? 0)}`}</span>
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {(["sessiz_bas", "sessiz_bit"] as const).map((k, i) => (
              <React.Fragment key={k}>
                {i === 1 ? <span aria-hidden="true" style={{ color: "#A1A3A0" }}>–</span> : null}
                <select value={t[k] ?? 0} aria-label={i === 0 ? "Sessiz saat başlangıcı" : "Sessiz saat bitişi"}
                  onChange={(e) => {
                    const onceki = t;
                    const yeni = { ...t, [k]: Number(e.target.value) };
                    setT(yeni);
                    void kaydet("sessiz", { sessiz_bas: yeni.sessiz_bas ?? 0, sessiz_bit: yeni.sessiz_bit ?? 0 }, onceki);
                  }}
                  style={{ height: 40, padding: "0 10px", borderRadius: 12, border: "1px solid #DADDD6", background: "var(--kb-notr-acik, #F6F7F4)", fontSize: 14, fontWeight: 600, color: "var(--kb-ana, #163300)" }}>
                  {SAATLER.map((h) => <option key={h} value={h}>{ss(h)}</option>)}
                </select>
              </React.Fragment>
            ))}
          </span>
        </section>
      </div>

      {/* tür kartları: her kartta aynı üç kanal, aynı yerde (olmayan kanal soluk) */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,340px),1fr))", gap: 12 }}>
        {turler.map(([kod, v]: [string, TurTercihi]) => (
          <div key={kod} style={{ ...KART, padding: 16, display: "flex", flexDirection: "column", gap: 14,
            opacity: mesgul && mesgul.startsWith(kod) ? 0.6 : 1 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
              <TurSimgesi tur={kod} boyut={40} />
              <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}>{v.ad}</span>
              {v.kapatilamaz ? (
                <span role="img" title="Kapatılamaz" aria-label="Kapatılamaz" style={{ color: "#6A6C6A", display: "grid", placeItems: "center" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" />
                  </svg>
                </span>
              ) : null}
            </span>
            <span style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8 }}>
              <KanalDugmesi kanal="kutu" tur={v.ad} acik={v.uygulama} kilitli={v.kapatilamaz} degis={(x) => kanal(kod, "uygulama", x)} />
              <KanalDugmesi kanal="push" tur={v.ad} acik={v.push && v.uygulama} kilitli={!v.uygulama} yok={!v.push_mumkun} degis={(x) => kanal(kod, "push", x)} />
              <KanalDugmesi kanal="eposta" tur={v.ad} acik={v.eposta && v.uygulama} kilitli={!v.uygulama} yok={!v.eposta_mumkun} degis={(x) => kanal(kod, "eposta", x)} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const KANAL: Record<"kutu" | "push" | "eposta" | "sessiz", { ad: string; yol: string }> = {
  kutu: { ad: "Kutu", yol: "M4 13h4l2 3h4l2-3h4M5 5h14l1 8v6H4v-6z" },
  push: { ad: "Push", yol: "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2" },
  eposta: { ad: "E-posta", yol: "M3 6h18v12H3zM3 7l9 6 9-6" },
  sessiz: { ad: "Sessiz", yol: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" },
};

function KanalSimgesi({ kanal, acik }: { kanal: keyof typeof KANAL; acik: boolean }) {
  return (
    <span aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 14, flex: "none", display: "grid", placeItems: "center",
      background: acik ? "var(--kb-yumusak, #E2F6D5)" : "#F0F1EE", color: acik ? "var(--kb-ana, #163300)" : "#6A6C6A" }}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d={KANAL[kanal].yol} /></svg>
    </span>
  );
}

/** Kanal aç/kapa düğmesi: simge + ad; açıkken dolu. Olmayan kanal (yok) aynı yerde soluk durur. */
function KanalDugmesi({ kanal, tur, acik, kilitli, yok, degis }: {
  kanal: "kutu" | "push" | "eposta"; tur: string; acik: boolean; kilitli?: boolean; yok?: boolean; degis: (v: boolean) => void;
}) {
  const k = KANAL[kanal];
  const etiket = `${tur}: ${kanal === "kutu" ? "kutu" : kanal === "push" ? "push" : "e-posta"}`;
  if (yok) {
    return (
      /* 63: soluk yazı okunmuyordu (1,7:1): yazı okunur gri, "yok" kesik çizgi ve üstü çizili addan anlaşılır */
      <span title={`Bu türde ${k.ad.toLowerCase()} yok`} aria-label={`${etiket}: bu türde yok`} role="img"
        style={{ height: 38, borderRadius: 12, border: "1px dashed #C9CCC5", color: "#737573", textDecoration: "line-through",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 13, fontWeight: 600 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={k.yol} /></svg>
        {k.ad}
      </span>
    );
  }
  return (
    <button type="button" role="switch" aria-checked={acik} aria-label={etiket} disabled={kilitli}
      title={kilitli ? `${etiket} (değiştirilemez)` : etiket}
      onClick={() => { if (!kilitli) degis(!acik); }}
      style={{ height: 38, borderRadius: 12, border: `1.5px solid ${acik ? "var(--kb-ana, #163300)" : "#DADDD6"}`,
        background: acik ? "var(--kb-ana, #163300)" : "#fff", color: acik ? "#fff" : "#6A6C6A", opacity: kilitli ? 0.55 : 1,
        display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 13, fontWeight: 600,
        cursor: kilitli ? "not-allowed" : "pointer", transition: "background .2s, color .2s, border-color .2s", minWidth: 0 }}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={k.yol} /></svg>
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{k.ad}</span>
    </button>
  );
}
