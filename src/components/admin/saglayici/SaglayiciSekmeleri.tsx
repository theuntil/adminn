"use client";
/**
 * Sağlayıcı sayfasının sekmeleri (yama 316 · Faz 6 · denetim 6.3.5).
 *
 *   Genel · Ayarlar · Sağlık ve kota · Çalışma günlüğü
 *
 * 35: Bağlantı, Doküman ve Değişiklik geçmişi sekmeleri kalktı (bilgiler başlıktaki kalemle açılır pencerede
 * düzenlenir; geçmiş veritabanında durur). Genel'deki durum kartı yalnız sorun varken görünür.
 *
 * Servis sayfasında (bir servisin birincil ve yedek sağlayıcıları) ve haber kaynağı sayfasında aynı
 * bileşen. "Genel"in gövdesi sayfanın kendisi (prototip); bu bileşen o sekmede durum kutusunu (durum
 * makinesi + hata kataloğu + bot nabzı) gösterir, öbür sekmelerin içeriğini kendisi çizer.
 *
 * Ayarlar sekmesi manifestten üretilir (saglayicilar/turler + ortak.json): ekranda olan her alan işçide
 * ya da veritabanında uygulanır. Kayıt admin_saglayici_kaydet ile (sunucu manifeste göre yeniden denetler);
 * her değişiklik geçmişe düşer, geçmişten geri alınabilir.
 */
import React from "react";

import DepoCors from "./DepoCors";
import { apiOku, Bos, Iskelet, siteKoku, type PanelApi } from "@/components/admin/bildirim/ortak";
import { istatistikGetir, kaydet, sina } from "@/components/admin/saglayici/islemler";
import BosDurum from "@/components/admin/ortak/BosDurum";
import OzetKartlari from "@/components/admin/ortak/OzetKartlari";
import { Bolum, CubukGrafik, SeriAdi } from "@/components/admin/ortak/Bolum";
import type { Istatistik } from "@/components/admin/saglayici/tipler";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { ayarDegeri, ayarDenetle, SEMA, type AyarAlani, type SaglayiciTip } from "@/lib/saglayici-sema";
import { hataAcikla, sureOnce } from "@/lib/saglayici/hata-katalogu";
import { GELISMIS_GRUP, GRUP_SIRASI } from "@/lib/saglayici/manifest";
import {
  AyarKarti, AyarSatiri, BolumGezgini, CipSecici, Dugme, EtiketGirdisi, KayitCubugu, MetinGirdisi, RENK, SayiGirdisi, SecenekKartlari, Simge,
  etiketVeBirim, sifirAnlami, type SimgeAdi,
} from "@/components/admin/ayar/kit";
import { ayarAlanlari, DURUM_ROZETI, eksikSirlar, saglayiciDurumu, sonHata, type SaglayiciDurum, type SaglayiciSatiri } from "@/lib/servis-tanim";

export const SEKMELER = [
  ["genel", "Genel"], ["ayarlar", "Ayarlar"], ["saglik", "Sağlık ve kota"], ["gunluk", "Çalışma günlüğü"],
] as const;
/* 67: yapay zekâ servisinin kendi sayfası var (ai/AiSayfasi: Bağlantı sekmesi buradaki bölümleri kullanır) */
export type Sekme = (typeof SEKMELER)[number][0];
export const sekmeMi = (x: unknown): x is Sekme => SEKMELER.some(([k]) => k === x);

export type Satir = SaglayiciSatiri & { sirlar?: Array<{ alan: string; cozulebilir?: boolean; ipucu?: string; guncellendi?: string }> };
interface Nabiz { canli?: boolean; son?: string | null; sn?: number | null }
export interface SaglayiciDb { saglayicilar?: Satir[]; isciNabiz?: Nabiz | null; settings?: { domain?: unknown } | null }
type Db = SaglayiciDb;

/** Sayfanın sağlayıcıları (sıra = öncelik) */
export function saglayiciSatirlari(db: SaglayiciDb, idler: readonly string[]): Satir[] {
  return idler.map((id) => (db.saglayicilar ?? []).find((x) => x.id === id)).filter((x): x is Satir => !!x);
}

