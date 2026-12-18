"use client";
/**
 * 33 — PROFİL › GÜVENLİK AKIŞLARI panelin tek pencere tasarımında (ortak/AdimliPencere):
 *   şifre değiştir (e-postaya kod → kod → yeni şifre → bitti), e-posta değiştir (yeni adres → kod → bitti),
 *   iki adımlı doğrulama (ortak/IkiAdim). Eskiden prototipin ayrı bölmeli penceresiydi.
 *
 * Şifre: /api/profil/sifre (kimlik servisi 6 haneli kod; şifre değişince bütün oturumlar kapanır).
 * E-posta: eposta_degisimi_iste → verify_email_change (kod yeni adrese gider).
 */
import React from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AdimliPencere, AdimBasligi } from "@/components/admin/ortak/AdimliPencere";
import { IkiAdimPenceresi } from "@/components/admin/ortak/IkiAdim";
import { OB } from "@/components/admin/ortak/OnboardingSayfasi";
import { sifreGucu, EN_AZ_PUAN } from "@/lib/sifre-gucu";
import type { PanelApi } from "@/components/admin/bildirim/ortak";

export type ProfilAkisTuru = "sifre" | "eposta" | "ikiAdim";

/** "ad•••@alan.com" */
export const maskeliEposta = (e: string): string => {
  const [u, a] = String(e || "").split("@");
  return `${(u ?? "").slice(0, 2)}•••@${a ?? ""}`;
};

const girdiStili = (hata: boolean, kod = false): React.CSSProperties => ({
  height: kod ? 72 : 56, padding: "0 16px", borderRadius: kod ? 16 : 12, border: `1px solid ${hata ? OB.kirmizi : OB.cizgi}`, fontSize: kod ? 32 : 16,
  fontWeight: kod ? 700 : 400, textAlign: kod ? "center" : "left", letterSpacing: kod ? ".4em" : undefined, outline: "none", minWidth: 0, width: "100%",
  boxSizing: "border-box", color: OB.yazi, fontFamily: kod ? "ui-monospace,SFMono-Regular,Menlo,monospace" : "inherit",
});

function Hata({ metin }: { metin: string | null }) {
  return metin ? <span role="alert" style={{ fontSize: 14, color: OB.kirmizi, lineHeight: 1.45 }}>{metin}</span> : null;
}

function Bitti({ baslik, alt }: { baslik: string; alt: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 18, paddingTop: 24 }}>
      <span aria-hidden style={{ width: 76, height: 76, borderRadius: 999, background: OB.acik, color: OB.koyu, display: "grid", placeItems: "center", animation: "ssPop .5s ease" }}>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
      </span>
      <AdimBasligi baslik={baslik} alt={alt} />
    </div>
  );
}

function YenidenGonder({ gonder }: { gonder: () => Promise<string | null> }) {
  const [durum, setDurum] = React.useState<"" | "gidiyor" | "gitti" | string>("");
  return (
    <span style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
      <button type="button" disabled={durum === "gidiyor"}
        onClick={() => { setDurum("gidiyor"); void gonder().then((h) => setDurum(h ?? "gitti")); }}
        style={{ border: "none", background: "none", padding: 0, fontSize: 14, fontWeight: 600, color: OB.koyu, cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3 }}>
        Kodu yeniden gönder
      </button>
      {durum === "gitti" ? <span style={{ fontSize: 13, color: OB.gri }}>Gönderildi</span>
        : durum && durum !== "gidiyor" ? <span role="alert" style={{ fontSize: 13, color: OB.kirmizi }}>{durum}</span> : null}
    </span>
  );
}

async function sifreIstek(govde: Record<string, unknown>): Promise<string | null> {
  try {
    const r = await fetch("/api/profil/sifre", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(govde) });
    const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    return r.ok && j.ok ? null : (j.error || "İşlem yapılamadı");
  } catch {
    return "Sunucuya ulaşılamadı. Yeniden dene.";
  }
}

/* ── şifre ──────────────────────────────────────────────────────────────── */

