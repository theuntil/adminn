"use client";
/**
 * Kişi sayfası pencereleri (46): engelleme, hesabı silme, yeni şifre, giriş e-postası.
 * Hepsi panelin tek pencere tasarımında (ortak/AdimliPencere › Pencere); işlem bitene dek düğme meşgul.
 */
import React from "react";

import { OnayKarti, Pencere, SecimKarti, radyoOklari } from "@/components/admin/ortak/AdimliPencere";
import { sifreGucu, EN_AZ_PUAN } from "@/lib/sifre-gucu";
import { epostaGecerli, gorselAdresi, rolEtiketi } from "@/lib/kisi";
import { izinVar } from "@/lib/yetki";
import { durumOku } from "@/lib/posta-yonetim";
import { komutBekle } from "@/lib/posta-istemci";
import { Avatar, R, Uyari, cagir, cdn, girdi, hata } from "./ortak";
import { GIRIS_LISTESI, type KisiBaglami } from "./KisiSayfasi";

/* 62: `alt` artık çizilmez (pencerelerde açıklama satırı yok); çağıranlar kısa notu kaynakta tutar */
function Onay({ secili, degis, ad, kapali }: { secili: boolean; degis: (v: boolean) => void; ad: string; alt?: string; kapali?: boolean }) {
  return (
    <label style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 14px", borderRadius: 16, border: `1px solid ${R.cizgi}`,
      cursor: kapali ? "not-allowed" : "pointer", opacity: kapali ? 0.55 : 1, background: secili ? "var(--kb-acik, #F6FBF1)" : "#fff" }}>
      <input type="checkbox" checked={secili} disabled={kapali} onChange={(e) => degis(e.target.checked)}
        style={{ width: 20, height: 20, marginTop: 1, accentColor: R.koyu, flex: "none" }} />
      <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>{ad}</span>
        {/* 62: seçeneklerin altında anlatım yok */}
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
    <Pencere baslik={`${k.ad} engellensin mi?`} kapat={kapat}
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
/**
 * 55 · HABERLER İÇİN KARAR VE POSTA KUTUSU.
 * Haberi olan hesapta pencere sorar: "Kurum haberi olsun" (öntanımlı; haberler kendi haber merkezinin imzasıyla
 * yayında kalır) ya da "Haberleri de sil" (normal silme: yayından kalkar, görselleri silinir). Karar sunucuda
 * zorunlu (admin_hesap_sil): seçilmeden haber silinmez. Kişinin posta sunucusundaki hesabı varsa o da silinir;
 * silme bot sırasında yürür, sonucu ayrıca bildirilir.
 *
 * 61 · POSTA KUTUSU KARARI: kişinin posta kutusu varsa "Posta kutusunu da sil" kutucuğu (öntanımlı kapalı). İşaretliyse kutu,
 * içindeki postalar, çöp, klasörler ve ekler silinir (bot komutu); işaretli değilse kutu kalır, kimseye bağlı olmaz. Karar
 * sunucuda zorunlu (admin_hesap_sil p_posta); posta yönetim izni olmayan silen kişide kutu her zaman kalır ("tut").
 *
 * 56 · YAZARAK ONAY YOK. "SİL" yazma kutusu kalktı: onay bu penceredeki kırmızı "Hesabı sil" düğmesi. Pencere
 * neyin silineceğini kutucuklarla gösterir (hesap, yorumlar, beğeni ve kayıtlar, posta kutusu, bülten), kişiyi
 * fotoğrafı ve e-postasıyla tanıtır (yanlış kişi silinmesin); seçenekler Wise kartları. Haberleri silmek haber
 * yayınlama izni ister: izin yoksa o kart seçilemez (sunucu da reddeder).
 */
type HaberKarari = "kurum" | "sil";

const SIL_IKON = {
  hesap: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  yorum: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z",
  begeni: "M12 20s-7-4.4-9.2-8.6C1.4 8.6 3.2 5 6.6 5c2 0 3.4 1.1 4.4 2.6C12 6.1 13.4 5 15.4 5c3.4 0 5.2 3.6 3.8 6.4C19 15.6 12 20 12 20z",
  posta: "M4 6h16v12H4zM4 7l8 6 8-6",
  bulten: "M4 5h16v14H4zM8 9h8M8 13h8M8 17h5",
  kurum: "M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6",
  cop: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  engel: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8",
  haber: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
} as const;

/** Uzun e-posta adresi kutucukta "@" işaretinden sonra satır atlasın (adresin ortasından bölünmesin) */
function epostaKir(adres: string): React.ReactNode {
  const i = adres.lastIndexOf("@");
  if (i <= 0) return adres;
  return <>{adres.slice(0, i + 1)}<wbr />{adres.slice(i + 1)}</>;
}

