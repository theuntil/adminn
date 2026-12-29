"use client";
/**
 * Haber eylemleri (prototipte setDb('news', …) ile yapılanların gerçek karşılığı).
 * Önce ekran (iyimser), sonra sunucu; hata → bildirim + yeniden yükleme.
 * Kabuk (başlık düğmeleri) ve AdminNews/AdminInsights aynı işlevleri kullanır.
 */
import { hataMetni } from "../canli";

type Api = {
  rpc: (ad: string, arg?: Record<string, unknown>) => Promise<any>;
  setDb: (k: string, v: any) => Promise<any>;
  toast: (tone: string, title: string, desc?: string) => void;
  yenile: (r?: unknown) => Promise<void> | void;
};
type Haber = { id: string; title?: string; status?: string; showcase?: boolean };

const guncelle = (api: Api, id: string, p: Record<string, unknown>) =>
  api.setDb("news", (a: any[] = []) => a.map((x) => (x.id === id ? { ...x, ...p } : x)));

async function dene(api: Api, is: () => Promise<unknown>, basari: [string, string, string?], hata: string): Promise<boolean> {
  try {
    await is();
    api.toast(basari[0], basari[1], basari[2]);
    void api.yenile();
    return true;
  } catch (e) {
    api.toast("error", hata, hataMetni(e));
    void api.yenile();
    return false;
  }
}

/** Yayınla: onay bekleyen/reddedilen/arşiv → approve_article; taslak → admin_haber_kaydet */
export function haberYayinla(api: Api, n: Haber, zaman?: string | null) {
  guncelle(api, n.id, { status: zaman ? "Planlandı" : "Yayında", date: zaman ? "Planlı" : "Şimdi" });
  return dene(api, () => (n.status === "Taslak"
    ? api.rpc("admin_haber_kaydet", { p: { id: n.id, status: "published", ...(zaman ? { published_at: zaman } : {}) } })
    : api.rpc("approve_article", { p_article_id: n.id, p_publish_at: zaman ?? null })),
  ["success", zaman ? "Haber planlandı" : "Haber yayınlandı", n.title], "Yayınlanamadı");
}

/** Yayından kaldır: taslağa döner (site göstermez) */
export function haberKaldir(api: Api, n: Haber) {
  guncelle(api, n.id, { status: "Taslak" });
  return dene(api, () => api.rpc("admin_haber_kaydet", { p: { id: n.id, status: "draft" } }),
    ["info", "Haber yayından kaldırıldı", n.title], "Yayından kaldırılamadı");
}

/** Reddet: yazara not (zorunlu) */
export function haberReddet(api: Api, n: Haber, not: string) {
  guncelle(api, n.id, { status: "Reddedildi", rejectNote: not });
  return dene(api, () => api.rpc("reject_article", { p_article_id: n.id, p_note: not }),
    ["info", "Haber geri gönderildi", n.title], "Reddedilemedi");
}

/** Vitrin: sona ekle / çıkar (en çok 15 — sunucu denetler) */
export function haberVitrin(api: Api, n: Haber, ac: boolean) {
  guncelle(api, n.id, { showcase: ac });
  return dene(api, async () => {
    let sira: number | null = null;
    if (ac) {
      const liste = (await api.rpc("admin_sabit_liste")) as Array<{ sira?: number }> | null;
      sira = 1 + Math.max(0, ...(liste ?? []).map((x) => Number(x.sira ?? 0)));
    }
    return api.rpc("admin_sabit_ayarla", { p_id: n.id, p_sira: sira, p_bitis: null });
  }, ["success", ac ? "Vitrine alındı" : "Vitrinden çıkarıldı", n.title], "Vitrin güncellenemedi");
}

/** Sil (yönetici): yorumlarıyla birlikte; geri dönüşüm kutusuna gider */
export function haberSil(api: Api, n: Haber) {
  api.setDb("news", (a: any[] = []) => a.filter((x) => x.id !== n.id));
  api.setDb("haberSorgu", (q: any) => (q ? { ...q, ids: (q.ids ?? []).filter((x: string) => x !== n.id), toplam: Math.max(0, (q.toplam ?? 1) - 1) } : q));
  return dene(api, () => api.rpc("admin_haber_sil", { p_id: n.id }), ["success", "Haber silindi", n.title], "Silinemedi");
}
