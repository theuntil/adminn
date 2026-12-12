"use client";
/**
 * 33 — İKİ ADIMLI DOĞRULAMA KURULUMU (tek mantık, iki kabuk)
 *
 *   uygulama → QR kod (ya da anahtarı elle / telefonda "uygulamada aç") → 6 haneli kod → yedek kodlar → hazır
 *
 * Kullanıldığı yerler: Profil › Güvenlik (pencere), davet kabulü ve yönetici zorunlu kıldığında girişte (tam sayfa).
 * Supabase Auth TOTP: yarım kalan (doğrulanmamış) etken kurulum başında ve vazgeçince silinir; kod doğrulanınca oturum
 * ikinci düzeye (aal2) yükselir, yedek kodlar ancak o zaman üretilir (mfa_yedek_uret). Gizli anahtar yalnız ekranda.
 */
import React from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AdimliPencere, AdimBasligi } from "./AdimliPencere";
import { OnboardingSayfasi, OB } from "./OnboardingSayfasi";
import { gizliGruplu, yedekMetni } from "@/lib/giris";
/* QR çizimi panelin kendi üreticisiyle (uri'den): Supabase'in döndürdüğü SVG bazı tarayıcılarda kodlanmadan bozulabiliyor */
import "@/prototip/varlik/qr";

declare global {
  interface Window { QRPATH?: (metin: string) => { d: string; n: number; vb: string } }
}

export type IkiAdimAdimi = "uygulama" | "qr" | "kod" | "yedek" | "bitti";
export const IKI_ADIM_SIRASI: readonly IkiAdimAdimi[] = ["uygulama", "qr", "kod", "yedek", "bitti"];
export const IKI_ADIM_ETIKETI: Record<IkiAdimAdimi, string> = { uygulama: "Uygulama", qr: "QR kod", kod: "Kod", yedek: "Yedek kodlar", bitti: "Hazır" };

const UYGULAMALAR = ["Google Authenticator", "Microsoft Authenticator", "Apple Parolalar", "1Password"] as const;


function hataMetni(e: unknown): string {
  const m = e && typeof e === "object" && "message" in e ? String((e as { message: unknown }).message) : String(e ?? "");
  if (/invalid totp|invalid code|code.*(expired|invalid)/i.test(m)) return "Kod tutmadı. Uygulamadaki güncel kodu yaz.";
  if (/fetch|network/i.test(m)) return "Sunucuya ulaşılamadı. Yeniden dene.";
  if (/mfa.*disabled|not enabled/i.test(m)) return "İki adımlı doğrulama bu sunucuda açık değil.";
  return m || "İşlem tamamlanamadı. Yeniden dene.";
}

interface Durum {
  adim: IkiAdimAdimi;
  yon: 1 | -1;
  etken: string | null;
  qr: string;
  gizli: string;
  uri: string;
  kod: string;
  kodlar: string[];
  kaydettim: boolean;
  mesgul: boolean;
  hata: string | null;
}

export interface IkiAdimAkisi {
  d: Durum;
  ileri: () => void;
  geri: (() => void) | null;
  birincilMetin: string;
  birincilKapali: boolean;
  kodYaz: (v: string) => void;
  kaydettimDegis: (v: boolean) => void;
  vazgec: () => Promise<void>;
}

