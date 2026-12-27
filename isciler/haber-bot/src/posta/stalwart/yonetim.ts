/**
 * STALWART YÖNETİMİ (yama 317i · 30s) — hesap, takma ad, kota, dondurma, ortak kutu, dağıtım listesi,
 * gönderim sınırı, tümünü yakala, yönlendirme ve otomatik yanıt. Kaynak: Stalwart 1.2.4 kayıt şeması
 * (crates/registry/src/schema): Account (@type User|Group), Domain, MailingList, MtaOutboundThrottle,
 * MailRule (hesap başına), VacationResponse (RFC 8621).
 *
 * JSON kuralları (Stalwart): List → {"0": {...}}, Map/küme → {"anahtar": true}; yama yolları
 * "quotas/maxDiskQuota", "memberGroupIds/<id>", "credentials/<n>/secret". Aynı adres →
 * primaryKeyViolation. Gönderim sınırı süresi milisaniye (sayı).
 */
import { KULLAN_HEPSI, KULLAN_POSTA, KULLAN_YONETIM, StalwartHatasi, StalwartIstemcisi, setHatasi, type SetHatasi } from "./jmap.js";
import type { HataKodu as SaglayiciHataKodu } from "../../saglayici/hata-kodu.js";

export type HesapTuru = "kisi" | "grup";
export type Dondurma = "giris" | "tam" | null;

/** Aynaya (kb_posta_hesap_ic) giden biçim */
export interface Hesap {
  id: string;
  adres: string;
  tur: HesapTuru;
  ad: string;
  gorunen_ad: string | null;
  rol: "kullanici" | "yonetici" | "ozel" | null;
  dondurma: Dondurma;
  kota_bayt: number | null;
  kullanim_bayt: number | null;
  gruplar: string[];
  takma: string[];
  olusturma: string | null;
}

export interface Liste {
  id: string;
  adres: string;
  aciklama: string | null;
  alicilar: string[];
}

export interface Yonlendirme { id: string; hedef: string; kopya: boolean; etkin: boolean }
export interface OtomatikYanit { konu: string; govde: string; baslangic: string | null; bitis: string | null; etkin: boolean }

export interface AlanBilgisi { id: string; ad: string; yakala: string | null }

type Nesne = Record<string, unknown>;

const KIMLIK = /^[A-Za-z0-9_-]{1,64}$/;
const YEREL = /^[a-z0-9]([._-]?[a-z0-9])*$/;
const EPOSTA = /^[^\s@<>"(),;:\\[\]']{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
export const GB = 1024 ** 3;
export const MB = 1024 ** 2;
/** Gönderen başına saatlik sınır kuralının açıklaması (panelin kuralını tanımak için) */
export const KISITLAMA_ACIKLAMA = "Kuzeybatı paneli: gönderen başına saatlik sınır";
/** Panelin açtığı yönlendirme kurallarının adı öneki */
const YONLENDIRME_AD = "Panel yönlendirmesi: ";

const metin = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const sayi = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null);
const anahtarlar = (v: unknown): string[] => (v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v as object) : []);
/** Stalwart List'i (dizi ya da {"0": …}) diziye */
export function listeDizi(v: unknown): Nesne[] {
  if (Array.isArray(v)) return v.filter((x): x is Nesne => Boolean(x) && typeof x === "object");
  if (v && typeof v === "object") {
    return Object.entries(v as Nesne)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([, x]) => x)
      .filter((x): x is Nesne => Boolean(x) && typeof x === "object");
  }
  return [];
}
/** Diziyi Stalwart List'ine ({"0": …}) */
export function listeNesne(d: Nesne[]): Record<string, Nesne> {
  const o: Record<string, Nesne> = {};
  d.forEach((x, i) => { o[String(i)] = x; });
  return o;
}
const kume = (d: string[]): Record<string, true> => Object.fromEntries(d.map((x) => [x, true])) as Record<string, true>;

/** İzinlerden dondurma durumu */
export function dondurmaOku(izin: unknown): Dondurma {
  const p = (izin ?? {}) as Nesne;
  if (p["@type"] !== "Merge" && p["@type"] !== "Replace") return null;
  const kapali = anahtarlar(p.disabledPermissions);
  if (!kapali.includes("authenticate")) return null;
  return kapali.includes("emailReceive") ? "tam" : "giris";
}

const DONDURMA_GIRIS = ["authenticate", "emailSend"] as const;

