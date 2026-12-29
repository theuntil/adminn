"use client";
/**
 * 78 — HABERİN YAPAY ZEKÂ SAYFASI (/haberler/<kimlik>/yapay-zeka). Önceki açılır pencere yalnız görev çalıştırıyordu;
 * burada her değer kendi kartında: ne yazılmış, kim yazmış (yapay zekâ ya da editör), düzenle, elle ekle ya da
 * yapay zekâya işletmek için seç.
 *   İçerik     özet, sosyal medya metni, başlık önerisi, ek alanlar (Servisler › Yapay zekâ'da tanımlı)
 *   Değerlendirme  önem puanı ve gerekçesi, çocuklara uygunluk
 *   Çeviriler  sitenin her dili: çevirisi yoksa da elle eklenir
 * Elle yazılan değerin üstüne otomatik çalışma yazmaz; o görev burada yeniden işletilirse yapay zekânın sonucu geçer.
 * Yapay zekâ kapalıyken elle düzenleme çalışır, seçim olmaz.
 * Uçlar: admin_haber_ai, admin_haber_ai_kaydet, admin_haber_ceviri_kaydet (yama 356); admin_ai_haber_gorevleri,
 * admin_ai_gorev_calistir; public_diller.
 */
import React from "react";

import { apiOku, Iskelet, type PanelApi } from "@/components/admin/bildirim/ortak";
import OnemSecici from "@/components/admin/haber-ekle/OnemSecici";
import BosDurum from "@/components/admin/ortak/BosDurum";
import { cagir, hata, IKON, Simge } from "@/components/admin/kisi/ortak";
import { haberGorevleriOku, type Gorev, type HaberGorevleri } from "@/lib/ai-gorev";
import { bayrakVar } from "@/lib/bayraklar";
import { siteDilleriOku, type SiteDili } from "@/lib/haber-ceviri";
import { alanYuku, degerMetni, haberAiOku, type EkAlan, type HaberAi, type HaberCevirisi } from "@/lib/haber-ai";

const GERI = "M15 18l-6-6 6-6";
const YILDIZ = "M12 3l1.9 4.7L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6-4.6-1.9 4.6-1.8zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z";
const SIMGELER: Record<string, string> = {
  ozet: "M4 6h16M4 12h10M4 18h13", instagram: "M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4",
  baslik_onerisi: "M4 7V4h16v3M9 20h6M12 4v16", onem: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  cocuk: "M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 22v-7l-2-1 2-5h8l2 5-2 1v7", alan: "M4 4h7l9 9-7 7-9-9zM8 8h.01",
};
const suruyor = (g?: Gorev | null) => g?.son?.durum === "bekliyor" || g?.son?.durum === "isleniyor";
const tarih = (iso: string | null) => {
  const d = iso ? new Date(iso) : null;
  return d && Number.isFinite(d.getTime()) ? d.toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
};

interface Secim { gorevler: Map<string, Gorev>; acik: boolean; secili: Set<string>; sec: (id: string) => void }

/** Bir değerin kartı: başlık, durum, içerik; altta Düzenle/Ekle ve "Yapay zekâ ile işle" seçimi */
function Kart({ ad, simge, gorev, secim, dolu, elle, duzenleniyor, duzenle, kilitli, genis, bayrak, children }: {
  ad: string; simge?: string; gorev?: string; secim: Secim; dolu: boolean; elle: boolean; duzenleniyor: boolean; duzenle?: () => void; kilitli?: boolean;
  genis?: boolean; bayrak?: React.ReactNode; children: React.ReactNode;
}) {
  const g = gorev ? secim.gorevler.get(gorev) : undefined;
  const calisiyor = suruyor(g);
  const secili = !!gorev && secim.secili.has(gorev);
  const durum = calisiyor ? ["islem", "İşleniyor"] : elle ? ["elle", "Elle yazıldı"] : dolu ? ["yz", "Yapay zekâ"] : g?.son?.durum === "basarisiz" ? ["hata", "Başarısız"] : ["bos", "Boş"];
  return (
    <section className="kb-ha-kart" data-genis={genis ? "1" : undefined} data-secili={secili ? "1" : undefined} data-acik={duzenleniyor ? "1" : undefined} aria-label={ad}>
      <header className="kb-ha-kart-ust">
        {bayrak ?? <span className="kb-ha-simge" aria-hidden><Simge d={simge ?? SIMGELER.alan!} boyut={19} /></span>}
        <h3>{ad}</h3>
        <span className="kb-ha-durum" data-ton={durum[0]} title={durum[0] === "hata" ? g?.son?.hata ?? undefined : g?.son?.an ? tarih(g.son.an) : undefined}>
          {calisiyor ? <span className="kb-donen" aria-hidden /> : null}{durum[1]}
        </span>
      </header>
      <div className="kb-ha-kart-ic">{children}</div>
      {!duzenleniyor && (duzenle || g) ? (
        <footer className="kb-ha-kart-alt">
          {duzenle ? <button type="button" className="kb-ha-dugme" onClick={duzenle} disabled={kilitli || calisiyor}><Simge d={dolu ? IKON.kalem : IKON.arti} boyut={15} />{dolu ? "Düzenle" : "Elle ekle"}</button> : null}
          {g && secim.acik ? (
            <label className="kb-ha-sec" data-secili={secili ? "1" : undefined}>
              <input type="checkbox" checked={secili} disabled={calisiyor} onChange={() => secim.sec(g.id)} />
              <span aria-hidden className="kb-ha-kutu"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
              {dolu ? "Yeniden işle" : "İşle"}
            </label>
          ) : null}
        </footer>
      ) : null}
    </section>
  );
}

