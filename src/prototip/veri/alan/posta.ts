/**
 * MAIL (YAMA 306 · 317i) — personel posta hesapları ve web postası; tek kaynak kendi posta sunucumuz (Stalwart).
 *
 *   • Yükleyici "posta" (Mail sayfası): posta_kutularim() herkes için; yönetici için ayrıca admin_posta_durum
 *     (hesaplar, ortak kutular, listeler, kasa ve parola şifreleme bağlamı, eski kayıtlar).
 *   • Ekran: components/admin/posta/MailSayfasi (prototipin tasarımı; ekran verisi tipli). Web postası köprüsü ve
 *     komut kuyruğu: lib/posta-istemci.
 *   • Burada yalnız kabuğun okunmamış rozeti ve eski (bu tarayıcıdaki) taslakların okunması kaldı.
 */
import { biletAl, kopru } from "@/lib/posta-istemci";
import { rpc, type Baglam, izin } from "../canli";
import { sayfaEkle, yukleyiciEkle } from "../kayit";

/* ── yükleyici ─────────────────────────────────────────────── */
yukleyiciEkle("posta", {
  taze: 20_000,
  async oku(b) {
    const yonetici = izin(b.ben, "posta.yonet");  /* yama 315: bütün kutular; kendi kutusu herkese */
    const [kutularim, durum] = await Promise.all([
      rpc<unknown>(b.sb, "posta_kutularim").catch(() => null),
      yonetici ? rpc<unknown>(b.sb, "admin_posta_durum").catch(() => null) : Promise.resolve(null),
    ]);
    return { ata: { postaKutularim: kutularim ?? { izin: false, kutular: [] }, postaDurum: durum } };
  },
});
sayfaEkle(["mail"], ["posta"]);

/* ── kabuk rozeti: kendi kutusunun gelen kutusundaki okunmamış ──
   Eski admin_okunmamis_posta, yeni panelde gösterilmeyen eski IMAP gelen kutusunu
   (mail_messages) sayıyordu; rozet artık kişinin kendi kutusunu köprüden sorar.
   En çok 2 dakikada bir; bilet bellekte yeniden kullanılır; hata rozeti bozmaz. */
let rozet: { adres: string; bilet: Awaited<ReturnType<typeof biletAl>> | null; sayi: number; t: number; erisim: boolean } | null = null;
/**
 * 64: kişinin kullanabildiği bir posta kutusu var mı (kendi, bağlı olduğu ya da üyesi olduğu). Reklam hesabının
 * menüsünde Mail yalnız buna göre görünür: davette kurumsal e-posta açan reklam hesabı kutusunu göremiyordu.
 */
export function postaErisimiVar(): boolean {
  return !!rozet?.erisim;
}
export async function okunmamisRozeti(b: Pick<Baglam, "sb">): Promise<number> {
  if (rozet && Date.now() - rozet.t < 120_000) return rozet.sayi;
  const onceki = rozet;
  /* erişim kutu listesinden; sayı köprüden (köprü yanıt vermese de Mail menüde kalır) */
  let erisim = onceki?.erisim ?? false;
  try {
    const k = await rpc<{ kutular?: Array<{ adres?: string; iliski?: string; webmail?: boolean; dondurma?: string | null; yetki?: string | null; uye?: boolean }> } | null>(b.sb, "posta_kutularim");
    const liste = k?.kutular ?? [];
    erisim = liste.some((x) => x.webmail !== false && !x.dondurma && (x.iliski === "kendi" || x.iliski === "paylasilan" || x.uye === true));
    const kendi = liste.find((x) => x.iliski === "kendi" && x.webmail !== false && !x.dondurma && typeof x.adres === "string");
    if (!kendi?.adres) { rozet = { adres: "", bilet: null, sayi: 0, t: Date.now(), erisim }; return 0; }
    let bilet = onceki && onceki.adres === kendi.adres ? onceki.bilet : null;
    if (!bilet || !(Date.parse(bilet.bitis) - Date.now() > 60_000)) bilet = await biletAl(kendi.adres);
    const r = (await kopru("klasorler", bilet.bilet, {})) as { klasorler?: Array<{ rol?: string; okunmamis?: number }> };
    const g = (r?.klasorler ?? []).find((x) => x.rol === "inbox");
    rozet = { adres: kendi.adres, bilet, sayi: g ? Math.max(0, Number(g.okunmamis ?? 0)) : 0, t: Date.now(), erisim };
  } catch {
    rozet = { adres: onceki?.adres ?? "", bilet: null, sayi: onceki?.sayi ?? 0, t: Date.now(), erisim };
  }
  return rozet.sayi;
}
/** Mail sayfası kendi kutusunun sayısını güncelleyince rozet önbelleği de güncellenir (geri sıçrama olmasın) */
export function rozetGuncelle(sayi: number): void {
  if (rozet) rozet = { ...rozet, sayi: Math.max(0, sayi), t: Date.now() };
}

/* ── bu cihazdaki taslaklar ───────────────────────────────── */
/*
 * yama 317i: taslaklar artık posta sunucusunda (Taslaklar klasörü; telefon ve Outlook'la aynı). Eski sürümün bu
 * tarayıcıda (kişi + kutu anahtarıyla) tuttuğu taslaklar kaybolmasın diye okunur; açılıp kaydedilince ya da
 * gönderilince buradan silinir.
 */
export interface YerelTaslak { id: string; to: string; cc: string; subject: string; body: string; t: number }
const taslakAnahtari = (kisi: string, kutu: string) => `kb_posta_taslak:${kisi}:${kutu}`;

export function taslaklariOku(kisi: string, kutu: string): YerelTaslak[] {
  try {
    const v = JSON.parse(localStorage.getItem(taslakAnahtari(kisi, kutu)) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => x && typeof x.id === "string").slice(0, 50) : [];
  } catch { return []; }
}

export function taslaklariYaz(kisi: string, kutu: string, l: YerelTaslak[]): void {
  try {
    if (l.length) localStorage.setItem(taslakAnahtari(kisi, kutu), JSON.stringify(l.slice(0, 50)));
    else localStorage.removeItem(taslakAnahtari(kisi, kutu));
  } catch { /* depolama kapalı: taslak bu oturumda kalır */ }
}
