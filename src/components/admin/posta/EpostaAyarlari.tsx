"use client";
/**
 * Ayarlar › E-posta (yama 317i · 317l) — TEK SAĞLAYICI: kendi posta sunucumuz (Stalwart).
 *
 *   EpostaBaglanti  Sunucu kartı: sunucu adresi, alan adı, API anahtarı (kasada şifreli; panel görmez), eşitleme.
 *                   Bağlıyken kapalı (Düzenle ile açılır). Mail sayfasında da (sunucu bağlı değilken) kullanılır.
 *   EpostaGenel     İlk sekme (30x): sunucu kartı, gönderim özeti, ana ayarlar (gönderen adresi ve adları, yanıt adresi,
 *                   altbilgi, saatlik sınır, yeni hesap kotası) ve deneme postası. Başka sağlayıcı yok.
 *   EpostaDns       Sunucunun önerdiği DNS kayıtları ve canlı DNS'teki hâlleri.
 *
 * Veri: yükleyici "epostaAyar" (db.eposta: posta = admin_posta_durum, stalwart = sağlayıcı satırı, kasa).
 */
import React from "react";

import { kaydetTam, sina } from "@/components/admin/saglayici/islemler";
import type { KasaDurumu, SaglayiciSatiri } from "@/components/admin/saglayici/tipler";
import { sirAlanAdi } from "@/lib/kasa";
import { komut } from "@/lib/posta-istemci";
import { bolgeCoz, dnsOzeti, goreliAd, karsilastir, sorgular, SONUC_ADI, type DnsKaydi, type DnsSonucu } from "@/lib/posta-dns";
import { yerelAdDenetle } from "@/lib/posta-sifre";
import {
  API_ANAHTARI, baglantiOzeti, durumOku, gonderenSecenekleri, sunucuAdresiDuzelt, sunucuAdresiHatasi, type PostaDurumu,
} from "@/lib/posta-yonetim";
import { hataAcikla } from "@/lib/saglayici/hata-katalogu";
import { alanOnerileri } from "@/lib/kurulum-sihirbazi";
import {
  cfgMetni, gonderenAdi, istatistikOzeti, kotaMetni, sayiMetni, sinirMetni, tamSayiHatasi, yanitAdresiHatasi,
} from "@/lib/eposta-ozet";
import { Anahtar } from "@/components/admin/bildirim/ortak";
import { OnizlemePenceresi } from "./PostaOnizleme";
import {
  Alan, ayarYoneticisi, dugme, girdi, goreliZaman, hata, Izgara, kart, onayla, Pencere, PostaStili, R, Rozet, sbAl, Uyari, useMesgul,
  useSabitPostaApi, baslikStili, type PostaApi,
} from "./ortak";

interface EpostaDb { posta?: unknown; stalwart?: unknown; kasa?: unknown; cfg?: unknown; ist?: unknown }

function veri(db: unknown): { durum: PostaDurumu; satir: SaglayiciSatiri | null; kasa: KasaDurumu | null; site: string; cfg: unknown; ist: unknown } {
  const e = ((db && typeof db === "object" ? (db as { eposta?: EpostaDb }).eposta : null) ?? {}) as EpostaDb;
  const s = e.stalwart && typeof e.stalwart === "object" && (e.stalwart as { id?: unknown }).id === "stalwart" ? (e.stalwart as SaglayiciSatiri) : null;
  const k = e.kasa && typeof e.kasa === "object" && typeof (e.kasa as { acik_anahtar?: unknown }).acik_anahtar === "string" ? (e.kasa as KasaDurumu) : null;
  const cfg = (e.cfg && typeof e.cfg === "object" ? e.cfg : {}) as { brand_name?: unknown };
  return { durum: durumOku(e.posta), satir: s, kasa: k, site: typeof cfg.brand_name === "string" ? cfg.brand_name : "", cfg, ist: e.ist ?? null };
}

type Sonuc = { tur: "yok" } | { tur: "suruyor"; metin: string } | { tur: "tamam"; metin: string } | { tur: "hata"; kod: string | null; metin: string };

function SonucSatiri({ s }: { s: Sonuc }) {
  if (s.tur === "yok") return null;
  if (s.tur === "hata") {
    const H = hataAcikla(s.kod, s.metin);
    return (
      <div role="alert" style={{ display: "flex", flexDirection: "column", gap: 4, padding: "12px 16px", borderRadius: 16, background: R.kirmiziZemin, color: "#5E1014" }}>
        <strong style={{ fontSize: 15 }}>{H.ne}</strong>
        <span style={{ fontSize: 14, lineHeight: 1.45 }}>{H.yapilacak}</span>
        <span style={{ fontSize: 13, lineHeight: 1.45, overflowWrap: "anywhere", opacity: 0.85 }}>{s.metin}</span>
      </div>
    );
  }
  return <Uyari ton={s.tur === "tamam" ? "yesil" : "gri"}>{s.metin}</Uyari>;
}

const sunucuAdi = (adres: string) => sirAlanAdi("stalwart", { adres });

/** Kendi posta sunucumuzun (Stalwart) logosu — kartın başında */
export function StalwartLogosu({ boyut = 48 }: { boyut?: number }) {
  return (
    <span aria-hidden="true" style={{ width: boyut, height: boyut, borderRadius: 14, background: "#fff", boxShadow: "inset 0 0 0 1px #E8EAE5",
      display: "grid", placeItems: "center", flex: "none", overflow: "hidden" }}>
      <span style={{ width: "62%", height: "62%", backgroundImage: "url(/assets/logos/stalwart.png)", backgroundSize: "contain",
        backgroundRepeat: "no-repeat", backgroundPosition: "center" }} />
    </span>
  );
}

/* ══ Sunucu kartı (Bağlantı) ═══════════════════════════════════════════
   30x: bağlıyken kapalı (özet, Eşitle, Düzenle); bağlı değilken ya da Düzenle'de üç alan ve "Bağlan ve sına".
   Kota ve saatlik sınır Genel › Ayarlar'da; uzun kurulum metni yerine üç adımlık "Anahtar nasıl alınır?". */

const YARDIM_ADIMLARI: readonly string[] = [
  "Stalwart'ta Administrator rollü bir servis hesabı açın (ör. panel-api).",
  "Bu hesapla girip Account › Credentials › API Keys › Create; izinler: Inherit.",
  "Ekranda bir kez görünen anahtarı (API_…) buraya yapıştırıp Bağlan ve sına'ya basın.",
];

