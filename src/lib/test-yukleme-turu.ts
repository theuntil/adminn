/** 73 · Yükleme türleri: önek, uzantı, aile sınırı; panel ve bot kopyası aynı */
import { readFileSync } from "node:fs";
import { indirilsinMi, turUzantisi, yuklemeTuruSorunu } from "./yukleme-turu";

let gecti = 0, kaldi = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  const ok = JSON.stringify(a) === JSON.stringify(b);
  if (ok) gecti++; else { kaldi++; console.log("  ✗", ad, "→", JSON.stringify(a), "beklenen", JSON.stringify(b)); }
};
const MB = 1024 * 1024;
const H = "news/2026/12/26/0f8fad5b-d9cb-469f-a165-70867728950e/a1b2c3d4e5";
const U = "0f8fad5b-d9cb-469f-a165-70867728950e";

es("haber: mp3", yuklemeTuruSorunu(`${H}.mp3`, "audio/mpeg", 5 * MB), null);
es("haber: m4a (iki tür adı)", [yuklemeTuruSorunu(`${H}.m4a`, "audio/mp4", MB), yuklemeTuruSorunu(`${H}.m4a`, "audio/x-m4a", MB)], [null, null]);
es("haber: webm ve mov video", [yuklemeTuruSorunu(`${H}.webm`, "video/webm", MB), yuklemeTuruSorunu(`${H}.mov`, "video/quicktime", MB)], [null, null]);
es("haber: pdf, txt, pptx", [yuklemeTuruSorunu(`${H}.pdf`, "application/pdf", MB), yuklemeTuruSorunu(`${H}.txt`, "text/plain", 10),
  yuklemeTuruSorunu(`${H}.pptx`, "application/vnd.openxmlformats-officedocument.presentationml.presentation", MB)], [null, null, null]);
es("haber: uzantı türle uyuşmalı", yuklemeTuruSorunu(`${H}.html`, "text/plain", 10), "Dosya uzantısı türüyle uyuşmuyor");
es("haber: mp3 adıyla video yok", yuklemeTuruSorunu(`${H}.mp3`, "video/mp4", MB), "Dosya uzantısı türüyle uyuşmuyor");
es("haber: aile sınırları", [yuklemeTuruSorunu(`${H}.mp3`, "audio/mpeg", 101 * MB)?.startsWith("Dosya çok büyük"),
  yuklemeTuruSorunu(`${H}.pdf`, "application/pdf", 51 * MB)?.startsWith("Dosya çok büyük"), yuklemeTuruSorunu(`${H}.mp4`, "video/mp4", 199 * MB)], [true, true, null]);
es("ses haber dışında yok", [yuklemeTuruSorunu(`mail/${U}/x.mp3`, "audio/mpeg", MB), yuklemeTuruSorunu(`library/x.mp3`, "audio/mpeg", MB)],
  ["Ses dosyası yalnız haber metninde ve konu arşivinde", "Ses dosyası yalnız haber metninde ve konu arşivinde"]);
es("belge: posta eki evet, kitaplık hayır", [yuklemeTuruSorunu(`mail/${U}/r.pdf`, "application/pdf", MB), yuklemeTuruSorunu(`library/r.pdf`, "application/pdf", MB)],
  [null, "Bu dosya türü yalnız posta ekinde, haber metninde ve konu arşivinde"]);
es("video: yazar klasöründe yalnız mp4", [yuklemeTuruSorunu(`editor/${U}/v.mp4`, "video/mp4", MB), yuklemeTuruSorunu(`editor/${U}/v.webm`, "video/webm", MB),
  yuklemeTuruSorunu(`library/v.mp4`, "video/mp4", MB)], [null, "Video yalnız haber medyasında ve konu arşivinde", "Video yalnız haber medyasında ve konu arşivinde"]);
/* 74: konu arşivi — görsel, video, ses; uzantı türle; sınırlar. 75: belge de (50 MB) */
const K = `konu/${U}/m4x2k1-dosya`;
es("konu: görsel, video, ses", [yuklemeTuruSorunu(`${K}.jpg`, "image/jpeg", MB), yuklemeTuruSorunu(`${K}.mp4`, "video/mp4", 150 * MB),
  yuklemeTuruSorunu(`${K}.webm`, "video/webm", MB), yuklemeTuruSorunu(`${K}.mp3`, "audio/mpeg", 50 * MB)], [null, null, null, null]);
es("konu: sınırlar", [yuklemeTuruSorunu(`${K}.jpg`, "image/jpeg", 21 * MB)?.startsWith("Dosya çok büyük"),
  yuklemeTuruSorunu(`${K}.mp3`, "audio/mpeg", 101 * MB)?.startsWith("Dosya çok büyük"), yuklemeTuruSorunu(`${K}.mp4`, "video/mp4", 201 * MB)?.startsWith("Dosya çok büyük")], [true, true, true]);
es("konu: uzantı türle uyuşmalı (görsel de)", [yuklemeTuruSorunu(`${K}.png`, "image/jpeg", MB), yuklemeTuruSorunu(`${K}.mp3`, "video/mp4", MB)],
  ["Dosya uzantısı türüyle uyuşmuyor", "Dosya uzantısı türüyle uyuşmuyor"]);
es("konu (75): belge — PDF, Word, metin; 50 MB; uzantı türle", [yuklemeTuruSorunu(`${K}.pdf`, "application/pdf", MB),
  yuklemeTuruSorunu(`${K}.docx`, "application/vnd.openxmlformats-officedocument.wordprocessingml.document", MB), yuklemeTuruSorunu(`${K}.txt`, "text/plain", MB),
  yuklemeTuruSorunu(`${K}.pdf`, "application/pdf", 51 * MB)?.startsWith("Dosya çok büyük"), yuklemeTuruSorunu(`${K}.txt`, "application/pdf", MB)],
  [null, null, null, true, "Dosya uzantısı türüyle uyuşmuyor"]);
es("görsel her yerde", [yuklemeTuruSorunu(`library/a.webp`, "image/webp", MB), yuklemeTuruSorunu(`${H}.webp`, "image/webp", MB)], [null, null]);
es("bilinmeyen tür ve SVG yok", [yuklemeTuruSorunu(`${H}.svg`, "image/svg+xml", 10), yuklemeTuruSorunu(`${H}.html`, "text/html", 10), yuklemeTuruSorunu(`${H}.exe`, "application/octet-stream", 10)],
  ["Desteklenmeyen dosya türü", "Desteklenmeyen dosya türü", "Desteklenmeyen dosya türü"]);
es("boyut okunamadı", yuklemeTuruSorunu(`${H}.mp3`, "audio/mpeg", 0), "Dosya boyutu okunamadı");
es("uzantı ve indirme", [turUzantisi("audio/x-m4a"), turUzantisi("image/jpeg"), turUzantisi("x/y"), indirilsinMi("application/pdf"), indirilsinMi("text/plain"),
  indirilsinMi("audio/mpeg"), indirilsinMi("video/mp4"), indirilsinMi("image/png")], ["m4a", "jpg", null, true, true, false, false, false]);
es("panel ve bot kopyası aynı", readFileSync("src/lib/yukleme-turu.ts", "utf8") === readFileSync("isciler/haber-bot/src/ic/yukleme-turu.ts", "utf8"), true);

console.log(`yükleme türleri: ${gecti}/${gecti + kaldi}`);
if (kaldi) process.exit(1);
