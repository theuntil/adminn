"use client";
/**
 * İLK KURULUM (/ilk-kurulum) — kurucu hesabı, prototipin giriş ekranı diliyle.
 *
 * Yalnız veritabanında hiç yönetici yokken açılır (sayfa sunucuda kurulum_bekliyor'a bakar;
 * asıl karar /api/ilk-kurulum'da ve veritabanında kilit altında). Kanıt: kurulum.sql'in
 * sonunda bir kez gösterilen 24 haneli kod. Kod hiçbir yerde saklanmaz, günlüğe yazılmaz.
 *   • Yeni hesap: ad, soyad, e-posta, şifre (en az 10, "orta" güç; panel kuralı)
 *   • Hesabım var: sitede açılmış hesabın e-postası ve şifresi
 * Bitince panel açılır; kurulum sihirbazı kendiliğinden başlar.
 */
import React from "react";
import Link from "next/link";
import { kurulumKoduBicimle, kurulumKoduTamMi } from "@/lib/kurulum-kodu";
import { sifreGucu, EN_AZ_PUAN } from "@/lib/sifre-gucu";

const YENI_KOD_SQL = "select * from public.kurulum_kodu_uret();";
const GIRDI: React.CSSProperties = {
  height: 56, padding: "0 16px", borderRadius: 12, border: "1px solid #E8EAE5", fontSize: 16, outline: "none", minWidth: 0, width: "100%",
  fontFamily: "inherit", background: "#fff", color: "#0E0F0C",
};

function Alan({ etiket, ipucu, children }: { etiket: string; ipucu?: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{etiket}</span>
      {children}
      {ipucu && <span style={{ fontSize: 13, color: "#454745" }}>{ipucu}</span>}
    </label>
  );
}

