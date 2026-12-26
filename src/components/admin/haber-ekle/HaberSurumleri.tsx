"use client";
/**
 * Haber yazma › Yayın › Sürüm geçmişi (32 · M-02) — yayındaki haberin önceki hâlleri.
 * Kim (ya da haber kaynağı) ne zaman neyi değiştirdi; satıra basınca o anki başlık, özet ve metin görünür.
 * Okuma: admin_haber_surumleri (haber.yaz). Sürümler silinmez; haber başına en yeni 50 tutulur.
 */
import React from "react";

import { apiOku } from "@/components/admin/bildirim/ortak";
import { RENK } from "@/components/admin/ayar/kit";
import { kaynakAdi, surumleriOku, surumSatirlari, type SurumSatiri } from "@/lib/haber-surum";

export default function HaberSurumleri(props: { api?: unknown; haberId?: unknown; baslik?: unknown; ozet?: unknown; metin?: unknown }) {
  const api = apiOku(props.api);
  const id = typeof props.haberId === "string" ? props.haberId : "";
  const [satirlar, setSatirlar] = React.useState<SurumSatiri[] | null>(null);
  const [acik, setAcik] = React.useState<number | null>(null);
  const simdiki = React.useMemo(() => ({
    baslik: typeof props.baslik === "string" ? props.baslik : "",
    ozet: typeof props.ozet === "string" ? props.ozet : "",
    metin: typeof props.metin === "string" ? props.metin : "",
  }), [props.baslik, props.ozet, props.metin]);

  React.useEffect(() => {
    const sb = api?.sb();
    if (!sb || !id) return;
    let iptal = false;
    void sb.rpc("admin_haber_surumleri", { p_id: id }).then(({ data, error }) => {
      if (!iptal) setSatirlar(error ? [] : surumSatirlari(surumleriOku(data), simdiki));
    });
    return () => { iptal = true; };
  }, [api, id, simdiki]);

  if (!api || !id || !satirlar || satirlar.length === 0) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <span style={{ fontSize: 14, fontWeight: 600 }}>Sürüm geçmişi</span>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {satirlar.map((s) => {
          const ac = acik === s.id;
          return (
            <div key={s.id} style={{ borderRadius: 16, border: `1px solid ${RENK.cizgi}`, background: ac ? RENK.zemin : "#fff" }}>
              <button type="button" aria-expanded={ac} onClick={() => setAcik(ac ? null : s.id)}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", border: "none", background: "transparent", cursor: "pointer", textAlign: "left", flexWrap: "wrap" }}>
                <span style={{ flex: "1 1 200px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: RENK.yazi }}>
                    {new Date(s.zaman).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" })} · {kaynakAdi(s.kaynak, s.degistiren)}
                  </span>
                  <span style={{ fontSize: 13, color: RENK.soluk, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.baslik || "—"}</span>
                </span>
                <span style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {s.degisen.map((d) => (
                    <span key={d} style={{ fontSize: 12, fontWeight: 600, padding: "3px 9px", borderRadius: 999, background: RENK.kul, color: RENK.koyu }}>{d}</span>
                  ))}
                </span>
              </button>
              {ac ? (
                <div style={{ padding: "0 14px 14px", display: "flex", flexDirection: "column", gap: 8, fontSize: 14, lineHeight: 1.5, color: RENK.yazi }}>
                  <span style={{ fontSize: 12.5, color: RENK.soluk }}>Bu değişiklikten önceki hâl</span>
                  <b style={{ overflowWrap: "anywhere" }}>{s.baslik || "—"}</b>
                  {s.ozet ? <span style={{ color: RENK.gri, overflowWrap: "anywhere" }}>{s.ozet}</span> : null}
                  {s.metin ? <span style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", maxHeight: 280, overflow: "auto" }}>{s.metin.slice(0, 4000)}</span> : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
