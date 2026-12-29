"use client";
/**
 * 73 — Kayıtlı hesaba gelen ekip isteğinin kabulü (/davet/<anahtar>, hesap varsa).
 *   • Kişi kendi hesabıyla girer: şifresiyle, ya da (sitede açıksa) Google/Apple ile. Tarayıcıda o hesabın oturumu açıksa
 *     tek dokunuşla kabul eder. Profil adımı yok — hesabın profili zaten var.
 *   • Rol, izinler ve davet eden gösterilir; kurumsal e-posta izni varsa adres burada seçilir (sabitse gösterilir).
 *   • Kabul, iki adımlı doğrulama ve kutu açma DavetKabul'un ortak adımlarıyla (kabul işlevi dışarıdan gelir).
 */
import React from "react";

import { OnboardingSayfasi, OB } from "@/components/admin/ortak/OnboardingSayfasi";
import { supabaseBrowser } from "@/lib/supabase/client";
import { oturumDavetinMi } from "@/lib/davet-kabul";
import { yerelAdDenetle } from "@/lib/posta-sifre";

export interface MevcutHesapBilgisi {
  eposta: string;
  rolAdi: string;
  davetEden: string;
  izinler: string[];
  kurumsal: { tur: "sabit" | "secsin"; yerel: string | null; alan_adi: string } | null;
}

type Oturum = "bakiliyor" | "davetin" | "yok" | "baska";
/* panelin çalışma anı yapılandırması (layout'ta window.__KB_CONFIG; giriş ekranıyla aynı) */
const cfg = () => (typeof window !== "undefined" ? window.__KB_CONFIG : undefined) ?? { supabaseUrl: "", supabaseAnonKey: "" };

const GIRIS_HATASI: Record<string, string> = {
  baska_hesap: "Girdiğin hesap bu davetin hesabı değil. İstek hangi adrese geldiyse o hesapla gir.",
  davet: "Davet artık geçerli değil.",
};

