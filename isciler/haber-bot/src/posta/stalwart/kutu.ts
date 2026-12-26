/**
 * STALWART POSTA KUTUSU (yama 317i · 30s) — panelde web postası (JMAP Mail, RFC 8621).
 * Klasör, ileti listesi, okuma, ek, gönderme, taşıma, bayrak, kalıcı silme ve klasör işlemleri.
 * Hesap kimliği (accountId) Stalwart hesabıdır; API anahtarı impersonate yetkisiyle erişir.
 */
import { KULLAN_POSTA, KULLAN_YONETIM, StalwartHatasi, StalwartIstemcisi, setHatasi, type SetHatasi } from "./jmap.js";

export type KlasorRolu = "inbox" | "sent" | "drafts" | "trash" | "junk" | "archive";
const ROLLER = new Set<KlasorRolu>(["inbox", "sent", "drafts", "trash", "junk", "archive"]);

export interface Klasor {
  id: string;
  ad: string;
  ust: string | null;
  rol: KlasorRolu | null;
  toplam: number;
  okunmamis: number;
  sira: number;
}

export interface Kisi { ad: string | null; adres: string }

export interface IletiOzeti {
  id: string;
  klasorler: string[];
  konu: string;
  kimden: Kisi | null;
  kime: Kisi[];
  cc: Kisi[];
  tarih: string | null;
  onizleme: string;
  boyut: number;
  okunmadi: boolean;
  yildizli: boolean;
  yanitlandi: boolean;
  ekli: boolean;
}

export interface Ek { id: string; ad: string; tur: string; boyut: number; satir_ici: boolean; cid: string | null }

export interface IletiAyrinti extends IletiOzeti {
  ekler: Ek[];
  mesaj_id: string | null;
  referanslar: string[];
  html: string | null;
  metin: string;
}

export interface Sayfa { iletiler: IletiOzeti[]; sayfalama: { sayfa: number; adet: number; toplam: number; sayfa_sayisi: number; devami: boolean } }

export interface GonderEki { ad: string; tur: string; veri: Buffer }
export interface Taslak { kimden: Kisi; kime: string[]; cc: string[]; bcc: string[]; konu: string; metin: string; eski: string | null }
export interface Gonderim {
  kimden: Kisi;
  kime: string[];
  cc: string[];
  bcc: string[];
  konu: string;
  metin: string;
  ekler: GonderEki[];
  /** var olan ekler (iletilen postanın), aynı hesaptan */
  blobEkler?: Ek[];
  yanit?: { mesaj_id: string | null; referanslar: string[] } | null;
  /** 53: kutunun "şablonla gönder" ayarı açıkken sitenin posta şablonu (metnin HTML karşılığı; düz metin de gider) */
  html?: string | null;
}

export interface GonderimSonucu { email: string | null; reddedilen: Array<{ adres: string; yanit: string }> }

type Nesne = Record<string, unknown>;
const OZET_ALANLARI = ["id", "threadId", "mailboxIds", "keywords", "from", "to", "cc", "subject", "receivedAt", "size", "preview", "hasAttachment"];
const KIMLIK = /^[A-Za-z0-9_-]{1,64}$/;

const kisi = (v: unknown): Kisi | null => {
  const o = (v ?? {}) as Nesne;
  const adres = typeof o.email === "string" ? o.email.trim().toLowerCase() : "";
  if (!adres) return null;
  const ad = typeof o.name === "string" && o.name.trim() ? o.name.trim().slice(0, 200) : null;
  return { ad, adres: adres.slice(0, 320) };
};
const kisiler = (v: unknown): Kisi[] => (Array.isArray(v) ? v.map(kisi).filter((x): x is Kisi => x !== null).slice(0, 100) : []);
const anahtar = (o: unknown, k: string): boolean => Boolean(o && typeof o === "object" && (o as Nesne)[k] === true);

