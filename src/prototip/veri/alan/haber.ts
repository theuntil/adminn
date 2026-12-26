"use client";
/**
 * HABERLER (prototip AdminNews: liste, onay bekleyenler, ayrıntı)
 *
 * Liste sunucuda süzülür ve sayfalanır (admin_panel_haberler, YAMA 308):
 * prototipteki gibi bütün haberler istemciye çekilmez. Satırlar prototipin
 * haber nesnesine çevrilir; ayrıntı admin_haber_detay'dan gelir.
 * Eylemler (onay, ret, yayından kaldırma, vitrin, silme) bileşende doğrudan
 * RPC ile yapılır; "news" koleksiyonu yalnız ekran (genel fark yazıcısı yok).
 */
import { afisAdres, gorselAdres, kapakAdres, videoAdres, videoDurumMetni } from "@/lib/medya-adres";
import { acikTon, medyaAdres, renkSec, rpc, tarihGoreli, type Baglam, izin } from "../canli";
import { sayfaEkle, yukleyiciEkle } from "../kayit";
import { gomuleriOku } from "@/lib/gomu";

/** prototip süzgeç adı → sunucu durumu */
export const SUZGEC: Record<string, string> = {
  "Tümü": "tumu", "Yayında": "yayinda", "Onay bekliyor": "bekleyen", "Taslak": "taslak",
  "Planlandı": "planli", "Reddedildi": "reddedilen", "Arşivlendi": "arsiv",
};

export function durumEtiketi(r: { status?: string; planli?: boolean }): string {
  switch (r.status) {
    case "published": return r.planli ? "Planlandı" : "Yayında";
    case "pending_review": return "Onay bekliyor";
    case "draft": return "Taslak";
    case "rejected": return "Reddedildi";
    case "archived": return "Arşivlendi";
    default: return "Taslak";
  }
}

export function haberTuru(r: any): string {
  if (r.son_dakika) return "Son dakika";
  if (r.has_video) return "Video";
  if (Number(r.gorsel_sayisi ?? 0) >= 3) return "Galeri";
  return "Standart";
}

/** Kapak: hazır görselin ya da videonun afişinin CDN adresi */
export function kapakAdresi(cdn: string, k: any): string {
  if (!k) return "";
  /* 37: botun işlediği boy (card) ya da videonun afişi; eskiden klasörün kendisi açılıyordu */
  return kapakAdres(cdn, k, "card");
}

/** admin_panel_haberler satırı → prototip haber nesnesi */
export function haberSatiri(r: any, b: Pick<Baglam, "cdn">) {
  const ajans = !!r.source_id && !r.author_id;
  return {
    id: String(r.id), slug: r.slug ?? "", title: String(r.title ?? "").trim() || "(başlıksız)",
    topic: r.category_id ?? "", topicName: r.kategori ?? "", topicColor: r.kategori_renk ? acikTon(r.kategori_renk) : "",
    author: ajans ? "" : (r.author_id ?? ""), authorName: r.yazar ?? "",
    agency: r.source_id && (ajans || r.ajans) ? String(r.source_id) : "",
    agencyName: r.kaynak ?? "", byline: r.byline ?? "",
    sourceId: r.servis_id ?? "", importedVia: r.servis_ad ? r.servis_ad + " servisinden" : (r.haber_kodu ? "Otomatik içe aktarma" : ""),
    status: durumEtiketi(r), dbStatus: r.status, scheduled: !!r.planli,
    /* 59: okunma yalnız istatistik izniyle gelir; yoksa null (liste sütunu da çizilmez) */
    views: r.goruntulenme == null ? null : Number(r.goruntulenme), comments: Number(r.yorum_sayisi ?? 0),
    date: tarihGoreli(r.planli ? r.published_at : (r.published_at ?? r.created_at)),
    publishedAt: r.published_at ?? null, createdAt: r.created_at ?? null,
    type: haberTuru(r), showcase: r.sabit_sira !== null && r.sabit_sira !== undefined, pin: r.sabit_sira ?? null,
    scMode: r.sabit_bitis ? "date" : "none", showcaseUntil: r.sabit_bitis ?? "",
    spot: r.summary ?? "", body: "", tags: Array.isArray(r.tags) ? r.tags : [],
    allowComments: r.yorum_acik !== false, cover: kapakAdresi(b.cdn, r.kapak), breaking: !!r.son_dakika,
    rejectNote: r.red_notu ?? "", pendingChange: !!r.degisiklik_bekliyor, code: r.haber_kodu ?? "",
  };
}

