"use client";
/**
 * Mail › Posta kutusu (yama 306 · 317i · 317j) — web postasının durumu ve işleri. Ekran: MailSayfasi
 * (prototipin tasarımı). Panel → bot köprüsü (127.0.0.1) → kendi posta sunucumuz (Stalwart, JMAP).
 *
 *   • Bilet yalnız bellekte; ileti içeriği veritabanına ve günlüğe yazılmaz.
 *   • Başkasının kişisel kutusu (60): yönetici doğrudan açar — gerekçe penceresi ve uyarı yok, kutu sahibine
 *     bildirim gitmez; SALT OKUNUR (açılan ileti okundu yapılmaz; yanıt, taşıma, silme yok). Açılış yalnız
 *     denetim kaydında. Bilet (60 dk) süresi dolmadan sessizce yenilenir.
 *   • Taslaklar sunucuda (telefon ve Outlook'la aynı yer); eski sürümün bu tarayıcıdaki taslakları okunur,
 *     açılıp kaydedilince ya da gönderilince buradan silinir.
 *   • Arama bütün klasörlerde, Çöp ve Spam hariç (köprü "ara"); Çöp ya da Spam açıkken yalnız orada; klasör seçilince
 *     arama kapanır. Sonraki sayfa son yüklenen postadan sonrası (çapa): arada silinen posta yüzünden posta atlanmaz.
 */
import React from "react";

import { biletAl, dosyaBase64, indir, kopru, PostaHatasi, type Bilet } from "@/lib/posta-istemci";
import {
  alicilarCoz, alinti, ekHatasi, gonderimHatasi, iletiOku, iletilerOku, iletKonusu, iletmeBlogu, klasorlerOku, kopruDurumuOku, kotaOku,
  postaZamani, yanitAlicilari, yanitKonusu,
  type Ek, type IletiAyrinti, type IletiOzeti, type Klasor, type KlasorRolu, type KopruDurumu, type Kota, type Sayfalama,
} from "@/lib/posta-kutu";
import { iletiRolu, YILDIZLI } from "@/lib/posta-gorunum";
import { geciciEsi, geciciGiden, geciciMi, sessizBirlestir, type TopluEylemTuru } from "@/lib/posta-liste";
import { baskasininKutusu, ilkKutu, kutuYokMetni, type KutuBilgisi, type Kutularim } from "@/lib/posta-yonetim";
import { rozetGuncelle, taslaklariOku, taslaklariYaz, type YerelTaslak } from "@/prototip/veri/alan/posta";
import { hata, onayla, useMesgul, type PostaApi } from "./ortak";

export const SAYFA = 50;

export interface Yazma {
  kime: string; cc: string; bcc: string; ccAcik: boolean; konu: string; metin: string;
  dosyalar: File[];
  yanit: { id: string } | null;
  ilet: { id: string; ekler: Ek[]; ekleriGonder: boolean } | null;
  /** sunucudaki taslak (kaydedilince kimliği) */
  taslakId: string | null;
  /** bu tarayıcıdaki eski taslak */
  yerelId: string | null;
  degisti: boolean;
  /** 30y: gönderilemeyip yeniden açıldıysa nedeni (pencerenin başında) */
  hata?: string | null;
}

/** 30y: Mail'in alt bildirimi (gönderiliyor, gönderildi, geri al) */
export interface AltBildirim {
  id: number;
  tur: "bekliyor" | "basari" | "hata" | "bilgi";
  metin: string;
  eylem?: { etiket: string; fn: () => void } | null;
}

export type Okunan = IletiAyrinti | { hata: string };

/** 39: iletinin uzak görsellerinin durumu */
export type GorselDurumu =
  | { tur: "yukleniyor" }
  | { tur: "hazir"; harita: Readonly<Record<string, string>>; eksik: number }
  | { tur: "hata"; metin: string };

const bosYazma = (imza: string): Yazma => ({
  kime: "", cc: "", bcc: "", ccAcik: false, konu: "", metin: imza, dosyalar: [], yanit: null, ilet: null, taslakId: null, yerelId: null, degisti: false,
});

type TopluEylem = TopluEylemTuru;
const TOPLU_METIN: Record<TopluEylem, string> = {
  okundu: "okundu olarak işaretlendi", okunmadi: "okunmadı olarak işaretlendi", arsiv: "arşivlendi", cop: "çöp kutusuna taşındı",
  gelen: "gelen kutusuna alındı", kalici: "kalıcı silindi",
};

export interface WebPostaSecenek {
  api: PostaApi;
  kutular: Kutularim;
  /** posta.yonet: başkasının kişisel kutusunu (salt okunur) açabilir */
  yonetici: boolean;
  /** imzada (kutunun görünen adı yoksa) kişinin adı */
  benAd: string;
  /** ilk açılışta istenen kutu (yoldan: /mail/kutu:<adres>) */
  istenen: string | null;
  /** 61: ilk açılışta açılacak ileti (bildirimden: /mail/kutu:<adres>:<ileti>) */
  istenenIleti?: string | null;
}

