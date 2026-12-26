"use client";
/**
 * 30y — MAIL LİSTESİ (tipli): satırlar kalıcı anahtarla çizilir; giriş/çıkış tek tip kısa hareket (temel.css › kb-satir);
 * yıldızın yanında sil; dokunmatikte (parmak, kalem) ve dokunmatik yüzeyde (iki parmak yatay) kaydırma:
 * sola = sil, sağa = arşivle (eylemler klasöre göre: lib/posta-liste › satirEylemleri). Yüklenirken satırla aynı
 * boyda iskelet (veri gelince sayfa kaymaz); alta gelince eski postalar kendiliğinden yüklenir.
 *
 * Kaydırma motoru listede tek: aynı anda tek satır kayar. Parmakla sürüklerken satırın yüzü doğrudan DOM'da kaydırılır
 * (her harekette React çizimi yok); bırakınca karar (eşik %38 ya da fırlatma) → satır dışarı kayar, eylem çağrılır.
 * Dokunmatik yüzeyin yatay tekerleği tarayıcının geri/ileri hareketine gitmesin diye listede durdurulur.
 *
 * 61/66: TOPLU SEÇİM — avatarın solunda ince seçim sütunu (20 px yuvarlak köşeli kutu; avatar yerinde kalır). Fareli ekranda
 * hep görünür, satırın üstüne gelince belirginleşir; Shift ile aralık. Dokunmatikte sütun seçim başlayınca açılır: satıra
 * uzun basmak ya da avatara dokunmak seçer, seçim sürerken satıra dokunmak seçer. Seçili satırın zemini hafif tonlu. BÜYÜK LİSTE — satırlar yalnız görünen
 * verileri değişince yeniden çizilir (olay işleyicileri her zaman listedeki en son satırı çağırır); ekran dışındaki satırların
 * çizimi tarayıcıya bırakılır (temel.css › .kb-satir content-visibility). Binlerce postada da kaydırma akıcı kalır.
 */
import React from "react";

import { kaydirmaKarari, kaydirmaKonumu, type SatirEylemi, type SatirEylemTuru } from "@/lib/posta-liste";

export interface ListeSatiri {
  /** kalıcı anahtar (posta kimliği; gönderilirken geçici, gelince aynı anahtar) */
  anahtar: string;
  kim: string; konu: string; onizleme: string; zaman: string; harf: string; renk: string;
  okunmadi: boolean;
  /** null: yıldız yok (bu tarayıcıdaki taslak, gönderilen, bilgi satırı) */
  yildizli: boolean | null;
  secili: boolean;
  gonderiliyor?: boolean;
  eylemler: { sol: SatirEylemi | null; sag: SatirEylemi | null };
  ac: () => void;
  yildiz?: () => void;
  /** kaynak: kaydırma (satır zaten dışarı kaydı) ya da düğme */
  eylem?: (tur: SatirEylemTuru, kaynak: "kaydirma" | "dugme") => void;
  /** 61: toplu seçim (yoksa satır seçilemez: salt okunur, geçici, bilgi satırı) */
  isaretli?: boolean;
  /** aralik: Shift basılıyken (son seçilenden buna kadar) */
  isaretle?: (aralik: boolean) => void;
}

/* ── giriş / çıkış ── */

/* ilk: iskeletten sonra gelen satırlar yalnız belirir (boy değişmez: iskelet aynı ölçüde) */
type Durum = "ilk" | "giris" | "sabit" | "cikis";
const CIKIS_MS = 300;
const GIRIS_MS = 380;

/**
 * Çizim sırasında (aynı çizimde) hesaplanır: çıkan satır DOM'da kalır (kaydırılmış yüzü dahil), kapanarak düşer.
 * Karşılaştırma son İŞLENMİŞ listeyle (useLayoutEffect'te yazılır): çizim saf, iki kez çizilse de aynı sonuç.
 */