/** Dondurulmuş izin (var olan özel izinler korunur) */
export function dondurIzni(izin: unknown, kip: "giris" | "tam"): Nesne {
  const p = (izin ?? {}) as Nesne;
  const tur = p["@type"] === "Replace" ? "Replace" : "Merge";
  const acik = p["@type"] === "Merge" || p["@type"] === "Replace" ? anahtarlar(p.enabledPermissions) : [];
  const kapali = new Set(p["@type"] === "Merge" || p["@type"] === "Replace" ? anahtarlar(p.disabledPermissions) : []);
  for (const k of DONDURMA_GIRIS) kapali.add(k);
  if (kip === "tam") kapali.add("emailReceive"); else kapali.delete("emailReceive");
  const acikKalan = acik.filter((k) => !kapali.has(k));
  return { "@type": tur, enabledPermissions: kume(acikKalan), disabledPermissions: kume([...kapali].sort()) };
}

/** Dondurmayı kaldır (başka özel izin yoksa Inherit) */
export function cozIzni(izin: unknown): Nesne {
  const p = (izin ?? {}) as Nesne;
  if (p["@type"] !== "Merge" && p["@type"] !== "Replace") return { "@type": "Inherit" };
  const acik = anahtarlar(p.enabledPermissions);
  const kapali = anahtarlar(p.disabledPermissions).filter((k) => ![...DONDURMA_GIRIS, "emailReceive"].includes(k));
  if (p["@type"] === "Merge" && acik.length === 0 && kapali.length === 0) return { "@type": "Inherit" };
  return { "@type": p["@type"], enabledPermissions: kume(acik), disabledPermissions: kume(kapali) };
}

/** Rol */
function rolOku(roller: unknown): Hesap["rol"] {
  const t = (roller as Nesne | null)?.["@type"];
  return t === "Admin" ? "yonetici" : t === "User" ? "kullanici" : t === "Custom" ? "ozel" : null;
}

/** Yeni hesabın kotaları (belge 7.1/7.3; sistem hesabında gönderim nesnesi sınırı yükseltilir) */
export function yeniKotalar(diskBayt: number | null, sistem = false): Record<string, number> {
  const q: Record<string, number> = {
    maxMailboxes: 100, maxEmailIdentities: 5, maxSieveScripts: 10, maxAppPasswords: 5, maxApiKeys: 0,
  };
  if (diskBayt && diskBayt > 0) q.maxDiskQuota = diskBayt;
  if (sistem) q.maxEmailSubmissions = 1_000_000;
  return q;
}

/** Güvenli rastgele parola (sistem hesabı: kimse bilmez; giriş için yönetici sıfırlar) */
export function rastgeleParola(uzunluk = 40): string {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789-_.!";
  const b = new Uint8Array(uzunluk);
  crypto.getRandomValues(b);
  let s = "";
  for (const x of b) s += A[x % A.length];
  return `${s.slice(0, uzunluk - 4)}aZ9!`;
}

export class StalwartYonetim {
  private alanOnbellek: { ad: string; bilgi: AlanBilgisi; adlar: Map<string, string>; at: number } | null = null;
  /** 41: istenen alan bulunamadığında sunucudaki alan adları (sınama bunları seçenek olarak döndürür) */
  private sonAlanlar: string[] = [];

  constructor(readonly c: StalwartIstemcisi, readonly alanAdi: string, private readonly simdi: () => number = Date.now) {}

  private tek(r: Array<[string, Nesne, string]>, kimlik: string): Nesne {
    return StalwartIstemcisi.yanit(r, kimlik);
  }

  /** set yanıtında tek nesnenin hatası varsa at */
  private setDenetle(y: Nesne, anahtar: string, ne: string, alan: "notCreated" | "notUpdated" | "notDestroyed"): void {
    const hata = (y[alan] as Record<string, SetHatasi> | null | undefined)?.[anahtar];
    if (hata) throw setHatasi(hata, ne);
  }

