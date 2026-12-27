/** 73 · Ekip daveti kabulü: davet yolu, oturum eşleşmesi, izin metinleri */
import { davetIzinMetinleri, davetYoluAnahtari, oturumDavetinMi } from "./davet-kabul";

let gecti = 0, kaldi = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  const ok = JSON.stringify(a) === JSON.stringify(b);
  if (ok) gecti++; else { kaldi++; console.log("  ✗", ad, "→", JSON.stringify(a), "beklenen", JSON.stringify(b)); }
};
const t = "a".repeat(64);
es("davet yolu", davetYoluAnahtari(`/davet/${t}`), t);
es("davet yolu: sorgu ya da ek yol yok", [davetYoluAnahtari(`/davet/${t}?x=1`), davetYoluAnahtari(`/davet/${t}/x`), davetYoluAnahtari(`//davet/${t}`)], [null, null, null]);
es("davet yolu: büyük harf ya da kısa anahtar yok", [davetYoluAnahtari(`/davet/${"A".repeat(64)}`), davetYoluAnahtari("/davet/abc")], [null, null]);
es("davet yolu: boş", [davetYoluAnahtari(null), davetYoluAnahtari("/")], [null, null]);
es("oturum davetin", oturumDavetinMi(" Ayse@Ornek.com ", "ayse@ornek.com"), true);
es("oturum başka hesap", oturumDavetinMi("ali@ornek.com", "ayse@ornek.com"), false);
es("oturum yok", [oturumDavetinMi(null, "a@b.c"), oturumDavetinMi("a@b.c", "")], [false, false]);
es("izin metinleri", davetIzinMetinleri([{ metin: "Haber yayınlama (kendi)" }, { metin: 3 }, null, { metin: "  " }]), ["Haber yayınlama (kendi)"]);
es("izin metinleri: dizi değil", davetIzinMetinleri({ metin: "x" }), []);
console.log(`davet kabulü: ${gecti}/${gecti + kaldi}`);
if (kaldi) process.exit(1);
