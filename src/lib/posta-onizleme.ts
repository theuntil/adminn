/**
 * E-POSTA TASARIMI VE ÖNİZLEMESİ (39)
 *
 * Her sistem postasının üstünde önemine göre dokulu bir şerit (bilgi sarı · başarılı yeşil · önemli/hata kırmızı) ve
 * konusuna göre 3B simge var — ikisi de OTOMATİK (40: panelde renk/simge ayarı yok); çizim botta (mail/sablon),
 * görseller sitenin /posta/ klasöründe. Panel önizlemeyi
 * veritabanından ister (admin_mail_onizle), e-posta işçisi bir sonraki turda AYNI çizimle çizer, panel sonucu okur
 * (admin_mail_onizleme). Hiçbir şey gönderilmez.
 *
 * Bu dosya saf: katalog, istek gövdesi, bekleme döngüsü (istemci dışarıdan) ve çerçeve belgesi. Sınav:
 * src/lib/test-posta-onizleme.ts
 */

export type PostaTonu = "bilgi" | "basari" | "onemli";
export const TONLAR: readonly PostaTonu[] = ["bilgi", "basari", "onemli"];

/** Bot ve veritabanıyla aynı liste (mail/sablon IKONLAR · kb_mail_simgeleri) */
export const SIMGELER = [
  "account", "briefcase", "convert", "fence", "gear", "globe", "headset", "heart",
  "language", "lock", "pay", "plane", "puzzle", "satellite", "search", "target",
] as const;
export type PostaSimgesi = (typeof SIMGELER)[number];

export const TON_BILGISI: Record<PostaTonu, { ad: string; renk: string; yazi: string; zemin: string }> = {
  bilgi: { ad: "Bilgi", renk: "#FACB4B", yazi: "#6B4500", zemin: "#FFF4D6" },
  basari: { ad: "Başarılı", renk: "#2F7612", yazi: "#163300", zemin: "#E2F6D5" },
  onemli: { ad: "Önemli", renk: "#EE5751", yazi: "#A11F26", zemin: "#FBE6E7" },
};

/** Panelin kendi küçük kopyaları (public/assets/posta) */
export const simgeAdresi = (s: PostaSimgesi): string => `/assets/posta/ikon/${s}.webp`;
export const seritAdresi = (t: PostaTonu): string => `/assets/posta/serit-${t}.webp`;

export const tonMu = (x: unknown): x is PostaTonu => typeof x === "string" && (TONLAR as readonly string[]).includes(x);
export const simgeMi = (x: unknown): x is PostaSimgesi => typeof x === "string" && (SIMGELER as readonly string[]).includes(x);

export interface PostaHali {
  /** admin_mail_onizle `durum` */
  k: string;
  ad: string;
  ton: PostaTonu;
  simge: PostaSimgesi;
}

export type PostaGrubu = "hesap" | "ekip" | "bulten" | "bildirim";
export const GRUP_ADI: Record<PostaGrubu, string> = {
  hesap: "Hesap ve güvenlik", ekip: "Ekip ve haber", bulten: "Bülten", bildirim: "Bildirim, rapor ve panel",
};

export interface PostaTuru {
  anahtar: string;
  ad: string;
  /** ne zaman gider */
  ne: string;
  /** nereden yönetilir */
  nerede: string;
  grup: PostaGrubu;
  /** ilk hâl öntanımlı; tek hâlli postada bir eleman */
  haller: readonly PostaHali[];
}

const tek = (ton: PostaTonu, simge: PostaSimgesi): readonly PostaHali[] => [{ k: "", ad: "", ton, simge }];

/**
 * Bütün sistem postaları (bot: BILINEN_SABLONLAR + panelden yazılan). Giriş kodu listede yok (35: e-posta koduyla giriş
 * kaldırıldı). Metni panelde düzenlenenler veritabanındaki şablon türlerinden anlaşılır (mail_template_kinds).
 */
