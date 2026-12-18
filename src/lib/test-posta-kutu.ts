/* yama 306 · 317i (30s): web postası — köprü yanıtlarını okuma ve yazma kararları */
import {
  alicilarCoz, alinti, ekHatasi, gonderimHatasi, iletKonusu, iletiBelgesi, iletiOku, iletilerOku, iletmeBlogu, klasorlerOku, klasorSirasi,
  kopruDurumuOku, kotaOku, postaZamani, yanitAlicilari, yanitKonusu,
} from "./posta-kutu";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

/* 1) klasörler */
const kl = klasorlerOku({ klasorler: [
  { id: "k9", ad: "Projeler", ust: null, rol: null, toplam: 3, okunmamis: 1, sira: 0 },
  { id: "t", ad: "Trash", rol: "trash", toplam: 2 },
  { id: "a", ad: "Inbox", rol: "inbox", toplam: 10, okunmamis: 4 },
  { id: "k10", ad: "2026", ust: "k9", rol: null, sira: 1 },
  { id: "s", ad: "Sent Items", rol: "sent" },
  { id: "d", ad: "Drafts", rol: "drafts" },
  { id: "j", ad: "Junk Mail", rol: "junk" },
  { id: "../x", ad: "kötü" }, { id: "y", ad: "Yetim", ust: "yok-ust" }, { id: "z", ad: "Döngü", ust: "z" },
] });
es("bozuk kimlik düşer", kl.length, 9);
const sira = klasorSirasi(kl);
es("gezinti sırası: özel klasörler Türkçe adla, sonra kişisel ağaç", sira.map((x) => `${x.ad}:${x.derinlik}`),
  ["Gelen kutusu:0", "Taslaklar:0", "Gönderilenler:0", "Spam:0", "Çöp kutusu:0", "Döngü:0", "Projeler:0", "2026:1", "Yetim:0"]);

/* 2) iletiler */
const l = iletilerOku({ iletiler: [
  { id: "m1", klasorler: ["a"], konu: "Düzeltme", kimden: { ad: "Okur", adres: "okur@x.com" }, kime: [{ adres: "haber@ornek.com" }],
    tarih: "2026-12-10T09:00:00Z", okunmadi: true, yildizli: false, ekli: true, boyut: 1200 },
  { id: "", konu: "kimliksiz" }, { id: "m2", kime: "bozuk" },
], sayfalama: { sayfa: 2, adet: 50, toplam: 120, sayfa_sayisi: 3 } });
es("iletiler", l.iletiler.map((m) => m.id), ["m1", "m2"]);
es("sayfalama (eski köprü: devamı sayfa numarasından)", l.sayfalama, { sayfa: 2, adet: 50, toplam: 120, sayfaSayisi: 3, devami: true });
es("sayfalama (30y: köprü devamı söyler)", iletilerOku({ iletiler: [], sayfalama: { sayfa: 1, adet: 50, toplam: 51, sayfa_sayisi: 2, devami: false } }).sayfalama.devami, false);
es("ileti özet alanları", [l.iletiler[0]!.okunmadi, l.iletiler[0]!.ekli, l.iletiler[1]!.kime], [true, true, []]);

/* 3) ileti ayrıntısı */
const i = iletiOku({ ileti: { id: "m1", konu: "Düzeltme", kimden: { adres: "okur@x.com" }, kime: [], cc: [],
  ekler: [{ id: "blob_1", ad: "fatura.pdf", tur: "application/pdf", boyut: 5, satir_ici: false }, { id: "../x", ad: "kötü" }],
  mesaj_id: "<a@b>", referanslar: ["<x@y>"] }, metin: "Merhaba", html: "<p>Merhaba</p>", uzak_gorsel: true });
es("ileti: ekler süzülür", i?.ileti.ekler.map((e) => e.ad), ["fatura.pdf"]);
es("ileti: mesaj kimliği, uzak görsel", [i?.ileti.mesajId, i?.uzakGorsel, i?.metin], ["<a@b>", true, "Merhaba"]);
es("ileti: bozuk", iletiOku({ ileti: { id: "" } }), null);

/* 4) kota ve durum */
es("kota", kotaOku({ kota: { kullanilan: 10, sinir: 100, destekli: true } }), { kullanilan: 10, sinir: 100, destekli: true });
es("kota: sınır 0 → null", kotaOku({ kota: { kullanilan: 10, sinir: 0, destekli: true } })?.sinir, null);
es("durum", kopruDurumuOku({ adres: "haber@ornek.com", salt_okunur: true, baskasinin: true, imza: null, web_postasi: true, tur: "grup" }),
  { adres: "haber@ornek.com", saltOkunur: true, baskasinin: true, bitis: null, gorunenAd: null, imza: null, webPostasi: true, tur: "grup" });

