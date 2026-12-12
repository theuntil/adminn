"use client";
/**
 * Gösterge paneli (31) — yönetici için sade, işe yarar özet (Wise biçimi; telefonda iki sütunlu kutular).
 *
 *   Bugün: okuyucu (dünün aynı saatine göre), okuma, saatlik grafik (İstanbul saatiyle doğru etiketler)
 *   Şu an sitede (son 30 dk) · Bu hafta · Bu ay (geçen dönemin aynı günleriyle)
 *   Bugün yayınlanan · yayındaki haber · yeni yorum · bülten abonesi
 *   Yapılacaklar: bot kapalı/duraklatıldı, hata veren servis, indirilemeyen medya, onay bekleyen haber ve yorum,
 *     şikâyet, eşlenmemiş ajans kategorisi/şehri, okunmamış posta — tıklayınca ilgili sayfa
 *   En çok okunanlar (bugün) · trafik kaynakları ve cihazlar (bugün) · sistem durumu
 *   Onay bekleyenler (Onayla) · son yorumlar
 *
 * Her kart kendi izniyle (istatistik.gor, haber.yayinla, yorum.yonet, sikayet.yonet, ayar.yonet); izni olmayan kart
 * çizilmez. Değerler sunucudan (sunum modu sunucuda uygulanır); uydurma sayı yok. Canlı sayaç 30 sn'de, gerisi
 * 60 sn'de bir yenilenir; sekme gizliyken yenilenmez.
 *
 * Uçlar: admin_pano_ozet · admin_pano_canli · admin_gunluk_seri · admin_panel_istatistik · admin_overview ·
 * sikayetler (sayı) · bot_health · admin_saglayici_liste · admin_haber_liste · admin_yorum_liste · approve_article
 */
import React from "react";

import { apiOku, type PanelApi } from "@/components/admin/bildirim/ortak";
import { RENK } from "@/components/admin/ayar/kit";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import {
  buyukSayi, donemOzeti, farkHesapla, goreliZaman, gunEkle, incelemeleriOku, kivilcimYolu, paylar, saatEtiketi, sayi, yapilacakListesi,
  type IncelemeSatiri,
  type Fark, type Yapilacak,
} from "@/lib/pano";
import { izinVar } from "@/lib/yetki";

/* ── veri ──────────────────────────────────────────────────────── */
interface Ozet {
  gun_basi?: string; bugun?: { okuma?: number; okuyucu?: number }; dun_ayni?: { okuma?: number; okuyucu?: number };
  saatlik?: Array<{ saat: number; okuyucu: number; okuma: number }>; yayin_bugun?: number; yorum_bugun?: number; abone_bugun?: number;
}
interface Canli { simdi?: number; seri?: number[] }
interface Genel {
  bekleyen_haber?: number; bekleyen_yorum?: number; yayindaki_haber?: number; bugun_yayin?: number; bulten_abone?: number;
  bekleyen_kategori?: number; bekleyen_sehir?: number; hatali_medya?: number;
}
interface Istat { hazirlaniyor?: boolean; haberler?: Array<{ id: string; baslik: string; okuma: number; kategori?: string }>; kaynak?: Record<string, number>; cihaz?: Record<string, number> }
interface Bot { is_enabled?: boolean; paused_until?: string | null; last_run_at?: string | null; articles_24h?: number; consecutive_errors?: number }
interface HaberSatiri { id: string; baslik: string; yazar: string; kategori: string; zaman: string }
interface YorumSatiri { id: string; ad: string; metin: string; haberId: string; haberBaslik: string; zaman: string }
interface PanoVeri {
  ozet: Ozet | null; canli: Canli | null; gunluk: Map<string, number> | null; istat: Istat | null; genel: Genel | null; sikayet: number | null;
  bot: Bot | null; servis: { bagli: number; hatali: number } | null; bekleyen: HaberSatiri[] | null; yorumlar: YorumSatiri[] | null; bugun: string;
  /* 32 (M-02): kaynağı değişen haberler */
  inceleme: IncelemeSatiri[] | null;
}

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const bugunUtc = () => new Date().toISOString().slice(0, 10);
async function guvenli<T>(p: PromiseLike<{ data: unknown; error: unknown }>, cevir: (d: unknown) => T): Promise<T | null> {
  try {
    const { data, error } = await p;
    return error ? null : cevir(data);
  } catch {
    return null;
  }
}