export const POSTA_TURLERI: readonly PostaTuru[] = [
  { anahtar: "verify_email", ad: "E-posta doğrulama", ne: "Kayıttan sonra 6 haneli kod", nerede: "Ayarlar › Güvenlik › E-posta doğrulaması", grup: "hesap", haller: tek("bilgi", "account") },
  { anahtar: "password_reset", ad: "Şifre sıfırlama", ne: "Şifremi unuttum akışında kod", nerede: "Kapatılamaz", grup: "hesap", haller: tek("bilgi", "lock") },
  { anahtar: "welcome", ad: "Hoş geldin", ne: "Kayıt tamamlanınca bir kez", nerede: "Bu listeden aç/kapat", grup: "hesap", haller: tek("basari", "heart") },
  { anahtar: "yeni_cihaz", ad: "Yeni cihaz uyarısı", ne: "Panele daha önce görülmemiş bir cihazdan girilince", nerede: "Ayarlar › Güvenlik", grup: "hesap", haller: tek("onemli", "lock") },
  { anahtar: "davet", ad: "Ekip daveti", ne: "Panele davet edilen kişiye", nerede: "Kullanıcılar › Ekip › Davet et", grup: "ekip", haller: tek("bilgi", "briefcase") },
  {
    anahtar: "rol_degisti", ad: "Rol değişikliği", ne: "Ekip üyesinin rolleri değişince", nerede: "Kullanıcılar › Ekip", grup: "ekip",
    haller: [{ k: "var", ad: "Rol verildi", ton: "bilgi", simge: "gear" }, { k: "yok", ad: "Erişim kaldırıldı", ton: "onemli", simge: "account" }],
  },
  {
    anahtar: "hesap_durum", ad: "Hesap askısı", ne: "Ekip üyesinin hesabı askıya alınınca ya da açılınca", nerede: "Kullanıcılar › Ekip", grup: "ekip",
    haller: [{ k: "askida", ad: "Askıya alındı", ton: "onemli", simge: "lock" }, { k: "acik", ad: "Yeniden açıldı", ton: "basari", simge: "heart" }],
  },
  {
    anahtar: "article_status", ad: "Haber onay / red", ne: "Yazarın haberi onaylanınca ya da reddedilince", nerede: "Haberler › Onay bekleyenler", grup: "ekip",
    haller: [{ k: "onay", ad: "Onaylandı", ton: "basari", simge: "plane" }, { k: "red", ad: "Reddedildi", ton: "onemli", simge: "search" }],
  },
  { anahtar: "newsletter_confirm", ad: "Bülten onayı", ne: "Bültene abone olunca (çift onay)", nerede: "Kapatılamaz", grup: "bulten", haller: tek("bilgi", "target") },
  { anahtar: "newsletter_welcome", ad: "Bülten hoş geldin", ne: "Abonelik onaylanınca", nerede: "Bülten", grup: "bulten", haller: tek("basari", "plane") },
  {
    anahtar: "newsletter_daily", ad: "Bülten", ne: "Abonenin seçtiği saatte; son dakika haberi anında", nerede: "Bülten", grup: "bulten",
    haller: [{ k: "gunluk", ad: "Günün haberleri", ton: "bilgi", simge: "globe" }, { k: "son_dakika", ad: "Son dakika", ton: "onemli", simge: "satellite" }],
  },
  { anahtar: "site_davet", ad: "Siteye davet", ne: "Bülten abonesi siteye üye olmaya çağrılınca", nerede: "Kullanıcılar › Aboneler", grup: "bulten", haller: tek("bilgi", "heart") },
  { anahtar: "bildirim", ad: "Bildirim", ne: "Ekip üyesinin bildirimi e-postayla da gidince", nerede: "Profil › Bildirimler", grup: "bildirim", haller: tek("bilgi", "satellite") },
  { anahtar: "istatistik_raporu", ad: "İstatistik raporu", ne: "Günlük özet açıkken seçilen saatte", nerede: "Ayarlar › E-posta › Günlük özet", grup: "bildirim", haller: tek("bilgi", "search") },
  { anahtar: "raw", ad: "Panelden yazılan", ne: "Panelden gönderilen e-posta", nerede: "Ayarlar › E-posta › Deneme e-postası", grup: "bildirim", haller: tek("bilgi", "globe") },
];

export const postaTuru = (anahtar: string): PostaTuru | null => POSTA_TURLERI.find((t) => t.anahtar === anahtar) ?? null;

/* ── önizleme isteği ─────────────────────────────────────────────── */

