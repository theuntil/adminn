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
import {
  bolumAdi, dilOnerisi, disaAktar, gorunenMetinler, iceAktarimCoz, isSuruyor, listeDegis, metinleriOku, ozetOku, tamamlanma,
  yerTutucuUyumlu, yolDegisikligi, YOL_GRUPLARI,
  type DilOzeti, type DilSatiri, type MetinSatiri,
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

function YzYok({ api, sade }: { api: PanelApi; sade?: boolean }) {
  const dugmesi = <button type="button" onClick={() => api.go("services", "ai")} style={{ ...dugme(), height: 34, padding: "0 14px" }}>Bağla</button>;
  if (sade) return <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, color: R.gri }}>Yapay zekâ bağlı değil {dugmesi}</span>;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 8px 8px 16px", borderRadius: 999, background: R.zemin, fontSize: 13.5, color: R.gri }}>
      <span style={{ flex: 1 }}>Yapay zekâ bağlı değil</span>{dugmesi}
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
        <button type="button" style={dugme("ana")} onClick={() => setEkle((x) => !x)} aria-expanded={ekle}>
          {ekle ? "Vazgeç" : "Dil ekle"}
        </button>
      </div>

      {ekle && (
        <DilEkle api={api} mevcut={ozet.diller.map((d) => d.kod)} bitti={async (kod) => { setEkle(false); await yenile(); sec(kod); }} />
      )}

      {!ozet.yz && <YzYok api={api} />}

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

/* ═══ dil ekle ════════════════════════════════════════════════════════════ */

