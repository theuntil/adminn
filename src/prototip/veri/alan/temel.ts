"use client";
/**
 * TEMEL BAŞVURU VERİSİ: kategoriler (prototipte "topics"), yazarlar, ajanslar
 * (kurum + haber ajansları), haber servisleri (prototipte "sources").
 * Haber, yorum, kategori, kişi sayfalarının ortak sözlüğü; 60 sn taze.
 * Yazar rolü yalnız kategorileri ve kendini görür (sunucu da öyle süzer).
 */
import { acikTon, medyaAdres, onceMetni, renkSec, rpc, tarihKisa, type Baglam, izin } from "../canli";
import { koleksiyonEkle, yukleyiciEkle } from "../kayit";
import { isciNabzi } from "@/components/admin/saglayici/islemler";
import { DURUM_ROZETI, saglayiciDurumu, sonHata } from "@/lib/servis-tanim";

export function konuSatiri(c: any, sayi: Record<string, number>, b: Baglam) {
  return {
    id: String(c.id), slug: c.slug, name: c.name ?? "", short: c.short_name ?? "",
    color: c.color ? acikTon(c.color) : renkSec(c.slug), dbColor: c.color ?? "", textColor: c.text_color ?? "",
    count: Number(sayi[c.id] ?? 0), desc: c.description ?? "",
    cover: medyaAdres(b.cdn, c.cover_key), coverKey: c.cover_key ?? "",
    parent: c.parent_id ?? "", inMenu: c.show_in_menu !== false, home: !!c.show_in_home,
    app: c.show_in_home !== false, seoTitle: c.seo_title ?? "", seoDesc: c.seo_description ?? "",
    active: c.is_active !== false, kind: c.kind ?? "topic", order: Number(c.sort_order ?? 0),
    names: c.adlar ?? {},
    /* yama 312: kategori bayrakları gerçek (bildirim konusu, RSS, yorum varsayılanı) */
    push: c.bildirim_konusu !== false, rss: c.rss_acik !== false, comments: c.yorum_varsayilan !== false,
  };
}

export function yazarSatiri(a: any, b: Baglam) {
  const ad = String(a.display_name ?? a.username ?? "").trim() || "İsimsiz";
  return {
    id: String(a.id), name: ad, username: a.username ?? "",
    role: a.title || (a.role === "admin" ? "Yönetici" : a.role === "editor" ? "Editör" : "Yazar"),
    dbRole: a.role, email: a.email ?? "", color: renkSec(a.id),
    avatar: medyaAdres(b.cdn, a.avatar_key), articles: Number(a.haber_toplam ?? 0),
    published: Number(a.haber_yayinda ?? 0), pending: Number(a.haber_bekleyen ?? 0),
    comments: Number(a.yorum_toplam ?? 0), followers: 0,
    /* "İzinli" = yazarlar sayfasında gösterilmiyor (admin_yazar_gorunurluk); kapalı hesap "Engelli" */
    status: a.is_active === false ? "Engelli" : a.yazarlar_sayfasinda ? "Aktif" : "İzinli", active: a.is_active !== false,
    onAuthorsPage: !!a.yazarlar_sayfasinda, direct: !!a.dogrudan_yayin, canStats: !!a.istatistik_gorebilir,
    joined: tarihKisa(a.created_at), lastSeen: a.last_seen_at ?? null, bio: a.bio ?? "", twitter: "",
  };
}

/* 36: logosu yüklenmemiş bilinen ajans hesapları paketteki logoyla görünür (yazı kutusu değil) */
const AJANS_LOGOSU: Record<string, [string, string]> = {
  iha: ["/assets/logos/iha-a.png", "/assets/logos/iha-b.png"],
  aa: ["/assets/logos/aa.png", "/assets/logos/aa-white.png"],
};

export function ajansSatiri(g: any, b: Baglam) {
  const kisa = String(g.short_name ?? g.name ?? "");
  const paket = AJANS_LOGOSU[String(g.slug ?? "")];
  return {
    id: String(g.id), slug: g.slug, kind: g.is_agency ? "agency" : "house", name: g.name ?? "",
    short: kisa, byline: kisa,
    logo: medyaAdres(b.cdn, g.logo_key) || (paket ? paket[0] : ""),
    logoDark: medyaAdres(b.cdn, g.logo_dark_key) || (paket ? paket[1] : ""),
    logoKey: g.logo_key ?? "", logoDarkKey: g.logo_dark_key ?? "",
    /* 55: ajansın rengi yok — görseli logosu; logo yoksa her yerde aynı nötr zeminde baş harfler */
    color: "var(--kb-notr, #EDF0EA)", site: g.website ?? "", email: g.email ?? "", bio: g.description ?? "",
    status: g.is_active === false ? "Arşivde" : "Aktif", active: g.is_active !== false,
    created: tarihKisa(g.created_at), newsBase: Number(g.haber ?? 0), week: Number(g.hafta ?? 0),
    lastNews: g.son_haber ?? null, linked: Number(g.bagli ?? 0), failing: Number(g.hatali ?? 0),
    system: !!g.sistem, order: Number(g.sort_order ?? 0),
  };
}

