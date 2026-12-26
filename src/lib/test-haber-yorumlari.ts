/* Haber ayrıntısındaki yorumlar (64): tsx src/lib/test-haber-yorumlari.ts */
import { agacKur, agacSuz, durumSayilari, haberYorumlariOku, rolEtiketi, yanitHatasi, yorumOku } from "./haber-yorumlari";

let ok = 0, hata = 0;
function es(ad: string, kosul: boolean, ek?: unknown): void {
  if (kosul) ok++;
  else { hata++; console.error("  ✗", ad, ek ?? ""); }
}

const K = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const y = (n: number, ust: number | null, dk: number, ek: Record<string, unknown> = {}) => ({
  id: K(n), ust: ust === null ? null : K(ust), body: `yorum ${n}`, durum: "approved", zaman: new Date(Date.UTC(2026, 11, 24, 10, dk)).toISOString(),
  yazar: `Kişi ${n}`, kullanici: `kisi${n}`, avatar: null, misafir: false, rol: null, ben: false, sikayet: 0, ...ek,
});

/* okuma: bozuk satırlar atılır, kendi kendinin üstü olamaz, bilinmeyen rol yok sayılır */
es("bozuk satır atılır", yorumOku({ id: "x", durum: "approved" }) === null && yorumOku(null) === null && yorumOku({ ...y(1, null, 0), durum: "deleted" }) === null);
es("kendi kendinin üstü değil", yorumOku({ ...y(1, 1, 0) })?.ust === null);
es("rol: yalnız ekip rolleri", yorumOku({ ...y(1, null, 0), rol: "reader" })?.rol === null && yorumOku({ ...y(1, null, 0), rol: "author" })?.rol === "author");
const v = haberYorumlariOku({ yonet: true, kendi: false, yanit: true, acik: true, yayinda: true,
  yorumlar: [y(1, null, 0), y(2, 1, 5), y(3, 2, 9), y(4, null, 20), y(5, 99, 30), y(2, 1, 5), "bozuk"] });
es("veri: bayraklar ve tekrar eden satır", !!v && v.yonet && v.yanit && !v.kendi && v.yorumlar.length === 5, v);

/* ağaç: kökler yeniden eskiye; yanıtın yanıtı kökün altında, kime yazılı; üstü olmayan yanıt kök */
const a = agacKur(v!.yorumlar);
es("kökler yeniden eskiye (üstü listede olmayan yanıt da kök)", a.map((k) => k.id).join(",") === [K(5), K(4), K(1)].join(","), a.map((k) => k.id));
const k1 = a.find((k) => k.id === K(1))!;
es("yanıtın yanıtı kökün altında, eskiden yeniye", k1.yanitlar.map((x) => x.id).join(",") === [K(2), K(3)].join(","), k1.yanitlar);
es("kime: yalnız yanıtın yanıtında", k1.yanitlar[0]!.kime === null && k1.yanitlar[1]!.kime === "Kişi 2", k1.yanitlar);
es("döngü bozuk veriyi kilitlemez, yorum kaybolmaz", agacKur([yorumOku(y(7, 8, 1))!, yorumOku(y(8, 7, 2))!]).length === 2);

/* süzgeç ve sayılar */
const v2 = haberYorumlariOku({ yorumlar: [y(1, null, 0), y(2, 1, 1, { durum: "pending" }), y(3, null, 2, { durum: "spam" })] })!;
const a2 = agacKur(v2.yorumlar);
es("süzgeç: bekleyen yanıtı olan kök görünür", agacSuz(a2, "pending").map((k) => k.id).join(",") === K(1));
es("süzgeç: spam", agacSuz(a2, "spam").map((k) => k.id).join(",") === K(3));
es("süzgeç yok: hepsi", agacSuz(a2, null).length === 2);
const s = durumSayilari(v2.yorumlar);
es("sayılar", s.hepsi === 3 && s.approved === 1 && s.pending === 1 && s.spam === 1 && s.rejected === 0, s);

/* yanıt denetimi ve rozet */
es("yanıt: kısa", yanitHatasi(" a ") === "Yanıt çok kısa");
es("yanıt: uzun", yanitHatasi("x".repeat(2001))?.startsWith("Yanıt en çok") === true);
es("yanıt: geçerli", yanitHatasi("Teşekkürler") === null);
es("rozet", rolEtiketi("admin") === "Yönetici" && rolEtiketi("editor") === "Editör" && rolEtiketi("author") === "Yazar" && rolEtiketi(null) === null);

console.log(`haber yorumları: ${ok} ok, ${hata} hata`);
if (hata) process.exit(1);
