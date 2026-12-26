"use client";
/**
 * Ayarlar › E-posta (39) — e-postaların tasarımı ve GERÇEK önizlemesi.
 *
 *   EpostaSablonlari     Şablonlar sekmesi: bütün sistem postaları konularına göre gruplu; her satırda 3B simge, önem tonu
 *                        (bilgi sarı · başarılı yeşil · önemli kırmızı), Önizle; metni panelde yazılanlarda Düzenle ve
 *                        aç/kapat (mail_templates). Düzenleyicide Önizle, Bana deneme gönder, Kaydet.
 *   EpostaRaporOnizleme  Günlük özet sekmesindeki önizleme: gerçek rapor (bugünün sayıları, seçili bölümler).
 *   OnizlemePenceresi    Önizleme penceresi (masaüstü/telefon, açık/koyu, iki hâlli postada hâl seçimi).
 *
 * Şeridin rengi ve simgesi OTOMATİK (40): postanın konusuna ve önemine göre botta seçilir; panelde ayarı yok.
 *
 * Önizlemeyi e-posta işçisi çizer (gönderilen postayla aynı çizim): panel ister (admin_mail_onizle), işçi bir sonraki
 * turda çizer, panel okur (admin_mail_onizleme). Çerçeve betiksiz (sandbox); hiçbir şey gönderilmez.
 */
import React from "react";

import {
  cerceveBelgesi, GRUP_ADI, istekGovdesi, konuMetni, onizlemeBekle, POSTA_TURLERI, seritAdresi, simgeAdresi,
  TON_BILGISI, type OnizlemeIstegi, type OnizlemeSonucu, type PostaGrubu, type PostaSimgesi, type PostaTonu, type PostaTuru,
} from "@/lib/posta-onizleme";
import { Anahtar } from "@/components/admin/bildirim/ortak";
import { baslikStili, Donen, dugme, girdi, hata, PostaStili, R, sbAl, Uyari, useMesgul, useSabitPostaApi, type PostaApi } from "./ortak";

/* ── veri ─────────────────────────────────────────────────────────── */

interface DbSablon {
  anahtar: string;
  label: string;
  aciklama: string;
  degiskenler: string[];
  kapatilir: boolean;
  acik: boolean;
}

function sablonlariOku(db: unknown): DbSablon[] {
  const e = db && typeof db === "object" ? (db as { eposta?: { sablonlar?: unknown } }).eposta : null;
  const l = Array.isArray(e?.sablonlar) ? e.sablonlar : [];
  return l.flatMap((x): DbSablon[] => {
    if (!x || typeof x !== "object") return [];
    const o = x as Record<string, unknown>;
    if (typeof o.anahtar !== "string" || o.anahtar === "login_code") return [];
    return [{
      anahtar: o.anahtar,
      label: typeof o.label === "string" && o.label.trim() ? o.label : o.anahtar,
      aciklama: typeof o.aciklama === "string" ? o.aciklama : "",
      degiskenler: Array.isArray(o.degiskenler) ? o.degiskenler.filter((v): v is string => typeof v === "string") : [],
      kapatilir: o.kapatilir !== false,
      acik: o.is_active !== false,
    }];
  });
}

function gonderenOku(db: unknown): string {
  const d = (db && typeof db === "object" ? db : {}) as { eposta?: { cfg?: Record<string, unknown> }; settings?: { siteName?: unknown } };
  const c = d.eposta?.cfg ?? {};
  const ad = [c.sys_from_name, c.from_name, d.settings?.siteName].find((x): x is string => typeof x === "string" && !!x.trim()) ?? "";
  const adres = typeof c.from_email === "string" ? c.from_email : "";
  return ad && adres ? `${ad} <${adres}>` : ad || adres;
}

/* ── küçük parçalar ───────────────────────────────────────────────── */

export function TonCipi({ ton, metin }: { ton: PostaTonu; metin?: string }) {
  const t = TON_BILGISI[ton];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 24, padding: "0 10px 0 4px", borderRadius: 999, background: t.zemin,
      color: t.yazi, fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", flex: "none" }}>
      <span aria-hidden style={{ width: 16, height: 16, borderRadius: 999, backgroundImage: `url(${seritAdresi(ton)})`, backgroundSize: "cover",
        backgroundPosition: "center", backgroundColor: t.renk, flex: "none" }} />
      {metin || t.ad}
    </span>
  );
}