export function ozet(e: Nesne): IletiOzeti {
  const kw = e.keywords;
  return {
    id: String(e.id ?? ""),
    klasorler: e.mailboxIds && typeof e.mailboxIds === "object" ? Object.keys(e.mailboxIds as object).filter((x) => (e.mailboxIds as Nesne)[x] === true) : [],
    konu: typeof e.subject === "string" ? e.subject.slice(0, 500) : "",
    kimden: kisiler(e.from)[0] ?? null,
    kime: kisiler(e.to),
    cc: kisiler(e.cc),
    tarih: typeof e.receivedAt === "string" ? e.receivedAt : null,
    onizleme: typeof e.preview === "string" ? e.preview.slice(0, 300) : "",
    boyut: typeof e.size === "number" ? e.size : 0,
    okunmadi: !anahtar(kw, "$seen"),
    yildizli: anahtar(kw, "$flagged"),
    yanitlandi: anahtar(kw, "$answered"),
    ekli: e.hasAttachment === true,
  };
}

/** Panelin eski IMAP bayrak adlarını JMAP anahtar sözcüğüne çevir */
export function anahtarSozcuk(b: string): string | null {
  const m: Record<string, string> = { "\\seen": "$seen", "\\flagged": "$flagged", "\\answered": "$answered", "$seen": "$seen", "$flagged": "$flagged", "$answered": "$answered" };
  return m[b.toLowerCase()] ?? null;
}

export class StalwartKutu {
  constructor(readonly c: StalwartIstemcisi) {}

  private tek(r: Array<[string, Nesne, string]>, kimlik: string): Nesne {
    return StalwartIstemcisi.yanit(r, kimlik);
  }

  private hesapDenetle(h: string): void {
    if (!KIMLIK.test(h)) throw new StalwartHatasi("Kutu kimliği geçersiz", "gecersiz");
  }

  async klasorler(hesap: string): Promise<Klasor[]> {
    this.hesapDenetle(hesap);
    const r = await this.c.cagir([["Mailbox/get", {
      accountId: hesap, ids: null, properties: ["id", "name", "parentId", "role", "sortOrder", "totalEmails", "unreadEmails"],
    }, "m"]], KULLAN_POSTA);
    const liste = (this.tek(r, "m").list ?? []) as Nesne[];
    return liste.map((m) => ({
      id: String(m.id ?? ""), ad: String(m.name ?? "").slice(0, 200),
      ust: typeof m.parentId === "string" ? m.parentId : null,
      rol: typeof m.role === "string" && ROLLER.has(m.role as KlasorRolu) ? m.role as KlasorRolu : null,
      toplam: typeof m.totalEmails === "number" ? m.totalEmails : 0,
      okunmamis: typeof m.unreadEmails === "number" ? m.unreadEmails : 0,
      sira: typeof m.sortOrder === "number" ? m.sortOrder : 0,
    })).filter((k) => KIMLIK.test(k.id));
  }

  async rolKlasoru(hesap: string, rol: KlasorRolu): Promise<string | null> {
    return (await this.klasorler(hesap)).find((k) => k.rol === rol)?.id ?? null;
  }

  /**
   * Klasördeki ya da aramadaki iletiler (yeniden eskiye).
   * sonra (30y): bu iletiden sonrakiler (JMAP anchor) — arada silinen, taşınan ya da yeni gelen postalar sonraki sayfayı
   * kaydırmaz (sayfa numarasıyla okununca atlanan posta olurdu). İleti artık listede değilse sayfa numarasıyla okunur.
   */
  async iletiler(hesap: string, suzgec: Nesne, sayfa: number, adet: number, sonra: string | null = null): Promise<Sayfa> {
    this.hesapDenetle(hesap);
    const a = Math.max(1, Math.min(100, Math.floor(adet) || 50));
    const s = Math.max(1, Math.min(10_000, Math.floor(sayfa) || 1));
    const sorgu = (yer: Nesne) => this.c.cagir([
      ["Email/query", { accountId: hesap, filter: suzgec, sort: [{ property: "receivedAt", isAscending: false }],
        ...yer, limit: a, calculateTotal: true }, "q"],
      ["Email/get", { accountId: hesap, "#ids": { resultOf: "q", name: "Email/query", path: "/ids" }, properties: OZET_ALANLARI }, "g"],
    ], KULLAN_POSTA);
    let r: Awaited<ReturnType<typeof sorgu>>;
    if (sonra !== null && KIMLIK.test(sonra)) {
      try {
        r = await sorgu({ anchor: sonra, anchorOffset: 1 });
      } catch (e) {
        /* çapa listede yok (silinmiş, taşınmış) ya da sunucu çapayı tanımıyor: sayfa numarasıyla */
        if (!(e instanceof StalwartHatasi && (e.tip === "anchorNotFound" || e.tip === "invalidArguments"))) throw e;
        r = await sorgu({ position: (s - 1) * a });
      }
    } else r = await sorgu({ position: (s - 1) * a });
    const q = this.tek(r, "q");
    const toplam = typeof q.total === "number" ? q.total : 0;
    const idler = Array.isArray(q.ids) ? q.ids as string[] : [];
    const konum = typeof q.position === "number" && q.position >= 0 ? q.position : (s - 1) * a;
    const sira = new Map(idler.map((id, i) => [id, i]));
    const liste = ((this.tek(r, "g").list ?? []) as Nesne[]).map(ozet)
      .sort((x, y) => (sira.get(x.id) ?? 0) - (sira.get(y.id) ?? 0));
    return { iletiler: liste, sayfalama: { sayfa: Math.floor(konum / a) + 1, adet: a, toplam, sayfa_sayisi: Math.max(1, Math.ceil(toplam / a)),
      devami: konum + idler.length < toplam } };
  }