/** Kurulumun durumu ve işlemleri; kabuk (pencere ya da sayfa) yalnız gösterir */
export function useIkiAdim(sb: SupabaseClient | null, bitti: () => void, ilkAdim: IkiAdimAdimi = "uygulama"): IkiAdimAkisi {
  const [d, setD] = React.useState<Durum>({ adim: ilkAdim, yon: 1, etken: null, qr: "", gizli: "", uri: "", kod: "", kodlar: [], kaydettim: false, mesgul: false, hata: null });
  const guncel = React.useRef(d);
  guncel.current = d;
  const set = (p: Partial<Durum>) => setD((x) => ({ ...x, ...p }));
  const git = (adim: IkiAdimAdimi, p: Partial<Durum> = {}) =>
    setD((x) => ({ ...x, ...p, adim, yon: IKI_ADIM_SIRASI.indexOf(adim) >= IKI_ADIM_SIRASI.indexOf(x.adim) ? 1 : -1, mesgul: false, hata: null }));

  /** doğrulanmamış TOTP etkenlerini sil (yarım kalan kurulum girişte sorun çıkarmasın) */
  const yarimlariSil = async () => {
    if (!sb) return;
    try {
      const { data } = await sb.auth.mfa.listFactors();
      for (const f of data?.all ?? []) {
        if (f.factor_type === "totp" && f.status !== "verified") await sb.auth.mfa.unenroll({ factorId: f.id }).catch(() => undefined);
      }
    } catch { /* yok sayılır */ }
  };

  const basla = async () => {
    if (!sb) return set({ hata: "Oturum bulunamadı. Sayfayı yenile." });
    set({ mesgul: true, hata: null });
    try {
      await yarimlariSil();
      const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: `Panel ${new Date().toISOString().slice(0, 16).replace("T", " ")}` });
      if (error || !data) throw error ?? new Error("Kurulum başlatılamadı");
      git("qr", { etken: data.id, qr: data.totp?.qr_code ?? "", gizli: data.totp?.secret ?? "", uri: data.totp?.uri ?? "" });
    } catch (e) {
      set({ mesgul: false, hata: hataMetni(e) });
    }
  };

  const dogrula = async () => {
    const x = guncel.current;
    if (!sb || !x.etken) return;
    if (!/^\d{6}$/.test(x.kod)) return set({ hata: "6 haneli kodu eksiksiz yaz." });
    set({ mesgul: true, hata: null });
    try {
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: x.etken, code: x.kod });
      if (error) throw error;
      await sb.auth.refreshSession().catch(() => undefined);
      let kodlar: string[] = [];
      try {
        const { data } = await sb.rpc("mfa_yedek_uret");
        kodlar = Array.isArray(data) ? data.map(String) : [];
      } catch { kodlar = []; }
      if (kodlar.length) git("yedek", { kodlar, kod: "" });
      else git("bitti", { kod: "" });
    } catch (e) {
      set({ mesgul: false, kod: "", hata: hataMetni(e) });
    }
  };

  const ileri = () => {
    const x = guncel.current;
    if (x.mesgul) return;
    if (x.adim === "uygulama") void basla();
    else if (x.adim === "qr") git("kod");
    else if (x.adim === "kod") void dogrula();
    else if (x.adim === "yedek") { if (x.kaydettim) git("bitti"); else set({ hata: "Kodları kaydettiğini işaretle." }); }
    else bitti();
  };

  const geri = d.adim === "qr" ? () => git("uygulama") : d.adim === "kod" ? () => git("qr") : null;
  const birincilMetin = d.mesgul ? (d.adim === "kod" ? "Doğrulanıyor…" : "Hazırlanıyor…")
    : d.adim === "uygulama" ? "Başla" : d.adim === "kod" ? "Doğrula" : d.adim === "yedek" ? "Kaydettim" : d.adim === "bitti" ? "Tamam" : "Devam";
  const birincilKapali = (d.adim === "kod" && d.kod.length !== 6) || (d.adim === "yedek" && !d.kaydettim);

  return {
    d, ileri, geri, birincilMetin, birincilKapali,
    kodYaz: (v) => set({ kod: v.replace(/\D/g, "").slice(0, 6), hata: null }),
    kaydettimDegis: (v) => set({ kaydettim: v, hata: null }),
    /* yarım kurulum (kod doğrulanmadan) silinir; doğrulandıysa iki adım açık kalır */
    vazgec: async () => { if (IKI_ADIM_SIRASI.indexOf(guncel.current.adim) < IKI_ADIM_SIRASI.indexOf("yedek")) await yarimlariSil(); },
  };
}

/* ── adım içerikleri (iki kabukta aynı) ─────────────────────────────────────── */

const kopyala = (metin: string, tamam: () => void) => {
  try { void navigator.clipboard.writeText(metin).then(tamam, () => undefined); } catch { /* izin yok */ }
};

const kucukDugme: React.CSSProperties = {
  height: 40, padding: "0 16px", borderRadius: 999, border: "none", background: OB.kul, color: OB.koyu, fontSize: 14, fontWeight: 600,
  cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap",
};

