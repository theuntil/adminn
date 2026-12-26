"use client";
/**
 * 30y — ADIMLI PENCERE: bütün açılır pencerelerle aynı genişlik (temel.css › kb-pencere). Adımlar onboarding gibi
 * kayarak geçer (ileri: sağdan, geri: soldan). Üstte ilerleme çubuğu; Esc kapatır; bir alanda Enter birincil düğmeye
 * basar; Tab pencerenin içinde döner.
 *
 * 62: masaüstünde kutu içeriğe göre boylanır (en çok 640 px; temel.css › kb-pencere-adimli, --kb-adim-boy). Adımlar
 * arasında küçülmez: o ana kadarki en uzun adımın boyu korunur; daha uzun bir adım gelince kutu yumuşakça büyür. İçerik
 * başlıktan başlar, düğmeler altta. Telefonda kutu perdenin içini doldurur.
 *
 * 33: PANELİN TEK PENCERE TASARIMI. Tek adımlı pencere (Pencere) de buradan geçer: ilerleme çubuğu yok, boyu
 * içeriğe göre. Alt satır isteğe bağlı (alt): düğme dışında bir şey gerekiyorsa.
 *
 * Pencere rolü kutuda (perdede değil): kabuğun dar ekran kuralı köşe ve yükseklik sınırını kutuya verir.
 *
 */
import React from "react";

export interface Dugme { metin: string; tikla: () => void; kapali?: boolean; mesgul?: boolean; /** geri alınamaz işlem: kırmızı */ tehlike?: boolean }