export function EpostaBaglanti(props: { db?: unknown; api?: unknown }) {
  const api = useSabitPostaApi(props.api);
  const { durum, satir, kasa } = veri(props.db);
  const b = durum.baglanti;
  const ozet = baglantiOzeti(b);
  const [duzenle, setDuzenle] = React.useState(false);
  const [adres, setAdres] = React.useState(b?.sunucu ?? "");
  const [alan, setAlan] = React.useState(b?.alanAdi ?? "");
  const [anahtar, setAnahtar] = React.useState("");
  const [h, setH] = React.useState<Record<string, string>>({});
  const [sonuc, setSonuc] = React.useState<Sonuc>({ tur: "yok" });
  /* 41: yazılan alan adı sunucuda yoksa sınama sunucudaki alan adlarını döndürür; biri seçilir */
  const [alanSecenek, setAlanSecenek] = React.useState<string[]>([]);
  const [yardim, setYardim] = React.useState(false);
  const [mesgul, calistir] = useMesgul();
  const ilk = React.useRef(false);
  React.useEffect(() => {
    /* veri sonradan gelirse (yükleyici) boş alanları doldur */
    if (ilk.current || !b) return;
    ilk.current = true;
    setAdres(b.sunucu ?? ""); setAlan(b.alanAdi ?? "");
  }, [b]);
  if (!api) return null;
  const yonetir = ayarYoneticisi(api);
  const kurulu = ozet.durum === "bagli" || ozet.durum === "hata";
  const formAcik = !kurulu || duzenle;

  const kaydet = (secilenAlan?: string) => void calistir(async () => {
    const a = sunucuAdresiDuzelt(adres);
    const al = (secilenAlan ?? alan).trim().toLowerCase().replace(/^@/, "").replace(/\.$/, "");
    setAlanSecenek([]);
    const k = anahtar.trim();
    const hh: Record<string, string> = {};
    const ah = sunucuAdresiHatasi(a);
    if (ah) hh.adres = ah;
    if (!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/.test(al)) hh.alan = "Ör. alanadiniz.com (http ve @ olmadan)";
    /* sır sunucu adına bağlı şifreli: ad değişirse eski anahtar çözülemez, yeniden girilmeli */
    const adDegisti = !!b?.sunucu && !ah && sunucuAdi(a) !== sunucuAdi(b.sunucu);
    if (!k && (!b?.anahtar || adDegisti)) hh.anahtar = adDegisti ? "Sunucu adresi değişti; API anahtarını yeniden gir" : "API anahtarını yapıştır";
    else if (k && !API_ANAHTARI.test(k)) hh.anahtar = "Anahtar biçimi tanınmadı (16–512 karakter, boşluksuz)";
    setH(hh);
    if (Object.keys(hh).length) return;
    const sb = sbAl(api);
    try {
      setSonuc({ tur: "suruyor", metin: "Kaydediliyor…" });
      const ayar = { ...(satir?.ayar ?? {}), adres: a, alan_adi: al };
      await kaydetTam(sb, kasa, { id: "stalwart", tur: "altyapi", tip: "stalwart", ad: satir?.ad ?? "Stalwart (posta sunucusu)", etkin: true, ayar }, k ? { api_anahtari: k } : {});
      setAnahtar("");
      setSonuc({ tur: "suruyor", metin: "Bot sunucuya bağlanıyor…" });
      const s = await sina(sb, "stalwart");
      if (!s.sonuc?.ok) {
        if (s.sonuc?.kod === "ALAN_ADI_DOGRULANMADI") setAlanSecenek(alanOnerileri(s.sonuc).filter((x) => x !== al));
        setSonuc({ tur: "hata", kod: s.sonuc?.kod ?? null, metin: s.sonuc?.ileti ?? "Sınama başarısız" }); await Promise.resolve(api.yenile()); return;
      }
      setSonuc({ tur: "suruyor", metin: "Hesaplar eşitleniyor…" });
      const r = await komut(sb, { tur: "liste" }, 60_000);
      /* gönderen başına saatlik sınır sunucuda kural olarak yoksa kurulur (değeri Genel › Ayarlar'da) */
      if (r.ok && !b?.kisitlama) await komut(sb, { tur: "kisitlama" }, 30_000).catch(() => undefined);
      if (r.ok) {
        setSonuc({ tur: "tamam", metin: `${s.sonuc.ileti ?? "Bağlandı"} · ${r.ileti}` });
        setDuzenle(false);
      } else setSonuc({ tur: "hata", kod: null, metin: r.ileti });
      await Promise.resolve(api.yenile());
    } catch (e) {
      setSonuc({ tur: "hata", kod: /kasa anahtarı/i.test(hata(e)) ? "KASA_HAZIR_DEGIL" : null, metin: hata(e) });
    }
  });

  const esitle = () => void calistir(async () => {
    setSonuc({ tur: "suruyor", metin: "Eşitleniyor…" });
    try {
      const r = await komut(sbAl(api), { tur: "liste" }, 60_000);
      setSonuc(r.ok ? { tur: "tamam", metin: r.ileti } : { tur: "hata", kod: null, metin: r.ileti });
      await Promise.resolve(api.yenile());
    } catch (e) { setSonuc({ tur: "hata", kod: null, metin: hata(e) }); }
  });

  const vazgec = () => { setDuzenle(false); setH({}); setAnahtar(""); setAdres(b?.sunucu ?? ""); setAlan(b?.alanAdi ?? ""); setSonuc({ tur: "yok" }); setAlanSecenek([]); };
  const pill = ozet.durum === "bagli" ? ["Bağlı", "yesil"] as const : ozet.durum === "hata" ? ["Hata", "kirmizi"] as const : ["Bağlı değil", "sari"] as const;
  const altSatir = ozet.durum === "bagli"
    ? `${ozet.metin}${b?.eszitleme ? ` · eşitlendi ${goreliZaman(b.eszitleme)}` : ""}`
    : ozet.durum === "hata" ? (b?.alanAdi ?? "") : "Kendi posta sunucunuz (Stalwart)";
  return (
    <section style={{ ...kart, gap: 18 }} aria-label="Posta sunucusu">
      <PostaStili />
      <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <StalwartLogosu boyut={48} />
        <div style={{ flex: 1, minWidth: 180, display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.2 }}>Posta sunucusu</span>
            <Rozet metin={pill[0]} ton={pill[1]} />
          </span>
          <span style={{ fontSize: 14, color: R.gri, overflowWrap: "anywhere" }}>{altSatir}</span>
        </div>
        {!formAcik ? (
          <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" style={dugme("ikincil", true)} disabled={mesgul || !yonetir} onClick={esitle}>{mesgul ? "Eşitleniyor…" : "Eşitle"}</button>
            <button type="button" style={dugme("ikincil", true)} disabled={mesgul || !yonetir} onClick={() => { setDuzenle(true); setSonuc({ tur: "yok" }); }}>Düzenle</button>
          </span>
        ) : null}
      </div>
      {formAcik ? (
        <>
          <Izgara en={220}>
            <Alan etiket="Sunucu adresi" hata={h.adres}>
              <input value={adres} onChange={(e) => setAdres(e.target.value)} placeholder="https://mail.alanadiniz.com" inputMode="url" autoComplete="off" spellCheck={false}
                className="kbp-girdi" style={girdi(!!h.adres)} disabled={!yonetir} />
            </Alan>
            <Alan etiket="Alan adı" hata={h.alan}>
              <input value={alan} onChange={(e) => setAlan(e.target.value)} placeholder="alanadiniz.com" autoComplete="off" spellCheck={false} className="kbp-girdi" style={girdi(!!h.alan)} disabled={!yonetir} />
              {alanSecenek.length ? (
                <span role="group" aria-label="Posta sunucusundaki alan adları" style={{ display: "flex", gap: 8, flexWrap: "wrap", paddingTop: 8 }}>
                  {alanSecenek.map((x) => (
                    <button key={x} type="button" disabled={mesgul || !yonetir} style={{ ...dugme("ikincil", true), height: 32 }}
                      onClick={() => { setAlan(x); kaydet(x); }}>{x}</button>
                  ))}
                </span>
              ) : null}
            </Alan>
            <Alan etiket="API anahtarı" hata={h.anahtar}>
              <input value={anahtar} onChange={(e) => setAnahtar(e.target.value)} type="password" autoComplete="new-password" spellCheck={false}
                placeholder={b?.anahtar ? `Kayıtlı ${b.anahtarIpucu ?? ""}`.trim() : "API_…"} className="kbp-girdi" style={girdi(!!h.anahtar)} disabled={!yonetir} />
            </Alan>
          </Izgara>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <button type="button" style={{ ...dugme("koyu"), opacity: mesgul ? 0.6 : 1 }} disabled={mesgul || !yonetir} onClick={() => kaydet()}>{mesgul ? "Bağlanıyor…" : "Bağlan ve sına"}</button>
            {duzenle ? <button type="button" style={dugme("ikincil")} disabled={mesgul} onClick={vazgec}>Vazgeç</button> : null}
            <span style={{ flex: 1 }} />
            <button type="button" aria-expanded={yardim} onClick={() => setYardim((x) => !x)}
              style={{ ...dugme("duz", true), padding: "0 4px", textDecoration: "underline", textUnderlineOffset: 3 }}>Anahtar nasıl alınır?</button>
          </div>
          {yardim ? (
            <ol style={{ listStyle: "none", margin: 0, padding: 16, borderRadius: 18, background: R.zemin, display: "flex", flexDirection: "column", gap: 10 }}>
              {YARDIM_ADIMLARI.map((m, i) => (
                <li key={m} style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: 14, lineHeight: 1.5, color: R.gri }}>
                  <span aria-hidden style={{ width: 24, height: 24, borderRadius: 999, background: R.koyu, color: R.acik, display: "grid", placeItems: "center", fontSize: 12, fontWeight: 800, flex: "none" }}>{i + 1}</span>
                  <span style={{ minWidth: 0 }}>{m}</span>
                </li>
              ))}
            </ol>
          ) : null}
        </>
      ) : null}
      <SonucSatiri s={sonuc} />
      {b?.sonHata && ozet.durum === "hata" && sonuc.tur === "yok" ? <SonucSatiri s={{ tur: "hata", kod: b.sonHataKodu, metin: b.sonHata }} /> : null}
    </section>
  );
}

