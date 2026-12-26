/**
 * Servisler › Yapay zekâ (66): yanıtların okunması, kuyruk sırası ve işlemleri, önem bantları, kurallar, ayar taslağı.
 *   npx tsx src/lib/test-ai-yonetim.ts
 */
import {
  aiAyarlariOku, anlikSira, ayarHatalari, degisenAyarlar, eylemMetni, goreli, gorevIstatistigiOku, isIslemleri, isListesiOku, kisaSayi,
  kullanimOku, kullanimToplami, kuralHatasi, kuralListesiOku, onemBandi, para, sonSonuclarOku, sure, suzgecSayisi, tetikMetni,
} from "./ai-yonetim";
import { gorevListesiOku, haberGorevleriOku } from "./ai-gorev";

let gecti = 0;
let kaldi = 0;
function esit(ad: string, gelen: unknown, beklenen: unknown) {
  if (JSON.stringify(gelen) === JSON.stringify(beklenen)) { gecti++; console.log(`  ok   ${ad}`); }
  else { kaldi++; console.log(`  FAIL ${ad} — ${JSON.stringify(gelen)} ≠ ${JSON.stringify(beklenen)}`); }
}

/* kullanım */
const k = kullanimOku({
  gun: 2,
  gunluk: [{ gun: "2026-12-24", cagri: 10, hata: 1, maliyet: "0.5", tokens_in: 1000, tokens_out: 400 }, { gun: "2026-12-25", cagri: 4, hata: 0, maliyet: 0.25, tokens_in: 300, tokens_out: 100 }, { cagri: 9 }],
  saglayici: [{ saglayici: "openai", model: "gpt", cagri: 14, basarili: 13, hata: 1, maliyet: 0.75, ort_ms: 2100 }],
  kuyruk: { bekleyen: 3, calisan: 1, basarisiz: 2, beklemede: 0 }, son_24s: { biten: 5, hata: 1, atlanan: 0, ort_ms: null, maliyet: 0.25 },
});
esit("günlük: tarihsiz satır atlanır", k.gunluk.length, 2);
esit("toplam", kullanimToplami(k.gunluk), { cagri: 14, hata: 1, maliyet: 0.75, tokensIn: 1300, tokensOut: 500 });
esit("kuyruk ve süre", [k.kuyruk.calisan, k.son24.ortMs, k.modeller[0]!.ortMs], [1, null, 2100]);
esit("boş yanıt güvenli", kullanimOku(null).kuyruk, { bekleyen: 0, calisan: 0, basarisiz: 0, beklemede: 0 });

/* iş listesi ve "şu an" sırası */
const l = isListesiOku({ toplam: 4, sayfa: 1, boyut: 50, isler: [
  { id: 9, status: "pending", kind: "analiz", priority: 100, baslik: "C", gorevler: ["ozet", 3] },
  { id: 7, status: "pending", kind: "ceviri", locale: "en", priority: 40, baslik: "B" },
  { id: 8, status: "running", kind: "analiz", priority: 100, baslik: "A", attempts: 2, max_attempts: 3 },
  { id: 6, status: "tuhaf", kind: "analiz" }, { id: "x", status: "done" },
] });
esit("geçersiz iş atlanır", l.isler.map((i) => i.id), [9, 7, 8]);
esit("görev listesi yalnız metin", l.isler[0]!.gorevler, ["ozet"]);
esit("şu an: çalışan önce, sonra öncelik", anlikSira(l.isler).map((i) => i.id), [8, 7, 9]);
esit("işlemler", ["pending", "blocked", "failed", "skipped", "done", "running"].map((d) => isIslemleri(d as never)),
  [["beklet", "iptal"], ["devam", "iptal"], ["yeniden", "iptal"], ["yeniden"], ["calistir"], []]);
esit("süzgeç sayısı", [suzgecSayisi("simdi", k.kuyruk), suzgecSayisi("hatali", k.kuyruk), suzgecSayisi("biten", k.kuyruk)], [1, 2, null]);