function Hata({ metin }: { metin: string | null }) {
  return metin ? <span role="alert" style={{ fontSize: 14, color: OB.kirmizi, lineHeight: 1.45 }}>{metin}</span> : null;
}

export function IkiAdimIcerigi({ a, site, eposta, ortala = false }: { a: IkiAdimAkisi; site: string; eposta: string; ortala?: boolean }) {
  const d = a.d;
  const [kopyalandi, setKopyalandi] = React.useState<string | null>(null);
  const isaret = (k: string) => { setKopyalandi(k); window.setTimeout(() => setKopyalandi((x) => (x === k ? null : x)), 1800); };
  const sutun: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 16, width: "100%", maxWidth: ortala ? 460 : undefined, margin: ortala ? "0 auto" : undefined };

  if (d.adim === "uygulama") {
    return (
      <div style={sutun}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: ortala ? "center" : "flex-start" }}>
          {UYGULAMALAR.map((u) => (
            <span key={u} style={{ padding: "10px 14px", borderRadius: 999, background: "#F6F7F4", fontSize: 14, fontWeight: 600 }}>{u}</span>
          ))}
        </div>
        <Hata metin={d.hata} />
      </div>
    );
  }
  if (d.adim === "qr") {
    const qrYol = d.uri && typeof window !== "undefined" && window.QRPATH ? window.QRPATH(d.uri) : null;
    return (
      <div style={{ ...sutun, alignItems: "center" }}>
        {qrYol || d.qr ? (
          <span style={{ padding: 14, borderRadius: 24, border: `1px solid ${OB.ayrac}`, background: "#fff", display: "grid", placeItems: "center" }}>
            {qrYol ? (
              <svg role="img" aria-label="Doğrulama uygulaması için QR kod" viewBox={qrYol.vb} width={188} height={188} shapeRendering="crispEdges" style={{ display: "block" }}>
                <rect width="100%" height="100%" fill="#fff" />
                <path d={qrYol.d} fill="#0E0F0C" />
              </svg>
            ) : (
              /* üretici yüklenmediyse Supabase'in SVG'si (data:) — ağ isteği yok */
              <img src={d.qr} alt="Doğrulama uygulaması için QR kod" width={188} height={188} style={{ width: 188, height: 188, display: "block" }} />
            )}
          </span>
        ) : null}
        {d.uri ? (
          <a href={d.uri} style={{ ...kucukDugme, display: "inline-flex", alignItems: "center", textDecoration: "none" }}>Bu telefondaki uygulamada aç</a>
        ) : null}
        {d.gizli ? (
          <div style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 10px 10px 16px", borderRadius: 16, background: "#F6F7F4" }}>
            <code aria-label="Gizli anahtar" style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 600, letterSpacing: ".04em", overflowWrap: "anywhere", fontFamily: "ui-monospace,SFMono-Regular,Menlo,monospace" }}>{gizliGruplu(d.gizli)}</code>
            <button type="button" style={kucukDugme} onClick={() => kopyala(d.gizli, () => isaret("gizli"))}>{kopyalandi === "gizli" ? "✓ Kopyalandı" : "Kopyala"}</button>
          </div>
        ) : null}
        <Hata metin={d.hata} />
      </div>
    );
  }
  if (d.adim === "kod") {
    return (
      <div style={sutun}>
        <input value={d.kod} onChange={(e) => a.kodYaz(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••"
          aria-label="6 haneli kod" autoFocus
          /* pencerede Enter'ı AdimliPencere birincil düğmeye verir; tam sayfada burada */
          onKeyDown={ortala ? (e) => { if (e.key === "Enter") { e.preventDefault(); a.ileri(); } } : undefined}
          style={{ height: 72, borderRadius: 16, border: `1px solid ${d.hata ? OB.kirmizi : OB.cizgi}`, fontSize: 32, fontWeight: 700, textAlign: "center", letterSpacing: ".4em",
            outline: "none", minWidth: 0, fontFamily: "ui-monospace,SFMono-Regular,Menlo,monospace", color: OB.yazi }} />
        <Hata metin={d.hata} />
      </div>
    );
  }
  if (d.adim === "yedek") {
    const indir = () => {
      const blob = new Blob([yedekMetni(site, eposta, d.kodlar)], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const el = document.createElement("a");
      el.href = url; el.download = "yedek-kodlar.txt";
      document.body.appendChild(el); el.click(); el.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    };
    return (
      <div style={sutun}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8, padding: 16, borderRadius: 20, background: "#F6F7F4" }}>
          {d.kodlar.map((k) => (
            <code key={k} style={{ fontSize: 16, fontWeight: 700, textAlign: "center", padding: "8px 0", fontFamily: "ui-monospace,SFMono-Regular,Menlo,monospace", userSelect: "all" }}>{k}</code>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: ortala ? "center" : "flex-start" }}>
          <button type="button" style={kucukDugme} onClick={() => kopyala(d.kodlar.join("\n"), () => isaret("kodlar"))}>{kopyalandi === "kodlar" ? "✓ Kopyalandı" : "Kopyala"}</button>
          <button type="button" style={kucukDugme} onClick={indir}>İndir</button>
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderRadius: 16, background: "#F6F7F4", cursor: "pointer", fontSize: 15, fontWeight: 600 }}>
          <input type="checkbox" checked={d.kaydettim} onChange={(e) => a.kaydettimDegis(e.target.checked)} style={{ width: 20, height: 20, accentColor: OB.koyu }} />
          Kodları güvenli bir yere kaydettim
        </label>
        <Hata metin={d.hata} />
      </div>
    );
  }
  return null;
}

