/**
 * Posta işçisinin veritabanı uçları (yama 294 · 317i). Hepsi service_role; panel bunları çağıramaz.
 * Kuyruktaki parola yalnız kasa şifreli (kb1) geliyor ve komut bitince veritabanında siliniyor.
 * yama 317i (30s): tek kaynak Stalwart — hesap/liste/kural aynası ve geri dönen olayları.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Hesap, Liste, OtomatikYanit, Yonlendirme } from "./stalwart/yonetim.js";
import type { TaramaKutusu, TaramaSonucu } from "./tarama.js";

export type KomutTuru =
  | "liste" | "kisitlama" | "kural_liste" | "olustur" | "sifre" | "sil" | "ad_degistir" | "takma_ekle" | "takma_sil"
  | "kota" | "gorunen_ad" | "dondur" | "coz" | "grup_olustur" | "grup_sil" | "grup_uye" | "liste_olustur"
  | "liste_guncelle" | "liste_sil" | "yonlendirme_ekle" | "yonlendirme_sil" | "yanit_kaydet" | "yanit_sil"
  | "yakala_ekle" | "yakala_sil";

export interface PostaKomutu {
  id: number;
  tur: KomutTuru | string;
  adres: string | null;
  /** Stalwart hesap (ya da liste) kimliği */
  kutu_id: string | null;
  /** Yalnız olustur/sifre: kasa şifreli parola */
  sifre_kasa: string | null;
  ek?: Record<string, unknown> | null;
  /** olustur: kutunun bağlanacağı kişi (rolü ve adı) */
  kisi?: { rol: string; ad: string | null } | null;
  alan_adi: string | null;
  etkin: boolean;
}

export interface PostaSonucu {
  ok: boolean;
  ileti: string;
  kod?: string;
  /** 75: başarısızlıkta panelin hata kataloğu kodu (KIMLIK_REDDEDILDI, AG_ZAMAN_ASIMI …) */
  hata_kodu?: string;
  sayi?: number;
  /** aynaya yazılacak hesap (değişen) */
  hesap?: Hesap | null;
  /** ortak kutu üyeliğinde üyenin güncel hâli */
  uye?: Hesap | null;
  liste?: Liste | null;
}

export interface PostaDb {
  komutAl(isci: string): Promise<PostaKomutu | null>;
  komutBitir(id: number, basarili: boolean, sonuc: PostaSonucu, isci: string): Promise<boolean>;
  /** Tam eşitleme: bütün hesaplar, listeler, tümünü yakala */
  hesaplariYaz(hesaplar: Hesap[], listeler: Liste[], yakala: string | null): Promise<number>;
  hesapYaz(h: Hesap): Promise<void>;
  kurallariYaz(adres: string, k: { yonlendirmeler: Yonlendirme[]; otomatik_yanit: OtomatikYanit | null }): Promise<number>;
  yakalaYaz(adres: string | null): Promise<void>;
  bakim(): Promise<void>;
  /** 61: gelen kutusu taraması — taranacak hesaplar ve sonuç (okunmamış, yeni ileti kimlikleri; içerik yok) */
  taramaListesi(): Promise<TaramaKutusu[]>;
  taramaYaz(kutular: TaramaSonucu[]): Promise<{ kutu: number; bildirim: number }>;
}

/** Köprünün bilet doğrulaması ve işlem kaydı */
export interface BiletBilgisi {
  kullanici_id: string;
  adres: string;
  /** Stalwart hesap kimliği (web postası) */
  kutu_id: string | null;
  kaynak_id: string | null;
  baskasinin: boolean;
  salt_okunur: boolean;
  bitis: string;
  rol: string;
  hesap_turu: "kisi" | "grup";
  gorunen_ad: string | null;
  imza: string | null;
  /** 53: kutunun ayarı — giden posta sitenin şablonuyla (öntanımlı açık) */
  sablon: boolean;
}

/** 53: şablonlu giden posta için marka (Ayarlar › E-posta ve sitenin logosu) */
export interface PostaMarkasi {
  ad: string | null;
  siteUrl: string | null;
  altNot: string | null;
  logoGoster: boolean;
  logo: { koyu: string | null; acik: string | null } | null;
}

export interface KopruDb {
  biletDogrula(bilet: string): Promise<BiletBilgisi | null>;
  kayit(kullanici: string, eylem: string, hedef: string, ayrinti: Record<string, unknown>): Promise<void>;
  /** 53: yoksa (eski sınama düzeni) şablon uygulanmaz, düz metin gider */
  markaOku?(): Promise<PostaMarkasi | null>;
}

export class PostaFonksiyonYok extends Error {
  constructor(ad: string) {
    super(`Veritabanında ${ad} yok (kurulum 2026-12-10-30s değil)`);
    this.name = "PostaFonksiyonYok";
  }
}

function yok(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "PGRST202" || error.code === "42883"
    || /could not find the function|does not exist/i.test(error.message ?? "");
}

export class PostaDbSupabase implements PostaDb {
  constructor(private readonly sb: SupabaseClient) {}

  private async rpc<T>(ad: string, arg: Record<string, unknown>): Promise<T> {
    const { data, error } = await this.sb.rpc(ad, arg);
    if (error) {
      if (yok(error)) throw new PostaFonksiyonYok(ad);
      throw new Error(`${ad}: ${error.message}`);
    }
    return data as T;
  }

  async komutAl(isci: string): Promise<PostaKomutu | null> {
    const k = await this.rpc<PostaKomutu | null>("kb_posta_komut_al", { p_isci: isci });
    return k && typeof k === "object" && typeof k.id === "number" ? k : null;
  }

