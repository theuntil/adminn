"use client";
/**
 * Kullanıcılar › kişi, Yazarlar › yazar ve (51) Ekip › ekip üyesi sayfası — tek bileşen, üç giriş, aynı düzen.
 * Bölümler kişinin kendisine göre açılır (nereden gelindiğine göre değil): haber yazabilen ya da haberi olan
 * hesapta Yazarlık, panel rolü olanda Erişim. Giriş yalnız geri dönülecek listeyi belirler.
 *
 *   Başlık: kapak (yoksa sitedeki varsayılan Wise deseni), profil fotoğrafı (yönetici yükler ya da kaldırır), ad,
 *   rol ve dikkat isteyen rozetler (49: sayı kutuları kalktı; son giriş, oturum ve sayılar Genel kartlarında,
 *   satıra basınca ilgili bölüm açılır).
 *   Bölümler (48 — 12 yan yana sekme kafa karıştırıyordu):
 *     Genel · (yazar) Yazarlık [Haberler · Takipçiler] · Etkinlik [Akış · Yorumlar · Beğeniler · Kaydedilenler ·
 *     Takip ettikleri · Şikâyetler] · Güvenlik · (ekip üyesi) Erişim [Roller ve izinler · Kurumsal e-posta]
 *   Seçili bölüm adreste (?sekme=…): yenileyince ve geri gelince aynı yer açılır. Sekmeler ok tuşlarıyla gezilir.
 *
 * Veri: admin_hesap_ayrinti (başlık, durum, sayılar, yetki bayrakları), admin_hesap_liste (sayfalı listeler).
 * Her düğme gerçek bir uca gider; izni olmayana düğme görünmez, sunucu yine denetler.
 */
import React from "react";

import { apiOku, type PanelApi } from "@/components/admin/bildirim/ortak";
import { ekipUyesiMi, kisiAyrintiOku, kimlikMi, yazarMi, type KisiAyrinti } from "@/lib/kisi";
import { R, Bos, IKON, SekmeCubugu, Uyari, Yukleniyor, cagir, dugme, hata, onayOku } from "./ortak";
import KisiBaslik from "./KisiBaslik";
import KisiGenel from "./KisiGenel";
import { Etkinlikler, Haberler, HaberBaglari, Sikayetler, Takipciler, Takipler, Yorumlar } from "./KisiListeler";
import KisiGuvenlik from "./KisiGuvenlik";
import KisiYetkiler from "./KisiYetkiler";
import KisiPosta from "./KisiPosta";
import KisiDuzenle from "./KisiDuzenle";

/** Açılabilecek her yer (bölüm ya da bölümün alt sayfası) */
export type Sekme =
  | "genel" | "haber" | "etkinlik" | "yorum" | "begeni" | "kayit" | "takip" | "takipci" | "sikayet" | "guvenlik" | "yetki" | "posta";
type Bolum = "genel" | "yazarlik" | "etkinlik" | "guvenlik" | "erisim";

const BOLUMU: Record<Sekme, Bolum> = {
  genel: "genel", haber: "yazarlik", takipci: "yazarlik",
  etkinlik: "etkinlik", yorum: "etkinlik", begeni: "etkinlik", kayit: "etkinlik", takip: "etkinlik", sikayet: "etkinlik",
  guvenlik: "guvenlik", yetki: "erisim", posta: "erisim",
};
const SEKMELER = new Set<string>(Object.keys(BOLUMU));

/** Sayfanın açıldığı liste (silince ya da geri dönünce oraya gidilir) */
export type KisiGirisi = "okur" | "yazar" | "ekip";
export const GIRIS_LISTESI: Record<KisiGirisi, string> = { okur: "users", yazar: "authors", ekip: "team" };

export interface KisiBaglami {
  api: PanelApi;
  onay: ReturnType<typeof onayOku>;
  k: KisiAyrinti;
  /** ayrıntıyı sunucudan yeniden oku */
  yenile: () => Promise<void>;
  /** bölüme ya da alt sayfaya geç */
  git: (s: Sekme) => void;
  /** Yazarlık bölümü (haber yazabilen ya da haberi olan) */
  yazar: boolean;
  /** 51: panel rolü olan ekip üyesi (Erişim, künye) */
  ekip: boolean;
  giris: KisiGirisi;
}

type Secenek = { kod: Sekme; ad: string; sayi: number | null };

