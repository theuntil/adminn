"use client";
/**
 * 38 · Servisler › Yapay zekâ: sayfanın en üstünde tek durum satırı — çalışıyor mu, değilse neden ve tek düğme
 * (Bağla / Aç / Yeniden sına). Kaynaklar ve kurallar `lib/ai-durum.ts`; 15 sn'de bir tazelenir.
 */
import React from "react";

import { apiOku } from "@/components/admin/bildirim/ortak";
import { RENK } from "@/components/admin/ayar/kit";
import { aiDurumu, type AiDurumTon } from "@/lib/ai-durum";
import { hataMetni, type VeriHatasi } from "@/lib/hata";

const TON: Record<AiDurumTon, { zemin: string; yazi: string; nokta: string }> = {
  iyi: { zemin: "var(--kb-basari-zemin, #E2F6D5)", yazi: "var(--kb-basari-yazi, #163300)", nokta: "var(--kb-basari, #2F7D1E)" },
  uyari: { zemin: RENK.sariZemin, yazi: RENK.sari, nokta: "#B7791F" },
  hata: { zemin: "#FBE6E7", yazi: "#A8200D", nokta: "#CB272F" },
};

interface Veri { nabizAt: string | null; durum: string | null; sonHata: string | null; acik: boolean; sonCalisma: string | null; bekleyen: number }
interface SaglayiciSatiri { tur?: string | null; etkin?: boolean | null }

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));

export default function AiDurumu(props: { api?: unknown; db?: unknown; bagla?: () => void; sina?: () => void }) {
  const api = apiOku(props.api);
  const yenile = (props.api as { yenile?: () => void } | null | undefined)?.yenile;
  const [v, setV] = React.useState<Veri | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [simdi, setSimdi] = React.useState(() => Date.now());

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb) return;
    const [n, h] = await Promise.all([
      sb.from("ai_isci_durum").select("nabiz_at, durum, son_hata").maybeSingle(),
      sb.from("ai_health").select("is_enabled, last_run_at, bekleyen").maybeSingle(),
    ]);
    const nd = (n.data ?? null) as { nabiz_at?: string | null; durum?: string | null; son_hata?: string | null } | null;
    const hd = (h.data ?? null) as { is_enabled?: boolean | null; last_run_at?: string | null; bekleyen?: number | null } | null;
    setV({ nabizAt: nd?.nabiz_at ?? null, durum: nd?.durum ?? null, sonHata: nd?.son_hata ?? null, acik: hd?.is_enabled === true,
      sonCalisma: hd?.last_run_at ?? null, bekleyen: Number(hd?.bekleyen ?? 0) || 0 });
    setSimdi(Date.now());
  }, [api]);

  React.useEffect(() => {
    void oku();
    const t = window.setInterval(() => { void oku(); }, 15_000);
    return () => window.clearInterval(t);
  }, [oku]);

  if (!v) return null;
  const satirlar = ((props.db as { saglayicilar?: SaglayiciSatiri[] } | null | undefined)?.saglayicilar ?? []);
  const bagli = satirlar.some((x) => x.tur === "ai" && x.etkin === true);
  const d = aiDurumu({ ...v, bagli, simdi });
  const t = TON[d.ton];

  const ac = async () => {
    const sb = api?.sb();
    if (!sb || mesgul) return;
    setMesgul(true);
    try {
      const { error } = await sb.rpc("admin_update_ai", { p_patch: { is_enabled: true } });
      if (error) throw error;
      api?.toast("success", "Yapay zekâ açıldı");
      yenile?.();
      await oku();
    } catch (e) {
      api?.toast("error", "Açılamadı", hata(e));
    } finally {
      setMesgul(false);
    }
  };
  const eylem = d.eylem === "ac" ? { etiket: mesgul ? "Açılıyor…" : "Aç", tik: () => { void ac(); } }
    : d.eylem === "bagla" && props.bagla ? { etiket: "Bağla", tik: props.bagla }
    : d.eylem === "sina" && props.sina ? { etiket: "Yeniden sına", tik: props.sina }
    : null;

  return (
    <section role="status" aria-live="polite" aria-label="Yapay zekâ durumu"
      style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", padding: "16px 18px", borderRadius: 20, background: t.zemin, color: t.yazi }}>
      <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 999, background: t.nokta, flex: "none", boxShadow: `0 0 0 4px ${t.zemin === RENK.nane ? "var(--kb-orta, #CDEFB8)" : "rgba(255,255,255,.55)"}` }} />
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: "1 1 240px", minWidth: 0 }}>
        <span style={{ fontSize: 16, fontWeight: 700 }}>{d.baslik}</span>
        {d.metin ? <span style={{ fontSize: 14, lineHeight: 1.45, overflowWrap: "anywhere" }}>{d.metin}</span> : null}
      </span>
      {eylem ? (
        <button type="button" onClick={eylem.tik} disabled={mesgul}
          style={{ height: 40, padding: "0 18px", borderRadius: 999, border: "none", background: RENK.koyu, color: "#fff", fontSize: 14, fontWeight: 600,
            cursor: mesgul ? "default" : "pointer", fontFamily: "inherit", flex: "none" }}>
          {eylem.etiket}
        </button>
      ) : null}
    </section>
  );
}