const BASLIK: Record<IkiAdimAdimi, string> = {
  uygulama: "İki adımlı doğrulama", qr: "Kodu okut", kod: "Kodu yaz", yedek: "Yedek kodlar", bitti: "Doğrulama açık",
};
const ALT: Record<IkiAdimAdimi, string> = {
  uygulama: "Telefonuna bir doğrulama uygulaması kur.",
  qr: "Uygulamada hesap ekle ve QR kodu okut.",
  kod: "Uygulamadaki 6 haneli kodu yaz.",
  yedek: "Telefonun yanında değilse bu kodlarla girersin.",
  bitti: "Girişte uygulamadaki kod istenecek.",
};

/** Profil › Güvenlik: panelin pencere tasarımıyla */
export function IkiAdimPenceresi({ sb, site, eposta, kapat, bitti }: {
  sb: SupabaseClient | null; site: string; eposta: string; kapat: () => void; bitti: () => void;
}) {
  const a = useIkiAdim(sb, bitti);
  const i = IKI_ADIM_SIRASI.indexOf(a.d.adim);
  const kapatVeTemizle = () => { void a.vazgec().finally(kapat); };
  return (
    <AdimliPencere etiket="İki adımlı doğrulama" adim={i} toplam={IKI_ADIM_SIRASI.length} yon={a.d.yon}
      kapat={a.d.adim === "bitti" ? bitti : kapatVeTemizle} geri={a.geri}
      birincil={{ metin: a.birincilMetin, tikla: a.ileri, kapali: a.birincilKapali, mesgul: a.d.mesgul }}>
      {a.d.adim === "bitti" ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 18, paddingTop: 24 }}>
          <span aria-hidden style={{ width: 76, height: 76, borderRadius: 999, background: OB.acik, color: OB.koyu, display: "grid", placeItems: "center", animation: "ssPop .5s ease" }}>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
          </span>
          <AdimBasligi baslik={BASLIK.bitti} alt={ALT.bitti} />
        </div>
      ) : (
        <>
          <AdimBasligi baslik={BASLIK[a.d.adim]} alt={ALT[a.d.adim]} />
          <IkiAdimIcerigi a={a} site={site} eposta={eposta} />
        </>
      )}
    </AdimliPencere>
  );
}

/**
 * Davet kabulü ve zorunlu kurulum: panelin tam sayfa onboarding tasarımıyla. `onceki` verilirse (davet: Profil,
 * Şifre, E-posta) adım çubuğu onlardan devam eder.
 */
