"use client";
/**
 * Üst çubuktaki zil (yama 313): KİŞİSEL bildirim kutusu.
 *
 * Eskiden zil anlık bildirim (push) yönetim sayfasına gidiyordu; artık
 * herkesin (yönetici, yazar, reklam hesabı) kendi kutusunu açıyor.
 * Push yönetimi menüde (Sistem › Bildirimler) kalıyor.
 *
 *  • Rozet: okunmamış sayısı (bildirim_okunmamis_sayi)
 *  • Açılır liste: son 10 bildirim, tür süzgeci, "tümünü okundu say"
 *  • Canlı: Realtime sinyali varsa anında; yoksa 30 sn yoklama + sekmeye dönüş
 */
import React from "react";

import { kutuHedefi, rozet, turSuzgecleri, type KutuSatiri, type Tercihler } from "@/lib/bildirim-kutu";
import { KUTU_OLAYI, kutuListesi, okunduSay, okunmamisSayisi, sinyalDinle, tercihleriGetir } from "./islemler";
import { apiOku, Bos, Cip, Iskelet, Satir, siteKoku } from "./ortak";

const YOKLAMA_MS = 30_000;

export default function KutuZili(props: { api?: unknown }) {
  const api = apiOku(props.api);
  const [acik, setAcik] = React.useState(false);
  const [sayi, setSayi] = React.useState(0);
  const [satirlar, setSatirlar] = React.useState<KutuSatiri[] | null>(null);
  const [hata, setHata] = React.useState<string | null>(null);
  const [suzgec, setSuzgec] = React.useState<string>("tum");
  const [tercih, setTercih] = React.useState<Tercihler | null>(null);
  /* süzgeç düğmeleri yalnız kutuda GÖRÜLEN türler (15 türün hepsi dar kutuya sığmıyor) */
  const [gorulen, setGorulen] = React.useState<string[]>([]);
  const [simdi, setSimdi] = React.useState(() => Date.now());
  /* dar ekranda kutu zilin altına değil ekranın iki yanına yaslanır (zil sağ kenarda değil) */
  const [konum, setKonum] = React.useState<React.CSSProperties | null>(null);
  const kutu = React.useRef<HTMLDivElement | null>(null);
  const dugme = React.useRef<HTMLButtonElement | null>(null);
  const acikRef = React.useRef(false);
  acikRef.current = acik;
  const suzgecRef = React.useRef(suzgec);
  suzgecRef.current = suzgec;

  const ben = api?.ben() ?? null;
  const benId = ben?.id ?? null;
  const sb = api?.sb() ?? null;

  const listeyiYukle = React.useCallback(async () => {
    if (!sb) return;
    const sz = suzgecRef.current;
    try {
      const l = await kutuListesi(sb, { limit: 10, okunmamis: sz === "okunmamis", tur: sz !== "tum" && sz !== "okunmamis" ? sz : null });
      setSatirlar(l.satirlar);
      setSayi(l.okunmamis);
      if (sz === "tum") setGorulen((g) => Array.from(new Set([...g, ...l.satirlar.map((s) => s.tur)])));
      setHata(null);
      setSimdi(Date.now());
    } catch (e) {
      setHata(e instanceof Error ? e.message : "Bildirimler alınamadı.");
    }
  }, [sb]);

  const sayiyiYukle = React.useCallback(async () => {
    if (!sb) return;
    try {
      setSayi(await okunmamisSayisi(sb));
    } catch {
      /* sayaç alınamadı: rozet eski değerinde kalır, liste açılınca yeniden denenir */
    }
    if (acikRef.current) void listeyiYukle();
  }, [sb, listeyiYukle]);

  /* ilk yükleme, canlı sinyal, yoklama, sekmeye dönüş, başka ekrandan değişiklik */
  React.useEffect(() => {
    if (!sb || !benId) return;
    void sayiyiYukle();
    const kapat = sinyalDinle(sb, benId, () => void sayiyiYukle());
    const z = window.setInterval(() => {
      if (document.visibilityState === "visible") void sayiyiYukle();
    }, YOKLAMA_MS);
    const gorunur = () => { if (document.visibilityState === "visible") void sayiyiYukle(); };
    const degisti = () => void sayiyiYukle();
    document.addEventListener("visibilitychange", gorunur);
    window.addEventListener("focus", gorunur);
    window.addEventListener(KUTU_OLAYI, degisti);
    return () => {
      kapat();
      window.clearInterval(z);
      document.removeEventListener("visibilitychange", gorunur);
      window.removeEventListener("focus", gorunur);
      window.removeEventListener(KUTU_OLAYI, degisti);
    };
    /* hesap değişince (başka hesapla giriş) yeniden kurulur */
  }, [sb, benId, sayiyiYukle]);

  /* açılınca liste ve tür süzgeçleri */
  React.useEffect(() => {
    if (!acik || !sb) return;
    void listeyiYukle();
    if (!tercih) void tercihleriGetir(sb).then(setTercih).catch(() => undefined);
  }, [acik, suzgec, sb, listeyiYukle, tercih]);

  /* açılınca ve ekran boyu değişince konum */
  React.useEffect(() => {
    if (!acik) return;
    const hesapla = () => {
      const r = dugme.current?.getBoundingClientRect();
      if (r && window.innerWidth < 520) setKonum({ position: "fixed", left: 12, right: 12, top: r.bottom + 10, width: "auto", maxWidth: "none" });
      else setKonum(null);
    };
    hesapla();
    window.addEventListener("resize", hesapla);
    return () => window.removeEventListener("resize", hesapla);
  }, [acik]);

  /* Esc kapatır, odak zile döner */
  React.useEffect(() => {
    if (!acik) return;
    const tus = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setAcik(false); dugme.current?.focus(); }
    };
    document.addEventListener("keydown", tus);
    return () => document.removeEventListener("keydown", tus);
  }, [acik]);

  if (!api || !ben || !sb) return null;

  const tumunuOku = async () => {
    try {
      await okunduSay(sb, null);
      setSatirlar((l) => (l ? l.map((s) => ({ ...s, okundu: true })) : l));
      setSayi(0);
    } catch (e) {
      api.toast("error", "İşaretlenemedi", e instanceof Error ? e.message : undefined);
    }
  };

  const satiraGit = (s: KutuSatiri) => {
    if (!s.okundu) {
      setSatirlar((l) => (l ? l.map((x) => (x.id === s.id ? { ...x, okundu: true } : x)) : l));
      setSayi((n) => Math.max(0, n - 1));
      void okunduSay(sb, [s.id]).catch(() => undefined);
    }
    setAcik(false);
    const h = kutuHedefi(s, ben.izinler, siteKoku());
    if (h.tur === "panel") api.go(h.rota.page, h.rota.id);
    else if (h.tur === "site") window.open(h.adres, "_blank", "noopener,noreferrer");
    else api.go("kutu", null);
  };

  const r = rozet(sayi);
  const suzgecler = turSuzgecleri(tercih).filter((t) => gorulen.includes(t.kod) || t.kod === suzgec);

  return (
    <div ref={kutu} style={{ position: "relative", flex: "none" }}>
      <button
        ref={dugme}
        type="button"
        onClick={() => setAcik((a) => !a)}
        aria-haspopup="dialog"
        aria-expanded={acik}
        aria-label={sayi > 0 ? `Bildirimler, ${sayi} okunmamış` : "Bildirimler"}
        title="Bildirimler"
        style={{ position: "relative", width: 40, height: 40, borderRadius: 999, border: "none",
          background: acik ? "#E2E7DD" : "#EDF0EA", color: "#163300", display: "grid", placeItems: "center", cursor: "pointer" }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0" />
        </svg>
        {r ? (
          <span aria-hidden="true" style={{ position: "absolute", top: -2, right: -4, minWidth: 18, height: 18, padding: "0 5px",
            borderRadius: 999, background: "#CB272F", color: "#fff", fontSize: 11, fontWeight: 700, lineHeight: "18px",
            textAlign: "center", border: "2px solid #fff", boxSizing: "content-box" }}>{r}</span>
        ) : null}
      </button>
      {acik ? (
        <>
          <div onClick={() => setAcik(false)} style={{ position: "fixed", inset: 0, zIndex: 40 }} />
          <div
            role="dialog"
            aria-label="Bildirimler"
            style={{ position: "absolute", right: -52, top: 52, zIndex: 41, width: 400, maxWidth: "calc(100vw - 24px)",
              background: "#fff", border: "1px solid #E8EAE5", borderRadius: 20, boxShadow: "0 20px 50px rgba(14,15,12,.16)",
              padding: 8, display: "flex", flexDirection: "column", gap: 6, animation: "pageIn .2s ease both", ...konum }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px 4px" }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: "#0E0F0C", flex: 1 }}>
                Bildirimler{sayi > 0 ? <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 700, color: "#163300", background: "#E2F6D5", borderRadius: 999, padding: "2px 8px" }}>{sayi} yeni</span> : null}
              </span>
              {sayi > 0 ? (
                <button type="button" onClick={() => void tumunuOku()}
                  style={{ border: "none", background: "transparent", color: "#163300", fontSize: 13, fontWeight: 600, cursor: "pointer", padding: "4px 6px", borderRadius: 8 }}>
                  Tümünü okundu say
                </button>
              ) : null}
            </div>
            <div style={{ display: "flex", gap: 6, overflowX: "auto", padding: "2px 10px 6px", scrollbarWidth: "none" }}>
              <Cip secili={suzgec === "tum"} etiket="Tümü" sec={() => setSuzgec("tum")} />
              <Cip secili={suzgec === "okunmamis"} etiket="Okunmamış" sec={() => setSuzgec("okunmamis")} />
              {suzgecler.map((t) => <Cip key={t.kod} secili={suzgec === t.kod} etiket={t.ad} sec={() => setSuzgec(t.kod)} />)}
            </div>
            <div style={{ maxHeight: konum ? "calc(100vh - 260px)" : 420, overflowY: "auto", display: "flex", flexDirection: "column", gap: 2 }}>
              {hata ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "24px 16px", textAlign: "center" }}>
                  <span style={{ fontSize: 14, color: "#CB272F", fontWeight: 600 }}>Bildirimler alınamadı</span>
                  <span style={{ fontSize: 13, color: "#454745" }}>{hata}</span>
                  <button type="button" onClick={() => void listeyiYukle()}
                    style={{ height: 34, padding: "0 14px", borderRadius: 999, border: "1px solid #163300", background: "#fff", color: "#163300", fontWeight: 600, cursor: "pointer" }}>
                    Yeniden dene
                  </button>
                </div>
              ) : satirlar === null ? (
                <Iskelet />
              ) : satirlar.length === 0 ? (
                <Bos baslik={suzgec === "tum" ? "Bildirim yok" : "Bu süzgeçte bildirim yok"} />
              ) : (
                satirlar.map((s) => <Satir key={s.id} s={s} simdi={simdi} turAdi={false} ac={() => satiraGit(s)} />)
              )}
            </div>
            <div style={{ display: "flex", gap: 8, padding: "8px 6px 4px", borderTop: "1px solid #F0F1EE" }}>
              <button type="button" onClick={() => { setAcik(false); api.go("kutu", null); }}
                style={{ flex: 1, height: 40, borderRadius: 999, border: "none", background: "#9FE870", color: "#163300", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                Tümünü gör
              </button>
              <button type="button" onClick={() => { setAcik(false); api.go("kutu", "tercihler"); }}
                style={{ height: 40, padding: "0 16px", borderRadius: 999, border: "1px solid #E8EAE5", background: "#fff", color: "#163300", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                Tercihler
              </button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
