"use client";
/**
 * Yazar › Erişim › Kurumsal e-posta (46; 48: bölüm adı): kişinin kurumsal posta kutusu (kendi posta sunucumuz). Hesap yoksa açılır ya da
 * boştaki bir kutu bağlanır; varsa adres, görünen ad, kota, dondurma ve silme. Her değişiklik botun komut kuyruğuna
 * yazılır (admin_posta_komut) ve sonucu beklenir.
 * 61: posta parolasını yalnız SAHİP görür ve belirler (sunucu da reddeder); diğer yöneticiler kutuyu parolasız açar
 * (bot rastgele, kimsenin görmediği parola koyar). Kişinin bağlı olduğu başka kutular (tam / yalnız okuma) aynı
 * bölümde. "Kutuyu sil" doğrudan (pencere neyin silineceğini söyler; adres yazdırılmaz).
 */
import React from "react";

import { Pencere } from "@/components/admin/ortak/AdimliPencere";
import { komut, parolaSifrele } from "@/lib/posta-istemci";
import { durumOku, hesapDurumu, kotaMetni, varsayilanKotaMb, yerelOner, type PostaDurumu, type PostaHesabi } from "@/lib/posta-yonetim";
import { parolaDenetle, parolaUret, yerelAdDenetle } from "@/lib/posta-sifre";
import { tarihSaat } from "@/lib/kisi";
import { R, BilgiSatiri, Bos, IKON, KartBasligi, Rozet, Simge, Uyari, Yukleniyor, cagir, dugme, girdi, hata, kart, sbAl } from "./ortak";
import { KisiErisimleri, KutuSilPenceresi, type ErisimApi } from "@/components/admin/posta/KutuErisimleri";
import type { KisiBaglami } from "./KisiSayfasi";

type Pencereler = "ac" | "parola" | "adres" | "ad" | "kota" | "dondur" | "sil" | "bagla" | null;

function Alan({ etiket, children, ipucu, hataM }: { etiket: string; children: React.ReactNode; ipucu?: string; hataM?: string | null }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{etiket}</span>
      {children}
      {hataM ? <span role="alert" style={{ fontSize: 13, color: R.kirmizi }}>{hataM}</span> : ipucu ? <span style={{ fontSize: 13, color: R.soluk }}>{ipucu}</span> : null}
    </label>
  );
}

const TON_ESLE: Record<string, "iyi" | "uyari" | "kotu" | "notr"> = { yesil: "iyi", sari: "uyari", kirmizi: "kotu", gri: "notr" };

