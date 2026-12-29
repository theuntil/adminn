"use client";
/**
 * HABER YAZMA (prototip NewsComposer): taslak kimliği, medya yükleme (R2,
 * imzalı adres /api/yukleme), kayıt (admin_haber_kaydet / yazar_haber_kaydet),
 * vitrin ve bildirim (yayından sonra, ayrı uçlarla), yapay zekâ çevirisi
 * (ai_anlik_*: anahtar panele gelmez, isi bot yapar), düzenleme için yükleme.
 * Eski panelin (components/admin/haber-ekle) kurallarıyla aynı.
 */
import { afisAdres, gorselAdres, kapakAdres, videoAdres, videoDurumMetni } from "@/lib/medya-adres";
import { konumlarOku } from "@/lib/konum";
import type { SupabaseClient } from "@supabase/supabase-js";
import { geciciAdres } from "@/lib/kunye";
import { r2Yukle } from "@/lib/upload";
import { gorselHazirla, gorselSorunu } from "@/lib/gorsel-hazirla";
import { videoKaresi } from "@/lib/video-kare";
import { blokla, kelimeSayisi } from "@/components/admin/haber-ekle/ortak";
/* 58: gövde blokları (biçim, görsel, haber kartı) — editörle ve sunucuyla aynı biçim */
import { govdeDuzMetin, govdeMd, govdeOku } from "@/lib/haber-govde";
import { govdeNormal } from "@/lib/haber-govde-belge";
import { gomuYuku, gomuleriOku } from "@/lib/gomu";
import { ceviriYuku, cevirileriOku, doluDiller, siteDilleriOku, type SiteDili } from "@/lib/haber-ceviri";
import { onemAlani, onemDurumuOku } from "@/lib/haber-onem";
import { medyaAdres, rpc } from "../canli";

export const GORSEL_MB = 25;
/* 64: yükleme imzasının haber sınırı (lib/r2.ts › SINIR.haber = 200 MB) ve tek video türü (MP4). Önceden 500 MB ve her
   video türü seçilebiliyordu; MOV ya da 200 MB üstü dosya yer tutucuyla eklenip imzada reddediliyordu. */
export const VIDEO_MB = 200;

/*
 * 45: çeviriler DİL KODUYLA (lib/haber-ceviri.ts). Koda gömülü altı dillik ad↔kod
 * tablosu kalktı: sitenin dilleri `diller` tablosunda (public_diller), tablo hiçbir
 * dili göremiyordu ("Diller" bölümü boştu).
 */
/** Çeviri yazılabilecek diller (yayındaki, Türkçe dışı); okunamazsa boş */
export async function siteDilleri(sb: SupabaseClient): Promise<SiteDili[]> {
  try {
    return siteDilleriOku(await rpc<unknown>(sb, "public_diller"));
  } catch {
    return [];
  }
}

/** yazar_bekleyen_surum: yazarın yayındaki habere önerdiği, onay bekleyen hâl */
type BekleyenSurum = {
  title?: unknown; summary?: string | null; body?: unknown; category_id?: unknown; tags?: unknown[] | null; gomuler?: unknown;
  /** 68: bekleyen sürümün medya düzeni (null: yayındaki medya) ve konumları (null: yayındaki konumlar) */
  medya_plan?: { kapak?: unknown; ogeler?: unknown; kaldir?: unknown; sonradan?: unknown } | null;
  konumlar?: unknown;
};

export type Sehir = { id: string; name: string; plate_code: number | null; is_domestic: boolean };
export type MedyaOge = {
  id: string; kind: "image" | "video" | "audio"; name: string; size: number; cap: string;
  src: string; url: string; poster: string; yukleniyor?: boolean;
  /** 43: video oynatılamıyorsa nedeni (atlanmış, işleniyor, başarısız) — büyük görünümde oynatıcının yerine */
  mesaj?: string;
  /** 68: onay bekleyen sürüme yüklenen dosya (yayındaki haberin medyası değil; onaylanınca habere geçer) */
  bekleyen?: boolean;
};

export { kelimeSayisi };

export async function taslakAc(sb: SupabaseClient): Promise<string> {
  const v = await rpc<{ id?: string }>(sb, "admin_taslak_ac");
  if (!v?.id) throw new Error("Taslak açılamadı");
  return v.id;
}

