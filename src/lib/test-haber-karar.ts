/* 32 · M-01/M-02: haber yazma — çocuk kararının üç durumu, yalnız değişince gönderim, düzeltme notu */
import { cocukDurumu, cocukKarari, duzeltmeAlani } from "../prototip/veri/alan/haberYaz";

let ok = 0, top = 0;
const dogru = (ad: string, k: boolean, ek?: unknown) => { top++; if (k) ok++; else console.error(`  ✗ ${ad}`, ek ?? ""); };

const yz = cocukDurumu({ cocuk_guvenli: true, cocuk_elle: false, cocuk_yz: true });
dogru("kilitsiz: otomatik, yapay zekâ uygun", yz.kids === "auto" && yz.kidsAuto === "Yapay zekâ: uygun");
const bos = cocukDurumu({ cocuk_guvenli: null, cocuk_elle: false });
dogru("değerlendirilmemiş: otomatik ve gizli", bos.kids === "auto" && bos.kidsAuto.includes("çocuk modunda gizli"));
const elle = cocukDurumu({ cocuk_guvenli: false, cocuk_elle: true, guvenlik_sebepleri: ["şiddet"], cocuk_yz: true });
dogru("editör kararı: uygun değil + neden; otomatik ayrıca görünür", elle.kids === "no" && elle.kidsReason === "şiddet" && elle.kidsAuto === "Yapay zekâ: uygun");
dogru("veri yok: otomatik", cocukDurumu(null).kids === "auto");
const eski = cocukDurumu({ cocuk_guvenli: false, guvenlik_sebepleri: ["kan"] });
dogru("eski kayıt (sütun yok): yapay zekânın kararı otomatik", eski.kids === "auto" && eski.kidsAuto.startsWith("Yapay zekâ: uygun değil · kan"));

dogru("değişmeyen karar gönderilmez", Object.keys(cocukKarari({ ...yz })).length === 0 && Object.keys(cocukKarari({ ...elle })).length === 0);
dogru("otomatik → uygun", JSON.stringify(cocukKarari({ ...yz, kids: "yes" })) === JSON.stringify({ cocuk_karar: "uygun" }));
dogru("uygun değil → otomatik (kilit açılır)", JSON.stringify(cocukKarari({ ...elle, kids: "auto" })) === JSON.stringify({ cocuk_karar: "otomatik" }));
dogru("yalnız neden değişti", JSON.stringify(cocukKarari({ ...elle, kidsReason: "şiddet, kan" })) === JSON.stringify({ cocuk_karar: "uygun_degil", cocuk_sebepler: ["şiddet, kan"] }));
dogru("yeni haber otomatikte bir şey göndermez", Object.keys(cocukKarari({ kids: "auto", kidsIlk: "auto" })).length === 0);
/* 60: yazar kaydında da; nedensiz "uygun değil" için varsayılan neden "Yazar kararı" */
dogru("yazar: uygun değil → Yazar kararı", JSON.stringify(cocukKarari({ kids: "no", kidsIlk: "auto" }, "Yazar kararı"))
  === JSON.stringify({ cocuk_karar: "uygun_degil", cocuk_sebepler: ["Yazar kararı"] }));
dogru("editör: varsayılan neden Editör kararı", JSON.stringify(cocukKarari({ kids: "no", kidsIlk: "auto" }))
  === JSON.stringify({ cocuk_karar: "uygun_degil", cocuk_sebepler: ["Editör kararı"] }));

dogru("düzeltme: değişmeyen gitmez", Object.keys(duzeltmeAlani({ duzeltme: "a", duzeltmeIlk: "a " })).length === 0);
dogru("düzeltme: yeni not", JSON.stringify(duzeltmeAlani({ duzeltme: " Yeni ", duzeltmeIlk: "" })) === JSON.stringify({ duzeltme_notu: "Yeni" }));
dogru("düzeltme: kaldırma (boş)", JSON.stringify(duzeltmeAlani({ duzeltme: "", duzeltmeIlk: "Eski" })) === JSON.stringify({ duzeltme_notu: "" }));
dogru("düzeltme: alan yoksa (yeni haber) gitmez", Object.keys(duzeltmeAlani({})).length === 0);

console.log(`haber kararları: ${ok}/${top}`);
if (ok !== top) process.exit(1);
