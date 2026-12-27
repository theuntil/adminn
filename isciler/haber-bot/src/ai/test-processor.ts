export {};

process.env.SUPABASE_URL = "https://x.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJ" + "a".repeat(60);
process.env.S3_ENDPOINT = "https://x.r2.cloudflarestorage.com";
process.env.S3_BUCKET = "haber-medya";
process.env.S3_ACCESS_KEY_ID = "ak";
process.env.S3_SECRET_ACCESS_KEY = "sk";
process.env.CDN_BASE = "https://medya.example.com";
process.env.SMTP_ENABLED = "false";
process.env.LOG_LEVEL = "error";

const { normalizeAnaliz, normalizeCeviri, doldur } = await import("./processor.js");
const { hesaplaMaliyet, hataSiniflandir, akilYurutmeModeli } = await import("./llm/ortak.js");
const { isCritical, isRetryable, errorCode } = await import("../lib/errors.js");
/* yama 279: OpenAI istemcisi yerine sağlayıcı katmanının ortak sınıflayıcısı */
const icerikReddi = (status: number, mesaj: string) => errorCode(hataSiniflandir("X", status, mesaj, "", null)) === "content_policy";

let pass = 0, fail = 0;
function check(n: string, c: boolean, e?: unknown) {
  if (c) { pass++; console.log(`  ok   ${n}`); }
  else { fail++; console.log(`  FAIL ${n}`, e ?? ""); }
}

console.log("\n=== MALİYET HESABI ===");
const f = { model: "m", input_per_m: 2, output_per_m: 12, cached_per_m: 0.2, max_output: 8000 };
check("1M giriş = $2", Math.abs(hesaplaMaliyet(f, 1e6, 0) - 2) < 1e-9);
check("1M çıkış = $12", Math.abs(hesaplaMaliyet(f, 0, 1e6) - 12) < 1e-9);
check("karma hesap", Math.abs(hesaplaMaliyet(f, 1000, 500) - 0.008) < 1e-9);
check("fiyat yoksa 0", hesaplaMaliyet(null, 9999, 9999) === 0);
const yillik = hesaplaMaliyet(f, 3300 * 25000, 1620 * 25000);
check("25k haber ≈ $650", yillik > 600 && yillik < 700, `$${yillik.toFixed(0)}`);

console.log("\n=== İÇERİK REDDİ TESPİTİ ===");
check("content_policy_violation", icerikReddi(400, "content_policy_violation"));
check("content policy metni", icerikReddi(400, "Blocked by content policy"));
check("content_filter", icerikReddi(400, "finish_reason: content_filter"));
check("timeout reddi DEĞİL", !icerikReddi(504, "connection timeout"));
check("429 reddi DEĞİL", !icerikReddi(429, "rate limit exceeded"));

console.log("\n=== ŞABLON DOLDURMA ===");
check("değişkenler dolduruldu", doldur("{{a}} ve {{b}}", { a: "X", b: "Y" }) === "X ve Y");
check("eksik değişken boş", doldur("{{a}}-{{yok}}", { a: "X" }) === "X-");

console.log("\n=== ANALİZ: MODEL KURALLARA UYMUYOR ===");
{
  const n = normalizeAnaliz({
    ozet: "x".repeat(5000),
    onem_puani: 15,
    onem_gerekce: "gerekce",
    cocuk_guvenli: "false" as never,
    guvenlik_sebepleri: "şiddet" as never,
    instagram: "y".repeat(2000),
  });
  check("puan 10'a sınırlandı", n.onem === 10, n.onem);
  check("özet 2000'e kırpıldı", n.ozet?.length === 2000, n.ozet?.length);
  check("instagram 600'e kırpıldı", n.instagram?.length === 600, n.instagram?.length);
  check('string "false" → boolean', n.cocukGuvenli === false, n.cocukGuvenli);
  check("string sebep diziye çevrildi",
    Array.isArray(n.sebepler) && n.sebepler[0] === "şiddet", n.sebepler);
}

