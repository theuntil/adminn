"use client";
/**
 * Haber ayrıntısı › "Vitrin" (74): haberin üç vitrini tek pencerede — ana sayfa, haberin kategorisi ve şehri.
 *
 * Her satır: vitrinin adı, durumu ("Vitrinde · 3 gün kaldı" / "Vitrinde değil") ve anahtar. Yeni açılan vitrinler için
 * süre (kaldırana kadar · 24 saat · 1 hafta · 1 ay). Kaydet yalnız değişenleri gönderir: ana sayfa admin_vitrin_ekle /
 * admin_vitrin_cikar (kapsam ana), kategori ve şehir admin_haber_vitrin_yaz. Vitrin doluysa sunucunun açık hatası
 * gösterilir, pencere açık kalır. Kategorisi ya da şehri olmayan haberde o satır yoktur. Sıra ve süre düzenlemesi
 * Vitrin sayfasında ("Vitrinde düzenle").
 */
import React from "react";

import { AdimBasligi, AdimliPencere } from "@/components/admin/ortak/AdimliPencere";
import { apiOku, cagir } from "@/components/admin/erisim/ortak";
import { Dugme } from "@/components/admin/ayar/kit";
import { Uyari, Yukleniyor } from "@/components/admin/kisi/ortak";
import { bitisHesapla, haberVitrinleriOku, kalanMetni, SURELER, vitrinDegisiklikleri, type HaberVitrinleri, type SureKodu } from "@/lib/vitrin";

type Yer = "ana" | "kategori" | "sehir";

function durumMetni(acik: boolean, bitis: string | null): string {
  if (!acik) return "Vitrinde değil";
  return bitis ? `Vitrinde · ${kalanMetni(bitis, Date.now()).metin.toLocaleLowerCase("tr-TR")}` : "Vitrinde · süresiz";
}

export default function HaberVitrinPenceresi({ api: hamApi, haber, kapat }: { api: unknown; haber: string; kapat: () => void }) {
  const api = apiOku(hamApi);
  const [ilk, setIlk] = React.useState<HaberVitrinleri | null>(null);
  const [secim, setSecim] = React.useState<Record<Yer, boolean>>({ ana: false, kategori: false, sehir: false });
  const [sure, setSure] = React.useState<SureKodu>("suresiz");
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState(false);

  /* api her çizimde yeni nesne olabilir: açılış okuması yalnız habere bağlı */
  const apiRef = React.useRef(api);
  apiRef.current = api;
  React.useEffect(() => {
    const a = apiRef.current;
    if (!a) return;
    let canli = true;
    cagir(a, "admin_haber_vitrinleri", { p_haber: haber }).then((x) => {
      if (!canli) return;
      const v = haberVitrinleriOku(x);
      setIlk(v);
      setSecim({ ana: v.ana.acik, kategori: !!v.kategori?.acik, sehir: !!v.sehir?.acik });
    }, (e: unknown) => { if (canli) setHata(e instanceof Error ? e.message : "Vitrin bilgisi alınamadı"); });
    return () => { canli = false; };
  }, [haber]);

  if (!api) return null;
  const degisim = ilk ? vitrinDegisiklikleri(ilk, secim) : { ana: null, yaz: null };
  const degisti = degisim.ana !== null || degisim.yaz !== null;
  const yeniAcilan = !!ilk && ((secim.ana && !ilk.ana.acik) || (secim.kategori && !!ilk.kategori && !ilk.kategori.acik)
    || (secim.sehir && !!ilk.sehir && !ilk.sehir.acik));

  const kaydet = async () => {
    if (!ilk || !degisti) return;
    const b = bitisHesapla(sure, Date.now());
    if ("hata" in b) { setHata(b.hata); return; }
    setMesgul(true);
    setHata(null);
    try {
      if (degisim.ana === "ac") await cagir(api, "admin_vitrin_ekle", { p: { kapsam: "ana", haber, bitis: b.bitis } });
      if (degisim.ana === "kapat") await cagir(api, "admin_vitrin_cikar", { p: { kapsam: "ana", haber } });
      if (degisim.yaz) await cagir(api, "admin_haber_vitrin_yaz", { p: { haber, ...degisim.yaz, bitis: b.bitis } });
      api.toast("success", "Vitrin güncellendi");
      void api.yenile?.();
      kapat();
    } catch (e) {
      setHata(e instanceof Error ? e.message : "Vitrin güncellenemedi");
      /* yarıda kalan değişiklik olabilir: sunucunun son hâlini göster */
      cagir(api, "admin_haber_vitrinleri", { p_haber: haber }).then((x) => {
        const v = haberVitrinleriOku(x);
        setIlk(v);
        setSecim({ ana: v.ana.acik, kategori: !!v.kategori?.acik, sehir: !!v.sehir?.acik });
      }, () => undefined);
    } finally {
      setMesgul(false);
    }
  };

  const satir = (yer: Yer, ad: string, acik: boolean, bitis: string | null) => (
    <li key={yer} className="kb-hv-satir">
      <span className="kb-hv-metin">
        <b>{ad}</b>
        <small>{durumMetni(acik, bitis)}</small>
      </span>
      <Dugme acik={secim[yer]} etiket={ad} kilitli={mesgul} degis={(v) => setSecim((s) => ({ ...s, [yer]: v }))} />
    </li>
  );

  return (
    <AdimliPencere etiket="Vitrin" adim={0} toplam={1} yon={1} kapat={kapat}
      birincil={{ metin: "Kaydet", tikla: () => void kaydet(), kapali: !ilk || !degisti, mesgul }}
      ikincil={{ metin: "Vitrinde düzenle", tikla: () => { kapat(); api.go("showcase", null); } }}>
      <AdimBasligi baslik="Vitrin" />
      {!ilk && !hataMetni ? <Yukleniyor satir={3} /> : null}
      {ilk ? (
        <ul className="kb-hv-liste" aria-label="Vitrinler">
          {satir("ana", "Ana sayfa vitrini", ilk.ana.acik, ilk.ana.bitis)}
          {ilk.kategori ? satir("kategori", `${ilk.kategori.ad || "Kategori"} vitrini`, ilk.kategori.acik, ilk.kategori.bitis) : null}
          {ilk.sehir ? satir("sehir", `${ilk.sehir.ad || "Şehir"} vitrini`, ilk.sehir.acik, ilk.sehir.bitis) : null}
        </ul>
      ) : null}
      {yeniAcilan ? (
        <div className="kb-hv-sure">
          <span id="kb-hv-sure-baslik">Süre</span>
          <div className="kb-vt-segment" role="radiogroup" aria-labelledby="kb-hv-sure-baslik">
            {SURELER.map((x) => (
              <button key={x.kod} type="button" role="radio" aria-checked={sure === x.kod} onClick={() => setSure(x.kod)}>{x.ad}</button>
            ))}
          </div>
        </div>
      ) : null}
      {hataMetni ? <Uyari ton="kotu">{hataMetni}</Uyari> : null}
    </AdimliPencere>
  );
}