export function dosyaSorunu(d: File): string | null {
  /* 58: SVG (betik taşıyabilir) ve tarayıcının açamadığı HEIC baştan reddedilir */
  if (d.type.startsWith("image/")) return gorselSorunu(d);
  if (d.type.startsWith("video/")) {
    if (d.type !== "video/mp4") return `${d.name}: video MP4 olmalı`;
    return d.size > VIDEO_MB * 1048576 ? `${d.name}: video en fazla ${VIDEO_MB} MB` : null;
  }
  if (d.type.startsWith("audio/")) return `${d.name}: ses dosyası yüklenemez (görsel ya da video yükle)`;
  return `${d.name}: yalnız görsel ve video`;
}

/**
 * Dosyayı yükle ve habere bağla (sıra/altyazı kayıtta yazılır).
 * 68: `bekleyen` — onaysız yayın yetkisi olmayan yazarın yayındaki haberi: dosya yayındaki habere değil onay bekleyen
 *   sürüme bağlanır (yazar_bekleyen_medya_ekle). Önceden yükleme 403 (Yetkisiz) alıyordu.
 */
export async function medyaYukle(sb: SupabaseClient, cdn: string, makaleId: string, dosya: File, o?: { bekleyen?: boolean }): Promise<MedyaOge> {
  const video = dosya.type.startsWith("video/");
  /*
   * 58: FOTOĞRAF YENİDEN ÇİZİLİR. Telefonla çekilen fotoğraftaki konum (EXIF GPS), cihaz ve tarih bilgisi dosyayla
   *   birlikte herkese açık adrese gidiyordu. Yön düzeltilir, üst veri atılır, en uzun kenar 3200 piksele iner (WebP).
   */
  let yuklenecek: Blob = dosya, ad = dosya.name, olcu: { w: number; h: number } | null = null;
  if (!video) {
    const [h] = await gorselHazirla(dosya, [3200], 0.9);
    if (h) { yuklenecek = h.blob; ad = `${dosya.name.replace(/\.[^.]+$/, "") || "gorsel"}.${h.uzanti}`; olcu = { w: h.w, h: h.h }; }
  }
  const { key } = await r2Yukle(yuklenecek, "haber", ad, undefined, makaleId);
  let poster: string | null = null;
  let sure: number | null = null;
  if (video) {
    try {
      const kare = await videoKaresi(dosya);
      if (kare) {
        sure = kare.sure;
        poster = (await r2Yukle(kare.dosya, "haber", dosya.name.replace(/\.[^.]+$/, "") + "-kapak.jpg", undefined, makaleId)).key;
      }
    } catch { /* kapaksız da yüklenir */ }
  }
  const m = await rpc<any>(sb, o?.bekleyen ? "yazar_bekleyen_medya_ekle" : "admin_medya_ekle", {
    p: {
      article_id: makaleId, type: video ? "video" : "image", storage_key: key, poster_key: poster,
      duration_sec: sure ? String(Math.round(sure)) : null, bytes: String(yuklenecek.size),
      ...(olcu ? { width: String(olcu.w), height: String(olcu.h) } : {}),
    },
  });
  return {
    id: String(m.id), kind: video ? "video" : "image", name: dosya.name, size: dosya.size, cap: "",
    src: video ? "" : medyaAdres(cdn, key), url: video ? medyaAdres(cdn, key) : "",
    poster: poster ? medyaAdres(cdn, poster) : "",
    ...(o?.bekleyen ? { bekleyen: true } : {}),
  };
}

/** 58: gövde → editörün normal hâli ve düz metni */
function govdeAc(ham: unknown): { govde: ReturnType<typeof govdeNormal>; body: string } {
  const govde = govdeNormal(govdeOku(ham));
  return { govde, body: govdeDuzMetin(govde) };
}

/** 58: kayda giden gövde: editörün blokları (eski form alanı: düz metin) */
function govdeKaydi(f: { govde?: unknown; body?: unknown }) {
  return Array.isArray(f.govde) ? govdeNormal(govdeOku(f.govde)) : blokla(String(f.body ?? ""));
}

export function medyaSil(sb: SupabaseClient, id: string | null | undefined): void {
  if (!id || id.startsWith("yerel") || id.startsWith("yukleniyor")) return;
  /*
   * ⚠ `.then` ŞART (43): Supabase sorgusu tembeldir, `await` ya da `.then` olmadan
   *   istek HİÇ gönderilmez. `void sb.rpc(...)` yazılıydı: kaldırılan kapak ve
   *   galeri görselleri veritabanında ve depoda kalıyordu.
   */
  sb.rpc("admin_medya_sil", { p_id: id }).then(({ error }) => {
    if (error) console.warn("[medya] silinemedi", error.code ?? "");
  }, () => undefined);
}

