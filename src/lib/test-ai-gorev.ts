/* 36: yapay zekâ görevleri (okuma, sürükle-bırak sırası) ve piyasa kataloğu (MarketCore listesi) */
import { gorevListesiOku, haberGorevleriOku, tasi, type Gorev } from "./ai-gorev";
import { gorunenSiniflar, mcKatalogOku, mcTeklifOku, sembolleriOku } from "./piyasa-gosterim";
import { hizmetGorunur } from "./hizmet-gorunum";

let ok = 0, hata = 0;
const es = (ad: string, k: boolean, ek?: unknown) => { if (k) ok++; else { hata++; console.log("BAŞARISIZ:", ad, ek ?? ""); } };

const L = gorevListesiOku({ gorevler: [
  { id: "cocuk", tur: "cocuk", ad: "Çocuk", grup: "zorunlu", aktif: true, sira: 10, sistem: true, son: { durum: "tamamlandi", an: "2026-12-13T10:00:00Z" } },
  { id: "onem", tur: "onem", ad: "Önem", grup: "zorunlu", aktif: true, sira: 20, sistem: true },
  { id: "ceviri:fr", tur: "ceviri", ad: "Fransızca", grup: "istege_bagli", aktif: true, sira: 30, hedef_dil: "fr" },
  { id: "x", tur: "bilinmez", ad: "?" },
], diller: [{ kod: "fr", ad: "Fransızca", durum: "taslak" }], acik: true });
es("okuma: bilinmeyen tür atılır", L.gorevler.length === 3 && L.acik && L.diller[0]?.kod === "fr");
es("son durum okunur", L.gorevler[0]?.son?.durum === "tamamlandi" && L.gorevler[1]?.son === null);
const g = L.gorevler as Gorev[];
const t1 = tasi(g, "ceviri:fr", "zorunlu", "onem");
es("sürükle: zorunlu gruba, önem'in önüne", t1.map((x) => `${x.id}:${x.grup}`).join(",") === "cocuk:zorunlu,ceviri:fr:zorunlu,onem:zorunlu", t1.map((x) => x.id));
const t2 = tasi(g, "cocuk", "istege_bagli", null);
es("sürükle: isteğe bağlının sonuna", t2.map((x) => x.id).join(",") === "onem,ceviri:fr,cocuk" && t2[2]?.grup === "istege_bagli", t2.map((x) => x.id));
const H = haberGorevleriOku({ acik: true, gorevler: [{ id: "onem", tur: "onem", ad: "Önem", grup: "zorunlu", aktif: true, son: { durum: "tamamlandi", an: null, guncel: false } }],
  gecmis: [{ id: 5, gorev: "onem", ad: "Önem", durum: "basarisiz", tetik: "elle", hata: "x", sure_ms: 1200 }, { id: 6, gorev: "?", durum: "uydurma" }] });
es("haber görevleri: güncel değil bilgisi ve geçmiş", H.gorevler[0]?.son?.guncel === false && H.gecmis.length === 1 && H.gecmis[0]?.tetik === "elle" && H.gecmis[0]?.sureMs === 1200);

const satirlar = [
  { tur: "katalog", veri: { siniflar: [{ tur: "forex", ad: "Döviz", adet: 2 }, { tur: "bos", ad: "Boş", adet: 0 }],
    data: [{ s: "USDTRY", n: "Dolar", k: "USD/TRY", t: "forex", l: "https://cdn/usd.svg" }, { s: "EURUSD", n: "Euro/Dolar", k: "EUR/USD", t: "forex", l: "javascript:x" },
      { s: "THYAO", n: "THY", k: "THYAO", t: "bist" }, { s: "kötü sembol", t: "forex" }] } },
  { tur: "teklif", veri: { data: [{ symbol: "EURUSD", price: 1.08, changePercent: 0.2 }, { symbol: "YOK", price: null }] } },
];
const K = mcKatalogOku(satirlar);
es("katalog: bozuk sembol ve güvensiz logo atılır", K?.semboller.length === 3 && K.semboller[1]?.logo === null && K.semboller[0]?.logo === "https://cdn/usd.svg");
es("katalog: sembolsüz sınıf yok, listede olmayan sınıf eklenir", K?.siniflar.map((c) => c.tur).join(",") === "forex,bist", K?.siniflar);
const T = mcTeklifOku(satirlar);
es("teklif: yalnız fiyatlılar", T.size === 1 && T.get("EURUSD")?.deger === 1.08);
es("sınıf seçimi: kayıtlı yoksa hepsi", K ? gorunenSiniflar(K, null).join(",") === "forex,bist" && gorunenSiniflar(K, ["bist"]).join(",") === "bist" : false);
const S = sembolleriOku([{ key: "EURUSD", label: "EUR/USD", source: "marketcore", sinif: "forex" }, { key: "EURUSD=X", label: "Euro", source: "yahoo" }, { key: "eurusd", label: "x", source: "marketcore" }]);
es("seçimler: MarketCore sembolü ayrı kimlik, aynısı iki kez yok", S.length === 2 && S[0]?.sinif === "forex" && S[1]?.source === "yahoo", S);
es("servis görünümü: yazılmayan yer açık", hizmetGorunur({ weather: { haber: false } }, "weather", "ana_sayfa") && !hizmetGorunur({ weather: { haber: false } }, "weather", "haber"));

console.log(`yapay zekâ görevleri ve piyasa listesi: ${ok} ok, ${hata} hata`);
if (hata) process.exit(1);