function DilEkle({ api, mevcut, bitti }: { api: PanelApi; mevcut: string[]; bitti: (kod: string) => Promise<void> }) {
  const [kod, setKod] = React.useState("");
  const [f, setF] = React.useState({ ad: "", adTr: "", yon: "ltr" as "ltr" | "rtl", etiket: "", bayrak: "" });
  const [ayrinti, setAyrinti] = React.useState(false);
  const [mesgul, setMesgul] = React.useState(false);
  const [hataMesaji, setHataMesaji] = React.useState<string | null>(null);

  const kodDegis = (v: string) => {
    const k = v.toLowerCase().replace(/[^a-z]/g, "").slice(0, 3);
    setKod(k);
    setHataMesaji(null);
    const o = dilOnerisi(k);
    if (o) setF({ ad: o.ad, adTr: o.adTr, yon: o.yon, etiket: o.etiket, bayrak: o.bayrak });
  };
  const ekli = mevcut.includes(kod);
  const gecerli = /^[a-z]{2,3}$/.test(kod) && !ekli && f.ad.trim().length > 0;

  const kaydet = async () => {
    const sb = api.sb();
    if (!sb || !gecerli || mesgul) return;
    setMesgul(true); setHataMesaji(null);
    try {
      const { error } = await sb.rpc("admin_dil_ekle", {
        p: { kod, ad: f.ad.trim(), ad_tr: f.adTr.trim(), yon: f.yon, etiket: f.etiket.trim(), bayrak: f.bayrak.trim().toLowerCase() },
      });
      if (error) throw error;
      api.toast("success", `${f.adTr || f.ad} eklendi`);
      await bitti(kod);
    } catch (e) {
      setHataMesaji(hata(e));
    } finally {
      setMesgul(false);
    }
  };

  const alan = (etiket: string, icerik: React.ReactNode) => (
    <label style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: R.gri }}>{etiket}</span>
      {icerik}
    </label>
  );
  const tanindi = /^[a-z]{2,3}$/.test(kod) && f.ad.trim().length > 0;

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 14, padding: 20, borderRadius: 24, background: R.zemin }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <input style={{ ...girdi, flex: "0 1 180px", borderRadius: 999 }} value={kod} onChange={(e) => kodDegis(e.target.value)}
          placeholder="Dil kodu · fr, de, ar" aria-label="Dil kodu" autoFocus onKeyDown={(e) => { if (e.key === "Enter") void kaydet(); }} />
        {tanindi && (
          <span style={{ flex: "1 1 200px", minWidth: 0, display: "flex", alignItems: "center", gap: 10 }}>
            <Bayrak d={{ kod, bayrak: f.bayrak || null }} boy={32} />
            <span style={{ fontSize: 15, fontWeight: 700 }}>{f.adTr || f.ad}</span>
            {f.adTr && f.adTr !== f.ad && <span style={{ fontSize: 14, color: R.soluk }} dir={f.yon}>{f.ad}</span>}
          </span>
        )}
        <button type="button" style={{ ...dugme("ana"), marginLeft: "auto", opacity: gecerli && !mesgul ? 1 : 0.5 }} disabled={!gecerli || mesgul} onClick={kaydet}>
          {mesgul ? "Ekleniyor…" : "Ekle"}
        </button>
      </div>
      {ekli && <span style={{ fontSize: 13, color: R.kirmizi }}>Bu dil zaten ekli.</span>}
      {tanindi && (
        <button type="button" onClick={() => setAyrinti((x) => !x)} aria-expanded={ayrinti}
          style={{ alignSelf: "flex-start", border: "none", background: "none", padding: 0, fontSize: 13, fontWeight: 600, color: R.koyu, cursor: "pointer" }}>
          {ayrinti ? "Ayrıntıları gizle" : "Ayrıntılar"}
        </button>
      )}
      {tanindi && ayrinti && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 12 }}>
          {alan("Kendi dilinde adı", <input style={girdi} value={f.ad} onChange={(e) => setF({ ...f, ad: e.target.value })} dir={f.yon} aria-label="Kendi dilinde adı" />)}
          {alan("Türkçe adı", <input style={girdi} value={f.adTr} onChange={(e) => setF({ ...f, adTr: e.target.value })} aria-label="Türkçe adı" />)}
          {alan("Yazı yönü",
            <select style={girdi} value={f.yon} onChange={(e) => setF({ ...f, yon: e.target.value === "rtl" ? "rtl" : "ltr" })} aria-label="Yazı yönü">
              <option value="ltr">Soldan sağa</option>
              <option value="rtl">Sağdan sola</option>
            </select>)}
          {alan("Bölge etiketi", <input style={girdi} value={f.etiket} onChange={(e) => setF({ ...f, etiket: e.target.value })} placeholder="fr-FR" aria-label="Bölge etiketi" />)}
          {alan("Bayrak", <input style={girdi} value={f.bayrak} onChange={(e) => setF({ ...f, bayrak: e.target.value.toLowerCase().replace(/[^a-z]/g, "").slice(0, 2) })} placeholder="fr" aria-label="Bayrak ülke kodu" />)}
        </div>
      )}
      {hataMesaji && <Uyari ton="hata">{hataMesaji}</Uyari>}
    </section>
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
    if (kapsam === "hepsi") onay("Makine çevirileri yenilensin mi?", "Elle yazılan ve incelenen metinler değişmez.", "Yenile", git, "neutral");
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
        <section style={{ display: "flex", flexDirection: "column", gap: 12, padding: 20, borderRadius: 24, background: R.zemin }}>
          <span style={{ fontSize: 17, fontWeight: 700 }}>Yapay zekâ çevirisi</span>
          {suruyor && dil.is ? (
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <Cubuk yuzde={dil.is.toplam ? Math.floor(((dil.is.yapilan + dil.is.atlanan) / dil.is.toplam) * 100) : 0} renk={R.koyu} />
              <span style={{ fontSize: 14, fontWeight: 600 }} aria-live="polite">
                {dil.is.durum === "bekliyor" ? "Sırada…" : `Çevriliyor · ${dil.is.yapilan} / ${dil.is.toplam}`}{dil.is.atlanan ? ` · ${dil.is.atlanan} atlandı` : ""}
              </span>
              <button type="button" style={dugme()} disabled={!!mesgul} onClick={() => void rpc("admin_dil_ceviri_iptal", { p_dil: dil.kod }, ["Çeviri durduruldu", "Yapılan çeviriler kaldı."])}>Durdur</button>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <button type="button" style={{ ...dugme("ana"), opacity: ozet.yz ? 1 : 0.5 }} disabled={!ozet.yz || !!mesgul} onClick={() => cevir("eksik")}>
                {dil.kaynak - dil.cevrilen + dil.eski > 0 ? `Eksikleri çevir (${Math.max(0, dil.kaynak - dil.cevrilen) + dil.eski})` : "Eksikleri çevir"}
              </button>
              <button type="button" style={{ ...dugme(), opacity: ozet.yz ? 1 : 0.5 }} disabled={!ozet.yz || !!mesgul} onClick={() => cevir("hepsi")}>Makine çevirilerini yenile</button>
              {dil.makine > 0 && <button type="button" style={dugme()} disabled={!!mesgul} onClick={incelendi}>Makine çevirilerini incelendi say ({dil.makine})</button>}
              {!ozet.yz && <YzYok api={api} sade />}
            </div>
          )}
          {dil.is?.durum === "hata" && <Uyari ton="hata">Çeviri yarım kaldı: {dil.is.hata ?? "bilinmeyen hata"}</Uyari>}
          {dil.is?.durum === "bitti" && dil.is.atlanan > 0 && <Uyari ton="uyari">{dil.is.atlanan} metin atlandı (değişkenler uymadı).</Uyari>}
          {dil.eski > 0 && !suruyor && <Uyari ton="uyari">{dil.eski} metin güncel değil.</Uyari>}
        </section>
      )}

      {!temel && ozet.ai && <HaberCevirisiKarti dil={dil} ai={ozet.ai} yz={ozet.yz} mesgul={!!mesgul}
        degis={(alan, acikMi) => void rpc("admin_update_ai", { p_patch: { [alan === "haber" ? "diller" : "baslik_dilleri"]:
          listeDegis(alan === "haber" ? ozet.ai?.diller ?? [] : ozet.ai?.baslikDilleri ?? [], dil.kod, acikMi) } },
          [acikMi ? "Çeviri açıldı" : "Çeviri kapandı"])} />}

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

