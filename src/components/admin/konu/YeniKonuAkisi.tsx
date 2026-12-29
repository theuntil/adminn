"use client";
/**
 * 75 — YENİ KONU: panelin tam sayfa onboarding tasarımında (ortak/OnboardingSayfasi) üç adım:
 *   1. Tür      olay ya da kişi (seçim kartları)
 *   2. Ad       konunun adı ve isteğe bağlı kısa açıklama
 *   3. Görseller kapak ve avatar (isteğe bağlı) — seçilen görsel ortak kırpma penceresinde düzenlenip onaylanır
 *               (ortak/GorselKirpma: kapak 1500×500, avatar 512×512); kırpılan görsel bellekte bekler
 * "Konuyu oluştur": konu yayında açılır (78) (admin_konu_kaydet), görseller konunun klasörüne yüklenip bağlanır, konunun
 * sayfası açılır. Vazgeçilirse hiçbir şey kaydedilmez ve yüklenmez. Görsel yüklenemezse konu yine açılır, hata söylenir.
 */
import React from "react";

import { cagir } from "@/components/admin/erisim/ortak";
import { GorselKirpma, kirpmaHatasi, type KirpmaBicimi } from "@/components/admin/ortak/GorselKirpma";
import { OnboardingSayfasi } from "@/components/admin/ortak/OnboardingSayfasi";
import { hata, IKON, Simge } from "@/components/admin/kisi/ortak";
import { GORSEL_KABUL } from "@/lib/gorsel-dosya";
import type { KonuTuru } from "@/lib/konu";

import { KISI_IKON, OLAY_IKON, type KonuApi } from "./ortak";
import { konuGorseliYukle } from "./yukleme";

type Gorsel = { blob: Blob; adres: string };
const ADIMLAR = ["Tür", "Ad", "Görseller"] as const;
const TURLER: ReadonlyArray<{ tur: KonuTuru; ad: string; alt: string; ikon: string }> = [
  { tur: "olay", ad: "Olay", alt: "Bir gelişmenin haberleri ve arşivi", ikon: OLAY_IKON },
  { tur: "kisi", ad: "Kişi", alt: "Bir kişi hakkındaki haberler", ikon: KISI_IKON },
];