  /** Tek ileti: gövde değerleri, ekler, yanıt başlıkları */
  async ileti(hesap: string, id: string): Promise<IletiAyrinti> {
    this.hesapDenetle(hesap);
    if (!KIMLIK.test(id)) throw new StalwartHatasi("İleti kimliği geçersiz", "gecersiz");
    const r = await this.c.cagir([["Email/get", {
      accountId: hesap, ids: [id],
      properties: [...OZET_ALANLARI, "messageId", "references", "htmlBody", "textBody", "attachments", "bodyValues"],
      fetchHTMLBodyValues: true, fetchTextBodyValues: true, maxBodyValueBytes: 1_000_000,
    }, "g"]], KULLAN_POSTA);
    const e = ((this.tek(r, "g").list ?? []) as Nesne[])[0];
    if (!e) throw new StalwartHatasi("İleti bulunamadı (silinmiş ya da taşınmış olabilir)", "yok");
    const degerler = (e.bodyValues ?? {}) as Record<string, { value?: unknown }>;
    const parcaMetni = (p: Nesne) => {
      const v = degerler[String(p.partId ?? "")]?.value;
      return typeof v === "string" ? v : "";
    };
    const htmlParcalar = (Array.isArray(e.htmlBody) ? e.htmlBody : []) as Nesne[];
    const metinParcalar = (Array.isArray(e.textBody) ? e.textBody : []) as Nesne[];
    const html = htmlParcalar.some((p) => p.type === "text/html")
      ? htmlParcalar.filter((p) => p.type === "text/html").map(parcaMetni).join("\n")
      : null;
    const metin = metinParcalar.filter((p) => String(p.type ?? "").startsWith("text/plain")).map(parcaMetni).join("\n");
    const ekler: Ek[] = ((Array.isArray(e.attachments) ? e.attachments : []) as Nesne[])
      .filter((p) => typeof p.blobId === "string")
      .slice(0, 100)
      .map((p) => ({
        id: String(p.blobId),
        ad: (typeof p.name === "string" && p.name.trim() ? p.name.trim() : "ek").slice(0, 255),
        tur: String(p.type ?? "application/octet-stream").toLowerCase().slice(0, 120),
        boyut: typeof p.size === "number" ? p.size : 0,
        satir_ici: p.disposition === "inline",
        cid: typeof p.cid === "string" ? p.cid.replace(/^<|>$/g, "").trim() || null : null,
      }));
    const mesajId = Array.isArray(e.messageId) && typeof e.messageId[0] === "string" ? `<${e.messageId[0]}>` : null;
    const referanslar = Array.isArray(e.references) ? (e.references as unknown[]).filter((x): x is string => typeof x === "string").map((x) => `<${x}>`).slice(-30) : [];
    return { ...ozet(e), ekler, mesaj_id: mesajId, referanslar, html, metin };
  }