const R = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", gri: "#454745", soluk: "#6A6C6A", zemin: "var(--kb-notr-acik, #F6F7F4)", cizgi: "#E8EAE5", kirmizi: "#A11F26", sari: "#6B4500" };
/* 67: Bildirimler › Genel bakış'taki bölüm kartıyla aynı (ortak/Bolum) */
const kart: React.CSSProperties = {
  background: "#fff", border: `1px solid ${R.cizgi}`, borderRadius: 24, padding: 22, display: "flex", flexDirection: "column", gap: 18, minWidth: 0,
};
const dugme = (tur: "ana" | "ikincil" | "tehlike" = "ikincil"): React.CSSProperties => ({
  height: 40, padding: "0 16px", borderRadius: 999, border: "none", cursor: "pointer", whiteSpace: "nowrap", fontSize: 14, fontWeight: 600,
  background: tur === "ana" ? R.acik : tur === "tehlike" ? "#FBE6E7" : "var(--kb-notr, #EDF0EA)", color: tur === "tehlike" ? R.kirmizi : R.koyu,
});
const TON: Record<SaglayiciDurum, [string, string]> = {
  "Bağlı": ["var(--kb-basari-zemin, #E2F6D5)", "var(--kb-basari-yazi, #163300)"], "Hata": ["#FBE6E7", "#A8200D"], "Bot yok": ["#FFF1D1", R.sari], "Duraklatıldı": ["#FFF1D1", R.sari],
  "Taslak": ["var(--kb-notr, #EDF0EA)", R.gri], "Kaydedildi": ["#E6F0FF", "#1A3D8F"], "Sınanıyor": ["#E6F0FF", "#1A3D8F"], "Bağlanmadı": ["var(--kb-notr, #EDF0EA)", R.gri],
};
const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const zaman = (iso: string | null | undefined): string => {
  if (!iso) return "—";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "—";
  const sn = Math.round((Date.now() - t) / 1000);
  if (sn < 0) return new Date(t).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
  if (sn < 3600 * 24) return sureOnce(sn);
  return new Date(t).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" });
};
const sayi = (n: number) => Number(n || 0).toLocaleString("tr-TR");

function yenileOku(x: unknown): () => void {
  const y = (x as { yenile?: unknown } | null | undefined)?.yenile;
  return typeof y === "function" ? (y as () => void) : () => undefined;
}

export function Rozet({ durum }: { durum: SaglayiciDurum }) {
  const [bg, fg] = TON[durum];
  return (
    <span style={{ height: 26, padding: "0 10px", borderRadius: 999, background: bg, color: fg, fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}>
      {DURUM_ROZETI[durum]}
    </span>
  );
}

/** Kod ve iletiden hata açıklaması: ne oldu · neden · ne yapmalı (kod ikincil) */
export function HataKutusu({ kod, ileti }: { kod: string | null | undefined; ileti: string | null | undefined }) {
  const H = hataAcikla(kod, ileti);
  return (
    /* yama 317: kısa — ne oldu ve ne yapılmalı; neden ve kod "Ayrıntı"da */
    <div role="alert" style={{ display: "flex", flexDirection: "column", gap: 4, padding: "14px 16px", borderRadius: 16, background: "#FBE6E7", color: "#5E1014" }}>
      <strong style={{ fontSize: 15 }}>{H.ne}</strong>
      <span style={{ fontSize: 14, lineHeight: 1.45 }}>{H.yapilacak}</span>
      <details style={{ fontSize: 13 }}>
        <summary style={{ cursor: "pointer", fontWeight: 600, color: "#8A3A3F", width: "fit-content" }}>Ayrıntı</summary>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, paddingTop: 6 }}>
          <span style={{ lineHeight: 1.45 }}>{H.neden}</span>
          <span style={{ fontSize: 12, color: "#8A3A3F", fontFamily: "ui-monospace,Menlo,monospace", overflowWrap: "anywhere" }}>
            {H.kod}{H.ayrinti ? ` · ${H.ayrinti}` : ""}
          </span>
        </div>
      </details>
    </div>
  );
}

/* ── Genel: yalnız sorun varken görünen durum uyarısı (35) ─────────────
   Çalışan sağlayıcıda kart yok (başlıktaki rozet ve anahtar yeter); hata, işçi yanıtı yok ya da eksik bilgi
   varsa ne olduğu ve ne yapılacağı (Sına / Bilgileri tamamla) görünür. */
