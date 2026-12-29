"use client";
/**
 * Ayar ekranlarının ortak parçaları (31) — Wise biçimi: simgeli kartlar, anahtarlı satırlar, yan yana seçenek
 * kartları, birimli sayı alanı, etiket girdisi, çoklu seçim çipleri ve yapışkan kayıt çubuğu.
 *
 * Kullananlar: sağlayıcı Ayarlar sekmesi (manifestten), Haber botu genel ayarları, Piyasa gösterim ayarları.
 * Görsel dil: koyu yeşil #163300, açık yeşil #9FE870, nane #E2F6D5, yüzey #EDF0EA.
 */
import React from "react";

export const RENK = {
  koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", nane: "var(--kb-yumusak, #E2F6D5)", kul: "var(--kb-notr, #EDF0EA)", zemin: "var(--kb-notr-acik, #F6F7F4)", cizgi: "#E8EAE5", kenar: "#C9CCC5",
  gri: "#454745", soluk: "#6A6C6A", yazi: "#0E0F0C", kirmizi: "#CB272F", sari: "#6B4500", sariZemin: "#FFF1D1",
} as const;

/** 24×24 çizgi simgeleri (tek yol; alt yollar M ile) */
export const SIMGE = {
  cekim: "M4 4v6h6M20 20v-6h-6M5.6 15a7 7 0 0 0 12.6 2.2M18.4 9A7 7 0 0 0 5.8 6.8",
  filtre: "M4 5h16l-6 7.5V18l-4 2v-7.5z",
  gorsel: "M4 5h16v14H4zM4 15l4.5-4.5 4 4L15 12l5 5M15.5 9h.01",
  video: "M3 6h13v12H3zM16 10l5-3v10l-5-3",
  yayin: "M4 12l16-8-6 16-2.5-5.5z",
  saklama: "M3 6h18v4H3zM5 10v9h14v-9M10 14h4",
  kota: "M12 20a8 8 0 1 1 8-8M12 12l4-3.5M12 12h.01",
  calisma: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
  uyari: "M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 21h4",
  gonderim: "M3 6h18v12H3zM3 7l9 6 9-6",
  model: "M12 3l1.9 4.7L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6-4.6-1.9 4.6-1.8z",
  baglanti: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  guc: "M12 3v8M6.3 7.3a8 8 0 1 0 11.4 0",
  medya: "M4 7h4l2-2h4l2 2h4v12H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  kalkan: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  hesap: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  diger: "M4 6h9M17 6h3M4 12h3M11 12h9M4 18h12M20 18h0M15 4v4M9 10v4M18 16v4",
  piyasa: "M4 19V9M10 19V5M16 19v-7M22 19H2",
  serit: "M3 8h18v8H3zM7 12h.01M11 12h6",
  /* 32: Ayarlar › Güvenlik */
  kilit: "M6 11h12v10H6zM8 11V7a4 4 0 1 1 8 0v4M12 15v2",
  anahtar: "M8 16a4 4 0 1 1 3.9-5H21v3h-2v2h-3v-2h-4.1A4 4 0 0 1 8 16zM8 12h.01",
  /* 66: yapay zekâ ayarları */
  ceviri: "M4 5h8M8 3v2M10.5 5c-.8 3.5-3 6.2-6.5 8M6 8.5c1 1.9 2.8 3.5 5 4.5M13 21l4-9 4 9M14.4 18h5.2",
  /* 76: abonelik ayarları */
  haber: "M4 5h12v14H4zM16 8h4v9a2 2 0 0 1-2 2M7 9h6M7 12h6M7 15h4",
  kalem: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
} as const;
export type SimgeAdi = keyof typeof SIMGE;

export function Simge({ ad, boyut = 20, renk = "currentColor" }: { ad: SimgeAdi; boyut?: number; renk?: string }) {
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 24 24" fill="none" stroke={renk} style={{ stroke: renk }} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={SIMGE[ad]} />
    </svg>
  );
}

