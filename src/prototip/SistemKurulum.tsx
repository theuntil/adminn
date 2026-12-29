"use client";
/**
 * SİSTEM KURULUMU (30m) — panel ilk açılışta, Supabase bağlantısı yokken.
 *
 * Prototipin giriş/ilk kurulum ekranlarıyla aynı dil. Üç adım:
 *   1. Kurulum kodu: süreç yöneticisi konsola (Dokploy › Yönetim › Logs)
 *      yazıyor. Kodu bilen, konteyneri yöneten kişidir.
 *   2. Supabase: adres, herkese açık (anon / publishable) ve servis
 *      (service_role / secret) anahtarı. "Bağlantıyı sına" adresi, iki
 *      anahtarı ve veritabanı şemasını gerçekten dener.
 *   3. Kaydet: bilgiler yönetim konteynerinin kalıcı diskine (/app/veri)
 *      yazılır, bot ve kimlik API'si başlar, panel yeniden açılır.
 *      Kurucu yoksa /ilk-kurulum'a (kurucu hesabı) geçilir.
 * Servis anahtarı tarayıcıda yalnız bu formda durur; panel saklamaz.
 */
import React from "react";

const GIRDI: React.CSSProperties = {
  height: 56, padding: "0 16px", borderRadius: 12, border: "1px solid #E8EAE5", fontSize: 16, outline: "none", minWidth: 0, width: "100%",
  fontFamily: "inherit", background: "#fff", color: "#0E0F0C",
};
const MONO: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" };
const ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

function kodBicimle(s: string): string {
  const t = s.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/[IL]/g, "1").replace(/O/g, "0")
    .split("").filter((c) => ABC.includes(c)).join("").slice(0, 12);
  return t.replace(/(.{4})(?=.)/g, "$1-");
}

function Alan({ etiket, ipucu, children }: { etiket: string; ipucu?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{etiket}</span>
      {children}
      {ipucu && <span style={{ fontSize: 13, lineHeight: 1.45, color: "#454745" }}>{ipucu}</span>}
    </label>
  );
}

type Adim = { ad: string; ok: boolean; ileti: string };
type Sinama = { ok: boolean; adimlar: Adim[]; sema: { kurulu: boolean; guncel: boolean } | null; kurucu: { var: boolean | null } | null; kaydedildi?: boolean };

async function istek(govde: Record<string, unknown>): Promise<{ ok: boolean; durum: number; j: Record<string, unknown> }> {
  const r = await fetch("/api/kurulum/sistem", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(govde) });
  const j = (await r.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: r.ok, durum: r.status, j };
}