console.log("\n=== ANALİZ: ÜÇ DURUM KORUNUYOR ===");
{
  const n = normalizeAnaliz({ ozet: "kisa", onem_puani: 5 });
  check("güvenlik alanı yoksa NULL (değerlendirilmedi)", n.cocukGuvenli === null, n.cocukGuvenli);
  check("instagram yoksa null", n.instagram === null);
  check("gerekçe yoksa null", n.onemGerekce === null);
  check("true geçiyor", normalizeAnaliz({ cocuk_guvenli: true }).cocukGuvenli === true);
  check("false geçiyor", normalizeAnaliz({ cocuk_guvenli: false }).cocukGuvenli === false);
  check('"evet" → true', normalizeAnaliz({ cocuk_guvenli: "evet" as never }).cocukGuvenli === true);
  check('"hayır" → false', normalizeAnaliz({ cocuk_guvenli: "hayır" as never }).cocukGuvenli === false);
  check("anlamsız değer → null",
    normalizeAnaliz({ cocuk_guvenli: "belki" as never }).cocukGuvenli === null);
}

console.log("\n=== ANALİZ: SINIR DEĞERLER ===");
check("negatif puan 0", normalizeAnaliz({ onem_puani: -5 }).onem === 0);
check("ondalık puan yuvarlandı", normalizeAnaliz({ onem_puani: 7.6 as never }).onem === 8);
check("metin puan null", normalizeAnaliz({ onem_puani: "yüksek" as never }).onem === null);
check("boş özet null", normalizeAnaliz({ ozet: "   " }).ozet === null);
check("sebep listesi 10 ile sınırlı",
  normalizeAnaliz({ guvenlik_sebepleri: Array(50).fill("x") }).sebepler.length === 10);
check("boş yanıt çökertmiyor", normalizeAnaliz({}).onem === null);

console.log("\n=== ÇEVİRİ NORMALLEŞTİRME ===");
{
  const c = normalizeCeviri({
    en: { baslik: "Title", ozet: "S", icerik: "B" },
    ru: { baslik: "", ozet: "R", icerik: "T" },
    ar: { baslik: "عنوان", ozet: "م", icerik: "ن" },
    de: { baslik: "Titel" },
  } as never, ["en", "ru", "ar"]);

  check("geçerli diller alındı", Object.keys(c).sort().join(",") === "ar,en", Object.keys(c));
  check("başlıksız çeviri atlandı", !("ru" in c));
  check("istenmeyen dil atlandı", !("de" in c));
  check("arapça korundu", (c.ar as any)?.baslik === "عنوان");

  const bos = normalizeCeviri({ en: { baslik: "" }, ru: {} } as never, ["en", "ru"]);
  check("hepsi geçersizse boş nesne", Object.keys(bos).length === 0);

  const eksik = normalizeCeviri({ en: { baslik: "T" } } as never, ["en"]);
  check("eksik alanlar boş string", (eksik.en as any)?.icerik === "");

  const uzun = normalizeCeviri(
    { en: { baslik: "T".repeat(500), ozet: "o", icerik: "i".repeat(70000) } } as never, ["en"]);
  check("başlık 300'e kırpıldı", (uzun.en as any)?.baslik.length === 300);
  check("içerik 60000'e kırpıldı", (uzun.en as any)?.icerik.length === 60000);

  check("null yanıt çökertmiyor",
    Object.keys(normalizeCeviri(null as never, ["en"])).length === 0);
}




