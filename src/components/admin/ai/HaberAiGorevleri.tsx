"use client";
/**
 * Haber başına yapay zekâ görevleri (36) — haber ayrıntısı ve düzenleyici.
 *
 * Görevlerin bu haberdeki son durumu (güncel mi: haber o çalıştırmadan sonra değiştiyse "Haber değişti"), seçilenleri
 * çalıştırma (admin_ai_gorev_calistir: yalnız istenen görevler; çeviri dil başına) ve son çalıştırmaların geçmişi.
 * İş sürerken durum 4 sn'de bir tazelenir.
 */
import React from "react";

import { apiOku, Iskelet } from "@/components/admin/bildirim/ortak";
import { RENK } from "@/components/admin/ayar/kit";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { DURUM_ADI, haberGorevleriOku, type Gorev, type HaberGorevleri } from "@/lib/ai-gorev";

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const RENKLER: Record<string, [string, string]> = {
  tamamlandi: ["#E2F6D5", "#163300"], basarisiz: ["#FBE6E7", "#A11F26"], bekliyor: ["#FFF1D1", "#6B4500"], isleniyor: ["#E6F0FF", "#1A3D8F"], atlandi: ["#EDF0EA", "#454745"],
};
function zaman(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isFinite(d.getTime()) ? d.toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
}