function useAnimasyonluListe(satirlar: readonly ListeSatiri[], kume: string, yukleniyor: boolean): Array<{ s: ListeSatiri; durum: Durum }> {
  interface Cikan { s: ListeSatiri; sira: number; zaman: number }
  const kayit = React.useRef({ kume, liste: [] as readonly ListeSatiri[], cikanlar: new Map<string, Cikan>(), girenler: new Map<string, number>(), ilk: true,
    iskelet: false, belirenler: new Map<string, number>() });
  const [, tazele] = React.useReducer((x: number) => x + 1, 0);
  const r = kayit.current;
  const simdi = typeof performance !== "undefined" ? performance.now() : 0;
  const ayni = !r.ilk && r.kume === kume;
  const yeniK = new Set(satirlar.map((s) => s.anahtar));
  const cikanlar = new Map<string, Cikan>();
  const girenler = new Map<string, number>();
  const belirenler = new Map<string, number>();
  /* iskeletten (yükleme) gelen ilk satırlar: boy hareketi yok, yalnız belirme */
  const iskelettenGeldi = r.iskelet && !r.liste.length && satirlar.length > 0;
  if (iskelettenGeldi) for (const s of satirlar) belirenler.set(s.anahtar, simdi);
  else for (const [k, t] of r.belirenler) if (yeniK.has(k) && simdi - t < GIRIS_MS) belirenler.set(k, t);
  if (ayni && !iskelettenGeldi) {
    for (const [k, v] of r.cikanlar) if (!yeniK.has(k) && simdi - v.zaman < CIKIS_MS) cikanlar.set(k, v);
    r.liste.forEach((s, i) => { if (!yeniK.has(s.anahtar) && !cikanlar.has(s.anahtar)) cikanlar.set(s.anahtar, { s, sira: i, zaman: simdi }); });
    const eski = new Set(r.liste.map((s) => s.anahtar));
    for (const [k, t] of r.girenler) if (yeniK.has(k) && simdi - t < GIRIS_MS) girenler.set(k, t);
    for (const s of satirlar) if (!eski.has(s.anahtar) && !girenler.has(s.anahtar) && !belirenler.has(s.anahtar)) girenler.set(s.anahtar, simdi);
  }
  React.useLayoutEffect(() => {
    const x = kayit.current;
    x.kume = kume; x.liste = satirlar; x.cikanlar = cikanlar; x.girenler = girenler; x.ilk = false;
    x.iskelet = yukleniyor && !satirlar.length; x.belirenler = belirenler;
  });
  /* hareketler bitince yeniden çiz: çıkan düşer, giren "sabit"e döner (hareket yeniden başlamaz) */
  React.useEffect(() => {
    if (!cikanlar.size && !girenler.size && !belirenler.size) return;
    const t = setTimeout(tazele, Math.max(CIKIS_MS, GIRIS_MS) + 30);
    return () => clearTimeout(t);
  });

  const sonuc: Array<{ s: ListeSatiri; durum: Durum }> = satirlar.map((s) => ({ s, durum: belirenler.has(s.anahtar) ? "ilk" : girenler.has(s.anahtar) ? "giris" : "sabit" }));
  [...cikanlar.values()].sort((a, b) => a.sira - b.sira).forEach((v) => sonuc.splice(Math.min(v.sira, sonuc.length), 0, { s: v.s, durum: "cikis" }));
  return sonuc;
}

/* ── kaydırma motoru ── */

interface Kayan {
  anahtar: string; yuz: HTMLElement; sol: HTMLElement | null; sag: HTMLElement | null; genislik: number;
  eylemler: ListeSatiri["eylemler"]; dx: number; konum: number; esik: 0 | -1 | 1;
  /** parmak: son örnekler (hız) */
  izler: Array<{ t: number; x: number }>;
}

const SIMGE_YILDIZ = "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z";
const SIMGE_COP = "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3";

function konumYaz(k: Kayan, x: number) {
  k.konum = x;
  k.yuz.style.transform = x ? `translate3d(${x}px,0,0)` : "";
  if (k.sol) k.sol.style.opacity = x < 0 ? "1" : "0";
  if (k.sag) k.sag.style.opacity = x > 0 ? "1" : "0";
  const yon = kaydirmaKarari(x, k.genislik, 0, { sol: !!k.eylemler.sol, sag: !!k.eylemler.sag });
  if (yon !== k.esik) {
    k.esik = yon;
    if (k.sol) k.sol.dataset.esik = yon < 0 ? "1" : "0";
    if (k.sag) k.sag.dataset.esik = yon > 0 ? "1" : "0";
    if (yon) navigator.vibrate?.(8);
  }
}

