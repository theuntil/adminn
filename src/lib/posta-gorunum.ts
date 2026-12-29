/* ══════════════════════════════════════════════════════════════
   MAIL SAYFASI GÖRÜNÜMÜ (yama 317j · 30t) — prototipin (AdminMail.dc.html) ekran kararları:
   klasör gezintisi, posta satırları, okuma araçları, personel hesapları listesi, denetim kaydı
   (gönderimler ve yönetim işlemleri). Saf; test-posta-gorunum.ts sınıyor.

   Veri: lib/posta-kutu (web postası köprüsü), lib/posta-yonetim (hesaplar, kayıtlar).
   Ekran: components/admin/posta/MailSayfasi (şablon prototipten üretilir).
   ══════════════════════════════════════════════════════════════ */
import { klasorSirasi, postaZamani, type IletiOzeti, type Klasor, type KlasorRolu } from "./posta-kutu";
import type { KayitSatiri, PostaDurumu, PostaHesabi, PostaKisi, PostaListesi } from "./posta-yonetim";

/* ── renk ve baş harf ───────────────────────────────────────────── */

/* 62: paletin yeşilleri panel renginde */
const PALET = ["var(--kb-vurgu, #9FE870)", "#FFD7EF", "#E6F0FF", "#FFF1D1", "var(--kb-yumusak, #E2F6D5)", "#FFE4CC", "#E6E0FF", "#DDF3F3"];

/** Kişiye sabit avatar rengi (aynı adres hep aynı renk) */
export function renkAnahtari(anahtar: string): string {
  let h = 0;
  for (let i = 0; i < anahtar.length; i++) h = (h * 31 + anahtar.charCodeAt(i)) >>> 0;
  return PALET[h % PALET.length]!;
}

/** Liste avatarı: tek harf (prototip) */
export const tekHarf = (ad: string): string => (ad.replace(/^Ben → /, "").trim()[0] ?? "?").toLocaleUpperCase("tr");

/** Hesap avatarı: iki harf (ad soyad ya da adresin yerel kısmı) */
export function ikiHarf(ad: string): string {
  const p = ad.replace(/@.*$/, "").split(/[\s._-]+/).map((x) => x[0] ?? "").filter(Boolean);
  return (p.slice(0, 2).join("") || "?").toLocaleUpperCase("tr");
}

/* ── klasör gezintisi ───────────────────────────────────────────── */

export const YILDIZLI = "yildizli";

/** Prototipin adları (Gönderilen, Çöp kutusu …) */
export const KLASOR_ADI: Readonly<Record<KlasorRolu | "starred", string>> = {
  inbox: "Gelen kutusu", starred: "Yıldızlı", sent: "Gönderilen", drafts: "Taslaklar", archive: "Arşiv", junk: "Spam", trash: "Çöp kutusu",
};
const SIRA: ReadonlyArray<KlasorRolu | "starred"> = ["inbox", "starred", "sent", "drafts", "archive", "junk", "trash"];

export type GezintiTuru = KlasorRolu | "starred" | "ozel";

export interface GezintiOgesi { id: string; ad: string; tur: GezintiTuru; sayi: number; sayac: boolean }

/**
 * Prototipin sırası: Gelen kutusu, Yıldızlı, Gönderilen, Taslaklar, Arşiv, Spam, Çöp kutusu; sonra kişinin
 * klasörleri (alt klasör "Üst › Alt"). Sayı: Gelen'de okunmamış, Taslaklar'da toplam (+ bu tarayıcıdaki eski
 * taslaklar), kişisel klasörlerde okunmamış. Sunucuda olmayan özel klasör gösterilmez.
 */