export interface OnizlemeIstegi {
  anahtar: string;
  /** iki hâlli postanın hâli (POSTA_TURLERI.haller[].k) */
  durum?: string;
  /** veritabanı şablonunda düzenleyicideki metin; panelden yazılan postada postanın kendisi */
  konu?: string;
  govde?: string;
  buton?: string | null;
}

/** admin_mail_onizle gövdesi: boş alanlar gönderilmez; şeridin rengi ve simgesi her zaman otomatik (gönderilmez) */
export function istekGovdesi(i: OnizlemeIstegi): Record<string, unknown> {
  const g: Record<string, unknown> = { anahtar: i.anahtar };
  if (i.durum) g.durum = i.durum;
  if (typeof i.konu === "string" && i.konu.trim()) g.konu = i.konu.slice(0, 300);
  if (typeof i.govde === "string" && i.govde.trim()) g.govde = i.govde.slice(0, 200_000);
  if (i.buton !== undefined) g.buton = i.buton ?? "";
  return g;
}

export type OnizlemeSonucu =
  | { tur: "hazir"; konu: string; html: string }
  | { tur: "hata"; metin: string }
  | { tur: "isci_yok" }
  | { tur: "zaman_asimi" };

export interface OnizlemeDurumu {
  durum: string;
  konu: string | null;
  html: string | null;
  hata: string | null;
  isciCanli: boolean;
}

export function durumOku(x: unknown): OnizlemeDurumu {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const m = (v: unknown) => (typeof v === "string" ? v : null);
  return { durum: m(o.durum) ?? "", konu: m(o.konu), html: m(o.html), hata: m(o.hata), isciCanli: o.isci_canli === true };
}

export interface BeklemeSecenek {
  /** en uzun bekleme (öntanım 25 sn: işçinin turu 5 sn + çizim) */
  sinirMs?: number;
  aralikMs?: number;
  simdi?: () => number;
  bekle?: (ms: number) => Promise<void>;
  iptal?: () => boolean;
}

/**
 * İstenen önizlemeyi bekle. İşçinin nabzı arka arkaya iki okumada yoksa (30 sn'dir sinyal yok) beklemeden "işçi yok".
 * `oku` admin_mail_onizleme'yi çağırır (hata fırlatırsa olduğu gibi yukarı gider).
 */
export async function onizlemeBekle(oku: () => Promise<unknown>, s: BeklemeSecenek = {}): Promise<OnizlemeSonucu | null> {
  const simdi = s.simdi ?? Date.now;
  const bekle = s.bekle ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const sinir = s.sinirMs ?? 25_000;
  const aralik = s.aralikMs ?? 700;
  const bas = simdi();
  let olu = 0;
  for (;;) {
    if (s.iptal?.()) return null;
    const d = durumOku(await oku());
    if (d.durum === "hazir" && d.html) return { tur: "hazir", konu: d.konu ?? "", html: d.html };
    if (d.durum === "hata") return { tur: "hata", metin: d.hata || "Önizleme çizilemedi" };
    olu = d.isciCanli ? 0 : olu + 1;
    if (olu >= 2 && d.durum === "bekliyor") return { tur: "isci_yok" };
    if (simdi() - bas >= sinir) return { tur: "zaman_asimi" };
    await bekle(aralik);
  }
}

/* ── çerçeve belgesi ─────────────────────────────────────────────── */

/**
 * Postanın HTML'i çerçeve için: bağlantılar yeni sekmede (çerçeve betiksiz, sandbox), yönlendiren bilgisi yok; "koyu"
 * istenirse postanın koyu tema kuralları koşulsuz uygulanır (Apple Mail / iOS koyu görünümü). Postanın kendisi
 * değişmez — yalnız bu kopya.
 */
export function cerceveBelgesi(html: string, sec: { koyu?: boolean } = {}): string {
  const ek = '<base target="_blank"><meta name="referrer" content="no-referrer">';
  let h = /<head[^>]*>/i.test(html) ? html.replace(/<head([^>]*)>/i, `<head$1>${ek}`) : ek + html;
  if (sec.koyu) h = h.split("@media (prefers-color-scheme: dark)").join("@media all");
  return h;
}

/** Konu satırı gösterimi: satır sonları ve fazla boşluk tek boşluk */
export const konuMetni = (k: string): string => k.replace(/\s+/g, " ").trim();
