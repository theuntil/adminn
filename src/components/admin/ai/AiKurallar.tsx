"use client";
/**
 * Servisler › Yapay zekâ › Kurallar (66; 67: kart görünümü — büyük eşik sayısı, eylem hapları): "ne zaman → ne yapsın". Önem (0–100) ya da okunma eşiği geçilince seçilen
 * site dillerine çeviri ya da seçilen görevler; haber başına bir kez (admin_ai_kurallar / admin_ai_kural_kaydet /
 * admin_ai_kural_sil). Genel anahtar ai_settings.kurallar_acik (admin_update_ai). Yalnız sitede yayındaki diller seçilir.
 */
import React from "react";

import { CipSecici, Dugme, RENK, Segment } from "@/components/admin/ayar/kit";
import { apiOku } from "@/components/admin/bildirim/ortak";
import { Pencere } from "@/components/admin/ortak/AdimliPencere";
import {
  binlik, eylemMetni, goreli, kuralHatasi, kuralListesiOku, tetikMetni,
  type Kural, type KuralEylemi, type KuralListesi, type KuralTetigi,
} from "@/lib/ai-yonetim";
import { Bolum, BolumBos, ListeIskeleti } from "@/components/admin/ortak/Bolum";
import { hata, HataKutusu, KucukDugme } from "./ortak";

interface Taslak { id: string | null; ad: string; tetik: KuralTetigi; esik: number | ""; eylem: KuralEylemi; diller: string[]; gorevler: string[]; aktif: boolean }

const ONEM_HAZIR = [50, 70, 80, 90] as const;
const OKUNMA_HAZIR = [100, 500, 1000, 5000] as const;

