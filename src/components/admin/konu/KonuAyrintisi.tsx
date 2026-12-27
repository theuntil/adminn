"use client";
/**
 * 74 — KONUNUN SAYFASI. 75 · yeni düzen (kişi sayfasıyla aynı dil):
 *   Başlık   kapak ve avatar kişi sayfasındaki gibi: üstüne gelince hafifçe büyür, basınca panelin ORTAK görsel
 *            penceresi açılır (önizleme · Kaldır / Değiştir; yeni görsel kırpılıp onaylanır, konunun klasörüne yüklenir).
 *            Sağda yalnız simgeli düğmeler: sitede aç (yalnız yayında; taslak sitede yok), yayınla / yayından kaldır, sil.
 *   Özet     bağlı haberlerin toplam ve son 24 saatlik okuması, haber ve dosya sayısı; en çok okunan üç haber kartı.
 *   Hakkında açıklama, adres, arama motoru metinleri, öne çıkarma — kalemle açılan pencerede düzenlenir.
 *   Medya · Haberler  sekmeler (KonuMedya, KonuHaberleri).
 * Uçlar: admin_konu_detay, admin_konu_ozet, admin_konu_kaydet, admin_konu_sil.
 */
import React from "react";

import { cagir } from "@/components/admin/erisim/ortak";
import { siteKoku } from "@/components/admin/bildirim/ortak";
import { Dugme } from "@/components/admin/ayar/kit";
import { Bolum } from "@/components/admin/ortak/Bolum";
import { GorselKirpma, kirpmaHatasi, type KirpmaBicimi } from "@/components/admin/ortak/GorselKirpma";
import { Pencere } from "@/components/admin/ortak/AdimliPencere";
import { gorselPenceresi } from "@/components/admin/ortak/kabukApi";
import { cdn, hata, IKON, SekmeCubugu, Simge, Uyari, Yukleniyor } from "@/components/admin/kisi/ortak";
import { GORSEL_KABUL } from "@/lib/gorsel-dosya";
import { basHarfler, gorselAdresi } from "@/lib/kisi";
import {
  ayrintiOku, DURUM_ADI, konuOzetiOku, konuSitesi, MEDYA_ADI, sayiMetni, TUR_ADI,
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

/** Kaydet: yalnız verilen alanlar değişir (ad ve tür her çağrıda zorunlu); hata fırlatılır */
type KaydetYap = (degisiklik: Record<string, unknown>) => Promise<KonuAyrinti>;

export default function KonuAyrintisi({ api, id }: { api: KonuApi; id: string }) {
  const [konu, setKonu] = React.useState<KonuAyrinti | null>(null);
  const [ozet, setOzet] = React.useState<KonuOzetVerisi | null>(null);
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const [bolum, setBolum] = React.useState<Bolumu>("medya");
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
        {hataMetni ? <Uyari ton="kotu">{hataMetni}</Uyari> : <Bolum><Yukleniyor satir={4} /></Bolum>}
      </div>
    );
  }

  const bolumler: Array<{ kod: Bolumu; ad: string; sayi?: number | null }> = [
    { kod: "medya", ad: "Medya", sayi: konu.medya.length },
    { kod: "haberler", ad: "Haberler", sayi: konu.haberAdet },
  ];

  return (
    <div className="kb-kn kb-kn--sayfa">
      <button type="button" className="kb-kn-geri" onClick={() => api.go("subjects", null)}><Simge d={GERI} boyut={16} />Konular</button>
      <Baslik api={api} konu={konu} kaydet={kaydet} kaydetYap={kaydetYap} />
      <Ozet api={api} konu={konu} ozet={ozet} />
      <Hakkinda api={api} konu={konu} kaydetYap={kaydetYap} />
      <SekmeCubugu kimlik="kb-kn-bolum" etiket="Konu bölümleri" tur="ana" secili={bolum} sec={setBolum} secenekler={bolumler} />
      <div id="kb-kn-bolum-panel" role="tabpanel" aria-labelledby={`kb-kn-bolum-${bolum}`} className="kb-kn">
        {bolum === "medya" ? <KonuMedya api={api} konu={konu} degisti={yukle} kaydet={kaydet} /> : null}
        {bolum === "haberler" ? <KonuHaberleri api={api} konuId={konu.id} degisti={yukle} /> : null}
      </div>
    </div>
  );
}

