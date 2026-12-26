"use client";
/**
 * Bir haberi elle işle (66): yayındaki haberi ara (başlık, bağlantı ya da kimlik), görevleri seç, çalıştır
 * (admin_ai_gorev_calistir: istenen görevler öne alınır; çeviri dil başına). Haber ayrıntısındaki "Yapay zekâ"
 * bölümüyle aynı uç.
 */
import React from "react";

import { RENK } from "@/components/admin/ayar/kit";
import type { PanelApi } from "@/components/admin/bildirim/ortak";
import { Pencere } from "@/components/admin/ortak/AdimliPencere";
import { gorevListesiOku, type Gorev } from "@/lib/ai-gorev";
import { hata } from "./ortak";

interface Bulunan { id: string; baslik: string; kategori: string | null; zaman: string | null }

function bulunanOku(x: unknown): Bulunan[] {
  return (Array.isArray(x) ? x : []).flatMap((r) => {
    const o = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
    return typeof o.id === "string" ? [{ id: o.id, baslik: typeof o.title === "string" && o.title ? o.title : "(başlıksız)",
      kategori: typeof o.kategori === "string" ? o.kategori : null, zaman: typeof o.published_at === "string" ? o.published_at : null }] : [];
  });
}

const tarih = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isFinite(d.getTime()) ? d.toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
};