/* ══ Genel (Ayarlar › E-posta'nın ilk sekmesi) ═════════════════════════
   Sunucu kartı, gönderim özeti (dört kart), ana ayarlar (satır satır; Değiştir satırın altında açılır) ve deneme
   postası. Gönderen adresi ve adları, yanıt adresi, altbilgi, saatlik sınır ve yeni hesap kotası burada. */

const etiketStili: React.CSSProperties = { fontSize: 14, fontWeight: 600, color: R.yazi };
const altStili: React.CSSProperties = { fontSize: 13, color: R.gri, lineHeight: 1.4 };
const buyukStili: React.CSSProperties = { fontFamily: "Wise, Inter, sans-serif", fontSize: 40, lineHeight: 0.95, color: R.yazi };

/* 35: kartlar simgeli; mail işçisi kartı durumunu rengiyle anlatır (çalışırken koyu yeşil, yanıt yoksa kırmızı) */
const SIMGE_YOLU = {
  gonder: "M4 12l16-8-6 16-3-7-7-1z",
  hafta: "M4 20h16M7 16v-5M12 16V8M17 16v-9",
  hata: "M12 8v5M12 16.5v.5M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  isci: "M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01",
  gonderen: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1",
  ad: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  yanit: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 6 6v4",
  logo: "M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01",
  altbilgi: "M4 6h16M4 10h16M4 14h10M4 18h7",
  sinir: "M12 21a9 9 0 1 1 9-9M12 12l4-3M21 21l-3-3",
  kota: "M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  kalem: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
} as const;

function Simge({ yol, boyut = 20 }: { yol: string; boyut?: number }) {
  return (
    <svg aria-hidden width={boyut} height={boyut} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
      <path d={yol} />
    </svg>
  );
}

function SimgeKutusu({ yol, zemin, renk }: { yol: string; zemin: string; renk: string }) {
  return (
    <span aria-hidden style={{ width: 40, height: 40, borderRadius: 12, background: zemin, color: renk, display: "grid", placeItems: "center", flex: "none" }}>
      <Simge yol={yol} />
    </span>
  );
}