/* son sonuçlar: 0–100 öncelikli, yoksa 0–10 puanın on katı */
const ss = sonSonuclarOku([{ article_id: "a", baslik: "X", onem_yuzde: 87, onem_puani: 9, cocuk_guvenli: false, ozet: "ö" }, { article_id: "b", onem_puani: 4 }, { baslik: "kimliksiz" }]);
esit("son sonuçlar", ss.map((x) => [x.haber, x.onem, x.cocuk, x.ozet]), [["a", 87, false, true], ["b", 40, null, false]]);
/* 67: editör puanı işareti */
esit("editör puanı", sonSonuclarOku([{ article_id: "e", onem_yuzde: 72, onem_elle: true }, { article_id: "f", onem_yuzde: 40, onem_elle: "evet" }]).map((x) => x.elle), [true, false]);

/* önem bantları */
esit("bantlar", [0, 29, 30, 59, 60, 79, 80, 89, 90, 100].map(onemBandi), ["yerel", "yerel", "il", "il", "ulusal", "ulusal", "gundem", "gundem", "olaganustu", "olaganustu"]);

/* kurallar */
const kl = kuralListesiOku({
  kurallar: [{ id: "r1", ad: "Önemli", aktif: true, tetik: "onem", esik: 90, eylem: "ceviri", diller: ["en", "ar"], gorevler: [], uygulanan: 3, son_uygulama: "2026-12-25T10:00:00Z" },
    { id: "r2", ad: "Çok okunan", aktif: false, tetik: "okunma", esik: 1500, eylem: "gorev", gorevler: ["ozet"] }, { id: "r3", tetik: "tuhaf", eylem: "ceviri" }],
  diller: [{ kod: "en", ad: "İngilizce" }, { kod: "ar", ad: "Arapça" }], gorevler: [{ id: "ozet", ad: "Özet", aktif: true }], acik: true, ai_acik: false,
});
esit("kurallar: geçersiz atlanır", kl.kurallar.map((r) => r.id), ["r1", "r2"]);
esit("kural metinleri", [tetikMetni(kl.kurallar[0]!), eylemMetni(kl.kurallar[0]!, kl.diller, kl.gorevler), tetikMetni(kl.kurallar[1]!), eylemMetni(kl.kurallar[1]!, kl.diller, kl.gorevler)],
  ["Önem 90 ve üstü", "Çevir: İngilizce, Arapça", "1.500 okunma", "Özet"]);
esit("yapay zekâ kapalı bilgisi", [kl.acik, kl.aiAcik], [true, false]);
esit("kural denetimi", [
  kuralHatasi({ tetik: "onem", esik: 101, eylem: "ceviri", diller: ["en"], gorevler: [] }),
  kuralHatasi({ tetik: "okunma", esik: 0, eylem: "ceviri", diller: ["en"], gorevler: [] }),
  kuralHatasi({ tetik: "onem", esik: "", eylem: "ceviri", diller: ["en"], gorevler: [] }),
  kuralHatasi({ tetik: "onem", esik: 90, eylem: "ceviri", diller: [], gorevler: [] }),
  kuralHatasi({ tetik: "onem", esik: 90, eylem: "gorev", diller: ["en"], gorevler: [] }),
  kuralHatasi({ tetik: "onem", esik: 0, eylem: "ceviri", diller: ["en"], gorevler: [] }),
], ["Önem eşiği 0–100 olmalı", "Okunma eşiği en az 1 olmalı", "Eşik bir tam sayı olmalı", "En az bir dil seç", "En az bir görev seç", null]);

