/* 37: panelde medya adresi (botun işlediği boylar, video, afiş, ham yükleme) */
import { adresBirlestir, afisAdres, gorselAdres, kapakAdres, videoAdres, videoDurumMetni, videoDurumu } from "./medya-adres";

let ok = 0, hata = 0;
const es = (ad: string, k: boolean, ek?: unknown) => { if (k) ok++; else { hata++; console.log("BAŞARISIZ:", ad, ek ?? ""); } };
const C = "https://medya.ornek.com/";
const islenmis = { type: "image", status: "ready", storage_key: "media/2026/12/15/abc/1",
  variants: { thumb: { w: 400, h: 225, b: 1, f: "avif" }, card: { w: 800, h: 450, b: 1, f: "avif" } } };

es("işlenmiş görsel: istenen boy", gorselAdres(C, islenmis, "card") === "https://medya.ornek.com/media/2026/12/15/abc/1/card.avif", gorselAdres(C, islenmis));
es("işlenmiş görsel: olmayan boy yakınına düşer", gorselAdres(C, islenmis, "full") === "https://medya.ornek.com/media/2026/12/15/abc/1/card.avif");
es("işlenmiş görsel: küçük boy", gorselAdres(C, islenmis, "thumb").endsWith("/thumb.avif"));
es("ham yükleme: dosyanın kendisi", gorselAdres(C, { type: "image", storage_key: "haber/2026/12/x.jpg", variants: null }) === "https://medya.ornek.com/haber/2026/12/x.jpg");
es("direct: dosyanın kendisi", gorselAdres(C, { storage_key: "oniz/1.jpg", variants: { direct: true } }) === "https://medya.ornek.com/oniz/1.jpg");
es("eski boy adı anahtar", gorselAdres(C, { storage_key: "k", variants: { md: "eski/md.webp" } }) === "https://medya.ornek.com/eski/md.webp");
es("bozuk biçim yok sayılır", gorselAdres(C, { storage_key: "k", variants: { card: { f: "../x" } } }) === "https://medya.ornek.com/k");
es("CDN yoksa göreli adres üretilmez", gorselAdres("", islenmis) === "" && adresBirlestir(null, "a/b.jpg") === "");
es("tam adres olduğu gibi", adresBirlestir("", "https://x.com/a.png") === "https://x.com/a.png");
const video = { type: "video", status: "ready", storage_key: "media/v/1", poster_key: "media/v/1/poster",
  variants: { video: { f: "mp4" }, poster: { f: "webp", w: 1280, h: 720 } } };
es("işlenmiş video", videoAdres(C, video) === "https://medya.ornek.com/media/v/1/video.mp4");
es("işlenmiş afiş", afisAdres(C, video) === "https://medya.ornek.com/media/v/1/poster-card.webp", afisAdres(C, video));
es("küçük afiş: thumb", afisAdres(C, { ...video, variants: { poster: { f: "webp", w: 320 } } }).endsWith("poster-thumb.webp"));
es("ham video ve afiş", videoAdres(C, { type: "video", storage_key: "haber/v.mp4" }) === "https://medya.ornek.com/haber/v.mp4"
  && afisAdres(C, { type: "video", poster_key: "haber/v-kapak.jpg" }) === "https://medya.ornek.com/haber/v-kapak.jpg");
es("kapak: video afiş, görsel boy", kapakAdres(C, video).endsWith("poster-card.webp") && kapakAdres(C, islenmis).endsWith("card.avif"));

/* 43: oynatılamayan videoda klasör adresi verilmez (boş, 404 oynatıcı yerine neden yazılır) */
const atlanmis = { type: "video", status: "skipped", storage_key: "media/v/2", poster_key: "media/v/2/poster", variants: { poster: { f: "webp", w: 1280 } } };
es("atlanmış video: adres yok", videoAdres(C, atlanmis) === "", videoAdres(C, atlanmis));
es("atlanmış video: durum", videoDurumu(C, atlanmis) === "atlandi" && videoDurumMetni(C, atlanmis).includes("dönüştürülmedi"));
es("atlanmış video: afişi yine var", afisAdres(C, atlanmis).endsWith("poster-card.webp"));
for (const d of ["pending", "downloading", "processing"]) {
  const m = { type: "video", status: d, storage_key: "media/v/3", variants: null };
  es(`işlenen video (${d}): adres yok, hazırlanıyor`, videoAdres(C, m) === "" && videoDurumu(C, m) === "hazirlaniyor");
}
const basarisiz = { type: "video", status: "failed", storage_key: null, variants: null };
es("başarısız video", videoAdres(C, basarisiz) === "" && videoDurumu(C, basarisiz) === "basarisiz");
es("hazır video: oynar, açıklama yok", videoDurumu(C, video) === "oynar" && videoDurumMetni(C, video) === "");
es("eski hazır kayıt (varyantsız): video.mp4", videoAdres(C, { type: "video", status: "ready", storage_key: "media/v/4", variants: {} }) === "https://medya.ornek.com/media/v/4/video.mp4");
es("panel yüklemesi (direct) hazır: dosyanın kendisi", videoAdres(C, { type: "video", status: "ready", storage_key: "haber/a.mp4", variants: { direct: true } }) === "https://medya.ornek.com/haber/a.mp4");
es("durumsuz, afişi olup videosu olmayan: adres yok", videoAdres(C, { type: "video", storage_key: "media/v/5", variants: { poster: { f: "webp" } } }) === "");
es("satır yoksa", videoAdres(C, null) === "" && videoDurumu(C, null) === "yok");

console.log(`medya adresi: ${ok} geçti, ${hata} başarısız`);
if (hata) process.exit(1);
