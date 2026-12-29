"use client";
/**
 * 74 — KONUNUN SAYFASI. 75 · kişi sayfasıyla aynı dil. 76 · düzen:
 *   Başlık    kapak ve avatar (panelin ORTAK görsel penceresi: önizleme · Kaldır / Değiştir, kırp, onayla). Sağda yalnız
 *             simgeli düğmeler, yan yana: sitede aç (yalnız yayında) · yayınla / yayından kaldır · düzenle · sil.
 *   Özet      dört eşit kutu (toplam okuma, son 24 saat, haber, dosya) — her kutu aynı boyda.
 *   Hakkında  uzun açıklama metni (paragraflar; uzunsa "Devamını göster") ve adres; yanında aynı boyda "En çok okunan"
 *             listesi (okunan haber yoksa Hakkında tam genişlik).
 *   Medya · Haberler  sekmeler (KonuMedya, KonuHaberleri).
 * Düzenleme açılır pencerede DEĞİL: kalem sayfanın kendisini düzenleme görünümüne çevirir (ad, tür, uzun açıklama, adres,
 * arama motoru metinleri; altta yapışık Vazgeç / Kaydet). "Öne çıkan" kalktı (yalnız paneldeki sırayı etkiliyordu).
 * Uçlar: admin_konu_detay, admin_konu_ozet, admin_konu_kaydet, admin_konu_sil.
 */
import React from "react";

import { cagir } from "@/components/admin/erisim/ortak";
import { siteKoku } from "@/components/admin/bildirim/ortak";
import { GorselKirpma, kirpmaHatasi, type KirpmaBicimi } from "@/components/admin/ortak/GorselKirpma";
import { gorselPenceresi } from "@/components/admin/ortak/kabukApi";
import { cdn, hata, IKON, SekmeCubugu, Simge, Uyari, Yukleniyor } from "@/components/admin/kisi/ortak";
import { GORSEL_KABUL } from "@/lib/gorsel-dosya";
import { basHarfler, gorselAdresi } from "@/lib/kisi";
import {
  ACIKLAMA_SINIRI, ayrintiOku, DURUM_ADI, konuOzetiOku, konuSitesi, MEDYA_ADI, paragraflar, sayiMetni, TUR_ADI,
  type KonuAyrinti, type KonuMedyaTuru, type KonuOzetVerisi, type KonuTuru,
} from "@/lib/konu";
import { kapakAdres, type MedyaSatiri } from "@/lib/medya-adres";

import KonuHaberleri from "./KonuHaberleri";
import KonuMedya from "./KonuMedya";
import { KISI_IKON, OLAY_IKON, type KonuApi } from "./ortak";
import { konuGorseliYukle } from "./yukleme";

type Bolumu = "medya" | "haberler";
const GERI = "M15 18l-6-6 6-6";
const YAYINLA = "M4 12l16-8-6 16-2.5-6.5z";
const GIZLE = "M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.1 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6";
const HABER = "M4 5h12v14H4zM16 8h4v9a2 2 0 0 1-2 2M7 9h6M7 12h6M7 15h4";
/** "Devamını göster" eşiği (karakter) */
const KISA = 520;

/** Kaydet: yalnız verilen alanlar değişir (ad ve tür her çağrıda zorunlu); hata fırlatılır */
type KaydetYap = (degisiklik: Record<string, unknown>) => Promise<KonuAyrinti>;

