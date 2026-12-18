"use client";
/**
 * Profili düzenle (46): görünen ad, ad ve soyad, kullanıcı adı, unvan, biyografi, şehir (il ve ülke listesinden
 * seçilir; serbest metin yok), telefon ve sosyal bağlantılar. Yalnız değişen alanlar gönderilir; kurallar
 * sunucuda da denetlenir (kullanıcı adı biçimi ve çakışması, uzunluklar, telefon biçimi, bağlantı anahtarları).
 */
import React from "react";

import { Pencere } from "@/components/admin/ortak/AdimliPencere";
import {
  adHatasi, bayrak, kullaniciAdiHatasi, kullaniciAdiOner, SOSYAL_ANAHTARLAR, sosyalHatasi, type SosyalAnahtar,
} from "@/lib/kisi";
import { R, IKON, Simge, Uyari, cagir, dugme, girdi, hata } from "./ortak";
import type { KisiBaglami } from "./KisiSayfasi";

interface Sehir { id: string; ad: string; plaka: number | null; yurtici: boolean; ulke: string | null }

function sehirlerOku(x: unknown): Sehir[] {
  if (!Array.isArray(x)) return [];
  return x.map((r) => r as Record<string, unknown>).filter((r) => typeof r.id === "string" && typeof r.name === "string")
    .map((r) => ({ id: r.id as string, ad: r.name as string, plaka: typeof r.plate_code === "number" ? r.plate_code : null,
      yurtici: r.is_domestic === true, ulke: typeof r.country_code === "string" ? r.country_code : null }));
}

const katla = (s: string) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c").replace(/â/g, "a");

