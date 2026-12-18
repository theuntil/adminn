"use client";
/**
 * Kişi sayfasının başlığı (46; 49: sade): kapak ve profil fotoğrafı (yönetici yükler, değiştirir, kaldırır), ad,
 * rol ve yalnız dikkat isteyen rozetler, kullanıcı adı, e-posta, şehir. Son giriş, oturum, etkinlik ve sayılar
 * Genel › Durum ve ilgili kartlarda (başlıkta sayı kutusu yok).
 * Kapak yoksa sitedeki varsayılanın aynısı (Wise yeşil deseni) — panel ile site aynı görünür.
 * Görsel tarayıcıda küçültülüp WebP'ye çevrilir, depoya (varlik/) gider; kaydedilince bot görseli denetler.
 */
import React from "react";

import { siteKoku } from "@/components/admin/bildirim/ortak";
import { r2Yukle, r2Vazgec } from "@/lib/upload";
import { gorselAdresi, rolEtiketi, tarihKisa } from "@/lib/kisi";
import { R, Avatar, IKON, Rozet, Simge, cagir, cdn, dugme, hata } from "./ortak";
import type { KisiBaglami } from "./KisiSayfasi";

const TURLER = new Set(["image/png", "image/jpeg", "image/webp", "image/avif", "image/gif"]);
/** Kapak yüklenmemişse: sitenin yazar ve hesap sayfasındaki varsayılan kapağın aynısı (web public/posta/serit-basari.jpg) */
export const VARSAYILAN_KAPAK = "/assets/bg/kapak-varsayilan.jpg";
const EN_COK_MB = 8;

/** Görseli küçült (GIF ve çözülemeyen dosya olduğu gibi gider) */
async function kucult(dosya: File, enCok: number): Promise<Blob> {
  if (dosya.type === "image/gif" || typeof createImageBitmap !== "function") return dosya;
  try {
    const bmp = await createImageBitmap(dosya);
    const oran = Math.min(1, enCok / Math.max(bmp.width, bmp.height));
    if (oran >= 1 && dosya.type === "image/webp") { bmp.close(); return dosya; }
    const w = Math.max(1, Math.round(bmp.width * oran)), h = Math.max(1, Math.round(bmp.height * oran));
    const tuval = document.createElement("canvas");
    tuval.width = w; tuval.height = h;
    const c = tuval.getContext("2d");
    if (!c) { bmp.close(); return dosya; }
    c.imageSmoothingQuality = "high";
    c.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const blob = await new Promise<Blob | null>((ok) => tuval.toBlob(ok, "image/webp", 0.9));
    return blob && blob.type === "image/webp" ? blob : dosya;
  } catch {
    return dosya;
  }
}

function useGorselYukleyici(b: KisiBaglami, alan: "avatar_key" | "cover_key") {
  const [yuzde, setYuzde] = React.useState<number | null>(null);
  const girdi = React.useRef<HTMLInputElement>(null);
  const ad = alan === "avatar_key" ? "Profil fotoğrafı" : "Kapak görseli";
  const sec = () => girdi.current?.click();
  const yukle = async (f: File) => {
    if (!TURLER.has(f.type)) { b.api.toast("error", "Bu dosya türü yüklenemez", "PNG, JPG, WEBP, AVIF ya da GIF seç."); return; }
    if (f.size > EN_COK_MB * 1024 * 1024) { b.api.toast("error", "Dosya çok büyük", `En çok ${EN_COK_MB} MB.`); return; }
    setYuzde(0);
    let yuklenen: string | null = null;
    try {
      const blob = await kucult(f, alan === "avatar_key" ? 800 : 2000);
      const uzanti = blob.type === "image/webp" ? "webp" : f.type === "image/png" ? "png" : f.type === "image/gif" ? "gif" : f.type === "image/avif" ? "avif" : "jpg";
      const y = await r2Yukle(blob, "varlik", `${alan === "avatar_key" ? "profil" : "kapak"}.${uzanti}`, (p) => setYuzde(p));
      yuklenen = y.key;
      await cagir(b.api, "admin_user_update", { p: { id: b.k.id, [alan]: y.key } });
      yuklenen = null;
      b.api.toast("success", `${ad} güncellendi`);
      await b.yenile();
    } catch (e) {
      /* yüklendi ama profile yazılamadıysa dosya depoda yetim kalmasın */
      if (yuklenen) void r2Vazgec(yuklenen).catch(() => undefined);
      b.api.toast("error", `${ad} yüklenemedi`, hata(e));
    } finally {
      setYuzde(null);
    }
  };
  const kaldir = () => b.onay(`${ad} kaldırılsın mı?`, "Görsel profilden kalkar ve depodan silinir.", "Kaldır", () => {
    void cagir(b.api, "admin_user_update", { p: { id: b.k.id, [alan]: "" } })
      .then(() => { b.api.toast("success", `${ad} kaldırıldı`); return b.yenile(); })
      .catch((e) => b.api.toast("error", "Kaldırılamadı", hata(e)));
  }, "danger");
  const input = (
    <input ref={girdi} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" hidden
      onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void yukle(f); }} />
  );
  return { yuzde, sec, kaldir, input };
}

