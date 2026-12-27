"use client";
/**
 * Açılır kutuların (bildirim kutusu, menüler) ortak kapanma davranışı (35).
 *
 * Kutu açıkken: dışarıya tıklanınca, Esc'ye basılınca ya da sayfa değişince kapanır.
 *
 * ⚠ Eskiden kutunun arkasına "position: fixed; inset: 0" bir perde konuyordu. Üst çubukta `backdrop-filter`
 *   olduğu için perde yalnız üst çubuğu kaplıyordu (fixed öğe filtreli ataya göre yerleşir); sayfaya tıklamak
 *   kutuyu kapatmıyordu. Bu kanca belge düzeyinde dinler, ataların biçeminden etkilenmez.
 */
import React from "react";

/** Kabuk her sayfa değişiminde bu olayı yayar (HaberAdmin.go ve geri/ileri) */
export const ROTA_OLAYI = "kb:rota";

export function rotaDegisti(): void {
  try {
    window.dispatchEvent(new Event(ROTA_OLAYI));
  } catch {
    /* sunucu tarafında pencere yok */
  }
}

export function useDisariKapat(acik: boolean, kapat: () => void, kapsayici: React.RefObject<HTMLElement | null>): void {
  const kapatRef = React.useRef(kapat);
  kapatRef.current = kapat;
  React.useEffect(() => {
    if (!acik) return;
    const dis = (e: PointerEvent) => {
      const k = kapsayici.current;
      if (k && e.target instanceof Node && k.contains(e.target)) return;
      kapatRef.current();
    };
    const tus = (e: KeyboardEvent) => {
      if (e.key === "Escape") kapatRef.current();
    };
    const rota = () => kapatRef.current();
    document.addEventListener("pointerdown", dis, true);
    document.addEventListener("keydown", tus);
    window.addEventListener(ROTA_OLAYI, rota);
    window.addEventListener("popstate", rota);
    return () => {
      document.removeEventListener("pointerdown", dis, true);
      document.removeEventListener("keydown", tus);
      window.removeEventListener(ROTA_OLAYI, rota);
      window.removeEventListener("popstate", rota);
    };
  }, [acik, kapsayici]);
}