export default function KonuAyrintisi({ api, id }: { api: KonuApi; id: string }) {
  const [konu, setKonu] = React.useState<KonuAyrinti | null>(null);
  const [ozet, setOzet] = React.useState<KonuOzetVerisi | null>(null);
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const [bolum, setBolum] = React.useState<Bolumu>("medya");
  const [duzenle, setDuzenle] = React.useState<null | "genel" | "aciklama">(null);
  const istek = React.useRef(0);

  const yukle = React.useCallback(async () => {
    const n = ++istek.current;
    try {
      const [d, o] = await Promise.all([
        cagir(api, "admin_konu_detay", { p_id: id }),
        cagir(api, "admin_konu_ozet", { p_id: id }).then((x) => konuOzetiOku(x), () => null),
      ]);
      const k = ayrintiOku(d);
      if (n !== istek.current) return;
      if (!k) throw new Error("Konu bulunamadı");
      setKonu(k);
      setOzet(o);
      setHata(null);
    } catch (e) {
      if (n === istek.current) setHata(hata(e));
    }
  }, [api, id]);
  React.useEffect(() => { void yukle(); }, [yukle]);

  const kaydetYap = React.useCallback<KaydetYap>(async (degisiklik) => {
    if (!konu) throw new Error("Konu yüklenmedi");
    const k = ayrintiOku(await cagir(api, "admin_konu_kaydet", { p: { id: konu.id, ad: konu.ad, tur: konu.tur, ...degisiklik } }));
    if (!k) throw new Error("Kaydedilemedi");
    setKonu(k);
    return k;
  }, [api, konu]);

  /** Bildirimli kaydet (önizleme düğmeleri, durum) */
  const kaydet = React.useCallback(async (degisiklik: Record<string, unknown>, basari?: string) => {
    try {
      await kaydetYap(degisiklik);
      if (basari) api.toast("success", basari);
      return true;
    } catch (e) {
      api.toast("error", "Kaydedilemedi", e as Error);
      return false;
    }
  }, [api, kaydetYap]);

  if (!konu) {
    return (
      <div className="kb-kn">
        <button type="button" className="kb-kn-geri" onClick={() => api.go("subjects", null)}><Simge d={GERI} boyut={16} />Konular</button>
        {hataMetni ? <Uyari ton="kotu">{hataMetni}</Uyari> : <KonuIskeleti />}
      </div>
    );
  }

  if (duzenle) {
    return <KonuDuzenle api={api} konu={konu} odak={duzenle} kaydetYap={kaydetYap} kapat={() => setDuzenle(null)} />;
  }

  const bolumler: Array<{ kod: Bolumu; ad: string; sayi?: number | null }> = [
    { kod: "medya", ad: "Medya", sayi: konu.medya.length },
    { kod: "haberler", ad: "Haberler", sayi: konu.haberAdet },
  ];
  const okunan = ozet?.enCok ?? [];

  return (
    <div className="kb-kn kb-kn--sayfa">
      <button type="button" className="kb-kn-geri" onClick={() => api.go("subjects", null)}><Simge d={GERI} boyut={16} />Konular</button>
      <Baslik api={api} konu={konu} kaydet={kaydet} kaydetYap={kaydetYap} duzenle={() => setDuzenle("genel")} />
      <Ozet konu={konu} ozet={ozet} />
      <div className="kb-kn-ikili" data-tek={okunan.length ? undefined : "1"}>
        <Hakkinda konu={konu} ekle={() => setDuzenle("aciklama")} />
        {okunan.length ? <EnCokOkunan api={api} ozet={ozet as KonuOzetVerisi} /> : null}
      </div>
      <SekmeCubugu kimlik="kb-kn-bolum" etiket="Konu bölümleri" tur="ana" secili={bolum} sec={setBolum} secenekler={bolumler} />
      <div id="kb-kn-bolum-panel" role="tabpanel" aria-labelledby={`kb-kn-bolum-${bolum}`} className="kb-kn">
        {bolum === "medya" ? <KonuMedya api={api} konu={konu} degisti={yukle} kaydet={kaydet} /> : null}
        {bolum === "haberler" ? <KonuHaberleri api={api} konuId={konu.id} degisti={yukle} /> : null}
      </div>
    </div>
  );
}

