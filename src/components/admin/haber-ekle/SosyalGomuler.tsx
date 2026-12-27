"use client";
/**
 * Haber yazma › Sosyal medya (45 · 46) — habere Instagram, X, YouTube, TikTok ya da Facebook gönderisi,
 * videosu ya da hesabı eklenir; sitede ve uygulamalarda haberin sonunda, galerinin üstünde görünür.
 *
 *   • Bağlantıyı SUNUCU çözer (`gomu_cozumle`, ağa çıkmaz): panelde görünen ile kaydedilen aynı
 *     `{platform, tur, kimlik}`.
 *   • 46: eklerken önizleme — bağlantı yazılınca (yapıştırınca hemen) çözülür ve altında küçük önizleme
 *     çıkar: video küçük oynatıcı/çerçeve, hesap sade kart. Listede her satırın önizlemesi açılıp kapanır.
 *     Çerçeveler platformun KENDİ kökeninde ve sandbox'ta (betik panele girmez);
 *     YouTube önce küçük resim, dokununca çerezsiz oynatıcı.
 *   • 59: haber yazmada Medya adımında (düzenlemede medya kartının altında); tek alan: platform simgesi,
 *     bağlantı ve "Ekle" aynı kutuda; eklenen satır kapalı gelir (liste derli toplu), önizleme gözle açılır.
 *   • Liste ve alana yazılmış (eklenmemiş) metin üst bileşende tutulur: kayıt, eklenmemiş bağlantı varken
 *     durur ve uyarı alanın altında da görünür (`bekleyen`, lib/gomu.ts › GOMU_METNI.bekleyen).
 *   • Uyarı, verildiği metne bağlıdır: alan dışarıdan boşalırsa ("Vazgeç" haberi yeniden açınca) eski uyarı kalmaz.
 *
 * Erişilebilirlik: alanın etiketi ve açıklaması bağlı, hata `role="alert"`la okunur, satır düğmelerinin adları
 * var, taşıyınca/kaldırınca odak kaybolmaz; önizleme çerçevelerinin başlığı var.
 */
import React from "react";

import { apiOku } from "@/components/admin/bildirim/ortak";
import {
  GOMU_EN_FAZLA, GOMU_METNI, PLATFORM_ADI, cerceveAdresi, cozumOku, gomuAcEtiketi, gomuAdresi, gomuAnahtari, gomuEkle,
  gomuGorunenKimlik, gomuKaldir, gomuTasi, gomuTurAdi, gomuleriOku, hesapAdi, igGorselAdresi, onizlemeOlcusu, onizlemeTuru, ytKapak,
  ytOynatici, type Gomu, type GomuPlatform, type GomuUyari,
} from "@/lib/gomu";

const SIMGE: Record<GomuPlatform, React.ReactNode> = {
  instagram: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.2 6.8h.01" />
    </svg>
  ),
  x: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden>
      <path d="M4.5 4.5l15 15M19.5 4.5l-6.2 6.9M10.7 13.6L4.5 19.5" />
    </svg>
  ),
  youtube: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9.3v5.4l4.6-2.7z" fill="currentColor" />
    </svg>
  ),
  tiktok: (
    <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden>
      <path d="M14.5 3h3c.3 2.2 1.7 3.7 3.8 4v3.1c-1.4 0-2.7-.4-3.8-1.1v6.4a5.6 5.6 0 1 1-5.6-5.6c.3 0 .6 0 .9.1v3.2a2.5 2.5 0 1 0 1.7 2.3V3z" fill="currentColor" />
    </svg>
  ),
  facebook: (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path d="M13.6 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3A21 21 0 0 0 14.4 4c-2.3 0-3.9 1.4-3.9 4v2.3H7.9v3h2.6V21h3.1z" fill="currentColor" />
    </svg>
  ),
};

const OK = {
  yukari: "M12 19V5M6 11l6-6 6 6",
  asagi: "M12 5v14M18 13l-6 6-6-6",
  kaldir: "M6 6l12 12M18 6L6 18",
  dis: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  baglanti: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  goz: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
};

