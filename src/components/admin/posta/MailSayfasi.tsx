"use client";
/**
 * Mail sayfası (yama 306 · 317i · 317j/30t) — prototipin (AdminMail.dc.html) tasarımı birebir; tek kaynak kendi
 * posta sunucumuz (Stalwart). Kabuk "AdminMail" adıyla açar. Görünüm prototipten ÜRETİLİR
 * (src/prototip/sablon/AdminMail, dc2tsx.py — elle düzenlenmez); bu bileşen ekran verisini kurar (tipli).
 *
 *   Posta kutusu        herkes: kendi kutusu, üyesi olduğu ortak kutular; yönetici başkasının kişisel kutusunu
 *                       doğrudan, salt okunur açar — gerekçe ve uyarı yok, sahibine bildirim gitmez (60; useWebPosta)
 *   Personel hesapları  posta.yonet: hesap aç, parola, adres, kota, görünen ad, dondur/çöz, sil, sahip, takma ad,
 *                       yönlendirme, otomatik yanıt, tümünü yakala, ortak kutu ve üyeleri, dağıtım listesi, davet
 *                       (useMailYonetimi; değişiklikler botun komut kuyruğundan)
 *   Denetim kaydı       posta.yonet: web postası gönderimleri (yalnız sayılar) ve yönetim işlemleri; CSV
 *
 * Yol: /mail · /mail/kutu:<adres> · /mail/hesaplar · /mail/hesap:<adres> · /mail/kayit — ilk açılışta (ve kabuk
 * yolu değiştirince) okunur. Sekme değişince yol değişmez: kabuk sayfayı yeniden kurmasın, açık kutu kaybolmasın.
 *
 * 30u: posta sunucusu bağlı değilken boş sayfa yerine KURULUM görünümü: yönetici sunucuyu burada bağlar
 * (Ayarlar › E-posta'daki bağlantı kartının aynısı); personel kutusunun ne zaman açılacağını görür.
 */
import React from "react";

import AdminMailSablon from "@/prototip/sablon/AdminMail";
import { eylemAdi } from "@/lib/kayitlar";
import { csvIndir, parolaSifrele } from "@/lib/posta-istemci";
import { ekHatasi, iletiBelgesi, postaZamani, type Ek, type IletiOzeti, type Klasor } from "@/lib/posta-kutu";
import {
  araclar, cokluAlici, gonderimler, gonderimOzeti, gonderimSuz, hesapSatirlari, hesapSayaclari, islemKategorisi, islemRengi,
  klasorGezintisi, iletiSatiri, renkAnahtari, yonetimIslemleri,
  type Arac, type GonderimSatiri, type HesapSatiri, type IslemKategorisi,
} from "@/lib/posta-gorunum";
import { parolaDenetle, parolaUret, yerelAdDenetle } from "@/lib/posta-sifre";
import {
  adresListesiCoz, baglantiOzeti, boyutMetni, durumOku, epostaGecerli, baskasininKutusu, kotaMetni, kutularimOku, varsayilanKotaMb, yerelOner,
  type KayitSatiri, type KutuBilgisi, type PostaAyrinti, type PostaDurumu, type PostaHesabi, type PostaKisi, type PostaListesi,
} from "@/lib/posta-yonetim";
import DavetAkisi from "@/components/admin/ekip/DavetAkisi";
import { geciciMi, satirEylemleri, secimDegistir, topluEylemleri, type Kisi, type SatirEylemTuru, type TopluEylemTuru } from "@/lib/posta-liste";
import { YILDIZLI } from "@/lib/posta-gorunum";
import TopluCubuk, { type TopluEylemi } from "./TopluCubuk";
import AltBildirim, { KlasorIskeleti, ListeIskeleti, OkumaIskeleti } from "./AltBildirim";
import ListeBileseni, { type ListeSatiri } from "./PostaListesi";
import YazmaPenceresi from "./YazmaPenceresi";
import { EpostaBaglanti } from "./EpostaAyarlari";
import { dugme, hata, kart, onayla, postaYoneticisi, R, useSabitPostaApi, type PostaApi } from "./ortak";
import { useMailYonetimi, type MailYonetimi } from "./useMailYonetimi";
import { useWebPosta, type GorselDurumu, type Okunan, type WebPosta } from "./useWebPosta";
import { KutuAyarlari, KutuSecici, type KutuSecenegi } from "./KutuSecici";
import { ErisimPenceresi, KutuSilPenceresi } from "./KutuErisimleri";
import { komut } from "@/lib/posta-istemci";
import { gorselAdresi } from "@/lib/kisi";
import type { OzetKarti } from "@/components/admin/ortak/OzetKartlari";

/* ── kabuğun pencere (modal) ve simge arabirimi ─────────────────────── */

interface ModalAlani {
  key: string; label: string; type?: "text" | "email" | "password" | "area" | "select" | "seg" | "checks";
  value?: string | string[]; placeholder?: string; options?: string[]; required?: boolean;
}
type ModalSonucu = { errors: Partial<Record<string, string>> } | undefined;
interface ModalAyari {
  title: string; body?: string; icon?: string; tone?: "neutral" | "danger"; confirm?: string; fields?: ModalAlani[];
  onConfirm?: (v: Record<string, unknown>) => ModalSonucu;
}
interface MailApi extends PostaApi { modal: (c: ModalAyari) => void }

function useSabitMailApi(x: unknown): MailApi | null {
  const temel = useSabitPostaApi(x);
  const ref = React.useRef<unknown>(x);
  ref.current = x;
  return React.useMemo<MailApi | null>(() => {
    if (!temel) return null;
    return {
      ...temel,
      modal: (c: ModalAyari) => {
        const m = (ref.current as { modal?: unknown } | null)?.modal;
        if (typeof m === "function") (m as (c: ModalAyari) => void)(c);
      },
    };
  }, [temel]);
}

/* 55: özet kartlarının simgeleri (24×24, stroke) */
const IKON_OZET = {
  posta: "M4 6h16v12H4zM4 7l8 6 8-6",
  kar: "M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17",
  kisiYok: "M15 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM17 8l4 4M21 8l-4 4",
  disk: "M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  gonder: "M22 2L11 13M22 2l-7 20-4-9-9-4z",
  takvim: "M4 5h16v15H4zM4 10h16M9 3v4M15 3v4",
  dunya: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z",
  engel: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8",
} as const;

/** CDN kökü (görsel adresleri; panel yapılandırmasından) */
const cdnKoku = (): string => (typeof window !== "undefined" ? (window.__KB_CONFIG?.cdnBase ?? "") : "");

const nesne = (x: unknown): Record<string, unknown> => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const deger = (v: Record<string, unknown>, k: string): string => (typeof v[k] === "string" ? (v[k] as string) : "");
const secimler = (v: Record<string, unknown>, k: string): string[] => (Array.isArray(v[k]) ? (v[k] as unknown[]).filter((x): x is string => typeof x === "string") : []);

/* simgeler (prototipin yolları; kabukta olmayanlar burada) */
const IC = {
  edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4", eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  key: "M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0 1 15 7z", trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  plus: "M12 5v14M5 12h14", at: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21a8 8 0 0 1 16 0", users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.1a4 4 0 0 1 0 7.8M22 21a7 7 0 0 0-5-6.7",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6", send: "M4 12l16-8-6 16-2-7z",
  clock: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", mail: "M3 6h18v12H3zM3 7l9 6 9-6", out: "M7 17L17 7M9 7h8v8",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18", check: "M5 12l5 5L20 7",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3", unlock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 7.5-2", device: "M7 3h10v18H7zM11 18h2",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  refresh: "M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7", shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  filter: "M4 5h16l-6 8v6l-4-2v-4z", folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  folderPlus: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 10v6M9 13h6",
  swap: "M7 7h13l-4-4M17 17H4l4 4", undo: "M9 14l-4-4 4-4M5 10h9a5 5 0 0 1 0 10h-3", replyAll: "M7 8l-5 4 5 4M12 8l-5 4 5 4M7 12h9a5 5 0 0 1 5 5v1",
  unread: "M3 6h18v12H3zM3 7l9 6 9-6", inbox: "M4 13h4l2 3h4l2-3h4M4 13l2-8h12l2 8v6H4z", star: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z",
  archive: "M4 7h16v3H4zM5 10v9h14v-9M10 14h4", flag: "M5 21V4h11l-1.5 4L16 12H5",
};

/* ── 61: toplu seçim ───────────────────────────────────────────────── */

/** kume: kutu|klasör|arama (değişince seçim düşer) · hepsi: klasördeki tümü · son: Shift aralığının başı */
interface Isaret { kume: string; idler: ReadonlySet<string>; hepsi: boolean; son: string | null }
const ISARET0: Isaret = { kume: "", idler: new Set<string>(), hepsi: false, son: null };
const TOPLU_AD: Record<TopluEylemTuru, string> = { okundu: "Okundu", okunmadi: "Okunmadı", arsiv: "Arşivle", cop: "Sil", gelen: "Gelen kutusuna al", kalici: "Kalıcı sil" };
const TOPLU_SORU: Record<Exclude<TopluEylemTuru, "kalici">, [string, string]> = {
  okundu: ["okundu olarak işaretlensin mi?", "Okundu yap"], okunmadi: ["okunmadı olarak işaretlensin mi?", "Okunmadı yap"],
  arsiv: ["arşivlensin mi?", "Arşivle"], cop: ["çöp kutusuna taşınsın mı?", "Çöpe taşı"], gelen: ["gelen kutusuna alınsın mı?", "Gelen kutusuna al"],
};

/* ── yol ve durum ────────────────────────────────────────────────── */

type Sekme = "box" | "accounts" | "audit";
interface Yol { sekme: Sekme; hesap: string | null; kutu: string | null; ileti: string | null }

/** 61: "kutu:<adres>:<ileti>" — yeni e-posta bildiriminden gelen (ileti kimliği JMAP; adreste ":" olmaz) */
export function yolOku(rid: string | null | undefined): Yol {
  const r = (rid ?? "").trim();
  if (r === "hesaplar") return { sekme: "accounts", hesap: null, kutu: null, ileti: null };
  if (r === "kayit") return { sekme: "audit", hesap: null, kutu: null, ileti: null };
  if (r.startsWith("hesap:")) { const a = r.slice(6).toLowerCase(); return { sekme: "accounts", hesap: a ? `a:${a}` : null, kutu: null, ileti: null }; }
  if (r.startsWith("kutu:")) {
    const [a = "", i = ""] = r.slice(5).split(":");
    return { sekme: "box", hesap: null, kutu: a.toLowerCase() || null, ileti: /^[A-Za-z0-9_-]{1,64}$/.test(i) ? i : null };
  }
  return { sekme: "box", hesap: null, kutu: null, ileti: null };
}

interface Denetim {
  tab: "traffic" | "admin"; q: string; kutu: string; aralik: "hepsi" | "bugun" | "iki"; dis: boolean; red: boolean; sec: string | null;
  aq: string; kat: "hepsi" | IslemKategorisi;
}
const DENETIM0: Denetim = { tab: "traffic", q: "", kutu: "hepsi", aralik: "hepsi", dis: false, red: false, sec: null, aq: "", kat: "hepsi" };


type Olay = React.SyntheticEvent<HTMLElement>;
type Degisim = React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;

const RENK = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", gri: "#454745", zemin: "var(--kb-notr, #EDF0EA)", sec: "var(--kb-yumusak, #E2F6D5)", kirmizi: "#A11F26", kirmiziZ: "#FBE6E7" };

/** Panoya kopyala (başarılı mı) */
async function kopyala(metin: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(metin);
    return true;
  } catch {
    return false;
  }
}

/* ── ileti gövdesi (sandbox'lı iframe; betik yok, ayrı köken, sıkı CSP) ── */

function IletiGovdesi({ d, gorsel, gorselAc, gizlilik }: {
  d: Okunan | undefined; gorsel: GorselDurumu | undefined; gorselAc: () => void;
  /** 68: kutu ayarı "Mail gizliliği" — açıksa uzak görseller gizli (tek tıkla gösterilir), kapalıysa (öntanım) kendiliğinden yüklenir */
  gizlilik: boolean;
}) {
  const uzakVar = !!d && !("hata" in d) && !!d.html && d.uzakGorsel;
  const gorselAcRef = React.useRef(gorselAc);
  gorselAcRef.current = gorselAc;
  React.useEffect(() => {
    if (uzakVar && !gizlilik && !gorsel) gorselAcRef.current();
  }, [uzakVar, gizlilik, gorsel]);
  if (!d) return <OkumaIskeleti />;
  if ("hata" in d) return <>{d.hata}</>;
  if (!d.html) return <>{d.metin.trim() ? d.metin : "(Bu postada metin yok.)"}</>;
  /* 39: görseller bot üzerinden gelir (gönderen okuyanın IP'sini görmez); gelmeyenler boş kalır */
  const serit = !d.uzakGorsel ? null
    : !gorsel ? (gizlilik ? { metin: "Mail gizliliği açık: uzak görseller yüklenmedi.", dugme: "Görselleri göster" } : { metin: "Görseller getiriliyor…", dugme: null })
      : gorsel.tur === "yukleniyor" ? { metin: "Görseller getiriliyor…", dugme: null }
        : gorsel.tur === "hata" ? { metin: `Görseller getirilemedi: ${gorsel.metin}`, dugme: "Yeniden dene" }
          : gorsel.eksik > 0 ? { metin: `${gorsel.eksik} görsel getirilemedi (adres yanıt vermedi, görsel değil ya da 2 MB'tan büyük).`, dugme: null }
            : null;
  return (
    <div style={{ whiteSpace: "normal", display: "flex", flexDirection: "column", gap: 10 }}>
      {serit ? (
        <div role="status" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", padding: "10px 14px", borderRadius: 14, background: "#FFF4CC", color: "#4A3600", fontSize: 14, lineHeight: 1.45 }}>
          <span style={{ flex: 1, minWidth: 200 }}>{serit.metin}</span>
          {serit.dugme ? <button type="button" onClick={gorselAc} style={{ height: 34, padding: "0 14px", borderRadius: 999, border: "none", background: RENK.koyu, color: "#fff", fontWeight: 600, cursor: "pointer" }}>{serit.dugme}</button> : null}
        </div>
      ) : null}
      <iframe title="İleti içeriği" sandbox="allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" srcDoc={iletiBelgesi(d.html, gorsel?.tur === "hazir" ? gorsel.harita : null)}
        style={{ width: "100%", height: "clamp(320px, 55vh, 760px)", border: "1px solid #F0F1EE", borderRadius: 14, background: "#fff" }} />
    </div>
  );
}

/* ── sayfa ───────────────────────────────────────────────────────── */

export default function MailSayfasi(props: { view?: string; rid?: string | null; db?: unknown; api?: unknown }) {
  const api = useSabitMailApi(props.api);
  if (!api) return null;
  return <MailIcerik api={api} hamApi={props.api} db={props.db} rid={props.rid ?? null} />;
}