/** Düzenleme: haberin bütün alanları prototip formuna */
export async function haberAc(sb: SupabaseClient, cdn: string, id: string, sehirler: Sehir[], o?: { yazar?: boolean }) {
  const [d, konumHam, bekleyen] = await Promise.all([
    rpc<any>(sb, "admin_haber_detay", { p_id: id }),
    /* yama 317: haberin konumları (birincil önce); okunamazsa boş — haber yine açılır */
    sb.rpc("haber_konumlari_getir", { p_haber: id }).then((r) => (r.error ? [] : r.data), () => []),
    /*
     * 45: YAZARIN ONAY BEKLEYEN SÜRÜMÜ. Yazar yayındaki haberini değiştirince
     *   değişiklik bekleyen sürüme (article_drafts) yazılıyor; yeniden açınca
     *   form o sürümle açılmalı (başlık, spot, metin, kategori, etiketler,
     *   gömüler). Önceden haberin yayındaki hâli açılıyordu: yazar yeniden
     *   kaydedince bekleyen değişikliği sessizce eski hâlle eziyordu.
     *   Gömülerde NULL = "dokunulmadı" → haberinki.
     *   Yönetici haberin kendisini düzenliyor: bekleyen sürüm ona yüklenmez.
     */
    o?.yazar
      ? sb.rpc("yazar_bekleyen_surum", { p_id: id }).then((r) => (r.error ? null : r.data as BekleyenSurum | null), () => null)
      : Promise.resolve(null),
  ]);
  const h = d?.haber ?? {};
  const bek = bekleyen && typeof bekleyen === "object" ? bekleyen : null;
  /*
   * 68: yazarın bekleyen sürümünde medya düzeni varsa form onunla açılır (kapak, sıra, açıklama; bekleyen dosyalar dahil,
   *   kaldırılanlar hariç). Planın ardından yayındaki habere eklenen medya sona eklenir (onayda korunur).
   */
  const plan = bek && bek.medya_plan && typeof bek.medya_plan === "object" ? bek.medya_plan : null;
  const planOgeler = plan ? [...(Array.isArray(plan.ogeler) ? plan.ogeler : []), ...(Array.isArray(plan.sonradan) ? plan.sonradan : [])] as any[] : null;
  const medya = planOgeler ?? ((d?.medya ?? []) as any[]).slice().sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0));
  const kapakId = plan ? (typeof plan.kapak === "string" ? plan.kapak : null) : h.cover_media_id;
  const kapak = medya.find((m) => m.id === kapakId) ?? null;
  const diger = medya.filter((m) => m.id !== kapakId);
  const kaldirilan = plan && Array.isArray(plan.kaldir) ? plan.kaldir.filter((x): x is string => typeof x === "string") : [];
  const tr = cevirileriOku(d?.ceviriler);
  const sehir = sehirler.find((s) => s.id === h.city_id);
  const ai = d?.ai ?? {};
  const bekGomu = bek && Array.isArray(bek.gomuler) ? bek.gomuler : null;
  const gomuler = gomuleriOku(bekGomu ?? h.gomuler);
  /* 67: editörün önem puanı (yoksa null: yapay zekânınki geçerli) ve yapay zekânın kendi puanı */
  const onem = onemDurumuOku(d?.onem);
  return {
    onem: onem.elle, onemIlk: onem.elle, onemYz: onem.yz,
    /* 45: sosyal medya gömüleri — ilk liste kayıtta "değişti mi" için saklanıyor */
    gomuler, gomulerIlk: gomuler, gomuTaslak: "",
    /* 45: çeviriler dil koduyla (aşağıda `tr`); ilk dolu diller kayıtta "temizlendi mi" için */
    trIlk: doluDiller(tr),
    /* 45: yazarın bekleyen sürümü varsa form onunla (bekleyenSurum: başlıkta "onay bekliyor") */
    bekleyenSurum: !!bek,
    id: String(h.id ?? id),
    /* 55: haber adresi — kayıtlı adres (geçici "taslak-…" adresi formda boş sayılır: başlıktan önerilir) */
    slugIlk: typeof h.slug === "string" && !geciciAdres(h.slug) ? h.slug : "", slugElle: false, slugYeni: "",
    topic: (bek && typeof bek.category_id === "string" ? bek.category_id : null) ?? h.category_id ?? "",
    title: (bek && typeof bek.title === "string" ? bek.title : null) ?? h.title ?? "",
    spot: (bek ? bek.summary ?? "" : h.summary ?? ""),
    /*
     * 58: metin GÖVDE BLOKLARINDAN açılır. Önceden `body_text`ten açılıyordu: panelde yazılan haberlerde o alan boş
     *   kaldığı için (yama 338'e dek) düzenleme ekranı metni boş gösteriyordu. `body` düz metin (kelime sayısı vb.).
     */
    ...govdeAc(bek && Array.isArray(bek.body) ? bek.body : h.body),
    tags: bek && Array.isArray(bek.tags) ? bek.tags.filter((t): t is string => typeof t === "string") : Array.isArray(h.tags) ? h.tags : [],
    coverId: kapak?.id ?? "", cover: kapak ? kapakAdres(cdn, kapak, "full") : "",
    caption: kapak?.caption ?? "",
    /* 68: kapak bekleyen sürümün dosyası mı (değiştirilince silinmez, kayıtta düşer); kaldırılan yayındaki medya */
    coverBekleyen: !!kapak?.bekleyen, kaldirilan,
    media: diger.map((m): MedyaOge => ({
      id: String(m.id), kind: m.type === "video" ? "video" : "image",
      name: m.caption || String(m.storage_key ?? "").split("/").pop() || "dosya", size: 0, cap: m.caption ?? "",
      src: m.type === "image" ? gorselAdres(cdn, m, "card") : "",
      url: m.type === "video" ? videoAdres(cdn, m) : "", poster: afisAdres(cdn, m, "card"),
      mesaj: m.type === "video" ? videoDurumMetni(cdn, m) : "",
      ...(m.bekleyen ? { bekleyen: true } : {}),
    })),
    /*
     * ┌─ KAPAK VİDEO OLABİLİR ⚠️ (43) ───────────────────────────┐
     * │ Botun yalnız videolu haberinde kapak videonun kendisi     │
     * │ (görsel yoksa ilk video kapak oluyor). Form kapağı görsel │
     * │ sanıyordu: videonun yalnız afişi görünüyor, oynamıyordu;  │
     * │ "Değiştir" ile yeni kapak yüklenince ya da kapak          │
     * │ kaldırılınca VİDEO SİLİNİYORDU. Kapak videoysa formda      │
     * │ ayrıca işaretleniyor (oynatılır, değiştirince video        │
     * │ medyaya geçer, silmek onay ister).                        │
     * └────────────────────────────────────────────────────────────┘
     */
    coverVideo: kapak && kapak.type === "video"
      ? { url: videoAdres(cdn, kapak), mesaj: videoDurumMetni(cdn, kapak), name: kapak.caption || String(kapak.storage_key ?? "").split("/").pop() || "video" }
      : null,
    by: h.author_id ? "author" : h.source_id ? "agency" : "author",
    author: h.author_id ?? "", agency: h.source_id ?? "",
    breaking: !!h.son_dakika, allowComments: h.yorum_acik !== false,
    showcase: h.sabit_sira !== null && h.sabit_sira !== undefined, scMode: h.sabit_bitis ? "date" : "none",
    showcaseUntil: h.sabit_bitis ? String(h.sabit_bitis).slice(0, 16) : "",
    /* 32 (M-01): üç durum — editör kararı (uygun | uygun değil) ya da otomatik (yapay zekânın kararı) */
    ...cocukDurumu(ai),
    /* 32 (M-02): okura görünen düzeltme notu ve kaynağın değiştirdiği haber işareti */
    duzeltme: h.duzeltme_notu ?? "", duzeltmeIlk: h.duzeltme_notu ?? "",
    inceleme: h.inceleme_gerekli ? { neden: h.inceleme_nedeni ?? "", zaman: h.inceleme_at ?? null } : null,
    loc: sehir && !sehir.is_domestic ? "abroad" : "tr",
    city: sehir?.is_domestic ? sehir.name : "", country: sehir && !sehir.is_domestic ? sehir.name : "", abroadCity: "",
    /* 68: bekleyen sürümün konumları varsa onlar (onaylanınca uygulanır) */
    konumlar: konumlarOku(bek && Array.isArray(bek.konumlar) ? bek.konumlar : konumHam), konumDegisti: false,
    when: h.published_at && new Date(h.published_at).getTime() > Date.now() ? "later" : "now",
    date: h.published_at ? String(h.published_at).slice(0, 16) : "",
    status: h.status === "published" ? (h.published_at && new Date(h.published_at).getTime() > Date.now() ? "Planlandı" : "Yayında")
      : h.status === "pending_review" ? "Onay bekliyor" : h.status === "rejected" ? "Reddedildi" : "Taslak",
    dbStatus: h.status, publishedAt: h.published_at ?? null, tr,
  };
}