export function SifrePenceresi({ eposta, kapat }: { eposta: string; kapat: () => void }) {
  const [adim, setAdim] = React.useState(0);
  const [yon, setYon] = React.useState<1 | -1>(1);
  const [kod, setKod] = React.useState("");
  const [yeni, setYeni] = React.useState("");
  const [goster, setGoster] = React.useState(false);
  const [mesgul, setMesgul] = React.useState(false);
  const [hata, setHata] = React.useState<string | null>(null);
  const git = (n: number) => { setYon(n > adim ? 1 : -1); setAdim(n); setHata(null); };
  const guc = sifreGucu(yeni, [eposta]);
  const seviye = Math.max(0, Math.min(4, Math.round(guc.puan)));

  const ileri = async () => {
    if (mesgul) return;
    if (adim === 3) { window.location.href = "/giris"; return; }
    setMesgul(true); setHata(null);
    try {
      if (adim === 0) { const h = await sifreIstek({ adim: "kod" }); if (h) return setHata(h); git(1); }
      else if (adim === 1) { if (!/^\d{6}$/.test(kod)) return setHata("6 haneli kodu eksiksiz yaz."); git(2); }
      else if (adim === 2) {
        if (yeni.length < 10 || guc.puan < EN_AZ_PUAN) return setHata("En az 10 karakter ve yeterince güçlü bir şifre seç.");
        const h = await sifreIstek({ adim: "onay", kod, sifre: yeni });
        if (h) { if (/kod/i.test(h)) { setKod(""); git(1); } setHata(h); return; }
        git(3);
      }
    } finally {
      setMesgul(false);
    }
  };
  const metin = ["Kod gönder", "Devam", "Şifreyi değiştir", "Girişe git"][adim]!;
  return (
    <AdimliPencere etiket="Şifre değiştir" adim={adim} toplam={4} yon={yon} kapat={adim === 3 ? () => { window.location.href = "/giris"; } : kapat}
      geri={adim === 1 || adim === 2 ? () => git(adim - 1) : null}
      birincil={{ metin: mesgul ? "Bekle…" : metin, tikla: () => void ileri(), mesgul, kapali: (adim === 1 && kod.length !== 6) || (adim === 2 && !yeni) }}>
      {adim === 0 ? (
        <><AdimBasligi baslik="Şifre değiştir" alt={`${maskeliEposta(eposta)} adresine 6 haneli kod göndereceğiz.`} /><Hata metin={hata} /></>
      ) : adim === 1 ? (
        <>
          <AdimBasligi baslik="Kodu yaz" alt={`${maskeliEposta(eposta)} adresine gelen kod.`} />
          <input value={kod} onChange={(e) => { setKod(e.target.value.replace(/\D/g, "").slice(0, 6)); setHata(null); }} inputMode="numeric" autoComplete="one-time-code"
            maxLength={6} placeholder="••••••" aria-label="6 haneli kod" style={girdiStili(!!hata, true)} />
          <YenidenGonder gonder={() => sifreIstek({ adim: "kod" })} />
          <Hata metin={hata} />
        </>
      ) : adim === 2 ? (
        <>
          <AdimBasligi baslik="Yeni şifre" />
          {/* parola yöneticileri yeni şifreyi önerip kaydetsin: gizli kullanıcı adı + new-password */}
          <input type="text" name="username" autoComplete="username" value={eposta} readOnly hidden />
          <div style={{ display: "flex", alignItems: "center", border: `1px solid ${hata ? OB.kirmizi : OB.cizgi}`, borderRadius: 12, overflow: "hidden" }}>
            <input type={goster ? "text" : "password"} name="new-password" autoComplete="new-password" value={yeni} onChange={(e) => { setYeni(e.target.value); setHata(null); }}
              aria-label="Yeni şifre" style={{ ...girdiStili(false), border: "none", borderRadius: 0 }} />
            <button type="button" onClick={() => setGoster((x) => !x)} style={{ height: 56, padding: "0 16px", border: "none", background: "#F6F7F4", fontWeight: 600, cursor: "pointer", color: OB.koyu }}>{goster ? "Gizle" : "Göster"}</button>
          </div>
          <div aria-hidden style={{ display: "flex", gap: 6 }}>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} style={{ flex: 1, height: 4, borderRadius: 999, background: i < seviye ? (seviye < 2 ? OB.kirmizi : seviye < 3 ? "#DF8700" : OB.koyu) : "#E2E7DD" }} />
            ))}
          </div>
          <span style={{ fontSize: 13, color: OB.gri }}>{yeni ? guc.etiket + (guc.ipucu ? ` · ${guc.ipucu}` : "") : "En az 10 karakter"}</span>
          <Hata metin={hata} />
        </>
      ) : (
        <Bitti baslik="Şifren değişti" alt="Bütün oturumlar kapandı; yeni şifrenle gir." />
      )}
    </AdimliPencere>
  );
}

/* ── e-posta ────────────────────────────────────────────────────────────── */