export function DurumUyarisi({ s, nabiz, api, duzenle, yenile, adli }: {
  s: Satir; nabiz: Nabiz | null; api: PanelApi; duzenle: ((id: string) => void) | null; yenile: () => void; adli: boolean;
}) {
  const botCanli = nabiz ? nabiz.canli === true : null;
  const d = saglayiciDurumu(s, botCanli);
  const sh = sonHata(s);
  const [is, setIs] = React.useState(false);
  if (d !== "Hata" && d !== "Bot yok" && d !== "Taslak") return null;
  const sinat = () => {
    const sb = api.sb();
    if (!sb) return;
    setIs(true);
    sina(sb, s.id).then((k) => {
      const r = k.sonuc ?? {};
      if (r.ok) api.toast("success", `${s.ad} çalışıyor`, r.sure_ms ? `${r.sure_ms} ms` : "");
      else { const H = hataAcikla(r.kod, r.ileti); api.toast("error", `${s.ad}: ${H.ne}`, `${H.yapilacak} (${H.kod})`); }
      yenile();
    }, (e: unknown) => api.toast("error", "Sınanamadı", hata(e))).finally(() => setIs(false));
  };
  const eksik = eksikSirlar(s);
  const etiket = (ad: string) => SEMA[s.tip as SaglayiciTip]?.sirlar.find((x) => x.ad === ad)?.etiket ?? ad;
  return (
    <section aria-label="Durum" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {adli ? <span style={{ fontSize: 14, fontWeight: 700, color: R.gri }}>{s.ad}</span> : null}
      {d === "Taslak" ? (
        <div role="status" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", padding: "14px 16px", borderRadius: 16, background: "#FFF1D1", color: R.sari }}>
          <span style={{ flex: "1 1 220px", fontSize: 14, fontWeight: 600 }}>Eksik bilgi: {eksik.map(etiket).join(", ")}</span>
          {duzenle ? <button type="button" style={dugme("ana")} onClick={() => duzenle(s.id)}>Bilgileri tamamla</button> : null}
        </div>
      ) : (
        <>
          {d === "Bot yok"
            ? <HataKutusu kod="ISCI_YANIT_YOK" ileti={nabiz?.son ? `Son nabız ${sureOnce(nabiz.sn)}.` : "Hiç nabız gelmedi."} />
            : sh ? <HataKutusu kod={sh.kod} ileti={sh.ileti} /> : null}
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {d === "Hata" && sh?.an ? <span style={{ flex: 1, fontSize: 12, color: R.soluk }}>{zaman(sh.an)} · art arda {sayi(s.ardisik_hata ?? 0)}</span> : <span style={{ flex: 1 }} />}
            <button type="button" style={dugme("ana")} disabled={is} onClick={sinat}>{is ? "Sınanıyor…" : "Yeniden sına"}</button>
          </div>
        </>
      )}
    </section>
  );
}

/* ── Ayarlar (manifestten) ──────────────────────────────────────────
   36: açıklama metni ve "Genel ayar / Özel" seçimi yok. Gruplar simgeli kartlar; aç/kapa satırları, yan yana seçenek
   kartları, birimli sayı alanları ("0 = sınırsız" gibi alanlarda yer tutucu), kodlar için çipler, kelime listeleri için
   etiketler. Doğrulama hatası ve önemli uyarılar satırın altında her zaman görünür. */
const GRUP_SIMGE: Record<string, SimgeAdi> = {
  "Bağlantı": "baglanti", "Çekim": "cekim", "Filtre": "filtre", "Medya": "gorsel", "Görsel": "gorsel", "Video": "video",
  "Yayın": "yayin", "Kota": "kota", "Çalışma": "calisma", "Gönderim": "gonderim", "Model": "model", "Güvenlik": "kalkan",
  "Hesap varsayılanları": "hesap",
};
const grupSimgesi = (g: string): SimgeAdi => GRUP_SIMGE[g] ?? "diger";
const grupKimligi = (sid: string, g: string) => `ayar-${sid}-${g.toLocaleLowerCase("tr").replace(/[^a-z0-9çğıöşü]+/g, "-")}`;

/** 68: fotoğraf/video ve kalitenin tek yeri servis; yalnız botun ana anahtarı (Ayarlar › Haber botu › Durum) kapalıysa uyarı */
interface GenelMedya { media_enabled: boolean }
const kodListesi = (v: unknown): string[] => String(v ?? "").split(",").map((x) => x.trim()).filter((x) => /^\d{1,4}$/.test(x));

