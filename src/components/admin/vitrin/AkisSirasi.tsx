"use client";
/**
 * 78 — VİTRİN › AKIŞ SIRASI: hangi haber daha önde? Site, iOS ve Android ana sayfa, kategori, şehir, video ve Reels için
 * tek ayar.
 *   Solda  Öncelikler (kurum haberi, önem puanı) · Ajanslar · Yazarlar · Ana sayfanın üst sırası · Reels
 *   Sağda  canlı önizleme: ayar değişince (kaydetmeden) ana sayfanın ilk haberleri, neden önde oldukları ve kaç sıra
 *          oynadıkları.
 * Uçlar: admin_akis_ayar, admin_akis_onizle, admin_akis_kaydet (yama 356; yetki vitrin.yonet). Kayıt panelin ortak çubuğundan.
 */
import React from "react";

import { cagir, type ErisimApi } from "@/components/admin/erisim/ortak";
import { Dugme, KayitCubugu, Simge as KitSimge, type SimgeAdi } from "@/components/admin/ayar/kit";
import { Bolum, ListeIskeleti } from "@/components/admin/ortak/Bolum";
import { cdn, hata, IKON, Simge, Uyari } from "@/components/admin/kisi/ortak";
import { basHarfler, gorselAdresi } from "@/lib/kisi";
import { aramaAnahtari } from "@/lib/vitrin";
import {
  ADET, akisOku, degisen, ESIK, ETKI, HEDEF, kademeler, MANSET_SURE, nedenler, oncelikYaz, onizlemeOku, saatMetni, SON_DAKIKA,
  type AkisAyari, type AkisHedefi, type AkisSatiri, type AkisVerisi, type Kademe,
} from "@/lib/akis";

const ARA = "M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM21 21l-4.3-4.3";
const BOLUM_ADI: Record<AkisSatiri["bolum"], string> = { vitrin: "Vitrin", son_dakika: "Son dakika", manset: "Üst sıra", akis: "" };
const saatAdi = (n: number) => `${n} saat`;

function Kademeler({ etiket, liste, deger, degis, kapali, birim = saatAdi }: {
  etiket: string; liste: readonly Kademe[]; deger: number; degis: (n: number) => void; kapali?: boolean; birim?: (n: number) => string;
}) {
  const l = kademeler(liste, deger, birim);
  const kap = React.useRef<HTMLDivElement>(null);
  const tus = (e: React.KeyboardEvent, i: number) => {
    const yon = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!yon) return;
    e.preventDefault();
    const y = (i + yon + l.length) % l.length;
    degis(l[y]![0]);
    (kap.current?.children[y] as HTMLElement | undefined)?.focus();
  };
  return (
    <div ref={kap} className="kb-ak-kademe" role="radiogroup" aria-label={etiket}>
      {l.map(([d, ad], i) => (
        <button key={d} type="button" role="radio" aria-checked={d === deger} tabIndex={d === deger ? 0 : -1} disabled={kapali} onClick={() => degis(d)} onKeyDown={(e) => tus(e, i)}>{ad}</button>
      ))}
    </div>
  );
}

function Satir({ simge, ad, alt, children }: { simge: SimgeAdi; ad: string; alt?: string; children: React.ReactNode }) {
  return (
    <div className="kb-ak-satir">
      <span className="kb-ak-simge" aria-hidden><KitSimge ad={simge} boyut={20} /></span>
      <span className="kb-ak-metin"><b>{ad}</b>{alt ? <span>{alt}</span> : null}</span>
      <span className="kb-ak-denetim">{children}</span>
    </div>
  );
}

