/* yama 315: panel yetkisi — izinlerden kip, sayfa, menü (veritabanındaki öntanım rollerle) */
import { izinVar, panelKipi, sayfaIzinli, ilkSayfa, menuSuz, rolEtiketiYap, izinleriOku, SAYFA_IZNI, type Izinler } from "./yetki";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

/* kurulumun öntanım matrisi (yama 315 kb_yetki_tohum) */
const TUM = ["haber.yaz", "haber.yayinla", "vitrin.yonet", "kategori.yonet", "medya.yonet", "yorum.yonet", "sikayet.yonet",
  "kullanici.engelle", "kullanici.gor", "kullanici.yonet", "ekip.yonet", "bildirim.gonder", "bulten.yonet", "reklam.yonet",
  "posta.yonet", "istatistik.gor", "veri.disa_aktar", "denetim.gor", "ayar.yonet", "sir.yonet", "sunum.yonet"];
const hepsi = (l: string[]): Izinler => Object.fromEntries(l.map((k) => [k, "hepsi" as const]));
const ROL: Record<string, Izinler> = {
  sahip: hepsi([...TUM, "rol.yonet"]),
  yonetici: hepsi(TUM),
  editor: hepsi(["haber.yaz", "haber.yayinla", "vitrin.yonet", "kategori.yonet", "medya.yonet", "yorum.yonet", "istatistik.gor"]),
  yazar: { "haber.yaz": "kendi", "yorum.yonet": "kendi", "istatistik.gor": "kendi" },
  moderator: hepsi(["yorum.yonet", "sikayet.yonet", "kullanici.engelle", "kullanici.gor"]),
  reklam: { "reklam.yonet": "kendi" },
  analist: hepsi(["istatistik.gor", "veri.disa_aktar"]),
  okur: {},
};

/* 1) kip */
es("sahip super", panelKipi(ROL.sahip), "super");
es("editör super", panelKipi(ROL.editor), "super");
es("moderatör super", panelKipi(ROL.moderator), "super");
es("analist super", panelKipi(ROL.analist), "super");
es("yazar author", panelKipi(ROL.yazar), "author");
es("reklam advertiser", panelKipi(ROL.reklam), "advertiser");
es("okur panele giremez", panelKipi(ROL.okur), null);
es("null güvenli", panelKipi(null), null);
es("doğrudan yayın izinli yazar yine author", panelKipi({ ...ROL.yazar, "haber.yayinla": "kendi" }), "author");

/* 2) izin */
es("kendi tam sayılmaz", izinVar(ROL.yazar, "haber.yaz"), false);
es("kendi yeterse sayılır", izinVar(ROL.yazar, "haber.yaz", true), true);
es("tam kapsam", izinVar(ROL.editor, "haber.yaz"), true);

/* 3) sayfalar — PDF 6.5.2 matrisi */
const sayfalar = (r: Izinler) => ["stats", "pending", "news", "showcase", "subjects", "topics", "comments", "complaints", "media", "users",
  "team", "ads", "notifications", "subscription", "blocks", "settings", "services", "presentation", "logs"]
  .filter((s) => sayfaIzinli(r, s));
es("sahip her sayfa", sayfalar(ROL.sahip).length, 19);
es("yönetici her sayfa", sayfalar(ROL.yonetici).length, 19);
es("editör (74: konular kategori izniyle)", sayfalar(ROL.editor), ["stats", "pending", "news", "showcase", "subjects", "topics", "comments", "media"]);
es("yazar (53: medya kitaplığı yok)", sayfalar(ROL.yazar), ["news", "comments"]);
es("moderatör", sayfalar(ROL.moderator), ["comments", "complaints", "users", "blocks"]);
es("reklam", sayfalar(ROL.reklam), ["ads"]);
es("analist", sayfalar(ROL.analist), ["stats"]);
es("okur hiçbir sayfa", sayfalar(ROL.okur), []);
es("profil herkese", sayfaIzinli(ROL.reklam, "profile"), true);
es("okur profil de göremez", sayfaIzinli(ROL.okur, "profile"), false);
es("bilinmeyen sayfa yalnız yönetici", [sayfaIzinli(ROL.yonetici, "yok-boyle"), sayfaIzinli(ROL.editor, "yok-boyle")], [true, false]);
es("yazar kendi haber istatistiği", sayfaIzinli(ROL.yazar, "newsStats"), true);
es("59: beğenen/kaydeden listesi yalnız tam istatistik izniyle", [sayfaIzinli(ROL.yazar, "newsLikes"), sayfaIzinli(ROL.yazar, "newsSaves"),
  sayfaIzinli(ROL.editor, "newsLikes"), sayfaIzinli(ROL.analist, "newsSaves"), sayfaIzinli(ROL.moderator, "newsLikes")], [false, false, true, true, false]);
es("59: istatistik izni kapatılan yazar haber istatistiğini açamaz", sayfaIzinli({ "haber.yaz": "kendi", "yorum.yonet": "kendi" }, "newsStats"), false);
es("yazar site istatistiği değil", sayfaIzinli(ROL.yazar, "stats"), false);
es("ekip üyesi sayfası (51): ekip yönetimi", [sayfaIzinli(ROL.yonetici, "teamMember"), sayfaIzinli(ROL.editor, "teamMember"), sayfaIzinli(ROL.moderator, "teamMember")], [true, false, false]);
es("her sayfanın kuralı var (bilinmeyen izin kodu yok)",
  Object.values(SAYFA_IZNI).flatMap((k) => (k.izin === null ? [] : typeof k.izin === "string" ? [k.izin] : [...k.izin]))
    .filter((i) => !TUM.includes(i) && i !== "rol.yonet"), []);

/* 4) yönlendirme */
es("editör ilk sayfa", ilkSayfa(ROL.editor), "dashboard");
es("reklam ilk sayfa", ilkSayfa(ROL.reklam), "ads");
es("reklam hesabının gösterge paneli yok (yönlendirilir)", [sayfaIzinli(ROL.reklam, "dashboard"), sayfaIzinli(ROL.yazar, "dashboard"),
  sayfaIzinli(ROL.moderator, "dashboard")], [false, true, true]);

/* 5) menü süzgeci */
const G = [
  { id: "main", items: [["dashboard", "Gösterge paneli", "home"], ["stats", "İstatistikler", "chart"]] as const },
  { id: "content", items: [["pending", "Onay bekleyenler", "inbox"], ["comments", "Yorumlar", "comment"]] as const },
  { id: "system", items: [["settings", "Ayarlar", "sliders"]] as const },
];
es("moderatör menüsü", menuSuz(G, ROL.moderator).map((g) => [g.id, g.items.map((i) => i[0])]),
  [["main", ["dashboard"]], ["content", ["comments"]]]);
es("analist menüsü: ayarlar grubu düşer", menuSuz(G, ROL.analist).map((g) => g.id), ["main"]);

/* 6) etiket, okuma */
es("rol etiketi", rolEtiketiYap([{ ad: "Editör" }, { ad: "Moderatör" }], "super"), "Editör, Moderatör");
es("rol etiketi yedek", rolEtiketiYap([], "author"), "Yazar");
es("izin okuma süzer", izinleriOku({ "haber.yaz": "hepsi", "x": "hepsi", "ayar.yonet": "yok", "yorum.yonet": "kendi" }),
  { "haber.yaz": "hepsi", "yorum.yonet": "kendi" });
es("izin okuma bozuk", izinleriOku([1, 2]), {});

console.log(`\npanel yetkisi: ${ok} ok, ${hata} hata\n`);
if (hata > 0) process.exit(1);
export {};
