"use client";
/**
 * Üst çubuktaki zil (yama 313): KİŞİSEL bildirim kutusu.
 *
 * Eskiden zil anlık bildirim (push) yönetim sayfasına gidiyordu; artık
 * herkesin (yönetici, yazar, reklam hesabı) kendi kutusunu açıyor.
 * Push yönetimi menüde (Sistem › Bildirimler) kalıyor.
 *
 *  • Rozet: okunmamış sayısı (bildirim_okunmamis_sayi)
 *  • Açılır liste: son 10 bildirim (35: süzgeç yok; dışarı tıklayınca, Esc'de ve sayfa değişince kapanır — useDisariKapat)
 *  • 68: kutu açılınca bütün bildirimler okundu sayılır (rozet sıfırlanır); açıkken gelen de. Bu açılışta yeni olanlar
 *    kutu kapanana dek yeni görünür (hangisinin yeni olduğu kaybolmaz)
 *  • Canlı: Realtime sinyali varsa anında; yoksa 30 sn yoklama + sekmeye dönüş
 *  • 61: yeni bildirim masaüstünde sağ altta anlık kart olur (AnlikBildirim); aynı istek okunmamış sayısını da verir
 */
import React from "react";

import { useDisariKapat } from "@/components/admin/ortak/acilir";
import { kutuHedefi, rozet, type KutuSatiri } from "@/lib/bildirim-kutu";
import { KUTU_OLAYI, kutuListesi, okunduSay, okunmamisSayisi, sinyalDinle } from "./islemler";
import { apiOku, Bos, Iskelet, Satir, siteKoku } from "./ortak";
import { useAnlikBildirim } from "./AnlikBildirim";

const YOKLAMA_MS = 30_000;