function Hedefler({ tur, liste, oncelik, degis, kapali }: {
  tur: "ajans" | "yazar"; liste: AkisHedefi[]; oncelik: Record<string, number>; degis: (id: string, saat: number) => void; kapali: boolean;
}) {
  const [ara, setAra] = React.useState("");
  const [hepsi, setHepsi] = React.useState(false);
  const a = aramaAnahtari(ara);
  /* önceliği olanlar her zaman görünür ve başta; gerisi haber sayısına göre */
  const sirali = [...liste].sort((x, y) => Number(Boolean(oncelik[y.id])) - Number(Boolean(oncelik[x.id])));
  const eslesen = a ? sirali.filter((h) => aramaAnahtari(h.ad).includes(a)) : sirali;
  const SINIR = 6;
  const gorunen = a || hepsi ? eslesen : eslesen.filter((h, i) => i < SINIR || oncelik[h.id]);
  const ad = tur === "ajans" ? "Ajanslar" : "Yazarlar";
  return (
    <Bolum liste baslik={ad} etiket={ad}>
      {liste.length > SINIR ? (
        <div className="kb-ak-ara">
          <label className="kb-vt-ara"><Simge d={ARA} boyut={16} />
            <input type="search" value={ara} onChange={(e) => setAra(e.target.value)} placeholder={tur === "ajans" ? "Ajans ara" : "Yazar ara"} aria-label={tur === "ajans" ? "Ajans ara" : "Yazar ara"} />
          </label>
        </div>
      ) : null}
      {gorunen.length ? (
        <ul className="kb-ak-hedefler">
          {gorunen.map((h) => {
            const g = gorselAdresi(cdn(), h.gorsel, null);
            return (
              <li key={h.id} className="kb-ak-satir">
                <span className="kb-ak-gorsel" data-tur={tur} aria-hidden>{g ? <img src={g} alt="" loading="lazy" /> : basHarfler(h.ad)}</span>
                <span className="kb-ak-metin"><b>{h.ad}</b><span>{tur === "ajans" ? `Son 7 günde ${h.haber.toLocaleString("tr-TR")} haber` : `Son 30 günde ${h.haber.toLocaleString("tr-TR")} haber`}</span></span>
                <span className="kb-ak-denetim">
                  <Kademeler etiket={`${h.ad} önceliği`} liste={HEDEF} deger={oncelik[h.id] ?? 0} degis={(n) => degis(h.id, n)} kapali={kapali} birim={saatMetni} />
                </span>
              </li>
            );
          })}
        </ul>
      ) : <p className="kb-vt-yok">{a ? "Eşleşen yok." : tur === "ajans" ? "Ajans yok." : "Yazar yok."}</p>}
      {!a && !hepsi && eslesen.length > gorunen.length ? (
        <div className="kb-ak-daha"><button type="button" className="kb-vt-dugme" onClick={() => setHepsi(true)}>Tümünü göster ({eslesen.length})</button></div>
      ) : null}
    </Bolum>
  );
}

const once = (iso: string | null, simdi: number): string => {
  const z = iso ? Date.parse(iso) : NaN;
  if (!Number.isFinite(z)) return "";
  const dk = Math.max(0, Math.round((simdi - z) / 60_000));
  return dk < 60 ? `${dk} dk` : dk < 1440 ? `${Math.floor(dk / 60)} sa` : `${Math.floor(dk / 1440)} gün`;
};

