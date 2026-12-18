"use client";
/**
 * İlk kurulum sihirbazı — prototipin SiteSetup tasarımı (SiteSetup.dc.html), tipli ve gerçek (30v).
 *
 * Görünüm prototipten: üstte rozet, kayan adım çubuğu ve "Sonra tamamla"; ortada büyük Wise başlık;
 * Site adımı iki sütun (ad, alan adı, slogan | logo, favicon, vurgu rengi); bağlantı adımlarında solda
 * alanlar, sağda sağlayıcı kartı (logo, anahtarın yeri, canlı denetim adımları, sına düğmesi); Ekip davet
 * listesi; Hazır özet listesi; altta Geri ve ana düğme. Hareketler, hareket azaltma tercihinde durur.
 *
 * Adımlar (kullanıcının istediği sıra, 34): Depolama (Cloudflare R2 — İLK ve ZORUNLU) → Site → E-posta (kendi
 * posta sunucusu, Stalwart) → Yapay zekâ → Bildirim → Ekip → Web sitesi → Hazır. 31: alttaki Devam adımın işini
 * yapar (girilen bilgiyi kaydeder, bot sınar, olursa geçer; olmazsa adımda kalır, neden kartta yazar). Karttaki
 * "Bağlantıyı sına" yalnız denemek içindir. İsteğe bağlı adımda hiçbir şey girilmemişse alttaki düğme "Sonra
 * bağlarım" der; Depolama atlanamaz (Devam boş alanları gösterir) ve o bağlanana dek sihirbaz kapanmaz — üstte
 * "Sonra tamamla" yerine "Çıkış yap" durur. Sihirbaz yarıda kalsa da yapılan kalır, yeniden açılınca kaldığı yerden.
 * Logo depolama ister: depolama bağlı değilken seçilen görsel bekler, Depolama adımı çalışınca yüklenir.
 * Kategoriler ve iller kurulumda hazır gelir: adımı yok.
 *
 * Uçlar: admin_sihirbaz · kb_genel_yapilandirma · admin_saglayici_liste · site_settings (vurgu) ·
 * admin_update_settings · admin_alan_adlari · admin_saglayici_kaydet(_tam) + sına · /api/depo/cors ·
 * /api/yukleme · admin_posta_komut · admin_roller ·
 * admin_davetler · admin_davet_olustur · admin_davet_iptal · admin_web_kodu_uret · admin_web_istemcileri ·
 * admin_sihirbaz_isaretle
 *
 * ┌─ SIRLAR TARAYICIDA ŞİFRELENİR ⚠️ ─────────────────────────────────┐
 * │ Parola ve anahtarlar kaydetTam ile kasanın açık anahtarına        │
 * │ şifrelenir; düz metin ne panel sunucusuna ne veritabanına gider.  │
 * │ Kaydedilince alanlar boşaltılır; yalnız maskeli ipucu görünür.    │
 * └──────────────────────────────────────────────────────────────────┘
 */
import React from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

import { apiOku, type PanelApi } from "@/components/admin/bildirim/ortak";
import { kaydetTam, sina } from "@/components/admin/saglayici/islemler";
import type { KasaDurumu, SaglayiciListe, SaglayiciSatiri, SinamaKaydi } from "@/components/admin/saglayici/tipler";
import { OB_BICEM, OnboardingSayfasi } from "@/components/admin/ortak/OnboardingSayfasi";
import { corsBirlestir, onerilenKaynaklar } from "@/lib/depo-cors";
import { davetlerOku, rollerOku, type RolTanimi } from "@/lib/ekip";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { izinVar } from "@/lib/yetki";
import { hataAcikla } from "@/lib/saglayici/hata-katalogu";
import { TUR_MANIFESTLERI } from "@/lib/saglayici/turler.gen";
import { r2Yukle } from "@/lib/upload";
import { sirAlanAdi } from "@/lib/kasa";
import { komut } from "@/lib/posta-istemci";
import {
  ADIMLAR, adimSirasi, atlanamaz, alanAdiDuzelt, siteHatalari, epostaHatalari, stalwartAyari, postaAlaniOner, alanOnerileri, sunucuDuzelt, depoHatalari, depoAyari, depoBolgesi, genelAdresDuzelt, r2HesapCoz,
  gelistirmeAdresi,
  yzHatalari, modelOnerileri, vapidCiftiUret, vapidKonusu, davetHatasi, webIstemcileriOku, webKoduOku, yeniBaglanan,
  gorselHatasi, VURGU_RENKLERI, YZ_TIPLERI,
  type AdimKodu, type AdimSonucu, type DepoFormu, type EpostaFormu, type Hatalar, type SiteFormu, type WebIstemcisi, type YzTipi,
} from "@/lib/kurulum-sihirbazi";

/* ── prototip biçemi ─────────────────────────────────────────────── */

const R = {
  koyu: "#163300", acik: "#9FE870", gri: "#454745", soluk: "#6A6C6A", zemin: "#F6F7F4", cizgi: "#C9CCC5", kirmizi: "#CB272F",
  yazi: "#0E0F0C", ayrac: "#F0F1EE", kenar: "#E8EAE5", nane: "#E2F6D5", kul: "#EDF0EA",
};

/* SiteSetup.dc.html'in hareketleri + odak/üstüne gelme; dar ekranda başlık ve boşluklar küçülür.
   ⚠ Kabuğun dar ekran kuralı [role="dialog"]'a köşe ve yükseklik sınırı verir; tam ekran akışta geçersiz. */
/* 33: sayfa biçemi ve adım çubuğu ortak onboarding kabuğunda (ortak/OnboardingSayfasi.tsx) */

const GIRIS: React.CSSProperties = { animation: "ssIn .35s ease" };
const IKI_SUTUN: React.CSSProperties = {
  display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))", gap: 24, alignItems: "start", ...GIRIS,
};
const ORTA = (en: number): React.CSSProperties => ({ maxWidth: en, width: "100%", margin: "0 auto", display: "flex", flexDirection: "column", gap: 14, ...GIRIS });

const girdi = (hata?: string, buyuk = false): React.CSSProperties => ({
  width: "100%", minWidth: 0, height: buyuk ? 56 : 52, padding: "0 16px", borderRadius: 10, border: `1px solid ${hata ? R.kirmizi : R.cizgi}`,
  background: "#fff", fontSize: buyuk ? 16 : 15, color: R.yazi, outline: "none", fontFamily: "inherit",
});

function Alan({ etiket, hata, aralik = 8, children }: { etiket: string; hata?: string; aralik?: number; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: aralik, minWidth: 0 }}>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{etiket}</span>
      {children}
      {hata ? <span style={{ fontSize: 13, color: R.kirmizi }}>{hata}</span> : null}
    </label>
  );
}

/** Önekli ya da sonekli alan (prototip: "https://" kutusu) */
function Ekli({ on, son, hata, buyuk, ...p }: { on?: string; son?: string; hata?: string; buyuk?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  const kutu: React.CSSProperties = { padding: "0 12px", height: "100%", display: "grid", placeItems: "center", background: R.kul, color: R.gri, fontSize: 14, whiteSpace: "nowrap", flex: "none" };
  return (
    <div className="kss-ekli" style={{ display: "flex", alignItems: "center", height: buyuk ? 56 : 52, borderRadius: 10, border: `1px solid ${hata ? R.kirmizi : R.cizgi}`, overflow: "hidden", background: "#fff" }}>
      {on ? <span style={kutu}>{on}</span> : null}
      <input {...p} style={{ flex: 1, minWidth: 0, height: "100%", padding: "0 12px", border: "none", outline: "none", fontSize: buyuk ? 16 : 15, background: "transparent", color: R.yazi, fontFamily: "inherit" }} />
      {son ? <span style={{ ...kutu, maxWidth: "55%", overflow: "hidden", textOverflow: "ellipsis", display: "block", lineHeight: `${buyuk ? 54 : 50}px` }}>{son}</span> : null}
    </div>
  );
}

const ONAY = (boy: number) => (
  <svg width={boy} height={boy} viewBox="0 0 24 24" fill="none" stroke={R.koyu} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "ssPop .3s ease" }} aria-hidden>
    <path d="M5 12.5l4.5 4.5L19 7" />
  </svg>
);
const DONEN = (boy: number) => (
  <span aria-hidden style={{ width: boy, height: boy, borderRadius: 999, border: `2px solid ${R.cizgi}`, borderTopColor: R.koyu, animation: "ssSpin .7s linear infinite" }} />
);

type KontrolDurumu = "bekliyor" | "suruyor" | "tamam" | "hata" | "uyari";
interface Kontrol { etiket: string; durum: KontrolDurumu }

/** Canlı denetim adımları (prototip: cfChecks) */
function Kontroller({ l }: { l: readonly Kontrol[] }) {
  if (!l.length) return null;
  return (
    <div aria-live="polite" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {l.map((k, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, opacity: k.durum === "bekliyor" ? 0.45 : 1, transition: "opacity .3s" }}>
          <span style={{ width: 24, height: 24, borderRadius: 999, flex: "none", display: "grid", placeItems: "center",
            background: k.durum === "tamam" ? R.acik : k.durum === "hata" ? "#FBE6E7" : k.durum === "uyari" ? "#FFEBC2" : R.kul }}>
            {k.durum === "tamam" ? ONAY(12) : k.durum === "suruyor" ? DONEN(12)
              : k.durum === "hata" || k.durum === "uyari" ? <span aria-hidden style={{ color: k.durum === "hata" ? R.kirmizi : "#6B4500", fontWeight: 800, fontSize: 13 }}>!</span> : null}
          </span>
          <span style={{ fontSize: 14, fontWeight: 600, overflowWrap: "anywhere" }}>{k.etiket}</span>
        </div>
      ))}
    </div>
  );
}

/** İlerleme sırasından denetim listesi: -1 başlamadı; i sürüyor; hata hangi adımda kaldıysa */
const kontroller = (etiketler: readonly string[], ilerleme: number, hataAdimi: number): Kontrol[] =>
  ilerleme < 0 && hataAdimi < 0 ? [] : etiketler.map((etiket, i) => ({
    etiket, durum: hataAdimi === i ? "hata" : ilerleme > i ? "tamam" : ilerleme === i && hataAdimi < 0 ? "suruyor" : "bekliyor",
  }));

interface Ariza { kod: string | null; metin: string; ne?: string; yapilacak?: string }

function ArizaKutusu({ a }: { a: Ariza | null }) {
  if (!a) return null;
  const H = hataAcikla(a.kod, a.metin);
  const baslik = a.ne ?? H.ne;
  /* 41: asıl sebep (botun/sunucunun iletisi) kutuda görünür; yalnız kod Ayrıntı'da */
  const sebep = a.metin.trim() && a.metin.trim() !== baslik ? a.metin.trim() : "";
  return (
    <div role="alert" style={{ display: "flex", flexDirection: "column", gap: 4, padding: "14px 16px", borderRadius: 16, background: "#FBE6E7", color: "#5E1014" }}>
      <strong style={{ fontSize: 15 }}>{baslik}</strong>
      {sebep ? <span style={{ fontSize: 14, lineHeight: 1.45, overflowWrap: "anywhere" }}>{sebep}</span> : null}
      <span style={{ fontSize: 14, lineHeight: 1.45 }}>{a.yapilacak ?? H.yapilacak}</span>
      <details style={{ fontSize: 13 }}>
        <summary style={{ cursor: "pointer", fontWeight: 600, width: "fit-content" }}>Ayrıntı</summary>
        <span style={{ display: "block", paddingTop: 6, lineHeight: 1.45, overflowWrap: "anywhere" }}>{H.neden} ({H.kod})</span>
      </details>
    </div>
  );
}

