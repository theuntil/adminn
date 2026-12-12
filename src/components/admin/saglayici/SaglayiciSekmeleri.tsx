"use client";
/**
 * Sağlayıcı sayfasının sekmeleri (yama 316 · Faz 6 · denetim 6.3.5).
 *
 *   Genel · Bağlantı · Ayarlar · Doküman · Sağlık ve kota · Çalışma günlüğü · Değişiklik geçmişi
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
import type { Istatistik } from "@/components/admin/saglayici/tipler";
import SaglayiciDokuman from "@/components/admin/saglayici/SaglayiciDokuman";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { KATALOG } from "@/lib/saglayici-katalog";
import { ayarDegeri, ayarDenetle, SEMA, type AyarAlani, type SaglayiciTip } from "@/lib/saglayici-sema";
import { hataAcikla, sureOnce } from "@/lib/saglayici/hata-katalogu";
import { GRUP_SIRASI } from "@/lib/saglayici/manifest";
import { ayarAlanlari, DURUM_ROZETI, eksikSirlar, saglayiciDurumu, sonHata, type SaglayiciDurum, type SaglayiciSatiri } from "@/lib/servis-tanim";

export const SEKMELER = [
  ["genel", "Genel"], ["baglanti", "Bağlantı"], ["ayarlar", "Ayarlar"], ["dokuman", "Doküman"],
  ["saglik", "Sağlık ve kota"], ["gunluk", "Çalışma günlüğü"], ["gecmis", "Değişiklik geçmişi"],
] as const;
export type Sekme = (typeof SEKMELER)[number][0];
export const sekmeMi = (x: unknown): x is Sekme => SEKMELER.some(([k]) => k === x);

type Satir = SaglayiciSatiri & { sirlar?: Array<{ alan: string; cozulebilir?: boolean; ipucu?: string; guncellendi?: string }> };
interface Nabiz { canli?: boolean; son?: string | null; sn?: number | null }
interface Db { saglayicilar?: Satir[]; isciNabiz?: Nabiz | null; settings?: { domain?: unknown } | null }

const R = { koyu: "#163300", acik: "#9FE870", gri: "#454745", soluk: "#6A6C6A", zemin: "#F6F7F4", cizgi: "#E8EAE5", kirmizi: "#A11F26", sari: "#6B4500" };
const kart: React.CSSProperties = {
  background: "#fff", border: `1px solid ${R.cizgi}`, borderRadius: 24, padding: 20,
  boxShadow: "0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04)", display: "flex", flexDirection: "column", gap: 14,
};
const dugme = (tur: "ana" | "ikincil" | "tehlike" = "ikincil"): React.CSSProperties => ({
  height: 40, padding: "0 16px", borderRadius: 999, border: "none", cursor: "pointer", whiteSpace: "nowrap", fontSize: 14, fontWeight: 600,
  background: tur === "ana" ? R.acik : tur === "tehlike" ? "#FBE6E7" : "#EDF0EA", color: tur === "tehlike" ? R.kirmizi : R.koyu,
});
const girdi: React.CSSProperties = {
  width: "100%", minWidth: 0, height: 42, padding: "0 12px", borderRadius: 12, border: `1px solid ${R.cizgi}`,
  background: "#fff", fontSize: 14, color: "#0E0F0C", outline: "none",
};
const TON: Record<SaglayiciDurum, [string, string]> = {
  "Bağlı": ["#E2F6D5", R.koyu], "Hata": ["#FBE6E7", "#A8200D"], "Bot yok": ["#FFF1D1", R.sari], "Duraklatıldı": ["#FFF1D1", R.sari],
  "Taslak": ["#EDF0EA", R.gri], "Kaydedildi": ["#E6F0FF", "#1A3D8F"], "Sınanıyor": ["#E6F0FF", "#1A3D8F"], "Bağlanmadı": ["#EDF0EA", R.gri],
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

interface Onay { (baslik: string, metin: string, dugme: string, tamam: () => void): void }
function onayOku(x: unknown): Onay {
  const c = (x as { confirm?: unknown } | null | undefined)?.confirm;
  if (typeof c === "function") return c as Onay;
  return (baslik, metin, _d, tamam) => { if (typeof window !== "undefined" && window.confirm(`${baslik}\n\n${metin}`)) tamam(); };
}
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

function kartAnahtari(s: Satir): string | null {
  const k = KATALOG.find((x) => x.sistemId === s.id) ?? KATALOG.find((x) => x.tip === s.tip && x.ad === s.ad)
    ?? KATALOG.find((x) => x.tip === s.tip && x.anahtar === s.tip) ?? KATALOG.find((x) => x.tip === s.tip);
  return k?.anahtar ?? null;
}

/* ── Genel: durum kutusu ─────────────────────────────────────────── */
function DurumKutusu({ s, nabiz, api, duzenle, yenile }: { s: Satir; nabiz: Nabiz | null; api: PanelApi; duzenle: ((id: string) => void) | null; yenile: () => void }) {
  const botCanli = nabiz ? nabiz.canli === true : null;
  const d = saglayiciDurumu(s, botCanli);
  const sh = sonHata(s);
  const [is, setIs] = React.useState(false);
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
  const devam = () => {
    const sb = api.sb();
    if (!sb) return;
    kaydet(sb, { id: s.id, etkin: true }).then(() => { api.toast("success", `${s.ad} yeniden etkin`); yenile(); },
      (e: unknown) => api.toast("error", "Kaydedilemedi", hata(e)));
  };
  const eksik = eksikSirlar(s);
  const etiket = (ad: string) => SEMA[s.tip as SaglayiciTip]?.sirlar.find((x) => x.ad === ad)?.etiket ?? ad;
  return (
    <section style={kart} aria-label="Durum">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 18, fontWeight: 600, flex: "1 1 200px", minWidth: 0 }}>{s.ad}</span>
        <Rozet durum={d} />
        {d === "Duraklatıldı" ? <button type="button" style={dugme("ana")} onClick={devam}>Devam et</button> : null}
        {d === "Taslak" && duzenle ? <button type="button" style={dugme("ana")} onClick={() => duzenle(s.id)}>Bilgileri tamamla</button> : null}
        {d !== "Duraklatıldı" && d !== "Taslak" ? (
          <button type="button" style={dugme(d === "Kaydedildi" || d === "Hata" ? "ana" : "ikincil")} disabled={is || d === "Sınanıyor"} onClick={sinat}>
            {is || d === "Sınanıyor" ? "Sınanıyor…" : "Sına"}
          </button>
        ) : null}
      </div>
      <span style={{ fontSize: 14, color: R.gri, lineHeight: 1.5 }}>
        {d === "Bağlı" ? `Son başarılı çalışma ${zaman(s.son_basari_at ?? s.son_sinama?.bitti_at)}.` : null}
        {d === "Kaydedildi" ? "Henüz sınanmadı." : null}
        {d === "Sınanıyor" ? "İşçi sağlayıcıyı deniyor…" : null}
        {d === "Duraklatıldı" ? "Durduruldu." : null}
        {d === "Taslak" ? `Eksik: ${eksik.map(etiket).join(", ")}` : null}
      </span>
      {d === "Bot yok" ? (
        <HataKutusu kod="ISCI_YANIT_YOK" ileti={nabiz?.son ? `Son nabız ${sureOnce(nabiz.sn)}.` : "Hiç nabız gelmedi."} />
      ) : null}
      {d === "Hata" && sh ? <HataKutusu kod={sh.kod} ileti={sh.ileti} /> : null}
      {d === "Hata" && sh?.an ? <span style={{ fontSize: 12, color: R.soluk }}>Hata zamanı: {zaman(sh.an)} · art arda {sayi(s.ardisik_hata ?? 0)}</span> : null}
    </section>
  );
}

