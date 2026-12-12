"use client";

/**
 * Depolama › tarayıcıdan yükleme (yama 317).
 *
 * Panel ve site medyayı tarayıcıdan doğrudan R2'ye yüklüyor; kovanın CORS kuralı
 * bu adreslere izin vermezse her yükleme düşüyordu (kullanıcı kuralı elle yazıyor,
 * adresin sonuna "/" koyunca hiç eşleşmiyordu). Burada:
 *   • Sına   — 1×1 görseli gerçekten yükleyip siler (sonuç tostta, ayrıntısıyla)
 *   • Kur    — kuralı kovaya yazar (anahtarın kova yetkisi yoksa kopyalanacak kural çıkar)
 */
import * as React from "react";
import { r2Yukle, r2Vazgec } from "@/lib/upload";
import { onerilenKaynaklar } from "@/lib/depo-cors";
import type { PanelApi } from "@/components/admin/bildirim/ortak";

const R = { koyu: "#0E0F0C", gri: "#454745", soluk: "#6A6C6A", cizgi: "#E8EAE5", yesil: "#9FE870", yesilKoyu: "#163300" };
const kart: React.CSSProperties = { background: "#fff", border: `1px solid ${R.cizgi}`, borderRadius: 24, padding: "20px 24px", display: "flex", flexDirection: "column", gap: 12 };
const dugme = (tur: "ana" | "ikincil"): React.CSSProperties => ({
  height: 40, padding: "0 18px", borderRadius: 999, cursor: "pointer", fontSize: 14, fontWeight: 600,
  border: tur === "ana" ? "none" : `1px solid ${R.cizgi}`, background: tur === "ana" ? R.yesil : "#fff", color: R.yesilKoyu,
});

const PNG_1X1 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

function kuralMetni(kaynaklar: string[]): string {
  return JSON.stringify([{
    AllowedOrigins: kaynaklar, AllowedMethods: ["PUT", "GET", "HEAD"],
    AllowedHeaders: ["*"], ExposeHeaders: ["ETag"], MaxAgeSeconds: 3600,
  }], null, 2);
}

type Durum = "bilinmiyor" | "calisiyor" | "engelli";

export default function DepoCors({ api, siteAlani }: { api: PanelApi; siteAlani: string | null }) {
  const [durum, setDurum] = React.useState<Durum>("bilinmiyor");
  const [kural, setKural] = React.useState<string[] | null>(null);
  const [webler, setWebler] = React.useState<string[]>([]);
  const [is, setIs] = React.useState<"" | "sina" | "kur">("");
  const [elle, setElle] = React.useState(false);

  React.useEffect(() => {
    let iptal = false;
    void fetch("/api/depo/cors", { cache: "no-store" }).then((r) => r.json()).then((j: { ok?: boolean; kaynaklar?: string[] }) => {
      if (!iptal && j?.ok) setKural(j.kaynaklar ?? []);
    }, () => undefined);
    const sb = api.sb();
    if (sb) {
      void sb.rpc("admin_web_istemcileri").then(({ data }) => {
        const l = ((data as { istemciler?: Array<{ adres?: string | null; iptal?: boolean }> } | null)?.istemciler ?? [])
          .filter((x) => !x.iptal).map((x) => String(x.adres ?? ""));
        if (!iptal) setWebler(l);
      }, () => undefined);
    }
    return () => { iptal = true; };
  }, [api]);

  const kaynaklar = onerilenKaynaklar(typeof window !== "undefined" ? window.location.origin : null, [siteAlani, ...webler]);
  const eksik = kural ? kaynaklar.filter((k) => !kural.includes(k)) : [];

  const sinat = async () => {
    setIs("sina");
    try {
      const bayt = Uint8Array.from(atob(PNG_1X1), (c) => c.charCodeAt(0));
      const r = await r2Yukle(new Blob([bayt], { type: "image/png" }), "varlik", "yukleme-sinamasi.png");
      void r2Vazgec(r.key);
      setDurum("calisiyor");
      api.toast("success", "Tarayıcıdan yükleme çalışıyor");
    } catch (e) {
      setDurum("engelli");
      api.toast("error", "Yükleme çalışmıyor", e as Error);
    } finally {
      setIs("");
    }
  };

  const kur = async () => {
    setIs("kur");
    try {
      const r = await fetch("/api/depo/cors", {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kaynaklar }),
      });
      const j = (await r.json().catch(() => null)) as { ok?: boolean; ipucu?: string; error?: string; kaynaklar?: string[] } | null;
      if (r.ok && j?.ok) {
        setKural(j.kaynaklar ?? kaynaklar);
        setElle(false);
        api.toast("success", "CORS kuruldu");
      } else {
        setElle(true);
        api.toast("error", "CORS kurulamadı", j?.ipucu ?? j?.error ?? `HTTP ${r.status}`);
      }
    } catch (e) {
      setElle(true);
      api.toast("error", "CORS kurulamadı", e as Error);
    } finally {
      setIs("");
    }
  };

  const kopyala = () => {
    void navigator.clipboard?.writeText(kuralMetni(kaynaklar)).then(() => api.toast("success", "Kural kopyalandı"), () => undefined);
  };

  const rozet = durum === "calisiyor" ? { m: "Çalışıyor", bg: "#E2F6D5", fg: R.yesilKoyu }
    : durum === "engelli" ? { m: "Çalışmıyor", bg: "#FFE7E7", fg: "#A8200D" }
    : eksik.length ? { m: "Kural eksik", bg: "#FFF4D6", fg: "#6B4A00" } : { m: "Sınanmadı", bg: "#F2F4EF", fg: R.gri };

  return (
    <section style={kart} aria-label="Tarayıcıdan yükleme">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 18, fontWeight: 600, flex: "1 1 200px", minWidth: 0 }}>Tarayıcıdan yükleme</span>
        <span style={{ height: 26, padding: "0 10px", borderRadius: 999, background: rozet.bg, color: rozet.fg, fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center" }}>{rozet.m}</span>
        <button type="button" style={dugme("ikincil")} disabled={!!is} onClick={() => void sinat()}>{is === "sina" ? "Sınanıyor…" : "Sına"}</button>
        <button type="button" style={dugme("ana")} disabled={!!is || !kaynaklar.length} onClick={() => void kur()}>{is === "kur" ? "Kuruluyor…" : "Yükleme iznini kur"}</button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {kaynaklar.map((k) => (
          <span key={k} style={{ fontFamily: "ui-monospace,Menlo,monospace", fontSize: 12, padding: "4px 10px", borderRadius: 999,
            border: `1px solid ${kural && !kural.includes(k) ? "#F2C94C" : R.cizgi}`, color: R.koyu }}>{k}</span>
        ))}
      </div>
      {elle ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <pre style={{ margin: 0, padding: 12, borderRadius: 14, background: "#F6F7F4", fontSize: 12, overflowX: "auto" }}>{kuralMetni(kaynaklar)}</pre>
          <div><button type="button" style={dugme("ikincil")} onClick={kopyala}>Kuralı kopyala</button></div>
        </div>
      ) : null}
    </section>
  );
}
