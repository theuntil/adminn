/**
 * Personel posta hesabı: adres ve parola kuralları (yama 294 · 317i).
 *
 * Kendi posta sunucumuz (Stalwart) ve panelin ortak kuralı:
 *   - yerel ad (@ öncesi): en çok 50; harf ya da rakamla başlayıp biter,
 *     arada tek nokta, alt çizgi ya da tire olabilir (veritabanında kb_posta_adres_gecerli);
 *   - parola: 8–50 karakter; büyük harf, küçük harf, rakam ve özel karakter;
 *     yalnız Latin karakter (telefon ve masaüstü posta uygulamalarıyla uyum), boşluk yok.
 *     Stalwart ayrıca parola gücünü ölçer (öntanım: en az 8, güç 3/4) ve zayıfı
 *     reddeder; panel o hatayı Türkçe gösterir.
 *
 * ⚠ PAROLA TARAYICIDA ÜRETİLİR (Web Crypto) ve yalnız kasa şifreli olarak
 *   sunucuya gider. Karışan karakterler (I, l, O, 0, 1) üretilmez: parola
 *   personele yazılı ya da sözlü iletiliyor.
 */

export const OZEL_KARAKTER = "!#$%&*+-=?@^_";
const BUYUK = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const KUCUK = "abcdefghijkmnopqrstuvwxyz";
const RAKAM = "23456789";

/** Yerel ad: veritabanındaki kb_posta_adres_gecerli ile aynı kural */
export const YEREL_AD = /^[a-z0-9]([._-]?[a-z0-9])*$/;

export function yerelAdDenetle(ham: string): string | null {
  const y = ham.trim().toLowerCase();
  if (!y) return "Adresin @ öncesini yazın";
  if (y.length > 50) return "En çok 50 karakter";
  if (/[^a-z0-9._-]/.test(y)) return "Yalnız İngilizce harf, rakam, nokta, alt çizgi ve tire (ç, ğ, ı, ö, ş, ü olmaz)";
  if (!YEREL_AD.test(y)) return "Harf ya da rakamla başlayıp bitmeli; arada tek nokta, alt çizgi ya da tire olabilir";
  return null;
}

type Rastgele = (n: number) => Uint32Array;
const webRastgele: Rastgele = (n) => globalThis.crypto.getRandomValues(new Uint32Array(n));

/** [0, n) aralığında yansız tamsayı (reddederek örnekleme) */
function sec(n: number, r: Rastgele): number {
  const sinir = Math.floor(0x1_0000_0000 / n) * n;
  for (;;) {
    const x = r(1)[0];
    if (x < sinir) return x % n;
  }
}

/** Kurala uyan rastgele parola (varsayılan 16 karakter; 12–50) */
export function parolaUret(uzunluk = 16, r: Rastgele = webRastgele): string {
  const n = Math.min(50, Math.max(12, Math.floor(uzunluk)));
  const tum = BUYUK + KUCUK + RAKAM + OZEL_KARAKTER;
  const k: string[] = [
    BUYUK[sec(BUYUK.length, r)], KUCUK[sec(KUCUK.length, r)], RAKAM[sec(RAKAM.length, r)],
    OZEL_KARAKTER[sec(OZEL_KARAKTER.length, r)],
  ];
  while (k.length < n) k.push(tum[sec(tum.length, r)]);
  /* Fisher–Yates: zorunlu karakterler başta kalmasın */
  for (let i = k.length - 1; i > 0; i--) {
    const j = sec(i + 1, r);
    [k[i], k[j]] = [k[j], k[i]];
  }
  return k.join("");
}

/** Elle yazılan parola için kural denetimi; uygunsa null */
export function parolaDenetle(p: string): string | null {
  if (p.length < 8) return "En az 8 karakter";
  if (p.length > 50) return "En çok 50 karakter";
  if (/\s/.test(p)) return "Boşluk olmamalı";
  if (!/^[\x21-\x7E]+$/.test(p)) return "Yalnız İngilizce harf, rakam ve simge (ç, ğ, ı, ö, ş, ü olmaz)";
  if (!/[A-Z]/.test(p)) return "En az bir büyük harf";
  if (!/[a-z]/.test(p)) return "En az bir küçük harf";
  if (!/[0-9]/.test(p)) return "En az bir rakam";
  if (!/[^A-Za-z0-9]/.test(p)) return "En az bir simge (ör. ! ? # -)";
  return null;
}