function Istatistikler({ ist, cfg }: { ist: unknown; cfg: unknown }) {
  const o = istatistikOzeti(ist, cfg);
  const kutu: React.CSSProperties = { padding: 20, borderRadius: 24, background: "#fff", border: `1px solid ${R.cizgi}`, display: "flex", flexDirection: "column", gap: 14, minWidth: 0 };
  const ust: React.CSSProperties = { display: "flex", alignItems: "center", gap: 12 };
  const enCok = Math.max(1, ...o.hafta.gunler);
  const ayakta = o.isci.ayakta;
  return (
    <div role="group" aria-label="Gönderim özeti" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 12 }}>
      <div style={kutu}>
        <span style={ust}><SimgeKutusu yol={SIMGE_YOLU.gonder} zemin={R.yesilZemin} renk={R.koyu} /><span style={etiketStili}>Bugün</span></span>
        <span style={buyukStili}>{sayiMetni(o.bugun.gonderilen)}</span>
        {o.bugun.tavan ? (
          <span style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span aria-hidden style={{ height: 6, borderRadius: 999, background: R.yuzey, overflow: "hidden" }}>
              <span style={{ display: "block", height: "100%", width: `${Math.max(o.bugun.gonderilen ? 3 : 0, o.bugun.yuzde ?? 0)}%`, borderRadius: 999, background: (o.bugun.yuzde ?? 0) >= 90 ? "#CB272F" : R.koyu }} />
            </span>
            <span style={altStili}>Günlük tavan {sayiMetni(o.bugun.tavan)}</span>
          </span>
        ) : <span style={altStili}>gönderildi</span>}
      </div>
      <div style={kutu}>
        <span style={ust}><SimgeKutusu yol={SIMGE_YOLU.hafta} zemin="#E6F0FF" renk="#1A3D8F" /><span style={etiketStili}>Son 7 gün</span></span>
        <span style={buyukStili}>{sayiMetni(o.hafta.gonderilen)}</span>
        <span aria-hidden style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 28 }}>
          {o.hafta.gunler.map((n, i) => (
            <span key={i} style={{ flex: 1, maxWidth: 18, height: n ? `${Math.max(18, Math.round((n / enCok) * 100))}%` : 4, borderRadius: 999,
              background: n ? (i === o.hafta.gunler.length - 1 ? R.koyu : "#7FC65A") : R.cerceve }} />
          ))}
        </span>
      </div>
      <div style={kutu}>
        <span style={ust}>
          <SimgeKutusu yol={SIMGE_YOLU.hata} zemin={o.hata ? R.kirmiziZemin : R.yuzey} renk={o.hata ? R.kirmizi : R.soluk} />
          <span style={etiketStili}>Hatalı</span>
        </span>
        <span style={{ ...buyukStili, color: o.hata ? R.kirmizi : R.yazi }}>{sayiMetni(o.hata)}</span>
        <span style={altStili}>son 30 gün</span>
      </div>
      <div style={{ ...kutu, background: ayakta ? R.koyu : R.kirmiziZemin, border: "none", color: ayakta ? "#fff" : R.kirmizi }}>
        <span style={ust}>
          <SimgeKutusu yol={SIMGE_YOLU.isci} zemin={ayakta ? "rgba(159,232,112,.18)" : "#fff"} renk={ayakta ? R.acik : R.kirmizi} />
          <span style={{ ...etiketStili, color: ayakta ? "#fff" : R.kirmizi }}>Mail işçisi</span>
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 24, fontWeight: 700, lineHeight: 1.1, minHeight: 38 }}>
          <span aria-hidden className={ayakta ? "kbp-nabiz" : undefined} style={{ width: 12, height: 12, borderRadius: 999, flex: "none",
            background: ayakta ? R.acik : "#CB272F" }} />
          {ayakta ? "Çalışıyor" : "Yanıt yok"}
        </span>
        <span style={{ ...altStili, color: ayakta ? "rgba(255,255,255,.78)" : R.kirmizi }}>
          {o.isci.sonSinyal ? `Son sinyal ${goreliZaman(o.isci.sonSinyal)}` : "Henüz sinyal yok"}
        </span>
      </div>
    </div>
  );
}

/** 35: ana ayar kartı — simge, ad, şu anki değer; kalem düğmesi düzenleyiciyi açılır pencerede açar */
function AyarSatiri({ k, ad, deger, uyari, acik, ac, kapat, kapali, children }: {
  k: keyof typeof SIMGE_YOLU; ad: string; deger: string; uyari?: string | null; acik: boolean; ac: () => void; kapat: () => void;
  kapali?: string | null; children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: 16, borderRadius: 20, background: "#fff", border: `1px solid ${R.cizgi}`, minWidth: 0 }}>
      <SimgeKutusu yol={SIMGE_YOLU[k]} zemin={uyari ? R.sariZemin : R.yesilZemin} renk={uyari ? R.sari : R.koyu} />
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>{ad}</span>
        <span style={{ fontSize: 14, color: uyari ? R.sari : R.gri, overflowWrap: "anywhere" }}>{deger}{uyari ? ` · ${uyari}` : ""}</span>
      </span>
      {kapali ? <span style={{ fontSize: 12, color: R.soluk, textAlign: "right" }}>{kapali}</span> : (
        <button type="button" onClick={ac} aria-label={`${ad}: değiştir`} title="Değiştir"
          style={{ width: 40, height: 40, borderRadius: 999, border: "none", background: R.yuzey, color: R.koyu, display: "grid", placeItems: "center", cursor: "pointer", flex: "none" }}>
          <Simge yol={SIMGE_YOLU.kalem} boyut={17} />
        </button>
      )}
      {acik ? (
        <Pencere baslik={ad} kapat={kapat}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 20 }}>{children}</div>
        </Pencere>
      ) : null}
    </div>
  );
}

function Dugmeler({ kaydet, vazgec, mesgul, etiket = "Kaydet", ek }: { kaydet: () => void; vazgec: () => void; mesgul: boolean; etiket?: string; ek?: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <button type="button" style={{ ...dugme("koyu", true), opacity: mesgul ? 0.6 : 1 }} disabled={mesgul} onClick={kaydet}>{mesgul ? "Kaydediliyor…" : etiket}</button>
      <button type="button" style={dugme("ikincil", true)} disabled={mesgul} onClick={vazgec}>Vazgeç</button>
      {ek}
    </div>
  );
}

type SatirKodu = "gonderen" | "ad" | "yanit" | "logo" | "altbilgi" | "sinir" | "kota";

/** Postadaki üst satırın önizlemesi: logo (yüklenemezse) ya da site adı */
function LogoOnizleme({ src, ad }: { src: string | null; ad: string }) {
  const [hata, setHata] = React.useState(false);
  React.useEffect(() => { setHata(false); }, [src]);
  return src && !hata
    ? <img src={src} alt="" onError={() => setHata(true)} style={{ height: 30, width: "auto", maxWidth: 200, objectFit: "contain" }} />
    : <span style={{ fontSize: 17, fontWeight: 700 }}>{ad}</span>;
}

