"use client";
/**
 * MOBİL UYGULAMA › PLATFORM DAĞILIMI (50; 51: indirmeler, düzenleme ve kaldırma burada; 57: yalnız toplam)
 *
 * ┌─ MAĞAZA BAĞLANTISI BU KARTTA (servis sayfası yok) ─────────────────┐
 * │ iOS ve Android satırı: son 7 günün payı ve bugün aktif kişi (cihaz │
 * │ verisi), altında mağazanın kendi verisi — yayındaki sürüm, TOPLAM   │
 * │ indirme (57: 30 günlük grafik ve tablo kalktı), puan ve             │
 * │ değerlendirme sayısı.                                                │
 * │ Bağlı değilse "Bağla": sihirbaz hazırlıkla açılır (ne işe yarar,    │
 * │ bilgi nereden alınır, sık hatalar; bağlan ve sına).                 │
 * │ Bağlıysa "Düzenle": aynı sihirbaz kayıtlı ayarlarla bağlantı        │
 * │ adımında açılır (hazırlık geri düğmesiyle); "Bağlantıyı kaldır":     │
 * │ okuma durur, kayıtlı anahtarlar silinir. Uydurma sayı yok.          │
 * └────────────────────────────────────────────────────────────────────┘
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import React from "react";

import { hata, onayOku } from "@/components/admin/kisi/ortak";
import { kaydet, sirSil } from "@/components/admin/saglayici/islemler";
import { DurumRozeti } from "@/components/admin/servis/ServisKarti";
import { useSihirbaz } from "@/components/admin/servis/Sihirbaz";
import {
  magazaOku, magazaOkunmus, magazaOnDolgu, puanAltMetni, puanMetni, toplamIndirme,
  type MagazaDurumu, type MagazaIndirme, type MagazaPlatformu,
} from "@/lib/magaza";
import { altyapiKartlari, type ServisKartModeli } from "@/lib/servis-kartlari";
import type { SaglayiciSatiri } from "@/lib/servis-tanim";
import { onceMetni } from "@/prototip/veri/canli";

/** Mantık katmanının hesapladığı cihaz verisi (son 7 gün, bugün) */
export interface PlatformSayilari {
  veriVar: boolean;
  iosPct: number;
  androidPct: number;
  iosBugun: number;
  androidBugun: number;
  /** cihazların bildirdiği en yeni sürüm (mağaza verisi yoksa gösterilir) */
  iosCihazSurumu: string;
  androidCihazSurumu: string;
}

interface Api {
  go: (page: string, id?: string | null) => void;
  sb: () => SupabaseClient | null;
  toast: (tur: "success" | "error" | "info", baslik: string, metin?: string | Error) => void;
  yenile?: () => unknown;
}

function apiAl(x: unknown): Api | null {
  const a = x as Partial<Api> | null | undefined;
  return a && typeof a.go === "function" && typeof a.sb === "function" && typeof a.toast === "function" ? (a as Api) : null;
}

const PLATFORM: Record<MagazaPlatformu, { ad: string; magaza: string; bagla: string; logo: string; renk: string; anahtar: "appstore" | "googleplay" }> = {
  ios: { ad: "iOS", magaza: "App Store", bagla: "App Store'u bağla", logo: "/assets/logos/appstore.webp", renk: "var(--kb-ana, #163300)", anahtar: "appstore" },
  android: { ad: "Android", magaza: "Google Play", bagla: "Google Play'i bağla", logo: "/assets/logos/android.png", renk: "var(--kb-vurgu, #9FE870)", anahtar: "googleplay" },
};

function sayilariOku(v: unknown): PlatformSayilari {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  const n = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? x : 0);
  const s = (x: unknown) => (typeof x === "string" ? x : "");
  return {
    veriVar: o.veriVar === true,
    iosPct: Math.min(100, n(o.iosPct)), androidPct: Math.min(100, n(o.androidPct)),
    iosBugun: n(o.iosBugun), androidBugun: n(o.androidBugun),
    iosCihazSurumu: s(o.iosCihazSurumu), androidCihazSurumu: s(o.androidCihazSurumu),
  };
}

const kisa = (n: number) => (n >= 1e4 ? `${(n / 1e3).toFixed(1).replace(".", ",")} B` : n.toLocaleString("tr-TR"));

const dugme = (ana: boolean): React.CSSProperties => ({
  height: 36, padding: "0 14px", borderRadius: 999, border: "none", background: ana ? "var(--kb-vurgu, #9FE870)" : "var(--kb-notr, #EDF0EA)", color: "var(--kb-ana, #163300)",
  fontSize: 13.5, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap", flex: "none", fontFamily: "inherit",
});

function Yildiz() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none" }}>
      <path fill="#163300" d="M12 3l2.7 5.6 6.3.9-4.5 4.4 1 6.1L12 17l-5.5 3 1-6.1L3 9.5l6.3-.9z" />
    </svg>
  );
}

/**
 * 57 · toplam indirme (Wise: tek büyük sayı). Okunamadıysa önceki sayı ve küçük bir uyarı; hesap bitmediyse
 * "Hesaplanıyor…" (App Store'da ilk okumada geçmiş yılların raporları alınıyor).
 */
