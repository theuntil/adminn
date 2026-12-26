/**
 * Yorum sayfası yardımcıları sınavı (30k · YAMA 298): geçmiş satırlarının
 * Türkçe cümleleri her olay türü için doğru ve bilinmeyen olay düşmüyor.
 */
import { olayMetni, YORUM_DURUM } from "./yorum-detay";

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}
const o = (olay: string, eski: string | null = null, yeni: string | null = null, aciklama: string | null = null) =>
  olayMetni({ olay, eski, yeni, aciklama });

check("yazıldı: yayında", o("yazildi", null, "approved") === "Yorum yazıldı ve yayımlandı");
check("yazıldı: incelemede", o("yazildi", null, "pending") === "Yorum yazıldı, incelemeye düştü");
check("durum: red sebebiyle", o("durum", "pending", "rejected", "Hakaret") === "Yorum reddedildi — Hakaret", o("durum", "pending", "rejected", "Hakaret"));
check("durum: onay", o("durum", "pending", "approved") === "Yorum onaylandı");
check("durum: spam", o("durum", "approved", "spam") === "Yorum spam olarak işaretlendi");
check("silindi / geri", o("silindi") === "Yorum silindi" && o("geri_alindi") === "Silinen yorum geri alındı");
check("sabit", o("sabitlendi") === "Haberin en üstüne sabitlendi"
  && o("sabit_kalkti", null, null, "yerine başka yorum sabitlendi") === "Sabit kaldırıldı (yerine başka yorum sabitlendi)");
check("not", o("not", null, null, "not yazıldı") === "İç not yazıldı" && o("not", null, null, "not silindi") === "İç not silindi");
check("bilinmeyen olay düşmüyor", o("yeni_bir_olay") === "yeni_bir_olay");
check("durum etiketleri", YORUM_DURUM.spam!.ton === "danger" && YORUM_DURUM.pending!.ad === "Onay bekliyor");

console.log(`\n${pass} ok, ${fail} fail`);
if (fail > 0) process.exit(1);