/** Yükleniyor: başlık, özet kutuları ve hakkında kartı iskeleti (sayfanın kendi biçiminde) */
function KonuIskeleti() {
  return (
    <div className="kb-kn kb-kn--sayfa" aria-busy="true" aria-label="Konu yükleniyor">
      <div className="kb-kn-profil kb-kn-iskelet-profil"><span className="kb-kn-iskelet kb-kn-iskelet-kapak" /><span className="kb-kn-iskelet kb-kn-iskelet-ad" /></div>
      <ul className="kb-kn-sayilar" aria-hidden>{[0, 1, 2, 3].map((i) => <li key={i} className="kb-kn-sayi"><span className="kb-kn-iskelet kb-kn-iskelet-satir" /><span className="kb-kn-iskelet kb-kn-iskelet-sayi" /></li>)}</ul>
      <div className="kb-kn-blok"><Yukleniyor satir={3} /></div>
    </div>
  );
}

function Baslik({ api, konu, kaydet, kaydetYap, duzenle }: {
  api: KonuApi; konu: KonuAyrinti; kaydet: (d: Record<string, unknown>, b?: string) => Promise<boolean>; kaydetYap: KaydetYap; duzenle: () => void;
}) {
  const kapak = gorselAdresi(cdn(), konu.kapakKey, null);
  const avatar = gorselAdresi(cdn(), konu.avatarKey, null);
  const yayinda = konu.durum === "yayinda";
  const kok = siteKoku();
  const site = yayinda ? konuSitesi(kok, konu.slug) : null;
  const pencere = gorselPenceresi(api);
  /* ortak pencere yoksa (eski kabuk) yerel seçim + ortak kırpma */
  const [kirp, setKirp] = React.useState<{ dosya: File; bicim: KirpmaBicimi } | null>(null);
  const girdi = React.useRef<HTMLInputElement>(null);
  const [secilen, setSecilen] = React.useState<KirpmaBicimi>("kapak");
  const [mesgul, setMesgul] = React.useState(false);

  /* pencere yüklenen görseli konuya yazar; yazılamazsa hata pencereye döner ve yüklenen dosya geri alınır */
  const yaz = async (alan: "kapak_key" | "avatar_key", anahtar: string | null) => { await kaydetYap({ [alan]: anahtar }); };
  const kapakAc = () => {
    if (!pencere) { setSecilen("kapak"); girdi.current?.click(); return; }
    pencere({
      title: "Kapak görseli", sub: konu.ad, src: kapak ?? "", shape: "cover", kirp: "kapak", onek: "konu", hedef: konu.id,
      color: "var(--kb-ana, #163300)", onChange: (_a, anahtar) => yaz("kapak_key", anahtar ?? null), onRemove: () => yaz("kapak_key", null),
    });
  };
  const avatarAc = () => {
    if (!pencere) { setSecilen("daire"); girdi.current?.click(); return; }
    pencere({
      title: "Avatar", sub: konu.ad, src: avatar ?? "", shape: "circle", kirp: "daire", onek: "konu", hedef: konu.id,
      initials: basHarfler(konu.ad), color: "var(--kb-yumusak, #E2F6D5)",
      onChange: (_a, anahtar) => yaz("avatar_key", anahtar ?? null), onRemove: () => yaz("avatar_key", null),
    });
  };

  const yayinDegistir = async () => {
    setMesgul(true);
    try {
      await kaydet({ durum: yayinda ? "taslak" : "yayinda" }, yayinda ? "Konu yayından kaldırıldı" : "Konu yayında");
    } finally {
      setMesgul(false);
    }
  };
  const sil = () => api.confirm(`“${konu.ad}” silinsin mi?`,
    "Arşivdeki dosyalar, kapak, avatar ve takipleri silinir; haberler yerinde kalır.", "Konuyu sil", () => {
      void cagir(api, "admin_konu_sil", { p_id: konu.id }).then(() => {
        api.toast("success", "Konu silindi");
        api.go("subjects", null);
      }, (e) => api.toast("error", "Konu silinemedi", e as Error));
    }, "danger");

  const kapakArka = kapak ? `url("${kapak.replace(/"/g, "%22")}")` : null;
  return (
    <section className="kb-kn-profil" aria-label={konu.ad}>
      <button type="button" className="kb-kapak-tik kb-kn-profil-kapak" data-kapak={kapak ? "1" : "varsayilan"} onClick={kapakAc}
        aria-label={kapak ? "Kapak görselini aç" : "Kapak görseli ekle"} title={kapak ? "Kapak görseli" : "Kapak görseli ekle"}>
        <span className={kapakArka ? "kb-kapak-tik-ic" : "kb-kapak-tik-ic kb-kapak-varsayilan"} style={kapakArka ? { backgroundImage: kapakArka } : undefined} />
      </button>
      <div className="kb-kn-profil-govde">
        <button type="button" className="kb-gorsel-tik kb-kn-profil-avatar" data-tur={konu.tur} onClick={avatarAc}
          aria-label={avatar ? "Avatarı aç" : "Avatar ekle"} title={avatar ? "Avatar" : "Avatar ekle"}>
          {avatar ? <img src={avatar} alt="" /> : <Simge d={konu.tur === "kisi" ? KISI_IKON : OLAY_IKON} boyut={38} />}
        </button>
        <div className="kb-kn-profil-metin">
          <h1>{konu.ad}</h1>
          <div className="kb-kn-profil-rozetler">
            <span className="kb-kn-rozet">{TUR_ADI[konu.tur]}</span>
            <span className="kb-kn-rozet" data-durum={konu.durum}>{DURUM_ADI[konu.durum]}</span>
          </div>
        </div>
        <div className="kb-kn-profil-eylemler" role="group" aria-label="Konu işlemleri">
          {site ? (
            <a className="kb-kn-ikon" href={site} target="_blank" rel="noopener noreferrer" aria-label="Sitede aç" title="Sitede aç"><Simge d={IKON.goz} boyut={19} /></a>
          ) : (
            <button type="button" className="kb-kn-ikon" disabled aria-label={yayinda ? "Sitede aç (site adresi ayarlanmadı)" : "Sitede aç (yayında değil)"}
              title={yayinda ? "Sitenin adresi ayarlanmadı" : "Yayında değil"}><Simge d={IKON.goz} boyut={19} /></button>
          )}
          <button type="button" className="kb-kn-ikon" data-ton={yayinda ? undefined : "ana"} onClick={() => void yayinDegistir()} disabled={mesgul}
            aria-label={yayinda ? "Yayından kaldır" : "Yayınla"} title={yayinda ? "Yayından kaldır" : "Yayınla"}>
            {mesgul ? <span className="kb-donen" aria-hidden /> : <Simge d={yayinda ? GIZLE : YAYINLA} boyut={19} />}
          </button>
          <button type="button" className="kb-kn-ikon" onClick={duzenle} aria-label="Konuyu düzenle" title="Düzenle"><Simge d={IKON.kalem} boyut={19} /></button>
          <button type="button" className="kb-kn-ikon" data-ton="kotu" onClick={sil} aria-label="Konuyu sil" title="Konuyu sil"><Simge d={IKON.cop} boyut={19} /></button>
        </div>
      </div>
      <input ref={girdi} type="file" accept={GORSEL_KABUL} hidden aria-hidden tabIndex={-1}
        onChange={(e) => {
          const d = e.target.files?.[0];
          e.target.value = "";
          if (!d) return;
          const h = kirpmaHatasi(d);
          if (h) { api.toast("error", "Bu görsel kullanılamaz", h); return; }
          setKirp({ dosya: d, bicim: secilen });
        }} />
      {kirp ? (
        <GorselKirpma dosya={kirp.dosya} bicim={kirp.bicim} baslik={kirp.bicim === "kapak" ? "Kapak görseli" : "Avatar"} kapat={() => setKirp(null)}
          onayla={async (blob) => {
            const anahtar = await konuGorseliYukle(blob, konu.id, kirp.bicim === "kapak" ? "kapak" : "avatar");
            await kaydet(kirp.bicim === "kapak" ? { kapak_key: anahtar } : { avatar_key: anahtar }, kirp.bicim === "kapak" ? "Kapak güncellendi" : "Avatar güncellendi");
            setKirp(null);
          }} />
      ) : null}
    </section>
  );
}

