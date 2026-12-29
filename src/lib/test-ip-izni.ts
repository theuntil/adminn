/* 32 · G-04: panelin izinli IP kapısı — hata, zaman aşımı, oturumsuz, eski veritabanı, son bilinen karar, LRU */
import { IpIzinDenetci } from "./ip-izni";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

type Yanit = { status: number; body?: unknown } | "hata";
function sahte(sira: Yanit[]) {
  const cagrilar: string[] = [];
  const f = (async (u: string | URL | Request) => {
    cagrilar.push(String(u).replace(/^.*\/rpc\//, ""));
    const y = sira.shift() ?? "hata";
    if (y === "hata") throw new Error("ağ");
    return new Response(y.body === undefined ? "null" : JSON.stringify(y.body), { status: y.status });
  }) as typeof fetch;
  return { f, cagrilar };
}

async function main() {
  let saat = 1_000_000;
  const simdi = () => saat;

  /* ayar yok / oturum yok → izin (veritabanına gidilmez) */
  {
    const s = sahte([]);
    es("ayar yok", await new IpIzinDenetci({ url: "", anon: "", fetchFn: s.f }).karar("j", "1.2.3.4"), "izin");
    es("oturum yok", await new IpIzinDenetci({ url: "http://sb", anon: "a", fetchFn: s.f }).karar(null, "1.2.3.4"), "izin");
    es("çağrı yok", s.cagrilar.length, 0);
  }
  /* liste var, adres dışarıda → red; taze karar 60 sn önbellekte */
  {
    const s = sahte([{ status: 200, body: { izin: false, liste: true } }]);
    const d = new IpIzinDenetci({ url: "http://sb", anon: "a", fetchFn: s.f, simdi });
    es("red", await d.karar("jeton-1", "9.9.9.9"), "red");
    es("önbellekten red", await d.karar("jeton-1", "9.9.9.9"), "red");
    es("tek çağrı", s.cagrilar, ["panel_ip_durum"]);
  }
  /* izin verilmiş oturum: veritabanı düşerse 10 dk son bilinen karar, sonra kapalı */
  {
    const s = sahte([{ status: 200, body: { izin: true, liste: true } }, "hata", { status: 503 }, "hata"]);
    const d = new IpIzinDenetci({ url: "http://sb", anon: "a", fetchFn: s.f, simdi });
    es("izin", await d.karar("jeton-2", "1.1.1.1"), "izin");
    saat += 61_000;
    es("ağ hatası: son bilinen izin", await d.karar("jeton-2", "1.1.1.1"), "izin");
    saat += 5 * 60_000;
    es("5xx: son bilinen izin", await d.karar("jeton-2", "1.1.1.1"), "izin");
    saat += 5 * 60_000;
    es("10 dk sonra liste varken: doğrulanamadı", await d.karar("jeton-2", "1.1.1.1"), "dogrulanamadi");
  }
  /* hiç karar yokken veritabanı yok: liste bilinmiyor → doğrulanamadı; listenin olmadığı biliniyorsa izin */
  {
    const s = sahte(["hata", { status: 200, body: { izin: true, liste: false } }, "hata"]);
    const d = new IpIzinDenetci({ url: "http://sb", anon: "a", fetchFn: s.f, simdi });
    es("bilinmiyor: kapalı", await d.karar("jeton-3", "2.2.2.2"), "dogrulanamadi");
    es("liste yok: izin", await d.karar("jeton-3", "2.2.2.2"), "izin");
    es("liste yok biliniyor, başka oturum, ağ hatası: izin", await d.karar("jeton-4", "3.3.3.3"), "izin");
  }
  /* süresi dolmuş jeton (401) → oturumsuz sayılır; eski veritabanı (404) → panel_ip_denetle */
  {
    const s = sahte([{ status: 401 }, { status: 404 }, { status: 200, body: false }]);
    const d = new IpIzinDenetci({ url: "http://sb", anon: "a", fetchFn: s.f, simdi });
    es("401 izin", await d.karar("jeton-5", "4.4.4.4"), "izin");
    es("404 → eski uç: red", await d.karar("jeton-6", "4.4.4.4"), "red");
    es("eski uca gidildi", s.cagrilar, ["panel_ip_durum", "panel_ip_durum", "panel_ip_denetle"]);
  }
  /* biçimsiz yanıt kapı açmaz */
  {
    const s = sahte([{ status: 200, body: { tuhaf: 1 } }]);
    const d = new IpIzinDenetci({ url: "http://sb", anon: "a", fetchFn: s.f, simdi });
    es("biçimsiz: doğrulanamadı", await d.karar("jeton-7", "5.5.5.5"), "dogrulanamadi");
  }
  /* LRU: en eski atılır, kullanılan korunur; boyut sınırı */
  {
    const yanitlar: Yanit[] = [];
    for (let i = 0; i < 10; i++) yanitlar.push({ status: 200, body: { izin: true, liste: true } });
    const s = sahte(yanitlar);
    const d = new IpIzinDenetci({ url: "http://sb", anon: "a", fetchFn: s.f, simdi, enCok: 3 });
    await d.karar("a-jeton", "1.0.0.1");
    await d.karar("b-jeton", "1.0.0.2");
    await d.karar("c-jeton", "1.0.0.3");
    await d.karar("a-jeton", "1.0.0.1");           // a kullanıldı (önbellekten)
    await d.karar("d-jeton", "1.0.0.4");           // b atılır
    es("boyut sınırı", d.boyut, 3);
    const once = s.cagrilar.length;
    await d.karar("a-jeton", "1.0.0.1");
    es("kullanılan korundu", s.cagrilar.length, once);
    await d.karar("b-jeton", "1.0.0.2");
    es("en eski atıldı", s.cagrilar.length, once + 1);
  }

  console.log(`IP izni: ${ok} geçti, ${hata} kaldı`);
  if (hata) process.exit(1);
}
void main();
