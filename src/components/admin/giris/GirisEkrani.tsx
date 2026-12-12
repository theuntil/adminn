"use client";
/**
 * 33 — PANEL GİRİŞİ (tipli; prototipin AdminLogin ekranının yerine)
 *
 *  • Bu cihazda daha önce girildiyse hesabın kartı görünür, yalnız şifre istenir. Form gerçek bir <form>: gizli kullanıcı
 *    adı alanı (autocomplete="username") ve current-password sayesinde iCloud Anahtar Zinciri, Chrome ya da 1Password
 *    kayıtlı şifreyi parmak izi / yüz tanımayla doldurur. Kayıtlı geçiş anahtarı varsa kartta ayrıca düğmesi çıkar.
 *  • İki adım: doğrulanmış etken → 6 haneli kod ya da yedek kod. Yönetici zorunlu yaptıysa ve kurulu değilse kurulum
 *    (ortak/IkiAdim, tam sayfa); vazgeçilirse oturum kapanır.
 *  • "Beni hatırla" kapalıysa kart saklanmaz ve oturum tarayıcı kapanınca biter.
 *  • Şifremi unuttum: kimlik servisinden 6 haneli kod + yeni şifre (bağlantı gönderilmez).
 */
import React from "react";
import Link from "next/link";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseBrowser } from "@/lib/supabase/client";
import { oturumOku } from "@/prototip/veri/oturum";
import { sifreGucu, EN_AZ_PUAN } from "@/lib/sifre-gucu";
import {
  EKIP_DISI, EPOSTA_RE, basHarfler, girisHatasi, hesapOku, hesapSil, hesapYaz, yedekKoduBicim, yedekKoduNormal,
  type HatirlananHesap,
} from "@/lib/giris";
import { IkiAdimSayfasi } from "@/components/admin/ortak/IkiAdim";

type Kip = "hesap" | "sifre" | "kod" | "kur" | "unuttum";

const R = { koyu: "#163300", acik: "#9FE870", kul: "#EDF0EA", yazi: "#0E0F0C", gri: "#454745", soluk: "#6A6C6A", ayrac: "#E8EAE5", cizgi: "#C9CCC5", kirmizi: "#CB272F" };

const BICEM = `
@font-face{font-family:'Wise';src:url('/uploads/wise.ttf') format('truetype');font-display:swap}
@keyframes lgRoot{from{opacity:0}to{opacity:1}}
@keyframes lgIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes lgPulse{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.55);opacity:0}}
@keyframes lgShake{0%,100%{transform:none}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
.lg-girdi:focus{border-color:#163300!important;box-shadow:0 0 0 1px #163300}
.lg-kutu:focus-within{border-color:#163300!important;box-shadow:0 0 0 1px #163300}
.lg-ana:hover:not(:disabled){background:#80E142!important}
.lg-ana:active:not(:disabled){transform:scale(.98)}
.lg-ikincil:hover:not(:disabled){background:#E2E7DD!important}
.lg-sosyal:hover:not(:disabled){background:#F6F7F4!important;border-color:#163300!important}
.lg-gizli{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}
@media(max-width:900px){.lg-root{grid-template-columns:minmax(0,1fr)!important}.lg-art{display:none!important}}
@media(max-width:560px){.lg-pad{padding:20px 20px 28px!important}.lg-h1{font-size:40px!important}}
`;

const h1: React.CSSProperties = { margin: 0, fontFamily: "Wise, Inter, sans-serif", fontSize: 48, lineHeight: 0.98, fontWeight: 400, textWrap: "balance" };
const etiketStil: React.CSSProperties = { fontSize: 14, fontWeight: 600 };
const girdi = (hata: boolean): React.CSSProperties => ({
  height: 56, padding: "0 16px", borderRadius: 12, border: `1px solid ${hata ? R.kirmizi : R.cizgi}`, fontSize: 16, outline: "none", minWidth: 0,
  width: "100%", boxSizing: "border-box", color: R.yazi, background: "#fff", fontFamily: "inherit",
});
const ana = (kapali: boolean): React.CSSProperties => ({
  height: 56, borderRadius: 999, border: "none", background: R.acik, color: R.koyu, fontSize: 17, fontWeight: 600, cursor: kapali ? "default" : "pointer",
  opacity: kapali ? 0.55 : 1, transition: "background .2s, opacity .2s", fontFamily: "inherit", width: "100%",
});
const ikincil: React.CSSProperties = {
  height: 56, borderRadius: 999, border: "none", background: R.kul, color: R.koyu, fontSize: 16, fontWeight: 600, cursor: "pointer",
  display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: "inherit", width: "100%",
};
const bagStil: React.CSSProperties = {
  height: 48, borderRadius: 999, border: "none", background: "transparent", color: R.koyu, fontSize: 15, fontWeight: 600, cursor: "pointer",
  textDecoration: "underline", textUnderlineOffset: 4, fontFamily: "inherit",
};

const PARMAK = "M12 10.5v3.5c0 2.4-.6 4.5-1.7 6.3M8.5 14v-3.5a3.5 3.5 0 0 1 7 0V13c0 2.8-.5 5.3-1.5 7.5M5.2 12.5v-2a6.8 6.8 0 0 1 10.6-5.6M18.8 10.5V13c0 2.2-.3 4.2-.8 6M5.5 16.5c.2-.8.3-1.6.3-2.5M7 20c.5-.9.9-1.9 1.2-3";

