"use client";
/**
 * 55 · Ayarlar › Kurum ve künye › İmtiyaz sahibi (ayrı sayfa: /ayarlar/imtiyaz-sahibi).
 *
 * Sitedeki tanıtım sayfası (/<adres>) ve künyedeki adı bu kayıttan: fotoğraf, ad, unvan, kısa tanıtım,
 * hakkında, doğum tarihi ve yeri, e-posta, sosyal hesaplar. Fotoğraf görsel penceresinden (önizleme,
 * Kaldır / Değiştir, kırpma) hemen kaydedilir — yüklenen dosya kaydedilmeden yetim kalmasın; değiştirilen görselin
 * eskisi depodan silinir (veritabanı tetikleyicisi).
 * 60: sayfada kapak görseli yok (okur isteği) — kapak düğmesi kaldırıldı; kayıtta duran eski kapak silinmez,
 * hiçbir yerde kullanılmaz (paylaşım önizlemesi de fotoğraf). Metin alanları kaydetme çubuğuyla birlikte yazılır
 * (admin_imtiyaz_kaydet yalnız değişen alanları alır ve hepsini yeniden denetler). Adres yazılırken sunucuya
 * sorulur: sitenin kendi sayfası, kategori, şehir ya da sayfa adresiyle çakışamaz.
 */
import React from "react";

import { apiOku, siteKoku, Anahtar } from "@/components/admin/bildirim/ortak";
import { gorselPenceresi, kayitCubugu } from "@/components/admin/ortak/kabukApi";
import { R, Avatar, IKON, Simge, Uyari, Yukleniyor, cagir, cdn, dugme, girdi, hata } from "@/components/admin/kisi/ortak";
import { gorselAdresi } from "@/lib/kisi";
import {
  BOS_IMTIYAZ, adresOner, dogumTarihiSorunu, imtiyazOku, imtiyazYamasi, kokAdresBicimSorunu, type Imtiyaz, type ImtiyazMetinAlani,
} from "@/lib/kunye";