function AnaAyarlar({ api, durum, satir, kasa, cfg, site, siteAdi, siteLogosu }: {
  api: PostaApi; durum: PostaDurumu; satir: SaglayiciSatiri | null; kasa: KasaDurumu | null; cfg: unknown; site: string; siteAdi: string;
  /** Ayarlar › Marka'daki açık tema logosu (yoksa koyu); yoksa postalarda site adı yazılır */
  siteLogosu: string | null;
}) {
  const b = durum.baglanti;
  const hazir = !!b?.sunucu && !!b.alanAdi && !!b.anahtar;
  const yonetir = ayarYoneticisi(api);
  const [acik, setAcik] = React.useState<SatirKodu | null>(null);
  const [yeni, setYeni] = React.useState(false);
  const [mesgul, calistir] = useMesgul();
  const [f, setF] = React.useState<Record<string, string>>({});
  const [h, setH] = React.useState<Record<string, string>>({});
  const secenekler = gonderenSecenekleri(durum);
  /* 33: postalarda logo (mail_settings.logo_goster; yoksa açık) */
  const logoAcik = (cfg as { logo_goster?: unknown } | null)?.logo_goster !== false;

  const ac = (k: SatirKodu) => {
    setH({});
    setF({
      gonderen: b?.gonderen ?? "",
      ad: gonderenAdi(cfg),
      yanit: cfgMetni(cfg, "reply_to"), altbilgi: cfgMetni(cfg, "footer_note"), logo: logoAcik ? "1" : "",
      sinir: String(b?.gonderimSiniri ?? 100), yazar: String(b?.kotaYazarMb ?? 2048), editor: String(b?.kotaEditorMb ?? 5120),
    });
    setAcik(k);
  };
  const kapat = () => { setAcik(null); setH({}); };
  /* kaydedilen satır kapanır; o arada açılmış başka bir satıra dokunulmaz */
  const kapatSatir = (k: SatirKodu | null) => { setAcik((x) => (x === k ? null : x)); setH({}); };
  const alan = (k: string) => f[k] ?? "";
  const yaz = (k: string, v: string) => { setF((x) => ({ ...x, [k]: v })); setH((x) => ({ ...x, [k]: "" })); };

  const ayarYaz = (yama: Record<string, unknown>, ileti: string) => { const k = acik; void calistir(async () => {
    try {
      const { error } = await sbAl(api).rpc("admin_mail_update", { p: yama });
      if (error) throw new Error(hata(error));
      api.toast("success", ileti);
      kapatSatir(k);
      await Promise.resolve(api.yenile());
    } catch (e) { api.toast("error", "Kaydedilemedi", hata(e)); }
  }); };

  const gonderenYaz = (adres: string | null) => { const k = acik; void calistir(async () => {
    try {
      const { error } = await sbAl(api).rpc("admin_posta_gonderen_sec", { p_adres: adres });
      if (error) throw new Error(hata(error));
      api.toast("success", adres ? "Gönderen adresi kaydedildi" : "Gönderen adresi kaldırıldı", adres ?? "Seçilene dek sistem postaları kuyrukta bekler");
      kapatSatir(k);
      await Promise.resolve(api.yenile());
    } catch (e) { api.toast("error", "Kaydedilemedi", hata(e)); }
  }); };

  /* saatlik sınır ve kota posta sunucusu satırının ayarında; sınır sunucuya kural olarak da yazılır.
     30x: satır kayıttan hemen sonra kapanır; kuralın sunucuya yazılması (en çok 30 sn) arkada sürer, yalnız sorun olursa bildirilir */
  const sunucuAyariYaz = (yama: Record<string, number>, ileti: string, kural: boolean) => { const k = acik; void calistir(async () => {
    if (!satir) return;
    const sb = sbAl(api);
    try {
      await kaydetTam(sb, kasa, { id: "stalwart", tur: "altyapi", tip: "stalwart", ad: satir.ad, etkin: satir.etkin !== false, ayar: { ...satir.ayar, ...yama } }, {});
    } catch (e) { api.toast("error", "Kaydedilemedi", hata(e)); return; }
    api.toast("success", ileti);
    kapatSatir(k);
    if (kural) {
      void komut(sb, { tur: "kisitlama" }, 30_000).then(
        (r) => { if (!r.ok) api.toast(r.bekliyor ? "info" : "error", r.bekliyor ? "Sınır kuyrukta" : "Sınır sunucuya uygulanamadı", r.ileti); },
        (e: unknown) => api.toast("error", "Sınır sunucuya uygulanamadı", hata(e)));
    }
    await Promise.resolve(api.yenile());
  }); };

  const secili = secenekler.find((x) => x.adres === b?.gonderen) ?? null;
  const sunucuYok = !hazir ? "Önce sunucuyu bağla" : null;
  const satirlar: Array<{ k: SatirKodu; ad: string; deger: string; uyari?: string | null; kapali?: string | null; govde: React.ReactNode }> = [
    {
      k: "gonderen", ad: "Gönderen adresi",
      deger: b?.gonderen ? `${b.gonderen}${secili?.takma ? ` (takma ad · ${secili.hesap})` : ""}` : "Seçilmedi",
      uyari: hazir && !b?.gonderen ? "sistem postaları gitmez" : null, kapali: sunucuYok,
      govde: (
        <>
          <span style={altStili}>Doğrulama, şifre, giriş kodu, bildirim ve bülten postaları bu adresten gider.</span>
          {secenekler.length ? (
            <select value={alan("gonderen")} onChange={(e) => yaz("gonderen", e.target.value)} className="kbp-girdi" aria-label="Gönderen adresi"
              style={{ ...girdi(), maxWidth: 420 }}>
              <option value="">Seçilmedi</option>
              {secenekler.map((x) => <option key={x.adres} value={x.adres}>{x.adres}{x.takma ? ` (takma ad · ${x.hesap})` : ""}</option>)}
            </select>
          ) : <span style={{ fontSize: 14, color: R.gri }}>Sunucuda henüz hesap yok.</span>}
          <Dugmeler mesgul={mesgul} vazgec={kapat}
            kaydet={() => {
              const v = alan("gonderen");
              if ((v || null) === (b?.gonderen ?? null)) { kapat(); return; }
              if (!v) onayla(api, "Gönderen adresi kaldırılsın mı?", "Yeni adres seçilene dek sistem postaları gitmez (kuyrukta bekler).", "Kaldır", () => gonderenYaz(null), "neutral");
              else gonderenYaz(v);
            }}
            ek={<button type="button" style={{ ...dugme("duz", true), textDecoration: "underline", textUnderlineOffset: 3 }} onClick={() => { kapat(); setYeni(true); }}>Yeni adres aç</button>} />
        </>
      ),
    },
    {
      /* bot bütün postalara (sistem ve bülten) tek ad yazar: sys_from_name, yoksa from_name, yoksa marka adı */
      k: "ad", ad: "Gönderen adı", deger: gonderenAdi(cfg) || "Belirlenmedi (yalnız adres görünür)",
      govde: (
        <>
          <Alan etiket="Postalarda adresin önünde görünür">
            <input value={alan("ad")} onChange={(e) => yaz("ad", e.target.value)} maxLength={120} placeholder={siteAdi || "Site adı"} className="kbp-girdi" style={{ ...girdi(), maxWidth: 420 }} />
          </Alan>
          <Dugmeler mesgul={mesgul} vazgec={kapat} kaydet={() => ayarYaz({ sys_from_name: alan("ad").trim(), from_name: alan("ad").trim() }, "Gönderen adı kaydedildi")} />
        </>
      ),
    },
    {
      k: "yanit", ad: "Yanıt adresi", deger: cfgMetni(cfg, "reply_to") || "Gönderen adresinin kutusu",
      govde: (
        <>
          <Alan etiket="Yanıtlar bu adrese gelsin" hata={h.yanit}>
            <input value={alan("yanit")} onChange={(e) => yaz("yanit", e.target.value)} type="email" placeholder={b?.alanAdi ? `destek@${b.alanAdi}` : "destek@alanadiniz.com"}
              className="kbp-girdi" style={{ ...girdi(!!h.yanit), maxWidth: 420 }} />
          </Alan>
          <Dugmeler mesgul={mesgul} vazgec={kapat} kaydet={() => {
            const e = yanitAdresiHatasi(alan("yanit"));
            if (e) { setH({ yanit: e }); return; }
            ayarYaz({ reply_to: alan("yanit").trim() }, alan("yanit").trim() ? "Yanıt adresi kaydedildi" : "Yanıtlar gönderen kutusuna gelecek");
          }} />
        </>
      ),
    },
    {
      k: "logo", ad: "Logo",
      deger: !logoAcik ? "Kapalı · site adı yazılır" : siteLogosu ? "Site logosu" : "Sitede logo yok · site adı yazılır",
      govde: (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 16, background: "#F6F7F4", flexWrap: "wrap" }}>
            <span style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", minHeight: 30 }}>
              <LogoOnizleme src={alan("logo") ? siteLogosu : null} ad={siteAdi || "Site adı"} />
            </span>
            <Anahtar acik={alan("logo") === "1"} etiket="Postalarda site logosu" degis={(v) => yaz("logo", v ? "1" : "")} />
          </div>
          {!siteLogosu ? (
            <button type="button" style={{ ...dugme("duz", true), alignSelf: "flex-start", textDecoration: "underline", textUnderlineOffset: 3 }}
              onClick={() => api.go("settings", "tab:brand")}>Logo yükle</button>
          ) : null}
          <Dugmeler mesgul={mesgul} vazgec={kapat} kaydet={() => {
            const v = alan("logo") === "1";
            if (v === logoAcik) { kapat(); return; }
            ayarYaz({ logo_goster: v }, v ? "Postalarda logo açık" : "Postalarda logo kapalı");
          }} />
        </>
      ),
    },
    {
      k: "altbilgi", ad: "Altbilgi", deger: cfgMetni(cfg, "footer_note") || "Yok",
      govde: (
        <>
          <Alan etiket="Postaların altında görünür">
            <input value={alan("altbilgi")} onChange={(e) => yaz("altbilgi", e.target.value)} maxLength={300} placeholder="Şirket adı ve açık adres" className="kbp-girdi" style={girdi()} />
          </Alan>
          <Dugmeler mesgul={mesgul} vazgec={kapat} kaydet={() => ayarYaz({ footer_note: alan("altbilgi").trim() }, "Altbilgi kaydedildi")} />
        </>
      ),
    },
    {
      k: "sinir", ad: "Saatlik gönderim sınırı", deger: sinirMetni(b?.gonderimSiniri), kapali: sunucuYok,
      govde: (
        <>
          <Alan etiket="Gönderen başına saatte en çok (0: kapalı)" hata={h.sinir}>
            <input value={alan("sinir")} onChange={(e) => yaz("sinir", e.target.value)} inputMode="numeric" className="kbp-girdi" style={{ ...girdi(!!h.sinir), maxWidth: 200 }} />
          </Alan>
          <span style={altStili}>Sistem postaları bu sınıra girmez.</span>
          <Dugmeler mesgul={mesgul} vazgec={kapat} kaydet={() => {
            const e = tamSayiHatasi(alan("sinir"), 100000);
            if (e) { setH({ sinir: e }); return; }
            sunucuAyariYaz({ gonderim_siniri: Number(alan("sinir")) }, "Saatlik sınır kaydedildi", true);
          }} />
        </>
      ),
    },
    {
      k: "kota", ad: "Yeni hesap kotası", deger: `Yazar ${kotaMetni(b?.kotaYazarMb)} · Editör ve yönetici ${kotaMetni(b?.kotaEditorMb)}`, kapali: sunucuYok,
      govde: (
        <>
          <Izgara en={200}>
            <Alan etiket="Yazar (MB, 0: sınırsız)" hata={h.yazar}><input value={alan("yazar")} onChange={(e) => yaz("yazar", e.target.value)} inputMode="numeric" className="kbp-girdi" style={girdi(!!h.yazar)} /></Alan>
            <Alan etiket="Editör ve yönetici (MB)" hata={h.editor}><input value={alan("editor")} onChange={(e) => yaz("editor", e.target.value)} inputMode="numeric" className="kbp-girdi" style={girdi(!!h.editor)} /></Alan>
          </Izgara>
          <span style={altStili}>Panelden yeni açılan hesaplara uygulanır.</span>
          <Dugmeler mesgul={mesgul} vazgec={kapat} kaydet={() => {
            const e1 = tamSayiHatasi(alan("yazar"), 1048576), e2 = tamSayiHatasi(alan("editor"), 1048576);
            if (e1 || e2) { setH({ ...(e1 ? { yazar: e1 } : {}), ...(e2 ? { editor: e2 } : {}) }); return; }
            sunucuAyariYaz({ kota_yazar_mb: Number(alan("yazar")), kota_editor_mb: Number(alan("editor")) }, "Kota kaydedildi", false);
          }} />
        </>
      ),
    },
  ];

  return (
    <section aria-label="E-posta ayarları" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <h3 style={{ ...baslikStili, fontSize: 22, marginBottom: 8 }}>Ayarlar</h3>
      <div className="kbp-ayar-izgara" style={{ display: "grid", gap: 12 }}>
        {satirlar.map((x) => (
          <AyarSatiri key={x.k} k={x.k} ad={x.ad} deger={x.deger} uyari={x.uyari} kapali={x.kapali ?? (!yonetir ? "Yalnız görüntüleme" : null)}
            acik={acik === x.k} ac={() => ac(x.k)} kapat={kapat}>{x.govde}</AyarSatiri>
        ))}
      </div>
      {yeni && b?.alanAdi ? <YeniGonderen api={api} alan={b.alanAdi} site={site} durum={durum} kapat={() => setYeni(false)} secildi={() => kapatSatir("gonderen")} /> : null}
    </section>
  );
}