function Baslik({ api, konu, kaydet, kaydetYap }: {
  api: KonuApi; konu: KonuAyrinti; kaydet: (d: Record<string, unknown>, b?: string) => Promise<boolean>; kaydetYap: KaydetYap;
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
    "Arşivdeki dosyalar, kapak ve avatar silinir; haberler yerinde kalır.", "Konuyu sil", () => {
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
            {konu.oneCikar ? <span className="kb-kn-rozet" data-ton="vurgu">Öne çıkan</span> : null}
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

function Ozet({ api, konu, ozet }: { api: KonuApi; konu: KonuAyrinti; ozet: KonuOzetVerisi | null }) {
  const sayilar: Record<KonuMedyaTuru, number> = { gorsel: 0, video: 0, ses: 0, belge: 0 };
  for (const m of konu.medya) sayilar[m.tur] += 1;
  const dosyaAlt = (Object.keys(sayilar) as KonuMedyaTuru[]).filter((t) => sayilar[t] > 0)
    .map((t) => `${sayilar[t]} ${MEDYA_ADI[t].toLocaleLowerCase("tr")}`).join(" · ");
  const kartlar: Array<{ ad: string; deger: string; alt?: string }> = [
    { ad: "Toplam okuma", deger: ozet ? sayiMetni(ozet.okuma) : "—" },
    { ad: "Son 24 saat", deger: ozet ? sayiMetni(ozet.okuma24) : "—" },
    { ad: "Haber", deger: String(ozet?.haber ?? konu.haberAdet), alt: ozet && ozet.haber ? `${ozet.yayinda} yayında` : undefined },
    { ad: "Dosya", deger: String(konu.medya.length), alt: dosyaAlt || undefined },
  ];
  return (
    <>
      <ul className="kb-kn-sayilar" aria-label="Özet">
        {kartlar.map((k) => (
          <li key={k.ad} className="kb-kn-sayi">
            <span className="kb-kn-sayi-ad">{k.ad}</span>
            <b>{k.deger}</b>
            {k.alt ? <span className="kb-kn-sayi-alt">{k.alt}</span> : null}
          </li>
        ))}
      </ul>
      {ozet && ozet.enCok.length ? (
        <section className="kb-kn-okunan" aria-label="En çok okunan">
          <h2>En çok okunan</h2>
          <ul>
            {ozet.enCok.map((h, i) => {
              const kapak = h.kapak ? kapakAdres(cdn(), h.kapak as unknown as MedyaSatiri, "card") : "";
              return (
                <li key={h.id}>
                  <button type="button" className="kb-kn-okunan-kart" onClick={() => api.go("newsDetail", h.id)} aria-label={`${h.baslik}, ${sayiMetni(h.okuma)} okuma`}>
                    <span className="kb-kn-okunan-kapak" aria-hidden>
                      {kapak ? <img src={kapak} alt="" loading="lazy" /> : <Simge d={HABER} boyut={26} />}
                      <span className="kb-kn-okunan-sira">{i + 1}</span>
                    </span>
                    <span className="kb-kn-okunan-govde">
                      {h.kategori ? <span className="kb-kn-okunan-kategori">{h.kategori}</span> : null}
                      <span className="kb-kn-okunan-baslik">{h.baslik}</span>
                      <span className="kb-kn-okunan-sayi"><Simge d={IKON.goz} boyut={15} />{sayiMetni(h.okuma)} okuma</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </>
  );
}

function Hakkinda({ api, konu, kaydetYap }: { api: KonuApi; konu: KonuAyrinti; kaydetYap: KaydetYap }) {
  const [acik, setAcik] = React.useState(false);
  const [oneCikar, setOneCikar] = React.useState(false);
  const satirlar: Array<{ ad: string; deger: string | null }> = [
    { ad: "Adres", deger: `/konu/${konu.slug}` },
    { ad: "Arama motoru başlığı", deger: konu.seoBaslik },
    { ad: "Arama motoru açıklaması", deger: konu.seoAciklama },
  ];
  const oneCikarDegis = async (v: boolean) => {
    setOneCikar(true);
    try {
      await kaydetYap({ one_cikar: v });
      api.toast("success", v ? "Öne çıkarıldı" : "Öne çıkarma kaldırıldı");
    } catch (e) {
      api.toast("error", "Kaydedilemedi", e as Error);
    } finally {
      setOneCikar(false);
    }
  };
  return (
    <section className="kb-kn-hakkinda" aria-label="Hakkında">
      <div className="kb-kn-hakkinda-ust">
        <h2>Hakkında</h2>
        <button type="button" className="kb-kn-ikon kb-kn-ikon--kucuk" onClick={() => setAcik(true)} aria-label="Bilgileri düzenle" title="Düzenle"><Simge d={IKON.kalem} boyut={17} /></button>
      </div>
      {konu.aciklama ? <p className="kb-kn-hakkinda-metin">{konu.aciklama}</p> : <p className="kb-kn-hakkinda-metin" data-bos="1">Açıklama yok</p>}
      <dl className="kb-kn-hakkinda-liste">
        {satirlar.filter((s) => s.deger).map((s) => (
          <div key={s.ad}><dt>{s.ad}</dt><dd>{s.deger}</dd></div>
        ))}
        <div className="kb-kn-hakkinda-anahtar">
          <dt id="kb-kn-one-cikar">Öne çıkan</dt>
          <dd><Dugme acik={konu.oneCikar} etiket="Öne çıkan" kilitli={oneCikar} degis={(v) => void oneCikarDegis(v)} /></dd>
        </div>
      </dl>
      {acik ? <BilgiPenceresi api={api} konu={konu} kaydetYap={kaydetYap} kapat={() => setAcik(false)} /> : null}
    </section>
  );
}

function BilgiPenceresi({ api, konu, kaydetYap, kapat }: { api: KonuApi; konu: KonuAyrinti; kaydetYap: KaydetYap; kapat: () => void }) {
  const [f, setF] = React.useState({
    ad: konu.ad, tur: konu.tur as KonuTuru, aciklama: konu.aciklama ?? "", slug: konu.slug, seoBaslik: konu.seoBaslik ?? "", seoAciklama: konu.seoAciklama ?? "",
  });
  const [mesgul, setMesgul] = React.useState(false);
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => { setF((o) => ({ ...o, [k]: v })); setHata(null); };
  const kaydetTikla = async () => {
    if (f.ad.trim().length < 2) { setHata("Konu adı en az 2 karakter olmalı."); return; }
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
    <Pencere baslik="Bilgiler" kapat={kapat} ikincil={{ metin: "Vazgeç", tikla: kapat }}
      birincil={{ metin: "Kaydet", tikla: () => void kaydetTikla(), mesgul, kapali: mesgul }}>
      <form className="kb-kn-pencere-form" onSubmit={(e) => { e.preventDefault(); void kaydetTikla(); }}>
        <label className="kb-kn-alan"><span>Ad</span>
          <input value={f.ad} onChange={(e) => set("ad", e.target.value)} maxLength={200} />
        </label>
        <div className="kb-kn-alan">
          <span id="kb-kn-bilgi-tur">Tür</span>
          <div className="kb-vt-segment kb-kn-segment" role="radiogroup" aria-labelledby="kb-kn-bilgi-tur">
            {(["olay", "kisi"] as KonuTuru[]).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={f.tur === k} onClick={() => set("tur", k)}>{TUR_ADI[k]}</button>
            ))}
          </div>
        </div>
        <label className="kb-kn-alan"><span>Açıklama</span>
          <textarea value={f.aciklama} onChange={(e) => set("aciklama", e.target.value)} rows={4} maxLength={4000} />
        </label>
        <label className="kb-kn-alan"><span>Adres</span>
          <span className="kb-kn-adres"><span aria-hidden>/konu/</span><input value={f.slug} onChange={(e) => set("slug", e.target.value.toLowerCase())} maxLength={140} aria-label="Adres" /></span>
        </label>
        <label className="kb-kn-alan"><span>Arama motoru başlığı</span>
          <input value={f.seoBaslik} onChange={(e) => set("seoBaslik", e.target.value)} maxLength={200} placeholder={f.ad} />
        </label>
        <label className="kb-kn-alan"><span>Arama motoru açıklaması</span>
          <textarea value={f.seoAciklama} onChange={(e) => set("seoAciklama", e.target.value)} rows={2} maxLength={400} />
        </label>
        {hataMetni ? <p className="kb-vt-hata" role="alert">{hataMetni}</p> : null}
        <button type="submit" hidden aria-hidden tabIndex={-1} />
      </form>
    </Pencere>
  );
}