export default function KisiBaslik({ b, duzenle }: { b: KisiBaglami; duzenle: () => void }) {
  const { k } = b;
  const av = useGorselYukleyici(b, "avatar_key");
  const kp = useGorselYukleyici(b, "cover_key");
  const avatarUrl = gorselAdresi(cdn(), k.avatarKey, k.avatarTam);
  const kapakUrl = gorselAdresi(cdn(), k.kapakKey, null);
  const site = siteKoku();
  const profilAdresi = b.yazar && k.kullaniciAdi && site ? `${site}/yazar/${encodeURIComponent(k.kullaniciAdi)}` : null;

  return (
    <section aria-label="Profil" style={{ background: "#fff", border: `1px solid ${R.cizgi}`, borderRadius: 28, overflow: "hidden",
      boxShadow: "0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04)" }}>
      {av.input}{kp.input}
      <div className="kb-kisi-kapak" data-kapak={kapakUrl ? "1" : "varsayilan"} style={{ position: "relative", height: 176,
        background: `#163300 url("${(kapakUrl ?? VARSAYILAN_KAPAK).replace(/"/g, "%22")}") center/cover no-repeat` }}>
        {k.yetki.duzenle ? (
          <div style={{ position: "absolute", right: 16, top: 16, display: "flex", gap: 8 }}>
            {kp.yuzde !== null ? (
              <span style={{ ...dugme("ikincil", true), background: "rgba(255,255,255,.94)" }}><span className="kb-donen" aria-hidden="true" />%{kp.yuzde}</span>
            ) : (
              <>
                <button type="button" onClick={kp.sec} style={{ ...dugme("ikincil", true), background: "rgba(255,255,255,.94)" }}>
                  <Simge d={IKON.kamera} boyut={15} />{k.kapakKey ? "Kapağı değiştir" : "Kapak ekle"}
                </button>
                {k.kapakKey ? (
                  <button type="button" onClick={kp.kaldir} aria-label="Kapağı kaldır" title="Kapağı kaldır"
                    style={{ ...dugme("ikincil", true), width: 34, padding: 0, justifyContent: "center", background: "rgba(255,255,255,.94)" }}>
                    <Simge d={IKON.cop} boyut={15} />
                  </button>
                ) : null}
              </>
            )}
          </div>
        ) : null}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "16px 20px", padding: "0 24px 24px" }}>
        <div style={{ position: "relative", marginTop: -52, flex: "none" }}>
          <span style={{ display: "block", borderRadius: 999, border: "5px solid #fff", boxShadow: "0 8px 24px rgba(14,15,12,.12)", background: "#fff" }}>
            <Avatar ad={k.ad} url={avatarUrl} boyut={108} renk={R.acik} />
          </span>
          {k.yetki.duzenle ? (
            <span style={{ position: "absolute", right: -2, bottom: 2, display: "flex", gap: 4 }}>
              <button type="button" onClick={av.sec} disabled={av.yuzde !== null} aria-label={avatarUrl ? "Profil fotoğrafını değiştir" : "Profil fotoğrafı ekle"}
                title={avatarUrl ? "Profil fotoğrafını değiştir" : "Profil fotoğrafı ekle"}
                style={{ width: 36, height: 36, borderRadius: 999, border: "3px solid #fff", background: R.koyu, color: "#fff", display: "grid", placeItems: "center", cursor: "pointer" }}>
                {av.yuzde !== null ? <span className="kb-donen" aria-hidden="true" style={{ borderColor: "rgba(255,255,255,.3)", borderTopColor: "#fff" }} /> : <Simge d={IKON.kamera} boyut={15} />}
              </button>
              {k.avatarKey ? (
                <button type="button" onClick={av.kaldir} aria-label="Profil fotoğrafını kaldır" title="Profil fotoğrafını kaldır"
                  style={{ width: 36, height: 36, borderRadius: 999, border: "3px solid #fff", background: R.kirmiziZemin, color: R.kirmizi, display: "grid", placeItems: "center", cursor: "pointer" }}>
                  <Simge d={IKON.cop} boyut={14} />
                </button>
              ) : null}
            </span>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: "1 1 320px", minWidth: 0, paddingTop: 12 }}>
          <h1 style={{ margin: 0, fontFamily: "Wise, Inter, sans-serif", fontWeight: 400, fontSize: 34, lineHeight: 1, letterSpacing: "-0.01em", overflowWrap: "anywhere" }}>
            {k.ad}
          </h1>
          {/* 49: rol ve yalnız dikkat isteyen durumlar; doğrulama, iki adım ve bülten Genel ile Güvenlik'te */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            <Rozet ton={b.yazar || k.kurucu ? "bilgi" : "notr"}>{rolEtiketi(k)}</Rozet>
            {!k.aktif ? <Rozet ton="kotu"><Simge d={IKON.engel} boyut={12} kalin={2.4} />Hesap kapalı</Rozet> : null}
            {k.yorumYasagi ? <Rozet ton="uyari" title={k.yorumYasagi.sebep ?? undefined}>Yorum yasağı · bitiş {tarihKisa(k.yorumYasagi.bitis)}</Rozet> : null}
            {k.eposta && !k.epostaDogrulandi ? <Rozet ton="uyari">E-posta doğrulanmadı</Rozet> : null}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px", fontSize: 14, color: R.gri }}>
            {k.kullaniciAdi ? <span translate="no">@{k.kullaniciAdi}</span> : null}
            {k.eposta ? <span translate="no" style={{ overflowWrap: "anywhere" }}>{k.eposta}</span> : null}
            {k.sehirAd ? <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Simge d={IKON.konum} boyut={14} />{k.sehirAd}</span> : null}
            {k.unvan ? <span>{k.unvan}</span> : null}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {profilAdresi ? (
            <a href={profilAdresi} target="_blank" rel="noopener noreferrer" style={{ ...dugme("ikincil"), textDecoration: "none" }}>
              Sitede gör<Simge d={IKON.dis} boyut={14} />
            </a>
          ) : null}
          {k.yetki.duzenle ? (
            <button type="button" onClick={duzenle} style={dugme("ana")}><Simge d={IKON.kalem} boyut={15} />Profili düzenle</button>
          ) : null}
        </div>
      </div>

    </section>
  );
}
