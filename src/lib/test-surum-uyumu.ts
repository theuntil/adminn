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
es("gereken uyum 322 (33: iki adım kapısı, davet rol sınırı, posta logosu)", GEREKEN_UYUM === 322);
es("panel sürümü 33", PANEL_SURUMU === "2026-12-12-33");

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
es("uyumlu", surumUyumlu(surumOku({ data: { uyum: 322, surum: "2026-12-12-33", yarim: false } })));
/* 33 veritabanı ister (uyum 322): 32 (321), 31 (320) ve 30v–30z (319) panelde "kurulum.sql'i çalıştırın" sayfasını görür */
es("32 veritabanı 33 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 321, surum: "2026-12-12-32", yarim: false } })));
es("31 veritabanı 33 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 320, surum: "2026-12-12-31", yarim: false } })));
es("30z veritabanı 33 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 319, surum: "2026-12-12-30z", yarim: false } })));
es("30v veritabanı 33 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 319, surum: "2026-12-11-30v", yarim: false } })));
es("30u veritabanı 33 panelinin gerisinde", !surumUyumlu(surumOku({ data: { uyum: 318, surum: "2026-12-11-30u", yarim: false } })));
es("ileri sürüm de uyumlu", surumUyumlu(surumOku({ data: { uyum: 325, surum: "2027-01-01-31a", yarim: false } })));
es("geride", !surumUyumlu(surumOku({ data: { uyum: 0, surum: null, yarim: false } })));
es("yarım", !surumUyumlu(surumOku({ data: { uyum: 322, surum: "2026-12-12-33", yarim: true } })));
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
