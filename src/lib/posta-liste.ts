/**
 * 30y — Mail listesi: satır eylemleri (sil, arşivle), kaydırma kararı, alıcı etiketleri ve öneriler, gönderilirken
 * listede görünen geçici satır. Saf işlevler (sınanır: test-posta-liste.ts). Ekran: components/admin/posta/PostaListesi.tsx.
 */
import type { IletiOzeti, KlasorRolu } from "./posta-kutu";

/* ── satır eylemleri ── */

export type SatirEylemTuru = "cop" | "kalici" | "arsiv" | "gelen";
export interface SatirEylemi { tur: SatirEylemTuru; etiket: string; renk: string; zemin: string; simge: string }

const SIMGE = {
  cop: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  arsiv: "M4 5h16v4H4zM6 9v10h12V9M10 13h4",
  gelen: "M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5",
};
const EYLEM: Record<SatirEylemTuru, SatirEylemi> = {
  cop: { tur: "cop", etiket: "Sil", renk: "#fff", zemin: "#D03238", simge: SIMGE.cop },
  kalici: { tur: "kalici", etiket: "Kalıcı sil", renk: "#fff", zemin: "#A11F26", simge: SIMGE.cop },
  /* 61: panel rengiyle (vurgu zemini ve üstündeki yazı) */
  arsiv: { tur: "arsiv", etiket: "Arşivle", renk: "var(--kb-vurgu-metin, #163300)", zemin: "var(--kb-vurgu, #9FE870)", simge: SIMGE.arsiv },
  gelen: { tur: "gelen", etiket: "Gelen kutusu", renk: "var(--kb-vurgu-metin, #163300)", zemin: "var(--kb-vurgu, #9FE870)", simge: SIMGE.gelen },
};

/**
 * Satırın iki eylemi: sola kaydırma (ve çöp düğmesi) = sil, sağa kaydırma = arşivle.
 *   Çöp ve Spam'de silme kalıcıdır (onay ister); Arşiv'de sağa kaydırma Gelen kutusuna alır; taslak arşivlenmez.
 *   Salt okunur görüntülemede (başkasının kutusu) eylem yok.
 */
export function satirEylemleri(rol: KlasorRolu | null, o: { saltOkunur: boolean; yerelTaslak?: boolean }): { sol: SatirEylemi | null; sag: SatirEylemi | null } {
  if (o.saltOkunur) return { sol: null, sag: null };
  if (o.yerelTaslak) return { sol: EYLEM.cop, sag: null };
  const sol = rol === "trash" || rol === "junk" ? EYLEM.kalici : EYLEM.cop;
  const sag = rol === "drafts" ? null : rol === "archive" ? EYLEM.gelen : EYLEM.arsiv;
  return { sol, sag };
}

/* ── 61: toplu işlem ── */

/** Toplu işlem eylemleri (köprü "toplu" ile aynı adlar) */
export type TopluEylemTuru = "okundu" | "okunmadi" | "arsiv" | "cop" | "gelen" | "kalici";

/**
 * Seçime göre sunulan toplu eylemler (sırasıyla): okuma durumu (seçilende okunmamış varsa "okundu", okunmuş varsa
 * "okunmadı"; klasördeki tümünde ikisi), sonra klasöre göre taşıma. Çöp/Spam: geri al + kalıcı sil · Arşiv: gelen + sil ·
 * Taslaklar: yalnız sil · sanal görünüm (Yıldızlı, arama: postalar farklı klasörlerde): arşivle + sil (kalıcı silme yok).
 */
export function topluEylemleri(rol: KlasorRolu | null, o: { sanal: boolean; hepsi: boolean; okunmamisVar: boolean; okunmusVar: boolean }): TopluEylemTuru[] {
  if (!o.sanal && rol === "drafts") return ["cop"];
  const okuma: TopluEylemTuru[] = o.hepsi && !o.sanal ? ["okundu", "okunmadi"] : [...(o.okunmamisVar ? ["okundu" as const] : []), ...(o.okunmusVar ? ["okunmadi" as const] : [])];
  if (o.sanal) return [...okuma, "arsiv", "cop"];
  if (rol === "trash" || rol === "junk") return [...okuma, "gelen", "kalici"];
  if (rol === "archive") return [...okuma, "gelen", "cop"];
  return [...okuma, "arsiv", "cop"];
}

/**
 * Seçimi değiştir: tek posta (aç/kapa) ya da Shift ile aralık (son seçilenden buna kadar; hedef durum tıklananın yeni
 * durumu). sira: listedeki sıra. Döner: yeni seçim kümesi.
 */