export function EpostaPenceresi({ api, kapat, bitti }: { api: PanelApi; kapat: () => void; bitti: () => void }) {
  const [adim, setAdim] = React.useState(0);
  const [yon, setYon] = React.useState<1 | -1>(1);
  const [yeni, setYeni] = React.useState("");
  const [kod, setKod] = React.useState("");
  const [mesgul, setMesgul] = React.useState(false);
  const [hata, setHata] = React.useState<string | null>(null);
  const git = (n: number) => { setYon(n > adim ? 1 : -1); setAdim(n); setHata(null); };
  const hataMetni = (e: unknown) => (e && typeof e === "object" && "message" in e ? String((e as { message: unknown }).message) : "İşlem yapılamadı");

  const ileri = async () => {
    if (mesgul) return;
    if (adim === 2) { bitti(); return; }
    const sb = api.sb();
    if (!sb) return setHata("Oturum bulunamadı. Sayfayı yenile.");
    setMesgul(true); setHata(null);
    try {
      if (adim === 0) {
        const e = yeni.trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return setHata("Geçerli bir e-posta yaz.");
        const { error } = await sb.rpc("eposta_degisimi_iste", { p_yeni: e, p_locale: "tr" });
        if (error) throw error;
        git(1);
      } else {
        if (!/^\d{6}$/.test(kod)) return setHata("6 haneli kodu eksiksiz yaz.");
        const { error } = await sb.rpc("verify_email_change", { p_code: kod });
        if (error) throw error;
        git(2);
      }
    } catch (e) {
      setHata(hataMetni(e));
    } finally {
      setMesgul(false);
    }
  };
  return (
    <AdimliPencere etiket="E-posta değiştir" adim={adim} toplam={3} yon={yon} kapat={adim === 2 ? bitti : kapat}
      geri={adim === 1 ? () => git(0) : null}
      birincil={{ metin: mesgul ? "Bekle…" : adim === 0 ? "Kod gönder" : adim === 1 ? "Doğrula" : "Tamam", tikla: () => void ileri(), mesgul,
        kapali: (adim === 0 && !yeni.trim()) || (adim === 1 && kod.length !== 6) }}>
      {adim === 0 ? (
        <>
          <AdimBasligi baslik="Yeni e-posta" />
          <input type="email" autoComplete="email" value={yeni} onChange={(e) => { setYeni(e.target.value); setHata(null); }} placeholder="ad@alanadi.com" aria-label="Yeni e-posta" style={girdiStili(!!hata)} />
          <Hata metin={hata} />
        </>
      ) : adim === 1 ? (
        <>
          <AdimBasligi baslik="Kodu yaz" alt={`${maskeliEposta(yeni)} adresine gelen kod.`} />
          <input value={kod} onChange={(e) => { setKod(e.target.value.replace(/\D/g, "").slice(0, 6)); setHata(null); }} inputMode="numeric" autoComplete="one-time-code"
            maxLength={6} placeholder="••••••" aria-label="6 haneli kod" style={girdiStili(!!hata, true)} />
          <YenidenGonder gonder={async () => {
            const sb = api.sb();
            if (!sb) return "Oturum bulunamadı";
            const { error } = await sb.rpc("eposta_degisimi_iste", { p_yeni: yeni.trim().toLowerCase(), p_locale: "tr" });
            return error ? hataMetni(error) : null;
          }} />
          <Hata metin={hata} />
        </>
      ) : (
        <Bitti baslik="E-posta değişti" alt="Bundan sonra bu adresle gir." />
      )}
    </AdimliPencere>
  );
}

/* ── Dc yuvası: Profil › Güvenlik ─────────────────────────────────────────── */

export default function ProfilAkisi(props: { tur?: unknown; api?: unknown; db?: unknown; kapat?: unknown; bitti?: unknown }) {
  const api = props.api as PanelApi;
  const kapat = typeof props.kapat === "function" ? (props.kapat as () => void) : () => undefined;
  const bitti = typeof props.bitti === "function" ? (props.bitti as () => void) : kapat;
  const db = (props.db ?? {}) as { profile?: { email?: string }; settings?: { siteName?: string } };
  const eposta = String(db.profile?.email ?? "");
  const site = String(db.settings?.siteName ?? "");
  if (props.tur === "sifre") return <SifrePenceresi eposta={eposta} kapat={kapat} />;
  if (props.tur === "eposta") return <EpostaPenceresi api={api} kapat={kapat} bitti={bitti} />;
  if (props.tur === "ikiAdim") return <IkiAdimPenceresi sb={(api.sb() as SupabaseClient | null) ?? null} site={site} eposta={eposta} kapat={kapat} bitti={bitti} />;
  return null;
}