/**
 * 32 (M-01): çocuk kararı — `cocuk_elle` editör kararı (kilit); kilitsizse karar yapay zekânın (otomatik).
 * Otomatik kararın metni ayrıca: uygun / uygun değil / henüz değerlendirilmedi (çocuk modunda gizli).
 */
export function cocukDurumu(ai: any): { kids: "auto" | "yes" | "no"; kidsIlk: "auto" | "yes" | "no"; kidsReason: string; kidsReasonIlk: string; kidsAuto: string } {
  const elle = ai?.cocuk_elle === true && typeof ai?.cocuk_guvenli === "boolean";
  const kids = elle ? (ai.cocuk_guvenli ? "yes" : "no") : "auto";
  const sebep = elle && ai.cocuk_guvenli === false && Array.isArray(ai.guvenlik_sebepleri) ? ai.guvenlik_sebepleri.join(", ") : "";
  const yz = typeof ai?.cocuk_yz === "boolean" ? ai.cocuk_yz : !elle && typeof ai?.cocuk_guvenli === "boolean" ? ai.cocuk_guvenli : null;
  const yzSebep = Array.isArray(ai?.cocuk_yz_sebepler) ? ai.cocuk_yz_sebepler.join(", ") : !elle && Array.isArray(ai?.guvenlik_sebepleri) ? ai.guvenlik_sebepleri.join(", ") : "";
  const kidsAuto = yz === true ? "Yapay zekâ: uygun" : yz === false ? `Yapay zekâ: uygun değil${yzSebep ? ` · ${yzSebep}` : ""}`
    : "Henüz değerlendirilmedi · çocuk modunda gizli";
  return { kids, kidsIlk: kids, kidsReason: sebep, kidsReasonIlk: sebep, kidsAuto };
}

