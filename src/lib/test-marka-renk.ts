/* Marka renkleri (41): biçim, okunurluk, önizleme kuralları (sitedeki MarkaStili ile aynı) */
import {
  acikZemindeOkunur, BEYAZ, BOS_RENKLER, karsitlik, KOYU_ZEMIN, koyuZemindeOkunur, RENK_AYARLARI, renkDuzelt, renkleriOku, renkYamasi,
  SIYAH, temaRenkleri, uzerindekiYazi,
} from "./marka-renk";

let ok = 0;
let hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

es("renk biçimi: büyük harf, geçersiz null", [renkDuzelt("#9fe870"), renkDuzelt("red"), renkDuzelt("#12345"), renkDuzelt(null)], ["#9FE870", null, null, null]);
es("dolgu üstü yazı: açık tonda siyah, koyuda beyaz", [uzerindekiYazi("#9FE870"), uzerindekiYazi("#FFEB69"), uzerindekiYazi("#163300"), uzerindekiYazi("#A31E1A")],
  [SIYAH, SIYAH, BEYAZ, BEYAZ]);
for (const r of RENK_AYARLARI.flatMap((t) => t.secenekler)) {
  es(`seçenek geçerli ${r}`, renkDuzelt(r), r);
  es(`açık zeminde okunur ${r}`, karsitlik(acikZemindeOkunur(r), BEYAZ) >= 4.5, true);
  es(`koyu zeminde okunur ${r}`, karsitlik(koyuZemindeOkunur(r), KOYU_ZEMIN) >= 4.5, true);
  es(`dolgu yazısı okunur ${r}`, karsitlik(uzerindekiYazi(r), r) >= 4.5, true);
}
es("koyu ton açık zeminde değişmez", acikZemindeOkunur("#163300"), "#163300");
es("açık ton koyu zeminde değişmez", koyuZemindeOkunur("#9FE870"), "#9FE870");

const bos = temaRenkleri(BOS_RENKLER, "acik");
es("öntanımlı açık: siyah dolgu, beyaz yazı, bağlantı yazı rengi, kırmızı son dakika", [bos.dolgu, bos.dolguYazi, bos.baglanti, bos.sonDakika], [SIYAH, BEYAZ, SIYAH, "#CB272F"]);
const bosK = temaRenkleri(BOS_RENKLER, "koyu");
es("öntanımlı koyu: beyaz dolgu, koyu yazı", [bosK.dolgu, bosK.dolguYazi], [BEYAZ, KOYU_ZEMIN]);
const r = { ...BOS_RENKLER, vurgu_rengi: "#9FE870", baglanti_rengi: "#9FE870" };
const a = temaRenkleri(r, "acik");
es("vurgu birebir dolgu (koyulaşmaz), üstünde siyah", [a.dolgu, a.dolguYazi], ["#9FE870", SIYAH]);
es("açık bağlantı açık temada koyulaşır", karsitlik(a.baglanti, BEYAZ) >= 4.5 && a.baglanti !== "#9FE870", true);
es("koyu tema vurgusu boşsa açık temanınki", temaRenkleri(r, "koyu").dolgu, "#9FE870");
es("koyu tema vurgusu seçiliyse o", temaRenkleri({ ...r, vurgu_rengi_koyu: "#FFFFFF" }, "koyu").dolgu, "#FFFFFF");
es("satırdan okuma: geçersiz değer öntanımlı", renkleriOku({ vurgu_rengi: "#163300", baglanti_rengi: "javascript:", son_dakika_rengi: 5 }),
  { vurgu_rengi: "#163300", vurgu_rengi_koyu: null, baglanti_rengi: null, son_dakika_rengi: null });
es("yama: boş → \"\" (NULL), renk büyük harf, geçersiz null", [renkYamasi("baglanti_rengi", null), renkYamasi("vurgu_rengi", "#9fe870"), renkYamasi("vurgu_rengi", "kırmızı")],
  [{ baglanti_rengi: "" }, { vurgu_rengi: "#9FE870" }, null]);

if (hata) { console.error(`marka renkleri: ${hata} hata`); process.exit(1); }
console.log(`marka renkleri: ${ok} ok, 0 hata`);