function MailIcerik({ api, hamApi, db, rid }: { api: MailApi; hamApi: unknown; db: unknown; rid: string | null }) {
  const dbo = nesne(db);
  const kutular = React.useMemo(() => kutularimOku(dbo.postaKutularim), [dbo.postaKutularim]);
  const durum = React.useMemo(() => durumOku(dbo.postaDurum), [dbo.postaDurum]);
  const yonetici = postaYoneticisi(api);
  const benAd = (() => { const a = (api.ben() as { ad?: unknown } | null)?.ad; return typeof a === "string" ? a : ""; })();
  const kabukIkon = nesne(nesne(hamApi).icons);
  const I = (ad: string, yedek: string): string => (typeof kabukIkon[ad] === "string" ? (kabukIkon[ad] as string) : yedek);

  const [ilk] = React.useState(() => yolOku(rid));
  const [sekme, setSekme] = React.useState<Sekme>(ilk.sekme);
  const [hesapSec, setHesapSec] = React.useState<string | null>(ilk.hesap);
  const [au, setAu] = React.useState<Denetim>(DENETIM0);
  const [dar, setDar] = React.useState(false);
  const [davet, setDavet] = React.useState(false);
  const [kutuAyar, setKutuAyar] = React.useState(false);
  /* 61: kutuya bağlı kişiler ve kutuyu sil pencereleri (tipli bileşen) */
  const [erisim, setErisim] = React.useState<string | null>(null);
  const [kutuSil, setKutuSil] = React.useState<{ adres: string; ortak: boolean } | null>(null);
  /* 61: kutu seçicideki okunmamış sayıları (bot taraması; sayfa görünürken 30 sn'de bir) */
  const [okunmamis, setOkunmamis] = React.useState<Record<string, number>>({});
  /* 61: toplu seçim (kutu, klasör ya da arama değişince kendiliğinden düşer: Isaret.kume) */
  const [isaret, setIsaret] = React.useState<Isaret>(ISARET0);
  const topluTus = React.useRef<TopluTus | null>(null);
  React.useEffect(() => {
    let iptal = false;
    const al = async () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      const sb = api.sb();
      if (!sb) return;
      const { data, error } = await sb.rpc("posta_kutularim");
      if (iptal || error) return;
      const k = kutularimOku(data);
      setOkunmamis(Object.fromEntries(k.kutular.filter((x) => x.okunmamis !== null).map((x) => [x.adres, x.okunmamis as number])));
    };
    const z = setInterval(() => void al(), 30_000);
    const gor = () => { if (document.visibilityState === "visible") void al(); };
    document.addEventListener("visibilitychange", gor);
    return () => { iptal = true; clearInterval(z); document.removeEventListener("visibilitychange", gor); };
  }, [api]);

  const wp = useWebPosta({ api, kutular, yonetici, benAd, istenen: ilk.kutu, istenenIleti: ilk.ileti });
  const yn = useMailYonetimi({ api, yonetici });

  /* kabuk yolu değiştirirse (geri/ileri): sekme ve seçim */
  const sonYol = React.useRef(rid);
  const kutuSecRef = React.useRef(wp.kutuSec);
  kutuSecRef.current = wp.kutuSec;
  React.useEffect(() => {
    if (sonYol.current === rid) return;
    sonYol.current = rid;
    const y = yolOku(rid);
    setSekme(y.sekme);
    setHesapSec(y.hesap);
    setAu((x) => ({ ...x, sec: null }));
    if (y.kutu) kutuSecRef.current(y.kutu, y.ileti);
  }, [rid]);

  /* dar ekran (≤900 px): liste ve okuma ayrı */
  React.useEffect(() => {
    const m = window.matchMedia("(max-width: 900px)");
    const f = () => setDar(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);

  /* denetim kaydı: Denetim sekmesine her girişte tazelenir; hesap ayrıntısında (son postalar) yoksa bir kez okunur */
  const kayitIstendi = React.useRef(false);
  const { kayitYukle } = yn;
  React.useEffect(() => {
    if (!yonetici || sekme !== "audit") return;
    kayitIstendi.current = true;
    void kayitYukle();
  }, [yonetici, sekme, kayitYukle]);
  React.useEffect(() => {
    if (!yonetici || kayitIstendi.current || sekme !== "accounts" || !hesapSec) return;
    kayitIstendi.current = true;
    void kayitYukle();
  }, [yonetici, sekme, hesapSec, kayitYukle]);

  /* hesap ayrıntısı: ayrıntı ve (okunmamışsa) kurallar */
  const { ayrintiAc } = yn;
  React.useEffect(() => {
    if (yonetici && sekme === "accounts" && hesapSec?.startsWith("a:")) void ayrintiAc(hesapSec.slice(2));
  }, [yonetici, sekme, hesapSec, ayrintiAc]);

  /*
   * 30y — klavye kısayolları (posta kutusunda, yazı alanı ve pencere dışında): c yeni · / ara · j/k sonraki/önceki ·
   * e arşivle · # (ya da Delete) sil · s yıldız · r yanıtla · a hepsini yanıtla · f ilet · Esc listeye dön · ? liste
   */
  const kisayol = React.useRef({ wp, sekme, yonetici, acik: false });
  kisayol.current = { wp, sekme, yonetici, acik: davet || !!erisim || !!kutuSil };
  React.useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      const k = kisayol.current;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable=''], [contenteditable='true'], [role=dialog], .ml-compose")) return;
      if (k.acik || k.wp.yazma || (k.yonetici && k.sekme !== "box") || document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      const w = k.wp;
      const liste = w.liste.filter((m) => !geciciMi(m.id));
      const i = liste.findIndex((m) => m.id === w.secili);
      const sec = i >= 0 ? liste[i]! : null;
      const ac = (m: IletiOzeti | undefined) => { if (!m) return; if (w.rolu(m) === "drafts" && !w.saltOkunur) void w.taslakAc(m); else void w.iletiAc(m); };
      const eylem: Record<string, () => void> = {
        c: () => w.yeniPosta(),
        "/": () => document.getElementById("ml-ara")?.focus(),
        j: () => ac(liste[i < 0 ? 0 : Math.min(liste.length - 1, i + 1)]),
        k: () => ac(liste[i < 0 ? 0 : Math.max(0, i - 1)]),
        e: () => { if (sec) { const r = w.rolu(sec); if (r === "archive") w.tasi(sec, { rol: "inbox" }, "Gelen kutusuna alındı"); else if (r !== "drafts") w.tasi(sec, { rol: "archive" }, "Arşivlendi"); } },
        "#": () => { if (sec) { const r = w.rolu(sec); if (r === "trash" || r === "junk") w.kaliciSil(sec); else w.tasi(sec, { rol: "trash" }, "Çöp kutusuna taşındı"); } },
        s: () => { if (sec) w.yildiz(sec); },
        r: () => { if (sec && !w.saltOkunur) w.yanitla(sec, false); },
        a: () => { if (sec && !w.saltOkunur) w.yanitla(sec, true); },
        f: () => { if (sec && !w.saltOkunur) w.ilet(sec); },
        Escape: () => { if (sec) w.secimKaldir(); },
        "?": () => api.modal({ title: "Klavye kısayolları", icon: IC.list, tone: "neutral", confirm: "Tamam",
          body: "c yeni posta · / ara · j / k sonraki, önceki · e arşivle · # sil · s yıldız · r yanıtla · a hepsini yanıtla · f ilet · x seç (Shift ile tıklayınca aralık) · Esc listeye dön, seçimi kaldır",
          onConfirm: () => undefined }),
      };
      /* 61: seçim varken e, # ve Esc seçime uygulanır; x açık postayı seçer */
      const t61 = topluTus.current;
      if (t61?.var) {
        eylem.e = t61.arsiv;
        eylem["#"] = t61.sil;
        eylem.Escape = t61.temizle;
      }
      if (sec && t61) eylem.x = () => t61.isaretle(sec.id);
      const f = eylem[e.key === "Delete" ? "#" : e.key];
      if (!f) return;
      e.preventDefault();
      f();
    };
    window.addEventListener("keydown", tus);
    return () => window.removeEventListener("keydown", tus);
  }, [api]);

  /* alıcı önerileri (yazma): kurumun kutuları, sunucudaki hesaplar ve açık listedeki kişiler */
  const rehber = React.useMemo<Kisi[]>(() => [
    ...kutular.kutular.map((k) => ({ ad: k.gorunenAd, adres: k.adres })),
    ...durum.hesaplar.map((h) => ({ ad: h.gorunenAd, adres: h.adres })),
    ...durum.listeler.map((l) => ({ ad: null, adres: l.adres })),
    ...wp.liste.flatMap((m) => [...(m.kimden ? [m.kimden] : []), ...m.kime, ...m.cc]),
  ], [kutular, durum, wp.liste]);

  /* sunucu bağlı değil: yönetici için kurulum, personel için bilgi (prototipin boş sayfası yerine) */
  topluTus.current = null;
  const bag = baglantiOzeti(durum.baglanti).durum;
  if (yonetici ? bag === "yok" || bag === "eksik" : !kutular.hazir) {
    return <MailKurulumu yonetici={yonetici} db={db} hamApi={hamApi} api={api} dar={dar} />;
  }

  const v = gorunum({ api, hamApi, I, kutular, durum, yonetici, benAd, wp, yn, sekme, setSekme, hesapSec, setHesapSec, au, setAu, dar,
    davet, setDavet, rehber, kutuAyar, setKutuAyar, setErisim, setKutuSil, okunmamis, isaret, setIsaret, topluTus });
  return (
    <>
      <AdminMailSablon v={v} />
      {erisim ? (
        <ErisimPenceresi api={api} adres={erisim} personel={durum.personel} kapat={() => setErisim(null)}
          degisti={() => { void yn.ayrintiYukle(erisim); yenileDurum(api); }} />
      ) : null}
      {kutuSil ? (
        <KutuSilPenceresi adres={kutuSil.adres} ortak={kutuSil.ortak} kapat={() => setKutuSil(null)}
          sil={async () => {
            /* 68: sonuç pencerenin ikinci adımında (bildirim yok) */
            const sb = api.sb();
            if (!sb) return { durum: "hata", ileti: "Oturum yok; sayfayı yenileyip yeniden dene." };
            try {
              const r = await komut(sb, { tur: kutuSil.ortak ? "grup_sil" : "sil", adres: kutuSil.adres, onay: kutuSil.adres });
              if (!r.bekliyor && !r.ok) return { durum: "hata", ileti: r.ileti };
              setHesapSec(null);
              yenileDurum(api);
              return { durum: r.bekliyor ? "sirada" : "silindi" };
            } catch (e) {
              return { durum: "hata", ileti: hata(e) };
            }
          }} />
      ) : null}
    </>
  );
}

/** Kabuğun posta verisi (kutular, hesaplar) tazelensin */
function yenileDurum(api: MailApi): void {
  (api as unknown as { yenile?: () => unknown }).yenile?.();
}

/* ── kurulum görünümü (sunucu bağlı değilken) ───────────────────── */