/** Sağlayıcı kartı (prototip: Cloudflare R2 kutusu): logo, anahtarın yeri, denetimler, sına düğmesi (31: ikincil; kaydetmek alttaki Devam'ın işi) */
function Kart({ logo, ad, metin, l, dugme, children }: {
  logo: string; ad: string; metin?: React.ReactNode; l: readonly Kontrol[];
  dugme?: { etiket: string; tamam: boolean; mesgul: boolean; kapali?: boolean; tikla: () => void };
  children?: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 20, borderRadius: 24, background: R.zemin, minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 36, height: 36, borderRadius: 10, background: "#fff", display: "grid", placeItems: "center", overflow: "hidden", flex: "none" }}>
          <img src={logo} alt="" style={{ width: "78%", height: "78%", objectFit: "contain" }} />
        </span>
        <span style={{ fontSize: 15, fontWeight: 700 }}>{ad}</span>
      </div>
      {metin ? <span style={{ fontSize: 14, lineHeight: 1.5, color: R.gri, overflowWrap: "anywhere" }}>{metin}</span> : null}
      <Kontroller l={l} />
      {children}
      {dugme ? (
        <button type="button" onClick={dugme.tikla} disabled={dugme.mesgul || dugme.kapali}
          style={{ height: 44, borderRadius: 999, border: `1px solid ${dugme.tamam ? "transparent" : R.cizgi}`, cursor: dugme.mesgul || dugme.kapali ? "default" : "pointer", fontSize: 15, fontWeight: 600,
            background: dugme.tamam ? R.nane : "#fff", color: R.koyu, opacity: dugme.kapali ? 0.5 : 1, transition: "background-color .25s ease" }}>
          {dugme.etiket}
        </button>
      ) : null}
    </div>
  );
}

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const ariza = (e: unknown): Ariza => {
  const m = hata(e);
  return { kod: /kasa anahtarı/i.test(m) ? "KASA_HAZIR_DEGIL" : null, metin: m };
};
const sinamaArizasi = (k: SinamaKaydi): Ariza | null => (k.sonuc?.ok ? null : { kod: k.sonuc?.kod ?? null, metin: k.sonuc?.ileti ?? "Sınama başarısız" });
const kopyala = (api: PanelApi, metin: string, ileti: string) =>
  void navigator.clipboard?.writeText(metin).then(() => api.toast("success", ileti), () => undefined);

/** 35: kova bu adreslerin hepsine gerçekten izin veriyor mu (ön istek; anahtar yetkisi gerekmez). Liste bota kaydedilir. */
async function corsIzinliMi(kaynaklar: string[]): Promise<boolean> {
  if (!kaynaklar.length) return false;
  try {
    const r = await fetch("/api/depo/cors/sina", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kaynaklar, kaydet: true }),
    });
    const j = (await r.json().catch(() => null)) as { ok?: boolean; sonuclar?: Array<{ izinli: boolean }> } | null;
    return !!(r.ok && j?.ok && j.sonuclar?.length && j.sonuclar.every((x) => x.izinli));
  } catch {
    return false;
  }
}

/**
 * 34: kovanın yükleme izni (CORS). Kural kovaya bütün olarak yazılıyor; mevcut izinli adresler okunup korunur
 * (corsBirlestir), önerilenler eklenir. Okunamazsa yalnız önerilenler yazılır. ok değilse neden (sır yok).
 */
async function corsYazBirlestir(kaynaklar: string[]): Promise<{ ok: boolean; neden: string | null }> {
  let liste = kaynaklar;
  try {
    const o = await fetch("/api/depo/cors", { cache: "no-store" });
    const j = (await o.json().catch(() => null)) as { ok?: boolean; kaynaklar?: unknown[] } | null;
    if (o.ok && j?.ok) liste = corsBirlestir(kaynaklar, j.kaynaklar);
  } catch {
    /* okunamadı: yalnız önerilenler */
  }
  try {
    const r = await fetch("/api/depo/cors", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kaynaklar: liste }) });
    const j = (await r.json().catch(() => null)) as { ok?: boolean; ipucu?: string; error?: string } | null;
    if (r.ok && j?.ok) return { ok: true, neden: null };
    return { ok: false, neden: j?.ipucu ?? j?.error ?? `HTTP ${r.status}` };
  } catch (e) {
    return { ok: false, neden: hata(e) };
  }
}

/* ── ortak veri ──────────────────────────────────────────────────── */

interface Baglam {
  sb: SupabaseClient;
  api: PanelApi;
  liste: SaglayiciListe | null;
  kasa: KasaDurumu | null;
  /** eposta: sitenin iletişim adresi (Ayarlar'dan; VAPID konusu) */
  site: { ad: string; slogan: string; eposta: string; alan: string };
  yenileListe: () => Promise<SaglayiciListe | null>;
}

const satirBul = (l: SaglayiciListe | null, f: (s: SaglayiciSatiri) => boolean) => (l?.saglayicilar ?? []).find(f) ?? null;
/** 30x: gönderen sihirbazda seçilmez (Ayarlar › E-posta › Gönderen adresi); seçilmeden sistem postaları kuyrukta bekler */
const gonderenSecili = (l: SaglayiciListe | null) => { const g = satirBul(l, (x) => x.id === "stalwart")?.ayar.gonderen; return typeof g === "string" && g.trim() !== ""; };
const satirCalisiyor = (s: SaglayiciSatiri | null) => !!s && s.etkin && (s.son_sinama?.sonuc?.ok === true || (!!s.son_basari_at && s.ardisik_hata === 0));
const sirVar = (s: SaglayiciSatiri | null, alan: string) => !!s?.sirlar.some((x) => x.alan === alan);
const sirIpucu = (tip: string, sir: string) => TUR_MANIFESTLERI.find((m) => m.tip === tip)?.sirlar.find((s) => s.ad === sir)?.ipucu;

interface AdimProps { b: Baglam; bitti: (s: AdimSonucu) => void; sonuc: AdimSonucu | undefined }

/**
 * 31: adımın alttaki Devam'a bildirdiği iş. dolu: kullanıcı bir şey girdi (Devam onu kaydedip sınar);
 * calistir: kaydet + sına; olursa true (sihirbaz geçer), olmazsa false (adımda kalınır, neden adımda yazar).
 */
interface AdimKaydi { dolu: boolean; mesgul: boolean; calistir: () => Promise<boolean> }
const AdimKaydiYaz = React.createContext<((k: AdimKaydi | null) => void) | null>(null);
function useAdimKaydi(dolu: boolean, mesgul: boolean, calistir: () => Promise<boolean>) {
  const yaz = React.useContext(AdimKaydiYaz);
  const fn = React.useRef(calistir);
  fn.current = calistir;
  React.useEffect(() => { yaz?.({ dolu, mesgul, calistir: () => fn.current() }); }, [yaz, dolu, mesgul]);
  React.useEffect(() => () => yaz?.(null), [yaz]);
}

/** Bölüm seçici (yuvarlak hap; prototip segment) */
function Segment<T extends string>({ etiket, deger, secenekler, degis }: { etiket: string; deger: T; secenekler: ReadonlyArray<readonly [T, string]>; degis: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={etiket} style={{ display: "flex", flexWrap: "wrap", gap: 4, padding: 4, borderRadius: 26, background: R.kul, alignSelf: "flex-start", maxWidth: "100%" }}>
      {secenekler.map(([k, ad]) => (
        <button key={k} type="button" role="radio" aria-checked={deger === k} onClick={() => degis(k)}
          style={{ height: 40, padding: "0 16px", borderRadius: 999, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600, whiteSpace: "nowrap",
            background: deger === k ? "#fff" : "transparent", color: R.koyu, boxShadow: deger === k ? "0 1px 2px rgba(14,15,12,.08)" : "none", transition: "background-color .2s" }}>{ad}</button>
      ))}
    </div>
  );
}

/* ── Site: ad, alan adı, slogan | logo, favicon, vurgu rengi ──────── */

type GorselAlani = "logo" | "favicon";
interface Gorsel { onizleme: string; key: string | null; dosya: File | null; durum: "bekliyor" | "yukleniyor" | "tamam" | "hata" }
const GORSEL_AYARI: Record<GorselAlani, string> = { logo: "logo_light_key", favicon: "favicon_key" };