export default function KutuZili(props: { api?: unknown }) {
  const api = apiOku(props.api);
  const [acik, setAcik] = React.useState(false);
  const [sayi, setSayi] = React.useState(0);
  const [satirlar, setSatirlar] = React.useState<KutuSatiri[] | null>(null);
  const [hata, setHata] = React.useState<string | null>(null);
  const [simdi, setSimdi] = React.useState(() => Date.now());
  /* dar ekranda kutu zilin altına değil ekranın iki yanına yaslanır (zil sağ kenarda değil) */
  const [konum, setKonum] = React.useState<React.CSSProperties | null>(null);
  const kutu = React.useRef<HTMLDivElement | null>(null);
  const dugme = React.useRef<HTMLButtonElement | null>(null);
  const acikRef = React.useRef(false);
  acikRef.current = acik;
  /* 68: bu açılışta okunmamış görülenler (kapanana dek yeni görünür) ve okundu isteği sürüyor mu */
  const yeniler = React.useRef<Set<string>>(new Set());
  const okutuluyor = React.useRef(false);
  const [oturumYeni, setOturumYeni] = React.useState(0);

  const ben = api?.ben() ?? null;
  const benId = ben?.id ?? null;
  const sb = api?.sb() ?? null;

  const listeyiYukle = React.useCallback(async () => {
    if (!sb) return;
    try {
      const l = await kutuListesi(sb, { limit: 10, okunmamis: false, tur: null });
      if (acikRef.current) for (const s of l.satirlar) if (!s.okundu) yeniler.current.add(s.id);
      setSatirlar(l.satirlar);
      setSayi(l.okunmamis);
      setHata(null);
      setSimdi(Date.now());
      /* 68: kutu açıkken bütün bildirimler okundu sayılır (açıkken gelen de); olmazsa bir sonraki açılışta yeniden */
      if (acikRef.current && l.okunmamis > 0 && !okutuluyor.current) {
        setOturumYeni((n) => Math.max(n, l.okunmamis));
        okutuluyor.current = true;
        try {
          await okunduSay(sb, null);
          setSayi(0);
        } catch {
          /* rozet yerinde kalır */
        } finally {
          okutuluyor.current = false;
        }
      }
    } catch (e) {
      setHata(e instanceof Error ? e.message : "Bildirimler alınamadı.");
    }
  }, [sb]);

  /* 61: anlık kartlar — tıklanınca okundu sayılır ve zil ile aynı hedefe gidilir */
  const apiRef = React.useRef(api);
  apiRef.current = api;
  const anlik = useAnlikBildirim({
    sb, benId,
    okundu: (s) => {
      if (!sb || s.okundu) return;
      setSayi((n) => Math.max(0, n - 1));
      setSatirlar((l) => (l ? l.map((x) => (x.id === s.id ? { ...x, okundu: true } : x)) : l));
      void okunduSay(sb, [s.id]).catch(() => undefined);
    },
    git: (s) => {
      const a = apiRef.current, b = a?.ben();
      if (!a || !b) return;
      const h = kutuHedefi(s, b.izinler, siteKoku());
      if (h.tur === "panel") a.go(h.rota.page, h.rota.id);
      else if (h.tur === "site") window.open(h.adres, "_blank", "noopener,noreferrer");
      else a.go("kutu", null);
    },
  });
  const { kontrol } = anlik;

  const sayiyiYukle = React.useCallback(async () => {
    if (!sb) return;
    /* 61: son bildirimler + okunmamış sayısı tek istekte (yeni olanlar kart olur); olmazsa yalnız sayı */
    const n = await kontrol();
    if (n !== null) setSayi(n);
    else {
      try {
        setSayi(await okunmamisSayisi(sb));
      } catch {
        /* sayaç alınamadı: rozet eski değerinde kalır, liste açılınca yeniden denenir */
      }
    }
    if (acikRef.current) void listeyiYukle();
  }, [sb, listeyiYukle, kontrol]);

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

  /* açılınca liste; kapanınca bu açılışın "yeni" işaretleri düşer */
  React.useEffect(() => {
    if (!sb) return;
    if (acik) { void listeyiYukle(); return; }
    yeniler.current = new Set();
    setOturumYeni(0);
    setSatirlar((l) => (l ? l.map((s) => (s.okundu ? s : { ...s, okundu: true })) : l));
  }, [acik, sb, listeyiYukle]);
  /* dışarı tıklama, Esc ve sayfa değişimi kapatır */
  useDisariKapat(acik, () => setAcik(false), kutu);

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

  return (
    <div ref={kutu} style={{ position: "relative", flex: "none" }}>
      {anlik.dugum}
      <button
        ref={dugme}
        type="button"
        onClick={() => setAcik((a) => !a)}
        aria-haspopup="dialog"
        aria-expanded={acik}
        aria-label={sayi > 0 ? `Bildirimler, ${sayi} okunmamış` : "Bildirimler"}
        title="Bildirimler"
        style={{ position: "relative", width: 40, height: 40, borderRadius: 999, border: "none",
          background: acik ? "var(--kb-notr-koyu, #E2E7DD)" : "var(--kb-notr, #EDF0EA)", color: "var(--kb-ana, #163300)", display: "grid", placeItems: "center", cursor: "pointer" }}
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
          <div
            role="dialog"
            aria-label="Bildirimler"
            style={{ position: "absolute", right: -52, top: 52, zIndex: 41, width: 420, maxWidth: "calc(100vw - 24px)",
              background: "#fff", border: "1px solid #E8EAE5", borderRadius: 24, boxShadow: "0 20px 50px rgba(14,15,12,.16)",
              padding: 16, display: "flex", flexDirection: "column", gap: 10, animation: "pageIn .2s ease both", ...konum }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 6px 6px" }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: "#0E0F0C", flex: 1 }}>
                Bildirimler{Math.max(sayi, oturumYeni) > 0 ? <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 700, color: "var(--kb-ana, #163300)", background: "var(--kb-yumusak, #E2F6D5)", borderRadius: 999, padding: "2px 8px" }}>{Math.max(sayi, oturumYeni)} yeni</span> : null}
              </span>
            </div>
            <div style={{ maxHeight: konum ? "calc(100vh - 240px)" : 440, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
              {hata ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "24px 16px", textAlign: "center" }}>
                  <span style={{ fontSize: 14, color: "#CB272F", fontWeight: 600 }}>Bildirimler alınamadı</span>
                  <span style={{ fontSize: 13, color: "#454745" }}>{hata}</span>
                  <button type="button" onClick={() => void listeyiYukle()}
                    style={{ height: 34, padding: "0 14px", borderRadius: 999, border: "1px solid var(--kb-ana, #163300)", background: "#fff", color: "var(--kb-ana, #163300)", fontWeight: 600, cursor: "pointer" }}>
                    Yeniden dene
                  </button>
                </div>
              ) : satirlar === null ? (
                <Iskelet />
              ) : satirlar.length === 0 ? (
                <Bos baslik="Bildirim yok" />
              ) : (
                satirlar.map((s) => <Satir key={s.id} s={yeniler.current.has(s.id) ? { ...s, okundu: false } : s} simdi={simdi} turAdi={false} ac={() => satiraGit(s)} />)
              )}
            </div>
            <div style={{ display: "flex", gap: 10, padding: "12px 2px 0", borderTop: "1px solid #F0F1EE" }}>
              <button type="button" onClick={() => { setAcik(false); api.go("kutu", null); }}
                style={{ flex: 1, height: 40, borderRadius: 999, border: "none", background: "var(--kb-vurgu, #9FE870)", color: "var(--kb-ana, #163300)", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                Tümünü gör
              </button>
              <button type="button" onClick={() => { setAcik(false); api.go("kutu", "tercihler"); }}
                style={{ height: 40, padding: "0 16px", borderRadius: 999, border: "1px solid #E8EAE5", background: "#fff", color: "var(--kb-ana, #163300)", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                Tercihler
              </button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
