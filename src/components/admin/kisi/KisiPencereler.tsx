"use client";
/**
 * Kişi sayfası pencereleri (46): engelleme, hesabı silme, yeni şifre, giriş e-postası.
 * Hepsi panelin tek pencere tasarımında (ortak/AdimliPencere › Pencere); işlem bitene dek düğme meşgul.
 */
import React from "react";

import { Pencere } from "@/components/admin/ortak/AdimliPencere";
import { sifreGucu, EN_AZ_PUAN } from "@/lib/sifre-gucu";
import { epostaGecerli } from "@/lib/kisi";
import { R, Uyari, cagir, girdi, hata } from "./ortak";
import type { KisiBaglami } from "./KisiSayfasi";

function Onay({ secili, degis, ad, alt, kapali }: { secili: boolean; degis: (v: boolean) => void; ad: string; alt?: string; kapali?: boolean }) {
  return (
    <label style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 14px", borderRadius: 16, border: `1px solid ${R.cizgi}`,
      cursor: kapali ? "not-allowed" : "pointer", opacity: kapali ? 0.55 : 1, background: secili ? "#F6FBF1" : "#fff" }}>
      <input type="checkbox" checked={secili} disabled={kapali} onChange={(e) => degis(e.target.checked)}
        style={{ width: 20, height: 20, marginTop: 1, accentColor: R.koyu, flex: "none" }} />
      <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>{ad}</span>
        {alt ? <span style={{ fontSize: 13, color: R.soluk, lineHeight: 1.4 }}>{alt}</span> : null}
      </span>
    </label>
  );
}

