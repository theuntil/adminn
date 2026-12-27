/* Tur 61–62: panel rengi — jetonlar, karşıtlık, ölçek, doğrulama, önbellek, ilk boyama betiği (kurumun rengi) */
import {
  HAZIR_RENKLER, JETON_ADLARI, gorunumBetigi, hesaplananRgb, jetonlar, karsitlik, onbellekOku, onbellekYap, renkGecerli, renkNormalle,
  temaGecerli, vurguKoyuMu,
} from "./panel-renk";

let gec = 0, kal = 0;
function check(ad: string, kosul: boolean, ek?: unknown) {
  if (kosul) { gec++; console.log("  ok  ", ad); } else { kal++; console.log("  KALDI", ad, ek ?? ""); }
}

/* öntanımlı yeşil: bugünkü panelin renkleri birebir (biçimlerdeki yedek değerler) */
const y = jetonlar("yesil");
check("yeşil birebir", y["--kb-ana"] === "#163300" && y["--kb-vurgu"] === "#9FE870" && y["--kb-vurgu-hover"] === "#80E142" && y["--kb-yumusak"] === "#E2F6D5"
  && y["--kb-notr"] === "#EDF0EA" && y["--kb-ana-rgb"] === "22,51,0" && y["--kb-vurgu-rgb"] === "159,232,112");
check("yeşil: seri ve ölçek bugünküyle aynı", y["--kb-seri"] === "#2F7D12" && y["--kb-yumusak-rgb"] === "226,246,213"
  && ["#DCEFD0", "#B9E39B", "#8FD45F", "#4E9A22", "#163300"].every((h, i) => y[`--kb-olcek-${i + 1}` as "--kb-olcek-1"] === h));
check("boş/geçersiz → yeşil", jetonlar(null) === y && jetonlar("") === y && jetonlar("mor") === y && jetonlar("#12") === y);