export function secimDegistir(secili: ReadonlySet<string>, sira: readonly string[], id: string, son: string | null, aralik: boolean): Set<string> {
  const y = new Set(secili);
  const yeniDurum = !secili.has(id);
  const a = aralik && son !== null && son !== id ? sira.indexOf(son) : -1, z = sira.indexOf(id);
  if (a >= 0 && z >= 0) {
    for (const k of sira.slice(Math.min(a, z), Math.max(a, z) + 1)) { if (yeniDurum) y.add(k); else y.delete(k); }
    return y;
  }
  if (yeniDurum) y.add(id); else y.delete(id);
  return y;
}

/* ── kaydırma ── */

/** Eşik: satır genişliğinin %38'i; ya da hızlı fırlatma (≥ 0,65 px/ms ve en az 56 px) */
export const KAYDIRMA_ESIK = 0.38;

/** Bırakınca: -1 sola (sil), 1 sağa (arşivle), 0 geri yerine */
export function kaydirmaKarari(dx: number, genislik: number, hiz = 0, var_: { sol: boolean; sag: boolean } = { sol: true, sag: true }): -1 | 0 | 1 {
  const g = Math.max(1, genislik);
  const yon = dx < 0 ? -1 : dx > 0 ? 1 : 0;
  if (!yon || (yon < 0 && !var_.sol) || (yon > 0 && !var_.sag)) return 0;
  const esik = Math.abs(dx) >= g * KAYDIRMA_ESIK;
  const firlat = Math.abs(dx) >= 56 && Math.abs(hiz) >= 0.65 && Math.sign(hiz) === yon;
  return esik || firlat ? yon : 0;
}

/** Parmağın yolu → satırın kayması: eylemi olmayan yönde dirençli (en çok 48 px), eşikten sonra yumuşar */
export function kaydirmaKonumu(dx: number, genislik: number, var_: { sol: boolean; sag: boolean }): number {
  const yon = dx < 0 ? -1 : 1;
  const acik = yon < 0 ? var_.sol : var_.sag;
  const m = Math.abs(dx);
  if (!acik) return yon * Math.min(48, m * 0.22);
  const tavan = Math.max(1, genislik) * 0.72;
  return yon * (m <= tavan ? m : tavan + (m - tavan) * 0.3);
}

/* ── alıcı etiketleri ── */

const EPOSTA = /^[^@\s<>(),;:"]+@[^@\s<>(),;:"]+\.[^@\s<>(),;:"]{2,}$/;

export interface AliciEtiketi { ham: string; adres: string; ad: string | null; gecerli: boolean }

/** Tek parça: "Ayşe Kaya <ayse@x.com>" ya da "ayse@x.com" */
export function aliciEtiketi(ham: string): AliciEtiketi {
  const p = ham.trim();
  const m = /^\s*"?([^"<]*?)"?\s*<([^<>]+)>\s*$/.exec(p);
  const adres = (m ? m[2]! : p).trim().toLowerCase();
  const ad = m && m[1]!.trim() ? m[1]!.trim() : null;
  return { ham: p, adres, ad, gecerli: adres.length <= 320 && EPOSTA.test(adres) };
}

/**
 * Alan metni → etiketler ve yazılmakta olan parça. Ayırıcı: virgül, noktalı virgül, satır sonu.
 * Son ayırıcıdan sonraki parça yazılmaktadır (etiket olmamış); metin ayırıcıyla bitiyorsa yazılan boştur.
 */
export function aliciParcala(metin: string): { etiketler: AliciEtiketi[]; yazilan: string } {
  const parcalar = metin.split(/[,;\n]/);
  const yazilan = parcalar.pop() ?? "";
  return { etiketler: parcalar.map((x) => x.trim()).filter(Boolean).map(aliciEtiketi), yazilan: yazilan.replace(/^\s+/, "") };
}