/** 3B simge (süs: ekran okuyucuya kapalı; küçük yerel görsel, arka plan olarak) */
function Simge({ simge, ton, boyut = 48 }: { simge: PostaSimgesi; ton: PostaTonu | null; boyut?: number }) {
  return (
    <span aria-hidden style={{ width: boyut, height: boyut, borderRadius: Math.round(boyut * 0.3), background: ton ? TON_BILGISI[ton].zemin : "transparent",
      display: "grid", placeItems: "center", flex: "none" }}>
      <span style={{ width: Math.round(boyut * 0.8), height: Math.round(boyut * 0.8), backgroundImage: `url(${simgeAdresi(simge)})`, backgroundSize: "contain",
        backgroundRepeat: "no-repeat", backgroundPosition: "center" }} />
    </span>
  );
}

type Secenek<T extends string> = { k: T; ad: React.ReactNode; etiket?: string };

function Bolmeli<T extends string>({ secenekler, deger, degis, etiket }: { secenekler: readonly Secenek<T>[]; deger: T; degis: (k: T) => void; etiket: string }) {
  return (
    <div role="radiogroup" aria-label={etiket} style={{ display: "inline-flex", gap: 2, padding: 3, borderRadius: 999, background: R.yuzey, flex: "none", maxWidth: "100%", overflowX: "auto" }}>
      {secenekler.map((s) => {
        const sec = s.k === deger;
        return (
          <button key={s.k} type="button" role="radio" aria-checked={sec} aria-label={s.etiket} onClick={() => degis(s.k)}
            style={{ height: 32, padding: "0 12px", borderRadius: 999, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap",
              fontFamily: "inherit", background: sec ? R.koyu : "transparent", color: sec ? "#fff" : R.koyu, display: "inline-flex", alignItems: "center", gap: 6 }}>
            {s.ad}
          </button>
        );
      })}
    </div>
  );
}

/* ── önizleme çerçevesi ───────────────────────────────────────────── */

type Hal = OnizlemeSonucu | { tur: "bekliyor" };

/**
 * İsteği gönderir, işçinin çizimini bekler. İstek gövdesi (JSON), `ek` (ör. raporun seçili bölümleri) ya da "Yenile"
 * değişince yeniden ister; eski isteğin sonucu yeni isteğe yazılmaz.
 */
function useOnizleme(api: PostaApi | null, istek: OnizlemeIstegi, ek = ""): { hal: Hal; yenile: () => void } {
  const [sayac, setSayac] = React.useState(0);
  const govdeJson = JSON.stringify(istekGovdesi(istek));
  const anahtar = `${govdeJson}#${ek}#${sayac}`;
  const [sonuc, setSonuc] = React.useState<{ anahtar: string; hal: Hal } | null>(null);
  React.useEffect(() => {
    if (!api) return undefined;
    let iptal = false;
    void (async () => {
      let hal: Hal;
      try {
        const sb = sbAl(api);
        const { data, error } = await sb.rpc("admin_mail_onizle", { p: JSON.parse(govdeJson) as Record<string, unknown> });
        if (error) throw new Error(hata(error));
        const id = String(data ?? "");
        if (!id) throw new Error("Önizleme istenemedi");
        const r = await onizlemeBekle(async () => {
          const { data: d, error: e } = await sb.rpc("admin_mail_onizleme", { p_id: id });
          if (e) throw new Error(hata(e));
          return d;
        }, { iptal: () => iptal });
        if (!r) return;
        hal = r;
      } catch (e) {
        hal = { tur: "hata", metin: hata(e) };
      }
      if (!iptal) setSonuc({ anahtar, hal });
    })();
    return () => { iptal = true; };
  }, [api, anahtar, govdeJson]);
  const hal: Hal = sonuc && sonuc.anahtar === anahtar ? sonuc.hal : { tur: "bekliyor" };
  return { hal, yenile: () => setSayac((x) => x + 1) };
}

