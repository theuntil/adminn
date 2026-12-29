"use client";

/**
 * Depolama › tarayıcıdan yükleme (yama 317).
 *
 * Panel ve site medyayı tarayıcıdan doğrudan R2'ye yüklüyor; kovanın CORS kuralı
 * bu adreslere izin vermezse her yükleme düşüyordu (kullanıcı kuralı elle yazıyor,
 * adresin sonuna "/" koyunca hiç eşleşmiyordu). Burada:
 *   • Sına   — 1×1 görseli gerçekten yükleyip siler (sonuç tostta, ayrıntısıyla)
 *   • Kur    — kuralı kovaya yazar (anahtarın kova yetkisi yoksa kopyalanacak kural çıkar); 34: kovadaki mevcut
 *              izinli adresler korunur (corsBirlestir), kural bütün olarak yazıldığı için silinmesinler
 *   • 34: genel adres Cloudflare'in geliştirme adresiyse (r2.dev: hız sınırlı, önbelleksiz) üretim uyarısı
 *   • 35: Denetle — her adres için kovanın GERÇEKTEN izin verip vermediği (bot tarayıcının ön isteğini gönderir;
 *         anahtar yetkisi gerekmez, kural Cloudflare'e elle yapıştırıldıysa da doğrulanır). Liste bota kaydedilir:
 *         nabız on dakikada bir izler, kural silinirse (yazabilen anahtarda) geri yazar ya da panelde hataya düşürür.
 *         R2'de CORS bir İZİN LİSTESİDİR: kural yoksa hiçbir adres tarayıcıdan yükleyemez.
 */
import * as React from "react";
import { r2Yukle, r2Vazgec } from "@/lib/upload";
import { corsBirlestir, onerilenKaynaklar } from "@/lib/depo-cors";
import { gelistirmeAdresi } from "@/lib/kurulum-sihirbazi";
import type { PanelApi } from "@/components/admin/bildirim/ortak";

const R = { koyu: "#0E0F0C", gri: "#454745", soluk: "#6A6C6A", cizgi: "#E8EAE5", yesil: "var(--kb-vurgu, #9FE870)", yesilKoyu: "var(--kb-ana, #163300)" };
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
type Izin = Record<string, boolean>;

