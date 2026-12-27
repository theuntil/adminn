/**
 * Depolama CORS kuralının adresleri (yama 317) — sunucu ve tarayıcı aynı kuralla.
 *
 * ┌─ SONDA "/" OLAN ADRES EŞLEŞMEZ ⚠️ ──────────────────────────────┐
 * │ Tarayıcı Origin başlığını "https://panel.alan" diye gönderir.    │
 * │ Kuralda "https://panel.alan/" yazarsa R2 eşleştirmez, yükleme    │
 * │ CORS hatasıyla düşer. Adres yalnız şema + alan (+ port) olur.    │
 * └─────────────────────────────────────────────────────────────────┘
 */
export function corsKaynagi(ham: unknown): string | null {
  if (typeof ham !== "string") return null;
  const t = ham.trim().replace(/\/+$/, "");
  if (t.length > 200 || !/^https?:\/\/[a-z0-9.-]+(:\d{1,5})?$/i.test(t)) return null;
  return t.toLowerCase();
}

/** Geçerli, tekil adres listesi; biri bile geçersizse null */
export function corsKaynaklari(ham: unknown): string[] | null {
  if (!Array.isArray(ham) || !ham.length || ham.length > 20) return null;
  const duz = ham.map(corsKaynagi);
  if (duz.some((x) => !x)) return null;
  return [...new Set(duz as string[])];
}

/**
 * 34: kovadaki mevcut izinli adresler korunur — kural kovaya BÜTÜN olarak yazılıyor (PutBucketCors); yalnız
 * önerilenler yazılsaydı elle ya da başka bir araçla eklenmiş adres sessizce silinirdi. Önerilenler önde, tekil,
 * en çok 20; geçersiz (ör. "*", sonda "/") mevcut adres atılır.
 */
export function corsBirlestir(onerilen: readonly string[], mevcut: readonly unknown[] | null | undefined): string[] {
  const liste: string[] = [];
  for (const ham of [...onerilen, ...(mevcut ?? [])]) {
    const k = corsKaynagi(ham);
    if (k && !liste.includes(k)) liste.push(k);
  }
  return liste.slice(0, 20);
}

/** Önerilen liste: bu panel + sitenin alan adı (www'li ve www'siz) + bağlı web siteleri */
export function onerilenKaynaklar(panel: string | null, siteAlanlari: Array<string | null | undefined>): string[] {
  const liste: string[] = [];
  const ekle = (x: string | null) => { if (x && !liste.includes(x)) liste.push(x); };
  ekle(corsKaynagi(panel));
  for (const ham of siteAlanlari) {
    const a = String(ham ?? "").trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "").toLowerCase();
    if (!a || !/^[a-z0-9.-]+(:\d{1,5})?$/.test(a)) continue;
    ekle(corsKaynagi(`https://${a}`));
    /* www'li ve www'siz ikisi de (alan.com.tr gibi üç parçalı adlarda da) — fazladan bir izinli adres zararsız */
    if (/^\d+(\.\d+){3}(:\d+)?$/.test(a)) continue;
    ekle(corsKaynagi(a.startsWith("www.") ? `https://${a.slice(4)}` : `https://www.${a}`));
  }
  return liste.slice(0, 20);
}