  /** Verilen iletilerden yalnız bu klasörde olanlar (kalıcı silme başka klasöre taşmasın) */
  async klasordekiler(hesap: string, idler: string[], klasor: string): Promise<string[]> {
    if (!idler.length) return [];
    const r = await this.c.cagir([["Email/get", { accountId: hesap, ids: idler, properties: ["id", "mailboxIds"] }, "g"]], KULLAN_POSTA);
    return ((this.tek(r, "g").list ?? []) as Nesne[])
      .filter((e) => (e.mailboxIds as Nesne | undefined)?.[klasor] === true)
      .map((e) => String(e.id));
  }

  /**
   * 61: sorgu — süzgece uyan ilk iletiler (en yeni önce) ve toplam sayı. Toplu işlem her parçada baştan sorar:
   * işlenen ileti süzgeçten çıktığı için (taşındı, okundu oldu, silindi) sıradaki parça kendiliğinden gelir.
   */
  async sorgu(hesap: string, suzgec: Nesne, adet: number): Promise<{ idler: string[]; toplam: number }> {
    this.hesapDenetle(hesap);
    const a = Math.max(1, Math.min(100, Math.floor(adet) || 100));
    const r = await this.c.cagir([["Email/query", { accountId: hesap, filter: suzgec,
      sort: [{ property: "receivedAt", isAscending: false }], position: 0, limit: a, calculateTotal: true }, "q"]], KULLAN_POSTA);
    const q = this.tek(r, "q");
    return { idler: Array.isArray(q.ids) ? (q.ids as unknown[]).filter((x): x is string => typeof x === "string") : [],
      toplam: typeof q.total === "number" ? q.total : 0 };
  }

  /** 61: bildirim kartı için tek iletinin gönderen, konu ve tarihi (gövde yok; okundu olmaz) */
  async ozet(hesap: string, id: string): Promise<{ id: string; kimden: Kisi | null; konu: string; tarih: string | null } | null> {
    this.hesapDenetle(hesap);
    const r = await this.c.cagir([["Email/get", { accountId: hesap, ids: [id], properties: ["from", "subject", "receivedAt"] }, "g"]], KULLAN_POSTA);
    const e = ((this.tek(r, "g").list ?? []) as Nesne[])[0];
    if (!e) return null;
    return { id, kimden: kisiler(e.from)[0] ?? null, konu: typeof e.subject === "string" ? e.subject.slice(0, 300) : "",
      tarih: typeof e.receivedAt === "string" ? e.receivedAt : null };
  }

  /** Disk kullanımı ve kotası (bayt; kota yoksa sınır null) */
  async kota(hesap: string): Promise<{ kullanilan: number; sinir: number | null; destekli: boolean }> {
    this.hesapDenetle(hesap);
    const r = await this.c.cagir([["x:Account/get", { ids: [hesap], properties: ["quotas", "usedDiskQuota"] }, "a"]], KULLAN_YONETIM);
    const a = ((this.tek(r, "a").list ?? []) as Nesne[])[0];
    if (!a) return { kullanilan: 0, sinir: null, destekli: false };
    const q = (a.quotas ?? {}) as Nesne;
    const sinir = typeof q.maxDiskQuota === "number" && q.maxDiskQuota > 0 ? q.maxDiskQuota : null;
    return { kullanilan: typeof a.usedDiskQuota === "number" ? a.usedDiskQuota : 0, sinir, destekli: true };
  }

  async bayrak(hesap: string, idler: string[], ekle: string[], cikar: string[]): Promise<void> {
    this.hesapDenetle(hesap);
    const yama: Nesne = {};
    for (const k of ekle) { const s = anahtarSozcuk(k); if (s) yama[`keywords/${s}`] = true; }
    for (const k of cikar) { const s = anahtarSozcuk(k); if (s) yama[`keywords/${s}`] = null; }
    if (!Object.keys(yama).length) return;
    await this.guncelle(hesap, Object.fromEntries(idler.map((id) => [id, yama])), "Bayrak kaydedilemedi");
  }

  async tasi(hesap: string, idler: string[], hedef: string): Promise<void> {
    await this.guncelle(hesap, Object.fromEntries(idler.map((id) => [id, { mailboxIds: { [hedef]: true } }])), "Taşınamadı");
  }

