/* 38: yapay zekâ durum satırı sınavı — npx tsx src/lib/test-ai-durum.ts */
import { aiDurumu, type AiDurumGirdi } from "./ai-durum";

let gecti = 0, kaldi = 0;
function es(ad: string, gorulen: unknown, beklenen: unknown): void {
  const a = JSON.stringify(gorulen), b = JSON.stringify(beklenen);
  if (a === b) { gecti++; console.log("  ✓ " + ad); } else { kaldi++; console.log("  ✗ " + ad + "\n     görülen:  " + a + "\n     beklenen: " + b); }
}

const simdi = Date.parse("2026-12-16T10:00:00Z");
const once = (s: number) => new Date(simdi - s * 1000).toISOString();
const g = (p: Partial<AiDurumGirdi>): AiDurumGirdi => ({
  bagli: true, acik: true, nabizAt: once(20), durum: "hazır", sonHata: null, sonCalisma: once(300), bekleyen: 0, simdi, ...p,
});

es("bağlı değil → Bağla", [aiDurumu(g({ bagli: false })).ton, aiDurumu(g({ bagli: false })).eylem], ["uyari", "bagla"]);
es("ana anahtar kapalı → Aç (eskiden 'Hata yok' yazıyordu)", [aiDurumu(g({ acik: false })).baslik, aiDurumu(g({ acik: false })).eylem], ["Yapay zekâ kapalı", "ac"]);
es("nabız yok → bot yanıt vermiyor", [aiDurumu(g({ nabizAt: null })).ton, aiDurumu(g({ nabizAt: null })).baslik], ["hata", "Bot yanıt vermiyor"]);
es("nabız eski (5 dk) → bot yanıt vermiyor", aiDurumu(g({ nabizAt: once(300) })).metin, "Son nabız 5 dk önce.");
es("hazır, kuyruk boş → son analiz", aiDurumu(g({})), { ton: "iyi", baslik: "Çalışıyor", metin: "Son analiz 5 dk önce.", eylem: null });
es("hazır, kuyrukta iş", aiDurumu(g({ bekleyen: 3 })).metin, "3 haber sırada.");
es("hazır (eski anahtar) da çalışıyor", aiDurumu(g({ durum: "hazır (eski anahtar)" })).ton, "iyi");
es("hiç analiz yok", aiDurumu(g({ sonCalisma: null })).metin, "Yeni haber bekleniyor.");
es("bütçe doldu → uyarı, eylem yok", [aiDurumu(g({ durum: "günlük bütçe doldu" })).ton, aiDurumu(g({ durum: "günlük bütçe doldu" })).baslik], ["uyari", "Günlük bütçe doldu"]);
const d = aiDurumu(g({ durum: "Sağlayıcılar geçici olarak devre dışı — OpenAI: istek reddedildi (400)", sonHata: "OpenAI: istek reddedildi (400) — Unsupported value" }));
es("sağlayıcı hatası → Çalışmıyor + neden + Yeniden sına", [d.ton, d.baslik, d.metin.startsWith("Sağlayıcılar geçici"), d.eylem], ["hata", "Çalışmıyor", true, "sina"]);
const h = aiDurumu(g({ durum: "Sağlayıcı hazır değil — OpenAI: Model seçilmemiş" }));
es("sağlayıcı hazır değil → neden görünür", h.metin, "Sağlayıcı hazır değil — OpenAI: Model seçilmemiş");
es("işçi 'kapalı' derken anahtar açık (henüz okumadı) → son hata ya da sına", aiDurumu(g({ durum: "kapalı", sonHata: null })).eylem, "sina");

console.log(`\n${gecti} geçti, ${kaldi} kaldı`);
if (kaldi) process.exit(1);
