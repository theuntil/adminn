/* ══════════════════════════════════════════════════════════════
   PANEL YETKİSİ (yama 315) — izinlerden menü, sayfa ve kip kararı

   Roller ve izinler veritabanında (roller, izinler, rol_izinleri,
   kullanici_rolleri); oturumun izinleri `benim_yetkilerim()` ile gelir:
     { "haber.yaz": "hepsi", "yorum.yonet": "kendi", … }
   Bu dosya SAF: veritabanına gitmez, `test-yetki.ts` her kararı sınar.

   ⚠ GÜVENLİK VERİTABANINDA. Buradaki karar yalnız ne gösterileceği:
     gizlenen sayfanın uçları sunucuda yine `kb_yetki` ile reddedilir.

   Kip (kabuğun üç görünümü, prototipten):
     advertiser  yalnız kendi reklamları (reklam.yonet "kendi")
     author      bütün izinleri "kendi" kapsamında ve haber yazabilen
     super       en az bir izni tam kapsamlı olan herkes (editör,
                 moderatör, analist, yönetici, sahip, panelden eklenen rol);
                 menü ve sayfalar izinlere göre süzülür
   ══════════════════════════════════════════════════════════════ */

export type Kapsam = "hepsi" | "kendi";
export type Izinler = Readonly<Record<string, Kapsam>>;
export type PanelKipi = "super" | "author" | "advertiser";

/** İzin var mı. `kendiYeter`: "kendi" kapsamı da sayılır (yazarın kendi haberi gibi) */
export function izinVar(izinler: Izinler | null | undefined, kod: string, kendiYeter = false): boolean {
  const k = izinler?.[kod];
  return k === "hepsi" || (kendiYeter && k === "kendi");
}

/** Oturumun kabuk kipi; panel izni hiç yoksa null (panele giremez) */
export function panelKipi(izinler: Izinler | null | undefined): PanelKipi | null {
  const kodlar = Object.keys(izinler ?? {});
  if (!kodlar.length) return null;
  if (kodlar.some((k) => izinler![k] === "hepsi")) return "super";
  if (izinVar(izinler, "haber.yaz", true)) return "author";
  if (izinVar(izinler, "reklam.yonet", true)) return "advertiser";
  return "author";
}

/**
 * Sayfa → gereken izin. `null`: panele giren herkes. Dizi: biri yeter.
 * `kendi: true`: "kendi" kapsamı da açar (sayfanın verisi sunucuda kişiye daralır).
 */
interface SayfaKurali {
  izin: string | readonly string[] | null;
  kendi?: boolean;
}

const K = (izin: SayfaKurali["izin"], kendi = false): SayfaKurali => ({ izin, kendi });

export const SAYFA_IZNI: Readonly<Record<string, SayfaKurali>> = {
  dashboard: K(null),
  profile: K(null),
  /* 66: Profil › Görünüm — herkes kendi panel teması ve rengi */
  appearance: K(null),
  kutu: K(null),
  /* kişinin kendi kurumsal posta kutusu; bütün kutular posta.yonet (sayfa içinde) */
  mail: K(null),
  stats: K("istatistik.gor"),
  pending: K("haber.yayinla"),
  /* 64: bekleyen değişikliğin ayrıntısı — onay ekranıyla aynı izin */
  pendingChange: K("haber.yayinla"),
  news: K("haber.yaz", true),
  newsNew: K("haber.yaz", true),
  newsDetail: K("haber.yaz", true),
  newsEdit: K("haber.yaz", true),
  /* 78: yapay zekâ değerleri ve eski sürümler — sunucu gibi tam kapsamlı haber.yaz */
  newsAi: K("haber.yaz"),
  newsVersion: K("haber.yaz"),
  newsStats: K("istatistik.gor", true),
  /* 59: beğenen ve kaydeden listeleri okurun adını ve e-postasını gösterir — sunucu gibi tam kapsamlı istatistik izni */
  newsLikes: K("istatistik.gor"),
  newsSaves: K("istatistik.gor"),
  newsComments: K(["yorum.yonet", "haber.yaz"], true),
  showcase: K("vitrin.yonet"),
  /* 74: Konular — konu yönetimi kategori yönetimiyle aynı izin (veritabanı: admin_konu_*) */
  subjects: K("kategori.yonet"),
  topics: K("kategori.yonet"),
  comments: K("yorum.yonet", true),
  commentGuard: K("ayar.yonet"),
  complaints: K("sikayet.yonet"),
  /*
   * 53: yalnız medya.yonet. Yazar kitaplığa yükleyemiyordu (sunucu 403) ama sayfa ve "Dosya yükle"
   * görünüyordu; haber medyası haberin kendi ekranında.
   */
  media: K("medya.yonet"),
  users: K("kullanici.gor"),
  userDetail: K("kullanici.gor"),
  userEdit: K("kullanici.yonet"),
  userNew: K("kullanici.yonet"),
  authors: K("ekip.yonet"),
  authorNew: K("ekip.yonet"),
  authorDetail: K("ekip.yonet"),
  agencies: K("ekip.yonet"),
  agencyNew: K("ekip.yonet"),
  agencyDetail: K("ekip.yonet"),
  team: K("ekip.yonet"),
  teamNew: K("ekip.yonet"),
  teamMember: K("ekip.yonet"),
  qr: K("ayar.yonet"),
  ads: K("reklam.yonet", true),
  adAccount: K("reklam.yonet", true),
  notifications: K("bildirim.gonder"),
  notifyTypes: K("bildirim.gonder"),
  subscription: K("bulten.yonet"),
  subscriberDetail: K("bulten.yonet"),
  subscriptionStats: K("bulten.yonet"),
  subscriptionSettings: K("bulten.yonet"),
  blocks: K("kullanici.engelle"),
  settings: K("ayar.yonet"),
  imtiyaz: K("ayar.yonet"),
  services: K("ayar.yonet"),
  serviceDetail: K("ayar.yonet"),
  sources: K("ayar.yonet"),
  sourceNew: K("ayar.yonet"),
  sourceDetail: K("ayar.yonet"),
  bots: K("ayar.yonet"),
  mobile: K("ayar.yonet"),
  presentation: K("sunum.yonet"),
  logs: K("denetim.gor"),
};