export function useWebPosta({ api, kutular, yonetici, benAd, istenen, istenenIleti = null }: WebPostaSecenek) {
  const ben = api.ben();
  const benId = ben?.id ?? "";
  const [kutu, setKutu] = React.useState<KutuBilgisi | null>(null);
  const [durum, setDurum] = React.useState<KopruDurumu | null>(null);
  const [kutuHata, setKutuHata] = React.useState<{ metin: string; kod: string | null } | null>(null);
  const [klasorler, setKlasorler] = React.useState<Klasor[]>([]);
  const [klasor, setKlasor] = React.useState<string>("");
  const [liste, setListe] = React.useState<IletiOzeti[]>([]);
  const [sayfalama, setSayfalama] = React.useState<Sayfalama>({ sayfa: 1, adet: SAYFA, toplam: 0, sayfaSayisi: 1, devami: false });
  const [ara, setAra] = React.useState("");
  const [aranan, setAranan] = React.useState("");
  const [yukleniyor, setYukleniyor] = React.useState(false);
  const yukleniyorRef = React.useRef(false);
  yukleniyorRef.current = yukleniyor;
  const [listeHata, setListeHata] = React.useState<string | null>(null);
  const [secili, setSecili] = React.useState<string | null>(null);
  const [okunan, setOkunan] = React.useState<Record<string, Okunan>>({});
  /* 39: "Görselleri göster" — iletinin uzak görselleri bot üzerinden (köprü "gorseller"; data: adresi) */
  const [gorsel, setGorsel] = React.useState<Readonly<Record<string, GorselDurumu>>>({});
  const [kota, setKota] = React.useState<Kota | null>(null);
  const [yazma, setYazma] = React.useState<Yazma | null>(null);
  const [yerel, setYerel] = React.useState<YerelTaslak[]>([]);
  const [yanitMetni, setYanitMetni] = React.useState("");
  const [mesgul, calistir] = useMesgul();
  const [bildirim, setBildirim] = React.useState<AltBildirim | null>(null);
  const bildirimSira = React.useRef(0);
  const bildirimZaman = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  /* iyimser çıkarılan postalar: çıkarıldıkları listenin (kutu|klasör|arama) tazelemesi onları geri getirmesin
     (işlem bitince 15 sn). Yalnız o liste: hedef klasörde (ör. Arşiv) hemen görünürler */
  const bekleyen = React.useRef(new Map<string, string>());
  /* gönderilirken Gönderilenler'de duran geçici satırlar ve gerçek karşılıklarının anahtarı */
  const geciciler = React.useRef(new Map<string, IletiOzeti>());
  /* geçici satırın kutusu: kutu değişince başka kutunun Gönderilenler'ine karışmasın (klasör kimlikleri kutular arasında aynı olabilir) */
  const geciciKutu = React.useRef(new Map<string, string>());
  const anahtarlar = React.useRef(new Map<string, string>());
  const geciciSira = React.useRef(0);
  /* gönderimi biten geçici satırlar ("az önce"; gerçeği gelene dek) */
  const geciciGiden_ = React.useRef(new Set<string>());
  const gonderimler = React.useRef(0);
  const yazmaRef = React.useRef<Yazma | null>(null);
  yazmaRef.current = yazma;

  const biletler = React.useRef(new Map<string, Bilet>());
  const sira = React.useRef(0);
  const kapandi = React.useRef(false);
  const kutuRef = React.useRef<KutuBilgisi | null>(null);
  const seciliRef = React.useRef<string | null>(null);
  seciliRef.current = secili;
  const listeRef = React.useRef<IletiOzeti[]>([]);
  listeRef.current = liste;
  const klasorRef = React.useRef("");
  klasorRef.current = klasor;
  const arananRef = React.useRef("");
  arananRef.current = aranan;
  const klasorlerRef = React.useRef<Klasor[]>([]);
  klasorlerRef.current = klasorler;
  const bildirimRef = React.useRef<AltBildirim | null>(null);
  bildirimRef.current = bildirim;
  const apiRef = React.useRef(api);
  apiRef.current = api;
  /* son "daha" isteği (liste|çapa|sayı): sonuç getirmediyse kendiliğinden yinelenmez (düğme zorlar) */
  const sonDaha = React.useRef("");
  const araZaman = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => {
    kapandi.current = false;
    const b = biletler.current;
    return () => {
      kapandi.current = true;
      b.clear();
      if (araZaman.current) clearTimeout(araZaman.current);
      if (bildirimZaman.current) clearTimeout(bildirimZaman.current);
    };
  }, []);

  /** Alt bildirim: "bekliyor" kalıcı (yerine yenisi gelir); ötekiler süreyle kapanır */
  const bildir = React.useCallback((b: Omit<AltBildirim, "id">, sure = 5000): number => {
    const id = ++bildirimSira.current;
    if (bildirimZaman.current) clearTimeout(bildirimZaman.current);
    setBildirim({ ...b, id });
    if (b.tur !== "bekliyor") bildirimZaman.current = setTimeout(() => setBildirim((x) => (x?.id === id ? null : x)), sure);
    return id;
  }, []);
  const bildirimKapat = React.useCallback(() => {
    if (bildirimZaman.current) clearTimeout(bildirimZaman.current);
    setBildirim(null);
  }, []);
  /** Fare üstündeyken ya da odaktayken bildirim kapanmaz; ayrılınca 2,5 sn sonra kapanır */
  const bildirimDurdur = React.useCallback((dur: boolean) => {
    if (bildirimZaman.current) { clearTimeout(bildirimZaman.current); bildirimZaman.current = null; }
    const x = bildirimRef.current;
    if (dur || !x || x.tur === "bekliyor") return;
    const id = x.id;
    bildirimZaman.current = setTimeout(() => setBildirim((y) => (y?.id === id ? null : y)), 2500);
  }, []);

  const saltOkunur = !!durum?.saltOkunur;
  const saltOkunurRef = React.useRef(saltOkunur);
  saltOkunurRef.current = saltOkunur;
  const kimlikleAcRef = React.useRef<(id: string) => Promise<void>>(async () => undefined);
  const kendiAdres = durum?.adres ?? kutu?.adres ?? "";
  const imza = React.useMemo(() => {
    if (!durum || saltOkunur) return "";
    if (durum.imza) return `\n\n${durum.imza}`;
    const ad = durum.gorunenAd ?? (kutu?.iliski === "kendi" ? benAd : "");
    return ad ? `\n\n—\n${ad}\n${durum.adres}` : "";
  }, [durum, saltOkunur, kutu, benAd]);

  /* ── köprü çağrısı: bileti tazele, süresi dolunca bir kez yeniden al ── */
  const cagir = React.useCallback(async (islem: string, govde: Record<string, unknown> = {}): Promise<unknown> => {
    const k = kutuRef.current;
    if (!k) throw new PostaHatasi("Kutu açık değil");
    let b = biletler.current.get(k.adres);
    if (!b) throw new PostaHatasi("Kutu açık değil");
    if (Date.parse(b.bitis) - Date.now() < 90_000) {
      try { b = await biletAl(k.adres); biletler.current.set(k.adres, b); } catch { /* eski bilet denensin */ }
    }
    try {
      return await kopru(islem, b.bilet, govde);
    } catch (e) {
      if (e instanceof PostaHatasi && e.kod === "bilet") {
        b = await biletAl(k.adres);
        biletler.current.set(k.adres, b);
        return kopru(islem, b.bilet, govde);
      }
      throw e;
    }
  }, []);

  /** kendi kutusunun gelen kutusundaki okunmamış: kabuğun Mail rozeti */
  const rozet = React.useCallback((l: readonly Klasor[]) => {
    if (kutuRef.current?.iliski !== "kendi") return;
    const n = Math.max(0, l.find((x) => x.rol === "inbox")?.okunmamis ?? 0);
    api.setDb("unreadMail", n);
    rozetGuncelle(n);
  }, [api]);

  const klasorleriYukle = React.useCallback(async (yenile = false): Promise<Klasor[]> => {
    const l = klasorlerOku(await cagir("klasorler", yenile ? { yenile: true } : {}));
    if (kapandi.current) return l;
    setKlasorler(l);
    rozet(l);
    return l;
  }, [cagir, rozet]);

  /** Klasör (ya da Yıldızlı) listesi; q doluysa bütün klasörlerde arama. sessiz: arka plan tazelemesi (seçim kalır). */
  const listeYukle = React.useCallback(async (k: string, o: { sayfa?: number; ekle?: boolean; q?: string; sessiz?: boolean; sonra?: string | null } = {}) => {
    const n = ++sira.current;
    const sayfa = o.sayfa ?? 1, q = (o.q ?? "").trim();
    /* Çöp ya da Spam açıkken arama yalnız orada (genel arama ikisini kapsamaz) */
    const rol = klasorlerRef.current.find((x) => x.id === k)?.rol ?? null;
    const yalniz = q && (rol === "trash" || rol === "junk") ? { klasor: k } : {};
    const capa = o.sonra ? { sonra: o.sonra } : {};
    setKlasor(k);
    setAranan(q);
    if (!o.sessiz) {
      setYukleniyor(true);
      setListeHata(null);
      if (!o.ekle) { setListe([]); setSecili(null); setYanitMetni(""); }
    }
    try {
      const r = q ? await cagir("ara", { ara: q, sayfa, adet: SAYFA, ...yalniz, ...capa })
        : k === YILDIZLI ? await cagir("yildizli", { sayfa, adet: SAYFA, ...capa })
          : await cagir("iletiler", { klasor: k, sayfa, adet: SAYFA, ...capa });
      if (kapandi.current || n !== sira.current) return;
      const x0 = iletilerOku(r);
      const buListe = `${kutuRef.current?.adres ?? ""}|${k}|${q}`;
      const sunucu = x0.iletiler.filter((m) => bekleyen.current.get(m.id) !== buListe);
      if (o.ekle) {
        setListe((onceki) => [...onceki, ...sunucu.filter((m) => !onceki.some((p) => p.id === m.id))]);
        setSayfalama(x0.sayfalama);
        return;
      }
      /* geçici satırın gerçek karşılığı geldiyse aynı anahtarla çizilsin; gelmediyse geçici başta kalır */
      const kalanGecici: IletiOzeti[] = [];
      for (const g of geciciler.current.values()) {
        if (!g.klasorler.includes(k) || q || geciciKutu.current.get(g.id) !== (kutuRef.current?.adres ?? "")) continue;
        const es = geciciEsi(g, sunucu);
        if (es) { anahtarlar.current.set(es.id, g.id); geciciler.current.delete(g.id); } else kalanGecici.push(g);
      }
      if (o.sessiz) {
        /* arka plan tazelemesi: yüklenmiş eski sayfalar kalır; açık posta listeden düşecekse liste olduğu gibi kalır */
        const sinir = x0.sayfalama.devami ? x0.iletiler[x0.iletiler.length - 1]?.tarih ?? null : null;
        const yeni = [...kalanGecici, ...sessizBirlestir(listeRef.current, sunucu, sinir)];
        const s = seciliRef.current;
        if (s && !yeni.some((m) => m.id === s) && listeRef.current.some((m) => m.id === s)) return;
        const uzadi = yeni.length > kalanGecici.length + sunucu.length;
        setListe(yeni);
        setSayfalama((p) => ({ ...x0.sayfalama, devami: uzadi ? p.devami : x0.sayfalama.devami }));
        return;
      }
      setListe([...kalanGecici, ...sunucu]);
      setSayfalama(x0.sayfalama);
    } catch (e) {
      /* eski postalar yüklenemezse liste durur; neden altta (düğmeyle yeniden denenir) */
      if (!kapandi.current && n === sira.current && o.ekle) apiRef.current.toast("error", "Eski postalar yüklenemedi", hata(e));
      else if (!kapandi.current && n === sira.current && !o.sessiz) setListeHata(hata(e));
    } finally {
      if (!kapandi.current && n === sira.current && !o.sessiz) setYukleniyor(false);
    }
  }, [cagir]);

  const kutuAc = React.useCallback(async (k: KutuBilgisi): Promise<boolean> => {
    sira.current++;
    kutuRef.current = k;
    setKutu(k); setDurum(null); setKutuHata(null); setKlasorler([]); setListe([]); setSecili(null);
    setOkunan({}); setGorsel({}); setKota(null); setYazma(null); setAra(""); setAranan(""); setKlasor(""); setYanitMetni("");
    setYukleniyor(true);
    try {
      const b = await biletAl(k.adres);
      biletler.current.set(k.adres, b);
      const d = kopruDurumuOku(await cagir("durum"));
      if (kapandi.current) return false;
      setDurum(d);
      setYerel(d && !d.saltOkunur && benId ? taslaklariOku(benId, k.adres) : []);
      const l = await klasorleriYukle(true);
      const gelen = l.find((x) => x.rol === "inbox") ?? l[0];
      if (gelen) await listeYukle(gelen.id);
      else setYukleniyor(false);
      cagir("kota").then((r) => { if (!kapandi.current) setKota(kotaOku(r)); }, () => undefined);
      return true;
    } catch (e) {
      if (kapandi.current) return false;
      setYukleniyor(false);
      setKutuHata({ metin: hata(e), kod: e instanceof PostaHatasi ? e.kod : null });
      return false;
    }
  }, [benId, cagir, klasorleriYukle, listeYukle]);

  /* ilk açılış: istenen kutu (başkasının kişisel kutusu yalnız yöneticiye, salt okunur), yoksa kendi kutusu */
  const baslatildi = React.useRef(false);
  React.useEffect(() => {
    if (baslatildi.current) return;
    baslatildi.current = true;
    const k = istenen ? kutular.kutular.find((x) => x.adres === istenen) ?? null : null;
    if (k && !k.kilitli && (yonetici || !baskasininKutusu(k))) {
      void kutuAc(k).then((ok) => { if (ok && istenenIleti) void kimlikleAcRef.current(istenenIleti); });
      return;
    }
    const ilk = ilkKutu(kutular);
    if (ilk) void kutuAc(ilk);
    else setKutuHata({ metin: kutuYokMetni(kutular), kod: null });
  }, [istenen, istenenIleti, kutular, yonetici, kutuAc]);

  /*
   * ┌─ 53 · CANLI KUTU ⚠️ ──────────────────────────────────────────────────────────┐
   * │ Eskiden dakikada bir bakılıyor, köprü klasör sayılarını 30 sn önbellekte       │
   * │ tutuyordu: gelen posta ve sayılar sayfa yenilenmeden görünmüyordu. Artık sayfa │
   * │ görünürken 8 sn'de bir sayılar sunucudan (önbelleksiz); açık klasörün sayısı   │
   * │ değiştiyse liste sessizce tazelenir — yeni posta listeye yumuşakça girer, açık │
   * │ posta kapanmaz. Sekmeye dönünce ve pencere odağa gelince hemen; gönderimden    │
   * │ sonra da (kendine giden posta Gelen'e birkaç saniyede düşer).                  │
   * │ Yazarken liste tazelenmez (sayılar tazelenir); yükleme sürerken atlanır.       │
   * └──────────────────────────────────────────────────────────────────────────────────┘
   */
  const canliIz = React.useRef("");
  const canliCalisiyor = React.useRef(false);
  const canliTazele = React.useRef<() => Promise<void>>(async () => undefined);
  canliTazele.current = async () => {
    if (canliCalisiyor.current || kapandi.current || !kutuRef.current || typeof document === "undefined" || document.visibilityState !== "visible") return;
    canliCalisiyor.current = true;
    try {
      const l = await klasorleriYukle(true);
      const k = klasorRef.current, q = arananRef.current;
      if (!k || q || yazmaRef.current || yukleniyorRef.current || kapandi.current) return;
      const f = k === YILDIZLI ? null : l.find((x) => x.id === k) ?? null;
      const iz = `${kutuRef.current?.adres ?? ""}|${k}|${f ? `${f.toplam}|${f.okunmamis}` : ""}`;
      if (iz === canliIz.current) return;
      canliIz.current = iz;
      if (f && listeRef.current.length <= SAYFA) await listeYukle(k, { sessiz: true });
    } catch { /* bir sonraki turda */ } finally {
      canliCalisiyor.current = false;
    }
  };
  React.useEffect(() => {
    if (!kutu || kutuHata) return;
    const z = setInterval(() => void canliTazele.current(), 8_000);
    const gor = () => { if (document.visibilityState === "visible") void canliTazele.current(); };
    document.addEventListener("visibilitychange", gor);
    window.addEventListener("focus", gor);
    return () => { clearInterval(z); document.removeEventListener("visibilitychange", gor); window.removeEventListener("focus", gor); };
  }, [kutu, kutuHata]);
  /* yazma kapanınca: yazarken gelenler hemen */
  React.useEffect(() => { if (!yazma && kutu && !kutuHata) void canliTazele.current(); }, [yazma, kutu, kutuHata]);

  const kRol = React.useCallback((id: string): KlasorRolu | null => klasorler.find((x) => x.id === id)?.rol ?? null, [klasorler]);
  const rolu = React.useCallback((m: IletiOzeti) => iletiRolu(m, kRol), [kRol]);

  /* ── okuma ── */
  const iletiAc = async (m: IletiOzeti) => {
    setSecili(m.id);
    setYanitMetni("");
    const var_ = okunan[m.id];
    if (var_ && !("hata" in var_)) return;
    try {
      const d = iletiOku(await cagir("ileti", { id: m.id, okundu: !saltOkunur }));
      if (kapandi.current) return;
      if (!d) throw new Error("İleti okunamadı");
      setOkunan((o) => ({ ...o, [m.id]: d }));
      if (m.okunmadi && !saltOkunur) {
        setListe((l) => l.map((x) => (x.id === m.id ? { ...x, okunmadi: false } : x)));
        setKlasorler((l) => {
          const y = l.map((k) => (m.klasorler.includes(k.id) ? { ...k, okunmamis: Math.max(0, k.okunmamis - 1) } : k));
          rozet(y);
          return y;
        });
      }
    } catch (e) {
      if (!kapandi.current) setOkunan((o) => ({ ...o, [m.id]: { hata: `İleti açılamadı: ${hata(e)}` } }));
    }
  };

  /** 61: kimlikle aç (bildirimden): listede varsa satırdan, yoksa doğrudan sunucudan (eski postada da) */
  const kimlikleAc = async (id: string) => {
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return;
    const m = listeRef.current.find((x) => x.id === id);
    if (m) { await iletiAc(m); return; }
    setSecili(id);
    setYanitMetni("");
    try {
      const d = iletiOku(await cagir("ileti", { id, okundu: !saltOkunurRef.current }));
      if (kapandi.current) return;
      if (!d) throw new Error("İleti okunamadı");
      setOkunan((o) => ({ ...o, [id]: d }));
    } catch (e) {
      if (!kapandi.current) setOkunan((o) => ({ ...o, [id]: { hata: `İleti açılamadı: ${hata(e)}` } }));
    }
  };
  kimlikleAcRef.current = kimlikleAc;

  const cikar = (id: string) => {
    setListe((l) => l.filter((m) => m.id !== id));
    setSecili((s) => (s === id ? null : s));
    setSayfalama((p) => ({ ...p, toplam: Math.max(0, p.toplam - 1) }));
  };
  /** Çıkarılan postayı eski yerine koy (liste aynı klasör ve aramadaysa) */
  const listeKimligi = () => `${kutuRef.current?.adres ?? ""}|${klasorRef.current}|${arananRef.current}`;
  const geriKoy = (m: IletiOzeti, sira: number, kimlik: string) => {
    bekleyen.current.delete(m.id);
    if (kimlik !== listeKimligi()) return;
    setListe((l) => (l.some((x) => x.id === m.id) ? l : [...l.slice(0, sira), m, ...l.slice(sira)]));
    setSayfalama((p) => ({ ...p, toplam: p.toplam + 1 }));
  };
  const bekleyenBirak = (id: string) => {
    const k = bekleyen.current.get(id);
    setTimeout(() => { if (bekleyen.current.get(id) === k) bekleyen.current.delete(id); }, 15_000);
  };

  /**
   * Taşı (30y: iyimser): satır hemen çıkar (hareketle), sunucu arkada; olmazsa geri gelir. Altta "Geri al":
   * posta geldiği klasöre döner. Kaynak: açık klasör (Yıldızlı ve arama değilse), yoksa postanın hedef dışı ilk klasörü.
   * Yıldızlı'da ve genel aramada posta Çöp ya da Spam'e gitmiyorsa listede kalır (hâlâ yıldızlı / aramaya uyuyor): satır
   * yerinde güncellenir.
   */
  const copSpam = (id: string | null | undefined) => { const x = id ? kRol(id) : null; return x === "trash" || x === "junk"; };
  const tasi = (m: IletiOzeti, hedef: { rol?: KlasorRolu; id?: string }, ileti: string) => {
    if (saltOkunur || geciciMi(m.id)) return;
    const kimlik = listeKimligi();
    const sira = Math.max(0, listeRef.current.findIndex((x) => x.id === m.id));
    const hedefId = hedef.id ?? klasorler.find((k) => k.rol === hedef.rol)?.id ?? null;
    const kaynak = !aranan && klasor && klasor !== YILDIZLI ? klasor : m.klasorler.find((k) => k !== hedefId) ?? m.klasorler[0] ?? null;
    const sanal = klasor === YILDIZLI || (!!aranan && !copSpam(klasor));
    const kalir = sanal && hedef.rol !== "trash" && hedef.rol !== "junk" && !copSpam(hedef.id);
    if (!kalir) {
      bekleyen.current.set(m.id, kimlik);
      cikar(m.id);
    }
    /* 53: okunmamış posta başka klasöre gidince sayılar hemen (sunucu tazelemesi doğrular) */
    if (m.okunmadi && hedefId) sayiTasi(m.klasorler, hedefId);
    cagir("tasi", { idler: [m.id], ...(hedef.rol ? { hedef_rol: hedef.rol } : { hedef: hedef.id }) }).then((r) => {
      const varilan = typeof (r as { hedef?: unknown } | null)?.hedef === "string" ? (r as { hedef: string }).hedef : hedefId;
      if (kalir) { if (varilan) setListe((l) => l.map((x) => (x.id === m.id ? { ...x, klasorler: [varilan] } : x))); }
      else bekleyenBirak(m.id);
      void klasorleriYukle(true);
      bildir({ tur: "bilgi", metin: ileti, eylem: kaynak && kaynak !== hedefId ? { etiket: "Geri al", fn: () => geriAl(m, kaynak, sira, kimlik, kalir) } : null }, 6000);
    }, (e: unknown) => {
      if (!kalir) geriKoy(m, sira, kimlik);
      void klasorleriYukle(true);
      api.toast("error", "Taşınamadı", hata(e));
    });
  };
  /** Okunmamış postanın sayısını kaynak klasör(ler)den hedefe taşı (iyimser) */
  const sayiTasi = (kaynaklar: readonly string[], hedef: string) => {
    setKlasorler((l) => {
      const y = l.map((k) => (kaynaklar.includes(k.id) && k.id !== hedef ? { ...k, okunmamis: Math.max(0, k.okunmamis - 1) }
        : k.id === hedef && !kaynaklar.includes(hedef) ? { ...k, okunmamis: k.okunmamis + 1 } : k));
      rozet(y);
      return y;
    });
  };
  const geriAl = (m: IletiOzeti, kaynak: string, sira: number, kimlik: string, kalir: boolean) => {
    bildirimKapat();
    cagir("tasi", { idler: [m.id], hedef: kaynak }).then(() => {
      if (kalir) setListe((l) => l.map((x) => (x.id === m.id ? { ...x, klasorler: [kaynak] } : x)));
      else geriKoy({ ...m, klasorler: [kaynak] }, sira, kimlik);
      void klasorleriYukle(true);
      bildir({ tur: "bilgi", metin: "Geri alındı" }, 2500);
    }, (e: unknown) => api.toast("error", "Geri alınamadı", hata(e)));
  };

  const yildiz = (m: IletiOzeti) => {
    if (saltOkunur) return;
    const on = !m.yildizli;
    setListe((l) => l.map((x) => (x.id === m.id ? { ...x, yildizli: on } : x)));
    cagir("bayrak", { idler: [m.id], ekle: on ? ["$flagged"] : [], cikar: on ? [] : ["$flagged"] }).then(() => {
      if (!on && klasor === YILDIZLI && !aranan) cikar(m.id);
    }, (e: unknown) => {
      setListe((l) => l.map((x) => (x.id === m.id ? { ...x, yildizli: !on } : x)));
      api.toast("error", "Yıldız kaydedilemedi", hata(e));
    });
  };

  const okunmadiYap = (m: IletiOzeti) => void calistir(async () => {
    try {
      await cagir("bayrak", { idler: [m.id], ekle: [], cikar: ["$seen"] });
      setListe((l) => l.map((x) => (x.id === m.id ? { ...x, okunmadi: true } : x)));
      setSecili(null);
      api.toast("success", "Okunmadı olarak işaretlendi");
      void klasorleriYukle(true);
    } catch (e) { api.toast("error", "İşaretlenemedi", hata(e)); }
  });

  const kaliciSil = (m: IletiOzeti) => {
    if (saltOkunur || geciciMi(m.id)) return;
    /* kalıcı silme yalnız Çöp/Spam'de: iletinin kendi Çöp/Spam klasörü (aramada başka klasördeyken de) */
    const hedef = m.klasorler.find((k) => kRol(k) === "trash" || kRol(k) === "junk") ?? klasor;
    onayla(api, "Kalıcı olarak silinsin mi?", "Bu posta geri getirilemez.", "Sil", () => {
      const kimlik = listeKimligi();
      const sira = Math.max(0, listeRef.current.findIndex((x) => x.id === m.id));
      bekleyen.current.set(m.id, kimlik);
      cikar(m.id);
      cagir("sil", { klasor: hedef, idler: [m.id] }).then(() => {
        bekleyenBirak(m.id);
        bildir({ tur: "bilgi", metin: "Posta kalıcı silindi" }, 3000);
        void klasorleriYukle(true);
      }, (e: unknown) => {
        geriKoy(m, sira, kimlik);
        api.toast("error", "Silinemedi", hata(e));
      });
    });
  };

  /* ── 61: TOPLU İŞLEM ─────────────────────────────────────────────────────────────────────────────────────────────
   * Seçilenler (listede yüklü olanlar; 100'lük parçalar): okundu/okunmadı (bayrak), arşiv/çöp/gelen (taşı), kalıcı sil
   * (yalnız Çöp/Spam). Satırlar hemen güncellenir/çıkar; olmazsa liste sunucudan yeniden okunur. Taşımada altta "Geri al".
   * Klasördeki tümü (hepsi): köprü "toplu" her çağrıda en çok 500 postayı işler, "kalan" sıfırlanana dek yinelenir;
   * ilerleme `toplu` (işlenen / toplam). Binlerce postada da istek kısa kalır. */
  const [toplu, setToplu] = React.useState<{ islenen: number; toplam: number } | null>(null);
  const topluRef = React.useRef(false);
  const TOPLU_ROL: Record<"arsiv" | "cop" | "gelen", KlasorRolu> = { arsiv: "archive", cop: "trash", gelen: "inbox" };
  const topluIsle = async (eylem: TopluEylem, kapsam: { idler: readonly string[] } | { hepsi: true }): Promise<number> => {
    if (saltOkunur || topluRef.current || !kutuRef.current) return 0;
    const kimlik = listeKimligi();
    const k = klasor;
    const tasima = eylem === "arsiv" || eylem === "cop" || eylem === "gelen";
    topluRef.current = true;
    try {
      if ("hepsi" in kapsam) {
        if (!k || k === YILDIZLI || aranan) return 0;
        let islenen = 0, tur = 0;
        setToplu({ islenen: 0, toplam: Math.max(sayfalama.toplam, liste.length) });
        try {
          for (; tur < 400; tur++) {
            const r = (await cagir("toplu", { klasor: k, eylem, hepsi: true })) as { islenen?: number; kalan?: number };
            const n = Number(r.islenen ?? 0) || 0, kalan = Number(r.kalan ?? 0) || 0;
            islenen += n;
            if (kapandi.current) break;
            setToplu({ islenen, toplam: islenen + kalan });
            if (!kalan || !n) break;
          }
        } catch (e) {
          api.toast("error", "Toplu işlem yarıda kaldı", `${islenen.toLocaleString("tr-TR")} posta işlendi · ${hata(e)}`);
        }
        setToplu(null);
        if (!kapandi.current && kimlik === listeKimligi()) {
          if (tasima || eylem === "kalici") { setListe([]); setSecili(null); }
          void listeYukle(k, { sessiz: !(tasima || eylem === "kalici") });
        }
        void klasorleriYukle(true);
        if (islenen) bildir({ tur: "bilgi", metin: `${islenen.toLocaleString("tr-TR")} posta ${TOPLU_METIN[eylem]}` }, 4000);
        return islenen;
      }

      /* kalıcı silme yalnız gerçek Çöp/Spam klasöründe (sanal görünümde değil) */
      if (eylem === "kalici" && (k === YILDIZLI || !!aranan || (kRol(k) !== "trash" && kRol(k) !== "junk"))) return 0;
      const idler = [...new Set(kapsam.idler)].filter((id) => !geciciMi(id));
      const satirlar = listeRef.current.filter((m) => idler.includes(m.id));
      if (!satirlar.length) return 0;
      const sanal = k === YILDIZLI || !!aranan;
      /* satırların listedeki yerleri (geri alınca aynı yerlerine dönerler) */
      const yerler = satirlar.map((m) => ({ m, sira: Math.max(0, listeRef.current.findIndex((x) => x.id === m.id)) })).sort((a, b) => a.sira - b.sira);
      const parcalar: string[][] = [];
      for (let i = 0; i < satirlar.length; i += 100) parcalar.push(satirlar.slice(i, i + 100).map((m) => m.id));
      /* iyimser: bayrakta satırlar güncellenir; taşımada (gerçek klasörde) ve kalıcı silmede satırlar çıkar */
      if (eylem === "okundu" || eylem === "okunmadi") {
        const okunmadi = eylem === "okunmadi";
        const degisen = satirlar.filter((m) => m.okunmadi !== okunmadi);
        setListe((l) => l.map((m) => (idler.includes(m.id) ? { ...m, okunmadi } : m)));
        setKlasorler((l) => {
          const y = l.map((f) => {
            const n = degisen.filter((m) => m.klasorler.includes(f.id)).length;
            return n ? { ...f, okunmamis: Math.max(0, f.okunmamis + (okunmadi ? n : -n)) } : f;
          });
          rozet(y);
          return y;
        });
      } else if (!sanal || eylem === "cop" || eylem === "kalici") {
        for (const m of satirlar) { bekleyen.current.set(m.id, kimlik); cikar(m.id); }
      }
      try {
        for (const p of parcalar) {
          if (eylem === "okundu") await cagir("bayrak", { idler: p, ekle: ["$seen"], cikar: [] });
          else if (eylem === "okunmadi") await cagir("bayrak", { idler: p, ekle: [], cikar: ["$seen"] });
          else if (eylem === "kalici") await cagir("sil", { klasor: k, idler: p });
          else await cagir("tasi", { idler: p, hedef_rol: TOPLU_ROL[eylem] });
        }
      } catch (e) {
        api.toast("error", "Toplu işlem tamamlanamadı", hata(e));
        for (const m of satirlar) bekleyen.current.delete(m.id);
        if (kimlik === listeKimligi()) void listeYukle(k, { sessiz: true, q: arananRef.current });
        void klasorleriYukle(true);
        return 0;
      }
      for (const m of satirlar) bekleyenBirak(m.id);
      if (sanal && tasima && kimlik === listeKimligi()) void listeYukle(k, { sessiz: true, q: arananRef.current });
      void klasorleriYukle(true);
      const kaynak = !sanal && k ? k : null;
      bildir({
        tur: "bilgi", metin: `${satirlar.length.toLocaleString("tr-TR")} posta ${TOPLU_METIN[eylem]}`,
        eylem: tasima && kaynak ? { etiket: "Geri al", fn: () => {
          bildirimKapat();
          void (async () => {
            try {
              for (const p of parcalar) await cagir("tasi", { idler: p, hedef: kaynak });
              /* satırlar eski yerlerine (bekleyen işareti kalkar: tazeleme onları yeniden gizlemesin) */
              for (const { m, sira } of yerler) geriKoy({ ...m, klasorler: [kaynak] }, sira, kimlik);
              if (kimlik === listeKimligi()) void listeYukle(kaynak, { sessiz: true });
              void klasorleriYukle(true);
              bildir({ tur: "bilgi", metin: "Geri alındı" }, 2500);
            } catch (e) { api.toast("error", "Geri alınamadı", hata(e)); }
          })();
        } } : null,
      }, 6000);
      return satirlar.length;
    } finally {
      topluRef.current = false;
    }
  };

  const bosalt = () => {
    const r = kRol(klasor);
    onayla(api, `${r === "trash" ? "Çöp kutusu" : "Spam"} boşaltılsın mı?`, `${(sayfalama.toplam || liste.length).toLocaleString("tr-TR")} posta kalıcı silinir; geri getirilemez.`, "Boşalt",
      () => void calistir(async () => {
        try {
          const x = (await cagir("bosalt", { klasor })) as { adet?: number };
          setListe([]); setSecili(null); setSayfalama((p) => ({ ...p, toplam: 0 }));
          api.toast("success", "Klasör boşaltıldı", `${(x.adet ?? 0).toLocaleString("tr-TR")} posta`);
          void klasorleriYukle(true);
        } catch (e) { api.toast("error", "Boşaltılamadı", hata(e)); }
      }));
  };

  const ekIndir = async (e: Ek) => {
    try {
      api.toast("info", "İndiriliyor", e.ad);
      const b = await cagir("ek", { id: e.id, ad: e.ad, tur: e.tur });
      if (b instanceof Blob) indir(b, e.ad);
      else throw new Error("Ek okunamadı");
    } catch (x) { api.toast("error", "Ek indirilemedi", hata(x)); }
  };

  /* ── yazma ── */
  const tarihMetni = (m: IletiOzeti) => postaZamani(m.tarih).uzun || "—";
  const metniAl = (m: IletiOzeti) => { const d = okunan[m.id]; return d && !("hata" in d) ? d.metin : m.onizleme; };
  const yeniPosta = (p: Partial<Yazma> = {}) => {
    if (saltOkunur || !kutu || kutuHata) return;
    setYazma({ ...bosYazma(imza), ...p });
  };
  const yanitla = (m: IletiOzeti, hepsi: boolean) => {
    const a = yanitAlicilari(m, kendiAdres, hepsi);
    yeniPosta({ kime: a.kime.join(", "), cc: a.cc.join(", "), ccAcik: a.cc.length > 0, konu: yanitKonusu(m.konu), metin: imza + alinti(m, tarihMetni(m), metniAl(m)), yanit: { id: m.id } });
  };
  const ilet = (m: IletiOzeti) => {
    const d = okunan[m.id];
    const ekler = d && !("hata" in d) ? d.ileti.ekler.filter((e) => !e.satirIci) : [];
    yeniPosta({ konu: iletKonusu(m.konu), metin: imza + iletmeBlogu(m, tarihMetni(m), metniAl(m)), ilet: { id: m.id, ekler, ekleriGonder: ekler.length > 0 } });
  };
  const taslakAc = async (m: IletiOzeti) => {
    if (saltOkunur) { void iletiAc(m); return; }
    try {
      const d = iletiOku(await cagir("ileti", { id: m.id, okundu: false }));
      if (!d) throw new Error("Taslak okunamadı");
      yeniPosta({ kime: d.ileti.kime.map((x) => x.adres).join(", "), cc: d.ileti.cc.map((x) => x.adres).join(", "), ccAcik: d.ileti.cc.length > 0,
        konu: d.ileti.konu, metin: d.metin, taslakId: m.id });
    } catch (e) { api.toast("error", "Taslak açılamadı", hata(e)); }
  };
  const yerelTaslakAc = (t: YerelTaslak) => yeniPosta({ kime: t.to, cc: t.cc, ccAcik: !!t.cc, konu: t.subject, metin: t.body, yerelId: t.id });
  const yerelSil = (id: string, geriAlinir = false) => {
    const k = kutuRef.current;
    if (!benId || !k) return;
    const sira = yerel.findIndex((x) => x.id === id);
    const t = yerel[sira];
    setYerel((l) => {
      const y = l.filter((x) => x.id !== id);
      taslaklariYaz(benId, k.adres, y);
      return y;
    });
    if (geriAlinir && t) {
      bildir({ tur: "bilgi", metin: "Taslak silindi", eylem: { etiket: "Geri al", fn: () => {
        bildirimKapat();
        setYerel((l) => {
          if (l.some((x) => x.id === t.id) || kutuRef.current?.adres !== k.adres) return l;
          const y = [...l.slice(0, sira), t, ...l.slice(sira)];
          taslaklariYaz(benId, k.adres, y);
          return y;
        });
      } } }, 6000);
    }
  };

  const taslakKaydet = (y: Yazma) => calistir(async (): Promise<boolean> => {
    try {
      const r = (await cagir("taslak", {
        ...(y.taslakId ? { id: y.taslakId } : {}),
        kime: alicilarCoz(y.kime).adresler, cc: alicilarCoz(y.cc).adresler, bcc: alicilarCoz(y.bcc).adresler, konu: y.konu, metin: y.metin,
      })) as { id?: string };
      if (y.yerelId) yerelSil(y.yerelId);
      api.toast("success", "Taslak kaydedildi", y.dosyalar.length ? "Ekler taslakta tutulmaz; gönderirken yeniden ekle" : "Telefon ve bilgisayardaki posta uygulamasında da görünür");
      if (typeof r.id === "string") setYazma((x) => (x ? { ...x, taslakId: r.id ?? null, yerelId: null, degisti: false } : x));
      if (kRol(klasor) === "drafts" && !aranan) void listeYukle(klasor);
      void klasorleriYukle(true);
      return true;
    } catch (e) {
      api.toast("error", "Taslak kaydedilemedi", hata(e));
      return false;
    }
  });

  /**
   * Gönder (30y): denetimden geçince pencere HEMEN kapanır (kısa yanıtta kutu boşalır), altta "Gönderiliyor…";
   * gönderim arkada sürer — panelin başka işleri beklemez, düğmeye ikinci kez basılamaz. Gönderilenler açıksa posta
   * listenin başına hemen girer (geçici satır; gerçeği gelince aynı anahtarla yer değiştirir). Olmazsa yazılanlar geri
   * açılır (pencere ya da kısa yanıt), nedeniyle.
   */
  const gonder = (y: Yazma, kaynak: "yazma" | "yanit" = "yazma", yanitHam = "") => {
    const ekBoyut = y.dosyalar.reduce((t, f) => t + f.size, 0);
    const h = gonderimHatasi({ kime: y.kime, cc: y.cc, bcc: y.bcc, metin: y.metin, ekSayisi: y.dosyalar.length + (y.ilet?.ekleriGonder ? y.ilet.ekler.length : 0), imza })
      ?? ekHatasi(y.dosyalar.map((f) => ({ ad: f.name, boyut: f.size })));
    if (h) {
      if (kaynak === "yazma") setYazma((x) => (x ? { ...x, hata: h } : x));
      api.toast("error", "Gönderilemedi", h);
      return;
    }
    const kutuSimdi = kutuRef.current?.adres ?? "";
    const r0 = kRol(klasor);
    if (kaynak === "yazma") setYazma(null);
    else setYanitMetni("");
    gonderimler.current++;
    const suruyor = () => bildir({ tur: "bekliyor", metin: gonderimler.current > 1 ? `${gonderimler.current} posta gönderiliyor…` : "Gönderiliyor…" });
    suruyor();
    let gecici: IletiOzeti | null = null;
    if (r0 === "sent" && !aranan) {
      gecici = geciciGiden(y, kendiAdres, klasor, ++geciciSira.current);
      const g = gecici;
      geciciler.current.set(g.id, g);
      geciciKutu.current.set(g.id, kutuSimdi);
      setListe((l) => [g, ...l]);
      setSayfalama((p) => ({ ...p, toplam: p.toplam + 1 }));
    }
    const geciciCikar = () => {
      if (!gecici) return;
      const id = gecici.id;
      geciciler.current.delete(id);
      geciciKutu.current.delete(id);
      if (!listeRef.current.some((m) => m.id === id)) return;
      setListe((l) => l.filter((m) => m.id !== id));
      setSayfalama((p) => ({ ...p, toplam: Math.max(0, p.toplam - 1) }));
    };
    void (async () => {
      try {
        const ekler = await Promise.all(y.dosyalar.map(async (f) => ({ ad: f.name, tur: f.type || "application/octet-stream", icerik: await dosyaBase64(f) })));
        const r = (await cagir("gonder", {
          kime: alicilarCoz(y.kime).adresler, cc: alicilarCoz(y.cc).adresler, bcc: alicilarCoz(y.bcc).adresler, konu: y.konu.trim(), metin: y.metin, ekler,
          ...(y.yanit ? { yanit: y.yanit } : {}), ...(y.ilet ? { ilet: { id: y.ilet.id, ekler: y.ilet.ekleriGonder } } : {}),
          ...(y.taslakId ? { taslak: { id: y.taslakId } } : {}),
        })) as { alici?: number; reddedilen?: Array<{ adres?: string; yanit?: string }> };
        gonderimler.current = Math.max(0, gonderimler.current - 1);
        if (kapandi.current) return;
        if (y.yerelId) yerelSil(y.yerelId);
        if (y.yanit) setListe((l) => l.map((m) => (m.id === y.yanit!.id ? { ...m, yanitlandi: true } : m)));
        const red = (r.reddedilen ?? []).filter((x) => typeof x.adres === "string");
        if (red.length) api.toast("info", "Gönderildi; bazı alıcılar reddetti", red.map((x) => `${x.adres}: ${x.yanit ?? ""}`).join(" · ").slice(0, 300));
        const sayi = r.alici ?? alicilarCoz(y.kime).adresler.length;
        const gonderilenler = klasorler.find((k) => k.rol === "sent");
        const ayniKutu = kutuRef.current?.adres === kutuSimdi;
        bildir(gonderimler.current
          ? { tur: "bekliyor", metin: `Gönderildi · ${gonderimler.current} posta daha gidiyor` }
          : { tur: "basari", metin: `Gönderildi · ${sayi} alıcı${ekBoyut ? ` · ${(ekBoyut / 1024 / 1024).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} MB` : ""}`,
            eylem: gonderilenler && ayniKutu && klasorRef.current !== gonderilenler.id ? { etiket: "Görüntüle", fn: () => { bildirimKapat(); klasorSec(gonderilenler.id); } } : null }, 4000);
        if (gecici) {
          /* gerçek satır gelene dek geçici "gönderildi" olarak durur; iki tazelemede gelmezse düşer */
          const g = gecici;
          geciciGiden_.current.add(g.id);
          setListe((l) => l.map((m) => (m.id === g.id ? { ...m } : m)));
          for (const bekle of [700, 2500]) {
            await new Promise((ok) => setTimeout(ok, bekle));
            if (kapandi.current || !geciciler.current.has(g.id)) break;
            if (klasorRef.current === klasor && !arananRef.current && kutuRef.current?.adres === kutuSimdi) await listeYukle(klasor, { sessiz: true });
          }
          if (geciciler.current.has(g.id)) geciciCikar();
        } else if ((r0 === "sent" || r0 === "drafts") && !aranan && klasorRef.current === klasor) void listeYukle(klasor, { sessiz: true });
        void klasorleriYukle(true);
        /* 53: kendine (ya da kurumdaki bir kutuya) giden posta birkaç saniyede düşer: canlı tazeleme hemen ardından */
        for (const bekle of [2500, 6000]) setTimeout(() => { if (!kapandi.current && kutuRef.current?.adres === kutuSimdi) void canliTazele.current(); }, bekle);
      } catch (e) {
        gonderimler.current = Math.max(0, gonderimler.current - 1);
        if (kapandi.current) return;
        geciciCikar();
        const neden = hata(e);
        if (kaynak === "yazma") {
          /* yazılanlar kaybolmasın: pencere kapalıysa nedeniyle geri açılır (neden pencerenin içinde yazar). Başka posta
             yazılıyorsa alttaki "Postayı aç": o yazı önce taslağa kaydedilir, sonra gönderilemeyen açılır. */
          const geri = () => setYazma({ ...y, hata: `Gönderilemedi: ${neden}`, degisti: true });
          const ac = () => {
            bildirimKapat();
            const simdiki = yazmaRef.current;
            if (simdiki && simdiki.degisti && !yazmaBos(simdiki)) void taslakKaydet(simdiki).then((ok) => { if (ok) geri(); });
            else geri();
          };
          if (!yazmaRef.current) {
            /* "Gönderiliyor…" kalmasın: başka gönderim sürüyorsa onun sayısı, yoksa bildirim kapanır */
            if (gonderimler.current) suruyor(); else bildirimKapat();
            geri();
          } else bildir({ tur: "hata", metin: `Gönderilemedi: ${neden}`, eylem: { etiket: "Postayı aç", fn: ac } }, 12000);
        } else {
          setYanitMetni((t) => t || yanitHam);
          bildir({ tur: "hata", metin: `Yanıt gönderilemedi: ${neden}` }, 9000);
        }
      }
    })();
  };

  /** Okuma alanındaki kısa yanıt (prototip): göndereni yanıtlar, alıntıyla */
  const yanitGonder = (m: IletiOzeti) => {
    const t = yanitMetni.trim();
    if (!t) { api.toast("error", "Yanıt boş"); return; }
    const a = yanitAlicilari(m, kendiAdres, false);
    if (!a.kime.length) { api.toast("error", "Yanıtlanacak adres yok"); return; }
    gonder({ ...bosYazma(imza), kime: a.kime.join(", "), konu: yanitKonusu(m.konu), metin: t + imza + alinti(m, tarihMetni(m), metniAl(m)), yanit: { id: m.id } }, "yanit", t);
  };

  const yazmaDegis = (p: Partial<Yazma>) => setYazma((x) => (x ? { ...x, ...p, degisti: true } : x));

  const yazmaBos = (x: Yazma) => !x.kime.trim() && !x.cc.trim() && !x.bcc.trim() && !x.konu.trim() && (!x.metin.trim() || x.metin === imza) && !x.dosyalar.length;
  const yazmaKapat = () => {
    if (!yazma) return;
    if (!yazma.degisti || yazmaBos(yazma)) { setYazma(null); return; }
    const y = yazma;
    onayla(api, "Taslak kaydedilsin mi?", "Kaydetmezsen yazdıkların silinir. Taslak sunucuda saklanır; telefondan da devam edebilirsin.", "Taslağa kaydet",
      () => void taslakKaydet(y).then((ok) => { if (ok) setYazma(null); }), "neutral");
  };

  /** Vazgeç ve sil: sunucudaki taslak da silinir (onayla) */
  const vazgec = () => {
    if (!yazma) return;
    const y = yazma;
    if (!y.taslakId && !y.yerelId) {
      if (!y.degisti) { setYazma(null); return; }
      onayla(api, "Yazdıkların silinsin mi?", "Posta gönderilmeden kapanır; yazdıkların geri getirilemez.", "Sil", () => setYazma(null));
      return;
    }
    onayla(api, "Taslak silinsin mi?", "Taslak sunucudan silinir; geri getirilemez.", "Sil", () => void calistir(async () => {
      try {
        if (y.taslakId) {
          await cagir("taslak_sil", { id: y.taslakId });
          setListe((l) => l.filter((m) => m.id !== y.taslakId));
          void klasorleriYukle(true);
        }
        if (y.yerelId) yerelSil(y.yerelId);
        setYazma(null);
        api.toast("success", "Taslak silindi");
      } catch (e) { api.toast("error", "Silinemedi", hata(e)); }
    }));
  };

  /* ── klasör yönetimi ── */
  const klasorAdiHatasi = (ad: string): string | null => {
    const a = ad.trim();
    if (!a) return "Klasör adı gerekli";
    if (a.length > 100) return "En çok 100 karakter";
    if (/[/\\]/.test(a)) return "/ ve \\ kullanılmaz";
    return null;
  };
  const klasorOlustur = (ad: string, ust: string | null) => void calistir(async () => {
    try {
      await cagir("klasor_olustur", { ad: ad.trim(), ...(ust ? { ust } : {}) });
      api.toast("success", "Klasör açıldı", ad.trim());
      await klasorleriYukle(true);
    } catch (e) { api.toast("error", "Klasör açılamadı", hata(e)); }
  });
  const klasorAdlandir = (k: Klasor, ad: string) => void calistir(async () => {
    try {
      await cagir("klasor_adlandir", { klasor: k.id, ad: ad.trim() });
      api.toast("success", "Klasör adı değişti", ad.trim());
      await klasorleriYukle(true);
    } catch (e) { api.toast("error", "Kaydedilemedi", hata(e)); }
  });
  const klasorSil = (k: Klasor) => void calistir(async () => {
    try {
      await cagir("klasor_sil", { klasor: k.id });
      api.toast("success", "Klasör silindi", k.ad);
      const l = await klasorleriYukle(true);
      if (klasor === k.id) { const g = l.find((x) => x.rol === "inbox"); if (g) void listeYukle(g.id); }
    } catch (e) { api.toast("error", "Silinemedi", hata(e)); }
  });

  /* ── arama, klasör, kutu ── */
  const klasorSec = (id: string) => {
    if (araZaman.current) clearTimeout(araZaman.current);
    setAra("");
    void listeYukle(id);
  };
  const araDegis = (q: string) => {
    setAra(q);
    if (araZaman.current) clearTimeout(araZaman.current);
    araZaman.current = setTimeout(() => {
      if (kapandi.current || !kutuRef.current) return;
      const k = klasor || klasorler.find((x) => x.rol === "inbox")?.id || "";
      if (k) void listeYukle(k, { q });
    }, 550);
  };
  /**
   * Eski postalar: son yüklenen postadan sonrası (çapa; arada silinen ya da gelen posta sayfayı kaydırmaz). Sayfa
   * numarası yalnız çapa bulunamazsa kullanılır. Kendiliğinden (liste sonuna gelince) aynı istek sonuç getirmediyse
   * yinelenmez; düğme zorlar.
   */
  const dahaYukle = (zorla = false) => {
    if (!klasor || yukleniyor) return;
    const gercek = listeRef.current.filter((m) => !geciciMi(m.id));
    const son = gercek[gercek.length - 1] ?? null;
    const imza = `${listeKimligi()}|${son?.id ?? ""}|${gercek.length}`;
    if (!zorla && imza === sonDaha.current) return;
    sonDaha.current = imza;
    void listeYukle(klasor, { sayfa: Math.floor(gercek.length / SAYFA) + 1, ekle: true, q: aranan, sonra: son?.id ?? null });
  };

  /** Kutu seçiciden: başkasının kişisel kutusu (yalnız yönetici) doğrudan, salt okunur açılır */
  const kutuSec = (adres: string, ileti?: string | null) => {
    const k = kutular.kutular.find((x) => x.adres === adres);
    if (!k) return;
    /* 61: aynı kutu açıksa yalnız ileti (bildirimden gelinmişse) */
    if (k.adres === kutu?.adres) { if (ileti) void kimlikleAc(ileti); return; }
    if (k.kilitli) { api.toast("error", "Bu kutu kilitli", "Kurucunun kutusunu yalnız kurucu açar"); return; }
    if (baskasininKutusu(k) && !yonetici) return;
    void kutuAc(k).then((ok) => { if (ok && ileti) void kimlikleAc(ileti); });
  };

  /** 53: kutu ayarı değişince — yeni bilet (köprünün bilet önbelleği atlanır) ve durum: imza, görünen ad, şablon hemen */
  const ayarlariTazele = async () => {
    const k = kutuRef.current;
    if (!k || saltOkunur) return;
    try {
      const b = await biletAl(k.adres);
      biletler.current.set(k.adres, b);
      const d = kopruDurumuOku(await cagir("durum"));
      if (!kapandi.current && kutuRef.current?.adres === k.adres) setDurum(d);
    } catch { /* bir sonraki açılışta */ }
  };

  return {
    kutu, durum, kutuHata, klasorler, klasor, liste, sayfalama, ara, aranan, yukleniyor, listeHata, secili, okunan, gorsel, kota,
    yazma, yerel, yanitMetni, mesgul, saltOkunur, imza, kendiAdres, bildirim, bildirimKapat, bildirimDurdur,
    /** satırın kalıcı anahtarı: gönderilirken geçici satırın yerini alan gerçek posta aynı anahtarla */
    anahtar: (m: IletiOzeti) => anahtarlar.current.get(m.id) ?? m.id,
    geciciGitti: (id: string) => geciciGiden_.current.has(id),
    rolu, kRol,
    kutuAc, kutuSec, ayarlariTazele, klasorSec, araDegis, dahaYukle, iletiAc, secimKaldir: () => { setSecili(null); setYanitMetni(""); },
    /* 61: toplu işlem ve ilerlemesi (klasördeki tümünde) */
    toplu, topluIsle,
    gorselAc: (id: string) => {
      setGorsel((g) => ({ ...g, [id]: { tur: "yukleniyor" } }));
      void cagir("gorseller", { id }).then((r) => {
        const o = (r && typeof r === "object" ? r : {}) as { gorseller?: unknown; istenen?: unknown };
        const harita: Record<string, string> = {};
        if (o.gorseller && typeof o.gorseller === "object") {
          for (const [k, v] of Object.entries(o.gorseller as Record<string, unknown>)) if (typeof v === "string") harita[k] = v;
        }
        const istenen = typeof o.istenen === "number" ? o.istenen : Object.keys(harita).length;
        setGorsel((g) => ({ ...g, [id]: { tur: "hazir", harita, eksik: Math.max(0, istenen - Object.keys(harita).length) } }));
      }, (e: unknown) => setGorsel((g) => ({ ...g, [id]: { tur: "hata", metin: hata(e) } })));
    },
    yildiz, okunmadiYap, tasi, kaliciSil, bosalt, ekIndir,
    yeniPosta, yanitla, ilet, taslakAc, yerelTaslakAc, yerelSil, gonder, taslakKaydet, yazmaDegis, yazmaKapat, vazgec,
    setYanitMetni, yanitGonder,
    klasorAdiHatasi, klasorOlustur, klasorAdlandir, klasorSil,
    yenile: () => { void klasorleriYukle(true); if (klasor) void listeYukle(klasor, { q: aranan }); },
  };
}

export type WebPosta = ReturnType<typeof useWebPosta>;
