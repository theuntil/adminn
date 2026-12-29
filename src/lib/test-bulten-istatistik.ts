/* 51: abonelik istatistikleri — okuyucu ve biçimler */
import { enCokSehir, gunEtiketi, istatistikOku, oranMetni, pay, sayiKisa, temizUst } from "./bulten-istatistik";

let ok = 0, kalan = 0;
function es(ad: string, kosul: boolean, ek?: unknown) {
  if (kosul) ok++;
  else { kalan++; console.error("KALDI:", ad, ek === undefined ? "" : JSON.stringify(ek)); }
}

const ham = {
  gun: 30,
  ozet: { aktif: 120, bekleyen: "4", cikan: 9, uye: 30, gunluk: 100, haftalik: 20, son_dakika: 80, yeni: 12, ayrilan: 2, hafta_yeni: 5 },
  teslim: { gonderilen: 980, basarisiz: 20, kuyrukta: 3, oran: 98 },
  seri: [{ gun: "2026-12-18", yeni: 2, cikan: 0, gonderilen: 40 }, { gun: "bozuk", yeni: 9 }, null, { gun: "2026-12-19", yeni: -3, cikan: "1", gonderilen: 38 }],
  sehirler: [{ ad: "Bursa", n: 30 }, { ad: "İstanbul", n: 44 }, { n: 3 }],
  sehir_sayisi: 12, tum_turkiye: 40,
  kategoriler: [{ ad: "Spor", n: 50, renk: "#2f7d12" }, { ad: "Gündem", n: 40, renk: "javascript:x" }],
  tum_kategoriler: 25,
  saatler: [{ saat: 8, n: 60 }, { saat: 25, n: 1 }, { saat: 18, n: 40 }],
  kaynaklar: [{ kaynak: "footer", n: 70 }, { kaynak: "yeni-yer", n: 2 }, { n: 1 }],
  gonderim: { acik: true, son_tur: "2026-12-19T05:00:00Z", son_tur_adet: 41 },
  posta_acik: true,
};
const v = istatistikOku(ham);
es("okunur", !!v && v.gun === 30 && v.ozet.aktif === 120 && v.ozet.bekleyen === 4 && v.ozet.sonDakika === 80 && v.ozet.haftaYeni === 5, v);
es("seri: bozuk gün atılır, eksi sayı 0", !!v && v.seri.length === 2 && v.seri[1]!.yeni === 0 && v.seri[1]!.cikan === 1, v?.seri);
es("adsız şehir atılır", v?.sehirler.length === 2);
es("renk yalnız onaltılık", v?.kategoriler[0]!.renk === "#2f7d12" && v.kategoriler[1]!.renk === null);
es("saat 0–23", v?.saatler.map((s) => s.saat).join(",") === "8,18");
es("kaynak adı; bilinmeyen kod olduğu gibi", v?.kaynaklar.map((k) => k.ad).join("|") === "Sitenin altı|yeni-yer");
es("gönderim ve posta", v?.gonderim.acik === true && v.gonderim.sonTurAdet === 41 && v.postaAcik === true);
es("geçersiz dönem → null", istatistikOku({ ...ham, gun: 12 }) === null && istatistikOku(null) === null && istatistikOku([]) === null);
es("oran yoksa null", istatistikOku({ ...ham, teslim: { gonderilen: 0, oran: null } })?.teslim.oran === null);
es("en çok şehir", v ? enCokSehir(v)?.ad === "İstanbul" : false);
es("en çok şehir boş", enCokSehir({ sehirler: [] }) === null);
es("kısa sayı", sayiKisa(1284) === "1.284" && sayiKisa(12_900) === "12,9 B" && sayiKisa(1_250_000) === "1,3 Mn", [sayiKisa(1284), sayiKisa(12_900), sayiKisa(1_250_000)]);
es("oran metni", oranMetni(98.44) === "%98,44" || oranMetni(98.4) === "%98,4");
es("oran yok: %0", oranMetni(null) === "%0");
es("pay", pay(1, 3) === 33.3 && pay(5, 0) === 0);
es("temiz üst", temizUst(0) === 1 && temizUst(7) === 10 && temizUst(13) === 20 && temizUst(48) === 50 && temizUst(100) === 100, [temizUst(7), temizUst(13), temizUst(48)]);
es("gün etiketi", gunEtiketi("2026-12-19") === "19 Ara" && gunEtiketi("2026-01-01").startsWith("1 Oca"), gunEtiketi("2026-12-19"));

console.log(`bülten istatistik: ${ok} ok${kalan ? `, ${kalan} KALDI` : ""}`);
if (kalan) process.exit(1);