/* görev istatistiği */
const gi = gorevIstatistigiOku({ gun: 30, gorevler: [{ gorev: "ozet", ad: "Özet", toplam: 5, tamam: 4, hata: 1, elle: 1, kural: 2 }],
  onem: { a0_29: 10, a30_59: 5, a60_79: 2, a80_89: 1, a90_100: 0, ortalama: 27 }, cocuk: { uygun: 8, uygun_degil: 2, bekleyen: 1 }, kurallar: [{ id: "r1", ad: "Önemli", uygulama: 3, is: 6 }] });
esit("önem dağılımı", [gi.onem.toplam, gi.onem.ortalama, gi.onem.bantlar.map((b) => b.sayi)], [18, 27, [10, 5, 2, 1, 0]]);
esit("görev ve çocuk", [gi.gorevler[0]!.kural, gi.cocuk.uygunDegil, gi.kurallar[0]!.is], [2, 2, 6]);

/* ayarlar: okuma, değişenler, denetim */
const a = aiAyarlariOku({ ceviri_enabled: false, cocuk_konular: ["Ağır siyaset", 4], gunluk_butce_usd: "3.5", analiz_hata: "tuhaf", baslik_dilleri: ["en"] });
esit("ayar okuma", [a.ceviri_enabled, a.cocuk_konular, a.gunluk_butce_usd, a.analiz_hata, a.concurrency], [false, ["Ağır siyaset"], 3.5, "basarisiz", 3]);
esit("değişenler: aynı değer ve aynı dizi yok sayılır", degisenAyarlar(a, { ceviri_enabled: false, baslik_dilleri: ["en"], concurrency: 5, cocuk_konular: ["Ağır siyaset", "İsrail"] }),
  { cocuk_konular: ["Ağır siyaset", "İsrail"], concurrency: 5 });
esit("denetim", ayarHatalari({ concurrency: 25, temperature: 0.7, max_attempts: 2.5, gunluk_butce_usd: Number.NaN, cocuk_kelimeler: ["x"] }),
  { gunluk_butce_usd: "Bir sayı gir", concurrency: "1–20 arası", max_attempts: "Tam sayı gir", cocuk_kelimeler: "Her öğe 2–120 karakter" });

/* biçimler */
esit("para", [para(0), para(0.004), para(12.5)], ["$0,00", "$0,0040", "$12,50"]);
esit("süre", [sure(850), sure(4200), sure(125000), sure(null)], ["850 ms", "4,2 sn", "2 dk 5 sn", "—"]);
esit("kısa sayı", [kisaSayi(999), kisaSayi(12500), kisaSayi(3_400_000)], ["999", "12,5 B", "3,4 M"]);
const s0 = Date.parse("2026-12-25T12:00:00Z");
esit("göreli", [goreli("2026-12-25T11:59:40Z", s0), goreli("2026-12-25T11:55:00Z", s0), goreli("2026-12-25T09:00:00Z", s0), goreli("2026-12-25T12:04:00Z", s0), goreli(null, s0)],
  ["az önce", "5 dk önce", "3 sa önce", "4 dk sonra", ""]);

/* görevler: talimat ve kural tetiği */
const gl = gorevListesiOku({ gorevler: [{ id: "onem", tur: "onem", ad: "Önem", istem: "Özel", varsayilan_istem: "Yerleşik", son: { durum: "bekliyor", tetik: "kural" } }] });
esit("görev talimatı", [gl.gorevler[0]!.istem, gl.gorevler[0]!.varsayilanIstem, gl.gorevler[0]!.son?.tetik], ["Özel", "Yerleşik", "kural"]);
esit("geçmişte kural tetiği", haberGorevleriOku({ gecmis: [{ id: 1, gorev: "ozet", durum: "bekliyor", tetik: "kural" }, { id: 2, gorev: "ozet", durum: "tamamlandi", tetik: "tuhaf" }] }).gecmis.map((g) => g.tetik), ["kural", "otomatik"]);

console.log(`\n  YAPAY ZEKÂ SINAVI: ${gecti}/${gecti + kaldi}`);
if (kaldi) process.exit(1);