/* ── Bağlantı ─────────────────────────────────────────────────────── */
function Baglanti({ s, duzenle }: { s: Satir; duzenle: ((id: string) => void) | null }) {
  const S = SEMA[s.tip as SaglayiciTip];
  const A = ayarAlanlari(s.tip as SaglayiciTip);
  const kayitli = new Map((s.sirlar ?? []).map((x) => [x.alan, x]));
  return (
    <section style={kart} aria-label="Bağlantı">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 18, fontWeight: 600, flex: 1 }}>Bağlantı bilgileri</span>
        {duzenle ? <button type="button" style={dugme("ana")} onClick={() => duzenle(s.id)}>Bilgileri güncelle</button> : null}
      </div>
      <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "minmax(140px,max-content) 1fr", gap: "10px 18px", fontSize: 14 }}>
        <dt style={{ color: R.soluk }}>Tür</dt><dd style={{ margin: 0 }}>{S?.baslik ?? s.tip}</dd>
        {A.baglanti.map((a) => (
          <React.Fragment key={a.ad}>
            <dt style={{ color: R.soluk }}>{a.etiket}</dt>
            <dd style={{ margin: 0, overflowWrap: "anywhere" }}>{String(ayarDegeri(s.ayar ?? {}, a) || "—")}</dd>
          </React.Fragment>
        ))}
        {(S?.sirlar ?? []).map((x) => {
          const k = kayitli.get(x.ad);
          return (
            <React.Fragment key={x.ad}>
              <dt style={{ color: R.soluk }}>{x.etiket}</dt>
              <dd style={{ margin: 0, fontFamily: "ui-monospace,Menlo,monospace" }}>
                {k ? `${k.ipucu || "••••"}${k.cozulebilir === false ? " · okunamıyor, yeniden girin" : ""}` : (x.istege ? "—" : "girilmedi")}
              </dd>
            </React.Fragment>
          );
        })}
      </dl>
      <span style={{ fontSize: 12, color: R.soluk, lineHeight: 1.5 }}>
        Gizli bilgiler tarayıcıda kasanın açık anahtarıyla şifrelenir; panel düz metni görmez, yalnız son dört karakteri gösterilir.
      </span>
    </section>
  );
}

