/**
 * Anlık yapay zekâ (YAMA 286 · 30f) sınavı: kişisel veri maskesi, alıntı
 * eşleştirme, ikinci göz sonucunun temizlenmesi ve işçinin tur akışı
 * (sahte veritabanı ve sahte sağlayıcı zinciriyle).
 */
import { AnlikIsci, VeriMaskesi, alintiBul, normalizeInceleme, kullaniciHatasi } from "./anlik.js";
import type { AiDb, AiSettings } from "./db.js";
import type { AiZinciri } from "./llm/zincir.js";

let ok = 0, fail = 0;
function t(ad: string, kosul: boolean) {
  if (kosul) ok++; else { fail++; console.error("  ✗", ad); }
}

/* ---- maske ---- */
{
  const m = new VeriMaskesi();
  const asil = "Ali Veli (TC 12345678901) 0532 123 45 67 ya da +90 555 444 33 22 numarasından, ali@ornek.com adresinden ulaşıldı. IBAN TR33 0006 1005 1978 6457 8413 26. Tutar 1500000 TL, 2026 yılı.";
  const mm = m.maskele(asil);
  t("TCKN maskelendi", !mm.includes("12345678901") && /⟦TCKN\d+⟧/.test(mm));
  t("0'lı telefon maskelendi", !mm.includes("0532 123 45 67"));
  t("+90 telefon maskelendi", !mm.includes("555 444 33 22"));
  t("e-posta maskelendi", !mm.includes("ali@ornek.com"));
  t("IBAN maskelendi", !mm.includes("TR33 0006"));
  t("tutar ve yıl dokunulmadı", mm.includes("1500000 TL") && mm.includes("2026 yılı"));
  t("geri koyma asıl metni veriyor", m.geriKoy(mm) === asil);
  const m2 = new VeriMaskesi();
  const iki = m2.maskele("12345678901 ve yine 12345678901");
  t("aynı değer aynı etiket", (iki.match(/⟦TCKN1⟧/g) ?? []).length === 2);
  t("maske yoksa metin aynen", new VeriMaskesi().geriKoy("düz metin") === "düz metin");
}

/* ---- alıntı ---- */
{
  const metin = "Belediye başkanı açıklama yaptı.\nYol çalışması  yarın başlıyor.";
  t("birebir alıntı", alintiBul(metin, "açıklama yaptı") === "açıklama yaptı");
  t("boşluk farkı birebir parçaya çevriliyor", alintiBul(metin, "Yol çalışması yarın") === "Yol çalışması  yarın");
  t("uydurma alıntı boş", alintiBul(metin, "vali açıklama yaptı") === "");
  t("özel karakterli alıntı güvenli", alintiBul("Fiyat (KDV dahil) 10$.", "(KDV dahil) 10$") === "(KDV dahil) 10$");
}

/* ---- ikinci göz sonucu ---- */
{
  const alanlar = { baslik: "Şok eden olay", spot: "Spot metni", metin: "Kaza da iki kişi yaralandı. Polis olayın terör olduğunu açıkladı." };
  const y = {
    puan: 140, ozet: "  Genel olarak iyi   ama düzeltme gerekli. ",
    bulgular: [
      { tur: "yazim", seviye: "uyari", alan: "metin", alinti: "Kaza da", oneri: "Kazada", aciklama: "Bitişik yazılır." },
      { tur: "iddia", seviye: "kritik", alan: "metin", alinti: "olayın terör olduğunu", oneri: "", aciklama: "Kaynak yok." },
      { tur: "baslik", seviye: "bilgi", alan: "baslik", alinti: "Şok eden", oneri: "İki kişi yaralandı", aciklama: "Tık tuzağı." },
      { tur: "yazim", seviye: "uyari", alan: "metin", alinti: "Kaza da", oneri: "Kazada", aciklama: "Bitişik yazılır." },
      { tur: "bilinmeyen", seviye: "kritik", alan: "metin", alinti: "x", oneri: "y", aciklama: "z" },
      { tur: "dil", seviye: "garip", alan: "yok", alinti: "uydurma", oneri: "", aciklama: "Geçersiz seviye ve alan." },
      "bozuk",
    ],
    hassas: true, hassas_konular: ["şiddet", "", 5], cocuk_uygun: false, cocuk_sebep: "Şiddet",
    baslik_onerileri: ["\"İki kişi yaralandı\"", "Şok eden olay", "Kazada 2 yaralı"],
  };
  const s = normalizeInceleme(y, alanlar, true, alanlar.baslik);
  t("puan 0-100", s.puan === 100);
  t("özet boşlukları temiz", s.ozet === "Genel olarak iyi ama düzeltme gerekli.");
  t("bilinmeyen tür ve bozuk satır atıldı, tekrar teklendi", s.bulgular.length === 4);
  t("kritik önce", s.bulgular[0].seviye === "kritik");
  t("geçersiz seviye uyari, geçersiz alan metin", s.bulgular.some((b) => b.tur === "dil" && b.seviye === "uyari" && b.alan === "metin" && b.alinti === ""));
  t("hassas ve konular", s.hassas && s.hassas_konular.length === 1 && s.hassas_konular[0] === "şiddet");
  t("çocuk", s.cocuk_uygun === false && s.cocuk_sebep === "Şiddet");
  t("başlık önerileri: tırnak temiz, mevcut başlık atıldı", s.baslik_onerileri.length === 2 && s.baslik_onerileri[0] === "İki kişi yaralandı");
  const s2 = normalizeInceleme(y, alanlar, false, alanlar.baslik);
  t("iddia uyarısı kapalı: iddia bulgusu yok", !s2.bulgular.some((b) => b.tur === "iddia"));
  const s3 = normalizeInceleme(null, alanlar, true, "");
  t("boş yanıt güvenli", s3.puan === null && s3.bulgular.length === 0 && s3.cocuk_uygun === null);
}