function Simge({ d, boy = 20, kalin = 1.7 }: { d: string; boy?: number; kalin?: number }) {
  return (
    <svg width={boy} height={boy} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={kalin} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
  );
}

function Uyari({ metin, salla }: { metin: string; salla?: boolean }) {
  return (
    <div role="alert" style={{ padding: "14px 16px", borderRadius: 16, background: "#FBE6E7", color: "#A11F26", fontSize: 14, lineHeight: 1.45, animation: salla ? "lgShake .35s ease" : undefined }}>
      {metin}
    </div>
  );
}

function SifreAlani({ deger, degis, hata, odak, adlandir = "current-password", etiket = "Şifre", sag }: {
  deger: string; degis: (v: string) => void; hata: boolean; odak?: boolean; adlandir?: "current-password" | "new-password"; etiket?: string; sag?: React.ReactNode;
}) {
  const [goster, setGoster] = React.useState(false);
  const id = React.useId();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <label htmlFor={id} style={etiketStil}>{etiket}</label>
        {sag}
      </div>
      <div className="lg-kutu" style={{ display: "flex", alignItems: "center", height: 56, borderRadius: 12, border: `1px solid ${hata ? R.kirmizi : R.cizgi}`, overflow: "hidden", background: "#fff" }}>
        <input id={id} name={adlandir === "current-password" ? "password" : "new-password"} type={goster ? "text" : "password"} autoComplete={adlandir}
          value={deger} onChange={(e) => degis(e.target.value)} autoFocus={odak} aria-invalid={hata || undefined}
          style={{ flex: 1, minWidth: 0, height: "100%", padding: "0 16px", border: "none", fontSize: 16, outline: "none", fontFamily: "inherit", background: "transparent" }} />
        <button type="button" onClick={() => setGoster((x) => !x)} aria-label={goster ? "Şifreyi gizle" : "Şifreyi göster"}
          style={{ height: "100%", padding: "0 16px", border: "none", background: "transparent", color: R.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
          {goster ? "Gizle" : "Göster"}
        </button>
      </div>
    </div>
  );
}

function HesapKarti({ h, degistir }: { h: HatirlananHesap; degistir: () => void }) {
  const [gorselHata, setGorselHata] = React.useState(false);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 24, background: "#F6F7F4" }}>
      {h.avatar && !gorselHata ? (
        <img src={h.avatar} alt="" width={52} height={52} onError={() => setGorselHata(true)} referrerPolicy="no-referrer"
          style={{ width: 52, height: 52, borderRadius: 999, objectFit: "cover", flex: "none" }} />
      ) : (
        <span aria-hidden style={{ width: 52, height: 52, borderRadius: 999, background: "#FFC091", color: R.koyu, display: "grid", placeItems: "center", fontSize: 17, fontWeight: 800, flex: "none" }}>
          {basHarfler(h.ad, h.eposta)}
        </span>
      )}
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 16, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{h.ad || h.eposta}</span>
        <span style={{ fontSize: 14, color: R.soluk, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{h.eposta}</span>
      </span>
      <button type="button" onClick={degistir}
        style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", background: "#fff", color: R.koyu, fontSize: 13, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap", flex: "none" }}>
        Değiştir
      </button>
    </div>
  );
}

const depo = (): Storage | null => { try { return typeof window !== "undefined" ? window.localStorage : null; } catch { return null; } };
const cfg = () => (typeof window !== "undefined" ? window.__KB_CONFIG : undefined) ?? { supabaseUrl: "", supabaseAnonKey: "" };

