"use client";
/**
 * DAVET KABULÜ (/davet/<anahtar>) — prototipin kişisel kurulum ekranı (StaffOnboarding) GERÇEK kipte.
 *
 *   1) Hesap: /api/davet/kabul (hesap yoksa açılır, varsa şifreyle girilir; rol davetten gelir).
 *   2) Profil: kullanıcı adı, ad soyad, kısa biyografi, profil ve kapak fotoğrafı (R2).
 *   3) Kurumsal e-posta (davette izin varsa): kutu kişiye bağlı açılır; PAROLASI panel şifresinden
 *      AYRIDIR — tarayıcıda üretilir, kasa ile şifrelenip bota gider, burada bir kez gösterilir.
 *   4) 33: İki adımlı doğrulama seçildiyse ya da yönetici zorunlu yaptıysa kurulum BURADA yapılır (QR, kod, yedek kodlar;
 *      ortak/IkiAdim) — kurumsal e-postadan önce, çünkü zorunluysa rol ancak ikinci adımla açılır. Hesabın doğrulaması
 *      zaten açıksa kod sorulur.
 * Hata: hesap adımı başarısızsa şifre adımına dönülür; sonraki adımlar kişiyi durdurmaz, söylenir.
 * 73: bu e-postayla hesap varsa (kayıtlı hesaba istek) profil adımı yok: MevcutHesapKabul — rol, izinler, davet eden;
 *     şifreyle ya da Google/Apple ile giriş (o hesabın oturumu açıksa tek dokunuş); kurumsal adres aynı ekranda.
 *     Kabulden sonra iki adım ve kutu açma ortak (ikiAdimVeKutu).
 */
import React from "react";
import StaffOnboarding from "./bilesen/StaffOnboarding";
import { OnboardingSayfasi, OB } from "@/components/admin/ortak/OnboardingSayfasi";
import { IkiAdimSayfasi, IkiAdimKodSayfasi } from "@/components/admin/ortak/IkiAdim";
import { supabaseBrowser } from "@/lib/supabase/client";
import { r2Yukle } from "@/lib/upload";
import { veriAdresiBlob } from "@/lib/veri-adresi";
import MevcutHesapKabul from "@/components/admin/ekip/MevcutHesapKabul";
import { davetIzinMetinleri } from "@/lib/davet-kabul";

export interface DavetBilgisi {
  gecerli: boolean;
  neden?: string;
  eposta?: string;
  rol?: string;
  rol_adi?: string;
  davet_eden?: string;
  hesap_var?: boolean;
  kurumsal?: { tur: "sabit" | "secsin"; yerel: string | null; alan_adi: string } | null;
  /** 73: kayıtlı hesaba istek ve izinler ([{ metin }]) */
  mevcut_hesap?: boolean;
  izinler?: unknown;
}

const NEDEN: Record<string, string> = {
  yok: "Davet bulunamadı. Bağlantıyı e-postadan eksiksiz kopyaladığından emin ol.",
  kullanildi: "Bu davet zaten kullanıldı. Hesabınla giriş yapabilirsin.",
  iptal: "Bu davet iptal edildi.",
  suresi_doldu: "Davetin süresi doldu. Yöneticinden yeniden göndermesini iste.",
};

const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));

/*
 * 50: kırpılan fotoğraf `data:` adresi — `fetch(adres)` panelin içerik güvenlik
 * politikasına (connect-src) takılıyor, fotoğraf yüklenemiyordu. Ağ isteği
 * olmadan çözülüyor (lib/veri-adresi.ts).
 */
function dataUrlBlob(u: string): Blob {
  const b = veriAdresiBlob(u);
  if (!b) throw new Error("Fotoğraf okunamadı");
  return b;
}

type Son = { adres: string | null; kuyrukta: boolean; ikiAdim: "acik" | "kapali" | "eksik"; uyarilar: string[] };
type IkiAdimIstegi = { tur: "kur" | "kod"; zorunlu: boolean; bitti: (tamam: boolean) => void };

