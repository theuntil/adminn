"use client";
/**
 * Profili düzenle (46; 51: bölümlü ve sade) — Kimlik (görünen ad, ad, soyad, kullanıcı adı), İletişim (şehir:
 * panelin ortak şehir penceresi; telefon), Profil (unvan, hakkında) ve Bağlantılar. Okur, yazar ve ekip üyesinde
 * aynı pencere; unvan ve bağlantılar yazarda, ekip üyesinde ya da doluysa görünür. Yalnız değişen alanlar
 * gönderilir; kurallar sunucuda da denetlenir (kullanıcı adı biçimi ve çakışması, uzunluklar, telefon, bağlantılar).
 */
import React from "react";

import { Pencere } from "@/components/admin/ortak/AdimliPencere";
import {
  adHatasi, kullaniciAdiHatasi, kullaniciAdiOner, SOSYAL_ANAHTARLAR, sosyalHatasi, type SosyalAnahtar,
} from "@/lib/kisi";
import { R, Uyari, cagir, dugme, girdi, hata } from "./ortak";
import type { KisiBaglami } from "./KisiSayfasi";
import { SehirAlani } from "@/components/admin/konum/SehirPenceresi";

/** Formun bir bölümü: küçük başlık, altında alanlar */
function Bolum({ baslik, children }: { baslik: string; children: React.ReactNode }) {
  return (
    <section aria-label={baslik} style={{ display: "flex", flexDirection: "column", gap: 14, paddingTop: 18, borderTop: `1px solid ${R.cizgi}` }}>
      <h3 style={{ margin: 0, fontSize: 13, fontWeight: 700, color: R.soluk, letterSpacing: ".02em" }}>{baslik}</h3>
      {children}
    </section>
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
  const sosyalGoster = b.yazar || b.ekip || Object.keys(ilk.sosyal).length > 0;
  const unvanGoster = b.yazar || b.ekip || !!ilk.unvan;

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
    <Pencere baslik="Profili düzenle" altBaslik={k.ad} kapat={() => { if (!mesgul) kapat(); }}
      birincil={{ metin: "Kaydet", tikla: () => void kaydet(), mesgul, kapali: hataVar || !degisti }} ikincil={{ metin: "Vazgeç", tikla: kapat }}
      alt={hataM ? <Uyari ton="kotu">{hataM}</Uyari> : undefined}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Alan etiket="Görünen ad" hataM={h.ad}>
          <input value={v.ad} onChange={yaz("ad")} maxLength={80} className="kb-girdi" style={girdi} />
        </Alan>
        <div style={ikiSutun}>
          <Alan etiket="Ad" hataM={h.isim}><input value={v.isim} onChange={yaz("isim")} maxLength={40} autoComplete="off" className="kb-girdi" style={girdi} /></Alan>
          <Alan etiket="Soyad" hataM={h.soyad}><input value={v.soyad} onChange={yaz("soyad")} maxLength={40} autoComplete="off" className="kb-girdi" style={girdi} /></Alan>
        </div>
        <Alan etiket="Kullanıcı adı" hataM={h.kAdi}>
          <div style={{ display: "flex", gap: 8 }}>
            <span style={{ position: "relative", flex: 1, minWidth: 0 }}>
              <span aria-hidden="true" style={{ position: "absolute", left: 14, top: 13, color: R.soluk, fontSize: 15 }}>@</span>
              <input value={v.kAdi} onChange={(e) => setV((x) => ({ ...x, kAdi: e.target.value.toLowerCase().replace(/^@/, "") }))} maxLength={24}
                aria-label="Kullanıcı adı" autoComplete="off" spellCheck={false} className="kb-girdi" style={{ ...girdi, paddingLeft: 30 }} />
            </span>
            {v.ad.trim() && kullaniciAdiOner(v.ad) && kullaniciAdiOner(v.ad) !== v.kAdi ? (
              <button type="button" onClick={() => setV((x) => ({ ...x, kAdi: kullaniciAdiOner(x.ad) }))} style={{ ...dugme("ikincil"), height: 48 }} title="Addan öner">Öner</button>
            ) : null}
          </div>
        </Alan>
      </div>

      <Bolum baslik="İletişim">
        <div style={ikiSutun}>
          {/* 51: panelin ortak şehir penceresi (haber eklemedeki konum penceresiyle aynı görünüm) */}
          <Alan etiket="Şehir"><SehirAlani api={api} deger={v.sehir} degis={(id) => setV((x) => ({ ...x, sehir: id }))} /></Alan>
          <Alan etiket="Telefon" hataM={h.telefon} ipucu="Yalnız panelde görünür.">
            <input type="tel" inputMode="tel" value={v.telefon} onChange={yaz("telefon")} maxLength={20} placeholder="+90 5xx xxx xx xx" className="kb-girdi" style={girdi} />
          </Alan>
        </div>
      </Bolum>

      <Bolum baslik="Profil">
        {unvanGoster ? (
          <Alan etiket="Unvan" hataM={h.unvan}>
            <input value={v.unvan} onChange={yaz("unvan")} maxLength={80} placeholder="Muhabir, Editör…" className="kb-girdi" style={girdi} />
          </Alan>
        ) : null}
        <Alan etiket="Hakkında" hataM={h.bio} ipucu={v.bio.length > 1600 ? `${v.bio.length}/2000` : undefined}>
          <textarea value={v.bio} onChange={yaz("bio")} rows={4} maxLength={2000} className="kb-girdi" style={{ ...girdi, height: "auto", padding: "12px 14px", resize: "vertical", lineHeight: 1.5 }} />
        </Alan>
      </Bolum>

      {sosyalGoster ? (
        <Bolum baslik="Bağlantılar">
          <div style={ikiSutun}>
            {SOSYAL_ANAHTARLAR.map((a) => (
              <Alan key={a} etiket={SOSYAL_AD[a][0]} hataM={h.sosyal[a]}>
                <input value={v.sosyal[a] ?? ""} placeholder={SOSYAL_AD[a][1]} maxLength={300} spellCheck={false} autoComplete="off"
                  onChange={(e) => setV((x) => ({ ...x, sosyal: { ...x.sosyal, [a]: e.target.value } }))} className="kb-girdi" style={girdi} />
              </Alan>
            ))}
          </div>
        </Bolum>
      ) : null}
    </Pencere>
  );
}
