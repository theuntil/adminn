"use client";
/**
 * 52 · Ayarlar › Marka › Varsayılan haber görseli
 *
 * Fotoğrafı ya da videosu olmayan haberde sitede (kartlar, sıralar, haber sayfası, öneriler) ve iki
 * uygulamada görünen görsel. Veritabanında site_settings.placeholder_key (açık tema) ve
 * placeholder_dark_key (koyu tema; boşsa açık tema görseli kullanılır). Site ve uygulamalar bu alanları
 * zaten okuyor; eksik olan panel ekranıydı.
 *
 * Görsel R2'ye (varlik/) yüklenir ve hemen kaydedilir (admin_update_settings); değişen ya da kaldırılan
 * eski dosya silme kuyruğuna girer (tg_eski_gorseller). Boş bırakılırsa site eskisi gibi düz zemin çizer.
 */
import React from "react";

import { apiOku } from "@/components/admin/bildirim/ortak";
import { cdn } from "@/components/admin/kisi/ortak";
import { dosyaDenetle, gorselAdresi } from "@/lib/gorsel-ayar";
import { hataMetni } from "@/lib/hata";
import { r2Yukle } from "@/lib/upload";

type Tema = "acik" | "koyu";
const SUTUN: Record<Tema, "placeholder_key" | "placeholder_dark_key"> = { acik: "placeholder_key", koyu: "placeholder_dark_key" };
const R = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", yazi: "#0E0F0C", gri: "#454745", soluk: "#6A6C6A", cizgi: "#C9CCC5", zemin: "var(--kb-notr-acik, #F6F7F4)", kirmizi: "#A11F26" };

export default function VarsayilanHaberGorseli(props: { db?: unknown; api?: unknown }) {
  const api = apiOku(props.api);
  const sb = api?.sb() ?? null;
  const [deger, setDeger] = React.useState<Record<Tema, string | null> | null>(null);
  const [okumaHatasi, setOkumaHatasi] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState<Tema | null>(null);

  React.useEffect(() => {
    if (!sb) return;
    let iptal = false;
    void (async () => {
      const { data, error } = await sb.from("site_settings").select("placeholder_key, placeholder_dark_key").maybeSingle();
      if (iptal) return;
      if (error) { setOkumaHatasi(hataMetni(error)); return; }
      const d = (data ?? {}) as { placeholder_key?: string | null; placeholder_dark_key?: string | null };
      setDeger({ acik: d.placeholder_key ?? null, koyu: d.placeholder_dark_key ?? null });
    })();
    return () => { iptal = true; };
  }, [sb]);

  if (!api) return null;

  const yaz = async (tema: Tema, anahtar: string | null): Promise<boolean> => {
    if (!sb) return false;
    const { error } = await sb.rpc("admin_update_settings", { p_patch: { [SUTUN[tema]]: anahtar } });
    if (error) { api.toast("error", "Kaydedilemedi", hataMetni(error)); return false; }
    setDeger((x) => ({ ...(x ?? { acik: null, koyu: null }), [tema]: anahtar }));
    return true;
  };

  const yukle = async (tema: Tema, f: File) => {
    const sorun = dosyaDenetle(f);
    if (sorun) { api.toast("error", "Bu dosya yüklenemez", sorun); return; }
    setMesgul(tema);
    try {
      const y = await r2Yukle(f, "varlik", f.name);
      if (await yaz(tema, y.key)) api.toast("success", "Varsayılan görsel kaydedildi", "Sitede ve uygulamalarda birkaç dakika içinde görünür.");
    } catch (e) {
      api.toast("error", "Yüklenemedi", e instanceof Error ? e : String(e));
    } finally {
      setMesgul(null);
    }
  };

  const kaldir = async (tema: Tema) => {
    setMesgul(tema);
    try {
      if (await yaz(tema, null)) {
        api.toast("success", "Görsel kaldırıldı", tema === "koyu" ? "Koyu temada açık tema görseli kullanılır." : "Görselsiz haberler düz zeminle görünür.");
      }
    } finally {
      setMesgul(null);
    }
  };

  const kok = cdn();
  return (
    <section aria-label="Varsayılan haber görseli" style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 12 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ fontFamily: "Wise, Inter, sans-serif", fontSize: 26, lineHeight: 1.1 }}>Varsayılan haber görseli</span>
      </div>
      {okumaHatasi ? (
        <div role="alert" style={{ padding: "14px 16px", borderRadius: 16, background: "#FBE6E7", color: R.kirmizi, fontSize: 14 }}>{okumaHatasi}</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 16 }} aria-busy={!deger}>
          {(["acik", "koyu"] as const).map((t) => (
            <GorselKutusu key={t} tema={t} adres={deger ? gorselAdresi(kok, deger[t]) : null} hazir={!!deger}
              kayitli={!!deger?.[t]} mesgul={mesgul === t} kapali={mesgul !== null && mesgul !== t}
              acikVar={!!deger?.acik} yukle={(f) => void yukle(t, f)} kaldir={() => void kaldir(t)} />
          ))}
        </div>
      )}
    </section>
  );
}