  private async guncelle(hesap: string, update: Nesne, ne: string): Promise<void> {
    const r = await this.c.cagir([["Email/set", { accountId: hesap, update }, "s"]], KULLAN_POSTA);
    const y = this.tek(r, "s");
    const hata = Object.values((y.notUpdated ?? {}) as Record<string, SetHatasi>)[0];
    if (hata) throw setHatasi(hata, ne);
  }

  async sil(hesap: string, idler: string[]): Promise<number> {
    if (!idler.length) return 0;
    const r = await this.c.cagir([["Email/set", { accountId: hesap, destroy: idler }, "s"]], KULLAN_POSTA);
    const y = this.tek(r, "s");
    const hata = Object.values((y.notDestroyed ?? {}) as Record<string, SetHatasi>).find((h) => h?.type !== "notFound");
    if (hata) throw setHatasi(hata, "Silinemedi");
    return Array.isArray(y.destroyed) ? y.destroyed.length : 0;
  }

  /** Klasörü boşalt (kalıcı; 100'lük parçalar) */
  async bosalt(hesap: string, klasor: string): Promise<number> {
    let n = 0;
    for (let tur = 0; tur < 200; tur++) {
      const r = await this.c.cagir([["Email/query", { accountId: hesap, filter: { inMailbox: klasor }, limit: 100 }, "q"]], KULLAN_POSTA);
      const idler = (this.tek(r, "q").ids ?? []) as string[];
      if (!idler.length) break;
      n += await this.sil(hesap, idler);
      if (idler.length < 100) break;
    }
    return n;
  }

  /** rol: özel amaçlı klasör (30y: Arşiv yoksa "archive" rolüyle açılır; sonraki arşivlemeler onu bulur) */
  async klasorOlustur(hesap: string, ad: string, ust: string | null, rol: KlasorRolu | null = null): Promise<string> {
    const r = await this.c.cagir([["Mailbox/set", { accountId: hesap, create: { yeni: { name: ad, parentId: ust, ...(rol ? { role: rol } : {}) } } }, "s"]], KULLAN_POSTA);
    const y = this.tek(r, "s");
    const hata = ((y.notCreated ?? {}) as Record<string, SetHatasi>).yeni;
    if (hata) throw setHatasi(hata, "Klasör açılamadı");
    return String(((y.created as Nesne | null)?.yeni as Nesne | undefined)?.id ?? "");
  }

  async klasorAdlandir(hesap: string, id: string, ad: string): Promise<void> {
    const r = await this.c.cagir([["Mailbox/set", { accountId: hesap, update: { [id]: { name: ad } } }, "s"]], KULLAN_POSTA);
    const hata = ((this.tek(r, "s").notUpdated ?? {}) as Record<string, SetHatasi>)[id];
    if (hata) throw setHatasi(hata, "Klasör adlandırılamadı");
  }

  /** Klasörü sil: içindeki postalar Çöp'e taşınır (kalıcı silinmez) */
  async klasorSil(hesap: string, id: string): Promise<void> {
    const r = await this.c.cagir([["Mailbox/set", { accountId: hesap, destroy: [id], onDestroyRemoveEmails: false }, "s"]], KULLAN_POSTA);
    const hata = ((this.tek(r, "s").notDestroyed ?? {}) as Record<string, SetHatasi>)[id];
    if (hata) {
      if (hata.type === "mailboxHasEmail") throw new StalwartHatasi("Klasör boş değil: önce postaları taşıyın ya da çöpe atın", "bagli");
      if (hata.type === "mailboxHasChild") throw new StalwartHatasi("Klasörün alt klasörü var: önce onları silin", "bagli");
      throw setHatasi(hata, "Klasör silinemedi");
    }
  }

  /**
   * Gönderim kaydının teslim durumu okunur, sonra kayıt silinir (Stalwart hesap başına 500 kayıt tutar;
   * silmek kuyruktaki postayı iptal ETMEZ — yalnız izleme kaydı gider). Kimlik yoksa boş.
   */
  async gonderimSonucu(hesap: string, gonderimId: string): Promise<Nesne> {
    if (!KIMLIK.test(gonderimId)) return {};
    const r = await this.c.cagir([
      ["EmailSubmission/get", { accountId: hesap, ids: [gonderimId], properties: ["id", "undoStatus", "deliveryStatus"] }, "d"],
      ["EmailSubmission/set", { accountId: hesap, destroy: [gonderimId] }, "x"],
    ], KULLAN_POSTA);
    return ((this.tek(r, "d").list ?? []) as Nesne[])[0] ?? {};
  }