function HaberCevirisiKarti({ dil, ai, yz, mesgul, degis }: {
  dil: DilSatiri; ai: NonNullable<DilOzeti["ai"]>; yz: boolean; mesgul: boolean;
  degis: (alan: "haber" | "baslik", acik: boolean) => void;
}) {
  const haber = ai.diller.includes(dil.kod);
  const baslik = ai.baslikDilleri.includes(dil.kod);
  const durum = !yz || !ai.acik ? "Yapay zekâ kapalı" : dil.durum !== "yayinda" ? "Dil taslakta" : null;
  const satir = (ad: string, acik: boolean, alan: "haber" | "baslik", genel: boolean) => (
    <label style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 14px", borderRadius: 16, background: "#fff", cursor: mesgul ? "default" : "pointer" }}>
      <span style={{ flex: 1, minWidth: 0, fontSize: 14.5, fontWeight: 600 }}>{ad}</span>
      {!genel && <span style={{ fontSize: 12, color: R.soluk }}>genel ayarda kapalı</span>}
      <input type="checkbox" checked={acik} disabled={mesgul} onChange={(e) => degis(alan, e.target.checked)} style={{ width: 20, height: 20, accentColor: R.koyu }} />
    </label>
  );
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 10, padding: 20, borderRadius: 24, background: R.zemin }}>
      <span style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span style={{ fontSize: 17, fontWeight: 700 }}>Haber çevirisi</span>
        {durum && <span style={{ padding: "2px 10px", borderRadius: 999, background: "#FFF1D1", color: "#6B4500", fontSize: 12, fontWeight: 700 }}>{durum}</span>}
      </span>
      {satir("Haberin tamamı", haber, "haber", ai.ceviri)}
      {satir("Yalnız başlık", baslik, "baslik", ai.baslik)}
    </section>
  );
}

/* ═══ dil bilgileri ══════════════════════════════════════════════════════ */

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