function KaydetSatiri({ kaydet, vazgec, mesgul, hataMetni, sil }: { kaydet: () => void; vazgec: () => void; mesgul: boolean; hataMetni: string | null; sil?: () => void }) {
  return (
    <>
      {hataMetni ? <p role="alert" className="kb-vt-hata">{hataMetni}</p> : null}
      <div className="kb-ha-kaydet">
        {sil ? <button type="button" className="kb-ha-dugme" data-ton="kotu" onClick={sil} disabled={mesgul}>Sil</button> : null}
        <span />
        <button type="button" className="kb-ha-dugme" onClick={vazgec} disabled={mesgul}>Vazgeç</button>
        <button type="button" className="kb-ha-dugme" data-ton="ana" onClick={kaydet} disabled={mesgul}>{mesgul ? <span className="kb-donen" aria-hidden /> : null}Kaydet</button>
      </div>
    </>
  );
}

function MetinDuzenle({ ilk, sinir, satir, etiket, kaydet, vazgec, ipucu }: {
  ilk: string; sinir: number; satir: number; etiket: string; kaydet: (v: string) => Promise<void>; vazgec: () => void; ipucu?: string;
}) {
  const [v, setV] = React.useState(ilk);
  const [mesgul, setMesgul] = React.useState(false);
  const [h, setH] = React.useState<string | null>(null);
  const yap = async (deger: string) => {
    setMesgul(true);
    try { await kaydet(deger); } catch (e) { setH(e instanceof Error && !("code" in e) ? e.message : hata(e)); setMesgul(false); }
  };
  return (
    <div className="kb-ha-form">
      <textarea autoFocus aria-label={etiket} value={v} onChange={(e) => { setV(e.target.value); setH(null); }} rows={satir} maxLength={sinir} />
      <span className="kb-ha-ipucu"><span>{ipucu ?? ""}</span><span>{v.length.toLocaleString("tr-TR")} / {sinir.toLocaleString("tr-TR")}</span></span>
      <KaydetSatiri kaydet={() => void yap(v)} vazgec={vazgec} mesgul={mesgul} hataMetni={h} sil={ilk ? () => void yap("") : undefined} />
    </div>
  );
}

function SecenekDuzenle({ ilk, etiket, secenekler, neden, kaydet, vazgec }: {
  ilk: string; etiket: string; secenekler: ReadonlyArray<readonly [string, string]>; neden?: { gerekli: string; ilk: string }; kaydet: (v: string, n: string) => Promise<void>; vazgec: () => void;
}) {
  const [v, setV] = React.useState(ilk);
  const [n, setN] = React.useState(neden?.ilk ?? "");
  const [mesgul, setMesgul] = React.useState(false);
  const [h, setH] = React.useState<string | null>(null);
  const nedenli = !!neden && v === neden.gerekli;
  const yap = async () => {
    if (!v) { setH("Bir seçenek seç."); return; }
    if (nedenli && !n.trim()) { setH("Kısa bir neden yaz."); return; }
    setMesgul(true);
    try { await kaydet(v, n.trim()); } catch (e) { setH(hata(e)); setMesgul(false); }
  };
  return (
    <div className="kb-ha-form">
      <div className="kb-ha-secenekler" role="radiogroup" aria-label={etiket}>
        {secenekler.map(([k, ad]) => <button key={k} type="button" role="radio" aria-checked={v === k} onClick={() => { setV(k); setH(null); }}>{ad}</button>)}
      </div>
      {nedenli ? <input autoFocus aria-label="Neden" placeholder="Neden" value={n} maxLength={200} onChange={(e) => { setN(e.target.value); setH(null); }} /> : null}
      <KaydetSatiri kaydet={() => void yap()} vazgec={vazgec} mesgul={mesgul} hataMetni={h} />
    </div>
  );
}

