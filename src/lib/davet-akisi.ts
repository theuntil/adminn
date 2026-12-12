/**
 * 30y — Ekibe davet akışı (Ekip › Davet ve Mail › Personel davet et aynı akış): adımlar, denetimler, rol simgeleri.
 * Ekran: components/admin/ekip/DavetAkisi.tsx. Sunucu ucu: admin_davet_olustur, admin_davet_kurumsal.
 */
import { yerelAdDenetle } from "./posta-sifre";

export type DavetPostaTuru = "yok" | "secsin" | "sabit";
export type DavetAdimi = "eposta" | "rol" | "posta" | "bitti";

/** Kurumsal posta adımı yalnız posta sunucusu bağlıyken (alan adı biliniyorsa) */
export function davetAdimlari(postaVar: boolean): DavetAdimi[] {
  return postaVar ? ["eposta", "rol", "posta", "bitti"] : ["eposta", "rol", "bitti"];
}

const EPOSTA = /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/;

export function davetEpostaHatasi(ham: string): string | null {
  const e = ham.trim();
  if (!e) return "E-posta adresini yaz.";
  if (e.length > 254 || !EPOSTA.test(e)) return "Geçerli bir e-posta adresi yaz.";
  return null;
}

/** "Ben belirleyeyim": adresin @ öncesi; sunucuda alınmış adlar da reddedilir */
export function davetYerelHatasi(ham: string, alinmis: readonly string[] = []): string | null {
  const h = yerelAdDenetle(ham);
  if (h) return h;
  const y = ham.trim().toLowerCase();
  return alinmis.some((a) => a.toLowerCase() === y) ? "Bu adres kullanımda; başka bir ad yaz." : null;
}

/** Akışın ilerleme oranı (0–1): son adım (gönderildi) tam */
export function davetIlerleme(adim: number, toplam: number): number {
  if (toplam <= 1) return 1;
  return Math.min(1, Math.max(0, (adim + 1) / toplam));
}

/** Rol kartlarının simgesi (24'lük çizgi simge); bilinmeyen (sonradan açılmış) rol: kişi */
export const ROL_SIMGESI: Readonly<Record<string, string>> = {
  sahip: "M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z",
  yonetici: "M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z",
  editor: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  yazar: "M5 4h14v16H5zM8 8h8M8 12h8M8 16h5",
  moderator: "M4 5h16v11H9l-5 4zM9 10.5l2 2 4-4",
  reklam: "M4 10v4h3l6 4V6L7 10zM17 9a4 4 0 0 1 0 6",
  analist: "M4 20V10M10 20V4M16 20v-7M22 20H2",
};
export const ROL_SIMGESI_OZEL = "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0";

/** Akışın ilk rolü: istenen varsa o, yoksa Yazar, o da yoksa ilki */
export function ilkRol(kodlar: readonly string[], istenen?: string | null): string {
  if (istenen && kodlar.includes(istenen)) return istenen;
  if (kodlar.includes("yazar")) return "yazar";
  return kodlar[0] ?? "";
}