/**
 * 36: açıklama metni yok ((i) düğmesi de kaldırıldı). `bilgi` yalnız veri ve durum içindir (ör. "son yedek 2 saat
 * önce"); `uyari` her zaman görünen uyarı ya da doğrulama hatasıdır.
 */
function IkincilSatir({ bilgi, uyari, boyut }: { bilgi?: React.ReactNode; uyari?: React.ReactNode; boyut: number }) {
  return (
    <>
      {bilgi ? <span style={{ fontSize: boyut, lineHeight: 1.45, color: RENK.soluk }}>{bilgi}</span> : null}
      {uyari ? <span role="status" style={{ fontSize: boyut, lineHeight: 1.45, color: RENK.sari, fontWeight: 600 }}>{uyari}</span> : null}
    </>
  );
}

/** Simgeli bölüm kartı */
export function AyarKarti({ id, simge, baslik, bilgi, uyari, sag, children }: {
  id?: string; simge: SimgeAdi; baslik: string; bilgi?: React.ReactNode; uyari?: React.ReactNode; sag?: React.ReactNode; children?: React.ReactNode;
}) {
  return (
    <section id={id} aria-label={baslik} style={{
      background: "#fff", border: `1px solid ${RENK.cizgi}`, borderRadius: 24, padding: "20px 20px 8px",
      boxShadow: "0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04)", display: "flex", flexDirection: "column", scrollMarginTop: 90,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, paddingBottom: 12 }}>
        <span style={{ width: 44, height: 44, borderRadius: 999, background: RENK.kul, color: RENK.koyu, display: "grid", placeItems: "center", flex: "none" }}>
          <Simge ad={simge} boyut={21} />
        </span>
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
          <span style={{ fontSize: 18, fontWeight: 600, color: RENK.yazi }}>{baslik}</span>
          <IkincilSatir bilgi={bilgi} uyari={uyari} boyut={14} />
        </span>
        {sag ? <span style={{ flex: "none", alignSelf: "center" }}>{sag}</span> : null}
      </div>
      {children}
    </section>
  );
}

/** Kart içinde bir satır: solda başlık, sağda (ya da altta) denetim */
export function AyarSatiri({ baslik, bilgi, uyari, denetim, alt, kapali }: {
  baslik: React.ReactNode; bilgi?: React.ReactNode; uyari?: React.ReactNode; denetim?: React.ReactNode; alt?: React.ReactNode; kapali?: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "14px 0", borderTop: `1px solid ${RENK.cizgi}`, opacity: kapali ? 0.5 : 1, transition: "opacity .2s" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <span style={{ flex: "1 1 220px", minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: RENK.yazi }}>{baslik}</span>
          <IkincilSatir bilgi={bilgi} uyari={uyari} boyut={13} />
        </span>
        {denetim ? <span style={{ flex: "none", display: "flex", alignItems: "center", maxWidth: "100%" }}>{denetim}</span> : null}
      </div>
      {alt}
    </div>
  );
}

/** Aç/kapa anahtarı (44×26) */
export function Dugme({ acik, etiket, degis, kilitli }: { acik: boolean; etiket: string; degis: (v: boolean) => void; kilitli?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={acik} aria-label={etiket} disabled={kilitli} onClick={() => { if (!kilitli) degis(!acik); }}
      style={{ width: 48, height: 28, borderRadius: 999, border: "none", padding: 3, flex: "none", cursor: kilitli ? "not-allowed" : "pointer",
        background: acik ? RENK.koyu : RENK.kenar, opacity: kilitli ? 0.45 : 1, transition: "background .25s" }}>
      <span style={{ display: "block", width: 22, height: 22, borderRadius: 999, background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,.2)",
        transform: `translateX(${acik ? 20 : 0}px)`, transition: "transform .3s cubic-bezier(.3,1.4,.5,1)" }} />
    </button>
  );
}

export interface Secenek<T extends string> { deger: T; etiket: string; alt?: string; rozet?: string }