export default function HaberAiGorevleri(props: { api?: unknown; haber?: unknown }) {
  const api = apiOku(props.api);
  const haber = typeof props.haber === "string" && /^[0-9a-f-]{36}$/i.test(props.haber) ? props.haber : null;
  const [v, setV] = React.useState<HaberGorevleri | null | undefined>(undefined);
  const [secili, setSecili] = React.useState<Set<string>>(() => new Set());
  const [mesgul, setMesgul] = React.useState(false);
  const [gecmisAcik, setGecmisAcik] = React.useState(false);

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb || !haber) return;
    const { data, error } = await sb.rpc("admin_ai_haber_gorevleri", { p_haber: haber });
    setV(error ? null : haberGorevleriOku(data));
  }, [api, haber]);
  React.useEffect(() => { void oku(); }, [oku]);
  const suruyor = !!v?.gorevler.some((g) => g.son && (g.son.durum === "bekliyor" || g.son.durum === "isleniyor"));
  React.useEffect(() => {
    if (!suruyor) return;
    const z = setInterval(() => { void oku(); }, 4000);
    return () => clearInterval(z);
  }, [suruyor, oku]);

  if (!api || !haber) return null;
  if (v === undefined) return <Iskelet satir={3} />;
  if (v === null) return null;

  const calistir = async () => {
    const sb = api.sb();
    if (!sb || !secili.size || mesgul) return;
    setMesgul(true);
    try {
      const { data, error } = await sb.rpc("admin_ai_gorev_calistir", { p_haber: haber, p_gorevler: [...secili] });
      if (error) throw error;
      api.toast("success", "Görevler sıraya alındı", `${Number(data) || secili.size} görev çalışacak.`);
      setSecili(new Set());
      await oku();
    } catch (e) {
      api.toast("error", "Çalıştırılamadı", hata(e));
    } finally {
      setMesgul(false);
    }
  };
  const sec = (g: Gorev) => setSecili((s) => { const n = new Set(s); if (n.has(g.id)) n.delete(g.id); else n.add(g.id); return n; });
  const durumYazisi = (g: Gorev): [string, string, string] => {
    if (!g.son) return ["Çalışmadı", "#EDF0EA", "#454745"];
    const [z, y] = RENKLER[g.son.durum] ?? RENKLER.atlandi!;
    if (g.son.durum === "tamamlandi" && g.son.guncel === false) return ["Haber değişti", "#FFF1D1", "#6B4500"];
    return [DURUM_ADI[g.son.durum], z, y];
  };

  return (
    <section aria-label="Yapay zekâ görevleri" style={{ background: "#fff", border: `1px solid ${RENK.cizgi}`, borderRadius: 24, padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span style={{ flex: 1, fontSize: 18, fontWeight: 600 }}>Yapay zekâ</span>
        {v.acik ? (
          <button type="button" disabled={!secili.size || mesgul} onClick={() => void calistir()} aria-busy={mesgul}
            style={{ height: 40, padding: "0 18px", borderRadius: 999, border: "none", background: secili.size ? RENK.acik : RENK.kul, color: RENK.koyu,
              fontSize: 14, fontWeight: 600, cursor: secili.size ? "pointer" : "default" }}>
            {mesgul ? "Sıraya alınıyor…" : secili.size ? `Seçilenleri çalıştır (${secili.size})` : "Görev seç"}
          </button>
        ) : (
          <button type="button" onClick={() => api.go("serviceDetail", "ai")}
            style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", background: "#FFF1D1", color: "#6B4500", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Yapay zekâ kapalı</button>
        )}
      </div>
      <ul aria-label="Görevler" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 230px), 1fr))", gap: 8 }}>
        {v.gorevler.map((g) => {
          const [yazi, zemin, renk] = durumYazisi(g);
          const s = secili.has(g.id);
          return (
            <li key={g.id}>
              <button type="button" role="checkbox" aria-checked={s} disabled={!v.acik} onClick={() => sec(g)} title={g.son?.hata ?? undefined}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 14, textAlign: "left", fontFamily: "inherit",
                  border: `${s ? 2 : 1}px solid ${s ? RENK.koyu : RENK.cizgi}`, margin: s ? 0 : 1, background: s ? "#F6FBF1" : "#fff", cursor: v.acik ? "pointer" : "default", color: RENK.yazi }}>
                <span aria-hidden="true" style={{ width: 20, height: 20, borderRadius: 6, flex: "none", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 800,
                  background: s ? RENK.koyu : RENK.kul, color: s ? RENK.acik : "transparent" }}>✓</span>
                <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g.ad}</span>
                  <span style={{ fontSize: 12, color: RENK.soluk }}>
                    <span style={{ display: "inline-block", padding: "0 7px", borderRadius: 999, background: zemin, color: renk, fontWeight: 700, marginRight: 6 }}>{yazi}</span>
                    {g.son ? zaman(g.son.an) : g.grup === "zorunlu" ? "Her haberde" : "İsteğe bağlı"}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {v.gecmis.length ? (
        <div>
          <button type="button" aria-expanded={gecmisAcik} onClick={() => setGecmisAcik((x) => !x)}
            style={{ height: 34, padding: "0 12px", borderRadius: 999, border: "none", background: RENK.kul, color: RENK.koyu, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
            Geçmiş ({v.gecmis.length})
          </button>
          {gecmisAcik ? (
            <ol style={{ listStyle: "none", margin: "10px 0 0", padding: 0, display: "flex", flexDirection: "column" }}>
              {v.gecmis.map((h) => {
                const [z, y] = RENKLER[h.durum] ?? RENKLER.atlandi!;
                return (
                  <li key={h.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 2px", borderTop: `1px solid ${RENK.cizgi}`, fontSize: 13, flexWrap: "wrap" }}>
                    <span style={{ flex: "1 1 160px", fontWeight: 600 }}>{h.ad}</span>
                    <span style={{ padding: "1px 8px", borderRadius: 999, background: z, color: y, fontWeight: 700 }}>{DURUM_ADI[h.durum]}</span>
                    <span style={{ color: RENK.soluk }}>{h.tetik === "elle" ? "Elle" : "Otomatik"} · {zaman(h.an)}{h.sureMs ? ` · ${(h.sureMs / 1000).toFixed(1)} sn` : ""}</span>
                    {h.hata ? <span style={{ flexBasis: "100%", color: "#A11F26" }}>{h.hata}</span> : null}
                  </li>
                );
              })}
            </ol>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
