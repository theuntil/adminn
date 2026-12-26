/* 52 · Web tanıtımı yardımcılarının sınavı — tsx src/lib/test-web-tanitimi.ts */
import { basHarf, baslikSatirlari, blokBaslikSatirlari, magazaListesi, tanitimDurumu, uygulamaAdi, VARSAYILAN_BLOK_BASLIGI } from "./web-tanitimi";

let gecti = 0;
let kaldi = 0;
function es(ad: string, kosul: boolean, ek?: unknown): void {
  if (kosul) { gecti++; return; }
  kaldi++;
  console.log(`  ✗ ${ad}`, ek ?? "");
}

const m = magazaListesi({ ios: " https://apps.apple.com/app/x ", android: "", huawei: "appgallery.huawei.com/app/1" });
es("mağaza: boş olmayanlar, sıra sabit", m.map((x) => x.k).join(",") === "ios,huawei", m);
es("mağaza: hiçbiri yoksa boş", magazaListesi({}).length === 0 && magazaListesi({ ios: "   ", android: null }).length === 0);

es("başlık: boşsa satır yok", baslikSatirlari("  ").length === 0 && baslikSatirlari(null).length === 0);
es("57: blok başlığı boşsa öntanımlı başlık (sitedeki gibi)", blokBaslikSatirlari(" ").join("|") === VARSAYILAN_BLOK_BASLIGI
  && blokBaslikSatirlari(null).join("|") === "Uygulamamızı indirin" && blokBaslikSatirlari("Haberler\\ncebinde").join("|") === "Haberler|cebinde");
es("başlık: yazılmış \\n ve gerçek satır sonu böler", baslikSatirlari("Uygulamamızı\\nindir").join("|") === "Uygulamamızı|indir"
  && baslikSatirlari("Bir\n\n İki ").join("|") === "Bir|İki");

es("ad: boşsa site adı", uygulamaAdi("  ", "Kuzeybatı Haber") === "Kuzeybatı Haber" && uygulamaAdi("Kuzey", "Site") === "Kuzey");
es("ad: ikisi de boşsa 'Uygulama'", uygulamaAdi(null, " ") === "Uygulama");
es("baş harf: Türkçe büyük harf", basHarf("ışık") === "I" && basHarf("istanbul") === "İ" && basHarf("") === "");

const a = tanitimDurumu({ site: true, reels: true, magazaVar: true });
es("durum: ikisi de açık", a.yayinda && a.metin === "Okur uygulamanızı sitede ve Reels akışında görüyor.", a);
const b = tanitimDurumu({ site: true, reels: false, magazaVar: false });
es("durum: site açık ama bağlantı yok → yayında değil, not var", !b.yayinda && b.metin.includes("mağaza bağlantısı eklenince"), b);
const c = tanitimDurumu({ site: true, reels: true, magazaVar: false });
es("durum: bağlantısız site + Reels → yalnız Reels", c.yayinda && c.metin.startsWith("Okur uygulamanızı Reels akışında görüyor."), c);
const d = tanitimDurumu({ site: false, reels: false, magazaVar: true });
es("durum: ikisi de kapalı", !d.yayinda && d.metin === "Şu an sitede de Reels akışında da görünmüyor.", d);

console.log(`web tanıtımı: ${gecti} geçti, ${kaldi} kaldı`);
if (kaldi) process.exit(1);