  /** Alan adı (Domain) ve bütün alanların kimlik → ad eşlemi (5 dk önbellek) */
  async alan(zorla = false): Promise<{ bilgi: AlanBilgisi; adlar: Map<string, string> }> {
    const o = this.alanOnbellek;
    if (!zorla && o && o.ad === this.alanAdi && this.simdi() - o.at < 5 * 60_000) return { bilgi: o.bilgi, adlar: o.adlar };
    const r = await this.c.cagir([["x:Domain/get", { ids: null, properties: ["name", "catchAllAddress", "aliases"] }, "d"]], KULLAN_YONETIM);
    const liste = listeDizi(this.tek(r, "d").list);
    const adlar = new Map<string, string>();
    let bilgi: AlanBilgisi | null = null;
    for (const d of liste) {
      const id = String(d.id ?? "");
      const ad = String(d.name ?? "").toLowerCase();
      if (!KIMLIK.test(id) || !ad) continue;
      adlar.set(id, ad);
      if (ad === this.alanAdi) bilgi = { id, ad, yakala: metin(d.catchAllAddress)?.toLowerCase() ?? null };
    }
    if (!bilgi) {
      this.sonAlanlar = [...new Set(adlar.values())].sort();
      throw new StalwartHatasi(`"${this.alanAdi}" alan adı posta sunucusunda tanımlı değil (Stalwart › Directory › Domains)`, "yok");
    }
    this.alanOnbellek = { ad: this.alanAdi, bilgi, adlar, at: this.simdi() };
    return { bilgi, adlar };
  }

  /** Alanın DNS kayıtları (BIND biçiminde; panelde gösterilir) */
  async dnsKayitlari(): Promise<string> {
    const { bilgi } = await this.alan();
    const r = await this.c.cagir([["x:Domain/get", { ids: [bilgi.id], properties: ["dnsZoneFile"] }, "d"]], KULLAN_YONETIM);
    const d = listeDizi(this.tek(r, "d").list)[0];
    return typeof d?.dnsZoneFile === "string" ? d.dnsZoneFile.slice(0, 16_000) : "";
  }

  /** Stalwart Account → ayna biçimi (Resource ve başka alanın hesapları dışarıda) */
  hesapCevir(a: Nesne, adlar: Map<string, string>, alanId: string, anahtarHesabi: string | null): Hesap | null {
    const tip = a["@type"];
    if (tip !== "User" && tip !== "Group") return null;
    const id = String(a.id ?? "");
    if (!KIMLIK.test(id) || String(a.domainId ?? "") !== alanId) return null;
    const ad = String(a.name ?? "").toLowerCase();
    const adres = (metin(a.emailAddress) ?? `${ad}@${adlar.get(alanId) ?? this.alanAdi}`).toLowerCase();
    if (!EPOSTA.test(adres)) return null;
    const takma: string[] = [];
    for (const t of listeDizi(a.aliases)) {
      if (t.enable === false) continue;
      const alan = adlar.get(String(t.domainId ?? alanId));
      const n = String(t.name ?? "").toLowerCase();
      if (alan && n && EPOSTA.test(`${n}@${alan}`)) takma.push(`${n}@${alan}`);
    }
    const q = (a.quotas ?? {}) as Nesne;
    return {
      id, adres, tur: tip === "Group" ? "grup" : "kisi", ad,
      gorunen_ad: metin(a.description)?.slice(0, 120) ?? null,
      /* API anahtarının kendi hesabı her zaman yönetici sayılır (panel onu dondurup silemesin) */
      rol: id === anahtarHesabi ? "yonetici" : rolOku(a.roles),
      dondurma: tip === "User" ? dondurmaOku(a.permissions) : null,
      kota_bayt: sayi(q.maxDiskQuota),
      kullanim_bayt: sayi(a.usedDiskQuota),
      gruplar: anahtarlar(a.memberGroupIds).filter((x) => KIMLIK.test(x)),
      takma,
      olusturma: metin(a.createdAt),
    };
  }

  /** Bütün hesaplar (alanın) — sayfalı */
  async hesaplar(anahtarHesabi: string | null): Promise<Hesap[]> {
    const { bilgi, adlar } = await this.alan();
    const out: Hesap[] = [];
    let konum = 0;
    for (let tur = 0; tur < 50; tur++) {
      const r = await this.c.cagir([
        ["x:Account/query", { filter: { domainId: bilgi.id }, position: konum, limit: 200 }, "q"],
        ["x:Account/get", { "#ids": { resultOf: "q", name: "x:Account/query", path: "/ids" } }, "g"],
      ], KULLAN_YONETIM);
      const q = this.tek(r, "q");
      const idler = Array.isArray(q.ids) ? q.ids : [];
      for (const a of listeDizi(this.tek(r, "g").list)) {
        const h = this.hesapCevir(a, adlar, bilgi.id, anahtarHesabi);
        if (h) out.push(h);
      }
      if (idler.length < 200) break;
      konum += idler.length;
    }
    return out;
  }