async function oku(api: PanelApi, izin: (k: string) => boolean): Promise<PanoVeri | null> {
  const sb = api.sb();
  if (!sb) return null;
  const bugun = bugunUtc();
  const ist = izin("istatistik.gor"), hab = izin("haber.yayinla"), yrm = izin("yorum.yonet"), sik = izin("sikayet.yonet"), ayr = izin("ayar.yonet");
  const bos = Promise.resolve(null);
  const [ozet, canli, seri, istat, genel, sikayet, bot, servis, bekleyen, yorumlar, inceleme] = await Promise.all([
    ist ? guvenli(sb.rpc("admin_pano_ozet"), (d) => d as Ozet) : bos,
    ist ? guvenli(sb.rpc("admin_pano_canli"), (d) => d as Canli) : bos,
    ist ? guvenli(sb.rpc("admin_gunluk_seri", { p_bas: gunEkle(bugun, -62), p_bit: bugun }),
      (d) => new Map(((d ?? []) as Array<{ gun: string; okuma: number }>).map((x) => [String(x.gun), Number(x.okuma ?? 0)]))) : bos,
    ist ? guvenli(sb.rpc("admin_panel_istatistik", { p_bas: bugun, p_bit: bugun }), (d) => (d ?? {}) as Istat) : bos,
    guvenli(sb.from("admin_overview").select("*").maybeSingle(), (d) => (d ?? {}) as Genel),
    sik ? guvenli(sb.from("sikayetler").select("id", { count: "exact", head: true }).in("durum", ["yeni", "inceleniyor"])
      .then((r) => ({ data: r.count ?? 0, error: r.error })), (d) => Number(d ?? 0)) : bos,
    ayr ? guvenli(sb.from("bot_health").select("is_enabled,paused_until,last_run_at,articles_24h,consecutive_errors").maybeSingle(), (d) => (d ?? null) as Bot | null) : bos,
    ayr ? guvenli(sb.rpc("admin_saglayici_liste"), (d) => {
      const l = ((d as { saglayicilar?: unknown } | null)?.saglayicilar ?? []) as Array<{ etkin?: boolean; ardisik_hata?: number | null; son_sinama?: { sonuc?: { ok?: boolean } | null } | null }>;
      const etkin = l.filter((x) => x.etkin);
      return { bagli: etkin.length, hatali: etkin.filter((x) => Number(x.ardisik_hata ?? 0) > 0 || x.son_sinama?.sonuc?.ok === false).length };
    }) : bos,
    hab ? guvenli(sb.rpc("admin_haber_liste", { p: { status: "pending_review", limit: 4 } }), (d) =>
      (((d as { satirlar?: unknown } | null)?.satirlar ?? []) as Array<Record<string, unknown>>).map((r) => ({
        id: String(r.id), baslik: String(r.title ?? "").trim() || "(başlıksız)", yazar: String(r.yazar ?? r.kaynak ?? "").trim() || "—",
        kategori: String(r.kategori ?? "").trim() || "Kategorisiz", zaman: typeof r.created_at === "string" ? goreliZaman(r.created_at) : "",
      }))) : bos,
    yrm ? guvenli(sb.rpc("admin_yorum_liste", { p: { limit: 4 } }), (d) =>
      (((d as { satirlar?: unknown } | null)?.satirlar ?? []) as Array<Record<string, unknown>>).map((r) => ({
        id: String(r.id), ad: String(r.yazar ?? "Okur"), metin: String(r.body ?? ""), haberId: String(r.haber_id ?? ""),
        haberBaslik: String(r.haber_baslik ?? ""), zaman: typeof r.created_at === "string" ? goreliZaman(r.created_at) : "",
      }))) : bos,
    hab ? guvenli(sb.rpc("admin_haber_incelemeler", { p_adet: 20 }), incelemeleriOku) : bos,
  ]);
  return { ozet, canli, gunluk: seri, istat, genel, sikayet, bot, servis, bekleyen, yorumlar, inceleme, bugun };
}

/* ── görünüm parçaları ─────────────────────────────────────────── */
const kart: React.CSSProperties = {
  background: "#fff", border: `1px solid ${RENK.cizgi}`, borderRadius: 24, boxShadow: "0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04)",
  padding: 22, display: "flex", flexDirection: "column", gap: 14, minWidth: 0,
};
const baslik: React.CSSProperties = { margin: 0, fontSize: 18, fontWeight: 600, color: RENK.yazi };
const buyuk: React.CSSProperties = { fontSize: 40, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1, fontVariantNumeric: "tabular-nums" };

