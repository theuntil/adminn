"use client";
/**
 * Bağlama sihirbazı (yama 313): Servisler sayfasının sihirbazı (AdminServices,
 * wizardOnly) her yerde aynı — Ayarlar ve Bildirimler'den de açılır. Anahtarlar
 * tarayıcıda kasanın açık anahtarıyla şifrelenir; sınamayı işçi yapar.
 */
import React from "react";

import { Dc } from "@/prototip/dc";

export function useSihirbaz(db: unknown, api: unknown): [React.ReactNode, (anahtar: string, kip?: "add") => void] {
  const [acik, setAcik] = React.useState<{ anahtar: string; kip: string; sayac: number } | null>(null);
  const sayac = React.useRef(0);
  const ac = React.useCallback((anahtar: string, kip?: "add") => {
    sayac.current += 1;
    setAcik({ anahtar, kip: kip ?? "", sayac: sayac.current });
  }, []);
  const oge = acik ? (
    <Dc ad="AdminServices" key={acik.sayac} wizardOnly={true} wizardKey={acik.anahtar} wizardMode={acik.kip}
      onWizardClose={() => setAcik(null)} db={db} api={api} />
  ) : null;
  return [oge, ac];
}