/**
 * 32 (M-01): editörün kararı yalnız değiştiyse gider (otomatik | uygun | uygun_degil); değişiklik Kayıtlar'a yazılır.
 * 60: yazar kaydında da (neden "Yazar kararı").
 */
export function cocukKarari(f: any, varsayilanNeden = "Editör kararı"): Record<string, unknown> {
  const kids = f?.kids === "yes" || f?.kids === "no" ? f.kids : "auto";
  const ilk = f?.kidsIlk === "yes" || f?.kidsIlk === "no" ? f.kidsIlk : "auto";
  const sebep = String(f?.kidsReason ?? "").trim();
  if (kids === ilk && !(kids === "no" && sebep !== String(f?.kidsReasonIlk ?? "").trim())) return {};
  /* 55: panelde neden alanı yok (iki seçenek); sunucu kısa bir neden istiyor: önceki neden ya da "Editör kararı" / "Yazar kararı" */
  if (kids === "no") return { cocuk_karar: "uygun_degil", cocuk_sebepler: [sebep || varsayilanNeden] };
  return { cocuk_karar: kids === "yes" ? "uygun" : "otomatik" };
}

/** 32 (M-02): düzeltme notu yalnız değiştiyse gider (boş = kaldır) */
export function duzeltmeAlani(f: any): Record<string, unknown> {
  if (f?.duzeltme === undefined) return {};
  const yeni = String(f.duzeltme ?? "").trim();
  return yeni === String(f.duzeltmeIlk ?? "").trim() ? {} : { duzeltme_notu: yeni };
}

/** Yerel saat ("2026-12-05T14:30") → ISO */
const iso = (v: string) => { const d = new Date(v); return Number.isNaN(d.getTime()) ? null : d.toISOString(); };

export type KayitTuru = "taslak" | "yayin" | "guncelle";

/**
 * Kaydet. Yönetici: admin_haber_kaydet (durum ve zaman belirtir);
 * yazar: yazar_haber_kaydet (islem: taslak | gonder | yayinla).
 * yama 315: haber.yaz'ı tam olup haber.yayinla'sı olmayan (`yayinlar: false`) yönetici kaydıyla
 * yalnız taslak ya da onaya gönderir; zaman ve son dakika göndermez (sunucu da reddeder).
 * Dönüş: haber kimliği ve son durum.
 */
