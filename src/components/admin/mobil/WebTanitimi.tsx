"use client";
/**
 * MOBİL UYGULAMA › WEB TANITIMI (52: tipli; yere göre bölümler, sitedekiyle aynı önizleme)
 *
 * ┌─ HANGİ AYAR NEREDE GÖRÜNÜR ─────────────────────────────────────────┐
 * │ Uygulama simgesi: Reels kartı, uygulama sayfası, sitedeki bildirim  │
 * │   daveti, web bildirimleri ve panelin bütün bildirim önizlemeleri.  │
 * │ Site tanıtım bloğu (ana sayfa, haber sayfasının altı): blok başlığı,│
 * │   mağaza rozetleri, tanıtım görseli. Mağaza bağlantısı yoksa sitede │
 * │   hiç çizilmez.                                                      │
 * │ Reels tanıtım kartı (Reels akışında araya girer): simge, uygulama   │
 * │   adı (boşsa site adı), kısa açıklama, ekran görüntüleri, indirme.  │
 * └─────────────────────────────────────────────────────────────────────┘
 * Değişiklikler mobil sayfanın taslağına yazılır (sayfanın kayıt çubuğu kaydeder: sistem.ts "mobile");
 * görseller R2'ye (varlik/) hemen yüklenir, kayıtla ayara geçer.
 */
import React from "react";

import { apiOku } from "@/components/admin/bildirim/ortak";
import { dosyaDenetle } from "@/lib/gorsel-ayar";
import { r2Yukle } from "@/lib/upload";
import {
  basHarf, blokBaslikSatirlari, magazaListesi, tanitimDurumu, uygulamaAdi, VARSAYILAN_BLOK_BASLIGI, type MagazaKodu, type MagazaTanimi,
} from "@/lib/web-tanitimi";

interface Promo {
  reels?: boolean; site?: boolean; title?: string; name?: string; desc?: string;
  art?: string; artKey?: string; shots?: string[]; shotKeys?: string[];
  stats?: boolean; statRows?: Array<{ ust?: string; orta?: string; alt?: string }>;
  badges?: boolean; links?: Partial<Record<MagazaKodu, string>>;
}
interface Taslak { appIcon?: string; appIconKey?: string; appStore?: string; playStore?: string; promo?: Promo }
type Sekme = "site" | "reels";

const R = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", yazi: "#0E0F0C", gri: "#454745", soluk: "#6A6C6A", kenar: "#C9CCC5", zemin: "var(--kb-notr-acik, #F6F7F4)", kirmizi: "#A11F26" };
const KABUL = "image/png,image/jpeg,image/webp,image/avif,image/gif";
const SINIR = { title: 40, name: 30, desc: 80 } as const;