function SiteAdimi({ f, setF, h, gorsel, gorselSec, vurgu, setVurgu }: {
  f: SiteFormu; setF: (f: SiteFormu) => void; h: Hatalar<SiteFormu>;
  gorsel: Record<GorselAlani, Gorsel | null>; gorselSec: (alan: GorselAlani, d: File) => void;
  vurgu: string; setVurgu: (c: string) => void;
}) {
  const kutu = (alan: GorselAlani, ad: string) => {
    const g = gorsel[alan];
    const alt = !g ? null : g.durum === "bekliyor" ? "Depolama bağlanınca yüklenir" : g.durum === "yukleniyor" ? "Yükleniyor…" : g.durum === "hata" ? "Yüklenemedi · yeniden seç" : null;
    return (
      <div key={alan} style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
        <span style={{ fontSize: 14, fontWeight: 600, whiteSpace: "nowrap" }}>{ad}</span>
        <label className="kss-yukle" style={{ height: 120, borderRadius: 16, border: `1.5px dashed ${g?.durum === "hata" ? R.kirmizi : R.cizgi}`, background: R.zemin,
          display: "grid", placeItems: "center", overflow: "hidden", cursor: g?.durum === "yukleniyor" ? "progress" : "pointer", transition: "border-color .15s" }}>
          {g ? <img src={g.onizleme} alt="" style={{ maxWidth: "72%", maxHeight: "64%", objectFit: "contain", opacity: g.durum === "tamam" ? 1 : 0.6, transition: "opacity .3s" }} />
            : (
              <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, color: R.gri, fontSize: 13, fontWeight: 600 }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>
                Yükle
              </span>
            )}
          <input type="file" accept="image/*" aria-label={`${ad} yükle`} disabled={g?.durum === "yukleniyor"} style={{ display: "none" }}
            onChange={(e) => { const d = e.target.files?.[0]; e.target.value = ""; if (d) gorselSec(alan, d); }} />
        </label>
        {alt ? <span style={{ fontSize: 12, lineHeight: 1.35, color: g?.durum === "hata" ? R.kirmizi : R.soluk }}>{alt}</span> : null}
      </div>
    );
  };
  return (
    <div style={IKI_SUTUN}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Alan etiket="Site adı" hata={h.ad}>
          <input className="kss-girdi" style={{ ...girdi(h.ad, true), fontSize: 17 }} value={f.ad} maxLength={80} autoFocus placeholder="Sitenin adı"
            onChange={(e) => setF({ ...f, ad: e.target.value })} />
        </Alan>
        <Alan etiket="Alan adı" hata={h.alan}>
          <Ekli on="https://" buyuk hata={h.alan} value={f.alan} placeholder="alanadiniz.com" inputMode="url" autoComplete="off" spellCheck={false}
            onChange={(e) => setF({ ...f, alan: e.target.value.replace(/^\s*https?:\/\//i, "") })} />
        </Alan>
        <Alan etiket="Slogan" hata={h.slogan}>
          <input className="kss-girdi" style={girdi(h.slogan, true)} value={f.slogan} maxLength={160} placeholder="Sitenin kısa sloganı"
            onChange={(e) => setF({ ...f, slogan: e.target.value })} />
        </Alan>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: 12 }}>{kutu("logo", "Logo")}{kutu("favicon", "Favicon")}</div>
        <div role="radiogroup" aria-label="Vurgu rengi" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>Vurgu rengi</span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {/* 41: öntanımlı renksiz (siyah/beyaz); renk sonradan Ayarlar › Marka › Renkler'den de seçilir */}
            <button type="button" role="radio" aria-checked={vurgu === ""} onClick={() => setVurgu("")}
              style={{ height: 38, padding: "0 14px", borderRadius: 999, border: `1px solid ${vurgu === "" ? R.yazi : "#C9CCC5"}`,
                background: vurgu === "" ? R.yazi : "#fff", color: vurgu === "" ? "#fff" : R.yazi, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              Renksiz
            </button>
            {VURGU_RENKLERI.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={vurgu === c} aria-label={c} onClick={() => setVurgu(c)}
                style={{ width: 38, height: 38, borderRadius: 999, border: `3px solid ${vurgu === c ? R.yazi : "transparent"}`, background: c, cursor: "pointer",
                  boxShadow: "inset 0 0 0 3px #fff", transition: "border-color .15s" }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── E-posta: kendi posta sunucumuz (Stalwart) — 30x: yalnız bağlantı ─
   Gönderen seçimi burada yok (Ayarlar › E-posta › Gönderen adresi): bu adım sunucuya bağlanır, anahtarı sınar ve
   hesapları eşitler. */

function EpostaAdimi({ b, bitti, sonuc }: AdimProps) {
  const st = satirBul(b.liste, (s) => s.id === "stalwart");
  const kayitliSunucu = typeof st?.ayar.adres === "string" ? st.ayar.adres : "";
  /* 41: posta alan adı ayrı alan — eskiden sitenin web adresi yazılıyordu: site geçici bir adresteyse
     (ör. sslip.io) ya da www ile açılıyorsa sunucuda öyle bir alan olmadığından bağlantı hep düşüyordu */
  const kayitliAlan = postaAlaniOner(st?.ayar.alan_adi, "");
  const [f, setF] = React.useState<EpostaFormu>({ sunucu: kayitliSunucu, anahtar: "", alan: postaAlaniOner(st?.ayar.alan_adi, b.site.alan) });
  const [h, setH] = React.useState<Hatalar<EpostaFormu>>({});
  const [ilerleme, setIlerleme] = React.useState(sonuc === "tamam" && satirCalisiyor(st) ? 2 : -1);
  const [hataAdimi, setHataAdimi] = React.useState(-1);
  const [ar, setAr] = React.useState<Ariza | null>(null);
  const [alanOneri, setAlanOneri] = React.useState<string[]>([]);
  const [is, setIs] = React.useState(false);
  const alan = alanAdiDuzelt(b.site.alan);

  const baglan = async (secilenAlan?: string): Promise<boolean> => {
    const ff: EpostaFormu = secilenAlan ? { ...f, alan: secilenAlan } : f;
    const yeniSunucu = sunucuDuzelt(ff.sunucu);
    const adDegisti = !!kayitliSunucu && !!yeniSunucu && sirAlanAdi("stalwart", { adres: yeniSunucu }) !== sirAlanAdi("stalwart", { adres: kayitliSunucu });
    const hh = epostaHatalari(ff, { anahtar: sirVar(st, "api_anahtari"), adDegisti });
    setH(hh);
    if (Object.keys(hh).length) return false;
    let asama = 0;
    const dur = (a: Ariza) => { setHataAdimi(asama); setAr(a); };
    setIs(true); setAr(null); setHataAdimi(-1); setIlerleme(0); setAlanOneri([]);
    const sir = ff.anahtar.trim();
    /* sır sunucu adresine bağlı (alan adına değil): alan değişince anahtar yeniden istenmez */
    const kaydetSina = async (form: EpostaFormu, sirli: boolean): Promise<SinamaKaydi> => {
      await kaydetTam(b.sb, b.kasa, { id: "stalwart", tur: "altyapi", tip: "stalwart", ad: st?.ad ?? "Stalwart (posta sunucusu)", etkin: true,
        ayar: stalwartAyari(form, st?.ayar ?? {}) }, sirli && sir ? { api_anahtari: sir } : {});
      return sina(b.sb, "stalwart");
    };
    try {
      let k = await kaydetSina(ff, true);
      setF((x) => ({ ...x, anahtar: "", alan: alanAdiDuzelt(ff.alan).replace(/^@/, "") }));
      let secenek = !k.sonuc?.ok && k.sonuc?.kod === "ALAN_ADI_DOGRULANMADI" ? alanOnerileri(k.sonuc) : [];
      /* sunucuda tek alan adı varsa o seçilip yeniden sınanır */
      if (secenek.length === 1) {
        const tek = secenek[0];
        setF((x) => ({ ...x, alan: tek }));
        k = await kaydetSina({ ...ff, alan: tek }, false);
        secenek = !k.sonuc?.ok && k.sonuc?.kod === "ALAN_ADI_DOGRULANMADI" ? alanOnerileri(k.sonuc).filter((x) => x !== tek) : [];
      }
      await b.yenileListe();
      const a0 = sinamaArizasi(k);
      if (a0) {
        setAlanOneri(secenek);
        dur(secenek.length ? { ...a0, ne: "Bu alan adı posta sunucusunda yok.", yapilacak: "Posta sunucusundaki alan adlarından birini seçin." } : a0);
        return false;
      }
      asama = 1; setIlerleme(1);
      const e = await komut(b.sb, { tur: "liste" }, 60_000);
      if (!e.ok) { dur({ kod: null, metin: e.ileti }); return false; }
      await b.yenileListe();
      setIlerleme(2);
      bitti("tamam");
      return true;
    } catch (x) {
      dur(ariza(x));
      return false;
    } finally {
      setIs(false);
    }
  };
  /* önerilen (doldurulmuş) alan adı tek başına "girildi" sayılmaz; kayıtlı bağlantıda alanı değiştirmek sayılır */
  const dolu = f.anahtar.trim() !== "" || sunucuDuzelt(f.sunucu) !== sunucuDuzelt(kayitliSunucu)
    || (!!st && alanAdiDuzelt(f.alan).replace(/^@/, "") !== kayitliAlan);
  useAdimKaydi(dolu, is, baglan);

  const l = kontroller(["Sunucuya bağlanıldı", "Hesaplar eşitlendi"], ilerleme, hataAdimi);
  return (
    <div style={IKI_SUTUN}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Alan etiket="Sunucu adresi" hata={h.sunucu} aralik={6}>
          <input className="kss-girdi" style={girdi(h.sunucu)} value={f.sunucu} inputMode="url" autoComplete="off" spellCheck={false}
            placeholder={`https://mail.${alan || "alanadiniz.com"}`} onChange={(e) => setF({ ...f, sunucu: e.target.value })} />
        </Alan>
        <Alan etiket="API anahtarı" hata={h.anahtar} aralik={6}>
          <input className="kss-girdi" style={girdi(h.anahtar)} value={f.anahtar} type="password" autoComplete="new-password" spellCheck={false}
            placeholder={sirVar(st, "api_anahtari") ? "Kayıtlı" : "API_…"} onChange={(e) => setF({ ...f, anahtar: e.target.value })} />
        </Alan>
        <Alan etiket="Posta alan adı" hata={h.alan} aralik={6}>
          <input className="kss-girdi" style={girdi(h.alan)} value={f.alan} autoComplete="off" spellCheck={false} inputMode="url"
            placeholder="alanadiniz.com" onChange={(e) => setF({ ...f, alan: e.target.value })} />
        </Alan>
        {alanOneri.length ? (
          <div role="group" aria-label="Posta sunucusundaki alan adları" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {alanOneri.map((a) => (
              <button key={a} type="button" disabled={is} style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", background: R.kul, color: R.koyu, fontSize: 13, fontWeight: 600, cursor: is ? "default" : "pointer" }}
                onClick={() => { setF((x) => ({ ...x, alan: a })); void baglan(a); }}>{a}</button>
            ))}
          </div>
        ) : null}
      </div>
      <Kart logo="/assets/logos/stalwart.png" ad="Stalwart" metin={sirIpucu("stalwart", "api_anahtari")} l={l}
        dugme={{ etiket: is ? "Sınanıyor…" : ilerleme >= 2 && hataAdimi < 0 ? "✓ Bağlandı" : "Bağlantıyı sına", tamam: ilerleme >= 2 && hataAdimi < 0 && !is, mesgul: is, tikla: () => void baglan() }}>
        <ArizaKutusu a={ar} />
      </Kart>
    </div>
  );
}

/* ── Depolama: Cloudflare R2 ─────────────────────────────────────── */

/*
 * 31: doğru bilgiyle bağlanamama sebepleri kapandı —
 *   • hesap ya da bölge değişince kayıtlı anahtarlar eski adrese bağlı kalıyordu (çözülemiyordu): artık yeniden istenir;
 *   • Avrupa Birliği bölgesindeki kova varsayılan adreste "bulunamadı" der: bölge seçilir; bot AB'de bulursa
 *     sihirbaz bölgeyi kendisi değiştirip anahtarları yeni adrese bağlayarak yeniden kaydeder;
 *   • Cloudflare'in verdiği S3 adresi Account ID alanına yapıştırılabilir (hesap, bölge ve kova çözülür);
 *   • yükleme izni (CORS) kova ayarıdır: "Object Read & Write" anahtarı kuramaz. Bağlantı başarılı sayılır,
 *     izin ayrı ve sarı bir son adım olarak gösterilir (kural kopyalanır, "Yeniden dene").
 */
function DepoAdimi({ b, bitti, sonuc }: AdimProps) {
  const r2 = satirBul(b.liste, (s) => s.id === "r2");
  const kayitli = r2?.ayar ?? {};
  const [f, setF] = React.useState<DepoFormu>({ hesap: String(kayitli.hesap ?? ""), erisim: "", gizli: "", kova: String(kayitli.kova ?? ""), genel: String(kayitli.genel_adres ?? ""), bolge: depoBolgesi(kayitli) });
  const [h, setH] = React.useState<Hatalar<DepoFormu>>({});
  const [ilerleme, setIlerleme] = React.useState(sonuc === "tamam" && satirCalisiyor(r2) ? 2 : -1);
  const [hataAdimi, setHataAdimi] = React.useState(-1);
  const [cors, setCors] = React.useState<"bilinmiyor" | "suruyor" | "tamam" | "hata">("bilinmiyor");
  const [corsNeden, setCorsNeden] = React.useState<string | null>(null);
  const [ar, setAr] = React.useState<Ariza | null>(null);
  const [is, setIs] = React.useState(false);
  /* bu oturumda girilen anahtarlar (AB bölgesine kendiliğinden geçişte yeniden kaydetmek için); başarıda silinir */
  const sirlar = React.useRef<{ erisim: string; gizli: string } | null>(null);
  const kaynaklar = onerilenKaynaklar(typeof window !== "undefined" ? window.location.origin : null, [b.site.alan]);
  const kural = JSON.stringify([{ AllowedOrigins: kaynaklar, AllowedMethods: ["PUT", "GET", "HEAD"], AllowedHeaders: ["*"], ExposeHeaders: ["ETag"], MaxAgeSeconds: 3600 }], null, 2);

  const corsKur = async (): Promise<boolean> => {
    setCors("suruyor");
    const s = await corsYazBirlestir(kaynaklar);
    /* 35: anahtar kuralı yazamadıysa kova yine de izin veriyor olabilir (kural Cloudflare'e elle yapıştırıldı):
       tarayıcının ön isteğiyle denetlenir; hepsi izinliyse adım tamam. Liste bota kaydedilir (nabız izler). */
    const izinli = await corsIzinliMi(kaynaklar);
    if (s.ok || izinli) { setCors("tamam"); setCorsNeden(null); return true; }
    setCors("hata");
    setCorsNeden(s.neden);
    return false;
  };

  const calis = async (ff: DepoFormu, abDene: boolean): Promise<boolean> => {
    const ayar = depoAyari(ff, kayitli);
    const adresDegisti = !!r2 && sirAlanAdi("r2", kayitli) !== sirAlanAdi("r2", ayar);
    const bellek = sirlar.current;
    const sir = { erisim: ff.erisim.trim() || bellek?.erisim || "", gizli: ff.gizli.trim() || bellek?.gizli || "" };
    const hh = depoHatalari({ ...ff, ...sir }, { erisim: sirVar(r2, "erisim_anahtari"), gizli: sirVar(r2, "gizli_anahtar"), adresDegisti });
    setH(hh);
    if (Object.keys(hh).length) return false;
    let asama = 0;
    setIs(true); setAr(null); setHataAdimi(-1); setCors("bilinmiyor"); setCorsNeden(null); setIlerleme(0);
    try {
      await kaydetTam(b.sb, b.kasa, { id: "r2", tur: "altyapi", tip: "r2", ad: r2?.ad ?? "Cloudflare R2", etkin: true, ayar },
        { erisim_anahtari: sir.erisim, gizli_anahtar: sir.gizli });
      if (sir.erisim && sir.gizli) sirlar.current = sir;
      setF((x) => ({ ...x, hesap: String(ayar.hesap ?? ""), genel: String(ayar.genel_adres ?? ""), bolge: depoBolgesi(ayar), erisim: "", gizli: "" }));
      asama = 1; setIlerleme(1);
      const k = await sina(b.sb, "r2");
      await b.yenileListe();
      const oneri = (k.sonuc?.ayrinti as { oneri_bolge?: unknown } | null | undefined)?.oneri_bolge;
      if (!k.sonuc?.ok && oneri === "eu" && abDene && depoBolgesi(ayar) !== "eu" && sirlar.current) {
        setIs(false);
        return await calis({ ...ff, bolge: "eu", erisim: "", gizli: "" }, false);
      }
      const a = sinamaArizasi(k);
      if (a) { setHataAdimi(1); setAr(a); return false; }
      sirlar.current = null;
      setIlerleme(2);
      bitti("tamam");
      setIs(false);
      /* bağlantı tamam; yükleme izni kurulamadıysa Devam bir kez durur ve sarı kutuyu gösterir (ikinci Devam geçer) */
      return await corsKur();
    } catch (x) {
      setHataAdimi(asama); setAr(ariza(x));
      return false;
    } finally {
      setIs(false);
    }
  };
  const baglan = () => calis(f, true);

  const hesapDegis = (v: string) => {
    const c = r2HesapCoz(v);
    /* S3 adresi yapıştırıldı: kimlik, bölge ve (varsa) kova ondan */
    if (c && v.trim().toLowerCase() !== c.hesap) setF((x) => ({ ...x, hesap: c.hesap, bolge: c.bolge, kova: x.kova || c.kova }));
    else setF((x) => ({ ...x, hesap: v }));
  };
  const hesapNorm = r2HesapCoz(f.hesap)?.hesap ?? f.hesap.trim().toLowerCase();
  const dolu = !!(f.erisim.trim() || f.gizli.trim()) || hesapNorm !== String(kayitli.hesap ?? "") || f.kova.trim() !== String(kayitli.kova ?? "")
    || genelAdresDuzelt(f.genel) !== String(kayitli.genel_adres ?? "") || f.bolge !== depoBolgesi(kayitli);
  useAdimKaydi(dolu, is, baglan);

  const l: Kontrol[] = [
    ...kontroller(["Anahtarlar kaydedildi", "Kovaya yazıldı"], ilerleme, hataAdimi),
    ...(cors === "bilinmiyor" ? [] : [{ etiket: cors === "tamam" ? "Yükleme izni kuruldu" : cors === "hata" ? "Yükleme izni elle kurulacak" : "Yükleme izni kuruluyor",
      durum: (cors === "tamam" ? "tamam" : cors === "hata" ? "uyari" : "suruyor") as KontrolDurumu }]),
  ];
  const bagli = ilerleme >= 2 && hataAdimi < 0;
  const gizliAlan = (k: "erisim" | "gizli", etiket: string, kayitliMi: boolean) => (
    <Alan key={k} etiket={etiket} hata={h[k]} aralik={6}>
      <input className="kss-girdi" style={girdi(h[k])} value={f[k]} type="password" placeholder={kayitliMi ? "Kayıtlı" : k === "erisim" ? "32 karakter" : "64 karakter"}
        autoComplete="new-password" spellCheck={false} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
    </Alan>
  );
  return (
    <div style={IKI_SUTUN}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Alan etiket="Account ID" hata={h.hesap} aralik={6}>
          <input className="kss-girdi" style={girdi(h.hesap)} value={f.hesap} placeholder="32 karakter ya da S3 adresi" autoComplete="off" spellCheck={false}
            onChange={(e) => hesapDegis(e.target.value)} />
        </Alan>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>Kova bölgesi</span>
          <Segment etiket="Kova bölgesi" deger={f.bolge} degis={(v) => setF({ ...f, bolge: v })}
            secenekler={[["", "Otomatik"], ["eu", "Avrupa Birliği"]] as const} />
        </div>
        {gizliAlan("erisim", "Access Key ID", sirVar(r2, "erisim_anahtari"))}
        {gizliAlan("gizli", "Secret Access Key", sirVar(r2, "gizli_anahtar"))}
        <Alan etiket="Bucket adı" hata={h.kova} aralik={6}>
          <input className="kss-girdi" style={girdi(h.kova)} value={f.kova} placeholder="haber-medya" autoComplete="off" spellCheck={false}
            onChange={(e) => setF({ ...f, kova: e.target.value })} />
        </Alan>
        <Alan etiket="Genel adres" hata={h.genel} aralik={6}>
          <input className="kss-girdi" style={girdi(h.genel)} value={f.genel} placeholder={`https://medya.${b.site.alan || "alanadiniz.com"}`} inputMode="url" autoComplete="off" spellCheck={false}
            onChange={(e) => setF({ ...f, genel: e.target.value })} />
        </Alan>
        {gelistirmeAdresi(f.genel) ? (
          <div role="note" style={{ padding: "12px 14px", borderRadius: 14, background: "#FFF6E0", color: "#5C3B00", fontSize: 13, lineHeight: 1.45 }}>
            <b>Geliştirme adresi.</b> r2.dev hız sınırlı ve önbelleksiz; yoğun trafikte görseller yüklenmeyebilir. Üretimde kovaya kendi
            alan adını bağla (kova › Settings › <b>Custom Domains</b>) ve onu yaz.
          </div>
        ) : null}
      </div>
      <Kart logo="/assets/logos/cf.png" ad="Cloudflare R2" l={l}
        metin={<>R2 › Manage API tokens › <b>Create API token</b>: <b>Object Read &amp; Write</b>, kovanı seç. Account ID ve S3 adresi aynı sayfada yazar.<br />
          Genel adres: kova › Settings › <b>Custom Domains</b> ya da <b>Public Development URL</b>.</>}
        dugme={{ etiket: is ? "Sınanıyor…" : bagli ? "✓ Bağlandı" : "Bağlantıyı sına", tamam: bagli && !is, mesgul: is, tikla: () => void baglan() }}>
        <ArizaKutusu a={ar} />
        {bagli && cors === "hata" ? (
          <div role="status" style={{ display: "flex", flexDirection: "column", gap: 10, padding: "14px 16px", borderRadius: 16, background: "#FFF6E0", color: "#5C3B00" }}>
            <strong style={{ fontSize: 15 }}>Son adım: yükleme izni</strong>
            <span style={{ fontSize: 14, lineHeight: 1.45 }}>Bağlantı çalışıyor. Bu anahtar kova ayarını değiştiremediği için yükleme iznini Cloudflare'de sen ekle:
              kova › Settings › <b>CORS Policy</b> › Edit, kuralı yapıştır, kaydet, sonra <b>Denetle</b>. Kural yoksa tarayıcıdan hiçbir yükleme yapılamaz.</span>
            <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: "#fff", color: R.yazi, fontSize: 12, overflowX: "auto", maxHeight: 180 }}>{kural}</pre>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" style={{ height: 38, padding: "0 14px", borderRadius: 999, border: "none", background: R.koyu, color: R.acik, fontSize: 13, fontWeight: 600, cursor: "pointer" }}
                onClick={() => kopyala(b.api, kural, "Kural kopyalandı")}>Kuralı kopyala</button>
              <button type="button" style={{ height: 38, padding: "0 14px", borderRadius: 999, border: "none", background: "#fff", color: R.koyu, fontSize: 13, fontWeight: 600, cursor: "pointer" }}
                onClick={() => void corsKur()}>Denetle</button>
            </div>
            {corsNeden ? (
              <details style={{ fontSize: 12 }}>
                <summary style={{ cursor: "pointer", fontWeight: 600, width: "fit-content" }}>Ayrıntı</summary>
                <span style={{ display: "block", paddingTop: 6, lineHeight: 1.45, overflowWrap: "anywhere" }}>{corsNeden}</span>
              </details>
            ) : null}
          </div>
        ) : null}
      </Kart>
    </div>
  );
}

/* ── Yapay zekâ ──────────────────────────────────────────────────── */

const YZ_IPUCU: Record<YzTipi, string> = {
  openai: "platform.openai.com › API keys › Create new secret key",
  anthropic: "console.anthropic.com › API Keys › Create Key",
};

function YzAdimi({ b, bitti, sonuc }: AdimProps) {
  const ilk = YZ_TIPLERI.map((t) => satirBul(b.liste, (s) => s.tip === t)).find(Boolean) ?? null;
  const [tip, setTip] = React.useState<YzTipi>((ilk?.tip as YzTipi | undefined) ?? "openai");
  const satir = satirBul(b.liste, (s) => s.tip === tip);
  const [anahtar, setAnahtar] = React.useState("");
  const [model, setModel] = React.useState(String(satir?.ayar.model_analiz ?? ""));
  const [h, setH] = React.useState<Hatalar<{ anahtar: string; model: string }>>({});
  const [ilerleme, setIlerleme] = React.useState(sonuc === "tamam" && satirCalisiyor(ilk) ? 2 : -1);
  const [hataAdimi, setHataAdimi] = React.useState(-1);
  const [ar, setAr] = React.useState<Ariza | null>(null);
  const [oneri, setOneri] = React.useState<string[]>([]);
  const [is, setIs] = React.useState(false);
  const kartlar = TUR_MANIFESTLERI.filter((m) => (YZ_TIPLERI as readonly string[]).includes(m.tip)).map((m) => ({ tip: m.tip as YzTipi, kart: m.kartlar[0]! }));
  const kart = kartlar.find((k) => k.tip === tip)?.kart;

  const sec = (t: YzTipi) => {
    if (is) return;
    setTip(t); setH({}); setOneri([]); setAr(null); setHataAdimi(-1);
    const s = satirBul(b.liste, (x) => x.tip === t);
    setModel(String(s?.ayar.model_analiz ?? ""));
    setIlerleme(satirCalisiyor(s) ? 2 : -1);
  };

  const baglan = async (m = model): Promise<boolean> => {
    const hh = yzHatalari({ tip, anahtar, model: m }, sirVar(satir, "api_anahtari"));
    setH(hh);
    if (Object.keys(hh).length || !kart) return false;
    let asama = 0;
    setIs(true); setAr(null); setHataAdimi(-1); setOneri([]); setIlerleme(0);
    try {
      const kaydetSina = async (mm: string) => {
        const id = await kaydetTam(b.sb, b.kasa, { id: satir?.id ?? kart.sistemId ?? tip, tur: "ai", tip, ad: satir?.ad ?? kart.ad, etkin: true,
          ayar: { ...(satir?.ayar ?? {}), model_analiz: mm.trim() } }, anahtar.trim() ? { api_anahtari: anahtar } : {});
        return sina(b.sb, id);
      };
      let k = await kaydetSina(m);
      setAnahtar("");
      asama = 1; setIlerleme(1);
      /* 38: model boşsa sınama hesabın listesinden önerileni döndürür: o seçilip yeniden sınanır */
      const ilkOneri = modelOnerileri(k.sonuc)[0];
      if (!m.trim() && ilkOneri && !k.sonuc?.ok) { setModel(ilkOneri); k = await kaydetSina(ilkOneri); }
      await b.yenileListe();
      const a = sinamaArizasi(k);
      if (a) { setHataAdimi(1); setAr(a); setOneri(modelOnerileri(k.sonuc)); return false; }
      /* 38: bağlanan yapay zekâ açılır (ai_settings.is_enabled); eskiden kapalı kalıyor, hiçbir haber analiz edilmiyordu */
      const { error: acHata } = await b.sb.rpc("admin_update_ai", { p_patch: { is_enabled: true } });
      if (acHata) throw acHata;
      setIlerleme(2);
      bitti("tamam");
      return true;
    } catch (x) {
      setHataAdimi(asama); setAr(ariza(x));
      return false;
    } finally {
      setIs(false);
    }
  };
  const dolu = anahtar.trim() !== "" || model.trim() !== String(satir?.ayar.model_analiz ?? "");
  useAdimKaydi(dolu, is, () => baglan());

  const bagli = ilerleme >= 2 && hataAdimi < 0;
  const l = kontroller(["Anahtar kaydedildi", `${model.trim() || "Model"} yanıt verdi`], ilerleme, hataAdimi);
  return (
    <div style={IKI_SUTUN}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div role="radiogroup" aria-label="Sağlayıcı" style={{ display: "flex", flexWrap: "wrap", gap: 4, padding: 4, borderRadius: 30, background: R.kul, alignSelf: "flex-start", maxWidth: "100%" }}>
          {kartlar.map(({ tip: t, kart: k }) => (
            <button key={t} type="button" role="radio" aria-checked={tip === t} onClick={() => sec(t)}
              style={{ display: "flex", alignItems: "center", gap: 8, height: 46, padding: "0 16px 0 6px", borderRadius: 999, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
                background: tip === t ? "#fff" : "transparent", color: R.koyu, boxShadow: tip === t ? "0 1px 2px rgba(14,15,12,.08)" : "none", transition: "background-color .2s" }}>
              {k.logo ? <img src={k.logo} alt="" width={34} height={34} style={{ borderRadius: 999, objectFit: "contain", background: "#fff" }} />
                : <span style={{ width: 34, height: 34, borderRadius: 999, background: k.renk, color: "#fff", display: "grid", placeItems: "center", fontSize: 13 }}>{k.harf}</span>}
              {k.ad}
            </button>
          ))}
        </div>
        <Alan etiket="API anahtarı" hata={h.anahtar} aralik={6}>
          <input className="kss-girdi" style={girdi(h.anahtar)} value={anahtar} type="password" autoComplete="off"
            placeholder={sirVar(satir, "api_anahtari") ? "Kayıtlı" : TUR_MANIFESTLERI.find((m) => m.tip === tip)?.sirlar[0]?.yerTutucu ?? ""} onChange={(e) => setAnahtar(e.target.value)} />
        </Alan>
        <Alan etiket="Model" hata={h.model} aralik={6}>
          <input className="kss-girdi" style={girdi(h.model)} value={model} autoComplete="off" spellCheck={false} placeholder="Boş: önerilen model"
            onChange={(e) => setModel(e.target.value)} />
        </Alan>
        {oneri.length ? (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {oneri.map((m) => (
              <button key={m} type="button" style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", background: R.kul, color: R.koyu, fontSize: 13, fontWeight: 600, cursor: "pointer" }}
                onClick={() => { setModel(m); void baglan(m); }}>{m}</button>
            ))}
          </div>
        ) : null}
      </div>
      <Kart logo={kart?.logo ?? "/assets/logos/web.svg"} ad={kart?.ad ?? "Yapay zekâ"} metin={YZ_IPUCU[tip]} l={l}
        dugme={{ etiket: is ? "Sınanıyor…" : bagli ? "✓ Bağlandı" : "Bağlantıyı sına", tamam: bagli && !is, mesgul: is, tikla: () => void baglan() }}>
        <ArizaKutusu a={ar} />
      </Kart>
    </div>
  );
}

/* ── Bildirim: Web Push (VAPID) ──────────────────────────────────── */

/*
 * 31: seçim kartları (Aç / Şimdilik kapalı) ve okurun göreceği bildirimin önizlemesi; alttaki Devam seçimi uygular.
 * Anahtar çifti zaten varsa yeniden üretilmez (mevcut aboneler kopmasın): yalnız açılır ve sınanır.
 * Açık bildirimi kapatmak burada sunulmaz (abonelerin aboneliği düşer): Ayarlar › Bildirimler.
 */
type BildirimSecimi = "ac" | "kapali";

function SecimKarti({ secili, baslik, metin, rozet, tikla }: { secili: boolean; baslik: string; metin: string; rozet?: string; tikla: () => void }) {
  return (
    <button type="button" role="radio" aria-checked={secili} onClick={tikla} className="kss-satir"
      style={{ display: "flex", alignItems: "flex-start", gap: 14, width: "100%", padding: "16px 18px", borderRadius: 20, textAlign: "left", cursor: "pointer", fontFamily: "inherit", color: R.yazi,
        border: `${secili ? 2 : 1}px solid ${secili ? R.koyu : R.kenar}`, background: "#fff", margin: secili ? 0 : 1, transition: "border-color .2s" }}>
      <span aria-hidden style={{ width: 22, height: 22, borderRadius: 999, border: `2px solid ${secili ? R.koyu : R.cizgi}`, display: "grid", placeItems: "center", flex: "none", marginTop: 1 }}>
        {secili ? <span style={{ width: 10, height: 10, borderRadius: 999, background: R.koyu }} /> : null}
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 16, fontWeight: 600 }}>{baslik}</span>
          {rozet ? <span style={{ height: 22, padding: "0 8px", borderRadius: 999, background: R.nane, color: R.koyu, fontSize: 12, fontWeight: 600, display: "inline-flex", alignItems: "center" }}>{rozet}</span> : null}
        </span>
        <span style={{ fontSize: 14, lineHeight: 1.45, color: R.gri }}>{metin}</span>
      </span>
    </button>
  );
}

function BildirimAdimi({ b, bitti, sonuc }: AdimProps) {
  const vapid = satirBul(b.liste, (s) => s.id === "vapid");
  const [secim, setSecim] = React.useState<BildirimSecimi>(sonuc === "atlandi" ? "kapali" : "ac");
  const [ilerleme, setIlerleme] = React.useState(sonuc === "tamam" && satirCalisiyor(vapid) ? 2 : -1);
  const [hataAdimi, setHataAdimi] = React.useState(-1);
  const [ar, setAr] = React.useState<Ariza | null>(null);
  const [is, setIs] = React.useState(false);
  const anahtarVar = typeof vapid?.ayar.public_key === "string" && vapid.ayar.public_key !== "" && sirVar(vapid, "ozel_anahtar");
  const ac = async (): Promise<boolean> => {
    let asama = 0;
    setIs(true); setAr(null); setHataAdimi(-1); setIlerleme(0);
    try {
      if (anahtarVar && vapid) {
        if (!vapid.etkin) await kaydetTam(b.sb, b.kasa, { id: "vapid", tur: "altyapi", tip: "vapid", ad: vapid.ad, etkin: true, ayar: vapid.ayar }, {});
      } else {
        const c = await vapidCiftiUret();
        await kaydetTam(b.sb, b.kasa, { id: "vapid", tur: "altyapi", tip: "vapid", ad: vapid?.ad ?? "Web Push", etkin: true,
          ayar: { ...(vapid?.ayar ?? {}), public_key: c.acik, subject: vapidKonusu(b.site.eposta, b.site.alan) } }, { ozel_anahtar: c.ozel });
      }
      asama = 1; setIlerleme(1);
      const k = await sina(b.sb, "vapid");
      await b.yenileListe();
      const a = sinamaArizasi(k);
      if (a) { setHataAdimi(1); setAr(a); return false; }
      setIlerleme(2);
      bitti("tamam");
      return true;
    } catch (x) {
      setHataAdimi(asama); setAr(ariza(x));
      return false;
    } finally {
      setIs(false);
    }
  };
  const acik = ilerleme >= 2 && hataAdimi < 0;
  useAdimKaydi(!acik, is, () => (secim === "ac" ? ac() : Promise.resolve(true)));
  const siteAdi = b.site.ad || "Siten";
  return (
    <div style={IKI_SUTUN}>
      <div role="radiogroup" aria-label="Anlık bildirim" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {acik ? (
          <div role="status" style={{ display: "flex", alignItems: "flex-start", gap: 14, padding: "16px 18px", borderRadius: 20, background: R.nane }}>
            <span style={{ width: 28, height: 28, borderRadius: 999, background: R.acik, display: "grid", placeItems: "center", flex: "none" }}>{ONAY(14)}</span>
            <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: 16, fontWeight: 600 }}>Bildirimler açık</span>
              <span style={{ fontSize: 14, lineHeight: 1.45, color: R.gri }}>Okur izin verince yeni haberler tarayıcısına düşer.</span>
            </span>
          </div>
        ) : (
          <>
            <SecimKarti secili={secim === "ac"} tikla={() => setSecim("ac")} baslik="Aç" rozet="Önerilen"
              metin={anahtarVar ? "Kayıtlı anahtarla açılır; mevcut aboneler korunur." : "Anahtar burada üretilir ve şifreli saklanır."} />
            <SecimKarti secili={secim === "kapali"} tikla={() => setSecim("kapali")} baslik="Şimdilik kapalı"
              metin="Sonra Ayarlar › Bildirimler'den tek tıkla açabilirsin." />
          </>
        )}
        {ilerleme >= 0 || ar ? <Kontroller l={kontroller([anahtarVar ? "Anahtar bulundu" : "Anahtar çifti üretildi", "Web Push açık"], ilerleme, hataAdimi)} /> : null}
        <ArizaKutusu a={ar} />
      </div>
      <div aria-hidden style={{ display: "flex", flexDirection: "column", gap: 10, padding: 20, borderRadius: 24, background: R.zemin }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: R.soluk }}>Okurun göreceği</span>
        <div style={{ display: "flex", gap: 12, padding: 14, borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgba(14,15,12,.08)", opacity: secim === "ac" || acik ? 1 : 0.45, transition: "opacity .25s" }}>
          <span style={{ width: 40, height: 40, borderRadius: 10, background: R.acik, color: R.koyu, display: "grid", placeItems: "center", fontWeight: 800, flex: "none" }}>{siteAdi.trim()[0]?.toLocaleUpperCase("tr") ?? "•"}</span>
          <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
            <span style={{ fontSize: 14, fontWeight: 700, overflowWrap: "anywhere" }}>{siteAdi}</span>
            <span style={{ fontSize: 13, color: R.gri, lineHeight: 1.4 }}>Yeni haberin başlığı burada görünür</span>
            <span style={{ fontSize: 12, color: R.soluk }}>{b.site.alan || "alanadiniz.com"}</span>
          </span>
        </div>
        <span style={{ fontSize: 13, lineHeight: 1.45, color: R.soluk }}>Chrome, Edge, Firefox ve Safari'de çalışır.</span>
      </div>
    </div>
  );
}

/* ── Ekip ────────────────────────────────────────────────────────── */

interface DavetSatiri { id: string; eposta: string; rolAdi: string; baglanti: string | null; posta: "gitti" | "kuyrukta" | "hata" | "yok" }

const postaDurumu = (d: string | undefined): DavetSatiri["posta"] =>
  d === "sent" ? "gitti" : d === "pending" || d === "sending" ? "kuyrukta" : d === "failed" || d === "dead" ? "hata" : "yok";

function EkipAdimi({ b, bitti }: AdimProps) {
  const [roller, setRoller] = React.useState<RolTanimi[]>([]);
  const [eposta, setEposta] = React.useState("");
  const [rol, setRol] = React.useState("yazar");
  const [liste, setListe] = React.useState<DavetSatiri[]>([]);
  const [hataMsj, setHataMsj] = React.useState<string | null>(null);
  const [is, setIs] = React.useState(false);
  React.useEffect(() => {
    let iptal = false;
    void Promise.all([b.sb.rpc("admin_roller"), b.sb.rpc("admin_davetler")]).then(([r, d]) => {
      if (iptal) return;
      const rr = rollerOku(r.data).roller.filter((x) => x.atanabilir && x.kod !== "sahip").sort((x, y) => x.sira - y.sira);
      setRoller(rr);
      if (rr.length && !rr.some((x) => x.kod === "yazar")) setRol(rr[0]!.kod);
      setListe(davetlerOku(d.data).filter((x) => x.durum === "bekliyor").map((x) => ({ id: x.id, eposta: x.eposta, rolAdi: x.rolAdi, baglanti: null, posta: postaDurumu(x.posta?.durum) })));
    }, () => undefined);
    return () => { iptal = true; };
  }, [b.sb]);

  const ekle = async (): Promise<boolean> => {
    const m = davetHatasi(eposta, liste.map((x) => x.eposta));
    setHataMsj(m);
    if (m) return false;
    setIs(true);
    try {
      const e = eposta.trim().toLowerCase();
      const { data, error } = await b.sb.rpc("admin_davet_olustur", { p_eposta: e, p_rol: rol, p_taban: window.location.origin });
      if (error) throw error;
      const o = (data ?? {}) as { id?: string; baglanti?: string; mail_kuyrukta?: boolean };
      setListe((l) => [{ id: o.id ?? e, eposta: e, rolAdi: roller.find((r) => r.kod === rol)?.ad ?? rol, baglanti: o.baglanti ?? null, posta: o.mail_kuyrukta ? "kuyrukta" : "yok" }, ...l]);
      setEposta("");
      bitti("tamam");
      return true;
    } catch (x) {
      setHataMsj(hata(x));
      return false;
    } finally {
      setIs(false);
    }
  };
  /* Devam: yazılmış ama eklenmemiş adres varsa önce davet edilir */
  useAdimKaydi(eposta.trim() !== "", is, ekle);
  const geriAl = async (d: DavetSatiri) => {
    const { data, error } = await b.sb.rpc("admin_davet_iptal", { p_id: d.id });
    if (error || data !== true) { b.api.toast("error", "Davet geri alınamadı", error ? hata(error) : undefined); return; }
    setListe((l) => l.filter((x) => x.id !== d.id));
  };

  const gonderenVar = gonderenSecili(b.liste);
  const bekler = (d: DavetSatiri) => d.posta === "kuyrukta" && !gonderenVar;
  const durumYazisi = (d: DavetSatiri) => (d.posta === "gitti" ? "Gönderildi" : d.posta === "kuyrukta" ? "Gönderiliyor" : d.posta === "hata" ? "Gönderilemedi" : "Bağlantıyı ilet");
  return (
    <div style={ORTA(640)}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input className="kss-girdi" style={{ ...girdi(hataMsj ?? undefined), flex: 1, minWidth: 200, width: "auto", fontSize: 16 }} value={eposta} type="email" placeholder="E-posta adresi" aria-label="E-posta"
          onChange={(e) => { setEposta(e.target.value); setHataMsj(null); }} onKeyDown={(e) => { if (e.key === "Enter") void ekle(); }} />
        <button type="button" disabled={is} onClick={() => void ekle()}
          style={{ height: 52, padding: "0 20px", borderRadius: 999, border: "none", background: R.koyu, color: R.acik, fontSize: 15, fontWeight: 600, cursor: is ? "progress" : "pointer", opacity: is ? 0.7 : 1 }}>
          {is ? "Gönderiliyor…" : "Davet et"}
        </button>
      </div>
      {roller.length ? (
        <div role="radiogroup" aria-label="Rol" style={{ display: "flex", flexWrap: "wrap", gap: 2, padding: 4, borderRadius: 26, background: R.kul, alignSelf: "flex-start", maxWidth: "100%" }}>
          {roller.map((r) => (
            <button key={r.kod} type="button" role="radio" aria-checked={rol === r.kod} onClick={() => setRol(r.kod)}
              style={{ height: 44, padding: "0 14px", borderRadius: 999, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600, whiteSpace: "nowrap",
                background: rol === r.kod ? R.koyu : "transparent", color: rol === r.kod ? "#fff" : R.koyu, transition: "background-color .2s, color .2s" }}>{r.ad}</button>
          ))}
        </div>
      ) : null}
      {hataMsj ? <span role="alert" style={{ fontSize: 13, color: R.kirmizi }}>{hataMsj}</span> : null}
      {liste.some(bekler) ? <span role="status" style={{ fontSize: 13, color: R.gri }}>Gönderen adresi seçilince davet postaları gider; bağlantıyı şimdi de iletebilirsin.</span> : null}
      <div style={{ display: "flex", flexDirection: "column", borderRadius: 20, border: `1px solid ${R.kenar}`, overflow: "hidden" }}>
        {liste.map((d, i) => (
          <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: i < liste.length - 1 ? `1px solid ${R.ayrac}` : "none", flexWrap: "wrap", ...GIRIS }}>
            <span aria-hidden style={{ width: 36, height: 36, borderRadius: 999, background: R.nane, display: "grid", placeItems: "center", fontWeight: 700, color: R.koyu, flex: "none" }}>{d.eposta[0]!.toUpperCase()}</span>
            <span style={{ flex: 1, minWidth: 140, fontSize: 15, overflowWrap: "anywhere" }}>{d.eposta}</span>
            <span style={{ height: 26, padding: "0 10px", borderRadius: 999, background: R.kul, fontSize: 12, fontWeight: 600, display: "inline-flex", alignItems: "center" }}>{d.rolAdi}</span>
            {(d.posta === "yok" || bekler(d)) && d.baglanti ? (
              <button type="button" style={{ height: 30, padding: "0 12px", borderRadius: 999, border: "none", background: R.kul, color: R.koyu, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                onClick={() => kopyala(b.api, d.baglanti ?? "", "Bağlantı kopyalandı")}>Bağlantıyı kopyala</button>
            ) : <span style={{ fontSize: 12, color: d.posta === "hata" ? R.kirmizi : R.soluk }}>{durumYazisi(d)}</span>}
            <button type="button" aria-label={`${d.eposta} davetini geri al`} title="Geri al" onClick={() => void geriAl(d)}
              style={{ width: 32, height: 32, borderRadius: 999, border: "none", background: "transparent", color: R.gri, cursor: "pointer", fontSize: 16 }}>×</button>
          </div>
        ))}
        {!liste.length ? <div style={{ padding: 22, textAlign: "center", fontSize: 14, color: R.soluk }}>Henüz kimse eklenmedi. Sonra Ekip sayfasından da davet edebilirsin.</div> : null}
      </div>
    </div>
  );
}

/* ── Web sitesi bağlantısı ───────────────────────────────────────── */

/* 31: numaralı üç adım (kod oluştur → sitenin kurulum ekranını aç → kodu gir); bağlanınca kendiliğinden işaretlenir */
function WebAdimi({ b, bitti }: AdimProps) {
  const [istemciler, setIstemciler] = React.useState<WebIstemcisi[] | null>(null);
  const [kod, setKod] = React.useState<{ kod: string; sonGecerlilik: string; zaman: number } | null>(null);
  const [is, setIs] = React.useState(false);
  const oku = React.useCallback(async () => {
    const { data } = await b.sb.rpc("admin_web_istemcileri");
    const l = webIstemcileriOku(data);
    setIstemciler(l);
    return l;
  }, [b.sb]);
  React.useEffect(() => { void oku(); }, [oku]);
  const etkin = (istemciler ?? []).filter((w) => !w.iptal);
  const baglanan = kod && istemciler ? yeniBaglanan(istemciler, kod.zaman) : null;
  React.useEffect(() => {
    if (etkin.length) bitti("tamam");
  }, [etkin.length, bitti]);
  React.useEffect(() => {
    if (!kod || baglanan) return;
    const t = setInterval(() => { void oku(); }, 4000);
    return () => clearInterval(t);
  }, [kod, baglanan, oku]);
  const uret = async () => {
    setIs(true);
    try {
      const { data, error } = await b.sb.rpc("admin_web_kodu_uret");
      if (error) throw error;
      const k = webKoduOku(data);
      if (!k) throw new Error("Kod alınamadı");
      setKod({ ...k, zaman: Date.now() });
    } catch (e) {
      b.api.toast("error", "Kod oluşturulamadı", e instanceof Error ? e : hata(e));
    } finally {
      setIs(false);
    }
  };
  const saat = kod ? new Date(kod.sonGecerlilik).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) : "";
  const kurulumAdresi = b.site.alan ? `https://${b.site.alan}/kurulum` : null;
  const adimlar: Array<{ n: number; baslik: string; metin: React.ReactNode; bitti: boolean }> = [
    { n: 1, baslik: "Bağlantı kodu oluştur", metin: "Kod tek kullanımlıktır ve kısa süre geçerlidir.", bitti: !!kod || etkin.length > 0 },
    { n: 2, baslik: "Sitenin kurulum ekranını aç", bitti: etkin.length > 0,
      metin: kurulumAdresi ? <>Web sitesi kurulurken <a href={kurulumAdresi} target="_blank" rel="noreferrer" style={{ color: R.koyu, fontWeight: 600, overflowWrap: "anywhere" }}>{kurulumAdresi.replace(/^https:\/\//, "")}</a> açılır.</> : "Web sitesi kurulunca kurulum ekranı açılır." },
    { n: 3, baslik: "Kodu gir", metin: "Bağlanınca burada kendiliğinden görünür.", bitti: etkin.length > 0 },
  ];
  return (
    <div style={ORTA(600)}>
      {etkin.length ? (
        <div style={{ display: "flex", flexDirection: "column", borderRadius: 24, border: `1px solid ${R.kenar}`, overflow: "hidden" }}>
          {etkin.map((w, i) => (
            <div key={w.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", borderBottom: i < etkin.length - 1 ? `1px solid ${R.ayrac}` : "none", ...GIRIS }}>
              <span style={{ width: 28, height: 28, borderRadius: 999, background: R.acik, display: "grid", placeItems: "center", flex: "none" }}>{ONAY(14)}</span>
              <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 15, fontWeight: 600 }}>{w.ad || "Web sitesi"} bağlı</span>
                {w.adres ? <span style={{ fontSize: 13, color: R.gri, overflowWrap: "anywhere" }}>{w.adres.replace(/^https?:\/\//, "")}</span> : null}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", borderRadius: 24, border: `1px solid ${R.kenar}`, overflow: "hidden" }}>
          {adimlar.map((a, i) => (
            <li key={a.n} style={{ display: "flex", alignItems: "flex-start", gap: 14, padding: "16px 18px", borderBottom: i < adimlar.length - 1 ? `1px solid ${R.ayrac}` : "none" }}>
              <span aria-hidden style={{ width: 28, height: 28, borderRadius: 999, background: a.bitti ? R.acik : R.kul, color: R.koyu, display: "grid", placeItems: "center", flex: "none", fontSize: 13, fontWeight: 700 }}>
                {a.bitti ? ONAY(14) : a.n}
              </span>
              <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
                <span style={{ fontSize: 15, fontWeight: 600 }}>{a.baslik}</span>
                <span style={{ fontSize: 14, lineHeight: 1.45, color: R.gri }}>{a.metin}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
      {kod && !baglanan ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 12, padding: 24, borderRadius: 24, background: R.koyu, color: "#fff", ...GIRIS }}>
          <span style={{ fontFamily: "Wise, Inter, sans-serif", fontSize: "clamp(30px, 7vw, 52px)", lineHeight: 1, color: R.acik, letterSpacing: 2, overflowWrap: "anywhere" }}>{kod.kod}</span>
          <span style={{ fontSize: 14, color: R.nane, lineHeight: 1.45 }}>Geçerlilik {saat}</span>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <button type="button" style={{ height: 44, padding: "0 18px", borderRadius: 999, border: "none", background: R.acik, color: R.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer" }}
              onClick={() => kopyala(b.api, kod.kod, "Kod kopyalandı")}>Kopyala</button>
            <span aria-live="polite" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, color: R.nane }}>
              <span aria-hidden style={{ width: 12, height: 12, borderRadius: 999, border: "2px solid rgba(255,255,255,.35)", borderTopColor: R.acik, animation: "ssSpin .7s linear infinite" }} />
              Bağlanması bekleniyor…
            </span>
          </div>
        </div>
      ) : null}
      <button type="button" disabled={is} onClick={() => void uret()}
        style={{ height: 48, borderRadius: 999, border: "none", cursor: is ? "progress" : "pointer", fontSize: 15, fontWeight: 600,
          background: etkin.length || kod ? R.kul : R.koyu, color: etkin.length || kod ? R.koyu : R.acik, opacity: is ? 0.7 : 1 }}>
        {is ? "Oluşturuluyor…" : kod ? "Yeni kod" : etkin.length ? "Başka site bağla" : "Bağlantı kodu oluştur"}
      </button>
    </div>
  );
}

/* ── Hazır: özet (prototip: kurulum denetim listesi) ─────────────── */

function HazirAdimi({ sonuc, gorsel, git, gonderenYok, gonderenSec }: {
  sonuc: Partial<Record<AdimKodu, AdimSonucu>>; gorsel: Record<GorselAlani, Gorsel | null>; git: (k: AdimKodu) => void;
  gonderenYok: boolean; gonderenSec: () => void;
}) {
  const bekleyen = (["logo", "favicon"] as const).filter((a) => { const g = gorsel[a]; return !!g && g.durum !== "tamam"; });
  const satirlar: Array<{ k: string; ad: string; tamam: boolean; not: string; uyari: boolean; tikla: () => void }> = [
    ...ADIMLAR.filter((a) => a.kod !== "bitti").map((a) => ({ k: a.kod, ad: a.ad, tamam: sonuc[a.kod] === "tamam", not: a.istege ? "Atlandı" : "Eksik", uyari: !a.istege, tikla: () => git(a.kod) })),
    ...(sonuc.eposta === "tamam" && gonderenYok ? [{ k: "gonderen", ad: "Gönderen adresi", tamam: false, not: "Seç", uyari: true, tikla: gonderenSec }] : []),
    ...bekleyen.map((a) => ({ k: "site", ad: a === "logo" ? "Logo" : "Favicon", tamam: false, not: gorsel[a]?.durum === "hata" ? "Yüklenemedi" : "Bekliyor", uyari: true, tikla: () => git("site") })),
  ];
  return (
    <div style={{ ...ORTA(560), gap: 0, borderRadius: 24, border: `1px solid ${R.kenar}`, overflow: "hidden" }}>
      {satirlar.map((s, i) => (
        <button key={`${s.k}-${s.ad}`} type="button" className="kss-satir" onClick={s.tikla}
          style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", border: "none", borderBottom: i < satirlar.length - 1 ? `1px solid ${R.ayrac}` : "none",
            background: "#fff", textAlign: "left", cursor: "pointer", width: "100%", fontFamily: "inherit", color: R.yazi }}>
          <span style={{ width: 28, height: 28, borderRadius: 999, background: s.tamam ? R.acik : R.kul, display: "grid", placeItems: "center", flex: "none" }}>{s.tamam ? ONAY(14) : null}</span>
          <span style={{ flex: 1, fontSize: 15, fontWeight: 600 }}>{s.ad}</span>
          {!s.tamam ? <span style={{ fontSize: 13, fontWeight: 600, color: s.uyari ? "#6B4500" : R.soluk }}>{s.not}</span> : null}
        </button>
      ))}
    </div>
  );
}

/* ── üst çubuk (prototip: fl-step) ───────────────────────────────── */


/* ── ana bileşen ─────────────────────────────────────────────────── */

const BASLIK: Record<AdimKodu, string> = {
  site: "Siteni tanıt", eposta: "E-postayı bağla", depo: "Önce depolamayı bağla", yz: "Yapay zekâ",
  bildirim: "Anlık bildirim", ekip: "Ekibini davet et", web: "Web sitesini bağla", bitti: "Hazır",
};

/** 31: her adımın başlığı üstünde prototipin 3B simgesi ve tek satır açıklama */
const SIMGE: Record<AdimKodu, string> = {
  site: "globe", eposta: "plane", depo: "briefcase", yz: "puzzle", bildirim: "satellite", ekip: "leangue", web: "convert", bitti: "target",
};
const ALT_BASLIK: Record<AdimKodu, string> = {
  site: "Okurların göreceği ad, adres ve renk.",
  eposta: "Kendi posta sunucunu bağla; hesaplar panele gelsin.",
  depo: "Bütün fotoğraf ve videolar Cloudflare R2'de durur. Bu adım zorunlu.",
  yz: "Çeviri, özet ve sınıflandırma için.",
  bildirim: "Yeni haberler okurun tarayıcısına anında düşsün mü?",
  ekip: "Yazarları ve editörleri davet et.",
  web: "Sitenle paneli tek kodla eşleştir.",
  bitti: "",
};

export default function KurulumSihirbazi(props: { api?: unknown; db?: unknown; onDone?: () => void; onClose?: () => void }) {
  const api = apiOku(props.api);
  const sb = api?.sb() ?? null;
  const [b, setB] = React.useState<Baglam | null>(null);
  const [okumaHatasi, setOkumaHatasi] = React.useState<string | null>(null);
  const [adim, setAdim] = React.useState(0);
  const [sonuc, setSonuc] = React.useState<Partial<Record<AdimKodu, AdimSonucu>>>({});
  const [site, setSite] = React.useState<SiteFormu>({ ad: "", slogan: "", alan: "" });
  const [siteH, setSiteH] = React.useState<Hatalar<SiteFormu>>({});
  const [vurgu, setVurgu] = React.useState("");
  const [vurguKayitli, setVurguKayitli] = React.useState("");
  const [gorsel, setGorsel] = React.useState<Record<GorselAlani, Gorsel | null>>({ logo: null, favicon: null });
  const [mesgul, setMesgul] = React.useState(false);
  const [kayit, setKayit] = React.useState<AdimKaydi | null>(null);
  const [kapaniyor, setKapaniyor] = React.useState(false);
  const onizlemeler = React.useRef<string[]>([]);

  const yenileListe = React.useCallback(async (): Promise<SaglayiciListe | null> => {
    if (!sb) return null;
    const { data, error } = await sb.rpc("admin_saglayici_liste");
    if (error) return null;
    const l = data as SaglayiciListe;
    setB((x) => (x ? { ...x, liste: l, kasa: l.kasa ?? null } : x));
    return l;
  }, [sb]);

  /* açılış: sunucudaki durum → biten adımlar işaretli, ilk eksik adımdan başlanır */
  React.useEffect(() => {
    if (!sb || !api) return;
    let iptal = false;
    void (async () => {
      try {
        const [sh, gy, ls, wi, ss] = await Promise.all([
          sb.rpc("admin_sihirbaz"), sb.rpc("kb_genel_yapilandirma"), sb.rpc("admin_saglayici_liste"), sb.rpc("admin_web_istemcileri"),
          sb.from("site_settings").select("vurgu_rengi").maybeSingle(),
        ]);
        if (sh.error) throw sh.error;
        const ozet = (sh.data ?? {}) as { site?: Record<string, unknown>; ekip?: Record<string, unknown> };
        const s = ozet.site ?? {};
        const genel = (gy.data ?? {}) as { site?: unknown; cdn?: unknown };
        const alan = alanAdiDuzelt(String(genel.site ?? "")) || (typeof window !== "undefined" ? alanAdiDuzelt(window.location.hostname.replace(/^(panel|admin|yonetim)\./, "")) : "");
        const liste = (ls.error ? null : (ls.data as SaglayiciListe)) ?? null;
        const metin = (x: unknown) => (typeof x === "string" ? x : "");
        const ilk: Baglam = {
          sb, api, liste, kasa: liste?.kasa ?? null, yenileListe,
          site: { ad: metin(s.site_name), slogan: metin(s.site_tagline), eposta: metin(s.contact_email), alan },
        };
        const r2 = satirBul(liste, (x) => x.id === "r2");
        const cdn = (metin(genel.cdn) || metin(r2?.ayar.genel_adres)).replace(/\/+$/, "");
        const kayitliGorsel = (k: string): Gorsel | null => (k && cdn ? { onizleme: `${cdn}/${k}`, key: k, dosya: null, durum: "tamam" } : null);
        const renk = metin((ss.data as { vurgu_rengi?: unknown } | null)?.vurgu_rengi).toUpperCase();

        const bilinen: Partial<Record<AdimKodu, AdimSonucu>> = {};
        if (ilk.site.ad) bilinen.site = "tamam";
        if (satirCalisiyor(satirBul(liste, (x) => x.id === "stalwart"))) bilinen.eposta = "tamam";
        if (satirCalisiyor(r2)) bilinen.depo = "tamam";
        if (YZ_TIPLERI.some((t) => satirCalisiyor(satirBul(liste, (x) => x.tip === t)))) bilinen.yz = "tamam";
        if (satirCalisiyor(satirBul(liste, (x) => x.id === "vapid"))) bilinen.bildirim = "tamam";
        { const e = ozet.ekip ?? {}; if (Number(e.bekleyen_davet) > 0 || Number(e.yazar) > 0 || Number(e.reklam) > 0) bilinen.ekip = "tamam"; }
        if (webIstemcileriOku(wi.data).some((w) => !w.iptal)) bilinen.web = "tamam";
        if (iptal) return;
        setB(ilk);
        setSite({ ad: ilk.site.ad, slogan: ilk.site.slogan, alan });
        setVurgu(/^#[0-9A-F]{6}$/.test(renk) ? renk : "");
        setVurguKayitli(/^#[0-9A-F]{6}$/.test(renk) ? renk : "");
        setGorsel({ logo: kayitliGorsel(metin(s.logo_light_key)), favicon: kayitliGorsel(metin(s.favicon_key)) });
        setSonuc(bilinen);
        const ilkEksik = ADIMLAR.findIndex((a) => a.kod !== "bitti" && bilinen[a.kod] !== "tamam");
        setAdim(ilkEksik < 0 ? ADIMLAR.length - 1 : ilkEksik);
      } catch (e) {
        if (!iptal) setOkumaHatasi(hata(e));
      }
    })();
    return () => { iptal = true; };
  }, [sb, api, yenileListe]);

  /* adım değişince içerik başa (prototip: data-step + flowTop) */
  React.useEffect(() => () => { for (const u of onizlemeler.current) URL.revokeObjectURL(u); }, []);

  const isaretle = React.useCallback((kod: AdimKodu, s: AdimSonucu) => setSonuc((x) => (x[kod] === s ? x : { ...x, [kod]: s })), []);
  const adimBitti = React.useMemo(() => {
    const m = {} as Record<AdimKodu, (s: AdimSonucu) => void>;
    for (const a of ADIMLAR) m[a.kod] = (s: AdimSonucu) => isaretle(a.kod, s);
    return m;
  }, [isaretle]);

  /* logo ve favicon: depolamaya yüklenir, anahtarı hemen ayara yazılır */
  const gorselYukle = React.useCallback(async (alan: GorselAlani, dosya: File) => {
    if (!sb || !api) return;
    setGorsel((g) => (g[alan]?.dosya === dosya ? { ...g, [alan]: { ...g[alan]!, durum: "yukleniyor" } } : g));
    try {
      const y = await r2Yukle(dosya, "varlik", dosya.name);
      const { error } = await sb.rpc("admin_update_settings", { p_patch: { [GORSEL_AYARI[alan]]: y.key } });
      if (error) throw error;
      setGorsel((g) => (g[alan]?.dosya === dosya ? { ...g, [alan]: { ...g[alan]!, key: y.key, dosya: null, durum: "tamam" } } : g));
    } catch (e) {
      setGorsel((g) => (g[alan]?.dosya === dosya ? { ...g, [alan]: { ...g[alan]!, durum: "hata" } } : g));
      api.toast("error", alan === "logo" ? "Logo yüklenemedi" : "Favicon yüklenemedi", e instanceof Error ? e : hata(e));
    }
  }, [sb, api]);

  /* depolama bağlanınca bekleyen görseller yüklenir (yükleme başlayınca durum "yukleniyor": ikinci kez başlamaz) */
  const depoHazir = sonuc.depo === "tamam";
  React.useEffect(() => {
    if (!depoHazir) return;
    for (const alan of ["logo", "favicon"] as const) {
      const g = gorsel[alan];
      if (g?.durum === "bekliyor" && g.dosya) void gorselYukle(alan, g.dosya);
    }
  }, [depoHazir, gorsel, gorselYukle]);

  if (!api || !sb) return null;
  const kod = ADIMLAR[adim]!.kod;
  /* 34: depolama anahtarını yalnız sır yetkisi olan girebilir (sahip, yönetici); yetkisi olmayana adım zorunlu değil */
  const sirYetkisi = izinVar(api.ben()?.izinler, "sir.yonet");
  const zorunlu = atlanamaz(kod) && sirYetkisi;

  const gorselSec = (alan: GorselAlani, dosya: File) => {
    const sorun = gorselHatasi(dosya);
    if (sorun) { api.toast("error", sorun); return; }
    const onizleme = URL.createObjectURL(dosya);
    onizlemeler.current.push(onizleme);
    setGorsel((g) => ({ ...g, [alan]: { onizleme, key: null, dosya, durum: depoHazir ? "yukleniyor" : "bekliyor" } }));
    if (depoHazir) void gorselYukle(alan, dosya);
  };

  const kapat = () => { setKapaniyor(true); setTimeout(() => props.onClose?.(), 250); };

  /* ana düğme: adımın işini yapar. Site burada kaydedilir; öteki adımlarda girilen bilgi varsa adım kaydeder ve
     sınar (olmazsa adımda kalınır, neden kartta yazar); hiçbir şey girilmemişse adım atlanır. */
  const devam = async () => {
    if (!b) return;
    /* 34: atlanamayan adım (Depolama) bağlanmadan geçilmez — boşsa adımın işi alanları denetleyip neden gösterir */
    if (kod !== "site" && (kayit?.dolu || (zorunlu && sonuc[kod] !== "tamam"))) {
      if (!kayit) return;
      const ok = await kayit.calistir();
      if (!ok) return;
    }
    if (kod === "site") {
      const h = siteHatalari(site);
      setSiteH(h);
      if (Object.keys(h).length) return;
      setMesgul(true);
      try {
        const alan = alanAdiDuzelt(site.alan);
        const yama: Record<string, unknown> = { site_name: site.ad.trim(), site_tagline: site.slogan.trim() || null };
        /* boş = renksiz (işlev boş metni NULL yazar); yalnız değiştiyse */
        if (vurgu !== vurguKayitli) yama.vurgu_rengi = vurgu;
        const { error } = await sb.rpc("admin_update_settings", { p_patch: yama });
        if (error) throw error;
        if (alan !== b.site.alan) {
          const r = await sb.rpc("admin_alan_adlari", { p: { site_url: `https://${alan}` } });
          if (r.error) throw r.error;
        }
        if (yama.vurgu_rengi !== undefined) setVurguKayitli(vurgu);
        /* 34: Depolama önce bağlandı; alan adı değiştiyse yeni adres kovanın yükleme iznine eklenir (okur profil
           fotoğrafını siteden yükler). Olmazsa adım durmaz: Servisler › Depolama'da "Yükleme iznini kur". */
        if (alan !== b.site.alan && sonuc.depo === "tamam") {
          void corsYazBirlestir(onerilenKaynaklar(window.location.origin, [alan])).then((s) => {
            if (!s.ok) api.toast("info", "Yükleme izni güncellenemedi", "Ayarlar › Depolama › Ayarları düzenle › Tarayıcıdan yükleme › Denetle");
          });
        }
        setB({ ...b, site: { ...b.site, ad: site.ad.trim(), slogan: site.slogan.trim(), alan } });
        isaretle("site", "tamam");
      } catch (e) {
        api.toast("error", "Kaydedilemedi", e instanceof Error ? e : hata(e));
        setMesgul(false);
        return;
      }
      setMesgul(false);
    }
    /* yalnız hiç işaret yoksa "atlandı" — aynı tıklamada yazılan "tamam"ı ezmez; atlanamayan adım atlandı sayılmaz */
    if (!zorunlu) setSonuc((x) => (x[kod] ? x : { ...x, [kod]: "atlandi" }));
    setAdim((i) => Math.min(i + 1, ADIMLAR.length - 1));
  };

  /* 34: Depolama bağlanmadan sihirbaz kapanmaz; yönetici yalnız çıkış yapabilir (sonraki girişte yine burada açılır) */
  const cikisYap = () => {
    setKapaniyor(true);
    void sb.auth.signOut().catch(() => undefined).finally(() => { window.location.reload(); });
  };

  const bitir = async (): Promise<boolean> => {
    setMesgul(true);
    const { error } = await sb.rpc("admin_sihirbaz_isaretle", { p_durum: "bitti" });
    setMesgul(false);
    if (error) { api.toast("error", "Kurulum durumu yazılamadı", hata(error)); return false; }
    props.onDone?.();
    return true;
  };

  const tamamSayisi = ADIMLAR.filter((a) => a.kod !== "bitti" && sonuc[a.kod] === "tamam").length;
  const tamam = sonuc[kod] === "tamam";
  const adimDolu = kod !== "site" && kod !== "bitti" && !!kayit?.dolu;
  const adimMesgul = kod !== "site" && kod !== "bitti" && !!kayit?.mesgul;
  const mesgulHerhangi = mesgul || adimMesgul;
  const anaVurgu = kod === "site" || kod === "bitti" || tamam || adimDolu || zorunlu;
  const anaEtiket = mesgul ? "Kaydediliyor…" : adimMesgul ? (kod === "ekip" ? "Davet ediliyor…" : kod === "bildirim" ? "Açılıyor…" : "Bağlanıyor…")
    : kod === "bitti" ? "Panele git" : anaVurgu ? "Devam" : kod === "ekip" ? "Atla" : "Sonra bağlarım";
  /* depolama bağlı değilken (adım ne olursa olsun) "Sonra tamamla" yok: yalnız çıkış (anahtarı girebilen yöneticide) */
  const ust = kod === "bitti" || (!b && !okumaHatasi) ? null
    : b && sonuc.depo !== "tamam" && sirYetkisi ? { metin: "Çıkış yap", tikla: cikisYap } : { metin: "Sonra tamamla", tikla: kapat };

  return (
    <OnboardingSayfasi etiket="Kurulum" adimlar={ADIMLAR.map((a) => a.ad)} aktif={adim} bitti={kod === "bitti"} kapaniyor={kapaniyor}
      cikis={ust} simge={SIMGE[kod]} baslik={BASLIK[kod]}
      alt={kod === "bitti" ? `${tamamSayisi} / ${ADIMLAR.length - 1} adım tamam` : ALT_BASLIK[kod]}
      altSatir={
          <div style={{ width: "100%", maxWidth: 640, display: "flex", gap: 10 }}>
            {adim > 0 && kod !== "bitti" ? (
              <button type="button" disabled={mesgulHerhangi} onClick={() => setAdim((i) => Math.max(0, i - 1))}
                style={{ height: 56, padding: "0 28px", borderRadius: 999, border: "none", background: R.kul, color: R.koyu, fontSize: 16, fontWeight: 600, cursor: mesgulHerhangi ? "default" : "pointer", opacity: mesgulHerhangi ? 0.6 : 1 }}>Geri</button>
            ) : null}
            {kod === "bitti" ? (
              <button type="button" disabled={mesgul} onClick={() => { void bitir().then((ok) => { if (ok) api.go("sourceNew"); }); }}
                style={{ height: 56, padding: "0 22px", borderRadius: 999, border: "none", background: "transparent", color: R.koyu, fontSize: 16, fontWeight: 600, cursor: "pointer",
                  textDecoration: "underline", textUnderlineOffset: 3 }}>Haber kaynağı ekle</button>
            ) : null}
            <button type="button" className="kss-ana" disabled={mesgulHerhangi || !b} aria-busy={mesgulHerhangi} onClick={() => void (kod === "bitti" ? bitir() : devam())}
              style={{ flex: 1, height: 56, borderRadius: 999, border: "none", background: anaVurgu ? R.acik : R.kul, color: R.koyu, fontSize: 16, fontWeight: 600,
                cursor: mesgulHerhangi || !b ? "default" : "pointer", opacity: mesgulHerhangi || !b ? 0.7 : 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
              {mesgulHerhangi ? DONEN(16) : null}{anaEtiket}
            </button>
          </div>
      }>
          {okumaHatasi ? <ArizaKutusu a={{ kod: null, metin: okumaHatasi }} />
            : !b ? (
              <div aria-live="polite" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, color: R.gri, fontSize: 14 }}>{DONEN(14)} Yükleniyor…</div>
            ) : (
              <div key={kod}>
                <AdimKaydiYaz.Provider value={setKayit}>
                {kod === "site" ? <SiteAdimi f={site} setF={(f) => { setSite(f); setSiteH({}); }} h={siteH} gorsel={gorsel} gorselSec={gorselSec} vurgu={vurgu} setVurgu={setVurgu} />
                  : kod === "eposta" ? <EpostaAdimi b={b} bitti={adimBitti.eposta} sonuc={sonuc.eposta} />
                  : kod === "depo" ? <DepoAdimi b={b} bitti={adimBitti.depo} sonuc={sonuc.depo} />
                  : kod === "yz" ? <YzAdimi b={b} bitti={adimBitti.yz} sonuc={sonuc.yz} />
                  : kod === "bildirim" ? <BildirimAdimi b={b} bitti={adimBitti.bildirim} sonuc={sonuc.bildirim} />
                  : kod === "ekip" ? <EkipAdimi b={b} bitti={adimBitti.ekip} sonuc={sonuc.ekip} />
                  : kod === "web" ? <WebAdimi b={b} bitti={adimBitti.web} sonuc={sonuc.web} />
                  : <HazirAdimi sonuc={sonuc} gorsel={gorsel} git={(k) => setAdim(adimSirasi(k))} gonderenYok={!gonderenSecili(b.liste)}
                      gonderenSec={() => { void bitir().then((ok) => { if (ok) api.go("settings", "tab:mail"); }); }} />}
                </AdimKaydiYaz.Provider>
              </div>
            )}
    </OnboardingSayfasi>
  );
}

/* ── 37: Ayarlar › Depolama ──────────────────────────────────────── */

/**
 * Cloudflare R2 bağlantısı ayarların içinde: kurulum sihirbazının depolama adımının kendisi (aynı form, aynı
 * kaydet-sına, aynı yükleme izni). Anahtarlar tarayıcıda şifrelenir; panel sunucusu düz metni görmez.
 */
export function DepolamaAyari(props: { api?: unknown }) {
  const api = apiOku(props.api);
  const sb = api?.sb() ?? null;
  const [b, setB] = React.useState<Baglam | null>(null);
  const [okumaHatasi, setOkumaHatasi] = React.useState<string | null>(null);

  const yenileListe = React.useCallback(async (): Promise<SaglayiciListe | null> => {
    if (!sb) return null;
    const { data, error } = await sb.rpc("admin_saglayici_liste");
    if (error) return null;
    const l = data as SaglayiciListe;
    setB((x) => (x ? { ...x, liste: l, kasa: l.kasa ?? null } : x));
    return l;
  }, [sb]);

  React.useEffect(() => {
    if (!sb || !api) return;
    let iptal = false;
    void (async () => {
      const [gy, ls] = await Promise.all([sb.rpc("kb_genel_yapilandirma"), sb.rpc("admin_saglayici_liste")]);
      if (iptal) return;
      if (ls.error) { setOkumaHatasi(hata(ls.error)); return; }
      const liste = (ls.data as SaglayiciListe | null) ?? null;
      const genel = (gy.data ?? {}) as { site?: unknown };
      const alan = alanAdiDuzelt(String(genel.site ?? ""))
        || (typeof window !== "undefined" ? alanAdiDuzelt(window.location.hostname.replace(/^(panel|admin|yonetim)\./, "")) : "");
      setB({ sb, api, liste, kasa: liste?.kasa ?? null, yenileListe, site: { ad: "", slogan: "", eposta: "", alan } });
    })();
    return () => { iptal = true; };
  }, [sb, api, yenileListe]);

  if (!api) return null;
  if (okumaHatasi) return <div role="alert" style={{ padding: "14px 16px", borderRadius: 16, background: "#FBE6E7", color: "#A11F26", fontSize: 14 }}>{okumaHatasi}</div>;
  if (!b) {
    return (
      <div aria-busy="true" aria-label="Yükleniyor" style={{ display: "grid", gap: 12 }}>
        {[56, 56, 56, 140].map((h, i) => <span key={i} style={{ height: h, borderRadius: 16, background: R.kul, opacity: 0.7 }} />)}
      </div>
    );
  }
  return (
    <section aria-label="Cloudflare R2 ayarları" style={{ padding: 24, borderRadius: 24, background: "#fff", border: `1px solid ${R.kenar}` }}>
      <style>{OB_BICEM}</style>
      <DepoAdimi b={b} bitti={() => { void yenileListe(); }} sonuc={undefined} />
    </section>
  );
}