function AlanDenetimi({ a, deger, degis, hata: hm, genel, botaGit }: {
  a: AyarAlani; deger: unknown; degis: (v: unknown) => void; hata: string | null; genel: GenelMedya | null; botaGit?: () => void;
}) {
  const [baslik, birim] = etiketVeBirim(a.etiket);
  const sifir = a.tur === "sayi" && (a.alt ?? 0) === 0 ? sifirAnlami(a.ipucu) : null;
  if (a.tur === "anahtar") {
    const acik = deger === true || deger === "true";
    let uyari: React.ReactNode = null;
    if (genel && acik && (a.ad === "fotograf" || a.ad === "video") && !genel.media_enabled) {
      uyari = (
        <>
          Botta fotoğraf ve video indirme kapalı.{" "}
          {botaGit ? <button type="button" onClick={botaGit} style={{ border: "none", background: "none", padding: 0, color: "inherit", font: "inherit", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 3, cursor: "pointer" }}>Aç</button> : null}
        </>
      );
    }
    return <AyarSatiri baslik={baslik} uyari={hm ?? uyari} denetim={<Dugme acik={acik} etiket={a.etiket} degis={(v) => degis(v)} />} />;
  }
  if (a.tur === "secim" && (a.secenekler?.length ?? 0) <= 6) {
    const secenekler = (a.secenekler ?? []).map((o) => ({ deger: o.deger, etiket: o.etiket, alt: o.aciklama }));
    return (
      <AyarSatiri baslik={baslik} uyari={hm}
        alt={<SecenekKartlari etiket={a.etiket} deger={String(deger ?? "")} secenekler={secenekler} degis={(v) => degis(v)} enDar={secenekler.length > 4 ? 110 : 140} />} />
    );
  }
  if (a.tur === "secim") {
    return (
      <AyarSatiri baslik={baslik} uyari={hm} denetim={
        <select aria-label={a.etiket} value={String(deger ?? "")} onChange={(e) => degis(e.target.value)}
          style={{ height: 44, padding: "0 12px", borderRadius: 12, border: `1px solid ${RENK.kenar}`, background: "#fff", fontSize: 15, color: RENK.yazi, maxWidth: "100%" }}>
          {(a.secenekler ?? []).map((o) => <option key={o.deger} value={o.deger}>{o.etiket}</option>)}
        </select>
      } />
    );
  }
  if (a.tur === "sayi") {
    const n = deger === "" || deger === null || deger === undefined ? "" : Number(deger);
    /* "0 = sınırsız": 0 ya da boş yer tutucuyla gösterilir, sayı yazılınca sınır olur */
    const gosterilen = sifir && (n === "" || Number(n) === 0) ? "" : (n === "" || Number.isFinite(n) ? n : "");
    return (
      <AyarSatiri baslik={baslik} uyari={hm} denetim={
        <SayiGirdisi etiket={a.etiket} deger={gosterilen} birim={birim} alt={a.alt} ust={a.ust} hata={null}
          yerTutucu={sifir ? sifir[0] : undefined} degis={(v) => degis(sifir && v === "" ? 0 : v)} genislik={birim && birim.length > 2 ? 160 : 140} />
      } />
    );
  }
  if (a.tur === "kodlar" && a.secenekler?.length) {
    const secili = kodListesi(deger);
    const bilinen = new Set(a.secenekler.map((o) => o.deger));
    const secenekler = [...a.secenekler, ...secili.filter((k) => !bilinen.has(k)).map((k) => ({ deger: k, etiket: `Kod ${k}` }))];
    const hepsiOlur = /boş\s*=\s*hepsi/i.test(a.ipucu ?? "");
    return (
      <AyarSatiri baslik={baslik} uyari={hm}
        alt={<CipSecici etiket={a.etiket} secenekler={secenekler} secili={secili} hepsi={hepsiOlur ? "Hepsi" : undefined}
          degis={(l) => { if (!l.length && !hepsiOlur) return; degis(secenekler.map((o) => o.deger).filter((k) => l.includes(k)).join(",")); }} />} />
    );
  }
  if (a.tur === "liste") {
    return <AyarSatiri baslik={baslik} uyari={hm} alt={<EtiketGirdisi etiket={a.etiket} deger={String(deger ?? "")} degis={(v) => degis(v)} yerTutucu={a.yerTutucu ?? "Kelime yaz, Enter"} />} />;
  }
  return (
    <AyarSatiri baslik={baslik} alt={
      <MetinGirdisi etiket={a.etiket} deger={deger == null ? "" : String(deger)} degis={(v) => degis(v)} hata={hm}
        tur={a.tur === "eposta" ? "email" : a.tur === "url" ? "url" : "text"} yerTutucu={a.yerTutucu ?? (a.tur === "kodlar" ? "Virgülle ayrılmış sayılar" : "")} />
    } />
  );
}