function FarkCipi({ f, metin }: { f: Fark | null; metin: string }) {
  if (!f) return <span style={{ fontSize: 12.5, color: RENK.soluk }}>{metin}: karşılaştırma yok</span>;
  return (
    <span style={{ alignSelf: "flex-start", height: 24, padding: "0 10px", borderRadius: 999, background: f.yukari ? RENK.nane : "#FBE6E7", color: f.yukari ? RENK.koyu : "#A11F26",
      fontSize: 12.5, fontWeight: 700, display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", maxWidth: "100%" }}>
      {f.metin} <span style={{ fontWeight: 500, marginLeft: 4, overflow: "hidden", textOverflow: "ellipsis" }}>{metin}</span>
    </span>
  );
}

function BaslikSatiri({ ad, sag }: { ad: string; sag?: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
      <h2 style={baslik}>{ad}</h2>
      {sag}
    </div>
  );
}
const ikincil: React.CSSProperties = { height: 34, padding: "0 14px", borderRadius: 999, border: "none", background: RENK.kul, color: RENK.koyu, fontSize: 13, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" };

/** Saatlik çubuklar: 24 saat; geçen saatler dolu, gelecek saatler soluk iz */
function SaatGrafigi({ ozet }: { ozet: Ozet }) {
  const s = ozet.saatlik ?? [];
  const mx = Math.max(1, ...s.map((x) => Number(x.okuyucu || 0)));
  const [secili, setSecili] = React.useState<number | null>(null);
  const gb = ozet.gun_basi ?? "";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div role="img" aria-label="Bugün saat saat okuyucu" style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 3, height: 120 }}
        onMouseLeave={() => setSecili(null)}>
        {Array.from({ length: 24 }, (_, i) => {
          const x = s.find((y) => y.saat === i);
          const v = Number(x?.okuyucu ?? 0);
          const gecti = i < s.length;
          return (
            <span key={i} onMouseEnter={() => setSecili(gecti ? i : null)}
              style={{ flex: 1, height: gecti ? `${Math.max(3, Math.round((v / mx) * 100))}%` : "3%", borderRadius: "5px 5px 2px 2px",
                background: !gecti ? RENK.kul : secili === i ? RENK.koyu : i === s.length - 1 ? "#80E142" : RENK.acik, transition: "height .4s ease" }} />
          );
        })}
        {secili !== null && s[secili] ? (
          <span style={{ position: "absolute", top: 0, left: `${Math.min(80, (secili / 24) * 100)}%`, padding: "6px 10px", borderRadius: 10, background: RENK.koyu, color: "#fff", fontSize: 12, whiteSpace: "nowrap", pointerEvents: "none" }}>
            {saatEtiketi(gb, secili)} · {sayi(s[secili]!.okuyucu)} okuyucu · {sayi(s[secili]!.okuma)} okuma
          </span>
        ) : null}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: RENK.soluk }}>
        {[0, 6, 12, 18].map((h) => <span key={h}>{saatEtiketi(gb, h)}</span>)}
        <span>{saatEtiketi(gb, 23).replace(/:00$/, ":59")}</span>
      </div>
    </div>
  );
}