function Cizgi({ d, boyut = 16 }: { d: string; boyut?: number }) {
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

const SANDBOX = "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation";

/** Küçük önizleme: video küçük oynatıcı/çerçeve, Instagram gönderisi görsel, öbür gönderiler küçültülmüş çerçeve, hesap sade kart */
export function GomuOnizleme({ g, genislik = 220 }: { g: Gomu; genislik?: number }) {
  const ilkTur = onizlemeTuru(g);
  const [oynat, setOynat] = React.useState(false);
  const [yuklendi, setYuklendi] = React.useState(false);
  /* 50: görsel alınamazsa Instagram'ın kendi çerçevesine dönülüyor (gönderi yine görünür) */
  const [igCerceve, setIgCerceve] = React.useState(false);
  const tur = ilkTur === "ig" && igCerceve ? "cerceve" : ilkTur;
  const ad = gomuTurAdi(g);
  if (tur === "hesap") {
    const h = hesapAdi(g);
    return (
      <a className="kb-gm-hesap" data-platform={g.platform} href={gomuAdresi(g)} target="_blank" rel="noopener noreferrer">
        <span className="kb-gm-hesap-simge" aria-hidden>{SIMGE[g.platform]}</span>
        <span className="kb-gm-hesap-metin">
          <strong translate="no">{h ?? gomuGorunenKimlik(g)}</strong>
          <span>{ad}</span>
        </span>
        <span className="kb-gm-hesap-ac">Profili aç<Cizgi d={OK.dis} boyut={13} /></span>
      </a>
    );
  }
  if (tur === "ig") {
    return (
      <a className="kb-gm-oz kb-gm-oz-ig" data-platform="instagram" href={gomuAdresi(g)} target="_blank" rel="noopener noreferrer"
        style={{ width: Math.min(genislik, 400) }} aria-label={`${ad} (yeni sekmede açılır)`}>
        <img src={igGorselAdresi(g.kimlik)} alt="" loading="lazy" decoding="async" onError={() => setIgCerceve(true)} />
      </a>
    );
  }
  const o = onizlemeOlcusu(g);
  const olcek = Math.min(1, genislik / o.genislik);
  const w = Math.round(o.genislik * olcek), h = Math.round(o.yukseklik * olcek);
  if (tur === "youtube") {
    return (
      <div className="kb-gm-oz" data-platform="youtube" style={{ width: w, height: h }}>
        {oynat ? (
          <iframe src={ytOynatici(g.kimlik)} title={ad} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin" style={{ width: w, height: h, border: 0, display: "block" }} />
        ) : (
          <button type="button" className="kb-gm-oz-yt" onClick={() => setOynat(true)} aria-label={`Oynat: ${ad}`}>
            <img src={ytKapak(g.kimlik)} alt="" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
            <span className="kb-gm-oz-oynat" aria-hidden>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.6v12.8c0 .8.9 1.3 1.6.9l10-6.4c.6-.4.6-1.4 0-1.8l-10-6.4C8.9 4.3 8 4.8 8 5.6z" /></svg>
            </span>
          </button>
        )}
      </div>
    );
  }
  const adres = cerceveAdresi(g);
  return (
    <div className="kb-gm-oz" data-platform={g.platform} data-yuklendi={yuklendi ? "1" : undefined} style={{ width: w, height: h }}>
      {!yuklendi ? <span className="kb-gm-oz-yer" aria-hidden><span className="kb-donen" />{PLATFORM_ADI[g.platform]}</span> : null}
      {adres ? (
        <iframe src={adres} title={`Önizleme: ${ad}`} loading="lazy" sandbox={SANDBOX} referrerPolicy="strict-origin-when-cross-origin"
          allow="encrypted-media; picture-in-picture; fullscreen" onLoad={() => setYuklendi(true)}
          style={{ width: o.genislik, height: o.yukseklik, transform: `scale(${olcek})`, transformOrigin: "0 0", border: 0, display: "block" }} />
      ) : null}
    </div>
  );
}

/** Tek satır: simge, tür adı, kimlik, "…'da aç" (+ düzenlenebilirse önizle/taşı/kaldır); önizleme satırın altında açılır */
function Satir({ g, sira, adet, tasi, kaldir, acik, ac }: {
  g: Gomu; sira: number; adet: number; acik: boolean; ac: (a: boolean) => void;
  tasi?: (i: number, yon: -1 | 1) => void; kaldir?: (i: number) => void;
}) {
  const ad = gomuTurAdi(g);
  return (
    <li className="kb-gm-satir" data-platform={g.platform} data-acik={acik ? "1" : undefined}>
      <span className="kb-gm-simge">{SIMGE[g.platform]}</span>
      <span className="kb-gm-metin">
        <span className="kb-gm-tur">{ad}</span>
        <span className="kb-gm-kimlik" translate="no">{gomuGorunenKimlik(g)}</span>
      </span>
      <a className="kb-gm-ac" href={gomuAdresi(g)} target="_blank" rel="noopener noreferrer">
        {gomuAcEtiketi(g)}<Cizgi d={OK.dis} boyut={14} />
        <span className="sr-only"> (yeni sekmede açılır)</span>
      </a>
      <span className="kb-gm-eylem">
        <button type="button" className="kb-gm-dugme" data-gm="onizle" onClick={() => ac(!acik)} aria-expanded={acik}
          aria-label={`${ad}: önizlemeyi ${acik ? "gizle" : "göster"}`} title={acik ? "Önizlemeyi gizle" : "Önizle"}><Cizgi d={OK.goz} /></button>
        {tasi && kaldir ? (
          <>
            <button type="button" className="kb-gm-dugme" data-gm="yukari" onClick={() => tasi(sira, -1)} disabled={sira === 0}
              aria-label={`${ad}: yukarı taşı`} title="Yukarı taşı"><Cizgi d={OK.yukari} /></button>
            <button type="button" className="kb-gm-dugme" data-gm="asagi" onClick={() => tasi(sira, 1)} disabled={sira === adet - 1}
              aria-label={`${ad}: aşağı taşı`} title="Aşağı taşı"><Cizgi d={OK.asagi} /></button>
            <button type="button" className="kb-gm-dugme kb-gm-kaldir" data-gm="kaldir" onClick={() => kaldir(sira)}
              aria-label={`${ad}: kaldır`} title="Kaldır"><Cizgi d={OK.kaldir} /></button>
          </>
        ) : null}
      </span>
      {acik ? <div className="kb-gm-satir-oz"><GomuOnizleme g={g} /></div> : null}
    </li>
  );
}

/* bağlantıya benzeyen metin (yazarken sunucuya sorulur); düz kelimelere sorulmaz */
const BAGLANTIYA_BENZER = /(instagram\.com|instagr\.am|x\.com|twitter\.com|youtube\.com|youtu\.be|tiktok\.com|facebook\.com|fb\.com|fb\.watch|https?:\/\/)/i;

export default function SosyalGomuler(props: {
  api?: unknown; liste?: unknown; degis?: unknown; taslak?: unknown; taslakDegis?: unknown;
  /** kayıt, alanda eklenmemiş bağlantı olduğu için durdu */
  bekleyen?: unknown;
}) {
  const api = apiOku(props.api);
  const liste = React.useMemo(() => gomuleriOku(props.liste), [props.liste]);
  const degis = typeof props.degis === "function" ? (props.degis as (l: Gomu[]) => void) : null;
  const taslak = typeof props.taslak === "string" ? props.taslak : "";
  const taslakDegis = typeof props.taslakDegis === "function" ? (props.taslakDegis as (m: string) => void) : null;
  const bekleyen = props.bekleyen === true;

  const [bekliyor, setBekliyor] = React.useState(false);
  /* uyarı verildiği metinle saklanır; metin değişince (yazınca ya da dışarıdan boşalınca) düşer */
  const [uyariKaydi, setUyariKaydi] = React.useState<{ kod: GomuUyari; metin: string } | null>(null);
  const uyari = uyariKaydi && uyariKaydi.metin === taslak ? uyariKaydi.kod : null;
  const setUyari = (kod: GomuUyari | null, metin = taslak) => setUyariKaydi(kod ? { kod, metin } : null);
  /* 46: yazılan bağlantının çözümü (önizleme) — yalnız aynı metne aitse geçerli */
  const [aday, setAday] = React.useState<{ metin: string; gomu: Gomu } | null>(null);
  const gecerliAday = aday && aday.metin === taslak.trim() ? aday.gomu : null;
  const [acik, setAcik] = React.useState<Set<string>>(() => new Set());
  const alan = React.useRef<HTMLInputElement>(null);
  const kok = React.useRef<HTMLDivElement>(null);
  const zamanlayici = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const istekNo = React.useRef(0);
  const kimlik = React.useId();
  const dolu = liste.length >= GOMU_EN_FAZLA;
  /* liste doluyken sınır bilgisi görünür (alan kapalı); liste azalınca kendiliğinden kalkar */
  const kendi: GomuUyari | null = dolu ? (uyari && uyari !== "enFazla" ? uyari : "enFazla") : uyari === "enFazla" ? null : uyari;
  const gorunen: GomuUyari | null = kendi ?? (bekleyen && taslak.trim() ? "bekleyen" : null);

  React.useEffect(() => () => { if (zamanlayici.current) clearTimeout(zamanlayici.current); }, []);

  /** Sunucuya sor: sonuç gönderilen metne göre (eski yanıt yenisini ezmez) */
  const coz = React.useCallback(async (metin: string): Promise<ReturnType<typeof cozumOku>> => {
    const sb = api?.sb();
    if (!sb) return { hata: "sunucu" };
    try {
      const { data, error } = await sb.rpc("gomu_cozumle", { p_girdi: metin });
      return error ? { hata: "sunucu" } : cozumOku(data);
    } catch {
      return { hata: "sunucu" };
    }
  }, [api]);

  /* yazarken (yapıştırınca hemen) önizleme: yalnız başarı gösterilir; hata "Ekle"de söylenir */
  const onizle = React.useCallback((metin: string, hemen: boolean, hataGoster: boolean) => {
    if (zamanlayici.current) clearTimeout(zamanlayici.current);
    const m = metin.trim();
    if (!m || !BAGLANTIYA_BENZER.test(m) || m.length > 20000) { setAday(null); return; }
    zamanlayici.current = setTimeout(() => {
      const no = ++istekNo.current;
      void coz(m).then((r) => {
        if (no !== istekNo.current) return;
        if ("gomu" in r) setAday({ metin: m, gomu: r.gomu });
        else { setAday(null); if (hataGoster) setUyariKaydi({ kod: r.hata, metin }); }
      });
    }, hemen ? 0 : 450);
  }, [coz]);

  async function ekle() {
    if (bekliyor || !degis) return;
    const metin = taslak.trim();
    if (!metin) { setUyari("bos"); alan.current?.focus(); return; }
    if (dolu) { setUyari("enFazla"); return; }
    let sonuc: ReturnType<typeof cozumOku>;
    if (gecerliAday) {
      sonuc = { gomu: gecerliAday };
    } else {
      if (!api?.sb()) { setUyari("sunucu"); return; }
      setBekliyor(true);
      setUyari(null);
      /* yanıt gelene dek alan kilitli: yanıt, gönderilen metne göre değerlendirilir */
      istekNo.current++;
      sonuc = await coz(metin);
      setBekliyor(false);
    }
    if ("hata" in sonuc) { setUyari(sonuc.hata, taslak); requestAnimationFrame(() => alan.current?.focus()); return; }
    const r = gomuEkle(liste, sonuc.gomu);
    if ("hata" in r) { setUyari(r.hata, taslak); requestAnimationFrame(() => alan.current?.focus()); return; }
    degis(r.liste);
    /* 59: eklenen satır kapalı gelir (önizlemesi eklemeden önce görüldü); gözle açılır */
    setAday(null);
    taslakDegis?.("");
    requestAnimationFrame(() => alan.current?.focus());
  }

  /* taşıyınca odak aynı öğenin aynı düğmesinde kalır (klavyeyle sıralama kopmaz) */
  function tasi(i: number, yon: -1 | 1) {
    if (!degis) return;
    const yeni = gomuTasi(liste, i, yon);
    degis(yeni);
    const hedef = i + yon;
    requestAnimationFrame(() => {
      const d = kok.current?.querySelectorAll<HTMLButtonElement>(`.kb-gm-satir`)[hedef]
        ?.querySelector<HTMLButtonElement>(`[data-gm="${yon < 0 ? "yukari" : "asagi"}"]`);
      if (d && !d.disabled) d.focus();
      else kok.current?.querySelectorAll<HTMLElement>(`.kb-gm-satir`)[hedef]?.querySelector<HTMLElement>(".kb-gm-ac")?.focus();
    });
  }

  function kaldir(i: number) {
    if (!degis) return;
    const yeni = gomuKaldir(liste, i);
    degis(yeni);
    if (uyari === "var" || uyari === "enFazla") setUyari(null);
    requestAnimationFrame(() => {
      const satirlar = kok.current?.querySelectorAll<HTMLElement>(".kb-gm-satir");
      const sonraki = satirlar?.[Math.min(i, (satirlar?.length ?? 1) - 1)]?.querySelector<HTMLElement>("[data-gm='kaldir']");
      (sonraki ?? alan.current)?.focus();
    });
  }

  const acikDegis = (g: Gomu, a: boolean) => setAcik((x) => {
    const y = new Set(x);
    if (a) y.add(gomuAnahtari(g)); else y.delete(gomuAnahtari(g));
    return y;
  });
  const zatenEkli = gecerliAday ? liste.some((x) => gomuAnahtari(x) === gomuAnahtari(gecerliAday)) : false;

  const hataId = `${kimlik}-hata`;
  return (
    <div ref={kok} className="kb-gm" data-kart="1">
      <div className="kb-gm-bas">
        <span className="kb-gm-baslik-kap">
          <h2 className="kb-gm-baslik" id={`${kimlik}-baslik`} tabIndex={-1}>Sosyal medya</h2>
          <span className="kb-gm-alt" id={`${kimlik}-alt`}>Gönderi, video ya da hesap bağlantısı. Sitede haberin sonunda görünür.</span>
        </span>
        <span className="kb-gm-sayac" aria-label={`${liste.length} / ${GOMU_EN_FAZLA} paylaşım`}>{liste.length}/{GOMU_EN_FAZLA}</span>
      </div>

      {degis && !dolu ? (
        <div className="kb-gm-giris" data-platform={gecerliAday?.platform} data-hata={gorunen && gorunen !== "enFazla" ? "1" : undefined}
          data-bekliyor={bekliyor ? "1" : undefined}>
          <span className="kb-gm-giris-simge" aria-hidden>{gecerliAday ? SIMGE[gecerliAday.platform] : <Cizgi d={OK.baglanti} boyut={18} />}</span>
          <label className="sr-only" htmlFor={`${kimlik}-alan`}>Instagram, X, YouTube, TikTok ya da Facebook bağlantısı</label>
          <input
            ref={alan}
            id={`${kimlik}-alan`}
            className="kb-gm-alan"
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            placeholder="Bağlantıyı buraya yapıştır"
            value={taslak}
            disabled={bekliyor}
            aria-invalid={gorunen && gorunen !== "enFazla" ? true : undefined}
            aria-describedby={gorunen ? `${hataId} ${kimlik}-alt` : `${kimlik}-alt`}
            onChange={(e) => { taslakDegis?.(e.target.value); onizle(e.target.value, false, false); }}
            onPaste={(e) => { const m = e.clipboardData.getData("text"); if (m) requestAnimationFrame(() => onizle(alan.current?.value ?? m, true, true)); }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void ekle(); } }}
          />
          <button type="button" className="kb-gm-ekle" onClick={() => void ekle()} disabled={bekliyor} aria-busy={bekliyor || undefined}>
            {bekliyor ? <><span className="kb-donen" aria-hidden /><span className="kb-gm-ekle-metin">Kontrol ediliyor…</span></> : "Ekle"}
          </button>
        </div>
      ) : null}

      {gorunen ? (
        <p className="kb-gm-uyari" id={hataId} role={gorunen === "enFazla" ? "status" : "alert"} data-tur={gorunen === "enFazla" ? "bilgi" : "hata"}>{GOMU_METNI[gorunen]}</p>
      ) : gecerliAday && degis && !dolu ? (
        <div className="kb-gm-aday" data-platform={gecerliAday.platform} aria-live="polite">
          <GomuOnizleme g={gecerliAday} genislik={200} />
          <div className="kb-gm-aday-metin">
            <span className="kb-gm-aday-etiket"><span className="kb-gm-aday-simge" aria-hidden>{SIMGE[gecerliAday.platform]}</span>{gomuTurAdi(gecerliAday)}</span>
            <strong translate="no">{gomuGorunenKimlik(gecerliAday)}</strong>
            <span className="kb-gm-aday-alt">{zatenEkli ? GOMU_METNI.var : "Ekle'ye basınca listeye girer."}</span>
            <a className="kb-gm-ac" href={gomuAdresi(gecerliAday)} target="_blank" rel="noopener noreferrer">
              {gomuAcEtiketi(gecerliAday)}<Cizgi d={OK.dis} boyut={14} /><span className="sr-only"> (yeni sekmede açılır)</span>
            </a>
          </div>
        </div>
      ) : null}

      {liste.length ? (
        <ul className="kb-gm-liste" aria-labelledby={`${kimlik}-baslik`}>
          {liste.map((g, i) => (
            <Satir key={`${g.platform}|${g.tur}|${g.kimlik}`} g={g} sira={i} adet={liste.length} acik={acik.has(gomuAnahtari(g))} ac={(a) => acikDegis(g, a)}
              tasi={degis ? tasi : undefined} kaldir={degis ? kaldir : undefined} />
          ))}
        </ul>
      ) : !degis ? <p className="kb-gm-bos">Paylaşım eklenmemiş.</p> : null}
    </div>
  );
}

