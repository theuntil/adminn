/* yama 317: konum sistemi — yanıt okuma, seçim kuralları, etiketler */
import {
  konumOku, konumlarOku, dugumlerOku, konumBaglami, konumEtiketi, secimeEkle, secimdenCikar,
  birincilYap, yazmaListesi, fazlaAtalar, bayrakEmoji, type Konum,
} from "./konum";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

const tr = { id: "t", ad: "Türkiye", tur: "ulke", yol: "turkiye" };
const ant = { id: "a", ad: "Antalya", tur: "il", yol: "turkiye/antalya" };
const fin = konumOku({ id: "f", ad: "Finike", tur: "ilce", yol: "turkiye/antalya/finike", ulke: "TR", plaka: null, bayrak: true, atalar: [tr, ant, { bozuk: 1 }] })!;
const ber = konumOku({ id: "b", ad: "Berlin", tur: "sehir", yol: "almanya/berlin", ulke: "DE", bayrak: true, atalar: [{ id: "d", ad: "Almanya", tur: "ulke", yol: "almanya" }] })!;
const antK = konumOku({ ...ant, ulke: "TR", plaka: 7, atalar: [tr] })!;

/* okuma */
es("bozuk ata düşer", fin.atalar.map((a) => a.ad), ["Türkiye", "Antalya"]);
es("plaka", antK.plaka, 7);
es("plaka aralık dışı", konumOku({ ...ant, ulke: "TR", plaka: 99 })!.plaka, null);
es("tür bilinmiyorsa düşer", konumOku({ id: "x", ad: "X", tur: "gezegen" }), null);
es("liste", konumlarOku([fin, "bozuk", null]).length, 1);
es("düğüm", dugumlerOku([{ id: "a", ad: "Antalya", tur: "il", yol: "turkiye/antalya", ulke: "TR", plaka: 7, etkin: false, kaynak: "resmi", alt: true }]),
   [{ id: "a", ad: "Antalya", tur: "il", yol: "turkiye/antalya", ulke: "TR", plaka: 7, bayrak: false, etkin: false, elle: false, alt: true }]);

/* etiketler: Türkiye yazılmaz, yurt dışında ülke yazılır */
es("bağlam TR", konumBaglami(fin), "Antalya");
es("bağlam yurt dışı", konumBaglami(ber), "Almanya");
es("etiket", konumEtiketi(fin), "Finike, Antalya");
es("il etiketi", konumEtiketi(antK), "Antalya");

/* hiyerarşi */

/* seçim */
let s: Konum[] = [];
s = secimeEkle(s, fin);
s = secimeEkle(s, ber);
s = secimeEkle(s, fin);
es("ilk birincil, tekrar eklenmez", s.map((x) => [x.id, x.birincil]), [["f", true], ["b", false]]);
s = birincilYap(s, "b");
es("birincil değişir", s.map((x) => x.birincil), [false, true]);
es("yazma: birincil önce", yazmaListesi(s), [{ konum_id: "b", birincil: true }, { konum_id: "f", birincil: false }]);
s = secimdenCikar(s, "b");
es("birincil çıkınca kalan birincil", s.map((x) => [x.id, x.birincil]), [["f", true]]);
es("en çok 20", Array.from({ length: 25 }).reduce<Konum[]>((l, _, i) => secimeEkle(l, { ...fin, id: "k" + i }), []).length, 20);
es("fazla ata", fazlaAtalar([antK, fin]), ["a"]);
es("bayrak emoji", bayrakEmoji("TR"), "🇹🇷");
es("bayrak emoji bozuk", bayrakEmoji("tr"), "");

console.log(`\nkonum: ${ok} ok, ${hata} hata\n`);
if (hata > 0) process.exit(1);
export {};
