/* 54 · Panelin sekme simgesi (sitenin favicon'u) — tsx src/lib/test-panel-simge.ts */
import { panelSimgeleriKur, simgeAdresi } from "./panel-simge";

let hata = 0;
function es(ad: string, kosul: boolean) {
  if (!kosul) { hata++; console.error("BAŞARISIZ:", ad); }
}

const CDN = "https://medya.ornek.com/";

es("anahtar CDN'den", simgeAdresi(CDN, "varlik/favicon-1a2b.png") === "https://medya.ornek.com/varlik/favicon-1a2b.png");
es("boşluk kırpılır", simgeAdresi(CDN, "  varlik/f.ico ") === "https://medya.ornek.com/varlik/f.ico");
es("https adresi olduğu gibi", simgeAdresi(CDN, "https://cdn.ornek.com/f.png") === "https://cdn.ornek.com/f.png");
es("http adresi yok", simgeAdresi(CDN, "http://cdn.ornek.com/f.png") === null);
es("kimlik bilgili adres yok", simgeAdresi(CDN, "https://a:b@cdn.ornek.com/f.png") === null);
es("javascript şeması yok", simgeAdresi(CDN, "javascript:alert(1)") === null);
es("yol çıkışı yok", simgeAdresi(CDN, "varlik/../gizli.png") === null);
es("çift bölü yok", simgeAdresi(CDN, "varlik//f.png") === null);
es("tırnak yok", simgeAdresi(CDN, 'varlik/f.png"><script>') === null);
es("baştaki bölü yok", simgeAdresi(CDN, "/varlik/f.png") === null);
es("boş ve dize olmayan yok", simgeAdresi(CDN, "") === null && simgeAdresi(CDN, null) === null && simgeAdresi(CDN, 5) === null);
es("CDN yoksa yok", simgeAdresi("", "varlik/f.png") === null && simgeAdresi("medya.ornek.com", "varlik/f.png") === null);

const iki = panelSimgeleriKur(CDN, { favicon_key: "varlik/a.png", favicon_dark_key: "varlik/k.png" });
es("açık ve koyu", iki.acik === "https://medya.ornek.com/varlik/a.png" && iki.koyu === "https://medya.ornek.com/varlik/k.png");
const tek = panelSimgeleriKur(CDN, { favicon_key: "varlik/a.png", favicon_dark_key: null });
es("koyu yoksa açık", tek.koyu === tek.acik && tek.acik === "https://medya.ornek.com/varlik/a.png");
const yalnizKoyu = panelSimgeleriKur(CDN, { favicon_key: null, favicon_dark_key: "varlik/k.png" });
es("açık yoksa simge yok (sitedeki kural)", yalnizKoyu.acik === null && yalnizKoyu.koyu === null);
es("satır yoksa yok", panelSimgeleriKur(CDN, null).acik === null && panelSimgeleriKur(CDN, "x").acik === null);

if (hata) { console.error(`panel simgesi: ${hata} hata`); process.exit(1); }
console.log("panel simgesi: tamam");
