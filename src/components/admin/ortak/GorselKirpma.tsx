"use client";
/**
 * 53 — GÖRSEL KIRPMA (profil fotoğrafı ve kapak). Seçilen dosya doğrudan yüklenmez: pencerede sürükleyip
 * yakınlaştırarak çerçeve ayarlanır, "Uygula" ile KIRPILMIŞ görsel (WebP; tarayıcı WebP yazamıyorsa JPEG)
 * çağırana verilir, yükleme orada yapılır.
 *
 *   daire → 512×512 (profil fotoğrafı; çerçeve yuvarlak görünür, dosya kare)
 *   kapak → 1500×500 (3:1)
 *
 * Sürükle (fare, dokunma), iki parmakla ya da tekerlekle yakınlaştır, ok tuşlarıyla kaydır, + / − ile
 * yakınlaştır. Görsel çerçeveyi her zaman doldurur (boş kenar kalmaz).
 */
import React from "react";
import { AdimliPencere, AdimBasligi } from "./AdimliPencere";

export type KirpmaBicimi = "daire" | "kapak";

const CIKIS: Record<KirpmaBicimi, { en: number; boy: number }> = {
  daire: { en: 512, boy: 512 },
  kapak: { en: 1500, boy: 500 },
};
const EN_COK_YAKIN = 4;
/** Kabul edilen türler ve en büyük boy (kırpılmadan önce) */
export const KIRPILABILIR = new Set(["image/png", "image/jpeg", "image/webp", "image/avif", "image/gif"]);
export const KIRPMA_EN_COK_MB = 20;

interface Durum { yakin: number; x: number; y: number }

/** Çerçeveyi dolduracak biçimde konumu sınırla */
function sinirla(d: Durum, gorsel: { en: number; boy: number }, cerceve: { en: number; boy: number }): Durum {
  const olcek = Math.max(cerceve.en / gorsel.en, cerceve.boy / gorsel.boy) * d.yakin;
  const mx = Math.max(0, (gorsel.en * olcek - cerceve.en) / 2);
  const my = Math.max(0, (gorsel.boy * olcek - cerceve.boy) / 2);
  return { yakin: d.yakin, x: Math.max(-mx, Math.min(mx, d.x)), y: Math.max(-my, Math.min(my, d.y)) };
}

export function kirpmaHatasi(dosya: File): string | null {
  if (!KIRPILABILIR.has(dosya.type)) return "PNG, JPG, WEBP, AVIF ya da GIF seç.";
  if (dosya.size > KIRPMA_EN_COK_MB * 1024 * 1024) return `En çok ${KIRPMA_EN_COK_MB} MB.`;
  return null;
}

