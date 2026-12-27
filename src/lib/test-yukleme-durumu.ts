/**
 * Yükleme durumu (66): sürmekte olan yüklemeler, yüzde, bekleyiş ve kaydetme düğmesi adları.
 *   npx tsx src/lib/test-yukleme-durumu.ts
 */
import {
  durumHesapla, kayitAdiMi, yuklemeBasla, yuklemeBit, yuklemeDinle, yuklemeDurumu, yuklemeIlerle, yuklemeIsi, yuklemelerBitsin,
  YERLESME_MS,
} from "./yukleme-durumu";

let gecti = 0;
let kaldi = 0;
function esit(ad: string, gelen: unknown, beklenen: unknown) {
  if (JSON.stringify(gelen) === JSON.stringify(beklenen)) { gecti++; console.log(`  ok   ${ad}`); }
  else { kaldi++; console.log(`  FAIL ${ad} — ${JSON.stringify(gelen)} ≠ ${JSON.stringify(beklenen)}`); }
}
const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function main() {
  esit("boş", durumHesapla([], 0), { sayi: 0, yuzde: null, ad: null, hata: 0 });
  esit("bayta göre ağırlıklı yüzde", durumHesapla([
    { id: 1, tur: "dosya", ad: "a.jpg", yuzde: 50, bayt: 300 }, { id: 2, tur: "dosya", ad: "b.jpg", yuzde: 100, bayt: 100 },
  ], 0), { sayi: 2, yuzde: 63, ad: null, hata: 0 });
  esit("iş + içindeki dosya tek yükleme sayılır, dosyanın adıyla", durumHesapla([
    { id: 1, tur: "is", ad: "kapak", yuzde: null, bayt: 0 }, { id: 2, tur: "dosya", ad: "kapak.jpg", yuzde: 40, bayt: 1000 },
  ], 0), { sayi: 1, yuzde: 40, ad: "kapak.jpg", hata: 0 });
  esit("yalnız iş (hazırlık/kayıt): yüzde yok", durumHesapla([{ id: 1, tur: "is", ad: "gorsel.png", yuzde: null, bayt: 0 }], 2),
    { sayi: 1, yuzde: null, ad: "gorsel.png", hata: 2 });

  let bildirim = 0;
  const birak = yuklemeDinle(() => { bildirim++; });
  const a = yuklemeBasla("kapak.jpg", 2000);
  esit("başladı", yuklemeDurumu(), { sayi: 1, yuzde: 0, ad: "kapak.jpg", hata: 0 });
  yuklemeIlerle(a, 49.6);
  yuklemeIlerle(a, 50.2);
  esit("ilerledi (aynı yüzde yeniden bildirilmez)", [yuklemeDurumu().yuzde, bildirim], [50, 2]);
  let cozuldu: { hata: boolean } | null = null;
  void yuklemelerBitsin().then((r) => { cozuldu = r; });
  yuklemeBit(a, true);
  await bekle(5);
  esit("bitti ama yerleşme payı dolmadı: bekleyiş sürüyor", cozuldu, null);
  await bekle(YERLESME_MS + 30);
  esit("yerleşme payından sonra çözüldü (hatasız)", cozuldu, { hata: false });
  esit("boşken bekleyiş hemen çözülür", await yuklemelerBitsin(), { hata: false });

  /* beklerken başarısız olan yükleme → hata */
  const b = yuklemeBasla("logo.png", 500);
  const p = yuklemelerBitsin();
  yuklemeBit(b, false);
  esit("beklerken başarısız: hata", await p, { hata: true });
  esit("hata sayacı arttı", yuklemeDurumu().hata, 1);

  /* yerleşme payında yeni yükleme başlarsa bekleyiş sürer */
  const c = yuklemeBasla("bir.jpg", 100);
  let c2 = false;
  void yuklemelerBitsin().then(() => { c2 = true; });
  yuklemeBit(c, true);
  await bekle(20);
  const d = yuklemeBasla("iki.jpg", 100);
  await bekle(YERLESME_MS + 30);
  esit("araya giren yükleme bitene dek bekler", c2, false);
  yuklemeBit(d, true);
  await bekle(YERLESME_MS + 30);
  esit("o da bitince çözülür", c2, true);

  /* iş sarmalayıcı: başarı ve hata */
  const sonuc = await yuklemeIsi("kapak", async () => { await bekle(5); return 7; });
  esit("iş sonucu döner, durum boş", [sonuc, yuklemeDurumu().sayi], [7, 0]);
  let atti = "";
  try { await yuklemeIsi("kapak", async () => { throw new Error("olmadı"); }); } catch (e) { atti = (e as Error).message; }
  esit("işin hatası yukarı atılır, hata sayılır", [atti, yuklemeDurumu().hata], ["olmadı", 2]);
  birak();

  /* kaydetme/onay düğmeleri */
  esit("bekletilen adlar", ["Kaydet", "Kategoriyi ekle", "Yayınla", "Değişiklikleri kaydet", "Devam", "Ajans hesabını oluştur", "Gönder", "Taslağı kaydet"].map(kayitAdiMi),
    [true, true, true, true, true, true, true, true]);
  esit("bekletilmeyen adlar", ["Vazgeç", "İptal", "Kapat", "Sil", "Kaldır", "Geri", "Görseli değiştir", "Dosya seç", "", "Yükle"].map(kayitAdiMi),
    [false, false, false, false, false, false, false, false, false, false]);
  esit("dosya seçtiren düğmeler bekletilmez", ["Görsel ekle", "Fotoğraf ekle", "Kapak ekle", "Logo ekle", "Medya ekle"].map(kayitAdiMi), [false, false, false, false, false]);

  console.log(`\n  YÜKLEME DURUMU SINAVI: ${gecti}/${gecti + kaldi}`);
  if (kaldi) process.exit(1);
}

void main();