// ---- 429 ayrımı (canlıda tespit edilen sorun) ----
console.log("\n=== 429 AYRIMI: KOTA mı HIZ SINIRI mı (yama 279: ortak sınıflayıcı) ===");
{
  const kota = hataSiniflandir("OpenAI", 429, "You exceeded your current quota, please check your plan", "insufficient_quota", null);
  check("insufficient_quota → servis sorunu (iş yanmaz)", errorCode(kota) === "insufficient_quota" && isCritical(kota));
  check("Anthropic kredi bitti metni", errorCode(hataSiniflandir("Claude", 400, "Your credit balance is too low", "invalid_request_error", null)) === "insufficient_quota");
  check("402 ödeme → kota", errorCode(hataSiniflandir("X", 402, "", "", null)) === "insufficient_quota");
  const hiz = hataSiniflandir("OpenAI", 429, "Rate limit reached for requests", "rate_limit_exceeded", 7);
  check("gerçek hız sınırı kota DEĞİL, geçici", errorCode(hiz) === "rate_limit" && isRetryable(hiz) && !isCritical(hiz));
  const s5 = hataSiniflandir("OpenAI", 503, "server error", "", null);
  check("5xx geçici", isRetryable(s5) && !isCritical(s5));
  check("401 servis sorunu", isCritical(hataSiniflandir("X", 401, "Incorrect API key", "", null)));
  check("404 model yok servis sorunu", errorCode(hataSiniflandir("X", 404, "The model does not exist", "", null)) === "model_not_found");
  check("bozuk istek (400) servis sorunu — işler yanmasın", errorCode(hataSiniflandir("X", 400, "temperature not supported", "invalid_request_error", null)) === "gecersiz_istek");
}

console.log("\n=== SAĞLAYICI MESAJI ÇIKARILIYOR ===");
{
  const e = hataSiniflandir("OpenAI", 401, "Incorrect API key provided: sk-proj-" + "x".repeat(40), "invalid_api_key", null);
  check("mesaj sağlayıcı adıyla", e.message.startsWith("OpenAI:"), e.message);
  check("anahtar mesajda maskelendi", !e.message.includes("x".repeat(20)), e.message);
  check("uzun mesaj kırpıldı", hataSiniflandir("X", 500, "y".repeat(2000), "", null).message.length < 600);
}

console.log("\n=== AKIL YÜRÜTME MODELİ TESPİTİ ===");
check("gpt-5.6-luna akıl yürütür", akilYurutmeModeli("gpt-5.6-luna"));
check("gpt-5.6-terra akıl yürütür", akilYurutmeModeli("gpt-5.6-terra"));
check("gpt-5 akıl yürütür", akilYurutmeModeli("gpt-5"));
check("o3 akıl yürütür", akilYurutmeModeli("o3-mini"));
check("gpt-4o-mini akıl YÜRÜTMEZ", !akilYurutmeModeli("gpt-4o-mini"));
check("gpt-4.1 akıl YÜRÜTMEZ", !akilYurutmeModeli("gpt-4.1-mini"));
check("büyük harf toleransı", akilYurutmeModeli("GPT-5.6-LUNA"));
/* 38: GPT-6 ailesi ve sonraki modeller düşünen kuşak (eskiden sıcaklık gönderiliyor ve her istek 400 dönüyordu) */
check("gpt-6-luna akıl yürütür", akilYurutmeModeli("gpt-6-luna"));
check("gpt-6.2-sol akıl yürütür", akilYurutmeModeli("gpt-6.2-sol"));
check("chatgpt-4o-latest akıl YÜRÜTMEZ", !akilYurutmeModeli("chatgpt-4o-latest"));

// ---- Token sayacı maskelenmemeli (canlıda ***+*** görüldü) ----
console.log("\n=== LOG MASKELEME DENGESİ ===");
{
  const { log: lg, configureLogger } = await import("../lib/logger.js");
  const satirlar: string[] = [];
  const orj = process.stdout.write.bind(process.stdout);
  (process.stdout as any).write = (c: any) => { satirlar.push(String(c)); return true; };
  configureLogger("debug", "t", "json");
  lg.info("m", {
    tokenIn: 1240, tokenOut: 380,
    access_token: "S1", refresh_token: "S2", api_token: "S3",
    password: "S4", secretAccessKey: "S5",
    maliyet: 0.00053,
  });
  (process.stdout as any).write = orj;
  const d = JSON.parse(satirlar.join("").trim());

  check("tokenIn görünür (teşhis)", d.tokenIn === 1240, d.tokenIn);
  check("tokenOut görünür", d.tokenOut === 380, d.tokenOut);
  check("maliyet görünür", d.maliyet === 0.00053);
  for (const k of ["access_token","refresh_token","api_token","password","secretAccessKey"]) {
    check(`${k} maskelendi`, d[k] === "***", d[k]);
  }
}