export function SehirSecici({ api, deger, degis }: { api: KisiBaglami["api"]; deger: string | null; degis: (id: string | null, ad: string | null) => void }) {
  const [liste, setListe] = React.useState<Sehir[] | null>(null);
  const [hataM, setHataM] = React.useState<string | null>(null);
  const [ara, setAra] = React.useState("");
  const [acik, setAcik] = React.useState(false);
  const kimlik = React.useId();
  React.useEffect(() => {
    let canli = true;
    cagir(api, "admin_sehir_liste").then((x) => { if (canli) setListe(sehirlerOku(x)); }).catch((e) => { if (canli) setHataM(hata(e)); });
    return () => { canli = false; };
  }, [api]);
  const secili = liste?.find((s) => s.id === deger) ?? null;
  const q = katla(ara.trim());
  const suzulmus = (liste ?? []).filter((s) => !q || katla(s.ad).includes(q) || (s.plaka !== null && String(s.plaka).padStart(2, "0") === q.padStart(2, "0")));
  const gruplar: Array<[string, Sehir[]]> = [["Türkiye", suzulmus.filter((s) => s.yurtici)], ["Yurt dışı", suzulmus.filter((s) => !s.yurtici)]];

  if (hataM) return <Uyari ton="kotu">Şehir listesi alınamadı: {hataM}</Uyari>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <button type="button" aria-expanded={acik} aria-controls={`${kimlik}-l`} onClick={() => setAcik((x) => !x)}
        style={{ ...girdi, display: "flex", alignItems: "center", gap: 10, cursor: "pointer", textAlign: "left" }}>
        <span aria-hidden="true" style={{ fontSize: 18 }}>{secili ? bayrak(secili.ulke) || "📍" : "📍"}</span>
        <span style={{ flex: 1, color: secili ? R.yazi : R.soluk }}>{secili ? secili.ad : liste ? "Şehir seç" : "Yükleniyor…"}</span>
        <Simge d={acik ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} boyut={16} />
      </button>
      {acik ? (
        <div id={`${kimlik}-l`} style={{ border: `1px solid ${R.cizgi}`, borderRadius: 16, padding: 8, display: "flex", flexDirection: "column", gap: 6 }}>
          <input autoFocus value={ara} onChange={(e) => setAra(e.target.value)} placeholder="İl, ülke ya da plaka ara" aria-label="Şehir ara"
            className="kb-girdi" style={{ ...girdi, height: 42 }} />
          <div role="listbox" aria-label="Şehirler" style={{ maxHeight: 260, overflowY: "auto", display: "flex", flexDirection: "column" }}>
            {deger ? (
              <button type="button" role="option" aria-selected={false} onClick={() => { degis(null, null); setAcik(false); }}
                style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", border: "none", background: "transparent", borderRadius: 10, cursor: "pointer", font: "inherit", color: R.kirmizi, textAlign: "left" }}>
                <Simge d={IKON.kapat} boyut={15} />Seçimi kaldır
              </button>
            ) : null}
            {gruplar.map(([g, l]) => l.length ? (
              <div key={g} role="group" aria-label={g}>
                <div style={{ fontSize: 12, fontWeight: 700, color: R.soluk, padding: "8px 10px 4px", textTransform: "uppercase", letterSpacing: ".04em" }}>{g}</div>
                {l.map((s) => (
                  <button key={s.id} type="button" role="option" aria-selected={s.id === deger} onClick={() => { degis(s.id, s.ad); setAcik(false); setAra(""); }}
                    style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 10px", border: "none", borderRadius: 10, cursor: "pointer", font: "inherit",
                      textAlign: "left", background: s.id === deger ? "#F0F7EA" : "transparent", color: R.yazi }}>
                    <span aria-hidden="true" style={{ width: 24, textAlign: "center" }}>{bayrak(s.ulke)}</span>
                    <span style={{ flex: 1 }}>{s.ad}</span>
                    {s.plaka !== null && s.yurtici ? <span style={{ fontSize: 12, color: R.soluk }}>{String(s.plaka).padStart(2, "0")}</span> : null}
                    {s.id === deger ? <Simge d={IKON.tamam} boyut={15} kalin={2.4} /> : null}
                  </button>
                ))}
              </div>
            ) : null)}
            {liste && !suzulmus.length ? <span style={{ padding: 12, fontSize: 14, color: R.soluk }}>Eşleşen yer yok.</span> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Tek girdi etiketin içinde (adıyla okunur); düğmeli alanlar (şehir seçici, kullanıcı adı + Öner) adlı grup */
function Alan({ etiket, children, hataM, ipucu }: { etiket: string; children: React.ReactNode; hataM?: string | null; ipucu?: string }) {
  const tekGirdi = React.isValidElement(children) && (children.type === "input" || children.type === "textarea" || children.type === "select");
  const stil: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 8, minWidth: 0 };
  const ic = (
    <>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{etiket}</span>
      {children}
      {hataM ? <span role="alert" style={{ fontSize: 13, color: R.kirmizi }}>{hataM}</span> : ipucu ? <span style={{ fontSize: 13, color: R.soluk }}>{ipucu}</span> : null}
    </>
  );
  return tekGirdi ? <label style={stil}>{ic}</label> : <div role="group" aria-label={etiket} style={stil}>{ic}</div>;
}

const SOSYAL_AD: Record<SosyalAnahtar, [string, string]> = {
  x: ["X", "kullanıcı adı ya da x.com/… adresi"], instagram: ["Instagram", "kullanıcı adı"], facebook: ["Facebook", "sayfa adı"],
  youtube: ["YouTube", "@kanal"], tiktok: ["TikTok", "kullanıcı adı"], linkedin: ["LinkedIn", "profil adı"], website: ["Web sitesi", "https://…"],
};

export default function KisiDuzenle({ b, kapat }: { b: KisiBaglami; kapat: () => void }) {
  const { k, api } = b;
  const ilk = React.useMemo(() => ({
    ad: k.gorunenAd, isim: k.isim ?? "", soyad: k.soyad ?? "", kAdi: k.kullaniciAdi ?? "", unvan: k.unvan, bio: k.biyografi,
    sehir: k.sehirId, telefon: k.telefon ?? "", sosyal: { ...k.sosyal } as Record<string, string>,
  }), [k]);
  const [v, setV] = React.useState(ilk);
  const [mesgul, setMesgul] = React.useState(false);
  const [hataM, setHataM] = React.useState<string | null>(null);
  const sosyalGoster = b.yazar || Object.keys(ilk.sosyal).length > 0;

  const h = {
    ad: adHatasi(v.ad),
    isim: v.isim.trim().length > 40 ? "En çok 40 karakter." : null,
    soyad: v.soyad.trim().length > 40 ? "En çok 40 karakter." : null,
    kAdi: v.kAdi.trim() === "" && ilk.kAdi ? "Kullanıcı adı silinemez." : kullaniciAdiHatasi(v.kAdi),
    unvan: v.unvan.trim().length > 80 ? "En çok 80 karakter." : null,
    bio: v.bio.length > 2000 ? "En çok 2000 karakter." : null,
    telefon: v.telefon.trim() && !/^\+?[0-9 ()-]{7,20}$/.test(v.telefon.trim()) ? "Telefon numarası geçersiz." : null,
    sosyal: Object.fromEntries(SOSYAL_ANAHTARLAR.map((a) => [a, sosyalHatasi(a, v.sosyal[a] ?? "")])) as Record<string, string | null>,
  };
  const hataVar = !!(h.ad || h.isim || h.soyad || h.kAdi || h.unvan || h.bio || h.telefon || Object.values(h.sosyal).some(Boolean));

  const p: Record<string, unknown> = {};
  if (v.ad.trim() !== ilk.ad) p.display_name = v.ad.trim();
  if (v.isim.trim() !== ilk.isim) p.first_name = v.isim.trim();
  if (v.soyad.trim() !== ilk.soyad) p.last_name = v.soyad.trim();
  if (v.kAdi.trim() !== ilk.kAdi) p.username = v.kAdi.trim();
  if (v.unvan.trim() !== ilk.unvan) p.title = v.unvan.trim();
  if (v.bio !== ilk.bio) p.bio = v.bio.trim();
  if (v.sehir !== ilk.sehir) p.city_id = v.sehir ?? "";
  const telDegisti = v.telefon.trim() !== ilk.telefon;
  const sosyalDegisti = SOSYAL_ANAHTARLAR.some((a) => (v.sosyal[a] ?? "").trim() !== (ilk.sosyal[a] ?? ""));
  const degisti = Object.keys(p).length > 0 || telDegisti || sosyalDegisti;

  const kaydet = async () => {
    if (hataVar || !degisti) return;
    setMesgul(true); setHataM(null);
    try {
      if (Object.keys(p).length) await cagir(api, "admin_user_update", { p: { id: k.id, ...p } });
      if (telDegisti) await cagir(api, "admin_kullanici_telefon_yaz", { p_id: k.id, p_telefon: v.telefon.trim() });
      if (sosyalDegisti) {
        const links: Record<string, string> = {};
        for (const a of SOSYAL_ANAHTARLAR) { const x = (v.sosyal[a] ?? "").trim(); if (x) links[a] = x; }
        await cagir(api, "admin_sosyal_guncelle", { p: { tur: "kullanici", id: k.id, links } });
      }
      api.toast("success", "Profil güncellendi");
      await b.yenile();
      kapat();
    } catch (e) {
      setHataM(hata(e));
    } finally {
      setMesgul(false);
    }
  };

  const yaz = (alan: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((x) => ({ ...x, [alan]: e.target.value }));
  const ikiSutun: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))", gap: 14 };

  return (
    <Pencere baslik="Profili düzenle" altBaslik={`${k.ad} · değişiklik sitede hemen görünür.`} kapat={() => { if (!mesgul) kapat(); }}
      birincil={{ metin: "Kaydet", tikla: () => void kaydet(), mesgul, kapali: hataVar || !degisti }} ikincil={{ metin: "Vazgeç", tikla: kapat }}
      alt={hataM ? <Uyari ton="kotu">{hataM}</Uyari> : undefined}>
      <Alan etiket="Görünen ad" hataM={h.ad} ipucu="Sitede yorumlarda ve profilde görünen ad.">
        <input value={v.ad} onChange={yaz("ad")} maxLength={80} className="kb-girdi" style={girdi} />
      </Alan>
      <div style={ikiSutun}>
        <Alan etiket="Ad" hataM={h.isim}><input value={v.isim} onChange={yaz("isim")} maxLength={40} className="kb-girdi" style={girdi} /></Alan>
        <Alan etiket="Soyad" hataM={h.soyad}><input value={v.soyad} onChange={yaz("soyad")} maxLength={40} className="kb-girdi" style={girdi} /></Alan>
      </div>
      <Alan etiket="Kullanıcı adı" hataM={h.kAdi} ipucu="3–24 karakter: küçük harf, rakam ve tire. Profil adresi değişir.">
        <div style={{ display: "flex", gap: 8 }}>
          <span style={{ position: "relative", flex: 1, minWidth: 0 }}>
            <span aria-hidden="true" style={{ position: "absolute", left: 14, top: 13, color: R.soluk, fontSize: 15 }}>@</span>
            <input value={v.kAdi} onChange={(e) => setV((x) => ({ ...x, kAdi: e.target.value.toLowerCase().replace(/^@/, "") }))} maxLength={24}
              autoComplete="off" spellCheck={false} className="kb-girdi" style={{ ...girdi, paddingLeft: 30 }} />
          </span>
          {v.ad.trim() && kullaniciAdiOner(v.ad) && kullaniciAdiOner(v.ad) !== v.kAdi ? (
            <button type="button" onClick={() => setV((x) => ({ ...x, kAdi: kullaniciAdiOner(x.ad) }))} style={dugme("ikincil", true)} title="Addan öner">Öner</button>
          ) : null}
        </div>
      </Alan>
      {b.yazar || ilk.unvan ? (
        <Alan etiket="Unvan" hataM={h.unvan} ipucu="Örn. Muhabir, Editör. Yazar sayfasında adın altında görünür.">
          <input value={v.unvan} onChange={yaz("unvan")} maxLength={80} className="kb-girdi" style={girdi} />
        </Alan>
      ) : null}
      <Alan etiket="Biyografi" hataM={h.bio} ipucu={`${v.bio.length}/2000`}>
        <textarea value={v.bio} onChange={yaz("bio")} rows={4} maxLength={2000} className="kb-girdi" style={{ ...girdi, height: "auto", padding: "12px 14px", resize: "vertical", lineHeight: 1.5 }} />
      </Alan>
      <div style={ikiSutun}>
        <Alan etiket="Şehir"><SehirSecici api={api} deger={v.sehir} degis={(id) => setV((x) => ({ ...x, sehir: id }))} /></Alan>
        <Alan etiket="Telefon" hataM={h.telefon} ipucu="Yalnız panelde görünür.">
          <input type="tel" inputMode="tel" value={v.telefon} onChange={yaz("telefon")} maxLength={20} placeholder="+90 5xx xxx xx xx" className="kb-girdi" style={girdi} />
        </Alan>
      </div>
      {sosyalGoster ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>Sosyal bağlantılar</span>
          <div style={ikiSutun}>
            {SOSYAL_ANAHTARLAR.map((a) => (
              <Alan key={a} etiket={SOSYAL_AD[a][0]} hataM={h.sosyal[a]}>
                <input value={v.sosyal[a] ?? ""} placeholder={SOSYAL_AD[a][1]} maxLength={300} spellCheck={false} autoComplete="off"
                  onChange={(e) => setV((x) => ({ ...x, sosyal: { ...x.sosyal, [a]: e.target.value } }))} className="kb-girdi" style={girdi} />
              </Alan>
            ))}
          </div>
        </div>
      ) : null}
    </Pencere>
  );
}
