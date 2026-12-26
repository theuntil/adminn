"use client";
/**
 * 30y/66 — EKİBE DAVET: panelin TEK davet ekranı, tam sayfa onboarding (OnboardingSayfasi). Yazarlar › Yazar ekle,
 * Ekip › Davet, Mail › Personel davet et ve Kullanıcılar aynı ekranı açar (66: açılır pencere ve prototipin ayrı
 * davet ekranı kalktı; davetlinin ekranının önizlemesi yok).
 *   Kişi (e-posta) → Rol (veritabanındaki roller, kartlar) → Kurumsal e-posta (posta sunucusu bağlıysa) → Gönderildi.
 * Uçlar: admin_davet_kurumsal (alan adı denetimi ve davete bağlama), admin_davet_olustur (davet + davet postası).
 * Bağlantı yalnız bu ekranda görünür (sunucunun ürettiği gerçek bağlantı). Esc kapatır.
 */
import React from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

import { hataMetni, type VeriHatasi } from "@/lib/hata";
import type { RolTanimi } from "@/lib/ekip";
import {
  davetAdimlari, davetEpostaHatasi, davetYerelHatasi, ilkRol, ROL_SIMGESI, ROL_SIMGESI_OZEL, type DavetPostaTuru,
} from "@/lib/davet-akisi";
import { radyoOklari, SecimKarti } from "@/components/admin/ortak/AdimliPencere";
import { OnboardingSayfasi } from "@/components/admin/ortak/OnboardingSayfasi";
import type { DavetAdimi } from "@/lib/davet-akisi";

export interface DavetApi {
  sb: () => SupabaseClient | null;
  toast: (tur: "success" | "error" | "info", baslik: string, metin?: string | Error) => void;
}

export interface DavetSonucu {
  eposta: string; rol: string; rolAdi: string; baglanti: string; kuyrukta: boolean; posta: DavetPostaTuru; yerel: string;
}

const R = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", kul: "var(--kb-notr, #EDF0EA)", gri: "#454745", soluk: "#6A6C6A", cizgi: "#C9CCC5", kirmizi: "#A11F26", zemin: "var(--kb-notr-acik, #F6F7F4)" };

const POSTA_SECENEK: Array<{ k: DavetPostaTuru; ad: string; aciklama: string; simge: string }> = [
  { k: "yok", ad: "Açılmasın", aciklama: "Yalnız panele girer.", simge: "M5 12h14" },
  { k: "secsin", ad: "Kendisi seçsin", aciklama: "Daveti kabul ederken adresini seçer.", simge: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" },
  { k: "sabit", ad: "Ben belirleyeyim", aciklama: "Adresi şimdi sen yazarsın.", simge: "M4 20h4L19 9l-4-4L4 16z" },
];

const girdi = (hatali: boolean): React.CSSProperties => ({
  height: 56, padding: "0 18px", borderRadius: 16, border: `1.5px solid ${hatali ? R.kirmizi : R.cizgi}`, fontSize: 17, outline: "none", width: "100%",
  fontFamily: "inherit", color: "#0E0F0C", background: "#fff", transition: "border-color .15s",
});

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));

async function panoya(metin: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(metin); return true; } catch { return false; }
}

/** adım çubuğundaki adlar ve 3B simgeler */
const ADIM_ADI: Record<DavetAdimi, string> = { eposta: "Kişi", rol: "Rol", posta: "E-posta", bitti: "Gönder" };
const ADIM_SIMGESI: Record<DavetAdimi, string> = { eposta: "briefcase", rol: "gear", posta: "plane", bitti: "heart" };

