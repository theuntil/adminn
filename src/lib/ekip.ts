/* ══════════════════════════════════════════════════════════════
   EKİP, ROLLER VE İZİNLER (yama 315) — sunucu yanıtlarını okuma ve
   ekran kararları (saf; test-ekip.ts sınıyor)

   Uçlar: admin_ekip · admin_roller · admin_davetler ·
          admin_kullanici_rolleri_yaz · admin_rol_kaydet · admin_rol_sil ·
          admin_davet_olustur · admin_davet_kurumsal · admin_davet_yeniden ·
          admin_davet_iptal · admin_set_active
   ══════════════════════════════════════════════════════════════ */
import type { Kapsam } from "./yetki";

export type IkiAdim = "zorunlu" | "kayitliysa" | "serbest";

export interface RolKisa { kod: string; ad: string }

export interface EkipUyesi {
  id: string;
  ad: string;
  kullaniciAdi: string;
  eposta: string;
  roller: RolKisa[];
  aktif: boolean;
  sonGorulme: string | null;
  katilim: string | null;
  mfa: boolean;
  ben: boolean;
  kurucu: boolean;
  sahip: boolean;
  yonetilebilir: boolean;
  avatarKey: string | null;
  avatarUrl: string | null;
}

export interface IzinTanimi {
  kod: string; grup: string; ad: string; aciklama: string; kapsamli: boolean; yalnizSahip: boolean;
}

export interface RolTanimi {
  kod: string; ad: string; aciklama: string; sistem: boolean; ikiAdim: IkiAdim; sira: number;
  izinler: Record<string, Kapsam>; kisi: number; bekleyenDavet: number; atanabilir: boolean; duzenlenebilir: boolean;
}

export interface RollerOzeti {
  roller: RolTanimi[];
  izinler: IzinTanimi[];
  sahipSayisi: number;
  ikiAdimGenel: boolean;
  rolYonetebilir: boolean;
  benSahip: boolean;
}

export interface Davet {
  id: string; eposta: string; rolKodu: string | null; rolAdi: string; durum: string;
  sonGecerlilik: string | null; gonderimSayisi: number; davetEden: string;
  posta: { durum: string; hata: string | null } | null;
}

const metin = (x: unknown): string => (typeof x === "string" ? x : "");
const sayi = (x: unknown): number => (typeof x === "number" && Number.isFinite(x) ? x : Number(x) || 0);
const nesne = (x: unknown): Record<string, unknown> => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const dizi = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);

function rolKisaOku(x: unknown): RolKisa | null {
  const o = nesne(x);
  return metin(o.kod) ? { kod: metin(o.kod), ad: metin(o.ad) || metin(o.kod) } : null;
}

export function ekipOku(x: unknown): EkipUyesi[] {
  return dizi(x).map((r) => {
    const o = nesne(r);
    return {
      id: metin(o.id), ad: metin(o.ad) || metin(o.kullanici_adi) || "İsimsiz", kullaniciAdi: metin(o.kullanici_adi),
      eposta: metin(o.eposta), roller: dizi(o.roller).map(rolKisaOku).filter((y): y is RolKisa => y !== null),
      aktif: o.aktif !== false, sonGorulme: metin(o.son_gorulme) || null, katilim: metin(o.katilim) || null,
      mfa: o.mfa === true, ben: o.ben === true, kurucu: o.kurucu === true, sahip: o.sahip === true,
      yonetilebilir: o.yonetilebilir === true, avatarKey: metin(o.avatar_key) || null, avatarUrl: metin(o.avatar_url) || null,
    };
  }).filter((u) => u.id);
}

const IKI_ADIM: readonly IkiAdim[] = ["zorunlu", "kayitliysa", "serbest"];

export function rollerOku(x: unknown): RollerOzeti {
  const o = nesne(x);
  const izinler = dizi(o.izinler).map((r) => {
    const i = nesne(r);
    return { kod: metin(i.kod), grup: metin(i.grup) || "Diğer", ad: metin(i.ad) || metin(i.kod), aciklama: metin(i.aciklama),
             kapsamli: i.kapsamli === true, yalnizSahip: i.yalniz_sahip === true };
  }).filter((i) => i.kod);
  const roller = dizi(o.roller).map((r) => {
    const g = nesne(r);
    const iz: Record<string, Kapsam> = {};
    for (const [k, v] of Object.entries(nesne(g.izinler))) if (v === "hepsi" || v === "kendi") iz[k] = v;
    const ia = metin(g.iki_adim) as IkiAdim;
    return {
      kod: metin(g.kod), ad: metin(g.ad) || metin(g.kod), aciklama: metin(g.aciklama), sistem: g.sistem === true,
      ikiAdim: IKI_ADIM.includes(ia) ? ia : "serbest", sira: sayi(g.sira), izinler: iz, kisi: sayi(g.kisi),
      bekleyenDavet: sayi(g.bekleyen_davet), atanabilir: g.atanabilir === true, duzenlenebilir: g.duzenlenebilir === true,
    };
  }).filter((r) => r.kod);
  return { roller, izinler, sahipSayisi: sayi(o.sahip_sayisi), ikiAdimGenel: o.iki_adim_genel === true,
           rolYonetebilir: o.rol_yonetebilir === true, benSahip: o.ben_sahip === true };
}