/* ── Ayarlar (manifestten) ────────────────────────────────────────── */
function Alan({ a, deger, degis, hataMetni: hm }: { a: AyarAlani; deger: unknown; degis: (v: unknown) => void; hataMetni: string | null }) {
  const kimlik = `ayar-${a.ad}`;
  const yardim = a.ipucu ? <span style={{ fontSize: 12, color: R.soluk, lineHeight: 1.4 }}>{a.ipucu}</span> : null;
  if (a.tur === "anahtar") {
    const acik = deger === true || deger === "true";
    return (
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "10px 12px", borderRadius: 14, border: `1px solid ${R.cizgi}` }}>
        <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>{a.etiket}</span>{yardim}
        </span>
        <button type="button" role="switch" aria-checked={acik} aria-label={a.etiket} onClick={() => degis(!acik)}
          style={{ width: 44, height: 26, borderRadius: 999, border: "none", padding: 3, cursor: "pointer", background: acik ? R.koyu : "#C9CCC5", flex: "none" }}>
          <span style={{ display: "block", width: 20, height: 20, borderRadius: 999, background: "#fff", transform: `translateX(${acik ? 18 : 0}px)`, transition: "transform .2s" }} />
        </button>
      </div>
    );
  }
  return (
    <label htmlFor={kimlik} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{ fontSize: 13, fontWeight: 600 }}>{a.etiket}</span>
      {a.tur === "secim" ? (
        <select id={kimlik} value={String(deger ?? "")} onChange={(e) => degis(e.target.value)} style={girdi}>
          {(a.secenekler ?? []).map((o) => <option key={o.deger} value={o.deger}>{o.etiket}</option>)}
        </select>
      ) : (
        <input id={kimlik} type={a.tur === "sayi" ? "number" : "text"} value={deger == null ? "" : String(deger)}
          {...(a.tur === "sayi" ? { min: a.alt, max: a.ust, inputMode: "numeric" as const } : {})}
          placeholder={a.yerTutucu ?? (a.tur === "liste" || a.tur === "kodlar" ? "virgülle ayırın" : "")}
          onChange={(e) => degis(a.tur === "sayi" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
          aria-invalid={hm ? true : undefined}
          style={{ ...girdi, borderColor: hm ? "#CB272F" : R.cizgi }} />
      )}
      {hm ? <span style={{ fontSize: 12, color: "#CB272F" }}>{hm}</span> : yardim}
    </label>
  );
}

