/**
 * GELEN KUTUSU TARAMASI (YAMA 341 · 61) — okunmamış sayısı ve yeni iletiler.
 *
 * Her hesap için tek istekte (JMAP): Mailbox/get (gelen kutusunun okunmamış ve toplam sayısı) ve önceki durumdan
 * bu yana Email/changes → oluşan iletilerin klasör ve anahtar sözcükleri. Yeni sayılan ileti: GELEN kutusunda,
 * okunmamış ve taslak değil (gönderilenler, taslaklar, spam ve başka klasöre taşınanlar sayılmaz).
 * İlk taramada (durum yok) yalnız güncel durum alınır: eski iletiler için bildirim gitmez.
 *
 * ┌─ İÇERİK YOK 🔒 ──────────────────────────────────────────────┐
 * │ Gönderen, konu ve metin istenmez; veritabanına yalnız ileti    │
 * │ kimliği, okunmamış/toplam sayısı ve JMAP durumu gider.         │
 * └──────────────────────────────────────────────────────────────┘
 * Bir hesabın hatası (silinmiş hesap, durumu hesaplanamayan değişim) ötekilerini düşürmez; durumu eskiyen
 * hesabın durumu yenilenir, o turda bildirim çıkmaz.
 */
import { KULLAN_POSTA, type Cagri, type StalwartIstemcisi, type Yanit } from "./stalwart/jmap.js";

export interface TaramaKutusu { kutu_id: string; adres: string; durum: string | null }
export interface TaramaSonucu { kutu_id: string; durum: string | null; okunmamis: number; toplam: number; yeni: string[] }

type Nesne = Record<string, unknown>;
const KIMLIK = /^[A-Za-z0-9_-]{1,64}$/;
/** kutu başına bir turda en çok bu kadar yeni ileti bildirilir (en yeniler) */
export const ENCOK_YENI = 10;

const yanitBul = (y: Yanit[], kimlik: string): { hata: Nesne | null; veri: Nesne | null } => {
  const x = y.find((r) => r[2] === kimlik);
  if (!x) return { hata: { type: "yanitYok" }, veri: null };
  return x[0] === "error" ? { hata: x[1] ?? {}, veri: null } : { hata: null, veri: x[1] ?? {} };
};
const sayi = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const durumAl = (v: unknown): string | null => (typeof v === "string" && v.length > 0 && v.length <= 200 && !/[\u0000-\u001f]/.test(v) ? v : null);

/** Gelen kutusunun kimliği ve sayıları (Mailbox/get yanıtından) */
function gelen(veri: Nesne | null): { id: string; okunmamis: number; toplam: number } | null {
  const l = Array.isArray(veri?.list) ? (veri!.list as Nesne[]) : [];
  const k = l.find((m) => m.role === "inbox");
  if (!k || typeof k.id !== "string") return null;
  return { id: k.id, okunmamis: sayi(k.unreadEmails), toplam: sayi(k.totalEmails) };
}

/** Değişimde oluşan iletilerden yeni sayılanlar (eskiden yeniye; en çok ENCOK_YENI) */
export function yeniIletiler(liste: unknown, gelenId: string): string[] {
  const l = (Array.isArray(liste) ? liste : []) as Nesne[];
  return l
    .filter((e) => typeof e.id === "string" && KIMLIK.test(e.id)
      && !!(e.mailboxIds as Nesne | undefined)?.[gelenId]
      && !(e.keywords as Nesne | undefined)?.$seen && !(e.keywords as Nesne | undefined)?.$draft)
    .sort((a, b) => String(a.receivedAt ?? "").localeCompare(String(b.receivedAt ?? "")))
    .map((e) => e.id as string)
    .slice(-ENCOK_YENI);
}

/**
 * Hesapları tarar. enCokCagri: sunucunun tek istekte izin verdiği çağrı sayısı (oturumdan; çoğunlukla 16).
 * Hesap başına 3 çağrı (durum yoksa 2) → bir istekte en çok floor(enCokCagri / 3) hesap.
 */
export async function gelenKutulariniTara(c: StalwartIstemcisi, kutular: readonly TaramaKutusu[], enCokCagri: number,
  signal?: AbortSignal): Promise<TaramaSonucu[]> {
  const gecerli = kutular.filter((k) => KIMLIK.test(k.kutu_id));
  const parcaBoyu = Math.max(1, Math.floor(Math.max(3, enCokCagri) / 3));
  const out: TaramaSonucu[] = [];
  const yenile: Array<{ k: TaramaKutusu; okunmamis: number; toplam: number }> = [];

  for (let i = 0; i < gecerli.length; i += parcaBoyu) {
    const parca = gecerli.slice(i, i + parcaBoyu);
    const calls: Cagri[] = [];
    parca.forEach((k, j) => {
      const h = k.kutu_id;
      calls.push(["Mailbox/get", { accountId: h, ids: null, properties: ["role", "unreadEmails", "totalEmails"] }, `m${j}`]);
      if (k.durum) {
        calls.push(["Email/changes", { accountId: h, sinceState: k.durum, maxChanges: 500 }, `c${j}`]);
        calls.push(["Email/get", { accountId: h, "#ids": { resultOf: `c${j}`, name: "Email/changes", path: "/created" },
          properties: ["mailboxIds", "keywords", "receivedAt"] }, `g${j}`]);
      } else {
        calls.push(["Email/get", { accountId: h, ids: [], properties: ["id"] }, `s${j}`]);
      }
    });
    const y = await c.cagirTum(calls, KULLAN_POSTA, signal);
    parca.forEach((k, j) => {
      const m = yanitBul(y, `m${j}`);
      const g = gelen(m.veri);
      if (m.hata || !g) return;                       /* hesap yok ya da gelen kutusu yok: bu turda yazılmaz */
      if (!k.durum) {
        const s = yanitBul(y, `s${j}`);
        out.push({ kutu_id: k.kutu_id, durum: durumAl(s.veri?.state), okunmamis: g.okunmamis, toplam: g.toplam, yeni: [] });
        return;
      }
      const ch = yanitBul(y, `c${j}`);
      if (ch.hata) { yenile.push({ k, okunmamis: g.okunmamis, toplam: g.toplam }); return; }
      const ge = yanitBul(y, `g${j}`);
      const created = Array.isArray(ch.veri?.created) ? (ch.veri!.created as unknown[]) : [];
      out.push({
        kutu_id: k.kutu_id, durum: durumAl(ch.veri?.newState) ?? k.durum, okunmamis: g.okunmamis, toplam: g.toplam,
        yeni: created.length && !ge.hata ? yeniIletiler(ge.veri?.list, g.id) : [],
      });
    });
  }

  /* durumu hesaplanamayan (çok eski ya da sunucu sıfırladı): güncel durum alınır, bu turda bildirim yok */
  for (let i = 0; i < yenile.length; i += parcaBoyu * 3) {
    const parca = yenile.slice(i, i + parcaBoyu * 3);
    const y = await c.cagirTum(parca.map((x, j) => ["Email/get", { accountId: x.k.kutu_id, ids: [], properties: ["id"] }, `s${j}`] as Cagri),
      KULLAN_POSTA, signal);
    parca.forEach((x, j) => {
      const s = yanitBul(y, `s${j}`);
      out.push({ kutu_id: x.k.kutu_id, durum: durumAl(s.veri?.state), okunmamis: x.okunmamis, toplam: x.toplam, yeni: [] });
    });
  }
  return out;
}
