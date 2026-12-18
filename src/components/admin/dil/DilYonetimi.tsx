"use client";
/**
 * Ayarlar › Dil (yama 314) — sitenin dilleri.
 *
 * Kodda yalnız Türkçe var (temel dil). Yönetici istediği dili ekler (taslak açılır),
 * yapay zekâyla çevirtir, makine çevirilerini inceler ya da elle düzeltir, yayınlar,
 * varsayılan yapar, siler. Site dili kod değişmeden tanır (yön, adres, tarih biçimi).
 *
 * Uçlar: admin_diller · admin_dil_ekle · admin_dil_guncelle · admin_dil_sil ·
 * admin_dil_metinleri · admin_metin_kaydet · admin_metin_dil_temizle ·
 * admin_dil_cevir · admin_dil_ceviri_iptal · admin_dil_incelendi.
 */
import React from "react";

import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { apiOku, Iskelet, type PanelApi } from "@/components/admin/bildirim/ortak";
import DilEklePenceresi from "./DilEklePenceresi";
import {
  bolumAdi, disaAktar, gorunenMetinler, iceAktarimCoz, isAsamasi, isSuruyor, metinleriOku, ozetOku, tamamlanma, yzDurumu,
  yerTutucuUyumlu, yolDegisikligi, YOL_GRUPLARI,
  type CeviriIsi, type DilOzeti, type DilSatiri, type MetinSatiri, type YzDurumu as YzHali,
} from "@/lib/dil-yonetimi";

type Ton = "danger" | "neutral";
type Onay = (baslik: string, metin: string, dugme: string, tamam: () => void, ton?: Ton) => void;

function onayOku(x: unknown): Onay {
  const c = (x as { confirm?: unknown } | null | undefined)?.confirm;
  if (typeof c === "function") return c as Onay;
  return (baslik, metin, _d, tamam) => { if (typeof window !== "undefined" && window.confirm(`${baslik}\n\n${metin}`)) tamam(); };
}

const hata = (e: unknown): string =>
  hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));

const R = { koyu: "#163300", acik: "#9FE870", gri: "#454745", soluk: "#6A6C6A", zemin: "#F6F7F4", cizgi: "#E8EAE5", kirmizi: "#A8200D", sari: "#DF8700" };

const dugme = (tur: "ana" | "ikincil" | "tehlike" = "ikincil"): React.CSSProperties => ({
  height: 42, padding: "0 18px", borderRadius: 999, border: "none", cursor: "pointer", whiteSpace: "nowrap",
  fontSize: 14, fontWeight: 600,
  background: tur === "ana" ? R.acik : tur === "tehlike" ? "#FBE6E7" : "#EDF0EA",
  color: tur === "tehlike" ? "#A11F26" : R.koyu,
});

const girdi: React.CSSProperties = {
  width: "100%", minWidth: 0, height: 44, padding: "0 14px", borderRadius: 12, border: `1px solid ${R.cizgi}`,
  background: "#fff", fontSize: 14, color: "#0E0F0C", outline: "none",
};

/* Panelde 62 ülkenin bayrağı var; olmayan bayrakta (ya da bayrak seçilmemişse) dil kodu rozeti */
function Bayrak({ d, boy = 40 }: { d: Pick<DilSatiri, "kod" | "bayrak">; boy?: number }) {
  const [yok, setYok] = React.useState(false);
  return d.bayrak && !yok ? (
    <img src={`/assets/flags/${d.bayrak}.svg`} alt="" width={boy} height={boy}
      style={{ width: boy, height: boy, borderRadius: 999, objectFit: "cover", flex: "none", background: "#EDF0EA" }}
      onError={() => setYok(true)} />
  ) : (
    <span aria-hidden style={{ width: boy, height: boy, borderRadius: 999, background: "#EDF0EA", color: R.koyu, display: "grid", placeItems: "center", fontSize: boy * 0.32, fontWeight: 800, flex: "none" }}>
      {d.kod.toUpperCase()}
    </span>
  );
}

function Rozet({ d }: { d: DilSatiri }) {
  const [metin, bg, fg] = d.varsayilan ? ["Varsayılan", R.koyu, R.acik] : d.durum === "yayinda" ? ["Yayında", "#E2F6D5", R.koyu] : ["Taslak", "#FFF1D1", "#6B4500"];
  return <span style={{ padding: "2px 10px", borderRadius: 999, background: bg, color: fg, fontSize: 12, fontWeight: 700, whiteSpace: "nowrap" }}>{metin}</span>;
}

function Cubuk({ yuzde, renk }: { yuzde: number; renk: string }) {
  return (
    <span style={{ flex: 1, maxWidth: 260, height: 6, borderRadius: 999, background: "#E3E6E0", overflow: "hidden" }}>
      <span style={{ display: "block", height: "100%", width: `${yuzde}%`, background: renk, transition: "width .3s" }} />
    </span>
  );
}

function Uyari({ ton, children }: { ton: "bilgi" | "uyari" | "hata"; children: React.ReactNode }) {
  const [bg, fg] = ton === "hata" ? ["#FFF1F0", R.kirmizi] : ton === "uyari" ? ["#FFF1D1", "#6B4500"] : [R.zemin, R.gri];
  return <div role={ton === "hata" ? "alert" : undefined} style={{ padding: "12px 14px", borderRadius: 14, background: bg, color: fg, fontSize: 13, lineHeight: 1.5 }}>{children}</div>;
}