export function klasorGezintisi(l: readonly Klasor[], yerelTaslak = 0): GezintiOgesi[] {
  if (!l.length) return [];
  const out: GezintiOgesi[] = [];
  for (const r of SIRA) {
    if (r === "starred") {
      out.push({ id: YILDIZLI, ad: KLASOR_ADI.starred, tur: "starred", sayi: 0, sayac: false });
      continue;
    }
    const k = l.find((x) => x.rol === r);
    if (!k) continue;
    const sayi = r === "inbox" ? k.okunmamis : r === "drafts" ? k.toplam + Math.max(0, yerelTaslak) : 0;
    out.push({ id: k.id, ad: KLASOR_ADI[r], tur: r, sayi, sayac: (r === "inbox" || r === "drafts") && sayi > 0 });
  }
  const ozel = klasorSirasi(l).filter((s) => !s.klasor.rol);
  for (const s of ozel) {
    out.push({ id: s.klasor.id, ad: klasorYolu(s.klasor, l), tur: "ozel", sayi: s.klasor.okunmamis, sayac: s.klasor.okunmamis > 0 });
  }
  return out;
}

/** "Üst › Alt" (döngülü bozuk bağlarda durur; en çok 4 düzey) */
export function klasorYolu(k: Klasor, l: readonly Klasor[]): string {
  const ad: string[] = [k.ad];
  const gorulen = new Set<string>([k.id]);
  let u = k.ust;
  while (u && !gorulen.has(u) && ad.length < 4) {
    gorulen.add(u);
    const p = l.find((x) => x.id === u && !x.rol);
    if (!p) break;
    ad.unshift(p.ad);
    u = p.ust;
  }
  return ad.join(" › ");
}

/* ── posta satırları ────────────────────────────────────────────── */

/** İletinin rolü (birden çok klasördeyse: Çöp > Spam > Taslaklar > ilk) */
export function iletiRolu(m: Pick<IletiOzeti, "klasorler">, rolBul: (id: string) => KlasorRolu | null): KlasorRolu | null {
  const r = m.klasorler.map(rolBul).filter((x): x is KlasorRolu => !!x);
  return r.includes("trash") ? "trash" : r.includes("junk") ? "junk" : r.includes("drafts") ? "drafts" : r[0] ?? null;
}

export interface IletiSatiri {
  id: string;
  ileti: IletiOzeti;
  rol: KlasorRolu | null;
  giden: boolean;
  /** listede görünen kişi (gidende "Ben → alıcı") */
  kim: string;
  /** okumada <adres> */
  adres: string;
  konu: string;
  kisa: string;
  uzun: string;
  okunmadi: boolean;
  yildizli: boolean;
  renk: string;
  harf: string;
  onizleme: string;
}

export function iletiSatiri(m: IletiOzeti, kendi: string, rolBul: (id: string) => KlasorRolu | null, simdi = new Date()): IletiSatiri {
  const rol = iletiRolu(m, rolBul);
  const ben = kendi.trim().toLowerCase();
  const giden = rol === "sent" || rol === "drafts" || (!!m.kimden && m.kimden.adres.toLowerCase() === ben);
  const karsi = giden ? m.kime[0] ?? m.cc[0] ?? null : m.kimden;
  const ad = karsi ? karsi.ad || karsi.adres : "(adres yok)";
  const z = postaZamani(m.tarih, simdi);
  const on = `${m.yanitlandi ? "↩ " : ""}${m.ekli ? "📎 " : ""}${m.onizleme.replace(/\s+/g, " ").trim()}`.trim();
  return {
    id: m.id, ileti: m, rol, giden,
    kim: giden ? `Ben → ${ad}` : ad,
    adres: giden ? [...m.kime, ...m.cc].map((x) => x.adres).join(", ") : m.kimden?.adres ?? "",
    konu: m.konu.trim() || "(Konu yok)",
    kisa: z.kisa, uzun: z.uzun, okunmadi: m.okunmadi, yildizli: m.yildizli,
    renk: renkAnahtari(karsi?.adres.toLowerCase() ?? m.konu), harf: tekHarf(ad),
    onizleme: on || (giden ? `Alıcı: ${m.kime.map((x) => x.adres).join(", ") || "—"}` : ""),
  };
}

/* ── okuma araçları ─────────────────────────────────────────────── */

export type Arac = "ilet" | "hepsi" | "okunmadi" | "arsivle" | "gelene" | "spam" | "spamDegil" | "tasi" | "sil" | "geriAl" | "kaliciSil";

/**
 * Seçili postanın araçları (prototip: İlet, Okunmadı, Arşivle, Spam, Sil; Çöp'te Geri al, Kalıcı sil).
 * Salt okunur görüntülemede araç yok. Kalıcı silme yalnız Çöp ve Spam'de.
 */