function DenemePostasi({ api, gonderimVar, site }: { api: PostaApi; gonderimVar: boolean; site: string }) {
  const benEposta = (() => { const e = (api.ben() as { eposta?: unknown } | null)?.eposta; return typeof e === "string" ? e : ""; })();
  const [to, setTo] = React.useState(benEposta);
  const [h, setH] = React.useState<string | null>(null);
  /* 39: Önizle aynı çizimi gösterir (40: şeridin rengi ve simgesi otomatik; ayarı yok) */
  const [onizle, setOnizle] = React.useState(false);
  const [mesgul, calistir] = useMesgul();
  const konu = `${site || "Site"} · deneme e-postası`;
  const metin = "Bu bir deneme e-postasıdır. Panelden gönderildi.";
  const gonder = () => void calistir(async () => {
    const t = to.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) { setH("Geçerli bir e-posta adresi yaz"); return; }
    if (!gonderimVar) { api.toast("error", "Gönderen adresi seçilmedi", "Ayarlar'da gönderen adresini seç; sonra yeniden dene."); return; }
    try {
      const { error } = await sbAl(api).rpc("admin_mail_send", { p: { to: [t], subject: konu, body: metin, is_html: false } });
      if (error) throw new Error(hata(error));
      api.toast("success", "Deneme e-postası kuyruğa alındı", t);
    } catch (e) { api.toast("error", "Gönderilemedi", hata(e)); }
  });
  return (
    <section aria-label="Deneme e-postası" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <h3 style={{ ...baslikStili, fontSize: 22 }}>Deneme e-postası</h3>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input value={to} onChange={(e) => { setTo(e.target.value); setH(null); }} type="email" placeholder="E-posta adresi" aria-label="Deneme e-postası adresi"
          onKeyDown={(e) => { if (e.key === "Enter") gonder(); }} className="kbp-girdi" style={{ ...girdi(!!h), flex: 1, minWidth: 220, width: "auto", height: 52 }} />
        <button type="button" style={{ ...dugme("ikincil"), height: 52 }} onClick={() => setOnizle(true)}>Önizle</button>
        <button type="button" style={{ ...dugme("ana"), height: 52, opacity: mesgul ? 0.6 : 1 }} disabled={mesgul} onClick={gonder}>{mesgul ? "Gönderiliyor…" : "Gönder"}</button>
      </div>
      {h ? <span role="alert" style={{ fontSize: 13, color: R.kirmizi }}>{h}</span> : null}
      {onizle ? <OnizlemePenceresi api={api} istek={{ anahtar: "raw", konu, govde: metin }} kapat={() => setOnizle(false)} /> : null}
    </section>
  );
}