export default function DavetAkisi({ api, roller, kapat, bitti, alinmis = [], istenenRol, ilkPosta = "yok" }: {
  api: DavetApi;
  /** verilebilecek roller (atanabilir olanlar gösterilir) */
  roller: readonly RolTanimi[];
  kapat: () => void;
  /** davet oluştu (liste tazelensin) */
  bitti?: (s: DavetSonucu) => void;
  /** sunucuda kullanımdaki yerel adlar ("Ben belirleyeyim" denetimi) */
  alinmis?: readonly string[];
  istenenRol?: string | null;
  /** kurumsal posta adımının ilk seçimi (Mail'den açılınca "Kendisi seçsin") */
  ilkPosta?: DavetPostaTuru;
}) {
  const verilebilir = React.useMemo(() => roller.filter((r) => r.atanabilir && r.kod !== "okur"), [roller]);
  const [alanAdi, setAlanAdi] = React.useState<string | null | undefined>(undefined);
  const [eposta, setEposta] = React.useState("");
  const [rol, setRol] = React.useState(() => ilkRol(verilebilir.map((r) => r.kod), istenenRol));
  const [posta, setPosta] = React.useState<DavetPostaTuru>(ilkPosta);
  const [yerel, setYerel] = React.useState("");
  const [adim, setAdim] = React.useState(0);
  const [denendi, setDenendi] = React.useState(false);
  const [gonderiliyor, setGonderiliyor] = React.useState(false);
  const [sunucuHatasi, setSunucuHatasi] = React.useState<string | null>(null);
  const [sonuc, setSonuc] = React.useState<DavetSonucu | null>(null);
  const kapandi = React.useRef(false);
  const epostaGirdisi = React.useRef<HTMLInputElement | null>(null);
  React.useEffect(() => () => { kapandi.current = true; }, []);

  /* roller sonradan gelirse (Mail ilk açılışta yükler) seçim boşsa doldurulur */
  React.useEffect(() => {
    if (!rol || !verilebilir.some((r) => r.kod === rol)) setRol(ilkRol(verilebilir.map((r) => r.kod), istenenRol));
  }, [verilebilir, rol, istenenRol]);

  /* kurumsal posta açık mı (posta sunucusunun alan adı): davet yokken uç yalnız denetler */
  React.useEffect(() => {
    const sb = api.sb();
    if (!sb) { setAlanAdi(null); return; }
    void sb.rpc("admin_davet_kurumsal", { p_davet: null, p_tur: "secsin", p_yerel: null }).then(({ data, error }) => {
      if (kapandi.current) return;
      const a = !error && data && typeof (data as { alan_adi?: unknown }).alan_adi === "string" ? (data as { alan_adi: string }).alan_adi : null;
      setAlanAdi(a);
    }, () => { if (!kapandi.current) setAlanAdi(null); });
  }, [api]);

  const adimlar = davetAdimlari(!!alanAdi);
  const kod = sonuc ? "bitti" : adimlar[Math.min(adim, adimlar.length - 2)]!;
  const sira = sonuc ? adimlar.length - 1 : Math.min(adim, adimlar.length - 2);
  const rolTanimi = verilebilir.find((r) => r.kod === rol) ?? null;
  const epostaHata = davetEpostaHatasi(eposta);
  const yerelHata = posta === "sabit" ? davetYerelHatasi(yerel, alinmis) : null;

  const git = (i: number) => { setAdim(i); setDenendi(false); setSunucuHatasi(null); };
  const sonGirdiAdimi = adimlar.length - 2;

  const gonder = async () => {
    if (gonderiliyor) return;
    const sb = api.sb();
    if (!sb || epostaHata || !rolTanimi || yerelHata) return;
    setGonderiliyor(true); setSunucuHatasi(null);
    try {
      const e = eposta.trim().toLowerCase();
      const { data, error } = await sb.rpc("admin_davet_olustur", { p_eposta: e, p_rol: rol, p_taban: window.location.origin });
      if (error) throw error;
      const d = (data ?? {}) as { id?: unknown; baglanti?: unknown; mail_kuyrukta?: unknown };
      const tur: DavetPostaTuru = alanAdi ? posta : "yok";
      if (typeof d.id === "string" && tur !== "yok") {
        const { error: e2 } = await sb.rpc("admin_davet_kurumsal", { p_davet: d.id, p_tur: tur, p_yerel: tur === "sabit" ? yerel.trim().toLowerCase() : null });
        if (e2) api.toast("error", "Davet gitti ama kurumsal e-posta ayarlanamadı", hata(e2));
      }
      const s: DavetSonucu = { eposta: e, rol, rolAdi: rolTanimi.ad, baglanti: typeof d.baglanti === "string" ? d.baglanti : "", kuyrukta: d.mail_kuyrukta === true,
        posta: tur, yerel: tur === "sabit" ? yerel.trim().toLowerCase() : "" };
      /* pencere bu arada kapandıysa da liste tazelensin (davet oluştu) */
      bitti?.(s);
      if (kapandi.current) return;
      setSonuc(s);
    } catch (x) {
      if (kapandi.current) return;
      const m = hata(x);
      /* kayıtlı hesap ya da geçersiz adres: düzeltilecek yer e-posta adımı */
      if (/e-?posta|hesap var/i.test(m)) setAdim(0);
      setSunucuHatasi(m);
    } finally {
      if (!kapandi.current) setGonderiliyor(false);
    }
  };

  const ilerle = () => {
    setDenendi(true);
    if (kod === "eposta" && epostaHata) return;
    if (kod === "rol" && !rolTanimi) return;
    if (kod === "posta" && yerelHata) return;
    if (sira >= sonGirdiAdimi) { void gonder(); return; }
    git(sira + 1);
  };

  const basaDon = () => {
    setSonuc(null); setEposta(""); setYerel(""); setPosta(ilkPosta); setDenendi(false); setSunucuHatasi(null);
    setAdim(0);
  };

  /* Esc kapatır (gönderirken değil); e-posta adımında kutu odakta */
  React.useEffect(() => {
    const tus = (e: KeyboardEvent) => { if (e.key === "Escape" && !gonderiliyor) { e.preventDefault(); kapat(); } };
    window.addEventListener("keydown", tus);
    return () => window.removeEventListener("keydown", tus);
  }, [gonderiliyor, kapat]);
  React.useEffect(() => {
    if (kod !== "eposta") return;
    const t = window.setTimeout(() => epostaGirdisi.current?.focus(), 60);
    return () => window.clearTimeout(t);
  }, [kod]);

  /* ── adımlar ── */
  let icerik: React.ReactNode;
  if (kod === "eposta") {
    const goster = denendi && epostaHata;
    icerik = (
      <>
        <label style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 14, fontWeight: 600 }}>
          E-posta adresi
          <input ref={epostaGirdisi} type="email" inputMode="email" autoComplete="off" spellCheck={false} value={eposta} maxLength={254} placeholder="ad@alanadi.com"
            onChange={(e) => { setEposta(e.target.value); setSunucuHatasi(null); }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ilerle(); } }}
            style={girdi(!!goster || !!sunucuHatasi)} aria-invalid={!!goster || !!sunucuHatasi} />
        </label>
        {goster ? <span role="alert" style={{ fontSize: 14, color: R.kirmizi }}>{epostaHata}</span> : null}
        {sunucuHatasi ? <span role="alert" style={{ fontSize: 14, color: R.kirmizi }}>{sunucuHatasi}</span> : null}
      </>
    );
  } else if (kod === "rol") {
    icerik = (
      <>
        {verilebilir.length ? (
          <div role="radiogroup" aria-label="Rol" className="kb-kart-izgara" onKeyDown={radyoOklari} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 210px), 1fr))", gap: 12 }}>
            {verilebilir.map((r) => (
              <SecimKarti key={r.kod} secili={rol === r.kod} sec={() => setRol(r.kod)} ad={r.ad} aciklama={r.aciklama || undefined}
                simge={ROL_SIMGESI[r.kod] ?? ROL_SIMGESI_OZEL} />
            ))}
          </div>
        ) : (
          <span style={{ fontSize: 15, color: R.gri, textAlign: "center" }}>Verebileceğin bir rol yok.</span>
        )}
        {sunucuHatasi ? <span role="alert" style={{ fontSize: 14, color: R.kirmizi }}>{sunucuHatasi}</span> : null}
      </>
    );
  } else if (kod === "posta") {
    const gosterYerel = posta === "sabit" && (denendi || yerel.trim() !== "") && yerelHata;
    icerik = (
      <>
        <div role="radiogroup" aria-label="Kurumsal e-posta" onKeyDown={radyoOklari} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 170px), 1fr))", gap: 12 }}>
          {POSTA_SECENEK.map((o) => (
            <SecimKarti key={o.k} secili={posta === o.k} sec={() => setPosta(o.k)} ad={o.ad} aciklama={o.aciklama} simge={o.simge} />
          ))}
        </div>
        {posta === "sabit" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, animation: "kbAdimIleri .25s ease" }}>
            <div style={{ display: "flex", alignItems: "stretch", height: 56, borderRadius: 16, border: `1.5px solid ${gosterYerel ? R.kirmizi : R.cizgi}`, overflow: "hidden" }}>
              <input value={yerel} aria-label="Adres" placeholder="ad.soyad" autoComplete="off" spellCheck={false} maxLength={50}
                onChange={(e) => setYerel(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ""))}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ilerle(); } }}
                style={{ flex: 1, minWidth: 0, border: "none", outline: "none", padding: "0 18px", fontSize: 17, fontFamily: "inherit" }} />
              <span style={{ display: "flex", alignItems: "center", padding: "0 16px", background: R.kul, color: R.gri, fontSize: 15, whiteSpace: "nowrap", maxWidth: "55%", overflow: "hidden", textOverflow: "ellipsis" }}>@{alanAdi}</span>
            </div>
            {gosterYerel ? <span role="alert" style={{ fontSize: 14, color: R.kirmizi }}>{yerelHata}</span> : null}
          </div>
        ) : null}
        {sunucuHatasi ? <span role="alert" style={{ fontSize: 14, color: R.kirmizi }}>{sunucuHatasi}</span> : null}
      </>
    );
  } else {
    const s = sonuc!;
    icerik = (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 14 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
          {[s.rolAdi, s.posta === "sabit" ? `${s.yerel}@${alanAdi ?? ""}` : s.posta === "secsin" ? "Adresini seçecek" : null, "7 gün geçerli"].filter(Boolean).map((x) => (
            <span key={x} style={{ height: 30, padding: "0 14px", borderRadius: 999, background: R.kul, color: R.koyu, fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center" }}>{x}</span>
          ))}
        </div>
        <span style={{ fontSize: 14, color: s.kuyrukta ? R.soluk : "#6B4500" }}>{s.kuyrukta ? "Davet e-postası gönderiliyor." : "E-posta gönderilmedi; bağlantıyı kendin ilet."}</span>
        {s.baglanti ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: 6, paddingLeft: 16, borderRadius: 999, background: R.zemin, border: "1px solid #E8EAE5", boxSizing: "border-box" }}>
            <input readOnly value={s.baglanti} aria-label="Davet bağlantısı" title={s.baglanti} onFocus={(e) => e.currentTarget.select()}
              style={{ flex: 1, minWidth: 0, fontSize: 13, color: R.gri, border: "none", outline: "none", background: "transparent", fontFamily: "inherit", textOverflow: "ellipsis", padding: 0 }} />
            <button type="button" onClick={() => void panoya(s.baglanti).then((ok) => api.toast(ok ? "success" : "error", ok ? "Bağlantı kopyalandı" : "Kopyalanamadı", ok ? undefined : "Bağlantıyı elle seçip kopyala"))}
              style={{ height: 40, padding: "0 18px", borderRadius: 999, border: "none", background: R.koyu, color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer", flex: "none" }}>Kopyala</button>
          </div>
        ) : null}
      </div>
    );
  }

  const sonAdim = sira >= sonGirdiAdimi;
  const baslik = kod === "eposta" ? "Kimi davet ediyorsun?" : kod === "rol" ? "Rolü ne olsun?" : kod === "posta" ? "Kurumsal e-posta" : "Davet gönderildi";
  const alt = kod === "rol" ? eposta.trim().toLowerCase() : kod === "posta" ? `@${alanAdi ?? ""} adresi açılsın mı?` : kod === "bitti" && sonuc ? sonuc.eposta : undefined;
  return (
    <OnboardingSayfasi etiket="Ekibe davet" adimlar={adimlar.map((a) => ADIM_ADI[a])} aktif={sira} bitti={!!sonuc}
      cikis={{ metin: sonuc ? "Kapat" : "Vazgeç", tikla: kapat }} simge={ADIM_SIMGESI[kod]} baslik={baslik} alt={alt}
      geri={!sonuc && sira > 0 && !gonderiliyor ? () => git(sira - 1) : null}
      bag={sonuc ? { metin: "Başka davet", tikla: basaDon } : null}
      birincil={sonuc ? { metin: "Bitti", tikla: kapat } : {
        metin: gonderiliyor ? "Gönderiliyor…" : sonAdim ? "Daveti gönder" : "Devam", tikla: ilerle, mesgul: gonderiliyor,
        kapali: (kod === "rol" && !verilebilir.length) || (sonAdim && alanAdi === undefined),
      }}>
      <div style={{ width: "100%", maxWidth: 600, margin: "0 auto", display: "flex", flexDirection: "column", gap: 14 }}>{icerik}</div>
    </OnboardingSayfasi>
  );
}