/** 36: yapay zekâ çeviriye hazır değilse ne yapılacağı (bağlı değil → Bağla, kapalı → Aç) */
function YzUyarisi({ api, hal, yenile }: { api: PanelApi; hal: YzHali; yenile: () => Promise<DilOzeti | null> }) {
  const [mesgul, setMesgul] = React.useState(false);
  if (hal === "hazir") return null;
  const ac = async () => {
    const sb = api.sb();
    if (!sb || mesgul) return;
    setMesgul(true);
    try {
      const { error } = await sb.rpc("admin_update_ai", { p_patch: { is_enabled: true } });
      if (error) throw error;
      api.toast("success", "Yapay zekâ açıldı");
      await yenile();
    } catch (e) {
      api.toast("error", "Açılamadı", hata(e));
    } finally {
      setMesgul(false);
    }
  };
  return (
    <div role="status" style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 10px 10px 18px", borderRadius: 999, background: "#FFF1D1", color: "#6B4500", fontSize: 14, fontWeight: 600 }}>
      <span style={{ flex: 1 }}>{hal === "kapali" ? "Yapay zekâ kapalı" : "Yapay zekâ bağlı değil"}</span>
      {hal === "kapali"
        ? <button type="button" disabled={mesgul} onClick={() => void ac()} style={{ ...dugme("ana"), height: 36 }}>{mesgul ? "Açılıyor…" : "Aç"}</button>
        : <button type="button" onClick={() => api.go("serviceDetail", "ai")} style={{ ...dugme("ana"), height: 36 }}>Bağla</button>}
    </div>
  );
}

/** Geçen süre: "1 dk 12 sn" */
function gecenSure(iso: string | null, simdi: number): string | null {
  const t = iso ? Date.parse(iso) : NaN;
  if (!Number.isFinite(t)) return null;
  const sn = Math.max(0, Math.round((simdi - t) / 1000));
  return sn < 60 ? `${sn} sn` : `${Math.floor(sn / 60)} dk ${sn % 60} sn`;
}

/** 36: çeviri sürerken: dolan çubuk + akan ışık, aşama ve geçen süre */
function CeviriIlerlemesi({ is, durdur, mesgul }: { is: CeviriIsi; durdur: () => void; mesgul: boolean }) {
  const [simdi, setSimdi] = React.useState(() => Date.now());
  React.useEffect(() => {
    const z = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(z);
  }, []);
  const a = isAsamasi(is);
  const sure = gecenSure(is.olusturuldu, simdi);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <style>{"@keyframes dilAkis{from{background-position:0 0}to{background-position:48px 0}}@media(prefers-reduced-motion:reduce){.dil-akis{animation:none!important}}"}</style>
      <div role="progressbar" aria-label="Çeviri ilerlemesi" aria-valuemin={0} aria-valuemax={100} aria-valuenow={a.yuzde}
        style={{ position: "relative", height: 14, borderRadius: 999, background: "#EDF0EA", overflow: "hidden" }}>
        <span style={{ position: "absolute", inset: 0, width: `${Math.max(a.yuzde, 6)}%`, borderRadius: 999, background: R.koyu, transition: "width .6s ease" }} />
        <span className="dil-akis" style={{ position: "absolute", inset: 0, width: `${Math.max(a.yuzde, 6)}%`, borderRadius: 999, opacity: 0.35,
          backgroundImage: "linear-gradient(45deg,rgba(255,255,255,.55) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.55) 50%,rgba(255,255,255,.55) 75%,transparent 75%)",
          backgroundSize: "48px 48px", animation: "dilAkis 1s linear infinite" }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span aria-live="polite" style={{ flex: "1 1 220px", fontSize: 14, fontWeight: 600 }}>
          {a.metin}{a.yuzde > 0 ? ` · %${a.yuzde}` : ""}
          {sure ? <span style={{ fontWeight: 500, color: R.soluk }}> · {sure}</span> : null}
        </span>
        <button type="button" style={{ ...dugme(), height: 36 }} disabled={mesgul} onClick={durdur}>Durdur</button>
      </div>
    </div>
  );
}

/* ═══ ana bileşen ═════════════════════════════════════════════════════════ */