export default function KisiPosta({ b }: { b: KisiBaglami }) {
  const { k, api } = b;
  const [d, setD] = React.useState<PostaDurumu | null>(null);
  const [yukHata, setYukHata] = React.useState<string | null>(null);
  const [pencere, setPencere] = React.useState<Pencereler>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [hataM, setHataM] = React.useState<string | null>(null);
  const [f, setF] = React.useState<Record<string, string>>({});
  const [parolaSon, setParolaSon] = React.useState<{ adres: string; parola: string } | null>(null);

  const yukle = React.useCallback(async () => {
    try {
      setD(durumOku(await cagir(api, "admin_posta_durum")));
      setYukHata(null);
    } catch (e) {
      setYukHata(hata(e));
    }
  }, [api]);
  React.useEffect(() => { void yukle(); }, [yukle]);

  if (yukHata) return <Uyari ton="kotu">{yukHata}</Uyari>;
  if (!d) return <section style={kart}><Yukleniyor satir={3} /></section>;

  const alan = d.baglanti?.alanAdi ?? "";
  const hazir = !!d.baglanti?.etkin && !!alan;
  const h: PostaHesabi | null = d.hesaplar.find((x) => x.kaynak === "stalwart" && x.tur === "kisi" && x.kullanici?.id === k.id) ?? null;
  const bostakiler = d.hesaplar.filter((x) => x.kaynak === "stalwart" && x.tur === "kisi" && !x.kullanici && !x.sistem && !x.korunan);
  const kasaHazir = !!d.kasa?.baglam;
  /* 61: posta parolası yalnız sahipte */
  const sahipRolu = d.sahipRolu;
  const ac = (p: Pencereler, ilk: Record<string, string> = {}) => { setF(ilk); setHataM(null); setPencere(p); };
  const kapat = () => { if (!mesgul) setPencere(null); };

  const uygula = async (p: Record<string, unknown>, ileti: string, parola?: string) => {
    setMesgul(true); setHataM(null);
    try {
      const r = await komut(sbAl(api), p);
      if (r.bekliyor) {
        api.toast("info", "İşlem sırada", "Posta sunucusu yanıt vermedi; bot sırası boşalınca uygulanır.");
      } else if (!r.ok) {
        throw new Error(r.ileti);
      } else {
        api.toast("success", ileti);
      }
      if (parola && typeof p.adres === "string") setParolaSon({ adres: p.adres, parola });
      else if (parola && p.tur === "olustur") setParolaSon({ adres: `${String(p.yerel)}@${alan}`, parola });
      setPencere(null);
      await yukle();
      await b.yenile();
    } catch (e) {
      setHataM(hata(e));
    } finally {
      setMesgul(false);
    }
  };

  const sifreli = async (parola: string): Promise<string | null> => {
    try { return await parolaSifrele(d.kasa, parola); } catch (e) { setHataM(hata(e)); return null; }
  };

  const durum = h ? hesapDurumu(h) : null;
  const kota = h ? kotaMetni(h.kullanimBayt, h.kotaBayt) : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {!hazir ? <Uyari ton="uyari">Posta sunucusu bağlı değil (Ayarlar › E-posta). Hesap işlemleri bağlantıdan sonra yapılabilir.</Uyari> : null}
      {hazir && sahipRolu && !kasaHazir ? <Uyari ton="uyari">Bot kasası açık değil: parola işlemleri yapılamaz (Ayarlar › Altyapı › Arka plan görevleri).</Uyari> : null}
      {parolaSon ? (
        <Uyari ton="bilgi">
          <strong>{parolaSon.adres}</strong> parolası: <code translate="no" style={{ fontSize: 15, background: "#fff", padding: "2px 8px", borderRadius: 8 }}>{parolaSon.parola}</code>
          {" "}— bir kez gösterilir; kişiye güvenli yoldan ilet.{" "}
          <button type="button" style={{ ...dugme("ikincil", true), marginLeft: 6 }} onClick={() => {
            void navigator.clipboard?.writeText(parolaSon.parola).then(() => api.toast("success", "Parola kopyalandı"), () => api.toast("error", "Kopyalanamadı"));
          }}>Kopyala</button>
          <button type="button" style={{ ...dugme("hayalet", true), marginLeft: 4 }} onClick={() => setParolaSon(null)}>Gizle</button>
        </Uyari>
      ) : null}

      {h ? (
        <section style={kart} aria-label="Kurumsal posta hesabı">
          <KartBasligi simge={IKON.posta} baslik={h.adres} alt={h.gorunenAd ? `Görünen ad: ${h.gorunenAd}` : "Görünen ad yok"}
            sag={<>
              {durum ? <Rozet ton={TON_ESLE[durum.ton] ?? "notr"}>{durum.etiket}</Rozet> : null}
              <button type="button" onClick={() => api.go("mail")} style={dugme("ikincil", true)}>Mail sayfası<Simge d={IKON.ok} boyut={14} /></button>
            </>} />
          {kota?.yuzde !== null && kota ? (
            <div aria-hidden="true" style={{ height: 8, borderRadius: 999, background: R.kul, overflow: "hidden" }}>
              <span style={{ display: "block", height: "100%", width: `${kota.yuzde}%`, background: (kota.yuzde ?? 0) > 90 ? "#CB272F" : R.koyu, borderRadius: 999 }} />
            </div>
          ) : null}
          <div>
            {sahipRolu ? (
              <BilgiSatiri simge={IKON.anahtar} ad="Parola" deger="Gizli" alt="Değişince telefon ve masaüstü posta uygulamaları yeniden giriş ister."
                eylem={hazir ? <button type="button" disabled={!kasaHazir} onClick={() => ac("parola", { p: parolaUret() })} style={dugme("ikincil", true)}>Parolayı değiştir</button> : undefined} />
            ) : null}
            <BilgiSatiri simge={IKON.at} ad="Adres" deger={<span translate="no">{h.adres}</span>} alt={h.takmaAdlar.length ? `Takma adlar: ${h.takmaAdlar.join(", ")}` : undefined}
              eylem={hazir && !h.korunan ? <button type="button" onClick={() => ac("adres", { y: h.adres.split("@")[0] ?? "", eski: "1" })} style={dugme("ikincil", true)} aria-label="Adresi değiştir">Değiştir</button> : undefined} />
            <BilgiSatiri simge={IKON.kisi} ad="Görünen ad" deger={h.gorunenAd ?? "—"}
              eylem={hazir ? <button type="button" onClick={() => ac("ad", { ad: h.gorunenAd ?? k.gorunenAd })} style={dugme("ikincil", true)} aria-label="Görünen adı değiştir">Değiştir</button> : undefined} />
            <BilgiSatiri simge={IKON.grafik} ad="Kota" deger={kota?.metin ?? "—"}
              eylem={hazir ? <button type="button" onClick={() => ac("kota", { mb: h.kotaBayt ? String(Math.round(h.kotaBayt / 1024 / 1024)) : "0" })} style={dugme("ikincil", true)} aria-label="Kotayı değiştir">Değiştir</button> : undefined} />
            <BilgiSatiri simge={IKON.saat} ad="Açılış" deger={tarihSaat(h.olusturma)} alt={h.eszitlendi ? `Son eşitleme ${tarihSaat(h.eszitlendi)}` : undefined} />
          </div>
          {hazir && !h.korunan ? (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", paddingTop: 4 }}>
              {h.dondurma ? (
                <button type="button" onClick={() => b.onay("Dondurma kaldırılsın mı?", `${h.adres} yeniden giriş yapabilir ve posta gönderebilir.`, "Kaldır",
                  () => void uygula({ tur: "coz", adres: h.adres }, "Hesap açıldı"), "neutral")} style={dugme("ikincil")}>Dondurmayı kaldır</button>
              ) : (
                <button type="button" onClick={() => ac("dondur", { kip: "giris" })} style={{ ...dugme("ikincil"), background: R.sariZemin, color: R.sari }}>Dondur</button>
              )}
              {/* 61: kutu doğrudan silinir (pencere neyin gideceğini söyler; "anladım" kutucuğu) */}
              <button type="button" onClick={() => ac("sil")} style={dugme("tehlike")}>
                <Simge d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" boyut={15} />Kutuyu sil
              </button>
            </div>
          ) : h.korunan ? <Uyari ton="bilgi">Bu hesap korunuyor (sistem postası göndereni ya da sunucu yöneticisi): adı değişmez, dondurulamaz, silinemez.</Uyari> : null}
        </section>
      ) : (
        <section style={kart} aria-label="Kurumsal posta hesabı">
          <Bos simge={IKON.posta} baslik="Kurumsal posta hesabı yok" metin={`${k.ad} için ${alan ? `@${alan}` : "kurumsal"} adresli bir posta kutusu açabilir ya da boştaki bir kutuyu bağlayabilirsin.`} />
          {hazir ? (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
              <button type="button" onClick={() => ac("ac", { y: yerelOner(k.gorunenAd, k.eposta), ad: k.gorunenAd, p: "" })} style={dugme("ana")}>
                <Simge d={IKON.arti} boyut={15} />Hesap aç
              </button>
              {bostakiler.length ? <button type="button" onClick={() => ac("bagla", { adres: bostakiler[0]?.adres ?? "" })} style={dugme("ikincil")}>Boştaki kutuyu bağla</button> : null}
            </div>
          ) : null}
        </section>
      )}

      {pencere === "ac" ? (() => {
        /* 61: parola yalnız sahipte ve isteğe bağlı (boşsa bot rastgele, kimsenin görmediği parola koyar) */
        const p = sahipRolu ? (f.p ?? "") : "";
        const yh = yerelAdDenetle(f.y ?? ""), ph = p ? parolaDenetle(p) : null;
        return (
          <Pencere baslik="Posta hesabı aç" kapat={kapat}
            altBaslik={k.ad}
            birincil={{ metin: "Hesabı aç", mesgul, kapali: !!yh || !!ph, tikla: () => void (async () => {
              let s: string | null = null;
              if (p) { s = await sifreli(p); if (!s) return; }
              const y = (f.y ?? "").trim().toLowerCase();
              await uygula({ tur: "olustur", yerel: y, ...(s ? { sifre: s } : {}), kullanici: k.id, ...(f.ad?.trim() ? { gorunen_ad: f.ad.trim().slice(0, 120) } : {}),
                kota_mb: varsayilanKotaMb(k.rol, d.baglanti) }, "Posta hesabı açıldı", p || undefined);
            })() }} ikincil={{ metin: "Vazgeç", tikla: kapat }}>
            <Alan etiket={`Adres · @${alan} öncesi`} hataM={f.y ? yh : null}>
              <input value={f.y ?? ""} onChange={(e) => setF({ ...f, y: e.target.value })} className="kb-girdi" style={girdi} autoComplete="off" />
            </Alan>
            <Alan etiket="Görünen ad"><input value={f.ad ?? ""} onChange={(e) => setF({ ...f, ad: e.target.value })} maxLength={120} className="kb-girdi" style={girdi} /></Alan>
            {sahipRolu ? (
              <Alan etiket="Parola (isteğe bağlı)" hataM={p ? ph : null} ipucu="Boş bırakırsan kimsenin görmediği rastgele bir parola konur.">
                <input value={f.p ?? ""} onChange={(e) => setF({ ...f, p: e.target.value })} className="kb-girdi" style={girdi} autoComplete="new-password" />
              </Alan>
            ) : null}
            {hataM ? <Uyari ton="kotu">{hataM}</Uyari> : null}
          </Pencere>
        );
      })() : null}

      {pencere === "bagla" ? (
        <Pencere baslik="Boştaki kutuyu bağla" altBaslik={k.ad} kapat={kapat}
          birincil={{ metin: "Bağla", mesgul, kapali: !f.adres, tikla: () => void (async () => {
            setMesgul(true); setHataM(null);
            try {
              await cagir(api, "admin_posta_kutu_ata", { p_adres: f.adres, p_kullanici: k.id });
              api.toast("success", "Kutu bağlandı", f.adres);
              setPencere(null); await yukle(); await b.yenile();
            } catch (e) { setHataM(hata(e)); } finally { setMesgul(false); }
          })() }} ikincil={{ metin: "Vazgeç", tikla: kapat }}>
          <Alan etiket="Kutu">
            <select value={f.adres ?? ""} onChange={(e) => setF({ ...f, adres: e.target.value })} className="kb-girdi" style={girdi}>
              {bostakiler.map((x) => <option key={x.adres} value={x.adres}>{x.adres}{x.gorunenAd ? ` · ${x.gorunenAd}` : ""}</option>)}
            </select>
          </Alan>
          {hataM ? <Uyari ton="kotu">{hataM}</Uyari> : null}
        </Pencere>
      ) : null}

      {h && sahipRolu && pencere === "parola" ? (() => {
        const ph = parolaDenetle(f.p ?? "");
        return (
          <Pencere baslik="Posta parolasını değiştir" altBaslik={`${h.adres} · yeni parola bir kez gösterilir.`} kapat={kapat}
            birincil={{ metin: "Parolayı değiştir", mesgul, kapali: !!ph, tikla: () => void (async () => {
              const s = await sifreli(f.p ?? ""); if (!s) return;
              await uygula({ tur: "sifre", adres: h.adres, sifre: s }, "Posta parolası değişti", f.p);
            })() }} ikincil={{ metin: "Vazgeç", tikla: kapat }}>
            <Alan etiket="Yeni parola" hataM={f.p ? ph : null} ipucu="En az 8 karakter; büyük ve küçük harf, rakam ve simge.">
              <input value={f.p ?? ""} onChange={(e) => setF({ ...f, p: e.target.value })} className="kb-girdi" style={girdi} autoComplete="new-password" />
            </Alan>
            {hataM ? <Uyari ton="kotu">{hataM}</Uyari> : null}
          </Pencere>
        );
      })() : null}

      {h && pencere === "adres" ? (() => {
        const y = (f.y ?? "").trim().toLowerCase().replace(/@.*$/, "");
        const yh = yerelAdDenetle(y) ?? (`${y}@${alan}` === h.adres ? "Bu zaten kutunun adresi" : null);
        return (
          <Pencere baslik="Adresi değiştir" kapat={kapat}
            birincil={{ metin: "Adresi değiştir", mesgul, kapali: !!yh, tikla: () => void uygula({ tur: "ad_degistir", adres: h.adres, yerel: y, eskiyi_tut: f.eski === "1" }, "Adres değişti") }}
            ikincil={{ metin: "Vazgeç", tikla: kapat }}>
            <Alan etiket={`Yeni adres · @${alan} öncesi`} hataM={yh}>
              <input value={f.y ?? ""} onChange={(e) => setF({ ...f, y: e.target.value })} className="kb-girdi" style={girdi} autoComplete="off" />
            </Alan>
            <label style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14 }}>
              <input type="checkbox" checked={f.eski === "1"} onChange={(e) => setF({ ...f, eski: e.target.checked ? "1" : "0" })} style={{ width: 18, height: 18, accentColor: R.koyu }} />
              Eski adres takma ad olarak kalsın (gelen posta kaybolmaz)
            </label>
            {hataM ? <Uyari ton="kotu">{hataM}</Uyari> : null}
          </Pencere>
        );
      })() : null}

      {h && pencere === "ad" ? (
        <Pencere baslik="Görünen ad" kapat={kapat}
          birincil={{ metin: "Kaydet", mesgul, kapali: !(f.ad ?? "").trim() || (f.ad ?? "").trim().length > 120,
            tikla: () => void uygula({ tur: "gorunen_ad", adres: h.adres, ad: (f.ad ?? "").trim() }, "Görünen ad değişti") }} ikincil={{ metin: "Vazgeç", tikla: kapat }}>
          <Alan etiket="Görünen ad"><input value={f.ad ?? ""} onChange={(e) => setF({ ...f, ad: e.target.value })} maxLength={120} className="kb-girdi" style={girdi} /></Alan>
          {hataM ? <Uyari ton="kotu">{hataM}</Uyari> : null}
        </Pencere>
      ) : null}

      {h && pencere === "kota" ? (
        <Pencere baslik="Kutu kotası" altBaslik="MB · 0 sınırsız"
          kapat={kapat} ikincil={{ metin: "Vazgeç", tikla: kapat }}
          birincil={{ metin: "Kaydet", mesgul, kapali: !/^\d{1,7}$/.test((f.mb ?? "").trim()) || Number(f.mb) > 1048576,
            tikla: () => void uygula({ tur: "kota", adres: h.adres, mb: Number((f.mb ?? "0").trim()) }, "Kota değişti") }}>
          <Alan etiket="Kota (MB)"><input inputMode="numeric" value={f.mb ?? ""} onChange={(e) => setF({ ...f, mb: e.target.value })} className="kb-girdi" style={girdi} /></Alan>
          {hataM ? <Uyari ton="kotu">{hataM}</Uyari> : null}
        </Pencere>
      ) : null}

      {h && pencere === "dondur" ? (
        <Pencere baslik="Hesabı dondur" kapat={kapat}
          birincil={{ metin: "Dondur", mesgul, tehlike: true, tikla: () => void uygula({ tur: "dondur", adres: h.adres, kip: f.kip === "tam" ? "tam" : "giris" }, "Hesap donduruldu") }}
          ikincil={{ metin: "Vazgeç", tikla: kapat }}>
          {[["giris", "Giriş ve gönderim kapansın", "Gelen posta kutuda birikir."], ["tam", "Tamamen dondur", "Posta da alınmaz (gönderene geri döner)."]].map(([kod, ad, alt]) => (
            <label key={kod} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 14px", borderRadius: 16, border: `2px solid ${f.kip === kod ? R.koyu : R.cizgi}`, cursor: "pointer" }}>
              <input type="radio" name="dondur" checked={f.kip === kod} onChange={() => setF({ ...f, kip: kod as string })} style={{ width: 18, height: 18, accentColor: R.koyu, marginTop: 2 }} />
              <span style={{ display: "flex", flexDirection: "column", gap: 2 }}><strong style={{ fontSize: 15 }}>{ad}</strong><span style={{ fontSize: 13, color: R.soluk }}>{alt}</span></span>
            </label>
          ))}
          {hataM ? <Uyari ton="kotu">{hataM}</Uyari> : null}
        </Pencere>
      ) : null}

      {h && pencere === "sil" ? (
        <KutuSilPenceresi adres={h.adres} ortak={false} kapat={() => setPencere(null)}
          sil={async () => {
            /* 68: sonuç pencerenin ikinci adımında (bildirim yok) */
            try {
              const r = await komut(sbAl(api), { tur: "sil", adres: h.adres, onay: h.adres });
              if (!r.bekliyor && !r.ok) return { durum: "hata", ileti: r.ileti };
              await yukle(); await b.yenile();
              return { durum: r.bekliyor ? "sirada" : "silindi" };
            } catch (e) {
              return { durum: "hata", ileti: hata(e) };
            }
          }} />
      ) : null}

      {/* 61: kişinin bağlı olduğu başka kutular (tam / yalnız okuma) */}
      {hazir ? (
        <section style={kart} aria-label="Bağlı olduğu kutular">
          <KisiErisimleri api={api as unknown as ErisimApi} kisiId={k.id} kisiAd={k.ad}
            kutular={d.hesaplar.filter((x) => x.kaynak === "stalwart" && x.adres !== h?.adres && x.kullanici?.id !== k.id)
              .map((x) => ({ adres: x.adres, gorunenAd: x.gorunenAd, kilitli: false }))} />
        </section>
      ) : null}
    </div>
  );
}