function Ayarlar({ s, api, yenile }: { s: Satir; api: PanelApi; yenile: () => void }) {
  const A = ayarAlanlari(s.tip as SaglayiciTip).ayarlar;
  const [taslak, setTaslak] = React.useState<Record<string, unknown>>({});
  const [hatalar, setHatalar] = React.useState<Record<string, string>>({});
  const [kayit, setKayit] = React.useState(false);
  const [sunucuHatasi, setSunucuHatasi] = React.useState<string | null>(null);
  React.useEffect(() => { setTaslak({}); setHatalar({}); setSunucuHatasi(null); }, [s.id]);
  const deger = (a: AyarAlani) => (a.ad in taslak ? taslak[a.ad] : ayarDegeri(s.ayar ?? {}, a));
  const degisti = Object.keys(taslak).length > 0;
  const gruplar = new Map<string, AyarAlani[]>();
  for (const a of A) {
    const g = a.grup ?? "Diğer";
    gruplar.set(g, [...(gruplar.get(g) ?? []), a]);
  }
  const sira = [...gruplar.keys()].sort((x, y) => {
    const ix = GRUP_SIRASI.indexOf(x), iy = GRUP_SIRASI.indexOf(y);
    return (ix < 0 ? 99 : ix) - (iy < 0 ? 99 : iy);
  });
  const kaydetTikla = () => {
    const h: Record<string, string> = {};
    for (const a of A) {
      if (!(a.ad in taslak)) continue;
      const m = ayarDenetle(a, taslak[a.ad]);
      if (m) h[a.ad] = m;
    }
    setHatalar(h);
    if (Object.keys(h).length) return;
    const sb = api.sb();
    if (!sb) return;
    setKayit(true);
    setSunucuHatasi(null);
    kaydet(sb, { id: s.id, ayar: { ...(s.ayar ?? {}), ...taslak } }).then(() => {
      api.toast("success", "Ayarlar kaydedildi", s.ad);
      setTaslak({});
      yenile();
    }, (e: unknown) => setSunucuHatasi(hata(e))).finally(() => setKayit(false));
  };
  if (!A.length) return <section style={kart}><Bos baslik="Ayar yok" /></section>;
  return (
    <section style={kart} aria-label="Ayarlar">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 18, fontWeight: 600, flex: 1 }}>Ayarlar</span>
        {degisti ? <button type="button" style={dugme()} onClick={() => { setTaslak({}); setHatalar({}); }}>Vazgeç</button> : null}
        <button type="button" style={{ ...dugme("ana"), opacity: degisti ? 1 : 0.55 }} disabled={!degisti || kayit} onClick={kaydetTikla}>
          {kayit ? "Kaydediliyor…" : "Kaydet"}
        </button>
      </div>
      {sunucuHatasi ? <div role="alert" style={{ padding: "12px 14px", borderRadius: 14, background: "#FBE6E7", color: R.kirmizi, fontSize: 14 }}>{sunucuHatasi}</div> : null}
      {sira.map((g) => (
        <fieldset key={g} style={{ border: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
          <legend style={{ fontSize: 13, fontWeight: 700, color: R.gri, textTransform: "uppercase", letterSpacing: ".04em", padding: 0, marginBottom: 6 }}>{g}</legend>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: 12 }}>
            {(gruplar.get(g) ?? []).map((a) => (
              <Alan key={a.ad} a={a} deger={deger(a)} hataMetni={hatalar[a.ad] ?? null}
                degis={(v) => setTaslak((t) => ({ ...t, [a.ad]: v }))} />
            ))}
          </div>
        </fieldset>
      ))}
    </section>
  );
}

/* ── Sağlık ve kota ───────────────────────────────────────────────── */
function bugunBaslangic(): number {
  const g = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  return Date.parse(`${g}T00:00:00+03:00`);
}