export function GorselKirpma({ dosya, bicim, baslik, onayla, kapat }: {
  dosya: Blob;
  bicim: KirpmaBicimi;
  baslik: string;
  /** kırpılmış görsel; hata atarsa pencere açık kalır (yeniden denenebilir) */
  onayla: (gorsel: Blob, uzanti: "webp" | "jpg") => Promise<void> | void;
  kapat: () => void;
}) {
  const [adres, setAdres] = React.useState<string | null>(null);
  const [boyut, setBoyut] = React.useState<{ en: number; boy: number } | null>(null);
  const [hata, setHata] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [d, setD] = React.useState<Durum>({ yakin: 1, x: 0, y: 0 });
  const [genislik, setGenislik] = React.useState(0);
  const sahne = React.useRef<HTMLDivElement | null>(null);
  const img = React.useRef<HTMLImageElement | null>(null);
  const isaretciler = React.useRef(new Map<number, { x: number; y: number }>());
  const surukle = React.useRef<{ x: number; y: number; d: Durum; uzaklik: number | null } | null>(null);

  /* dosyayı aç (nesne adresi pencere kapanınca bırakılır) */
  React.useEffect(() => {
    const u = URL.createObjectURL(dosya);
    setAdres(u);
    return () => URL.revokeObjectURL(u);
  }, [dosya]);

  /* çerçeve ölçüsü: sahnenin genişliğinden */
  React.useLayoutEffect(() => {
    const s = sahne.current;
    if (!s) return;
    const olc = () => setGenislik(s.clientWidth);
    olc();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(olc);
    ro?.observe(s);
    return () => ro?.disconnect();
  }, []);

  const sahneBoy = bicim === "daire" ? Math.round(Math.min(340, Math.max(220, genislik * 0.72))) : Math.max(150, Math.round((genislik - 32) / 3) + 64);
  const cerEn = bicim === "daire" ? Math.max(120, sahneBoy - 48) : Math.max(120, genislik - 32);
  const cerBoy = bicim === "daire" ? Math.max(120, sahneBoy - 48) : Math.max(40, Math.round((genislik - 32) / 3));
  const cerceve = React.useMemo(() => ({ en: cerEn, boy: cerBoy }), [cerEn, cerBoy]);

  const guncelle = React.useCallback((f: (x: Durum) => Durum) => {
    setD((x) => (boyut ? sinirla(f(x), boyut, cerceve) : x));
  }, [boyut, cerceve]);

  /* pencere boyu değişince konum yeniden sınırlansın */
  React.useEffect(() => { guncelle((x) => x); }, [guncelle]);

  const olcek = boyut ? Math.max(cerceve.en / boyut.en, cerceve.boy / boyut.boy) * d.yakin : 1;
  const gEn = boyut ? boyut.en * olcek : 0;
  const gBoy = boyut ? boyut.boy * olcek : 0;

  const yakinlas = (yeni: number, odak?: { x: number; y: number }) => {
    guncelle((x) => {
      const z = Math.max(1, Math.min(EN_COK_YAKIN, yeni));
      if (!odak) return { ...x, yakin: z };
      /* odak noktası (çerçeve merkezine göre) yerinde kalsın */
      const oran = z / x.yakin;
      return { yakin: z, x: odak.x - (odak.x - x.x) * oran, y: odak.y - (odak.y - x.y) * oran };
    });
  };

  const merkezeGore = React.useCallback((e: { clientX: number; clientY: number }) => {
    const r = sahne.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: e.clientX - (r.left + r.width / 2), y: e.clientY - (r.top + r.height / 2) };
  }, []);

  const asagi = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!boyut || mesgul) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    isaretciler.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const l = [...isaretciler.current.values()];
    surukle.current = {
      x: l.reduce((t, p) => t + p.x, 0) / l.length, y: l.reduce((t, p) => t + p.y, 0) / l.length, d,
      uzaklik: l.length >= 2 ? Math.hypot(l[0]!.x - l[1]!.x, l[0]!.y - l[1]!.y) : null,
    };
  };
  const hareket = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isaretciler.current.has(e.pointerId) || !surukle.current) return;
    isaretciler.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const l = [...isaretciler.current.values()];
    const s = surukle.current;
    const mx = l.reduce((t, p) => t + p.x, 0) / l.length, my = l.reduce((t, p) => t + p.y, 0) / l.length;
    if (l.length >= 2 && s.uzaklik) {
      const u = Math.hypot(l[0]!.x - l[1]!.x, l[0]!.y - l[1]!.y);
      const z = Math.max(1, Math.min(EN_COK_YAKIN, s.d.yakin * (u / s.uzaklik)));
      const odak = merkezeGore({ clientX: s.x, clientY: s.y });
      const oran = z / s.d.yakin;
      setD(sinirla({ yakin: z, x: odak.x - (odak.x - s.d.x) * oran + (mx - s.x), y: odak.y - (odak.y - s.d.y) * oran + (my - s.y) }, boyut!, cerceve));
    } else {
      setD(sinirla({ ...s.d, x: s.d.x + (mx - s.x), y: s.d.y + (my - s.y) }, boyut!, cerceve));
    }
  };
  const yukari = (e: React.PointerEvent<HTMLDivElement>) => {
    isaretciler.current.delete(e.pointerId);
    const l = [...isaretciler.current.values()];
    /* bir parmak kaldıysa oradan sürüklemeye devam */
    surukle.current = l.length ? { x: l[0]!.x, y: l[0]!.y, d, uzaklik: null } : null;
  };

  /* tekerlek: sayfa kaymasın (pasif olmayan dinleyici) */
  React.useEffect(() => {
    const s = sahne.current;
    if (!s) return;
    const tekerlek = (e: WheelEvent) => {
      e.preventDefault();
      const odak = merkezeGore(e);
      setD((x) => {
        if (!boyut) return x;
        const z = Math.max(1, Math.min(EN_COK_YAKIN, x.yakin * Math.exp(-e.deltaY * 0.0015)));
        const oran = z / x.yakin;
        return sinirla({ yakin: z, x: odak.x - (odak.x - x.x) * oran, y: odak.y - (odak.y - x.y) * oran }, boyut, cerceve);
      });
    };
    s.addEventListener("wheel", tekerlek, { passive: false });
    return () => s.removeEventListener("wheel", tekerlek);
  }, [boyut, cerceve, merkezeGore]);

  const tus = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const adim = e.shiftKey ? 40 : 10;
    const k: Record<string, () => void> = {
      ArrowLeft: () => guncelle((x) => ({ ...x, x: x.x + adim })),
      ArrowRight: () => guncelle((x) => ({ ...x, x: x.x - adim })),
      ArrowUp: () => guncelle((x) => ({ ...x, y: x.y + adim })),
      ArrowDown: () => guncelle((x) => ({ ...x, y: x.y - adim })),
      "+": () => yakinlas(d.yakin * 1.1), "=": () => yakinlas(d.yakin * 1.1), "-": () => yakinlas(d.yakin / 1.1),
    };
    const f = k[e.key];
    if (!f) return;
    e.preventDefault();
    e.stopPropagation();
    f();
  };

  const uygula = async () => {
    const g = img.current;
    if (!g || !boyut || mesgul) return;
    setMesgul(true);
    setHata(null);
    try {
      const c = CIKIS[bicim];
      const tuval = document.createElement("canvas");
      tuval.width = c.en; tuval.height = c.boy;
      const ctx = tuval.getContext("2d");
      if (!ctx) throw new Error("Tarayıcı görseli işleyemedi.");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      /* çerçevenin görseldeki karşılığı (doğal piksel) */
      const sol = cerceve.en / 2 - gEn / 2 + d.x, ust = cerceve.boy / 2 - gBoy / 2 + d.y;
      const sx = Math.max(0, -sol / olcek), sy = Math.max(0, -ust / olcek);
      const sw = Math.min(boyut.en - sx, cerceve.en / olcek), sh = Math.min(boyut.boy - sy, cerceve.boy / olcek);
      ctx.drawImage(g, sx, sy, sw, sh, 0, 0, c.en, c.boy);
      const yaz = (tur: string, kalite: number) => new Promise<Blob | null>((ok) => tuval.toBlob(ok, tur, kalite));
      let blob = await yaz("image/webp", 0.9);
      let uzanti: "webp" | "jpg" = "webp";
      if (!blob || blob.type !== "image/webp") { blob = await yaz("image/jpeg", 0.9); uzanti = "jpg"; }
      if (!blob) throw new Error("Görsel hazırlanamadı.");
      await onayla(blob, uzanti);
    } catch (e) {
      setHata(e instanceof Error ? e.message : String(e));
    } finally {
      setMesgul(false);
    }
  };

  const yuzde = Math.round(((d.yakin - 1) / (EN_COK_YAKIN - 1)) * 100);
  return (
    <AdimliPencere etiket={baslik} adim={0} toplam={1} yon={1} kapat={mesgul ? () => undefined : kapat}
      ikincil={{ metin: "Vazgeç", tikla: kapat, kapali: mesgul }}
      birincil={{ metin: mesgul ? "Yükleniyor…" : "Uygula", tikla: () => void uygula(), mesgul, kapali: !boyut }}>
      <AdimBasligi baslik={baslik} />
      <div ref={sahne} tabIndex={0} role="application" aria-label="Görseli konumla: sürükle, yakınlaştır"
        onPointerDown={asagi} onPointerMove={hareket} onPointerUp={yukari} onPointerCancel={yukari} onKeyDown={tus}
        className="kb-kirp-sahne"
        style={{ position: "relative", height: sahneBoy, borderRadius: 24, overflow: "hidden", background: "#0E0F0C", touchAction: "none",
          cursor: surukle.current ? "grabbing" : "grab", userSelect: "none", outline: "none" }}>
        {adres ? (
          <img ref={img} src={adres} alt="" draggable={false}
            onLoad={(e) => { const t = e.currentTarget; setBoyut({ en: t.naturalWidth || 1, boy: t.naturalHeight || 1 }); }}
            onError={() => setHata("Görsel açılamadı; başka bir dosya dene.")}
            style={{ position: "absolute", left: "50%", top: "50%", width: gEn || undefined, height: gBoy || undefined, maxWidth: "none",
              transform: `translate(calc(-50% + ${d.x}px), calc(-50% + ${d.y}px))`, opacity: boyut ? 1 : 0, transition: "opacity .2s ease",
              pointerEvents: "none" }} />
        ) : null}
        {/* çerçeve: dışı koyulaştırılmış, kenarı ince beyaz */}
        <span aria-hidden style={{ position: "absolute", left: "50%", top: "50%", width: cerceve.en, height: cerceve.boy, transform: "translate(-50%,-50%)",
          borderRadius: bicim === "daire" ? 999 : 16, boxShadow: "0 0 0 9999px rgba(14,15,12,.55)", outline: "2px solid rgba(255,255,255,.9)",
          outlineOffset: -1, pointerEvents: "none" }} />
        {!boyut && !hata ? <span aria-hidden className="kb-donen" style={{ position: "absolute", left: "calc(50% - 8px)", top: "calc(50% - 8px)", borderColor: "rgba(255,255,255,.25)", borderTopColor: "#fff" }} /> : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button type="button" aria-label="Uzaklaştır" onClick={() => yakinlas(d.yakin / 1.2)} disabled={!boyut || d.yakin <= 1}
          style={{ width: 40, height: 40, borderRadius: 999, border: "none", background: "var(--kb-notr, #EDF0EA)", color: "var(--kb-ana, #163300)", display: "grid", placeItems: "center", cursor: "pointer", flex: "none", opacity: !boyut || d.yakin <= 1 ? 0.5 : 1 }}>
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 12h14" /></svg>
        </button>
        <input type="range" min={1} max={EN_COK_YAKIN} step={0.01} value={d.yakin} aria-label="Yakınlaştır" aria-valuetext={`%${yuzde}`}
          disabled={!boyut} onChange={(e) => yakinlas(parseFloat(e.target.value) || 1)} className="kb-kirp-kaydirac"
          style={{ flex: 1, minWidth: 0, accentColor: "var(--kb-ana, #163300)" }} />
        <button type="button" aria-label="Yakınlaştır" onClick={() => yakinlas(d.yakin * 1.2)} disabled={!boyut || d.yakin >= EN_COK_YAKIN}
          style={{ width: 40, height: 40, borderRadius: 999, border: "none", background: "var(--kb-notr, #EDF0EA)", color: "var(--kb-ana, #163300)", display: "grid", placeItems: "center", cursor: "pointer", flex: "none", opacity: !boyut || d.yakin >= EN_COK_YAKIN ? 0.5 : 1 }}>
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
        </button>
      </div>
      {hata ? <span role="alert" style={{ fontSize: 14, color: "#A11F26", lineHeight: 1.45 }}>{hata}</span> : null}
    </AdimliPencere>
  );
}