export function BaglantiAyarlari({ s, api, yenile }: { s: Satir; api: PanelApi; yenile: () => void }) {
  const A = ayarAlanlari(s.tip as SaglayiciTip).ayarlar;
  const [taslak, setTaslak] = React.useState<Record<string, unknown>>({});
  const [hatalar, setHatalar] = React.useState<Record<string, string>>({});
  const [kayit, setKayit] = React.useState(false);
  const [sunucuHatasi, setSunucuHatasi] = React.useState<string | null>(null);
  const [genel, setGenel] = React.useState<GenelMedya | null>(null);
  const [gelismisAcik, setGelismisAcik] = React.useState(false);
  const haberMi = SEMA[s.tip as SaglayiciTip]?.hizmet === "haber";
  React.useEffect(() => { setTaslak({}); setHatalar({}); setSunucuHatasi(null); }, [s.id]);
  React.useEffect(() => {
    if (!haberMi) return;
    const sb = api.sb();
    if (!sb) return;
    let iptal = false;
    void Promise.resolve(sb.from("bot_settings").select("media_enabled").maybeSingle())
      .then(({ data }) => { if (!iptal && data) setGenel(data as GenelMedya); }, () => undefined);
    return () => { iptal = true; };
  }, [haberMi, api]);
  const kayitli = (a: AyarAlani) => ayarDegeri(s.ayar ?? {}, a);
  const deger = (a: AyarAlani) => (a.ad in taslak ? taslak[a.ad] : kayitli(a));
  const degisen = A.filter((a) => a.ad in taslak && String(taslak[a.ad] ?? "") !== String(kayitli(a) ?? ""));
  const gruplar = new Map<string, AyarAlani[]>();
  for (const a of A) {
    const g = a.grup ?? "Diğer";
    gruplar.set(g, [...(gruplar.get(g) ?? []), a]);
  }
  const sira = [...gruplar.keys()].sort((x, y) => {
    const ix = GRUP_SIRASI.indexOf(x), iy = GRUP_SIRASI.indexOf(y);
    return (ix < 0 ? 99 : ix) - (iy < 0 ? 99 : iy);
  });
  const vazgec = () => { setTaslak({}); setHatalar({}); setSunucuHatasi(null); };
  const kaydetTikla = async (): Promise<boolean> => {
    const h: Record<string, string> = {};
    for (const a of degisen) {
      const m = ayarDenetle(a, taslak[a.ad]);
      if (m) h[a.ad] = m;
    }
    setHatalar(h);
    if (Object.keys(h).length) { setSunucuHatasi("İşaretli alanları düzelt."); return false; }
    const sb = api.sb();
    if (!sb) return false;
    setKayit(true);
    setSunucuHatasi(null);
    const yama = Object.fromEntries(degisen.map((a) => [a.ad, taslak[a.ad]]));
    try {
      await kaydet(sb, { id: s.id, ayar: { ...(s.ayar ?? {}), ...yama } });
      api.toast("success", "Ayarlar kaydedildi", s.ad);
      setTaslak({});
      yenile();
      return true;
    } catch (e: unknown) {
      setSunucuHatasi(hata(e));
      return false;
    } finally {
      setKayit(false);
    }
  };
  if (!A.length) return <section style={kart}><Bos baslik="Ayar yok" metin="Bu sağlayıcının bağlantı dışında ayarı yok." /></section>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }} aria-label="Ayarlar">
      {/* 68: "Tüm kaynaklar için genel ayarlar" yok — kaynağın ayarlarının tek yeri bu sayfa */}
      {sira.filter((g) => g !== GELISMIS_GRUP).length > 3 ? (
        <BolumGezgini bolumler={sira.filter((g) => g !== GELISMIS_GRUP).map((g) => ({ id: grupKimligi(s.id, g), ad: g, simge: grupSimgesi(g) }))} />
      ) : null}
      {sira.map((g) => {
        /* 36: "Gelişmiş" kapalı başlar; içinde değişiklik ya da hata varsa açık */
        if (g === GELISMIS_GRUP && !gelismisAcik && !(gruplar.get(g) ?? []).some((a) => a.ad in taslak || a.ad in hatalar)) {
          return (
            <button key={g} type="button" aria-expanded={false} onClick={() => setGelismisAcik(true)}
              style={{ ...dugme(), alignSelf: "flex-start", height: 44, display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Simge ad="diger" boyut={16} />{g}
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
            </button>
          );
        }
        return (
          <AyarKarti key={g} id={grupKimligi(s.id, g)} simge={grupSimgesi(g)} baslik={g}>
            {(gruplar.get(g) ?? []).map((a) => (
              <AlanDenetimi key={a.ad} a={a} deger={deger(a)} hata={hatalar[a.ad] ?? null} genel={genel} botaGit={() => api.go("settings", "tab:bot")}
                degis={(v) => { setTaslak((t) => ({ ...t, [a.ad]: v })); setHatalar((h) => { if (!(a.ad in h)) return h; const n = { ...h }; delete n[a.ad]; return n; }); }} />
            ))}
          </AyarKarti>
        );
      })}
      <KayitCubugu sayi={degisen.length} mesgul={kayit} kaydet={kaydetTikla} vazgec={vazgec} hata={sunucuHatasi} />
    </div>
  );
}

