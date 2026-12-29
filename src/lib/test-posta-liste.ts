/** Mail listesi (30y): satır eylemleri, kaydırma, alıcı etiketleri, öneriler, geçici satır, arka plan tazelemesi */
import { alicilarCoz, gonderimHatasi, type IletiOzeti } from "./posta-kutu";
import {
  aliciBirlestir, aliciEkle, aliciEtiketi, aliciOnerileri, aliciParcala, geciciEsi, geciciGiden, geciciMi,
  kaydirmaKarari, kaydirmaKonumu, satirEylemleri, secimDegistir, sessizBirlestir, topluEylemleri,
} from "./posta-liste";

let gecti = 0, kaldi = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  const ok = JSON.stringify(a) === JSON.stringify(b);
  if (ok) gecti++; else { kaldi++; console.log("  ✗", ad, "→", JSON.stringify(a), "beklenen", JSON.stringify(b)); }
};
const tur = (x: { sol: { tur: string } | null; sag: { tur: string } | null }) => [x.sol?.tur ?? null, x.sag?.tur ?? null];

/* satır eylemleri */
es("gelen: sil (çöp) + arşivle", tur(satirEylemleri("inbox", { saltOkunur: false })), ["cop", "arsiv"]);
es("yıldızlı/arama (rol yok): sil + arşivle", tur(satirEylemleri(null, { saltOkunur: false })), ["cop", "arsiv"]);
es("arşiv: sağa kaydırma gelen kutusu", tur(satirEylemleri("archive", { saltOkunur: false })), ["cop", "gelen"]);
es("çöp: kalıcı sil + arşivle", tur(satirEylemleri("trash", { saltOkunur: false })), ["kalici", "arsiv"]);
es("spam: kalıcı sil + arşivle", tur(satirEylemleri("junk", { saltOkunur: false })), ["kalici", "arsiv"]);
es("taslak arşivlenmez", tur(satirEylemleri("drafts", { saltOkunur: false })), ["cop", null]);
es("bu tarayıcıdaki taslak: yalnız sil", tur(satirEylemleri("drafts", { saltOkunur: false, yerelTaslak: true })), ["cop", null]);
es("salt okunur: eylem yok", tur(satirEylemleri("inbox", { saltOkunur: true })), [null, null]);

/* kaydırma */
es("eşiğin altı: geri", kaydirmaKarari(-100, 400), 0);
es("eşik (%38) sola: sil", kaydirmaKarari(-160, 400), -1);
es("eşik sağa: arşiv", kaydirmaKarari(160, 400), 1);
es("hızlı fırlatma (kısa yol)", kaydirmaKarari(-70, 400, -0.9), -1);
es("fırlatma yönü ters: geri", kaydirmaKarari(-70, 400, 0.9), 0);
es("çok kısa fırlatma: geri", kaydirmaKarari(-30, 400, -2), 0);
es("eylemi olmayan yön: geri", kaydirmaKarari(300, 400, 0, { sol: true, sag: false }), 0);
es("eylemsiz yönde direnç (en çok 48)", kaydirmaKonumu(400, 400, { sol: true, sag: false }), 48);
es("eylemli yönde parmakla", kaydirmaKonumu(-120, 400, { sol: true, sag: true }), -120);
es("tavandan sonra yumuşar (288 + 112·0,3)", Math.round(kaydirmaKonumu(-400, 400, { sol: true, sag: true })), -322);