export default function DilYonetimi(props: { api?: unknown; db?: unknown }) {
  const api = apiOku(props.api);
  const onay = onayOku(props.api);
  const [ozet, setOzet] = React.useState<DilOzeti | null>(null);
  const [okumaHatasi, setOkumaHatasi] = React.useState<string | null>(null);
  const [secili, setSecili] = React.useState<string | null>(null);

  const oku = React.useCallback(async (): Promise<DilOzeti | null> => {
    const sb = api?.sb();
    if (!sb) return null;
    const { data, error } = await sb.rpc("admin_diller");
    if (error) { setOkumaHatasi(hata(error)); return null; }
    const o = ozetOku(data);
    setOkumaHatasi(null);
    setOzet(o);
    return o;
  }, [api]);

  React.useEffect(() => { void oku(); }, [oku]);

  /* çeviri işi sürerken ilerleme üç saniyede bir */
  const suren = !!ozet?.diller.some((d) => isSuruyor(d.is));
  React.useEffect(() => {
    if (!suren) return;
    const t = setInterval(() => { void oku(); }, 3000);
    return () => clearInterval(t);
  }, [suren, oku]);

  if (!api) return null;
  if (okumaHatasi && !ozet) return <Uyari ton="hata">Diller okunamadı: {okumaHatasi}</Uyari>;
  if (!ozet) return <Iskelet satir={4} />;

  const dil = secili ? ozet.diller.find((d) => d.kod === secili) ?? null : null;
  if (dil) {
    return <DilAyrinti api={api} onay={onay} ozet={ozet} dil={dil} geri={() => setSecili(null)} yenile={oku} sec={setSecili} />;
  }
  return <DilListesi api={api} ozet={ozet} sec={setSecili} yenile={oku} />;
}

/* ═══ liste ═══════════════════════════════════════════════════════════════ */

function DilListesi({ api, ozet, sec, yenile }: { api: PanelApi; ozet: DilOzeti; sec: (k: string) => void; yenile: () => Promise<DilOzeti | null> }) {
  const [ekle, setEkle] = React.useState(false);
  const yayinda = ozet.diller.filter((d) => d.durum === "yayinda").length;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ flex: "1 1 200px", display: "flex", alignItems: "baseline", gap: 10, minWidth: 0 }}>
          <span style={{ fontFamily: "Wise, Inter, sans-serif", fontSize: 26, lineHeight: 1.1 }}>Diller</span>
          <span style={{ fontSize: 14, color: R.soluk }}>{yayinda} yayında</span>
        </span>
        <button type="button" style={dugme("ana")} onClick={() => setEkle(true)} aria-haspopup="dialog">Dil ekle</button>
      </div>

      {ekle && (
        <DilEklePenceresi api={api} ozet={ozet} kapat={() => { setEkle(false); void yenile(); }}
          bitti={(kod) => { setEkle(false); void yenile().then(() => sec(kod)); }} />
      )}

      <YzUyarisi api={api} hal={yzDurumu(ozet)} yenile={yenile} />

      <section style={{ display: "flex", flexDirection: "column", background: "#fff", border: `1px solid ${R.cizgi}`, borderRadius: 24, padding: 6 }}>
        {ozet.diller.map((d) => {
          const y = tamamlanma(d, ozet.temel);
          const temel = d.kod === ozet.temel;
          return (
            <button key={d.kod} type="button" onClick={() => sec(d.kod)}
              style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 14px", borderRadius: 18, border: "none", background: "transparent", cursor: "pointer", textAlign: "left", color: "inherit" }}>
              <Bayrak d={d} />
              <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 16, fontWeight: 700 }}>{d.adTr ?? d.ad}</span>
                  {d.adTr && d.adTr !== d.ad && <span style={{ fontSize: 14, color: R.soluk }} dir={d.yon}>{d.ad}</span>}
                  <Rozet d={d} />
                  {temel && <span style={{ fontSize: 12, color: R.soluk }}>kaynak</span>}
                </span>
                {!temel && (
                  <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Cubuk yuzde={y} renk={y === 100 ? R.koyu : R.sari} />
                    <span style={{ fontSize: 13, color: R.gri }}>
                      {isSuruyor(d.is) ? `Çevriliyor · ${d.is?.yapilan ?? 0} / ${d.is?.toplam ?? 0}` : `%${y}`}
                    </span>
                  </span>
                )}
              </span>
              <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#868685" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}><path d="M9 6l6 6-6 6" /></svg>
            </button>
          );
        })}
      </section>
    </div>
  );
}

/* ═══ dil ayrıntısı ══════════════════════════════════════════════════════ */

type Suzgec = "hepsi" | "eksik" | "makine" | "eski" | "elle";
const SAYFA = 60;