export default function IlkKurulum({ durum, site }: { durum: "bekliyor" | "kod_yok" | "bitti" | "hata"; site: string }) {
  const [kod, setKod] = React.useState("");
  const [hesapVar, setHesapVar] = React.useState(false);
  const [ad, setAd] = React.useState("");
  const [soyad, setSoyad] = React.useState("");
  const [eposta, setEposta] = React.useState("");
  const [sifre, setSifre] = React.useState("");
  const [sifre2, setSifre2] = React.useState("");
  const [mesgul, setMesgul] = React.useState(false);
  const [hata, setHata] = React.useState<string | null>(null);
  const [bitti, setBitti] = React.useState(false);
  const [kopya, setKopya] = React.useState(false);
  const guc = sifreGucu(sifre, [eposta, ad, soyad]);

  async function gonder(e: React.FormEvent) {
    e.preventDefault();
    setHata(null);
    if (!kurulumKoduTamMi(kod)) return setHata("Kurulum kodu 24 haneli olmalı (ör. 0E90-B7BD-…).");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta.trim())) return setHata("Geçerli bir e-posta yaz.");
    if (!hesapVar) {
      if (!ad.trim() || !soyad.trim()) return setHata("Ad ve soyad gerekli.");
      if (sifre.length < 10 || guc.puan < EN_AZ_PUAN) return setHata("Şifre en az 10 karakter ve yeterince güçlü olmalı.");
      if (sifre !== sifre2) return setHata("Şifreler aynı değil.");
    } else if (!sifre) return setHata("Şifreni yaz.");
    setMesgul(true);
    try {
      const r = await fetch("/api/ilk-kurulum", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ kod, ad, soyad, eposta: eposta.trim(), sifre, hesap_var: hesapVar }),
      });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!r.ok || !j.ok) { setHata(j.error ?? "Kurucu hesabı açılamadı."); return; }
      setBitti(true);
      window.setTimeout(() => { window.location.href = "/"; }, 1400);
    } catch {
      setHata("Sunucuya ulaşılamadı. Bağlantını denetleyip yeniden dene.");
    } finally {
      setMesgul(false);
    }
  }

  let icerik: React.ReactNode;
  if (bitti) {
    icerik = (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 16 }}>
        <span style={{ width: 96, height: 96, borderRadius: 999, background: "var(--kb-yumusak, #E2F6D5)", color: "var(--kb-ana, #163300)", display: "grid", placeItems: "center", fontSize: 40, fontWeight: 800 }}>✓</span>
        <h1 style={BASLIK}>Kurucu hesabın hazır</h1>
        <p style={METIN}>Panel açılıyor; kurulum sihirbazı seni karşılayacak. Hemen ardından Profil › Güvenlik’ten iki adımlı doğrulamayı aç ve 8 yedek kodu sakla.</p>
        <Link href="/" style={DUGME}>Panele geç</Link>
      </div>
    );
  } else if (durum === "bitti") {
    icerik = (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h1 style={BASLIK}>Kurulum tamamlanmış</h1>
        <p style={METIN}>Bu panelde bir yönetici var; ilk kurulum kapandı. Hesabınla giriş yap. Yeni kişileri yöneticin Ekip sayfasından davet eder.</p>
        <Link href="/" style={DUGME}>Giriş ekranına git</Link>
      </div>
    );
  } else if (durum === "hata") {
    icerik = (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h1 style={BASLIK}>İlk kurulum açılamadı</h1>
        <p style={METIN}>Veritabanı ilk kurulumu tanımıyor ya da ulaşılamıyor. Kurulum dosyasının (kurulum.sql) uygulandığını ve panelin Supabase adresini denetle.</p>
        <button type="button" style={DUGME} onClick={() => window.location.reload()}>Yeniden dene</button>
      </div>
    );
  } else if (durum === "kod_yok") {
    icerik = (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h1 style={BASLIK}>Geçerli kurulum kodu yok</h1>
        <p style={METIN}>Kod kullanılmış, süresi dolmuş ya da hiç üretilmemiş. Veritabanında (Supabase › SQL Editor ya da psql) şunu çalıştır; çıkan kodla bu sayfayı yenile:</p>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderRadius: 12, background: "var(--kb-notr-acik, #F6F7F4)" }}>
          <code style={{ flex: 1, minWidth: 0, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{YENI_KOD_SQL}</code>
          <button type="button" style={{ ...IKINCIL, height: 36, padding: "0 14px", fontSize: 13 }}
            onClick={() => { navigator.clipboard.writeText(YENI_KOD_SQL).then(() => setKopya(true), () => setKopya(false)); }}>{kopya ? "✓ Kopyalandı" : "Kopyala"}</button>
        </div>
        <button type="button" style={DUGME} onClick={() => window.location.reload()}>Yenile</button>
      </div>
    );
  } else {
    icerik = (
      <form onSubmit={gonder} style={{ display: "flex", flexDirection: "column", gap: 20 }} noValidate>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h1 style={BASLIK}>İlk kurulum</h1>
          <p style={METIN}>Bu panelde henüz yönetici yok. Kurucu hesabını aç: kurucu sitenin sahibidir, diğer yöneticileri o davet eder.</p>
        </div>
        <Alan etiket="Kurulum kodu" ipucu="kurulum.sql’in en sonunda yazar; tek kullanımlıktır.">
          <input value={kod} autoFocus autoComplete="off" spellCheck={false} placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"
            onChange={(e) => setKod(kurulumKoduBicimle(e.target.value))}
            style={{ ...GIRDI, textAlign: "center", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", letterSpacing: ".08em", textTransform: "uppercase" }} />
        </Alan>
        <div role="radiogroup" aria-label="Hesap" style={{ display: "flex", borderRadius: 999, background: "var(--kb-notr, #EDF0EA)", padding: 3 }}>
          {([[false, "Yeni hesap"], [true, "Hesabım var"]] as const).map(([v, ad_]) => (
            <button key={ad_} type="button" role="radio" aria-checked={hesapVar === v} onClick={() => { setHesapVar(v); setHata(null); }}
              style={{ flex: 1, height: 40, borderRadius: 999, border: "none", fontSize: 14, fontWeight: 600, cursor: "pointer",
                background: hesapVar === v ? "var(--kb-ana, #163300)" : "transparent", color: hesapVar === v ? "#fff" : "#454745" }}>{ad_}</button>
          ))}
        </div>
        {!hesapVar && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Alan etiket="Ad"><input value={ad} maxLength={60} autoComplete="given-name" onChange={(e) => setAd(e.target.value)} style={GIRDI} /></Alan>
            <Alan etiket="Soyad"><input value={soyad} maxLength={60} autoComplete="family-name" onChange={(e) => setSoyad(e.target.value)} style={GIRDI} /></Alan>
          </div>
        )}
        <Alan etiket="E-posta">
          <input type="email" value={eposta} inputMode="email" autoComplete={hesapVar ? "username" : "email"} onChange={(e) => setEposta(e.target.value)} style={GIRDI} />
        </Alan>
        <Alan etiket="Şifre" ipucu={hesapVar ? "Sitede açtığın hesabın şifresi." : sifre ? guc.etiket + (guc.ipucu ? " · " + guc.ipucu : "") : "En az 10 karakter; uzun ve çeşitli bir şifre seç."}>
          <input type="password" value={sifre} autoComplete={hesapVar ? "current-password" : "new-password"} onChange={(e) => setSifre(e.target.value)} style={GIRDI} />
        </Alan>
        {!hesapVar && (
          <Alan etiket="Şifre tekrar">
            <input type="password" value={sifre2} autoComplete="new-password" onChange={(e) => setSifre2(e.target.value)}
              style={{ ...GIRDI, borderColor: sifre2 && sifre2 !== sifre ? "#CB272F" : "#E8EAE5" }} />
          </Alan>
        )}
        {hata && <div role="alert" style={{ padding: "14px 16px", borderRadius: 16, background: "#FBE6E7", color: "#A11F26", fontSize: 14, lineHeight: 1.5 }}>{hata}</div>}
        <button type="submit" disabled={mesgul} style={{ ...DUGME, opacity: mesgul ? 0.7 : 1, cursor: mesgul ? "default" : "pointer" }}>
          {mesgul ? "Açılıyor…" : hesapVar ? "Kurucu ol" : "Kurucu hesabını aç"}
        </button>
        <Link href="/" style={{ ...IKINCIL, background: "transparent", textAlign: "center" }}>Girişe dön</Link>
      </form>
    );
  }

  return (
    <div style={{ minHeight: "100dvh", display: "grid", gridTemplateColumns: "minmax(0,1fr)", background: "#fff", fontFamily: "Inter, system-ui, sans-serif", color: "#0E0F0C" }}>
      <div style={{ display: "flex", flexDirection: "column", padding: "28px 24px 32px", minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 32, height: 32, borderRadius: 999, background: "var(--kb-vurgu, #9FE870)", color: "var(--kb-ana, #163300)", display: "grid", placeItems: "center", fontWeight: 800 }}>
            {(site.trim()[0] || "•").toLocaleUpperCase("tr")}
          </span>
          <span style={{ fontWeight: 700, fontSize: 15, color: "#454745" }}>{site}</span>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 0" }}>
          <div style={{ width: "100%", maxWidth: 440 }}>{icerik}</div>
        </div>
        <div style={{ textAlign: "center", fontSize: 13, color: "#6A6C6A" }}>Kod tek kullanımlıktır; veritabanında bir yönetici oluşunca bu sayfa kendiliğinden kapanır.</div>
      </div>
    </div>
  );
}

const BASLIK: React.CSSProperties = { margin: 0, fontFamily: "Wise, Inter, sans-serif", fontSize: 44, lineHeight: 0.98, fontWeight: 400 };
const METIN: React.CSSProperties = { margin: 0, fontSize: 17, lineHeight: 1.5, color: "#454745" };
const DUGME: React.CSSProperties = {
  height: 56, borderRadius: 999, border: "none", background: "var(--kb-vurgu, #9FE870)", color: "var(--kb-ana, #163300)", fontSize: 17, fontWeight: 600, cursor: "pointer",
  display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", width: "100%",
};
const IKINCIL: React.CSSProperties = {
  height: 52, borderRadius: 999, border: "none", background: "var(--kb-notr, #EDF0EA)", color: "var(--kb-ana, #163300)", fontSize: 15, fontWeight: 600, cursor: "pointer",
  display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none",
};