/* ── Sağlık ve kota ───────────────────────────────────────────────── */
function bugunBaslangic(): number {
  const g = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  return Date.parse(`${g}T00:00:00+03:00`);
}

export function SaglikKota({ s, api }: { s: Satir; api: PanelApi }) {
  const [v, setV] = React.useState<Istatistik | null | undefined>(undefined);
  React.useEffect(() => {
    let iptal = false;
    const sb = api.sb();
    setV(undefined);
    if (!sb) { setV(null); return; }
    istatistikGetir(sb, s.id, 1).then((r) => { if (!iptal) setV(r); }, () => { if (!iptal) setV(null); });
    return () => { iptal = true; };
  }, [s.id, api]);
  if (v === undefined) return <section style={kart}><Iskelet satir={3} /></section>;
  if (v === null) return <section style={kart}><Bos baslik="Ölçüm okunamadı" metin="Biraz sonra yeniden deneyin." /></section>;
  const saat = (v.saatlik ?? []).slice(-24);
  const o = v.ozet;
  const basari = o.istek ? (o.basarili / o.istek) * 100 : null;
  const bugun = saat.filter((x) => Date.parse(x.saat) >= bugunBaslangic()).reduce((t, x) => t + Number(x.istek || 0), 0);
  const tavan = Number((s.ayar ?? {}).gunluk_istek_tavani ?? 0) || 0;
  const tavanVar = SEMA[s.tip as SaglayiciTip]?.ayarlar.some((a) => a.ad === "gunluk_istek_tavani") ?? false;
  /* 68: Genel sekmesiyle aynı tasarım — özet kartları (sıfır "0", tire yok) ve başlıklı, açıklamalı saatlik grafik */
  const saatAdi = (iso: string) => new Date(iso).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });
  const gunler = saat.map((x, i) => {
    const istek = Number(x.istek || 0), hata = Number(x.hata || 0);
    return { anahtar: x.saat, etiket: i === saat.length - 1 ? "Şimdi" : saatAdi(x.saat), a: Math.max(0, istek - hata), b: hata,
      ipucu: `${saatAdi(x.saat)} · ${sayi(istek)} istek${hata ? ` · ${sayi(hata)} hata` : ""}` };
  });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }} aria-label="Sağlık ve kota">
      <OzetKartlari etiket="Sağlık ve kota" kartlar={[
        { anahtar: "istek", etiket: "Son 24 saat istek", deger: sayi(o.istek), vurgu: true, aciklama: `${sayi(o.hata)} hata`, ikon: "M3 12h4l3-8 4 16 3-8h4" },
        { anahtar: "basari", etiket: "Başarı oranı", deger: `%${(basari ?? 0).toFixed(1).replace(".", ",").replace(/,0$/, "")}`, aciklama: "Son 24 saat",
          ton: "var(--kb-yumusak, #E2F6D5)", ikon: "M5 12.5l4.5 4.5L19 7" },
        { anahtar: "yanit", etiket: "Ortalama yanıt", deger: `${sayi(Math.round(o.ort_ms ?? 0))} ms`, aciklama: "Son 24 saat",
          ton: "var(--kb-notr-acik, #F6F7F4)", ikon: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" },
        ...(tavanVar ? [{ anahtar: "bugun", etiket: "Bugün", deger: sayi(bugun),
          aciklama: tavan ? `Tavan ${sayi(tavan)} · kalan ${sayi(Math.max(0, tavan - bugun))}` : "Tavan yok",
          ton: tavan > 0 && bugun >= tavan ? "#FBE6E7" : "var(--kb-notr-acik, #F6F7F4)", ikon: "M4 19h16M7 16V9M12 16V5M17 16v-4" }] : []),
      ]} />
      <Bolum baslik="Son 24 saat" alt="Saatlik istek" sag={<><SeriAdi renk={R.acik} ad="Başarılı" /><SeriAdi renk="#FFC091" ad="Hatalı" /></>}>
        {gunler.length
          ? <CubukGrafik gunler={gunler} renkA={R.acik} renkB="#FFC091" yukseklik={170}
              ozet={`Son 24 saatte ${sayi(o.istek)} istek, ${sayi(o.hata)} hata`} />
          : <BosDurum kucuk simge="satellite" baslik="Henüz istek yok" />}
      </Bolum>
    </div>
  );
}

