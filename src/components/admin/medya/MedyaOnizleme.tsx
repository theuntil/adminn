"use client";
/**
 * MEDYA KÜTÜPHANESİ — GERÇEK ÖNİZLEME (50)
 *
 * ┌─ YÜKLENEN MEDYA LİSTEDE VE AÇINCA BOŞ GÖRÜNÜYORDU ⚠️ ─────────────┐
 * │ Medya sayfasının karoları ve ayrıntı penceresi dosyanın kendisini  │
 * │ hiç çizmiyordu: türüne göre renkli bir kutu ve simge vardı.        │
 * │ Dosya depoda duruyor, bağlantısı doğru açılıyordu; ekranda boştu. │
 * │                                                                     │
 * │ Görsel artık görselin kendisi, video ilk karesi (karoda sessiz ve  │
 * │ durağan, pencerede oynatıcıyla), belge simge + uzantı. Dosya        │
 * │ açılamazsa (silinmiş, bağlantı bozuk) eski renkli kutu ve simge    │
 * │ kalıyor; boş alan kalmıyor.                                          │
 * └────────────────────────────────────────────────────────────────────┘
 */
import React from "react";

type Tur = "Görsel" | "Video" | "Belge" | string;

export default function MedyaOnizleme(props: {
  /* ⚠ dosyanın adı `dosyaAdi`: `ad` Dc'nin bileşen adı (aynı adlı iki öznitelikte sonuncusu kazanır, bileşen bulunamaz) */
  tur?: unknown; url?: unknown; renk?: unknown; simge?: unknown; dosyaAdi?: unknown;
  /** "karo": liste karosu (4:3, kırpılmış); "buyuk": ayrıntı penceresi (16:10, tamamı) */
  kip?: unknown;
}) {
  const tur = (typeof props.tur === "string" ? props.tur : "Belge") as Tur;
  const url = typeof props.url === "string" && /^(https?:)?\/\//.test(props.url) ? props.url : "";
  /* düz renk ya da panel rengi değişkeni (62: palet yeşilleri temada); başka değer biçime girmez */
  const renk = typeof props.renk === "string" && /^(#[0-9a-f]{3,8}|var\(--kb-[a-z0-9-]+, #[0-9a-f]{6}\))$/i.test(props.renk) ? props.renk : "var(--kb-notr, #EDF0EA)";
  const simge = typeof props.simge === "string" ? props.simge : "";
  const ad = typeof props.dosyaAdi === "string" ? props.dosyaAdi : "";
  const buyuk = props.kip === "buyuk";
  const [bozuk, setBozuk] = React.useState(false);
  /* aynı bileşen başka dosyaya geçince (pencerede önceki/sonraki) bozuk işareti sıfırlansın */
  React.useEffect(() => { setBozuk(false); }, [url]);

  const kutu: React.CSSProperties = {
    position: "relative", width: "100%", aspectRatio: buyuk ? "16 / 10" : "4 / 3", overflow: "hidden",
    borderRadius: buyuk ? 20 : 0, background: renk, display: "grid", placeItems: "center", color: "var(--kb-ana, #163300)",
  };
  const yedek = (
    <svg width={buyuk ? 56 : 26} height={buyuk ? 56 : 26} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={buyuk ? 1.3 : 1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={simge} />
    </svg>
  );

  if (url && !bozuk && tur === "Görsel") {
    return (
      <div style={{ ...kutu, background: buyuk ? "var(--kb-notr-acik, #F6F7F4)" : renk }}>
        <img src={url} alt={ad} loading={buyuk ? "eager" : "lazy"} decoding="async" onError={() => setBozuk(true)}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: buyuk ? "contain" : "cover" }} />
      </div>
    );
  }
  if (url && !bozuk && tur === "Video") {
    return (
      <div style={{ ...kutu, background: "#0E0F0C" }}>
        {/* `#t=0.1`: ilk kare küçük resim olarak görünsün; karoda yalnız üst veri iner */}
        <video src={`${url}#t=0.1`} preload="metadata" muted playsInline controls={buyuk} onError={() => setBozuk(true)}
          aria-label={ad} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: buyuk ? "contain" : "cover" }} />
        {!buyuk ? (
          <span aria-hidden style={{ position: "absolute", width: 38, height: 38, borderRadius: 999, background: "rgba(14,15,12,.55)",
            color: "#fff", display: "grid", placeItems: "center" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.6v12.8c0 .8.9 1.3 1.6.9l10-6.4c.6-.4.6-1.4 0-1.8l-10-6.4C8.9 4.3 8 4.8 8 5.6z" /></svg>
          </span>
        ) : null}
      </div>
    );
  }
  const uzanti = (ad.match(/\.([a-z0-9]{1,6})$/i)?.[1] ?? "").toUpperCase();
  return (
    <div style={kutu}>
      <span style={{ display: "grid", justifyItems: "center", gap: buyuk ? 10 : 6 }}>
        {yedek}
        {tur === "Belge" && uzanti ? (
          <span style={{ fontSize: buyuk ? 14 : 11.5, fontWeight: 700, letterSpacing: ".04em", color: "#454745" }}>{uzanti}</span>
        ) : null}
      </span>
    </div>
  );
}