function GorselKutusu({ tema, adres, hazir, kayitli, mesgul, kapali, acikVar, yukle, kaldir }: {
  tema: Tema; adres: string | null; hazir: boolean; kayitli: boolean; mesgul: boolean; kapali: boolean; acikVar: boolean;
  yukle: (f: File) => void; kaldir: () => void;
}) {
  const kimlik = React.useId();
  const ad = tema === "acik" ? "Açık tema" : "Koyu tema";
  const alt = tema === "acik"
    ? "Kartlarda ve haber sayfasında"
    : kayitli ? "Koyu temada bunun yerine" : acikVar ? "Boşsa açık tema görseli kullanılır" : "İsteğe bağlı";
  const sec = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) yukle(f);
  };
  const dugme: React.CSSProperties = {
    height: 40, padding: "0 16px", borderRadius: 999, border: "none", fontSize: 14, fontWeight: 600, cursor: kapali || mesgul ? "default" : "pointer",
    display: "inline-flex", alignItems: "center", fontFamily: "inherit", whiteSpace: "nowrap", position: "relative",
  };
  return (
    <div style={{ background: R.zemin, borderRadius: 24, padding: 16, display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
      <div style={{ position: "relative", aspectRatio: "16 / 9", borderRadius: 18, overflow: "hidden", display: "grid", placeItems: "center",
        background: tema === "koyu" ? "#121511" : "#fff", border: kayitli ? "none" : `1.5px dashed ${R.cizgi}` }}>
        {!hazir ? (
          <span aria-hidden="true" className="kb-isk" style={{ position: "absolute", inset: 0, borderRadius: 0 }} />
        ) : adres ? (
          <img src={adres} alt={`${ad} varsayılan haber görseli`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : kayitli ? (
          <span style={{ fontSize: 13, fontWeight: 600, color: tema === "koyu" ? R.acik : R.gri }}>Görsel kayıtlı (depolama adresi yok, önizlenemiyor)</span>
        ) : (
          <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, color: tema === "koyu" ? R.acik : R.gri, padding: 16, textAlign: "center" }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15.5 9.5h.01" />
            </svg>
            <span style={{ fontSize: 13, fontWeight: 600 }}>16:9 · en az 1200 px genişlik</span>
          </span>
        )}
        {mesgul ? (
          <span role="status" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "rgba(255,255,255,.72)", fontSize: 14, fontWeight: 600, color: R.koyu }}>
            Kaydediliyor…
          </span>
        ) : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span style={{ flex: "1 1 140px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
          <span id={kimlik} style={{ fontSize: 15, fontWeight: 700, color: R.yazi }}>{ad}</span>
          <span style={{ fontSize: 13, color: R.soluk }}>{alt}</span>
        </span>
        <label className="kb-dosya-dugme" style={{ ...dugme, background: kayitli ? "var(--kb-notr, #EDF0EA)" : R.acik, color: R.koyu, opacity: kapali ? 0.5 : 1 }}>
          {kayitli ? "Değiştir" : "Görsel yükle"}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/avif" disabled={kapali || mesgul || !hazir} onChange={sec}
            aria-label={`${ad}: ${kayitli ? "görseli değiştir" : "görsel yükle"}`}
            style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", height: "100%", cursor: "inherit" }} />
        </label>
        {kayitli ? (
          <button type="button" onClick={kaldir} disabled={kapali || mesgul} aria-label={`${ad}: görseli kaldır`}
            style={{ ...dugme, background: "transparent", color: R.kirmizi, padding: "0 10px", opacity: kapali ? 0.5 : 1 }}>
            Kaldır
          </button>
        ) : null}
      </div>
    </div>
  );
}