function CeviriDuzenle({ ilk, yon, kaydet, vazgec }: { ilk: HaberCevirisi | null; yon: string; kaydet: (d: { baslik: string; ozet: string; icerik: string }) => Promise<void>; vazgec: () => void }) {
  const [f, setF] = React.useState({ baslik: ilk?.title ?? "", ozet: ilk?.spot ?? "", icerik: ilk?.body ?? "" });
  const [mesgul, setMesgul] = React.useState(false);
  const [h, setH] = React.useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setF((o) => ({ ...o, [k]: e.target.value })); setH(null); };
  const yap = async (d: typeof f) => {
    if (!d.baslik.trim() && (d.ozet.trim() || d.icerik.trim())) { setH("Çevirinin başlığını yaz."); return; }
    setMesgul(true);
    try { await kaydet(d); } catch (e) { setH(hata(e)); setMesgul(false); }
  };
  return (
    <div className="kb-ha-form" dir={yon === "rtl" ? "rtl" : undefined}>
      <label><span>Başlık</span><input autoFocus value={f.baslik} onChange={set("baslik")} maxLength={300} /></label>
      <label><span>Özet</span><textarea value={f.ozet} onChange={set("ozet")} rows={3} maxLength={1000} /></label>
      <label><span>Metin</span><textarea value={f.icerik} onChange={set("icerik")} rows={12} maxLength={200000} /></label>
      <KaydetSatiri kaydet={() => void yap(f)} vazgec={vazgec} mesgul={mesgul} hataMetni={h} sil={ilk?.hazir ? () => void yap({ baslik: "", ozet: "", icerik: "" }) : undefined} />
    </div>
  );
}

const Bos = ({ yazi = "Henüz yazılmadı" }: { yazi?: string }) => <p className="kb-ha-bos">{yazi}</p>;

export default function HaberAiSayfasi(props: { api?: unknown; haber?: unknown }) {
  const api = apiOku(props.api);
  const haber = typeof props.haber === "string" && /^[0-9a-f-]{36}$/i.test(props.haber) ? props.haber : null;
  if (!api) return null;
  if (!haber) return <BosDurum cerceve simge="search" baslik="Haber bulunamadı" />;
  return <Sayfa key={haber} api={api} haber={haber} />;
}