  async komutBitir(id: number, basarili: boolean, sonuc: PostaSonucu, isci: string): Promise<boolean> {
    return Boolean(await this.rpc<boolean>("kb_posta_komut_bitir", {
      p_id: id, p_basarili: basarili, p_sonuc: sonuc, p_isci: isci,
    }));
  }

  async hesaplariYaz(hesaplar: Hesap[], listeler: Liste[], yakala: string | null): Promise<number> {
    return Number(await this.rpc<number>("kb_posta_hesaplari_yaz", { p_hesaplar: hesaplar, p_listeler: listeler, p_yakala: yakala })) || 0;
  }

  async hesapYaz(h: Hesap): Promise<void> {
    await this.rpc<unknown>("kb_posta_hesap_yaz", { p_hesap: h });
  }

  async kurallariYaz(adres: string, k: { yonlendirmeler: Yonlendirme[]; otomatik_yanit: OtomatikYanit | null }): Promise<number> {
    return Number(await this.rpc<number>("kb_posta_kurallari_yaz", { p_adres: adres, p_kurallar: k })) || 0;
  }

  async yakalaYaz(adres: string | null): Promise<void> {
    await this.rpc<unknown>("kb_posta_yakala_yaz", { p_adres: adres });
  }

  async bakim(): Promise<void> {
    await this.rpc<unknown>("kb_posta_bakim", {});
  }

  async taramaListesi(): Promise<TaramaKutusu[]> {
    const l = await this.rpc<unknown>("kb_posta_tarama_listesi", {});
    return (Array.isArray(l) ? l : []).filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
      .filter((x) => typeof x.kutu_id === "string" && typeof x.adres === "string")
      .map((x) => ({ kutu_id: x.kutu_id as string, adres: x.adres as string, durum: typeof x.durum === "string" ? x.durum : null }));
  }

  async taramaYaz(kutular: TaramaSonucu[]): Promise<{ kutu: number; bildirim: number }> {
    if (!kutular.length) return { kutu: 0, bildirim: 0 };
    const r = await this.rpc<Record<string, unknown> | null>("kb_posta_tarama_yaz", { p: { kutular } });
    return { kutu: Number(r?.kutu ?? 0) || 0, bildirim: Number(r?.bildirim ?? 0) || 0 };
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class KopruDbSupabase implements KopruDb {
  constructor(private readonly sb: SupabaseClient) {}

  async biletDogrula(bilet: string): Promise<BiletBilgisi | null> {
    const { data, error } = await this.sb.rpc("kb_posta_bilet_dogrula", { p_bilet: bilet });
    if (error) {
      if (yok(error)) throw new PostaFonksiyonYok("kb_posta_bilet_dogrula");
      throw new Error(`kb_posta_bilet_dogrula: ${error.message}`);
    }
    return biletCoz(data);
  }

  async kayit(kullanici: string, eylem: string, hedef: string, ayrinti: Record<string, unknown>): Promise<void> {
    const { error } = await this.sb.rpc("kb_posta_kayit", {
      p_kullanici: kullanici, p_eylem: eylem, p_hedef: hedef, p_ayrinti: ayrinti,
    });
    if (error) throw new Error(`kb_posta_kayit: ${error.message}`);
  }

  async markaOku(): Promise<PostaMarkasi | null> {
    const [a, l] = await Promise.all([
      this.sb.rpc("kb_mail_calisma_ayari"),
      this.sb.from("public_site_settings").select("logo_dark_key, logo_light_key").maybeSingle(),
    ]);
    if (a.error) return null;
    return markaCoz(a.data, l.error ? null : l.data);
  }
}

/** Posta ayarı + site logosu → marka (eksik alan null) */
export function markaCoz(ayar: unknown, logo: unknown): PostaMarkasi {
  const o = ayar && typeof ayar === "object" ? (ayar as Record<string, unknown>) : {};
  const b = o.brand && typeof o.brand === "object" ? (o.brand as Record<string, unknown>) : {};
  const l = logo && typeof logo === "object" ? (logo as Record<string, unknown>) : {};
  const m = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const koyu = m(l.logo_dark_key), acik = m(l.logo_light_key);
  return {
    ad: m(b.name), siteUrl: m(b.site_url), altNot: m(b.footer_note), logoGoster: b.logo_goster !== false,
    logo: koyu || acik ? { koyu, acik } : null,
  };
}

/** Veritabanının bilet yanıtı → güvenli biçim (eksik/yanlışsa null) */
export function biletCoz(data: unknown): BiletBilgisi | null {
  if (!data || typeof data !== "object") return null;
  const o = data as Record<string, unknown>;
  if (typeof o.kullanici_id !== "string" || !UUID.test(o.kullanici_id) || typeof o.adres !== "string") return null;
  const m = (v: unknown) => (typeof v === "string" && v ? v : null);
  const kimlik = (v: unknown) => (typeof v === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(v) ? v : null);
  return {
    kullanici_id: o.kullanici_id, adres: o.adres, kutu_id: kimlik(o.kutu_id), kaynak_id: kimlik(o.kaynak_id),
    baskasinin: o.baskasinin === true,
    /* güvenli yön: ikisinden biri doğruysa salt okunur */
    salt_okunur: o.salt_okunur === true || o.baskasinin === true,
    bitis: String(o.bitis ?? ""), rol: String(o.rol ?? ""),
    hesap_turu: o.hesap_turu === "grup" ? "grup" : "kisi",
    gorunen_ad: m(o.gorunen_ad), imza: m(o.imza),
    /* 53: alan yoksa (eski veritabanı) öntanımlı açık */
    sablon: o.sablon !== false,
  };
}