function MailKurulumu({ yonetici, db, hamApi, api, dar }: { yonetici: boolean; db: unknown; hamApi: unknown; api: MailApi; dar: boolean }) {
  const adim = (n: number, baslik: string, metin: string) => (
    <li key={n} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
      <span aria-hidden style={{ width: 28, height: 28, borderRadius: 999, background: RENK.acik, color: RENK.koyu, display: "grid", placeItems: "center",
                                 fontWeight: 700, fontSize: 14, flex: "none" }}>{n}</span>
      <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>{baslik}</span>
        <span style={{ fontSize: 14, color: R.gri, lineHeight: 1.5 }}>{metin}</span>
      </span>
    </li>
  );
  return (
    <div style={{ minHeight: "100%", background: "#fff", padding: dar ? "16px 16px 72px" : "28px 32px 80px", boxSizing: "border-box" }}>
      <div style={{ maxWidth: 920, margin: "0 auto", display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button type="button" aria-label="Panele dön" onClick={() => api.go("dashboard")}
            style={{ width: 44, height: 44, borderRadius: 999, border: "none", background: RENK.zemin, color: RENK.koyu, cursor: "pointer", display: "grid", placeItems: "center", flex: "none" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <h1 style={{ margin: 0, fontFamily: "Wise, Inter, sans-serif", fontSize: dar ? 32 : 40, lineHeight: 1, letterSpacing: "-0.01em" }}>MAİL</h1>
        </div>
        {yonetici ? (
          <>
            <section style={{ ...kart, gap: 14 }} aria-label="Posta sunucusunu bağla">
              <span style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.15 }}>Kendi posta sunucunu bağla</span>
              <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
                {adim(1, "Sunucuda panel hesabı ve API anahtarı", "Stalwart › Directory › Accounts: panel-api (Administrator) · o hesapla girip Account › API Keys › Create (Inherit).")}
                {adim(2, "Aşağıya gir", "Sunucu adresi, alan adı ve API anahtarı → Kaydet ve sına.")}
                {adim(3, "Hazır", "Hesaplar eşitlenir, Mail açılır. Sistem postasının göndereni: Ayarlar › E-posta › Gönderen adresi.")}
              </ol>
            </section>
            <EpostaBaglanti db={db} api={hamApi} />
          </>
        ) : (
          <section style={{ ...kart, gap: 10 }} aria-label="Kurumsal posta">
            <span style={{ fontSize: 22, fontWeight: 700 }}>Kurumsal posta henüz açılmadı</span>
            <span style={{ fontSize: 15, color: R.gri, lineHeight: 1.55 }}>
              Yöneticin posta sunucusunu bağlayınca kutun burada açılır; ayrı bir e-posta şifresi gerekmez.
            </span>
            <div><button type="button" style={dugme("ikincil")} onClick={() => api.go("dashboard")}>Panele dön</button></div>
          </section>
        )}
      </div>
    </div>
  );
}

/* ── ekran verisi ────────────────────────────────────────────────── */

/** 61: seçim varken klavye: e arşivle · # sil · Esc seçimi temizle · x açık postayı seç */
interface TopluTus { var: boolean; arsiv: () => void; sil: () => void; temizle: () => void; isaretle: (id: string) => void }

interface Baglam {
  api: MailApi; hamApi: unknown; I: (ad: string, yedek: string) => string;
  kutular: ReturnType<typeof kutularimOku>; durum: PostaDurumu; yonetici: boolean; benAd: string;
  wp: WebPosta; yn: MailYonetimi;
  sekme: Sekme; setSekme: (s: Sekme) => void;
  hesapSec: string | null; setHesapSec: (s: string | null) => void;
  au: Denetim; setAu: React.Dispatch<React.SetStateAction<Denetim>>;
  dar: boolean;
  davet: boolean; setDavet: (acik: boolean) => void;
  /** alıcı önerileri: kurumun kutuları ve açık listedeki kişiler */
  rehber: Kisi[];
  /** 53: kutu ayarları penceresi */
  kutuAyar: boolean; setKutuAyar: (acik: boolean) => void;
  /** 61: kutuya bağlı kişiler ve kutuyu sil */
  setErisim: (adres: string | null) => void;
  /** 61: kutuların okunmamış sayısı (posta_kutularim; 30 sn'de bir) */
  okunmamis: Record<string, number>;
  /** 61: toplu seçim; topluTus: klavye kısayolları seçime uygulanır (e, #, Esc, x) */
  isaret: Isaret; setIsaret: React.Dispatch<React.SetStateAction<Isaret>>;
  topluTus: React.MutableRefObject<TopluTus | null>;
  setKutuSil: (k: { adres: string; ortak: boolean } | null) => void;
}

function gorunum(b: Baglam) {
  const { api, wp, yn, durum, sekme, dar, yonetici } = b;
  const ozet = baglantiOzeti(durum.baglanti);
  const hazir = ozet.durum === "bagli" || ozet.durum === "hata";
  const alan = durum.baglanti?.alanAdi ?? (wp.kendiAdres.split("@")[1] ?? "");
  const kayitlar = yn.kayitlar ?? [];
  const gonderim = gonderimler(kayitlar);

  /* ── ortak işler ── */
  const ortala = (e?: Olay) => {
    const el = e?.currentTarget;
    if (el && dar) setTimeout(() => { try { el.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); } catch { /* eski tarayıcı */ } }, 60);
  };
  const sekmeyeGec = (s: Sekme) => {
    b.setSekme(s);
    b.setHesapSec(null);
    b.setAu((x) => ({ ...x, sec: null }));
  };
  const sunucuYok = () => api.toast("error", "Posta sunucusu bağlı değil", "Ayarlar › E-posta");
  const ayarlaraGit = () => api.go("settings", "tab:mail");

  const kutuyuAc = (adres: string) => {
    sekmeyeGec("box");
    wp.kutuSec(adres);
  };

  const web = kutuGorunumu(b, { ortala, sekmeyeGec, I: b.I });
  const yonetim = yonetici ? yonetimGorunumu(b, { hazir, alan, ozet, gonderim, sekmeyeGec, kutuyuAc, sunucuYok, ayarlaraGit }) : null;
  const denetim = yonetici ? denetimGorunumu(b, { gonderim, kayitlar, sekmeyeGec, kutuyuAc }) : null;

  const inAc = sekme === "accounts" && yonetici;
  const inAu = sekme === "audit" && yonetici;
  const adAcik = !!yonetim?.ad.open;
  const tdAcik = !!denetim?.td.open;
  const pad = dar ? "16px 16px 72px" : "28px 32px 80px";
  const kutuSekmesi = sekme === "box" || !yonetici;

  const hd = inAc
    ? (adAcik ? { back: () => b.setHesapSec(null), backLabel: "Personel hesapları", hasTitle: false, title: "", invite: false, csv: false }
      : { back: () => sekmeyeGec("box"), backLabel: "Posta kutusu", hasTitle: true, title: "Personel hesapları", invite: true, csv: false })
    : (tdAcik ? { back: () => b.setAu((x) => ({ ...x, sec: null })), backLabel: "Denetim kaydı", hasTitle: false, title: "", invite: false, csv: false }
      : { back: () => sekmeyeGec("box"), backLabel: "Posta kutusu", hasTitle: true, title: "Denetim kaydı", invite: false, csv: true });

  /* uyarı şeridi (yönetim ekranlarında): en önemlisi */
  const uyari = !kutuSekmesi ? uyariSec(b, { ozet, hazir }) : { var: false };

  const adminLinks = yonetici ? ([["accounts", "Personel hesapları", IC.user], ["audit", "Denetim kaydı", IC.clock]] as Array<[Sekme, string, string]>).map(([k, label, icon]) => {
    const on = sekme === k;
    return { label, icon, bg: on ? RENK.sec : "transparent", fg: on ? RENK.koyu : RENK.gri, fw: on ? 600 : 500, pick: (e?: Olay) => { sekmeyeGec(k); ortala(e); } };
  }) : [];

  return {
    api: b.hamApi, dom: alan, isSuper: yonetici, adminLinks,
    exitMail: () => api.go("dashboard"),
    isBox: kutuSekmesi, notBox: !kutuSekmesi, hd,
    mainPad: kutuSekmesi ? "0" : pad,
    stopP: (e: Olay) => e.stopPropagation(),
    uyari,
    ...web,
    ...(yonetim ?? { acList: false, ozet: [], rows: [], acQuick: [], ad: { open: false }, openInvite: () => undefined, invOpen: false }),
    acList: inAc && !adAcik,
    au: denetim ? { ...denetim.au, list: inAu && !tdAcik } : { list: false },
    td: denetim && inAu ? denetim.td : { open: false },
    /* prototipin "e-posta yetkisi" penceresi: mevcut personelde yetki davetle verilir; pencere kullanılmıyor */
    permOpen: false, p: {}, permModes: [], togglePerm: () => undefined, onPermFixed: () => undefined, closePerm: () => undefined, savePerm: () => undefined,
  };
}

/* ── uyarı şeridi ────────────────────────────────────────────────── */

function uyariSec(b: Baglam, o: { ozet: ReturnType<typeof baglantiOzeti>; hazir: boolean }) {
  const { durum, api, yn } = b;
  const sari = { bg: "#FFF4CC", fg: "#4A3600" }, kirmizi = { bg: RENK.kirmiziZ, fg: RENK.kirmizi };
  const git = () => api.go("settings", "tab:mail");
  if (b.sekme === "audit" && yn.kayitHata) {
    return { var: true, ...kirmizi, baslik: "Denetim kaydı okunamadı", metin: yn.kayitHata, dugmeVar: true, dugme: "Yeniden dene", git: () => void yn.kayitYukle() };
  }
  if (!o.hazir) {
    return { var: true, ...sari, baslik: "Posta sunucusu bağlı değil",
      metin: o.ozet.durum === "yok" ? "Sunucu adresi, alan adı ve API anahtarı girilince hesaplar ve web postası açılır." : o.ozet.metin,
      dugmeVar: true, dugme: "Ayarlar › E-posta", git };
  }
  if (o.ozet.durum === "hata") {
    return { var: true, ...kirmizi, baslik: "Son eşitlemede hata", metin: o.ozet.metin, dugmeVar: true, dugme: "Yeniden eşitle",
      git: () => void yn.uygula({ tur: "liste" }, "Eşitlendi") };
  }
  if (!durum.kasa?.baglam) {
    return { var: true, ...sari, baslik: "Parola işlemleri kapalı", metin: durum.kasa ? "Parola şifreleme bağlamı yok; sunucu adresini denetle." : "Bot kasası açık değil: hesap açma ve parola değiştirme yapılamaz.",
      dugmeVar: !durum.kasa ? false : true, dugme: "Ayarlar › E-posta", git };
  }
  if (durum.baglanti && !durum.baglanti.gonderen) {
    return { var: true, ...sari, baslik: "Gönderen adresi seçilmedi", metin: "Doğrulama, şifre sıfırlama ve bülten postaları gitmez.",
      dugmeVar: true, dugme: "Ayarlar › E-posta", git };
  }
  return { var: false };
}

/* ── posta kutusu (web postası) ──────────────────────────────────── */

function kutuGorunumu(b: Baglam, o: { ortala: (e?: Olay) => void; sekmeyeGec: (s: Sekme) => void; I: (ad: string, yedek: string) => string }) {
  const { api, wp, kutular, dar, yonetici, yn } = b;
  const I = o.I;
  const ro = wp.saltOkunur;
  const kutu = wp.kutu;
  /* 53: wp.kutu açılış anındaki kopya; kartta ve ayar penceresinde kaydedilince tazelenen liste (görünen ad, imza,
     şablon, avatar) gösterilir — yoksa pencere yeniden açılınca eski değer görünüyordu */
  const kutuGuncel = kutu ? (kutular.kutular.find((k) => k.adres === kutu.adres) ?? kutu) : null;
  const kutuSekmesi = b.sekme === "box" || !yonetici;
  const ikon: Record<string, string> = {
    inbox: I("inbox", IC.inbox), starred: I("star", IC.star), sent: I("send", IC.send), drafts: I("edit", IC.edit), archive: I("archive", IC.archive),
    junk: I("flag", IC.flag), trash: I("trash", IC.trash), ozel: IC.folder,
  };

  /* klasörler */
  const gez = klasorGezintisi(wp.klasorler, ro ? 0 : wp.yerel.length);
  const acilabilir = kutular.kutular.filter((k) => !k.kilitli && (k.iliski !== "baskasi" || yonetici));
  /* 53: kutu seçici (modal yerine kartın altından açılan liste) — kişi kartı gibi satırlar, avatar sahibin fotoğrafı */
  const avatarAdresi = (k: KutuBilgisi) => gorselAdresi(cdnKoku(), k.avatar, null);
  /* 61: kutunun okunmamış sayısı — açık kutuda canlı (Gelen klasörü; yöneticinin salt okunur baktığı kişisel kutu hariç),
     ötekilerde bot taramasından (sunucu yalnız kişinin erişebildiği kutuların sayısını verir) */
  const gelenOkunmamis = wp.klasorler.find((f) => f.rol === "inbox")?.okunmamis ?? null;
  const okunmamisSayi = (k: KutuBilgisi): number | null =>
    k.adres === kutu?.adres && gelenOkunmamis !== null && !baskasininKutusu(k) ? gelenOkunmamis : (b.okunmamis[k.adres] ?? k.okunmamis);
  const kutuEtiketi = (k: KutuBilgisi): string => k.iliski === "kendi" ? "Posta kutum"
    : k.iliski === "paylasilan" ? (k.yetki === "okuma" ? "Paylaşılan kutu · yalnız okuma" : "Paylaşılan kutu")
      : baskasininKutusu(k) ? "Personel kutusu" : "Ortak kutu";
  const secenek = (k: KutuBilgisi): KutuSecenegi => ({
    adres: k.adres,
    ad: k.iliski === "kendi" ? (k.ayar?.gorunenAd || b.benAd || k.gorunenAd || k.adres) : k.iliski === "baskasi" ? (k.sahip?.ad ?? k.gorunenAd ?? k.adres) : (k.gorunenAd ?? k.adres.split("@")[0] ?? k.adres),
    etiket: kutuEtiketi(k),
    avatar: avatarAdresi(k), kilitli: k.kilitli,
    okunmamis: okunmamisSayi(k),
  });
  const kutuSec = (adres: string) => { o.sekmeyeGec("box"); wp.kutuSec(adres); };
  /* ayarlar: kendi kutusu; ortak kutuda üyesi ya da yönetici (salt okunurda yok) */
  const ayarlanir = !!kutu && !ro && !wp.kutuHata && (kutu.iliski === "kendi" || (kutu.tur === "grup" && (kutu.uye || yonetici)) || (kutu.iliski === "ortak" && yonetici));
  const kutuSecici = (darMi: boolean) => (
    <KutuSecici dar={darMi} secili={kutuGuncel ? secenek(kutuGuncel) : null}
      etiket={kutu ? kutuEtiketi(kutu) : "Posta kutusu"}
      secenekler={acilabilir.map(secenek)} sec={kutuSec} ayarlar={ayarlanir ? () => b.setKutuAyar(true) : null} />
  );
  const folders = gez.map((f) => {
    const on = kutuSekmesi && !wp.aranan && wp.klasor === f.id;
    return {
      label: f.ad, icon: ikon[f.tur] ?? IC.folder, bg: on ? RENK.sec : "transparent", fg: on ? RENK.koyu : RENK.gri, fw: on ? 600 : 500,
      hasCount: f.sayac, count: f.sayi > 999 ? "999+" : f.sayi,
      pick: (e?: Olay) => { o.sekmeyeGec("box"); wp.klasorSec(f.id); o.ortala(e); },
    };
  });
  const navEk = (label: string, icon: string, pick: () => void) => ({ label, icon, bg: "transparent", fg: RENK.gri, fw: 500, hasCount: false, count: 0, pick });
  if (kutu && !ro && !wp.kutuHata && wp.klasorler.length) folders.push(navEk("Yeni klasör", IC.folderPlus, () => klasorYeni()));

  const klasorYeni = () => {
    const ozel = wp.klasorler.filter((k) => !k.rol);
    const ustler = ["Yok (en üstte)", ...ozel.map((k) => k.ad)];
    api.modal({
      title: "Yeni klasör", icon: IC.folder, tone: "neutral", confirm: "Aç",
      fields: [{ key: "ad", label: "Klasör adı", type: "text", value: "", placeholder: "Klasör adı" },
        ...(ozel.length ? [{ key: "ust", label: "Üst klasör", type: "select" as const, value: ustler[0], options: ustler }] : [])],
      onConfirm: (v) => {
        const ad = deger(v, "ad"), h = wp.klasorAdiHatasi(ad);
        if (h) return { errors: { ad: h } };
        const i = ustler.indexOf(deger(v, "ust"));
        wp.klasorOlustur(ad, i > 0 ? ozel[i - 1]!.id : null);
        return undefined;
      },
    });
  };
  const klasorDuzenle = (k: Klasor) => {
    api.modal({
      title: `“${k.ad}” klasörü`, icon: IC.folder, tone: "neutral", confirm: "Uygula",
      fields: [{ key: "is", label: "İşlem", type: "seg", value: "Adını değiştir", options: ["Adını değiştir", "Klasörü sil"] },
        { key: "ad", label: "Yeni ad", type: "text", value: k.ad }],
      onConfirm: (v) => {
        if (deger(v, "is") === "Klasörü sil") {
          setTimeout(() => onayla(api, `“${k.ad}” klasörü silinsin mi?`, k.toplam ? "Klasör boş değil; önce postaları taşı ya da sil." : "", "Sil", () => wp.klasorSil(k)), 220);
          return undefined;
        }
        const ad = deger(v, "ad"), h = wp.klasorAdiHatasi(ad);
        if (h) return { errors: { ad: h } };
        if (ad.trim() !== k.ad) wp.klasorAdlandir(k, ad);
        return undefined;
      },
    });
  };

  /* liste (30y: tipli — kalıcı anahtar, hareketler, sil ve kaydırma eylemleri, iskelet) */
  const satirlar = wp.liste.map((m) => iletiSatiri(m, wp.kendiAdres, wp.kRol));
  const secili = satirlar.find((r) => r.id === wp.secili) ?? null;
  const klasorBilgi = wp.klasorler.find((k) => k.id === wp.klasor) ?? null;
  const klasorRolu = klasorBilgi?.rol ?? null;
  const q = wp.ara.trim().toLocaleLowerCase("tr");
  const yerelGoster = klasorRolu === "drafts" && !ro && !wp.aranan;
  const yerelSatirlar = yerelGoster ? wp.yerel.filter((t) => !q || `${t.to} ${t.subject} ${t.body}`.toLocaleLowerCase("tr").includes(q)) : [];
  const satirEylemi = (m: IletiOzeti) => (tur: SatirEylemTuru) => {
    if (tur === "cop") wp.tasi(m, { rol: "trash" }, "Çöp kutusuna taşındı");
    else if (tur === "arsiv") wp.tasi(m, { rol: "archive" }, "Arşivlendi");
    else if (tur === "gelen") wp.tasi(m, { rol: "inbox" }, "Gelen kutusuna alındı");
    else wp.kaliciSil(m);
  };
  /* 61: toplu seçim — yalnız yazılabilir kutuda; kutu/klasör/arama değişince düşer */
  const kume = `${kutu?.adres ?? ""}|${wp.klasor}|${wp.aranan}`;
  const sanal = !!wp.aranan || wp.klasor === YILDIZLI;
  const secilebilir = !ro && !!kutu && !wp.kutuHata;
  const isaret = secilebilir && b.isaret.kume === kume ? b.isaret : null;
  const yukluIdler = wp.liste.filter((m) => !geciciMi(m.id)).map((m) => m.id);
  const hepsiSecili = !!isaret?.hepsi && !sanal;
  const seciliIdler = isaret ? yukluIdler.filter((id) => hepsiSecili || isaret.idler.has(id)) : [];
  const secimModu = seciliIdler.length > 0;
  const isaretle = (id: string, aralik: boolean) => b.setIsaret((x) => {
    const g = x.kume === kume ? x : { ...ISARET0, kume };
    const once = g.hepsi ? new Set(yukluIdler) : g.idler;
    return { kume, idler: secimDegistir(once, yukluIdler, id, g.son, aralik), hepsi: false, son: id };
  });
  const isaretTemizle = () => b.setIsaret(ISARET0);
  const listeSatirlari: ListeSatiri[] = [];
  for (const t of yerelSatirlar) {
    const z = postaZamani(new Date(t.t).toISOString());
    listeSatirlari.push({
      anahtar: `yerel:${t.id}`, kim: "Taslak · bu tarayıcı", konu: t.subject || "(Konu yok)", zaman: z.kisa, harf: "T", renk: RENK.zemin,
      onizleme: (t.body || "").replace(/\s+/g, " ").trim().slice(0, 90) || `Alıcı: ${t.to || "—"}`, okunmadi: false, yildizli: null, secili: false,
      eylemler: satirEylemleri("drafts", { saltOkunur: false, yerelTaslak: true }), ac: () => wp.yerelTaslakAc(t), eylem: () => wp.yerelSil(t.id, true),
    });
  }
  for (const r of satirlar) {
    const gecici = geciciMi(r.id);
    listeSatirlari.push({
      anahtar: wp.anahtar(r.ileti), kim: r.kim, konu: r.konu, onizleme: r.onizleme, zaman: gecici ? "az önce" : r.kisa, harf: r.harf, renk: r.renk,
      okunmadi: r.okunmadi, yildizli: gecici || ro ? null : r.yildizli, secili: r.id === wp.secili, gonderiliyor: gecici && !wp.geciciGitti(r.id),
      eylemler: gecici ? { sol: null, sag: null } : satirEylemleri(r.rol, { saltOkunur: ro }),
      ac: () => {
        if (gecici) return;
        /* 61: telefonda seçim sürerken satıra dokunmak seçer (açmaz) */
        if (secimModu && dar && secilebilir) { isaretle(r.id, false); return; }
        if (r.rol === "drafts" && !ro) void wp.taslakAc(r.ileti); else void wp.iletiAc(r.ileti);
      },
      yildiz: () => wp.yildiz(r.ileti), eylem: gecici ? undefined : satirEylemi(r.ileti),
      ...(secilebilir && !gecici ? { isaretli: hepsiSecili || !!isaret?.idler.has(r.id), isaretle: (aralik: boolean) => isaretle(r.id, aralik) } : {}),
    });
  }
  /* kutu açılamadıysa yöneticiye tek adımlık çözüm satırı */
  const bilgiSatiri = (anahtar: string, kim: string, konu: string, onizleme: string, harf: string, ac: () => void): ListeSatiri => ({
    anahtar, kim, konu, onizleme, zaman: "", harf, renk: RENK.acik, okunmadi: true, yildizli: null, secili: false, eylemler: { sol: null, sag: null }, ac,
  });
  if (wp.kutuHata && yonetici && !wp.liste.length) {
    const kod = wp.kutuHata.kod;
    if (kod === "kaynak_yok") {
      listeSatirlari.push(bilgiSatiri("bilgi:esitle", "Kutu eşitlenmedi", "Posta sunucusuyla eşitle", "Hesap listesi sunucudan yeniden okunur.", "↻",
        () => void yn.uygula({ tur: "liste" }, "Eşitlendi").then((ok) => { if (ok && kutu) wp.kutuSec(kutu.adres); })));
    } else if (kod === "anahtar_yok" || kod === "kapali") {
      listeSatirlari.push(bilgiSatiri("bilgi:ayar", "Posta sunucusu bağlı değil", "Ayarlar › E-posta", "Sunucu adresi, alan adı ve API anahtarı.", "⚙", () => api.go("settings", "tab:mail")));
    }
  }
  const list = listeSatirlari;

  const bos = wp.kutuHata ? wp.kutuHata.metin : wp.listeHata ? wp.listeHata : wp.aranan ? `“${wp.aranan}” için sonuç yok.` : "Bu klasör boş.";
  const listeYukleniyor = wp.yukleniyor || (!wp.kutu && !wp.kutuHata);
  const folderName = wp.aranan ? `Arama: “${wp.aranan}”` : gez.find((f) => f.id === wp.klasor)?.ad ?? (wp.kutuHata ? "Posta kutusu" : "Posta kutusu");
  const toplam = wp.sayfalama.toplam;
  const listCount = listeYukleniyor && !wp.liste.length ? <span aria-hidden className="kb-isk" style={{ display: "inline-block", width: 56, height: 10 }} /> : `${(toplam > wp.liste.length ? `${wp.liste.length.toLocaleString("tr-TR")} / ${toplam.toLocaleString("tr-TR")}` : (wp.liste.length + yerelSatirlar.length).toLocaleString("tr-TR"))} posta`;
  /* 61: toplu işlem çubuğu */
  const seciliSatirlar = wp.liste.filter((m) => seciliIdler.includes(m.id));
  const topluTurleri = topluEylemleri(klasorRolu, {
    sanal, hepsi: hepsiSecili, okunmamisVar: seciliSatirlar.some((m) => m.okunmadi), okunmusVar: seciliSatirlar.some((m) => !m.okunmadi),
  });
  const topluCalistir = (e: TopluEylemTuru) => {
    if (!secimModu || wp.toplu) return;
    const n = hepsiSecili ? Math.max(toplam, seciliIdler.length) : seciliIdler.length;
    const kapsam = hepsiSecili ? { hepsi: true as const } : { idler: seciliIdler };
    const git = () => { isaretTemizle(); void wp.topluIsle(e, kapsam); };
    const adet = n.toLocaleString("tr-TR");
    if (e === "kalici") { onayla(api, `${adet} posta kalıcı silinsin mi?`, "Bu postalar geri getirilemez.", "Kalıcı sil", git); return; }
    if (hepsiSecili) { const [soru, dugmeAdi] = TOPLU_SORU[e]; onayla(api, `Klasördeki ${adet} posta ${soru}`, "", dugmeAdi, git, e === "cop" ? "danger" : "neutral"); return; }
    git();
  };
  const topluSimge: Record<TopluEylemTuru, string> = { okundu: IC.check, okunmadi: IC.unread, arsiv: IC.archive, cop: IC.trash, gelen: klasorRolu === "trash" || klasorRolu === "junk" ? IC.undo : IC.inbox, kalici: IC.trash };
  const topluEylemListesi: TopluEylemi[] = topluTurleri.map((e) => ({
    ad: e === "gelen" && (klasorRolu === "trash" || klasorRolu === "junk") ? "Geri al" : TOPLU_AD[e], simge: topluSimge[e], tikla: () => topluCalistir(e),
    tehlike: e === "kalici",
  }));
  b.topluTus.current = secilebilir ? {
    var: secimModu && !wp.toplu,
    arsiv: () => { const e = topluTurleri.includes("arsiv") ? "arsiv" : topluTurleri.includes("gelen") && klasorRolu === "archive" ? "gelen" : null; if (e) topluCalistir(e); },
    sil: () => { const e = topluTurleri.includes("kalici") ? "kalici" : topluTurleri.includes("cop") ? "cop" : null; if (e) topluCalistir(e); },
    temizle: isaretTemizle,
    isaretle: (id: string) => isaretle(id, false),
  } : null;
  const topluNode = secilebilir && (secimModu || wp.toplu) ? (
    <TopluCubuk secilen={seciliIdler.length} hepsi={hepsiSecili} toplam={Math.max(toplam, wp.liste.length)} sayfadaHepsi={secimModu && seciliIdler.length === yukluIdler.length}
      tumuSecilebilir={!sanal && toplam > yukluIdler.length} eylemler={topluEylemListesi} dar={dar} ilerleme={wp.toplu}
      sayfayiSec={() => b.setIsaret({ kume, idler: new Set(yukluIdler), hepsi: false, son: null })}
      tumunuSec={() => b.setIsaret({ kume, idler: new Set(yukluIdler), hepsi: true, son: null })}
      temizle={isaretTemizle} />
  ) : null;
  const bosaltilir = !ro && !wp.aranan && (klasorRolu === "trash" || klasorRolu === "junk") && wp.liste.length > 0;
  const duzenlenir = !ro && !wp.aranan && !!klasorBilgi && !klasorBilgi.rol;

  /* okuma */
  const reading = dar && !!secili && kutuSekmesi;
  const d = secili ? wp.okunan[secili.id] : undefined;
  const ekler: Ek[] = d && !("hata" in d) ? d.ileti.ekler.filter((e) => !e.satirIci) : [];
  const tasinabilir = secili ? wp.klasorler.filter((k) => !secili.ileti.klasorler.includes(k.id) && k.rol !== "drafts" && k.rol !== "sent") : [];
  const tasi = () => {
    if (!secili) return;
    const sec = tasinabilir.map((k) => (k.rol ? ({ inbox: "Gelen kutusu", archive: "Arşiv", junk: "Spam", trash: "Çöp kutusu" } as Record<string, string>)[k.rol] ?? k.ad : k.ad));
    api.modal({
      title: "Klasöre taşı", icon: IC.folder, tone: "neutral", confirm: "Taşı",
      fields: [{ key: "k", label: "Klasör", type: "select", value: sec[0], options: sec }],
      onConfirm: (v) => {
        const i = sec.indexOf(deger(v, "k")), k = tasinabilir[i];
        if (k) wp.tasi(secili.ileti, { id: k.id }, `${sec[i]} klasörüne taşındı`);
        return undefined;
      },
    });
  };
  const aracTanim: Record<Arac, [string, string, () => void, string?]> = {
    ilet: ["İlet", I("send", IC.send), () => secili && wp.ilet(secili.ileti)],
    hepsi: ["Hepsini yanıtla", IC.replyAll, () => secili && wp.yanitla(secili.ileti, true)],
    okunmadi: ["Okunmadı", IC.unread, () => secili && wp.okunmadiYap(secili.ileti)],
    arsivle: ["Arşivle", I("archive", IC.archive), () => secili && wp.tasi(secili.ileti, { rol: "archive" }, "Arşivlendi")],
    gelene: ["Gelen kutusuna al", I("inbox", IC.inbox), () => secili && wp.tasi(secili.ileti, { rol: "inbox" }, "Gelen kutusuna alındı")],
    spam: ["Spam", I("flag", IC.flag), () => secili && wp.tasi(secili.ileti, { rol: "junk" }, "Spam olarak işaretlendi")],
    spamDegil: ["Spam değil", I("inbox", IC.inbox), () => secili && wp.tasi(secili.ileti, { rol: "inbox" }, "Gelen kutusuna alındı")],
    tasi: ["Taşı", IC.folder, tasi],
    sil: ["Sil", I("trash", IC.trash), () => secili && wp.tasi(secili.ileti, { rol: "trash" }, "Çöp kutusuna taşındı"), RENK.kirmizi],
    geriAl: ["Geri al", IC.undo, () => secili && wp.tasi(secili.ileti, { rol: "inbox" }, "Gelen kutusuna alındı")],
    kaliciSil: ["Kalıcı sil", I("trash", IC.trash), () => secili && wp.kaliciSil(secili.ileti), RENK.kirmizi],
  };
  const tools = secili ? araclar(secili.rol, { saltOkunur: ro, cokluAlici: cokluAlici(secili.ileti, wp.kendiAdres), tasinabilir: tasinabilir.length > 0 })
    .map((a) => { const [label, icon, fn, fg] = aracTanim[a]; return { label, icon, fn: () => { if (!wp.mesgul) fn(); }, fg: fg ?? RENK.koyu }; }) : [];
  const m = secili?.ileti ?? null;
  const kisiMetni = (k: { ad: string | null; adres: string }) => k.adres;
  const sel = secili && m ? {
    subject: secili.konu, color: renkAnahtari(m.kimden?.adres.toLowerCase() ?? m.konu), l: (m.kimden?.ad || m.kimden?.adres || "?").trim()[0]?.toLocaleUpperCase("tr") ?? "?",
    who: m.kimden?.ad || m.kimden?.adres || "(gönderen yok)", addr: m.kimden?.adres ?? "—",
    to: [...m.kime, ...m.cc].map(kisiMetni).join(", ") || wp.kendiAdres, full: secili.uzun,
    body: <IletiGovdesi d={d} gorsel={wp.gorsel[secili.id]} gorselAc={() => wp.gorselAc(secili.id)} gizlilik={kutuGuncel?.ayar?.gizlilik ?? false} />,
    hasAtt: ekler.length > 0,
    att: ekler.map((e) => ({ name: e.ad, ext: ((e.ad.split(".").pop() ?? "").toUpperCase().slice(0, 4) || "EK"), size: boyutMetni(e.boyut), dl: () => void wp.ekIndir(e) })),
    replyPh: `${m.kimden?.ad || m.kimden?.adres || "Gönderen"} kişisine yanıt yaz…`,
  } : { att: [] };
  const canReply = !!secili && !ro && secili.rol !== "trash" && secili.rol !== "junk" && secili.rol !== "drafts";

  /* yazma (30y: tipli pencere — alıcı etiketleri, öneriler, sürükle-bırak; gönderince hemen kapanır) */
  const y = wp.yazma;
  const dosyaEkle = (yeniler: File[]) => {
    if (!y || !yeniler.length) return;
    const yeni = [...y.dosyalar, ...yeniler];
    const h = ekHatasi(yeni.map((f) => ({ ad: f.name, boyut: f.size })));
    if (h) { api.toast("error", "Eklenemedi", h); return; }
    wp.yazmaDegis({ dosyalar: yeni });
  };
  const gonder = () => {
    if (!y) return;
    if (!y.konu.trim()) { onayla(api, "Konu olmadan gönderilsin mi?", "", "Yine de gönder", () => wp.gonder(y), "neutral"); return; }
    wp.gonder(y);
  };

  /* depolama */
  const kotaB = wp.kota && wp.kota.destekli ? kotaMetni(wp.kota.kullanilan, wp.kota.sinir) : kutu ? kotaMetni(kutu.kullanimBayt, kutu.kotaBayt) : null;

  return {
    narrow: dar, sideDisp: reading ? "none" : "flex", listDisp: reading ? "none" : "flex", readDisp: dar && !reading ? "none" : "flex",
    gridCols: dar ? "minmax(0,1fr)" : "minmax(260px,400px) minmax(0,1fr)",
    /* 53: kutu kartı ve seçici (masaüstünde yan sütunda, telefonda üst satırda avatar) */
    kutuKartNode: dar ? null : kutuSecici(false),
    kutuMobilNode: dar ? kutuSecici(true) : null,
    kutuAyarNode: b.kutuAyar && kutuGuncel && ayarlanir ? (
      <KutuAyarlari api={api} adres={kutuGuncel.adres} ayar={kutuGuncel.ayar}
        varsayilanAd={kutuGuncel.iliski === "kendi" ? (b.benAd || kutuGuncel.gorunenAd || "") : (kutuGuncel.gorunenAd ?? "")}
        kapat={() => b.setKutuAyar(false)}
        kaydedildi={() => { void Promise.resolve(api.yenile()).finally(() => void wp.ayarlariTazele()); }} />
    ) : null,
    stoPct: `${Math.max(2, kotaB?.yuzde ?? 0)}%`, stoTxt: kotaB ? kotaB.metin.replace(/ · %\d+$/, "") : "—",
    folders, notRo: !!kutu && !ro && !wp.kutuHata,
    compose: () => wp.yeniPosta(),
    q: wp.ara, onQ: (e: Degisim) => wp.araDegis(e.target.value),
    folderName, listCount,
    listNode: (
      <ListeBileseni satirlar={list} kume={`${kutu?.adres ?? ""}|${wp.klasor}|${wp.aranan}`} yukleniyor={listeYukleniyor} bos={bos}
        dahaVar={wp.sayfalama.devami && wp.liste.length > 0} dahaYukleniyor={wp.yukleniyor && wp.liste.length > 0} daha={wp.dahaYukle} secimModu={secimModu} />
    ),
    topluNode,
    klasorIskelet: !wp.klasorler.length && !wp.kutuHata && kutuSekmesi ? <KlasorIskeleti /> : null,
    /* telefonda okuma sağdan gelir, liste soldan döner (ekranlar ayrı) */
    readAnim: dar ? "kbOkumaGir .32s cubic-bezier(.22,1,.36,1)" : "none", listAnim: dar ? "kbListeDon .28s cubic-bezier(.22,1,.36,1)" : "none",
    canEmpty: bosaltilir || duzenlenir, emptyLabel: bosaltilir ? (klasorRolu === "trash" ? "Çöpü boşalt" : "Spam’i boşalt") : "Düzenle",
    emptyAll: () => { if (bosaltilir) wp.bosalt(); else if (klasorBilgi) klasorDuzenle(klasorBilgi); },
    hasSel: !!secili, noSel: !secili, backList: wp.secimKaldir, tools, sel, canReply,
    reply: wp.yanitMetni, onReply: (e: Degisim) => wp.setYanitMetni(e.target.value), sendReply: () => { if (m) wp.yanitGonder(m); },
    /* yazma ve alt bildirim */
    yazmaNode: y ? (
      <YazmaPenceresi y={y} hesap={wp.kendiAdres} rehber={b.rehber} degis={wp.yazmaDegis} gonder={gonder} kapat={wp.yazmaKapat} vazgec={wp.vazgec}
        taslak={() => { if (y) void wp.taslakKaydet(y); }} dosyaEkle={dosyaEkle} />
    ) : null,
    bildirimNode: <AltBildirim b={wp.bildirim} kapat={wp.bildirimKapat} yazmaAcik={!!y} durdur={wp.bildirimDurdur} />,
  };
}

/* ── personel hesapları ──────────────────────────────────────────── */

function yonetimGorunumu(b: Baglam, o: {
  hazir: boolean; alan: string; ozet: ReturnType<typeof baglantiOzeti>; gonderim: GonderimSatiri[]; sekmeyeGec: (s: Sekme) => void;
  kutuyuAc: (adres: string) => void; sunucuYok: () => void; ayarlaraGit: () => void;
}) {
  const { api, durum, yn } = b;
  const satirlar = hesapSatirlari(durum);
  const say = hesapSayaclari(satirlar);
  const kasa = durum.kasa;
  const alan = o.alan;
  const ben = api.ben();

  const modal = (c: ModalAyari) => api.modal(c);
  const hazirMi = () => { if (!o.hazir) { o.sunucuYok(); return false; } return true; };
  const kasaMi = () => {
    if (!kasa?.baglam) { api.toast("error", "Parola şifrelenemez", kasa ? "Posta sunucusu bağlı değil (Ayarlar › E-posta)" : "Bot kasası açık değil (Ayarlar › Altyapı › Arka plan görevleri)"); return false; }
    return true;
  };
  const kullanimda = (adres: string) => durum.hesaplar.some((h) => h.adres === adres || h.takmaAdlar.includes(adres)) || durum.listeler.some((l) => l.adres === adres);
  const yerelAl = (v: Record<string, unknown>, k: string) => deger(v, k).trim().toLowerCase().replace(/@.*$/, "");
  const parolaGoster = (adres: string, parola: string) => modal({
    title: "Parola", icon: IC.key, tone: "neutral", confirm: "Kopyala",
    body: `${adres} için parola. Bir daha gösterilmez; kopyalayıp kişiye güvenli yoldan ilet.`,
    fields: [{ key: "p", label: "Parola", type: "text", value: parola }],
    onConfirm: () => { void kopyala(parola).then((ok) => api.toast(ok ? "success" : "error", ok ? "Parola kopyalandı" : "Kopyalanamadı", ok ? undefined : "Parolayı elle seçip kopyala")); return undefined; },
  });
  const kisiEtiketi = (p: PostaKisi) => `${p.ad}${p.eposta ? ` · ${p.eposta}` : ""}`;
  const bagliKisiler = new Set(durum.hesaplar.filter((h) => h.kaynak === "stalwart").map((h) => h.kullanici?.id).filter((x): x is string => !!x));
  const hesapsizPersonel = durum.personel.filter((p) => !bagliKisiler.has(p.id));

  /* hesap aç (kişi seçili ya da seçilecek). 61: parolayı yalnız sahip verebilir (isteğe bağlı); boşsa ve diğer yöneticilerde
     bot rastgele, kimsenin görmediği bir parola koyar — kutu panelin Mail sayfasından kullanılır */
  const sahipRolu = durum.sahipRolu;
  const hesapAc = (kisi: PostaKisi | null) => {
    if (!hazirMi()) return;
    const adaylar = kisi ? [kisi] : hesapsizPersonel;
    const sec = ["Kimseye bağlı değil (ör. iletisim@)", ...adaylar.map(kisiEtiketi)];
    modal({
      title: kisi ? `${kisi.ad} için posta kutusu` : "Posta hesabı aç", icon: IC.mail, tone: "neutral", confirm: "Hesabı aç",
      body: sahipRolu
        ? "Hesap posta sunucusunda açılır. Parola isteğe bağlı: boş bırakırsan kimsenin görmediği rastgele bir parola konur; yazarsan bir kez gösterilir."
        : "Hesap posta sunucusunda açılır. Parola kimseye gösterilmez: kişi kutusunu panelin Mail sayfasında kullanır.",
      fields: [
        ...(kisi ? [] : [{ key: "kisi", label: "Kişi", type: "select" as const, value: sec[0], options: sec }]),
        { key: "yerel", label: `Adres · @${alan} öncesi`, type: "text", value: kisi ? yerelOner(kisi.ad, kisi.eposta) : "", placeholder: kisi ? "ad.soyad" : "Boşsa kişinin adından: ad.soyad" },
        { key: "ad", label: "Görünen ad", type: "text", value: kisi?.ad ?? "", placeholder: "Boşsa kişinin adı" },
        { key: "kota", label: "Kota (MB · 0 sınırsız)", type: "text", value: kisi ? String(varsayilanKotaMb(kisi.rol, durum.baglanti)) : "", placeholder: "Boşsa rolüne göre" },
        ...(sahipRolu ? [{ key: "parola", label: "Parola (isteğe bağlı · boşsa rastgele, kimse görmez)", type: "text" as const, value: "", placeholder: "Boş bırak" }] : []),
      ],
      onConfirm: (v) => {
        const secilen = kisi ?? adaylar[sec.indexOf(deger(v, "kisi")) - 1] ?? null;
        const y = yerelAl(v, "yerel") || (secilen ? yerelOner(secilen.ad, secilen.eposta) : "");
        const ad = deger(v, "ad").trim() || secilen?.ad || "";
        const kota = deger(v, "kota").trim();
        const p = sahipRolu ? deger(v, "parola") : "";
        const errors: Record<string, string> = {};
        const yh = yerelAdDenetle(y);
        if (yh) errors.yerel = yh;
        else if (kullanimda(`${y}@${alan}`)) errors.yerel = "Bu adres kullanılıyor";
        if (ad.length > 120) errors.ad = "En çok 120 karakter";
        if (kota && (!/^\d{1,7}$/.test(kota) || Number(kota) > 1048576)) errors.kota = "0–1048576 MB";
        const pd = p ? parolaDenetle(p) : null;
        if (pd) errors.parola = pd;
        if (Object.keys(errors).length) return { errors };
        if (p && !kasaMi()) return undefined;
        void (async () => {
          let sifre: string | null = null;
          if (p) {
            try { sifre = await parolaSifrele(kasa, p); } catch (e) { api.toast("error", "Parola şifrelenemedi", hata(e)); return; }
          }
          const adres = `${y}@${alan}`;
          const ok = await yn.uygula({ tur: "olustur", yerel: y, ...(sifre ? { sifre } : {}), ...(secilen ? { kullanici: secilen.id } : {}), ...(ad ? { gorunen_ad: ad } : {}),
            ...(kota ? { kota_mb: Number(kota) } : {}) }, "Posta hesabı açıldı");
          if (ok) { b.setHesapSec(`a:${adres}`); if (p) parolaGoster(adres, p); }
        })();
        return undefined;
      },
    });
  };

  /* ortak kutu aç */
  const kisiHesaplari = durum.hesaplar.filter((h) => h.kaynak === "stalwart" && h.tur === "kisi");
  const hesapEtiketi = (h: PostaHesabi) => `${h.kullanici?.ad ?? h.gorunenAd ?? h.adres.split("@")[0]} · ${h.adres}`;
  const grupAc = () => {
    if (!hazirMi()) return;
    const uyeSec = kisiHesaplari.filter((h) => !h.dondurma).map(hesapEtiketi);
    modal({
      title: "Ortak kutu aç", icon: IC.users, tone: "neutral", confirm: "Aç",
      body: "Birden çok kişinin birlikte kullandığı kutu (ör. haber@, ihbar@). Parolası olmaz; üyeler kendi hesaplarıyla açar.",
      fields: [
        { key: "yerel", label: `Adres · @${alan} öncesi`, type: "text", value: "", placeholder: "haber" },
        { key: "ad", label: "Adı", type: "text", value: "", placeholder: "Haber masası" },
        ...(uyeSec.length ? [{ key: "uyeler", label: "Üyeler", type: "checks" as const, value: [], options: uyeSec }] : []),
      ],
      onConfirm: (v) => {
        const yl = yerelAl(v, "yerel"), ad = deger(v, "ad").trim();
        const errors: Record<string, string> = {};
        const yh = yerelAdDenetle(yl);
        if (yh) errors.yerel = yh;
        else if (kullanimda(`${yl}@${alan}`)) errors.yerel = "Bu adres kullanılıyor";
        if (!ad) errors.ad = "Ortak kutunun adı gerekli";
        else if (ad.length > 120) errors.ad = "En çok 120 karakter";
        if (Object.keys(errors).length) return { errors };
        const uyeler = secimler(v, "uyeler").map((s) => kisiHesaplari.filter((h) => !h.dondurma)[uyeSec.indexOf(s)]?.adres).filter((x): x is string => !!x);
        const adres = `${yl}@${alan}`;
        /* üyeler ortak kutu açıldıktan SONRA, sırayla (aynı anda tek komut) */
        void (async () => {
          if (!(await yn.uygula({ tur: "grup_olustur", yerel: yl, gorunen_ad: ad }, "Ortak kutu açıldı"))) return;
          for (const u of uyeler) await yn.uygula({ tur: "grup_uye", adres, uye: u, ekle: true }, `Üye eklendi: ${u}`);
          b.setHesapSec(`a:${adres}`);
        })();
        return undefined;
      },
    });
  };

  /* dağıtım listesi aç / düzenle / sil */
  const listeAc = () => {
    if (!hazirMi()) return;
    modal({
      title: "Dağıtım listesi aç", icon: IC.list, tone: "neutral", confirm: "Aç",
      body: "Listeye gelen posta bütün alıcılara dağıtılır (ör. editorler@). Liste bir kutu değildir, posta saklamaz.",
      fields: [
        { key: "yerel", label: `Adres · @${alan} öncesi`, type: "text", value: "", placeholder: "editorler" },
        { key: "aciklama", label: "Açıklama", type: "text", value: "", placeholder: "Editörler" },
        { key: "alicilar", label: "Alıcılar (her satıra ya da virgülle bir adres)", type: "area", value: "" },
      ],
      onConfirm: (v) => {
        const yl = yerelAl(v, "yerel"), ac = deger(v, "aciklama").trim(), c = adresListesiCoz(deger(v, "alicilar"));
        const errors: Record<string, string> = {};
        const yh = yerelAdDenetle(yl);
        if (yh) errors.yerel = yh;
        else if (kullanimda(`${yl}@${alan}`)) errors.yerel = "Bu adres kullanılıyor";
        if (ac.length > 120) errors.aciklama = "En çok 120 karakter";
        if (c.hatali.length) errors.alicilar = `Geçersiz adres: ${c.hatali.slice(0, 3).join(", ")}`;
        else if (c.fazla) errors.alicilar = "Bir listede en çok 1000 alıcı";
        else if (c.adresler.includes(`${yl}@${alan}`)) errors.alicilar = "Liste kendini alıcı olarak içeremez";
        if (Object.keys(errors).length) return { errors };
        void yn.uygula({ tur: "liste_olustur", yerel: yl, ...(ac ? { gorunen_ad: ac } : {}), alicilar: c.adresler }, "Dağıtım listesi açıldı")
          .then((ok) => { if (ok) b.setHesapSec(`l:${yl}@${alan}`); });
        return undefined;
      },
    });
  };
  const listeDuzenle = (l: PostaListesi, alanAdi: "alicilar" | "aciklama") => modal({
    title: alanAdi === "alicilar" ? "Alıcılar" : "Açıklama", icon: IC.list, tone: "neutral", confirm: "Kaydet",
    fields: [alanAdi === "alicilar"
      ? { key: "alicilar", label: `Alıcılar · ${l.adres} (her satıra bir adres)`, type: "area", value: l.alicilar.join("\n") }
      : { key: "aciklama", label: "Açıklama", type: "text", value: l.aciklama ?? "" }],
    onConfirm: (v) => {
      if (alanAdi === "aciklama") {
        const ac = deger(v, "aciklama").trim();
        if (ac.length > 120) return { errors: { aciklama: "En çok 120 karakter" } };
        void yn.uygula({ tur: "liste_guncelle", adres: l.adres, aciklama: ac }, "Liste güncellendi");
        return undefined;
      }
      const c = adresListesiCoz(deger(v, "alicilar"));
      if (c.hatali.length) return { errors: { alicilar: `Geçersiz adres: ${c.hatali.slice(0, 3).join(", ")}` } };
      if (c.fazla) return { errors: { alicilar: "Bir listede en çok 1000 alıcı" } };
      if (c.adresler.includes(l.adres)) return { errors: { alicilar: "Liste kendini alıcı olarak içeremez" } };
      void yn.uygula({ tur: "liste_guncelle", adres: l.adres, alicilar: c.adresler }, "Liste güncellendi");
      return undefined;
    },
  });
  const adresliSil = (adres: string, baslik: string, govde: string, tur: string, sonra?: () => void) => modal({
    title: baslik, icon: IC.trash, tone: "danger", confirm: "Kalıcı sil", body: `${govde} Onaylamak için adresi yaz.`,
    fields: [{ key: "o", label: "Adres", type: "text", value: "", placeholder: adres }],
    onConfirm: (v) => {
      if (deger(v, "o").trim().toLowerCase() !== adres) return { errors: { o: `Adresi tam yaz: ${adres}` } };
      void yn.uygula({ tur, adres, onay: adres }, "Silindi").then((ok) => { if (ok) { b.setHesapSec(null); sonra?.(); } });
      return undefined;
    },
  });

  /* davet */
  const openInvite = () => {
    void yn.rolleriYukle();
    b.setDavet(true);
  };

  const acQuick = [
    { label: "Hesap aç", icon: IC.plus, bg: RENK.acik, fg: RENK.koyu, fn: () => hesapAc(null) },
    { label: "Ortak kutu", icon: IC.users, bg: RENK.zemin, fg: RENK.koyu, fn: grupAc },
    { label: "Dağıtım listesi", icon: IC.list, bg: RENK.zemin, fg: RENK.koyu, fn: listeAc },
    { label: "Eşitle", icon: IC.refresh, bg: RENK.zemin, fg: RENK.koyu, fn: () => { if (hazirMi()) void yn.uygula({ tur: "liste" }, "Eşitlendi"); } },
  ];

  const rows = satirlar.map((s) => ({
    l: s.harf, name: s.ad, role: s.rolAdi, addr: s.adres, stL: s.durum.etiket, stFg: s.durum.fg,
    open: () => b.setHesapSec(s.anahtar),
  }));
  /* 55: ortak özet kartları (Bildirimler › Genel bakış tasarımı) */
  const ozet: OzetKarti[] = [
    { etiket: "Aktif hesap", deger: say.aktif.toLocaleString("tr-TR"), vurgu: true, ikon: IKON_OZET.posta, aciklama: "Kullanılabilen posta kutusu" },
    { etiket: "Dondurulmuş", deger: say.dondurulmus.toLocaleString("tr-TR"), ton: say.dondurulmus ? "#E6F0FF" : "var(--kb-notr-acik, #F6F7F4)", ikon: IKON_OZET.kar, aciklama: "Giriş ve gönderim kapalı" },
    { etiket: "Hesabı olmayan", deger: say.hesapsiz.toLocaleString("tr-TR"), ton: say.hesapsiz ? "#FFF1D1" : "var(--kb-notr-acik, #F6F7F4)", ikon: IKON_OZET.kisiYok, aciklama: "Posta kutusu açılmamış ekip üyesi" },
    { etiket: "Disk kullanımı", deger: say.kullanim ? boyutMetni(say.kullanim) : "0", ton: "var(--kb-notr-acik, #F6F7F4)", ikon: IKON_OZET.disk, aciklama: "Bütün kutuların toplamı" },
  ];

  /* hesap ayrıntısı */
  const secSatir = b.hesapSec ? satirlar.find((s) => s.anahtar === b.hesapSec) ?? null : null;
  const ad = secSatir ? hesapAyrintisi(b, secSatir, {
    hazir: o.hazir, alan, gonderim: o.gonderim, kutuyuAc: o.kutuyuAc, sekmeyeGec: o.sekmeyeGec, hesapAc, parolaGoster, kasaMi, kullanimda,
    adresliSil, listeDuzenle, kisiEtiketi, hesapEtiketi, kisiHesaplari, hesapsizPersonel, ben: ben?.id ?? "",
  }) : { open: false };

  /* davet (66: panelin tek davet ekranı, tam sayfa; davetlinin ekranının önizlemesi yok) */
  const alinmis = [...new Set([...durum.hesaplar.flatMap((h) => [h.adres, ...h.takmaAdlar]), ...durum.listeler.map((l) => l.adres)].map((a) => a.split("@")[0] ?? a))];
  const davetNode = b.davet ? (
    <DavetAkisi api={api} roller={yn.roller ?? []} alinmis={alinmis} ilkPosta={alan ? "secsin" : "yok"} kapat={() => b.setDavet(false)}
      bitti={() => { void Promise.resolve(api.yenile()); }} />
  ) : null;

  return {
    ozet, rows, acQuick, ad, openInvite, davetNode,
  };
}

/* ── hesap ayrıntısı ─────────────────────────────────────────────── */

function hesapAyrintisi(b: Baglam, s: HesapSatiri, o: {
  hazir: boolean; alan: string; gonderim: GonderimSatiri[]; kutuyuAc: (adres: string) => void; sekmeyeGec: (s: Sekme) => void;
  hesapAc: (k: PostaKisi | null) => void; parolaGoster: (adres: string, p: string) => void; kasaMi: () => boolean; kullanimda: (adres: string) => boolean;
  adresliSil: (adres: string, baslik: string, govde: string, tur: string) => void; listeDuzenle: (l: PostaListesi, a: "alicilar" | "aciklama") => void;
  kisiEtiketi: (p: PostaKisi) => string; hesapEtiketi: (h: PostaHesabi) => string; kisiHesaplari: PostaHesabi[]; hesapsizPersonel: PostaKisi[]; ben: string;
}) {
  const { api, durum, yn, kutular } = b;
  const modal = (c: ModalAyari) => api.modal(c);
  const q = (label: string, icon: string, fn: () => void, ton?: "lime" | "red") => ({
    label, icon, bg: ton === "red" ? RENK.kirmiziZ : ton === "lime" ? RENK.acik : RENK.zemin, fg: ton === "red" ? RENK.kirmizi : RENK.koyu, fn,
  });
  const row = (k: string, v: string, icon: string, fn?: () => void) => ({ k, v, icon, fn: fn ?? (() => undefined), edit: !!fn, cur: fn ? "pointer" : "default", hov: fn ? "var(--kb-notr-acik, #F6F7F4)" : "transparent" });
  const tg = (label: string, desc: React.ReactNode, on: boolean, fn: () => void, edit?: () => void) => ({
    label, desc, on, track: on ? RENK.koyu : "#C9CCC5", x: on ? "20px" : "0px", hasEdit: !!edit && on, edit: edit ?? (() => undefined), fn,
  });
  const ortak = {
    open: true, l: s.harf, name: s.ad, role: s.rolAdi, addr: s.adres, stL: s.durum.etiket, stBg: s.durum.bg, stFg: s.durum.fg,
    useTxt: "", usePct: "2%", useC: RENK.koyu, sets: [] as unknown[], aliases: [] as unknown[], addAlias: () => undefined, recent: [] as unknown[],
    noRecent: true, allLog: () => undefined, info: [] as unknown[], quick: [] as unknown[],
  };

  /* hesabı olmayan personel */
  if (s.tur === "personel" && s.kisi) {
    const p = s.kisi;
    return {
      ...ortak, hasBox: false, noBox: true, kutuMu: false,
      noBoxDesc: o.hazir ? "Hesabı şimdi açabilirsin." : "Posta sunucusu bağlı değil (Ayarlar › E-posta).",
      quick: o.hazir ? [q("Hesap aç", IC.plus, () => o.hesapAc(p), "lime")] : [q("Ayarlar", IC.globe, () => api.go("settings", "tab:mail"))],
    };
  }

  /* dağıtım listesi */
  if (s.tur === "liste" && s.liste) {
    const l = s.liste;
    const ilk = l.alicilar.slice(0, 6).join(", ");
    return {
      ...ortak, hasBox: true, noBox: false, kutuMu: false, noBoxDesc: "",
      quick: [q("Alıcılar", IC.users, () => o.listeDuzenle(l, "alicilar"), "lime"),
        q("Sil", IC.trash, () => o.adresliSil(l.adres, "Dağıtım listesi silinsin mi?", `${l.adres} posta sunucusundan silinir; bu adrese gelen postalar geri döner.`, "liste_sil"), "red")],
      info: [
        row("E-posta adresi", l.adres, IC.at),
        row("Açıklama", l.aciklama ?? "—", IC.edit, () => o.listeDuzenle(l, "aciklama")),
        row("Alıcılar", l.alicilar.length ? `${l.alicilar.length.toLocaleString("tr-TR")} alıcı · ${ilk}${l.alicilar.length > 6 ? " …" : ""}` : "Alıcı yok", IC.users, () => o.listeDuzenle(l, "alicilar")),
      ],
    };
  }

  const h = s.hesap;
  if (!h) return { open: false };
  const a0 = yn.ayrinti[h.adres];
  const a: PostaAyrinti | null = a0 && !("hata" in a0) ? a0 : null;
  const bekleyen = (a?.bekleyen ?? false) || s.bekliyor;
  const kisi = h.tur === "kisi";
  const korunan = h.korunan;
  const durumRozet = bekleyen ? { etiket: "İşleniyor", bg: "#FFF4CC", fg: "#6B4E00" } : s.durum;
  /* ekranda süren iş varsa yenisi açılmaz; sunucuda süren iş (ör. kuralların okunması) bitene dek komut kendisi bekler */
  const engel = (): boolean => {
    if (yn.mesgul) { api.toast("info", "Önceki işlem sürüyor", "Bitmesini bekleyin"); return true; }
    return false;
  };
  const is = (f: () => void) => () => { if (!engel()) f(); };

  /* web postasında aç */
  const kb = kutular.kutular.find((k) => k.adres === h.adres) ?? null;
  const benim = h.kullanici?.id === o.ben;
  const kutuAc = kb && !kb.kilitli && !(kisi && h.dondurma && benim)
    ? q(baskasininKutusu(kb) ? "Kutuyu görüntüle" : "Kutuyu aç", baskasininKutusu(kb) ? IC.eye : IC.mail, () => o.kutuyuAc(h.adres)) : null;

  const parola = () => {
    if (!o.kasaMi()) return;
    modal({
      title: "Parolayı değiştir", icon: IC.key, tone: "neutral", confirm: "Değiştir ve kopyala",
      body: `${h.adres} için yeni parola. Telefon ve Outlook bağlantıları yeniden giriş ister. Parola bir kez gösterilir.`,
      fields: [{ key: "p", label: "Yeni parola", type: "text", value: parolaUret() }],
      onConfirm: (v) => {
        const p = deger(v, "p"), pd = parolaDenetle(p);
        if (pd) return { errors: { p: pd } };
        void (async () => {
          let sifre: string;
          try { sifre = await parolaSifrele(durum.kasa, p); } catch (e) { api.toast("error", "Parola şifrelenemedi", hata(e)); return; }
          const kopyalandi = await kopyala(p);
          const ok = await yn.uygula({ tur: "sifre", adres: h.adres, sifre }, kopyalandi ? "Parola değişti (panoya kopyalandı)" : "Parola değişti");
          if (ok && !kopyalandi) o.parolaGoster(h.adres, p);
        })();
        return undefined;
      },
    });
  };
  const adresDegis = () => modal({
    title: "Adresi değiştir", icon: IC.at, tone: "neutral", confirm: "Değiştir",
    body: `${h.adres} için yeni adres. Postalar, klasörler ve kurallar korunur.`,
    fields: [{ key: "y", label: `Yeni adres · @${o.alan} öncesi`, type: "text", value: "", placeholder: h.adres.split("@")[0] },
      { key: "eski", label: "Eski adres", type: "seg", value: "Takma ad olarak kalsın", options: ["Takma ad olarak kalsın", "Kaldırılsın"] }],
    onConfirm: (v) => {
      const y = deger(v, "y").trim().toLowerCase().replace(/@.*$/, ""), hh = yerelAdDenetle(y), yeni = `${y}@${o.alan}`;
      if (hh) return { errors: { y: hh } };
      if (yeni === h.adres) return { errors: { y: "Bu zaten kutunun adresi" } };
      if (o.kullanimda(yeni)) return { errors: { y: "Bu adres kullanılıyor" } };
      void yn.uygula({ tur: "ad_degistir", adres: h.adres, yerel: y, eskiyi_tut: deger(v, "eski") !== "Kaldırılsın" }, "Adres değişti")
        .then((ok) => { if (ok) b.setHesapSec(`a:${yeni}`); });
      return undefined;
    },
  });
  const gorunenAd = () => modal({
    title: "Görünen ad", icon: IC.edit, tone: "neutral", confirm: "Kaydet",
    fields: [{ key: "ad", label: "Görünen ad", type: "text", value: h.gorunenAd ?? "" }],
    onConfirm: (v) => {
      const x = deger(v, "ad").trim();
      if (!x) return { errors: { ad: "Görünen ad gerekli" } };
      if (x.length > 120) return { errors: { ad: "En çok 120 karakter" } };
      void yn.uygula({ tur: "gorunen_ad", adres: h.adres, ad: x }, "Görünen ad değişti");
      return undefined;
    },
  });
  const kota = () => modal({
    title: "Kutu kotası", icon: IC.db, tone: "neutral", confirm: "Kaydet",
    body: `Kutunun disk sınırı (MB). 0: sınırsız. Rol öntanımı: yazar ${(durum.baglanti?.kotaYazarMb ?? 2048).toLocaleString("tr-TR")} MB, editör ve yönetici ${(durum.baglanti?.kotaEditorMb ?? 5120).toLocaleString("tr-TR")} MB.`,
    fields: [{ key: "mb", label: "Kota (MB)", type: "text", value: h.kotaBayt ? String(Math.round(h.kotaBayt / 1024 / 1024)) : "0" }],
    onConfirm: (v) => {
      const x = deger(v, "mb").trim();
      if (!/^\d{1,7}$/.test(x) || Number(x) > 1048576) return { errors: { mb: "0–1048576 MB" } };
      void yn.uygula({ tur: "kota", adres: h.adres, mb: Number(x) }, "Kota değişti");
      return undefined;
    },
  });
  const dondur = () => modal({
    title: "Hesabı dondur", icon: IC.lock, tone: "danger", confirm: "Dondur",
    body: `${h.adres}: dondurma kaldırılınca hesap eskisi gibi çalışır.`,
    fields: [{ key: "kip", label: "Nasıl", type: "seg", value: "Giriş ve gönderim kapansın", options: ["Giriş ve gönderim kapansın", "Tamamen dondur"] }],
    onConfirm: (v) => {
      void yn.uygula({ tur: "dondur", adres: h.adres, kip: deger(v, "kip") === "Tamamen dondur" ? "tam" : "giris" }, "Hesap donduruldu");
      return undefined;
    },
  });
  const coz = () => onayla(api, "Dondurma kaldırılsın mı?", "", "Kaldır",
    () => void yn.uygula({ tur: "coz", adres: h.adres }, "Hesap açıldı"), "neutral");
  const sahip = () => {
    const adaylar = [...(h.kullanici ? [{ id: h.kullanici.id, ad: h.kullanici.ad, rol: h.kullanici.rol, eposta: h.kullanici.eposta }] : []), ...o.hesapsizPersonel];
    const sec = ["Kimseye bağlı değil", ...adaylar.map(o.kisiEtiketi)];
    modal({
      title: "Hesabın sahibi", icon: IC.user, tone: "neutral", confirm: "Kaydet",
      body: `${h.adres} hangi personelin? Sahibi kutuyu Mail'de kendi kutusu olarak görür; yöneticiler de Mail'den açıp okuyabilir.`,
      fields: [{ key: "k", label: "Personel", type: "select", value: h.kullanici ? sec[1] : sec[0], options: sec }],
      onConfirm: (v) => {
        const i = sec.indexOf(deger(v, "k"));
        const yeni = i > 0 ? adaylar[i - 1]!.id : null;
        if (yeni !== (h.kullanici?.id ?? null)) void yn.kutuAta(h.adres, yeni);
        return undefined;
      },
    });
  };
  const gruplar = durum.hesaplar.filter((x) => x.kaynak === "stalwart" && x.tur === "grup");
  const grupEtiketi = (g: PostaHesabi) => `${g.gorunenAd ?? g.adres.split("@")[0]} · ${g.adres}`;
  const uyelikler = () => {
    const sec = gruplar.map(grupEtiketi);
    const simdi = gruplar.filter((g) => h.gruplar.includes(g.adres)).map(grupEtiketi);
    modal({
      title: "Ortak kutular", icon: IC.users, tone: "neutral", confirm: "Kaydet", body: `${h.adres} hangi ortak kutuları açabilsin?`,
      fields: [{ key: "g", label: "Ortak kutular", type: "checks", value: simdi, options: sec }],
      onConfirm: (v) => {
        const yeni = new Set(secimler(v, "g"));
        const ekle = gruplar.filter((g) => yeni.has(grupEtiketi(g)) && !h.gruplar.includes(g.adres));
        const cikar = gruplar.filter((g) => !yeni.has(grupEtiketi(g)) && h.gruplar.includes(g.adres));
        void (async () => {
          for (const g of ekle) await yn.uygula({ tur: "grup_uye", adres: g.adres, uye: h.adres, ekle: true }, `Üye eklendi: ${g.adres}`);
          for (const g of cikar) await yn.uygula({ tur: "grup_uye", adres: g.adres, uye: h.adres, ekle: false }, `Üyelikten çıkarıldı: ${g.adres}`);
          await yn.ayrintiYukle(h.adres);
        })();
        return undefined;
      },
    });
  };
  const uyeler = () => {
    const sec = o.kisiHesaplari.map(o.hesapEtiketi);
    const simdi = o.kisiHesaplari.filter((k) => k.gruplar.includes(h.adres));
    modal({
      title: "Üyeler", icon: IC.users, tone: "neutral", confirm: "Kaydet", body: `${h.adres} kutusunu açabilecek kişiler.`,
      fields: [{ key: "u", label: "Üyeler", type: "checks", value: simdi.map(o.hesapEtiketi), options: sec }],
      onConfirm: (v) => {
        const yeni = new Set(secimler(v, "u"));
        const ekle = o.kisiHesaplari.filter((k) => yeni.has(o.hesapEtiketi(k)) && !k.gruplar.includes(h.adres));
        const cikar = simdi.filter((k) => !yeni.has(o.hesapEtiketi(k)));
        void (async () => {
          for (const k of ekle) await yn.uygula({ tur: "grup_uye", adres: h.adres, uye: k.adres, ekle: true }, `Üye eklendi: ${k.adres}`);
          for (const k of cikar) await yn.uygula({ tur: "grup_uye", adres: h.adres, uye: k.adres, ekle: false }, `Üyelikten çıkarıldı: ${k.adres}`);
        })();
        return undefined;
      },
    });
  };
  /* 61: kutuyu sil — tipli pencere (neyin silineceği, "anladım" kutucuğu; adres yazdırılmaz) */
  const sil = () => b.setKutuSil({ adres: h.adres, ortak: !kisi });
  /* 61: kutuyu kullananlar (sahibin yanında bağlanan kişiler: tam erişim ya da yalnız okuma) */
  const kullananlar = () => b.setErisim(h.adres);
  const takmaEkle = () => modal({
    title: "Takma ad ekle", icon: IC.at, tone: "neutral", confirm: "Ekle", body: `Bu adrese gelen postalar ${h.adres} kutusuna düşer; ayrı parolası olmaz.`,
    fields: [{ key: "t", label: `Takma ad · @${o.alan} öncesi`, type: "text", value: "", placeholder: "ekonomi" }],
    onConfirm: (v) => {
      const t = deger(v, "t").trim().toLowerCase().replace(/@.*$/, ""), hh = yerelAdDenetle(t);
      if (hh) return { errors: { t: hh } };
      if (o.kullanimda(`${t}@${o.alan}`)) return { errors: { t: "Bu adres kullanılıyor" } };
      void yn.uygula({ tur: "takma_ekle", adres: h.adres, yerel: t }, "Takma ad eklendi");
      return undefined;
    },
  });

  /* kurallar */
  const yon = a?.yonlendirmeler ?? [];
  const oy = a?.otomatikYanit ?? null;
  const yakalaBurada = durum.yakala === h.adres;
  const okundu = !!a?.kuralEszitleme;
  const okunuyor = !a || !okundu;
  /* 30y: kurallar okunurken metin yerine iskelet */
  const kuralIskeleti = <span aria-hidden className="kb-isk" style={{ display: "inline-block", width: 140, height: 9, verticalAlign: "middle" }} />;
  const yonlendirmeEkle = () => modal({
    title: "Kişisel adrese yönlendir", icon: IC.send, tone: "neutral", confirm: "Yönlendir",
    body: `${h.adres} kutusuna gelen postaların kopyası bu adrese gider.`,
    fields: [{ key: "a", label: "Yönlendirilecek adres", type: "email", value: yon.length ? "" : a?.kullanici?.eposta ?? "", placeholder: "E-posta adresi" },
      { key: "k", label: "Kutuda kopya", type: "seg", value: "Kutuda da kalsın", options: ["Kutuda da kalsın", "Yalnız hedefe gitsin"] }],
    onConfirm: (v) => {
      const x = deger(v, "a").trim().toLowerCase();
      if (!epostaGecerli(x)) return { errors: { a: "Geçerli bir e-posta adresi yaz" } };
      if (x === h.adres || h.takmaAdlar.includes(x)) return { errors: { a: "Kutu kendi adresine yönlendirilemez" } };
      if (yon.some((y) => y.hedef === x)) return { errors: { a: "Bu adrese zaten yönlendiriliyor" } };
      void yn.uygula({ tur: "yonlendirme_ekle", adres: h.adres, hedef: x, kopya: deger(v, "k") !== "Yalnız hedefe gitsin" }, "Yönlendirme eklendi");
      return undefined;
    },
  });
  const yonlendirmeKapat = () => onayla(api, "Yönlendirme kapatılsın mı?", "", "Kapat", () => void (async () => {
    for (const y of yon) await yn.uygula({ tur: "yonlendirme_sil", adres: h.adres, hedef: y.hedef }, "Yönlendirme kaldırıldı");
  })(), "neutral");
  const BITIS: Array<[string, number | null]> = [["Süresiz", null], ["1 gün", 1], ["3 gün", 3], ["1 hafta", 7], ["2 hafta", 14], ["1 ay", 30]];
  const yanitDuzenle = () => modal({
    title: "Otomatik yanıt", icon: IC.mail, tone: "neutral", confirm: "Kaydet", body: `${h.adres} kutusuna yazanlara hazır bir yanıt gider (izin ve tatil dönemleri için).`,
    fields: [
      { key: "k", label: "Konu", type: "text", value: oy?.konu ?? "Ofis dışındayım" },
      { key: "g", label: "Yanıt metni", type: "area", value: oy?.govde ?? "Merhaba, şu an ofis dışındayım. Döndüğümde yanıtlayacağım." },
      { key: "b", label: "Bitiş", type: "select", value: "Süresiz", options: BITIS.map(([x]) => x) },
    ],
    onConfirm: (v) => {
      const k = deger(v, "k").replace(/[\r\n]+/g, " ").trim(), g = deger(v, "g").trim();
      if (!k || k.length > 200) return { errors: { k: "Konu 1–200 karakter" } };
      if (!g || g.length > 5000) return { errors: { g: "Yanıt 1–5000 karakter" } };
      const gun = BITIS.find(([x]) => x === deger(v, "b"))?.[1] ?? null;
      void yn.uygula({ tur: "yanit_kaydet", adres: h.adres, konu: k, govde: g, ...(gun ? { bitis: new Date(Date.now() + gun * 86_400_000).toISOString() } : {}) }, "Otomatik yanıt kaydedildi");
      return undefined;
    },
  });
  const yanitKapat = () => onayla(api, "Otomatik yanıt kapatılsın mı?", "", "Kapat",
    () => void yn.uygula({ tur: "yanit_sil", adres: h.adres }, "Otomatik yanıt kapatıldı"), "neutral");
  const yakala = () => (yakalaBurada
    ? onayla(api, "Tümünü yakala kapatılsın mı?", "", "Kapat", () => void yn.uygula({ tur: "yakala_sil", adres: h.adres }, "Tümünü yakala kapatıldı"), "neutral")
    : onayla(api, "Tümünü yakala bu kutuda açılsın mı?", durum.yakala ? `${durum.yakala} kutusundaki kapanır.` : "",
      "Aç", () => void yn.uygula({ tur: "yakala_ekle", adres: h.adres }, "Tümünü yakala açıldı"), "neutral"));
  const kuralGerek = (f: () => void) => () => { if (okunuyor) { api.toast("info", "Kurallar okunuyor", "Birkaç saniye sonra yeniden dene"); return; } if (!engel()) f(); };

  /* 61: posta parolası yalnız sahipte (sunucu da reddeder) */
  const sahipRolu = durum.sahipRolu;
  const quick = [
    kutuAc,
    q("Kullananlar", IC.users, is(kullananlar)),
    kisi && sahipRolu ? q("Parola", IC.key, is(parola)) : !kisi ? q("Üyeler", IC.users, is(uyeler)) : null,
    !korunan ? q("Adresi değiştir", IC.edit, is(adresDegis)) : null,
    kisi && !h.dondurma && !korunan ? q("Dondur", IC.lock, is(dondur)) : null,
    kisi && h.dondurma ? q("Dondurmayı kaldır", IC.unlock, is(coz), "lime") : null,
    /* 61: kutu doğrudan silinir (pencere neyin gideceğini söyler; "anladım" kutucuğu) */
    !korunan ? q("Kutuyu sil", IC.trash, is(sil), "red") : null,
  ].filter((x): x is ReturnType<typeof q> => x !== null);
  const kullananMetni = `${h.kullanici ? `${h.kullanici.ad} (sahibi)` : "Sahibi yok"}${h.erisimSayisi ? ` · ${h.erisimSayisi.toLocaleString("tr-TR")} kişi bağlı` : " · başka kimse bağlı değil"}`;

  const sunucuAdi = (() => { try { return durum.baglanti?.sunucu ? new URL(durum.baglanti.sunucu).hostname : null; } catch { return null; } })();
  const kotaY = kotaMetni(h.kullanimBayt, h.kotaBayt);
  const sinir = durum.baglanti?.gonderimSiniri ?? 0;
  const tarih = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) : "—");
  const grupAdlari = (a?.grupBilgi ?? []).map((g) => g.gorunenAd ?? g.adres).join(", ");
  const info = kisi ? [
    row("E-posta adresi", h.adres, IC.at, korunan ? undefined : is(adresDegis)),
    row("Kişi", h.kullanici ? `${h.kullanici.ad}${a?.kullanici?.eposta ? ` · ${a.kullanici.eposta}` : ""}` : "Kimseye bağlı değil", IC.user, is(sahip)),
    row("Kutuyu kullananlar", kullananMetni, IC.users, is(kullananlar)),
    row("Görünen ad", h.gorunenAd ?? "—", IC.edit, is(gorunenAd)),
    row("Kutu kotası", h.kotaBayt ? boyutMetni(h.kotaBayt) : "Sınırsız", IC.db, is(kota)),
    row("Ortak kutular", grupAdlari || (h.gruplar.length ? h.gruplar.join(", ") : "Yok"), IC.users, gruplar.length ? is(uyelikler) : undefined),
    ...(a?.listeAdresleri.length ? [row("Dağıtım listeleri", a.listeAdresleri.join(", "), IC.list)] : []),
    row("Gönderim sınırı", sinir > 0 ? `Saatte ${sinir.toLocaleString("tr-TR")} posta · web postasında saatte 30, günde 300` : "Web postasında saatte 30, günde 300", IC.send),
    /* 61: parolayı yalnız sahip bilir; telefon ve Outlook bağlantı bilgisi yalnız ona */
    ...(sahipRolu ? [row("Telefon ve Outlook", sunucuAdi ? `${sunucuAdi} · kullanıcı adı tam adres · IMAP 993 · SMTP 465` : "Posta sunucusu bağlı değil", IC.device)] : []),
    ...(h.olusturma ? [row("Açılış", tarih(h.olusturma), IC.cal)] : []),
    ...(korunan ? [row("Koruma", h.sistem ? "Sistem postası göndereni — silinmez, dondurulmaz" : h.rol === "yonetici" ? "Sunucu yöneticisi — silinmez" : "Korunuyor — silinmez", IC.shield)] : []),
  ] : [
    row("E-posta adresi", h.adres, IC.at, korunan ? undefined : is(adresDegis)),
    row("Adı", h.gorunenAd ?? "—", IC.edit, is(gorunenAd)),
    row("Üyeler", a?.uyeler?.length ? a.uyeler.map((u) => u.gorunenAd ?? u.adres).join(", ") : "Üye yok (yalnız yöneticiler açabilir)", IC.users, is(uyeler)),
    row("Kutuyu kullananlar", h.erisimSayisi ? `${h.erisimSayisi.toLocaleString("tr-TR")} kişi bağlı (posta hesabı gerekmez)` : "Başka kimse bağlı değil", IC.users, is(kullananlar)),
    row("Kutu kotası", h.kotaBayt ? boyutMetni(h.kotaBayt) : "Sınırsız", IC.db, is(kota)),
    ...(sahipRolu ? [row("Telefon ve Outlook", "Üyeler kendi hesaplarıyla açar (paylaşılan klasör)", IC.device)] : []),
    ...(h.olusturma ? [row("Açılış", tarih(h.olusturma), IC.cal)] : []),
  ];

  const yonDesc = yon.map((y) => `${y.hedef}${y.kopyaTut ? "" : " · kutuda kopya kalmaz"}`).join(", ");
  const sets = [
    tg("Kişisel adrese yönlendir", okunuyor ? kuralIskeleti : yonDesc, yon.length > 0, kuralGerek(yon.length ? yonlendirmeKapat : yonlendirmeEkle),
      yon.length && yon.length < 5 ? kuralGerek(yonlendirmeEkle) : undefined),
    tg("Otomatik yanıt", okunuyor ? kuralIskeleti : oy ? `“${oy.konu}”${oy.bitis ? ` · ${new Date(oy.bitis).toLocaleDateString("tr-TR")} tarihine kadar` : ""}` : "", !!oy,
      kuralGerek(oy ? yanitKapat : yanitDuzenle), kuralGerek(yanitDuzenle)),
    tg("Tümünü yakala", !yakalaBurada && durum.yakala ? `${durum.yakala} kutusunda açık` : "", yakalaBurada, is(yakala)),
  ];
  const takma = a?.takmaAyrinti.map((t) => t.adres) ?? h.takmaAdlar;
  const aliases = takma.map((t) => ({
    addr: t,
    remove: is(() => onayla(api, "Takma ad kaldırılsın mı?", "", "Kaldır",
      () => void yn.uygula({ tur: "takma_sil", adres: h.adres, takma: t }, "Takma ad kaldırıldı"))),
  }));
  const son = o.gonderim.filter((g) => g.kutu === h.adres).slice(0, 4).map((g) => ({
    subject: `Giden · ${g.alici.toLocaleString("tr-TR")} alıcı${g.disAlici ? ` (${g.disAlici} kurum dışı)` : ""}`,
    line: [g.kisi, g.ek ? `${g.ek} ek` : "", g.boyut ? boyutMetni(g.boyut) : "", g.reddedilen ? `${g.reddedilen} reddedildi` : ""].filter(Boolean).join(" · "),
    time: postaZamani(g.zaman).uzun, dBg: g.reddedilen ? RENK.kirmiziZ : RENK.sec, dIcon: IC.out,
    open: () => { b.setSekme("audit"); b.setHesapSec(null); b.setAu((x) => ({ ...x, tab: "traffic", sec: g.id })); },
  }));

  return {
    ...ortak, stL: durumRozet.etiket, stBg: durumRozet.bg, stFg: durumRozet.fg,
    role: `${s.rolAdi}${h.sistem ? " · sistem göndereni" : ""}`,
    hasBox: true, noBox: false, kutuMu: true, noBoxDesc: "",
    quick, info, sets, aliases, addAlias: is(takmaEkle),
    useTxt: kotaY.metin, usePct: `${Math.max(2, kotaY.yuzde ?? 0)}%`, useC: (kotaY.yuzde ?? 0) >= 90 ? "#CB272F" : RENK.koyu,
    recent: son, noRecent: !son.length,
    allLog: () => { b.setSekme("audit"); b.setHesapSec(null); b.setAu((x) => ({ ...x, tab: "traffic", sec: null, kutu: h.adres, q: "", aralik: "hepsi", dis: false, red: false })); },
  };
}