/* ── Çalışma günlüğü ──────────────────────────────────────────────── */
interface GunlukSatiri { tur: "hata" | "duzeldi" | "sinama"; kod?: string | null; ileti?: string | null; an: string; ok?: boolean | null; durum?: string; sure_ms?: number | null }

export function CalismaGunlugu({ s, api }: { s: Satir; api: PanelApi }) {
  const [v, setV] = React.useState<GunlukSatiri[] | null | undefined>(undefined);
  React.useEffect(() => {
    let iptal = false;
    const sb = api.sb();
    setV(undefined);
    if (!sb) { setV(null); return; }
    void Promise.resolve(sb.rpc("admin_saglayici_gunluk", { p_id: s.id, p_sinir: 60 })).then(({ data, error }) => {
      if (!iptal) setV(error ? null : ((data ?? []) as GunlukSatiri[]));
    }, () => { if (!iptal) setV(null); });
    return () => { iptal = true; };
  }, [s.id, api]);
  if (v === undefined) return <section style={kart}><Iskelet satir={4} /></section>;
  if (v === null) return <section style={kart}><Bos baslik="Günlük okunamadı" metin="Biraz sonra yeniden deneyin." /></section>;
  if (!v.length) return <section style={kart}><BosDurum kucuk simge="satellite" baslik="Henüz kayıt yok" /></section>;
  return (
    <section style={{ ...kart, padding: 8, gap: 0 }} aria-label="Çalışma günlüğü">
      <span style={{ fontSize: 18, fontWeight: 600, padding: "12px 12px 8px" }}>Çalışma günlüğü</span>
      {v.map((x, i) => {
        const hataMi = x.tur === "hata" || (x.tur === "sinama" && x.ok === false);
        const H = hataMi ? hataAcikla(x.kod ?? null, x.ileti ?? null) : null;
        const baslik = x.tur === "duzeldi" ? "Düzeldi: sağlayıcı yeniden çalışıyor"
          : x.tur === "sinama" ? (x.ok ? "Sınama başarılı" : x.durum === "bekliyor" || x.durum === "calisiyor" ? "Sınama sürüyor" : `Sınama başarısız: ${H?.ne ?? ""}`)
          : `Hata: ${H?.ne ?? ""}`;
        return (
          <div key={`${x.an}-${i}`} style={{ display: "flex", gap: 12, padding: "10px 12px", borderTop: i ? `1px solid ${R.cizgi}` : "none", alignItems: "flex-start" }}>
            <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 999, marginTop: 6, flex: "none", background: hataMi ? "#CB272F" : x.tur === "duzeldi" || x.ok ? R.acik : "#C9CCC5" }} />
            <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{baslik}</span>
              {H ? <span style={{ fontSize: 13, color: R.gri }}>{H.yapilacak}</span> : null}
              {H ? <span style={{ fontSize: 12, color: R.soluk, fontFamily: "ui-monospace,Menlo,monospace", overflowWrap: "anywhere" }}>{H.kod}{H.ayrinti ? ` · ${H.ayrinti}` : ""}</span> : null}
            </span>
            <span style={{ fontSize: 12, color: R.gri, whiteSpace: "nowrap", textAlign: "right" }}>
              {zaman(x.an)}{x.sure_ms ? <><br />{sayi(Math.round(x.sure_ms))} ms</> : null}
            </span>
          </div>
        );
      })}
    </section>
  );
}