export default function AiKurallar(props: { api?: unknown }) {
  const api = apiOku(props.api);
  const [v, setV] = React.useState<KuralListesi | null | undefined>(undefined);
  const [taslak, setTaslak] = React.useState<Taslak | null>(null);
  const [silinecek, setSilinecek] = React.useState<Kural | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [pencereHatasi, setPencereHatasi] = React.useState<string | null>(null);

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb) return;
    const { data, error } = await sb.rpc("admin_ai_kurallar");
    setV(error ? null : kuralListesiOku(data));
  }, [api]);
  React.useEffect(() => { void oku(); }, [oku]);

  if (!api) return null;
  if (v === undefined) return <Bolum etiket="Kurallar" baslik="Kurallar"><ListeIskeleti satir={3} /></Bolum>;
  if (v === null) return <Bolum etiket="Kurallar" baslik="Kurallar"><HataKutusu metin="Kurallar okunamadı. Ayar yönetme izni gerekir." yeniden={() => void oku()} /></Bolum>;

  const cagir = async (ad: string, args: Record<string, unknown>, basari: string): Promise<boolean> => {
    const sb = api.sb();
    if (!sb || mesgul) return false;
    setMesgul(true);
    try {
      const { error } = await sb.rpc(ad, args);
      if (error) throw error;
      api.toast("success", basari);
      await oku();
      return true;
    } catch (e) {
      const m = hata(e);
      if (taslak) setPencereHatasi(m); else api.toast("error", "Kaydedilemedi", m);
      return false;
    } finally {
      setMesgul(false);
    }
  };
  const kaydet = async () => {
    if (!taslak) return;
    const h = kuralHatasi(taslak);
    if (h) { setPencereHatasi(h); return; }
    const ok = await cagir("admin_ai_kural_kaydet", { p: {
      ...(taslak.id ? { id: taslak.id } : {}), ad: taslak.ad.trim(), tetik: taslak.tetik, esik: taslak.esik, eylem: taslak.eylem,
      diller: taslak.eylem === "ceviri" ? taslak.diller : [], gorevler: taslak.eylem === "gorev" ? taslak.gorevler : [], aktif: taslak.aktif,
    } }, taslak.id ? "Kural kaydedildi" : "Kural eklendi");
    if (ok) setTaslak(null);
  };
  const ac = (k: Kural | null) => {
    setPencereHatasi(null);
    setTaslak(k ? { id: k.id, ad: k.ad, tetik: k.tetik, esik: k.esik, eylem: k.eylem, diller: k.diller, gorevler: k.gorevler, aktif: k.aktif }
      : { id: null, ad: "", tetik: "onem", esik: 90, eylem: v.diller.length ? "ceviri" : "gorev", diller: v.diller.map((d) => d.kod), gorevler: [], aktif: true });
  };
  const aktifYap = (k: Kural, aktif: boolean) => void cagir("admin_ai_kural_kaydet", { p: {
    id: k.id, ad: k.ad, tetik: k.tetik, esik: k.esik, eylem: k.eylem, diller: k.diller, gorevler: k.gorevler, aktif,
  } }, aktif ? "Kural açıldı" : "Kural kapatıldı");
  const gorevSecenek = v.gorevler.map((g) => ({ kod: g.kod, ad: g.ad }));

  const etkin = v.kurallar.filter((k) => k.aktif).length;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Bolum etiket="Kurallar" baslik="Kurallar" alt={v.kurallar.length ? `${binlik(etkin)} / ${binlik(v.kurallar.length)} kural açık` : undefined} sag={<>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 14, fontWeight: 600, color: RENK.gri }}>
          {v.acik ? "Açık" : "Kapalı"}
          <Dugme acik={v.acik} etiket="Kurallar" degis={(a) => void cagir("admin_update_ai", { p_patch: { kurallar_acik: a } }, a ? "Kurallar açıldı" : "Kurallar kapatıldı")} kilitli={mesgul} />
        </span>
        <KucukDugme tikla={() => ac(null)} tur="ana" kapali={mesgul}>Kural ekle</KucukDugme>
      </>}>
        {!v.aiAcik ? (
          <div role="status" style={{ padding: "10px 14px", borderRadius: 14, background: RENK.sariZemin, color: RENK.sari, fontSize: 14, fontWeight: 600 }}>
            Yapay zekâ kapalı: kurallar iş açmaz.
          </div>
        ) : null}
        {!v.kurallar.length ? <BolumBos baslik="Kural yok" eylem={<KucukDugme tikla={() => ac(null)} tur="ana">Kural ekle</KucukDugme>} /> : (
          <ul aria-label="Kurallar" className="kb-ai-kurallar">
            {v.kurallar.map((k) => (
              <li key={k.id} className="kb-ai-kural" data-kapali={!k.aktif || !v.acik ? "1" : undefined}>
                <div className="kb-ai-kural-ust">
                  <span className="kb-ai-kural-ad">{k.ad}</span>
                  <Dugme acik={k.aktif} etiket={`${k.ad}: açık`} degis={(a) => aktifYap(k, a)} kilitli={mesgul} />
                </div>
                <div className="kb-ai-kural-orta">
                  <span className="kb-ai-kural-esik">
                    <span className="kb-ai-kural-sayi">{k.tetik === "onem" ? `${k.esik}+` : binlik(k.esik)}</span>
                    <span className="kb-ai-kural-tur">{k.tetik === "onem" ? "önem" : "okunma"}</span>
                  </span>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={RENK.soluk} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  <span className="kb-ai-kural-eylem">{eylemMetni(k, v.diller, gorevSecenek)}</span>
                </div>
                <div className="kb-ai-kural-alt">
                  <span>{k.uygulanan ? `${binlik(k.uygulanan)} haberde · son ${goreli(k.sonUygulama)}` : "Henüz uygulanmadı"}</span>
                  <KucukDugme tikla={() => ac(k)} kapali={mesgul} etiket={`${k.ad}: düzenle`}>Düzenle</KucukDugme>
                  <KucukDugme tikla={() => setSilinecek(k)} tur="tehlike" kapali={mesgul} etiket={`${k.ad}: sil`}>Sil</KucukDugme>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Bolum>

      {taslak ? (
        <Pencere baslik={taslak.id ? "Kuralı düzenle" : "Kural ekle"} kapat={() => setTaslak(null)}
          birincil={{ metin: taslak.id ? "Kaydet" : "Ekle", tikla: () => void kaydet(), mesgul, kapali: !!kuralHatasi(taslak) }}
          ikincil={{ metin: "Vazgeç", tikla: () => setTaslak(null) }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 8 }}>
            <Alan baslik="Ne zaman">
              <Segment etiket="Ne zaman" deger={taslak.tetik} secenekler={[["onem", "Önem"], ["okunma", "Okunma"]]}
                degis={(t) => setTaslak({ ...taslak, tetik: t, esik: t === "onem" ? 90 : 1000 })} />
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ display: "inline-flex", alignItems: "center", height: 46, borderRadius: 14, border: `1px solid ${RENK.kenar}`, overflow: "hidden", background: "#fff" }}>
                  <input type="number" inputMode="numeric" aria-label="Eşik" value={taslak.esik} min={taslak.tetik === "onem" ? 0 : 1} max={taslak.tetik === "onem" ? 100 : 100000000} step={1}
                    onChange={(e) => setTaslak({ ...taslak, esik: e.target.value === "" ? "" : Math.trunc(Number(e.target.value)) })}
                    style={{ width: 110, height: "100%", padding: "0 12px", border: "none", outline: "none", fontSize: 16, fontWeight: 600, textAlign: "right", fontFamily: "inherit", color: RENK.yazi }} />
                  <span style={{ padding: "0 14px 0 4px", fontSize: 14, color: RENK.soluk, whiteSpace: "nowrap" }}>{taslak.tetik === "onem" ? "ve üstü" : "okunma"}</span>
                </span>
                {(taslak.tetik === "onem" ? ONEM_HAZIR : OKUNMA_HAZIR).map((n) => (
                  <button key={n} type="button" aria-pressed={taslak.esik === n} onClick={() => setTaslak({ ...taslak, esik: n })}
                    style={{ height: 36, padding: "0 12px", borderRadius: 999, border: `1px solid ${taslak.esik === n ? RENK.koyu : RENK.cizgi}`, background: taslak.esik === n ? RENK.koyu : "#fff",
                      color: taslak.esik === n ? "#fff" : RENK.koyu, fontSize: 13.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>{binlik(n)}</button>
                ))}
              </div>
            </Alan>
            <Alan baslik="Ne yapsın">
              <Segment etiket="Ne yapsın" deger={taslak.eylem} secenekler={[["ceviri", "Çevir"], ["gorev", "Görev çalıştır"]]} degis={(e) => setTaslak({ ...taslak, eylem: e })} />
              {taslak.eylem === "ceviri" ? (
                v.diller.length ? (
                  <CipSecici etiket="Diller" secenekler={v.diller.map((d) => ({ deger: d.kod, etiket: d.ad }))} secili={taslak.diller}
                    degis={(l) => setTaslak({ ...taslak, diller: v.diller.map((d) => d.kod).filter((k) => l.includes(k)) })} />
                ) : <span style={{ fontSize: 14, color: RENK.soluk }}>Sitede Türkçe dışında yayında dil yok.</span>
              ) : (
                <CipSecici etiket="Görevler" secenekler={v.gorevler.map((g) => ({ deger: g.kod, etiket: g.aktif ? g.ad : `${g.ad} (kapalı)` }))} secili={taslak.gorevler}
                  degis={(l) => setTaslak({ ...taslak, gorevler: v.gorevler.map((g) => g.kod).filter((k) => l.includes(k)) })} />
              )}
            </Alan>
            <Alan baslik="Ad">
              <input value={taslak.ad} maxLength={80} placeholder={tetikMetni({ tetik: taslak.tetik, esik: taslak.esik === "" ? 0 : taslak.esik })} aria-label="Ad"
                onChange={(e) => setTaslak({ ...taslak, ad: e.target.value })}
                style={{ width: "100%", height: 46, padding: "0 14px", borderRadius: 14, border: `1px solid ${RENK.kenar}`, fontSize: 15, fontFamily: "inherit", color: RENK.yazi, outline: "none", boxSizing: "border-box" }} />
            </Alan>
            {pencereHatasi ? <span role="alert" style={{ fontSize: 13.5, color: "#A11F26", fontWeight: 600 }}>{pencereHatasi}</span> : null}
          </div>
        </Pencere>
      ) : null}

      {silinecek ? (
        <Pencere baslik={`${silinecek.ad} silinsin mi?`} kapat={() => setSilinecek(null)}
          birincil={{ metin: "Sil", tehlike: true, mesgul, tikla: () => { const k = silinecek; void cagir("admin_ai_kural_sil", { p_id: k.id }, "Kural silindi").then((ok) => { if (ok) setSilinecek(null); }); } }}
          ikincil={{ metin: "Vazgeç", tikla: () => setSilinecek(null) }} />
      ) : null}
    </div>
  );
}

function Alan({ baslik, children }: { baslik: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={baslik} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <span style={{ fontSize: 14, fontWeight: 600, color: RENK.yazi }}>{baslik}</span>
      {children}
    </div>
  );
}