  async hesap(id: string, anahtarHesabi: string | null): Promise<Hesap> {
    if (!KIMLIK.test(id)) throw new StalwartHatasi("Hesap kimliği geçersiz", "gecersiz");
    const { bilgi, adlar } = await this.alan();
    const r = await this.c.cagir([["x:Account/get", { ids: [id] }, "g"]], KULLAN_YONETIM);
    const a = listeDizi(this.tek(r, "g").list)[0];
    const h = a ? this.hesapCevir(a, adlar, bilgi.id, anahtarHesabi) : null;
    if (!h) throw new StalwartHatasi("Hesap posta sunucusunda bulunamadı (listeyi yenileyin)", "yok");
    return h;
  }

  private async hamHesap(id: string): Promise<Nesne> {
    const r = await this.c.cagir([["x:Account/get", { ids: [id] }, "g"]], KULLAN_YONETIM);
    const a = listeDizi(this.tek(r, "g").list)[0];
    if (!a) throw new StalwartHatasi("Hesap posta sunucusunda bulunamadı (listeyi yenileyin)", "yok");
    return a;
  }

  private async guncelle(id: string, yama: Nesne, ne: string): Promise<void> {
    const r = await this.c.cagir([["x:Account/set", { update: { [id]: yama } }, "s"]], KULLAN_YONETIM);
    this.setDenetle(this.tek(r, "s"), id, ne, "notUpdated");
  }

  /** Kişi hesabı ya da ortak kutu (grup) aç */
  async olustur(o: { tur: HesapTuru; yerel: string; gorunenAd: string | null; parola: string | null; kotaBayt: number | null; sistem?: boolean }): Promise<string> {
    if (!YEREL.test(o.yerel) || o.yerel.length > 50) throw new StalwartHatasi("Adres geçersiz", "gecersiz");
    const { bilgi } = await this.alan();
    const nesne: Nesne = o.tur === "grup"
      ? { "@type": "Group", name: o.yerel, domainId: bilgi.id, ...(o.gorunenAd ? { description: o.gorunenAd } : {}),
          ...(o.kotaBayt && o.kotaBayt > 0 ? { quotas: { maxDiskQuota: o.kotaBayt } } : {}) }
      : { "@type": "User", name: o.yerel, domainId: bilgi.id, ...(o.gorunenAd ? { description: o.gorunenAd } : {}),
          roles: { "@type": "User" }, permissions: { "@type": "Inherit" },
          quotas: yeniKotalar(o.kotaBayt, o.sistem === true),
          credentials: { "0": { "@type": "Password", secret: o.parola ?? rastgeleParola() } } };
    const r = await this.c.cagir([["x:Account/set", { create: { yeni: nesne } }, "s"]], KULLAN_YONETIM);
    const y = this.tek(r, "s");
    this.setDenetle(y, "yeni", o.tur === "grup" ? "Ortak kutu açılamadı" : "Hesap açılamadı", "notCreated");
    const id = String(((y.created as Nesne | null)?.yeni as Nesne | undefined)?.id ?? "");
    if (!KIMLIK.test(id)) throw new StalwartHatasi("Posta sunucusu yeni hesabın kimliğini vermedi", "sunucu");
    return id;
  }

  /** Parola: var olan Password kimliğinin sırrı değişir (yoksa eklenir; uygulama parolaları ve anahtarlar korunur) */
  async parola(id: string, yeni: string): Promise<void> {
    const a = await this.hamHesap(id);
    if (a["@type"] !== "User") throw new StalwartHatasi("Parola yalnız kişi hesabında değişir", "gecersiz");
    const kim = (a.credentials && typeof a.credentials === "object" && !Array.isArray(a.credentials))
      ? Object.entries(a.credentials as Nesne) : listeDizi(a.credentials).map((x, i) => [String(i), x] as [string, unknown]);
    const sifre = kim.find(([, x]) => (x as Nesne | null)?.["@type"] === "Password");
    const yama: Nesne = sifre
      ? { [`credentials/${sifre[0]}/secret`]: yeni }
      : { [`credentials/${kim.length ? Math.max(...kim.map(([k]) => Number(k) || 0)) + 1 : 0}`]: { "@type": "Password", secret: yeni } };
    await this.guncelle(id, yama, "Parola değiştirilemedi");
  }

