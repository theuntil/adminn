/** Ekibe davet akışı (30y): adımlar, denetimler */
import {
  davetAdimlari, davetEpostaHatasi, davetIlerleme, davetIzinleri, davetIzinOzeti, davetKisiDurumu, davetKisiMetni,
  davetKisisiOku, davetYerelHatasi, ILK_IZIN, ilkRol, izinAdimiVar, ROL_SIMGESI, verilebilirMi,
} from "./davet-akisi";

let gecti = 0, kaldi = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  const ok = JSON.stringify(a) === JSON.stringify(b);
  if (ok) gecti++; else { kaldi++; console.log("  ✗", ad, "→", JSON.stringify(a), "beklenen", JSON.stringify(b)); }
};

es("posta sunucusu yokken 3 adım (kurumsal adım yok)", davetAdimlari(false), ["eposta", "rol", "bitti"]);
es("posta sunucusu varken 4 adım", davetAdimlari(true), ["eposta", "rol", "posta", "bitti"]);
es("boş e-posta", davetEpostaHatasi("  "), "E-posta adresini yaz.");
es("geçersiz e-posta", davetEpostaHatasi("ayse@"), "Geçerli bir e-posta adresi yaz.");
es("geçerli e-posta (boşluklu)", davetEpostaHatasi("  ayse@ornek.com "), null);
es("çok uzun e-posta", davetEpostaHatasi(`${"a".repeat(250)}@x.com`), "Geçerli bir e-posta adresi yaz.");
es("yerel ad: Türkçe harf", davetYerelHatasi("ayşe")?.startsWith("Yalnız İngilizce"), true);
es("yerel ad: alınmış (büyük/küçük harf)", davetYerelHatasi("Haber", ["haber", "ihbar"]), "Bu adres kullanımda; başka bir ad yaz.");
es("yerel ad: geçerli", davetYerelHatasi("ayse.kaya", ["haber"]), null);
es("ilerleme: 1/3", Math.round(davetIlerleme(0, 3) * 100), 33);
es("ilerleme: son adım tam", davetIlerleme(3, 4), 1);
es("ilk rol: istenen", ilkRol(["editor", "yazar"], "editor"), "editor");
es("ilk rol: istenen yoksa Yazar", ilkRol(["editor", "yazar"], "sahip"), "yazar");
es("ilk rol: Yazar yoksa ilki", ilkRol(["analist", "editor"]), "analist");
es("ilk rol: liste boş", ilkRol([]), "");
es("yerleşik rollerin simgesi", ["sahip", "yonetici", "editor", "yazar", "moderator", "reklam", "analist"].every((k) => !!ROL_SIMGESI[k]), true);

/* 73 · izin adımı, kişiye özel izinler, kayıtlı kişi */
es("yazarda izin adımı (posta yok)", davetAdimlari(false, true), ["eposta", "rol", "izin", "bitti"]);
es("yazarda izin + posta", davetAdimlari(true, true), ["eposta", "rol", "izin", "posta", "bitti"]);
es("izin adımı yalnız yazar", [izinAdimiVar("yazar"), izinAdimiVar("editor"), izinAdimiVar("yonetici")], [true, false, false]);
es("öntanım: fark yok (rolün izinleri)", davetIzinleri(ILK_IZIN), []);
es("doğrudan yayın + tüm site + başkaları + yorum kapalı + medya", davetIzinleri({ yayin: "dogrudan", istatistik: "hepsi", baskalari: true, yorum: false, medya: true }), [
  { izin: "haber.yayinla", kapsam: "kendi" }, { izin: "istatistik.gor", kapsam: "hepsi" }, { izin: "haber.yaz", kapsam: "hepsi" },
  { izin: "yorum.yonet", kapsam: "yok" }, { izin: "medya.yonet", kapsam: "hepsi" }]);
es("istatistik kapalı", davetIzinleri({ ...ILK_IZIN, istatistik: "yok" }), [{ izin: "istatistik.gor", kapsam: "yok" }]);
es("özet çipleri", davetIzinOzeti({ ...ILK_IZIN, yayin: "dogrudan", medya: true }), ["Doğrudan yayınlar", "Kendi istatistiği", "Medya kitaplığı"]);
es("verilebilir: kendi kapsamlı izni kendi olarak verir, tümünü veremez", [
  verilebilirMi({ "istatistik.gor": "kendi" }, "istatistik.gor", "kendi"), verilebilirMi({ "istatistik.gor": "kendi" }, "istatistik.gor", "hepsi"),
  verilebilirMi({}, "medya.yonet", "hepsi"), verilebilirMi({ "haber.yayinla": "hepsi" }, "haber.yayinla", "kendi")], [true, false, false, true]);
const kisi = davetKisisiOku({ var: true, id: "u1", ad: "Ayşe", kullanici_adi: "ayse", avatar_key: null, avatar_url: null, aktif: true,
  ben: false, roller: [], bekleyen_davet: false, eposta_maske: "a•••@ornek.com" });
es("kişi okundu", kisi?.epostaMaske, "a•••@ornek.com");
es("hesap yoksa kişi yok", davetKisisiOku({ var: false }), null);
es("istek gider", kisi ? davetKisiDurumu(kisi) : null, "istek");
es("ekipteki kişi", kisi ? davetKisiDurumu({ ...kisi, roller: [{ kod: "yonetici", ad: "Yönetici" }] }) : null, "ekipte");
es("ekipteki kişinin metni", kisi ? davetKisiMetni({ ...kisi, roller: [{ kod: "yonetici", ad: "Yönetici" }] }).includes("Yönetici") : null, true);
es("kendi hesabı", kisi ? davetKisiDurumu({ ...kisi, ben: true }) : null, "kendi");
es("askıdaki hesap", kisi ? davetKisiDurumu({ ...kisi, aktif: false }) : null, "askida");

console.log(`davet akışı: ${gecti}/${gecti + kaldi}`);
if (kaldi) process.exit(1);