function Onizleme({ satirlar, ayar, hataMetni, yenileniyor, ac }: {
  satirlar: AkisSatiri[] | null; ayar: AkisAyari; hataMetni: string | null; yenileniyor: boolean; ac: (id: string) => void;
}) {
  const simdi = Date.now();
  return (
    <Bolum liste baslik="Önizleme" etiket="Akış önizlemesi" sag={yenileniyor ? <span className="kb-donen" aria-label="Yenileniyor" /> : <span className="kb-ak-canli">Şu anki haberlerle</span>}>
      {hataMetni ? <div className="kb-vt-ic"><Uyari ton="kotu">{hataMetni}</Uyari></div> : null}
      {!satirlar && !hataMetni ? <ListeIskeleti satir={6} /> : null}
      {satirlar && !satirlar.length ? <p className="kb-vt-yok">Son 10 günde yayınlanan haber yok.</p> : null}
      {satirlar?.length ? (
        <ol className="kb-ak-onizleme" data-yenileniyor={yenileniyor ? "1" : undefined}>
          {satirlar.map((r, i) => {
            const g = r.kapak && /^https?:\/\//.test(r.kapak) ? r.kapak : gorselAdresi(cdn(), r.kapak, null);
            const n = nedenler(r, ayar);
            return (
              <li key={r.id}>
                <button type="button" onClick={() => ac(r.id)} aria-label={`${i + 1}. ${r.baslik}`}>
                  <span className="kb-ak-sira" aria-hidden>{i + 1}</span>
                  <span className="kb-ak-kapak" aria-hidden>{g ? <img src={g} alt="" loading="lazy" /> : null}</span>
                  <span className="kb-ak-haber">
                    <span className="kb-ak-baslik">{r.baslik}</span>
                    <span className="kb-ak-etiketler">
                      {r.bolum !== "akis" ? <span data-bolum={r.bolum}>{BOLUM_ADI[r.bolum]}</span> : null}
                      {n.map((x) => <span key={x}>{x}</span>)}
                      <i>{[r.kurum ? null : r.kunye, once(r.yayin, simdi)].filter(Boolean).join(" · ")}</i>
                    </span>
                  </span>
                  {r.fark ? (
                    <span className="kb-ak-fark" data-yon={r.fark > 0 ? "yukari" : "asagi"} title={r.fark > 0 ? `Yayın sırasına göre ${r.fark} sıra önde` : `Yayın sırasına göre ${-r.fark} sıra geride`}>
                      {r.fark > 0 ? "▲" : "▼"} {Math.abs(r.fark)}
                    </span>
                  ) : <span className="kb-ak-fark" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ol>
      ) : null}
    </Bolum>
  );
}

export default function AkisSirasi({ api }: { api: ErisimApi }) {
  const [veri, setVeri] = React.useState<AkisVerisi | null>(null);
  const [t, setT] = React.useState<AkisAyari | null>(null);
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const [kayitHatasi, setKayitHatasi] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [onizleme, setOnizleme] = React.useState<AkisSatiri[] | null>(null);
  const [onizlemeHatasi, setOnizlemeHatasi] = React.useState<string | null>(null);
  const [yenileniyor, setYenileniyor] = React.useState(false);
  const istek = React.useRef(0);

  const yukle = React.useCallback(async () => {
    try {
      const v = akisOku(await cagir(api, "admin_akis_ayar"));
      setVeri(v);
      setT(v.ayar);
      setHata(null);
    } catch (e) {
      setHata(hata(e));
    }
  }, [api]);
  React.useEffect(() => { void yukle(); }, [yukle]);

  /* ayar değiştikçe önizleme (kaydedilmemiş ayarla); son istek kazanır */
  React.useEffect(() => {
    if (!t) return;
    const n = ++istek.current;
    const z = window.setTimeout(() => {
      setYenileniyor(true);
      cagir(api, "admin_akis_onizle", { p: { ayar: t, limit: 12 } }).then((x) => {
        if (n !== istek.current) return;
        setOnizleme(onizlemeOku(x));
        setOnizlemeHatasi(null);
      }, (e) => { if (n === istek.current) setOnizlemeHatasi(hata(e)); }).finally(() => { if (n === istek.current) setYenileniyor(false); });
    }, 250);
    return () => window.clearTimeout(z);
  }, [api, t]);

  if (hataMetni && !t) return <Bolum><Uyari ton="kotu">{hataMetni}</Uyari><button type="button" className="kb-vt-dugme" onClick={() => void yukle()}>Yeniden dene</button></Bolum>;
  if (!t || !veri) {
    return <div className="kb-ak"><div className="kb-ak-sol"><Bolum liste baslik="Öncelikler"><ListeIskeleti satir={2} /></Bolum><Bolum liste baslik="Ajanslar"><ListeIskeleti satir={3} /></Bolum></div>
      <div className="kb-ak-sag"><Bolum liste baslik="Önizleme"><ListeIskeleti satir={6} /></Bolum></div></div>;
  }
  const sayi = degisen(veri.ayar, t);
  const yaz = (d: Partial<AkisAyari>) => { setT({ ...t, ...d }); setKayitHatasi(null); };
  const kaydet = async () => {
    setMesgul(true);
    try {
      const v = akisOku(await cagir(api, "admin_akis_kaydet", { p: t }));
      setVeri(v);
      setT(v.ayar);
      setKayitHatasi(null);
      api.toast("success", "Akış sırası güncellendi", "Uygulamalarda hemen, sitede bir iki dakika içinde.");
      return true;
    } catch (e) {
      setKayitHatasi(hata(e));
      return false;
    } finally {
      setMesgul(false);
    }
  };
  const kapali = !t.acik;

  return (
    <div className="kb-ak">
      <div className="kb-ak-sol">
        <section className="kb-ak-ana" data-acik={t.acik ? "1" : "0"} aria-label="Akıllı sıralama">
          <span className="kb-ak-ana-metin">
            <b>{t.acik ? "Akıllı sıralama açık" : "Akıllı sıralama kapalı"}</b>
            <span>{t.acik ? "Site, iOS ve Android aynı sırayı kullanır." : "Haberler yalnız yayın zamanına göre sıralanır."}</span>
          </span>
          <Dugme acik={t.acik} etiket="Akıllı sıralama" degis={(v) => yaz({ acik: v })} />
        </section>

        <Bolum liste baslik="Öncelikler" etiket="Öncelikler">
          <Satir simge="haber" ad="Kurum haberleri" alt={kapali ? "Kapalı" : saatMetni(t.kurum_saat)}>
            <Kademeler etiket="Kurum haberlerinin önceliği" liste={ETKI} deger={t.kurum_saat} degis={(n) => yaz({ kurum_saat: n })} kapali={kapali} />
          </Satir>
          <Satir simge="model" ad="Önem puanı" alt={kapali ? "Kapalı" : t.onem_saat ? `100 puanlık haber ${saatMetni(t.onem_saat)}` : "Yayın sırasında"}>
            <Kademeler etiket="Önem puanının etkisi" liste={ETKI} deger={t.onem_saat} degis={(n) => yaz({ onem_saat: n })} kapali={kapali} />
          </Satir>
        </Bolum>

        <Hedefler tur="ajans" liste={veri.ajanslar} oncelik={t.ajans} degis={(id, n) => yaz({ ajans: oncelikYaz(t.ajans, id, n) })} kapali={kapali} />
        {veri.yazarlar.length ? (
          <Hedefler tur="yazar" liste={veri.yazarlar} oncelik={t.yazar} degis={(id, n) => yaz({ yazar: oncelikYaz(t.yazar, id, n) })} kapali={kapali} />
        ) : null}

        <Bolum liste baslik="Ana sayfanın üst sırası" etiket="Ana sayfanın üst sırası">
          <Satir simge="uyari" ad="Son dakika haberleri" alt={t.son_dakika_saat ? `Yayınlandıktan sonra ${t.son_dakika_saat} saat en üstte` : "Üste çıkmaz"}>
            <Kademeler etiket="Son dakika süresi" liste={SON_DAKIKA} deger={t.son_dakika_saat} degis={(n) => yaz({ son_dakika_saat: n })} />
          </Satir>
          <Satir simge="yayin" ad="Önemli haberler" alt={t.manset_saat ? `${t.manset_esik} puan ve üstü, ${t.manset_saat} saat` : "Üste çıkmaz"}>
            <Kademeler etiket="Önemli haberin üstte kalma süresi" liste={MANSET_SURE} deger={t.manset_saat} degis={(n) => yaz({ manset_saat: n })} />
          </Satir>
          {t.manset_saat ? (
            <Satir simge="filtre" ad="En az önem puanı">
              <Kademeler etiket="En az önem puanı" liste={ESIK} deger={t.manset_esik} degis={(n) => yaz({ manset_esik: n })} birim={(n) => `${n}+`} />
            </Satir>
          ) : null}
          {t.manset_saat || t.son_dakika_saat ? (
            <>
              <Satir simge="diger" ad="En çok haber" alt="Vitrine eklediklerin bu sayıya girmez">
                <Kademeler etiket="Üst sırada en çok haber" liste={ADET} deger={t.manset_adet} degis={(n) => yaz({ manset_adet: n })} birim={String} />
              </Satir>
              <Satir simge="hesap" ad="Kurum haberi önce">
                <Dugme acik={t.manset_kurum} etiket="Üst sırada kurum haberi önce" degis={(v) => yaz({ manset_kurum: v })} />
              </Satir>
            </>
          ) : null}
        </Bolum>

        <Bolum liste baslik="Reels" etiket="Reels">
          <Satir simge="video" ad="Aynı öncelikler Reels'te de geçerli" alt={t.reels ? "Kurum, önem, ajans ve yazar önceliği videolarda da uygulanır" : "Videolar yalnız güncellik ve ilgiye göre"}>
            <Dugme acik={t.reels} etiket="Reels'te uygula" degis={(v) => yaz({ reels: v })} kilitli={kapali} />
          </Satir>
        </Bolum>

        {veri.guncelleyen && veri.guncellendi ? (
          <p className="kb-ak-son"><Simge d={IKON.kalem} boyut={14} />{veri.guncelleyen} · {new Date(veri.guncellendi).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" })}</p>
        ) : null}
      </div>
      <div className="kb-ak-sag">
        <Onizleme satirlar={onizleme} ayar={t} hataMetni={onizlemeHatasi} yenileniyor={yenileniyor} ac={(id) => api.go("newsDetail", id)} />
      </div>
      <KayitCubugu sayi={sayi} mesgul={mesgul} kaydet={kaydet} vazgec={() => { setT(veri.ayar); setKayitHatasi(null); }} hata={kayitHatasi} />
    </div>
  );
}