export function davetlerOku(x: unknown): Davet[] {
  return dizi(x).map((r) => {
    const o = nesne(r);
    const m = o.mail ? nesne(o.mail) : null;
    return {
      id: metin(o.id), eposta: metin(o.eposta), rolKodu: metin(o.rol_kodu) || null, rolAdi: metin(o.rol_adi) || "Ekip üyesi",
      durum: metin(o.durum), sonGecerlilik: metin(o.son_gecerlilik) || null, gonderimSayisi: sayi(o.gonderim_sayisi),
      davetEden: metin(o.davet_eden), posta: m ? { durum: metin(m.durum), hata: metin(m.hata) || null } : null,
    };
  }).filter((d) => d.id);
}

/** İzinler grup grup (katalog sırasıyla) */
export function izinGruplari(izinler: readonly IzinTanimi[]): { grup: string; izinler: IzinTanimi[] }[] {
  const out: { grup: string; izinler: IzinTanimi[] }[] = [];
  for (const i of izinler) {
    let g = out.find((x) => x.grup === i.grup);
    if (!g) out.push((g = { grup: i.grup, izinler: [] }));
    g.izinler.push(i);
  }
  return out;
}

/** Bir izni aç (kapsamla) ya da kapat (null) — yeni nesne */
export function izinDegis(izinler: Readonly<Record<string, Kapsam>>, kod: string, kapsam: Kapsam | null): Record<string, Kapsam> {
  const out = { ...izinler };
  if (kapsam) out[kod] = kapsam;
  else delete out[kod];
  return out;
}

export function izinlerEsit(a: Readonly<Record<string, Kapsam>>, b: Readonly<Record<string, Kapsam>>): boolean {
  const ka = Object.keys(a).sort(), kb = Object.keys(b).sort();
  return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k] === b[k]);
}

/** Kişinin rol kümesi değişti mi */
export function rolKumesiDegisti(once: readonly string[], sonra: readonly string[]): boolean {
  const a = [...new Set(once)].sort(), b = [...new Set(sonra)].sort();
  return a.length !== b.length || a.some((x, i) => x !== b[i]);
}

/** Ekranın uyarıları (PDF 6.5.4): tek sahip; sahip ve yönetici iki adımı zorunlu değil */
export function guvenlikUyarilari(o: Pick<RollerOzeti, "roller" | "sahipSayisi" | "ikiAdimGenel">): { kod: string; metin: string; rol?: string }[] {
  const out: { kod: string; metin: string; rol?: string }[] = [];
  if (o.sahipSayisi < 2) {
    out.push({ kod: "tek_sahip", metin: o.sahipSayisi === 0
      ? "Sitenin sahibi yok. Ekip ekranından birine Sahip rolünü ver (yalnız sahip verebilir; kurulumun kurucusu sahiptir)."
      : "Tek sahip var; en az iki sahip önerilir." });
  }
  if (!o.ikiAdimGenel) {
    for (const r of o.roller) {
      if ((r.kod === "sahip" || r.kod === "yonetici") && r.ikiAdim !== "zorunlu") {
        out.push({ kod: "iki_adim", rol: r.kod,
          metin: `${r.ad} rolünde iki adımlı doğrulama zorunlu değil.` });
      }
    }
  }
  return out;
}

/** Yeni rolün kodu (adından): küçük harf, rakam, alt çizgi; 2–30 */
export function rolKoduOner(ad: string): string {
  const TR: Record<string, string> = { ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u" };
  const k = ad.trim().toLocaleLowerCase("tr").replace(/[çğıİöşü]/g, (c) => TR[c] ?? c)
    .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").replace(/^[0-9_]+/, "").slice(0, 30);
  return k.length >= 2 ? k : "";
}

export const IKI_ADIM_ADI: Readonly<Record<IkiAdim, string>> = {
  zorunlu: "Zorunlu",
  kayitliysa: "İsteğe bağlı",
  serbest: "İsteğe bağlı",
};

/**
 * 33: rol ekranındaki seçenekler. Kuran kişide ikinci adım her rolde istenir (veritabanı kb_rol_kapisi), bu yüzden
 * "kayitliysa" ile "serbest" aynı davranır; ekranda tek seçenek ("İsteğe bağlı") olarak görünür.
 */
export const IKI_ADIM_SECENEK: readonly IkiAdim[] = ["zorunlu", "serbest"];
export const ikiAdimGorunen = (x: IkiAdim): IkiAdim => (x === "zorunlu" ? "zorunlu" : "serbest");

/** Eski ekranların rol adlarından rol kodu (davet uçları) */
export function rolKoduCoz(x: string): string {
  const ESKI: Record<string, string> = {
    "Admin": "yonetici", "Yönetici": "yonetici", "Süper admin": "sahip", "Sahip": "sahip", "Editör": "editor",
    "Yazar": "yazar", "Reklam hesabı": "reklam", "Reklam yöneticisi": "reklam", "Moderatör": "moderator", "Analist": "analist",
    admin: "yonetici", author: "yazar",
  };
  if (ESKI[x]) return ESKI[x];
  return /^[a-z][a-z0-9_]{1,29}$/.test(x) ? x : "yazar";
}
