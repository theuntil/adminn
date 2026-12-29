/** 73 · İmza köprüsünün tür kuralları (panelle aynı dosya): haber metnine video, ses, belge; öteki öneklerde yok. 74: konu arşivine görsel, video, ses. 75: konuya belge */
import { indirilsinMi, yuklemeTuruSorunu } from "./yukleme-turu.js";

let gecti = 0, kaldi = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) { gecti++; console.log(`  ok   ${ad}`); }
  else { kaldi++; console.log(`  FAIL ${ad} → ${JSON.stringify(a)} beklenen ${JSON.stringify(b)}`); }
};
const MB = 1024 * 1024;
const H = "news/2026/12/26/0f8fad5b-d9cb-469f-a165-70867728950e/a1b2c3d4e5";
es("haber metnine mp3", yuklemeTuruSorunu(`${H}.mp3`, "audio/mpeg", MB), null);
es("haber metnine pdf (indirilir)", [yuklemeTuruSorunu(`${H}.pdf`, "application/pdf", MB), indirilsinMi("application/pdf")], [null, true]);
es("uzantı uyuşmazsa ret", yuklemeTuruSorunu(`${H}.html`, "text/plain", 10), "Dosya uzantısı türüyle uyuşmuyor");
es("avatar klasörüne ses yok", yuklemeTuruSorunu("avatar/0f8fad5b-d9cb-469f-a165-70867728950e/a.mp3", "audio/mpeg", MB), "Ses dosyası yalnız haber metninde ve konu arşivinde");
/* 74 · konu arşivi: konunun klasörüne görsel, video ve ses (uzantı türle uyuşmalı). 75: belge de (indirilir) */
const KN = "konu/0f8fad5b-d9cb-469f-a165-70867728950e/1766800000000-a1b2c3";
es("konu arşivine mp3, mp4, jpg", [yuklemeTuruSorunu(`${KN}.mp3`, "audio/mpeg", MB), yuklemeTuruSorunu(`${KN}.mp4`, "video/mp4", 50 * MB),
  yuklemeTuruSorunu(`${KN}.jpg`, "image/jpeg", MB)], [null, null, null]);
es("konu arşivine pdf (75; indirilir), 50 MB üstü ret", [yuklemeTuruSorunu(`${KN}.pdf`, "application/pdf", MB), indirilsinMi("application/pdf"),
  (yuklemeTuruSorunu(`${KN}.pdf`, "application/pdf", 51 * MB) ?? "").startsWith("Dosya çok büyük")], [null, true, true]);
es("konu arşivinde uzantı uyuşmazsa ret", yuklemeTuruSorunu(`${KN}.mp3`, "video/mp4", MB), "Dosya uzantısı türüyle uyuşmuyor");
es("ses 100 MB sınırı", (yuklemeTuruSorunu(`${H}.wav`, "audio/wav", 150 * MB) ?? "").startsWith("Dosya çok büyük"), true);
es("SVG yok", yuklemeTuruSorunu(`${H}.svg`, "image/svg+xml", 10), "Desteklenmeyen dosya türü");
console.log(`\nyükleme türleri (köprü): ${gecti} geçti, ${kaldi} kaldı`);
if (kaldi) process.exit(1);
