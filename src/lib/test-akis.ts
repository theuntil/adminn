/** Akış sırası (78): okuma, değişiklik sayısı, etiketler — npx tsx src/lib/test-akis.ts */
import { akisOku, degisen, ETKI, kademeler, nedenler, oncelikYaz, onizlemeOku, saatMetni } from "./akis";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { hata++; console.log("  FAIL", ad, a, b); } };

const v = akisOku({ ayar: { acik: true, kurum_saat: 6, onem_saat: 12, ajans: { a: 4, b: 0 }, yazar: {}, reels: false }, ajanslar: [{ id: "a", ad: "Ajans", logo_key: "k", haber: 3 }, {}], yazarlar: null });
es("ayar", [v.ayar.kurum_saat, v.ayar.onem_saat, v.ayar.reels, v.ayar.ajans], [6, 12, false, { a: 4 }]);
es("bozuk hedef atılır", v.ajanslar.length, 1);
es("boş yanıt varsayılanla", akisOku(null).ayar.manset_esik, 80);
es("sıfır saat sıfır kalır", akisOku({ ayar: { kurum_saat: 0 } }).ayar.kurum_saat, 0);
es("değişiklik yok", degisen(v.ayar, { ...v.ayar, ajans: { a: 4 } }), 0);
es("değişiklik sayısı", degisen(v.ayar, { ...v.ayar, reels: true, kurum_saat: 12, ajans: oncelikYaz(v.ayar.ajans, "a", 0) }), 3);
es("öncelik yaz/sil", [oncelikYaz({}, "x", 4), oncelikYaz({ x: 4 }, "x", 0)], [{ x: 4 }, {}]);
es("hazır kademe", kademeler(ETKI, 6, String).length, 5);
es("özel kademe sırada", kademeler(ETKI, 8, (n) => `${n} saat`).map((k) => k[1]), ["Kapalı", "Az", "Orta", "8 saat", "Çok", "En çok"]);
es("saat yazısı", [saatMetni(0), saatMetni(4.8), saatMetni(-3)], ["Yayın sırasında", "4,8 saat önde", "3 saat geride"]);
const s = onizlemeOku({ satirlar: [{ id: "1", baslik: "B", kurum: true, onem: 90, saat: 10.8, bolum: "manset", fark: 4, ajans_saat: 0 }, { baslik: "kimliksiz" }] });
es("önizleme", [s.length, s[0]!.bolum, nedenler(s[0]!, v.ayar)], [1, "manset", ["Kurum", "Önem 90"]]);
console.log(`akis: ${ok} ok, ${hata} hata`);
if (hata) process.exit(1);