/** Salt okunur liste (haber ayrıntısı, son kontrol): boşsa hiç çizilmez; önizleme satırdan açılır */
export function SosyalGomuListesi(props: { liste?: unknown; baslik?: unknown }) {
  const liste = React.useMemo(() => gomuleriOku(props.liste), [props.liste]);
  const [acik, setAcik] = React.useState<Set<string>>(() => new Set());
  const kimlik = React.useId();
  if (!liste.length) return null;
  const baslik = typeof props.baslik === "string" ? props.baslik : "Sosyal medya";
  return (
    <section className="kb-gm kb-gm-salt" aria-labelledby={`${kimlik}-b`}>
      <div className="kb-gm-bas">
        <span className="kb-gm-baslik-kap">
          <h3 className="kb-gm-baslik" id={`${kimlik}-b`}>{baslik}</h3>
        </span>
        <span className="kb-gm-sayac" aria-label={`${liste.length} paylaşım`}>{liste.length}</span>
      </div>
      <ul className="kb-gm-liste">
        {liste.map((g, i) => (
          <Satir key={`${g.platform}|${g.tur}|${g.kimlik}`} g={g} sira={i} adet={liste.length} acik={acik.has(gomuAnahtari(g))}
            ac={(a) => setAcik((x) => { const y = new Set(x); if (a) y.add(gomuAnahtari(g)); else y.delete(gomuAnahtari(g)); return y; })} />
        ))}
      </ul>
    </section>
  );
}
