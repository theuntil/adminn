"use client";
/**
 * Bildirimler › Ayarlar › Bildirim kutusu türleri (yama 313, yalnız yönetici).
 *
 * Her tür için: kime gider (roller — türün olası rolleri içinden),
 * kutu açık mı, push gönderilebilir mi, e-posta (kapalı / isteyene /
 * herkese öntanımlı). Kişiler kendi tercihleriyle ayrıca kapatabilir.
 * Kapatılamaz türler (Hesap güvenliği, Yönetimden ileti) kapanmaz ve
 * rolleri daraltılamaz. Değişiklik anında kaydedilir (admin_bildirim_turu_kaydet).
 *
 * 43: Wise düzeni — türler kime gittiklerine göre gruplu (Herkese, Yazarlara,
 * Yönetime, Reklam hesaplarına), masaüstünde hizalı sütunlar (Tür · Kime gider ·
 * Kutu · Push · E-posta), telefonda her türün altında üç eşit kanal kutusu.
 * Biçimler `app/temel.css` › `.kb-bt-*`.
 */
import React from "react";

import { epostaDurumu, epostaYamasi, turGrubu, TUR_GRUPLARI, type EpostaDurumu } from "@/lib/bildirim-tur";

import { turKaydet, turleriGetir, type TurAyari } from "./islemler";
import { Anahtar, apiOku, Iskelet, TurSimgesi } from "./ortak";

const ROL_AD: Record<string, string> = { reader: "Okur", author: "Yazar", editor: "Editör", admin: "Yönetici", reklam: "Reklam hesabı" };
/* Panelde atanabilen roller (editör veritabanında var ama panelde atanmıyor: gösterilmez, listede korunur) */
const GORUNEN_ROLLER = ["reader", "author", "admin", "reklam"];

const EPOSTA: ReadonlyArray<readonly [EpostaDurumu, string]> = [["kapali", "Kapalı"], ["istege", "İsteyene"], ["acik", "Herkese"]];
const EPOSTA_NOT: Record<EpostaDurumu, string> = {
  kapali: "Bu tür için e-posta gönderilmez.",
  istege: "Yalnız kendi tercihinden açan kişiye e-posta gider.",
  acik: "Herkese e-posta gider; kişi kendi tercihinden kapatabilir.",
};

/**
 * 55: `sayfa` — kendi sayfasında (Bildirimler › Bildirim kutusu türleri): başlığı kabuk yazar, kutunun kendi başlığı
 * gösterilmez. Bildirimler › Ayarlar'da artık yalnız bu sayfaya giden giriş kartı var.
 */