function Secenekler<T extends string>({ deger, degis, secenekler, etiket }: { deger: T; degis: (v: T) => void; secenekler: Array<[T, string]>; etiket: string }) {
  return (
    <div role="radiogroup" aria-label={etiket} style={{ display: "flex", gap: 4, padding: 4, borderRadius: 999, background: R.kul }}>
      {secenekler.map(([k, ad]) => (
        <button key={k} type="button" role="radio" aria-checked={deger === k} onClick={() => degis(k)}
          style={{ flex: 1, height: 40, borderRadius: 999, border: "none", background: deger === k ? R.koyu : "transparent", color: deger === k ? "#fff" : R.koyu,
            fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>{ad}</button>
      ))}
    </div>
  );
}

function Alan({ etiket, children, ipucu, hataM }: { etiket: string; children: React.ReactNode; ipucu?: string; hataM?: string | null }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{etiket}</span>
      {children}
      {hataM ? <span role="alert" style={{ fontSize: 13, color: R.kirmizi }}>{hataM}</span> : ipucu ? <span style={{ fontSize: 13, color: R.soluk }}>{ipucu}</span> : null}
    </label>
  );
}

/* ── ENGELLE ── */
export function EngelPenceresi({ b, kapat }: { b: KisiBaglami; kapat: () => void }) {
  const { k, api } = b;
  const izinYasak = k.yetki.engelle || k.yetki.ekip;
  const [sure, setSure] = React.useState<"1" | "7" | "kalici">(izinYasak ? "7" : "kalici");
  const [eposta, setEposta] = React.useState(false);
  const [ip, setIp] = React.useState(false);
  const [yorum, setYorum] = React.useState(false);
  const [sebep, setSebep] = React.useState("");
  const [mesgul, setMesgul] = React.useState(false);
  const [hataM, setHataM] = React.useState<string | null>(null);

  const uygula = async () => {
    setMesgul(true); setHataM(null);
    const notlar: string[] = [];
    try {
      const neden = sebep.trim() || null;
      if (sure === "kalici") {
        await cagir(api, "admin_set_active", { p_user_id: k.id, p_active: false });
      } else {
        await cagir(api, "admin_yorum_yasagi_koy", { p_user: k.id, p_gun: Number(sure), p_sebep: neden });
      }
      if (!k.ben && !k.kurucu) await cagir(api, "admin_oturumlari_kapat", { p_user: k.id }).catch((e) => notlar.push(`Oturumlar kapatılamadı: ${hata(e)}`));
      if (yorum) await cagir(api, "admin_hesap_yorumlari_gizle", { p_user: k.id }).catch((e) => notlar.push(`Yorumlar gizlenemedi: ${hata(e)}`));
      if (eposta && k.eposta) {
        await cagir(api, "admin_eposta_engelle", { p_deger: k.eposta, p_sebep: neden ?? `${k.ad} engeli`, p_gun: sure === "kalici" ? null : Number(sure) })
          .catch((e) => notlar.push(`E-posta engellenemedi: ${hata(e)}`));
      }
      if (ip) {
        /* son görülen adres: site ziyaret kaydı (canlı trafik kaydı açıksa), yoksa son giriş oturumu */
        const sonIp = async (tur: "cihaz" | "oturum") => {
          const l = await cagir<{ satirlar?: Array<{ ip?: string | null }> }>(api, "admin_hesap_liste", { p: { id: k.id, tur, boyut: 1 } }).catch(() => null);
          return l?.satirlar?.[0]?.ip || null;
        };
        const adres = (await sonIp("cihaz")) ?? (await sonIp("oturum"));
        if (adres) {
          await cagir(api, "admin_ip_yasakla", { p_ip: adres, p_sebep: neden ?? `${k.ad} engeli`, p_sure: sure === "kalici" ? "" : sure === "1" ? "24h" : "7d", p_not: null })
            .catch((e) => notlar.push(`IP engellenemedi: ${hata(e)}`));
        } else notlar.push("IP engellenmedi: hesabın kayıtlı adresi yok.");
      }
      api.toast(notlar.length ? "info" : "success", sure === "kalici" ? "Hesap kapatıldı" : "Yorum yasağı konuldu", notlar.join(" ") || undefined);
      await b.yenile();
      kapat();
    } catch (e) {
      setHataM(hata(e));
    } finally {
      setMesgul(false);
    }
  };

  return (
    <Pencere baslik={`${k.ad} engellensin mi?`} altBaslik="Süreli engelde yorum yazamaz; kalıcı engelde hesap kapanır ve giriş yapamaz. Açık oturumları kapanır." kapat={kapat}
      birincil={{ metin: sure === "kalici" ? "Hesabı kapat" : "Yorum yasağı koy", tikla: () => void uygula(), mesgul, tehlike: true }}
      ikincil={{ metin: "Vazgeç", tikla: kapat }}>
      <Secenekler etiket="Süre" deger={sure} degis={setSure}
        secenekler={[...(izinYasak ? [["1", "24 saat"], ["7", "7 gün"]] as Array<["1" | "7", string]> : []), ["kalici", "Kalıcı"]]} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {k.yetki.yorum ? <Onay secili={yorum} degis={setYorum} ad="Yorumlarını gizle" alt="Görünen ve bekleyen yorumları sitede gizlenir." /> : null}
        {k.yetki.engelle && k.eposta ? <Onay secili={eposta} degis={setEposta} ad="E-posta adresini engelle" alt={`${k.eposta} ile kayıt, giriş ve bülten kapanır.`} /> : null}
        {k.yetki.ip ? <Onay secili={ip} degis={setIp} ad="IP adresini engelle" alt="Son görülen adresten siteye ve panele erişim kapanır." /> : null}
      </div>
      <Alan etiket="Sebep (isteğe bağlı)">
        <input value={sebep} onChange={(e) => setSebep(e.target.value)} maxLength={200} placeholder="Kısa not" className="kb-girdi" style={girdi} />
      </Alan>
      {hataM ? <Uyari ton="kotu">{hataM}</Uyari> : null}
    </Pencere>
  );
}

/* ── HESABI SİL ── */
export function SilPenceresi({ b, kapat }: { b: KisiBaglami; kapat: () => void }) {
  const { k, api } = b;
  const [onayMetni, setOnayMetni] = React.useState("");
  const [eposta, setEposta] = React.useState(false);
  const [mesgul, setMesgul] = React.useState(false);
  const [hataM, setHataM] = React.useState<string | null>(null);
  const tamam = onayMetni.trim().toLocaleUpperCase("tr") === "SİL";

  const sil = async () => {
    if (!tamam) return;
    setMesgul(true); setHataM(null);
    try {
      const y = await fetch("/api/kullanici-sil", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ user_id: k.id }) });
      const j = (await y.json().catch(() => ({}))) as { error?: string; detail?: string; uyari?: string };
      if (!y.ok) throw new Error(j.detail || j.error || "Hesap silinemedi");
      /* e-posta engeli silme başarılı olduktan sonra: silme düşerse hesap engelli adresle kalmasın */
      const notlar = j.uyari ? [j.uyari] : [];
      if (eposta && k.eposta) {
        await cagir(api, "admin_eposta_engelle", { p_deger: k.eposta, p_sebep: "Hesap silindi", p_gun: null })
          .catch((e) => notlar.push(`E-posta engellenemedi: ${hata(e)}`));
      }
      api.toast(notlar.length ? "info" : "success", "Hesap silindi", notlar.join(" ") || k.ad);
      kapat();
      /* kabuğun listeleri tazelensin (silinen kişi listede kalmasın) */
      (api as unknown as { yenile?: () => void }).yenile?.();
      api.go(b.yazar ? "authors" : "users");
    } catch (e) {
      setHataM(hata(e));
    } finally {
      setMesgul(false);
    }
  };

  return (
    <Pencere baslik={`${k.ad} silinsin mi?`} altBaslik="Hesap, yorumları, beğenileri, kayıtları ve bülten kaydı kalıcı olarak silinir. Geri alınamaz."
      kapat={kapat} birincil={{ metin: "Hesabı sil", tikla: () => void sil(), mesgul, kapali: !tamam, tehlike: true }} ikincil={{ metin: "Vazgeç", tikla: kapat }}>
      {k.yetki.engelle && k.eposta ? <Onay secili={eposta} degis={setEposta} ad="E-posta adresini de engelle" alt={`${k.eposta} ile yeniden kayıt olunamaz.`} /> : null}
      <Alan etiket="Onaylamak için SİL yaz">
        <input value={onayMetni} onChange={(e) => setOnayMetni(e.target.value)} placeholder="SİL" autoComplete="off" className="kb-girdi" style={girdi} />
      </Alan>
      {hataM ? <Uyari ton="kotu">{hataM}</Uyari> : null}
    </Pencere>
  );
}