export function IkiAdimSayfasi({ sb, site, basHarf, eposta, etiket, onceki = [], cikis, bitti, sonMetin = "Panele git" }: {
  sb: SupabaseClient | null; site: string; basHarf: string; eposta: string; etiket: string;
  onceki?: readonly string[];
  /** son adımın düğmesi (davette akış sürer: "Devam") */
  sonMetin?: string;
  cikis?: { metin: string; tikla: () => void } | null;
  bitti: () => void;
}) {
  const a = useIkiAdim(sb, bitti);
  const adimlar = [...onceki, "Doğrulama", "Yedek kodlar", "Hazır"];
  const i = a.d.adim === "yedek" ? onceki.length + 1 : a.d.adim === "bitti" ? onceki.length + 2 : onceki.length;
  const cik = cikis ? { metin: cikis.metin, tikla: () => { void a.vazgec().finally(cikis.tikla); } } : null;
  return (
    <OnboardingSayfasi etiket={etiket} basHarf={basHarf} adimlar={adimlar} aktif={i} bitti={a.d.adim === "bitti"} icerikAnahtari={a.d.adim}
      cikis={a.d.adim === "bitti" ? null : cik} simge={a.d.adim === "yedek" ? "lock" : a.d.adim === "bitti" ? "target" : "passkey-small@2x"}
      baslik={BASLIK[a.d.adim]} alt={ALT[a.d.adim]} geri={a.geri}
      birincil={{ metin: a.d.adim === "bitti" ? sonMetin : a.birincilMetin, tikla: a.ileri, kapali: a.birincilKapali, mesgul: a.d.mesgul }}>
      {a.d.adim === "bitti" ? null : <IkiAdimIcerigi a={a} site={site} eposta={eposta} ortala />}
    </OnboardingSayfasi>
  );
}

/**
 * Doğrulaması zaten açık bir hesabın oturumu ikinci adımı geçmemişse (ör. davetle var olan hesaba girildi) kod sorulur.
 */
export function IkiAdimKodSayfasi({ sb, basHarf, etiket, cikis, bitti }: {
  sb: SupabaseClient | null; basHarf: string; etiket: string; cikis?: { metin: string; tikla: () => void } | null; bitti: () => void;
}) {
  const [kod, setKod] = React.useState("");
  const [hata, setHata] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const dogrula = async () => {
    if (!sb || mesgul) return;
    if (!/^\d{6}$/.test(kod)) return setHata("6 haneli kodu eksiksiz yaz.");
    setMesgul(true); setHata(null);
    try {
      const { data, error: le } = await sb.auth.mfa.listFactors();
      const f = data?.totp?.[0];
      if (le || !f) throw new Error("Doğrulama uygulaması bulunamadı.");
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: f.id, code: kod });
      if (error) throw error;
      await sb.auth.refreshSession().catch(() => undefined);
      bitti();
    } catch (e) {
      setKod(""); setHata(hataMetni(e)); setMesgul(false);
    }
  };
  return (
    <OnboardingSayfasi etiket={etiket} basHarf={basHarf} adimlar={[]} aktif={0} cikis={cikis} simge="passkey-small@2x"
      baslik="Doğrulama kodu" alt="Doğrulama uygulamandaki 6 haneli kod."
      birincil={{ metin: mesgul ? "Doğrulanıyor…" : "Doğrula", tikla: () => { void dogrula(); }, kapali: kod.length !== 6, mesgul }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 460, margin: "0 auto" }}>
        <input value={kod} onChange={(e) => { setKod(e.target.value.replace(/\D/g, "").slice(0, 6)); setHata(null); }} inputMode="numeric" autoComplete="one-time-code"
          maxLength={6} placeholder="••••••" aria-label="6 haneli kod" autoFocus onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void dogrula(); } }}
          style={{ height: 72, borderRadius: 16, border: `1px solid ${hata ? OB.kirmizi : OB.cizgi}`, fontSize: 32, fontWeight: 700, textAlign: "center", letterSpacing: ".4em",
            outline: "none", minWidth: 0, fontFamily: "ui-monospace,SFMono-Regular,Menlo,monospace", color: OB.yazi }} />
        <Hata metin={hata} />
      </div>
    </OnboardingSayfasi>
  );
}