/** Kişiye göre açılabilecek alt sayfalar (izni olmayan görünmez) */
function altlar(k: KisiAyrinti, yazar: boolean, ekip: boolean): Record<Bolum, Secenek[]> {
  const s = k.sayilar;
  return {
    genel: [],
    yazarlik: yazar ? [
      ...(k.yetki.haber ? [{ kod: "haber" as const, ad: "Haberler", sayi: s.haber }] : []),
      { kod: "takipci", ad: "Takipçiler", sayi: s.takipci },
    ] : [],
    etkinlik: [
      { kod: "etkinlik", ad: "Akış", sayi: null },
      { kod: "yorum", ad: "Yorumlar", sayi: s.yorum },
      { kod: "begeni", ad: "Beğeniler", sayi: s.begeni },
      { kod: "kayit", ad: "Kaydedilenler", sayi: s.kayit },
      { kod: "takip", ad: "Takip ettikleri", sayi: s.takip },
      { kod: "sikayet", ad: "Şikâyetler", sayi: s.sikayetAldi + s.sikayetYapti },
    ],
    guvenlik: [],
    erisim: ekip ? [
      ...(k.yetki.ekip ? [{ kod: "yetki" as const, ad: "Roller ve izinler", sayi: null }] : []),
      ...(k.yetki.posta ? [{ kod: "posta" as const, ad: "Kurumsal e-posta", sayi: null }] : []),
    ] : [],
  };
}

/** Adresteki ?sekme= değeri */
function adrestekiSekme(): Sekme | null {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("sekme");
  return v && SEKMELER.has(v) ? (v as Sekme) : null;
}

/** Seçili yeri adrese yaz (geçmişe yeni kayıt eklemeden; yol aynı kalır) */
function adreseYaz(s: Sekme) {
  try {
    const u = new URL(window.location.href);
    if (s === "genel") u.searchParams.delete("sekme"); else u.searchParams.set("sekme", s);
    const yeni = u.pathname + (u.search ? u.search : "") + u.hash;
    if (yeni !== window.location.pathname + window.location.search + window.location.hash) window.history.replaceState(window.history.state, "", yeni);
  } catch { /* adres yazılamazsa sayfa yine çalışır */ }
}