function Ozet({ konu, ozet }: { konu: KonuAyrinti; ozet: KonuOzetVerisi | null }) {
  const sayilar: Record<KonuMedyaTuru, number> = { gorsel: 0, video: 0, ses: 0, belge: 0 };
  for (const m of konu.medya) sayilar[m.tur] += 1;
  const dosyaAlt = (Object.keys(sayilar) as KonuMedyaTuru[]).filter((t) => sayilar[t] > 0)
    .map((t) => `${sayilar[t]} ${MEDYA_ADI[t].toLocaleLowerCase("tr")}`).join(" · ");
  const haber = ozet?.haber ?? konu.haberAdet;
  const kartlar: Array<{ ad: string; deger: string; alt: string }> = [
    { ad: "Toplam okuma", deger: ozet ? sayiMetni(ozet.okuma) : "—", alt: "Bağlı haberlerin" },
    { ad: "Son 24 saat", deger: ozet ? sayiMetni(ozet.okuma24) : "—", alt: "Okuma" },
    { ad: "Haber", deger: sayiMetni(haber), alt: ozet && haber ? `${sayiMetni(ozet.yayinda)} yayında` : "Bağlı haber" },
    { ad: "Dosya", deger: sayiMetni(konu.medya.length), alt: dosyaAlt || "Medya arşivi" },
  ];
  return (
    <ul className="kb-kn-sayilar" aria-label="Özet">
      {kartlar.map((k) => (
        <li key={k.ad} className="kb-kn-sayi">
          <span className="kb-kn-sayi-ad">{k.ad}</span>
          <b>{k.deger}</b>
          <span className="kb-kn-sayi-alt">{k.alt}</span>
        </li>
      ))}
    </ul>
  );
}

