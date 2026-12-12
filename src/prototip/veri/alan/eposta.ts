/**
 * AYARLAR › E-POSTA (gerçek · yama 317i · 317l): TEK SAĞLAYICI — kendi posta sunucumuz (Stalwart).
 *
 *   • Bağlantı, sistem postası göndereni ve DNS tipli bileşenlerde (components/admin/posta/EpostaAyarlari);
 *     buradaki "posta" admin_posta_durum, "stalwart" sağlayıcı satırı (sır ipucu ve ayar), "kasa" parola
 *     ve anahtar şifrelemesi için kasanın açık anahtarı (sır panelde düz metin olarak durmaz).
 *   • Gönderen adları, günlük tavan, toplu gönderim boyu, günlük rapor, liste sağlığı kuralları: mail_settings
 *     (admin_mail_update). Şablonlar: mail_templates (admin_mail_template_get/save).
 */
import { rpc, izin } from "../canli";
import { sayfaEkle, yukleyiciEkle } from "../kayit";

yukleyiciEkle("epostaAyar", {
  taze: 20_000,
  async oku(b) {
    if (!izin(b.ben, "posta.yonet")) return { ata: {} };  /* yama 315 */
    const [cfg, posta, ist, sag, sablon] = await Promise.all([
      b.sb.from("admin_mail_config").select("*").maybeSingle().then((r) => r.data ?? null, () => null),
      rpc<any>(b.sb, "admin_posta_durum").catch(() => null),
      rpc<any>(b.sb, "admin_mail_istatistik", { p_gun: 30 }).catch(() => null),
      rpc<any>(b.sb, "admin_saglayici_liste").catch(() => null),
      b.sb.from("admin_mail_templates").select("anahtar,label,aciklama,degiskenler,kapatilir,sort_order,locale,konu,govde,buton,is_active")
        .eq("locale", "tr").order("sort_order").then((r) => r.data ?? [], () => []),
    ]);
    const stalwart = ((sag?.saglayicilar ?? []) as any[]).find((x) => x.id === "stalwart") ?? null;
    return { ata: { eposta: { cfg, posta, ist, stalwart, kasa: sag?.kasa ?? null, sablonlar: sablon, yuklendi: true } } };
  },
});
/* 30u: Mail sayfası da (sunucu bağlı değilken bağlantı kartı orada) */
sayfaEkle(["settings", "mail"], ["epostaAyar"]);

/** Ayar yaz (yalnız değişen alanlar); dönen satır yeni ayardır */
export async function epostaAyarYaz(sb: any, yama: Record<string, unknown>): Promise<any> {
  return rpc<any>(sb, "admin_mail_update", { p: yama });
}
