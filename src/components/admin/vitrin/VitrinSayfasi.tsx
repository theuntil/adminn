"use client";
/**
 * 74 — VİTRİN: ana sayfa, kategori ve şehir vitrinleri tek sayfada.
 *   /vitrin                     Ana sayfa vitrini (en çok 15; ana sayfanın en üstü)
 *   /vitrin/akis                Akış sırası (78): kurum haberi, önem, ajans ve yazar önceliği (AkisSirasi)
 *   /vitrin/kategoriler         kategori seçimi → /vitrin/kategori-<adres> (en çok 10; kategori sayfasının ve ana
 *                               sayfadaki kategori sırasının başı, uygulamada kategori akışının başı)
 *   /vitrin/sehirler            şehir seçimi → /vitrin/sehir-<adres> (en çok 10; şehir/il sayfasının ve ana sayfadaki
 *                               şehir sırasının başı, uygulamada şehir akışının başı)
 * Sıra sürükleyerek ya da oklarla; süre (kaldırana kadar, 24 saat, 1 hafta, 1 ay, tarih); süresi dolan ayrı listede
 * (yeniden açılır ya da çıkarılır); kategorisi/şehri sonradan değişen ya da yayından kalkan haber işaretli.
 * Eklenebilecek haberler yalnız o kategorinin/şehrin yayındaki haberleri (sunucu da denetler).
 * Uçlar: admin_vitrin_ozet, admin_vitrin_liste, admin_vitrin_aday, admin_vitrin_ekle, admin_vitrin_sirala,
 * admin_vitrin_cikar, admin_vitrin_sure (yama 352; yetki vitrin.yonet).
 * 76: geniş ekranda vitrin ve "Haber ekle" yan yana; yüklenirken satırların biçiminde iskelet; kategori listesinde renk
 * kutucuğu yok. Kategori sayfası aynı düzenleyiciyi gömülü kullanır (KategoriVitrini).
 */
import React from "react";

import { apiOku, cagir, type ErisimApi } from "@/components/admin/erisim/ortak";
import { siteKoku } from "@/components/admin/bildirim/ortak";
import { Bolum } from "@/components/admin/ortak/Bolum";
import AkisSirasi from "./AkisSirasi";
import { Bos, cdn, hata, IKON, SekmeCubugu, Simge, Uyari } from "@/components/admin/kisi/ortak";
import {
  adaylariOku, aramaAnahtari, bitisHesapla, bolumle, kalanMetni, listeOku, ozetOku, rotaOku, rotaYap, siteSayfasi, SURELER, tasi, yerelGirdi,
  type SureKodu, type VitrinHedefi, type VitrinKapsami, type VitrinKarti, type VitrinListesi, type VitrinOgesi, type VitrinOzeti, type VitrinRotasi, type VitrinSekmesi,
} from "@/lib/vitrin";

type Api = ErisimApi;
type HedefKapsami = Exclude<VitrinKapsami, "ana">;

const YILDIZ = "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z";
const TUTAMAC = "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01";
const YUKARI = "M12 19V5M6 11l6-6 6 6";
const ASAGI = "M12 5v14M18 13l-6 6-6-6";
const ARA = "M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM21 21l-4.3-4.3";
const GERI = "M15 18l-6-6 6-6";

const tarihMetni = (v: string | null) => {
  if (!v) return "";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" });
};

export default function VitrinSayfasi(props: { api?: unknown; rid?: unknown }) {
  const api = apiOku(props.api);
  const rota = rotaOku(typeof props.rid === "string" ? props.rid : null);
  if (!api) return null;
  return <Sayfa api={api} rota={rota} />;
}

