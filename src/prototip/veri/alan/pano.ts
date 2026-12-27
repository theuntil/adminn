"use client";
/**
 * GÖSTERGE PANELİ (prototip AdminInsights › dashboard)
 *
 * Yönetici: admin_pano_ozet (bugün / dün aynı saat / saatlik), admin_pano_canli
 * (son 30 dk), admin_gunluk_seri (son 62 gün: dün, bu hafta, bu ay kartları),
 * onay bekleyen 4 haber, son 4 yorum.
 * Yazar: yalnız kendi haberleri (yazar_pano_bugun + yazar_pano).
 * Sunum modu sunucuda uygulanır; istemci sayı büyütmez.
 */
import { basHarf, renkSec, rpc, tarihGoreli, zamanKisa, type Baglam, izin } from "../canli";
import { koleksiyonEkle, sayfaEkle, yukleyiciEkle } from "../kayit";

/**
 * İstatistik "bugün"ü: veritabanının günü. Mevcut istatistik işlevleri
 * (admin_pano_ozet, admin_gunluk_seri…) `current_date` kullanıyor ve Supabase
 * UTC çalışıyor; panelin seçtiği aralık aynı günlere denk gelsin diye istemci de
 * UTC gününü kullanır (Türkiye saatiyle 03:00'te gün döner).
 */
export function istanbulGun(t: Date = new Date()): string {
  return t.toISOString().slice(0, 10);
}

/** YYYY-AA-GG + n gün */
export function gunEkle(gun: string, n: number): string {
  const d = new Date(gun + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export type PanoHaber = { id: string; title: string; yazar: string; kategori: string; tarih: string; renk: string };
export type PanoYorum = { id: string; ad: string; renk: string; zaman: string; metin: string; haberId: string; haberBaslik: string };
export type GunSatir = { gun: string; okuma: number; ziyaretci: number };

function haberKisa(satirlar: any[] | undefined): PanoHaber[] {
  return (satirlar ?? []).map((r) => ({
    id: String(r.id),
    title: String(r.title ?? "").trim() || "(başlıksız)",
    yazar: String(r.yazar ?? r.kaynak ?? "").trim() || "—",
    kategori: String(r.kategori ?? "").trim() || "Kategorisiz",
    tarih: tarihGoreli(r.created_at),
    renk: renkSec(r.yazar_username ?? r.kaynak_slug ?? r.id),
  }));
}

function gunluk(seri: any[] | undefined): GunSatir[] {
  return (seri ?? []).map((x) => ({ gun: String(x.gun), okuma: Number(x.okuma ?? 0), ziyaretci: Number(x.ziyaretci ?? 0) }));
}

async function yonetici(b: Baglam) {
  const bugun = istanbulGun();
  /* yama 315: her kart kendi izniyle (moderatör istatistik görmez, analist yorum görmez); izni yoksa boş */
  const ist = izin(b.ben, "istatistik.gor"), hab = izin(b.ben, "haber.yaz"), yrm = izin(b.ben, "yorum.yonet");
  /* 74: alt bölümün verisi — son 7 günün raporu (en çok okunanlar, şehirler, platform) ve mağaza indirmeleri */
  const ayar = izin(b.ben, "ayar.yonet");
  const [ozet, canli, seri, bek, yor, rapor, magaza] = await Promise.all([
    ist ? rpc(b.sb, "admin_pano_ozet") : Promise.resolve({}),
    ist ? rpc(b.sb, "admin_pano_canli") : Promise.resolve({}),
    ist ? rpc<any[]>(b.sb, "admin_gunluk_seri", { p_bas: gunEkle(bugun, -61), p_bit: bugun }) : Promise.resolve([]),
    hab ? rpc(b.sb, "admin_haber_liste", { p: { status: "pending_review", limit: 4 } }) : Promise.resolve(null),
    yrm ? rpc(b.sb, "admin_yorum_liste", { p: { limit: 4 } }) : Promise.resolve(null),
    ist ? rpc<any>(b.sb, "admin_panel_istatistik", { p_bas: gunEkle(bugun, -6), p_bit: bugun }).catch(() => null) : Promise.resolve(null),
    ayar ? rpc<any>(b.sb, "admin_magaza_durumu").catch(() => null) : Promise.resolve(null),
  ]);
  const yorumlar: PanoYorum[] = ((yor?.satirlar ?? []) as any[]).map((r) => ({
    id: String(r.id),
    ad: String(r.yazar ?? "Okur"),
    renk: renkSec(r.yazar_username ?? r.id),
    zaman: zamanKisa(r.created_at),
    metin: String(r.body ?? ""),
    haberId: String(r.haber_id ?? ""),
    haberBaslik: String(r.haber_baslik ?? ""),
  }));
  return {
    tur: "admin" as const, bugun, ozet, canli, gunluk: gunluk(seri),
    bekleyen: haberKisa(bek?.satirlar), yorumlar, zaman: Date.now(),
    rapor: rapor && !rapor.hazirlaniyor ? rapor : null, magaza: magaza ?? null,
    /* yama 315: hangi kartlar çizilecek (izni olmayan karta sıfır yazılmasın) */
    yetki: { ist, hab, yrm },
  };
}

async function yazar(b: Baglam) {
  const bugun = istanbulGun();
  const [v, yp, bek] = await Promise.all([
    rpc(b.sb, "yazar_pano_bugun"),
    rpc(b.sb, "yazar_pano"),
    rpc(b.sb, "admin_haber_liste", { p: { status: "pending_review", limit: 4 } }),
  ]);
  const yorumlar: PanoYorum[] = ((yp?.son_yorumlar ?? []) as any[]).slice(0, 4).map((r) => ({
    id: String(r.id),
    ad: String(r.yazan?.ad ?? "Okur"),
    renk: renkSec(r.yazan?.username ?? r.id),
    zaman: zamanKisa(r.created_at),
    metin: String(r.metin ?? ""),
    haberId: String(r.haber?.id ?? ""),
    haberBaslik: String(r.haber?.title ?? ""),
  }));
  return {
    tur: "yazar" as const, bugun, ozet: v, canli: v?.canli ?? { seri: [], simdi: 0 },
    gunluk: gunluk(v?.gunluk), bekleyen: haberKisa(bek?.satirlar), yorumlar, zaman: Date.now(),
    bekleyenSayi: Number(yp?.sayilar?.incelemede ?? 0), etkilesim: yp?.etkilesim ?? null,
    /* yama 315: istatistik izni veritabanından (yazar_pano/yazar_pano_bugun `istatistik` bayrağı) */
    yetki: { ist: v?.istatistik !== false && yp?.istatistik !== false, hab: true, yrm: izin(b.ben, "yorum.yonet", true) },
  };
}

yukleyiciEkle("pano", {
  taze: 30_000,
  async oku(b) {
    if (b.ben.rol === "super") return { ata: { pano: await yonetici(b) } };
    if (b.ben.rol === "author") return { ata: { pano: await yazar(b) } };
    return { ata: { pano: null } };
  },
});

sayfaEkle(["dashboard"], ["pano"]);
koleksiyonEkle("pano", { yalnizEkran: true });

/** Baş harf + renk (bileşenlerin ortak kısayolu) */
export const kisaKimlik = (ad: string, anahtar?: string) => ({ initials: basHarf(ad), color: renkSec(anahtar ?? ad) });