function Sayfa({ api, haber }: { api: PanelApi; haber: string }) {
  const [v, setV] = React.useState<HaberAi | null | undefined>(undefined);
  const [g, setG] = React.useState<HaberGorevleri | null>(null);
  const [diller, setDiller] = React.useState<SiteDili[]>([]);
  const [secili, setSecili] = React.useState<Set<string>>(() => new Set());
  const [acik, setAcik] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const [gecmis, setGecmis] = React.useState(false);
  const [onem, setOnem] = React.useState<number | null>(null);

  const oku = React.useCallback(async () => {
    try {
      const [a, b] = await Promise.all([cagir(api, "admin_haber_ai", { p_id: haber }), cagir(api, "admin_ai_haber_gorevleri", { p_haber: haber }).catch(() => null)]);
      const y = haberAiOku(a);
      setV(y);
      setOnem(y?.onem.elle ? y.onem.deger : null);
      if (b) setG(haberGorevleriOku(b));
      setHata(null);
    } catch (e) {
      setHata(hata(e));
      setV((x) => x ?? null);
    }
  }, [api, haber]);
  React.useEffect(() => { void oku(); }, [oku]);
  React.useEffect(() => { void cagir(api, "public_diller").then((x) => setDiller(siteDilleriOku(x)), () => undefined); }, [api]);

  /* iş sürerken 4 sn'de bir; bitince değerler de tazelenir. Açık düzenleme kutusunun yazısı korunur (kendi durumu var). */
  const calisan = !!g?.gorevler.some((x) => suruyor(x));
  React.useEffect(() => {
    if (!calisan) return;
    const z = setInterval(() => { void oku(); }, 4000);
    return () => clearInterval(z);
  }, [calisan, oku]);

  const gorevler = React.useMemo(() => new Map((g?.gorevler ?? []).map((x) => [x.id, x])), [g]);
  if (v === undefined) return <div className="kb-ha"><Iskelet satir={5} /></div>;
  if (v === null) return <BosDurum cerceve simge="search" baslik="Haber açılamadı" metin={hataMetni ?? undefined} eylem="Haberler" eylemTikla={() => api.go("news")} />;

  const secim: Secim = {
    gorevler, acik: g?.acik === true, secili,
    sec: (id) => setSecili((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; }),
  };
  const kapat = () => setAcik(null);
  const yaz = async (alanlar: Record<string, unknown>) => {
    const y = haberAiOku(await cagir(api, "admin_haber_ai_kaydet", { p: { haber, alanlar } }));
    if (y) { setV(y); setOnem(y.onem.elle ? y.onem.deger : null); }
    setAcik(null);
    api.toast("success", "Kaydedildi");
  };
  const ceviriYaz = async (locale: string, d: { baslik: string; ozet: string; icerik: string }) => {
    const y = haberAiOku(await cagir(api, "admin_haber_ceviri_kaydet", { p: { haber, locale, ...d } }));
    if (y) setV(y);
    setAcik(null);
    api.toast("success", d.baslik.trim() ? "Çeviri kaydedildi" : "Çeviri silindi");
  };
  const isle = async () => {
    setMesgul(true);
    try {
      await cagir(api, "admin_ai_gorev_calistir", { p_haber: haber, p_gorevler: [...secili] });
      setSecili(new Set());
      api.toast("success", "İşleme alındı", "Sonuçlar hazır oldukça kartlarda görünür.");
      await oku();
    } catch (e) {
      api.toast("error", "İşlenemedi", hata(e));
    } finally {
      setMesgul(false);
    }
  };

  const secilebilir = [...gorevler.values()].filter((x) => !suruyor(x));
  const hepsi = secilebilir.length > 0 && secili.size >= secilebilir.length;
  const elle = (k: string) => v.elle.includes(k);
  const metinKarti = (k: "ozet" | "instagram" | "baslik_onerisi", ad: string, deger: string | null, sinir: number, satir: number, gorev: string, genis = false) => (
    <Kart key={k} ad={ad} simge={SIMGELER[k]} gorev={gorev} secim={secim} dolu={!!deger} elle={elle(k)} duzenleniyor={acik === k} duzenle={() => setAcik(k)} genis={genis}>
      {acik === k ? <MetinDuzenle ilk={deger ?? ""} sinir={sinir} satir={satir} etiket={ad} vazgec={kapat} kaydet={(x) => yaz({ [k]: x })} />
        : deger ? <p className="kb-ha-metin">{deger}</p> : <Bos />}
    </Kart>
  );
  const alanKarti = (a: EkAlan) => {
    const k = `alan:${a.anahtar}`;
    const yazi = degerMetni(a.deger);
    return (
      <Kart key={k} ad={a.etiket} gorev={k} secim={secim} dolu={a.deger !== null} elle={elle(k)} duzenleniyor={acik === k} duzenle={() => setAcik(k)}>
        {acik === k ? (
          a.tip === "evet_hayir"
            ? <SecenekDuzenle ilk={a.deger === null ? "" : a.deger ? "evet" : "hayir"} etiket={a.etiket} secenekler={[["evet", "Evet"], ["hayir", "Hayır"], ["bos", "Boş bırak"]]} vazgec={kapat}
                kaydet={(x) => yaz({ [k]: x === "bos" ? null : x === "evet" })} />
            : <MetinDuzenle ilk={yazi} sinir={a.tip === "uzun_metin" ? 4000 : 500} satir={a.tip === "uzun_metin" ? 7 : a.tip === "liste" ? 3 : 2} etiket={a.etiket} vazgec={kapat}
                ipucu={a.tip === "liste" ? "Virgülle ayır" : a.tip === "sayi" ? "Sayı" : undefined} kaydet={async (x) => yaz({ [k]: alanYuku(a, x) })} />
        ) : a.deger === null ? <Bos /> : Array.isArray(a.deger) ? <span className="kb-ha-etiketler">{a.deger.map((x) => <span key={x}>{x}</span>)}</span> : <p className="kb-ha-metin">{yazi}</p>}
      </Kart>
    );
  };
  const cocuk = v.cocuk.deger === null ? null : v.cocuk.deger ? "Uygun" : "Uygun değil";
  const ceviriDilleri = diller.filter((d) => d.kod !== "tr");
  const onemDegisti = onem !== (v.onem.elle ? v.onem.deger : null);

  return (
    <div className="kb-ha">
      <button type="button" className="kb-kn-geri" onClick={() => api.go("newsDetail", haber)}><Simge d={GERI} boyut={16} />Haber</button>
      <header className="kb-ha-ust">
        <span className="kb-ha-ust-simge" aria-hidden><Simge d={YILDIZ} boyut={28} /></span>
        <span className="kb-ha-ust-metin"><h1>Yapay zekâ</h1><span>{v.baslik}</span></span>
        {g?.acik && secilebilir.length ? (
          <button type="button" className="kb-ha-dugme" aria-pressed={hepsi} onClick={() => setSecili(hepsi ? new Set() : new Set(secilebilir.map((x) => x.id)))}>{hepsi ? "Seçimi temizle" : "Hepsini seç"}</button>
        ) : null}
      </header>
      {hataMetni ? <div role="alert" className="kb-ai-uyari" data-tur="hata"><span>{hataMetni}</span><button type="button" onClick={() => void oku()}>Yeniden dene</button></div> : null}
      {g && !g.acik ? (
        <div className="kb-ai-uyari"><span>Yapay zekâ kapalı. Değerleri elle yazabilirsin.</span><button type="button" onClick={() => api.go("serviceDetail", "ai")}>Yapay zekâ ayarları</button></div>
      ) : null}

      <h2 className="kb-ha-baslik">İçerik</h2>
      <div className="kb-ha-izgara" data-duzen="icerik">
        {metinKarti("ozet", "Özet", v.ozet, 2000, 7, "ozet", true)}
        {metinKarti("instagram", "Sosyal medya metni", v.instagram, 600, 5, "sosyal")}
        {metinKarti("baslik_onerisi", "Başlık önerisi", v.baslikOnerisi, 300, 3, "baslik_onerisi")}
        {v.alanlar.map(alanKarti)}
      </div>

      <h2 className="kb-ha-baslik">Değerlendirme</h2>
      <div className="kb-ha-izgara">
        <Kart ad="Önem" simge={SIMGELER.onem} gorev="onem" secim={secim} dolu={v.onem.deger !== null} elle={v.onem.elle} duzenleniyor={acik === "onem_gerekce"}
          duzenle={() => setAcik("onem_gerekce")}>
          <OnemSecici deger={onem} yz={v.onem.yz} degis={v.yayinlayabilir ? setOnem : undefined} kimlik="kb-ha-onem" />
          {onemDegisti ? (
            <div className="kb-ha-kaydet"><span />
              <button type="button" className="kb-ha-dugme" onClick={() => setOnem(v.onem.elle ? v.onem.deger : null)}>Vazgeç</button>
              <button type="button" className="kb-ha-dugme" data-ton="ana" onClick={() => { void yaz({ onem }).catch((e) => api.toast("error", "Kaydedilemedi", hata(e))); }}>Puanı kaydet</button>
            </div>
          ) : null}
          {acik === "onem_gerekce" ? <MetinDuzenle ilk={v.gerekce ?? ""} sinir={500} satir={3} etiket="Gerekçe" ipucu="Gerekçe" vazgec={kapat} kaydet={(x) => yaz({ onem_gerekce: x })} />
            : v.gerekce ? <p className="kb-ha-metin">{v.gerekce}</p> : null}
        </Kart>
        <Kart ad="Çocuklara uygun mu" simge={SIMGELER.cocuk} gorev="cocuk" secim={secim} dolu={cocuk !== null} elle={v.cocuk.elle} duzenleniyor={acik === "cocuk"} duzenle={() => setAcik("cocuk")}>
          {acik === "cocuk" ? (
            <SecenekDuzenle ilk={v.cocuk.elle ? (v.cocuk.deger ? "uygun" : "uygun_degil") : "otomatik"} etiket="Çocuklara uygun mu"
              secenekler={[["uygun", "Uygun"], ["uygun_degil", "Uygun değil"], ["otomatik", "Yapay zekâya bırak"]]} neden={{ gerekli: "uygun_degil", ilk: v.cocuk.elle ? v.cocuk.sebepler[0] ?? "" : "" }}
              vazgec={kapat} kaydet={(x, n) => yaz({ cocuk: x, ...(x === "uygun_degil" ? { cocuk_neden: n } : {}) })} />
          ) : (
            <>
              {cocuk ? <span className="kb-ha-karar" data-ton={v.cocuk.deger ? "iyi" : "kotu"}>{cocuk}</span> : <Bos yazi="Karar bekliyor" />}
              {v.cocuk.sebepler.length ? <p className="kb-ha-metin">{v.cocuk.sebepler.join(" · ")}</p> : null}
            </>
          )}
        </Kart>
      </div>

      <h2 className="kb-ha-baslik">Çeviriler</h2>
      {ceviriDilleri.length ? (
        <div className="kb-ha-izgara">
          {ceviriDilleri.map((d) => {
            const c = v.ceviriler.find((x) => x.locale === d.kod) ?? null;
            const k = `ceviri:${d.kod}`;
            const bayrak = d.bayrak && bayrakVar(d.bayrak) ? <img className="kb-ha-bayrak" src={`/assets/flags/${d.bayrak}.svg`} alt="" width={40} height={40} />
              : <span className="kb-ha-simge" aria-hidden>{d.kod.toUpperCase()}</span>;
            return (
              <Kart key={k} ad={d.ad} bayrak={bayrak} gorev={k} secim={secim} dolu={!!c?.hazir} elle={!!c?.hazir && c.elle} duzenleniyor={acik === k} duzenle={() => setAcik(k)} genis={acik === k}>
                {acik === k ? <CeviriDuzenle ilk={c} yon={d.yon} vazgec={kapat} kaydet={(x) => ceviriYaz(d.kod, x)} />
                  : c?.hazir ? <div dir={d.yon === "rtl" ? "rtl" : undefined} className="kb-ha-ceviri"><b>{c.title}</b>{c.spot ? <p className="kb-ha-metin">{c.spot}</p> : null}</div>
                    : <Bos yazi="Çevirisi yok" />}
              </Kart>
            );
          })}
        </div>
      ) : (
        <div className="kb-ai-uyari" data-tur="bilgi"><span>Sitede Türkçeden başka dil yok.</span><button type="button" onClick={() => api.go("settings", "tab:region")}>Dil ekle</button></div>
      )}

      {g?.gecmis.length ? (
        <section className="kb-ha-gecmis">
          <button type="button" className="kb-ai-gecmis-dugme" aria-expanded={gecmis} onClick={() => setGecmis((x) => !x)}>Çalışma geçmişi ({g.gecmis.length})</button>
          {gecmis ? (
            <ol className="kb-ai-gecmis-liste">
              {g.gecmis.map((h) => (
                <li key={h.id}>
                  <span className="kb-ai-gecmis-ad">{h.ad}</span>
                  <span className="kb-ha-durum" data-ton={h.durum === "basarisiz" ? "hata" : h.durum === "tamamlandi" ? "yz" : "bos"}>{{ tamamlandi: "Tamamlandı", basarisiz: "Başarısız", bekliyor: "Sırada", isleniyor: "İşleniyor", atlandi: "Atlandı" }[h.durum]}</span>
                  <span className="kb-ai-gecmis-zaman">{h.tetik === "elle" ? "Elle" : h.tetik === "kural" ? "Kural" : "Otomatik"} · {tarih(h.an)}</span>
                  {h.hata ? <span className="kb-ai-gecmis-hata">{h.hata}</span> : null}
                </li>
              ))}
            </ol>
          ) : null}
        </section>
      ) : null}

      {secili.size ? (
        <div className="kb-ha-cubuk" role="region" aria-label="Seçilen görevler">
          <span>{secili.size} görev seçildi</span>
          <button type="button" onClick={() => setSecili(new Set())} disabled={mesgul}>Temizle</button>
          <button type="button" data-ton="ana" onClick={() => void isle()} disabled={mesgul}>{mesgul ? <span className="kb-donen" aria-hidden /> : <Simge d={YILDIZ} boyut={17} />}Yapay zekâ ile işle</button>
        </div>
      ) : null}
    </div>
  );
}
