"use client";
/**
 * Servisler › Yapay zekâ › Görevler (36).
 *
 * İki grup: "Her haberde" (yeni gelen her habere kendiliğinden) ve "İsteğe bağlı" (haber sayfasından ya da
 * düzenleyiciden istenince). Sürükle-bırakla sıra ve grup değişir (klavyeyle: ↑ ↓ ve grup düğmesi). Çeviri görevleri
 * dil yönetimindeki dillerden; aynı dile ikinci görev açılmaz. Çocuğa uygunluk ve önem sistem görevi: silinmez,
 * kapatılabilir ya da isteğe bağlıya alınabilir.
 */
import React from "react";

import { apiOku, Iskelet } from "@/components/admin/bildirim/ortak";
import { Dugme, RENK } from "@/components/admin/ayar/kit";
import { Pencere } from "@/components/admin/ortak/AdimliPencere";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import {
  DURUM_ADI, gorevListesiOku, HAZIR_GOREVLER, tasi, TUR_ADI,
  type Gorev, type GorevCiktisi, type GorevGrubu, type GorevListesi,
} from "@/lib/ai-gorev";

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const GRUPLAR: ReadonlyArray<{ grup: GorevGrubu; ad: string }> = [{ grup: "zorunlu", ad: "Her haberde" }, { grup: "istege_bagli", ad: "İsteğe bağlı" }];
const CIKTI_ADI: Record<GorevCiktisi, string> = { metin: "Metin", liste: "Liste", sayi: "Sayı", evet_hayir: "Evet / hayır" };
const DURUM_RENK: Record<string, [string, string]> = {
  tamamlandi: ["#E2F6D5", "#163300"], basarisiz: ["#FBE6E7", "#A11F26"], bekliyor: ["#FFF1D1", "#6B4500"], isleniyor: ["#E6F0FF", "#1A3D8F"], atlandi: ["#EDF0EA", "#454745"],
};
const girdi: React.CSSProperties = {
  width: "100%", height: 46, padding: "0 14px", borderRadius: 12, border: `1px solid ${RENK.kenar}`, fontSize: 15, fontFamily: "inherit", color: RENK.yazi, background: "#fff", outline: "none",
};

interface Taslak { id: string | null; tur: "ceviri" | "alan"; ad: string; aciklama: string; cikti: GorevCiktisi; grup: GorevGrubu; dil: string; aktif: boolean; sistem: boolean }

function once(iso: string | null): string {
  if (!iso) return "";
  const sn = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 1000));
  if (!Number.isFinite(sn)) return "";
  return sn < 90 ? "az önce" : sn < 3600 ? `${Math.round(sn / 60)} dk önce` : sn < 86_400 ? `${Math.round(sn / 3600)} sa önce` : `${Math.round(sn / 86_400)} gün önce`;
}