const SOSYAL: { k: ImtiyazMetinAlani; ad: string; yer: string; d: string }[] = [
  { k: "x", ad: "X", yer: "@kullanici ya da x.com/…", d: "M4 4l16 16M20 4L4 20" },
  { k: "instagram", ad: "Instagram", yer: "@kullanici ya da instagram.com/…", d: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" },
  { k: "facebook", ad: "Facebook", yer: "facebook.com/…", d: "M15 8h-2a1 1 0 0 0-1 1v3h3l-.5 3H12v7H9v-7H7v-3h2V9a4 4 0 0 1 4-4h2z" },
  { k: "linkedin", ad: "LinkedIn", yer: "linkedin.com/in/…", d: "M4 4h16v16H4zM8 10v6M8 7v.01M12 16v-3.5a2 2 0 0 1 4 0V16" },
  { k: "youtube", ad: "YouTube", yer: "youtube.com/@…", d: "M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM10 9l5 3-5 3z" },
  { k: "tiktok", ad: "TikTok", yer: "@kullanici", d: "M14 3v11a4 4 0 1 1-4-4M14 3a5 5 0 0 0 5 5" },
  { k: "web", ad: "Web sitesi", yer: "ornek.com", d: IKON.dunya },
];

function Kart({ baslik, alt, children, kimlik }: { baslik: string; alt?: string; children: React.ReactNode; kimlik: string }) {
  return (
    <section className="kb-is-kart" aria-labelledby={kimlik}>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <h3 id={kimlik} className="kb-is-baslik">{baslik}</h3>
        {alt ? <p className="kb-is-alt">{alt}</p> : null}
      </div>
      {children}
    </section>
  );
}

function Alan({ etiket, ipucu, hataM, children }: { etiket: string; ipucu?: string; hataM?: string | null; children: React.ReactNode }) {
  return (
    <label className="kb-is-alan">
      <span className="kb-is-alan-ad">{etiket}</span>
      {children}
      {hataM ? <span className="kb-is-hata" role="alert">{hataM}</span> : ipucu ? <span className="kb-is-ipucu">{ipucu}</span> : null}
    </label>
  );
}

export default function ImtiyazSahibiSayfasi(props: { api?: unknown }) {
  const api = React.useMemo(() => apiOku(props.api), [props.api]);
  const gorsel = React.useMemo(() => gorselPenceresi(props.api), [props.api]);
  const cubuk = React.useMemo(() => kayitCubugu(props.api), [props.api]);
  const [kayit, setKayit] = React.useState<Imtiyaz | null>(null);
  const [f, setF] = React.useState<Imtiyaz>(BOS_IMTIYAZ);
  const [yukHata, setYukHata] = React.useState<string | null>(null);
  const [adres, setAdres] = React.useState<{ slug: string; uygun: boolean | null; sebep: string | null; onerilen: string | null }>(
    { slug: "", uygun: null, sebep: null, onerilen: null });
  const [kayitHata, setKayitHata] = React.useState<string | null>(null);
  const fRef = React.useRef(f);
  fRef.current = f;
  const kayitRef = React.useRef(kayit);
  kayitRef.current = kayit;

  const yukle = React.useCallback(async () => {
    if (!api) return;
    try {
      const v = imtiyazOku(await cagir<unknown>(api, "admin_imtiyaz"));
      setKayit(v); setF(v); setYukHata(null);
    } catch (e) {
      setYukHata(hata(e));
    }
  }, [api]);
  React.useEffect(() => { void yukle(); }, [yukle]);

  /* adres: yazdıkça sunucuya sor (biçim hatasında sormaz) */
  React.useEffect(() => {
    if (!api || !kayit) return;
    const s = f.slug.trim();
    if (!s || s === kayit.slug || kokAdresBicimSorunu(s)) { setAdres({ slug: s, uygun: null, sebep: null, onerilen: null }); return; }
    let iptal = false;
    const t = setTimeout(() => {
      cagir<{ uygun?: boolean; sebep?: string; onerilen?: string | null }>(api, "admin_imtiyaz_adres_kontrol", { p_slug: s })
        .then((r) => { if (!iptal) setAdres({ slug: s, uygun: r?.uygun === true, sebep: r?.sebep ?? null, onerilen: r?.onerilen ?? null }); })
        .catch(() => { if (!iptal) setAdres({ slug: s, uygun: null, sebep: null, onerilen: null }); });
    }, 300);
    return () => { iptal = true; clearTimeout(t); };
  }, [api, f.slug, kayit]);

  const yama = kayit ? imtiyazYamasi(kayit, f) : {};
  const degisen = Object.keys(yama).length;

  const kaydet = React.useCallback(async () => {
    const k = kayitRef.current;
    if (!api || !k) return;
    const y = imtiyazYamasi(k, fRef.current);
    if (!Object.keys(y).length) return;
    setKayitHata(null);
    try {
      const v = imtiyazOku(await cagir<unknown>(api, "admin_imtiyaz_kaydet", { p: y }));
      setKayit(v); setF(v);
    } catch (e) {
      const m = hata(e);
      setKayitHata(m);
      api.toast("error", "Kaydedilemedi", m);
      throw e;
    }
  }, [api]);

  /* kaydetme çubuğu: değişiklik varken görünür */
  React.useEffect(() => {
    if (!cubuk) return;
    cubuk(degisen ? { count: degisen, toastTitle: "İmtiyaz sahibi kaydedildi", onSave: () => kaydet(), onDiscard: () => { if (kayitRef.current) setF(kayitRef.current); setKayitHata(null); } } : null);
  }, [cubuk, degisen, kaydet]);
  React.useEffect(() => () => { cubuk?.(null); }, [cubuk]);

  if (!api) return null;
  if (yukHata) return <Uyari ton="kotu">İmtiyaz sahibi okunamadı: {yukHata}</Uyari>;
  if (!kayit) return <div className="kb-is"><section className="kb-is-kart"><Yukleniyor satir={5} /></section></div>;

  const set = (p: Partial<Imtiyaz>) => setF((x) => ({ ...x, ...p }));
  const metinAlani = (k: ImtiyazMetinAlani) => ({ value: f[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set({ [k]: e.target.value } as Partial<Imtiyaz>) });

  /* görseller hemen kaydedilir (yüklenen dosya yetim kalmasın) */
  const gorselYaz = (alan: "foto_key", deger: string) =>
    cagir<unknown>(api, "admin_imtiyaz_kaydet", { p: { [alan]: deger } }).then((x) => {
      const v = imtiyazOku(x);
      setKayit(v);
      setF((onceki) => ({ ...onceki, [alan]: v[alan] }));
    });
  const fotoAc = () => gorsel?.({
    title: "Fotoğraf", sub: f.ad || "İmtiyaz sahibi", src: gorselAdresi(cdn(), kayit.foto_key || null, null) ?? "", shape: "circle", kirp: "daire",
    onek: "varlik", initials: (f.ad.trim()[0] ?? "İ").toLocaleUpperCase("tr"),
    onChange: (_adres, anahtar) => gorselYaz("foto_key", anahtar ?? ""), onRemove: () => gorselYaz("foto_key", ""),
  });

  const site = siteKoku();
  const alan = site ? site.replace(/^https:\/\//, "") : "site";
  const bicimH = kokAdresBicimSorunu(f.slug);
  const adresH = bicimH ?? (adres.slug === f.slug.trim() && adres.uygun === false ? adres.sebep : null);
  const tarihH = dogumTarihiSorunu(f.dogum_tarihi);
  const sayfaAdres = site && kayit.slug ? `${site}/${kayit.slug}` : null;
  const yayinda = kayit.sayfa_acik && !!kayit.slug;
  const fotoUrl = gorselAdresi(cdn(), kayit.foto_key || null, null);

  return (
    <div className="kb-is">
      {kayitHata ? <Uyari ton="kotu">{kayitHata}</Uyari> : null}
      <div className="kb-is-izgara">
        <div className="kb-is-sol">
          <section className="kb-is-kart kb-is-profil" aria-label="Profil">
            <div className="kb-is-kimlik">
              <button type="button" className="kb-is-foto" onClick={fotoAc} disabled={!gorsel} aria-label={fotoUrl ? "Fotoğrafı aç" : "Fotoğraf ekle"}>
                {f.ad.trim() || fotoUrl ? <Avatar ad={f.ad.trim() || "?"} url={fotoUrl} boyut={112} renk={R.acik} /> : (
                  /* henüz ad ve fotoğraf yok: harf yerine kişi simgesi */
                  <span aria-hidden="true" style={{ width: 112, height: 112, borderRadius: 999, background: R.acik, color: R.koyu, display: "grid", placeItems: "center" }}>
                    <Simge d={IKON.kisi} boyut={40} />
                  </span>
                )}
              </button>
              <div className="kb-is-kimlik-metin">
                <span className="kb-is-ad">{f.ad.trim() || "İmtiyaz sahibi"}</span>
                <span className="kb-is-unvan">{f.unvan.trim() || "Unvan yok"}</span>
              </div>
            </div>
            <div className="kb-is-iki">
              <Alan etiket="Ad soyad" hataM={f.ad.trim() && f.ad.trim().length < 2 ? "Ad 2–120 karakter olmalı" : null}>
                <input {...metinAlani("ad")} maxLength={120} placeholder="Ör. Ayşe Yılmaz" className="kb-girdi" style={girdi} autoComplete="off" />
              </Alan>
              <Alan etiket="Unvan" ipucu="Sayfada adın altında görünür">
                <input {...metinAlani("unvan")} maxLength={80} placeholder="İmtiyaz Sahibi" className="kb-girdi" style={girdi} autoComplete="off" />
              </Alan>
            </div>
            <Alan etiket="Kısa tanıtım" ipucu={`Adın altında tek paragraf · ${f.ozet.trim().length}/300`}>
              <textarea {...metinAlani("ozet")} maxLength={300} rows={2} placeholder="Bir iki cümleyle kendini tanıt" className="kb-girdi"
                style={{ ...girdi, height: "auto", padding: "12px 14px", lineHeight: 1.5, resize: "vertical" }} />
            </Alan>
          </section>

          <Kart kimlik="kb-is-hakkinda" baslik="Hakkında" alt="Sayfanın asıl metni. Paragrafları boş satırla ayır.">
            <textarea {...metinAlani("biyografi")} maxLength={8000} rows={9} placeholder="Gazetecilik geçmişi, kurduğu yayınlar, ödüller…" className="kb-girdi"
              aria-label="Hakkında" style={{ ...girdi, height: "auto", padding: "14px 16px", lineHeight: 1.6, resize: "vertical" }} />
          </Kart>

          <Kart kimlik="kb-is-kisisel" baslik="Kişisel bilgiler" alt="Boş bırakılan bilgi sayfada görünmez.">
            <div className="kb-is-iki">
              <Alan etiket="Doğum tarihi" hataM={tarihH}>
                <input type="date" {...metinAlani("dogum_tarihi")} min="1900-01-01" max={new Date().toISOString().slice(0, 10)} className="kb-girdi"
                  style={{ ...girdi, borderColor: tarihH ? R.kirmizi : "#C9CCC5" }} />
              </Alan>
              <Alan etiket="Doğum yeri">
                <input {...metinAlani("dogum_yeri")} maxLength={80} placeholder="Ör. Tekirdağ" className="kb-girdi" style={girdi} autoComplete="off" />
              </Alan>
            </div>
            <Alan etiket="E-posta" ipucu="Sayfada iletişim düğmesi olarak görünür">
              <input type="email" {...metinAlani("email")} maxLength={200} placeholder="ad@alanadi.com" className="kb-girdi" style={girdi} autoComplete="off" />
            </Alan>
          </Kart>

          <Kart kimlik="kb-is-sosyal" baslik="Sosyal medya" alt="Kullanıcı adı (@ad) ya da adresin tamamı. Yalnız doldurulanlar görünür.">
            <div className="kb-is-sosyal">
              {SOSYAL.map((s) => (
                <label key={s.k} className="kb-is-sosyal-satir">
                  <span className="kb-is-sosyal-simge" aria-hidden="true"><Simge d={s.d} boyut={18} /></span>
                  <span className="kb-is-sosyal-ad">{s.ad}</span>
                  <input {...metinAlani(s.k)} maxLength={300} placeholder={s.yer} aria-label={s.ad} className="kb-girdi" spellCheck={false} autoComplete="off"
                    style={{ ...girdi, height: 44 }} />
                </label>
              ))}
            </div>
          </Kart>
        </div>

        <aside className="kb-is-sag" aria-label="Sayfa">
          <Kart kimlik="kb-is-sayfa" baslik="Sayfa" alt="Sitede kendi adresinde açılır; künyede adına basınca gidilir.">
            <Alan etiket="Adres" hataM={adresH}
              ipucu={adres.slug === f.slug.trim() && adres.uygun === true ? "Adres uygun" : "Küçük harf, rakam ve tire"}>
              <span className="kb-is-adres" data-hata={adresH ? "1" : undefined}>
                <span className="kb-is-adres-on" translate="no">{alan}/</span>
                <input value={f.slug} onChange={(e) => set({ slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })} maxLength={60}
                  placeholder={adresOner(f.ad) || "ad-soyad"} spellCheck={false} autoComplete="off" aria-label="Sayfa adresi" />
              </span>
            </Alan>
            {!f.slug.trim() && adresOner(f.ad) ? (
              <button type="button" onClick={() => set({ slug: adresOner(f.ad).slice(0, 60) })} style={{ ...dugme("ikincil", true), alignSelf: "flex-start" }}>
                {adresOner(f.ad).slice(0, 60)} kullan
              </button>
            ) : adres.onerilen && adresH && !bicimH ? (
              <button type="button" onClick={() => set({ slug: adres.onerilen ?? "" })} style={{ ...dugme("ikincil", true), alignSelf: "flex-start" }}>
                {adres.onerilen} kullan
              </button>
            ) : null}
            <div className="kb-is-anahtar">
              <span style={{ flex: 1, minWidth: 0 }}>
                <strong>Sayfa yayında</strong>
                <span>{f.sayfa_acik ? "Okurlar sayfayı açabilir" : "Sayfa kapalı; künyede ad bağlantısız görünür"}</span>
              </span>
              <Anahtar acik={f.sayfa_acik} etiket="Sayfa yayında" degis={(v) => set({ sayfa_acik: v })} />
            </div>
            <div className="kb-is-anahtar">
              <span style={{ flex: 1, minWidth: 0 }}>
                <strong>Hakkımızda kartı</strong>
                <span>Hakkımızda sayfasında fotoğraflı kısa kart</span>
              </span>
              <Anahtar acik={f.kart_acik} etiket="Hakkımızda kartı" degis={(v) => set({ kart_acik: v })} />
            </div>
            {sayfaAdres ? (
              <a href={yayinda ? sayfaAdres : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!yayinda}
                className="kb-is-git" data-kapali={yayinda ? undefined : "1"}>
                <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} translate="no">
                  {sayfaAdres.replace(/^https:\/\//, "")}
                </span>
                {yayinda ? <>Sitede gör<Simge d={IKON.dis} boyut={14} /></> : <span>Kapalı</span>}
              </a>
            ) : null}
          </Kart>
          <p className="kb-is-not">Künyedeki imtiyaz sahibi satırı bu kayıttan gelir. Künye listesinin geri kalanı Ayarlar › Kurum ve künye sayfasında.</p>
        </aside>
      </div>
    </div>
  );
}