export type HaberSorgu = { durum: string; q: string; offset: number; toplam: number; ids: string[]; yukleniyor?: boolean };

/** Bir sayfa haber: süzgeç + arama (sayfalama offset ile) */
/** 68: `ek` — ayrıntılı süzgecin alanları (lib/haber-suzgec › suzgecYuku) */
export async function haberleriGetir(b: Pick<Baglam, "sb" | "cdn">, durum: string, q: string, offset = 0, limit = 50, ek?: Record<string, unknown>) {
  const v = await rpc(b.sb, "admin_panel_haberler", { p: { ...(ek ?? {}), durum, q: q || null, offset, limit } });
  return {
    satirlar: ((v?.satirlar ?? []) as any[]).map((r) => haberSatiri(r, b)),
    sayilar: (v?.sayilar ?? {}) as Record<string, number>,
    toplam: Number(v?.toplam ?? 0),
  };
}

yukleyiciEkle("haberler", {
  taze: 20_000,
  anahtar: (b) => b.rota.page,
  async oku(b) {
    const durum = b.rota.page === "pending" ? "bekleyen" : "tumu";
    const sonuc = await haberleriGetir(b, durum, "", 0, b.rota.page === "pending" ? 100 : 50);
    const sorgu: HaberSorgu = { durum, q: "", offset: sonuc.satirlar.length, toplam: sonuc.toplam, ids: sonuc.satirlar.map((x) => x.id) };
    return { ata: { news: sonuc.satirlar, haberSayac: sonuc.sayilar, haberSorgu: sorgu } };
  },
});