export function araclar(rol: KlasorRolu | null, o: { saltOkunur: boolean; cokluAlici: boolean; tasinabilir: boolean }): Arac[] {
  if (o.saltOkunur) return [];
  if (rol === "trash") return ["geriAl", "kaliciSil"];
  if (rol === "junk") return ["spamDegil", "kaliciSil"];
  if (rol === "drafts") return ["sil"];
  const l: Arac[] = ["ilet"];
  if (o.cokluAlici) l.push("hepsi");
  if (rol === "inbox") l.push("okunmadi");
  if (rol === "archive") l.push("gelene");
  else if (rol !== "sent") l.push("arsivle");
  if (rol === "inbox") l.push("spam");
  if (o.tasinabilir) l.push("tasi");
  l.push("sil");
  return l;
}

/** Postada kendisi dışında birden çok kişi var mı (Hepsini yanıtla) */
export function cokluAlici(m: Pick<IletiOzeti, "kimden" | "kime" | "cc">, kendi: string): boolean {
  const k = kendi.trim().toLowerCase();
  const l = new Set([...(m.kimden ? [m.kimden] : []), ...m.kime, ...m.cc].map((x) => x.adres.toLowerCase()).filter((a) => a !== k));
  return l.size > 1;
}

/* ── personel hesapları ─────────────────────────────────────────── */

export const PERSONEL_ROLU: Readonly<Record<string, string>> = { admin: "Admin", editor: "Editör", author: "Yazar", reklam: "Reklam hesabı" };

export interface DurumRozeti { etiket: string; fg: string; bg: string }

const ROZET = {
  /* 61: panel rengiyle (CSS değişkeni; yedek öntanımlı yeşil) */
  aktif: { etiket: "Aktif", fg: "var(--kb-basari-yazi, #163300)", bg: "var(--kb-basari-zemin, #E2F6D5)" },
  giris: { etiket: "Girişi kapalı", fg: "#6B4E00", bg: "#FFF4CC" },
  tam: { etiket: "Donduruldu", fg: "#A11F26", bg: "#FBE6E7" },
  yok: { etiket: "Hesap yok", fg: "#454745", bg: "var(--kb-notr, #EDF0EA)" },
  isleniyor: { etiket: "İşleniyor", fg: "#6B4E00", bg: "#FFF4CC" },
  liste: { etiket: "Liste", fg: "var(--kb-ana, #163300)", bg: "var(--kb-yumusak, #E2F6D5)" },
} as const satisfies Record<string, DurumRozeti>;

export function hesapRozeti(h: Pick<PostaHesabi, "dondurma"> | null, bekliyor: boolean): DurumRozeti {
  if (!h) return ROZET.yok;
  if (bekliyor) return ROZET.isleniyor;
  return h.dondurma === "tam" ? ROZET.tam : h.dondurma === "giris" ? ROZET.giris : ROZET.aktif;
}

export type SatirTuru = "kisi" | "grup" | "liste" | "personel";

export interface HesapSatiri {
  /** seçim anahtarı: a:<adres> (hesap), p:<kişi> (hesabı olmayan personel), l:<adres> (liste) */
  anahtar: string;
  tur: SatirTuru;
  ad: string;
  rolAdi: string;
  adres: string;
  harf: string;
  durum: DurumRozeti;
  hesap: PostaHesabi | null;
  kisi: PostaKisi | null;
  liste: PostaListesi | null;
  bekliyor: boolean;
}

const yerelKisim = (adres: string) => adres.split("@")[0] ?? adres;

/**
 * Prototipin listesi: personel (hesabı olan ve olmayan, ada göre), sonra kimseye bağlı olmayan kişi hesapları,
 * ortak kutular ve dağıtım listeleri. Eski kaynaktan kalan (yönetilmeyen) kayıtlar listede yok.
 */