export default function HaberIsle({ api, kapat, bitti }: { api: PanelApi; kapat: () => void; bitti?: () => void }) {
  const [ara, setAra] = React.useState("");
  const [sonuc, setSonuc] = React.useState<Bulunan[] | null>(null);
  const [secilen, setSecilen] = React.useState<Bulunan | null>(null);
  const [gorevler, setGorevler] = React.useState<Gorev[] | null>(null);
  const [secili, setSecili] = React.useState<Set<string>>(() => new Set());
  const [mesgul, setMesgul] = React.useState(false);
  const [hataMetni, setHataMetni] = React.useState<string | null>(null);

  React.useEffect(() => {
    const sb = api.sb();
    if (!sb) return;
    let iptal = false;
    void Promise.resolve(sb.rpc("admin_ai_gorevler")).then(({ data, error }) => {
      if (iptal) return;
      const l = error ? [] : gorevListesiOku(data).gorevler.filter((g) => g.aktif);
      setGorevler(l);
      setSecili(new Set(l.filter((g) => g.grup === "zorunlu" && g.tur !== "ceviri").map((g) => g.id)));
    }, () => { if (!iptal) setGorevler([]); });
    return () => { iptal = true; };
  }, [api]);

  React.useEffect(() => {
    const sb = api.sb();
    if (!sb || secilen) return;
    let iptal = false;
    const z = setTimeout(() => {
      void Promise.resolve(sb.rpc("admin_haber_karti_ara", { p_q: ara.trim() || null, p_sinir: 8 })).then(({ data, error }) => {
        if (!iptal) setSonuc(error ? [] : bulunanOku(data));
      }, () => { if (!iptal) setSonuc([]); });
    }, ara.trim() ? 250 : 0);
    return () => { iptal = true; clearTimeout(z); };
  }, [api, ara, secilen]);

  const calistir = async () => {
    const sb = api.sb();
    if (!sb || !secilen || !secili.size || mesgul) return;
    setMesgul(true);
    setHataMetni(null);
    try {
      const { data, error } = await sb.rpc("admin_ai_gorev_calistir", { p_haber: secilen.id, p_gorevler: [...secili] });
      if (error) throw error;
      api.toast("success", "Haber sıraya alındı", `${Number(data) || secili.size} görev çalışacak.`);
      bitti?.();
      kapat();
    } catch (e) {
      setHataMetni(hata(e));
    } finally {
      setMesgul(false);
    }
  };

  const sec = (id: string) => setSecili((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const hepsi = !!gorevler?.length && secili.size === gorevler.length;

  return (
    <Pencere baslik="Haberi işle" kapat={kapat}
      birincil={secilen ? { metin: mesgul ? "Sıraya alınıyor" : secili.size ? `Çalıştır (${secili.size})` : "Görev seç", tikla: () => void calistir(), mesgul, kapali: !secili.size } : null}
      ikincil={{ metin: secilen ? "Başka haber" : "Vazgeç", tikla: () => { if (secilen) { setSecilen(null); setHataMetni(null); } else kapat(); } }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 8 }}>
        {!secilen ? (
          <>
            <input autoFocus value={ara} onChange={(e) => setAra(e.target.value)} placeholder="Başlık, bağlantı ya da kimlik" aria-label="Haber ara" spellCheck={false}
              style={{ width: "100%", height: 48, padding: "0 16px", borderRadius: 14, border: `1px solid ${RENK.kenar}`, fontSize: 15, fontFamily: "inherit", color: RENK.yazi, outline: "none", boxSizing: "border-box" }} />
            <ul aria-label="Haberler" style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 4, maxHeight: 360, overflowY: "auto" }}>
              {sonuc === null ? <li style={{ padding: 12, fontSize: 14, color: RENK.soluk }}>Aranıyor…</li> : null}
              {sonuc?.length === 0 ? <li style={{ padding: 12, fontSize: 14, color: RENK.soluk }}>Yayında haber bulunamadı.</li> : null}
              {sonuc?.map((h) => (
                <li key={h.id}>
                  <button type="button" onClick={() => setSecilen(h)}
                    className="kb-ai-satir"
                    style={{ width: "100%", display: "flex", flexDirection: "column", gap: 3, padding: "10px 12px", borderRadius: 14, border: "none", background: "transparent",
                      textAlign: "left", cursor: "pointer", fontFamily: "inherit", color: RENK.yazi }}>
                    <span style={{ fontSize: 14.5, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%" }}>{h.baslik}</span>
                    <span style={{ fontSize: 12.5, color: RENK.soluk }}>{[h.kategori, tarih(h.zaman)].filter(Boolean).join(" · ")}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: 3, padding: "12px 14px", borderRadius: 16, background: RENK.zemin }}>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{secilen.baslik}</span>
              <span style={{ fontSize: 12.5, color: RENK.soluk }}>{[secilen.kategori, tarih(secilen.zaman)].filter(Boolean).join(" · ")}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>Görevler</span>
              {gorevler && gorevler.length > 1 ? (
                <button type="button" onClick={() => setSecili(hepsi ? new Set() : new Set(gorevler.map((g) => g.id)))}
                  style={{ height: 32, padding: "0 12px", borderRadius: 999, border: "none", background: RENK.kul, color: RENK.koyu, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                  {hepsi ? "Seçimi temizle" : "Hepsini seç"}
                </button>
              ) : null}
            </div>
            {gorevler === null ? <span style={{ fontSize: 14, color: RENK.soluk }}>Görevler yükleniyor…</span> : null}
            {gorevler?.length === 0 ? <span style={{ fontSize: 14, color: RENK.soluk }}>Açık görev yok.</span> : null}
            <div role="group" aria-label="Görevler" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {gorevler?.map((g) => {
                const s = secili.has(g.id);
                return (
                  <button key={g.id} type="button" aria-pressed={s} onClick={() => sec(g.id)}
                    style={{ height: 38, padding: "0 14px", borderRadius: 999, border: `1px solid ${s ? RENK.koyu : RENK.cizgi}`, background: s ? RENK.koyu : "#fff",
                      color: s ? "#fff" : RENK.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "inherit" }}>
                    {s ? <span aria-hidden="true">✓</span> : null}{g.ad}
                  </button>
                );
              })}
            </div>
            {hataMetni ? <span role="alert" style={{ fontSize: 13.5, color: "#A11F26", fontWeight: 600 }}>{hataMetni}</span> : null}
          </>
        )}
      </div>
    </Pencere>
  );
}
