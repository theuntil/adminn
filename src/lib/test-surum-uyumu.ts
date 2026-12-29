/* Sürüm uyumu (yama 317k · 30u): tsx src/lib/test-surum-uyumu.ts */
import { readFileSync } from "node:fs";
import { GEREKEN_UYUM, PANEL_SURUMU, surumMetni, surumOku, surumUyumlu } from "./surum-uyumu";

let ok = 0, hata = 0;
function es(ad: string, kosul: boolean, ek?: unknown): void {
  if (kosul) ok++;
  else { hata++; console.error("  ✗", ad, ek ?? ""); }
}

/* paket sürümü: kökteki SURUM dosyasıyla aynı (iki ayrı kaynak kaymasın — 30s/30t'de SURUM 30r'de kalmıştı) */
es("PANEL_SURUMU = SURUM dosyası", readFileSync(new URL("../../SURUM", import.meta.url), "utf8").trim() === PANEL_SURUMU);
es("gereken uyum 359 (78: akış sırası)", GEREKEN_UYUM === 359);
es("77 yapısı (358) 78 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 358, surum: "2026-12-28-77", yarim: false } })));
es("panel sürümü 78", PANEL_SURUMU === "2026-12-28-78");

/* işlev yok → eski veritabanı */
for (const h of [{ code: "PGRST202", message: "Could not find the function public.kb_surum without parameters in the schema cache" },
                 { code: "42883", message: "function public.kb_surum() does not exist" }]) {
  const s = surumOku({ data: null, error: h });
  es("işlev yok: eksik " + h.code, !!s && s.eksik && !surumUyumlu(s), s);
}
/* yetki yok / ağ hatası → karar yok (panel engellenmez) */
es("yetkisiz: karar yok", surumOku({ data: null, error: { code: "42501", message: "Yetkisiz" } }) === null);
es("ağ: karar yok", surumOku({ data: null, error: { code: "", message: "Failed to fetch" } }) === null);
es("boş: karar yok", surumOku(null) === null && surumUyumlu(null));
/* veri */
es("uyumlu", surumUyumlu(surumOku({ data: { uyum: 359, surum: "2026-12-28-78", yarim: false } })));
es("72 yapısı (353) 73 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 353, surum: "2026-12-26-72", yarim: false } })));
es("74 yapısı (355) 75 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 355, surum: "2026-12-27-74", yarim: false } })));
es("75 yapısı (356) 76 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 356, surum: "2026-12-27-75", yarim: false } })));
es("64 yapısı (347) 65 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 347, surum: "2026-12-18-64", yarim: false } })));
es("63 yapısı (346) 64 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 346, surum: "2026-12-18-63", yarim: false } })));
es("60 yapısı (343) 61 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 343, surum: "2026-12-18-60", yarim: false } })));
es("56 yapısı (339) 57 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 339, surum: "2026-12-18-56", yarim: false } })));
es("54 yapısı (337) 55 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 337, surum: "2026-12-18-54", yarim: false } })));
es("53 yapısı (336) 54 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 336, surum: "2026-12-18-53", yarim: false } })));
es("52 yapısı (335) 53 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 335, surum: "2026-12-18-52", yarim: false } })));
es("46 yapısı (332) 47 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 332, surum: "2026-12-18-46", yarim: false } })));
es("44 yapısı (330) 45 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 330, surum: "2026-12-17-44", yarim: false } })));
es("43 yapısı (329) 44 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 329, surum: "2026-12-16-43", yarim: false } })));
es("39 öncesi yapı (327) 39 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 327, surum: "2026-12-16-38", yarim: false } })));
es("40 yapısı (328) 41 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 328, surum: "2026-12-16-40", yarim: false } })));
es("37 veritabanı 38 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 325, surum: "2026-12-15-37", yarim: false } })));
/* 34 veritabanı ister (uyum 323): 33 (322), 32 (321), 31 (320) ve 30v–30z (319) panelde "kurulum.sql'i çalıştırın" sayfasını görür */
es("33 veritabanı 34 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 322, surum: "2026-12-12-33", yarim: false } })));
es("32 veritabanı 34 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 321, surum: "2026-12-12-32", yarim: false } })));
es("31 veritabanı 34 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 320, surum: "2026-12-12-31", yarim: false } })));
es("30z veritabanı 34 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 319, surum: "2026-12-12-30z", yarim: false } })));
es("30v veritabanı 34 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 319, surum: "2026-12-11-30v", yarim: false } })));
es("30u veritabanı 34 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 318, surum: "2026-12-11-30u", yarim: false } })));
es("35 veritabanı 36 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 323, surum: "2026-12-13-35", yarim: false } })));
es("ileri sürüm de uyumlu", surumUyumlu(surumOku({ data: { uyum: 360, surum: "2027-01-01-31a", yarim: false } })));
es("geride", !surumUyumlu(surumOku({ data: { uyum: 0, surum: null, yarim: false } })));
es("yarım", !surumUyumlu(surumOku({ data: { uyum: 359, surum: "2026-12-28-78", yarim: true } })));
es("bozuk sürüm metni atılır", surumOku({ data: { uyum: 318, surum: "<script>", yarim: false } })?.surum === null);
es("sayı olmayan uyum 0", surumOku({ data: { uyum: "318", yarim: false } })?.uyum === 0);
/* metinler */
const m1 = surumMetni({ eksik: true, uyum: 0, surum: null, yarim: false });
es("eksik metni: tek kurulum.sql ve panel sürümü (yukseltme.sql yok)", m1.dosya === "kurulum.sql" && m1.metin.includes(PANEL_SURUMU) && /gerisinde/.test(m1.baslik)
  && !/yukseltme/.test(m1.metin), m1);
const m2 = surumMetni({ eksik: false, uyum: 319, surum: "2026-12-11-30w", yarim: true });
es("yarım metni: kurulum.sql yeniden", /yarıda/.test(m2.baslik) && m2.metin.includes("yeniden çalıştırın") && m2.dosya === "kurulum.sql", m2);

console.log(`sürüm uyumu: ${ok} ok${hata ? `, ${hata} HATA` : ""}`);
if (hata) process.exit(1);