export default function DepoCors({ api, siteAlani, genelAdres }: { api: PanelApi; siteAlani: string | null; genelAdres?: string }) {
  const [durum, setDurum] = React.useState<Durum>("bilinmiyor");
  const [kural, setKural] = React.useState<string[] | null>(null);
  const [webler, setWebler] = React.useState<string[]>([]);
  const [is, setIs] = React.useState<"" | "sina" | "kur" | "denetle">("");
  const [elle, setElle] = React.useState(false);
  const [okunamadi, setOkunamadi] = React.useState(false);
  const [izin, setIzin] = React.useState<Izin | null>(null);
  const [denetimHatasi, setDenetimHatasi] = React.useState<string | null>(null);
  const [hazir, setHazir] = React.useState(false);
  /* api kabuktan gelir; kimliği değişse de denetim yeniden tetiklenmesin */
  const apiRef = React.useRef(api);
  React.useEffect(() => { apiRef.current = api; }, [api]);

  React.useEffect(() => {
    let iptal = false;
    void fetch("/api/depo/cors", { cache: "no-store" }).then((r) => r.json()).then((j: { ok?: boolean; kaynaklar?: string[] }) => {
      if (iptal) return;
      if (j?.ok) setKural(j.kaynaklar ?? []);
      else setOkunamadi(true);   // önerilen "Object Read & Write" anahtar kova ayarını okuyamaz
    }, () => undefined);
    const sb = api.sb();
    if (sb) {
      void sb.rpc("admin_web_istemcileri").then(({ data }) => {
        const l = ((data as { istemciler?: Array<{ adres?: string | null; iptal?: boolean }> } | null)?.istemciler ?? [])
          .filter((x) => !x.iptal).map((x) => String(x.adres ?? ""));
        if (!iptal) setWebler(l);
      }, () => undefined).then(() => { if (!iptal) setHazir(true); });
    } else setHazir(true);
    return () => { iptal = true; };
  }, [api]);

  const kaynaklar = onerilenKaynaklar(typeof window !== "undefined" ? window.location.origin : null, [siteAlani, ...webler]);
  const eksik = izin ? kaynaklar.filter((k) => izin[k] === false) : kural ? kaynaklar.filter((k) => !kural.includes(k)) : [];
  const anahtar = kaynaklar.join(" ");

  /* 35: ön istekle gerçek izin (kaydet: bot bu listeyi izler) */
  const denetle = React.useCallback(async (sessiz: boolean): Promise<Izin | null> => {
    const liste = anahtar ? anahtar.split(" ") : [];
    if (!liste.length) return null;
    if (!sessiz) setIs("denetle");
    try {
      const r = await fetch("/api/depo/cors/sina", {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kaynaklar: liste, kaydet: true }),
      });
      const j = (await r.json().catch(() => null)) as { ok?: boolean; sonuclar?: Array<{ kaynak: string; izinli: boolean }>; ipucu?: string; error?: string } | null;
      if (!r.ok || !j?.ok || !j.sonuclar) {
        setDenetimHatasi(j?.ipucu ?? j?.error ?? `HTTP ${r.status}`);
        return null;
      }
      const m: Izin = {};
      for (const s of j.sonuclar) m[s.kaynak] = s.izinli;
      setIzin(m);
      setDenetimHatasi(null);
      setDurum("bilinmiyor");   // rozet en son işlemi gösterir: denetim, eski "Sına" sonucunun yerine geçer
      if (!sessiz) {
        const yok = liste.filter((k) => m[k] === false);
        if (yok.length) apiRef.current.toast("error", "Yükleme izni eksik", yok.join(", "));
        else apiRef.current.toast("success", "Kova bu adreslerin hepsine izin veriyor");
      }
      return m;
    } catch (e) {
      setDenetimHatasi(e instanceof Error ? e.message : String(e));
      return null;
    } finally {
      if (!sessiz) setIs("");
    }
  }, [anahtar]);

  React.useEffect(() => {
    if (!hazir) return;
    void denetle(true).then((m) => {
      /* kural okunamıyor (anahtar yetkisi) ve izin eksikse elle kurulumu hemen göster */
      if (m && Object.values(m).some((v) => !v)) setElle(true);
    });
  }, [hazir, denetle]);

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
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kaynaklar: corsBirlestir(kaynaklar, kural) }),
      });
      const j = (await r.json().catch(() => null)) as { ok?: boolean; ipucu?: string; error?: string; kaynaklar?: string[] } | null;
      if (r.ok && j?.ok) {
        setKural(j.kaynaklar ?? kaynaklar);
        setElle(false);
        const m = await denetle(true);
        if (m && kaynaklar.some((k) => m[k] === false)) api.toast("info", "Kural yazıldı", "Kovanın uygulaması birkaç saniye sürebilir; sonra Denetle.");
        else api.toast("success", "Yükleme izni kuruldu");
      } else {
        setElle(true);
        api.toast("error", "Kural yazılamadı — elle kur", j?.ipucu ?? j?.error ?? `HTTP ${r.status}`);
      }
    } catch (e) {
      setElle(true);
      api.toast("error", "CORS kurulamadı", e as Error);
    } finally {
      setIs("");
    }
  };

  const kopyala = () => {
    void navigator.clipboard?.writeText(kuralMetni(corsBirlestir(kaynaklar, kural))).then(() => api.toast("success", "Kural kopyalandı"), () => undefined);
  };

  const rozet = durum === "calisiyor" ? { m: "Çalışıyor", bg: "var(--kb-basari-zemin, #E2F6D5)", fg: "var(--kb-basari-yazi, #163300)" }
    : durum === "engelli" ? { m: "Çalışmıyor", bg: "#FFE7E7", fg: "#A8200D" }
    : izin && eksik.length ? { m: "İzin eksik", bg: "#FFE7E7", fg: "#A8200D" }
    : izin ? { m: "İzin var", bg: "var(--kb-yumusak, #E2F6D5)", fg: R.yesilKoyu }
    : eksik.length ? { m: "Kural eksik", bg: "#FFF4D6", fg: "#6B4A00" } : { m: "Sınanmadı", bg: "#F2F4EF", fg: R.gri };

  return (
    <section style={kart} aria-label="Tarayıcıdan yükleme">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 18, fontWeight: 600, flex: "1 1 200px", minWidth: 0 }}>Tarayıcıdan yükleme</span>
        <span style={{ height: 26, padding: "0 10px", borderRadius: 999, background: rozet.bg, color: rozet.fg, fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center" }}>{rozet.m}</span>
        <button type="button" style={dugme("ikincil")} disabled={!!is} onClick={() => void sinat()}>{is === "sina" ? "Sınanıyor…" : "Sına"}</button>
        <button type="button" style={dugme("ikincil")} disabled={!!is || !kaynaklar.length} onClick={() => void denetle(false)}>{is === "denetle" ? "Denetleniyor…" : "Denetle"}</button>
        <button type="button" style={dugme("ana")} disabled={!!is || !kaynaklar.length} onClick={() => void kur()}>{is === "kur" ? "Kuruluyor…" : "Yükleme iznini kur"}</button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {kaynaklar.map((k) => {
          const v = izin ? izin[k] : undefined;
          return (
            <span key={k} title={v === true ? "Kova izin veriyor" : v === false ? "Kova izin vermiyor" : undefined}
              style={{ fontFamily: "ui-monospace,Menlo,monospace", fontSize: 12, padding: "4px 10px", borderRadius: 999, color: R.koyu,
                border: `1px solid ${v === true ? "var(--kb-basari-vurgu, #9FD67C)" : v === false ? "#E8A39A" : kural && !kural.includes(k) ? "#F2C94C" : R.cizgi}` }}>
              {v === true ? "✓ " : v === false ? "✕ " : ""}{k}
            </span>
          );
        })}
      </div>
      {izin && eksik.length ? (
        <div role="note" style={{ fontSize: 13, color: R.gri, lineHeight: 1.45 }}>
          R2'de CORS bir izin listesidir: kural yoksa ya da adres listede değilse tarayıcı yükleyemez (panelde “ağ, yanıt yok”).
          {okunamadi ? " R2 anahtarın kova ayarlarını değiştiremiyor (önerilen Object Read & Write anahtarı değiştiremez): kuralı kopyalayıp Cloudflare › R2 › kova › Settings › CORS Policy'ye yapıştır, sonra Denetle." : " “Yükleme iznini kur” ile yaz."}
        </div>
      ) : null}
      {denetimHatasi ? <div style={{ fontSize: 13, color: "#A8200D" }}>Denetlenemedi: {denetimHatasi}</div> : null}
      {genelAdres && gelistirmeAdresi(genelAdres) ? (
        <div role="note" style={{ padding: "12px 14px", borderRadius: 14, background: "#FFF6E0", color: "#5C3B00", fontSize: 13, lineHeight: 1.45 }}>
          <b>Genel adres geliştirme adresi (r2.dev).</b> Hız sınırlı ve önbelleksiz; yoğun trafikte görseller yüklenmeyebilir. Kovaya kendi
          alan adını bağla (Cloudflare › R2 › kova › Settings › <b>Custom Domains</b>) ve Bağlantı sekmesinde genel adresi onunla değiştir.
        </div>
      ) : null}
      {elle || (izin && eksik.length > 0 && okunamadi) ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <pre style={{ margin: 0, padding: 12, borderRadius: 14, background: "var(--kb-notr-acik, #F6F7F4)", fontSize: 12, overflowX: "auto" }}>{kuralMetni(corsBirlestir(kaynaklar, kural))}</pre>
          <div><button type="button" style={dugme("ikincil")} onClick={kopyala}>Kuralı kopyala</button></div>
        </div>
      ) : null}
    </section>
  );
}