export default function SistemKurulum() {
  const [adim, setAdim] = React.useState<1 | 2 | 3>(1);
  const [kod, setKod] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [anon, setAnon] = React.useState("");
  const [servis, setServis] = React.useState("");
  const [goster, setGoster] = React.useState(false);
  const [mesgul, setMesgul] = React.useState(false);
  const [hata, setHata] = React.useState<string | null>(null);
  const [sinama, setSinama] = React.useState<Sinama | null>(null);
  const [baslatma, setBaslatma] = React.useState("Bilgiler kaydediliyor…");

  const supabase = () => ({ url: url.trim(), anon: anon.trim(), servis: servis.trim() });

  async function kodGonder(e: React.FormEvent) {
    e.preventDefault();
    setHata(null);
    if (kod.replace(/-/g, "").length !== 12) return setHata("Kurulum kodu 12 haneli (ör. 7K4Q-2M9X-ABCD).");
    setMesgul(true);
    try {
      const r = await istek({ islem: "kod", kod });
      if (!r.ok) return setHata(String(r.j.error ?? "Kod doğrulanamadı."));
      setAdim(2);
    } catch {
      setHata("Sunucuya ulaşılamadı.");
    } finally { setMesgul(false); }
  }

  function denetle(): string | null {
    const s = supabase();
    if (!/^https?:\/\/[^\s/]+$/.test(s.url.replace(/\/+$/, ""))) return "Supabase adresi https://alanadi biçiminde olmalı (sonunda /rest/v1 gibi yol olmadan).";
    if (s.anon.length < 20) return "Herkese açık anahtarı (anon / publishable) yapıştır.";
    if (s.servis.length < 20) return "Servis anahtarını (service_role / secret) yapıştır.";
    return null;
  }

  async function sina() {
    setHata(null);
    const d = denetle();
    if (d) return setHata(d);
    setMesgul(true);
    setSinama(null);
    try {
      const r = await istek({ islem: "sina", kod, supabase: supabase() });
      if (!r.ok) return setHata(String(r.j.error ?? "Sınanamadı."));
      setSinama(r.j as unknown as Sinama);
    } catch {
      setHata("Sunucuya ulaşılamadı.");
    } finally { setMesgul(false); }
  }

  async function kaydet() {
    setHata(null);
    const d = denetle();
    if (d) return setHata(d);
    setMesgul(true);
    try {
      const r = await istek({ islem: "kaydet", kod, supabase: supabase() });
      if (!r.ok) return setHata(String(r.j.error ?? "Kaydedilemedi."));
      const s = r.j as unknown as Sinama;
      setSinama(s);
      if (!s.kaydedildi) return setHata("Sınama geçmedi; işaretli adımı düzeltip yeniden dene.");
      setServis("");
      setAdim(3);
      bekleVeGec(s.kurucu?.var === false);
    } catch {
      setHata("Sunucuya ulaşılamadı.");
    } finally { setMesgul(false); }
  }

  /* Panel normal kipte yeniden açılana dek bekle, sonra kurucu adımına ya da girişe geç */
  function bekleVeGec(kurucuYok: boolean) {
    const bas = Date.now();
    const tur = async () => {
      const gecen = Math.round((Date.now() - bas) / 1000);
      setBaslatma(gecen < 4 ? "Bilgiler kaydedildi; bot ve kimlik servisi başlıyor…" : "Panel yeni bağlantıyla yeniden açılıyor…");
      try {
        const r = await fetch("/api/kurulum/sistem", { cache: "no-store" });
        const j = (await r.json()) as { kip?: string };
        if (j.kip === "normal") { window.location.href = kurucuYok ? "/ilk-kurulum" : "/"; return; }
      } catch { /* panel yeniden başlıyor */ }
      if (Date.now() - bas > 120_000) { setBaslatma("Panel beklenenden uzun sürdü; sayfayı yenileyin."); return; }
      window.setTimeout(tur, 1500);
    };
    window.setTimeout(tur, 2500);
  }

  const adimListesi = sinama?.adimlar ?? [];
  let icerik: React.ReactNode;
  if (adim === 1) {
    icerik = (
      <form onSubmit={kodGonder} style={{ display: "flex", flexDirection: "column", gap: 20 }} noValidate>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h1 style={BASLIK}>Sistem kurulumu</h1>
          <p style={METIN}>Panel henüz bir veritabanına bağlı değil. Başlamak için konteynerin kurulum kodunu gir.</p>
        </div>
        <Alan etiket="Kurulum kodu" ipucu={<>Dokploy › Yönetim uygulaması › <b>Logs</b> sekmesinde <span style={MONO}>KURULUM KODU</span> satırında yazar. Kod konteynerde durur; kurulum bitince silinir.</>}>
          <input value={kod} autoFocus autoComplete="off" spellCheck={false} placeholder="XXXX-XXXX-XXXX"
            onChange={(e) => setKod(kodBicimle(e.target.value))}
            style={{ ...GIRDI, ...MONO, textAlign: "center", letterSpacing: ".12em", textTransform: "uppercase" }} />
        </Alan>
        {hata && <div role="alert" style={UYARI}>{hata}</div>}
        <button type="submit" disabled={mesgul} style={{ ...DUGME, opacity: mesgul ? 0.7 : 1 }}>{mesgul ? "Denetleniyor…" : "Devam"}</button>
      </form>
    );
  } else if (adim === 2) {
    icerik = (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h1 style={BASLIK}>Supabase bağlantısı</h1>
          <p style={METIN}>Bilgiler yönetim konteynerinin kendi diskinde saklanır; Dokploy’a hiçbir değişken girilmez. Panel servis anahtarını görmez, yalnız bot ve kimlik servisi kullanır.</p>
        </div>
        <Alan etiket="Supabase adresi" ipucu="Supabase’in ana adresi (ör. https://base.alanadiniz.com). Sonuna /rest/v1 eklemeyin.">
          <input value={url} autoFocus inputMode="url" autoComplete="off" spellCheck={false} placeholder="https://" onChange={(e) => { setUrl(e.target.value); setSinama(null); }} style={GIRDI} />
        </Alan>
        <Alan etiket="Herkese açık anahtar (anon / publishable)" ipucu="Tarayıcıya giden anahtar; satır güvenliği (RLS) korur.">
          <input value={anon} autoComplete="off" spellCheck={false} onChange={(e) => { setAnon(e.target.value); setSinama(null); }} style={{ ...GIRDI, ...MONO, fontSize: 14 }} />
        </Alan>
        <Alan etiket="Servis anahtarı (service_role / secret)" ipucu="Gizli: yalnız sunucu süreçleri kullanır, tarayıcıya ve panele hiç gitmez.">
          <div style={{ display: "flex", gap: 8 }}>
            <input type={goster ? "text" : "password"} value={servis} autoComplete="off" spellCheck={false}
              onChange={(e) => { setServis(e.target.value); setSinama(null); }} style={{ ...GIRDI, ...MONO, fontSize: 14 }} />
            <button type="button" onClick={() => setGoster(!goster)} style={{ ...IKINCIL, height: 56, padding: "0 16px", flex: "none" }}>{goster ? "Gizle" : "Göster"}</button>
          </div>
        </Alan>
        {adimListesi.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 16, borderRadius: 24, background: "var(--kb-notr-acik, #F6F7F4)" }}>
            {adimListesi.map((a) => (
              <div key={a.ad} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <span style={{ width: 28, height: 28, borderRadius: 999, flex: "none", display: "grid", placeItems: "center", fontSize: 14, fontWeight: 800,
                  background: a.ok ? "var(--kb-vurgu, #9FE870)" : "#FBE6E7", color: a.ok ? "var(--kb-ana, #163300)" : "#A11F26" }}>{a.ok ? "✓" : "!"}</span>
                <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{a.ad}</span>
                  <span style={{ fontSize: 13, lineHeight: 1.45, color: "#454745" }}>{a.ileti}</span>
                </span>
              </div>
            ))}
          </div>
        )}
        {hata && <div role="alert" style={UYARI}>{hata}</div>}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button type="button" disabled={mesgul} onClick={sina} style={{ ...IKINCIL, flex: 1, minWidth: 160, opacity: mesgul ? 0.7 : 1 }}>{mesgul && !sinama ? "Sınanıyor…" : "Bağlantıyı sına"}</button>
          <button type="button" disabled={mesgul || !sinama?.ok} onClick={kaydet}
            style={{ ...DUGME, flex: 1, minWidth: 160, width: "auto", opacity: mesgul || !sinama?.ok ? 0.55 : 1, cursor: mesgul || !sinama?.ok ? "default" : "pointer" }}>
            {mesgul && sinama ? "Kaydediliyor…" : "Kaydet ve başlat"}
          </button>
        </div>
        <span style={{ fontSize: 13, lineHeight: 1.45, color: "#6A6C6A" }}>
          Veritabanı boşsa önce <span style={MONO}>kurulum.sql</span>’i Supabase › SQL Editor’de çalıştır; dosyanın sonunda gösterilen <b>ilk yönetici kodu</b> bir sonraki adımda gerekecek.
        </span>
      </div>
    );
  } else {
    icerik = (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 16 }}>
        <span className="kb-iskelet" style={{ width: 96, height: 96, borderRadius: 999, background: "var(--kb-yumusak, #E2F6D5)", color: "var(--kb-ana, #163300)", display: "grid", placeItems: "center", fontSize: 40, fontWeight: 800 }}>✓</span>
        <h1 style={BASLIK}>Bağlantı kaydedildi</h1>
        <p style={METIN}>{baslatma}</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100dvh", display: "grid", gridTemplateColumns: "minmax(0,1fr)", background: "#fff", fontFamily: "Inter, system-ui, sans-serif", color: "#0E0F0C" }}>
      <div style={{ display: "flex", flexDirection: "column", padding: "28px 24px 32px", minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 32, height: 32, borderRadius: 999, background: "var(--kb-vurgu, #9FE870)", color: "var(--kb-ana, #163300)", display: "grid", placeItems: "center", fontWeight: 800 }}>K</span>
          <span style={{ fontWeight: 700, fontSize: 15, color: "#454745" }}>Yönetim paneli</span>
          <span style={{ marginLeft: "auto", fontSize: 13, color: "#6A6C6A" }}>Adım {adim} / 3</span>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 0" }}>
          <div style={{ width: "100%", maxWidth: 480 }}>{icerik}</div>
        </div>
        <div style={{ textAlign: "center", fontSize: 13, color: "#6A6C6A" }}>Kurulum bitince bu ekran kapanır; bağlantı sonradan Ayarlar › Altyapı’dan değiştirilebilir.</div>
      </div>
    </div>
  );
}

const BASLIK: React.CSSProperties = { margin: 0, fontFamily: "Wise, Inter, sans-serif", fontSize: 44, lineHeight: 0.98, fontWeight: 400 };
const METIN: React.CSSProperties = { margin: 0, fontSize: 17, lineHeight: 1.5, color: "#454745" };
const UYARI: React.CSSProperties = { padding: "14px 16px", borderRadius: 16, background: "#FBE6E7", color: "#A11F26", fontSize: 14, lineHeight: 1.5 };
const DUGME: React.CSSProperties = {
  height: 56, borderRadius: 999, border: "none", background: "var(--kb-vurgu, #9FE870)", color: "var(--kb-ana, #163300)", fontSize: 17, fontWeight: 600, cursor: "pointer",
  display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", width: "100%",
};
const IKINCIL: React.CSSProperties = {
  height: 56, borderRadius: 999, border: "none", background: "var(--kb-notr, #EDF0EA)", color: "var(--kb-ana, #163300)", fontSize: 15, fontWeight: 600, cursor: "pointer",
  display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none",
};