/* ---- kullanıcı hata metni ---- */
t("sağlayıcı yok", /bağlı değil/.test(kullaniciHatasi(Object.assign(new Error("x"), { code: "saglayici_yok" }))));
t("iç ayrıntı sızmıyor", !/sk-/.test(kullaniciHatasi(new Error("Invalid key sk-abc"))));

/* ---- işçi turu (sahte) ---- */
async function isciSinavi() {
  const yazilan: Record<string, unknown>[] = [];
  let isler: unknown[] = [
    { id: 1, tur: "ceviri", girdi: { baslik: "Başlık", ozet: "Spot", metin: "Metin 0532 123 45 67", diller: ["en"] } },
    { id: 2, tur: "inceleme", girdi: { baslik: "Başlık", ozet: "Spot", metin: "Kaza da yaralı var." } },
  ];
  const sb = {
    rpc: async (ad: string, a: Record<string, unknown>) => {
      if (ad === "ai_anlik_al") { const v = isler; isler = []; return { data: { isler: v, ayar: { iddia_uyari: true, hassas_onay: true, kisisel_veri_gizle: true } }, error: null }; }
      if (ad === "ai_anlik_sonuc") { yazilan.push(a.p as Record<string, unknown>); return { data: true, error: null }; }
      return { data: null, error: { message: "bilinmeyen" } };
    },
  };
  const ayar = { is_enabled: true, temperature: 0.3, max_output_tokens: 4000, request_timeout_sec: 60 } as unknown as AiSettings;
  const db = {
    settings: async () => ayar,
    budgetCheck: async () => ({ izin: true, sebep: "", harcanan: 0, butce: 1 }),
    prompt: async (k: string) => ({ anahtar: k, versiyon: 1, sistem: "S {{diller}}", sablon: "{{baslik}} {{govde}}" }),
    modelPrice: async () => null,
    cagriKaydet: async () => undefined,
  } as unknown as AiDb;
  const gonderilen: string[] = [];
  const zincir = {
    durum: () => ({ calisabilir: true, ileti: "", bekleMs: 0 }),
    jsonCagri: async (adim: string, _s: unknown, istek: { kullanici: string }) => {
      gonderilen.push(istek.kullanici);
      const data = adim === "ceviri"
        ? { en: { baslik: "Title", ozet: "Lead", icerik: istek.kullanici.match(/⟦TELEFON\d+⟧/)?.[0] ?? "?" } }
        : { puan: 70, bulgular: [{ tur: "yazim", seviye: "uyari", alan: "metin", alinti: "Kaza da", oneri: "Kazada", aciklama: "Bitişik." }] };
      return { data, tokensIn: 10, tokensOut: 5, cost: 0.001, ms: 5, raw: "", saglayici: "openai", model: "m" };
    },
  } as unknown as AiZinciri;
  const isci = new AnlikIsci(sb as never, db, zincir);
  const n = await isci.birTur();
  t("iki iş işlendi", n === 2 && yazilan.length === 2);
  t("sağlayıcıya telefon gitmedi", gonderilen.every((x) => !x.includes("0532 123 45 67")));
  const c = yazilan.find((x) => x.id === 1) as { durum: string; sonuc: { ceviriler: { en: { icerik: string } } }; cagri: boolean };
  t("çeviride telefon geri kondu", c.durum === "tamam" && c.sonuc.ceviriler.en.icerik === "0532 123 45 67" && c.cagri);
  const i = yazilan.find((x) => x.id === 2) as { durum: string; sonuc: { bulgular: { alinti: string }[]; hassas_onay: boolean } };
  t("inceleme sonucu ve ayar", i.durum === "tamam" && i.sonuc.bulgular[0].alinti === "Kaza da" && i.sonuc.hassas_onay === true);
  t("boş kuyruk 0", (await isci.birTur()) === 0);

  /* bütçe dolu: işler hata ile kapanır, sağlayıcı çağrılmaz */
  isler = [{ id: 3, tur: "inceleme", girdi: { baslik: "B", metin: "M" } }];
  const once = gonderilen.length;
  (db as unknown as { budgetCheck: () => Promise<unknown> }).budgetCheck = async () => ({ izin: false, sebep: "butce_doldu", harcanan: 1, butce: 1 });
  await isci.birTur();
  const h = yazilan.find((x) => x.id === 3) as { durum: string; hata: string };
  t("bütçe dolu: hata, çağrı yok", h.durum === "hata" && /bütçe/.test(h.hata) && gonderilen.length === once);
}

await isciSinavi();
console.log(`  ANLIK YAPAY ZEKÂ SINAVI: ${ok}/${ok + fail}`);
if (fail) process.exit(1);