/** Etiketler + yazılan → alan metni (aynı adres bir kez) */
export function aliciBirlestir(etiketler: readonly AliciEtiketi[], yazilan = ""): string {
  const gorulen = new Set<string>();
  const tekil = etiketler.filter((e) => {
    const k = e.gecerli ? e.adres : `#${e.ham}`;
    if (gorulen.has(k)) return false;
    gorulen.add(k);
    return true;
  });
  /* adda ayırıcı ya da köşeli ayraç kalmasın (alan yeniden ayrıştırılınca bölünmesin) */
  const adi = (x: string) => x.replace(/[,;<>"\n]+/g, " ").replace(/\s+/g, " ").trim();
  const bas = tekil.map((e) => (e.ad && e.gecerli && adi(e.ad) ? `${adi(e.ad)} <${e.adres}>` : e.gecerli ? e.adres : e.ham)).join(", ");
  return bas ? `${bas}, ${yazilan}` : yazilan;
}

/** Yapıştırılan ya da yazılan metni etiketlere çevir (yazılanı da ekler) */
export function aliciEkle(metin: string, ek: string): string {
  const a = aliciParcala(metin);
  /* "a@x.com b@y.com" gibi boşlukla ayrılmış birden çok adres de bölünür; "Ad Soyad <adres>" bölünmez */
  const yeni = `${a.yazilan}${ek}`.split(/[,;\n]/).flatMap((p) => {
    const t = p.trim();
    if (!t) return [];
    return !t.includes("<") && (t.match(/@/g) ?? []).length > 1 ? t.split(/\s+/).filter(Boolean) : [t];
  }).map(aliciEtiketi);
  return aliciBirlestir([...a.etiketler, ...yeni]);
}

export interface Kisi { ad: string | null; adres: string }

/** Öneriler: ad ya da adreste geçen (başında eşleşen önce), seçilmişler hariç, en çok n */
export function aliciOnerileri(rehber: readonly Kisi[], q: string, secilmis: readonly string[], n = 6): Kisi[] {
  const s = q.trim().toLocaleLowerCase("tr");
  if (s.length < 1) return [];
  const haric = new Set(secilmis.map((x) => x.toLowerCase()));
  const puan = (k: Kisi): number => {
    const a = k.adres.toLowerCase(), d = (k.ad ?? "").toLocaleLowerCase("tr");
    if (a.startsWith(s) || d.startsWith(s) || d.split(/\s+/).some((w) => w.startsWith(s))) return 2;
    return a.includes(s) || d.includes(s) ? 1 : 0;
  };
  const tekil = new Map<string, Kisi>();
  for (const k of rehber) {
    const a = k.adres.trim().toLowerCase();
    if (!a || haric.has(a) || !EPOSTA.test(a)) continue;
    const var_ = tekil.get(a);
    if (!var_ || (!var_.ad && k.ad)) tekil.set(a, { ad: k.ad?.trim() || null, adres: a });
  }
  return [...tekil.values()].map((k) => ({ k, p: puan(k) })).filter((x) => x.p > 0)
    .sort((x, y) => y.p - x.p || x.k.adres.localeCompare(y.k.adres)).slice(0, n).map((x) => x.k);
}

/* ── gönderilirken listede görünen satır ── */

/* ── arka plan tazelemesi ── */

/**
 * İlk sayfa arka planda yeniden okununca (yeni posta, gönderilen) daha önce yüklenmiş eski sayfalar atılmaz (30y):
 * ilk sayfada olmayan ve ilk sayfanın sınırından (son postasının tarihi) eski postalar korunur. Sınır yoksa (liste ilk
 * sayfadan ibaret) yalnız ilk sayfa kalır. Geçici satırlar burada sayılmaz (çağıran başa ekler).
 */
export function sessizBirlestir<T extends { id: string; tarih: string | null }>(onceki: readonly T[], ilk: readonly T[], sinir: string | null): T[] {
  const s = sinir ? Date.parse(sinir) : NaN;
  if (!Number.isFinite(s)) return [...ilk];
  const ids = new Set(ilk.map((m) => m.id));
  return [...ilk, ...onceki.filter((m) => {
    if (ids.has(m.id) || m.id.startsWith(GECICI_ON_EK)) return false;
    const t = m.tarih ? Date.parse(m.tarih) : NaN;
    return Number.isFinite(t) && t <= s;
  })];
}

export const GECICI_ON_EK = "gecici:";
export const geciciMi = (id: string): boolean => id.startsWith(GECICI_ON_EK);

/** Gönderilenler açıkken: posta gönderilene dek listenin başında duran satır */
export function geciciGiden(p: { kime: string; cc: string; konu: string; metin: string }, kendi: string, klasor: string, n: number, simdi = new Date()): IletiOzeti {
  const kisi = (ham: string) => aliciParcala(`${ham},`).etiketler.filter((e) => e.gecerli).map((e) => ({ ad: e.ad, adres: e.adres }));
  return {
    id: `${GECICI_ON_EK}${n}`, klasorler: klasor ? [klasor] : [], konu: p.konu.trim(), kimden: { ad: null, adres: kendi },
    kime: kisi(p.kime), cc: kisi(p.cc), tarih: simdi.toISOString(), onizleme: p.metin.replace(/\s+/g, " ").trim().slice(0, 120),
    boyut: 0, okunmadi: false, yildizli: false, yanitlandi: false, ekli: false,
  };
}

/**
 * Tazelenen Gönderilenler'de geçici satırın gerçek karşılığı: aynı konu ve alıcı, tarihi gönderimden sonra (2 dk içinde).
 * Bulunursa gerçek satır geçicinin anahtarıyla çizilir (liste iki kez kıpırdamaz).
 */
export function geciciEsi(g: IletiOzeti, liste: readonly IletiOzeti[]): IletiOzeti | null {
  const t = Date.parse(g.tarih ?? "");
  const alicilar = g.kime.map((k) => k.adres).sort().join(",");
  return liste.find((m) => !geciciMi(m.id) && m.konu.trim() === g.konu.trim()
    && m.kime.map((k) => k.adres.toLowerCase()).sort().join(",") === alicilar
    && Math.abs(Date.parse(m.tarih ?? "") - t) <= 120_000) ?? null;
}
