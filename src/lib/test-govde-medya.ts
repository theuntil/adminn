/** 73 · Haber metnine video, ses ve dosya: tür çözümü, sınırlar, görünen ad */
import { medyaSinifla } from "./govde-medya";

let gecti = 0, kaldi = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  const ok = JSON.stringify(a) === JSON.stringify(b);
  if (ok) gecti++; else { kaldi++; console.log("  ✗", ad, "→", JSON.stringify(a), "beklenen", JSON.stringify(b)); }
};
const MB = 1048576;
es("mp3", medyaSinifla({ name: "Röportaj.MP3", type: "audio/mpeg", size: MB }), { tur: "ses", mime: "audio/mpeg", uzanti: "mp3", ad: "Röportaj.mp3" });
es("m4a (x-m4a)", medyaSinifla({ name: "kayit.m4a", type: "audio/x-m4a", size: MB }), { tur: "ses", mime: "audio/x-m4a", uzanti: "m4a", ad: "kayit.m4a" });
es("opus türsüz", medyaSinifla({ name: "not.opus", type: "", size: MB }), { tur: "ses", mime: "audio/opus", uzanti: "opus", ad: "not.opus" });
es("Windows csv (vnd.ms-excel) uzantıdan", (medyaSinifla({ name: "liste.csv", type: "application/vnd.ms-excel", size: 10 }) as { mime: string }).mime, "application/vnd.ms-excel");
es("türsüz docx", (medyaSinifla({ name: "Rapor.docx", type: "", size: 10 }) as { tur: string }).tur, "dosya");
es("mov video", medyaSinifla({ name: "çekim.mov", type: "video/quicktime", size: 50 * MB }), { tur: "video", mime: "video/quicktime", uzanti: "mov", ad: "çekim.mov" });
es("txt", medyaSinifla({ name: "açıklama.txt", type: "text/plain", size: 100 }), { tur: "dosya", mime: "text/plain", uzanti: "txt", ad: "açıklama.txt" });
es("görsel bu yoldan girmez", "sorun" in medyaSinifla({ name: "a.jpg", type: "image/jpeg", size: 10 }), true);
es("html yok", "sorun" in medyaSinifla({ name: "a.html", type: "text/html", size: 10 }), true);
es("exe yok", "sorun" in medyaSinifla({ name: "a.exe", type: "application/x-msdownload", size: 10 }), true);
es("uzantısı yanıltan (mp3 adlı pdf türü): uzantı ailesi kazanır", (medyaSinifla({ name: "a.mp3", type: "application/pdf", size: 10 }) as { tur: string }).tur, "ses");
es("beklenen tür", [(medyaSinifla({ name: "a.pdf", type: "application/pdf", size: 10 }, "video") as { sorun: string }).sorun, "sorun" in medyaSinifla({ name: "a.mp4", type: "video/mp4", size: 10 }, "video")],
  ["a.pdf: video değil", false]);
es("sınırlar", ["sorun" in medyaSinifla({ name: "a.mp3", type: "audio/mpeg", size: 101 * MB }), "sorun" in medyaSinifla({ name: "a.pdf", type: "application/pdf", size: 51 * MB }),
  "sorun" in medyaSinifla({ name: "a.mp4", type: "video/mp4", size: 200 * MB }), "sorun" in medyaSinifla({ name: "a.mp4", type: "video/mp4", size: 0 })], [true, true, false, true]);
es("ad temizlenir (denetim karakteri, uzunluk)", (medyaSinifla({ name: `a\u0007b${"x".repeat(300)}.pdf`, type: "application/pdf", size: 10 }) as { ad: string }).ad.length <= 160, true);
es("adsız", (medyaSinifla({ name: ".pdf", type: "application/pdf", size: 10 }) as { ad: string }).ad, "dosya.pdf");
console.log(`metin medyası: ${gecti}/${gecti + kaldi}`);
if (kaldi) process.exit(1);