  /** Gönderen kimliği: adresi tam eşleşen (yoksa hata: adres bu hesabın değil) */
  async kimlik(hesap: string, adres: string): Promise<{ id: string; email: string; ad: string | null }> {
    const r = await this.c.cagir([["Identity/get", { accountId: hesap, ids: null }, "i"]], KULLAN_POSTA);
    const liste = (this.tek(r, "i").list ?? []) as Nesne[];
    const k = liste.find((x) => String(x.email ?? "").toLowerCase() === adres.toLowerCase()) ?? null;
    if (!k || typeof k.id !== "string") {
      throw new StalwartHatasi(`Gönderen kimliği bulunamadı: ${adres} bu hesabın adresi ya da takma adı değil`, "gonderen");
    }
    return { id: k.id, email: String(k.email), ad: typeof k.name === "string" && k.name.trim() ? k.name.trim() : null };
  }

  /**
   * Taslak (Taslaklar klasörü, $draft): telefon ve masaüstü posta uygulamalarıyla aynı yerde durur. JMAP
   * iletisi değiştirilemez: kaydetmek yenisini yazıp eskisini (yalnız Taslaklar'daysa) silmektir. Ekler
   * taslakta tutulmaz (gönderirken eklenir).
   */
  async taslakKaydet(hesap: string, t: Taslak): Promise<string> {
    this.hesapDenetle(hesap);
    const klasorler = await this.klasorler(hesap);
    const taslaklar = klasorler.find((k) => k.rol === "drafts")?.id;
    if (!taslaklar) throw new StalwartHatasi("Bu kutuda Taslaklar klasörü yok", "yok");
    const kim = await this.kimlik(hesap, t.kimden.adres);
    const eski = t.eski ? await this.klasordekiler(hesap, [t.eski], taslaklar) : [];
    const adres = (x: string) => ({ email: x });
    const email: Nesne = {
      mailboxIds: { [taslaklar]: true },
      keywords: { $draft: true, $seen: true },
      from: [{ name: t.kimden.ad ?? kim.ad ?? null, email: kim.email }],
      ...(t.kime.length ? { to: t.kime.map(adres) } : {}),
      ...(t.cc.length ? { cc: t.cc.map(adres) } : {}),
      ...(t.bcc.length ? { bcc: t.bcc.map(adres) } : {}),
      subject: t.konu,
      textBody: [{ partId: "t", type: "text/plain" }],
      bodyValues: { t: { value: t.metin } },
    };
    const r = await this.c.cagir([["Email/set", { accountId: hesap, create: { d: email }, ...(eski.length ? { destroy: eski } : {}) }, "e"]], KULLAN_POSTA);
    const y = this.tek(r, "e");
    const hata = ((y.notCreated ?? {}) as Record<string, SetHatasi>).d;
    if (hata) throw setHatasi(hata, "Taslak kaydedilemedi");
    const id = String(((y.created as Nesne | null)?.d as Nesne | undefined)?.id ?? "");
    if (!KIMLIK.test(id)) throw new StalwartHatasi("Taslak kaydedilemedi (sunucu kimlik vermedi)", "sunucu");
    return id;
  }

  /** Taslağı kalıcı sil (yalnız Taslaklar klasöründeyse); silinen sayısı */
  async taslakSil(hesap: string, id: string): Promise<number> {
    this.hesapDenetle(hesap);
    const taslaklar = (await this.klasorler(hesap)).find((k) => k.rol === "drafts")?.id;
    if (!taslaklar) return 0;
    return this.sil(hesap, await this.klasordekiler(hesap, [id], taslaklar));
  }

