"use client";
/**
 * DAVET KABULÜ (/davet/<anahtar>) — prototipin kişisel kurulum ekranı (StaffOnboarding) GERÇEK kipte.
 *
 *   1) Hesap: /api/davet/kabul (hesap yoksa açılır, varsa şifreyle girilir; rol davetten gelir).
 *   2) Profil: kullanıcı adı, ad soyad, kısa biyografi, profil ve kapak fotoğrafı (R2).
 *   3) Kurumsal e-posta (davette izin varsa): kutu kişiye bağlı açılır; PAROLASI panel şifresinden
 *      AYRIDIR — tarayıcıda üretilir, kasa ile şifrelenip bota gider, burada bir kez gösterilir.
 *   4) İki adımlı doğrulama seçildiyse Profil › Güvenlik'e yönlenir.
 * Hata: hesap adımı başarısızsa şifre adımına dönülür; sonraki adımlar kişiyi durdurmaz, söylenir.
 */
import React from "react";
import Link from "next/link";
import StaffOnboarding from "./bilesen/StaffOnboarding";
import { supabaseBrowser } from "@/lib/supabase/client";
import { r2Yukle } from "@/lib/upload";
import { parolaUret } from "@/lib/posta-sifre";
import { parolaSifrele } from "@/lib/posta-istemci";
import { kasaOku } from "@/lib/posta-yonetim";

export interface DavetBilgisi {
  gecerli: boolean;
  neden?: string;
  eposta?: string;
  rol?: string;
  rol_adi?: string;
  davet_eden?: string;
  hesap_var?: boolean;
  kurumsal?: { tur: "sabit" | "secsin"; yerel: string | null; alan_adi: string } | null;
}

const NEDEN: Record<string, string> = {
  yok: "Davet bulunamadı. Bağlantıyı e-postadan eksiksiz kopyaladığından emin ol.",
  kullanildi: "Bu davet zaten kullanıldı. Hesabınla giriş yapabilirsin.",
  iptal: "Bu davet iptal edildi.",
  suresi_doldu: "Davetin süresi doldu. Yöneticinden yeniden göndermesini iste.",
};

const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function dataUrlBlob(u: string): Promise<Blob> {
  const r = await fetch(u);
  return r.blob();
}

type Son = { adres: string | null; parola: string | null; kuyrukta: boolean; sunucu: string | null; twofa: boolean; uyarilar: string[] };

