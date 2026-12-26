"use client";
/**
 * Bağlama sihirbazı (yama 313): Servisler sayfasının sihirbazı (AdminServices,
 * wizardOnly) her yerde aynı — Ayarlar ve Bildirimler'den de açılır. Anahtarlar
 * tarayıcıda kasanın açık anahtarıyla şifrelenir; sınamayı işçi yapar.
 */
import React from "react";

import { Dc } from "@/prototip/dc";

/** 50: sihirbazı açanın seçenekleri */
export interface SihirbazSecenek {
  /** kayıt yoksa bağlantı adımına önerilen değerler (ör. "Mağaza bağlantıları"ndaki mağaza adresi); kayıt varsa onun ayarı geçerli */
  onDolgu?: Record<string, string>;
  /** ilk adım "Hazırlık": sağlayıcının kurulum dokümanı (ne işe yarar, bilgiler nereden alınır, sık hatalar) */
  hazirlik?: boolean;
  /** kapalı (ya da eksik) var olan satır: sihirbaz onun ayarıyla açılır */
  satirId?: string | null;
  /** 51: düzenlemede doğrudan bağlantı adımı (hazırlık geri düğmesiyle açılır) */
  adim?: 1 | 2;
}

export function useSihirbaz(db: unknown, api: unknown): [React.ReactNode, (anahtar: string, kip?: "add" | "edit", secenek?: SihirbazSecenek) => void] {
  const [acik, setAcik] = React.useState<{ anahtar: string; kip: string; sayac: number; secenek: SihirbazSecenek } | null>(null);
  const sayac = React.useRef(0);
  const ac = React.useCallback((anahtar: string, kip?: "add" | "edit", secenek?: SihirbazSecenek) => {
    sayac.current += 1;
    setAcik({ anahtar, kip: kip ?? "", sayac: sayac.current, secenek: secenek ?? {} });
  }, []);
  const oge = acik ? (
    <Dc ad="AdminServices" key={acik.sayac} wizardOnly={true} wizardKey={acik.anahtar} wizardMode={acik.kip}
      wizardAyar={acik.secenek.onDolgu ?? {}} wizardHazirlik={acik.secenek.hazirlik === true} wizardSatir={acik.secenek.satirId ?? null}
      wizardAdim={acik.secenek.adim ?? 1}
      onWizardClose={() => setAcik(null)} db={db} api={api} />
  ) : null;
  return [oge, ac];
}