export default function GirisEkrani(props: { site?: unknown; onDone?: unknown; alanAdi?: unknown }) {
  const site = typeof props.site === "string" ? props.site : "";
  const onDone = typeof props.onDone === "function" ? (props.onDone as (r: Record<string, unknown>) => void) : null;
  const sbRef = React.useRef<SupabaseClient | null>(null);
  const sb = (): SupabaseClient | null => {
    if (!sbRef.current) { try { sbRef.current = supabaseBrowser() as unknown as SupabaseClient; } catch { sbRef.current = null; } }
    return sbRef.current;
  };

  const [hesap, setHesap] = React.useState<HatirlananHesap | null>(null);
  const [kip, setKip] = React.useState<Kip>("sifre");
  const [eposta, setEposta] = React.useState("");
  const [sifre, setSifre] = React.useState("");
  const [hatirla, setHatirla] = React.useState(true);
  const [hata, setHata] = React.useState("");
  const [alanHata, setAlanHata] = React.useState<{ eposta?: boolean; sifre?: boolean }>({});
  const [mesgul, setMesgul] = React.useState(false);
  const [pk, setPk] = React.useState<"bos" | "bekliyor" | "tamam">("bos");
  const [deneme, setDeneme] = React.useState(0);
  const [kilit, setKilit] = React.useState(0);
  const [simdi, setSimdi] = React.useState(() => Date.now());
  const [sinir, setSinir] = React.useState(5);
  const [sosyal, setSosyal] = React.useState<{ google: boolean; apple: boolean }>({ google: false, apple: false });
  const [sosyalBekliyor, setSosyalBekliyor] = React.useState<string | null>(null);
  const [kurulumVar, setKurulumVar] = React.useState(false);
  const [bitiyor, setBitiyor] = React.useState(false);
  /* ikinci adım */
  const [kod, setKod] = React.useState("");
  const [yedek, setYedek] = React.useState(false);
  const [kodHata, setKodHata] = React.useState("");
  /* şifremi unuttum */
  const [fg, setFg] = React.useState<{ adim: "eposta" | "kod" | "tamam"; kod: string; yeni: string; yeni2: string; hata: string; tekrar: number }>(
    { adim: "eposta", kod: "", yeni: "", yeni2: "", hata: "", tekrar: 0 });
  const gelen = React.useRef<string>("password");

  const kilitKalan = Math.max(0, Math.ceil((kilit - simdi) / 1000));
  const tekrarKalan = Math.max(0, Math.ceil((fg.tekrar - simdi) / 1000));
  React.useEffect(() => {
    if (kilitKalan <= 0 && tekrarKalan <= 0) return;
    const t = window.setInterval(() => setSimdi(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [kilitKalan, tekrarKalan]);

  const bitir = React.useCallback((nasil: string) => {
    setBitiyor(true);
    window.setTimeout(() => onDone?.({ email: eposta, how: nasil, remember: hatirla }), 200);
  }, [onDone, eposta, hatirla]);

  /* Şifre / geçiş anahtarı / OAuth / kod sonrası: ikinci adım mı, kurulum mu, ekipte mi */
  const girisSonrasi = React.useCallback(async (nasil: string) => {
    const c = sb();
    if (!c) return;
    gelen.current = nasil;
    const { data: aal } = await c.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
      setMesgul(false); setPk("bos"); setSosyalBekliyor(null); setKod(""); setKodHata(""); setYedek(false); setKip("kod");
      return;
    }
    const o = await oturumOku(c, cfg().cdnBase || "");
    if (o.tur === "iki_adim_kur") { setMesgul(false); setPk("bos"); setSosyalBekliyor(null); setEposta(o.eposta || eposta); setKip("kur"); return; }
    if (o.tur === "ikinci_adim") { setMesgul(false); setPk("bos"); setSosyalBekliyor(null); setKod(""); setKip("kod"); return; }
    if (o.tur === "surum") { setMesgul(false); onDone?.({}); return; }
    if (o.tur !== "acik") {
      await c.auth.signOut().catch(() => undefined);
      setMesgul(false); setPk("bos"); setSosyalBekliyor(null); setSifre("");
      setKip(hesap ? "hesap" : "sifre");
      setHata(o.tur === "yetkisiz" ? EKIP_DISI : "Oturum açılamadı. Yeniden dene.");
      return;
    }
    const d = depo();
    const onceki = hesapOku(d);
    if (hatirla) {
      hesapYaz(d, {
        ad: o.ben.ad, eposta: o.ben.eposta, avatar: o.ben.avatar && /^https:\/\//i.test(o.ben.avatar) ? o.ben.avatar : null,
        pk: nasil.startsWith("passkey") || (!!onceki && onceki.eposta === o.ben.eposta.toLowerCase() && onceki.pk),
      });
    } else {
      hesapSil(d);
    }
    try {
      if (hatirla) d?.removeItem("kb_oturum_gecici"); else d?.setItem("kb_oturum_gecici", "1");
      window.sessionStorage.setItem("kb_oturum_canli", "1");
    } catch { /* gizli kip */ }
    bitir(nasil);
  }, [bitir, eposta, hatirla, hesap, onDone]);

  /* açılış: hatırlanan hesap, sağlayıcılar, ilk kurulum, yarım kalmış oturum (ikinci adım ya da zorunlu kurulum) */
  React.useEffect(() => {
    let iptal = false;
    const h = hesapOku(depo());
    setHesap(h);
    if (h) { setKip("hesap"); setEposta(h.eposta); }
    const c = sb();
    if (!c) { setHata("Supabase bağlantısı yok: kurulum tamamlanmamış."); return; }
    void (async () => {
      try { const { data } = await c.rpc("kurulum_bekliyor"); if (!iptal) setKurulumVar(!!(data as { bekliyor?: boolean } | null)?.bekliyor); } catch { /* yok */ }
      try {
        const { data } = await c.from("public_site_settings").select("giris_deneme_siniri").maybeSingle();
        const n = Number((data as { giris_deneme_siniri?: unknown } | null)?.giris_deneme_siniri);
        if (!iptal && n >= 3 && n <= 10) setSinir(n);
      } catch { /* yok */ }
      try {
        const k = cfg();
        const r = await fetch(`${String(k.supabaseUrl || "").replace(/\/+$/, "")}/auth/v1/settings`, { headers: { apikey: k.supabaseAnonKey || "" } });
        const j = (await r.json()) as { external?: Record<string, boolean> };
        if (!iptal) setSosyal({ google: !!j.external?.google, apple: !!j.external?.apple });
      } catch { /* yok */ }
      try {
        const q = new URLSearchParams(window.location.search);
        const gh = q.get("giris_hata");
        if (gh) {
          if (!iptal) { setKip("sifre"); setHata(gh === "ekip" ? EKIP_DISI : "Giriş tamamlanamadı. Yeniden dene."); }
          window.history.replaceState(null, "", window.location.pathname);
        }
      } catch { /* yok */ }
      try {
        const o = await oturumOku(c, cfg().cdnBase || "");
        if (iptal) return;
        if (o.tur === "ikinci_adim") { setEposta(o.eposta || h?.eposta || ""); setKip("kod"); }
        else if (o.tur === "iki_adim_kur") { setEposta(o.eposta || h?.eposta || ""); setKip("kur"); }
        else if (o.tur === "yetkisiz") { await c.auth.signOut().catch(() => undefined); setHata(EKIP_DISI); }
      } catch { /* oturum yok */ }
    })();
    return () => { iptal = true; };
  }, []);

  const kilitli = kilitKalan > 0;
  const sifreGonder = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (kilitli || mesgul) return;
    const ep = eposta.trim().toLowerCase();
    const fe = { eposta: !EPOSTA_RE.test(ep), sifre: !sifre };
    if (fe.eposta || fe.sifre) { setAlanHata(fe); setHata(""); return; }
    const c = sb();
    if (!c) return;
    setMesgul(true); setHata(""); setAlanHata({});
    try {
      const { error } = await c.auth.signInWithPassword({ email: ep, password: sifre });
      if (error) {
        const n = deneme + 1;
        const h = girisHatasi(String(error.message || ""), n, sinir);
        setMesgul(false); setSifre("");
        if (h.tur === "kilit_sunucu") { setDeneme(0); setKilit(Date.now() + 15 * 60_000); return; }
        if (h.tur === "ag") { setHata("Sunucuya ulaşılamadı. Bağlantını denetleyip yeniden dene."); return; }
        if (h.tur === "kilit_yerel") { setDeneme(0); setKilit(Date.now() + 30_000); return; }
        setDeneme(n);
        setHata(`E-posta ya da şifre hatalı. ${h.kalan} deneme hakkın kaldı.`);
        return;
      }
      setDeneme(0);
      await girisSonrasi("password");
    } catch {
      setMesgul(false); setHata("Giriş tamamlanamadı. Yeniden dene.");
    }
  };

  const passkeyIleGir = async () => {
    if (pk !== "bos" || mesgul) return;
    const c = sb();
    if (!c) return;
    setPk("bekliyor"); setHata("");
    try {
      const { error } = await c.auth.signInWithPasskey();
      if (error) {
        const kodu = String((error as { code?: string }).code ?? ""), m = `${String(error.message ?? "")} ${String((error as { name?: string }).name ?? "")}`;
        setPk("bos");
        setHata(kodu === "passkey_disabled" ? "Geçiş anahtarıyla giriş bu sunucuda açık değil. Şifrenle gir."
          : /NotAllowed|abort|cancel|timed out|zaman/i.test(m) ? "Doğrulama iptal edildi ya da süresi doldu. Yeniden dene."
            : /not found|no credential|unknown/i.test(m) ? "Bu cihazda kayıtlı geçiş anahtarı yok. Şifrenle gir."
              : "Geçiş anahtarıyla girilemedi. Şifrenle dene.");
        return;
      }
      setPk("tamam");
      await girisSonrasi("passkey");
    } catch {
      setPk("bos"); setHata("Bu tarayıcı geçiş anahtarını desteklemiyor ya da işlem iptal edildi.");
    }
  };

  const sosyalIleGir = async (id: "google" | "apple") => {
    if (sosyalBekliyor || mesgul || kilitli) return;
    const c = sb();
    if (!c) return;
    setSosyalBekliyor(id); setHata("");
    const { error } = await c.auth.signInWithOAuth({
      provider: id, options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(window.location.pathname)}` },
    });
    if (error) { setSosyalBekliyor(null); setHata(`${id === "google" ? "Google" : "Apple"} ile giriş başlatılamadı. Yeniden dene.`); }
  };

  const kodGonder = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (mesgul) return;
    const c = sb();
    if (!c) return;
    if (yedek) {
      const y = yedekKoduNormal(kod);
      if (!y) { setKodHata("Yedek kod 10 karakterdir (ABCDE-FGHIJ)."); return; }
      setMesgul(true); setKodHata("");
      try {
        const { data, error } = await c.rpc("mfa_yedek_kullan", { p_kod: y });
        if (error) { setMesgul(false); setKodHata(/Çok fazla/i.test(error.message || "") ? error.message : "Yedek kod denetlenemedi. Biraz sonra yeniden dene."); return; }
        const s = data as { ok?: boolean; ileti?: string } | null;
        if (!s?.ok) { setMesgul(false); setKod(""); setKodHata(s?.ileti || "Kod hatalı ya da kullanılmış."); return; }
        /* iki adım kapandı; zorunluysa girisSonrasi kurulumu açar */
        await c.auth.refreshSession().catch(() => undefined);
        await girisSonrasi(`${gelen.current}+yedek`);
      } catch {
        setMesgul(false); setKodHata("Doğrulama tamamlanamadı. Yeniden dene.");
      }
      return;
    }
    if (!/^\d{6}$/.test(kod)) { setKodHata("6 haneli kodu eksiksiz yaz."); return; }
    setMesgul(true); setKodHata("");
    try {
      const { data: et, error: le } = await c.auth.mfa.listFactors();
      const f = et?.totp?.[0];
      if (le || !f) { setMesgul(false); setKodHata("Doğrulama uygulaması bulunamadı. Yedek kod kullan ya da yöneticinden sıfırlamasını iste."); return; }
      const { error } = await c.auth.mfa.challengeAndVerify({ factorId: f.id, code: kod });
      if (error) { setMesgul(false); setKod(""); setKodHata("Kod hatalı ya da süresi dolmuş. Uygulamadaki yeni kodu yaz."); return; }
      await girisSonrasi(`${gelen.current}+2fa`);
    } catch {
      setMesgul(false); setKodHata("Doğrulama tamamlanamadı. Yeniden dene.");
    }
  };

  /* ikinci adımdan ya da kurulumdan geri: yarım oturum kapanır */
  const oturumuKapatGeri = async () => {
    await sb()?.auth.signOut().catch(() => undefined);
    setMesgul(false); setKod(""); setKodHata(""); setYedek(false); setSifre("");
    setKip(hesap ? "hesap" : "sifre");
  };

  const sifirlamaKoduGonder = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const ep = eposta.trim().toLowerCase();
    if (!EPOSTA_RE.test(ep)) { setAlanHata({ eposta: true }); return; }
    if (mesgul) return;
    setMesgul(true); setHata(""); setAlanHata({});
    try {
      const r = await fetch("/api/giris/sifre", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ adim: "kod", eposta: ep }) });
      if (!r.ok) { const j = (await r.json().catch(() => ({}))) as { error?: string }; setHata(j.error || "Kod gönderilemedi; biraz sonra yeniden dene."); return; }
      setFg({ adim: "kod", kod: "", yeni: "", yeni2: "", hata: "", tekrar: Date.now() + 30_000 });
    } catch {
      setHata("Bağlantı kurulamadı; internetini denetleyip yeniden dene.");
    } finally {
      setMesgul(false);
    }
  };

  const sifreyiDegistir = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (mesgul) return;
    if (!/^\d{6}$/.test(fg.kod)) return setFg((x) => ({ ...x, hata: "Kod 6 haneli olmalı." }));
    if (fg.yeni.length < 10 || sifreGucu(fg.yeni, [eposta]).puan < EN_AZ_PUAN) return setFg((x) => ({ ...x, hata: "Şifre en az 10 karakter ve yeterince güçlü olmalı." }));
    if (fg.yeni !== fg.yeni2) return setFg((x) => ({ ...x, hata: "Şifreler aynı değil." }));
    setMesgul(true); setFg((x) => ({ ...x, hata: "" }));
    try {
      const r = await fetch("/api/giris/sifre", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ adim: "onay", eposta: eposta.trim().toLowerCase(), kod: fg.kod, sifre: fg.yeni }),
      });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!r.ok || !j.ok) { setFg((x) => ({ ...x, hata: j.error || "Şifre değiştirilemedi." })); return; }
      setFg((x) => ({ ...x, adim: "tamam", kod: "", yeni: "", yeni2: "" }));
    } catch {
      setFg((x) => ({ ...x, hata: "Bağlantı kurulamadı; yeniden dene." }));
    } finally {
      setMesgul(false);
    }
  };

  const git = (k: Kip) => { setHata(""); setAlanHata({}); setKodHata(""); setPk("bos"); setMesgul(false); setKip(k); };
  const baskaHesap = () => { setEposta(""); setSifre(""); git("sifre"); };

  if (kip === "kur") {
    return (
      <IkiAdimSayfasi sb={sb()} site={site} basHarf={(site.slice(0, 1) || "K").toLocaleUpperCase("tr-TR")} eposta={eposta}
        etiket="İki adımlı doğrulama" cikis={{ metin: "Çıkış yap", tikla: () => { void oturumuKapatGeri(); } }}
        bitti={() => { void girisSonrasi(`${gelen.current}+2fa-kurulum`); }} />
    );
  }

  const fgGuc = sifreGucu(fg.yeni, [eposta]);
  const kartAcik = kip === "hesap" && !!hesap;

  return (
    <div className="lg-root" style={{ position: "fixed", inset: 0, zIndex: 200, background: "#fff", animation: "lgRoot .22s ease both", display: "grid",
      gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", fontFamily: "Inter, system-ui, sans-serif", color: R.yazi, opacity: bitiyor ? 0 : 1, transition: "opacity .18s ease-out" }}>
      <style>{BICEM}</style>
      <div className="lg-pad" style={{ display: "flex", flexDirection: "column", padding: "28px 40px 32px", minWidth: 0, minHeight: 0, overflowY: "auto" }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 0" }}>
          <div key={kip + (kip === "unuttum" ? fg.adim : "")} style={{ width: "100%", maxWidth: 420, display: "flex", flexDirection: "column", gap: 28, animation: "lgIn .4s cubic-bezier(.22,1,.36,1) both" }}>
            {kurulumVar && (kip === "sifre" || kip === "hesap") ? (
              <Link href="/ilk-kurulum" style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: 20, background: "#E2F6D5", color: R.koyu, textDecoration: "none" }}>
                <span style={{ width: 44, height: 44, flex: "none", borderRadius: 999, background: R.acik, display: "grid", placeItems: "center", fontWeight: 800, fontSize: 18 }}>1</span>
                <span style={{ flex: 1, minWidth: 0, fontSize: 16, fontWeight: 700 }}>İlk kurulum</span>
                <span aria-hidden style={{ fontSize: 20, fontWeight: 700 }}>→</span>
              </Link>
            ) : null}

            {kartAcik && hesap ? (
              <form method="post" action="#" onSubmit={(e) => { void sifreGonder(e); }} style={{ display: "flex", flexDirection: "column", gap: 24 }} noValidate>
                <h1 className="lg-h1" style={h1}>Tekrar hoş geldin</h1>
                <HesapKarti h={hesap} degistir={baskaHesap} />
                {/* parola yöneticisi bu hesabın kayıtlı şifresini bulsun: kullanıcı adı formda (görünmez) */}
                <input className="lg-gizli" type="text" name="username" autoComplete="username" value={eposta} readOnly tabIndex={-1} aria-hidden />
                {kilitli || hata ? <Uyari salla metin={kilitli ? `Çok fazla hatalı deneme. ${kilitKalan} saniye sonra yeniden dene ya da şifreni sıfırla.` : hata} /> : null}
                <SifreAlani deger={sifre} degis={(v) => { setSifre(v); setAlanHata({}); }} hata={!!alanHata.sifre} odak
                  sag={<button type="button" onClick={() => { setFg({ adim: "eposta", kod: "", yeni: "", yeni2: "", hata: "", tekrar: 0 }); git("unuttum"); }} style={{ ...bagStil, height: "auto" }}>Şifremi unuttum</button>} />
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <button type="submit" className="lg-ana" disabled={kilitli || mesgul} style={ana(kilitli || mesgul)}>
                    {kilitli ? `${kilitKalan} sn bekle` : mesgul ? "Kontrol ediliyor…" : "Giriş yap"}
                  </button>
                  {hesap.pk ? (
                    <button type="button" className="lg-ikincil" onClick={() => { void passkeyIleGir(); }} disabled={pk !== "bos"} style={{ ...ikincil, opacity: pk !== "bos" ? 0.6 : 1 }}>
                      <Simge d={PARMAK} />{pk === "bekliyor" ? "Cihazın bekleniyor…" : pk === "tamam" ? "Açılıyor…" : "Parmak izi ya da yüzle gir"}
                    </button>
                  ) : null}
                </div>
              </form>
            ) : null}

            {kip === "sifre" || (kip === "hesap" && !hesap) ? (
              <form method="post" action="#" onSubmit={(e) => { void sifreGonder(e); }} style={{ display: "flex", flexDirection: "column", gap: 24 }} noValidate>
                <h1 className="lg-h1" style={h1}>Giriş yap</h1>
                {kilitli || hata ? <Uyari salla metin={kilitli ? `Çok fazla hatalı deneme. ${kilitKalan} saniye sonra yeniden dene ya da şifreni sıfırla.` : hata} /> : null}
                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <label htmlFor="lg-eposta" style={etiketStil}>E-posta</label>
                    <input id="lg-eposta" className="lg-girdi" type="email" name="username" autoComplete="username" inputMode="email" autoCapitalize="none" spellCheck={false}
                      value={eposta} onChange={(e) => { setEposta(e.target.value); setAlanHata((x) => ({ ...x, eposta: false })); }} autoFocus={!eposta}
                      placeholder="ad@alanadi.com" aria-invalid={alanHata.eposta || undefined} style={girdi(!!alanHata.eposta)} />
                    {alanHata.eposta ? <span style={{ fontSize: 13, color: R.kirmizi }}>Geçerli bir e-posta adresi yaz.</span> : null}
                  </div>
                  <SifreAlani deger={sifre} degis={(v) => { setSifre(v); setAlanHata((x) => ({ ...x, sifre: false })); }} hata={!!alanHata.sifre} odak={!!eposta}
                    sag={<button type="button" onClick={() => { setFg({ adim: "eposta", kod: "", yeni: "", yeni2: "", hata: "", tekrar: 0 }); git("unuttum"); }} style={{ ...bagStil, height: "auto" }}>Şifremi unuttum</button>} />
                  {alanHata.sifre ? <span style={{ fontSize: 13, color: R.kirmizi, marginTop: -10 }}>Şifreni yaz.</span> : null}
                  <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer", fontSize: 15 }}>
                    <input type="checkbox" checked={hatirla} onChange={(e) => setHatirla(e.target.checked)} style={{ width: 22, height: 22, accentColor: R.koyu, margin: 0 }} />
                    Bu cihazda beni hatırla
                  </label>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <button type="submit" className="lg-ana" disabled={kilitli || mesgul} style={ana(kilitli || mesgul)}>
                    {kilitli ? `${kilitKalan} sn bekle` : mesgul ? "Kontrol ediliyor…" : "Giriş yap"}
                  </button>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, color: R.soluk, fontSize: 13 }}>
                    <span style={{ flex: 1, height: 1, background: R.ayrac }} />ya da<span style={{ flex: 1, height: 1, background: R.ayrac }} />
                  </div>
                  {(["google", "apple"] as const).filter((id) => sosyal[id]).map((id) => (
                    <button key={id} type="button" className="lg-sosyal" onClick={() => { void sosyalIleGir(id); }} disabled={!!sosyalBekliyor}
                      style={{ height: 56, borderRadius: 999, border: `1px solid ${R.cizgi}`, background: "#fff", color: R.yazi, fontSize: 16, fontWeight: 600, cursor: "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 10, opacity: sosyalBekliyor && sosyalBekliyor !== id ? 0.45 : 1, fontFamily: "inherit" }}>
                      <span aria-hidden style={{ width: 22, height: 22, backgroundImage: `url(${id === "google" ? "/assets/logos/google.png" : "/assets/logos/apple.svg"})`, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center" }} />
                      {sosyalBekliyor === id ? `${id === "google" ? "Google" : "Apple"} hesabın bekleniyor…` : `${id === "google" ? "Google" : "Apple"} ile devam et`}
                    </button>
                  ))}
                  <button type="button" className="lg-ikincil" onClick={() => { void passkeyIleGir(); }} disabled={pk !== "bos"} style={{ ...ikincil, opacity: pk !== "bos" ? 0.6 : 1 }}>
                    <Simge d={PARMAK} />{pk === "bekliyor" ? "Cihazın bekleniyor…" : pk === "tamam" ? "Açılıyor…" : "Geçiş anahtarıyla gir"}
                  </button>
                  {hesap ? <button type="button" onClick={() => { setEposta(hesap.eposta); setSifre(""); git("hesap"); }} style={bagStil}>{hesap.ad || hesap.eposta} olarak gir</button> : null}
                </div>
              </form>
            ) : null}

            {kip === "kod" ? (
              <form method="post" action="#" onSubmit={(e) => { void kodGonder(e); }} style={{ display: "flex", flexDirection: "column", gap: 24 }} noValidate>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <span aria-hidden style={{ width: 64, height: 64, borderRadius: 999, background: "#E2F6D5", color: R.koyu, display: "grid", placeItems: "center" }}>
                    <Simge d="M8 3h8v18H8zM11 18h2" boy={28} kalin={1.8} />
                  </span>
                  <h1 className="lg-h1" style={h1}>{yedek ? "Yedek kod" : "Doğrulama kodu"}</h1>
                  <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5, color: R.gri }}>{yedek ? "Kaydettiğin yedek kodlardan birini yaz." : "Doğrulama uygulamandaki 6 haneli kodu yaz."}</p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <input className="lg-girdi" value={kod} autoFocus aria-label={yedek ? "Yedek kod" : "6 haneli kod"} autoComplete="one-time-code"
                    inputMode={yedek ? "text" : "numeric"} maxLength={yedek ? 11 : 6} placeholder={yedek ? "ABCDE-FGHIJ" : "••••••"} autoCapitalize="characters" spellCheck={false}
                    onChange={(e) => { setKod(yedek ? yedekKoduBicim(e.target.value) : e.target.value.replace(/\D/g, "").slice(0, 6)); setKodHata(""); }}
                    style={{ ...girdi(!!kodHata), height: 64, fontSize: yedek ? 22 : 28, fontWeight: 700, textAlign: "center", letterSpacing: yedek ? ".12em" : ".5em", fontFamily: "ui-monospace,SFMono-Regular,Menlo,monospace" }} />
                  {kodHata ? <span role="alert" style={{ fontSize: 13, color: R.kirmizi }}>{kodHata}</span> : null}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <button type="submit" className="lg-ana" disabled={mesgul} style={ana(mesgul)}>{mesgul ? "Doğrulanıyor…" : "Doğrula ve gir"}</button>
                  <button type="button" onClick={() => { setYedek((x) => !x); setKod(""); setKodHata(""); }} style={bagStil}>{yedek ? "Uygulamadaki kodu kullan" : "Yedek kod kullan"}</button>
                  <button type="button" onClick={() => { void oturumuKapatGeri(); }} style={{ ...bagStil, color: R.gri, textDecoration: "none", height: 44, fontSize: 14 }}>Geri dön</button>
                </div>
              </form>
            ) : null}

            {kip === "unuttum" && fg.adim === "eposta" ? (
              <form method="post" action="#" onSubmit={(e) => { void sifirlamaKoduGonder(e); }} style={{ display: "flex", flexDirection: "column", gap: 24 }} noValidate>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <h1 className="lg-h1" style={h1}>Şifreni sıfırla</h1>
                  <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5, color: R.gri }}>E-postana 6 haneli kod göndereceğiz.</p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <label htmlFor="lg-fg-eposta" style={etiketStil}>E-posta</label>
                  <input id="lg-fg-eposta" className="lg-girdi" type="email" name="username" autoComplete="username" inputMode="email" autoCapitalize="none" spellCheck={false} autoFocus
                    value={eposta} onChange={(e) => { setEposta(e.target.value); setAlanHata({}); }} placeholder="ad@alanadi.com" style={girdi(!!alanHata.eposta)} />
                  {alanHata.eposta ? <span style={{ fontSize: 13, color: R.kirmizi }}>Geçerli bir e-posta adresi yaz.</span> : null}
                </div>
                {hata ? <Uyari metin={hata} /> : null}
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <button type="submit" className="lg-ana" disabled={mesgul} style={ana(mesgul)}>{mesgul ? "Gönderiliyor…" : "Kod gönder"}</button>
                  <button type="button" onClick={() => git(hesap ? "hesap" : "sifre")} style={{ ...bagStil, textDecoration: "none" }}>Girişe dön</button>
                </div>
              </form>
            ) : null}

            {kip === "unuttum" && fg.adim !== "eposta" ? (
              <form method="post" action="#" onSubmit={(e) => { if (fg.adim === "tamam") { e.preventDefault(); setSifre(""); git(hesap ? "hesap" : "sifre"); } else void sifreyiDegistir(e); }}
                style={{ display: "flex", flexDirection: "column", gap: 24 }} noValidate>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 16 }}>
                  <span aria-hidden style={{ width: 96, height: 96, borderRadius: 999, background: "#E2F6D5", color: R.koyu, display: "grid", placeItems: "center" }}>
                    <Simge d={fg.adim === "tamam" ? "M5 12.5l4.5 4.5L19 7" : "M3 6h18v12H3zM3 7l9 6 9-6"} boy={40} kalin={1.8} />
                  </span>
                  <h1 className="lg-h1" style={{ ...h1, fontSize: 44 }}>{fg.adim === "tamam" ? "Şifren değişti" : "E-postanı kontrol et"}</h1>
                  <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5, color: R.gri, overflowWrap: "anywhere" }}>
                    {fg.adim === "tamam" ? "Yeni şifrenle giriş yap." : `${eposta.trim()} adresine gelen kodu ve yeni şifreni yaz.`}
                  </p>
                </div>
                {fg.adim === "kod" ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <input className="lg-gizli" type="text" name="username" autoComplete="username" value={eposta} readOnly tabIndex={-1} aria-hidden />
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <label htmlFor="lg-fg-kod" style={etiketStil}>Kod</label>
                      <input id="lg-fg-kod" className="lg-girdi" value={fg.kod} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" autoFocus
                        onChange={(e) => setFg((x) => ({ ...x, kod: e.target.value.replace(/\D/g, "").slice(0, 6), hata: "" }))} style={girdi(false)} />
                    </div>
                    <SifreAlani etiket="Yeni şifre" adlandir="new-password" deger={fg.yeni} degis={(v) => setFg((x) => ({ ...x, yeni: v, hata: "" }))} hata={false} />
                    <span style={{ fontSize: 13, color: R.gri, marginTop: -6 }}>{fg.yeni ? fgGuc.etiket + (fgGuc.ipucu ? ` · ${fgGuc.ipucu}` : "") : "En az 10 karakter"}</span>
                    <SifreAlani etiket="Yeni şifre tekrar" adlandir="new-password" deger={fg.yeni2} degis={(v) => setFg((x) => ({ ...x, yeni2: v, hata: "" }))}
                      hata={!!fg.yeni2 && fg.yeni !== fg.yeni2} />
                    {fg.hata ? <span role="alert" style={{ fontSize: 14, color: R.kirmizi }}>{fg.hata}</span> : null}
                  </div>
                ) : null}
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <button type="submit" className="lg-ana" disabled={mesgul} style={ana(mesgul)}>
                    {fg.adim === "tamam" ? "Girişe dön" : mesgul ? "Değiştiriliyor…" : "Şifreyi değiştir"}
                  </button>
                  {fg.adim === "kod" ? (
                    <>
                      <button type="button" disabled={tekrarKalan > 0 || mesgul} onClick={() => { void sifirlamaKoduGonder(); }}
                        style={{ ...bagStil, opacity: tekrarKalan > 0 ? 0.5 : 1, cursor: tekrarKalan > 0 ? "default" : "pointer" }}>
                        {tekrarKalan > 0 ? `Yeniden gönder · ${tekrarKalan} sn` : "Yeniden gönder"}
                      </button>
                      {hata ? <Uyari metin={hata} /> : null}
                      <button type="button" onClick={() => git(hesap ? "hesap" : "sifre")} style={{ ...bagStil, color: R.gri, textDecoration: "none", height: 44, fontSize: 14 }}>Girişe dön</button>
                    </>
                  ) : null}
                </div>
              </form>
            ) : null}
          </div>
        </div>
      </div>
      <div className="lg-art" style={{ position: "relative", margin: 16, borderRadius: 36, background: R.koyu, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 44, minWidth: 0 }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "url(/assets/bg/t2.jpg)", backgroundSize: "cover", backgroundPosition: "center", opacity: 0.5 }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(22,51,0,.1) 0%,rgba(22,51,0,.92) 78%)" }} />
        <span style={{ position: "relative", fontFamily: "Wise, Inter, sans-serif", fontSize: 64, lineHeight: 0.92, color: R.acik, textWrap: "balance" }}>Haber odan tek ekranda.</span>
      </div>
    </div>
  );
}
