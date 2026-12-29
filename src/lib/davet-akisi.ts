/**
 * 30y — Ekibe davet akışı (Ekip › Davet ve Mail › Personel davet et aynı akış): adımlar, denetimler, rol simgeleri.
 * Ekran: components/admin/ekip/DavetAkisi.tsx. Sunucu ucu: admin_davet_olustur, admin_davet_kurumsal.
 */
import { yerelAdDenetle } from "./posta-sifre";

export type DavetPostaTuru = "yok" | "secsin" | "sabit";
export type DavetAdimi = "eposta" | "rol" | "izin" | "posta" | "bitti";

/**
 * Adımlar: Kişi → Rol → (73: yazarda İzinler) → (posta sunucusu bağlıysa Kurumsal e-posta) → Gönderildi.
 * İkinci parametre verilmezse izin adımı yok (eski çağrılar aynı).
 */
export function davetAdimlari(postaVar: boolean, izinVar = false): DavetAdimi[] {
  return ["eposta", "rol", ...(izinVar ? ["izin" as const] : []), ...(postaVar ? ["posta" as const] : []), "bitti"];
}

/** 73 · İzin adımı yalnız yazar rolünde (eski davet ekranındaki "Ne yapabilsin?") */
export function izinAdimiVar(rol: string): boolean {
  return rol === "yazar";
}

/** 73 · Yazarın ayrıntılı izinleri (Wise kartları) */
export type DavetYayin = "onay" | "dogrudan";
export type DavetIstatistik = "kendi" | "hepsi" | "yok";
export interface DavetIzinSecimi {
  yayin: DavetYayin;
  istatistik: DavetIstatistik;
  baskalari: boolean;
  yorum: boolean;
  medya: boolean;
}
export const ILK_IZIN: DavetIzinSecimi = { yayin: "onay", istatistik: "kendi", baskalari: false, yorum: true, medya: false };

export interface DavetIzni { izin: string; kapsam: "hepsi" | "kendi" | "yok" }

/**
 * Seçim → sunucuya giden kişiye özel izinler (rolün öntanımından FARKLAR): yazar rolü kendi haberini yazar, kendi
 * yorumlarını yönetir, kendi istatistiğini görür; onaya gönderir.
 */
export function davetIzinleri(s: DavetIzinSecimi): DavetIzni[] {
  const l: DavetIzni[] = [];
  if (s.yayin === "dogrudan") l.push({ izin: "haber.yayinla", kapsam: "kendi" });
  if (s.istatistik === "hepsi") l.push({ izin: "istatistik.gor", kapsam: "hepsi" });
  if (s.istatistik === "yok") l.push({ izin: "istatistik.gor", kapsam: "yok" });
  if (s.baskalari) l.push({ izin: "haber.yaz", kapsam: "hepsi" });
  if (!s.yorum) l.push({ izin: "yorum.yonet", kapsam: "yok" });
  if (s.medya) l.push({ izin: "medya.yonet", kapsam: "hepsi" });
  return l;
}

/** Özet çipleri ("Doğrudan yayınlar", "Tüm site istatistiği"…) */
export function davetIzinOzeti(s: DavetIzinSecimi): string[] {
  return [
    s.yayin === "dogrudan" ? "Doğrudan yayınlar" : "Onaya gönderir",
    s.istatistik === "hepsi" ? "Tüm site istatistiği" : s.istatistik === "yok" ? "İstatistik kapalı" : "Kendi istatistiği",
    ...(s.baskalari ? ["Başkalarının haberleri"] : []),
    ...(s.yorum ? [] : ["Yorum yönetimi kapalı"]),
    ...(s.medya ? ["Medya kitaplığı"] : []),
  ];
}

/** Davet edenin verebileceği izinler (benim_yetkilerim.izinler: kod → 'hepsi' | 'kendi'): yükseltme yok */
export function verilebilirMi(benim: Readonly<Record<string, string>>, izin: string, kapsam: "hepsi" | "kendi"): boolean {
  const k = benim[izin];
  return kapsam === "hepsi" ? k === "hepsi" : k === "hepsi" || k === "kendi";
}

/** 73 · Kayıtlı kişi (admin_davet_kisi / admin_davet_kisi_ara) */
export interface DavetKisisi {
  id: string;
  ad: string;
  kullaniciAdi: string | null;
  avatarKey: string | null;
  avatarUrl: string | null;
  aktif: boolean;
  ben: boolean;
  roller: Array<{ kod: string; ad: string }>;
  bekleyenDavet: boolean;
  epostaMaske: string | null;
}

export function davetKisisiOku(ham: unknown): DavetKisisi | null {
  if (!ham || typeof ham !== "object" || Array.isArray(ham)) return null;
  const o = ham as Record<string, unknown>;
  if (o.var !== true || typeof o.id !== "string") return null;
  const metin = (v: unknown) => (typeof v === "string" && v.trim() ? v : null);
  const roller = Array.isArray(o.roller)
    ? o.roller.flatMap((r) => {
      const x = (r ?? {}) as Record<string, unknown>;
      return typeof x.kod === "string" && typeof x.ad === "string" ? [{ kod: x.kod, ad: x.ad }] : [];
    })
    : [];
  return {
    id: o.id, ad: metin(o.ad) ?? "Kullanıcı", kullaniciAdi: metin(o.kullanici_adi),
    avatarKey: metin(o.avatar_key), avatarUrl: metin(o.avatar_url), aktif: o.aktif !== false, ben: o.ben === true,
    roller, bekleyenDavet: o.bekleyen_davet === true, epostaMaske: metin(o.eposta_maske),
  };
}

/** Kayıtlı kişiye istek gidebilir mi; gidemiyorsa neden (ekrandaki kart) */
export type DavetKisiDurumu = "istek" | "ekipte" | "askida" | "kendi";
export function davetKisiDurumu(k: DavetKisisi): DavetKisiDurumu {
  if (k.ben) return "kendi";
  if (!k.aktif) return "askida";
  if (k.roller.length) return "ekipte";
  return "istek";
}

export function davetKisiMetni(k: DavetKisisi): string {
  switch (davetKisiDurumu(k)) {
    case "kendi": return "Bu senin hesabın; kendini davet edemezsin.";
    case "askida": return "Bu hesap askıda; önce Kullanıcılar ekranından aç.";
    case "ekipte": return `Bu kişi zaten ekipte (${k.roller.map((r) => r.ad).join(", ")}). Rolünü Ekip ekranından değiştir.`;
    default: return k.bekleyenDavet
      ? "Kayıtlı hesap. Bekleyen bir daveti var; yeni istek eskisinin yerine geçer."
      : "Kayıtlı hesap. Kişiye istek gidecek; kendi hesabıyla kabul edince rolü alır.";
  }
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