function DilAyrinti({ api, onay, ozet, dil, geri, yenile, sec }: {
  api: PanelApi; onay: Onay; ozet: DilOzeti; dil: DilSatiri; geri: () => void;
  yenile: () => Promise<DilOzeti | null>; sec: (k: string | null) => void;
}) {
  const temel = dil.kod === ozet.temel;
  const [satirlar, setSatirlar] = React.useState<MetinSatiri[] | null>(null);
  const [metinHatasi, setMetinHatasi] = React.useState<string | null>(null);
  const [suzgec, setSuzgec] = React.useState<Suzgec>("hepsi");
  const [bolum, setBolum] = React.useState("Tümü");
  const [ara, setAra] = React.useState("");
  const [goster, setGoster] = React.useState(SAYFA);
  const [mesgul, setMesgul] = React.useState<string | null>(null);
  const [acik, setAcik] = React.useState<"bilgi" | "adres" | null>(null);
  /* yazılan ama henüz kaydedilmemiş metinler (0,7 sn durunca tek çağrıda) */
  const bekleyen = React.useRef<Record<string, string | null>>({});
  const zaman = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [yaziliyor, setYaziliyor] = React.useState(false);

  const metinleriOkut = React.useCallback(async () => {
    const sb = api.sb();
    if (!sb) return;
    const { data, error } = await sb.rpc("admin_dil_metinleri", { p_dil: dil.kod });
    if (error) { setMetinHatasi(hata(error)); return; }
    setMetinHatasi(null);
    setSatirlar(metinleriOku(data));
  }, [api, dil.kod]);

  React.useEffect(() => { setSatirlar(null); void metinleriOkut(); }, [metinleriOkut]);

  /* iş bitince metinler tazelensin */
  const isDurumu = dil.is?.durum;
  const onceki = React.useRef(isDurumu);
  React.useEffect(() => {
    if (onceki.current && onceki.current !== isDurumu && !isSuruyor(dil.is)) void metinleriOkut();
    onceki.current = isDurumu;
  }, [isDurumu, dil.is, metinleriOkut]);

  const kaydetBekleyen = React.useCallback(async () => {
    const sb = api.sb();
    const paket = bekleyen.current;
    bekleyen.current = {};
    zaman.current = null;
    if (!sb || Object.keys(paket).length === 0) { setYaziliyor(false); return; }
    try {
      const { error } = await sb.rpc("admin_metin_kaydet", { p_dil: dil.kod, p_metinler: paket });
      if (error) throw error;
      await yenile();
    } catch (e) {
      api.toast("error", "Metin kaydedilemedi", hata(e));
      void metinleriOkut();
    } finally {
      setYaziliyor(false);
    }
  }, [api, dil.kod, yenile, metinleriOkut]);

  React.useEffect(() => () => { if (zaman.current) { clearTimeout(zaman.current); void kaydetBekleyen(); } }, [kaydetBekleyen]);

  const yaz = (s: MetinSatiri, v: string) => {
    const temeleDondu = temel && v === s.temel;       // boş bırakılan Türkçe yazarken boş görünür, kaydedilince temele döner
    setSatirlar((l) => (l ?? []).map((x) => (x.anahtar !== s.anahtar ? x
      : temeleDondu ? { ...x, ceviri: null, durum: null, eski: false } : { ...x, ceviri: v, durum: "elle", eski: false })));
    if (!yerTutucuUyumlu(s.temel, v)) return;            // değişkenler uymadan kaydedilmez
    bekleyen.current[s.anahtar] = v.trim() === "" || (temel && v === s.temel) ? null : v;
    setYaziliyor(true);
    if (zaman.current) clearTimeout(zaman.current);
    zaman.current = setTimeout(() => { void kaydetBekleyen(); }, 700);
  };

  const rpc = async (ad: string, args: Record<string, unknown>, basari?: [string, string?]): Promise<boolean> => {
    const sb = api.sb();
    if (!sb || mesgul) return false;
    setMesgul(ad);
    try {
      const { error } = await sb.rpc(ad, args);
      if (error) throw error;
      if (basari) api.toast("success", basari[0], basari[1]);
      await yenile();
      return true;
    } catch (e) {
      api.toast("error", "İşlem yapılamadı", hata(e));
      return false;
    } finally {
      setMesgul(null);
    }
  };

  const gorunen = satirlar ? gorunenMetinler(satirlar, dil) : [];
  const eksik = gorunen.filter((s) => !(s.ceviri ?? "").trim()).length;
  const bolumler = ["Tümü", ...Array.from(new Set(gorunen.map((s) => bolumAdi(s.anahtar))))];
  const q = ara.trim().toLocaleLowerCase("tr");
  const suzulmus = gorunen.filter((s) => {
    const v = s.ceviri ?? "";
    if (suzgec === "eksik" && (temel || v.trim())) return false;
    if (suzgec === "makine" && s.durum !== "makine") return false;
    if (suzgec === "eski" && !s.eski) return false;
    if (suzgec === "elle" && s.durum !== "elle") return false;
    if (bolum !== "Tümü" && bolumAdi(s.anahtar) !== bolum) return false;
    return !q || `${s.anahtar} ${s.temel} ${v}`.toLocaleLowerCase("tr").includes(q);
  });

  const yayinla = () => {
    const git = () => void rpc("admin_dil_guncelle", { p: { kod: dil.kod, durum: "yayinda" } },
      [`${dil.adTr ?? dil.ad} yayında`]);
    const kalan = dil.kaynak - dil.cevrilen;
    if (kalan > 0) onay(`${dil.adTr ?? dil.ad} yayınlansın mı?`, `${kalan} metin çevrilmedi; bunlar Türkçe görünür.`, "Yayınla", git, "neutral");
    else git();
  };
  const taslak = () => void rpc("admin_dil_guncelle", { p: { kod: dil.kod, durum: "taslak" } },
    [`${dil.adTr ?? dil.ad} taslakta`]);
  const varsayilanYap = () => onay(`${dil.adTr ?? dil.ad} varsayılan dil olsun mu?`,
    `Ön eksiz adres (/…) bu dile geçer; öteki diller /kod/… ile açılır.`,
    "Varsayılan yap", () => void rpc("admin_dil_guncelle", { p: { kod: dil.kod, varsayilan: true } }, [`Varsayılan dil: ${dil.adTr ?? dil.ad}`]), "neutral");
  const sil = () => onay(`${dil.adTr ?? dil.ad} silinsin mi?`,
    `${dil.degisen} çeviri ve e-posta şablonları silinir. Haber çevirileri kalır.`,
    "Dili sil", async () => { if (await rpc("admin_dil_sil", { p_kod: dil.kod }, [`${dil.adTr ?? dil.ad} silindi`])) sec(null); });
  const cevir = (kapsam: "eksik" | "hepsi") => {
    const git = () => void rpc("admin_dil_cevir", { p_dil: dil.kod, p_kapsam: kapsam },
      ["Çeviri başladı"]);
    if (kapsam === "hepsi") onay("Makine çevirileri yeniden yapılsın mı?", "Elle yazılan ve incelenen metinler değişmez.", "Yeniden çevir", git, "neutral");
    else git();
  };
  const incelendi = () => onay(`${dil.makine} makine çevirisi incelendi sayılsın mı?`,
    "Yeniden çeviride değişmezler.", "İncelendi say",
    () => void rpc("admin_dil_incelendi", { p_dil: dil.kod, p_anahtarlar: null }, ["Makine çevirileri incelendi"]));
  const geriAl = () => onay(temel ? "Türkçe değişiklikler geri alınsın mı?" : "Elle yazılan çeviriler kaldırılsın mı?",
    temel ? `${dil.degisen} metin ilk hâline döner.` : "Elle yazılan çeviriler silinir.",
    "Geri al", async () => { if (await rpc("admin_metin_dil_temizle", { p_dil: dil.kod }, ["Değişiklikler geri alındı"])) void metinleriOkut(); });

  const indir = () => {
    if (!satirlar) return;
    try {
      const veri = disaAktar(dil.kod, dil.ad, gorunen, temel);
      const url = URL.createObjectURL(new Blob([JSON.stringify(veri, null, 2)], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url; a.download = `${dil.kod}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch {
      api.toast("error", "Dosya indirilemedi", "Tarayıcı indirmeye izin vermedi.");
    }
  };
  const yukle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dosya = e.target.files?.[0];
    e.target.value = "";
    if (!dosya || !satirlar) return;
    const r = new FileReader();
    r.onerror = () => api.toast("error", "Dosya okunamadı");
    r.onload = () => {
      const c = iceAktarimCoz(String(r.result ?? ""), gorunen);
      if ("hata" in c) { api.toast("error", "Dosya yüklenemedi", c.hata); return; }
      if (c.dil && c.dil !== dil.kod) { api.toast("error", "Dosya başka bir dilin", `Dosyadaki dil: ${c.dil.toUpperCase()}. ${dil.adTr ?? dil.ad} sayfasında ${dil.kod.toUpperCase()} dosyası yükle.`); return; }
      const uygun = Object.fromEntries(Object.entries(c.metinler).filter(([k]) => !c.uyumsuz.includes(k)));
      const n = Object.keys(uygun).length;
      if (!n) { api.toast("info", "Yüklenecek metin yok", c.uyumsuz.length ? `${c.uyumsuz.length} metinde değişkenler ({…}) Türkçesiyle uyuşmuyor.` : "Dosyadaki anahtarlar sitedekilerle eşleşmiyor."); return; }
      onay(`${n} metin yüklensin mi?`,
        [`Eşleşen ${n} metin elle yazılmış sayılır.`, c.uyumsuz.length ? `${c.uyumsuz.length} metin değişkenleri uyuşmadığı için atlandı.` : "", c.bilinmeyen.length ? `${c.bilinmeyen.length} tanınmayan anahtar yok sayıldı.` : ""].filter(Boolean).join(" "),
        "Yükle", async () => {
          const sb = api.sb();
          if (!sb) return;
          const giris = Object.entries(uygun);
          try {
            for (let i = 0; i < giris.length; i += 2000) {
              const { error } = await sb.rpc("admin_metin_kaydet", { p_dil: dil.kod, p_metinler: Object.fromEntries(giris.slice(i, i + 2000)) });
              if (error) throw error;
            }
            api.toast("success", "Çeviri dosyası yüklendi", `${n} metin işlendi`);
            await yenile(); void metinleriOkut();
          } catch (er) {
            api.toast("error", "Yüklenemedi", hata(er));
          }
        }, "neutral");
    };
    r.readAsText(dosya);
  };

  const y = tamamlanma(dil, ozet.temel);
  const suruyor = isSuruyor(dil.is);
  const yz = yzDurumu(ozet);
  const eksikSayi = Math.max(0, dil.kaynak - dil.cevrilen) + dil.eski;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <button type="button" onClick={geri} style={{ ...dugme(), alignSelf: "flex-start", height: 40, display: "inline-flex", alignItems: "center", gap: 6, padding: "0 16px 0 10px" }}>
        <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6" /></svg>
        Diller
      </button>

      <section style={{ background: "#fff", border: `1px solid ${R.cizgi}`, borderRadius: 24, padding: 22, display: "flex", gap: 18, flexWrap: "wrap", alignItems: "center" }}>
        <Bayrak d={dil} boy={56} />
        <div style={{ flex: "1 1 260px", minWidth: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 13, color: R.gri, fontWeight: 600 }}>
            <Rozet d={dil} /> {dil.kod.toUpperCase()} · {dil.yon === "rtl" ? "sağdan sola" : "soldan sağa"} · {dil.etiket}
          </span>
          <span style={{ fontFamily: "Wise, Inter, sans-serif", fontSize: "clamp(28px, 4vw, 40px)", lineHeight: 1 }}>
            {dil.adTr ?? dil.ad}{dil.adTr && dil.adTr !== dil.ad ? <span dir={dil.yon} style={{ color: R.soluk, fontSize: "0.6em" }}> · {dil.ad}</span> : null}
          </span>
          {!temel && (
            <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Cubuk yuzde={y} renk={y === 100 ? R.koyu : R.sari} />
              <span style={{ fontSize: 14, fontWeight: 600 }}>{dil.cevrilen} / {dil.kaynak} metin · %{y}</span>
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {dil.durum === "yayinda"
            ? !dil.varsayilan && <button type="button" style={dugme()} disabled={!!mesgul} onClick={taslak}>Taslağa al</button>
            : <button type="button" style={dugme("ana")} disabled={!!mesgul} onClick={yayinla}>Yayınla</button>}
          {dil.durum === "yayinda" && !dil.varsayilan && <button type="button" style={dugme()} disabled={!!mesgul} onClick={varsayilanYap}>Varsayılan yap</button>}
          {!temel && !dil.varsayilan && (
            <button type="button" aria-label="Dili sil" title="Dili sil" disabled={!!mesgul} onClick={sil} style={{ ...dugme("tehlike"), width: 42, padding: 0, display: "grid", placeItems: "center" }}>
              <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" /></svg>
            </button>
          )}
        </div>
      </section>

      {!temel && (
        <section aria-label="Yapay zekâ çevirisi" style={{ display: "flex", flexDirection: "column", gap: 16, padding: 22, borderRadius: 24, background: "#fff", border: `1px solid ${R.cizgi}` }}>
          <span style={{ fontSize: 18, fontWeight: 700 }}>Yapay zekâ çevirisi</span>
          {suruyor && dil.is ? (
            <CeviriIlerlemesi is={dil.is} mesgul={!!mesgul}
              durdur={() => void rpc("admin_dil_ceviri_iptal", { p_dil: dil.kod }, ["Çeviri durduruldu", "Yapılan çeviriler kaldı."])} />
          ) : yz !== "hazir" ? (
            <YzUyarisi api={api} hal={yz} yenile={yenile} />
          ) : (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <button type="button" style={{ ...dugme("ana"), opacity: eksikSayi ? 1 : 0.55 }} disabled={!eksikSayi || !!mesgul} onClick={() => cevir("eksik")}>
                {eksikSayi ? `Eksikleri çevir (${eksikSayi.toLocaleString("tr-TR")})` : "Hepsi çevrili"}
              </button>
              <button type="button" style={dugme()} disabled={!!mesgul} onClick={() => cevir("hepsi")}>Yeniden çevir</button>
              {dil.makine > 0 && <button type="button" style={dugme()} disabled={!!mesgul} onClick={incelendi}>İncelendi say ({dil.makine})</button>}
            </div>
          )}
          {dil.is?.durum === "hata" && !suruyor && <Uyari ton="hata">Çeviri yarım kaldı: {dil.is.hata ?? "bilinmeyen hata"}</Uyari>}
          {dil.is?.durum === "bitti" && dil.is.atlanan > 0 && !suruyor && <Uyari ton="uyari">{dil.is.atlanan} metin atlandı: değişkenleri ({"{…}"}) çeviride bozulmuştu. Listeden elle tamamla.</Uyari>}
          {dil.eski > 0 && !suruyor && <Uyari ton="uyari">{dil.eski} metnin Türkçesi değişti; “Eksikleri çevir” bunları da günceller.</Uyari>}
        </section>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" style={dugme()} onClick={() => setAcik(acik === "bilgi" ? null : "bilgi")} aria-expanded={acik === "bilgi"}>Bilgiler</button>
        <button type="button" style={dugme()} onClick={() => setAcik(acik === "adres" ? null : "adres")} aria-expanded={acik === "adres"}>Adresler</button>
        <button type="button" style={dugme()} onClick={indir} disabled={!satirlar}>İndir</button>
        <label style={{ ...dugme(), display: "inline-flex", alignItems: "center" }}>
          Yükle
          <input type="file" accept=".json,application/json" onChange={yukle} style={{ display: "none" }} />
        </label>
        {(temel ? dil.degisen > 0 : true) && (
          <button type="button" style={dugme()} disabled={!!mesgul} onClick={geriAl}>Geri al</button>
        )}
      </div>

      {acik === "bilgi" && <DilBilgileri dil={dil} kaydet={(p) => rpc("admin_dil_guncelle", { p: { kod: dil.kod, ...p } }, ["Dil bilgileri kaydedildi"])} />}
      {acik === "adres" && <Adresler dil={dil} ozet={ozet} kaydet={(yollar) => rpc("admin_dil_guncelle", { p: { kod: dil.kod, yollar } }, ["Adresler kaydedildi", "Eski adresler yönlendirilmez."])} />}

      {metinHatasi && <Uyari ton="hata">Metinler okunamadı: {metinHatasi}</Uyari>}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <input style={{ ...girdi, flex: "1 1 240px", maxWidth: 420, borderRadius: 999 }} value={ara} onChange={(e) => { setAra(e.target.value); setGoster(SAYFA); }} placeholder="Metin ya da anahtar ara" aria-label="Metin ya da anahtar ara" />
        <div role="tablist" style={{ display: "flex", gap: 2, padding: 4, borderRadius: 999, background: "#EDF0EA", overflowX: "auto" }}>
          {([["hepsi", "Tümü", gorunen.length], ...(temel ? [["elle", "Değiştirilen", gorunen.filter((s) => s.durum === "elle").length]] : [
            ["eksik", "Eksik", eksik], ["makine", "İncelenmedi", gorunen.filter((s) => s.durum === "makine").length],
            ["eski", "Güncel değil", gorunen.filter((s) => s.eski).length], ["elle", "Elle", gorunen.filter((s) => s.durum === "elle").length],
          ])] as [Suzgec, string, number][]).map(([k, ad, n]) => (
            <button key={k} type="button" role="tab" aria-selected={suzgec === k} onClick={() => { setSuzgec(k); setGoster(SAYFA); }}
              style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", cursor: "pointer", whiteSpace: "nowrap", fontSize: 13, fontWeight: 600, background: suzgec === k ? R.koyu : "transparent", color: suzgec === k ? "#fff" : R.koyu }}>
              {ad} <span style={{ opacity: 0.7 }}>{n}</span>
            </button>
          ))}
        </div>
        <select style={{ ...girdi, width: "auto", borderRadius: 999 }} value={bolum} onChange={(e) => { setBolum(e.target.value); setGoster(SAYFA); }} aria-label="Bölüm">
          {bolumler.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        {yaziliyor && <span style={{ fontSize: 13, color: R.gri }} aria-live="polite">Kaydediliyor…</span>}
      </div>

      <section style={{ background: "#fff", border: `1px solid ${R.cizgi}`, borderRadius: 24, padding: 8 }}>
        {satirlar === null ? <Iskelet satir={6} /> : suzulmus.length === 0 ? (
          <div style={{ padding: "40px 16px", textAlign: "center", fontSize: 14, color: R.soluk }}>Bu süzgece uyan metin yok.</div>
        ) : (
          <>
            {suzulmus.slice(0, goster).map((s) => {
              const v = s.ceviri ?? "";
              const uyumsuz = !temel && !yerTutucuUyumlu(s.temel, v);
              const [renk, durum] = uyumsuz ? [R.kirmizi, "Değişkenler ({…}) Türkçesiyle aynı olmalı — kaydedilmedi"]
                : temel ? (s.durum === "elle" ? [R.koyu, "Değiştirildi"] : ["#C9CCC5", "Sitenin kendi metni"])
                  : !v.trim() ? [R.sari, "Çevrilmedi (okur Türkçesini görür)"]
                    : s.eski ? [R.sari, "Türkçesi değişti"]
                      : s.durum === "makine" ? ["#3B7BD8", "Makine çevirisi (incelenmedi)"]
                        : s.durum === "incelendi" ? [R.koyu, "İncelendi"] : [R.koyu, "Elle yazıldı"];
              const uzun = s.temel.length > 90 || v.length > 90;
              const ortak = {
                value: temel ? (s.ceviri ?? s.temel) : v,
                onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => yaz(s, e.target.value),
                placeholder: temel ? "Metni yaz" : "Çeviriyi yaz",
                "aria-label": `${s.anahtar} ${temel ? "metni" : "çevirisi"}`,
                dir: dil.yon,
                style: { ...girdi, borderColor: uyumsuz ? R.kirmizi : v.trim() || temel ? R.cizgi : "#F0D9A8", background: v.trim() || temel ? "#fff" : "#FFFBF0", ...(uzun ? { height: "auto", minHeight: 72, padding: "10px 14px", resize: "vertical" as const, lineHeight: 1.45 } : {}) },
              };
              return (
                <div key={s.anahtar} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "8px 20px", alignItems: "center", padding: "12px 14px", borderBottom: "1px solid #F0F1EE" }}>
                  <span style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                    <span style={{ fontSize: 14.5, fontWeight: 600, overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>{s.temel}</span>
                    <span style={{ fontSize: 12, color: R.soluk, fontFamily: "ui-monospace, Menlo, monospace", overflowWrap: "anywhere" }}>{s.anahtar} · {bolumAdi(s.anahtar)}</span>
                  </span>
                  <span style={{ minWidth: 0, display: "flex", alignItems: "center", gap: 8 }}>
                    {uzun ? <textarea {...ortak} rows={3} /> : <input {...ortak} />}
                    <span title={durum} aria-label={durum} style={{ width: 10, height: 10, borderRadius: 999, background: renk, flex: "none" }} />
                  </span>
                </div>
              );
            })}
            {suzulmus.length > goster && (
              <div style={{ padding: 12, display: "flex", justifyContent: "center" }}>
                <button type="button" style={dugme()} onClick={() => setGoster((g) => g + SAYFA * 3)}>Daha fazla göster ({suzulmus.length - goster})</button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

/* ═══ haberlerin çevirisi ═════════════════════════════════════════════════ */

function DilBilgileri({ dil, kaydet }: { dil: DilSatiri; kaydet: (p: Record<string, unknown>) => Promise<boolean> }) {
  const [f, setF] = React.useState({ ad: dil.ad, adTr: dil.adTr ?? "", yon: dil.yon, etiket: dil.etiket, bayrak: dil.bayrak ?? "", sira: String(dil.sira) });
  const [mesgul, setMesgul] = React.useState(false);
  const alan = (etiket: string, icerik: React.ReactNode) => (
    <label style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: R.gri }}>{etiket}</span>{icerik}
    </label>
  );
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 12, padding: 20, borderRadius: 24, background: R.zemin }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 12 }}>
        {alan("Kendi dilinde adı", <input style={girdi} value={f.ad} dir={f.yon} onChange={(e) => setF({ ...f, ad: e.target.value })} />)}
        {alan("Türkçe adı", <input style={girdi} value={f.adTr} onChange={(e) => setF({ ...f, adTr: e.target.value })} />)}
        {alan("Yazı yönü",
          <select style={girdi} value={f.yon} onChange={(e) => setF({ ...f, yon: e.target.value === "rtl" ? "rtl" : "ltr" })}>
            <option value="ltr">Soldan sağa</option><option value="rtl">Sağdan sola</option>
          </select>)}
        {alan("Bölge etiketi (BCP 47)", <input style={girdi} value={f.etiket} onChange={(e) => setF({ ...f, etiket: e.target.value })} />)}
        {alan("Bayrak (ülke kodu)", <input style={girdi} value={f.bayrak} onChange={(e) => setF({ ...f, bayrak: e.target.value.toLowerCase().replace(/[^a-z]/g, "").slice(0, 2) })} />)}
        {alan("Dil seçicideki sıra", <input style={girdi} inputMode="numeric" value={f.sira} onChange={(e) => setF({ ...f, sira: e.target.value.replace(/[^0-9]/g, "").slice(0, 4) })} />)}
      </div>
      <div>
        <button type="button" style={dugme("ana")} disabled={mesgul || !f.ad.trim()} onClick={async () => {
          setMesgul(true);
          await kaydet({ ad: f.ad.trim(), ad_tr: f.adTr.trim(), yon: f.yon, etiket: f.etiket.trim(), bayrak: f.bayrak, sira: Number(f.sira || 0) });
          setMesgul(false);
        }}>{mesgul ? "Kaydediliyor…" : "Kaydet"}</button>
      </div>
    </section>
  );
}

/* ═══ adresler ═══════════════════════════════════════════════════════════ */

function Adresler({ dil, ozet, kaydet }: { dil: DilSatiri; ozet: DilOzeti; kaydet: (y: Record<string, Record<string, string>>) => Promise<boolean> }) {
  const temel = dil.kod === ozet.temel;
  const ontanim = temel ? ozet.temelYollar : ozet.yedekYollar;
  const [g, setG] = React.useState<Record<string, Record<string, string>>>(() => ({
    seg: { ...ontanim.seg, ...dil.yollar.seg }, hizmet: { ...ontanim.hizmet, ...dil.yollar.hizmet }, hesap: { ...ontanim.hesap, ...dil.yollar.hesap },
  }));
  const [mesgul, setMesgul] = React.useState(false);
  const { yollar, hatali } = yolDegisikligi(g, ontanim);
  const onek = dil.varsayilan ? "" : `/${dil.kod}`;
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 14, padding: 20, borderRadius: 24, background: R.zemin }}>
      {YOL_GRUPLARI.map(({ grup, ad }) => (
        <div key={grup} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 700 }}>{ad}</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 230px), 1fr))", gap: 8 }}>
            {Object.keys(ontanim[grup]).map((k) => {
              const v = g[grup]?.[k] ?? "";
              const bozuk = hatali.includes(`${grup}.${k}`);
              return (
                <label key={k} style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                  <span style={{ fontSize: 12, color: R.soluk, fontFamily: "ui-monospace, Menlo, monospace" }}>{grup === "hesap" ? `${onek}/${g.seg?.account || ontanim.seg.account || "account"}/` : `${onek}/`}{v || ontanim[grup][k]}</span>
                  <input style={{ ...girdi, height: 38, borderColor: bozuk ? R.kirmizi : R.cizgi }} value={v} placeholder={ontanim[grup][k]}
                    onChange={(e) => setG({ ...g, [grup]: { ...g[grup], [k]: e.target.value.toLowerCase() } })} aria-label={`${ad}: ${k}`} />
                </label>
              );
            })}
          </div>
        </div>
      ))}
      {hatali.length > 0 && <Uyari ton="hata">Yalnız küçük harf, rakam ve tire (en çok 40).</Uyari>}
      <div>
        <button type="button" style={dugme("ana")} disabled={mesgul || hatali.length > 0} onClick={async () => {
          setMesgul(true);
          await kaydet(yollar as Record<string, Record<string, string>>);
          setMesgul(false);
        }}>{mesgul ? "Kaydediliyor…" : "Adresleri kaydet"}</button>
      </div>
    </section>
  );
}