/* her hazır renk ve örnek özel renkler: bütün jetonlar, okunur karşıtlık */
const ornekler = [...HAZIR_RENKLER.map((r) => r.kod as string), "#7c5cff", "#1e3a8a", "#000000", "#ffffff", "#22c55e", "#f59e0b", "#808080", "#ff0000", "#00ffff"];
for (const r of ornekler) {
  const j = jetonlar(r);
  const tam = JETON_ADLARI.every((ad) => typeof j[ad] === "string" && /^(#[0-9A-F]{6}|\d{1,3},\d{1,3},\d{1,3})$/i.test(j[ad]));
  check(`${r}: bütün jetonlar`, tam, j);
  check(`${r}: vurgu üstünde yazı ≥ 4,5`, karsitlik(j["--kb-vurgu-metin"], j["--kb-vurgu"]) >= 4.5, karsitlik(j["--kb-vurgu-metin"], j["--kb-vurgu"]));
  check(`${r}: beyaz üstünde mürekkep ≥ 7`, karsitlik(j["--kb-ana"], "#FFFFFF") >= 7, karsitlik(j["--kb-ana"], "#FFFFFF"));
  check(`${r}: koyu zeminde vurgu yazısı ≥ 4,5`, karsitlik(j["--kb-vurgu-yazi"], j["--kb-ana"]) >= 4.5, [j["--kb-vurgu-yazi"], j["--kb-ana"]]);
  check(`${r}: vurgu beyaz yüzeyden ayrışır`, karsitlik(j["--kb-vurgu"], "#FFFFFF") >= 1.2, j["--kb-vurgu"]);
  const isik = (h: string) => { const [a, b, c] = [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * a! + 0.7152 * b! + 0.0722 * c!; };
  const olc = [1, 2, 3, 4, 5].map((k) => j[`--kb-olcek-${k}` as "--kb-olcek-1"]);
  check(`${r}: ölçek açıktan koyuya`, olc.every((h, k) => k === 0 || isik(h) < isik(olc[k - 1]!)), olc);
  check(`${r}: seri beyaz üstünde ≥ 3`, karsitlik(j["--kb-seri"], "#FFFFFF") >= 3, j["--kb-seri"]);
  check(`${r}: yumusak-rgb yumusakla aynı`, j["--kb-yumusak-rgb"] === [1, 3, 5].map((k) => parseInt(j["--kb-yumusak"].slice(k, k + 2), 16)).join(","));
  check(`${r}: açık tonlar açık`, ["--kb-yumusak", "--kb-acik", "--kb-sec", "--kb-notr", "--kb-notr-acik"].every((ad) => karsitlik(j[ad as "--kb-notr"], "#FFFFFF") < 1.5));
}
const sb = jetonlar("siyahbeyaz");
check("siyah/beyaz: düğme siyah, yazısı beyaz, vurgu koyu", sb["--kb-vurgu"] === "#0E0F0C" && sb["--kb-vurgu-metin"] === "#FFFFFF" && vurguKoyuMu(sb));
check("renkli hazırlar: vurgu açık (koyu temada geri çevrilir)", HAZIR_RENKLER.filter((r) => r.kod !== "siyahbeyaz").every((r) => !vurguKoyuMu(jetonlar(r.kod))));
check("koyu özel renk: yazı beyaz", vurguKoyuMu(jetonlar("#1e3a8a")) && vurguKoyuMu(jetonlar("#000000")));

/* doğrulama: veritabanıyla aynı kural */
check("geçerli renkler", [null, "yesil", "siyahbeyaz", "pembe", "#a1b2c3"].every(renkGecerli));
check("geçersiz renkler", ["", "Yesil", "#A1B2C3", "#abc", "red", "url(x)", "#a1b2c3;", 5, undefined].every((x) => !renkGecerli(x)));
check("normalleştirme", renkNormalle(" #A1B2C3 ") === "#a1b2c3" && renkNormalle("abc") === "#aabbcc" && renkNormalle("Pembe") === "pembe" && renkNormalle("javascript:") === null);
check("tema", temaGecerli("acik") && temaGecerli("koyu") && !temaGecerli("dark") && !temaGecerli(null));
check("hesaplanan rgb", hesaplananRgb("#9FE870") === "rgb(159, 232, 112)");

/* önbellek: yalnız bilinen adlar ve renk değerleri */
const o = onbellekYap("pembe", "koyu");
check("önbellek gidiş-dönüş", JSON.stringify(onbellekOku(JSON.stringify(o))) === JSON.stringify(o) && o.koyu === false && o.tema === "koyu" && o.k === false);
const ok = onbellekYap("pembe", "koyu", true);
check("önbellek: kişisel bayrağı", ok.k === true && onbellekOku(JSON.stringify(ok))?.k === true);
const bozuk = { ...o, j: { ...o.j, "--kb-ana": "red;background:url(//kotu)" } };
check("önbellek: zararlı değer yok sayılır", onbellekOku(JSON.stringify(bozuk)) === null);
check("önbellek: bozuk/eski", [null, "", "{", "null", JSON.stringify({ ...o, s: 1 }), JSON.stringify({ ...o, tema: "dark" })].every((x) => onbellekOku(x) === null));

/* ilk boyama betiği: sözdizimi geçerli; yalnız doğrulanan değerleri yazar; tema koyuysa süzgeç */
const betik = gorunumBetigi();
const betikMavi = gorunumBetigi("mavi");
let sozdizimi = true;
try { new Function(betik); new Function(betikMavi); } catch { sozdizimi = false; }
check("betik sözdizimi", sozdizimi);
check("betik: kurum rengi doğrulanır", gorunumBetigi("</script><script>alert(1)") === betik && gorunumBetigi("javascript:x") === betik && !betikMavi.includes("</"));
const calistir = (ham: string | null, b = betik) => {
  const ozellik: Record<string, string> = {}, nitelik: Record<string, string> = {};
  const belge = { documentElement: { style: { setProperty: (k: string, v: string) => { ozellik[k] = v; }, background: "", filter: "" }, setAttribute: (k: string, v: string) => { nitelik[k] = v; } } };
  const depo = { getItem: () => ham };
  new Function("document", "localStorage", b)(belge, depo);
  return { ozellik, nitelik, stil: belge.documentElement.style };
};
const r1 = calistir(JSON.stringify(o));
check("betik: değişkenler ve tema", r1.ozellik["--kb-vurgu"] === o.j["--kb-vurgu"] && r1.nitelik["data-kb-renk"] === "pembe" && r1.stil.filter.includes("invert"));
const r2 = calistir(JSON.stringify(bozuk));
check("betik: zararlı önbellek hiçbir şey yazmaz", Object.keys(r2.ozellik).length === 0 && !r2.stil.filter);
const r3 = calistir("{bozuk");
check("betik: bozuk JSON sessiz", Object.keys(r3.ozellik).length === 0);
const mavi = jetonlar("mavi");
const k1 = calistir(JSON.stringify(ok), betikMavi);
check("betik: kişinin kendi rengi kurumunkinden önce", k1.ozellik["--kb-vurgu"] === ok.j["--kb-vurgu"] && k1.nitelik["data-kb-renk"] === "pembe" && k1.stil.filter.includes("invert"));
const k2 = calistir(JSON.stringify(o), betikMavi);
check("betik: kişisel olmayan önbellekte güncel kurum rengi, tema cihazdan", k2.ozellik["--kb-vurgu"] === mavi["--kb-vurgu"] && k2.nitelik["data-kb-renk"] === "mavi" && k2.stil.filter.includes("invert"));
const k3 = calistir(null, betikMavi);
check("betik: yeni cihazda kurum rengi, açık tema", k3.ozellik["--kb-ana"] === mavi["--kb-ana"] && k3.ozellik["--kb-olcek-3"] === mavi["--kb-olcek-3"] && !k3.stil.filter);
const k4 = calistir(JSON.stringify(bozuk), betikMavi);
check("betik: zararlı önbellekte yalnız kurum rengi", k4.ozellik["--kb-ana"] === mavi["--kb-ana"] && !k4.stil.filter);
const k5 = calistir(JSON.stringify({ ...ok, s: 1 }), betik);
check("betik: eski biçim önbellek (s 1) yok sayılır", Object.keys(k5.ozellik).length === 0);

console.log(`\nGEÇTİ: ${gec}   KALDI: ${kal}`);
if (kal) process.exit(1);