/** Ayrıntı: admin_haber_detay + bildirim geçmişi → prototip alanları */
yukleyiciEkle("haberDetay", {
  taze: 10_000,
  anahtar: (b) => String(b.rota.id ?? ""),
  async oku(b) {
    const id = b.rota.id;
    if (!id) return {};
    const admin = izin(b.ben, "bildirim.gonder");  /* yama 315: haberin bildirimleri bildirim izniyle */
    /* 59: istatistik izni hiç yoksa içgörü istenmez (sunucu da reddeder); "kendi" kapsamında yalnız kendi haberi */
    const istatistik = izin(b.ben, "istatistik.gor", true);
    const [d, liste, bild, icg] = await Promise.all([
      rpc(b.sb, "admin_haber_detay", { p_id: id }),
      rpc(b.sb, "admin_panel_haberler", { p: { q: id, limit: 1 } }),
      admin ? rpc(b.sb, "admin_haber_bildirimleri", { p_article_id: id }).catch(() => null) : Promise.resolve(null),
      istatistik ? rpc(b.sb, "admin_haber_icgoru", { p_id: id, p_aralik: "7g" }).catch(() => null) : Promise.resolve(null),
    ]);
    const satir = ((liste?.satirlar ?? []) as any[])[0];
    const temel = satir ? haberSatiri(satir, b) : null;
    const h = d?.haber ?? {};
    const medya = ((d?.medya ?? []) as any[]).map((m) => {
      const kind = m.type === "video" ? "video" : m.type === "audio" ? "audio" : "image";
      const src = kind === "image" ? gorselAdres(b.cdn, m, "full") : kind === "video" ? videoAdres(b.cdn, m) : medyaAdres(b.cdn, m.storage_key);
      const sn = Number(m.duration_sec ?? 0);
      return { id: String(m.id), kind, name: m.caption || (m.storage_key ? String(m.storage_key).split("/").pop() : "dosya"),
        size: 0, src, poster: afisAdres(b.cdn, m, kind === "video" ? "full" : "card"), dur: sn ? `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, "0")}` : "",
        /* 43: oynatılamayan videoda (atlanmış, işleniyor, başarısız) oynatıcının yerine yazılan neden */
        mesaj: kind === "video" ? videoDurumMetni(b.cdn, m) : "",
        status: m.status, error: m.last_error ?? "" };
    });
    /* 59: sayılar yalnız izinle gelir (tam kapsam ya da yazarın kendi haberi); izin yoksa bölüm hiç çizilmez */
    const istatistikIzni = d?.istatistik_izni === true && !!d?.istatistik;
    const ist = istatistikIzni ? d.istatistik : {};
    const yorumlar = ((d?.yorumlar ?? []) as any[]).map((c) => ({
      id: String(c.id), user: "", userName: c.misafir ? (c.yazar ?? "Misafir") : (c.yazar ?? "Okur"),
      username: c.yazar_username ?? "", color: renkSec(c.yazar_username ?? c.id),
      news: String(id), text: String(c.body ?? ""), status: c.status, time: tarihGoreli(c.created_at),
      likes: 0, reports: Number(c.report_count ?? 0), createdAt: c.created_at,
    }));
    const bildirimler = ((bild?.gonderimler ?? []) as any[]).map((x) => ({
      id: String(x.id), title: x.baslik ?? "", status: x.durum ?? "", sent: Number(x.basarili ?? 0),
      failed: Number(x.basarisiz ?? 0), target: Number(x.hedef ?? 0), at: x.gonderildi ?? x.planlanan ?? x.olusturma ?? null,
    }));
    const detay = {
      id: String(id), body: h.body_text ?? "", bodyJson: h.body ?? null, tags: h.tags ?? [],
      media: medya, stats: ist, istatistikIzni, comments: yorumlar, pushes: bildirimler, canPush: bild?.gonderilebilir !== false,
      /* 65: yorumların sayısı sunucudan (liste son 50; ağaç HaberYorumlari'nda panel_haber_yorumlari ile) */
      commentTotal: Number.isFinite(Number(d?.yorum_sayisi)) ? Number(d?.yorum_sayisi) : yorumlar.length,
      week: ((icg?.seri ?? []) as any[]).map((x) => ({ t: x.t, n: Number(x.n ?? 0) })), avgRead: icg?.ozet?.ort_sure ?? null,
      slug: h.slug ?? "", city: d?.sehir?.name ?? d?.sehir ?? "", categories: d?.kategoriler ?? [],
      ai: d?.ai ?? null, translations: d?.ceviriler ?? [], readMinutes: h.reading_minutes ?? null,
      seoTitle: h.seo_title ?? "", seoDesc: h.seo_description ?? "",
      /* 45: sosyal medya gömüleri (yalnız geçerli {platform, tur, kimlik}) */
      gomuler: gomuleriOku(h.gomuler),
    };
    const out: Record<string, unknown> = { haberDetay: { ...(b.db.haberDetay ?? {}), [String(id)]: detay } };
    /* 43: kapak hangi medya — ayrıntıdaki kapağa basınca o açılır (video ise oynar) */
    const kapakId = h.cover_media_id ? String(h.cover_media_id) : "";
    return temel ? { ata: out, birlestir: { news: [{ ...temel, body: detay.body, tags: detay.tags, media: medya, kapakId }] } } : { ata: out };
  },
});

sayfaEkle(["news", "pending"], ["temel", "haberler"]);
sayfaEkle(["newsDetail", "newsStats", "newsLikes", "newsSaves", "newsComments"], ["temel", "haberDetay"]);
sayfaEkle(["newsNew", "newsEdit"], ["temel"]);

