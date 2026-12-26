"use client";
/**
 * Haberin yorumları (64) — haber ayrıntısı (kip "ozet": son 5 konuşma) ve haberin Yorumlar sayfası (kip "tam": süzgeçli).
 *
 * Yorumlar ağaç olarak: kök yorum ve altında yanıtları (yanıtın yanıtı da kökün altında, kime yanıt verildiği yazılı).
 *   • Yanıtla: yorum yönetimi tam olan her yorumu, yorum izni "kendi" olan yazar kendi haberindekileri yanıtlar
 *     (panel_yorum_yanitla — beklemeden yayında, yanıtlanan kişiye bildirim). Haber yayında ve yorumlara açık olmalı.
 *   • Onayla: tam izinle moderate_comment, yazar kendi haberindeki bekleyeni yazar_yorum_karar ile.
 *   • Sil: delete_article_comment (yorumun sahibi, haberin yazarı ya da yorum yönetimi).
 * Veri: panel_haber_yorumlari (izin bayrakları sunucudan; düğmeler yalnız yapılabilecek işte görünür).
 */
import React from "react";

import { apiOku, Iskelet } from "@/components/admin/bildirim/ortak";
import { RENK } from "@/components/admin/ayar/kit";
import { goreliZaman } from "@/lib/bildirim-kutu";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
/* avatar zemini panelin ortak paletinden (62: yeşilleri temayla gelir; kişinin rengi her sayfada aynı) */
import { renkSec } from "@/prototip/veri/canli";
import {
  agacKur, agacSuz, durumSayilari, haberYorumlariOku, rolEtiketi, yanitHatasi,
  type AgacKoku, type HaberYorumVerisi, type PanelYorumu, type YorumDurumu,
} from "@/lib/haber-yorumlari";

const KIMLIK = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const OZET_KONUSMA = 5;
const DURUM_ADI: Record<YorumDurumu, string> = { approved: "Onaylı", pending: "Bekliyor", spam: "Spam", rejected: "Reddedildi" };
const DURUM_RENGI: Record<YorumDurumu, [string, string]> = {
  approved: ["var(--kb-basari-zemin, #E2F6D5)", "var(--kb-basari-yazi, #163300)"],
  pending: [RENK.sariZemin, RENK.sari], spam: ["#FBE6E7", "#A11F26"], rejected: [RENK.kul, RENK.gri],
};

type Onay = (baslik: string, metin: string, dugme: string, tamam: () => void, ton?: "danger" | "neutral") => void;
function onayOku(x: unknown): Onay {
  const c = (x as { confirm?: unknown } | null | undefined)?.confirm;
  if (typeof c === "function") return c as Onay;
  return (baslik, metin, _d, tamam) => { if (typeof window !== "undefined" && window.confirm(`${baslik}\n\n${metin}`)) tamam(); };
}
const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));

function avatarAdresi(anahtar: string | null): string | null {
  if (!anahtar || !/^[A-Za-z0-9][A-Za-z0-9._/-]{2,200}$/.test(anahtar) || anahtar.includes("..")) return null;
  const cdn = typeof window !== "undefined" ? window.__KB_CONFIG?.cdnBase : undefined;
  return cdn && /^https?:\/\//i.test(cdn) ? `${cdn.replace(/\/+$/, "")}/${anahtar}` : null;
}
function basHarf(ad: string): string {
  const p = ad.trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] ?? "?") + (p.length > 1 ? p[p.length - 1]![0] : "")).toLocaleUpperCase("tr");
}

function Avatar({ y, boy }: { y: PanelYorumu; boy: number }) {
  const src = avatarAdresi(y.avatar);
  return src ? (
    <img src={src} alt="" width={boy} height={boy} loading="lazy" style={{ width: boy, height: boy, borderRadius: 999, objectFit: "cover", flex: "none" }} />
  ) : (
    <span aria-hidden style={{ width: boy, height: boy, borderRadius: 999, background: renkSec(y.kullanici ?? y.yazar), color: RENK.koyu,
      display: "grid", placeItems: "center", fontWeight: 700, fontSize: boy > 32 ? 14 : 12, flex: "none" }}>{basHarf(y.yazar)}</span>
  );
}

