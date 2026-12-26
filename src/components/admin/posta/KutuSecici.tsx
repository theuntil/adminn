"use client";
/**
 * 53 — Mail › KUTU SEÇİCİ ve KUTU AYARLARI.
 *
 * Seçici: sol üstteki kutu kartına basınca altından AYNI GENİŞLİKTE, hızlı ama yumuşak açılan, buzlu (yarı saydam,
 * bulanık) bir liste; her satır kişi kartı gibi: solda avatar (sahibin profil fotoğrafı; yoksa baş harf), sağda ad ve
 * adres. Telefonda üst satırdaki avatar düğmesinden açılır, ekran genişliğinde. Ok tuşları, Enter, Esc; dışarı basınca
 * kapanır. Başkasının kişisel kutusu (yönetici) doğrudan, salt okunur açılır (useWebPosta.kutuSec).
 * 61: satırda okunmamış posta sayısı yuvarlak rozette (yalnız kişinin kendi, bağlı olduğu ve üyesi olduğu kutularda);
 * seçili satırın ve buzlu listenin yeşil tonu hafifledi (tema rengiyle).
 *
 * Ayarlar (kutu başına, kişinin kendisi için): görünen ad, imza, "Sitenin şablonuyla gönder" (öntanımlı açık) —
 * posta_ayar_yaz; kaydedilince yeni bilet alınır, sonraki gönderim yeni ayarla gider.
 */
import React from "react";
import { Pencere } from "@/components/admin/ortak/AdimliPencere";
import { hata, type PostaApi } from "./ortak";

export interface KutuSecenegi {
  adres: string;
  /** kartta görünen ad (kendi kutusu: kişinin adı; ortak: kutunun adı; başkası: sahibi) */
  ad: string;
  /** küçük satır: Posta kutum · Ortak kutu · Personel kutusu */
  etiket: string;
  /** profil fotoğrafının tam adresi */
  avatar: string | null;
  kilitli: boolean;
  /** 61: gelen kutusundaki okunmamış posta (bilinmiyorsa null) */
  okunmamis?: number | null;
}

const R = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", yazi: "#0E0F0C", gri: "#454745", soluk: "#6A6C6A", zemin: "var(--kb-notr-acik, #F6F7F4)", kul: "var(--kb-notr, #EDF0EA)",
  /* 61: seçili satırın tonu bir tık hafif */
  sec: "var(--kb-sec, #F1F8EB)" };

/** 61: okunmamış rozeti (999+) */
function Rozet({ n, etiket }: { n: number; etiket: string }) {
  return (
    <span aria-label={etiket} title={etiket} style={{ minWidth: 22, height: 22, padding: "0 7px", boxSizing: "border-box", borderRadius: 999, flex: "none",
      display: "inline-grid", placeItems: "center", background: R.koyu, color: "#fff", fontSize: 12, fontWeight: 700, lineHeight: 1,
      fontVariantNumeric: "tabular-nums" }}>{n > 999 ? "999+" : n.toLocaleString("tr-TR")}</span>
  );
}
const ACILIS_MS = 200;

function basHarf(s: string): string {
  return (s.trim()[0] ?? "?").toLocaleUpperCase("tr");
}