/* ══════════════════════════════════════════════════════════════
   PANELDEN TANIMLI EK ALANLAR

   ┌─ NEDEN SIKI SÜZÜLÜYOR ⚠️ ─────────────────────────────────┐
   │ Alanları yönetici panelden tanımlıyor; modelin yanıtı     │
   │ doğrudan veritabanına gitmiyor. Model fazladan anahtar    │
   │ uydurabiliyor, sayıyı metin olarak yollayabiliyor,        │
   │ listeyi virgüllü tek satır yapabiliyor ve aynı etiketi    │
   │ büyük/küçük harfle tekrar edebiliyor.                      │
   │                                                              │
   │ ⚠ ÇEKİRDEK ALAN ADI ÇALINAMAZ: model `ozet` diye bir ek  │
   │   alan döndürürse gerçek özetin üstüne yazardı.           │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */
console.log("\n=== PANELDEN TANIMLI EK ALANLAR ===");
{
  const { normalizeEkstra } = await import("./processor.js");
  type A = Parameters<typeof normalizeEkstra>[1][number];
  const alanlar: A[] = [
    { anahtar: "anahtar_kelimeler", tip: "liste", min_deger: null, max_deger: null, max_oge: 3 },
    { anahtar: "duygu", tip: "metin", min_deger: null, max_deger: null, max_oge: null },
    { anahtar: "okunurluk", tip: "sayi", min_deger: 1, max_deger: 10, max_oge: null },
    { anahtar: "reklam_uygun", tip: "evet_hayir", min_deger: null, max_deger: null, max_oge: null },
    { anahtar: "ozet", tip: "metin", min_deger: null, max_deger: null, max_oge: null },
  ];

  const r = normalizeEkstra({
    anahtar_kelimeler: "spor, Spor,  deprem ; kurtarma, fazlalik",
    duygu: "   olumsuz   ",
    okunurluk: "99",
    reklam_uygun: "hayir",
    ozet: "cekirdegi ezmeye calisan deger",
    uydurma_alan: "panelde tanimli degil",
  }, alanlar);

  check("liste virgül/noktalı virgülle bölünür",
        Array.isArray(r.anahtar_kelimeler), r.anahtar_kelimeler);
  check("liste yinelemesi atılır, İLK yazılış korunur",
        (r.anahtar_kelimeler as string[])[0] === "spor"
        && !(r.anahtar_kelimeler as string[]).includes("Spor"),
        r.anahtar_kelimeler);
  check("Türkçe büyük harf eşleşir (İZMİR = izmir)",
        (normalizeEkstra({ anahtar_kelimeler: "İZMİR, izmir, deprem" },
          [alanlar[0]]).anahtar_kelimeler as string[]).length === 2);
  check("liste max_oge'ye kırpılır",
        (r.anahtar_kelimeler as string[]).length === 3,
        r.anahtar_kelimeler);
  check("metin kırpılır", r.duygu === "olumsuz", r.duygu);
  check("sayı max_deger'e sıkıştırılır", r.okunurluk === 10, r.okunurluk);
  check("evet_hayir metinden çözülür", r.reklam_uygun === false, r.reklam_uygun);
  check("ÇEKİRDEK alan adı ezilemez", r.ozet === undefined, r.ozet);
  check("panelde olmayan anahtar düşer", r.uydurma_alan === undefined);

  /* Panelden alan SİLİNİRSE sonuçta da kalmamalı */
  const silindi = normalizeEkstra(
    { anahtar_kelimeler: ["a", "b"], duygu: "olumlu" },
    alanlar.filter((a) => a.anahtar !== "anahtar_kelimeler"),
  );
  check("panelden silinen alan üretilmez",
        silindi.anahtar_kelimeler === undefined && silindi.duygu === "olumlu");

  check("alan listesi boşsa sonuç boş",
        Object.keys(normalizeEkstra({ x: 1, y: "z" }, [])).length === 0);
}