function Cerceve({ hal, yenile, telefon, koyu, yukseklik }: { hal: Hal; yenile: () => void; telefon: boolean; koyu: boolean; yukseklik: string }) {
  const cerceveZemin = koyu ? "#1B1C19" : R.zemin;
  if (hal.tur !== "hazir") {
    return (
      <div style={{ minHeight: 220, borderRadius: 20, background: R.zemin, display: "grid", placeItems: "center", padding: 24 }}>
        {hal.tur === "bekliyor" ? (
          <span role="status" style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 14, color: R.gri, textAlign: "center" }}>
            <Donen /> Önizleme hazırlanıyor — e-posta işçisi birkaç saniye içinde çizer.
          </span>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 460, width: "100%" }}>
            <Uyari ton={hal.tur === "hata" ? "kirmizi" : "sari"}>
              {hal.tur === "isci_yok"
                ? "E-posta işçisi çalışmıyor. Önizlemeyi haber botu çizer; bot kapalıysa ya da veritabanına bağlanamıyorsa gelmez. Servisler sayfasından botun durumuna bakın."
                : hal.tur === "zaman_asimi"
                  ? "Önizleme 25 saniyede gelmedi; bot meşgul olabilir. Yeniden deneyin."
                  : `Önizleme çizilemedi: ${hal.metin}`}
            </Uyari>
            <button type="button" onClick={yenile} style={{ ...dugme("ikincil", true), alignSelf: "flex-start" }}>Yeniden dene</button>
          </div>
        )}
      </div>
    );
  }
  return (
    <div style={{ borderRadius: 20, background: cerceveZemin, display: "flex", justifyContent: "center", padding: telefon ? "16px 8px" : 0, overflow: "hidden" }}>
      <iframe title="E-posta önizlemesi" sandbox="allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer"
        srcDoc={cerceveBelgesi(hal.html, { koyu })}
        style={{ width: telefon ? 375 : "100%", maxWidth: "100%", height: yukseklik, border: telefon ? `1px solid ${koyu ? "#33352F" : R.cizgi}` : "none",
          borderRadius: telefon ? 28 : 20, background: koyu ? "#0E0F0C" : "#fff", colorScheme: koyu ? "dark" : "light", display: "block" }} />
    </div>
  );
}

type Genislik = "masa" | "telefon";
type Tema = "acik" | "koyu";

const GENISLIKLER: readonly Secenek<Genislik>[] = [{ k: "masa", ad: "Masaüstü" }, { k: "telefon", ad: "Telefon" }];
const TEMALAR: readonly Secenek<Tema>[] = [{ k: "acik", ad: "Açık" }, { k: "koyu", ad: "Koyu" }];

/** Araç çubuğu + çerçeve (pencerede ve Günlük özet sekmesinde ortak) */
function OnizlemeGovdesi({ api, istek, tur, yukseklik, ust, ek }: {
  api: PostaApi | null; istek: OnizlemeIstegi; tur: PostaTuru | null; yukseklik: string; ust?: React.ReactNode; ek?: string;
}) {
  const [genislik, setGenislik] = React.useState<Genislik>("masa");
  const [tema, setTema] = React.useState<Tema>("acik");
  const haller = tur && tur.haller.length > 1 ? tur.haller : null;
  const [durum, setDurum] = React.useState<string>(istek.durum || haller?.[0]?.k || "");
  const asil = React.useMemo<OnizlemeIstegi>(() => ({ ...istek, ...(durum ? { durum } : {}) }), [istek, durum]);
  const { hal, yenile } = useOnizleme(api, asil, ek);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {ust}
        {haller ? (
          <Bolmeli etiket="Postanın hâli" deger={durum} degis={setDurum}
            secenekler={haller.map((h) => ({ k: h.k, ad: <><span aria-hidden style={{ width: 10, height: 10, borderRadius: 999, background: TON_BILGISI[h.ton].renk }} />{h.ad}</> }))} />
        ) : null}
        <Bolmeli etiket="Genişlik" deger={genislik} degis={setGenislik} secenekler={GENISLIKLER} />
        <Bolmeli etiket="Tema" deger={tema} degis={setTema} secenekler={TEMALAR} />
        <button type="button" onClick={yenile} aria-label="Önizlemeyi yenile" title="Yenile" style={{ ...dugme("ikincil", true), width: 36, padding: 0, display: "grid", placeItems: "center" }}>
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" /></svg>
        </button>
      </div>
      {hal.tur === "hazir" ? (
        <div style={{ display: "flex", gap: 8, alignItems: "baseline", fontSize: 14, minWidth: 0 }}>
          <span style={{ color: R.soluk, flex: "none" }}>Konu</span>
          <strong style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }}>{konuMetni(hal.konu)}</strong>
        </div>
      ) : null}
      <Cerceve hal={hal} yenile={yenile} telefon={genislik === "telefon"} koyu={tema === "koyu"} yukseklik={yukseklik} />
    </div>
  );
}