function yerineDon(k: Kayan) {
  const y = k.yuz;
  y.style.transition = "transform .3s cubic-bezier(.2,.9,.3,1.15)";
  konumYaz(k, 0);
  const temizle = () => { y.style.transition = ""; if (k.sol) k.sol.style.opacity = "0"; if (k.sag) k.sag.style.opacity = "0"; };
  y.addEventListener("transitionend", temizle, { once: true });
  setTimeout(temizle, 360);
}

export default function PostaListesi({ satirlar, kume, yukleniyor, bos, dahaVar, dahaYukleniyor, daha, secimModu = false }: {
  satirlar: readonly ListeSatiri[];
  /** liste kimliği (kutu, klasör, arama): değişince satırlar hareketsiz yenilenir */
  kume: string;
  yukleniyor: boolean;
  bos: React.ReactNode;
  dahaVar: boolean;
  dahaYukleniyor: boolean;
  /** zorla: düğmeden (kendiliğinden yükleme sonuç getirmediyse de dener) */
  daha: (zorla: boolean) => void;
  /** 61: en az bir satır seçili: bütün satırlarda seçim kutusu görünür */
  secimModu?: boolean;
}) {
  const gorunen = useAnimasyonluListe(satirlar, kume, yukleniyor);
  const kap = React.useRef<HTMLDivElement | null>(null);
  const satirRef = React.useRef(new Map<string, ListeSatiri>());
  satirRef.current = new Map(satirlar.map((s) => [s.anahtar, s]));
  /** 61: satırın en son hâli (satır yeniden çizilmese de işleyiciler güncel olanı çağırır) */
  const enSon = React.useCallback((anahtar: string) => satirRef.current.get(anahtar), []);
  const kayan = React.useRef<Kayan | null>(null);
  const parmak = React.useRef<{ id: number; x: number; y: number; anahtar: string; basladi: boolean } | null>(null);
  const sonKaydirma = React.useRef(0);
  const teker = React.useRef<{ zaman: ReturnType<typeof setTimeout> | null; kilit: number }>({ zaman: null, kilit: 0 });

  /* küme değişince en üste */
  React.useEffect(() => { if (kap.current) kap.current.scrollTop = 0; }, [kume]);

  const kayanKur = (anahtar: string): Kayan | null => {
    const s = satirRef.current.get(anahtar);
    const kok = kap.current?.querySelector<HTMLElement>(`[data-anahtar="${CSS.escape(anahtar)}"]`);
    if (!s || !kok || (!s.eylemler.sol && !s.eylemler.sag) || !s.eylem) return null;
    const yuz = kok.querySelector<HTMLElement>(".kb-satir-yuz");
    if (!yuz) return null;
    yuz.style.transition = "";
    return { anahtar, yuz, sol: kok.querySelector<HTMLElement>('.kb-kay-arka[data-yon="sol"]'), sag: kok.querySelector<HTMLElement>('.kb-kay-arka[data-yon="sag"]'),
      genislik: yuz.getBoundingClientRect().width, eylemler: s.eylemler, dx: 0, konum: 0, esik: 0, izler: [] };
  };

  /** bırakıldı: karar ver; eylem varsa satır dışarı kayar ve eylem çağrılır (döner: eylem yapıldı mı) */
  const bitir = React.useCallback((hiz: number): boolean => {
    const k = kayan.current;
    kayan.current = null;
    if (!k) return false;
    sonKaydirma.current = Date.now();
    const yon = kaydirmaKarari(k.konum, k.genislik, hiz, { sol: !!k.eylemler.sol, sag: !!k.eylemler.sag });
    const e = yon < 0 ? k.eylemler.sol : yon > 0 ? k.eylemler.sag : null;
    const s = satirRef.current.get(k.anahtar);
    if (!e || !s?.eylem) { yerineDon(k); return false; }
    /* kalıcı silme onay ister: satır yerine döner, onaydan sonra kapanır */
    if (e.tur === "kalici") { yerineDon(k); s.eylem(e.tur, "dugme"); return true; }
    k.yuz.style.transition = "transform .22s cubic-bezier(.2,.8,.2,1)";
    konumYaz(k, yon * (k.genislik + 24));
    s.eylem(e.tur, "kaydirma");
    /* eylemden sonra satır listede kaldıysa (Yıldızlı'da ya da aramada arşivlemek: posta hâlâ orada) yerine döner */
    setTimeout(() => { if (satirRef.current.has(k.anahtar) && k.yuz.isConnected) yerineDon(k); }, 240);
    return true;
  }, []);

  /* ── parmak / kalem ── */
  const basla = (e: React.PointerEvent<HTMLElement>, anahtar: string) => {
    if (e.pointerType === "mouse" || !e.isPrimary || kayan.current) return;
    parmak.current = { id: e.pointerId, x: e.clientX, y: e.clientY, anahtar, basladi: false };
  };
  const ilerle = (e: React.PointerEvent<HTMLElement>) => {
    const p = parmak.current;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (!p.basladi) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { parmak.current = null; return; }
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      const k = kayanKur(p.anahtar);
      if (!k) { parmak.current = null; return; }
      kayan.current = k;
      p.basladi = true;
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* yakalama olmasa da sürer */ }
    }
    const k = kayan.current;
    if (!k) return;
    k.dx = dx - Math.sign(dx) * 10;
    k.izler.push({ t: e.timeStamp, x: e.clientX });
    if (k.izler.length > 6) k.izler.shift();
    konumYaz(k, kaydirmaKonumu(k.dx, k.genislik, { sol: !!k.eylemler.sol, sag: !!k.eylemler.sag }));
  };
  const birak = (e: React.PointerEvent<HTMLElement>, iptal = false) => {
    const p = parmak.current;
    if (!p || p.id !== e.pointerId) return;
    parmak.current = null;
    if (!p.basladi) return;
    const k = kayan.current;
    if (!k) return;
    if (iptal) { kayan.current = null; yerineDon(k); return; }
    const iz = k.izler;
    const hiz = iz.length > 1 ? (iz[iz.length - 1]!.x - iz[0]!.x) / Math.max(1, iz[iz.length - 1]!.t - iz[0]!.t) : 0;
    bitir(hiz);
  };

  /* ── dokunmatik yüzey: yatay tekerlek (iki parmak) ── */
  React.useEffect(() => {
    const el = kap.current;
    if (!el) return;
    const t = teker.current;
    const tekerde = (e: WheelEvent) => {
      const yatay = Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2;
      const simdi = performance.now();
      /* karardan sonraki atalet olayları: yeni kaydırma başlatmaz (son olaydan 280 ms sonra açılır) */
      if (t.kilit && simdi - t.kilit < 280) { if (yatay || kayan.current) { e.preventDefault(); t.kilit = simdi; } return; }
      t.kilit = 0;
      if (!kayan.current) {
        if (!yatay || Math.abs(e.deltaX) < 1 || parmak.current) return;
        const kok = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-anahtar]");
        const k = kok ? kayanKur(kok.dataset.anahtar ?? "") : null;
        if (!k) return;
        kayan.current = k;
      }
      e.preventDefault();
      const k = kayan.current;
      if (!k) return;
      const carpan = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? k.genislik : 1;
      k.dx -= e.deltaX * carpan;
      konumYaz(k, kaydirmaKonumu(k.dx, k.genislik, { sol: !!k.eylemler.sol, sag: !!k.eylemler.sag }));
      if (t.zaman) clearTimeout(t.zaman);
      /* parmaklar kalkınca (ve atalet bitince) karar; eylem yapıldıysa ardından gelen atalet olayları kilitlenir */
      t.zaman = setTimeout(() => { t.zaman = null; if (bitir(0)) t.kilit = performance.now(); }, 180);
    };
    el.addEventListener("wheel", tekerde, { passive: false });
    return () => { el.removeEventListener("wheel", tekerde); if (t.zaman) clearTimeout(t.zaman); };
  }, [bitir]);

  /* ── alta gelince eski postalar ── */
  const bekci = React.useRef<HTMLDivElement | null>(null);
  const dahaRef = React.useRef(daha);
  dahaRef.current = daha;
  React.useEffect(() => {
    const el = bekci.current, kok = kap.current;
    if (!el || !kok || !dahaVar || dahaYukleniyor) return;
    const g = new IntersectionObserver((x) => { if (x.some((y) => y.isIntersecting)) dahaRef.current(false); }, { root: kok, rootMargin: "240px 0px" });
    g.observe(el);
    return () => g.disconnect();
  }, [dahaVar, dahaYukleniyor, satirlar.length]);

  const iskelet = yukleniyor && !satirlar.length;
  /* 64: liste rolü yalnız satır varken (boş ya da yükleniyorken "liste" öğesiz kalıyordu — erişilebilirlik: aria-required-children) */
  const listeVar = gorunen.some(({ durum }) => durum !== "cikis");
  return (
    <div ref={kap} role={listeVar ? "list" : undefined} aria-busy={yukleniyor || undefined} aria-label={listeVar ? "Postalar" : undefined}
      style={{ flex: 1, overflowY: "auto", overflowX: "hidden", minHeight: 0, overscrollBehaviorX: "contain", position: "relative" }}>
      {iskelet ? Array.from({ length: 9 }, (_, i) => <SatirIskeleti key={i} i={i} />) : null}
      {gorunen.map(({ s, durum }) => (
        <PostaSatiri key={s.anahtar} s={s} durum={durum} basla={basla} ilerle={ilerle} birak={birak} sonKaydirma={sonKaydirma} enSon={enSon} secimModu={secimModu} />
      ))}
      {!iskelet && !satirlar.length ? <div style={{ padding: "48px 24px", textAlign: "center", fontSize: 15, color: "#6A6C6A", animation: "fadeIn .2s ease" }}>{bos}</div> : null}
      {dahaYukleniyor ? Array.from({ length: 2 }, (_, i) => <SatirIskeleti key={`d${i}`} i={i + 3} />) : null}
      {dahaVar && !dahaYukleniyor && satirlar.length ? (
        <div ref={bekci} style={{ display: "flex", justifyContent: "center", padding: "14px 16px 22px" }}>
          <button type="button" onClick={() => daha(true)} style={{ height: 40, padding: "0 18px", borderRadius: 999, border: "none", background: "var(--kb-notr, #EDF0EA)", color: "var(--kb-ana, #163300)", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
            Daha eski postalar
          </button>
        </div>
      ) : null}
    </div>
  );
}

/* ── satır ── */

interface SatirOzellik {
  s: ListeSatiri; durum: Durum;
  basla: (e: React.PointerEvent<HTMLElement>, anahtar: string) => void;
  ilerle: (e: React.PointerEvent<HTMLElement>) => void;
  birak: (e: React.PointerEvent<HTMLElement>, iptal?: boolean) => void;
  sonKaydirma: React.RefObject<number>;
  enSon: (anahtar: string) => ListeSatiri | undefined;
  secimModu: boolean;
}

/** 61: satır yalnız görünen verisi değişince yeniden çizilir (işleyiciler enSon ile güncel satırı çağırır) */
function ayniSatir(a: SatirOzellik, b: SatirOzellik): boolean {
  const x = a.s, y = b.s;
  const e = (v: SatirEylemi | null) => (v ? `${v.tur}|${v.etiket}` : "");
  return a.durum === b.durum && a.secimModu === b.secimModu && a.basla === b.basla && a.ilerle === b.ilerle && a.birak === b.birak && a.enSon === b.enSon
    && x.anahtar === y.anahtar && x.kim === y.kim && x.konu === y.konu && x.onizleme === y.onizleme && x.zaman === y.zaman && x.harf === y.harf
    && x.renk === y.renk && x.okunmadi === y.okunmadi && x.yildizli === y.yildizli && x.secili === y.secili && !!x.gonderiliyor === !!y.gonderiliyor
    && !!x.isaretli === !!y.isaretli && !x.isaretle === !y.isaretle && !x.yildiz === !y.yildiz && !x.eylem === !y.eylem
    && e(x.eylemler.sol) === e(y.eylemler.sol) && e(x.eylemler.sag) === e(y.eylemler.sag);
}

/** dokunmatik ekran (fare yok): avatara dokunmak seçer */
const dokunmatik = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(hover: none)").matches;

const PostaSatiri = React.memo(function PostaSatiri({ s, durum, basla, ilerle, birak, sonKaydirma, enSon, secimModu }: SatirOzellik) {
  const yuz = React.useRef<HTMLDivElement | null>(null);
  /* 66: dokunmatikte uzun basma (480 ms, kıpırdamadan) seçer; ardından gelen dokunma satırı açmaz */
  const uzun = React.useRef<{ t: ReturnType<typeof setTimeout> | null; x: number; y: number; oldu: boolean }>({ t: null, x: 0, y: 0, oldu: false });
  React.useEffect(() => {
    const y = yuz.current;
    if (durum !== "cikis" && y && y.style.transform) { y.style.transition = ""; y.style.transform = ""; }
  }, [durum]);
  React.useEffect(() => () => { const u = uzun.current; if (u.t) clearTimeout(u.t); }, []);
  const guncel = () => enSon(s.anahtar) ?? s;
  const ac = () => {
    if (uzun.current.oldu) { uzun.current.oldu = false; return; }
    if (Date.now() - (sonKaydirma.current ?? 0) < 400) return;
    guncel().ac();
  };
  const secilebilir = !!s.isaretle && !s.gonderiliyor;
  const uzunIptal = () => { const u = uzun.current; if (u.t) { clearTimeout(u.t); u.t = null; } };
  const uzunBasla = (e: React.PointerEvent<HTMLElement>) => {
    if (!secilebilir || e.pointerType === "mouse" || s.isaretli) return;
    const u = uzun.current;
    uzunIptal();
    u.oldu = false; u.x = e.clientX; u.y = e.clientY;
    u.t = setTimeout(() => {
      u.t = null; u.oldu = true;
      guncel().isaretle?.(false);
      try { navigator.vibrate?.(12); } catch { /* titreşim yoksa geç */ }
    }, 480);
  };
  const silDugmesi = s.eylemler.sol && s.eylem ? s.eylemler.sol : null;
  const isaretli = !!s.isaretli;
  return (
    /* 62: çıkmakta olan satır yalnız görüntü (hareket bitene dek): listede sayılmaz, odak almaz, ekran okuyucu okumaz */
    <div className="kb-satir" data-durum={durum} data-anahtar={s.anahtar} role={durum === "cikis" ? undefined : "listitem"}
      aria-hidden={durum === "cikis" || undefined} inert={durum === "cikis" || undefined}>
      <div className="kb-satir-ic">
        {s.eylemler.sol ? (
          <div className="kb-kay-arka" data-yon="sol" aria-hidden style={{ background: s.eylemler.sol.zemin, color: s.eylemler.sol.renk, justifyContent: "flex-end" }}>
            {s.eylemler.sol.etiket}<Simge d={s.eylemler.sol.simge} boyut={22} />
          </div>
        ) : null}
        {s.eylemler.sag ? (
          <div className="kb-kay-arka" data-yon="sag" aria-hidden style={{ background: s.eylemler.sag.zemin, color: s.eylemler.sag.renk, justifyContent: "flex-start" }}>
            <Simge d={s.eylemler.sag.simge} boyut={22} />{s.eylemler.sag.etiket}
          </div>
        ) : null}
        <div ref={yuz} className="kb-satir-yuz" data-secili={s.secili ? "1" : "0"} data-isaretli={isaretli ? "1" : "0"} tabIndex={0} aria-current={s.secili || undefined}
          aria-label={`${s.okunmadi ? "Okunmamış · " : ""}${s.kim} · ${s.konu}`}
          onClick={ac} onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) { e.preventDefault(); guncel().ac(); } }}
          onPointerDown={(e) => { basla(e, s.anahtar); uzunBasla(e); }}
          onPointerMove={(e) => { ilerle(e); const u = uzun.current; if (u.t && Math.hypot(e.clientX - u.x, e.clientY - u.y) > 8) uzunIptal(); }}
          onPointerUp={(e) => { uzunIptal(); birak(e); }} onPointerCancel={(e) => { uzunIptal(); birak(e, true); }}
          onContextMenu={(e) => { if (uzun.current.oldu || uzun.current.t) e.preventDefault(); }}
          style={{ display: "flex", gap: 12, padding: "14px 16px", borderBottom: "1px solid #F4F5F2", cursor: "pointer", opacity: s.gonderiliyor ? 0.72 : 1 }}>
          {secilebilir ? (
            <button type="button" role="checkbox" aria-checked={isaretli} aria-label={`Seç: ${s.kim} · ${s.konu}`} className="kb-sec" data-acik={secimModu ? "1" : "0"}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); guncel().isaretle?.(e.shiftKey); }}>
              <span aria-hidden className="kb-sec-kutu">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
              </span>
            </button>
          ) : <span aria-hidden className="kb-sec-yer" data-acik={secimModu ? "1" : "0"} />}
          <span aria-hidden className="kb-satir-avatar" style={{ background: s.renk }}
            onClick={secilebilir ? (e) => { if (dokunmatik()) { e.stopPropagation(); guncel().isaretle?.(false); } } : undefined}>
            {s.gonderiliyor ? <span className="kb-donen" /> : s.harf}
          </span>
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, height: 20 }}>
              <span style={{ flex: 1, minWidth: 0, fontSize: 15, lineHeight: "20px", fontWeight: s.okunmadi ? 700 : 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.kim}</span>
              <span style={{ fontSize: 12, color: s.gonderiliyor ? "var(--kb-ana, #163300)" : "#6A6C6A", fontWeight: s.gonderiliyor ? 600 : 400, whiteSpace: "nowrap" }}>{s.gonderiliyor ? "Gönderiliyor…" : s.zaman}</span>
              {s.okunmadi ? <span aria-hidden style={{ width: 9, height: 9, borderRadius: 999, background: "var(--kb-ana, #163300)", flex: "none" }} /> : null}
            </div>
            <span style={{ fontSize: 14, lineHeight: "19px", fontWeight: s.okunmadi ? 700 : 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.konu}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6, height: 18 }}>
              <span style={{ flex: 1, minWidth: 0, fontSize: 13, lineHeight: "18px", color: "#6A6C6A", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.onizleme}</span>
              {s.yildizli !== null && s.yildiz ? (
                <button type="button" className="kb-satir-dugme" data-tur="yildiz" aria-label={s.yildizli ? "Yıldızı kaldır" : "Yıldızla"} aria-pressed={s.yildizli}
                  onClick={(e) => { e.stopPropagation(); guncel().yildiz?.(); }} style={s.yildizli ? { color: "#DF8700" } : undefined}>
                  <svg aria-hidden width="17" height="17" viewBox="0 0 24 24" fill={s.yildizli ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d={SIMGE_YILDIZ} /></svg>
                </button>
              ) : null}
              {silDugmesi ? (
                <button type="button" className="kb-satir-dugme" data-tur="sil" aria-label={silDugmesi.etiket} title={silDugmesi.etiket}
                  onClick={(e) => { e.stopPropagation(); guncel().eylem?.(silDugmesi.tur, "dugme"); }}>
                  <Simge d={SIMGE_COP} boyut={16} />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}, ayniSatir);

function Simge({ d, boyut }: { d: string; boyut: number }) {
  return <svg aria-hidden width={boyut} height={boyut} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
}

/** Satırla aynı boy (14 + 20 + 2 + 19 + 2 + 18 + 14 + 1): veri gelince liste kaymaz */
export function SatirIskeleti({ i }: { i: number }) {
  const g = [62, 48, 70, 55, 66, 44, 58, 50, 64][i % 9]!;
  return (
    <div aria-hidden style={{ display: "flex", gap: 12, padding: "14px 16px", borderBottom: "1px solid #F4F5F2" }}>
      <span className="kb-sec-yer" data-acik="0" />
      <span className="kb-isk" style={{ width: 40, height: 40, flex: "none", animationDelay: `${i * 60}ms` }} />
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <div style={{ height: 20, display: "flex", alignItems: "center", gap: 8 }}>
          <span className="kb-isk" style={{ height: 11, width: `${g * 0.6}%`, animationDelay: `${i * 60}ms` }} />
          <span style={{ flex: 1 }} />
          <span className="kb-isk" style={{ height: 9, width: 34, animationDelay: `${i * 60}ms` }} />
        </div>
        <div style={{ height: 19, display: "flex", alignItems: "center" }}><span className="kb-isk" style={{ height: 10, width: `${g}%`, animationDelay: `${i * 60 + 40}ms` }} /></div>
        <div style={{ height: 18, display: "flex", alignItems: "center" }}><span className="kb-isk" style={{ height: 9, width: `${Math.min(92, g + 20)}%`, opacity: 0.7, animationDelay: `${i * 60 + 80}ms` }} /></div>
      </div>
    </div>
  );
}