/* ══════════════════════════════════════════════════════════════
   AŞAMA 1 — BAŞLIK ÇEVİRİSİ

   ┌─ SESSİZ ARIZA RİSKİ ⚠️ ────────────────────────────────────┐
   │ Model bir dili çeviremeyince Türkçe başlığı olduğu gibi    │
   │ geri veriyor. Kaydedilirse o haber "çevrilmiş" sayılır,    │
   │ bir daha hiç denenmez ve okur sonsuza kadar Türkçe görür.  │
   │ Hata da vermez — en kötü arıza türü.                        │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */
console.log("\n=== AŞAMA 1: BAŞLIK ÇEVİRİSİ ===");
{
  const { normalizeBasliklar } = await import("./processor.js");
  const diller = ["en", "ar", "ru", "fr"];
  const asil = "Kuzeybatıda şiddetli yağış bekleniyor";

  const r = normalizeBasliklar({
    basliklar: {
      en: "  Heavy   rain expected in the northwest  ",
      ar: "أمطار غزيرة متوقعة",
      ru: "Ожидаются сильные дожди",
      fr: "KUZEYBATIDA ŞİDDETLİ YAĞIŞ BEKLENİYOR",   // Türkçenin aynısı
      de: "Starker Regen erwartet",                   // ayarlarda yok
      es: "   ",                                       // boş
    },
  }, diller, asil);

  check("fazladan boşluklar temizlenir",
        r.en === "Heavy rain expected in the northwest", r.en);
  check("Arapça ve Rusça korunur", !!r.ar && !!r.ru);
  check("TÜRKÇENİN AYNISI atılır (büyük/küçük harfe bakmadan)",
        r.fr === undefined, r.fr);
  check("ayarlarda olmayan dil atılır", r.de === undefined);
  check("boş başlık atılır", r.es === undefined);

  check("300 karakteri aşan 'başlık' atılır",
        normalizeBasliklar({ basliklar: { en: "x".repeat(301) } },
          ["en"], asil).en === undefined);
  check("tam 300 karakter kabul edilir",
        normalizeBasliklar({ basliklar: { en: "x".repeat(300) } },
          ["en"], asil).en !== undefined);

  check("basliklar hiç yoksa boş döner",
        Object.keys(normalizeBasliklar({}, diller, asil)).length === 0);
  check("basliklar dizi gelirse boş döner",
        Object.keys(normalizeBasliklar(
          { basliklar: ["a", "b"] }, diller, asil)).length === 0);
  check("metin olmayan değer atılır",
        normalizeBasliklar({ basliklar: { en: 42 } }, ["en"], asil).en === undefined);
  check("dil listesi boşsa hiçbir şey üretilmez",
        Object.keys(normalizeBasliklar(
          { basliklar: { en: "Headline" } }, [], asil)).length === 0);
}

console.log("\n=== ŞABLON DEĞİŞKENLERİ (panel önizlemesiyle aynı) ===");
{
  const { doldur, sablonDegerleri } = await import("./processor.js");
  const d = sablonDegerleri({ baslik: "B", ozet: "O", govde: "G", kategori: "K", sehir: "S", sema: "Ş", diller: "en, ru" });
  check("Türkçe adlar dolduruluyor", doldur("{{baslik}}|{{ozet}}|{{govde}}", d) === "B|O|G");
  check("İngilizce adlar dolduruluyor", doldur("{{title}}|{{summary}}|{{body}}", d) === "B|O|G");
  check("kategori, şehir, şema, diller", doldur("{{kategori}} {{sehir}} {{sema}} {{diller}}", d) === "K S Ş en, ru");
  check("bilinmeyen ad boş", doldur("a{{yok}}b", d) === "ab");
  check("tek geçiş: değerin içindeki {{…}} yeniden doldurulmuyor",
        doldur("{{baslik}}", sablonDegerleri({ baslik: "{{ozet}}", ozet: "X" })) === "{{ozet}}");
  check("eksik değer boş", doldur("{{baslik}}", sablonDegerleri({})) === "");
}