function SilinecekKutu({ simge, ad, alt }: { simge: string; ad: string; alt?: React.ReactNode }) {
  return (
    <li className="kb-sil-kutu">
      <span className="kb-sil-kutu-simge" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={simge} /></svg>
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
        <span className="kb-sil-kutu-ad">{ad}</span>
        {alt ? <span className="kb-sil-kutu-alt" translate="no">{alt}</span> : null}
      </span>
    </li>
  );
}

interface SilYaniti {
  error?: string; detail?: string; uyari?: string;
  ozet?: { haber?: number; haber_karari?: string | null } | null;
  posta?: Array<{ adres?: string; komut?: number }>;
  posta_korunan?: string[];
  posta_tutulan?: string[];
}

const sayi = (n: number) => n.toLocaleString("tr-TR");

export function SilPenceresi({ b, kapat }: { b: KisiBaglami; kapat: () => void }) {
  const { k, api } = b;
  const [eposta, setEposta] = React.useState(false);
  const [karar, setKarar] = React.useState<HaberKarari>("kurum");
  const [mesgul, setMesgul] = React.useState(false);
  const [hataM, setHataM] = React.useState<string | null>(null);
  const [postaAdres, setPostaAdres] = React.useState<string | null>(null);
  /* 61: posta kutusu da silinsin mi (öntanımlı hayır: kutu kalır) */
  const [postaSil, setPostaSil] = React.useState(false);
  const haber = k.sayilar.haber;
  /* haberleri silmek haber yayınlama izni ister (sunucu da denetler) */
  const haberSilebilir = izinVar(api.ben()?.izinler, "haber.yayinla");
  const s = k.sayilar;
  const avatarUrl = gorselAdresi(cdn(), k.avatarKey, k.avatarTam);

  /* kişinin posta hesabı (posta yönetimi izni yoksa okunamaz; o zaman kutucuk görünmez ve kutu kalır — sunucu kararsız silmez) */
  React.useEffect(() => {
    let iptal = false;
    cagir<unknown>(api, "admin_posta_durum").then((x) => {
      if (iptal) return;
      const d = durumOku(x);
      const h = d.hesaplar.find((y) => y.kaynak === "stalwart" && y.tur === "kisi" && y.kullanici?.id === k.id);
      setPostaAdres(h?.adres ?? null);
    }).catch(() => undefined);
    return () => { iptal = true; };
  }, [api, k.id]);

  const sil = async () => {
    if (mesgul) return;
    if (haber > 0 && karar === "sil" && !haberSilebilir) { setHataM("Haberleri silmek için haber yayınlama izni gerekli."); return; }
    setMesgul(true); setHataM(null);
    try {
      const y = await fetch("/api/kullanici-sil", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: k.id, ...(haber > 0 ? { haberler: karar } : {}), posta: postaAdres && postaSil ? "sil" : "tut" }),
      });
      const j = (await y.json().catch(() => ({}))) as SilYaniti;
      if (!y.ok) throw new Error(j.detail || j.error || "Hesap silinemedi");
      /* e-posta engeli silme başarılı olduktan sonra: silme düşerse hesap engelli adresle kalmasın */
      const notlar = j.uyari ? [j.uyari] : [];
      const n = Number(j.ozet?.haber ?? 0);
      if (n > 0) notlar.unshift(j.ozet?.haber_karari === "sil" ? `${sayi(n)} haber silindi.` : `${sayi(n)} haber kurum haberi oldu.`);
      const komutlar = (j.posta ?? []).filter((x): x is { adres: string; komut: number } => typeof x.adres === "string" && typeof x.komut === "number");
      if (komutlar.length) notlar.push(`Posta hesabı siliniyor: ${komutlar.map((x) => x.adres).join(", ")}.`);
      if (j.posta_korunan?.length) notlar.push(`Korunan posta hesabı silinmedi: ${j.posta_korunan.join(", ")} (sistem postası göndereni ya da sunucu yöneticisi).`);
      if (j.posta_tutulan?.length) notlar.push(`Posta kutusu kaldı: ${j.posta_tutulan.join(", ")} (kimseye bağlı değil; Mail › Hesaplar'dan başkasına bağlanabilir ya da silinebilir).`);
      if (eposta && k.eposta) {
        await cagir(api, "admin_eposta_engelle", { p_deger: k.eposta, p_sebep: "Hesap silindi", p_gun: null })
          .catch((e) => notlar.push(`E-posta engellenemedi: ${hata(e)}`));
      }
      api.toast(j.uyari || j.posta_korunan?.length ? "info" : "success", "Hesap silindi", notlar.join(" ") || k.ad);
      /* posta kutusunun silinmesi bot sırasında: sonucu ayrıca bildir */
      const sb = api.sb();
      if (sb) {
        for (const c of komutlar) {
          void komutBekle(sb, c.komut, 60_000).then((r) => {
            if (r.ok) api.toast("success", "Posta hesabı silindi", c.adres);
            else if (r.bekliyor) api.toast("info", "Posta hesabı silme sırada", `${c.adres}: bot açılınca silinir. Mail › Hesaplar'dan izleyebilirsin.`);
            else api.toast("error", "Posta hesabı silinemedi", `${c.adres}: ${r.ileti}. Mail › Hesaplar'dan yeniden silebilirsin.`);
          });
        }
      }
      kapat();
      /* kabuğun listeleri tazelensin (silinen kişi listede kalmasın) */
      (api as unknown as { yenile?: () => void }).yenile?.();
      api.go(GIRIS_LISTESI[b.giris]);
    } catch (e) {
      setHataM(hata(e));
    } finally {
      setMesgul(false);
    }
  };

  const haberMetni = `${sayi(haber)} haber`;
  const begeniKayit = s.begeni + s.kayit;
  const rol = rolEtiketi(k);
  return (
    <Pencere baslik={`${k.ad} silinsin mi?`} altBaslik="Bu işlem geri alınamaz."
      kapat={() => { if (!mesgul) kapat(); }}
      birincil={{ metin: mesgul ? "Siliniyor…" : "Hesabı sil", tikla: () => void sil(), mesgul, tehlike: true }}
      ikincil={{ metin: "Vazgeç", tikla: () => { if (!mesgul) kapat(); } }}>
      {/* yanlış kişi silinmesin: fotoğraf, ad, e-posta ve rol */}
      <div className="kb-sil-kisi">
        <Avatar ad={k.ad} url={avatarUrl} boyut={48} renk="#fff" />
        <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
          <span className="kb-sil-kisi-ad">{k.ad}</span>
          <span className="kb-sil-kisi-alt" translate="no">
            {k.eposta ? <>{epostaKir(k.eposta)}{rol ? ` · ${rol}` : null}</> : rol}
          </span>
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <span className="kb-sil-baslik">Silinecekler</span>
        <ul className="kb-sil-kutular" aria-label="Silinecekler" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          <SilinecekKutu simge={SIL_IKON.hesap} ad="Hesap ve profil" />
          {s.yorum > 0 ? <SilinecekKutu simge={SIL_IKON.yorum} ad="Yorumlar" alt={`${sayi(s.yorum)} yorum`} /> : null}
          {begeniKayit > 0 ? <SilinecekKutu simge={SIL_IKON.begeni} ad="Beğeni ve kayıtlar" alt={`${sayi(begeniKayit)} öğe`} /> : null}
          {postaAdres && postaSil ? <SilinecekKutu simge={SIL_IKON.posta} ad="Posta kutusu" alt={epostaKir(postaAdres)} /> : null}
          {k.bulten?.abone ? <SilinecekKutu simge={SIL_IKON.bulten} ad="Bülten kaydı" alt={k.eposta ? epostaKir(k.eposta) : undefined} /> : null}
          {/* "Haberleri de sil" seçilince haberler de silinecekler arasında görünür */}
          {haber > 0 && karar === "sil" ? <SilinecekKutu simge={SIL_IKON.haber} ad="Haberler" alt={haberMetni} /> : null}
        </ul>
      </div>

      {haber > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span className="kb-sil-baslik" id="kb-sil-haber">Haberleri ne olsun? <span>· {haberMetni}</span></span>
          <div role="radiogroup" aria-labelledby="kb-sil-haber" className="kb-sil-karar" onKeyDown={radyoOklari}>
            <SecimKarti secili={karar === "kurum"} sec={() => setKarar("kurum")} simge={SIL_IKON.kurum}
              ad="Kurum haberi olsun" />
            <SecimKarti secili={karar === "sil"} sec={() => setKarar("sil")} simge={SIL_IKON.cop} tehlike kapali={!haberSilebilir}
              ad="Haberleri de sil" aciklama={haberSilebilir ? undefined : "Haber yayınlama izni gerekli."} />
          </div>
        </div>
      ) : null}

      {postaAdres ? (
        <OnayKarti secili={postaSil} degis={setPostaSil} simge={SIL_IKON.posta} ad="Posta kutusunu da sil" />
      ) : null}

      {k.yetki.engelle && k.eposta ? (
        <OnayKarti secili={eposta} degis={setEposta} simge={SIL_IKON.engel}
          ad="E-posta adresini de engelle" />
      ) : null}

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
    <Pencere baslik="Yeni şifre belirle" altBaslik={k.ad}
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
    <Pencere baslik="Giriş e-postasını değiştir" altBaslik={k.eposta ? `Şu an: ${k.eposta}` : undefined}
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