const ikonDugme = (tehlike = false): React.CSSProperties => ({
  width: 34, height: 34, borderRadius: 999, border: "none", display: "grid", placeItems: "center", cursor: "pointer", flex: "none",
  background: tehlike ? "transparent" : "var(--kb-yumusak, #E2F6D5)", color: tehlike ? RENK.gri : RENK.koyu, fontFamily: "inherit",
});

export default function HaberYorumlari(props: { api?: unknown; haber?: unknown; kip?: unknown }) {
  const api = apiOku(props.api);
  const onay = onayOku(props.api);
  const yenile = (props.api as { yenile?: () => void } | null | undefined)?.yenile;
  const haber = typeof props.haber === "string" && KIMLIK.test(props.haber) ? props.haber : null;
  const tam = props.kip === "tam";
  const [veri, setVeri] = React.useState<HaberYorumVerisi | null | undefined>(undefined);
  const [suzgec, setSuzgec] = React.useState<YorumDurumu | null>(null);
  const [acikYanit, setAcikYanit] = React.useState<string | null>(null);
  const [metin, setMetin] = React.useState("");
  const [gonderiliyor, setGonderiliyor] = React.useState(false);
  const [mesgul, setMesgul] = React.useState<string | null>(null);
  const baslikId = React.useId();

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb || !haber) return;
    const { data, error } = await sb.rpc("panel_haber_yorumlari", { p_id: haber });
    setVeri(error ? null : haberYorumlariOku(data));
  }, [api, haber]);
  React.useEffect(() => { void oku(); }, [oku]);

  if (!api || !haber) return null;
  const kutu: React.CSSProperties = { background: "#fff", border: `1px solid ${RENK.cizgi}`, borderRadius: 24, padding: 8,
    boxShadow: "0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04)" };
  if (veri === undefined) return <section style={{ ...kutu, padding: 16 }}><Iskelet satir={3} /></section>;
  if (veri === null) {
    return (
      <section style={{ ...kutu, padding: 20, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }} aria-labelledby={baslikId}>
        <h3 id={baslikId} style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Yorumlar</h3>
        <span role="alert" style={{ fontSize: 14, color: "#A11F26" }}>Yorumlar okunamadı.</span>
        <button type="button" onClick={() => { setVeri(undefined); void oku(); }}
          style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", background: RENK.kul, color: RENK.koyu, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Tekrar dene</button>
      </section>
    );
  }

  const v = veri;
  const agac = agacKur(v.yorumlar);
  const sayilar = durumSayilari(v.yorumlar);
  const gorunen = tam ? agacSuz(agac, suzgec) : agac.slice(0, OZET_KONUSMA);

  const guncelle = (f: (l: PanelYorumu[]) => PanelYorumu[]) => setVeri((x) => (x ? { ...x, yorumlar: f(x.yorumlar) } : x));

  const yanitAc = (y: PanelYorumu) => { setAcikYanit(y.id); setMetin(""); };
  const yanitKapat = () => { setAcikYanit(null); setMetin(""); };
  const gonder = async (y: PanelYorumu) => {
    const sb = api.sb();
    const h = yanitHatasi(metin);
    if (!sb || gonderiliyor) return;
    if (h) { api.toast("error", h); return; }
    setGonderiliyor(true);
    try {
      const { data, error } = await sb.rpc("panel_yorum_yanitla", { p_comment_id: y.id, p_body: metin.trim() });
      if (error) throw error;
      const yeni = haberYorumlariOku({ yorumlar: [data] })?.yorumlar[0];
      if (yeni) guncelle((l) => [...l, yeni]);
      yanitKapat();
      api.toast("success", yeni?.durum === "pending" ? "Yanıt incelemede" : "Yanıt yayında", yeni?.durum === "pending" ? "Yorum süzgecine takıldı; onaylanınca görünür." : undefined);
      yenile?.();
    } catch (e) {
      api.toast("error", "Yanıt gönderilemedi", hata(e));
      if (/kapal|yayında değil/i.test(hata(e))) void oku();
    } finally {
      setGonderiliyor(false);
    }
  };
  const onayla = async (y: PanelYorumu) => {
    const sb = api.sb();
    if (!sb || mesgul) return;
    setMesgul(y.id);
    try {
      const { error } = v.yonet
        ? await sb.rpc("moderate_comment", { p_comment_id: y.id, p_status: "approved" })
        : await sb.rpc("yazar_yorum_karar", { p_comment_id: y.id, p_onay: true });
      if (error) throw error;
      guncelle((l) => l.map((x) => (x.id === y.id ? { ...x, durum: "approved" } : x)));
      api.toast("success", "Yorum onaylandı");
      yenile?.();
    } catch (e) {
      api.toast("error", "Onaylanamadı", hata(e));
    } finally {
      setMesgul(null);
    }
  };
  const sil = (y: PanelYorumu) => onay("Yorum silinsin mi?", "Yorum sitede görünmez; altındaki yanıtlar da gizlenir.", "Sil", () => {
    void (async () => {
      const sb = api.sb();
      if (!sb) return;
      setMesgul(y.id);
      try {
        const { error } = await sb.rpc("delete_article_comment", { p_comment_id: y.id });
        if (error) throw error;
        await oku();
        api.toast("success", "Yorum silindi");
        yenile?.();
      } catch (e) {
        api.toast("error", "Silinemedi", hata(e));
      } finally {
        setMesgul(null);
      }
    })();
  }, "danger");

  const satir = (y: PanelYorumu, kime: string | null, kok: boolean) => {
    const rozet = rolEtiketi(y.rol);
    const yanitlanir = v.yanit && y.durum === "approved";
    const onaylanir = y.durum !== "approved" && (v.yonet || (v.kendi && y.durum === "pending"));
    const silinir = v.yonet || v.kendi || y.ben;
    const [db, df] = DURUM_RENGI[y.durum];
    return (
      <div style={{ display: "flex", gap: 12, padding: kok ? "14px 12px" : "10px 12px", borderRadius: 16 }} aria-busy={mesgul === y.id || undefined}>
        <Avatar y={y} boy={kok ? 38 : 30} />
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", minHeight: 24 }}>
            <span style={{ fontSize: 15, fontWeight: 600, color: RENK.yazi }}>{y.yazar}</span>
            {rozet ? <span style={{ height: 22, padding: "0 9px", borderRadius: 999, background: RENK.koyu, color: "#fff", fontSize: 11.5, fontWeight: 700, display: "inline-flex", alignItems: "center" }}>{rozet}</span> : null}
            <span style={{ fontSize: 13, color: RENK.soluk }}>{goreliZaman(y.zaman)}</span>
            {y.durum !== "approved" ? <span style={{ height: 22, padding: "0 9px", borderRadius: 999, background: db, color: df, fontSize: 12, fontWeight: 600, display: "inline-flex", alignItems: "center" }}>{DURUM_ADI[y.durum]}</span> : null}
            {y.sikayet > 0 ? <span style={{ fontSize: 12, color: "#A11F26", fontWeight: 600 }}>{y.sikayet} şikâyet</span> : null}
          </div>
          {kime ? <span style={{ fontSize: 13, color: RENK.soluk }}>↳ {kime} adlı kişiye</span> : null}
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: RENK.yazi, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{y.body}</p>
          {yanitlanir && acikYanit !== y.id ? (
            <div>
              <button type="button" onClick={() => yanitAc(y)} aria-label={`${y.yazar} adlı kişiye yanıt yaz`}
                style={{ height: 30, padding: "0 12px", marginLeft: -12, borderRadius: 999, border: "none", background: "transparent", color: RENK.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                Yanıtla
              </button>
            </div>
          ) : null}
          {acikYanit === y.id ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 6 }}>
              <textarea autoFocus value={metin} onChange={(e) => setMetin(e.target.value)} rows={3} maxLength={2000}
                aria-label={`${y.yazar} adlı kişiye yanıt`} placeholder={`${y.yazar} adlı kişiye yanıt yaz`}
                onKeyDown={(e) => {
                  if (e.key === "Escape") { e.preventDefault(); yanitKapat(); }
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void gonder(y); }
                }}
                style={{ width: "100%", boxSizing: "border-box", minHeight: 88, padding: "12px 14px", borderRadius: 16, border: `1px solid ${RENK.kenar}`,
                  fontSize: 15, lineHeight: 1.5, fontFamily: "inherit", color: RENK.yazi, resize: "vertical", outline: "none" }} />
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button type="button" onClick={yanitKapat}
                  style={{ height: 40, padding: "0 18px", borderRadius: 999, border: "none", background: RENK.kul, color: RENK.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                  Vazgeç
                </button>
                <button type="button" onClick={() => void gonder(y)} disabled={gonderiliyor || !!yanitHatasi(metin)}
                  style={{ height: 40, padding: "0 20px", borderRadius: 999, border: "none", background: "var(--kb-vurgu, #9FE870)", color: "var(--kb-vurgu-metin, #163300)",
                    fontSize: 14, fontWeight: 700, cursor: gonderiliyor || yanitHatasi(metin) ? "default" : "pointer", opacity: gonderiliyor || yanitHatasi(metin) ? 0.55 : 1, fontFamily: "inherit" }}>
                  {gonderiliyor ? "Gönderiliyor…" : "Yanıtla"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
        {onaylanir || silinir ? (
          <div style={{ display: "flex", gap: 4, alignItems: "flex-start" }}>
            {onaylanir ? (
              <button type="button" onClick={() => void onayla(y)} disabled={!!mesgul} aria-label="Onayla" title="Onayla" style={ikonDugme()}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12.5l4.5 4.5L19 7" /></svg>
              </button>
            ) : null}
            {silinir ? (
              <button type="button" onClick={() => sil(y)} disabled={!!mesgul} aria-label="Sil" title="Sil" style={ikonDugme(true)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  };

  const konusma = (k: AgacKoku) => (
    <li key={k.id} style={{ borderTop: `1px solid ${RENK.cizgi}` }}>
      {satir(k, null, true)}
      {k.yanitlar.length ? (
        <ul aria-label={`${k.yazar} adlı kişinin yorumuna yanıtlar`} style={{ listStyle: "none", margin: "0 0 10px 30px", padding: "0 0 0 12px", borderLeft: `2px solid ${RENK.cizgi}`, display: "flex", flexDirection: "column" }}>
          {k.yanitlar.map((y) => <li key={y.id}>{satir(y, y.kime, false)}</li>)}
        </ul>
      ) : null}
    </li>
  );

  const suzgecler: Array<[YorumDurumu | null, string, number]> = [[null, "Tümü", sayilar.hepsi], ["approved", "Onaylı", sayilar.approved], ["pending", "Bekliyor", sayilar.pending], ["spam", "Spam", sayilar.spam]];
  return (
    <section style={kutu} aria-labelledby={baslikId}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 12px 8px", flexWrap: "wrap" }}>
        <h3 id={baslikId} style={{ margin: 0, fontSize: 18, fontWeight: 600, flex: 1 }}>
          Yorumlar <span style={{ color: RENK.soluk, fontWeight: 500 }}>{sayilar.hepsi.toLocaleString("tr-TR")}</span>
        </h3>
        {!tam && agac.length > OZET_KONUSMA ? (
          <button type="button" onClick={() => api.go("newsComments", haber)}
            style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", background: RENK.kul, color: RENK.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
            Tümünü gör
          </button>
        ) : null}
      </div>
      {tam ? (
        <div role="tablist" aria-label="Yorum durumu" style={{ display: "flex", gap: 8, flexWrap: "wrap", padding: "0 12px 12px" }}>
          {suzgecler.map(([d, ad, n]) => {
            const sec = suzgec === d;
            return (
              <button key={ad} type="button" role="tab" aria-selected={sec} onClick={() => setSuzgec(d)}
                style={{ height: 36, padding: "0 14px", borderRadius: 999, border: `1px solid ${sec ? RENK.koyu : RENK.cizgi}`, background: sec ? RENK.koyu : "#fff",
                  color: sec ? "#fff" : RENK.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: 6 }}>
                {ad}<span style={{ fontSize: 12, opacity: 0.8 }}>{n.toLocaleString("tr-TR")}</span>
              </button>
            );
          })}
        </div>
      ) : null}
      {v.yayinda && !v.acik ? <p style={{ margin: "0 12px 8px", fontSize: 13, color: RENK.soluk }}>Bu haberde yorumlar kapalı.</p> : null}
      {gorunen.length ? (
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{gorunen.map(konusma)}</ul>
      ) : (
        <p style={{ margin: 0, padding: "12px 12px 20px", fontSize: 15, color: RENK.soluk }}>
          {v.yorumlar.length ? "Bu durumda yorum yok." : "Bu habere henüz yorum yapılmadı."}
        </p>
      )}
    </section>
  );
}