export default function DavetKabul({ token, bilgi, site }: { token: string; bilgi: DavetBilgisi; site: string }) {
  const [bildirim, setBildirim] = React.useState<{ tur: string; baslik: string; metin?: string } | null>(null);
  const [son, setSon] = React.useState<Son | null>(null);
  const [ikiAdim, setIkiAdim] = React.useState<IkiAdimIstegi | null>(null);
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
      <OnboardingSayfasi etiket="Ekibe katıl" adimlar={[]} aktif={0} simge="fence" baslik="Davet açılamadı"
        alt={NEDEN[bilgi.neden ?? "yok"] ?? NEDEN.yok} birincil={{ metin: "Giriş ekranına git", tikla: () => { window.location.href = "/"; } }} />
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

  /* hesap ve davet kabulü (rol davetten); kayıtlı hesapta oturum açıksa şifre boş gider */
  async function kabulEt(govde: { ad?: string | null; soyad?: string | null; sifre: string | null }): Promise<void> {
    const y = await fetch("/api/davet/kabul", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, ad: govde.ad ?? "", soyad: govde.soyad ?? "", sifre: govde.sifre ?? "" }),
    });
    const j = (await y.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!y.ok || !j.ok) throw new Error(j.error || "Davet kabul edilemedi");
  }

  async function gercek(r: Record<string, any>, ilerle: (i: number) => void): Promise<Son> {
    const uyarilar: string[] = [];
    /* 1) hesap ve davet kabulü (rol davetten) */
    ilerle(0);
    await kabulEt({ ad: r.first, soyad: r.last, sifre: r.pw });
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
          const blob = dataUrlBlob(url);
          /* 50: kapak kişinin kendi klasörüne (`profilkapak` → kapak/<uid>/); `kapak` öneki kategori kapağıdır */
          const up = await r2Yukle(blob, tur === "avatar" ? "avatar" : "profilkapak", `${tur}.jpg`);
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
    return ikiAdimVeKutu(uyarilar, r.address ? String(r.address) : null, !!r.twofa, ilerle);
  }

  /* kabulden sonra: iki adımlı doğrulama ve kurumsal kutu (yeni hesap ve kayıtlı hesap aynı) */
  async function ikiAdimVeKutu(uyarilar: string[], yerelAdres: string | null, ikiAdimIstegi: boolean, ilerle: (i: number) => void): Promise<Son> {
    const r = { twofa: ikiAdimIstegi, address: yerelAdres };
    /* 33: iki adımlı doğrulama — seçildiyse ya da zorunluysa şimdi kurulur; hesapta zaten açıksa kod sorulur */
    let ikiAdimSon: Son["ikiAdim"] = "kapali";
    try {
      const { data: dd } = await sb.rpc("panel_iki_adim_durumu");
      const iki = (dd ?? {}) as { zorunlu?: boolean; kurulu?: boolean; aal?: string };
      if (iki.kurulu && iki.aal !== "aal2") {
        ikiAdimSon = (await new Promise<boolean>((bitti) => setIkiAdim({ tur: "kod", zorunlu: true, bitti }))) ? "acik" : "eksik";
      } else if (iki.kurulu) {
        ikiAdimSon = "acik";
      } else if (iki.zorunlu || r.twofa) {
        const tamam = await new Promise<boolean>((bitti) => setIkiAdim({ tur: "kur", zorunlu: !!iki.zorunlu, bitti }));
        ikiAdimSon = tamam ? "acik" : iki.zorunlu ? "eksik" : "kapali";
      }
    } catch (e) {
      uyarilar.push("İki adımlı doğrulama: " + (e instanceof Error ? e.message : String(e)) + " — Profil › Güvenlik'ten kurabilirsin.");
    } finally {
      setIkiAdim(null);
    }
    if (ikiAdimSon === "eksik") uyarilar.push("İki adımlı doğrulama kurulmadan panel açılmaz; girişte kurulum istenecek.");
    /* 3) kurumsal e-posta — 61: parola yok (kişi kutusunu panelin Mail sayfasında kullanır; parolayı yalnız sahip belirler) */
    let adres: string | null = null, kuyrukta = false;
    if (k && r.address && ikiAdimSon !== "eksik") {
      ilerle(2);
      try {
        const { data: d, error: e1 } = await sb.rpc("kurumsal_posta_durum");
        if (e1) throw e1;
        const dur = d as { izin?: boolean; neden?: string | null; kutu?: string | null };
        if (dur.kutu) { adres = dur.kutu; }
        else if (!dur.izin) {
          uyarilar.push(dur.neden === "hazir_degil" ? "Kurumsal e-posta şu an kapalı; yöneticin açınca Mail sayfasında görünür." : "Kurumsal e-posta açılamadı (izin yok).");
        } else {
          const { data: id, error: e2 } = await sb.rpc("kurumsal_posta_ac", { p_yerel: String(r.address).toLowerCase(), p_sifre: null });
          if (e2 || typeof id !== "number") throw e2 ?? new Error("Kutu isteği yazılamadı");
          kuyrukta = true;
          const bitis = Date.now() + 60_000;
          while (Date.now() < bitis) {
            await bekle(1_500);
            const { data: s2 } = await sb.rpc("kurumsal_posta_durum");
            const x = s2 as { kutu?: string | null; komut?: { id: number; durum: string; adres: string; ileti?: string } | null } | null;
            if (x?.kutu) { adres = x.kutu; kuyrukta = false; break; }
            if (x?.komut?.id === id && x.komut.durum === "tamam") { adres = x.komut.adres; kuyrukta = false; break; }
            if (x?.komut?.id === id && x.komut.durum === "hata") { kuyrukta = false; throw new Error(x.komut.ileti || "Posta kutusu açılamadı"); }
          }
          if (kuyrukta) adres = `${String(r.address).toLowerCase()}@${k.alan_adi}`;
        }
      } catch (e) {
        uyarilar.push("Kurumsal e-posta: " + (e instanceof Error ? e.message : String(e)) + " — yöneticin Mail › Hesaplar'dan açabilir.");
      }
    }
    ilerle(9);
    return { adres, kuyrukta, ikiAdim: ikiAdimSon, uyarilar };
  }

  /* 73: kayıtlı hesaba istek — profil adımı yok, kişi kendi hesabıyla kabul eder */
  if (bilgi.hesap_var && !son) {
    return (
      <>
        <MevcutHesapKabul token={token} site={site} musaitMi={musaitMi}
          bilgi={{ eposta: bilgi.eposta ?? "", rolAdi: davet.role, davetEden: davet.inviter, izinler: davetIzinMetinleri(bilgi.izinler), kurumsal: k }}
          kabul={async (sifre, yerelAdres) => {
            await kabulEt({ sifre });
            setSon(await ikiAdimVeKutu([], yerelAdres, false, () => undefined));
          }} />
        {ikiAdim ? (
          <div style={{ position: "fixed", inset: 0, zIndex: 80 }}>
            {ikiAdim.tur === "kur" ? (
              <IkiAdimSayfasi sb={sb} site={site} eposta={bilgi.eposta ?? ""} etiket="Ekibe katıl" onceki={["Hesap"]}
                cikis={{ metin: ikiAdim.zorunlu ? "Sonra kur" : "Şimdi değil", tikla: () => ikiAdim.bitti(false) }}
                bitti={() => ikiAdim.bitti(true)} sonMetin="Devam" />
            ) : (
              <IkiAdimKodSayfasi sb={sb} etiket="Ekibe katıl" cikis={{ metin: "Sonra", tikla: () => ikiAdim.bitti(false) }} bitti={() => ikiAdim.bitti(true)} />
            )}
          </div>
        ) : null}
      </>
    );
  }

  if (son) {
    return (
      <OnboardingSayfasi etiket="Ekibe katıl" adimlar={[]} aktif={0} bitti simge="target" baslik="Her şey hazır"
        alt={`${site} panelinde ${davet.role.toLocaleLowerCase("tr")} olarak çalışabilirsin.`}
        birincil={{ metin: son.ikiAdim === "eksik" ? "Girişe git" : "Panele git", tikla: () => { window.location.href = "/"; } }}>
        {/* 64: bitiş sade — kurumsal e-posta kartı kalktı (kutu panelin Mail sayfasında görünür); yalnız gerekiyorsa uyarı */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 520, margin: "0 auto", width: "100%" }}>
          {son.ikiAdim === "acik" ? (
            <div style={{ padding: "14px 18px", borderRadius: 16, background: "var(--kb-yumusak, #E2F6D5)", color: OB.koyu, fontSize: 15, fontWeight: 600 }}>✓ İki adımlı doğrulama açık</div>
          ) : null}
          {son.uyarilar.length > 0 ? (
            <div style={{ padding: 14, borderRadius: 16, background: "#FFF4CC", color: "#6B4E00", fontSize: 14, lineHeight: 1.5 }}>
              {son.uyarilar.map((u) => <div key={u}>• {u}</div>)}
            </div>
          ) : null}
        </div>
      </OnboardingSayfasi>
    );
  }

  return (
    <>
      <StaffOnboarding api={api} db={{ settings: { siteName: site } }} invite={davet} domain={k?.alan_adi ?? site} taken={[]}
        gercek={gercek} musaitMi={musaitMi} adMusaitMi={adMusaitMi} hesapVar={!!bilgi.hesap_var}
        onDone={(_r: unknown, s: Son) => setSon(s)}
        onClose={() => { window.location.href = "/"; }} />
      {ikiAdim ? (
        /* StaffOnboarding (z 70) ilerleme ekranının üstünde */
        <div style={{ position: "fixed", inset: 0, zIndex: 80 }}>
          {ikiAdim.tur === "kur" ? (
            <IkiAdimSayfasi sb={sb} site={site} eposta={bilgi.eposta ?? ""} etiket="Ekibe katıl"
              onceki={["Profil", "Şifre", ...(k ? ["E-posta"] : [])]}
              cikis={{ metin: ikiAdim.zorunlu ? "Sonra kur" : "Şimdi değil", tikla: () => ikiAdim.bitti(false) }}
              bitti={() => ikiAdim.bitti(true)} sonMetin="Devam" />
          ) : (
            <IkiAdimKodSayfasi sb={sb} etiket="Ekibe katıl" cikis={{ metin: "Sonra", tikla: () => ikiAdim.bitti(false) }} bitti={() => ikiAdim.bitti(true)} />
          )}
        </div>
      ) : null}
      {bildirim && (
        <div role="status" style={{ position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)", zIndex: 200, maxWidth: 520, width: "calc(100% - 32px)",
          padding: "14px 18px", borderRadius: 18, background: "#0E0F0C", color: "#fff", boxShadow: "0 12px 40px rgba(0,0,0,.25)", display: "flex", flexDirection: "column", gap: 2 }}>
          <strong style={{ color: bildirim.tur === "error" ? "#FFB4B4" : "var(--kb-vurgu, #9FE870)" }}>{bildirim.baslik}</strong>
          {bildirim.metin && <span style={{ fontSize: 14, opacity: 0.85 }}>{bildirim.metin}</span>}
        </div>
      )}
    </>
  );
}