export default function YeniKonuAkisi({ api, kapat }: { api: KonuApi; kapat: () => void }) {
  const [adim, setAdim] = React.useState(0);
  const [tur, setTur] = React.useState<KonuTuru | null>(null);
  const [ad, setAd] = React.useState("");
  const [aciklama, setAciklama] = React.useState("");
  const [kapak, setKapak] = React.useState<Gorsel | null>(null);
  const [avatar, setAvatar] = React.useState<Gorsel | null>(null);
  const [kirp, setKirp] = React.useState<{ dosya: File; bicim: KirpmaBicimi } | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const adRef = React.useRef<HTMLInputElement>(null);
  const kapakGirdi = React.useRef<HTMLInputElement>(null);
  const avatarGirdi = React.useRef<HTMLInputElement>(null);

  /* bellekteki önizleme adresleri bırakılır */
  const adresler = React.useRef<string[]>([]);
  React.useEffect(() => () => { for (const a of adresler.current) URL.revokeObjectURL(a); }, []);
  const gorselYap = (blob: Blob): Gorsel => {
    const adres = URL.createObjectURL(blob);
    adresler.current.push(adres);
    return { blob, adres };
  };

  React.useEffect(() => { if (adim === 1) window.setTimeout(() => adRef.current?.focus(), 60); }, [adim]);
  /* Esc akışı kapatır (kırpma penceresi açıkken onun) */
  React.useEffect(() => {
    const tus = (e: KeyboardEvent) => { if (e.key === "Escape" && !kirp && !mesgul) { e.preventDefault(); kapat(); } };
    document.addEventListener("keydown", tus);
    return () => document.removeEventListener("keydown", tus);
  }, [kirp, mesgul, kapat]);

  const dosyaSec = (bicim: KirpmaBicimi, dosya: File | undefined) => {
    if (!dosya) return;
    const h = kirpmaHatasi(dosya);
    if (h) { api.toast("error", "Bu görsel kullanılamaz", h); return; }
    setKirp({ dosya, bicim });
  };

  const temizAd = ad.trim();
  const olustur = async () => {
    if (!tur || temizAd.length < 2) return;
    setMesgul(true);
    setHata(null);
    let kimlik: string | null = null;
    try {
      const r = await cagir<{ id?: string }>(api, "admin_konu_kaydet", { p: { ad: temizAd, tur, aciklama: aciklama.trim() || null, durum: "yayinda" } });
      if (typeof r?.id !== "string") throw new Error("Konu oluşturulamadı");
      kimlik = r.id;
    } catch (e) {
      setHata(hata(e));
      setMesgul(false);
      return;
    }
    const gorseller: Record<string, string> = {};
    try {
      if (kapak) gorseller.kapak_key = await konuGorseliYukle(kapak.blob, kimlik, "kapak");
      if (avatar) gorseller.avatar_key = await konuGorseliYukle(avatar.blob, kimlik, "avatar");
      if (Object.keys(gorseller).length) await cagir(api, "admin_konu_kaydet", { p: { id: kimlik, ad: temizAd, tur, ...gorseller } });
      api.toast("success", "Konu yayında");
    } catch (e) {
      api.toast("error", "Konu oluşturuldu, görsel eklenemedi", e as Error);
    }
    setMesgul(false);
    kapat();
    api.go("subjects", kimlik);
  };

  const ileri = () => {
    if (adim === 0 && tur) setAdim(1);
    else if (adim === 1 && temizAd.length >= 2) setAdim(2);
    else if (adim === 2) void olustur();
  };

  const kisi = tur === "kisi";
  const baslik = adim === 0 ? "Ne hakkında?" : adim === 1 ? (kisi ? "Kişinin adı" : "Konunun adı") : "Görseller";
  const simge = adim === 0 ? "puzzle" : adim === 1 ? (kisi ? "account" : "target") : "heart";

  return (
    <>
      <OnboardingSayfasi etiket="Yeni konu" adimlar={ADIMLAR} aktif={adim} cikis={{ metin: "Vazgeç", tikla: kapat }} simge={simge} baslik={baslik}
        alt={adim === 2 ? "İsteğe bağlı; sonra da eklenir." : undefined}
        geri={adim > 0 ? () => { setHata(null); setAdim((a) => a - 1); } : null}
        birincil={{
          metin: adim === 2 ? "Konuyu oluştur" : "Devam", tikla: ileri, mesgul,
          kapali: (adim === 0 && !tur) || (adim === 1 && temizAd.length < 2),
        }}>
        {adim === 0 ? (
          <div className="kb-kn-akis-turler" role="radiogroup" aria-label="Konu türü">
            {TURLER.map((t) => (
              <button key={t.tur} type="button" role="radio" aria-checked={tur === t.tur} className="kb-kn-akis-tur" data-tur={t.tur}
                onClick={() => setTur(t.tur)} onDoubleClick={() => { setTur(t.tur); setAdim(1); }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowUp") {
                    e.preventDefault();
                    const diger = t.tur === "olay" ? "kisi" : "olay";
                    setTur(diger);
                    (e.currentTarget.parentElement?.querySelector(`[data-tur="${diger}"]`) as HTMLElement | null)?.focus();
                  }
                }}>
                <span className="kb-kn-akis-tur-ikon" aria-hidden><Simge d={t.ikon} boyut={30} /></span>
                <b>{t.ad}</b>
                <small>{t.alt}</small>
                <span className="kb-kn-akis-tur-isaret" aria-hidden><Simge d={IKON.tamam} boyut={16} kalin={2.6} /></span>
              </button>
            ))}
          </div>
        ) : null}

        {adim === 1 ? (
          <form className="kb-kn-akis-form" onSubmit={(e) => { e.preventDefault(); ileri(); }}>
            <label className="kb-kn-alan"><span>Ad</span>
              <input ref={adRef} value={ad} onChange={(e) => setAd(e.target.value)} maxLength={200} autoComplete="off"
                placeholder={kisi ? "Adı soyadı" : "Ör. Kartalkaya otel yangını"} />
            </label>
            <label className="kb-kn-alan"><span>Açıklama <small>isteğe bağlı</small></span>
              <textarea value={aciklama} onChange={(e) => setAciklama(e.target.value)} rows={4} maxLength={4000} />
            </label>
          </form>
        ) : null}

        {adim === 2 ? (
          <div className="kb-kn-akis-gorseller">
            <div className="kb-kn-akis-onizleme">
              <button type="button" className="kb-kapak-tik kb-kn-akis-kapak" onClick={() => kapakGirdi.current?.click()}
                aria-label={kapak ? "Kapak görselini değiştir" : "Kapak görseli ekle"} title={kapak ? "Kapak görseli" : "Kapak görseli ekle"}>
                <span className={kapak ? "kb-kapak-tik-ic" : "kb-kapak-tik-ic kb-kapak-varsayilan"} style={kapak ? { backgroundImage: `url("${kapak.adres}")` } : undefined} />
                <span className="kb-kn-akis-ipucu" aria-hidden><Simge d={IKON.kamera} boyut={16} />{kapak ? "Değiştir" : "Kapak"}</span>
              </button>
              <div className="kb-kn-akis-satir">
                <button type="button" className="kb-gorsel-tik kb-kn-akis-avatar" data-tur={tur ?? "olay"} onClick={() => avatarGirdi.current?.click()}
                  aria-label={avatar ? "Avatarı değiştir" : "Avatar ekle"} title={avatar ? "Avatar" : "Avatar ekle"}>
                  {avatar ? <img src={avatar.adres} alt="" /> : <Simge d={kisi ? KISI_IKON : OLAY_IKON} boyut={34} />}
                </button>
                <div className="kb-kn-akis-ad">
                  <b>{temizAd || "Adsız konu"}</b>
                  <span>{kisi ? "Kişi" : "Olay"}</span>
                </div>
              </div>
            </div>
            {kapak || avatar ? (
              <div className="kb-kn-akis-kaldir">
                {kapak ? <button type="button" className="kb-vt-dugme" onClick={() => setKapak(null)}><Simge d={IKON.kapat} boyut={14} />Kapağı kaldır</button> : null}
                {avatar ? <button type="button" className="kb-vt-dugme" onClick={() => setAvatar(null)}><Simge d={IKON.kapat} boyut={14} />Avatarı kaldır</button> : null}
              </div>
            ) : null}
            <input ref={kapakGirdi} type="file" accept={GORSEL_KABUL} hidden aria-label="Kapak görseli seç"
              onChange={(e) => { dosyaSec("kapak", e.target.files?.[0]); e.target.value = ""; }} />
            <input ref={avatarGirdi} type="file" accept={GORSEL_KABUL} hidden aria-label="Avatar seç"
              onChange={(e) => { dosyaSec("daire", e.target.files?.[0]); e.target.value = ""; }} />
          </div>
        ) : null}

        {hataMetni ? <p className="kb-vt-hata kb-kn-akis-hata" role="alert">{hataMetni}</p> : null}
      </OnboardingSayfasi>

      {kirp ? (
        <GorselKirpma dosya={kirp.dosya} bicim={kirp.bicim} baslik={kirp.bicim === "kapak" ? "Kapak görseli" : "Avatar"}
          kapat={() => setKirp(null)}
          onayla={(blob) => {
            if (kirp.bicim === "kapak") setKapak(gorselYap(blob)); else setAvatar(gorselYap(blob));
            setKirp(null);
          }} />
      ) : null}
    </>
  );
}