function Saglik({ s, api }: { s: Satir; api: PanelApi }) {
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
  const mx = Math.max(1, ...saat.map((x) => Number(x.istek || 0)));
  const o = v.ozet;
  const basari = o.istek ? (o.basarili / o.istek) * 100 : null;
  const bugun = saat.filter((x) => Date.parse(x.saat) >= bugunBaslangic()).reduce((t, x) => t + Number(x.istek || 0), 0);
  const tavan = Number((s.ayar ?? {}).gunluk_istek_tavani ?? 0) || 0;
  const tavanVar = SEMA[s.tip as SaglayiciTip]?.ayarlar.some((a) => a.ad === "gunluk_istek_tavani") ?? false;
  const kutu = (k: string, deger: string, alt: string, kirmizi = false) => (
    <div style={{ background: "#EDF0EA", borderRadius: 20, padding: 16, display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: 13, color: R.gri }}>{k}</span>
      <span style={{ fontSize: 24, fontWeight: 600 }}>{deger}</span>
      <span style={{ fontSize: 12, color: kirmizi ? "#CB272F" : R.gri }}>{alt}</span>
    </div>
  );
  return (
    <section style={kart} aria-label="Sağlık ve kota">
      <span style={{ fontSize: 18, fontWeight: 600 }}>Sağlık ve kota</span>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12 }}>
        {kutu("Son 24 saat istek", sayi(o.istek), `${sayi(o.hata)} hata`, o.hata > 0)}
        {kutu("Başarı oranı", basari == null ? "—" : `%${basari.toFixed(1).replace(".", ",")}`, "son 24 saat")}
        {kutu("Ortalama yanıt", o.ort_ms == null ? "—" : `${sayi(Math.round(o.ort_ms))} ms`, "son 24 saat")}
        {tavanVar ? kutu("Bugün (Türkiye günü)", sayi(bugun), tavan ? `tavan ${sayi(tavan)} · kalan ${sayi(Math.max(0, tavan - bugun))}` : "tavan yok (sınırsız)", tavan > 0 && bugun >= tavan) : null}
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 110 }} aria-label="Saatlik istek">
        {saat.map((x) => (
          <span key={x.saat} title={`${x.saat.slice(11, 16)} · ${sayi(x.istek)} istek${x.hata ? ` · ${x.hata} hata` : ""}`}
            style={{ flex: 1, height: `${Math.max(2, Math.round((Number(x.istek || 0) / mx) * 100))}%`, borderRadius: "4px 4px 2px 2px", background: Number(x.hata || 0) > 0 ? "#FFC091" : R.acik }} />
        ))}
      </div>
    </section>
  );
}

/* ── Çalışma günlüğü ──────────────────────────────────────────────── */
interface GunlukSatiri { tur: "hata" | "duzeldi" | "sinama"; kod?: string | null; ileti?: string | null; an: string; ok?: boolean | null; durum?: string; sure_ms?: number | null }