  /** Takma adlar (okuyup yazar; aynı alan) */
  async takmaEkle(id: string, yerel: string): Promise<void> {
    if (!YEREL.test(yerel) || yerel.length > 50) throw new StalwartHatasi("Takma ad geçersiz", "gecersiz");
    const { bilgi } = await this.alan();
    const a = await this.hamHesap(id);
    const liste = listeDizi(a.aliases);
    if (liste.some((t) => String(t.name ?? "").toLowerCase() === yerel && String(t.domainId ?? bilgi.id) === bilgi.id)) return;
    liste.push({ enable: true, name: yerel, domainId: bilgi.id });
    await this.guncelle(id, { aliases: listeNesne(liste) }, "Takma ad eklenemedi");
  }

  async takmaSil(id: string, adres: string): Promise<void> {
    const { adlar } = await this.alan();
    const a = await this.hamHesap(id);
    const liste = listeDizi(a.aliases);
    const kalan = liste.filter((t) => `${String(t.name ?? "").toLowerCase()}@${adlar.get(String(t.domainId ?? "")) ?? ""}` !== adres);
    if (kalan.length === liste.length) return;
    await this.guncelle(id, { aliases: listeNesne(kalan) }, "Takma ad kaldırılamadı");
  }

  /** Adı değiştir; eski ad istenirse takma ad olarak kalır (gelen postalar kaybolmaz) */
  async adDegistir(id: string, yeniYerel: string, eskiyiTut: boolean): Promise<void> {
    if (!YEREL.test(yeniYerel) || yeniYerel.length > 50) throw new StalwartHatasi("Yeni adres geçersiz", "gecersiz");
    const { bilgi } = await this.alan();
    const a = await this.hamHesap(id);
    const eski = String(a.name ?? "").toLowerCase();
    const liste = listeDizi(a.aliases).filter((t) => !(String(t.name ?? "").toLowerCase() === yeniYerel && String(t.domainId ?? bilgi.id) === bilgi.id));
    if (eskiyiTut && eski && String(a.domainId ?? "") === bilgi.id) liste.push({ enable: true, name: eski, domainId: bilgi.id });
    await this.guncelle(id, { name: yeniYerel, aliases: listeNesne(liste) }, "Adres değiştirilemedi");
  }

  async kota(id: string, bayt: number | null): Promise<void> {
    await this.guncelle(id, { "quotas/maxDiskQuota": bayt && bayt > 0 ? bayt : null }, "Kota değiştirilemedi");
  }

  async gorunenAd(id: string, ad: string): Promise<void> {
    await this.guncelle(id, { description: ad.slice(0, 120) }, "Görünen ad değiştirilemedi");
  }

  async dondur(id: string, kip: "giris" | "tam"): Promise<void> {
    const a = await this.hamHesap(id);
    if (a["@type"] !== "User") throw new StalwartHatasi("Yalnız kişi hesabı dondurulur", "gecersiz");
    await this.guncelle(id, { permissions: dondurIzni(a.permissions, kip) }, "Hesap dondurulamadı");
  }

  async coz(id: string): Promise<void> {
    const a = await this.hamHesap(id);
    await this.guncelle(id, { permissions: cozIzni(a.permissions) }, "Hesap açılamadı");
  }

  async sil(id: string): Promise<void> {
    const r = await this.c.cagir([["x:Account/set", { destroy: [id] }, "s"]], KULLAN_YONETIM);
    this.setDenetle(this.tek(r, "s"), id, "Hesap silinemedi", "notDestroyed");
  }

  /** Ortak kutu üyeliği (üyelik kişinin hesabında tutulur) */
  async grupUye(uyeId: string, grupId: string, ekle: boolean): Promise<void> {
    await this.guncelle(uyeId, { [`memberGroupIds/${grupId}`]: ekle ? true : null }, ekle ? "Üye eklenemedi" : "Üye çıkarılamadı");
  }

  /* ── dağıtım listeleri ── */