export function servisSatiri(s: any, botCanli?: boolean | null) {
  const ayar = (s.ayar ?? {}) as Record<string, any>;
  /* yama 316: tek durum makinesi (lib/servis-tanim): Taslak, Sınanmadı, Sınanıyor, Bağlı, Hata, Bot yok, Duraklatıldı */
  const sh = sonHata(s);
  return {
    id: String(s.id), name: s.ad ?? "", kind: s.tip === "rss" ? "RSS" : s.tip === "aa" ? "AA API" : s.tip === "iha" ? "İHA RSS" : (s.tip ?? ""),
    provider: s.tip ?? "", type: s.tur ?? "haber",
    agencySlug: s.kaynak_slug ?? "", agencyId: "", active: !!s.etkin, system: !!s.sistem,
    status: DURUM_ROZETI[saglayiciDurumu(s, botCanli)],
    lastOk: s.son_basari_at ?? null, lastErr: sh?.an ?? s.son_hata_at ?? null, error: sh?.ileti ?? "", errorCode: sh?.kod ?? null,
    last: s.son_basari_at ? onceMetni(s.son_basari_at) : "henüz yok",
    failures: Number(s.ardisik_hata ?? 0), order: Number(s.oncelik ?? 0), cfg: ayar,
    url: typeof ayar.adres === "string" ? ayar.adres : "", auto: ayar.yayinla !== false && ayar.yayinla !== undefined ? !!ayar.yayinla : false,
    count: 0, logo: "", sirlar: (s.sirlar ?? []) as any[],
  };
}

async function temelOku(b: Baglam) {
  /* yama 315: bütün yazarlar ve ajanslar haberleri tam kapsamla yazana (editör, yönetici); her parça kendi izniyle */
  const admin = izin(b.ben, "haber.yaz");
  const kat = await b.sb.from("categories")
    .select("id,slug,name,short_name,description,color,text_color,icon,cover_key,parent_id,sort_order,is_active,show_in_menu,show_in_home,seo_title,seo_description,kind,adlar,bildirim_konusu,rss_acik,yorum_varsayilan")
    .order("sort_order", { ascending: true }).order("name", { ascending: true });
  if (kat.error) throw kat.error;
  if (!admin) {
    const ben = b.ben;
    return {
      topics: (kat.data ?? []).map((c) => konuSatiri(c, {}, b)),
      authors: [{ id: ben.id, name: ben.ad, username: "", role: "Yazar", color: ben.renk, avatar: ben.avatar,
        articles: 0, status: "Aktif", active: true, email: ben.eposta }],
      agencies: [], sources: [],
    };
  }
  const [sayi, yaz, aj, sg, nabiz] = await Promise.all([
    izin(b.ben, "istatistik.gor")
      ? rpc<Record<string, number>>(b.sb, "admin_kategori_sayilari").catch(() => ({}))
      : Promise.resolve({} as Record<string, number>),
    b.sb.from("admin_yazarlar").select("*").order("display_name", { ascending: true }),
    izin(b.ben, "ekip.yonet") ? rpc(b.sb, "admin_ajanslar") : Promise.resolve({ satirlar: [], ozet: {} }),
    izin(b.ben, "ayar.yonet") ? rpc(b.sb, "admin_saglayici_liste").catch(() => null) : Promise.resolve(null),
    izin(b.ben, "ayar.yonet") ? isciNabzi(b.sb).catch(() => null) : Promise.resolve(null),
  ]);
  const botCanli = nabiz ? nabiz.canli : null;
  if (yaz.error) throw yaz.error;
  return {
    topics: (kat.data ?? []).map((c) => konuSatiri(c, sayi ?? {}, b)),
    authors: (yaz.data ?? []).map((a) => yazarSatiri(a, b)),
    agencies: ((aj?.satirlar ?? []) as any[]).map((g) => ajansSatiri(g, b)),
    ajansOzet: aj?.ozet ?? {},
    sources: (() => {
      /* kaynak ↔ ajans hesabı: sağlayıcının kaynak_slug'ı ajansın slug'ı */
      const ajans = ((aj?.satirlar ?? []) as any[]);
      return (((sg?.saglayicilar ?? []) as any[]).filter((s) => s.tur === "haber")).map((s) => servisSatiri(s, botCanli)).map((x) => {
        const g = ajans.find((a) => a.slug && a.slug === x.agencySlug);
        return g ? { ...x, agencyId: String(g.id), count: Number(g.haber ?? 0), logo: g.logo_key ? medyaAdres(b.cdn, g.logo_key) : "" } : x;
      });
    })(),
  };
}

yukleyiciEkle("temel", {
  taze: 60_000,
  async oku(b) {
    return { ata: await temelOku(b) };
  },
});

koleksiyonEkle("ajansOzet", { yalnizEkran: true });