export function EpostaGenel(props: { db?: unknown; api?: unknown }) {
  const api = useSabitPostaApi(props.api);
  const { durum, satir, kasa, site, cfg, ist } = veri(props.db);
  /* sitenin adı (Ayarlar › Genel); gönderen adı boşken öneri ve deneme postasının konusu */
  const ayar = (props.db && typeof props.db === "object"
    ? (props.db as { settings?: { siteName?: unknown; logoLight?: unknown; logoDark?: unknown } }).settings : null) ?? null;
  const siteAdi = typeof ayar?.siteName === "string" ? ayar.siteName.trim() : "";
  const logo = [ayar?.logoLight, ayar?.logoDark].find((x): x is string => typeof x === "string" && /^https?:\/\//i.test(x)) ?? null;
  if (!api) return null;
  const b = durum.baglanti;
  const gonderimVar = !!(b?.etkin && b.anahtar && b.gonderen);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <PostaStili />
      <EpostaBaglanti db={props.db} api={props.api} />
      <Istatistikler ist={ist} cfg={cfg} />
      <AnaAyarlar api={api} durum={durum} satir={satir} kasa={kasa} cfg={cfg} site={site || siteAdi} siteAdi={siteAdi} siteLogosu={logo} />
      <DenemePostasi api={api} gonderimVar={gonderimVar} site={gonderenAdi(cfg) || siteAdi} />
    </div>
  );
}

function YeniGonderen({ api, alan, site, durum, kapat, secildi }: { api: PostaApi; alan: string; site: string; durum: PostaDurumu; kapat: () => void; secildi?: () => void }) {
  const [yerel, setYerel] = React.useState("noreply");
  const [ad, setAd] = React.useState(site);
  const [hm, setHm] = React.useState<string | null>(null);
  const [mesgul, calistir] = useMesgul();
  const ac = () => void calistir(async () => {
    const y = yerel.trim().toLowerCase();
    const adres = `${y}@${alan}`;
    const e = yerelAdDenetle(y) ?? (durum.hesaplar.some((h) => h.adres === adres || h.takmaAdlar.includes(adres)) || durum.listeler.some((l) => l.adres === adres)
      ? "Bu adres kullanılıyor; listeden seç" : null);
    setHm(e);
    if (e) return;
    const sb = sbAl(api);
    try {
      api.toast("info", "Hesap açılıyor…", adres);
      const r = await komut(sb, { tur: "olustur", yerel: y, sistem: true, ...(ad.trim() ? { gorunen_ad: ad.trim().slice(0, 120) } : {}), kota_mb: 1024 });
      if (!r.ok) { api.toast(r.bekliyor ? "info" : "error", r.bekliyor ? "Kuyrukta" : "Hesap açılamadı", r.ileti); return; }
      const { error } = await sb.rpc("admin_posta_gonderen_sec", { p_adres: adres });
      if (error) throw new Error(hata(error));
      api.toast("success", "Gönderen adresi hazır", adres);
      kapat();
      secildi?.();
      await Promise.resolve(api.yenile());
    } catch (x) { api.toast("error", "Olmadı", hata(x)); }
  });
  return (
    <Pencere baslik="Yeni gönderen adresi" kapat={kapat}
      aciklama="Sunucuda bu adresle bir hesap açılır ve gönderen adresi yapılır. Yanıtlar bu kutuya düşer."
      alt={<><button type="button" style={dugme("ikincil")} onClick={kapat}>Vazgeç</button><button type="button" style={dugme("koyu")} disabled={mesgul} onClick={ac}>{mesgul ? "Açılıyor…" : "Aç ve seç"}</button></>}>
      <Izgara en={200}>
        <Alan etiket={`Adres · @${alan} öncesi`} hata={hm}><input value={yerel} onChange={(e) => { setYerel(e.target.value); setHm(null); }} autoComplete="off" spellCheck={false} className="kbp-girdi" style={girdi(!!hm)} /></Alan>
        <Alan etiket="Görünen ad"><input value={ad} onChange={(e) => setAd(e.target.value)} maxLength={120} placeholder="Site adı" className="kbp-girdi" style={girdi()} /></Alan>
      </Izgara>
    </Pencere>
  );
}

/* ══ DNS ═════════════════════════════════════════════════════════════ */