/* alıcı etiketleri */
es("adlı adres", aliciEtiketi(" Ayşe Kaya <Ayse@Ornek.com> "), { ham: "Ayşe Kaya <Ayse@Ornek.com>", adres: "ayse@ornek.com", ad: "Ayşe Kaya", gecerli: true });
es("çıplak adres", aliciEtiketi("mehmet@ornek.com").gecerli, true);
es("geçersiz", aliciEtiketi("mehmet@").gecerli, false);
es("parçala: son parça yazılıyor", aliciParcala("a@x.com, b@y.com, c"), { etiketler: [aliciEtiketi("a@x.com"), aliciEtiketi("b@y.com")], yazilan: "c" });
es("parçala: ayırıcıyla biten metin", aliciParcala("a@x.com, ").yazilan, "");
es("birleştir: aynı adres bir kez", aliciBirlestir([aliciEtiketi("a@x.com"), aliciEtiketi("A@X.com")], "b"), "a@x.com, b");
es("birleştir: adda virgül kalmaz", aliciBirlestir([{ ham: "", adres: "a@x.com", ad: "Kaya, Ayşe", gecerli: true }]), "Kaya Ayşe <a@x.com>, ");
es("ekle: yazılan etiket olur", aliciEkle("a@x.com, b@y", ".com"), "a@x.com, b@y.com, ");
es("ekle: yapıştırılan liste (noktalı virgül, satır, boşluk)", aliciEkle("", "c@z.com; d@z.com\ne@z.com f@z.com"), "c@z.com, d@z.com, e@z.com, f@z.com, ");
es("ekle: 'Ad Soyad <adres>' bölünmez", aliciEkle("", "Ayşe Kaya <ayse@x.com>"), "Ayşe Kaya <ayse@x.com>, ");
es("gönderim denetimi etiket metnini okur", gonderimHatasi({ kime: aliciEkle("", "Ayşe Kaya <ayse@x.com>, b@y.com"), cc: "", bcc: "", metin: "Merhaba", ekSayisi: 0, imza: "" }), null);
es("alıcılar çözülür", alicilarCoz(aliciBirlestir([aliciEtiketi("Ayşe Kaya <ayse@x.com>"), aliciEtiketi("b@y.com")])).adresler, ["ayse@x.com", "b@y.com"]);
es("geçersiz etiket metinde kalır, gönderim reddeder", gonderimHatasi({ kime: aliciEkle("", "olmaz@"), cc: "", bcc: "", metin: "x", ekSayisi: 0, imza: "" }), "Geçersiz adres: olmaz@");

/* öneriler */
const rehber = [
  { ad: "Ayşe Kaya", adres: "ayse@kuzeybati.test" }, { ad: null, adres: "haber@kuzeybati.test" }, { ad: "Mehmet Ak", adres: "mehmet@kuzeybati.test" },
  { ad: "Ayşe Kaya", adres: "AYSE@kuzeybati.test" }, { ad: null, adres: "bozuk@" },
];
es("öneri: adın başı", aliciOnerileri(rehber, "ay", []).map((k) => k.adres), ["ayse@kuzeybati.test"]);
es("öneri: soyadın başı (Türkçe küçük harf)", aliciOnerileri(rehber, "KAYA", []).map((k) => k.adres), ["ayse@kuzeybati.test"]);
es("öneri: adres içinde", aliciOnerileri(rehber, "bati", []).length, 3);
es("öneri: seçilmiş hariç", aliciOnerileri(rehber, "kuzey", ["haber@kuzeybati.test"]).map((k) => k.adres), ["ayse@kuzeybati.test", "mehmet@kuzeybati.test"]);
es("öneri: boş sorgu", aliciOnerileri(rehber, " ", []), []);

/* geçici satır */
const g = geciciGiden({ kime: "Ayşe <ayse@x.com>, b@y.com, ", cc: "", konu: " Rapor ", metin: "Merhaba\n\ndünya" }, "ben@x.com", "sent-id", 3, new Date("2026-12-11T20:00:00Z"));
es("geçici satır", [g.id, geciciMi(g.id), g.konu, g.kime.map((k) => k.adres), g.onizleme, g.klasorler], ["gecici:3", true, "Rapor", ["ayse@x.com", "b@y.com"], "Merhaba dünya", ["sent-id"]]);
const gercek: IletiOzeti = { ...g, id: "M123", tarih: "2026-12-11T20:00:40Z", kime: [{ ad: null, adres: "b@y.com" }, { ad: "Ayşe", adres: "ayse@x.com" }] };
es("gerçek karşılığı bulunur", geciciEsi(g, [{ ...gercek, id: "M1", konu: "Başka" }, gercek])?.id, "M123");
es("2 dakikadan eski eşleşmez", geciciEsi(g, [{ ...gercek, tarih: "2026-12-11T19:50:00Z" }]), null);

