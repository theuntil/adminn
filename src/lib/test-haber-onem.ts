/**
 * 67 · editörün önem puanı: okuma, kayıt yükü (yalnız değişince), görünen puan ve ekran okuyucu metni.
 *   npx tsx src/lib/test-haber-onem.ts
 */
import { gorunenOnem, onemAlani, onemDegeri, onemDurumuOku, onemMetni } from "./haber-onem";

let gecti = 0;
let kaldi = 0;
function esit(ad: string, gelen: unknown, beklenen: unknown) {
  if (JSON.stringify(gelen) === JSON.stringify(beklenen)) { gecti++; console.log(`  ok   ${ad}`); }
  else { kaldi++; console.log(`  FAIL ${ad} — ${JSON.stringify(gelen)} ≠ ${JSON.stringify(beklenen)}`); }
}

esit("değer: sayı", onemDegeri(72), 72);
esit("değer: yuvarlanır", onemDegeri(71.6), 72);
esit("değer: sınır", [onemDegeri(-5), onemDegeri(140)], [0, 100]);
esit("değer: metin sayı", onemDegeri("45"), 45);
esit("değer: geçersiz", [onemDegeri(null), onemDegeri(undefined), onemDegeri(""), onemDegeri("abc"), onemDegeri(NaN), onemDegeri(Infinity)], [null, null, null, null, null, null]);

esit("durum: editör puanı", onemDurumuOku({ deger: 85, elle: true, yz: 40 }), { elle: 85, yz: 40 });
esit("durum: yapay zekânın", onemDurumuOku({ deger: 60, elle: false, yz: 60 }), { elle: null, yz: 60 });
esit("durum: analizden önce editör", onemDurumuOku({ deger: 85, elle: true, yz: null }), { elle: 85, yz: null });
esit("durum: hiçbiri", onemDurumuOku({ deger: null, elle: false, yz: null }), { elle: null, yz: null });
esit("durum: bozuk yanıt", [onemDurumuOku(null), onemDurumuOku("x"), onemDurumuOku([1])], [{ elle: null, yz: null }, { elle: null, yz: null }, { elle: null, yz: null }]);

esit("yük: değişmedi → yok", onemAlani({ onem: 70, onemIlk: 70 }), {});
esit("yük: yeni haber, seçilmedi → yok", onemAlani({ onem: null, onemIlk: null }), {});
esit("yük: yeni puan", onemAlani({ onem: 70, onemIlk: null }), { onem: 70 });
esit("yük: puan değişti", onemAlani({ onem: 30, onemIlk: 85 }), { onem: 30 });
esit("yük: yapay zekâya bırak", onemAlani({ onem: null, onemIlk: 85 }), { onem: null });
esit("yük: alan yoksa yok", [onemAlani({}), onemAlani(null)], [{}, {}]);

esit("görünen: editörünki önce", gorunenOnem({ elle: 85, yz: 40 }), 85);
esit("görünen: yoksa yapay zekânın", gorunenOnem({ elle: null, yz: 40 }), 40);
esit("metin: editör", onemMetni({ elle: 85, yz: 40 }), "85 · Gündem");
esit("metin: yapay zekâ", onemMetni({ elle: null, yz: 64 }), "64 · Türkiye geneli · yapay zekâ");
esit("metin: belirlenmedi", onemMetni({ elle: null, yz: null }), "Belirlenmedi · yapay zekâ belirler");
esit("metin: bant sınırları", [0, 29, 30, 59, 60, 79, 80, 89, 90, 100].map((n) => onemMetni({ elle: n, yz: null })),
  ["0 · Yerel", "29 · Yerel", "30 · İl geneli", "59 · İl geneli", "60 · Türkiye geneli", "79 · Türkiye geneli", "80 · Gündem", "89 · Gündem", "90 · Olağanüstü", "100 · Olağanüstü"]);

console.log(`\n  ÖNEM PUANI SINAVI: ${gecti}/${gecti + kaldi}`);
if (kaldi) process.exit(1);
