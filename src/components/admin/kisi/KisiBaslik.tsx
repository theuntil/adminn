"use client";
/**
 * Kişi sayfasının başlığı (46; 49: sade): kapak ve profil fotoğrafı, ad, rol ve yalnız dikkat isteyen rozetler,
 * kullanıcı adı, e-posta, şehir. Son giriş, oturum, etkinlik ve sayılar Genel › Durum ve ilgili kartlarda.
 * Kapak yoksa sitedeki varsayılanın aynısı (Wise yeşil deseni) — panel ile site aynı görünür.
 *
 * 55 · GÖRSELLER PANELİN ORTAK GÖRSEL PENCERESİNDE (profil sayfası ve ajans logolarıyla aynı): fotoğrafın ya da
 * kapağın üstünde düğme yok; üstüne gelince hafifçe büyür, basınca pencere açılır — görsel varsa önizleme ve
 * altında Kaldır / Değiştir, yoksa Yükle. Seçilen görsel kırpılır (53: ortak/GorselKirpma), KIRPILMIŞ hali depoya
 * (varlik/) gider ve profile yazılır; yazılamazsa yüklenen dosya geri alınır. Değiştirilen ya da kaldırılan
 * görselin eskisi depodan silinir (veritabanı tetikleyicisi: profiles_eski_gorsel).
 */
import React from "react";

import { siteKoku } from "@/components/admin/bildirim/ortak";
import { gorselPenceresi } from "@/components/admin/ortak/kabukApi";
import { basHarfler, gorselAdresi, rolEtiketi, tarihKisa } from "@/lib/kisi";
import { R, Avatar, IKON, Rozet, Simge, cagir, cdn, dugme } from "./ortak";
import type { KisiBaglami } from "./KisiSayfasi";

/** Kapak yüklenmemişse: sitenin yazar ve hesap sayfasındaki varsayılan kapağın aynısı (web public/posta/serit-basari.jpg) */
export const VARSAYILAN_KAPAK = "/assets/bg/kapak-varsayilan.jpg";

export default function KisiBaslik({ b, duzenle }: { b: KisiBaglami; duzenle: () => void }) {
  const { k } = b;
  const avatarUrl = gorselAdresi(cdn(), k.avatarKey, k.avatarTam);
  const kapakUrl = gorselAdresi(cdn(), k.kapakKey, null);
  const site = siteKoku();
  const profilAdresi = b.yazar && k.kullaniciAdi && site ? `${site}/yazar/${encodeURIComponent(k.kullaniciAdi)}` : null;
  const pencere = gorselPenceresi(b.api);
  const duzenlenir = k.yetki.duzenle && !!pencere;
  /* yüklenen ya da kaldırılan görsel profile yazılır; hata pencereye döner (yüklenen dosya geri alınır) */
  const yaz = (alan: "avatar_key" | "cover_key", anahtar: string) =>
    cagir(b.api, "admin_user_update", { p: { id: k.id, [alan]: anahtar } }).then(() => b.yenile());
  const avatarAc = () => pencere?.({
    title: "Profil fotoğrafı", sub: k.ad, src: avatarUrl ?? "", shape: "circle", kirp: "daire", onek: "varlik",
    initials: basHarfler(k.ad), color: R.acik,
    onChange: (_adres, anahtar) => yaz("avatar_key", anahtar ?? ""), onRemove: () => yaz("avatar_key", ""),
  });
  const kapakAc = () => pencere?.({
    title: "Kapak görseli", sub: k.ad, src: kapakUrl ?? "", shape: "cover", kirp: "kapak", onek: "varlik", color: "var(--kb-ana, #163300)",
    onChange: (_adres, anahtar) => yaz("cover_key", anahtar ?? ""), onRemove: () => yaz("cover_key", ""),
  });
  /* 62: kişinin kapağı yoksa varsayılan kapak panel renginde (temel.css › .kb-kapak-varsayilan) */
  const kapakArka = kapakUrl ? `url("${kapakUrl.replace(/"/g, "%22")}")` : null;

  return (
    <section aria-label="Profil" style={{ background: "#fff", border: `1px solid ${R.cizgi}`, borderRadius: 28, overflow: "hidden",
      boxShadow: "0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04)" }}>
      {duzenlenir ? (
        <button type="button" className="kb-kisi-kapak kb-kapak-tik" data-kapak={kapakUrl ? "1" : "varsayilan"} onClick={kapakAc}
          aria-label={kapakUrl ? "Kapak görselini aç" : "Kapak görseli ekle"} title={kapakUrl ? "Kapak görseli" : "Kapak görseli ekle"}>
          <span className={kapakArka ? "kb-kapak-tik-ic" : "kb-kapak-tik-ic kb-kapak-varsayilan"} style={kapakArka ? { backgroundImage: kapakArka } : undefined} />
        </button>
      ) : (
        <div className={kapakArka ? "kb-kisi-kapak" : "kb-kisi-kapak kb-kapak-varsayilan"} data-kapak={kapakUrl ? "1" : "varsayilan"}
          style={kapakArka ? { height: 176, background: `var(--kb-ana, #163300) ${kapakArka} center/cover no-repeat` } : { height: 176 }} />
      )}

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "16px 20px", padding: "0 24px 24px" }}>
        <div style={{ position: "relative", marginTop: -52, flex: "none" }}>
          {duzenlenir ? (
            <button type="button" className="kb-gorsel-tik" onClick={avatarAc} aria-label={avatarUrl ? "Profil fotoğrafını aç" : "Profil fotoğrafı ekle"}
              title={avatarUrl ? "Profil fotoğrafı" : "Profil fotoğrafı ekle"}
              style={{ display: "block", padding: 0, borderRadius: 999, border: "5px solid #fff", boxShadow: "0 8px 24px rgba(14,15,12,.12)", background: "#fff", lineHeight: 0 }}>
              <Avatar ad={k.ad} url={avatarUrl} boyut={108} renk={R.acik} />
            </button>
          ) : (
            <span style={{ display: "block", borderRadius: 999, border: "5px solid #fff", boxShadow: "0 8px 24px rgba(14,15,12,.12)", background: "#fff" }}>
              <Avatar ad={k.ad} url={avatarUrl} boyut={108} renk={R.acik} />
            </span>
          )}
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