  async listeler(): Promise<Liste[]> {
    const { bilgi, adlar } = await this.alan();
    const r = await this.c.cagir([["x:MailingList/get", { ids: null }, "g"]], KULLAN_YONETIM);
    const out: Liste[] = [];
    for (const l of listeDizi(this.tek(r, "g").list)) {
      const id = String(l.id ?? "");
      if (!KIMLIK.test(id) || String(l.domainId ?? "") !== bilgi.id) continue;
      const adres = (metin(l.emailAddress) ?? `${String(l.name ?? "").toLowerCase()}@${adlar.get(bilgi.id) ?? this.alanAdi}`).toLowerCase();
      if (!EPOSTA.test(adres)) continue;
      out.push({ id, adres, aciklama: metin(l.description), alicilar: anahtarlar(l.recipients).map((x) => x.toLowerCase()).filter((x) => EPOSTA.test(x)).sort() });
    }
    return out;
  }

  async listeOlustur(yerel: string, aciklama: string | null, alicilar: string[]): Promise<Liste> {
    const { bilgi } = await this.alan();
    const r = await this.c.cagir([["x:MailingList/set", { create: { yeni: {
      name: yerel, domainId: bilgi.id, ...(aciklama ? { description: aciklama } : {}), aliases: {}, recipients: kume(alicilar),
    } } }, "s"]], KULLAN_YONETIM);
    const y = this.tek(r, "s");
    this.setDenetle(y, "yeni", "Dağıtım listesi açılamadı", "notCreated");
    const id = String(((y.created as Nesne | null)?.yeni as Nesne | undefined)?.id ?? "");
    if (!KIMLIK.test(id)) throw new StalwartHatasi("Posta sunucusu listenin kimliğini vermedi", "sunucu");
    return { id, adres: `${yerel}@${this.alanAdi}`, aciklama, alicilar: [...alicilar].sort() };
  }

  async listeGuncelle(id: string, o: { alicilar?: string[]; aciklama?: string | null }): Promise<void> {
    const yama: Nesne = {};
    if (o.alicilar) yama.recipients = kume(o.alicilar);
    if (o.aciklama !== undefined) yama.description = o.aciklama || null;
    const r = await this.c.cagir([["x:MailingList/set", { update: { [id]: yama } }, "s"]], KULLAN_YONETIM);
    this.setDenetle(this.tek(r, "s"), id, "Dağıtım listesi güncellenemedi", "notUpdated");
  }

  async listeSil(id: string): Promise<void> {
    const r = await this.c.cagir([["x:MailingList/set", { destroy: [id] }, "s"]], KULLAN_YONETIM);
    this.setDenetle(this.tek(r, "s"), id, "Dağıtım listesi silinemedi", "notDestroyed");
  }

  /* ── tümünü yakala (alan adı düzeyi) ── */
  async yakala(adres: string | null): Promise<void> {
    const { bilgi } = await this.alan();
    const r = await this.c.cagir([["x:Domain/set", { update: { [bilgi.id]: { catchAllAddress: adres } } }, "s"]], KULLAN_YONETIM);
    this.setDenetle(this.tek(r, "s"), bilgi.id, "Tümünü yakala ayarlanamadı", "notUpdated");
    this.alanOnbellek = null;
  }