export default function MevcutHesapKabul({ token, bilgi, site, kabul, musaitMi }: {
  token: string;
  bilgi: MevcutHesapBilgisi;
  site: string;
  /** kabul + iki adım + kutu (DavetKabul); hata metniyle fırlatır */
  kabul: (sifre: string | null, yerel: string | null) => Promise<void>;
  musaitMi: ((yerel: string) => Promise<{ musait: boolean; neden: string | null }>) | null;
}) {
  const [oturum, setOturum] = React.useState<Oturum>("bakiliyor");
  const [sifre, setSifre] = React.useState("");
  const [sosyal, setSosyal] = React.useState<{ google: boolean; apple: boolean }>({ google: false, apple: false });
  const [mesgul, setMesgul] = React.useState(false);
  const [sosyalBekliyor, setSosyalBekliyor] = React.useState<"google" | "apple" | null>(null);
  const [hata, setHata] = React.useState<string | null>(null);
  const [yerel, setYerel] = React.useState("");
  const [yerelDurum, setYerelDurum] = React.useState<{ y: string; musait: boolean; neden: string | null } | null>(null);
  const k = bilgi.kurumsal;

  React.useEffect(() => {
    let iptal = false;
    void (async () => {
      try {
        const { data } = (await supabaseBrowser().auth.getUser()) as { data: { user: { email?: string | null } | null } };
        if (!iptal) setOturum(!data.user ? "yok" : oturumDavetinMi(data.user.email, bilgi.eposta) ? "davetin" : "baska");
      } catch {
        if (!iptal) setOturum("yok");
      }
    })();
    void (async () => {
      try {
        const c = cfg();
        const r = await fetch(`${String(c.supabaseUrl || "").replace(/\/+$/, "")}/auth/v1/settings`, { headers: { apikey: c.supabaseAnonKey || "" } });
        const j = (await r.json()) as { external?: Record<string, boolean> };
        if (!iptal) setSosyal({ google: !!j.external?.google, apple: !!j.external?.apple });
      } catch { /* sosyal giriş kapalı sayılır */ }
    })();
    try {
      const gh = new URLSearchParams(window.location.search).get("giris_hata");
      if (gh && GIRIS_HATASI[gh]) setHata(GIRIS_HATASI[gh]!);
    } catch { /* adres okunamadı */ }
    return () => { iptal = true; };
  }, [bilgi.eposta]);

  /* kurumsal adres seçimi: yazdıkça (350 ms) uygunluk */
  const yerelTemiz = yerel.trim().toLowerCase();
  const yerelHata = k?.tur === "secsin" && yerelTemiz ? yerelAdDenetle(yerelTemiz) : null;
  React.useEffect(() => {
    if (k?.tur !== "secsin" || !musaitMi || !yerelTemiz || yerelHata) { setYerelDurum(null); return; }
    let iptal = false;
    const t = window.setTimeout(() => {
      void musaitMi(yerelTemiz).then((d) => { if (!iptal) setYerelDurum({ y: yerelTemiz, ...d }); },
        () => { if (!iptal) setYerelDurum({ y: yerelTemiz, musait: false, neden: "Denetlenemedi; yeniden dene." }); });
    }, 350);
    return () => { iptal = true; window.clearTimeout(t); };
  }, [yerelTemiz, yerelHata, k?.tur, musaitMi]);
  const yerelHazir = k?.tur !== "secsin" || !yerelTemiz || (!yerelHata && yerelDurum?.y === yerelTemiz && yerelDurum.musait);

  const sosyalGir = async (id: "google" | "apple") => {
    if (sosyalBekliyor || mesgul) return;
    setSosyalBekliyor(id); setHata(null);
    const { error } = await supabaseBrowser().auth.signInWithOAuth({
      provider: id, options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(`/davet/${token}`)}` },
    });
    if (error) { setSosyalBekliyor(null); setHata(`${id === "google" ? "Google" : "Apple"} ile giriş başlatılamadı. Yeniden dene.`); }
  };

  const gonder = async () => {
    if (mesgul) return;
    if (oturum !== "davetin" && !sifre) { setHata("Hesabının şifresini yaz."); return; }
    if (!yerelHazir) { setHata("Kurumsal adres için uygun bir ad seç ya da boş bırak."); return; }
    setMesgul(true); setHata(null);
    try {
      await kabul(oturum === "davetin" ? null : sifre, k ? (k.tur === "sabit" ? k.yerel : yerelTemiz || null) : null);
    } catch (e) {
      setHata(e instanceof Error ? e.message : "İstek kabul edilemedi.");
      setMesgul(false);
    }
  };

  const satir = (etiket: string, deger: React.ReactNode) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <span style={{ fontSize: 13, color: OB.gri }}>{etiket}</span>
      <span style={{ fontSize: 16, fontWeight: 600, color: OB.yazi, wordBreak: "break-word" }}>{deger}</span>
    </div>
  );
  const girdi: React.CSSProperties = { height: 56, padding: "0 18px", borderRadius: 16, border: `1.5px solid ${OB.cizgi}`, fontSize: 17, outline: "none",
    width: "100%", boxSizing: "border-box", fontFamily: "inherit", color: OB.yazi, background: "#fff" };

  return (
    <OnboardingSayfasi etiket="Ekibe katıl" adimlar={[]} aktif={0} simge="briefcase" baslik="Ekibe katılma isteği"
      alt={`${bilgi.davetEden} seni ${site} paneline ${bilgi.rolAdi.toLocaleLowerCase("tr")} olarak eklemek istiyor.`}
      cikis={{ metin: "Vazgeç", tikla: () => { window.location.href = "/"; } }}
      birincil={{ metin: mesgul ? "Kabul ediliyor…" : oturum === "davetin" ? "İsteği kabul et" : "Giriş yap ve kabul et", tikla: () => { void gonder(); },
        mesgul, kapali: oturum === "bakiliyor" || !yerelHazir }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 520, margin: "0 auto", width: "100%" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 16, padding: 20, borderRadius: 20, background: OB.kul }}>
          {satir("Rol", bilgi.rolAdi)}
          {satir("Davet eden", bilgi.davetEden)}
          {bilgi.izinler.length ? (
            <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={{ fontSize: 13, color: OB.gri }}>İzinler</span>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {bilgi.izinler.map((z) => (
                  <span key={z} style={{ padding: "6px 12px", borderRadius: 999, background: "#fff", color: OB.koyu, fontSize: 13, fontWeight: 600 }}>{z}</span>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {oturum === "davetin" ? (
          <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "14px 18px", borderRadius: 16, background: "var(--kb-yumusak, #E2F6D5)", color: OB.koyu, fontSize: 15, fontWeight: 600 }}>
            <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6" /></svg>
            <span style={{ minWidth: 0, wordBreak: "break-word" }}>{bilgi.eposta} hesabıyla oturumun açık</span>
          </div>
        ) : oturum === "bakiliyor" ? null : (
          <>
            {oturum === "baska" ? (
              <span style={{ fontSize: 14, color: "#6B4500" }}>Tarayıcıda başka bir hesap açık; devam edince kapanır.</span>
            ) : null}
            <label style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 14, fontWeight: 600, color: OB.yazi }}>
              {bilgi.eposta} hesabının şifresi
              <input type="password" value={sifre} autoComplete="current-password" maxLength={200} className="kss-girdi"
                onChange={(e) => { setSifre(e.target.value); setHata(null); }}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void gonder(); } }}
                style={girdi} aria-invalid={!!hata} />
            </label>
            {sosyal.google || sosyal.apple ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <span style={{ fontSize: 13, color: OB.gri, textAlign: "center" }}>Şifren yoksa hesabına nasıl giriyorsan öyle devam et</span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 10 }}>
                  {(["google", "apple"] as const).filter((id) => sosyal[id]).map((id) => (
                    <button key={id} type="button" onClick={() => { void sosyalGir(id); }} disabled={!!sosyalBekliyor || mesgul}
                      style={{ height: 52, borderRadius: 999, border: `1.5px solid ${OB.cizgi}`, background: "#fff", color: OB.yazi, fontSize: 15, fontWeight: 600,
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer", fontFamily: "inherit" }}>
                      <span aria-hidden style={{ width: 20, height: 20, backgroundImage: `url(${id === "google" ? "/assets/logos/google.png" : "/assets/logos/apple.svg"})`,
                        backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center" }} />
                      {sosyalBekliyor === id ? "Bekleniyor…" : `${id === "google" ? "Google" : "Apple"} ile devam et`}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}

        {k ? (
          k.tur === "sabit" ? (
            <div style={{ padding: "14px 18px", borderRadius: 16, border: `1.5px solid ${OB.ayrac}`, display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontSize: 13, color: OB.gri }}>Kurumsal e-posta adresin</span>
              <span style={{ fontSize: 16, fontWeight: 600 }}>{k.yerel}@{k.alan_adi}</span>
            </div>
          ) : (
            <label style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 14, fontWeight: 600, color: OB.yazi }}>
              Kurumsal e-posta adresin (isteğe bağlı)
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input value={yerel} maxLength={40} autoComplete="off" spellCheck={false} className="kss-girdi" placeholder="ad.soyad"
                  onChange={(e) => { setYerel(e.target.value); setHata(null); }} style={{ ...girdi, flex: 1 }} aria-invalid={!!yerelHata} />
                <span style={{ fontSize: 15, color: OB.gri, flex: "none" }}>@{k.alan_adi}</span>
              </span>
              {yerelHata ? <span role="alert" style={{ fontSize: 13, color: OB.kirmizi, fontWeight: 500 }}>{yerelHata}</span>
                : yerelDurum && yerelDurum.y === yerelTemiz ? (
                  <span style={{ fontSize: 13, fontWeight: 500, color: yerelDurum.musait ? OB.koyu : OB.kirmizi }}>
                    {yerelDurum.musait ? "Adres uygun." : yerelDurum.neden || "Bu adres alınamaz."}
                  </span>
                ) : null}
            </label>
          )
        ) : null}

        {hata ? <span role="alert" style={{ fontSize: 14, color: OB.kirmizi }}>{hata}</span> : null}
      </div>
    </OnboardingSayfasi>
  );
}