function Gunluk({ s, api }: { s: Satir; api: PanelApi }) {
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
  if (!v.length) return <section style={kart}><Bos baslik="Kayıt yok" /></section>;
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

/* ── Değişiklik geçmişi ───────────────────────────────────────────── */
interface GecmisSatiri {
  id: number; olay: "olusturuldu" | "degisti" | "silindi" | "sir_yazildi" | "sir_silindi" | "geri_alindi";
  alan: string | null; eski: Record<string, unknown> | null; yeni: Record<string, unknown> | null; ne_zaman: string; kim: string; geri_alinabilir: boolean;
}

function degerMetni(a: AyarAlani | undefined, v: unknown): string {
  if (v === null || v === undefined || v === "") return "boş";
  if (a?.tur === "anahtar") return v === true ? "açık" : "kapalı";
  if (a?.tur === "secim") return a.secenekler?.find((o) => o.deger === String(v))?.etiket ?? String(v);
  return String(v).slice(0, 120);
}

function degisiklikler(s: Satir, g: GecmisSatiri): string[] {
  const alanlar = SEMA[s.tip as SaglayiciTip]?.ayarlar ?? [];
  const sirlar = SEMA[s.tip as SaglayiciTip]?.sirlar ?? [];
  const e = g.eski ?? {}, y = g.yeni ?? {};
  if (g.olay === "sir_yazildi" || g.olay === "sir_silindi") {
    const et = sirlar.find((x) => x.ad === g.alan)?.etiket ?? g.alan ?? "gizli bilgi";
    const ip = (g.olay === "sir_yazildi" ? (y.ipucu as string | undefined) : (e.ipucu as string | undefined)) ?? "";
    return [g.olay === "sir_yazildi" ? `${et} değiştirildi${ip ? ` (${ip})` : ""}` : `${et} silindi`];
  }
  if (g.olay === "olusturuldu") return ["Sağlayıcı eklendi"];
  if (g.olay === "silindi") return ["Sağlayıcı silindi"];
  const satir: string[] = [];
  const ea = (e.ayar ?? {}) as Record<string, unknown>, ya = (y.ayar ?? {}) as Record<string, unknown>;
  for (const k of new Set([...Object.keys(ea), ...Object.keys(ya)])) {
    const a = alanlar.find((x) => x.ad === k);
    satir.push(`${a?.etiket ?? k}: ${degerMetni(a, ea[k])} → ${degerMetni(a, ya[k])}`);
  }
  if ("etkin" in e) satir.push(`Durum: ${e.etkin ? "etkin" : "durdurulmuş"} → ${y.etkin ? "etkin" : "durdurulmuş"}`);
  if ("oncelik" in e) satir.push(`Öncelik: ${String(e.oncelik)} → ${String(y.oncelik)}`);
  if ("ad" in e) satir.push(`Ad: ${String(e.ad)} → ${String(y.ad)}`);
  if ("kaynak_slug" in e) satir.push(`Ajans hesabı: ${String(e.kaynak_slug ?? "yok")} → ${String(y.kaynak_slug ?? "yok")}`);
  return satir;
}

function Gecmis({ s, api, yenile }: { s: Satir; api: PanelApi; yenile: () => void }) {
  const [v, setV] = React.useState<GecmisSatiri[] | null | undefined>(undefined);
  const [tazele, setTazele] = React.useState(0);
  const onay = onayOku(api);
  React.useEffect(() => {
    let iptal = false;
    const sb = api.sb();
    setV(undefined);
    if (!sb) { setV(null); return; }
    void Promise.resolve(sb.rpc("admin_saglayici_gecmis", { p_id: s.id, p_sinir: 80 })).then(({ data, error }) => {
      if (!iptal) setV(error ? null : ((data ?? []) as GecmisSatiri[]));
    }, () => { if (!iptal) setV(null); });
    return () => { iptal = true; };
  }, [s.id, api, tazele]);
  const geriAl = (g: GecmisSatiri) => onay("Bu değişiklik geri alınsın mı?", degisiklikler(s, g).join("\n"), "Geri al", () => {
    const sb = api.sb();
    if (!sb) return;
    void Promise.resolve(sb.rpc("admin_saglayici_geri_al", { p_kayit: g.id })).then(({ error }) => {
      if (error) { api.toast("error", "Geri alınamadı", hata(error)); return; }
      api.toast("success", "Değişiklik geri alındı", s.ad);
      setTazele((n) => n + 1);
      yenile();
    }, (e: unknown) => api.toast("error", "Geri alınamadı", hata(e)));
  });
  if (v === undefined) return <section style={kart}><Iskelet satir={4} /></section>;
  if (v === null) return <section style={kart}><Bos baslik="Geçmiş okunamadı" metin="Biraz sonra yeniden deneyin." /></section>;
  if (!v.length) return <section style={kart}><Bos baslik="Değişiklik yok" /></section>;
  const OLAY: Record<GecmisSatiri["olay"], string> = {
    olusturuldu: "Eklendi", degisti: "Değişti", silindi: "Silindi", sir_yazildi: "Anahtar", sir_silindi: "Anahtar silindi", geri_alindi: "Geri alındı",
  };
  return (
    <section style={{ ...kart, padding: 8, gap: 0 }} aria-label="Değişiklik geçmişi">
      <span style={{ fontSize: 18, fontWeight: 600, padding: "12px 12px 8px" }}>Değişiklik geçmişi</span>
      {v.map((g, i) => (
        <div key={g.id} style={{ display: "flex", gap: 12, padding: "10px 12px", borderTop: i ? `1px solid ${R.cizgi}` : "none", alignItems: "flex-start", flexWrap: "wrap" }}>
          <span style={{ height: 24, padding: "0 10px", borderRadius: 999, background: g.olay === "geri_alindi" ? "#FFF1D1" : "#EDF0EA", color: R.koyu, fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", flex: "none" }}>
            {OLAY[g.olay]}
          </span>
          <span style={{ flex: "1 1 240px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
            {degisiklikler(s, g).map((m) => <span key={m} style={{ fontSize: 14, overflowWrap: "anywhere" }}>{m}</span>)}
            <span style={{ fontSize: 12, color: R.soluk }}>{g.kim} · {zaman(g.ne_zaman)}</span>
          </span>
          {g.geri_alinabilir ? <button type="button" style={dugme()} onClick={() => geriAl(g)}>Geri al</button> : null}
        </div>
      ))}
    </section>
  );
}

/* ── kök ──────────────────────────────────────────────────────────── */
export default function SaglayiciSekmeleri(props: { db?: unknown; api?: unknown; idler?: unknown; sekme?: unknown; sec?: unknown; duzenle?: unknown }) {
  const api = apiOku(props.api);
  const db = (props.db ?? {}) as Db;
  const idler = Array.isArray(props.idler) ? props.idler.filter((x): x is string => typeof x === "string") : [];
  const satirlar = idler.map((id) => (db.saglayicilar ?? []).find((x) => x.id === id)).filter((x): x is Satir => !!x);
  const [ic, setIc] = React.useState<Sekme>("genel");
  const sekme: Sekme = sekmeMi(props.sekme) ? props.sekme : ic;
  const sec = (k: Sekme) => { setIc(k); if (typeof props.sec === "function") (props.sec as (k: string) => void)(k); };
  const [secili, setSecili] = React.useState<string | null>(null);
  const s = satirlar.find((x) => x.id === secili) ?? satirlar[0] ?? null;
  const duzenle = typeof props.duzenle === "function" ? (props.duzenle as (id: string) => void) : null;
  const yenile = yenileOku(props.api);
  if (!api) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div role="tablist" aria-label="Sağlayıcı" style={{ display: "flex", gap: 4, padding: 4, borderRadius: 999, background: "#EDF0EA", overflowX: "auto", width: "fit-content", maxWidth: "100%" }}>
        {SEKMELER.map(([k, ad]) => (
          <button key={k} type="button" role="tab" aria-selected={sekme === k} onClick={() => sec(k)}
            style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", cursor: "pointer", whiteSpace: "nowrap", fontSize: 14, fontWeight: 600,
              background: sekme === k ? R.koyu : "transparent", color: sekme === k ? "#fff" : R.koyu }}>
            {ad}
          </button>
        ))}
      </div>
      {satirlar.length > 1 && sekme !== "genel" ? (
        <div role="radiogroup" aria-label="Sağlayıcı seç" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {satirlar.map((x, i) => (
            <button key={x.id} type="button" role="radio" aria-checked={s?.id === x.id} onClick={() => setSecili(x.id)}
              style={{ height: 34, padding: "0 14px", borderRadius: 999, cursor: "pointer", fontSize: 13, fontWeight: 600,
                border: `1px solid ${s?.id === x.id ? R.koyu : R.cizgi}`, background: s?.id === x.id ? "#F6FBF1" : "#fff", color: R.koyu }}>
              {x.ad}{i === 0 ? " · birincil" : ` · yedek ${i}`}
            </button>
          ))}
        </div>
      ) : null}
      {!s ? (
        sekme === "genel" ? null : <section style={kart}><Bos baslik="Sağlayıcı bağlı değil" /></section>
      ) : sekme === "genel" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {satirlar.map((x) => <DurumKutusu key={x.id} s={x} nabiz={db.isciNabiz ?? null} api={api} duzenle={duzenle} yenile={yenile} />)}
          {s.tip === "r2" ? <DepoCors api={api} siteAlani={(typeof db.settings?.domain === "string" && db.settings.domain) || siteKoku()} /> : null}
        </div>
      ) : sekme === "baglanti" ? <Baglanti s={s} duzenle={duzenle} />
        : sekme === "ayarlar" ? <Ayarlar s={s} api={api} yenile={yenile} />
        : sekme === "dokuman" ? <section style={kart}><SaglayiciDokuman anahtar={kartAnahtari(s)} notlar={null} tam /></section>
        : sekme === "saglik" ? <Saglik s={s} api={api} />
        : sekme === "gunluk" ? <Gunluk s={s} api={api} />
        : <Gecmis s={s} api={api} yenile={yenile} />}
    </div>
  );
}