/* ── kök ──────────────────────────────────────────────────────────── */
export default function SaglayiciSekmeleri(props: { db?: unknown; api?: unknown; idler?: unknown; sekme?: unknown; sec?: unknown; duzenle?: unknown }) {
  const api = apiOku(props.api);
  const db = (props.db ?? {}) as Db;
  const idler = Array.isArray(props.idler) ? props.idler.filter((x): x is string => typeof x === "string") : [];
  const satirlar = saglayiciSatirlari(db, idler);
  const [ic, setIc] = React.useState<Sekme>("genel");
  const sekme: Sekme = sekmeMi(props.sekme) ? props.sekme : ic;
  const sec = (k: Sekme) => { setIc(k); if (typeof props.sec === "function") (props.sec as (k: string) => void)(k); };
  const saglayiciBolumu = sekme !== "genel";
  const [secili, setSecili] = React.useState<string | null>(null);
  const s = satirlar.find((x) => x.id === secili) ?? satirlar[0] ?? null;
  const duzenle = typeof props.duzenle === "function" ? (props.duzenle as (id: string) => void) : null;
  const yenile = yenileOku(props.api);
  if (!api) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div role="tablist" aria-label="Sağlayıcı" style={{ display: "flex", gap: 4, padding: 4, borderRadius: 999, background: "var(--kb-notr, #EDF0EA)", overflowX: "auto", width: "fit-content", maxWidth: "100%" }}>
        {SEKMELER.map(([k, ad]) => (
          <button key={k} type="button" role="tab" aria-selected={sekme === k} onClick={() => sec(k)}
            style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", cursor: "pointer", whiteSpace: "nowrap", fontSize: 14, fontWeight: 600,
              background: sekme === k ? R.koyu : "transparent", color: sekme === k ? "#fff" : R.koyu }}>
            {ad}
          </button>
        ))}
      </div>
      {satirlar.length > 1 && saglayiciBolumu ? (
        <div role="radiogroup" aria-label="Sağlayıcı seç" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {satirlar.map((x, i) => (
            <button key={x.id} type="button" role="radio" aria-checked={s?.id === x.id} onClick={() => setSecili(x.id)}
              style={{ height: 34, padding: "0 14px", borderRadius: 999, cursor: "pointer", fontSize: 13, fontWeight: 600,
                border: `1px solid ${s?.id === x.id ? R.koyu : R.cizgi}`, background: s?.id === x.id ? "var(--kb-acik, #F6FBF1)" : "#fff", color: R.koyu }}>
              {x.ad}{i === 0 ? " · birincil" : ` · yedek ${i}`}
            </button>
          ))}
        </div>
      ) : null}
      {!s ? (
        sekme === "genel" ? null : <section style={kart}><Bos baslik="Sağlayıcı bağlı değil" /></section>
      ) : sekme === "genel" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {satirlar.map((x) => <DurumUyarisi key={x.id} s={x} nabiz={db.isciNabiz ?? null} api={api} duzenle={duzenle} yenile={yenile} adli={satirlar.length > 1} />)}
          {s.tip === "r2" ? <DepoCors api={api} siteAlani={(typeof db.settings?.domain === "string" && db.settings.domain) || siteKoku()}
            genelAdres={typeof s.ayar?.genel_adres === "string" ? s.ayar.genel_adres : ""} /> : null}
        </div>
      ) : sekme === "ayarlar" ? <BaglantiAyarlari s={s} api={api} yenile={yenile} />
        : sekme === "saglik" ? <SaglikKota s={s} api={api} />
        : <CalismaGunlugu s={s} api={api} />}
    </div>
  );
}