export default function WebTanitimi(props: { d?: unknown; set?: unknown; siteAdi?: unknown; api?: unknown }) {
  const d: Taslak = props.d && typeof props.d === "object" ? (props.d as Taslak) : {};
  const set = typeof props.set === "function" ? (props.set as (p: Record<string, unknown>) => void) : null;
  const api = apiOku(props.api);
  const siteAdi = typeof props.siteAdi === "string" ? props.siteAdi : "";
  const [sekme, setSekme] = React.useState<Sekme>("site");
  const [yukleniyor, setYukleniyor] = React.useState<"icon" | "art" | "shots" | null>(null);

  const p: Promo = { reels: false, site: false, title: "", name: "", desc: "", art: "", shots: [], ...(d.promo ?? {}) };
  const L: Partial<Record<MagazaKodu, string>> = { ios: d.appStore ?? "", android: d.playStore ?? "", huawei: "", ...(p.links ?? {}) };
  const setP = (q: Partial<Promo>) => set?.({ promo: { ...p, links: L, ...q } });
  const ad = uygulamaAdi(p.name, siteAdi);
  const simge = d.appIcon || "";
  const shots = (p.shots ?? []).slice(0, 4);
  const magazalar = magazaListesi(L);
  const durum = tanitimDurumu({ site: !!p.site, reels: !!p.reels, magazaVar: magazalar.length > 0 });

  if (!api || !set) return null;

  const yukle = async (ne: "icon" | "art", f: File | undefined, tamam: (url: string, key: string) => void) => {
    if (!f) return;
    const sorun = dosyaDenetle(f, { gif: true });
    if (sorun) { api.toast("error", "Bu dosya yüklenemez", sorun); return; }
    setYukleniyor(ne);
    try {
      const y = await r2Yukle(f, "varlik", f.name);
      tamam(y.url, y.key);
    } catch (e) {
      api.toast("error", "Yüklenemedi", e instanceof Error ? e : String(e));
    } finally {
      setYukleniyor(null);
    }
  };
  const ekranEkle = async (fs: File[]) => {
    if (!fs.length) return;
    const uygun = fs.filter((f) => !dosyaDenetle(f, { gif: true })).slice(0, 4 - shots.length);
    if (uygun.length < fs.length) api.toast("error", "Bazı dosyalar eklenmedi", "En fazla 4 görsel; PNG, JPG, WEBP, AVIF ya da GIF, 10 MB'a kadar.");
    if (!uygun.length) return;
    setYukleniyor("shots");
    try {
      /* biri yüklenemese de yüklenenler eklenir (yüklenmiş dosya kayıtsız kalmasın) */
      const sonuc = await Promise.allSettled(uygun.map((f) => r2Yukle(f, "varlik", f.name)));
      const ys = sonuc.flatMap((x) => (x.status === "fulfilled" ? [x.value] : []));
      const hata = sonuc.find((x): x is PromiseRejectedResult => x.status === "rejected");
      if (ys.length) setP({ shots: [...shots, ...ys.map((y) => y.url)].slice(0, 4), shotKeys: [...(p.shotKeys ?? []), ...ys.map((y) => y.key)].slice(0, 4) });
      if (hata) api.toast("error", ys.length ? "Bazı görseller yüklenemedi" : "Yüklenemedi", hata.reason instanceof Error ? hata.reason : String(hata.reason));
    } finally {
      setYukleniyor(null);
    }
  };
  const odak = (k: Sekme) => ({ onFocusCapture: () => setSekme(k), onPointerDownCapture: () => setSekme(k) });

  return (
    <section aria-label="Web tanıtımı" style={{ background: "#fff", border: "1px solid #E8EAE5", borderRadius: 28, padding: "clamp(20px,3vw,28px)",
      display: "flex", flexDirection: "column", gap: 24, minWidth: 0 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontFamily: "Wise,Inter,sans-serif", fontSize: 32, lineHeight: 1 }}>Web tanıtımı</span>
          <span style={{ height: 26, padding: "0 10px", borderRadius: 999, background: durum.yayinda ? "var(--kb-yumusak, #E2F6D5)" : "var(--kb-notr, #EDF0EA)",
            color: durum.yayinda ? R.koyu : R.gri, fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center" }}>
            {durum.yayinda ? "Yayında" : "Kapalı"}
          </span>
        </div>
        <span style={{ fontSize: 15, lineHeight: 1.45, color: R.gri }}>{durum.metin}</span>
      </div>

      <div className="kb-wt-izgara">
        <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
          <div {...odak("reels")} style={{ background: R.zemin, borderRadius: 24, padding: 20, display: "flex", alignItems: "center", gap: 18 }}>
            <span style={{ width: 80, height: 80, borderRadius: 22, overflow: "hidden", flex: "none", background: simge ? "#fff" : R.koyu, color: R.acik,
              display: "grid", placeItems: "center", fontFamily: "Wise,Inter,sans-serif", fontSize: 32, boxShadow: "0 4px 16px rgba(14,15,12,.12)" }}>
              {simge ? <img src={simge} alt="Uygulama simgesi" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : basHarf(ad)}
            </span>
            <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: 17, fontWeight: 700 }}>Uygulama simgesi</span>
              <span style={{ fontSize: 13.5, lineHeight: 1.45, color: R.gri }}>
                Kare, en az 512×512.
              </span>
              <span style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                <DosyaDugmesi ana={!simge} mesgul={yukleniyor === "icon"} etiket={simge ? "Simgeyi değiştir" : "Simge yükle"}
                  sec={(f) => void yukle("icon", f, (u, k) => set({ appIcon: u, appIconKey: k }))}>{simge ? "Değiştir" : "Simge yükle"}</DosyaDugmesi>
                {simge ? <button type="button" aria-label="Simgeyi kaldır" onClick={() => set({ appIcon: "", appIconKey: "" })} style={dugmeStil(false, true)}>Kaldır</button> : null}
              </span>
            </span>
          </div>

          <Bolum baslik="Site tanıtım bloğu" acik={!!p.site} degis={(v) => setP({ site: v })} {...odak("site")}>
            {!magazalar.length ? <Uyari>Mağaza bağlantısı yok; blok sitede çizilmez. Mağaza bağlantıları'ndan ekleyebilirsin.</Uyari> : null}
            <Alan etiket="Blok başlığı" sinir={SINIR.title} deger={p.title ?? ""} yer={VARSAYILAN_BLOK_BASLIGI}
              degis={(v) => setP({ title: v })} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <span style={{ width: 54, aspectRatio: "9 / 16", borderRadius: 12, overflow: "hidden", flex: "none", display: "grid", placeItems: "center",
                background: p.art ? "#0B0B0C" : "#fff", border: p.art ? "none" : `1.5px dashed ${R.kenar}`, color: R.soluk }}>
                {p.art ? <img src={p.art} alt="Tanıtım görseli" style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : <YukleIkonu />}
              </span>
              <span style={{ flex: "1 1 160px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>Tanıtım görseli</span>
                <span style={{ fontSize: 13, color: R.soluk }}>Dikey, şeffaf PNG</span>
              </span>
              <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <DosyaDugmesi ana={!p.art} mesgul={yukleniyor === "art"} etiket={p.art ? "Tanıtım görselini değiştir" : "Tanıtım görseli yükle"}
                  sec={(f) => void yukle("art", f, (u, k) => setP({ art: u, artKey: k }))}>{p.art ? "Değiştir" : "Yükle"}</DosyaDugmesi>
                {p.art ? <button type="button" aria-label="Tanıtım görselini kaldır" onClick={() => setP({ art: "", artKey: "" })} style={dugmeStil(false, true)}>Kaldır</button> : null}
              </span>
            </div>
          </Bolum>

          <Bolum baslik="Reels tanıtım kartı" acik={!!p.reels} degis={(v) => setP({ reels: v })} {...odak("reels")}>
            <Alan etiket="Uygulama adı" sinir={SINIR.name} deger={p.name ?? ""} yer={siteAdi || "Uygulama adı"} degis={(v) => setP({ name: v })} />
            <Alan etiket="Kısa açıklama" sinir={SINIR.desc} deger={p.desc ?? ""} yer="Örn. Son dakika haberleri cebinde" degis={(v) => setP({ desc: v })} />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <span style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 14, fontWeight: 600 }}>
                <span>Ekran görüntüleri</span><span style={{ fontWeight: 500, color: R.soluk, fontVariantNumeric: "tabular-nums" }}>{`${shots.length}/4`}</span>
              </span>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {shots.map((src, i) => (
                  <span key={`${src}-${i}`} style={{ position: "relative", width: 64, aspectRatio: "9 / 19.5", borderRadius: 14, overflow: "hidden", background: "var(--kb-notr, #EDF0EA)", flex: "none" }}>
                    <img src={src} alt={`Ekran görüntüsü ${i + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <button type="button" aria-label={`Ekran görüntüsü ${i + 1}: kaldır`}
                      onClick={() => setP({ shots: shots.filter((_, j) => j !== i), shotKeys: (p.shotKeys ?? []).filter((_, j) => j !== i) })}
                      style={{ position: "absolute", right: 4, top: 4, width: 24, height: 24, borderRadius: 999, border: "none", background: "rgba(255,255,255,.92)",
                        color: R.yazi, fontSize: 16, lineHeight: 1, cursor: "pointer", display: "grid", placeItems: "center", padding: 0 }}>×</button>
                  </span>
                ))}
                {shots.length < 4 ? (
                  <label className="kb-dosya-dugme" style={{ position: "relative", width: 64, aspectRatio: "9 / 19.5", borderRadius: 14, border: `1.5px dashed ${R.kenar}`,
                    background: "#fff", color: R.koyu, display: "grid", placeItems: "center", cursor: yukleniyor ? "default" : "pointer", flex: "none" }}>
                    {yukleniyor === "shots" ? <span className="kb-isk" style={{ position: "absolute", inset: 0 }} /> : <span aria-hidden="true" style={{ fontSize: 24, lineHeight: 1 }}>+</span>}
                    <input type="file" accept={KABUL} multiple aria-label="Ekran görüntüsü ekle" disabled={yukleniyor !== null}
                      onChange={(e) => { const fs = [...(e.target.files ?? [])]; e.target.value = ""; void ekranEkle(fs); }}
                      style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", height: "100%", cursor: "inherit" }} />
                  </label>
                ) : null}
              </div>
              <span style={{ fontSize: 13, color: R.soluk }}>Dikey, en fazla 4</span>
            </div>
          </Bolum>
        </div>

        <div className="kb-wt-onizleme">
          <div role="tablist" aria-label="Tanıtım önizlemesi" style={{ display: "inline-flex", alignSelf: "flex-start", gap: 2, padding: 4, borderRadius: 999, background: "var(--kb-notr, #EDF0EA)" }}>
            {([["site", "Site bloğu"], ["reels", "Reels kartı"]] as const).map(([k, etiket]) => (
              <button key={k} type="button" role="tab" aria-selected={sekme === k} onClick={() => setSekme(k)}
                style={{ height: 38, padding: "0 16px", borderRadius: 999, border: "none", background: sekme === k ? R.koyu : "transparent",
                  color: sekme === k ? "#fff" : R.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "background .2s" }}>{etiket}</button>
            ))}
          </div>
          <div role="tabpanel" aria-label={sekme === "site" ? "Site bloğu önizlemesi" : "Reels kartı önizlemesi"}
            style={{ borderRadius: 24, background: R.zemin, padding: "clamp(14px,2.5vw,28px)", display: "grid", placeItems: "center", minWidth: 0 }}>
            {sekme === "site" ? (
              <SiteBlogu baslik={p.title ?? ""} gorsel={p.art || ""} magazalar={magazalar} acik={!!p.site} />
            ) : (
              <ReelsKarti ad={ad} aciklama={p.desc ?? ""} simge={simge} ekranlar={shots} magazalar={magazalar} acik={!!p.reels}
                istatistik={(p.statRows ?? []).slice(0, 4)} />
            )}
          </div>
          <span style={{ fontSize: 13, color: R.soluk, textAlign: "center" }}>
            {sekme === "site"
              ? (!p.site ? "Kapalı: sitede görünmüyor." : magazalar.length ? "Sitede böyle görünür." : "Mağaza bağlantısı eklenince sitede böyle görünür.")
              : (p.reels ? "Reels akışında böyle görünür." : "Kapalı: Reels akışında görünmüyor.")}
          </span>
        </div>
      </div>
    </section>
  );
}

function dugmeStil(ana: boolean, tehlike = false): React.CSSProperties {
  return {
    height: 40, padding: "0 16px", borderRadius: 999, border: "none", background: tehlike ? "transparent" : ana ? R.acik : "#fff",
    color: tehlike ? R.kirmizi : R.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center",
    fontFamily: "inherit", whiteSpace: "nowrap", position: "relative",
  };
}

function YukleIkonu() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" />
    </svg>
  );
}

function DosyaDugmesi({ children, etiket, ana, mesgul, sec }: { children: React.ReactNode; etiket: string; ana: boolean; mesgul: boolean; sec: (f: File | undefined) => void }) {
  return (
    <label className="kb-dosya-dugme" style={{ ...dugmeStil(ana), opacity: mesgul ? 0.6 : 1, cursor: mesgul ? "default" : "pointer" }}>
      {mesgul ? "Yükleniyor…" : children}
      <input type="file" accept={KABUL} disabled={mesgul} aria-label={etiket}
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; sec(f); }}
        style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", height: "100%", cursor: "inherit" }} />
    </label>
  );
}

function Bolum({ baslik, alt, acik, degis, children, onFocusCapture, onPointerDownCapture }: {
  baslik: string; alt?: string; acik: boolean; degis: (v: boolean) => void; children: React.ReactNode;
  onFocusCapture: () => void; onPointerDownCapture: () => void;
}) {
  return (
    <div role="group" aria-label={baslik} onFocusCapture={onFocusCapture} onPointerDownCapture={onPointerDownCapture}
      style={{ background: R.zemin, borderRadius: 24, padding: 20, display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 17, fontWeight: 700 }}>{baslik}</span>
          {alt ? <span style={{ fontSize: 13.5, color: R.gri }}>{alt}</span> : null}
        </span>
        <button type="button" role="switch" aria-checked={acik} aria-label={baslik} onClick={() => degis(!acik)}
          style={{ width: 52, height: 32, borderRadius: 999, border: "none", background: acik ? R.koyu : R.kenar, padding: 3, cursor: "pointer", flex: "none", transition: "background .25s" }}>
          <span style={{ display: "block", width: 26, height: 26, borderRadius: 999, background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,.2)",
            transform: acik ? "translateX(20px)" : "none", transition: "transform .3s cubic-bezier(.3,1.4,.5,1)" }} />
        </button>
      </div>
      {/* 63: kapalıyken alanlar soluklaşmıyor — düzenlenebilir alanın yazısı okunur kalmalı (soluk hâli 2,3:1'e düşüyordu) */}
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>{children}</div>
    </div>
  );
}

function Uyari({ children }: { children: React.ReactNode }) {
  return <span role="note" style={{ fontSize: 13.5, lineHeight: 1.45, color: "#6B4500", background: "#FFF1D1", borderRadius: 14, padding: "10px 12px" }}>{children}</span>;
}

function Alan({ etiket, sinir, deger, yer, ipucu, degis }: { etiket: string; sinir: number; deger: string; yer: string; ipucu?: string; degis: (v: string) => void }) {
  const kimlik = React.useId();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
      <span style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 14, fontWeight: 600 }}>
        <label htmlFor={kimlik}>{etiket}</label>
        <span aria-hidden="true" style={{ fontWeight: 500, color: deger.length >= sinir ? R.kirmizi : R.soluk, fontVariantNumeric: "tabular-nums" }}>{`${deger.length}/${sinir}`}</span>
      </span>
      <input id={kimlik} className="kb-wt-girdi" value={deger} maxLength={sinir} placeholder={yer} onChange={(e) => degis(e.target.value.slice(0, sinir))}
        style={{ height: 52, padding: "0 16px", borderRadius: 16, border: `1px solid ${R.kenar}`, background: "#fff", fontSize: 16, color: R.yazi,
          outline: "none", fontFamily: "inherit", minWidth: 0, width: "100%", boxSizing: "border-box" }} />
      {ipucu ? <span style={{ fontSize: 13, color: R.soluk }}>{ipucu}</span> : null}
    </div>
  );
}

/** Sitenin tanıtım bloğu (web UygulamaTanitim, açık tema): koyu blok, başlık, mağaza rozetleri, sağda görsel */
/**
 * Sitedeki blok (web UygulamaTanitim, 57): büyük büyük harfli başlık ve mağaza kartları; bilgisayar görünümünde
 * sağda telefon görseli alta yaslı, bloğun ~%86'sı boyunda (blok görsel yüzünden uzamaz). Telefonda görsel yok.
 */
function SiteBlogu({ baslik, gorsel, magazalar, acik }: { baslik: string; gorsel: string; magazalar: MagazaTanimi[]; acik: boolean }) {
  const satirlar = blokBaslikSatirlari(baslik);
  return (
    <div aria-hidden="true" data-onizleme="" style={{ position: "relative", width: "100%", maxWidth: 620, minHeight: 190, borderRadius: 26, background: "#0B0B0C", color: "#fff", overflow: "hidden",
      containerType: "inline-size",
      display: "grid", gridTemplateColumns: gorsel ? "minmax(0,1fr) minmax(0,34%)" : "minmax(0,1fr)",
      opacity: acik && magazalar.length ? 1 : 0.55, transition: "opacity .25s" }}>
      <div style={{ minWidth: 0, padding: "clamp(20px,3vw,30px)", paddingRight: gorsel ? 0 : undefined, display: "flex", flexDirection: "column", justifyContent: "center",
        alignItems: "flex-start", gap: 16 }}>
        <span lang="tr" style={{ fontFamily: "Wise,Inter,sans-serif", fontWeight: 900, fontSize: "clamp(22px,6.4cqi,36px)", lineHeight: 1, textTransform: "uppercase",
          letterSpacing: "-0.01em", maxWidth: "16ch", overflowWrap: "break-word" }}>
          {satirlar.map((s, i) => <span key={i} style={{ display: "block" }}>{s}</span>)}
        </span>
        <span style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {magazalar.map((m) => (
            <span key={m.k} style={{ display: "flex", alignItems: "center", gap: 8, height: 44, padding: "0 14px 0 12px", borderRadius: 999, background: "#fff", color: "#0B0B0C" }}>
              <img src={m.logo} alt="" style={{ width: 22, height: 22, borderRadius: 6, objectFit: "contain" }} />
              <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
                <span style={{ fontSize: 10, opacity: 0.68 }}>Hemen indirin</span><b style={{ fontSize: 13.5, whiteSpace: "nowrap" }}>{m.ad}</b>
              </span>
            </span>
          ))}
          {!magazalar.length ? <span style={{ fontSize: 13, color: "rgba(255,255,255,.7)" }}>Mağaza kartları burada görünür.</span> : null}
        </span>
      </div>
      {gorsel ? (
        <div aria-hidden="true" style={{ position: "relative", minWidth: 0 }}>
          <img src={gorsel} alt="" style={{ position: "absolute", right: 18, bottom: 0, height: "86%", width: "auto", maxWidth: "calc(100% - 18px)",
            objectFit: "contain", objectPosition: "right bottom", display: "block" }} />
        </div>
      ) : null}
    </div>
  );
}

/** Reels akışındaki uygulama kartı (web UygulamaKarti, telefon görünümü) */
function ReelsKarti({ ad, aciklama, simge, ekranlar, magazalar, istatistik, acik }: {
  ad: string; aciklama: string; simge: string; ekranlar: string[]; magazalar: MagazaTanimi[];
  istatistik: Array<{ ust?: string; orta?: string; alt?: string }>; acik: boolean;
}) {
  const ilk = magazalar[0] ?? null;
  return (
    <div aria-hidden="true" data-onizleme="" style={{ width: 290, maxWidth: "100%", aspectRatio: "9 / 17.5", borderRadius: 38, background: "#1B1C19", padding: 7, boxSizing: "border-box",
      boxShadow: "0 24px 60px rgba(14,15,12,.22)", opacity: acik ? 1 : 0.55, transition: "opacity .25s" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 31, overflow: "hidden", background: "#0b0c0e", color: "#fff", display: "flex", flexDirection: "column",
        padding: "44px 16px 18px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
          <span style={{ width: 56, height: 56, borderRadius: 17, overflow: "hidden", flex: "none", background: "rgba(255,255,255,.1)", display: "grid", placeItems: "center",
            fontSize: 22, fontWeight: 800, boxShadow: "0 4px 16px rgba(0,0,0,.22)" }}>
            {simge ? <img src={simge} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : basHarf(ad)}
          </span>
          <span style={{ minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 16.5, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ad}</span>
            <span style={{ display: "block", fontSize: 12.5, marginTop: 3, color: "rgba(255,255,255,.65)" }}>{aciklama.trim() || "Haberler cebinde"}</span>
          </span>
        </div>
        {istatistik.length ? (
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${istatistik.length}, minmax(0,1fr))`, marginTop: 16 }}>
            {istatistik.map((s, i) => (
              <span key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, minWidth: 0, padding: "0 4px",
                borderInlineStart: i ? "1px solid rgba(255,255,255,.14)" : "none" }}>
                <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase", color: "rgba(255,255,255,.55)", maxWidth: "100%",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.ust}</span>
                <span style={{ fontSize: 15, fontWeight: 800 }}>{s.orta}</span>
                <span style={{ fontSize: 9, color: "rgba(255,255,255,.55)", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.alt}</span>
              </span>
            ))}
          </div>
        ) : null}
        <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", gap: 8, overflow: "hidden", marginBlock: 14 }}>
          {ekranlar.length ? ekranlar.map((s, i) => (
            <span key={i} style={{ height: "100%", maxHeight: 250, aspectRatio: "9 / 19.5", borderRadius: 14, overflow: "hidden", flex: "none", border: "1px solid rgba(255,255,255,.12)" }}>
              <img src={s} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </span>
          )) : (
            <span style={{ flex: 1, height: "100%", borderRadius: 16, border: "1.5px dashed rgba(255,255,255,.2)", display: "grid", placeItems: "center", textAlign: "center",
              fontSize: 12, color: "rgba(255,255,255,.6)", padding: 12, boxSizing: "border-box" }}>Ekran görüntüleri burada yana kayar</span>
          )}
        </div>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", padding: "13px 0", borderRadius: 999,
          background: "#0a84ff", color: "#fff", fontSize: 14.5, fontWeight: 700, opacity: ilk ? 1 : 0.5 }}>
          Şimdi indir
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v12M6 12l6 6 6-6" /></svg>
        </span>
        <span style={{ fontSize: 11, textAlign: "center", marginTop: 9, color: "rgba(255,255,255,.45)" }}>{ilk ? `${ilk.ad} üzerinden ücretsiz` : "Yakında"}</span>
      </div>
    </div>
  );
}