export async function haberKaydet(sb: SupabaseClient, f: any, o: {
  yonetici: boolean; yayinlar?: boolean; tur: KayitTuru; dogrudan?: boolean;
}): Promise<{ id: string; durum: "yayinda" | "planli" | "onayda" | "taslak" | "guncellendi" }> {
  const id: string = f.id || (await taslakAc(sb));
  /*
   * 55: ELLE ADRES. Kayıttan ÖNCE yazılır: yeni haberde geçici adres elle adrese dönünce başlık kaydı onu ezmez
   * (tg_haber_gecici_adres yalnız "taslak-…" adresinde çalışır). Yayınlanmış haberin eski adresi yeni adrese
   * yönlenir (sunucu kaydeder). Elle adres yoksa sunucu başlıktan üretir.
   */
  const adres = f.slugElle ? String(f.slugYeni ?? "").trim() : "";
  if (adres && adres !== String(f.slugIlk ?? "")) {
    await rpc(sb, "admin_haber_slug_degistir", { p_id: id, p_slug: adres });
  }
  const medya = [
    ...(f.coverId ? [{ id: f.coverId, sort_order: 0, caption: String(f.caption ?? "").trim() || null, credit: null }] : []),
    ...((f.media ?? []) as MedyaOge[]).filter((m) => m.id && !m.yukleniyor)
      .map((m, i) => ({ id: m.id, sort_order: i + 1, caption: String(m.cap ?? "").trim() || null, credit: null })),
  ];
  /* 45: dolu çeviriler + temizlenenler boş (sunucu siler, yama 328) */
  const ceviriler = ceviriYuku(f.tr, f.trIlk);
  const ortak = {
    id, title: String(f.title ?? "").trim(), summary: String(f.spot ?? "").trim() || null, body: govdeKaydi(f),
    /* 30r (tek yapı): city_id GÖNDERİLMEZ — sunucu birincil konumdan türetir (admin_haber_konumlari_yaz) */
    yorum_acik: f.allowComments !== false, category_id: f.topic || null,
    tags: f.tags ?? [], cover_media_id: f.coverId || null, medya, ceviriler,
    /*
     * 45: gömüler YALNIZ DEĞİŞTİYSE gider (değişmediyse anahtar hiç yok: sunucu
     *   haberin ya da bekleyen sürümün listesini korur; hepsi kaldırıldıysa []).
     */
    ...gomuYuku(gomuleriOku(f.gomulerIlk), gomuleriOku(f.gomuler)),
  };
  if (o.yonetici && o.yayinlar === false) {
    await rpc(sb, "admin_haber_kaydet", {
      p: {
        ...ortak,
        ...(o.tur === "taslak" ? { status: "draft" } : o.tur === "yayin" ? { status: "pending_review" } : {}),
        source_id: f.by === "agency" ? f.agency || null : null,
        author_id: f.by === "agency" ? null : f.author || null,
        byline: null,
        ...cocukKarari(f),
      },
    });
    if (o.tur === "taslak") return { id, durum: "taslak" };
    if (o.tur === "guncelle") return { id, durum: "guncellendi" };
    return { id, durum: "onayda" };
  }
  if (o.yonetici) {
    let status: string | undefined;
    let zaman: string | null | undefined;
    if (o.tur === "taslak") { status = "draft"; zaman = null; }
    if (o.tur === "yayin") {
      status = "published";
      zaman = f.when === "later" && f.date ? iso(f.date) : new Date().toISOString();
    }
    if (o.tur === "guncelle" && f.dbStatus === "published" && f.when === "later" && f.date) zaman = iso(f.date);
    await rpc(sb, "admin_haber_kaydet", {
      p: {
        ...ortak,
        ...(status ? { status } : {}),
        ...(zaman !== undefined ? { published_at: zaman } : {}),
        son_dakika: !!f.breaking,
        source_id: f.by === "agency" ? f.agency || null : null,
        author_id: f.by === "agency" ? null : f.author || null,
        byline: null,
        ...cocukKarari(f),
        ...duzeltmeAlani(f),
        /* 67: editörün önem puanı yalnız değiştiyse (yayınlama izni gerekir; sunucu da denetler) */
        ...onemAlani(f),
      },
    });
    if (o.tur === "taslak") return { id, durum: "taslak" };
    if (o.tur === "guncelle") return { id, durum: "guncellendi" };
    return { id, durum: zaman && new Date(zaman).getTime() > Date.now() + 30_000 ? "planli" : "yayinda" };
  }
  /* yazar: güncelleme taslakta taslak kalır; yayındaki/bekleyen haberde onaya gider (sunucu bekleyen sürüm açar) */
  const islem = o.tur === "taslak" || (o.tur === "guncelle" && (f.dbStatus ?? "draft") === "draft") ? "taslak"
    : o.dogrudan ? "yayinla" : "gonder";
  /* 60: çocuk kararı yazarda da; yayındaki haberin onay bekleyen sürümünde gönderilmez (o kararı editör verir) */
  const cocuk = f.dbStatus === "published" && !o.dogrudan ? {} : cocukKarari(f, "Yazar kararı");
  /* 68: yayındaki haberin bekleyen sürümü — formda kaldırılan yayındaki medya (onaylanınca silinir) */
  const kaldir = f.dbStatus === "published" && !o.dogrudan
    ? { medya_kaldir: ((f.kaldirilan ?? []) as unknown[]).filter((x): x is string => typeof x === "string") } : {};
  await rpc(sb, "yazar_haber_kaydet", { p: { ...ortak, ...cocuk, ...kaldir, islem } });
  if (o.tur === "taslak") return { id, durum: "taslak" };
  if (o.tur === "guncelle") return { id, durum: "guncellendi" };
  return { id, durum: o.dogrudan ? "yayinda" : "onayda" };
}