export function KutuAvatari({ ad, url, boyut }: { ad: string; url: string | null; boyut: number }) {
  const [bozuk, setBozuk] = React.useState(false);
  React.useEffect(() => setBozuk(false), [url]);
  return (
    <span aria-hidden style={{ width: boyut, height: boyut, borderRadius: 999, flex: "none", overflow: "hidden", display: "grid", placeItems: "center",
      background: R.koyu, color: R.acik, fontSize: Math.round(boyut * 0.38), fontWeight: 800 }}>
      {url && !bozuk
        ? <img src={url} alt="" onError={() => setBozuk(true)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        : basHarf(ad)}
    </span>
  );
}

const SIMGE = {
  asagi: "M6 9l6 6 6-6",
  tamam: "M5 12.5l4.5 4.5L19 7",
  kilit: "M6 11h12v10H6zM9 11V7a3 3 0 0 1 6 0v4",
  ayar: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
};

function Simge({ d, boyut = 16, kalin = 2 }: { d: string; boyut?: number; kalin?: number }) {
  return (
    <svg aria-hidden width={boyut} height={boyut} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={kalin} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
      <path d={d} />
    </svg>
  );
}

export function KutuSecici({ secili, etiket, secenekler, sec, ayarlar, dar }: {
  secili: KutuSecenegi | null;
  /** kartın üst satırı (Posta kutum · Ortak kutu · Görüntülenen kutu) */
  etiket: string;
  secenekler: readonly KutuSecenegi[];
  sec: (adres: string) => void;
  /** kutu ayarları (kendi ya da ortak kutusu; salt okunurda yok) */
  ayarlar: (() => void) | null;
  /** telefon: üst satırda avatar düğmesi, liste ekran genişliğinde */
  dar: boolean;
}) {
  const [acik, setAcik] = React.useState(false);
  const [kapaniyor, setKapaniyor] = React.useState(false);
  const kap = React.useRef<HTMLDivElement | null>(null);
  const tetik = React.useRef<HTMLButtonElement | null>(null);
  const liste = React.useRef<HTMLDivElement | null>(null);
  const [ust, setUst] = React.useState(0);
  const zaman = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const secilebilir = secenekler.length > 1 || (secenekler.length === 1 && secenekler[0]!.adres !== secili?.adres);
  const menulu = secilebilir || !!ayarlar;

  const kapat = React.useCallback((odak = true) => {
    if (!acik) return;
    setKapaniyor(true);
    if (zaman.current) clearTimeout(zaman.current);
    zaman.current = setTimeout(() => { setAcik(false); setKapaniyor(false); }, 150);
    if (odak) tetik.current?.focus({ preventScroll: true });
  }, [acik]);
  const ac = () => {
    if (!menulu) return;
    if (zaman.current) clearTimeout(zaman.current);
    setKapaniyor(false);
    if (dar && tetik.current) setUst(Math.round(tetik.current.getBoundingClientRect().bottom + 8));
    setAcik(true);
  };
  React.useEffect(() => () => { if (zaman.current) clearTimeout(zaman.current); }, []);

  /* dışarı basınca, kaydırınca (telefon) ya da başka yere odaklanınca kapanır */
  React.useEffect(() => {
    if (!acik || kapaniyor) return;
    const disari = (e: PointerEvent) => { if (kap.current && !kap.current.contains(e.target as Node)) kapat(false); };
    document.addEventListener("pointerdown", disari, true);
    return () => document.removeEventListener("pointerdown", disari, true);
  }, [acik, kapaniyor, kapat]);

  /* açılınca seçili satıra (yoksa ilk satıra) odak */
  React.useEffect(() => {
    if (!acik || kapaniyor) return;
    const l = liste.current;
    const hedef = l?.querySelector<HTMLElement>('[aria-checked="true"]') ?? l?.querySelector<HTMLElement>("[data-satir]");
    hedef?.focus({ preventScroll: true });
  }, [acik, kapaniyor]);

  const tus = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const satirlar = [...(liste.current?.querySelectorAll<HTMLElement>("[data-satir]") ?? [])].filter((x) => !(x as HTMLButtonElement).disabled);
    const i = satirlar.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); kapat(); return; }
    if (e.key === "Tab") { kapat(false); return; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!satirlar.length) return;
      const n = e.key === "ArrowDown" ? (i + 1) % satirlar.length : (i <= 0 ? satirlar.length - 1 : i - 1);
      satirlar[n]!.focus({ preventScroll: false });
    }
    if (e.key === "Home" || e.key === "End") { e.preventDefault(); satirlar[e.key === "Home" ? 0 : satirlar.length - 1]?.focus(); }
  };

  const panel = acik ? (
    <div ref={liste} role="menu" aria-label="Posta kutuları" onKeyDown={tus} className="kb-kutu-liste" data-kapaniyor={kapaniyor ? "1" : "0"}
      style={{
        position: dar ? "fixed" : "absolute", zIndex: 60, ...(dar ? { left: 12, right: 12, top: ust } : { left: 0, right: 0, top: "calc(100% + 8px)" }),
        maxHeight: dar ? `calc(100dvh - ${ust + 16}px)` : 380, overflowY: "auto", padding: 6, borderRadius: 22,
        background: "rgba(255,255,255,.84)", backdropFilter: "saturate(1.15) blur(18px)", WebkitBackdropFilter: "saturate(1.15) blur(18px)",
        border: "1px solid rgba(14,15,12,.08)", boxShadow: "0 18px 44px rgba(14,15,12,.16), 0 2px 8px rgba(14,15,12,.06)",
        transformOrigin: "top center", display: "flex", flexDirection: "column", gap: 2,
      }}>
      {secenekler.map((k) => {
        const on = k.adres === secili?.adres;
        return (
          <button key={k.adres} type="button" role="menuitemradio" aria-checked={on} data-satir="" disabled={k.kilitli}
            onClick={() => { kapat(false); if (!on) sec(k.adres); }} className="kb-kutu-satir"
            style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", minWidth: 0, padding: "8px 10px", borderRadius: 16, border: "none",
              background: on ? R.sec : "transparent", textAlign: "left", cursor: k.kilitli ? "not-allowed" : "pointer", fontFamily: "inherit", color: R.yazi,
              opacity: k.kilitli ? 0.55 : 1 }}>
            <KutuAvatari ad={k.ad || k.adres} url={k.avatar} boyut={38} />
            <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{k.ad || k.adres}</span>
              <span style={{ fontSize: 13, color: R.soluk, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{k.adres}</span>
              {/* 61: paylaşılan ve ortak kutularda türü (Paylaşılan kutu · yalnız okuma, Ortak kutu); kendi ve personel kutusu adından belli */}
              {k.etiket && k.etiket !== "Posta kutum" && k.etiket !== "Personel kutusu" ? (
                <span style={{ fontSize: 12, fontWeight: 600, color: R.gri, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{k.etiket}</span>
              ) : null}
            </span>
            {!k.kilitli && k.okunmamis ? <Rozet n={k.okunmamis} etiket={`${k.okunmamis.toLocaleString("tr-TR")} okunmamış posta`} /> : null}
            {k.kilitli ? <span style={{ color: R.soluk }}><Simge d={SIMGE.kilit} boyut={15} /></span>
              : on ? <span style={{ width: 22, height: 22, borderRadius: 999, background: "var(--kb-vurgu, #9FE870)", color: R.koyu, display: "grid", placeItems: "center", flex: "none" }}><Simge d={SIMGE.tamam} boyut={12} kalin={3.2} /></span>
                : null}
          </button>
        );
      })}
      {ayarlar ? (
        <>
          {secenekler.length ? <span aria-hidden style={{ height: 1, background: "rgba(14,15,12,.08)", margin: "4px 8px" }} /> : null}
          <button type="button" role="menuitem" data-satir="" onClick={() => { kapat(false); ayarlar(); }} className="kb-kutu-satir"
            style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "10px 12px", borderRadius: 16, border: "none", background: "transparent",
              textAlign: "left", cursor: "pointer", fontFamily: "inherit", color: R.koyu, fontSize: 14, fontWeight: 600 }}>
            <span style={{ width: 38, height: 38, borderRadius: 999, background: R.kul, display: "grid", placeItems: "center", flex: "none" }}><Simge d={SIMGE.ayar} boyut={17} kalin={1.8} /></span>
            Kutu ayarları
          </button>
        </>
      ) : null}
    </div>
  ) : null;

  const ad = secili?.ad || secili?.adres || "Kutu yok";
  if (dar) {
    return (
      <div ref={kap} style={{ position: "relative", flex: "none" }}>
        <button ref={tetik} type="button" onClick={() => (acik ? kapat() : ac())} aria-haspopup={menulu ? "menu" : undefined} aria-expanded={menulu ? acik : undefined}
          aria-label={`Posta kutusu: ${secili?.adres ?? "yok"}`} title={secili?.adres ?? undefined}
          style={{ width: 44, height: 44, borderRadius: 999, border: "none", padding: 0, background: "transparent", cursor: menulu ? "pointer" : "default", position: "relative" }}>
          <KutuAvatari ad={ad} url={secili?.avatar ?? null} boyut={44} />
          {menulu ? (
            <span aria-hidden style={{ position: "absolute", right: -2, bottom: -2, width: 18, height: 18, borderRadius: 999, background: "#fff", color: R.koyu,
              boxShadow: "0 1px 4px rgba(14,15,12,.18)", display: "grid", placeItems: "center" }}><Simge d={SIMGE.asagi} boyut={11} kalin={2.6} /></span>
          ) : null}
        </button>
        {panel}
      </div>
    );
  }
  return (
    <div ref={kap} style={{ position: "relative", flex: "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: 6, borderRadius: 22, background: R.zemin }}>
        <button ref={tetik} type="button" onClick={() => (acik ? kapat() : ac())} aria-haspopup={menulu ? "menu" : undefined}
          aria-expanded={menulu ? acik : undefined} title={secilebilir ? "Kutu değiştir" : menulu ? "Kutu ayarları" : undefined} className="kb-kutu-kart"
          style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 12, padding: 6, borderRadius: 16, border: "none", background: "transparent",
            cursor: menulu ? "pointer" : "default", textAlign: "left", fontFamily: "inherit", color: R.yazi }}>
          <KutuAvatari ad={ad} url={secili?.avatar ?? null} boyut={40} />
          <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
            <span style={{ fontSize: 12, color: R.soluk }}>{etiket}</span>
            <span style={{ fontSize: 14, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{secili?.adres ?? "Kutu yok"}</span>
          </span>
          {menulu ? (
            <span aria-hidden style={{ color: R.gri, display: "grid", placeItems: "center", transition: `transform ${ACILIS_MS}ms cubic-bezier(.22,1,.36,1)`,
              transform: acik && !kapaniyor ? "rotate(180deg)" : "none" }}><Simge d={SIMGE.asagi} boyut={16} kalin={2.2} /></span>
          ) : null}
        </button>
      </div>
      {panel}
    </div>
  );
}

/* ── kutu ayarları ──────────────────────────────────────────────── */

export function KutuAyarlari({ api, adres, varsayilanAd, ayar, kapat, kaydedildi }: {
  api: PostaApi;
  adres: string;
  /** görünen ad boşken postada görünen (kişinin adı ya da kutunun adı) */
  varsayilanAd: string;
  ayar: { gorunenAd: string | null; imza: string | null; sablon: boolean; gizlilik?: boolean } | null;
  kapat: () => void;
  /** kaydedildi: kutu listesi ve bilet tazelenir */
  kaydedildi: () => void;
}) {
  const [ad, setAd] = React.useState(ayar?.gorunenAd ?? "");
  const [imza, setImza] = React.useState(ayar?.imza ?? "");
  const [sablon, setSablon] = React.useState(ayar?.sablon ?? true);
  /* 68: mail gizliliği (uzak görselleri gizle) — öntanımlı kapalı; ayrı kayıt (posta_gizlilik_yaz) */
  const [gizlilik, setGizlilik] = React.useState(ayar?.gizlilik ?? false);
  const [mesgul, setMesgul] = React.useState(false);
  const [hataMetni, setHataMetni] = React.useState<string | null>(null);
  const gizlilikDegisti = gizlilik !== (ayar?.gizlilik ?? false);
  const ayarDegisti = ad.trim() !== (ayar?.gorunenAd ?? "") || imza.trim() !== (ayar?.imza ?? "").trim() || sablon !== (ayar?.sablon ?? true);
  const degisti = ayarDegisti || gizlilikDegisti;

  const kaydet = async () => {
    if (mesgul) return;
    const a = ad.trim();
    if (a.length > 80 || /[<>"\r\n]/.test(a)) { setHataMetni("Görünen ad en çok 80 karakter; < > \" içermemeli."); return; }
    if (imza.length > 2000) { setHataMetni("İmza en çok 2000 karakter."); return; }
    setMesgul(true);
    setHataMetni(null);
    try {
      const sb = api.sb();
      if (!sb) throw new Error("Oturum yok; sayfayı yenileyip yeniden dene.");
      if (gizlilikDegisti) {
        const { error } = await sb.rpc("posta_gizlilik_yaz", { p_adres: adres, p_acik: gizlilik });
        if (error) throw error;
      }
      if (ayarDegisti) {
        const { error } = await sb.rpc("posta_ayar_yaz", { p_adres: adres, p_gorunen_ad: a || null, p_imza: imza.trim() || null, p_sablon: sablon });
        if (error) throw error;
      }
      api.toast("success", "Kutu ayarları kaydedildi");
      kaydedildi();
      kapat();
    } catch (e) {
      setHataMetni(hata(e));
    } finally {
      setMesgul(false);
    }
  };

  const girdi: React.CSSProperties = { width: "100%", boxSizing: "border-box", borderRadius: 12, border: "1px solid #C9CCC5", fontSize: 16, outline: "none", fontFamily: "inherit", color: R.yazi, background: "#fff" };
  return (
    <Pencere etiket="Kutu ayarları" baslik="Kutu ayarları" altBaslik={adres} kapat={mesgul ? () => undefined : kapat}
      ikincil={{ metin: "Vazgeç", tikla: kapat, kapali: mesgul }}
      birincil={{ metin: "Kaydet", tikla: () => void kaydet(), mesgul, kapali: !degisti }}>
      <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>Görünen ad</span>
        <input value={ad} onChange={(e) => { setAd(e.target.value); setHataMetni(null); }} maxLength={80} placeholder={varsayilanAd || "Görünen ad"}
          className="kb-girdi" style={{ ...girdi, height: 52, padding: "0 16px" }} />
      </label>
      <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>İmza</span>
        <textarea value={imza} onChange={(e) => { setImza(e.target.value); setHataMetni(null); }} rows={4} maxLength={2000}
          placeholder={`—\n${varsayilanAd || "Adın"}\n${adres}`} className="kb-girdi"
          style={{ ...girdi, padding: "14px 16px", resize: "vertical", lineHeight: 1.5 }} />
      </label>
      {([["Sitenin posta şablonuyla gönder", sablon, () => setSablon((x) => !x)],
        ["Mail gizliliği", gizlilik, () => setGizlilik((x) => !x)]] as const).map(([etiket, acik, degis]) => (
        <button key={etiket} type="button" role="switch" aria-checked={acik} onClick={degis}
          style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 16, border: "none", background: R.zemin, cursor: "pointer",
            textAlign: "left", fontFamily: "inherit", color: R.yazi }}>
          <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>{etiket}</span>
            {etiket === "Mail gizliliği" ? <span style={{ fontSize: 13, color: R.gri, lineHeight: 1.4 }}>Uzak görseller gizlenir</span> : null}
          </span>
          <span aria-hidden style={{ width: 44, height: 26, borderRadius: 999, background: acik ? R.koyu : "#C9CCC5", position: "relative", flex: "none", transition: "background-color .18s ease" }}>
            <span style={{ position: "absolute", top: 3, left: 3, width: 20, height: 20, borderRadius: 999, background: "#fff", boxShadow: "0 1px 3px rgba(14,15,12,.25)",
              transform: acik ? "translateX(18px)" : "none", transition: "transform .2s cubic-bezier(.22,1,.36,1)" }} />
          </span>
        </button>
      ))}
      {hataMetni ? <span role="alert" style={{ fontSize: 14, color: "#A11F26", lineHeight: 1.45 }}>{hataMetni}</span> : null}
    </Pencere>
  );
}