function Kivilcim({ degerler, koyu }: { degerler: number[]; koyu?: boolean }) {
  if (degerler.length < 2) return null;
  const y = kivilcimYolu(degerler);
  return (
    <svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true" style={{ width: "100%", height: 44, display: "block" }}>
      <path d={y.alan} fill={koyu ? "rgba(159,232,112,.18)" : "rgba(159,232,112,.35)"} />
      <path d={y.cizgi} fill="none" stroke={koyu ? RENK.acik : RENK.koyu} strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const KAYNAK = [["arama", "Arama motorları"], ["dogrudan", "Doğrudan"], ["sosyal", "Sosyal medya"], ["bildirim", "Anlık bildirim"], ["diger", "Diğer"]] as const;
const CIHAZ = [["mobil", "Mobil", "#163300"], ["masaustu", "Masaüstü", "#9FE870"], ["tablet", "Tablet", "#A0E1E1"]] as const;

/* ── kök ───────────────────────────────────────────────────────── */
export default function Pano(props: { api?: unknown; db?: unknown }) {
  const api = apiOku(props.api);
  const db = (props.db ?? {}) as { unreadMail?: unknown; settings?: { maintenance?: unknown } | null };
  const ben = api?.ben() ?? null;
  const izin = React.useCallback((k: string) => izinVar(ben?.izinler, k), [ben]);
  const [v, setV] = React.useState<PanoVeri | null | undefined>(undefined);
  const [onaylanan, setOnaylanan] = React.useState<Set<string>>(new Set());
  const [incelenen, setIncelenen] = React.useState<Set<string>>(new Set());

  const yukle = React.useCallback(async () => {
    if (!api) return;
    if (typeof document !== "undefined" && document.hidden) return;
    const d = await oku(api, izin).catch(() => null);
    setV((x) => d ?? (x === undefined ? null : x));
  }, [api, izin]);
  React.useEffect(() => {
    void yukle();
    const t = setInterval(() => { void yukle(); }, 60_000);
    return () => clearInterval(t);
  }, [yukle]);
  /* canlı sayaç: 30 sn */
  React.useEffect(() => {
    if (!api || !izin("istatistik.gor")) return;
    const t = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      const sb = api.sb();
      if (!sb) return;
      void guvenli(sb.rpc("admin_pano_canli"), (d) => d as Canli).then((c) => { if (c) setV((x) => (x ? { ...x, canli: c } : x)); });
    }, 30_000);
    return () => clearInterval(t);
  }, [api, izin]);

  if (!api) return null;
  if (v === undefined) {
    return (
      <div aria-busy="true" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: 16 }}>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ ...kart, height: 150, background: "linear-gradient(90deg,#F6F7F4,#EEF0EB,#F6F7F4)", backgroundSize: "200% 100%", animation: "panoParilti 1.4s ease infinite" }} />)}
        <style>{"@keyframes panoParilti{0%{background-position:100% 0}100%{background-position:-100% 0}}@media(prefers-reduced-motion:reduce){[aria-busy] *{animation:none!important}}"}</style>
      </div>
    );
  }
  if (v === null) return <div role="alert" style={{ ...kart, color: "#5E1014", background: "#FBE6E7" }}>Gösterge paneli okunamadı. Biraz sonra yeniden dene.</div>;

  const o = v.ozet, g = v.genel ?? {};
  const okuyucu = Number(o?.bugun?.okuyucu ?? 0), okuma = Number(o?.bugun?.okuma ?? 0);
  const farkGun = o ? farkHesapla(okuyucu, Number(o.dun_ayni?.okuyucu ?? 0), true) : null;
  const d = v.gunluk ? donemOzeti(v.gunluk, v.bugun) : null;
  const canli = Number(v.canli?.simdi ?? 0), canliSeri = (v.canli?.seri ?? []).map(Number);
  const incelenecek = (v.inceleme ?? []).filter((x) => !incelenen.has(x.id));
  const yap: Yapilacak[] = yapilacakListesi({
    bekleyenHaber: izin("haber.yayinla") ? g.bekleyen_haber : null, bekleyenYorum: izin("yorum.yonet") ? g.bekleyen_yorum : null,
    sikayet: v.sikayet, okunmamisPosta: Number(db.unreadMail ?? 0),
    eslenmemisKategori: izin("ayar.yonet") ? g.bekleyen_kategori : null, eslenmemisSehir: izin("ayar.yonet") ? g.bekleyen_sehir : null,
    hataliMedya: izin("ayar.yonet") ? g.hatali_medya : null, saglayiciHatasi: v.servis?.hatali ?? null,
    botKapali: v.bot ? v.bot.is_enabled === false : null, botDurakli: v.bot?.paused_until ? Date.parse(v.bot.paused_until) > Date.now() : null,
    incelenecek: incelenecek.length, ilkIncelenecek: incelenecek[0]?.id ?? null,
  });
  const top = (v.istat?.haberler ?? []).slice(0, 5);
  const topMx = Math.max(1, ...top.map((x) => Number(x.okuma || 0)));
  const kaynak = paylar(v.istat?.kaynak, KAYNAK.map(([k]) => k));
  const cihaz = paylar(v.istat?.cihaz, CIHAZ.map(([k]) => k));
  const istVar = !!o;

  const onayla = async (h: HaberSatiri) => {
    const sb = api.sb();
    if (!sb) return;
    const { error } = await sb.rpc("approve_article", { p_article_id: h.id });
    if (error) { api.toast("error", "Onaylanamadı", hata(error)); return; }
    setOnaylanan((s) => new Set(s).add(h.id));
    api.toast("success", "Haber yayınlandı", h.baslik);
    void yukle();
  };

  const incelendi = async (h: IncelemeSatiri) => {
    const sb = api.sb();
    if (!sb) return;
    const { error } = await sb.rpc("admin_haber_incelendi", { p_id: h.id });
    if (error) { api.toast("error", "İşaretlenemedi", hata(error)); return; }
    setIncelenen((s) => new Set(s).add(h.id));
    api.toast("success", "İncelendi olarak işaretlendi", h.baslik);
  };

  const kpi = (ad: string, deger: number | null | undefined, alt: string, git?: readonly [string, string | null]) => (
    <button type="button" onClick={git ? () => api.go(git[0], git[1]) : undefined} disabled={!git} className="pano-kpi"
      style={{ ...kart, padding: 18, gap: 6, textAlign: "left", cursor: git ? "pointer" : "default", fontFamily: "inherit", color: RENK.yazi }}>
      <span style={{ fontSize: 13.5, color: RENK.gri }}>{ad}</span>
      <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{deger == null ? "—" : buyukSayi(deger)}</span>
      <span style={{ fontSize: 12.5, color: RENK.soluk }}>{alt}</span>
    </button>
  );

  return (
    <div className="pano" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <style>{`
.pano-ust{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:16px}
.pano-sag{display:grid;grid-template-rows:auto auto auto;gap:16px}
.pano-kpiler{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.pano-iki{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.pano-kpi{transition:border-color .15s ease,transform .12s ease}
.pano-kpi:not(:disabled):hover{border-color:#163300!important}
.pano-satir{transition:background-color .15s ease}
.pano-satir:hover{background:#F6F7F4}
@media(max-width:1100px){.pano-ust{grid-template-columns:1fr}.pano-sag{grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:none}}
@media(max-width:760px){.pano-sag{grid-template-columns:repeat(2,minmax(0,1fr))}.pano-sag>:first-child{grid-column:1/-1}.pano-kpiler{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.pano-iki{grid-template-columns:1fr}.pano .pano-kpi{padding:14px!important}}
@media(prefers-reduced-motion:reduce){.pano *{transition:none!important;animation:none!important}}
`}</style>

      {istVar ? (
        <div className="pano-ust">
          <section aria-label="Bugün" style={{ ...kart, padding: 26 }}>
            <BaslikSatiri ad="Bugün" sag={<button type="button" style={ikincil} onClick={() => api.go("stats")}>Detaylı istatistik</button>} />
            <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "flex-end" }}>
              <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ fontSize: 14, color: RENK.gri }}>Okuyucu</span>
                <span style={{ ...buyuk, fontSize: 52 }}>{buyukSayi(okuyucu)}</span>
                <FarkCipi f={farkGun} metin="dünün bu saatine göre" />
              </span>
              <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ fontSize: 14, color: RENK.gri }}>Okuma</span>
                <span style={{ ...buyuk, fontSize: 32 }}>{buyukSayi(okuma)}</span>
                <span style={{ fontSize: 12.5, color: RENK.soluk }}>sayfa görüntüleme</span>
              </span>
            </div>
            {o ? <SaatGrafigi ozet={o} /> : null}
          </section>
          <div className="pano-sag">
            <section aria-label="Şu an sitede" style={{ ...kart, background: RENK.koyu, borderColor: RENK.koyu, color: "#fff", gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 8 }}>
                <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 999, background: RENK.acik, boxShadow: "0 0 0 4px rgba(159,232,112,.25)" }} />Şu an sitede
              </span>
              <span style={{ ...buyuk, color: "#fff" }}>{sayi(canli)}</span>
              <span style={{ fontSize: 12.5, color: "#B9D9A4" }}>son 30 dakika</span>
              <Kivilcim degerler={canliSeri} koyu />
            </section>
            {d ? (
              <>
                <section aria-label="Bu hafta" style={{ ...kart, gap: 8 }}>
                  <span style={{ fontSize: 14, color: RENK.gri }}>Bu hafta okuma</span>
                  <span style={{ ...buyuk, fontSize: 30 }}>{buyukSayi(d.hafta)}</span>
                  <FarkCipi f={farkHesapla(d.hafta, d.gecenHafta, false)} metin="geçen haftaya göre" />
                </section>
                <section aria-label="Bu ay" style={{ ...kart, gap: 8 }}>
                  <span style={{ fontSize: 14, color: RENK.gri }}>Bu ay okuma</span>
                  <span style={{ ...buyuk, fontSize: 30 }}>{buyukSayi(d.ay)}</span>
                  <FarkCipi f={farkHesapla(d.ay, d.gecenAy, false)} metin="geçen aya göre" />
                </section>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="pano-kpiler">
        {kpi("Bugün yayınlanan", o?.yayin_bugun ?? g.bugun_yayin ?? null, "haber", ["news", null])}
        {kpi("Yayındaki haber", g.yayindaki_haber ?? null, "toplam", ["news", null])}
        {kpi("Bugün yorum", o?.yorum_bugun ?? null, izin("yorum.yonet") ? `${sayi(Number(g.bekleyen_yorum ?? 0))} onay bekliyor` : "okur yorumu", izin("yorum.yonet") ? ["comments", null] : undefined)}
        {kpi("Bülten abonesi", g.bulten_abone ?? null, o?.abone_bugun ? `bugün +${sayi(o.abone_bugun)}` : "onaylı", ["subscription", null])}
      </div>

      <div className="pano-iki">
        <section aria-label="Yapılacaklar" style={{ ...kart, padding: "22px 10px 10px" }}>
          <div style={{ padding: "0 12px" }}><BaslikSatiri ad="Yapılacaklar" /></div>
          {yap.length ? (
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {yap.map((y) => (
                <li key={y.kod}>
                  <button type="button" className="pano-satir"
                    onClick={() => (y.git[0] === "home" ? document.getElementById("pano-inceleme")?.scrollIntoView({ behavior: "smooth", block: "start" }) : api.go(y.git[0], y.git[1]))}
                    style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "12px", borderRadius: 14, border: "none", background: "transparent", cursor: "pointer", fontFamily: "inherit", color: RENK.yazi, textAlign: "left" }}>
                    <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 999, flex: "none", background: y.ton === "uyari" ? "#DF8700" : RENK.acik }} />
                    <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 500 }}>{y.baslik}</span>
                    {y.sayi != null ? <span style={{ minWidth: 28, height: 26, padding: "0 9px", borderRadius: 999, background: y.ton === "uyari" ? RENK.sariZemin : RENK.kul, color: y.ton === "uyari" ? RENK.sari : RENK.koyu, fontSize: 13, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{sayi(y.sayi)}</span> : null}
                    <span aria-hidden="true" style={{ color: RENK.soluk, fontSize: 18 }}>›</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 12px 18px" }}>
              <span aria-hidden="true" style={{ width: 36, height: 36, borderRadius: 999, background: RENK.nane, color: RENK.koyu, display: "grid", placeItems: "center", fontWeight: 800 }}>✓</span>
              <span style={{ fontSize: 15, color: RENK.gri }}>Bekleyen iş yok. Her şey yolunda.</span>
            </div>
          )}
        </section>

        {istVar ? (
          <section aria-label="En çok okunanlar" style={kart}>
            <BaslikSatiri ad="En çok okunanlar" sag={<span style={{ fontSize: 13, color: RENK.soluk }}>bugün</span>} />
            {v.istat?.hazirlaniyor ? <span style={{ fontSize: 14, color: RENK.soluk }}>Hazırlanıyor… birkaç saniye sonra görünür.</span>
              : !top.length ? <span style={{ fontSize: 14, color: RENK.soluk }}>Bugün henüz okuma yok.</span> : (
                <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                  {top.map((h, i) => (
                    <li key={h.id}>
                      <button type="button" className="pano-satir" onClick={() => api.go("newsDetail", h.id)}
                        style={{ display: "grid", gridTemplateColumns: "22px minmax(0,1fr) auto", alignItems: "center", gap: 10, width: "100%", padding: "8px 6px", borderRadius: 12, border: "none", background: "transparent", cursor: "pointer", fontFamily: "inherit", color: RENK.yazi, textAlign: "left" }}>
                        <span style={{ fontSize: 14, fontWeight: 800, color: RENK.soluk }}>{i + 1}</span>
                        <span style={{ display: "flex", flexDirection: "column", gap: 5, minWidth: 0 }}>
                          <span style={{ fontSize: 14.5, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.baslik}</span>
                          <span aria-hidden="true" style={{ height: 6, borderRadius: 999, background: RENK.kul, overflow: "hidden" }}>
                            <span style={{ display: "block", height: "100%", width: `${Math.max(4, (Number(h.okuma) / topMx) * 100)}%`, background: i === 0 ? RENK.koyu : RENK.acik, borderRadius: 999 }} />
                          </span>
                        </span>
                        <span style={{ fontSize: 14, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{sayi(h.okuma)}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
          </section>
        ) : null}
      </div>

      {istVar || v.bot || v.servis ? (
        <div className="pano-iki">
          {istVar ? (
            <section aria-label="Okurlar nereden geliyor" style={kart}>
              <BaslikSatiri ad="Okurlar nereden geliyor" sag={<span style={{ fontSize: 13, color: RENK.soluk }}>bugün</span>} />
              {!kaynak.length ? <span style={{ fontSize: 14, color: RENK.soluk }}>{v.istat?.hazirlaniyor ? "Hazırlanıyor…" : "Bugün henüz veri yok."}</span> : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {kaynak.filter((x) => x.n > 0).sort((a, b) => b.n - a.n).map((x) => (
                    <div key={x.k} style={{ display: "grid", gridTemplateColumns: "minmax(110px,150px) minmax(0,1fr) 44px", alignItems: "center", gap: 10, fontSize: 14 }}>
                      <span style={{ color: RENK.gri }}>{KAYNAK.find(([k]) => k === x.k)?.[1]}</span>
                      <span aria-hidden="true" style={{ height: 10, borderRadius: 999, background: RENK.kul, overflow: "hidden" }}>
                        <span style={{ display: "block", height: "100%", width: `${x.yuzde}%`, background: RENK.koyu, borderRadius: 999 }} />
                      </span>
                      <b style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>%{x.yuzde}</b>
                    </div>
                  ))}
                </div>
              )}
              {cihaz.length ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 6 }}>
                  <span aria-hidden="true" style={{ display: "flex", height: 12, borderRadius: 999, overflow: "hidden", background: RENK.kul }}>
                    {cihaz.map((x) => <span key={x.k} style={{ width: `${x.yuzde}%`, background: CIHAZ.find(([k]) => k === x.k)?.[2] }} />)}
                  </span>
                  <span style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 13, color: RENK.gri }}>
                    {cihaz.map((x) => (
                      <span key={x.k} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 3, background: CIHAZ.find(([k]) => k === x.k)?.[2] }} />
                        {CIHAZ.find(([k]) => k === x.k)?.[1]} <b style={{ color: RENK.yazi }}>%{x.yuzde}</b>
                      </span>
                    ))}
                  </span>
                </div>
              ) : null}
            </section>
          ) : null}
          {v.bot || v.servis ? (
            <section aria-label="Sistem" style={{ ...kart, padding: "22px 10px 10px" }}>
              <div style={{ padding: "0 12px" }}><BaslikSatiri ad="Sistem" /></div>
              {[
                v.bot ? {
                  ad: "Haber botu", git: ["settings", "tab:bot"] as const,
                  durum: v.bot.is_enabled === false ? "Kapalı" : v.bot.paused_until && Date.parse(v.bot.paused_until) > Date.now() ? "Duraklatıldı" : Number(v.bot.consecutive_errors ?? 0) > 0 ? `${sayi(Number(v.bot.consecutive_errors))} ardışık hata` : "Çalışıyor",
                  iyi: v.bot.is_enabled !== false && !(v.bot.paused_until && Date.parse(v.bot.paused_until) > Date.now()) && !Number(v.bot.consecutive_errors ?? 0),
                  alt: `Son tur ${v.bot.last_run_at ? goreliZaman(v.bot.last_run_at) : "yok"} · 24 saatte ${sayi(Number(v.bot.articles_24h ?? 0))} haber`,
                } : null,
                v.servis ? {
                  ad: "Servisler", git: ["services", null] as const, durum: v.servis.hatali ? `${sayi(v.servis.hatali)} hata` : "Sorunsuz", iyi: !v.servis.hatali,
                  alt: `${sayi(v.servis.bagli)} sağlayıcı bağlı`,
                } : null,
                { ad: "Site", git: ["settings", "tab:maint"] as const, durum: db.settings?.maintenance ? "Bakımda" : "Yayında", iyi: !db.settings?.maintenance, alt: db.settings?.maintenance ? "Ziyaretçiler bakım ekranını görüyor" : "Herkese açık" },
              ].filter((x): x is NonNullable<typeof x> => !!x).map((x) => (
                <button key={x.ad} type="button" className="pano-satir" onClick={() => api.go(x.git[0], x.git[1])}
                  style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: 12, borderRadius: 14, border: "none", background: "transparent", cursor: "pointer", fontFamily: "inherit", color: RENK.yazi, textAlign: "left" }}>
                  <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                    <span style={{ fontSize: 15, fontWeight: 600 }}>{x.ad}</span>
                    <span style={{ fontSize: 13, color: RENK.soluk, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{x.alt}</span>
                  </span>
                  <span style={{ height: 26, padding: "0 10px", borderRadius: 999, background: x.iyi ? RENK.nane : RENK.sariZemin, color: x.iyi ? RENK.koyu : RENK.sari, fontSize: 12.5, fontWeight: 700, display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}>{x.durum}</span>
                  <span aria-hidden="true" style={{ color: RENK.soluk, fontSize: 18 }}>›</span>
                </button>
              ))}
            </section>
          ) : null}
        </div>
      ) : null}

      {incelenecek.length ? (
        <section id="pano-inceleme" aria-label="Kaynağı değişen haberler" style={{ ...kart, padding: "22px 10px 10px", scrollMarginTop: 90 }}>
          <div style={{ padding: "0 12px" }}>
            <BaslikSatiri ad="Kaynağı değişen haberler" sag={<span style={{ fontSize: 13, color: RENK.soluk }}>yayındaki hâli kaynağıyla uyuşmuyor olabilir</span>} />
          </div>
          {incelenecek.slice(0, 6).map((h) => (
            <div key={h.id} className="pano-satir" style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, borderRadius: 14, flexWrap: "wrap" }}>
              <button type="button" onClick={() => api.go("newsDetail", h.id)} style={{ flex: "1 1 220px", minWidth: 0, display: "flex", flexDirection: "column", gap: 3, border: "none", background: "transparent", padding: 0, cursor: "pointer", textAlign: "left", fontFamily: "inherit", color: RENK.yazi }}>
                <span style={{ fontSize: 15, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.baslik}</span>
                <span style={{ fontSize: 13, color: RENK.sari, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.neden}{h.zaman ? ` · ${goreliZaman(h.zaman)}` : ""}</span>
              </button>
              <span style={{ display: "flex", gap: 6, flex: "none" }}>
                <button type="button" onClick={() => api.go("newsDetail", h.id)}
                  style={{ height: 34, padding: "0 14px", borderRadius: 999, border: "none", background: RENK.kul, color: RENK.koyu, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Aç</button>
                <button type="button" onClick={() => void incelendi(h)}
                  style={{ height: 34, padding: "0 14px", borderRadius: 999, border: "none", background: RENK.acik, color: RENK.koyu, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>İncelendi</button>
              </span>
            </div>
          ))}
        </section>
      ) : null}

      {v.bekleyen || v.yorumlar ? (
        <div className="pano-iki">
          {v.bekleyen ? (
            <section aria-label="Onay bekleyenler" style={{ ...kart, padding: "22px 10px 10px" }}>
              <div style={{ padding: "0 12px" }}><BaslikSatiri ad="Onay bekleyenler" sag={<button type="button" style={ikincil} onClick={() => api.go("pending")}>Hepsini gör</button>} /></div>
              {!v.bekleyen.filter((h) => !onaylanan.has(h.id)).length ? <span style={{ padding: "6px 12px 14px", fontSize: 14, color: RENK.soluk }}>Onay bekleyen haber yok.</span> : null}
              {v.bekleyen.filter((h) => !onaylanan.has(h.id)).map((h) => (
                <div key={h.id} className="pano-satir" style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, borderRadius: 14 }}>
                  <button type="button" onClick={() => api.go("newsDetail", h.id)} style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3, border: "none", background: "transparent", padding: 0, cursor: "pointer", textAlign: "left", fontFamily: "inherit", color: RENK.yazi }}>
                    <span style={{ fontSize: 15, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.baslik}</span>
                    <span style={{ fontSize: 13, color: RENK.soluk, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.yazar} · {h.kategori}{h.zaman ? ` · ${h.zaman}` : ""}</span>
                  </button>
                  <button type="button" onClick={() => void onayla(h)}
                    style={{ height: 34, padding: "0 14px", borderRadius: 999, border: "none", background: RENK.acik, color: RENK.koyu, fontSize: 13, fontWeight: 700, cursor: "pointer", flex: "none" }}>Onayla</button>
                </div>
              ))}
            </section>
          ) : null}
          {v.yorumlar ? (
            <section aria-label="Son yorumlar" style={{ ...kart, padding: "22px 10px 10px" }}>
              <div style={{ padding: "0 12px" }}><BaslikSatiri ad="Son yorumlar" sag={<button type="button" style={ikincil} onClick={() => api.go("comments")}>Hepsini gör</button>} /></div>
              {!v.yorumlar.length ? <span style={{ padding: "6px 12px 14px", fontSize: 14, color: RENK.soluk }}>Henüz yorum yok.</span> : null}
              {v.yorumlar.map((y) => (
                <button key={y.id} type="button" className="pano-satir" onClick={() => (y.haberId ? api.go("newsDetail", y.haberId) : api.go("comments"))}
                  style={{ display: "flex", alignItems: "flex-start", gap: 12, width: "100%", padding: 12, borderRadius: 14, border: "none", background: "transparent", cursor: "pointer", fontFamily: "inherit", color: RENK.yazi, textAlign: "left" }}>
                  <span aria-hidden="true" style={{ width: 34, height: 34, borderRadius: 999, background: RENK.nane, color: RENK.koyu, display: "grid", placeItems: "center", fontSize: 13, fontWeight: 800, flex: "none" }}>{(y.ad.trim()[0] ?? "O").toLocaleUpperCase("tr")}</span>
                  <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{y.ad} <span style={{ fontWeight: 400, color: RENK.soluk, fontSize: 12.5 }}>{y.zaman}</span></span>
                    <span style={{ fontSize: 14, color: RENK.gri, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{y.metin}</span>
                    {y.haberBaslik ? <span style={{ fontSize: 12.5, color: RENK.koyu, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>↳ {y.haberBaslik}</span> : null}
                  </span>
                </button>
              ))}
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