/** Vitrin ve bildirim (yönetici): haber kaydedildikten sonra */
/** Bildirim kitlesi (sunucu biçimi: kategori/sehir kimlikleri, platform) */
function kitleYap(f: any, sehirler: Sehir[]): Record<string, unknown> {
  const kitle: Record<string, unknown> = {};
  const ad = (x: string) => x.toLocaleLowerCase("tr");
  if (f.pushAud === "cat") kitle.kategori = (f.pushCats ?? [f.topic]).filter(Boolean);
  if (f.pushAud === "city") {
    /* yama 316: bulunamayan şehir sessizce düşmez — boş kalan şehir listesi "herkes" demekti */
    const adlar = ((f.pushCities ?? [f.city]).filter(Boolean) as string[]);
    const bul = (n: string) => sehirler.find((s) => s.is_domestic && ad(s.name) === ad(n));
    const yok = adlar.filter((n) => !bul(n));
    if (!adlar.length || yok.length) throw new Error(yok.length ? `Şehir bulunamadı: ${yok.join(", ")}` : "Bildirim için şehir seçilmedi");
    kitle.sehir = adlar.map((n) => bul(n)!.id);
  }
  const pl = (f.pushPlats ?? ["ios", "android", "web"]) as string[];
  if (pl.length < 3) kitle.platform = pl;
  return kitle;
}

export async function yayinSonrasi(sb: SupabaseClient, id: string, f: any, gecmis: boolean, sehirler: Sehir[]): Promise<string[]> {
  const hatalar: string[] = [];
  if (f.showcase) {
    try {
      const liste = (await rpc<Array<{ id: string; sira: number }>>(sb, "admin_sabit_liste")) ?? [];
      const var_ = liste.find((x) => x.id === id);
      const sira = var_ ? var_.sira : (liste.length ? Math.max(...liste.map((x) => Number(x.sira) || 0)) + 1 : 1);
      await rpc(sb, "admin_sabit_ayarla", {
        p_id: id, p_sira: sira,
        p_bitis: f.scMode === "date" && f.showcaseUntil ? iso(f.showcaseUntil) : null,
      });
    } catch (e) { hatalar.push("Vitrin: " + (e instanceof Error ? e.message : String(e))); }
  }
  /* 74: kategori ve şehir vitrini (haberin birincil kategorisi ve şehri) — açılan sona eklenir, kapanan çıkar */
  if (f.vitrinIzin && (f.vitrinKat || f.vitrinSehir || f.vitrinKatIlk || f.vitrinSehirIlk)) {
    try {
      await rpc(sb, "admin_haber_vitrin_yaz", {
        p: {
          haber: id, kategori: Boolean(f.vitrinKat), sehir: Boolean(f.vitrinSehir),
          bitis: f.scMode === "date" && f.showcaseUntil ? iso(f.showcaseUntil) : null,
        },
      });
    } catch (e) { hatalar.push("Kategori ve şehir vitrini: " + (e instanceof Error ? e.message : String(e))); }
  }
  if (f.push && !f.breaking && !gecmis) {
    try {
      const kitle = kitleYap(f, sehirler);
      const r = await rpc<any>(sb, "admin_haber_bildirim_gonder", {
        p_article_id: id,
        p: { baslik: String(f.pushTitle ?? "").trim() || null, metin: String(f.pushBody ?? "").trim() || null, kitle },
      });
      /* 66: kimseye gitmediyse (sessiz saat, kapalı ayar…) sebebi söylenir; planlanan bildirim yayınla gider */
      if (r && !r.zamanli && Number(r.hedef ?? 0) === 0) hatalar.push("Bildirim: " + (typeof r.uyari === "string" && r.uyari ? r.uyari : "Bildirim alabilecek cihaz yok"));
    } catch (e) { hatalar.push("Bildirim: " + (e instanceof Error ? e.message : String(e))); }
  }
  return hatalar;
}

