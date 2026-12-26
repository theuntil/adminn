"use client";
/**
 * Servisler › Yapay zekâ (66; 67: kartlar ortak/Bolum'da) — sekmelerin ortak parçaları: önem rozeti (0–100) ve bant renkleri,
 * iş durumu simgesi, küçük düğme, hata kutusu, tazeleme ve görev adları. Renkler panel teması (açık palet + CSS değişkenleri).
 */
import React from "react";

import { RENK } from "@/components/admin/ayar/kit";
import type { PanelApi } from "@/components/admin/bildirim/ortak";
import { gorevListesiOku } from "@/lib/ai-gorev";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { onemBandi, type IsDurumu, type OnemBandi } from "@/lib/ai-yonetim";

export const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));

/** Önem bantlarının rengi (düşükten yükseğe; olağanüstü kırmızı) — panel rengine uyar */
export const BANT_RENGI: Record<OnemBandi, string> = {
  yerel: "#C9CCC5", il: "var(--kb-orta, #CDEFB8)", ulusal: "var(--kb-vurgu, #9FE870)", gundem: "var(--kb-ana, #163300)", olaganustu: "#CB272F",
};

/** Önem rozeti: 0–100; bant rengi (yerel nötr → olağanüstü kırmızı) */
export function OnemRozeti({ yuzde, boyut = 40 }: { yuzde: number | null; boyut?: number }) {
  const b = yuzde === null ? null : onemBandi(yuzde);
  const [zemin, yazi] = b === "olaganustu" ? ["#CB272F", "#fff"] : b === "gundem" ? [RENK.koyu, RENK.acik] : b === "ulusal" ? [RENK.acik, RENK.koyu]
    : b === "il" ? [RENK.nane, RENK.koyu] : [RENK.kul, RENK.gri];
  return (
    <span aria-label={yuzde === null ? "Önem yok" : `Önem ${yuzde}`} title={yuzde === null ? "Önem puanı yok" : `Önem ${yuzde} / 100`}
      style={{ width: boyut, height: boyut, borderRadius: Math.round(boyut * 0.3), background: zemin, color: yazi, display: "grid", placeItems: "center",
        fontSize: boyut >= 40 ? 15 : 13, fontWeight: 800, flex: "none", fontVariantNumeric: "tabular-nums" }}>
      {yuzde === null ? "—" : yuzde}
    </span>
  );
}

/** İş durumu simgesi (daire; öntanım 36 px) */
export function DurumSimgesi({ durum, boyut = 36 }: { durum: IsDurumu; boyut?: number }) {
  const [zemin, renk] = durum === "running" ? ["#E6F0FF", "#1A3D8F"] : durum === "pending" ? [RENK.sariZemin, RENK.sari] : durum === "done" ? [RENK.nane, RENK.koyu]
    : durum === "failed" ? ["#FBE6E7", "#A11F26"] : durum === "blocked" ? [RENK.sariZemin, RENK.sari] : [RENK.kul, RENK.gri];
  const yol = durum === "pending" ? "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" : durum === "done" ? "M5 12.5l4.5 4.5L19 7" : durum === "failed" ? "M7 7l10 10M17 7L7 17"
    : durum === "blocked" ? "M9 6v12M15 6v12" : "M6 12h12";
  return (
    <span aria-hidden="true" style={{ width: boyut, height: boyut, borderRadius: 999, background: zemin, color: renk, display: "grid", placeItems: "center", flex: "none" }}>
      {durum === "running" ? (
        <span className="kb-ai-don" style={{ width: 14, height: 14, borderRadius: 999, border: "2px solid #B9C8EA", borderTopColor: "#1A3D8F" }} />
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={yol} /></svg>
      )}
    </span>
  );
}

export function KucukDugme({ children, tikla, tur = "ikincil", kapali, etiket }: {
  children: React.ReactNode; tikla: () => void; tur?: "ana" | "ikincil" | "tehlike" | "koyu"; kapali?: boolean; etiket?: string;
}) {
  const [zemin, renk] = tur === "ana" ? [RENK.acik, RENK.koyu] : tur === "koyu" ? [RENK.koyu, "#fff"] : tur === "tehlike" ? ["#FBE6E7", "#A11F26"] : [RENK.kul, RENK.koyu];
  return (
    <button type="button" aria-label={etiket} disabled={kapali} onClick={tikla}
      style={{ height: 34, padding: "0 14px", borderRadius: 999, border: "none", background: zemin, color: renk, fontSize: 13, fontWeight: 600,
        cursor: kapali ? "default" : "pointer", opacity: kapali ? 0.5 : 1, whiteSpace: "nowrap", fontFamily: "inherit" }}>
      {children}
    </button>
  );
}

export function HataKutusu({ metin, yeniden }: { metin: string; yeniden?: () => void }) {
  return (
    <div role="alert" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", padding: "12px 16px", borderRadius: 16, background: "#FBE6E7", color: "#5E1014" }}>
      <span style={{ flex: "1 1 200px", fontSize: 14, fontWeight: 600 }}>{metin}</span>
      {yeniden ? <KucukDugme tikla={yeniden} tur="tehlike">Yeniden dene</KucukDugme> : null}
    </div>
  );
}

/** Görünürken belirli aralıkla tazeleme (sekme gizliyse durur; görünür olunca hemen) */
export function useTazele(fn: () => void, ms: number, etkin = true): void {
  const son = React.useRef(fn);
  son.current = fn;
  React.useEffect(() => {
    if (!etkin || typeof document === "undefined") return;
    let z: ReturnType<typeof setInterval> | null = null;
    const bas = () => { if (!z) z = setInterval(() => { if (document.visibilityState === "visible") son.current(); }, ms); };
    const dur = () => { if (z) { clearInterval(z); z = null; } };
    const gorunum = () => { if (document.visibilityState === "visible") { son.current(); bas(); } else dur(); };
    bas();
    document.addEventListener("visibilitychange", gorunum);
    return () => { dur(); document.removeEventListener("visibilitychange", gorunum); };
  }, [ms, etkin]);
}

/** Görev ve dil adları (kuyrukta "Özet, Önem" ya da "Çeviri · İngilizce" yazmak için); bir kez okunur */
export function useGorevAdlari(api: PanelApi | null): { gorev: (id: string) => string; dil: (kod: string) => string } {
  const [v, setV] = React.useState<{ g: Map<string, string>; d: Map<string, string> }>(() => ({ g: new Map(), d: new Map() }));
  React.useEffect(() => {
    const sb = api?.sb();
    if (!sb) return;
    let iptal = false;
    void Promise.resolve(sb.rpc("admin_ai_gorevler")).then(({ data, error }) => {
      if (iptal || error) return;
      const l = gorevListesiOku(data);
      setV({ g: new Map(l.gorevler.map((x) => [x.id, x.ad])), d: new Map(l.diller.map((x) => [x.kod, x.ad])) });
    }, () => undefined);
    return () => { iptal = true; };
  }, [api]);
  return React.useMemo(() => ({
    gorev: (id: string) => v.g.get(id) ?? id,
    dil: (kod: string) => v.d.get(kod) ?? kod.toUpperCase(),
  }), [v]);
}