/** Yan yana seçenek kartları (radyo grubu); dar ekranda alt alta, kartlar eşit genişlikte */
export function SecenekKartlari<T extends string>({ etiket, deger, secenekler, degis, enDar = 132 }: {
  etiket: string; deger: T; secenekler: ReadonlyArray<Secenek<T>>; degis: (v: T) => void; enDar?: number;
}) {
  const ok = (e: React.KeyboardEvent, i: number) => {
    const n = secenekler.length;
    const j = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % n : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i - 1 + n) % n : -1;
    if (j < 0) return;
    e.preventDefault();
    degis(secenekler[j]!.deger);
    const kardes = (e.currentTarget.parentElement?.children[j] as HTMLElement | undefined);
    kardes?.focus();
  };
  return (
    <div role="radiogroup" aria-label={etiket} style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${enDar}px), 1fr))`, gap: 8 }}>
      {secenekler.map((o, i) => {
        const s = o.deger === deger;
        return (
          <button key={o.deger} type="button" role="radio" aria-checked={s} tabIndex={s || (!secenekler.some((x) => x.deger === deger) && i === 0) ? 0 : -1}
            onClick={() => degis(o.deger)} onKeyDown={(e) => ok(e, i)}
            style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, minHeight: 64, padding: "12px 14px", borderRadius: 16,
              border: `${s ? 2 : 1}px solid ${s ? RENK.koyu : RENK.cizgi}`, margin: s ? 0 : 1, background: s ? "var(--kb-acik, #F6FBF1)" : "#fff", color: RENK.yazi,
              textAlign: "left", cursor: "pointer", fontFamily: "inherit", transition: "border-color .15s, background-color .15s" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}>
              <span aria-hidden="true" style={{ width: 18, height: 18, borderRadius: 999, border: `2px solid ${s ? RENK.koyu : RENK.kenar}`, display: "grid", placeItems: "center", flex: "none" }}>
                {s ? <span style={{ width: 8, height: 8, borderRadius: 999, background: RENK.koyu }} /> : null}
              </span>
              <span style={{ fontSize: 15, fontWeight: 600, flex: 1, minWidth: 0 }}>{o.etiket}</span>
            </span>
            {o.alt ? <span style={{ fontSize: 12.5, lineHeight: 1.35, color: RENK.soluk, paddingLeft: 26 }}>{o.alt}</span> : null}
            {o.rozet ? (
              <span style={{ position: "absolute", top: -9, right: 10, height: 18, padding: "0 7px", borderRadius: 999, background: RENK.acik, color: RENK.koyu,
                fontSize: 11, fontWeight: 700, display: "inline-flex", alignItems: "center" }}>{o.rozet}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/** Birimli sayı alanı (ör. 60 sn); boş bırakılabilir */
export function SayiGirdisi({ etiket, deger, birim, alt, ust, adim, degis, hata, genislik = 150, yerTutucu }: {
  etiket: string; deger: number | ""; birim?: string; alt?: number; ust?: number; adim?: number; degis: (v: number | "") => void;
  hata?: string | null; genislik?: number; yerTutucu?: string;
}) {
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
      <span style={{ display: "inline-flex", alignItems: "center", height: 44, width: genislik, maxWidth: "100%", borderRadius: 12,
        border: `1px solid ${hata ? RENK.kirmizi : RENK.kenar}`, background: "#fff", overflow: "hidden" }}>
        <input type="number" inputMode="decimal" aria-label={etiket} aria-invalid={hata ? true : undefined} value={deger}
          min={alt} max={ust} step={adim ?? "any"} placeholder={yerTutucu}
          onChange={(e) => degis(e.target.value === "" ? "" : Number(e.target.value))}
          style={{ flex: 1, minWidth: 0, height: "100%", padding: "0 12px", border: "none", outline: "none", fontSize: 15, fontFamily: "inherit", color: RENK.yazi, background: "transparent", textAlign: "right" }} />
        {birim ? <span style={{ padding: "0 12px 0 2px", fontSize: 14, color: RENK.soluk, whiteSpace: "nowrap" }}>{birim}</span> : null}
      </span>
      {hata ? <span role="alert" style={{ fontSize: 12, color: RENK.kirmizi, textAlign: "right" }}>{hata}</span> : null}
    </span>
  );
}

/** Metin alanı (tam genişlik) */
export function MetinGirdisi({ etiket, deger, degis, yerTutucu, hata, tur = "text" }: {
  etiket: string; deger: string; degis: (v: string) => void; yerTutucu?: string; hata?: string | null; tur?: "text" | "email" | "url" | "password";
}) {
  return (
    <span style={{ display: "flex", flexDirection: "column", gap: 4, width: "100%" }}>
      <input type={tur} aria-label={etiket} aria-invalid={hata ? true : undefined} value={deger} placeholder={yerTutucu} spellCheck={false}
        autoComplete={tur === "password" ? "new-password" : "off"}
        onChange={(e) => degis(e.target.value)}
        style={{ width: "100%", minWidth: 0, height: 44, padding: "0 14px", borderRadius: 12, border: `1px solid ${hata ? RENK.kirmizi : RENK.kenar}`,
          outline: "none", fontSize: 15, fontFamily: "inherit", color: RENK.yazi, background: "#fff", boxSizing: "border-box" }} />
      {hata ? <span role="alert" style={{ fontSize: 12, color: RENK.kirmizi }}>{hata}</span> : null}
    </span>
  );
}

/** Virgüllü liste ↔ etiketler: yaz, Enter ya da virgülle ekle; × ile çıkar */
export function EtiketGirdisi({ etiket, deger, degis, yerTutucu, enFazla = 100 }: {
  etiket: string; deger: string; degis: (v: string) => void; yerTutucu?: string; enFazla?: number;
}) {
  const ogeler = React.useMemo(() => deger.split(",").map((x) => x.trim()).filter(Boolean), [deger]);
  const [yazi, setYazi] = React.useState("");
  const ekle = (ham: string) => {
    const yeni = ham.split(",").map((x) => x.trim().slice(0, 100)).filter(Boolean);
    if (!yeni.length) return;
    const birlesik = [...ogeler];
    for (const y of yeni) if (!birlesik.some((x) => x.toLocaleLowerCase("tr") === y.toLocaleLowerCase("tr"))) birlesik.push(y);
    degis(birlesik.slice(0, enFazla).join(", "));
    setYazi("");
  };
  const cikar = (i: number) => degis(ogeler.filter((_, j) => j !== i).join(", "));
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", minHeight: 44, padding: 6, borderRadius: 12, border: `1px solid ${RENK.kenar}`, background: "#fff" }}>
      {ogeler.map((o, i) => (
        <span key={`${o}-${i}`} style={{ display: "inline-flex", alignItems: "center", gap: 4, height: 30, padding: "0 4px 0 12px", borderRadius: 999, background: RENK.nane, color: RENK.koyu, fontSize: 13, fontWeight: 600, maxWidth: "100%" }}>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o}</span>
          <button type="button" aria-label={`${o} çıkar`} onClick={() => cikar(i)}
            style={{ width: 24, height: 24, borderRadius: 999, border: "none", background: "transparent", color: RENK.koyu, cursor: "pointer", fontSize: 15, lineHeight: 1 }}>×</button>
        </span>
      ))}
      <input aria-label={etiket} value={yazi} placeholder={ogeler.length ? "Ekle…" : yerTutucu} spellCheck={false}
        onChange={(e) => { const v = e.target.value; if (v.includes(",")) ekle(v); else setYazi(v); }}
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); ekle(yazi); }
          else if (e.key === "Backspace" && !yazi && ogeler.length) cikar(ogeler.length - 1);
        }}
        onBlur={() => ekle(yazi)}
        style={{ flex: "1 1 140px", minWidth: 120, height: 30, border: "none", outline: "none", fontSize: 14, fontFamily: "inherit", color: RENK.yazi, background: "transparent", padding: "0 6px" }} />
    </div>
  );
}

/** Çoklu seçim çipleri; hiçbiri seçili değilse `hepsi` yazısı */
export function CipSecici({ etiket, secenekler, secili, degis, hepsi }: {
  etiket: string; secenekler: ReadonlyArray<{ deger: string; etiket: string }>; secili: readonly string[]; degis: (v: string[]) => void; hepsi?: string;
}) {
  const set = new Set(secili);
  return (
    <div role="group" aria-label={etiket} style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      {secenekler.map((o) => {
        const s = set.has(o.deger);
        return (
          <button key={o.deger} type="button" aria-pressed={s} onClick={() => degis(s ? secili.filter((x) => x !== o.deger) : [...secili, o.deger])}
            style={{ height: 36, padding: "0 14px", borderRadius: 999, border: `1px solid ${s ? RENK.koyu : RENK.cizgi}`, cursor: "pointer", fontSize: 14, fontWeight: 600,
              background: s ? RENK.koyu : "#fff", color: s ? "#fff" : RENK.koyu, display: "inline-flex", alignItems: "center", gap: 6, transition: "background-color .15s" }}>
            {s ? <span aria-hidden="true">✓</span> : null}{o.etiket}
          </button>
        );
      })}
      {hepsi && !secili.length ? <span style={{ fontSize: 13, color: RENK.soluk }}>{hepsi}</span> : null}
    </div>
  );
}

/** Bölümlere atlama çipleri (sayfa içi) */
export function BolumGezgini({ bolumler }: { bolumler: ReadonlyArray<{ id: string; ad: string; simge: SimgeAdi }> }) {
  const git = (id: string) => {
    const el = typeof document !== "undefined" ? document.getElementById(id) : null;
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <nav aria-label="Bölümler" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2, scrollbarWidth: "none", maxWidth: "100%" }}>
      {bolumler.map((b) => (
        <button key={b.id} type="button" onClick={() => git(b.id)}
          style={{ flex: "none", height: 38, padding: "0 14px 0 10px", borderRadius: 999, border: `1px solid ${RENK.cizgi}`, background: "#fff", color: RENK.koyu,
            fontSize: 14, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
          <Simge ad={b.simge} boyut={16} />{b.ad}
        </button>
      ))}
    </nav>
  );
}

/**
 * Kayıt çubuğu (36): panelin her yerindeki kayıt çubuğunun AYNISI. Kabuk açıksa (HaberAdmin) çubuğu kabuk gösterir
 * ("kb:kayit" olayı); bileşen yalnız taslağı tutar. Kabuk yoksa (tek başına sınanan bileşen) aynı görünümde kendisi çizer.
 * Çubuk sayfanın akışında yer kaplamaz (sabit): değişiklik olunca sayfa yüksekliği zıplamaz.
 * `kaydet` false dönerse ya da hata verirse çubuk kalır.
 */
export interface KayitCubuguAyari {
  count: number;
  label: string;
  noToast: true;
  onSave: () => Promise<void>;
  onDiscard: () => void;
}
declare global {
  interface Window { __kbKayitKabugu?: boolean }
}
export const KAYIT_OLAYI = "kb:kayit";

export function KayitCubugu({ sayi, mesgul, kaydet, vazgec, hata }: {
  sayi: number; mesgul: boolean; kaydet: () => Promise<boolean | void> | boolean | void; vazgec: () => void; hata?: string | null;
}) {
  const kabuk = typeof window !== "undefined" && window.__kbKayitKabugu === true;
  const son = React.useRef({ kaydet, vazgec });
  son.current = { kaydet, vazgec };
  const etiket = hata ? `Kaydedilemedi: ${hata}` : `${sayi} kaydedilmemiş değişiklik`;
  React.useEffect(() => {
    if (!kabuk) return;
    const ayar: KayitCubuguAyari | null = sayi || hata ? {
      count: sayi, label: etiket, noToast: true,
      onSave: async () => {
        const r = await son.current.kaydet();
        if (r === false) throw new Error("kaydedilemedi");
      },
      onDiscard: () => son.current.vazgec(),
    } : null;
    window.dispatchEvent(new CustomEvent(KAYIT_OLAYI, { detail: ayar }));
  }, [kabuk, sayi, hata, etiket]);
  React.useEffect(() => () => {
    if (kabuk) window.dispatchEvent(new CustomEvent(KAYIT_OLAYI, { detail: null }));
  }, [kabuk]);
  if (kabuk || (!sayi && !hata)) return null;
  return (
    <div role="region" aria-label="Kaydedilmemiş değişiklikler" style={{ position: "fixed", left: "50%", bottom: 24, zIndex: 40, transform: "translateX(-50%)",
      display: "flex", alignItems: "center", gap: 12, padding: "10px 10px 10px 24px", borderRadius: 999, background: "var(--kb-ana, #163300)", color: "#fff",
      boxShadow: "0 18px 50px rgba(14,15,12,.28)", minWidth: "min(480px, calc(100vw - 32px))" }}>
      <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 999, background: "var(--kb-vurgu, #9FE870)", flex: "none" }} />
      <span role={hata ? "alert" : undefined} style={{ flex: 1, fontSize: 15, fontWeight: 600 }}>{etiket}</span>
      <button type="button" onClick={vazgec} disabled={mesgul}
        style={{ height: 44, padding: "0 18px", borderRadius: 999, border: "none", background: "transparent", color: "#fff", fontWeight: 600, fontSize: 15, cursor: "pointer" }}>Vazgeç</button>
      <button type="button" onClick={() => void kaydet()} disabled={mesgul || !sayi} aria-busy={mesgul}
        style={{ height: 44, minWidth: 112, padding: "0 22px", borderRadius: 999, border: "none", background: "var(--kb-vurgu, #9FE870)", color: "var(--kb-ana, #163300)", fontWeight: 600, fontSize: 15, cursor: mesgul ? "progress" : "pointer" }}>
        {mesgul ? "Kaydediliyor" : "Kaydet"}
      </button>
    </div>
  );
}

/** Etiketin sonundaki birim: "Yanıt bekleme süresi (sn)" → ["Yanıt bekleme süresi", "sn"] */
export function etiketVeBirim(etiket: string): [string, string | undefined] {
  const m = /^(.*?)\s*\(([^()]{1,6})\)\s*$/.exec(etiket);
  return m ? [m[1]!, m[2]!] : [etiket, undefined];
}

/** İpucunun "0 = …" anlamı: "0 = genel ayar. Daha büyük…" → ["Genel ayar", "Daha büyük…"] */
export function sifirAnlami(ipucu: string | undefined): [string, string] | null {
  const m = /^0\s*=\s*([^.]+)\.\s*(.*)$/s.exec(String(ipucu ?? "").trim());
  if (!m) return null;
  const a = m[1]!.trim();
  return [a.charAt(0).toLocaleUpperCase("tr") + a.slice(1), m[2]!.trim()];
}

/** Hap biçimli ikili/üçlü seçim (kısa seçenekler için) */
export function Segment<T extends string>({ etiket, deger, secenekler, degis }: {
  etiket: string; deger: T; secenekler: ReadonlyArray<readonly [T, string]>; degis: (v: T) => void;
}) {
  return (
    <span role="radiogroup" aria-label={etiket} style={{ display: "inline-flex", gap: 2, padding: 3, borderRadius: 999, background: RENK.kul, flex: "none" }}>
      {secenekler.map(([k, ad]) => (
        <button key={k} type="button" role="radio" aria-checked={deger === k} onClick={() => degis(k)}
          style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", cursor: "pointer", fontSize: 13.5, fontWeight: 600, whiteSpace: "nowrap",
            background: deger === k ? "#fff" : "transparent", color: RENK.koyu, boxShadow: deger === k ? "0 1px 2px rgba(14,15,12,.1)" : "none", transition: "background-color .15s" }}>{ad}</button>
      ))}
    </span>
  );
}