const R = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", kul: "var(--kb-notr, #EDF0EA)", yazi: "#0E0F0C" };

const dugmeStili = (tur: "ana" | "ikincil", genis = false): React.CSSProperties => ({
  height: 52, padding: "0 24px", borderRadius: 999, border: "none", cursor: "pointer", fontSize: 16, fontWeight: 600, fontFamily: "inherit",
  background: tur === "ana" ? R.acik : R.kul, color: R.koyu, flex: genis ? 1 : "none", whiteSpace: "nowrap",
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "background-color .15s, opacity .15s, transform .1s",
});

export function AdimliPencere({ etiket, adim, toplam, yon, kapat, geri, birincil, ikincil, alt, children }: {
  etiket: string;
  /** 0'dan; ilerleme çubuğu (adim + 1) / toplam */
  adim: number;
  toplam: number;
  /** son geçişin yönü: içerik bu yönden kayar */
  yon: 1 | -1;
  kapat: () => void;
  geri?: (() => void) | null;
  birincil?: Dugme | null;
  ikincil?: Dugme | null;
  /** düğme satırının yerine (ya da yanına) özel alt satır */
  alt?: React.ReactNode;
  children: React.ReactNode;
}) {
  const adimli = toplam > 1;
  const kutu = React.useRef<HTMLDivElement | null>(null);
  const govde = React.useRef<HTMLDivElement | null>(null);
  /** 62: kutunun korunan boyu (o ana kadarki en uzun adım) */
  const enBoy = React.useRef(0);
  const kapatRef = React.useRef(kapat);
  kapatRef.current = kapat;
  const birincilRef = React.useRef(birincil);
  birincilRef.current = birincil;

  /* açılınca odak pencerede; kapanınca önceki öğeye döner. Esc kapatır */
  React.useEffect(() => {
    const onceki = document.activeElement as HTMLElement | null;
    const tus = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); kapatRef.current(); } };
    window.addEventListener("keydown", tus);
    return () => { window.removeEventListener("keydown", tus); onceki?.focus?.(); };
  }, []);
  /* her adımda: içerik başa, odak adımın ilk alanına (yoksa seçili karta) */
  React.useEffect(() => {
    const g = govde.current;
    if (!g) return;
    g.scrollTop = 0;
    const hedef = g.querySelector<HTMLElement>("input:not([type=hidden]):not([readonly]), textarea, select, [aria-checked=true], [data-odak]");
    (hedef ?? kutu.current)?.focus({ preventScroll: true });
  }, [adim]);

  /* 62: masaüstünde kutu adımlar arasında küçülmez; daha uzun adım gelince eski boyundan yenisine kayarak büyür.
     Yeni boy, bu etki boyanmadan önce ölçülür (yeni adım DOM'da); eski boy satır içi yükseklikle tutulup geçişle açılır.
     Korunan boy --kb-adim-boy ile verilir (kb-pencere-adimli kuralı !important: satır içi min-height işlemez). */
  React.useLayoutEffect(() => {
    const k = kutu.current;
    if (!adimli || !k || window.matchMedia("(max-width: 760px)").matches) return;
    const eski = enBoy.current, yeni = k.offsetHeight;
    if (yeni <= eski) return;
    enBoy.current = yeni;
    const koru = () => { k.style.height = ""; k.style.transition = ""; k.style.setProperty("--kb-adim-boy", `${yeni}px`); };
    if (!eski || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { koru(); return; }
    k.style.height = `${eski}px`;
    void k.offsetHeight;
    k.style.transition = "height .24s cubic-bezier(.22,1,.36,1)";
    k.style.height = `${yeni}px`;
    const bitti = (e: TransitionEvent) => { if (e.target === k && e.propertyName === "height") koru(); };
    k.addEventListener("transitionend", bitti);
    const sure = window.setTimeout(koru, 400);
    return () => { k.removeEventListener("transitionend", bitti); window.clearTimeout(sure); koru(); };
  }, [adim, adimli]);
  /* adım sürerken büyüyen içerik (hata satırı, arama sonucu) de korunan boyu büyütür; geçiş sürerken ölçülmez */
  React.useEffect(() => {
    const k = kutu.current;
    if (!adimli || !k || typeof ResizeObserver === "undefined") return;
    const g = new ResizeObserver(() => {
      if (k.style.height || window.matchMedia("(max-width: 760px)").matches) return;
      const h = k.offsetHeight;
      if (h > enBoy.current) { enBoy.current = h; k.style.setProperty("--kb-adim-boy", `${h}px`); }
    });
    g.observe(k);
    return () => g.disconnect();
  }, [adimli]);

  const pct = Math.round(Math.min(1, Math.max(0, (adim + 1) / Math.max(1, toplam))) * 100);
  const tus = (e: React.KeyboardEvent<HTMLDivElement>) => {
    /* odak pencereden çıkmaz (arkadaki sayfaya geçmez) */
    if (e.key === "Tab" && kutu.current) {
      const l = [...kutu.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
        .filter((x) => x.offsetParent !== null && x.tabIndex >= 0);
      if (!l.length) return;
      const ilk = l[0]!, son = l[l.length - 1]!;
      const aktif = document.activeElement;
      if (e.shiftKey && (aktif === ilk || aktif === kutu.current)) { e.preventDefault(); son.focus(); }
      else if (!e.shiftKey && aktif === son) { e.preventDefault(); ilk.focus(); }
      return;
    }
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    const t = e.target as HTMLElement;
    if (t.tagName !== "INPUT") return;
    const b = birincilRef.current;
    if (!b || b.kapali || b.mesgul) return;
    e.preventDefault();
    b.tikla();
  };

  return (
    <div data-flow="1" onMouseDown={(e) => { if (e.target === e.currentTarget) kapat(); }}
      style={{ position: "fixed", inset: 0, zIndex: 70, background: "rgba(14,15,12,.45)", display: "grid", placeItems: "center", padding: 24, animation: "fadeIn .18s ease" }}>
      <div ref={kutu} role="dialog" aria-modal="true" aria-label={etiket} tabIndex={-1} onKeyDown={tus} className={adimli ? "kb-pencere kb-pencere-adimli" : "kb-pencere"}
        style={{ maxHeight: "calc(100dvh - 48px)", background: "#fff", borderRadius: 32, display: "flex", flexDirection: "column", overflow: "hidden", outline: "none",
          boxShadow: "0 30px 80px rgba(14,15,12,.25)", animation: "modalIn .28s cubic-bezier(.2,.9,.3,1.1)", color: R.yazi }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "22px 22px 0 32px", flex: "none" }}>
          {adimli ? (
            <div role="progressbar" aria-label="Adım" aria-valuemin={1} aria-valuemax={toplam} aria-valuenow={Math.min(toplam, adim + 1)}
              style={{ flex: 1, height: 6, borderRadius: 999, background: R.kul, overflow: "hidden" }}>
              <span style={{ display: "block", height: "100%", width: `${pct}%`, borderRadius: 999, background: R.koyu, transition: "width .45s cubic-bezier(.22,1,.36,1)" }} />
            </div>
          ) : <span style={{ flex: 1 }} />}
          <button type="button" aria-label="Kapat" onClick={kapat}
            style={{ width: 40, height: 40, borderRadius: 999, border: "none", background: R.kul, color: R.koyu, display: "grid", placeItems: "center", cursor: "pointer", flex: "none" }}>
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <div ref={govde} key={adim} className="kb-adim-govde"
          style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "26px 32px 8px", display: "flex", flexDirection: "column",
            animation: `${yon > 0 ? "kbAdimIleri" : "kbAdimGeri"} .34s cubic-bezier(.22,1,.36,1)` }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18, minWidth: 0, flex: "none" }}>
            {children}
          </div>
        </div>
        {alt ? <div style={{ padding: "12px 32px 0", flex: "none" }}>{alt}</div> : null}
        {birincil || geri || ikincil ? (
          <div style={{ display: "flex", gap: 10, padding: "16px 32px 28px", flex: "none", flexWrap: "wrap" }}>
            {geri ? <button type="button" onClick={geri} style={dugmeStili("ikincil")}>Geri</button> : null}
            {ikincil ? (
              <button type="button" onClick={ikincil.tikla} disabled={ikincil.kapali} style={{ ...dugmeStili("ikincil", !birincil), opacity: ikincil.kapali ? 0.55 : 1 }}>{ikincil.metin}</button>
            ) : null}
            {birincil ? (
              <button type="button" onClick={birincil.tikla} disabled={birincil.kapali || birincil.mesgul} aria-busy={birincil.mesgul || undefined}
                style={{ ...dugmeStili("ana", true), ...(birincil.tehlike ? { background: "#CB272F", color: "#fff" } : {}),
                  opacity: birincil.kapali ? 0.55 : 1, cursor: birincil.mesgul ? "progress" : birincil.kapali ? "not-allowed" : "pointer" }}>
                {birincil.mesgul ? <span aria-hidden className="kb-donen" /> : null}
                {birincil.metin}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * 33 — TEK ADIMLI PENCERE: panelin bütün sade pencereleri (onay, düzenleme, seçim) aynı kutu, aynı başlık, aynı
 * düğmeler. Başlık Wise yazısıyla, altında en çok bir kısa satır.
 */
export function Pencere({ etiket, baslik, altBaslik, kapat, birincil, ikincil, alt, children }: {
  etiket?: string;
  baslik: string;
  altBaslik?: React.ReactNode;
  kapat: () => void;
  birincil?: Dugme | null;
  ikincil?: Dugme | null;
  alt?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <AdimliPencere etiket={etiket ?? baslik} adim={0} toplam={1} yon={1} kapat={kapat} birincil={birincil} ikincil={ikincil} alt={alt}>
      <AdimBasligi baslik={baslik} alt={altBaslik} />
      {children}
    </AdimliPencere>
  );
}

/** Adımın başlığı (Wise yazısı) ve isteğe bağlı kısa alt satırı */
export function AdimBasligi({ baslik, alt }: { baslik: string; alt?: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <h2 style={{ margin: 0, fontFamily: "Wise, Inter, sans-serif", fontWeight: 400, fontSize: 34, lineHeight: 0.98, letterSpacing: "-0.01em", textWrap: "balance" }}>{baslik}</h2>
      {alt ? <div style={{ fontSize: 15, lineHeight: 1.5, color: "#454745" }}>{alt}</div> : null}
    </div>
  );
}

/** Kart grubunda ok tuşları (radyo düğmesi davranışı): önceki/sonraki kart seçilir ve odaklanır */
export function radyoOklari(e: React.KeyboardEvent<HTMLElement>) {
  const ileri = e.key === "ArrowRight" || e.key === "ArrowDown", geri = e.key === "ArrowLeft" || e.key === "ArrowUp";
  if (!ileri && !geri) return;
  const l = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')];
  const i = l.indexOf(document.activeElement as HTMLElement);
  if (i < 0 || !l.length) return;
  e.preventDefault();
  const h = l[(i + (ileri ? 1 : l.length - 1)) % l.length]!;
  h.focus();
  h.click();
}

/**
 * Seçim kartı (Wise): simge ve ad bir satırda; seçiliyken koyu kenar ve onay rozeti.
 * 56: `tehlike` geri alınamaz seçenek (seçiliyken kırmızı); `kapali` seçilemez.
 * 62: açıklama satırı yalnız seçilemeyen kartta (nedeni); seçeneklerin altında anlatım yok.
 */
export function SecimKarti({ secili, sec, ad, aciklama, simge, tehlike, kapali }: {
  secili: boolean; sec: () => void; ad: string; aciklama?: string; simge?: string; tehlike?: boolean; kapali?: boolean;
}) {
  const vurgu = tehlike ? "#A11F26" : R.koyu;
  return (
    <button type="button" role="radio" aria-checked={secili} aria-disabled={kapali || undefined} tabIndex={secili ? 0 : -1}
      onClick={() => { if (!kapali) sec(); }} className="kb-secim-karti" data-tehlike={tehlike ? "1" : undefined}
      style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "stretch", gap: 8, padding: "14px 16px 16px", borderRadius: 20, textAlign: "left",
        border: `2px solid ${secili ? vurgu : "#E8EAE5"}`, background: secili ? (tehlike ? "#FFF5F5" : "var(--kb-acik, #F6FBF1)") : "#fff", cursor: kapali ? "not-allowed" : "pointer",
        opacity: kapali ? 0.55 : 1, fontFamily: "inherit", color: R.yazi, transition: "border-color .15s, background-color .15s, transform .12s", minWidth: 0 }}>
      <span style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, paddingRight: 26 }}>
        {simge ? (
          <span aria-hidden style={{ width: 36, height: 36, borderRadius: 999, background: secili ? (tehlike ? "#FBE6E7" : R.acik) : R.kul, color: secili && tehlike ? vurgu : R.koyu,
            display: "grid", placeItems: "center", flex: "none", transition: "background-color .15s" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={simge} /></svg>
          </span>
        ) : null}
        <span style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.25, minWidth: 0, overflowWrap: "anywhere", color: secili && tehlike ? vurgu : undefined }}>{ad}</span>
      </span>
      {aciklama && kapali ? (
        <span style={{ fontSize: 13, lineHeight: 1.4, color: "#6A6C6A", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{aciklama}</span>
      ) : null}
      <span aria-hidden style={{ position: "absolute", top: 21, right: 14, width: 22, height: 22, borderRadius: 999, display: "grid", placeItems: "center",
        background: secili ? vurgu : "transparent", border: secili ? "none" : "2px solid #C9CCC5", transition: "background-color .15s" }}>
        {secili ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg> : null}
      </span>
    </button>
  );
}

/**
 * 56 · ONAY KARTI (Wise onay kutusu): seçim kartıyla aynı kutu; sağda kare işaret. Tek başına açılıp kapanan seçenek
 * (ör. "E-posta adresini de engelle"). Klavye: boşluk ve Enter (düğme).
 */
export function OnayKarti({ secili, degis, ad, aciklama, simge, kapali }: {
  secili: boolean; degis: (v: boolean) => void; ad: string; aciklama?: React.ReactNode; simge?: string; kapali?: boolean;
}) {
  return (
    <button type="button" role="checkbox" aria-checked={secili} aria-disabled={kapali || undefined} onClick={() => { if (!kapali) degis(!secili); }}
      className="kb-secim-karti"
      style={{ position: "relative", display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderRadius: 20, textAlign: "left",
        border: `2px solid ${secili ? R.koyu : "#E8EAE5"}`, background: secili ? "var(--kb-acik, #F6FBF1)" : "#fff", cursor: kapali ? "not-allowed" : "pointer",
        opacity: kapali ? 0.55 : 1, fontFamily: "inherit", color: R.yazi, transition: "border-color .15s, background-color .15s", minWidth: 0 }}>
      {simge ? (
        <span aria-hidden style={{ width: 36, height: 36, borderRadius: 999, background: secili ? R.acik : R.kul, color: R.koyu, display: "grid", placeItems: "center", flex: "none" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={simge} /></svg>
        </span>
      ) : null}
      <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
        <span style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.3, overflowWrap: "anywhere" }}>{ad}</span>
        {aciklama && kapali ? <span style={{ fontSize: 13, lineHeight: 1.4, color: "#6A6C6A", overflowWrap: "anywhere" }}>{aciklama}</span> : null}
      </span>
      <span aria-hidden style={{ width: 22, height: 22, borderRadius: 7, flex: "none", display: "grid", placeItems: "center",
        background: secili ? R.koyu : "#fff", border: secili ? "none" : "2px solid #C9CCC5", transition: "background-color .15s" }}>
        {secili ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg> : null}
      </span>
    </button>
  );
}