/* Anahtar ve sağlayıcı zinciri: src/ai/llm/test-llm.ts (yama 279) */

console.log("\n=== SIRLAR LOGA VE KAYDA SIZMIYOR ===");
{
  const { sirlariGizle } = await import("../lib/logger.js");
  const anahtar = "sk-proj-" + "Ab1_".repeat(30);
  /* Sahte JWT parçalardan: kaynakta gerçek anahtara benzeyen dizgi durmasın (sır taraması) */
  const jwt = ["eyJhbGciOiJIUzI1NiJ9", "eyJyb2xlIjoic2VydmljZV9yb2xlIn0", "abcdefghijklmnop"].join(".");
  const m = sirlariGizle(`HTTP 401: Incorrect API key provided: ${anahtar} | Bearer ${jwt} | key ${jwt}`);
  check("OpenAI anahtarı maskelendi", !m.includes("Ab1_Ab1_") && m.includes("sk-***"), m);
  check("JWT maskelendi", !m.includes("eyJyb2xl"), m);
  check("OpenAI'nin yarı açık anahtarı da maskelendi",
        !sirlariGizle("provided: sk-proj-********************abcd.").includes("abcd"));
  check("sır olmayan metin aynen kalıyor", sirlariGizle("model bulunamadı: gpt-x") === "model bulunamadı: gpt-x");
  check("null kalıyor", sirlariGizle(null) === null);
}

console.log("\n=== 36: ÖNEM 0–100 VE İSTEĞE BAĞLI GÖREVLER ===");
{
  const { kismiIstem, olcekYuzMu } = await import("./processor.js");
  const y = normalizeAnaliz({ onem_puani: 73 }, true);
  check("0–100: yüzde ve 0–10 türevi", y.onemYuzde === 73 && y.onem === 7, y);
  const e = normalizeAnaliz({ onem_puani: 7 }, false);
  check("0–10 eski istem: yüzde onun on katı", e.onem === 7 && e.onemYuzde === 70, e);
  check("0–100 sınır", normalizeAnaliz({ onem_puani: 250 }, true).onemYuzde === 100);
  check("istem ölçeği okunur", olcekYuzMu("## onem_puani (0-100) — ÇOK KATI OL") && !olcekYuzMu("## onem_puani (0-10)"));
  const k = kismiIstem([
    { id: "onem", tur: "onem", ad: "Önem", aciklama: null, grup: "zorunlu", aktif: true, sira: 1, hedef_dil: null, cikti: "sayi", alan_anahtari: null },
    { id: "alan:seo", tur: "alan", ad: "SEO", aciklama: "60 karakterlik başlık", grup: "istege_bagli", aktif: true, sira: 2, hedef_dil: null, cikti: "metin", alan_anahtari: "seo" },
  ]);
  check("kısmi istem yalnız istenen alanlar", k.alanlar.join(",") === "onem_puani,onem_gerekce,seo" && !/ozet/.test(k.sistem) && /0–100/.test(k.sistem), k);
}