export function hesapSatirlari(d: Pick<PostaDurumu, "hesaplar" | "personel" | "listeler" | "komutlar">): HesapSatiri[] {
  const st = d.hesaplar.filter((h) => h.kaynak === "stalwart");
  const bekleyen = new Set(d.komutlar.filter((k) => (k.durum === "bekliyor" || k.durum === "calisiyor") && k.adres).map((k) => k.adres!.toLowerCase()));
  const sirala = <T extends { ad: string }>(l: T[]) => l.sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
  const kullanilan = new Set<string>();
  const personel: HesapSatiri[] = [];
  for (const p of d.personel) {
    const h = st.find((x) => x.tur === "kisi" && x.kullanici?.id === p.id && !kullanilan.has(x.adres)) ?? null;
    if (h) kullanilan.add(h.adres);
    const bek = !!h && bekleyen.has(h.adres);
    personel.push({
      anahtar: h ? `a:${h.adres}` : `p:${p.id}`, tur: h ? "kisi" : "personel", ad: p.ad, rolAdi: PERSONEL_ROLU[p.rol] ?? "Personel",
      adres: h?.adres ?? "Hesap yok", harf: ikiHarf(p.ad), durum: hesapRozeti(h, bek), hesap: h, kisi: p, liste: null, bekliyor: bek,
    });
  }
  const digerKisi: HesapSatiri[] = st.filter((h) => h.tur === "kisi" && !kullanilan.has(h.adres)).map((h) => {
    const ad = h.kullanici?.ad ?? h.gorunenAd ?? yerelKisim(h.adres);
    const bek = bekleyen.has(h.adres);
    return {
      anahtar: `a:${h.adres}`, tur: "kisi", ad,
      rolAdi: h.sistem ? "Sistem göndereni" : h.rol === "yonetici" ? "Sunucu yöneticisi" : h.kullanici ? "Kişi hesabı" : "Kimseye bağlı değil",
      adres: h.adres, harf: ikiHarf(ad), durum: hesapRozeti(h, bek), hesap: h, kisi: null, liste: null, bekliyor: bek,
    };
  });
  const gruplar: HesapSatiri[] = st.filter((h) => h.tur === "grup").map((h) => {
    const ad = h.gorunenAd ?? yerelKisim(h.adres);
    const bek = bekleyen.has(h.adres);
    return {
      anahtar: `a:${h.adres}`, tur: "grup", ad, rolAdi: "Ortak kutu", adres: h.adres, harf: ikiHarf(ad), durum: hesapRozeti(h, bek),
      hesap: h, kisi: null, liste: null, bekliyor: bek,
    };
  });
  const listeler: HesapSatiri[] = d.listeler.map((l) => {
    const ad = l.aciklama ?? yerelKisim(l.adres);
    const bek = bekleyen.has(l.adres);
    return {
      anahtar: `l:${l.adres}`, tur: "liste", ad, rolAdi: `Dağıtım listesi · ${l.alicilar.length.toLocaleString("tr-TR")} alıcı`, adres: l.adres,
      harf: ikiHarf(ad), durum: bek ? ROZET.isleniyor : ROZET.liste, hesap: null, kisi: null, liste: l, bekliyor: bek,
    };
  });
  return [...sirala(personel), ...sirala(digerKisi), ...sirala(gruplar), ...sirala(listeler)];
}

export function hesapSayaclari(s: readonly HesapSatiri[]): { aktif: number; dondurulmus: number; hesapsiz: number; kullanim: number } {
  const hesaplar = s.filter((x) => x.hesap && x.tur === "kisi").map((x) => x.hesap!);
  return {
    aktif: hesaplar.filter((h) => !h.dondurma).length,
    dondurulmus: hesaplar.filter((h) => !!h.dondurma).length,
    hesapsiz: s.filter((x) => x.tur === "personel").length,
    kullanim: s.filter((x) => x.hesap).reduce((t, x) => t + Math.max(0, x.hesap!.kullanimBayt ?? 0), 0),
  };
}

/* ── denetim kaydı ──────────────────────────────────────────────── */

/** Takvim günü farkı (bugün 0, dün 1); tarih yoksa null */
export function gunFarki(iso: string | null, simdi = new Date()): number | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const bas = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  return Math.round((bas(simdi) - bas(d)) / 86_400_000);
}