/* 5) yazma */
es("alıcılar: ad<adres>, tekrar, hatalı", alicilarCoz("Ayşe <Ayse@Ornek.com>, ayse@ornek.com; yanlis, b@c.org"),
  { adresler: ["ayse@ornek.com", "b@c.org"], hatali: ["yanlis"] });
es("konu önekleri", [yanitKonusu("Re: x"), yanitKonusu("Düzeltme"), iletKonusu("Fwd: x"), iletKonusu("Düzeltme")],
  ["Re: x", "Re: Düzeltme", "Fwd: x", "İlt: Düzeltme"]);
const m1 = l.iletiler[0]!;
es("alıntı", alinti(m1, "Bugün 12:00", "a\nb"), "\n\nBugün 12:00 tarihinde Okur <okur@x.com> yazdı:\n> a\n> b");
es("iletme bloğu", iletmeBlogu(m1, "Bugün 12:00", "metin").includes("Kimden: Okur <okur@x.com>"), true);
const gelen = { ...m1, kime: [{ ad: null, adres: "haber@ornek.com" }, { ad: null, adres: "diger@ornek.com" }], cc: [{ ad: null, adres: "cc@x.com" }] };
es("yanıtla: gönderene", yanitAlicilari(gelen, "haber@ornek.com", false), { kime: ["okur@x.com"], cc: [] });
es("hepsini yanıtla: kendisi hariç", yanitAlicilari(gelen, "haber@ornek.com", true), { kime: ["okur@x.com"], cc: ["diger@ornek.com", "cc@x.com"] });
const giden = { ...m1, kimden: { ad: null, adres: "haber@ornek.com" }, kime: [{ ad: null, adres: "okur@x.com" }] };
es("kendi gönderdiğine yanıt: alıcılara", yanitAlicilari(giden, "Haber@Ornek.com", false), { kime: ["okur@x.com"], cc: [] });
es("ek: çalıştırılabilir, sayı, boyut", [ekHatasi([{ ad: "a.pdf.exe", boyut: 1 }]) !== null, ekHatasi(Array.from({ length: 21 }, () => ({ ad: "a.txt", boyut: 1 }))),
  ekHatasi([{ ad: "a.zip", boyut: 21 * 1024 * 1024 }]), ekHatasi([{ ad: "a.pdf", boyut: 10 }])],
  [true, "En çok 20 ek", "Ekler toplam 20 MB'ı geçemez", null]);
es("gönderim denetimi", [
  gonderimHatasi({ kime: "", cc: "", bcc: "", metin: "x", ekSayisi: 0, imza: "" }),
  gonderimHatasi({ kime: "a@b.com", cc: "yanlis", bcc: "", metin: "x", ekSayisi: 0, imza: "" }),
  gonderimHatasi({ kime: "a@b.com", cc: "", bcc: "", metin: "\n\n—\nimza", ekSayisi: 0, imza: "\n\n—\nimza" }),
  gonderimHatasi({ kime: "a@b.com", cc: "", bcc: "", metin: "\n\n—\nimza", ekSayisi: 1, imza: "\n\n—\nimza" }),
], ["En az bir alıcı yaz", "Geçersiz adres: yanlis", "Posta boş", null]);

/* 6) zaman ve belge */
const simdi = new Date(2026, 11, 10, 15, 0);
es("zaman: bugün ve dün", [postaZamani(new Date(2026, 11, 10, 9, 5).toISOString(), simdi).uzun.startsWith("Bugün"),
  postaZamani(new Date(2026, 11, 9, 9, 5).toISOString(), simdi).kisa], [true, "Dün"]);
es("zaman: geçersiz", postaZamani("x"), { kisa: "", uzun: "" });
const b1 = iletiBelgesi('<img data-kb-src="https://iz.example/p.gif">');
const b2 = iletiBelgesi('<img data-kb-src="https://iz.example/p.gif?a=1&amp;b=2"><img data-kb-src="https://iz.example/yok.gif"><img data-kb-src="https://iz.example/kotu.gif">',
  { "https://iz.example/p.gif?a=1&b=2": "data:image/gif;base64,R0lGODlh", "https://iz.example/kotu.gif": "javascript:alert(1)" });
es("belge (39): uzak görsel istenmeden yüklenmez; istenince bot üzerinden data: adresi (kaçış çözülür), gelmeyen ve bozuk boş kalır; uzak adrese hiç izin yok",
  [b1.includes(' src="https://'), b2.includes(' src="data:image/gif;base64,R0lGODlh"'), b2.includes('data-kb-src="https://iz.example/yok.gif"'),
    b2.includes("javascript:"), b2.includes(' src="https://'), b1.includes("img-src data:\""), b2.includes("img-src data:\"")],
  [false, true, true, false, false, true, true]);
es("belge: betik yok (CSP default-src none)", b1.includes("default-src 'none'"), true);

console.log(`\nweb postası: ${ok} ok, ${hata} hata`);
if (hata) process.exit(1);