export default function BildirimTurleri(props: { api?: unknown; sayfa?: boolean }) {
  const api = apiOku(props.api);
  const sb = api?.sb() ?? null;
  const [turler, setTurler] = React.useState<TurAyari[] | null>(null);
  const [hata, setHata] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!sb) return;
    turleriGetir(sb).then((v) => { setTurler(v); setHata(null); })
      .catch((e: unknown) => setHata(e instanceof Error ? e.message : "Türler alınamadı."));
  }, [sb]);

  if (!api || !sb) return null;

  const kaydet = async (t: TurAyari, p: Record<string, unknown>, yerel: Partial<TurAyari>) => {
    const onceki = turler;
    setTurler((l) => (l ? l.map((x) => (x.kod === t.kod ? { ...x, ...yerel } : x)) : l));
    setMesgul(t.kod);
    try {
      const v = await turKaydet(sb, { kod: t.kod, ...p });
      if (v.length) setTurler(v);
    } catch (e) {
      setTurler(onceki);
      api.toast("error", "Kaydedilemedi", e instanceof Error ? e.message : undefined);
    } finally {
      setMesgul(null);
    }
  };

  const satir = (t: TurAyari) => {
    const e = epostaDurumu(t);
    const kilitli = mesgul === t.kod;
    const roller = t.olasi_roller.filter((r) => GORUNEN_ROLLER.includes(r));
    return (
      <li key={t.kod} className="kb-bt-satir" data-mesgul={kilitli ? "1" : undefined}>
        <div className="kb-bt-tur">
          <TurSimgesi tur={t.kod} boyut={40} />
          <span className="kb-bt-tur-metin">
            <span className="kb-bt-ad">
              {t.ad}
              {t.kapatilamaz ? <span className="kb-bt-rozet">Kapatılamaz</span> : null}
            </span>
            {t.aciklama ? <span className="kb-bt-aciklama">{t.aciklama}</span> : null}
            <span className="kb-bt-sayi">Son 7 gün: {t.son7.toLocaleString("tr-TR")}</span>
          </span>
        </div>
        <div className="kb-bt-roller" role="group" aria-label={`${t.ad}: kime gider`}>
          {roller.map((r) => {
            const secili = t.roller.includes(r);
            const ad = ROL_AD[r] ?? r;
            return (
              <button key={r} type="button" className="kb-bt-rol" aria-pressed={secili}
                disabled={t.kapatilamaz || kilitli}
                title={t.kapatilamaz ? "Bu tür her role gider" : secili ? `${ad} alır — kapatmak için dokun` : `${ad} almaz — açmak için dokun`}
                onClick={() => {
                  const yeni = secili ? t.roller.filter((x) => x !== r) : [...t.roller, r];
                  void kaydet(t, { roller: yeni }, { roller: yeni });
                }}>
                {ad}
              </button>
            );
          })}
        </div>
        <div className="kb-bt-kanal">
          <span className="kb-bt-kanal-ad" aria-hidden="true">Kutu</span>
          <Anahtar acik={t.uygulama} kilitli={t.kapatilamaz || kilitli} etiket={`${t.ad}: kutu`}
            degis={(v) => void kaydet(t, { uygulama: v }, { uygulama: v })} />
        </div>
        <div className="kb-bt-kanal">
          <span className="kb-bt-kanal-ad" aria-hidden="true">Push</span>
          <Anahtar acik={t.push} kilitli={!t.uygulama || kilitli} etiket={`${t.ad}: push`}
            degis={(v) => void kaydet(t, { push: v }, { push: v })} />
        </div>
        <div className="kb-bt-kanal kb-bt-kanal--eposta">
          <span className="kb-bt-kanal-ad" aria-hidden="true">E-posta</span>
          <select className="kb-bt-secim" value={e} disabled={!t.uygulama || kilitli} aria-label={`${t.ad}: e-posta`}
            title={!t.uygulama ? "Kutu kapalıyken e-posta da gitmez" : t.eposta_ozel ? `${EPOSTA_NOT[e]} Bu türün kendi e-posta şablonu var (Mail › Şablonlar).` : EPOSTA_NOT[e]}
            onChange={(ev) => {
              const d = ev.target.value as EpostaDurumu;
              const p = epostaYamasi(d);
              void kaydet(t, p, p);
            }}>
            {EPOSTA.map(([k, ad]) => <option key={k} value={k}>{ad}</option>)}
          </select>
        </div>
      </li>
    );
  };

  return (
    <section className={props.sayfa ? "kb-bt kb-bt--sayfa" : "kb-bt"} aria-labelledby={props.sayfa ? undefined : "kb-bt-baslik"} aria-label={props.sayfa ? "Bildirim kutusu türleri" : undefined}>
      {props.sayfa ? (
        <p className="kb-bt-alt kb-bt-alt--sayfa">Kişiler kendi tercihlerinden ayrıca kapatabilir. Kapatılamaz türler her role gider.</p>
      ) : (
        <header className="kb-bt-bas">
          <h2 id="kb-bt-baslik" className="kb-bt-baslik">Bildirim kutusu türleri</h2>
          <p className="kb-bt-alt">Her bildirimin kime ve hangi kanaldan gideceğini seç. Değişiklik anında kaydedilir; kişiler kendi tercihlerinden ayrıca kapatabilir.</p>
        </header>
      )}
      {hata ? <div role="alert" className="kb-bt-hata">{hata}</div>
        : turler === null ? <Iskelet satir={5} />
        : TUR_GRUPLARI.map((g) => {
          const liste = turler.filter((t) => turGrubu(t) === g.k);
          if (!liste.length) return null;
          return (
            <div key={g.k} className="kb-bt-grup">
              <div className="kb-bt-grup-bas">
                <span className="kb-bt-grup-ad">{g.ad}</span>
                <span className="kb-bt-grup-alt">{g.alt} · {liste.length} tür</span>
              </div>
              <div className="kb-bt-sutunlar" aria-hidden="true">
                <span>Tür</span><span>Kime gider</span><span>Kutu</span><span>Push</span><span>E-posta</span>
              </div>
              <ul className="kb-bt-liste">{liste.map(satir)}</ul>
            </div>
          );
        })}
    </section>
  );
}