export default function KisiSayfasi(props: { api?: unknown; rid?: unknown; tur?: unknown; duzenle?: unknown }) {
  const api = React.useMemo(() => apiOku(props.api), [props.api]);
  const onay = React.useMemo(() => onayOku(props.api), [props.api]);
  const id = kimlikMi(props.rid) ? props.rid : "";
  const [k, setK] = React.useState<KisiAyrinti | null>(null);
  const [yukHata, setYukHata] = React.useState<string | null>(null);
  const [sekme, setSekme] = React.useState<Sekme>(() => adrestekiSekme() ?? "genel");
  const [duzenleAcik, setDuzenleAcik] = React.useState(props.duzenle === true);
  const sonAlt = React.useRef<Partial<Record<Bolum, Sekme>>>({});
  const ust = React.useRef<HTMLDivElement>(null);
  const oncekiId = React.useRef(id);

  const yenile = React.useCallback(async () => {
    if (!api || !id) return;
    try {
      const v = kisiAyrintiOku(await cagir(api, "admin_hesap_ayrinti", { p_id: id }));
      if (!v) throw new Error("Kişi okunamadı");
      setK(v);
      setYukHata(null);
    } catch (e) {
      setYukHata(hata(e));
    }
  }, [api, id]);

  React.useEffect(() => {
    /* başka bir kişiye geçilince Genel'den başla (adresteki seçim ilk açılışta geçerli; kimlik sonradan gelirse korunur) */
    if (oncekiId.current !== id) {
      const once = oncekiId.current;
      oncekiId.current = id;
      if (once) { setSekme("genel"); sonAlt.current = {}; }
    }
    setK(null);
    void yenile();
  }, [id, yenile]);
  React.useEffect(() => { if (props.duzenle === true) setDuzenleAcik(true); }, [props.duzenle]);

  const giris: KisiGirisi = props.tur === "yazar" || props.tur === "ekip" ? props.tur : "okur";
  const yazar = !!k && (giris === "yazar" || yazarMi(k));
  const ekip = !!k && ekipUyesiMi(k);
  const secenekler = k ? altlar(k, yazar, ekip) : null;
  /* izni olmayan ya da bu kişide olmayan yer seçiliyse Genel */
  const gecerli = (x: Sekme): boolean => !secenekler ? true
    : x === "genel" || x === "guvenlik" || secenekler[BOLUMU[x]].some((o) => o.kod === x);
  const etkin: Sekme = secenekler && !gecerli(sekme) ? "genel" : sekme;
  const bolum = BOLUMU[etkin];

  React.useEffect(() => {
    if (!k) return;
    sonAlt.current[BOLUMU[etkin]] = etkin; // adresten ya da sayı kutusundan açılan alt sayfa da hatırlanır
    adreseYaz(etkin);
  }, [k, etkin]);

  if (!api) return null;
  if (!id) return <div style={{ padding: 24 }}><Bos simge={IKON.kisi} baslik="Kişi bulunamadı" /></div>;
  if (!k || !secenekler) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {yukHata ? (
          <Uyari ton="kotu">
            {yukHata}{" "}
            <button type="button" onClick={() => void yenile()} style={{ ...dugme("ikincil", true), marginLeft: 8 }}>Yeniden dene</button>
          </Uyari>
        ) : (
          <div style={{ background: "#fff", borderRadius: 24, border: `1px solid ${R.cizgi}`, padding: 24 }}><Yukleniyor satir={5} /></div>
        )}
      </div>
    );
  }

  const bolumler: Array<{ kod: Bolum; ad: string }> = [
    { kod: "genel", ad: "Genel" },
    ...(secenekler.yazarlik.length ? [{ kod: "yazarlik" as const, ad: "Yazarlık" }] : []),
    { kod: "etkinlik", ad: "Etkinlik" },
    { kod: "guvenlik", ad: "Güvenlik" },
    ...(secenekler.erisim.length ? [{ kod: "erisim" as const, ad: "Erişim" }] : []),
  ];
  const sec = (x: Sekme) => {
    if (!gecerli(x)) return;
    sonAlt.current[BOLUMU[x]] = x;
    setSekme(x);
  };
  const bolumSec = (bo: Bolum) => {
    const once = sonAlt.current[bo];
    sec(once && gecerli(once) ? once : bo === "genel" || bo === "guvenlik" ? bo : (secenekler[bo][0]?.kod ?? "genel"));
  };
  const b: KisiBaglami = {
    api, onay, k, yenile, yazar, ekip, giris,
    git: (x) => { sec(x); requestAnimationFrame(() => ust.current?.scrollIntoView({ behavior: "smooth", block: "start" })); },
  };
  const alt = secenekler[bolum];
  const baslik = bolumler.find((x) => x.kod === bolum)?.ad ?? "";

  return (
    <div className="kb-kisi" style={{ display: "flex", flexDirection: "column", gap: 20, color: R.yazi }}>
      <KisiBaslik b={b} duzenle={() => setDuzenleAcik(true)} />
      <div ref={ust} style={{ display: "flex", flexDirection: "column", gap: 16, scrollMarginTop: 80, minWidth: 0 }}>
        <SekmeCubugu kimlik="kisi-bolum" etiket="Kişi bölümleri" tur="ana" secili={bolum} sec={bolumSec}
          secenekler={bolumler.map((x) => ({ kod: x.kod, ad: x.ad }))} />
        <div role="tabpanel" id="kisi-bolum-panel" aria-labelledby={`kisi-bolum-${bolum}`} key={bolum}
          style={{ display: "flex", flexDirection: "column", gap: 16, animation: "pageIn .2s ease", minWidth: 0 }}>
          {alt.length > 1 ? (
            <SekmeCubugu kimlik="kisi-alt" etiket={`${baslik} sayfaları`} tur="alt" secili={etkin} sec={sec} secenekler={alt} />
          ) : null}
          <div role={alt.length > 1 ? "tabpanel" : undefined} id={alt.length > 1 ? "kisi-alt-panel" : undefined}
            aria-labelledby={alt.length > 1 ? `kisi-alt-${etkin}` : undefined} key={etkin} style={{ minWidth: 0 }}>
            {etkin === "genel" ? <KisiGenel b={b} /> : null}
            {etkin === "haber" ? <Haberler b={b} /> : null}
            {etkin === "takipci" ? <Takipciler b={b} /> : null}
            {etkin === "etkinlik" ? <Etkinlikler b={b} /> : null}
            {etkin === "yorum" ? <Yorumlar b={b} /> : null}
            {etkin === "begeni" ? <HaberBaglari b={b} tur="begeni" /> : null}
            {etkin === "kayit" ? <HaberBaglari b={b} tur="kayit" /> : null}
            {etkin === "takip" ? <Takipler b={b} /> : null}
            {etkin === "sikayet" ? <Sikayetler b={b} /> : null}
            {etkin === "guvenlik" ? <KisiGuvenlik b={b} /> : null}
            {etkin === "yetki" ? <KisiYetkiler b={b} /> : null}
            {etkin === "posta" ? <KisiPosta b={b} /> : null}
          </div>
        </div>
      </div>
      {duzenleAcik ? <KisiDuzenle b={b} kapat={() => setDuzenleAcik(false)} /> : null}
    </div>
  );
}