export interface GonderimSatiri {
  id: string;
  zaman: string | null;
  gun: number | null;
  kutu: string;
  kisi: string;
  alici: number;
  /** kurum dışı alıcı sayısı (eski kayıtlarda bilinmiyor: null) */
  disAlici: number | null;
  ek: number;
  boyut: number;
  reddedilen: number;
  yanit: boolean;
  ilet: boolean;
}

const sayi = (x: unknown): number => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? Math.round(x) : 0);

/** Web postasından gönderimler (posta_gonderim): yalnız sayılar — adres, konu ve metin kayıtta yok */
export function gonderimler(k: readonly KayitSatiri[], simdi = new Date()): GonderimSatiri[] {
  return k.filter((s) => s.eylem === "posta_gonderim").map((s) => {
    const a = s.ayrinti;
    return {
      id: s.id, zaman: s.zaman, gun: gunFarki(s.zaman, simdi), kutu: s.hedef.toLowerCase(), kisi: s.kisi,
      alici: sayi(a.alici), disAlici: typeof a.dis_alici === "number" ? sayi(a.dis_alici) : null, ek: sayi(a.ek), boyut: sayi(a.boyut),
      reddedilen: sayi(a.reddedilen), yanit: a.yanit === true, ilet: a.ilet === true,
    };
  }).sort((x, y) => (Date.parse(y.zaman ?? "") || 0) - (Date.parse(x.zaman ?? "") || 0));
}

export interface GonderimSuzgeci { q: string; kutu: string; aralik: "hepsi" | "bugun" | "iki"; dis: boolean; red: boolean }

export function gonderimSuz(l: readonly GonderimSatiri[], s: GonderimSuzgeci): GonderimSatiri[] {
  const q = s.q.trim().toLocaleLowerCase("tr");
  return l.filter((r) => (s.kutu === "hepsi" || r.kutu === s.kutu)
    && (s.aralik === "hepsi" || (r.gun !== null && (s.aralik === "bugun" ? r.gun === 0 : r.gun <= 1)))
    && (!s.dis || (r.disAlici ?? 0) > 0)
    && (!s.red || r.reddedilen > 0)
    && (!q || `${r.kisi} ${r.kutu}`.toLocaleLowerCase("tr").includes(q)));
}

export function gonderimOzeti(l: readonly GonderimSatiri[]): { bugun: number; hafta: number; dis: number; red: number } {
  return {
    bugun: l.filter((r) => r.gun === 0).length,
    hafta: l.filter((r) => r.gun !== null && r.gun < 7).length,
    dis: l.filter((r) => (r.disAlici ?? 0) > 0).length,
    red: l.reduce((t, r) => t + r.reddedilen, 0),
  };
}

export type IslemKategorisi = "erisim" | "hesap" | "yetki";

/** Prototipin süzgeci: Erişim (başkasının/ortak kutuyu açma), Yetki (sahip, sistem göndereni, sınır), Hesap (diğerleri) */
export function islemKategorisi(eylem: string): IslemKategorisi {
  if (/baskasinin|^posta_ortak_kutu$/.test(eylem)) return "erisim";
  if (/kutusu_ata|sistem_gonderen|kisitlama/.test(eylem)) return "yetki";
  return "hesap";
}

/** Nokta rengi: kırmızı (silme, boşaltma, dondurma), sarı (başkasının kutusu), panelin koyu rengi (diğerleri) */
export function islemRengi(eylem: string): string {
  if (/baskasinin/.test(eylem)) return "#DF8700";
  if (/sil|bosaltma|dondur|kaldir/.test(eylem) && !/takma_sil|yanit_sil|yonlendirme_sil|yakala_sil/.test(eylem)) return "#CB272F";
  return "var(--kb-ana, #163300)";
}

/** Yönetim işlemleri: gönderim kayıtları dışındaki posta_ kayıtları (yeniden eskiye) */
export function yonetimIslemleri(k: readonly KayitSatiri[]): KayitSatiri[] {
  return k.filter((s) => s.eylem !== "posta_gonderim")
    .slice().sort((x, y) => (Date.parse(y.zaman ?? "") || 0) - (Date.parse(x.zaman ?? "") || 0));
}