export function EpostaDns(props: { db?: unknown; api?: unknown }) {
  const api = useSabitPostaApi(props.api);
  const { durum } = veri(props.db);
  const b = durum.baglanti;
  const alan = b?.alanAdi ?? "";
  const kayitlar = React.useMemo(() => bolgeCoz(b?.dns ?? null, alan), [b?.dns, alan]);
  const [bulunan, setBulunan] = React.useState<Record<string, string[] | null> | null>(null);
  const [onerilen, setOnerilen] = React.useState(false);
  const [mesgul, calistir] = useMesgul();
  if (!api) return null;
  const anahtar = (k: Pick<DnsKaydi, "ad" | "tur">) => `${k.ad}|${k.tur}`;
  const sonucu = (k: DnsKaydi): DnsSonucu | null => (bulunan ? karsilastir(k, bulunan[anahtar(k)] ?? null) : null);
  const ozet = dnsOzeti(kayitlar, sonucu);

  const denetle = () => void calistir(async () => {
    const q = sorgular(kayitlar);
    if (!q.length) return;
    try {
      const r = await fetch("/api/kurulum/dns", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ alan, sorgular: q }) });
      const j = (await r.json().catch(() => ({}))) as { sonuclar?: Array<{ ad?: unknown; tur?: unknown; degerler?: unknown }>; error?: unknown };
      if (!r.ok) throw new Error(typeof j.error === "string" ? j.error : `DNS okunamadı (HTTP ${r.status})`);
      const m: Record<string, string[] | null> = {};
      for (const s of j.sonuclar ?? []) {
        if (typeof s.ad !== "string" || typeof s.tur !== "string") continue;
        m[`${s.ad}|${s.tur}`] = Array.isArray(s.degerler) ? s.degerler.filter((x): x is string => typeof x === "string") : null;
      }
      setBulunan(m);
    } catch (e) { api.toast("error", "DNS okunamadı", hata(e)); }
  });
  const esitle = () => void calistir(async () => {
    try {
      const r = await komut(sbAl(api), { tur: "liste" }, 60_000);
      api.toast(r.ok ? "success" : "error", r.ok ? "Sunucudan okundu" : "Okunamadı", r.ileti);
      await Promise.resolve(api.yenile());
    } catch (e) { api.toast("error", "Okunamadı", hata(e)); }
  });
  const kopyala = (m: string) => navigator.clipboard?.writeText(m).then(() => api.toast("success", "Kopyalandı"), () => api.toast("error", "Kopyalanamadı"));
  const goster = kayitlar.filter((k) => onerilen || k.onem === "zorunlu");
  const SONUC_TON: Record<DnsSonucu, "yesil" | "sari" | "kirmizi" | "gri"> = { dogru: "yesil", farkli: "sari", yok: "kirmizi", bilinmiyor: "gri" };

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 14 }} aria-label="Alan adı doğrulama">
      <PostaStili />
      <div style={{ display: "flex", alignItems: "flex-end", gap: 10, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 220, display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontFamily: "Wise, Inter, sans-serif", fontSize: 26, lineHeight: 1.1 }}>Alan adı doğrulama (DNS)</span>
          <span style={{ fontSize: 14, color: R.gri }}>{alan ? `${alan} · ${ozet.metin}` : "Posta sunucusu bağlı değil"}</span>
        </div>
        <button type="button" style={dugme("ikincil")} disabled={mesgul || !b?.anahtar} onClick={esitle}>Sunucudan yeniden oku</button>
        <button type="button" style={dugme("koyu")} disabled={mesgul || !kayitlar.length} onClick={denetle}>{mesgul ? "Okunuyor…" : "DNS'i denetle"}</button>
      </div>
      {!kayitlar.length ? (
        <Uyari ton="gri">Sunucu henüz kayıt önermedi. Bağlantı kurulduktan sonra “Sunucudan yeniden oku”ya bas (bot ayrıca 6 saatte bir okur).</Uyari>
      ) : (
        <>
          <span style={{ fontSize: 14, color: R.gri, lineHeight: 1.5 }}>
            Bu kayıtları alan adının DNS yönetimine (ör. Cloudflare, alan adı sağlayıcısı) ekle. Ad sütunundaki “@” alan adının kendisidir. Değerler posta sunucusundan gelir.
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {goster.map((k) => {
              const s = sonucu(k);
              const bul = bulunan?.[anahtar(k)];
              return (
                <div key={`${k.ad}|${k.tur}|${k.deger}`} style={{ display: "flex", flexDirection: "column", gap: 10, padding: 16, borderRadius: 20, background: R.zemin, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <strong style={{ fontSize: 16 }}>{k.baslik}</strong>
                    <Rozet metin={k.onem === "zorunlu" ? "Gerekli" : "Önerilen"} ton={k.onem === "zorunlu" ? "yesil" : "gri"} />
                    {s ? <Rozet metin={SONUC_ADI[s]} ton={SONUC_TON[s]} /> : null}
                  </div>
                  {k.aciklama ? <span style={{ fontSize: 13, color: R.gri, lineHeight: 1.45 }}>{k.aciklama}</span> : null}
                  <div style={{ display: "grid", gridTemplateColumns: "auto minmax(0,1fr) auto", gap: "6px 10px", alignItems: "center", padding: "10px 12px", borderRadius: 14, background: "#fff", fontSize: 13 }}>
                    <span style={{ color: R.soluk }}>Ad</span>
                    <code style={{ overflowWrap: "anywhere", fontFamily: "ui-monospace, Menlo, monospace" }}>{goreliAd(k.ad, alan)}</code>
                    <button type="button" style={dugme("ikincil", true)} onClick={() => kopyala(goreliAd(k.ad, alan))}>Kopyala</button>
                    <span style={{ color: R.soluk }}>Tür</span>
                    <code style={{ fontFamily: "ui-monospace, Menlo, monospace" }}>{k.tur}</code>
                    <span />
                    <span style={{ color: R.soluk }}>Değer</span>
                    <code style={{ overflowWrap: "anywhere", fontFamily: "ui-monospace, Menlo, monospace", maxHeight: 120, overflow: "auto" }}>{k.deger}</code>
                    <button type="button" style={dugme("ikincil", true)} onClick={() => kopyala(k.deger)}>Kopyala</button>
                  </div>
                  {s === "farkli" && bul?.length ? (
                    <span style={{ fontSize: 13, color: R.sari, overflowWrap: "anywhere" }}>DNS'te bulunan: {bul.slice(0, 3).join(" · ").slice(0, 400)}</span>
                  ) : null}
                </div>
              );
            })}
          </div>
          {kayitlar.some((k) => k.onem === "onerilen") ? (
            <button type="button" style={{ ...dugme("duz", true), alignSelf: "flex-start" }} onClick={() => setOnerilen((x) => !x)}>
              {onerilen ? "Yalnız gerekli kayıtlar" : `Önerilen kayıtları da göster (${kayitlar.filter((k) => k.onem === "onerilen").length})`}
            </button>
          ) : null}
        </>
      )}
    </section>
  );
}