function Sayfa({ api, rota }: { api: Api; rota: VitrinRotasi }) {
  const [ozet, setOzet] = React.useState<VitrinOzeti | null>(null);
  const [ozetHata, setOzetHata] = React.useState<string | null>(null);
  const istek = React.useRef(0);

  const ozetiTazele = React.useCallback(async () => {
    const n = ++istek.current;
    try {
      const o = ozetOku(await cagir(api, "admin_vitrin_ozet"));
      if (n === istek.current) { setOzet(o); setOzetHata(null); }
    } catch (e) {
      if (n === istek.current) setOzetHata(hata(e));
    }
  }, [api]);
  React.useEffect(() => { void ozetiTazele(); }, [ozetiTazele]);

  const git = React.useCallback((r: VitrinRotasi) => api.go("showcase", rotaYap(r)), [api]);
  const sekmeler: Array<{ kod: VitrinSekmesi; ad: string; sayi?: number | null }> = [
    { kod: "ana", ad: "Ana sayfa", sayi: ozet ? ozet.ana : null },
    { kod: "akis", ad: "Akış sırası" },
    { kod: "kategori", ad: "Kategoriler" },
    { kod: "sehir", ad: "Şehirler" },
  ];

  return (
    <div className="kb-vt">
      <SekmeCubugu kimlik="kb-vt-sekme" etiket="Vitrinler" tur="sayfa" secili={rota.sekme}
        sec={(k) => git({ sekme: k, hedef: null })} secenekler={sekmeler} />
      <div id="kb-vt-sekme-panel" role="tabpanel" aria-labelledby={`kb-vt-sekme-${rota.sekme}`} className="kb-vt-panel">
        {rota.sekme === "akis" ? <AkisSirasi api={api} /> : rota.sekme === "ana"
          ? <Duzenleyici api={api} kapsam="ana" hedef={null} degisti={ozetiTazele} yan />
          : <HedefliVitrin key={rota.sekme} api={api} kapsam={rota.sekme} hedef={rota.hedef} ozet={ozet} ozetHata={ozetHata}
              git={git} degisti={ozetiTazele} />}
      </div>
    </div>
  );
}

/* ══════════════ kategori / şehir: solda hedefler, sağda seçilenin vitrini ══════════════ */

function HedefliVitrin({ api, kapsam, hedef, ozet, ozetHata, git, degisti }: {
  api: Api; kapsam: HedefKapsami; hedef: string | null; ozet: VitrinOzeti | null; ozetHata: string | null;
  git: (r: VitrinRotasi) => void; degisti: () => Promise<void>;
}) {
  const hedefler = ozet ? (kapsam === "kategori" ? ozet.kategoriler : ozet.sehirler) : null;
  const secili = hedefler && hedef ? hedefler.find((h) => h.slug === hedef) ?? null : null;
  return (
    <div className="kb-vt-iki" data-secili={hedef ? "1" : "0"}>
      <div className="kb-vt-sol">
        <HedefListesi kapsam={kapsam} hedefler={hedefler} hata={ozetHata} secili={hedef} sec={(slug) => git({ sekme: kapsam, hedef: slug })} />
      </div>
      <div className="kb-vt-sag">
        {hedef ? (
          hedefler && !secili ? (
            <Bolum>
              <Bos simge={YILDIZ} baslik={kapsam === "kategori" ? "Kategori bulunamadı" : "Şehir bulunamadı"} />
            </Bolum>
          ) : (
            <Duzenleyici key={`${kapsam}:${hedef}`} api={api} kapsam={kapsam} hedef={hedef} hedefAdi={secili?.ad ?? null}
              geri={() => git({ sekme: kapsam, hedef: null })} degisti={degisti} />
          )
        ) : (
          <Bolum>
            <Bos simge={YILDIZ} baslik={kapsam === "kategori" ? "Bir kategori seç" : "Bir şehir seç"} />
          </Bolum>
        )}
      </div>
    </div>
  );
}