/** Kendi katmanında pencere: Esc yalnız en üstteki pencereyi kapatır (iç içe düzenleyici + önizleme) */
function Katman({ etiket, kapat, genislik, children, alt, ust = 80 }: {
  etiket: string; kapat: () => void; genislik: number; children: React.ReactNode; alt?: React.ReactNode; ust?: number;
}) {
  const kutu = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    const onceki = document.activeElement as HTMLElement | null;
    kutu.current?.focus({ preventScroll: true });
    return () => { onceki?.focus?.(); };
  }, []);
  return (
    <div onMouseDown={(e) => { if (e.target === e.currentTarget) kapat(); }}
      style={{ position: "fixed", inset: 0, zIndex: ust, background: "rgba(14,15,12,.45)", display: "grid", placeItems: "center", padding: 16, animation: "fadeIn .18s ease" }}>
      <div ref={kutu} role="dialog" aria-modal="true" aria-label={etiket} tabIndex={-1}
        onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); kapat(); } }}
        style={{ width: `min(${genislik}px, 100%)`, maxHeight: "calc(100dvh - 32px)", background: "#fff", borderRadius: 32, display: "flex", flexDirection: "column",
          overflow: "hidden", outline: "none", boxShadow: "0 30px 80px rgba(14,15,12,.25)", animation: "modalIn .28s cubic-bezier(.2,.9,.3,1.1)", color: R.yazi }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 20px 0 28px", flex: "none" }}>
          <h2 style={{ ...baslikStili, fontSize: 24, flex: 1, minWidth: 0 }}>{etiket}</h2>
          <button type="button" aria-label="Kapat" onClick={kapat}
            style={{ width: 40, height: 40, borderRadius: 999, border: "none", background: R.yuzey, color: R.koyu, display: "grid", placeItems: "center", cursor: "pointer", flex: "none" }}>
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "16px 28px 20px", display: "flex", flexDirection: "column", gap: 16 }}>{children}</div>
        {alt ? <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", flexWrap: "wrap", padding: "0 28px 24px", flex: "none" }}>{alt}</div> : null}
      </div>
    </div>
  );
}

export function OnizlemePenceresi({ api, istek, kapat, ust }: { api: PostaApi | null; istek: OnizlemeIstegi; kapat: () => void; ust?: number }) {
  const tur = POSTA_TURLERI.find((t) => t.anahtar === istek.anahtar) ?? null;
  return (
    <Katman etiket={`${tur?.ad ?? "E-posta"} · önizleme`} kapat={kapat} genislik={860} ust={ust}>
      <OnizlemeGovdesi api={api} istek={istek} tur={tur} yukseklik="min(64dvh, 760px)" />
      <span style={{ fontSize: 13, color: R.soluk, lineHeight: 1.5 }}>
        Gönderilen postayla aynı çizim; kişi adı senin adın, kod ve cihaz gibi değerler örnek. Gmail ve Outlook tanımadığı göndericide görselleri
        ilk açılışta gizleyebilir: şerit o zaman düz renkte kalır.
      </span>
    </Katman>
  );
}

/* ── şablon düzenleyici ───────────────────────────────────────────── */

interface Duzen { anahtar: string; ad: string; konu: string; govde: string; degiskenler: string[] }