function ToplamIndirme({ x }: { x: MagazaIndirme }) {
  const t = toplamIndirme(x);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
      <span style={{ fontSize: 13, color: "#454745" }}>Toplam indirme</span>
      {t.deger !== null ? (
        <span style={{ fontFamily: "Wise,Inter,sans-serif", fontSize: 34, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{t.deger}</span>
      ) : (
        <span style={{ fontSize: 15, fontWeight: 600, color: "#6A6C6A" }}>{t.durum === "hata" ? "Okunamadı" : "Hesaplanıyor…"}</span>
      )}
      {x.hata ? (
        <span role="status" style={{ marginTop: 6, fontSize: 12.5, lineHeight: 1.45, color: "#6B4500", background: "#FFF1D1", borderRadius: 12, padding: "8px 10px", overflowWrap: "anywhere" }}>
          {`İndirme sayısı okunamadı: ${x.hata}`}
        </span>
      ) : null}
    </div>
  );
}

function MagazaSatiri({ p, k, m, ac, duzenle, kaldir }: {
  p: MagazaPlatformu; k: ServisKartModeli | null; m: MagazaDurumu | null; ac: () => void; duzenle: () => void; kaldir: (() => void) | null;
}) {
  const P = PLATFORM[p];
  const kutu: React.CSSProperties = { display: "flex", alignItems: "center", gap: 10, minHeight: 44, flexWrap: "wrap" };
  /* sütun düzeninde (bağlı mağaza) esneme yok: yalnız içeriği kadar yer */
  const blok: React.CSSProperties = { minWidth: 0, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2 };
  if (!k || !k.bagli) {
    return (
      <div style={kutu}>
        <button type="button" onClick={ac} style={dugme(true)}>{P.bagla}</button>
      </div>
    );
  }
  const islemler = (
    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
      <button type="button" onClick={duzenle} style={dugme(false)}>Düzenle</button>
      {kaldir ? (
        <button type="button" onClick={kaldir} style={{ ...dugme(false), background: "transparent", color: "#A8200D", padding: "0 10px" }}>Bağlantıyı kaldır</button>
      ) : null}
    </div>
  );
  /* 57: puan ve değerlendirme satırı (son başarılı okumadan; sorun anında da görünür) */
  const puan = m && magazaOkunmus(m) ? (
    <span style={{ display: "flex", alignItems: "center", flexWrap: "wrap", columnGap: 6, rowGap: 2, fontSize: 14, minWidth: 0 }}>
      {m.puan !== null ? (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Yildiz /><b style={{ fontWeight: 700 }}>{puanMetni(m.puan)}</b></span>
      ) : null}
      <span style={{ color: "#454745", overflowWrap: "anywhere" }}>{m.puan !== null ? `· ${puanAltMetni(m)}` : puanAltMetni(m)}</span>
    </span>
  ) : null;
  const hata = m?.sonHata ?? null;
  if (hata || k.ton === "hata" || k.ton === "uyari") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <span style={blok}>
          <DurumRozeti durum={hata ? "Okunamadı" : k.durum} ton={hata ? "hata" : k.ton} />
          {hata ? <span style={{ fontSize: 12.5, lineHeight: 1.4, color: "#A8200D", overflowWrap: "anywhere" }}>{hata}</span> : null}
        </span>
        {m?.indirme ? <ToplamIndirme x={m.indirme} /> : null}
        {puan}
        {islemler}
      </div>
    );
  }
  if (!m || !magazaOkunmus(m)) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <span style={{ fontSize: 13, lineHeight: 1.4, color: "#454745" }}>Bağlandı · mağaza verisi birkaç dakika içinde gelir</span>
        {islemler}
      </div>
    );
  }
  /* 57: sade — toplam indirme, puan ve değerlendirme; okuma zamanı yalnız ipucunda */
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }} title={`Mağaza verisi ${onceMetni(m.okundu).toLocaleLowerCase("tr-TR")}`}>
      {m.indirme ? (
        <ToplamIndirme x={m.indirme} />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
          <span style={{ fontSize: 13, color: "#454745" }}>Toplam indirme</span>
          <button type="button" onClick={duzenle}
            style={{ alignSelf: "flex-start", border: "none", background: "transparent", padding: 0, color: "var(--kb-ana, #163300)", fontSize: 13.5, fontWeight: 600,
              textDecoration: "underline", textUnderlineOffset: 3, cursor: "pointer", fontFamily: "inherit" }}>
            Toplam indirmeyi ekle
          </button>
        </div>
      )}
      {puan}
      {islemler}
    </div>
  );
}