export default function AiGorevleri(props: { api?: unknown }) {
  const api = apiOku(props.api);
  const [v, setV] = React.useState<GorevListesi | null | undefined>(undefined);
  const [mesgul, setMesgul] = React.useState(false);
  const [taslak, setTaslak] = React.useState<Taslak | null>(null);
  const [surukle, setSurukle] = React.useState<string | null>(null);
  const [silinecek, setSilinecek] = React.useState<Gorev | null>(null);
  /* sitedeki "yapay zekâ özeti" kutusu (site_settings.ai_summary_enabled) — işçinin anahtarından ayrı */
  const [siteOzet, setSiteOzet] = React.useState<boolean | null>(null);

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb) return;
    const [g, s] = await Promise.all([
      sb.rpc("admin_ai_gorevler"),
      sb.from("site_settings").select("ai_summary_enabled").maybeSingle(),
    ]);
    setV(g.error ? null : gorevListesiOku(g.data));
    setSiteOzet(s.error ? null : (s.data as { ai_summary_enabled?: boolean } | null)?.ai_summary_enabled !== false);
  }, [api]);
  React.useEffect(() => { void oku(); }, [oku]);

  if (!api) return null;
  if (v === undefined) return <Iskelet satir={4} />;
  if (v === null) return <div role="alert" style={{ padding: 16, borderRadius: 16, background: "#FBE6E7", color: "#5E1014", fontSize: 14 }}>Görevler okunamadı. Ayar yönetme izni gerekir.</div>;

  const islem = async (ad: string, args: Record<string, unknown>, basari?: string): Promise<boolean> => {
    const sb = api.sb();
    if (!sb || mesgul) return false;
    setMesgul(true);
    try {
      const { error } = await sb.rpc(ad, args);
      if (error) throw error;
      if (basari) api.toast("success", basari);
      await oku();
      return true;
    } catch (e) {
      api.toast("error", "Kaydedilemedi", hata(e));
      return false;
    } finally {
      setMesgul(false);
    }
  };
  const sirala = (l: Gorev[]) => {
    setV({ ...v, gorevler: l });
    void islem("admin_ai_gorev_sirala", { p: l.map((g) => ({ id: g.id, grup: g.grup })) });
  };
  const kaydet = async () => {
    if (!taslak) return;
    const ok = await islem("admin_ai_gorev_kaydet", { p: {
      ...(taslak.id ? { id: taslak.id } : { tur: taslak.tur }), ad: taslak.ad.trim(), aciklama: taslak.aciklama.trim(), cikti: taslak.cikti,
      grup: taslak.grup, aktif: taslak.aktif, ...(taslak.tur === "ceviri" && !taslak.id ? { hedef_dil: taslak.dil } : {}),
    } }, taslak.id ? "Görev kaydedildi" : "Görev eklendi");
    if (ok) setTaslak(null);
  };
  const ceviriDilleri = new Set(v.gorevler.filter((g) => g.tur === "ceviri").map((g) => g.hedefDil));
  const bosDiller = v.diller.filter((d) => !ceviriDilleri.has(d.kod));
  const duzenle = (g: Gorev) => setTaslak({ id: g.id, tur: g.tur === "ceviri" ? "ceviri" : "alan", ad: g.ad, aciklama: g.aciklama ?? "", cikti: g.cikti,
    grup: g.grup, dil: g.hedefDil ?? "", aktif: g.aktif, sistem: g.sistem || (g.tur !== "alan" && g.tur !== "ceviri") });

  const satir = (g: Gorev, i: number, grupListesi: Gorev[]) => {
    const [zemin, yazi] = g.son ? DURUM_RENK[g.son.durum] ?? DURUM_RENK.atlandi! : ["#EDF0EA", "#6A6C6A"];
    return (
      <li key={g.id} draggable onDragStart={(e) => { setSurukle(g.id); e.dataTransfer.effectAllowed = "move"; }} onDragEnd={() => setSurukle(null)}
        onDragOver={(e) => { if (surukle && surukle !== g.id) e.preventDefault(); }}
        onDrop={(e) => { e.preventDefault(); e.stopPropagation(); if (surukle && surukle !== g.id) sirala(tasi(v.gorevler, surukle, g.grup, g.id)); setSurukle(null); }}
        style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 16, border: `1px solid ${RENK.cizgi}`, background: surukle === g.id ? "#F6FBF1" : "#fff",
          opacity: g.aktif ? 1 : 0.6, cursor: "grab", flexWrap: "wrap" }}>
        <span aria-hidden="true" style={{ color: RENK.soluk, fontSize: 16, letterSpacing: -2, flex: "none" }}>⋮⋮</span>
        <span style={{ flex: "1 1 200px", minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>{g.ad}</span>
            <span style={{ height: 22, padding: "0 8px", borderRadius: 999, background: RENK.kul, fontSize: 11.5, fontWeight: 700, color: RENK.gri, display: "inline-flex", alignItems: "center" }}>
              {g.tur === "ceviri" ? (g.hedefDil ?? "").toUpperCase() : g.tur === "alan" ? CIKTI_ADI[g.cikti] : TUR_ADI[g.tur]}
            </span>
          </span>
          {g.son ? (
            <span style={{ fontSize: 12.5, color: RENK.soluk }}>
              <span style={{ display: "inline-block", padding: "1px 8px", borderRadius: 999, background: zemin, color: yazi, fontWeight: 700, marginRight: 6 }}>{DURUM_ADI[g.son.durum]}</span>
              {once(g.son.an)}{g.son.durum === "basarisiz" && g.son.hata ? ` · ${g.son.hata}` : ""}
            </span>
          ) : <span style={{ fontSize: 12.5, color: RENK.soluk }}>Henüz çalışmadı</span>}
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, flex: "none" }}>
          <button type="button" aria-label={`${g.ad} yukarı`} disabled={i === 0 || mesgul}
            onClick={() => sirala(tasi(v.gorevler, g.id, g.grup, grupListesi[i - 1]?.id ?? null))} style={kucuk(i === 0)}>↑</button>
          <button type="button" aria-label={`${g.ad} aşağı`} disabled={i === grupListesi.length - 1 || mesgul}
            onClick={() => sirala(tasi(v.gorevler, g.id, g.grup, grupListesi[i + 2]?.id ?? null))} style={kucuk(i === grupListesi.length - 1)}>↓</button>
          <button type="button" disabled={mesgul} onClick={() => sirala(tasi(v.gorevler, g.id, g.grup === "zorunlu" ? "istege_bagli" : "zorunlu", null))}
            style={{ ...kucuk(false), width: "auto", padding: "0 12px", fontSize: 12.5, fontWeight: 600 }}>{g.grup === "zorunlu" ? "İsteğe bağlı yap" : "Her haberde yap"}</button>
          <Dugme acik={g.aktif} etiket={`${g.ad}: açık`} degis={(a) => void islem("admin_ai_gorev_kaydet", { p: { id: g.id, ad: g.ad, aciklama: g.aciklama ?? "", grup: g.grup, aktif: a, cikti: g.cikti } })} />
          <button type="button" aria-label={`${g.ad}: düzenle`} title="Düzenle" disabled={mesgul} onClick={() => duzenle(g)} style={kucuk(false)}>
            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" /></svg>
          </button>
          {!g.sistem ? (
            <button type="button" aria-label={`${g.ad}: sil`} title="Sil" disabled={mesgul} onClick={() => setSilinecek(g)} style={{ ...kucuk(false), background: "#FBE6E7", color: "#A11F26" }}>
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" /></svg>
            </button>
          ) : null}
        </span>
      </li>
    );
  };

  return (
    <section aria-label="Yapay zekâ görevleri" style={{ background: "#fff", border: `1px solid ${RENK.cizgi}`, borderRadius: 24, padding: 22, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ flex: 1, fontSize: 18, fontWeight: 600 }}>Görevler</span>
        <button type="button" disabled={mesgul} onClick={() => setTaslak({ id: null, tur: "alan", ad: "", aciklama: "", cikti: "metin", grup: "istege_bagli", dil: bosDiller[0]?.kod ?? "", aktif: true, sistem: false })}
          style={{ height: 40, padding: "0 18px", borderRadius: 999, border: "none", background: RENK.acik, color: RENK.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>+ Görev ekle</button>
      </div>
      {siteOzet !== null ? (
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 16, border: `1px solid ${RENK.cizgi}` }}>
          <span style={{ flex: 1, fontSize: 15, fontWeight: 600 }}>Özeti haber sayfasında göster</span>
          <Dugme acik={siteOzet} etiket="Özeti haber sayfasında göster"
            degis={(a) => { setSiteOzet(a); void islem("admin_update_settings", { p_patch: { ai_summary_enabled: a } }, a ? "Özet sitede görünecek" : "Özet sitede gizlendi"); }} />
        </div>
      ) : null}
      {GRUPLAR.map(({ grup, ad }) => {
        const l = v.gorevler.filter((g) => g.grup === grup);
        return (
          <div key={grup} onDragOver={(e) => { if (surukle) e.preventDefault(); }}
            onDrop={(e) => { e.preventDefault(); if (surukle) sirala(tasi(v.gorevler, surukle, grup, null)); setSurukle(null); }}
            style={{ display: "flex", flexDirection: "column", gap: 8, padding: 12, borderRadius: 20, background: RENK.kul, minHeight: 64 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: RENK.gri, padding: "2px 4px" }}>{ad} · {l.length}</span>
            <ol aria-label={ad} style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
              {l.map((g, i) => satir(g, i, l))}
            </ol>
            {!l.length ? <span style={{ fontSize: 13, color: RENK.soluk, padding: "4px 6px" }}>Görevi buraya sürükle.</span> : null}
          </div>
        );
      })}

      {taslak ? (
        <Pencere baslik={taslak.id ? "Görevi düzenle" : "Görev ekle"} kapat={() => setTaslak(null)}
          birincil={{ metin: taslak.id ? "Kaydet" : "Ekle", tikla: () => void kaydet(), mesgul,
            kapali: taslak.ad.trim().length < 2 || (taslak.tur === "alan" && !taslak.sistem && taslak.aciklama.trim().length < 5) || (taslak.tur === "ceviri" && !taslak.id && !taslak.dil) }}
          ikincil={{ metin: "Vazgeç", tikla: () => setTaslak(null) }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 8 }}>
            {!taslak.id ? (
              <div role="radiogroup" aria-label="Görev türü" style={{ display: "flex", gap: 6, padding: 4, borderRadius: 999, background: RENK.kul, alignSelf: "flex-start" }}>
                {([["alan", "Görev"], ["ceviri", "Çeviri"]] as const).map(([k, a]) => (
                  <button key={k} type="button" role="radio" aria-checked={taslak.tur === k}
                    onClick={() => setTaslak({ ...taslak, tur: k, ad: k === "ceviri" ? `${v.diller.find((d) => d.kod === taslak.dil)?.ad ?? ""} çevirisi`.trim() : "" })}
                    style={{ height: 38, padding: "0 16px", borderRadius: 999, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
                      background: taslak.tur === k ? RENK.koyu : "transparent", color: taslak.tur === k ? "#fff" : RENK.koyu }}>{a}</button>
                ))}
              </div>
            ) : null}
            {taslak.tur === "ceviri" && !taslak.id ? (
              bosDiller.length ? (
                <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600 }}>
                  Dil
                  <select value={taslak.dil} onChange={(e) => setTaslak({ ...taslak, dil: e.target.value, ad: `${v.diller.find((d) => d.kod === e.target.value)?.ad ?? e.target.value} çevirisi` })} style={girdi}>
                    {bosDiller.map((d) => <option key={d.kod} value={d.kod}>{d.ad} ({d.kod}){d.durum !== "yayinda" ? " · taslak" : ""}</option>)}
                  </select>
                </label>
              ) : <span style={{ fontSize: 14, color: RENK.soluk }}>Her dil için çeviri görevi var. Yeni dil Ayarlar › Dil'den eklenir.</span>
            ) : null}
            {taslak.tur === "alan" && !taslak.id ? (
              <div role="group" aria-label="Hazır görevler" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {HAZIR_GOREVLER.filter((h) => !v.gorevler.some((g) => g.ad === h.ad)).map((h) => (
                  <button key={h.ad} type="button" onClick={() => setTaslak({ ...taslak, ad: h.ad, aciklama: h.aciklama, cikti: h.cikti })}
                    style={{ height: 32, padding: "0 12px", borderRadius: 999, border: `1px solid ${taslak.ad === h.ad ? RENK.koyu : RENK.cizgi}`, background: taslak.ad === h.ad ? "#F6FBF1" : "#fff",
                      fontSize: 13, fontWeight: 600, cursor: "pointer", color: RENK.yazi }}>{h.ad}</button>
                ))}
              </div>
            ) : null}
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600 }}>
              Ad
              <input value={taslak.ad} maxLength={60} onChange={(e) => setTaslak({ ...taslak, ad: e.target.value })} style={girdi} />
            </label>
            {taslak.tur === "alan" && !taslak.sistem ? (
              <>
                <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600 }}>
                  Ne üretsin
                  <textarea value={taslak.aciklama} maxLength={500} rows={3} onChange={(e) => setTaslak({ ...taslak, aciklama: e.target.value })}
                    style={{ ...girdi, height: "auto", padding: "10px 14px", resize: "vertical" }} />
                </label>
                <div role="radiogroup" aria-label="Çıktı" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {(Object.keys(CIKTI_ADI) as GorevCiktisi[]).map((c) => (
                    <button key={c} type="button" role="radio" aria-checked={taslak.cikti === c} onClick={() => setTaslak({ ...taslak, cikti: c })}
                      style={{ height: 36, padding: "0 14px", borderRadius: 999, border: `${taslak.cikti === c ? 2 : 1}px solid ${taslak.cikti === c ? RENK.koyu : RENK.cizgi}`,
                        background: taslak.cikti === c ? "#F6FBF1" : "#fff", fontSize: 13.5, fontWeight: 600, cursor: "pointer", color: RENK.yazi }}>{CIKTI_ADI[c]}</button>
                  ))}
                </div>
              </>
            ) : null}
            <div role="radiogroup" aria-label="Ne zaman" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {GRUPLAR.map(({ grup, ad }) => (
                <button key={grup} type="button" role="radio" aria-checked={taslak.grup === grup} onClick={() => setTaslak({ ...taslak, grup })}
                  style={{ height: 40, padding: "0 16px", borderRadius: 999, border: `${taslak.grup === grup ? 2 : 1}px solid ${taslak.grup === grup ? RENK.koyu : RENK.cizgi}`,
                    background: taslak.grup === grup ? "#F6FBF1" : "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer", color: RENK.yazi }}>{ad}</button>
              ))}
            </div>
          </div>
        </Pencere>
      ) : null}

      {silinecek ? (
        <Pencere baslik={`${silinecek.ad} silinsin mi?`} altBaslik="Haberlerde daha önce üretilen çıktılar kalır." kapat={() => setSilinecek(null)}
          birincil={{ metin: "Sil", tehlike: true, mesgul, tikla: () => { const id = silinecek.id; void islem("admin_ai_gorev_sil", { p_id: id }, "Görev silindi").then((ok) => { if (ok) setSilinecek(null); }); } }}
          ikincil={{ metin: "Vazgeç", tikla: () => setSilinecek(null) }} />
      ) : null}
    </section>
  );
}

function kucuk(soluk: boolean): React.CSSProperties {
  return { width: 32, height: 32, borderRadius: 999, border: "none", background: RENK.kul, color: RENK.koyu, fontSize: 14, cursor: "pointer",
    display: "inline-grid", placeItems: "center", opacity: soluk ? 0.35 : 1, fontFamily: "inherit" };
}