/** Sayfa bu izinlerle açılır mı. Bilinmeyen sayfa: yalnız ayar.yonet (yönetici) */
export function sayfaIzinli(izinler: Izinler | null | undefined, sayfa: string): boolean {
  const kip = panelKipi(izinler);
  if (!kip) return false;
  /* reklam hesabının gösterge paneli yok: ilk sayfası Reklamlarım */
  if (sayfa === "dashboard" && kip === "advertiser") return false;
  const k = SAYFA_IZNI[sayfa] ?? K("ayar.yonet");
  if (k.izin === null) return true;
  const liste = typeof k.izin === "string" ? [k.izin] : k.izin;
  return liste.some((i) => izinVar(izinler, i, !!k.kendi));
}

/** Menü sırasıyla ilk açılabilen sayfa (yönlendirme hedefi) */
export const SAYFA_SIRASI: readonly string[] = [
  "dashboard", "news", "comments", "pending", "stats", "complaints", "ads", "users", "team", "settings", "profile",
];

export function ilkSayfa(izinler: Izinler | null | undefined): string {
  if (panelKipi(izinler) === "advertiser") return "ads";
  return SAYFA_SIRASI.find((s) => sayfaIzinli(izinler, s)) ?? "profile";
}

/** Menü grubu süzgeci: izni olmayan öğe ve boşalan grup düşer */
export function menuSuz<T extends { items: readonly (readonly [string, ...unknown[]])[] }>(
  gruplar: readonly T[], izinler: Izinler | null | undefined,
): T[] {
  return gruplar
    .map((g) => ({ ...g, items: g.items.filter((it) => sayfaIzinli(izinler, it[0])) }))
    .filter((g) => g.items.length > 0);
}

/** Rol etiketi (profil menüsü): rol adları virgülle, yoksa kipin adı */
export function rolEtiketiYap(roller: readonly { ad: string }[] | null | undefined, kip: PanelKipi | null): string {
  const adlar = (roller ?? []).map((r) => r.ad).filter(Boolean);
  if (adlar.length) return adlar.join(", ");
  return kip === "advertiser" ? "Reklam hesabı" : kip === "author" ? "Yazar" : kip === "super" ? "Ekip" : "";
}

/** Sunucudan gelen izin nesnesini doğrula (bilinmeyen kapsam düşer) */
export function izinleriOku(ham: unknown): Record<string, Kapsam> {
  const out: Record<string, Kapsam> = {};
  if (!ham || typeof ham !== "object" || Array.isArray(ham)) return out;
  for (const [k, v] of Object.entries(ham as Record<string, unknown>)) {
    if (/^[a-z_]+\.[a-z_]+$/.test(k) && (v === "hepsi" || v === "kendi")) out[k] = v;
  }
  return out;
}