export default function DavetKabul({ token, bilgi, site }: { token: string; bilgi: DavetBilgisi; site: string }) {
  const [bildirim, setBildirim] = React.useState<{ tur: string; baslik: string; metin?: string } | null>(null);
  const [son, setSon] = React.useState<Son | null>(null);
  const [kopyalandi, setKopyalandi] = React.useState(false);
  const zaman = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const api = React.useMemo(() => ({
    toast: (tur: string, baslik: string, metin?: string) => {
      setBildirim({ tur, baslik, metin });
      if (zaman.current) clearTimeout(zaman.current);
      zaman.current = setTimeout(() => setBildirim(null), 6000);
    },
  }), []);

  if (!bilgi.gecerli) {
    return (
      <Kart>
        <h1 style={{ margin: 0, fontFamily: "Wise, Inter, sans-serif", fontSize: 34, lineHeight: 1.05 }}>Davet açılamadı</h1>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.55, color: "#454745" }}>{NEDEN[bilgi.neden ?? "yok"] ?? NEDEN.yok}</p>
        <Link href="/" style={dugme(true)}>Giriş ekranına git</Link>
      </Kart>
    );
  }

  const k = bilgi.kurumsal ?? null;
  const davet = {
    name: "", role: bilgi.rol_adi ?? "Yazar", rolKod: bilgi.rol ?? "author", inviter: bilgi.davet_eden ?? "Yönetici",
    mail: k ? { can: true, mode: k.tur === "sabit" ? "fixed" : "choose", fixed: k.yerel ?? "" } : { can: false, mode: "none", fixed: "" },
  };
  const sb = supabaseBrowser();
  const adMusaitMi = async (ad: string) => {
    const { data, error } = await sb.rpc("davet_kullanici_adi_musait", { p_token: token, p_ad: ad });
    if (error) throw new Error(error.message);
    return data as { musait: boolean; neden: string | null };
  };
  const musaitMi = k && k.tur === "secsin"
    ? async (l: string) => {
      const { data, error } = await sb.rpc("davet_posta_musait", { p_token: token, p_yerel: l });
      if (error) throw new Error(error.message);
      return data as { musait: boolean; neden: string | null };
    }
    : null;

  async function gercek(r: Record<string, any>, ilerle: (i: number) => void): Promise<Son> {
    const uyarilar: string[] = [];
    /* 1) hesap ve davet kabulü (rol davetten) */
    ilerle(0);
    const y = await fetch("/api/davet/kabul", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, ad: r.first, soyad: r.last, sifre: r.pw }),
    });
    const j = (await y.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!y.ok || !j.ok) throw new Error(j.error || "Davet kabul edilemedi");
    /* 2) profil — ad ve soyadı davet_kabul_et yazdı; burada biyografi, kullanıcı adı, görseller */
    ilerle(1);
    try {
      const { data: oturum } = await sb.auth.getUser();
      const uid = oturum.user?.id;
      if (!uid) throw new Error("Oturum açılamadı; giriş ekranından şifrenle gir.");
      const bio = String(r.bio ?? "").trim();
      if (bio) {
        const { error } = await sb.rpc("update_my_profile", { p_bio: bio });
        if (error) uyarilar.push("Biyografi kaydedilmedi: " + error.message);
      }
      const ad = String(r.user ?? "").toLowerCase();
      if (ad) {
        const { data: p } = await sb.from("profiles").select("username").eq("id", uid).maybeSingle();
        if ((p as { username?: string } | null)?.username !== ad) {
          const { error } = await sb.rpc("change_username", { p_username: ad });
          if (error) uyarilar.push("Kullanıcı adı kaydedilmedi: " + error.message);
        }
      }
      for (const [tur, url] of [["avatar", r.photo], ["kapak", r.cover]] as const) {
        if (!url) continue;
        try {
          const blob = await dataUrlBlob(url);
          const up = await r2Yukle(blob, tur, `${tur}.jpg`);
          const { error } = await sb.rpc("profil_gorsel_ayarla", { p_tur: tur, p_key: up.key });
          if (error) throw error;
        } catch (e) {
          uyarilar.push((tur === "avatar" ? "Profil fotoğrafı" : "Kapak") + " yüklenemedi; Profil sayfasından yeniden dene.");
          void e;
        }
      }
    } catch (e) {
      uyarilar.push("Profil kaydedilemedi: " + (e instanceof Error ? e.message : String(e)));
    }
    /* 3) kurumsal e-posta (ayrı parola, kasa ile şifreli) */
    let adres: string | null = null, parola: string | null = null, kuyrukta = false, sunucu: string | null = null;
    if (k && r.address) {
      ilerle(2);
      try {
        const { data: d, error: e1 } = await sb.rpc("kurumsal_posta_durum");
        if (e1) throw e1;
        const dur = d as { izin?: boolean; kasa?: unknown; neden?: string | null; kutu?: string | null };
        /* yama 317i: parola kasanın açık anahtarıyla, posta sunucusunun adına bağlı şifrelenir (bağlam sunucudan; bot aynısıyla çözer) */
        const kasa = kasaOku(dur.kasa);
        /* telefon ve Outlook ayarı için sunucu adı (bağlamın @ sonrası: posta sunucusunun adı) */
        sunucu = kasa?.baglam ? kasa.baglam.split("@")[1] ?? null : null;
        if (dur.kutu) { adres = dur.kutu; }
        else if (!dur.izin || !kasa?.baglam) {
          uyarilar.push(dur.neden === "hazir_degil" || (dur.izin && !kasa?.baglam) ? "Kurumsal e-posta şu an kapalı; yöneticin açınca Profil'den kurabilirsin." : "Kurumsal e-posta açılamadı (izin yok).");
        } else {
          const p = parolaUret();
          const sifreli = await parolaSifrele(kasa, p);
          const { data: id, error: e2 } = await sb.rpc("kurumsal_posta_ac", { p_yerel: String(r.address).toLowerCase(), p_sifre: sifreli });
          if (e2 || typeof id !== "number") throw e2 ?? new Error("Kutu isteği yazılamadı");
          parola = p; kuyrukta = true;
          const bitis = Date.now() + 60_000;
          while (Date.now() < bitis) {
            await bekle(1_500);
            const { data: s2 } = await sb.rpc("kurumsal_posta_durum");
            const x = s2 as { kutu?: string | null; komut?: { id: number; durum: string; adres: string; ileti?: string } | null } | null;
            if (x?.kutu) { adres = x.kutu; kuyrukta = false; break; }
            if (x?.komut?.id === id && x.komut.durum === "tamam") { adres = x.komut.adres; kuyrukta = false; break; }
            if (x?.komut?.id === id && x.komut.durum === "hata") { parola = null; kuyrukta = false; throw new Error(x.komut.ileti || "Posta kutusu açılamadı"); }
          }
          if (kuyrukta) adres = `${String(r.address).toLowerCase()}@${k.alan_adi}`;
        }
      } catch (e) {
        uyarilar.push("Kurumsal e-posta: " + (e instanceof Error ? e.message : String(e)) + " — Profil sayfasından yeniden deneyebilirsin.");
      }
    }
    ilerle(9);
    return { adres, parola, kuyrukta, sunucu, twofa: !!r.twofa, uyarilar };
  }

  if (son) {
    return (
      <Kart>
        <h1 style={{ margin: 0, fontFamily: "Wise, Inter, sans-serif", fontSize: 38, lineHeight: 1.02 }}>Her şey hazır</h1>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.55, color: "#454745" }}>
          Hesabın hazır. {site} panelinde {davet.role.toLocaleLowerCase("tr")} olarak çalışabilirsin.
        </p>
        {son.adres && (
          <div style={{ padding: 18, borderRadius: 20, background: "#F6F7F4", display: "flex", flexDirection: "column", gap: 10 }}>
            <strong style={{ fontSize: 15 }}>Kurumsal e-postan{son.kuyrukta ? " (birkaç dakika içinde açılır)" : ""}</strong>
            <span style={{ fontSize: 17, fontWeight: 700 }}>{son.adres}</span>
            {son.parola && (
              <>
                <span style={{ fontSize: 14, color: "#454745", lineHeight: 1.5 }}>
                  Postalarını panelin Mail sayfasından okursun; şifre gerekmez. Telefon ya da Outlook için bu şifreyi kullan.
                  <b> Bir daha gösterilmez</b>; kaybedersen yöneticin yenisini verir.
                </span>
                <code style={{ fontSize: 16, padding: "10px 14px", borderRadius: 12, background: "#fff", border: "1px solid #E8EAE5", userSelect: "all", wordBreak: "break-all" }}>{son.parola}</code>
                <button type="button" style={dugme(false)} onClick={() => {
                  navigator.clipboard.writeText(son.parola ?? "").then(() => setKopyalandi(true), () => api.toast("error", "Kopyalanamadı", "Şifreyi elle seç"));
                }}>{kopyalandi ? "✓ Kopyalandı" : "Şifreyi kopyala"}</button>
                {son.sunucu ? <span style={{ fontSize: 13, color: "#6A6C6A" }}>Sunucu: {son.sunucu} · kullanıcı adı: tam adresin · Gelen (IMAP) 993 SSL · Giden (SMTP) 465 SSL</span> : null}
              </>
            )}
          </div>
        )}
        {son.uyarilar.length > 0 && (
          <div style={{ padding: 14, borderRadius: 16, background: "#FFF4CC", color: "#6B4E00", fontSize: 14, lineHeight: 1.5 }}>
            {son.uyarilar.map((u) => <div key={u}>• {u}</div>)}
          </div>
        )}
        {son.twofa && (
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: "#454745" }}>
            İki adımlı doğrulamayı seçtin: Profil sayfasında Güvenlik › Doğrulama uygulaması › Kur adımıyla telefonundaki uygulamaya bağla.
          </p>
        )}
        <Link href={son.twofa ? "/profil" : "/"} style={dugme(true)}>{son.twofa ? "Profil › Güvenlik’e git" : "Panele git"}</Link>
      </Kart>
    );
  }

  return (
    <>
      <StaffOnboarding api={api} db={{ settings: { siteName: site } }} invite={davet} domain={k?.alan_adi ?? site} taken={[]}
        gercek={gercek} musaitMi={musaitMi} adMusaitMi={adMusaitMi} hesapVar={!!bilgi.hesap_var}
        onDone={(_r: unknown, s: Son) => setSon(s)}
        onClose={() => { window.location.href = "/"; }} />
      {bildirim && (
        <div role="status" style={{ position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)", zIndex: 200, maxWidth: 520, width: "calc(100% - 32px)",
          padding: "14px 18px", borderRadius: 18, background: "#0E0F0C", color: "#fff", boxShadow: "0 12px 40px rgba(0,0,0,.25)", display: "flex", flexDirection: "column", gap: 2 }}>
          <strong style={{ color: bildirim.tur === "error" ? "#FFB4B4" : "#9FE870" }}>{bildirim.baslik}</strong>
          {bildirim.metin && <span style={{ fontSize: 14, opacity: 0.85 }}>{bildirim.metin}</span>}
        </div>
      )}
    </>
  );
}

function dugme(ana: boolean): React.CSSProperties {
  return {
    display: "inline-flex", alignItems: "center", justifyContent: "center", height: 52, padding: "0 24px", borderRadius: 999, border: "none",
    background: ana ? "#9FE870" : "#EDF0EA", color: "#163300", fontSize: 16, fontWeight: 600, cursor: "pointer", textDecoration: "none",
  };
}

function Kart({ children }: { children: React.ReactNode }) {
  return (
    <main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 20, background: "#F6F7F4", fontFamily: "Inter, system-ui, sans-serif", color: "#0E0F0C" }}>
      <div style={{ width: "100%", maxWidth: 560, padding: 32, borderRadius: 28, background: "#fff", boxShadow: "0 1px 0 #E8EAE5", display: "flex", flexDirection: "column", gap: 18 }}>
        {children}
      </div>
    </main>
  );
}
