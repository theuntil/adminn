"use client";
/**
 * 66 — YÜKLEME GÖSTERGESİ (bütün panel, kabukta bir kez).
 *
 * Bir dosya yüklenirken (kategori kapağı, logo, medya, haber görseli, reklam, avatar…) üstte tostlarla aynı koyu hap:
 * halkada yüzde, dosyanın adı; bitince kısa "Yüklendi". Yükleme sürerken basılan kaydetme/onay düğmesi (Kaydet, Yayınla,
 * Kategoriyi ekle, Devam…) hata vermez: düğme bekler (dönen işaret) ve yükleme bitince kendiliğinden çalışır; beklerken
 * yükleme başarısız olursa çalışmaz ve söylenir. Yükleme sürerken sekme kapatılmak istenirse tarayıcı uyarır.
 * Kaynak: lib/yukleme-durumu (her yükleme lib/upload › r2Yukle'den geçer).
 */
import React from "react";

import {
  BOS_DURUM, kayitAdiMi, yuklemeDinle, yuklemeDurumu, yuklemelerBitsin, type YuklemeDurumu,
} from "@/lib/yukleme-durumu";

export function useYuklemeDurumu(): YuklemeDurumu {
  return React.useSyncExternalStore(yuklemeDinle, yuklemeDurumu, () => BOS_DURUM);
}

/** Basılan öğe bekletilecek bir kaydetme/onay düğmesi mi */
function bekletilir(el: HTMLElement): boolean {
  if (el.closest("[data-kb-yukleme-serbest]")) return false;
  if (el.closest("[data-kb-kaydet]")) return true;
  if ((el as HTMLButtonElement).disabled || el.getAttribute("aria-disabled") === "true") return false;
  const ad = el.getAttribute("aria-label") || el.textContent || "";
  return kayitAdiMi(ad);
}

const GOSTERME_GECIKMESI = 300;
const BITTI_SURESI = 1400;

type Evre = "gizli" | "suruyor" | "bitti";

export default function YuklemeGostergesi() {
  const d = useYuklemeDurumu();
  const [evre, setEvre] = React.useState<Evre>("gizli");
  const [bekleyen, setBekleyen] = React.useState(0);
  const [hataNotu, setHataNotu] = React.useState(false);
  const baslangicHata = React.useRef(0);
  const evreRef = React.useRef<Evre>("gizli");
  evreRef.current = evre;

  /* görünürlük: kısa yüklemede yanıp sönmez (300 ms); bitince kısa "Yüklendi" (yalnız başarılıysa) */
  React.useEffect(() => {
    if (d.sayi > 0) {
      if (evreRef.current === "suruyor") return;
      if (evreRef.current === "gizli") baslangicHata.current = d.hata;
      const t = window.setTimeout(() => setEvre("suruyor"), evreRef.current === "bitti" ? 0 : GOSTERME_GECIKMESI);
      return () => window.clearTimeout(t);
    }
    if (evreRef.current === "suruyor") {
      if (d.hata > baslangicHata.current) { setEvre("gizli"); return; }
      setEvre("bitti");
      const t = window.setTimeout(() => setEvre("gizli"), BITTI_SURESI);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [d.sayi, d.hata]);

  /* yükleme sürerken basılan kaydetme düğmesi: bekler, yükleme bitince kendiliğinden çalışır */
  React.useEffect(() => {
    const tikla = (e: MouseEvent) => {
      if (!yuklemeDurumu().sayi || !(e.target instanceof Element)) return;
      const el = e.target.closest<HTMLElement>("button, [role='button'], input[type='submit']");
      if (!el) return;
      if (el.dataset.kbBekliyor === "1") { e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (!bekletilir(el)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      el.dataset.kbBekliyor = "1";
      el.setAttribute("aria-busy", "true");
      setBekleyen((n) => n + 1);
      void yuklemelerBitsin().then(({ hata }) => {
        delete el.dataset.kbBekliyor;
        el.removeAttribute("aria-busy");
        setBekleyen((n) => Math.max(0, n - 1));
        if (hata) { setHataNotu(true); window.setTimeout(() => setHataNotu(false), 5000); return; }
        if (el.isConnected && !(el as HTMLButtonElement).disabled) el.click();
      });
    };
    const ayrilma = (e: BeforeUnloadEvent) => {
      if (!yuklemeDurumu().sayi) return;
      e.preventDefault();
      e.returnValue = "";
    };
    document.addEventListener("click", tikla, true);
    window.addEventListener("beforeunload", ayrilma);
    return () => {
      document.removeEventListener("click", tikla, true);
      window.removeEventListener("beforeunload", ayrilma);
    };
  }, []);

  if (hataNotu && evre === "gizli") {
    return (
      <div className="kb-yg" data-tur="hata" role="alert">
        <span className="kb-yg-simge" data-tur="hata" aria-hidden>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round"><path d="M12 7v6M12 17h.01" /></svg>
        </span>
        <span className="kb-yg-metin">
          <span className="kb-yg-baslik">Yükleme tamamlanamadı</span>
          <span className="kb-yg-alt">Kaydedilmedi; görseli yeniden seç.</span>
        </span>
      </div>
    );
  }
  if (evre === "gizli") return null;

  const bitti = evre === "bitti";
  const yuzde = d.yuzde;
  const cevre = 2 * Math.PI * 14;
  const alt = bekleyen > 0 && !bitti ? "Bitince kaydedilecek" : d.sayi > 1 ? `${d.sayi} dosya` : d.ad ?? "";
  return (
    <div className="kb-yg" data-tur={bitti ? "bitti" : "suruyor"}>
      <span className="kb-yg-simge" data-tur={bitti ? "bitti" : "suruyor"} aria-hidden>
        {bitti ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
        ) : (
          <svg width="36" height="36" viewBox="0 0 36 36" className={yuzde === null ? "kb-yg-don" : undefined}>
            <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="3" />
            <circle cx="18" cy="18" r="14" fill="none" stroke="var(--kb-vurgu, #9FE870)" strokeWidth="3" strokeLinecap="round"
              strokeDasharray={cevre} strokeDashoffset={yuzde === null ? cevre * 0.72 : cevre * (1 - Math.max(2, yuzde) / 100)}
              transform="rotate(-90 18 18)" style={{ transition: "stroke-dashoffset .25s ease" }} />
          </svg>
        )}
      </span>
      <span className="kb-yg-metin">
        <span className="kb-yg-baslik">
          {bitti ? "Yüklendi" : "Yükleniyor"}
          {!bitti && yuzde !== null ? <span aria-hidden className="kb-yg-yuzde">%{yuzde}</span> : null}
        </span>
        {alt ? <span className="kb-yg-alt">{alt}</span> : null}
      </span>
      {!bitti && yuzde !== null ? (
        <span role="progressbar" aria-label="Yükleme" aria-valuemin={0} aria-valuemax={100} aria-valuenow={yuzde} className="kb-yg-gizli" />
      ) : null}
    </div>
  );
}