  /* ── gönderen başına saatlik sınır (x:MtaOutboundThrottle) ── */
  /**
   * Kuralı kurar, günceller ya da (sınır 0) kaldırır. Sistem postası göndereni kurala girmez.
   * Kural kimliği önce verilen kimlikle, yoksa açıklamasıyla bulunur. Döner: kural kimliği (yoksa null).
   */
  async kisitlama(sinir: number, haric: string | null, bilinen: string | null): Promise<string | null> {
    const r = await this.c.cagir([["x:MtaOutboundThrottle/get", { ids: null }, "g"]], KULLAN_YONETIM);
    const kurallar = listeDizi(this.tek(r, "g").list);
    const var_ = kurallar.find((k) => String(k.id ?? "") === bilinen) ?? kurallar.find((k) => k.description === KISITLAMA_ACIKLAMA);
    if (sinir <= 0) {
      if (var_) {
        const s = await this.c.cagir([["x:MtaOutboundThrottle/set", { destroy: [String(var_.id)] }, "s"]], KULLAN_YONETIM);
        this.setDenetle(this.tek(s, "s"), String(var_.id), "Gönderim sınırı kaldırılamadı", "notDestroyed");
      }
      return null;
    }
    /* ifade: tırnak ya da ters bölü içeren adres hariç tutulamaz (ifade dilinde kaçış yok) */
    const guvenli = haric && EPOSTA.test(haric) && !/['\\]/.test(haric) ? haric : null;
    const nesne: Nesne = {
      description: KISITLAMA_ACIKLAMA, enable: true, key: { sender: true },
      match: guvenli ? { match: {}, else: `sender != '${guvenli}'` } : { match: {}, else: "true" },
      rate: { count: Math.min(100_000, Math.floor(sinir)), period: 3_600_000 },
    };
    if (var_) {
      const id = String(var_.id);
      const s = await this.c.cagir([["x:MtaOutboundThrottle/set", { update: { [id]: nesne } }, "s"]], KULLAN_YONETIM);
      this.setDenetle(this.tek(s, "s"), id, "Gönderim sınırı güncellenemedi", "notUpdated");
      return id;
    }
    const s = await this.c.cagir([["x:MtaOutboundThrottle/set", { create: { yeni: nesne } }, "s"]], KULLAN_YONETIM);
    const y = this.tek(s, "s");
    this.setDenetle(y, "yeni", "Gönderim sınırı kurulamadı", "notCreated");
    return String(((y.created as Nesne | null)?.yeni as Nesne | undefined)?.id ?? "") || null;
  }

  /* ── hesap kuralları: yönlendirme (x:MailRule) ve otomatik yanıt (VacationResponse) ── */

  async kurallar(hesap: string): Promise<{ yonlendirmeler: Yonlendirme[]; otomatik_yanit: OtomatikYanit | null }> {
    const r = await this.c.cagir([
      ["x:MailRule/get", { accountId: hesap, ids: null }, "k"],
      ["VacationResponse/get", { accountId: hesap, ids: ["singleton"] }, "v"],
    ], KULLAN_HEPSI);
    const yon: Yonlendirme[] = [];
    for (const k of listeDizi(this.tek(r, "k").list)) {
      const red = (k.actions as Nesne | null)?.redirect as Nesne | null | undefined;
      if (!red) continue;
      for (const h of anahtarlar(red.addresses)) {
        if (EPOSTA.test(h.toLowerCase())) {
          yon.push({ id: String(k.id ?? ""), hedef: h.toLowerCase(), kopya: red.keepCopy !== false, etkin: k.isEnabled !== false });
        }
      }
    }
    const v = listeDizi(this.tek(r, "v").list)[0];
    const oy: OtomatikYanit | null = v && v.isEnabled === true && metin(v.subject)
      ? { konu: String(v.subject), govde: String(v.textBody ?? ""), baslangic: metin(v.fromDate), bitis: metin(v.toDate), etkin: true }
      : null;
    return { yonlendirmeler: yon, otomatik_yanit: oy };
  }

  async yonlendirmeEkle(hesap: string, hedef: string, kopya: boolean): Promise<void> {
    if (!EPOSTA.test(hedef)) throw new StalwartHatasi("Hedef adres geçersiz", "gecersiz");
    const r = await this.c.cagir([["x:MailRule/set", { accountId: hesap, create: { yeni: {
      name: (YONLENDIRME_AD + hedef).slice(0, 120), isEnabled: true, position: 0,
      conditions: { matchAll: {}, matchAny: {}, matchNone: {} },
      actions: { redirect: { addresses: { [hedef]: true }, keepCopy: kopya } },
    } } }, "s"]], KULLAN_HEPSI);
    this.setDenetle(this.tek(r, "s"), "yeni", "Yönlendirme eklenemedi", "notCreated");
  }

  /** Hedef kuraldan çıkar; kuralda başka hedef kalmazsa kural silinir */
  async yonlendirmeSil(hesap: string, hedef: string): Promise<void> {
    const r = await this.c.cagir([["x:MailRule/get", { accountId: hesap, ids: null }, "k"]], KULLAN_HEPSI);
    for (const k of listeDizi(this.tek(r, "k").list)) {
      const id = String(k.id ?? "");
      const red = (k.actions as Nesne | null)?.redirect as Nesne | null | undefined;
      if (!red || !KIMLIK.test(id)) continue;
      const hedefler = anahtarlar(red.addresses);
      if (!hedefler.some((h) => h.toLowerCase() === hedef)) continue;
      const kalan = hedefler.filter((h) => h.toLowerCase() !== hedef);
      const islem: Nesne = kalan.length
        ? { update: { [id]: { actions: { ...(k.actions as Nesne), redirect: { ...red, addresses: kume(kalan) } } } } }
        : { destroy: [id] };
      const s = await this.c.cagir([["x:MailRule/set", { accountId: hesap, ...islem }, "s"]], KULLAN_HEPSI);
      this.setDenetle(this.tek(s, "s"), id, "Yönlendirme kaldırılamadı", kalan.length ? "notUpdated" : "notDestroyed");
    }
  }

  async yanitKaydet(hesap: string, o: { konu: string; govde: string; baslangic: string | null; bitis: string | null }): Promise<void> {
    const r = await this.c.cagir([["VacationResponse/set", { accountId: hesap, update: { singleton: {
      isEnabled: true, subject: o.konu, textBody: o.govde, htmlBody: null, fromDate: o.baslangic, toDate: o.bitis,
    } } }, "s"]], KULLAN_POSTA);
    this.setDenetle(this.tek(r, "s"), "singleton", "Otomatik yanıt kaydedilemedi", "notUpdated");
  }

  async yanitSil(hesap: string): Promise<void> {
    const r = await this.c.cagir([["VacationResponse/set", { accountId: hesap, update: { singleton: { isEnabled: false } } }, "s"]], KULLAN_POSTA);
    this.setDenetle(this.tek(r, "s"), "singleton", "Otomatik yanıt kapatılamadı", "notUpdated");
  }

  /** Bağlantı sınaması: anahtar, alan adı, hesap listesi ve başka kutuya erişim (impersonate) */
  async sina(): Promise<{ ok: boolean; ileti: string; ayrinti: Record<string, unknown>; kod?: SaglayiciHataKodu }> {
    const o = await this.c.oturum(true);
    /* yönetim yeteneği hesap düzeyinde de bildirilir (Stalwart 1.2: primaryAccounts, accountCapabilities) */
    if (!o.yonetim) {
      return {
        ok: false, kod: "BICIM_UYUMSUZ",
        ileti: "Sunucu bu anahtarın hesabında yönetim API'sini (urn:stalwart:jmap) göstermiyor: Stalwart 1.2 ya da sonrası olmalı ve anahtar Administrator rolündeki servis hesabından alınmalı",
        ayrinti: { yetenekler: o.yetenekler.length },
      };
    }
    /*
     * 41: posta alan adı sitenin web adresinden farklı olabilir (site geçici bir adreste, posta asıl alan adında):
     * istenen alan sunucuda yoksa sunucudaki alan adları döner; panel birini seçtirip yeniden sınar.
     */
    let bilgi: AlanBilgisi;
    try {
      ({ bilgi } = await this.alan(true));
    } catch (e) {
      if (!(e instanceof StalwartHatasi) || e.kod !== "yok") throw e;
      const alanlar = this.sonAlanlar.slice(0, 50);
      return {
        ok: false, kod: "ALAN_ADI_DOGRULANMADI",
        ileti: alanlar.length
          ? `"${this.alanAdi}" alan adı posta sunucusunda yok. Sunucudaki alan adları: ${alanlar.join(", ")}`
          : `"${this.alanAdi}" alan adı posta sunucusunda yok; sunucuda hiç alan adı tanımlı değil (Stalwart › Directory › Domains)`,
        ayrinti: { istenen: this.alanAdi, alanlar },
      };
    }
    const hesaplar = await this.hesaplar(o.hesap);
    const deneme = hesaplar.find((h) => h.id !== o.hesap && h.tur === "kisi") ?? hesaplar.find((h) => h.id !== o.hesap);
    let kutu: boolean | null = null;
    if (deneme) {
      try {
        await this.c.cagir([["Mailbox/get", { accountId: deneme.id, ids: null, properties: ["id", "role"] }, "m"]], KULLAN_POSTA);
        kutu = true;
      } catch (e) {
        if (e instanceof StalwartHatasi && (e.kod === "yetki" || e.kod === "yok")) kutu = false; else throw e;
      }
    }
    const ayrinti = { kullanici: o.kullanici, alan: bilgi.ad, hesap_sayisi: hesaplar.length, kutu_erisimi: kutu };
    if (kutu === false) {
      return { ok: false, kod: "KIMLIK_REDDEDILDI", ileti: "Yönetim çalışıyor ama başka kutulara erişim yok: servis hesabına impersonate yetkisi verin (Administrator rolü bunu içerir)", ayrinti };
    }
    return {
      ok: true,
      ileti: `Bağlandı: ${bilgi.ad} · ${hesaplar.length} hesap${kutu === null ? " (kutu erişimi henüz denenmedi: başka hesap yok)" : " · kutu erişimi var"}`,
      ayrinti,
    };
  }
}