/* arka plan tazelemesi: yüklenmiş eski sayfalar kalır */
const ozt = (id: string, dk: number): IletiOzeti => ({ ...gercek, id, tarih: new Date(Date.UTC(2026, 11, 11, 12) - dk * 60_000).toISOString() });
const eskiListe = [ozt("a", 0), ozt("b", 1), ozt("c", 2), ozt("d", 3), ozt("e", 4), ozt("gecici:1", 0)];
es("tazeleme: yeni posta başa, eski sayfa kalır", sessizBirlestir(eskiListe, [ozt("y", -1), ozt("a", 0), ozt("b", 1)], ozt("b", 1).tarih).map((m) => m.id), ["y", "a", "b", "c", "d", "e"]);
es("tazeleme: sınırın içinde silinen posta düşer", sessizBirlestir(eskiListe, [ozt("a", 0), ozt("c", 2)], ozt("c", 2).tarih).map((m) => m.id), ["a", "c", "d", "e"]);
es("tazeleme: sınır yoksa (liste tek sayfa) yalnız ilk sayfa", sessizBirlestir(eskiListe, [ozt("a", 0)], null).map((m) => m.id), ["a"]);

/* 61: toplu işlem — klasöre göre eylemler; seçim (tek, Shift ile aralık) */
const tek = { sanal: false, hepsi: false, okunmamisVar: true, okunmusVar: false };
es("toplu: gelen (okunmamış seçili)", topluEylemleri("inbox", tek), ["okundu", "arsiv", "cop"]);
es("toplu: gelen (karışık)", topluEylemleri("inbox", { ...tek, okunmusVar: true }), ["okundu", "okunmadi", "arsiv", "cop"]);
es("toplu: klasördeki tümü (ikisi de)", topluEylemleri(null, { ...tek, hepsi: true, okunmamisVar: false }), ["okundu", "okunmadi", "arsiv", "cop"]);
es("toplu: arşiv", topluEylemleri("archive", { ...tek, okunmamisVar: false, okunmusVar: true }), ["okunmadi", "gelen", "cop"]);
es("toplu: çöp ve spam: geri al + kalıcı sil", [topluEylemleri("trash", tek), topluEylemleri("junk", tek)], [["okundu", "gelen", "kalici"], ["okundu", "gelen", "kalici"]]);
es("toplu: taslaklar yalnız sil", topluEylemleri("drafts", tek), ["cop"]);
es("toplu: sanal (Yıldızlı, arama): kalıcı silme yok, tümü yok", topluEylemleri("trash", { ...tek, sanal: true, hepsi: true }), ["okundu", "arsiv", "cop"]);
const sira = ["a", "b", "c", "d", "e"];
es("seçim: tek", [...secimDegistir(new Set(), sira, "c", null, false)], ["c"]);
es("seçim: kaldır", [...secimDegistir(new Set(["c"]), sira, "c", "c", false)], []);
es("seçim: Shift aralık (aşağı)", [...secimDegistir(new Set(["b"]), sira, "d", "b", true)].sort(), ["b", "c", "d"]);
es("seçim: Shift aralık (yukarı)", [...secimDegistir(new Set(["d"]), sira, "a", "d", true)].sort(), ["a", "b", "c", "d"]);
es("seçim: Shift ile aralığı kaldır", [...secimDegistir(new Set(["a", "b", "c", "d"]), sira, "b", "d", true)].sort(), ["a"]);
es("seçim: Shift ama son yok → tek", [...secimDegistir(new Set(), sira, "e", null, true)], ["e"]);
es("seçim: listede olmayan son → tek", [...secimDegistir(new Set(["x"]), sira, "b", "x", true)].sort(), ["b", "x"]);

console.log(`mail listesi: ${gecti}/${gecti + kaldi}`);
if (kaldi) process.exit(1);