console.log("\n=== 66: GÖREV TALİMATI, ÇOCUK KONULARI, ÇEVİRİ TALİMATI ===");
{
  const { kismiIstem, talimat, tamAnalizEki, ceviriEki, cocukKonuSatiri, ekle, YERLESIK_TALIMAT } = await import("./processor.js");
  const g = (o: Partial<import("./db.js").AiGorev> & { id: string; tur: import("./db.js").AiGorev["tur"] }): import("./db.js").AiGorev => ({
    ad: o.id, aciklama: null, grup: "zorunlu", aktif: true, sira: 1, hedef_dil: null, cikti: "metin", alan_anahtari: null, ...o,
  });
  /* talimat: veritabanının verdiği > düzenlenen > yerleşik; özel görevde "Ne üretsin" */
  check("veritabanı talimatı kullanılır", talimat(g({ id: "onem", tur: "onem", talimat: "VT talimatı", istem: "x" })) === "VT talimatı");
  check("talimat alanı yoksa düzenlenen", talimat(g({ id: "ozet", tur: "ozet", istem: "Düzenlenen özet" })) === "Düzenlenen özet");
  check("ikisi de yoksa yerleşik", talimat(g({ id: "sosyal", tur: "sosyal" })) === YERLESIK_TALIMAT.sosyal);
  check("özel görev: Ne üretsin", talimat(g({ id: "alan:x", tur: "alan", aciklama: "SEO başlığı üret", talimat: "yok sayılır" })) === "SEO başlığı üret");
  /* kısmi istem: kural görevin talimatı; çocuk konuları eklenir */
  const k = kismiIstem([g({ id: "onem", tur: "onem", talimat: "Yalnız ulusal olaylara 60 üstü." }), g({ id: "cocuk", tur: "cocuk" })], ["Ağır siyaset", "İsrail"]);
  check("kısmi: düzenlenen önem talimatı", /"onem_puani": 0–100 tam sayı — Yalnız ulusal olaylara 60 üstü\./.test(k.sistem), k.sistem);
  check("kısmi: çocuk konuları", /cocuk_guvenli false: Ağır siyaset; İsrail\./.test(k.sistem) && k.alanlar.includes("guvenlik_sebepleri"), k.sistem);
  check("kısmi: konu yoksa satır yok", !/çocuğa uygun değildir/.test(kismiIstem([g({ id: "cocuk", tur: "cocuk" })], []).sistem));
  check("konu satırı: boşluk ve kısa öğe temizlenir", cocukKonuSatiri(["  Ağır   siyaset ", "x", ""]) === "Şu konular çocuğa uygun değildir; haber bunlardan birini içeriyorsa cocuk_guvenli false: Ağır siyaset.");
  /* tam analiz eki: yalnız düzenlenen zorunlu görevler ve konular */
  const t = tamAnalizEki([
    g({ id: "onem", tur: "onem", istem: "Özel önem kuralı" }), g({ id: "ozet", tur: "ozet" }),
    g({ id: "sosyal", tur: "sosyal", istem: "Kapalı görev", aktif: false }), g({ id: "baslik_onerisi", tur: "baslik_onerisi", istem: "İsteğe bağlı", grup: "istege_bagli" }),
  ], { guvenlik_enabled: true, cocuk_konular: ["İsrail"] });
  check("tam ek: düzenlenen zorunlu görev", !!t && /- onem_puani: Özel önem kuralı/.test(t) && !/ozet:/.test(t) && !/Kapalı görev|İsteğe bağlı/.test(t), t);
  check("tam ek: konular", !!t && /- cocuk_guvenli: Şu konular çocuğa uygun değildir.*İsrail/.test(t), t);
  check("tam ek: hiçbiri yoksa yok", tamAnalizEki([g({ id: "ozet", tur: "ozet" })], { guvenlik_enabled: true, cocuk_konular: [] }) === null);
  check("tam ek: güvenlik kapalıysa konu yok", tamAnalizEki([], { guvenlik_enabled: false, cocuk_konular: ["İsrail"] }) === null);
  /* çeviri eki: yalnız çevrilen dillerin düzenlenen talimatı */
  const c = ceviriEki([g({ id: "ceviri:en", tur: "ceviri", hedef_dil: "en", istem: "Use British spelling." }), g({ id: "ceviri:ar", tur: "ceviri", hedef_dil: "ar" })], ["en", "ar"]);
  check("çeviri eki", c === "Dile özel talimatlar:\n- en: Use British spelling.", c);
  check("çeviri eki: çevrilmeyen dil yok", ceviriEki([g({ id: "ceviri:en", tur: "ceviri", hedef_dil: "en", istem: "x x x x x" })], ["ar"]) === null);
  check("ekle: boşsa aynen", ekle("A", null) === "A" && ekle("A  ", "B") === "A\n\nB");
}

console.log(`\nEK TESTLER — GEÇTİ: ${pass}   KALDI: ${fail}\n`);
process.exit(fail === 0 ? 0 : 1);