export default function PlatformDagilimi(props: { pd?: unknown; db?: unknown; api?: unknown }) {
  const api = apiAl(props.api);
  const onay = onayOku(props.api);
  const db = (props.db ?? {}) as { saglayicilar?: SaglayiciSatiri[]; servisAyar?: Record<string, unknown>; magaza?: unknown;
    mobile?: { appStore?: unknown; playStore?: unknown } };
  const [sihirbaz, sihirbazAc] = useSihirbaz(props.db, props.api);
  const [mesgul, setMesgul] = React.useState<string | null>(null);
  const s = sayilariOku(props.pd);
  const magaza = magazaOku(db.magaza);
  const kartlar = altyapiKartlari("magaza", db);
  const satirlar: MagazaPlatformu[] = ["ios", "android"];

  return (
    <section aria-label="Platform dağılımı" style={{ background: "#fff", border: "1px solid #E8EAE5", borderRadius: 28, padding: 22,
      display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.01em" }}>Platform dağılımı</span>
        <span style={{ fontSize: 14, color: "#454745" }}>Son 7 günde uygulamayı açanlar</span>
      </div>
      <div aria-hidden="true" style={{ display: "flex", height: 16, borderRadius: 999, overflow: "hidden", background: "var(--kb-notr, #EDF0EA)", gap: s.veriVar ? 3 : 0 }}>
        {s.veriVar ? (
          <>
            <div style={{ flex: s.iosPct, background: "var(--kb-ana, #163300)", borderRadius: 999 }} />
            <div style={{ flex: s.androidPct, background: "var(--kb-vurgu, #9FE870)", borderRadius: 999 }} />
          </>
        ) : null}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))", gap: 12 }}>
        {satirlar.map((p) => {
          const P = PLATFORM[p];
          const m = magaza[p];
          const k = kartlar.find((x) => x.anahtar === P.anahtar) ?? null;
          const satir = (db.saglayicilar ?? []).find((x) => x && x.tip === P.anahtar && x.tur === "altyapi") ?? null;
          const surum = (m?.etkin ? m.surum : null) ?? (p === "ios" ? s.iosCihazSurumu : s.androidCihazSurumu);
          const pct = p === "ios" ? s.iosPct : s.androidPct;
          const bugun = p === "ios" ? s.iosBugun : s.androidBugun;
          /* onboarding: önce hazırlık (kurulum dokümanı), sonra bağlantı → sınama; "Mağaza bağlantıları"ndaki adres önerilir */
          const ac = () => sihirbazAc(P.anahtar, undefined, {
            hazirlik: true,
            onDolgu: magazaOnDolgu(p, p === "ios" ? db.mobile?.appStore : db.mobile?.playStore),
            /* kapalı ya da eksik satır varsa sihirbaz onun ayarıyla açılır (öneri yerine) */
            satirId: k && k.hedef.tur === "sihirbaz" ? k.hedef.satirId : null,
          });
          /* 51: düzenleme aynı sihirbazda: kayıtlı ayarlarla bağlantı adımı; sınama başarılıysa kapanır */
          const duzenle = () => sihirbazAc(P.anahtar, "edit", { hazirlik: true, adim: 2, satirId: satir?.id ?? P.anahtar });
          const kaldir = api && satir ? () => onay(`${P.magaza} bağlantısı kaldırılsın mı?`,
            "Mağaza verisi artık okunmaz; kayıtlı anahtarlar silinir. İstediğinde yeniden bağlayabilirsin.", "Bağlantıyı kaldır", () => {
              const sb = api.sb();
              if (!sb || mesgul) return;
              setMesgul(p);
              void (async () => {
                try {
                  for (const x of satir.sirlar ?? []) await sirSil(sb, satir.id, x.alan);
                  await kaydet(sb, { id: satir.id, etkin: false });
                  api.toast("success", "Bağlantı kaldırıldı", P.magaza);
                  api.yenile?.();
                } catch (e) {
                  api.toast("error", "Bağlantı kaldırılamadı", hata(e));
                } finally {
                  setMesgul(null);
                }
              })();
            }) : null;
          return (
            <div key={p} aria-busy={mesgul === p} style={{ display: "flex", flexDirection: "column", gap: 12, padding: 18, borderRadius: 20, background: "var(--kb-notr-acik, #F6F7F4)", minWidth: 0,
              opacity: mesgul === p ? 0.6 : 1, transition: "opacity .2s" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 40, height: 40, borderRadius: 12, background: "#fff", display: "grid", placeItems: "center", flex: "none" }}>
                  <span style={{ width: 24, height: 24, backgroundImage: `url(${P.logo})`, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center" }} />
                </span>
                <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
                  <span style={{ fontSize: 15, fontWeight: 700 }}>{P.ad}</span>
                  <span style={{ fontSize: 12, color: "#6A6C6A", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {`${P.magaza} · v${surum || "—"}`}
                  </span>
                </span>
                <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 999, background: P.renk, flex: "none" }} />
              </div>
              <span style={{ fontFamily: "Wise,Inter,sans-serif", fontSize: 36, lineHeight: 1 }}>{s.veriVar ? `%${pct}` : "—"}</span>
              <span style={{ fontSize: 13, color: "#454745" }}>{`${kisa(bugun)} kişi bugün aktif`}</span>
              <div style={{ height: 1, background: "#E8EAE5" }} />
              <MagazaSatiri p={p} k={k} m={m} ac={ac} duzenle={duzenle} kaldir={kaldir} />
            </div>
          );
        })}
      </div>
      {sihirbaz}
    </section>
  );
}