/** Yapay zekâ yetenekleri (çeviri açık mı, hangi diller) */
export async function aiYetenek(sb: SupabaseClient): Promise<{ ai: boolean; duraklatildi: boolean; ceviri: boolean; diller: string[] }> {
  try {
    const v = await rpc<any>(sb, "ai_anlik_yetenek");
    return { ai: !!v?.ai, duraklatildi: !!v?.duraklatildi, ceviri: !!v?.ceviri, diller: v?.diller ?? [] };
  } catch {
    return { ai: false, duraklatildi: false, ceviri: false, diller: [] };
  }
}

/** Yapay zekâ çevirisi: iş açılır, bot sağlayıcıya gönderir, sonuç beklenir (en çok 4 dk) */
export async function aiCevir(sb: SupabaseClient, f: any, kod: string, iptal: () => boolean) {
  const isNo = Number(await rpc(sb, "ai_anlik_baslat", {
    p_tur: "ceviri",
    /* 58: metin işaretli (## başlık, **kalın**, [bağlantı](…), [[görsel 1]]): çeviri biçimi ve görsellerin yerini korur */
    p_girdi: { baslik: f.title, ozet: f.spot, metin: Array.isArray(f.govde) ? govdeMd(govdeOku(f.govde)) : f.body, diller: [kod], article_id: f.id || null },
  }));
  const son = Date.now() + 4 * 60_000;
  while (Date.now() < son) {
    await new Promise((r) => setTimeout(r, 1500));
    /* ⚠ `.then` şart: tembel sorgu `void` ile hiç gönderilmiyordu, iptal edilen iş yapay zekâda çalışmaya devam ediyordu */
    if (iptal()) { sb.rpc("ai_anlik_iptal", { p_id: isNo }).then(undefined, () => undefined); return null; }
    const d = await rpc<any>(sb, "ai_anlik_durum", { p_id: isNo });
    if (d?.durum === "tamam") {
      const c = d?.sonuc?.ceviriler?.[kod];
      if (!c) throw new Error("Çeviri boş döndü");
      return { title: String(c.baslik ?? ""), spot: String(c.ozet ?? ""), body: String(c.icerik ?? "") };
    }
    if (d?.durum === "hata" || d?.durum === "iptal") {
      throw new Error(d?.hata === "zaman_asimi" ? "Yapay zekâ işi zamanında başlamadı; tekrar dene." : (d?.hata ?? "Yapay zekâ isteği başarısız oldu."));
    }
  }
  sb.rpc("ai_anlik_iptal", { p_id: isNo }).then(undefined, () => undefined);
  throw new Error("Çeviri zaman aşımına uğradı");
}

/** Bildirim kitlesi önizlemesi (ulaşacak cihaz sayısı) */
/**
 * 66: gönderimle aynı sayım (admin_bildirim_tahmini) — kategori süzgeci, günlük sınır, platform anahtarı; kayıtlı haberde
 * aynı haberi alan cihaz da düşer. Hedef sıfırsa sebebi (sessiz saat, kapalı ayar…).
 */
export async function kitleOnizle(sb: SupabaseClient, f: any, sehirler: Sehir[]): Promise<{ n: number | null; sebep: string | null }> {
  try {
    const kimlik = (x: unknown) => (typeof x === "string" && /^[0-9a-f-]{36}$/i.test(x) ? x : null);
    const v = await rpc<any>(sb, "admin_bildirim_tahmini", { p: {
      kitle: kitleYap(f, sehirler), ...(kimlik(f.id) ? { haber: f.id } : kimlik(f.topic) ? { kategori: f.topic } : {}),
    } });
    const n = Number(v?.hedef ?? NaN);
    return { n: Number.isFinite(n) ? n : null, sebep: typeof v?.sebep === "string" && v.sebep ? v.sebep : null };
  } catch {
    return { n: null, sebep: null };
  }
}