function EnCokOkunan({ api, ozet }: { api: KonuApi; ozet: KonuOzetVerisi }) {
  return (
    <section className="kb-kn-blok kb-kn-okunan" aria-label="En çok okunan">
      <h2>En çok okunan</h2>
      <ol className="kb-kn-okunan-liste">
        {ozet.enCok.map((h, i) => {
          const kapak = h.kapak ? kapakAdres(cdn(), h.kapak as unknown as MedyaSatiri, "card") : "";
          return (
            <li key={h.id}>
              <button type="button" className="kb-kn-okunan-satir" onClick={() => api.go("newsDetail", h.id)} aria-label={`${h.baslik}, ${sayiMetni(h.okuma)} okuma`}>
                <span className="kb-kn-okunan-sira" aria-hidden>{i + 1}</span>
                <span className="kb-kn-okunan-kapak" aria-hidden>{kapak ? <img src={kapak} alt="" loading="lazy" /> : <Simge d={HABER} boyut={20} />}</span>
                <span className="kb-kn-okunan-govde">
                  <span className="kb-kn-okunan-baslik">{h.baslik}</span>
                  <span className="kb-kn-okunan-sayi">{h.kategori ? <>{h.kategori} · </> : null}{sayiMetni(h.okuma)} okuma</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Hakkinda({ konu, ekle }: { konu: KonuAyrinti; ekle: () => void }) {
  const [acik, setAcik] = React.useState(false);
  const metin = konu.aciklama ?? "";
  const uzun = metin.length > KISA;
  const gorunen = uzun && !acik ? `${metin.slice(0, KISA).replace(/\s+\S*$/, "")}…` : metin;
  return (
    <section className="kb-kn-blok kb-kn-hakkinda" aria-label="Hakkında">
      <h2>Hakkında</h2>
      {metin ? (
        <div className="kb-kn-hakkinda-metin">
          {paragraflar(gorunen).map((p, i) => <p key={i}>{p}</p>)}
        </div>
      ) : (
        <button type="button" className="kb-kn-hakkinda-ekle" onClick={ekle}><Simge d={IKON.arti} boyut={17} />Açıklama ekle</button>
      )}
      {uzun ? (
        <button type="button" className="kb-kn-hakkinda-devam" aria-expanded={acik} onClick={() => setAcik((x) => !x)}>
          {acik ? "Daha az göster" : "Devamını göster"}
        </button>
      ) : null}
      <span className="kb-kn-hakkinda-adres"><Simge d={IKON.baglanti} boyut={15} />/konu/{konu.slug}</span>
    </section>
  );
}

/** Düzenleme görünümü: sayfanın kendisi (açılır pencere değil); altta yapışık Vazgeç / Kaydet */
function KonuDuzenle({ api, konu, odak, kaydetYap, kapat }: {
  api: KonuApi; konu: KonuAyrinti; odak: "genel" | "aciklama"; kaydetYap: KaydetYap; kapat: () => void;
}) {
  const [f, setF] = React.useState({
    ad: konu.ad, tur: konu.tur as KonuTuru, aciklama: konu.aciklama ?? "", slug: konu.slug, seoBaslik: konu.seoBaslik ?? "", seoAciklama: konu.seoAciklama ?? "",
  });
  const [mesgul, setMesgul] = React.useState(false);
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const aciklamaRef = React.useRef<HTMLTextAreaElement>(null);
  const adRef = React.useRef<HTMLInputElement>(null);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => { setF((o) => ({ ...o, [k]: v })); setHata(null); };
  const degisti = f.ad !== konu.ad || f.tur !== konu.tur || f.aciklama !== (konu.aciklama ?? "") || f.slug !== konu.slug
    || f.seoBaslik !== (konu.seoBaslik ?? "") || f.seoAciklama !== (konu.seoAciklama ?? "");

  React.useEffect(() => {
    window.scrollTo({ top: 0 });
    (odak === "aciklama" ? aciklamaRef.current : adRef.current)?.focus();
  }, [odak]);
  /* uzun metin: kutu içeriğe göre uzar (en az 10 satır) */
  React.useLayoutEffect(() => {
    const t = aciklamaRef.current;
    if (!t) return;
    t.style.height = "auto";
    t.style.height = `${Math.max(t.scrollHeight, 260)}px`;
  }, [f.aciklama]);

  const vazgec = () => {
    if (!degisti) { kapat(); return; }
    api.confirm("Değişiklikler kaydedilmedi", "Çıkarsan yaptığın değişiklikler kaybolur.", "Kaydetmeden çık", kapat, "danger");
  };
  const kaydetTikla = async () => {
    if (f.ad.trim().length < 2) { setHata("Konu adı en az 2 karakter olmalı."); adRef.current?.focus(); return; }
    setMesgul(true);
    try {
      await kaydetYap({
        ad: f.ad.trim(), tur: f.tur, aciklama: f.aciklama.trim() || null,
        seo_title: f.seoBaslik.trim() || null, seo_description: f.seoAciklama.trim() || null,
        ...(f.slug.trim() && f.slug.trim() !== konu.slug ? { slug: f.slug.trim() } : {}),
      });
      api.toast("success", "Konu kaydedildi");
      kapat();
    } catch (e) {
      setHata(hata(e));
    } finally {
      setMesgul(false);
    }
  };

  return (
    <div className="kb-kn kb-kn--sayfa kb-kn-duzen">
      <button type="button" className="kb-kn-geri" onClick={vazgec}><Simge d={GERI} boyut={16} />{konu.ad}</button>
      <h1 className="kb-kn-duzen-baslik">Konuyu düzenle</h1>
      <form id="kb-kn-duzen-form" className="kb-kn-duzen-form" onSubmit={(e) => { e.preventDefault(); void kaydetTikla(); }}>
        <div className="kb-kn-duzen-sol">
          <section className="kb-kn-blok" aria-labelledby="kb-kn-duzen-genel">
            <h2 id="kb-kn-duzen-genel">Genel</h2>
            <label className="kb-kn-alan"><span>Ad</span>
              <input ref={adRef} value={f.ad} onChange={(e) => set("ad", e.target.value)} maxLength={200} autoComplete="off" />
            </label>
          </section>
          <section className="kb-kn-blok kb-kn-duzen-uzar" aria-labelledby="kb-kn-duzen-hakkinda">
            <div className="kb-kn-duzen-ust">
              <h2 id="kb-kn-duzen-hakkinda">Hakkında</h2>
              <span className="kb-kn-sayac" data-dolu={f.aciklama.length > ACIKLAMA_SINIRI * 0.95 ? "1" : undefined}>
                {f.aciklama.length.toLocaleString("tr-TR")} / {ACIKLAMA_SINIRI.toLocaleString("tr-TR")}
              </span>
            </div>
            <textarea ref={aciklamaRef} className="kb-kn-uzun" value={f.aciklama} onChange={(e) => set("aciklama", e.target.value)}
              maxLength={ACIKLAMA_SINIRI} aria-labelledby="kb-kn-duzen-hakkinda" placeholder="Konunun arka planı, kronolojisi, önemli bilgiler…" />
          </section>
        </div>
        <div className="kb-kn-duzen-sag">
          <section className="kb-kn-blok" aria-labelledby="kb-kn-duzen-tur">
            <h2 id="kb-kn-duzen-tur">Tür</h2>
            <div className="kb-kn-turler" role="radiogroup" aria-labelledby="kb-kn-duzen-tur">
              {(["olay", "kisi"] as KonuTuru[]).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={f.tur === k} onClick={() => set("tur", k)}>
                  <span aria-hidden><Simge d={k === "kisi" ? KISI_IKON : OLAY_IKON} boyut={20} /></span>{TUR_ADI[k]}
                </button>
              ))}
            </div>
          </section>
          <section className="kb-kn-blok" aria-labelledby="kb-kn-duzen-adres">
            <h2 id="kb-kn-duzen-adres">Adres</h2>
            <span className="kb-kn-adres"><span aria-hidden>/konu/</span><input value={f.slug} onChange={(e) => set("slug", e.target.value.toLowerCase())} maxLength={140} aria-label="Adres" /></span>
          </section>
          <section className="kb-kn-blok" aria-labelledby="kb-kn-duzen-arama">
            <h2 id="kb-kn-duzen-arama">Arama motorları</h2>
            <label className="kb-kn-alan"><span>Başlık</span>
              <input value={f.seoBaslik} onChange={(e) => set("seoBaslik", e.target.value)} maxLength={200} placeholder={f.ad} />
            </label>
            <label className="kb-kn-alan"><span>Açıklama</span>
              <textarea value={f.seoAciklama} onChange={(e) => set("seoAciklama", e.target.value)} rows={4} maxLength={400} placeholder={f.aciklama.slice(0, 160)} />
            </label>
          </section>
        </div>
      </form>
      {hataMetni ? <p className="kb-vt-hata" role="alert">{hataMetni}</p> : null}
      <div className="kb-kn-duzen-alt" role="group" aria-label="Kaydet">
        <button type="button" className="kb-kn-dugme" onClick={vazgec} disabled={mesgul}>Vazgeç</button>
        <button type="submit" form="kb-kn-duzen-form" className="kb-kn-dugme" data-ton="ana" disabled={mesgul || !degisti}>
          {mesgul ? <span className="kb-donen" aria-hidden /> : null}Kaydet
        </button>
      </div>
    </div>
  );
}