function SablonDuzenleyici({ api, d, gonderen, kapat, onizle }: {
  api: PostaApi; d: Duzen; gonderen: string; kapat: () => void; onizle: (i: OnizlemeIstegi) => void;
}) {
  const [konu, setKonu] = React.useState(d.konu);
  const [govde, setGovde] = React.useState(d.govde);
  const metin = React.useRef<HTMLTextAreaElement | null>(null);
  /* imlecin son yeri (değişken düğmesine basınca metin alanı odağı kaybeder); hiç dokunulmadıysa sona eklenir */
  const imlec = React.useRef<[number, number] | null>(null);
  const [mesgul, calistir] = useMesgul();
  const bos = (): string | null => (!konu.trim() ? "Konu boş olamaz" : !govde.trim() ? "Metin boş olamaz" : null);
  const ekle = (v: string) => {
    const t = metin.current;
    const [bas, son] = imlec.current ?? [govde.length, govde.length];
    const ara = bas > 0 && !/\s$/.test(govde.slice(0, bas)) ? " " : "";
    const yeni = govde.slice(0, bas) + ara + v + govde.slice(son);
    const yer = bas + ara.length + v.length;
    imlec.current = [yer, yer];
    setGovde(yeni);
    requestAnimationFrame(() => { if (t) { t.focus(); t.setSelectionRange(yer, yer); } });
  };
  const kaydet = () => void calistir(async () => {
    const e = bos();
    if (e) { api.toast("error", e); return; }
    const { error } = await sbAl(api).rpc("admin_mail_template_save", { p: { anahtar: d.anahtar, locale: "tr", konu: konu.trim(), govde: govde.trim() } });
    if (error) { api.toast("error", "Şablon kaydedilemedi", hata(error)); return; }
    api.toast("success", "Şablon kaydedildi", d.ad);
    kapat();
    await Promise.resolve(api.yenile());
  });
  const dene = () => void calistir(async () => {
    const e = bos();
    if (e) { api.toast("error", e); return; }
    const { data, error } = await sbAl(api).rpc("admin_mail_template_deneme", { p_anahtar: d.anahtar, p_konu: konu.trim(), p_govde: govde.trim() });
    if (error) { api.toast("error", "Deneme gönderilemedi", hata(error)); return; }
    const ep = data && typeof data === "object" ? (data as { eposta?: unknown }).eposta : null;
    api.toast("success", "Deneme e-postası kuyruğa alındı", typeof ep === "string" ? ep : "");
  });
  return (
    <Katman etiket={d.ad} kapat={kapat} genislik={720} ust={75}
      alt={<>
        <button type="button" style={dugme("ikincil")} onClick={() => { const e = bos(); if (e) { api.toast("error", e); return; } onizle({ anahtar: d.anahtar, konu, govde }); }}>Önizle</button>
        <button type="button" style={dugme("ikincil")} disabled={mesgul} onClick={dene}>Bana deneme gönder</button>
        <span style={{ flex: 1 }} />
        <button type="button" style={dugme("ikincil")} onClick={kapat}>Vazgeç</button>
        <button type="button" style={{ ...dugme("ana"), opacity: mesgul ? 0.6 : 1 }} disabled={mesgul} onClick={kaydet}>{mesgul ? "Kaydediliyor…" : "Kaydet"}</button>
      </>}>
      {gonderen ? <span style={{ fontSize: 14, color: R.gri, marginTop: -8 }}>Gönderen: {gonderen}</span> : null}
      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>Konu</span>
        <input value={konu} onChange={(e) => setKonu(e.target.value)} maxLength={300} className="kbp-girdi" style={girdi(!konu.trim())} />
      </label>
      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>Metin</span>
        <textarea ref={metin} value={govde} onChange={(e) => setGovde(e.target.value)} rows={10} className="kbp-girdi"
          onSelect={(e) => { imlec.current = [e.currentTarget.selectionStart, e.currentTarget.selectionEnd]; }}
          style={{ ...girdi(!govde.trim()), height: "auto", padding: 14, lineHeight: 1.6, resize: "vertical", fontSize: 14 }} />
      </label>
      {d.degiskenler.length ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontSize: 13, color: R.soluk }}>Değişken eklemek için dokun (imlecin olduğu yere girer)</span>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {d.degiskenler.map((v) => (
              <button key={v} type="button" onClick={() => ekle(`{{${v}}}`)}
                style={{ height: 32, padding: "0 12px", borderRadius: 999, border: "none", background: R.yesilZemin, color: R.koyu, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
                {`{{${v}}}`}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <span style={{ fontSize: 13, color: R.soluk, lineHeight: 1.5 }}>
        Başlık, şerit, logo, düğme ve altbilgi tasarımdan gelir; burada yazdığın metin gövdeye girer. İlk satırdaki &quot;Merhaba {"{{ad}}"},&quot;
        selam satırına dönüşür.
      </span>
    </Katman>
  );
}

/* ── Şablonlar sekmesi ───────────────────────────────────────────── */

const GRUPLAR: readonly PostaGrubu[] = ["hesap", "ekip", "bulten", "bildirim"];

export function EpostaSablonlari(props: { db?: unknown; api?: unknown }) {
  const api = useSabitPostaApi(props.api);
  const sablonlar = sablonlariOku(props.db);
  const gonderen = gonderenOku(props.db);
  const [onizleme, setOnizleme] = React.useState<OnizlemeIstegi | null>(null);
  const [duzen, setDuzen] = React.useState<Duzen | null>(null);
  const [isleniyor, setIsleniyor] = React.useState<string | null>(null);
  if (!api) return null;

  const dbSatiri = (k: string) => sablonlar.find((s) => s.anahtar === k) ?? null;
  const acikSayi = sablonlar.filter((s) => !s.kapatilir || s.acik).length;
  /* katalogda olmayan veritabanı türleri (ileride eklenen) listenin sonunda */
  const ekTurler: PostaTuru[] = sablonlar.filter((s) => !POSTA_TURLERI.some((t) => t.anahtar === s.anahtar)).map((s) => ({
    anahtar: s.anahtar, ad: s.label, ne: s.aciklama, nerede: "", grup: "bildirim", haller: [{ k: "", ad: "", ton: "bilgi", simge: "globe" }],
  }));

  const ac = async (s: DbSablon) => {
    setIsleniyor(s.anahtar);
    try {
      const { data, error } = await sbAl(api).rpc("admin_mail_template_get", { p_anahtar: s.anahtar, p_locale: "tr" });
      if (error) throw new Error(hata(error));
      const x = (Array.isArray(data) ? data[0] : data) as { konu?: unknown; govde?: unknown; degiskenler?: unknown } | null;
      setDuzen({
        anahtar: s.anahtar, ad: s.label,
        konu: typeof x?.konu === "string" ? x.konu : "", govde: typeof x?.govde === "string" ? x.govde : "",
        degiskenler: Array.isArray(x?.degiskenler) ? x.degiskenler.filter((v): v is string => typeof v === "string") : s.degiskenler,
      });
    } catch (e) {
      api.toast("error", "Şablon okunamadı", hata(e));
    } finally {
      setIsleniyor(null);
    }
  };
  const degistir = async (s: DbSablon, acik: boolean) => {
    if (!s.kapatilir) { api.toast("error", "Zorunlu e-posta", "Bu e-posta kapatılamaz."); return; }
    setIsleniyor(s.anahtar);
    try {
      const { error } = await sbAl(api).rpc("admin_mail_template_save", { p: { anahtar: s.anahtar, locale: "tr", is_active: acik } });
      if (error) throw new Error(hata(error));
      api.toast("success", `${s.label} ${acik ? "açıldı" : "kapatıldı"}`);
      await Promise.resolve(api.yenile());
    } catch (e) {
      api.toast("error", "Kaydedilemedi", hata(e));
    } finally {
      setIsleniyor(null);
    }
  };

  const satir = (t: PostaTuru, son: boolean) => {
    const db = dbSatiri(t.anahtar);
    const acik = !db || !db.kapatilir || db.acik;
    const h0 = t.haller[0]!;
    return (
      <div key={t.anahtar} className="kbp-satir" style={{ display: "flex", alignItems: "center", gap: "12px 16px", padding: "18px 10px", borderRadius: 18, flexWrap: "wrap",
        borderBottom: son ? "none" : `1px solid ${R.cizgi}`, transition: "background .2s" }}>
        <span style={{ opacity: acik ? 1 : 0.5, display: "flex" }}><Simge simge={h0.simge} ton={h0.ton} /></span>
        {/* 40: iki satır — ad ve önem rengi; ne zaman gittiği ve nereden yönetildiği */}
        <span style={{ flex: 1, minWidth: 220, display: "flex", flexDirection: "column", gap: 4, opacity: acik ? 1 : 0.55 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 16, fontWeight: 600 }}>{t.ad}</span>
            {t.haller.map((h) => <TonCipi key={h.k || "tek"} ton={h.ton} metin={h.ad || undefined} />)}
            {db && db.kapatilir && !db.acik ? <span style={{ fontSize: 13, fontWeight: 600, color: R.soluk }}>Kapalı</span> : null}
          </span>
          {t.ne || t.nerede ? <span style={{ fontSize: 13.5, color: R.gri, lineHeight: 1.45 }}>{[t.ne, t.nerede].filter(Boolean).join(" · ")}</span> : null}
        </span>
        {/* sütunlar hizalı: Önizle · Düzenle (yoksa boşluk) · aç/kapat ya da Zorunlu */}
        <span style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
          <button type="button" style={{ ...dugme("ikincil", true), minWidth: 84 }} onClick={() => setOnizleme({ anahtar: t.anahtar })}>Önizle</button>
          {db ? (
            <button type="button" style={{ ...dugme("ikincil", true), minWidth: 84, opacity: isleniyor === t.anahtar ? 0.6 : 1 }} disabled={isleniyor === t.anahtar} onClick={() => void ac(db)}>Düzenle</button>
          ) : <span aria-hidden style={{ width: 84, flex: "none" }} />}
          <span style={{ width: 56, display: "flex", justifyContent: "center", flex: "none" }}>
            {db ? (db.kapatilir
              ? <Anahtar acik={db.acik} etiket={t.ad} kilitli={isleniyor === t.anahtar} degis={(v) => void degistir(db, v)} />
              : <span title="Bu e-posta kapatılamaz" style={{ fontSize: 12, fontWeight: 700, color: R.soluk }}>Zorunlu</span>) : null}
          </span>
        </span>
      </div>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <PostaStili />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <h3 style={baslikStili}>Otomatik e-postalar</h3>
        <span style={{ fontSize: 15, lineHeight: 1.55, color: R.gri, maxWidth: 640 }}>
          Sitenin gönderdiği bütün e-postalar. Renkli şerit ve 3B simge otomatik seçilir: sarı bilgi, yeşil başarılı, kırmızı önemli.
        </span>
        {sablonlar.length ? <span style={{ fontSize: 13.5, color: R.soluk }}>{acikSayi} / {sablonlar.length} düzenlenebilir şablon açık</span> : null}
      </div>
      {GRUPLAR.map((g) => {
        const l = [...POSTA_TURLERI.filter((t) => t.grup === g), ...(g === "bildirim" ? ekTurler : [])];
        if (!l.length) return null;
        return (
          <section key={g} aria-label={GRUP_ADI[g]} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <h4 style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase", color: R.soluk }}>{GRUP_ADI[g]}</h4>
            <div style={{ display: "flex", flexDirection: "column" }}>{l.map((t, i) => satir(t, i === l.length - 1))}</div>
          </section>
        );
      })}
      {duzen ? <SablonDuzenleyici api={api} d={duzen} gonderen={gonderen} kapat={() => setDuzen(null)} onizle={setOnizleme} /> : null}
      {onizleme ? <OnizlemePenceresi api={api} istek={onizleme} kapat={() => setOnizleme(null)} ust={85} /> : null}
    </div>
  );
}

/* ── Günlük özet sekmesindeki gerçek önizleme ────────────────────── */

export function EpostaRaporOnizleme(props: { db?: unknown; api?: unknown }) {
  const api = useSabitPostaApi(props.api);
  const cfg = ((props.db && typeof props.db === "object" ? (props.db as { eposta?: { cfg?: Record<string, unknown> } }).eposta?.cfg : null) ?? {}) as Record<string, unknown>;
  const bolum = Array.isArray(cfg.rapor_bolumleri) ? cfg.rapor_bolumleri.filter((x): x is string => typeof x === "string").join(",") : "";
  const istek = React.useMemo<OnizlemeIstegi>(() => ({ anahtar: "istatistik_raporu" }), []);
  if (!api) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
      <span style={{ fontSize: 14, fontWeight: 600, color: R.gri }}>Önizleme · bugünün gerçek sayıları</span>
      {/* seçili bölümler değişince yeniden çizilir */}
      <OnizlemeGovdesi api={api} istek={istek} ek={bolum} tur={POSTA_TURLERI.find((t) => t.anahtar === "istatistik_raporu") ?? null} yukseklik="720px" />
    </div>
  );
}