/* ── denetim kaydı ───────────────────────────────────────────────── */

function denetimGorunumu(b: Baglam, o: { gonderim: GonderimSatiri[]; kayitlar: KayitSatiri[]; sekmeyeGec: (s: Sekme) => void; kutuyuAc: (adres: string) => void }) {
  const { api, au, yn, kutular, durum } = b;
  const aSet = (p: Partial<Denetim>) => b.setAu((x) => ({ ...x, ...p }));
  const islemler = yonetimIslemleri(o.kayitlar);
  const suz = gonderimSuz(o.gonderim, { q: au.q, kutu: au.kutu, aralik: au.aralik, dis: au.dis, red: au.red });
  const oz = gonderimOzeti(o.gonderim);
  const kisiAdi = (adres: string) => durum.hesaplar.find((h) => h.adres === adres)?.kullanici?.ad ?? durum.hesaplar.find((h) => h.adres === adres)?.gorunenAd ?? adres;
  const seg = (secenek: Array<[Denetim["tab"], string]>) => secenek.map(([k, label]) => ({
    label, pick: () => aSet({ tab: k, sec: null }), bg: au.tab === k ? RENK.koyu : "transparent", fg: au.tab === k ? "#fff" : RENK.koyu,
  }));
  const chip = (label: string, on: boolean, pick: () => void, ml = "0") => ({ label, pick, bg: on ? RENK.koyu : "#fff", fg: on ? "#fff" : RENK.koyu, bd: on ? RENK.koyu : "#C9CCC5", ml });
  const pill = (t: string, bg: string, fg: string) => ({ t, bg, fg });
  const gPills = (g: GonderimSatiri) => [
    pill("Giden", RENK.zemin, RENK.koyu),
    ...(g.disAlici ? [pill("Kurum dışı", "#FFF1D1", "#6B4E00")] : []),
    ...(g.reddedilen ? [pill(`${g.reddedilen} reddedildi`, RENK.kirmiziZ, RENK.kirmizi)] : []),
    ...(g.ek ? [pill(`${g.ek} ek`, RENK.zemin, RENK.gri)] : []),
  ];
  const rows = suz.map((g) => ({
    subject: `Giden · ${g.alici.toLocaleString("tr-TR")} alıcı`, line: `${g.kisi} <${g.kutu}>`, pills: gPills(g), time: postaZamani(g.zaman).uzun,
    dBg: g.reddedilen ? RENK.kirmiziZ : RENK.sec, dIcon: IC.out, open: () => aSet({ sec: g.id }),
  }));
  const kutuSec = [...new Set(o.gonderim.map((g) => g.kutu))].sort((x, y) => x.localeCompare(y, "tr"));
  const aq = au.aq.trim().toLocaleLowerCase("tr");
  const acts = islemler.filter((s) => (au.kat === "hepsi" || islemKategorisi(s.eylem) === au.kat)
    && (!aq || `${s.kisi} ${eylemAdi(s.eylem)} ${s.hedef} ${s.sebep ?? ""}`.toLocaleLowerCase("tr").includes(aq))).map((s) => ({
    who: s.kisi, action: eylemAdi(s.eylem), target: s.hedef && s.hedef !== "-" ? s.hedef : "—", reason: s.sebep ?? "", hasReason: !!s.sebep,
    time: postaZamani(s.zaman).uzun, ip: s.ip ?? "—", dot: islemRengi(s.eylem),
  }));
  const csv = () => {
    const trafik = au.tab === "traffic";
    const t = (iso: string | null) => (iso ? new Date(iso).toLocaleString("tr-TR") : "");
    const veri: Array<Array<string | number>> = trafik
      ? [["Zaman", "Personel", "Kutu", "Alıcı sayısı", "Kurum dışı alıcı", "Ek", "Boyut (bayt)", "Reddedilen"],
        ...suz.map((g) => [t(g.zaman), g.kisi, g.kutu, g.alici, g.disAlici ?? "", g.ek, g.boyut, g.reddedilen])]
      : [["Zaman", "Kim", "İşlem", "Hedef", "Gerekçe", "IP"], ...islemler.filter((s) => au.kat === "hepsi" || islemKategorisi(s.eylem) === au.kat)
        .map((s) => [t(s.zaman), s.kisi, eylemAdi(s.eylem), s.hedef, s.sebep ?? "", s.ip ?? ""])];
    if (veri.length < 2) { api.toast("error", "Dışa aktarılacak kayıt yok"); return; }
    const ok = csvIndir(veri, trafik ? "posta-gonderimleri.csv" : "posta-yonetim-islemleri.csv");
    api.toast(ok ? "success" : "error", ok ? "CSV hazırlandı" : "İndirme başlatılamadı", ok ? `${veri.length - 1} kayıt · içerik metni yok` : "Tarayıcı indirmeye izin vermedi");
  };

  /* gönderim ayrıntısı */
  const g = au.sec ? o.gonderim.find((x) => x.id === au.sec) ?? null : null;
  let td: Record<string, unknown> = { open: false };
  if (g) {
    const kb = kutular.kutular.find((k) => k.adres === g.kutu) ?? null;
    const satir = durum.hesaplar.find((h) => h.adres === g.kutu) ?? null;
    const r = (k: string, v: string, icon: string, c = "#0E0F0C") => ({ k, v, icon, c });
    td = {
      open: true, subject: `Giden · ${g.alici.toLocaleString("tr-TR")} alıcı`, line: `${g.kisi} <${g.kutu}>`, pills: gPills(g), dBg: g.reddedilen ? RENK.kirmiziZ : RENK.sec, dIcon: IC.out,
      /* içerik kayıtta yok: görmek için kutu açılır (başkasının kutusu salt okunur) */
      body: kb && !kb.kilitli ? "Kayıtta konu ve metin yok; postayı görmek için kutuyu aç (Gönderilen klasörü)." : "Kayıtta konu ve metin yok.",
      hasAtt: false, att: [],
      quick: [
        kb && !kb.kilitli ? { label: baskasininKutusu(kb) ? "Kutuyu görüntüle" : "Kutuyu aç", icon: baskasininKutusu(kb) ? IC.eye : IC.mail, bg: RENK.acik, fg: RENK.koyu, fn: () => o.kutuyuAc(kb.adres) } : null,
        satir ? { label: "Hesaba git", icon: IC.user, bg: RENK.zemin, fg: RENK.koyu, fn: () => { b.setSekme("accounts"); b.setHesapSec(`a:${satir.adres}`); b.setAu((x) => ({ ...x, sec: null })); } } : null,
        { label: "Bu kutuyu süz", icon: IC.filter, bg: RENK.zemin, fg: RENK.koyu, fn: () => aSet({ sec: null, kutu: g.kutu, tab: "traffic" }) },
      ].filter(Boolean),
      groups: [
        { title: "Gönderim", rows: [
          r("Kimden", `${g.kisi} <${g.kutu}>`, IC.user), r("Alıcı sayısı", g.alici.toLocaleString("tr-TR"), IC.at),
          r("Kurum dışı alıcı", g.disAlici === null ? "Bilinmiyor (eski kayıt)" : g.disAlici.toLocaleString("tr-TR"), IC.globe),
          r("Tarih", g.zaman ? new Date(g.zaman).toLocaleString("tr-TR") : "—", IC.cal),
          r("Durum", g.reddedilen ? `${g.reddedilen} alıcı reddedildi; diğerleri sunucuya teslim edildi` : "Posta sunucusuna teslim edildi", IC.check, g.reddedilen ? RENK.kirmizi : "#0E0F0C"),
        ] },
        { title: "Teknik kayıt", rows: [
          r("Ek", g.ek ? `${g.ek} dosya` : "Yok", IC.list), r("Boyut", boyutMetni(g.boyut), IC.db),
          r("Tür", g.yanit ? "Yanıt" : g.ilet ? "İletme" : "Yeni posta", IC.send),
          r("İçerik", "Kayıtta adres, konu ve metin yok; görmek için kutuyu aç", IC.lock),
        ] },
      ],
    };
  }

  return {
    au: {
      isTraffic: au.tab === "traffic", isAdmin: au.tab === "admin", csv,
      tabs: seg([["traffic", `Gönderimler · ${o.gonderim.length.toLocaleString("tr-TR")}`], ["admin", `Yönetim işlemleri · ${islemler.length.toLocaleString("tr-TR")}`]]),
      /* 55: ortak özet kartları (Bildirimler › Genel bakış tasarımı) */
      ozet: [
        { etiket: "Bugün giden", deger: oz.bugun.toLocaleString("tr-TR"), vurgu: true, ikon: IKON_OZET.gonder, aciklama: "Bugün gönderilen e-posta" },
        { etiket: "Son 7 gün", deger: oz.hafta.toLocaleString("tr-TR"), ton: "var(--kb-yumusak, #E2F6D5)", ikon: IKON_OZET.takvim, aciklama: "Son 7 günde gönderilen" },
        { etiket: "Kurum dışına", deger: oz.dis.toLocaleString("tr-TR"), ton: "var(--kb-notr-acik, #F6F7F4)", ikon: IKON_OZET.dunya, aciklama: "Başka alan adlarına giden" },
        { etiket: "Reddedilen alıcı", deger: oz.red.toLocaleString("tr-TR"), ton: oz.red ? RENK.kirmiziZ : "var(--kb-notr-acik, #F6F7F4)", ikon: IKON_OZET.engel, aciklama: "Alıcı sunucunun geri çevirdiği" },
      ] satisfies OzetKarti[],
      q: au.q, onQ: (e: Degisim) => aSet({ q: e.target.value }), who: au.kutu, onWho: (e: Degisim) => aSet({ kutu: e.target.value }),
      whoOpts: [{ v: "hepsi", label: "Tüm kutular" }, ...kutuSec.map((k) => ({ v: k, label: `${kisiAdi(k)} · ${k}` }))],
      chips: [
        chip("Tümü", au.aralik === "hepsi" && !au.dis && !au.red, () => aSet({ aralik: "hepsi", dis: false, red: false })),
        chip("Bugün", au.aralik === "bugun", () => aSet({ aralik: au.aralik === "bugun" ? "hepsi" : "bugun" }), "10px"),
        chip("Son 2 gün", au.aralik === "iki", () => aSet({ aralik: au.aralik === "iki" ? "hepsi" : "iki" })),
        chip("Kurum dışı", au.dis, () => aSet({ dis: !au.dis }), "10px"),
        chip("Reddedilen", au.red, () => aSet({ red: !au.red })),
        chip("Yenile", false, () => { if (!yn.kayitYukleniyor) void yn.kayitYukle(); }, "10px"),
      ],
      rows, noRows: !rows.length && !(yn.kayitYukleniyor && !o.gonderim.length),
      iskelet: yn.kayitYukleniyor && !o.gonderim.length ? <ListeIskeleti satir={6} /> : null, clear: () => aSet({ q: "", kutu: "hepsi", aralik: "hepsi", dis: false, red: false }),
      foot: yn.kayitYukleniyor && !o.gonderim.length ? <span aria-hidden className="kb-isk" style={{ display: "inline-block", width: 220, height: 9 }} /> : `${rows.length.toLocaleString("tr-TR")} / ${o.gonderim.length.toLocaleString("tr-TR")} gönderim · panelin web postasından (adres, konu ve metin tutulmaz)`,
      aq: au.aq, onAq: (e: Degisim) => aSet({ aq: e.target.value }),
      cats: ([["hepsi", "Tümü"], ["erisim", "Erişim"], ["hesap", "Hesap"], ["yetki", "Yetki"]] as Array<[Denetim["kat"], string]>)
        .map(([k, label]) => ({ ...chip(label, au.kat === k, () => aSet({ kat: k })) })),
      acts, noActs: !acts.length && !(yn.kayitYukleniyor && !yn.kayitlar?.length),
      actsIskelet: yn.kayitYukleniyor && !yn.kayitlar?.length ? <ListeIskeleti satir={6} simge={10} dolgu="16px 20px" /> : null,
    },
    td,
  };
}