  /**
   * Gönder: ekler yüklenir, ileti Gönderilmiş'e yazılır ($seen), sonra EmailSubmission. Sunucu
   * gönderimi reddederse ileti silinir; alıcı reddi (kalıcı) ayrıca bildirilir. Gönderim kaydı silinir
   * (Stalwart hesap başına 500 kayıt tutar; teslim kaydı panelde tutulmuyor).
   */
  async gonder(hesap: string, g: Gonderim): Promise<GonderimSonucu> {
    this.hesapDenetle(hesap);
    const klasorler = await this.klasorler(hesap);
    const gonderilen = klasorler.find((k) => k.rol === "sent")?.id ?? klasorler.find((k) => k.rol === "drafts")?.id;
    if (!gonderilen) throw new StalwartHatasi("Bu kutuda Gönderilmiş klasörü yok", "yok");
    const kim = await this.kimlik(hesap, g.kimden.adres);
    const ekler: Nesne[] = [];
    for (const e of g.ekler) {
      const b = await this.c.yukle(hesap, e.veri, e.tur);
      ekler.push({ blobId: b.blobId, type: e.tur, name: e.ad, disposition: "attachment", size: b.size });
    }
    for (const e of g.blobEkler ?? []) ekler.push({ blobId: e.id, type: e.tur, name: e.ad, disposition: "attachment" });
    const adres = (x: string) => ({ email: x });
    const email: Nesne = {
      mailboxIds: { [gonderilen]: true },
      keywords: { $seen: true },
      from: [{ name: g.kimden.ad ?? kim.ad ?? null, email: kim.email }],
      to: g.kime.map(adres),
      ...(g.cc.length ? { cc: g.cc.map(adres) } : {}),
      ...(g.bcc.length ? { bcc: g.bcc.map(adres) } : {}),
      subject: g.konu,
      ...(g.yanit?.mesaj_id ? { inReplyTo: [g.yanit.mesaj_id.replace(/^<|>$/g, "")],
                               references: [...g.yanit.referanslar, g.yanit.mesaj_id].map((x) => x.replace(/^<|>$/g, "")).slice(-30) } : {}),
      textBody: [{ partId: "t", type: "text/plain" }],
      ...(g.html ? { htmlBody: [{ partId: "h", type: "text/html" }] } : {}),
      bodyValues: { t: { value: g.metin }, ...(g.html ? { h: { value: g.html } } : {}) },
      ...(ekler.length ? { attachments: ekler } : {}),
    };
    const r = await this.c.cagir([
      ["Email/set", { accountId: hesap, create: { e: email } }, "e"],
      ["EmailSubmission/set", { accountId: hesap, create: { s: { identityId: kim.id, emailId: "#e" } } }, "s"],
    ], KULLAN_POSTA);
    const ye = this.tek(r, "e");
    const eHata = ((ye.notCreated ?? {}) as Record<string, SetHatasi>).e;
    if (eHata) throw setHatasi(eHata, "İleti hazırlanamadı");
    const emailId = String(((ye.created as Nesne | null)?.e as Nesne | undefined)?.id ?? "") || null;
    const ys = this.tek(r, "s");
    const sHata = ((ys.notCreated ?? {}) as Record<string, SetHatasi>).s;
    if (sHata) {
      if (emailId) await this.sil(hesap, [emailId]).catch(() => undefined);
      throw setHatasi(sHata, "Gönderilemedi");
    }
    const d = await this.gonderimSonucu(hesap, String(((ys.created as Nesne | null)?.s as Nesne | undefined)?.id ?? ""));
    const reddedilen: Array<{ adres: string; yanit: string }> = [];
    for (const [a, v] of Object.entries((d.deliveryStatus ?? {}) as Record<string, Nesne>)) {
      if (v?.delivered === "no") reddedilen.push({ adres: a, yanit: String(v.smtpReply ?? "").slice(0, 200) });
    }
    if (d.undoStatus === "final" && reddedilen.length && reddedilen.length >= g.kime.length + g.cc.length + g.bcc.length) {
      if (emailId) await this.sil(hesap, [emailId]).catch(() => undefined);
      throw new StalwartHatasi(`Sunucu alıcıları reddetti: ${reddedilen.map((x) => `${x.adres} (${x.yanit})`).join(", ").slice(0, 300)}`, "alici");
    }
    return { email: emailId, reddedilen };
  }
}