function HedefListesi({ kapsam, hedefler, hata: hataMetni, secili, sec }: {
  kapsam: HedefKapsami; hedefler: VitrinHedefi[] | null; hata: string | null; secili: string | null; sec: (slug: string) => void;
}) {
  const [ara, setAra] = React.useState("");
  const [yalnizDolu, setYalnizDolu] = React.useState(false);
  const anahtar = aramaAnahtari(ara);
  const dolu = (hedefler ?? []).filter((h) => h.adet > 0 || h.suresiDolan > 0).length;
  const gorunen = (hedefler ?? []).filter((h) => (!yalnizDolu || h.adet > 0 || h.suresiDolan > 0)
    && (!anahtar || aramaAnahtari(h.ad).includes(anahtar) || (h.plaka !== null && String(h.plaka).padStart(2, "0").startsWith(anahtar))));
  const ad = kapsam === "kategori" ? "Kategoriler" : "Şehirler";
  return (
    <Bolum liste baslik={ad} etiket={ad}>
      <div className="kb-vt-hedef-ust">
        <label className="kb-vt-ara">
          <Simge d={ARA} boyut={16} />
          <input type="search" value={ara} onChange={(e) => setAra(e.target.value)} aria-label={kapsam === "kategori" ? "Kategori ara" : "Şehir ya da plaka ara"}
            placeholder={kapsam === "kategori" ? "Kategori ara" : "Şehir ya da plaka"} />
        </label>
        <div className="kb-vt-cipler" role="group" aria-label="Göster">
          <button type="button" aria-pressed={!yalnizDolu} onClick={() => setYalnizDolu(false)} className="kb-vt-cip">Tümü</button>
          <button type="button" aria-pressed={yalnizDolu} onClick={() => setYalnizDolu(true)} className="kb-vt-cip">
            Vitrini olanlar{hedefler ? <span>{dolu}</span> : null}
          </button>
        </div>
      </div>
      {hataMetni && !hedefler ? <div className="kb-vt-ic"><Uyari ton="kotu">{hataMetni}</Uyari></div> : null}
      {!hedefler && !hataMetni ? <HedefIskeleti /> : null}
      {hedefler ? (
        gorunen.length ? (
          <ul className="kb-vt-hedefler">
            {gorunen.map((h) => (
              <li key={h.id}>
                <button type="button" className="kb-vt-hedef" aria-current={h.slug === secili ? "page" : undefined} onClick={() => sec(h.slug)}>
                  {kapsam === "sehir"
                    ? <span className="kb-vt-plaka" aria-hidden>{h.plaka !== null ? String(h.plaka).padStart(2, "0") : "–"}</span>
                    : null}
                  <span className="kb-vt-hedef-ad">{h.ad}</span>
                  {h.suresiDolan > 0 ? <span className="kb-vt-hedef-dolan" title={`${h.suresiDolan} haberin süresi doldu`} aria-label={`${h.suresiDolan} haberin süresi doldu`} /> : null}
                  {h.adet > 0 ? <span className="kb-vt-hedef-sayi" aria-label={`Vitrinde ${h.adet} haber`}>{h.adet}</span> : null}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="kb-vt-yok">{anahtar ? "Eşleşen yok." : yalnizDolu ? "Vitrini olan yok." : kapsam === "kategori" ? "Etkin kategori yok." : "Etkin şehir yok."}</p>
        )
      ) : null}
    </Bolum>
  );
}

/* ══════════════ bir vitrinin düzenleyicisi ══════════════ */

function Duzenleyici({ api, kapsam, hedef, hedefAdi, geri, degisti, yan = false, gomulu = false }: {
  api: Api; kapsam: VitrinKapsami; hedef: string | null; hedefAdi?: string | null; geri?: () => void; degisti: () => Promise<void>;
  /** geniş ekranda vitrin solda, "Haber ekle" sağda */
  yan?: boolean;
  /** başka bir sayfanın içinde (kategori sayfası): aday listesi kendi içinde kayar */
  gomulu?: boolean;
}) {
  const [liste, setListe] = React.useState<VitrinListesi | null>(null);
  const [yuklemeHatasi, setYuklemeHatasi] = React.useState<string | null>(null);
  const [sira, setSira] = React.useState<string[] | null>(null);
  const [surukle, setSurukle] = React.useState<string | null>(null);
  const [acikSure, setAcikSure] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const istek = React.useRef(0);
  const istem = React.useMemo(() => ({ kapsam, hedef }), [kapsam, hedef]);

  const yukle = React.useCallback(async () => {
    const n = ++istek.current;
    try {
      const l = listeOku(await cagir(api, "admin_vitrin_liste", { p: istem }), cdn());
      if (n !== istek.current) return;
      setListe(l);
      setSira(null);
      setYuklemeHatasi(null);
    } catch (e) {
      if (n === istek.current) setYuklemeHatasi(hata(e));
    }
  }, [api, istem]);
  React.useEffect(() => { void yukle(); }, [yukle]);

  const yenile = React.useCallback(async () => { await Promise.all([yukle(), degisti()]); }, [yukle, degisti]);

  const islem = async (ad: string, arg: Record<string, unknown>, basari: string | null, hataBasligi: string) => {
    setMesgul(true);
    try {
      await cagir(api, ad, { p: { ...istem, ...arg } });
      if (basari) api.toast("success", basari);
      return true;
    } catch (e) {
      api.toast("error", hataBasligi, e as Error);
      return false;
    } finally {
      setMesgul(false);
      void yenile();
    }
  };

  const { etkin, dolan } = React.useMemo(() => (liste ? bolumle(liste) : { etkin: [] as VitrinOgesi[], dolan: [] as VitrinOgesi[] }), [liste]);
  const etkinSirali = React.useMemo(() => {
    if (!sira) return etkin;
    const harita = new Map(etkin.map((o) => [o.kart.id, o]));
    return sira.map((id) => harita.get(id)).filter((o): o is VitrinOgesi => Boolean(o));
  }, [etkin, sira]);
  const sinir = liste?.sinir ?? (kapsam === "ana" ? 15 : 10);
  const dolu = etkin.length >= sinir;
  const ad = kapsam === "ana" ? "Ana sayfa vitrini" : `${liste?.ad ?? hedefAdi ?? ""} vitrini`;
  const site = siteSayfasi(siteKoku(), kapsam, liste?.slug ?? hedef);

  const siraKaydet = async (yeni: string[]) => {
    const once = etkin.map((o) => o.kart.id);
    if (yeni.join() === once.join()) { setSira(null); return; }
    setSira(yeni);
    await islem("admin_vitrin_sirala", { siralama: yeni }, null, "Sıra kaydedilemedi");
  };
  const tasiVeKaydet = (id: string, yer: number) => void siraKaydet(tasi(etkinSirali.map((o) => o.kart.id), id, yer));

  return (
    <div className="kb-vt-duzen" data-yan={yan ? "1" : undefined} data-gomulu={gomulu ? "1" : undefined}>
      <div className="kb-vt-duzen-sol">
      <Bolum liste etiket={ad}
        baslik={ad}
        sag={(
          <>
            {geri ? (
              <button type="button" className="kb-vt-geri" onClick={geri}>
                <Simge d={GERI} boyut={16} />{kapsam === "kategori" ? "Kategoriler" : "Şehirler"}
              </button>
            ) : null}
            {site ? <a className="kb-vt-site" href={site} target="_blank" rel="noopener noreferrer">Sitede gör<Simge d={IKON.dis} boyut={14} /></a> : null}
          </>
        )}>
        <div className="kb-vt-doluluk" aria-label={`${etkin.length} / ${sinir} haber`}>
          <span className="kb-vt-doluluk-sayi"><b>{liste ? etkin.length : "–"}</b> / {sinir}</span>
          <span className="kb-vt-doluluk-cubuk" aria-hidden><span style={{ width: `${Math.min(100, (etkin.length / sinir) * 100)}%` }} data-dolu={dolu ? "1" : "0"} /></span>
          {dolu ? <span className="kb-vt-hap" data-ton="uyari">Dolu</span> : null}
        </div>
        {yuklemeHatasi && !liste ? <div className="kb-vt-ic"><Uyari ton="kotu">{yuklemeHatasi}</Uyari></div> : null}
        {!liste && !yuklemeHatasi ? <SatirIskeleti satir={3} /> : null}
        {liste && !etkinSirali.length ? (
          <Bos simge={YILDIZ} baslik="Vitrin boş" />
        ) : null}
        {etkinSirali.length ? (
          <ol className="kb-vt-liste" aria-label={`${ad} sırası`}>
            {etkinSirali.map((o, i) => (
              <OgeSatiri key={o.kart.id} o={o} i={i} son={i === etkinSirali.length - 1} kapsam={kapsam} mesgul={mesgul}
                surukleniyor={surukle === o.kart.id} sureAcik={acikSure === o.kart.id}
                ac={() => api.go("newsDetail", o.kart.id)}
                sureyiAc={() => setAcikSure((x) => (x === o.kart.id ? null : o.kart.id))}
                yukari={() => tasiVeKaydet(o.kart.id, i - 1)} asagi={() => tasiVeKaydet(o.kart.id, i + 1)}
                cikar={() => void islem("admin_vitrin_cikar", { haber: o.kart.id }, "Vitrinden çıkarıldı", "Vitrinden çıkarılamadı")}
                sureKaydet={async (bitis) => { if (await islem("admin_vitrin_sure", { haber: o.kart.id, bitis }, "Süre güncellendi", "Süre güncellenemedi")) setAcikSure(null); }}
                surukleBasla={() => { setSurukle(o.kart.id); setSira(etkinSirali.map((x) => x.kart.id)); }}
                surukleUstunde={() => {
                  if (!surukle || surukle === o.kart.id) return;
                  setSira((s) => tasi(s ?? etkinSirali.map((x) => x.kart.id), surukle, i));
                }}
                surukleBitti={() => { setSurukle(null); if (sira) void siraKaydet(sira); }} />
            ))}
          </ol>
        ) : null}
      </Bolum>

      {dolan.length ? (
        <Bolum liste baslik="Süresi dolanlar" etiket="Süresi dolanlar">
          <ul className="kb-vt-liste">
            {dolan.map((o) => (
              <OgeSatiri key={o.kart.id} o={o} i={-1} son kapsam={kapsam} mesgul={mesgul} surukleniyor={false} sureAcik={acikSure === o.kart.id}
                ac={() => api.go("newsDetail", o.kart.id)}
                sureyiAc={() => setAcikSure((x) => (x === o.kart.id ? null : o.kart.id))}
                cikar={() => void islem("admin_vitrin_cikar", { haber: o.kart.id }, "Vitrinden çıkarıldı", "Vitrinden çıkarılamadı")}
                sureKaydet={async (bitis) => { if (await islem("admin_vitrin_sure", { haber: o.kart.id, bitis }, "Vitrinde yeniden açıldı", "Yeniden açılamadı")) setAcikSure(null); }} />
            ))}
          </ul>
        </Bolum>
      ) : null}

      </div>
      <div className="kb-vt-duzen-sag">
        {liste ? (
          <Adaylar api={api} kapsam={kapsam} istem={istem} dolu={dolu} sinir={sinir}
            surum={liste.ogeler.map((o) => `${o.kart.id}:${o.suresiDoldu ? 1 : 0}`).join()}
            ekle={(kart, bitis) => islem("admin_vitrin_ekle", { haber: kart.id, bitis }, "Vitrine eklendi", "Vitrine eklenemedi")} />
        ) : (
          <Bolum liste baslik="Haber ekle"><SatirIskeleti satir={4} dugmeli /></Bolum>
        )}
      </div>
    </div>
  );
}

/* ══════════════ iskeletler (satırların kendi biçiminde) ══════════════ */

function SatirIskeleti({ satir, dugmeli = false }: { satir: number; dugmeli?: boolean }) {
  return (
    <ul className="kb-vt-liste kb-vt-iskelet" role="status" aria-label="Yükleniyor">
      {Array.from({ length: satir }, (_, i) => (
        <li key={i} className="kb-vt-oge">
          <div className="kb-vt-oge-ana">
            <span className="kb-vt-isk kb-vt-isk-kapak" />
            <span className="kb-vt-metin">
              <span className="kb-vt-isk kb-vt-isk-satir" style={{ width: `${72 - i * 9}%` }} />
              <span className="kb-vt-isk kb-vt-isk-satir kb-vt-isk-ince" style={{ width: `${40 - i * 4}%` }} />
            </span>
            {dugmeli ? <span className="kb-vt-isk kb-vt-isk-dugme" /> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

function HedefIskeleti() {
  return (
    <ul className="kb-vt-hedefler kb-vt-iskelet" role="status" aria-label="Yükleniyor">
      {Array.from({ length: 7 }, (_, i) => (
        <li key={i}><span className="kb-vt-hedef"><span className="kb-vt-isk kb-vt-isk-satir" style={{ width: `${68 - (i % 3) * 14}%` }} /></span></li>
      ))}
    </ul>
  );
}

/**
 * 76 · Kategori sayfasına gömülü vitrin: o kategorinin vitrini (sıra, süre, çıkar) ve yanında "Haber ekle".
 * Yetki ve uçlar Vitrin sayfasıyla aynı; kategori adresi henüz kaydedilmediyse (yeni kategori) gösterilmez.
 */
export function KategoriVitrini(props: { api?: unknown; slug?: unknown; ad?: unknown }) {
  const api = apiOku(props.api);
  const slug = typeof props.slug === "string" ? props.slug.trim() : "";
  const ad = typeof props.ad === "string" ? props.ad : null;
  const degisti = React.useCallback(async () => {}, []);
  if (!api || !slug) return null;
  return (
    <div className="kb-vt kb-vt-kategori">
      <Duzenleyici key={slug} api={api} kapsam="kategori" hedef={slug} hedefAdi={ad} degisti={degisti} yan gomulu />
    </div>
  );
}

function OgeSatiri({ o, i, son, kapsam, mesgul, surukleniyor, sureAcik, ac, sureyiAc, yukari, asagi, cikar, sureKaydet, surukleBasla, surukleUstunde, surukleBitti }: {
  o: VitrinOgesi; i: number; son: boolean; kapsam: VitrinKapsami; mesgul: boolean; surukleniyor: boolean; sureAcik: boolean;
  ac: () => void; sureyiAc: () => void; yukari?: () => void; asagi?: () => void; cikar: () => void;
  sureKaydet: (bitis: string | null) => Promise<void>;
  surukleBasla?: () => void; surukleUstunde?: () => void; surukleBitti?: () => void;
}) {
  const simdi = Date.now();
  const kalan = kalanMetni(o.bitis, simdi);
  const siralanir = i >= 0 && Boolean(surukleBasla);
  const tarih = tarihMetni(o.kart.yayin);
  return (
    <li className="kb-vt-oge" data-surukleniyor={surukleniyor ? "1" : "0"} data-dolan={o.suresiDoldu ? "1" : "0"}
      draggable={siralanir && !mesgul}
      onDragStart={siralanir ? (e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", o.kart.id); surukleBasla?.(); } : undefined}
      onDragOver={siralanir ? (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; surukleUstunde?.(); } : undefined}
      onDrop={siralanir ? (e) => e.preventDefault() : undefined}
      onDragEnd={siralanir ? () => surukleBitti?.() : undefined}>
      <div className="kb-vt-oge-ana">
        {siralanir ? <span className="kb-vt-tutamac" aria-hidden title="Sürükleyerek sırala"><Simge d={TUTAMAC} boyut={18} kalin={3} /></span> : null}
        {i >= 0 ? <span className="kb-vt-sira" aria-label={`${i + 1}. sıra`}>{i + 1}</span> : null}
        <span className="kb-vt-kapak" aria-hidden>
          {o.kart.kapak ? <img src={o.kart.kapak} alt="" loading="lazy" draggable={false} /> : <Simge d={YILDIZ} boyut={18} />}
        </span>
        <span className="kb-vt-metin">
          <button type="button" className="kb-vt-baslik" onClick={ac} title={o.kart.baslik}>{o.kart.baslik}</button>
          <span className="kb-vt-alt">
            {[o.kart.kategori, tarih].filter(Boolean).join(" · ")}
            {!o.yayinda ? <span className="kb-vt-hap" data-ton="uyari">Yayında değil</span> : null}
            {o.kapsamDisi ? <span className="kb-vt-hap" data-ton="kotu">{kapsam === "kategori" ? "Artık bu kategoride değil" : "Artık bu şehirde değil"}</span> : null}
          </span>
        </span>
        <button type="button" className="kb-vt-sure" data-yakin={kalan.yakin ? "1" : "0"} aria-expanded={sureAcik} onClick={sureyiAc}
          aria-label={`Süre: ${kalan.metin}. Değiştir`}>
          <Simge d={IKON.saat} boyut={15} />{o.suresiDoldu ? "Yeniden aç" : kalan.metin}
        </button>
        <span className="kb-vt-eylemler">
          {siralanir ? (
            <>
              <button type="button" className="kb-vt-ikon" onClick={yukari} disabled={i === 0 || mesgul} aria-label="Yukarı taşı" title="Yukarı taşı"><Simge d={YUKARI} boyut={16} /></button>
              <button type="button" className="kb-vt-ikon" onClick={asagi} disabled={son || mesgul} aria-label="Aşağı taşı" title="Aşağı taşı"><Simge d={ASAGI} boyut={16} /></button>
            </>
          ) : null}
          <button type="button" className="kb-vt-ikon" data-ton="kotu" onClick={cikar} disabled={mesgul} aria-label="Vitrinden çıkar" title="Vitrinden çıkar"><Simge d={IKON.kapat} boyut={16} /></button>
        </span>
      </div>
      {sureAcik ? <SureDuzenle bitis={o.suresiDoldu ? null : o.bitis} yeniden={o.suresiDoldu} kaydet={sureKaydet} vazgec={sureyiAc} /> : null}
    </li>
  );
}

function SureDuzenle({ bitis, yeniden, kaydet, vazgec }: { bitis: string | null; yeniden: boolean; kaydet: (bitis: string | null) => Promise<void>; vazgec: () => void }) {
  const [kod, setKod] = React.useState<SureKodu>(bitis ? "tarih" : "suresiz");
  const [tarih, setTarih] = React.useState(yerelGirdi(bitis));
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const kaydetTikla = async () => {
    const r = bitisHesapla(kod, Date.now(), tarih);
    if ("hata" in r) { setHata(r.hata); return; }
    setMesgul(true);
    try { await kaydet(r.bitis); } finally { setMesgul(false); }
  };
  return (
    <div className="kb-vt-sure-panel">
      <SureSecici kod={kod} sec={(k) => { setKod(k); setHata(null); }} tarihli etiket="Vitrinde kalma süresi" />
      {kod === "tarih" ? (
        <label className="kb-vt-tarih">
          <span>Bitiş</span>
          <input type="datetime-local" value={tarih} min={yerelGirdi(new Date(Date.now() + 5 * 60_000).toISOString())}
            onChange={(e) => { setTarih(e.target.value); setHata(null); }} aria-invalid={hataMetni ? true : undefined} />
        </label>
      ) : null}
      {hataMetni ? <span className="kb-vt-hata" role="alert">{hataMetni}</span> : null}
      <span className="kb-vt-sure-dugmeler">
        <button type="button" className="kb-vt-dugme" onClick={vazgec}>Vazgeç</button>
        <button type="button" className="kb-vt-dugme" data-tur="ana" onClick={() => void kaydetTikla()} disabled={mesgul} aria-busy={mesgul || undefined}>
          {mesgul ? <span className="kb-donen" aria-hidden /> : null}{yeniden ? "Yeniden aç" : "Kaydet"}
        </button>
      </span>
    </div>
  );
}

function SureSecici({ kod, sec, tarihli, etiket }: { kod: SureKodu; sec: (k: SureKodu) => void; tarihli?: boolean; etiket: string }) {
  const secenekler: Array<{ kod: SureKodu; ad: string }> = [...SURELER.map((s) => ({ kod: s.kod as SureKodu, ad: s.ad })), ...(tarihli ? [{ kod: "tarih" as SureKodu, ad: "Tarih seç" }] : [])];
  return (
    <div className="kb-vt-segment" role="radiogroup" aria-label={etiket}>
      {secenekler.map((s) => (
        <button key={s.kod} type="button" role="radio" aria-checked={kod === s.kod} onClick={() => sec(s.kod)}>{s.ad}</button>
      ))}
    </div>
  );
}

/* ══════════════ eklenebilecek haberler ══════════════ */

function Adaylar({ api, kapsam, istem, dolu, sinir, surum, ekle }: {
  api: Api; kapsam: VitrinKapsami; istem: { kapsam: VitrinKapsami; hedef: string | null }; dolu: boolean; sinir: number;
  surum: string; ekle: (kart: VitrinKarti, bitis: string | null) => Promise<boolean>;
}) {
  const [ara, setAra] = React.useState("");
  const [sure, setSure] = React.useState<SureKodu>("suresiz");
  const [adaylar, setAdaylar] = React.useState<VitrinKarti[] | null>(null);
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const [ekleniyor, setEkleniyor] = React.useState<string | null>(null);
  const istek = React.useRef(0);

  React.useEffect(() => {
    const n = ++istek.current;
    const t = window.setTimeout(async () => {
      try {
        const v = adaylariOku(await cagir(api, "admin_vitrin_aday", { p: { ...istem, q: ara.trim() || null, limit: 20 } }), cdn());
        if (n === istek.current) { setAdaylar(v); setHata(null); }
      } catch (e) {
        if (n === istek.current) setHata(hata(e));
      }
    }, ara ? 250 : 0);
    return () => window.clearTimeout(t);
  }, [api, istem, ara, surum]);

  return (
    <Bolum liste baslik="Haber ekle">
      <div className="kb-vt-ekle-ust">
        <label className="kb-vt-ara kb-vt-ara--genis">
          <Simge d={ARA} boyut={16} />
          <input type="search" value={ara} onChange={(e) => setAra(e.target.value)} placeholder="Başlıkta ara" aria-label="Eklenecek haberi ara" />
        </label>
        <SureSecici kod={sure} sec={setSure} etiket="Eklenen haber vitrinde ne kadar kalsın" />
      </div>
      {dolu ? <div className="kb-vt-ic"><Uyari>Vitrin dolu ({sinir} haber).</Uyari></div> : null}
      {hataMetni ? <div className="kb-vt-ic"><Uyari ton="kotu">{hataMetni}</Uyari></div> : null}
      {!adaylar && !hataMetni ? <SatirIskeleti satir={4} dugmeli /> : null}
      {adaylar ? (
        adaylar.length ? (
          <ul className="kb-vt-liste">
            {adaylar.map((k) => (
              <li key={k.id} className="kb-vt-oge">
                <div className="kb-vt-oge-ana kb-vt-oge-ana--tek">
                  <span className="kb-vt-kapak" aria-hidden>{k.kapak ? <img src={k.kapak} alt="" loading="lazy" draggable={false} /> : <Simge d={YILDIZ} boyut={18} />}</span>
                  <span className="kb-vt-metin">
                    <span className="kb-vt-baslik kb-vt-baslik--duz" title={k.baslik}>{k.baslik}</span>
                    <span className="kb-vt-alt">{[k.kategori, tarihMetni(k.yayin)].filter(Boolean).join(" · ")}</span>
                  </span>
                  <button type="button" className="kb-vt-dugme" data-tur="ana" disabled={dolu || ekleniyor !== null} aria-busy={ekleniyor === k.id || undefined}
                    onClick={async () => {
                      const r = bitisHesapla(sure, Date.now());
                      if ("hata" in r) return;
                      setEkleniyor(k.id);
                      try { await ekle(k, r.bitis); } finally { setEkleniyor(null); }
                    }}>
                    {ekleniyor === k.id ? <span className="kb-donen" aria-hidden /> : <Simge d={IKON.arti} boyut={15} kalin={2.2} />}Ekle
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="kb-vt-yok">{ara.trim() ? "Eşleşen yayında haber yok." : kapsam === "ana" ? "Eklenecek yayında haber yok." : "Burada vitrine eklenecek yayında haber yok."}</p>
        )
      ) : null}
    </Bolum>
  );
}
