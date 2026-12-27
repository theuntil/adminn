"use client";
/**
 * 68 · Haber ayrıntısında çeviriler — başlığın altında her hazır çeviri için yuvarlak bayrak (tek yerde). Bayrağa basınca
 * çevirinin önizlemesi açılır (Wise pencere): dilin bayrağı ve adı, ne zaman çevrildiği, başlık, spot ve metin (sağdan
 * sola yazılan dilde yön ona göre). Birden fazla çeviride pencerenin üstünden diller arasında geçilir.
 *
 * Veri: admin_haber_detay › ceviriler (yalnız hazır olanlar: durum "ok", başlığı ya da metni dolu); dil adı, bayrak ve
 * yazı yönü public_diller'den (bir kez okunur). Bayrak dosyası yoksa dil kodu yazılır.
 */
import React from "react";

import { Pencere } from "@/components/admin/ortak/AdimliPencere";
import { apiOku } from "@/components/admin/bildirim/ortak";
import { siteDilleriOku, type SiteDili } from "@/lib/haber-ceviri";
import { hazirCeviriler, type HazirCeviri } from "@/lib/ceviri-onizleme";
import { dilOnerisi } from "@/lib/dil-yonetimi";
import { bayrakVar } from "@/lib/bayraklar";

let dilSozu: Promise<SiteDili[]> | null = null;

function Bayrak({ dil, boy }: { dil: { kod: string; bayrak: string }; boy: number }) {
  const [yok, setYok] = React.useState(false);
  return dil.bayrak && !yok ? (
    <img src={`/assets/flags/${dil.bayrak}.svg`} alt="" width={boy} height={boy} className="kb-cv-bayrak" style={{ width: boy, height: boy }}
      onError={() => setYok(true)} />
  ) : (
    <span aria-hidden className="kb-cv-bayrak kb-cv-bayrak--kod" style={{ width: boy, height: boy, fontSize: Math.round(boy * 0.34) }}>{dil.kod.toUpperCase()}</span>
  );
}

const zaman = (iso: string | null) => (iso ? new Date(iso).toLocaleString("tr-TR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : null);

export default function CeviriBayraklari(props: { api?: unknown; ceviriler?: unknown }) {
  const api = apiOku(props.api);
  const liste = React.useMemo(() => hazirCeviriler(props.ceviriler), [props.ceviriler]);
  const [diller, setDiller] = React.useState<SiteDili[]>([]);
  const [acik, setAcik] = React.useState<string | null>(null);

  React.useEffect(() => {
    const sb = api?.sb();
    if (!sb || !liste.length) return;
    if (!dilSozu) {
      dilSozu = Promise.resolve(sb.rpc("public_diller")).then(({ data, error }) => (error ? [] : siteDilleriOku(data)), () => []);
    }
    let canli = true;
    void dilSozu.then((l) => { if (canli) setDiller(l); if (!l.length) dilSozu = null; });
    return () => { canli = false; };
  }, [api, liste.length]);

  if (!liste.length) return null;
  /* 68: dil sitede tanımlı değilse (ya da bayrağı yoksa) bayrak ve Türkçe ad tarayıcının dil bilgisinden (dilOnerisi) */
  const bilgi = (c: HazirCeviri) => {
    const d = diller.find((x) => x.kod === c.locale);
    const o = dilOnerisi(c.locale);
    const bayrak = d?.bayrak || (o?.bayrak && bayrakVar(o.bayrak) ? o.bayrak : "");
    return { kod: c.locale, bayrak, ad: o && o.adTr !== o.kod ? o.adTr : d?.ad ?? c.locale.toUpperCase(), yon: d?.yon ?? o?.yon ?? "ltr" };
  };
  const secili = liste.find((c) => c.locale === acik) ?? null;
  const sb = secili ? bilgi(secili) : null;

  return (
    <>
      <div className="kb-cv-satir" role="group" aria-label="Çeviriler">
        {liste.map((c) => {
          const d = bilgi(c);
          return (
            <button key={c.locale} type="button" className="kb-cv-dugme" onClick={() => setAcik(c.locale)} title={`${d.ad} çevirisi`}
              aria-label={`${d.ad} çevirisini önizle`}>
              <Bayrak dil={d} boy={28} />
            </button>
          );
        })}
      </div>
      {secili && sb ? (
        <Pencere etiket={`${sb.ad} çevirisi`} baslik={sb.ad} kapat={() => setAcik(null)}
          altBaslik={zaman(secili.zaman) ? `Çevrildi · ${zaman(secili.zaman)}` : undefined}>
          {liste.length > 1 ? (
            <div className="kb-cv-diller" role="tablist" aria-label="Dil">
              {liste.map((c) => {
                const d = bilgi(c);
                const s = c.locale === secili.locale;
                return (
                  <button key={c.locale} type="button" role="tab" aria-selected={s} className="kb-cv-dil" data-secili={s ? "1" : undefined}
                    onClick={() => setAcik(c.locale)}>
                    <Bayrak dil={d} boy={22} />{d.ad}
                  </button>
                );
              })}
            </div>
          ) : null}
          <article className="kb-cv-onizleme" dir={sb.yon} lang={secili.locale}>
            {secili.baslik ? <h3 className="kb-cv-baslik">{secili.baslik}</h3> : null}
            {secili.ozet ? <p className="kb-cv-ozet">{secili.ozet}</p> : null}
            {secili.paragraflar.length ? (
              <div className="kb-cv-metin">{secili.paragraflar.map((p, i) => <p key={i}>{p}</p>)}</div>
            ) : null}
            {secili.slug ? <span className="kb-cv-adres" dir="ltr" translate="no">/{secili.slug}</span> : null}
          </article>
        </Pencere>
      ) : null}
    </>
  );
}