async function kisiIslem(govde: Record<string, unknown>): Promise<void> {
  const y = await fetch("/api/kisi/islem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(govde) });
  const j = (await y.json().catch(() => ({}))) as { error?: string };
  if (!y.ok) throw new Error(j.error || "İşlem yapılamadı");
}

/** Şifre sıfırlama kodu (okurun "Şifremi unuttum" akışıyla aynı posta) */
export async function sifreKoduGonder(b: KisiBaglami): Promise<void> {
  try {
    await kisiIslem({ islem: "sifre_kodu", id: b.k.id });
    b.api.toast("success", "Şifre sıfırlama kodu gönderildi", b.k.eposta ?? undefined);
  } catch (e) {
    b.api.toast("error", "Kod gönderilemedi", hata(e));
  }
}

const GUC_RENK = ["#CB272F", "#DF8700", "#C6A700", "#2F7D1E", "#163300"];

/* ── YENİ ŞİFRE ── */
export function ParolaPenceresi({ b, kapat }: { b: KisiBaglami; kapat: () => void }) {
  const { k, api } = b;
  const [p1, setP1] = React.useState("");
  const [p2, setP2] = React.useState("");
  const [goster, setGoster] = React.useState(false);
  const [oturum, setOturum] = React.useState(true);
  const [mesgul, setMesgul] = React.useState(false);
  const [hataM, setHataM] = React.useState<string | null>(null);
  const guc = sifreGucu(p1, [k.eposta, k.kullaniciAdi, k.gorunenAd]);
  const uyusmuyor = p2.length > 0 && p1 !== p2;
  const hazir = p1.length >= 10 && guc.puan >= EN_AZ_PUAN && p1 === p2;

  const kaydet = async () => {
    if (!hazir) return;
    setMesgul(true); setHataM(null);
    try {
      await kisiIslem({ islem: "parola", id: k.id, parola: p1, oturum_kapat: oturum });
      api.toast("success", "Yeni şifre kaydedildi", oturum ? "Açık oturumlar kapatıldı." : undefined);
      await b.yenile();
      kapat();
    } catch (e) {
      setHataM(hata(e));
    } finally {
      setMesgul(false);
    }
  };

  return (
    <Pencere baslik="Yeni şifre belirle" altBaslik={`${k.ad} bu şifreyle giriş yapar. Şifreyi kendisine güvenli bir yoldan iletin; panelde ve kayıtlarda saklanmaz.`}
      kapat={kapat} birincil={{ metin: "Şifreyi kaydet", tikla: () => void kaydet(), mesgul, kapali: !hazir }} ikincil={{ metin: "Vazgeç", tikla: kapat }}>
      <Alan etiket="Yeni şifre" ipucu={p1 ? `${guc.etiket}${guc.ipucu ? ` · ${guc.ipucu}` : ""}` : "En az 10 karakter; harf, rakam ve işaret karışık."}>
        <div style={{ position: "relative" }}>
          <input type={goster ? "text" : "password"} value={p1} onChange={(e) => setP1(e.target.value)} autoComplete="new-password" maxLength={200}
            className="kb-girdi" style={{ ...girdi, paddingRight: 92 }} />
          <button type="button" onClick={() => setGoster((x) => !x)} style={{ position: "absolute", right: 6, top: 6, height: 36, padding: "0 12px", borderRadius: 999, border: "none",
            background: R.kul, color: R.koyu, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{goster ? "Gizle" : "Göster"}</button>
        </div>
      </Alan>
      {p1 ? (
        <div aria-hidden="true" style={{ display: "flex", gap: 4 }}>
          {[0, 1, 2, 3].map((i) => <span key={i} style={{ flex: 1, height: 6, borderRadius: 999, background: i < guc.puan ? GUC_RENK[guc.puan] : R.kul, transition: "background .2s" }} />)}
        </div>
      ) : null}
      <Alan etiket="Yeni şifre (yeniden)" hataM={uyusmuyor ? "Şifreler aynı değil." : null}>
        <input type={goster ? "text" : "password"} value={p2} onChange={(e) => setP2(e.target.value)} autoComplete="new-password" maxLength={200} className="kb-girdi" style={girdi} />
      </Alan>
      <Onay secili={oturum} degis={setOturum} ad="Açık oturumları kapat" alt="Bütün cihazlarda yeniden giriş yapması gerekir (önerilir)." />
      {hataM ? <Uyari ton="kotu">{hataM}</Uyari> : null}
    </Pencere>
  );
}

/* ── GİRİŞ E-POSTASI ── */
export function EpostaPenceresi({ b, kapat }: { b: KisiBaglami; kapat: () => void }) {
  const { k, api } = b;
  const [eposta, setEposta] = React.useState("");
  const [dogru, setDogru] = React.useState(false);
  const [oturum, setOturum] = React.useState(false);
  const [mesgul, setMesgul] = React.useState(false);
  const [hataM, setHataM] = React.useState<string | null>(null);
  const temiz = eposta.trim().toLowerCase();
  const gecerli = epostaGecerli(temiz) && temiz !== (k.eposta ?? "").toLowerCase();

  const kaydet = async () => {
    if (!gecerli) return;
    setMesgul(true); setHataM(null);
    try {
      await kisiIslem({ islem: "eposta", id: k.id, eposta: temiz, dogrulanmis: dogru, oturum_kapat: oturum });
      api.toast("success", "Giriş e-postası değişti", temiz);
      await b.yenile();
      kapat();
    } catch (e) {
      setHataM(hata(e));
    } finally {
      setMesgul(false);
    }
  };

  return (
    <Pencere baslik="Giriş e-postasını değiştir" altBaslik={k.eposta ? `Şu an: ${k.eposta}. Yeni adresle giriş yapar; bildirim ve bülten de yeni adrese gider.` : "Yeni adresle giriş yapar."}
      kapat={kapat} birincil={{ metin: "E-postayı değiştir", tikla: () => void kaydet(), mesgul, kapali: !gecerli }} ikincil={{ metin: "Vazgeç", tikla: kapat }}>
      <Alan etiket="Yeni e-posta" hataM={temiz && !epostaGecerli(temiz) ? "Geçerli bir e-posta yaz." : temiz && temiz === (k.eposta ?? "").toLowerCase() ? "Bu zaten hesabın e-postası." : null}>
        <input type="email" inputMode="email" value={eposta} onChange={(e) => setEposta(e.target.value)} autoComplete="off" maxLength={254} className="kb-girdi" style={girdi} />
      </Alan>
      <Onay secili={dogru} degis={setDogru} ad="Doğrulanmış say" alt="Adresin kişiye ait olduğundan eminsen. Seçmezsen kişi yeni adresi doğrulayana dek yorum yazamaz." />
      <Onay secili={oturum} degis={setOturum} ad="Açık oturumları kapat" alt="Bütün cihazlarda yeni adresle yeniden giriş yapar." />
      {hataM ? <Uyari ton="kotu">{hataM}</Uyari> : null}
    </Pencere>
  );
}
