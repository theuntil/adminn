/* yama 315: ekip, roller ve davetler — sunucu yanıtlarını okuma ve ekran kararları */
import {
  ekipOku, rollerOku, davetlerOku, izinGruplari, izinDegis, izinlerEsit, rolKumesiDegisti,
  rolKoduOner, rolKoduCoz,
} from "./ekip";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

/* 1) admin_ekip */
const ekip = ekipOku([
  { id: "u1", ad: "Ece", kullanici_adi: "ece", eposta: "ece@x.test", roller: [{ kod: "sahip", ad: "Sahip" }], aktif: true,
    mfa: true, ben: true, kurucu: true, sahip: true, yonetilebilir: false },
  { id: "u2", ad: "", kullanici_adi: "mod", roller: [{ kod: "moderator", ad: "Moderatör" }, { bozuk: 1 }], aktif: false, yonetilebilir: true },
  { ad: "kimliksiz" }, "bozuk",
]);
es("ekip iki satır", ekip.length, 2);
es("ad yoksa kullanıcı adı", ekip[1]!.ad, "mod");
es("bozuk rol düşer", ekip[1]!.roller, [{ kod: "moderator", ad: "Moderatör" }]);
es("askıda", ekip[1]!.aktif, false);
es("ekip yanıtı dizi değilse boş", ekipOku({ hata: 1 }), []);

/* 2) admin_roller */
const ro = rollerOku({
  roller: [
    { kod: "sahip", ad: "Sahip", sistem: true, iki_adim: "kayitliysa", izinler: { "ayar.yonet": "hepsi" }, kisi: 1, atanabilir: true, duzenlenebilir: false },
    { kod: "yonetici", ad: "Yönetici", sistem: true, iki_adim: "zorunlu", izinler: {}, kisi: 2, atanabilir: true, duzenlenebilir: true },
    { kod: "y", ad: "Y", iki_adim: "garip", izinler: { "haber.yaz": "kendi", "x.y": "tam" } },
  ],
  izinler: [
    { kod: "haber.yaz", grup: "İçerik", ad: "Haber yaz", kapsamli: true },
    { kod: "rol.yonet", grup: "Kullanıcılar", ad: "Roller", yalniz_sahip: true },
    { kod: "haber.yayinla", grup: "İçerik", ad: "Yayınla" },
  ],
  sahip_sayisi: 1, iki_adim_genel: false, rol_yonetebilir: true, ben_sahip: true,
});
es("roller", ro.roller.map((r) => r.kod), ["sahip", "yonetici", "y"]);
es("bilinmeyen iki adım serbest", ro.roller[2]!.ikiAdim, "serbest");
es("bilinmeyen kapsam düşer", ro.roller[2]!.izinler, { "haber.yaz": "kendi" });
es("gruplar katalog sırasıyla", izinGruplari(ro.izinler).map((g) => [g.grup, g.izinler.map((i) => i.kod)]),
  [["İçerik", ["haber.yaz", "haber.yayinla"]], ["Kullanıcılar", ["rol.yonet"]]]);
es("yalnız sahip izni", ro.izinler[1]!.yalnizSahip, true);

/* 3) uyarılar: tek sahip, sahip iki adımı zorunlu değil (yönetici zorunlu) */

/* 4) izin matrisi */
const iz = izinDegis({ "haber.yaz": "kendi" }, "haber.yaz", "hepsi");
es("kapsam değişir", iz, { "haber.yaz": "hepsi" });
es("kapatılır", izinDegis(iz, "haber.yaz", null), {});
es("eşit (sıra önemsiz)", izinlerEsit({ a: "hepsi", b: "kendi" }, { b: "kendi", a: "hepsi" }), true);
es("kapsam farkı", izinlerEsit({ a: "hepsi" }, { a: "kendi" }), false);
es("rol kümesi aynı", rolKumesiDegisti(["a", "b"], ["b", "a"]), false);
es("rol kümesi değişti", rolKumesiDegisti(["a"], ["a", "b"]), true);

/* 5) davetler */
const dv = davetlerOku([{ id: "d1", eposta: "a@x.test", rol_kodu: "moderator", rol_adi: "Moderatör", durum: "bekliyor",
  gonderim_sayisi: 2, mail: { durum: "failed", hata: "SMTP" } }, { eposta: "kimliksiz" }]);
es("davet", dv.map((d) => [d.rolKodu, d.rolAdi, d.gonderimSayisi, d.posta?.hata]), [["moderator", "Moderatör", 2, "SMTP"]]);
es("davet: eski yanıtta kişi ve izin yok", dv.map((d) => [d.mevcut, d.kisi, d.izinler]), [[false, null, []]]);
const dv2 = davetlerOku([{ id: "d2", eposta: "b@x.test", rol_kodu: "yazar", rol_adi: "Yazar", durum: "bekliyor", mevcut_hesap: true,
  kisi: { var: true, id: "u2", ad: "Ali", kullanici_adi: "ali", aktif: true, ben: false, roller: [] },
  izinler: [{ izin: "haber.yayinla", kapsam: "kendi", ad: "Haber yayınlama", metin: "Haber yayınlama (kendi)" }, { metin: 5 }] }]);
es("davet: kayıtlı hesaba istek", dv2.map((d) => [d.mevcut, d.kisi?.ad, d.izinler]), [[true, "Ali", ["Haber yayınlama (kendi)"]]]);

/* 6) kod önerisi ve eski adlar */
es("kod önerisi", rolKoduOner("Muhasebe Müdürü"), "muhasebe_muduru");
es("kod önerisi rakamla başlamaz", rolKoduOner("2. Editör"), "editor");
es("kısa ad", rolKoduOner("A"), "");
es("eski ad Editör", rolKoduCoz("Editör"), "editor");
es("eski ad Admin", rolKoduCoz("Admin"), "yonetici");
es("kod aynen", rolKoduCoz("muhasebe"), "muhasebe");
es("bozuk ad yazar", rolKoduCoz("Bilinmez Rol!"), "yazar");

console.log(`\nekip ve roller: ${ok} ok, ${hata} hata\n`);
if (hata > 0) process.exit(1);
export {};
