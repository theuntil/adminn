#!/usr/bin/env node
/**
 * YÖNETİM KONTEYNERİ — SÜREÇ YÖNETİCİSİ (30m)
 *
 * Dokploy'da yalnız üç konteyner var: Supabase, web ve bu Yönetim
 * konteyneri. Eskiden ayrı konteynerde çalışan servisler burada ayrı
 * süreçler olarak çalışıyor:
 *
 *   panel   Next.js yönetim paneli              :3000 (alan adı)
 *   bot     haber-bot: haber çekme, medya, yapay zekâ, piyasa,
 *           e-posta, bildirim ve IP işçileri    :8080 (yalnız içeride)
 *           + iç köprü (web postası, depolama imzası, web paketi)
 *                                                :8082 (yalnız 127.0.0.1)
 *   kimlik  kimlik ve posta API'si + web sitesi bağlantısı (web sunucusu
 *           çağırır)                             :8081 (iç ağ)
 *
 * ┌─ 30m: ORTAM DEĞİŞKENİ YOK ⚠️ ─────────────────────────────────────┐
 * │ Dokploy'da hiçbir değişken girilmiyor. İlk açılışta Supabase       │
 * │ bilgisi yoksa yalnız panel KURULUM KİPİNDE açılır: konsola (Dokploy │
 * │ logları) tek seferlik bir kurulum kodu yazılır; panelde bu kodla    │
 * │ Supabase adresi ve anahtarları girilir. Bilgiler kalıcı `veri`      │
 * │ diskinde (/app/veri) duruyor:                                       │
 * │   baglanti.json  Supabase adresi, herkese açık ve servis anahtarı   │
 * │   kasa.anahtar   sır kasasının çözme anahtarı (ilk açılışta üretilir)│
 * │ Diğer her şey (R2, CDN, adresler, sağlayıcılar) panelde ve kasada.  │
 * │ Eski kurulumun ortam değerleri ilk açılışta bir kez diske taşınır;  │
 * │ sonra Dokploy'dan silinebilir.                                      │
 * └────────────────────────────────────────────────────────────────────┘
 * ┌─ SÜREÇ BAŞINA KULLANICI ⚠️ ───────────────────────────────────────┐
 * │ Yönetici root olarak başlıyor ve her süreci AYRI bir kullanıcıyla  │
 * │ çalıştırıyor (kbpanel, kbbot, kbkimlik). /app/veri yalnız root'un;  │
 * │ servis anahtarı ve kasa anahtarı süreçlere ortamla veriliyor ve     │
 * │ başka kullanıcının süreci /proc üzerinden okuyamıyor. Panelde bir   │
 * │ açık bulunsa bile servis anahtarına ve kasa anahtarına ulaşılamaz.  │
 * │ Root değilse (geliştirme) hepsi aynı kullanıcıyla çalışır.          │
 * └────────────────────────────────────────────────────────────────────┘
 *
 * Görevler: süreçleri başlatmak, çökeni geri çekilerek yeniden başlatmak
 * (1 sn → 60 sn), logları önekle konsola ve süreç başına dönen dosyaya
 * yazmak, SIGTERM'de hepsini düzgün kapatmak, iç uçta (127.0.0.1:9000)
 * durumu vermek ve panelin kurulum/Supabase isteklerini karşılamak.
 *
 * Bağımlılığı yok (yalnız Node). PID 1 tini; zombi süreçleri o topluyor.
 */
import { spawn } from "node:child_process";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import {
  appendFileSync, chmodSync, chownSync, closeSync, existsSync, fsyncSync, lstatSync, mkdirSync,
  openSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, writeSync,
} from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { yedekSifrele, yedekCoz, parolaHatasi } from "./kasa-yedek.mjs";

const ORTAM = process.env;
const KOK = ORTAM.YONETIM_KOK || "/app";
const LOG_DIZIN = ORTAM.LOG_DIZIN || join(KOK, "loglar");
const VERI_DIZIN = ORTAM.VERI_DIZIN || join(KOK, "veri");
const TMP_DIZIN = ORTAM.TMP_DIR || "/tmp/haberbot";
const LOG_SINIR = Math.max(1, Number(ORTAM.LOG_DOSYA_MB || 10)) * 1024 * 1024;
const LOG_ADET = Math.max(1, Math.min(10, Number(ORTAM.LOG_DOSYA_ADET || 3)));
const KAPANMA_MS = Math.max(5_000, Number(ORTAM.KAPANMA_SURESI_MS || 55_000));
const SAGLIK_PORT = Number(ORTAM.YONETICI_SAGLIK_PORT || 9000);
const PANEL_PORT = String(ORTAM.PANEL_PORT || 3000);
const KIMLIK_PORT = String(ORTAM.KIMLIK_PORT || 8081);
const BOT_SAGLIK_PORT = String(ORTAM.HEALTH_PORT || 8080);
const KOPRU_PORT = String(ORTAM.POSTA_KOPRU_PORT || 8082);
const SATIR_SINIR = 16 * 1024;
const KASA_MODULU = ORTAM.KASA_MODULU || join(KOK, "isciler", "haber-bot", "dist", "kasa", "kasa.js");

/*
 * Açılış başına iç sırlar. Kimse elle yazmaz; ortamdan gelen değer yok
 * sayılır. Sızarsa yeniden başlatma yeter.
 *   KOPRU_SIRRI        panel → bot köprüsü (web postası, depolama imzası)
 *   KOPRU_KIMLIK_SIRRI kimlik → bot köprüsü (web sitesi paketi)
 *   KIMLIK_IC_SIRRI    panel → kimlik API'si (eski MAIL_API_KEY'in yerine)
 *   YONETICI_SIRRI     panel → bu süreç (kurulum, Supabase ayarı)
 */
const sir = () => randomBytes(32).toString("hex");
const KOPRU_SIRRI = sir();
const KOPRU_KIMLIK_SIRRI = sir();
const KIMLIK_IC_SIRRI = sir();
const YONETICI_SIRRI = sir();

/* ── Loglar ────────────────────────────────────────────────────── */

let dosyaLogu = true;
const yazilan = new Map();

function dosyayaYaz(ad, satir) {
  if (!dosyaLogu) return;
  const yol = join(LOG_DIZIN, `${ad}.log`);
  try {
    let boy = yazilan.get(ad);
    if (boy === undefined) boy = existsSync(yol) ? statSync(yol).size : 0;
    if (boy > LOG_SINIR) {
      for (let i = LOG_ADET - 1; i >= 1; i--) {
        const eski = `${yol}.${i}`;
        if (existsSync(eski)) renameSync(eski, `${yol}.${i + 1}`);
      }
      renameSync(yol, `${yol}.1`);
      boy = 0;
    }
    const kayit = `${new Date().toISOString()} ${satir}\n`;
    appendFileSync(yol, kayit, { mode: 0o644 });
    yazilan.set(ad, boy + Buffer.byteLength(kayit));
  } catch (e) {
    /* Disk dolu ya da izin yok: konsol logu sürer, dosya logu kapanır */
    dosyaLogu = false;
    process.stderr.write(`[yonetici] dosya logu kapandı: ${e instanceof Error ? e.message : String(e)}\n`);
  }
}

function logla(ad, satir, hata = false, yalnizKonsol = false) {
  const kisa = satir.length > SATIR_SINIR ? `${satir.slice(0, SATIR_SINIR)} …(kırpıldı)` : satir;
  (hata ? process.stderr : process.stdout).write(`[${ad}] ${kisa}\n`);
  if (!yalnizKonsol) dosyayaYaz(ad, kisa);
}
const ylog = (s) => logla("yonetici", s);

function satirlara(ad, akis, hata) {
  let tampon = "";
  akis.setEncoding("utf8");
  akis.on("data", (parca) => {
    tampon += parca;
    let i;
    while ((i = tampon.indexOf("\n")) >= 0) {
      const satir = tampon.slice(0, i).replace(/\r$/, "");
      tampon = tampon.slice(i + 1);
      if (satir.length) logla(ad, satir, hata);
    }
    /* Satır sonu gelmeyen dev çıktı belleği doldurmasın */
    if (tampon.length > SATIR_SINIR * 4) { logla(ad, tampon, hata); tampon = ""; }
  });
  akis.on("end", () => { if (tampon.length) logla(ad, tampon, hata); });
}

/* ── Kullanıcılar ve dizinler ──────────────────────────────────── */

const KOK_MU = typeof process.getuid === "function" && process.getuid() === 0;

/** /etc/passwd'den kullanıcı (getpwnam yok; bağımlılıksız) */
function kullaniciBul(ad) {
  try {
    for (const satir of readFileSync("/etc/passwd", "utf8").split("\n")) {
      const p = satir.split(":");
      if (p[0] === ad && p.length >= 4) return { ad, uid: Number(p[2]), gid: Number(p[3]) };
    }
  } catch { /* yok */ }
  return null;
}

/*
 * Root değilse hepsi bu kullanıcıyla (geliştirme, eski imaj). Root ise ve
 * ayrı kullanıcılar yoksa (eski imaj) çocuklar ASLA root olarak çalışmaz:
 * `node` kullanıcısına düşülür.
 */
const YEDEK_KULLANICI = KOK_MU ? kullaniciBul("node") : null;
function surecKullanicisi(ad) {
  if (!KOK_MU) return null;
  return kullaniciBul(ad) ?? YEDEK_KULLANICI;
}
const KULLANICI = {
  panel: surecKullanicisi("kbpanel"),
  bot: surecKullanicisi("kbbot"),
  kimlik: surecKullanicisi("kbkimlik"),
};

function sahiplen(yol, k, mod) {
  if (!KOK_MU) return;
  try {
    if (k) chownSync(yol, k.uid, k.gid);
    if (mod !== undefined) chmodSync(yol, mod);
  } catch (e) {
    ylog(`izin ayarlanamadı (${yol}): ${e instanceof Error ? e.message : String(e)}`);
  }
}

/** Eski imajın (uid 1000) bıraktığı dosyaları yeni sahibine geçir; sembolik bağları izlemeden */
function agacSahiplen(kok, k, enCok = 20_000) {
  if (!KOK_MU || !k) return;
  let sayac = 0;
  const yigin = [kok];
  while (yigin.length && sayac < enCok) {
    const yol = yigin.pop();
    let st;
    try { st = lstatSync(yol); } catch { continue; }
    if (st.isSymbolicLink()) continue;
    if (st.uid !== k.uid || st.gid !== k.gid) {
      try { chownSync(yol, k.uid, k.gid); } catch { /* geç */ }
    }
    sayac += 1;
    if (st.isDirectory()) {
      try { for (const ad of readdirSync(yol)) yigin.push(join(yol, ad)); } catch { /* geç */ }
    }
  }
}

function dizinleriHazirla() {
  try { mkdirSync(LOG_DIZIN, { recursive: true }); } catch { dosyaLogu = false; }
  /* loglar: yönetici yazar, panel okur (Sistem › Loglar) */
  sahiplen(LOG_DIZIN, { uid: 0, gid: 0 }, 0o755);
  if (KOK_MU) {
    try {
      for (const ad of readdirSync(LOG_DIZIN)) {
        const yol = join(LOG_DIZIN, ad);
        if (lstatSync(yol).isFile()) { chownSync(yol, 0, 0); chmodSync(yol, 0o644); }
      }
    } catch { /* boş */ }
  }
  /* veri: yalnız yönetici */
  mkdirSync(VERI_DIZIN, { recursive: true, mode: 0o700 });
  sahiplen(VERI_DIZIN, { uid: 0, gid: 0 }, 0o700);
  /* botun geçici medyası */
  try {
    mkdirSync(TMP_DIZIN, { recursive: true });
    if (KULLANICI.bot) { agacSahiplen(TMP_DIZIN, KULLANICI.bot); sahiplen(TMP_DIZIN, KULLANICI.bot, 0o700); }
  } catch (e) {
    ylog(`geçici dizin hazırlanamadı (${TMP_DIZIN}): ${e instanceof Error ? e.message : String(e)}`);
  }
  /* panelin önbelleği (Next.js .next/cache) */
  const onbellek = join(KOK, "panel", ".next", "cache");
  try {
    mkdirSync(onbellek, { recursive: true });
    if (KULLANICI.panel) agacSahiplen(onbellek, KULLANICI.panel);
  } catch { /* panel yoksa (geliştirme) */ }
}

/** /app/veri gerçekten bağlanmış bir disk mi (değilse yeniden oluşturmada her şey gider) */
function veriKalici() {
  try {
    const satirlar = readFileSync("/proc/self/mountinfo", "utf8").split("\n");
    return satirlar.some((s) => s.split(" ")[4] === VERI_DIZIN);
  } catch {
    return null;
  }
}

/* ── Güvenli dosya yazımı ──────────────────────────────────────── */

function guvenliYaz(yol, icerik) {
  const gecici = `${yol}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  const fd = openSync(gecici, "wx", 0o600);
  try {
    writeSync(fd, icerik);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
  renameSync(gecici, yol);
  sahiplen(yol, KOK_MU ? { uid: 0, gid: 0 } : null, 0o600);
}

function metinOku(yol) {
  try { return readFileSync(yol, "utf8"); } catch { return null; }
}

/* ── Kasa anahtarı ─────────────────────────────────────────────── */

const KASA_YOL = join(VERI_DIZIN, "kasa.anahtar");
const KASA_ESKI_YOL = join(VERI_DIZIN, "kasa.anahtar.eski");
const KASA_BICIM = /^kbk1\.[A-Za-z0-9_-]{40,400}$/;

let kasa = { anahtar: "", eski: "", kimlik: null, acik: null, kaynak: "yok" };

async function kasaModulu() {
  return import(pathToFileURL(KASA_MODULU).href);
}

async function kasaHazirla() {
  let dosya = (metinOku(KASA_YOL) ?? "").trim();
  const ortam = (ORTAM.KB_KASA_ANAHTARI ?? "").trim();
  const ortamEski = (ORTAM.KB_KASA_ANAHTARI_ESKI ?? "").trim();
  let kaynak = "disk";

  if (dosya && !KASA_BICIM.test(dosya)) {
    ylog("UYARI: diskteki kasa anahtarı bozuk; yeni anahtar üretilmeyecek (panel sırları çözülemez). /app/veri/kasa.anahtar dosyasını denetleyin.");
    kasa = { anahtar: "", eski: "", kimlik: null, kaynak: "bozuk" };
    return;
  }
  /*
   * 32 (S-04): disk kaybolduysa parolalı yedekten geri yükleme — KB_KASA_YEDEGI (panelden indirilen
   * dosyadaki kbky1… satırı) + KB_KASA_YEDEK_PAROLASI. Yalnız diskte anahtar yokken; çözülen anahtar
   * ortamdan gelmiş gibi diske taşınır. İki değişken sonra silinmeli (günlük bunu söyler).
   */
  const yedekSatiri = (ORTAM.KB_KASA_YEDEGI ?? "").trim();
  if (!dosya && !ortam && yedekSatiri) {
    try {
      const c = yedekCoz(yedekSatiri, ORTAM.KB_KASA_YEDEK_PAROLASI ?? "");
      if (KASA_BICIM.test(c.anahtar)) {
        guvenliYaz(KASA_YOL, `${c.anahtar}\n`);
        dosya = c.anahtar;
        kaynak = "yedekten";
        if (c.eski && KASA_BICIM.test(c.eski) && !metinOku(KASA_ESKI_YOL)) guvenliYaz(KASA_ESKI_YOL, `${c.eski}\n`);
        ylog(`kasa anahtarı parolalı yedekten geri yüklendi (kimlik ${c.kimlik ?? "?"}, yedek ${c.olusturuldu ?? "?"}). KB_KASA_YEDEGI ve KB_KASA_YEDEK_PAROLASI artık Dokploy'dan silinmeli.`);
      } else {
        ylog("UYARI: yedekteki kasa anahtarı biçimsiz; yok sayıldı");
      }
    } catch (e) {
      ylog(`UYARI: kasa yedeği açılamadı (${e instanceof Error ? e.message : String(e)}); yeni anahtar ÜRETİLMEYECEK — parolayı denetleyin.`);
      kasa = { anahtar: "", eski: "", kimlik: null, kaynak: "yedek_acilamadi" };
      return;
    }
  }
  if (!dosya && ortam) {
    if (!KASA_BICIM.test(ortam)) {
      ylog("UYARI: ortamdaki KB_KASA_ANAHTARI biçimsiz; yok sayıldı");
    } else {
      guvenliYaz(KASA_YOL, `${ortam}\n`);
      dosya = ortam;
      kaynak = "ortamdan_tasindi";
      ylog("kasa anahtarı ortamdan diske taşındı (/app/veri). KB_KASA_ANAHTARI artık Dokploy'dan silinebilir.");
    }
  }
  if (!dosya) {
    const m = await kasaModulu();
    const c = await m.anahtarCiftiUret();
    guvenliYaz(KASA_YOL, `${c.ozel}\n`);
    dosya = c.ozel;
    kaynak = "uretildi";
    ylog(`yeni kasa anahtarı üretildi (kimlik ${c.kimlik}); /app/veri diskinde. Diski yedekleyin: kaybolursa panelde girilen anahtarlar yeniden girilir.`);
  } else if (ortam && ortam !== dosya) {
    ylog("UYARI: ortamdaki KB_KASA_ANAHTARI diskteki anahtardan farklı; diskteki kullanılıyor. Ortamdaki değeri silin.");
  }

  let eski = (metinOku(KASA_ESKI_YOL) ?? "").trim();
  if (!eski && ortamEski && KASA_BICIM.test(ortamEski) && ortamEski !== dosya) {
    guvenliYaz(KASA_ESKI_YOL, `${ortamEski}\n`);
    eski = ortamEski;
    ylog("eski kasa anahtarı ortamdan diske taşındı (KB_KASA_ANAHTARI_ESKI artık silinebilir)");
  }
  if (eski && !KASA_BICIM.test(eski)) eski = "";

  let kimlik = null, acik = null;
  try {
    const m = await kasaModulu();
    if (typeof m.KasaAnahtarligi?.yukle === "function") {
      const k = await m.KasaAnahtarligi.yukle([dosya]);
      kimlik = k.etkin?.kimlik ?? null;
      acik = typeof k.etkin?.acik === "string" ? k.etkin.acik : null;
    }
  } catch (e) {
    ylog(`UYARI: kasa anahtarı okunamadı: ${e instanceof Error ? e.message : String(e)}`);
  }
  kasa = { anahtar: dosya, eski, kimlik, acik, kaynak };
}

/*
 * KASA AÇIK ANAHTARINI YÖNETİM SÜRECİ DE BİLDİRİYOR (yama 312 · denetim P-01)
 *
 * Panel sırları tarayıcıda bu açık anahtarla şifreliyor. Önceden yalnız
 * haber botu bildiriyordu: bot kapalıyken ya da henüz açılmamışken panel
 * "kasa anahtarı yok" deyip HİÇBİR sağlayıcıyı kaydedemiyordu. Anahtar
 * diskte, bu süreçte; açılışta ve 10 dakikada bir bildiriliyor (yalnız
 * açık anahtar ve kimliği — özel anahtar bu süreçten çıkmıyor).
 */
let kasaBildirildi = 0;
async function kasaBildir() {
  if (!baglanti || !kasa.kimlik || !kasa.acik) return;
  const r = await istek(`${baglanti.url}/rest/v1/rpc/kb_kasa_anahtar_bildir`, {
    method: "POST",
    headers: {
      apikey: baglanti.servis, authorization: `Bearer ${baglanti.servis}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ p_kimlik: kasa.kimlik, p_acik: kasa.acik, p_durum: "etkin", p_kaynak: "yonetici" }),
  });
  if (r.ok) {
    if (!kasaBildirildi) ylog(`kasa açık anahtarı bildirildi (kimlik ${kasa.kimlik})`);
    kasaBildirildi = Date.now();
  } else if (Date.now() - kasaBildirildi > 30 * 60_000) {
    ylog(`UYARI: kasa anahtarı bildirilemedi (HTTP ${r.durum ?? "?"}${r.hata ? `, ${r.hata}` : ""}); bot açılınca o bildirir`);
    kasaBildirildi = Date.now() - 20 * 60_000;
  }
}

/* ── Supabase bağlantısı ───────────────────────────────────────── */

const BAGLANTI_YOL = join(VERI_DIZIN, "baglanti.json");
const BAGLANTI_ONCEKI_YOL = join(VERI_DIZIN, "baglanti.onceki.json");

function adresTemiz(u) {
  if (typeof u !== "string") return null;
  const t = u.trim().replace(/\/+$/, "");
  if (t.length > 300) return null;
  try {
    const x = new URL(t);
    if (x.protocol !== "https:" && x.protocol !== "http:") return null;
    if (x.username || x.password || x.search || x.hash) return null;
    if (x.pathname !== "/" && x.pathname !== "") return null;
    return `${x.protocol}//${x.host}`;
  } catch {
    return null;
  }
}
const ANAHTAR = /^[A-Za-z0-9._-]{20,2000}$/;

/** Girdiyi doğrula; hata iletisi Türkçe, değerleri içermez */
function baglantiDenetle(s) {
  if (!s || typeof s !== "object") return { hata: "Supabase bilgileri eksik" };
  const url = adresTemiz(s.url);
  if (!url) return { hata: "Supabase adresi https://alanadi biçiminde olmalı (yol olmadan)" };
  const anon = typeof s.anon === "string" ? s.anon.trim() : "";
  const servis = typeof s.servis === "string" ? s.servis.trim() : "";
  if (!ANAHTAR.test(anon)) return { hata: "Herkese açık (anon / publishable) anahtar geçersiz görünüyor" };
  if (!ANAHTAR.test(servis)) return { hata: "Servis (service_role / secret) anahtarı geçersiz görünüyor" };
  if (anon === servis) return { hata: "İki anahtar aynı olamaz: biri herkese açık, biri servis anahtarı" };
  return { deger: { url, anon, servis } };
}

let baglanti = null;

function baglantiOku() {
  const ham = metinOku(BAGLANTI_YOL);
  if (!ham) return null;
  try {
    const j = JSON.parse(ham);
    const d = baglantiDenetle(j.supabase);
    if (d.hata) { ylog(`UYARI: /app/veri/baglanti.json geçersiz (${d.hata}); kurulum kipine geçiliyor`); return null; }
    return { ...d.deger, guncellendi: typeof j.guncellendi === "string" ? j.guncellendi : null };
  } catch {
    ylog("UYARI: /app/veri/baglanti.json okunamadı; kurulum kipine geçiliyor");
    return null;
  }
}

function baglantiYaz(b) {
  const onceki = metinOku(BAGLANTI_YOL);
  if (onceki) guvenliYaz(BAGLANTI_ONCEKI_YOL, onceki);
  const guncellendi = new Date().toISOString();
  guvenliYaz(BAGLANTI_YOL, `${JSON.stringify({ surum: 1, supabase: { url: b.url, anon: b.anon, servis: b.servis }, guncellendi }, null, 2)}\n`);
  return { ...b, guncellendi };
}

function baglantiHazirla() {
  let b = baglantiOku();
  const ortam = {
    url: ORTAM.SUPABASE_URL || ORTAM.NEXT_PUBLIC_SUPABASE_URL || "",
    anon: ORTAM.SUPABASE_ANON_KEY || ORTAM.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
    servis: ORTAM.SUPABASE_SERVICE_ROLE_KEY || ORTAM.SUPABASE_SERVICE_KEY || "",
  };
  const ortamVar = Boolean(ortam.url || ortam.anon || ortam.servis);
  if (!b && ortamVar) {
    const d = baglantiDenetle(ortam);
    if (d.hata) {
      ylog(`ortamdaki Supabase bilgisi eksik ya da hatalı (${d.hata}); kurulum ekranından girilecek`);
    } else {
      b = baglantiYaz(d.deger);
      ylog("Supabase bağlantısı ortamdan diske taşındı (/app/veri). SUPABASE_* değişkenleri artık Dokploy'dan silinebilir.");
    }
  } else if (b && ortamVar) {
    const d = baglantiDenetle(ortam);
    if (!d.hata && (d.deger.url !== b.url || d.deger.anon !== b.anon || d.deger.servis !== b.servis)) {
      ylog("UYARI: ortamdaki SUPABASE_* diskteki bağlantıdan farklı; diskteki (paneldeki) kullanılıyor. Ortamdakini silin.");
    }
  }
  baglanti = b;
}

/** Anahtarın görünen ipucu: türü ve son 4 hanesi (değer yok) */
function ipucu(a) {
  if (!a) return null;
  const tur = a.startsWith("eyJ") ? "JWT" : a.startsWith("sb_publishable_") ? "sb_publishable" : a.startsWith("sb_secret_") ? "sb_secret" : "anahtar";
  return `${tur} ••••${a.slice(-4)}`;
}

/** JWT'nin rol iddiası (imzası burada doğrulanmıyor; asıl sınama istekle) */
function jwtRolu(a) {
  if (!a.startsWith("eyJ")) return null;
  try {
    const p = JSON.parse(Buffer.from(a.split(".")[1] ?? "", "base64url").toString("utf8"));
    return typeof p.role === "string" ? p.role : null;
  } catch {
    return null;
  }
}

/* ── Supabase sınaması ─────────────────────────────────────────── */

async function istek(url, secenek = {}) {
  try {
    const r = await fetch(url, { ...secenek, signal: AbortSignal.timeout(8000), redirect: "manual" });
    let govde = null;
    const metin = await r.text().catch(() => "");
    try { govde = metin ? JSON.parse(metin) : null; } catch { govde = metin.slice(0, 300); }
    return { ok: r.ok, durum: r.status, govde };
  } catch (e) {
    const sebep = e instanceof Error ? (e.cause instanceof Error ? e.cause.message : e.message) : String(e);
    return { ok: false, durum: null, govde: null, hata: sebep };
  }
}

/**
 * Adres, iki anahtar ve şema. Dönen adımlar panelde liste olarak görünür;
 * anahtar değerleri hiçbir iletiye girmez.
 */
async function supabaseSina(s) {
  const adimlar = [];
  const ekle = (ad, ok, ileti) => { adimlar.push({ ad, ok, ileti }); return ok; };
  const d = baglantiDenetle(s);
  if (d.hata) return { ok: false, adimlar: [{ ad: "Bilgiler", ok: false, ileti: d.hata }], sema: null, kurucu: null };
  const { url, anon, servis } = d.deger;

  const arol = jwtRolu(anon);
  const srol = jwtRolu(servis);
  if (arol && arol !== "anon") return { ok: false, adimlar: [{ ad: "Herkese açık anahtar", ok: false, ileti: `Bu anahtarın rolü "${arol}"; anon anahtarı girin` }], sema: null, kurucu: null };
  if (srol && srol !== "service_role") return { ok: false, adimlar: [{ ad: "Servis anahtarı", ok: false, ileti: `Bu anahtarın rolü "${srol}"; service_role anahtarını girin` }], sema: null, kurucu: null };
  if (anon.startsWith("sb_secret_")) return { ok: false, adimlar: [{ ad: "Herkese açık anahtar", ok: false, ileti: "Bu bir gizli (sb_secret_) anahtar; tarayıcıya gidecek alana publishable anahtarı girin" }], sema: null, kurucu: null };

  const saglik = await istek(`${url}/auth/v1/health`, { headers: { apikey: anon } });
  if (saglik.durum === null) {
    ekle("Adres", false, `Ulaşılamadı: ${saglik.hata ?? "bağlantı kurulamadı"}`);
    return { ok: false, adimlar, sema: null, kurucu: null };
  }
  if (saglik.durum === 401 || saglik.durum === 403) {
    ekle("Adres", true, "Supabase yanıt verdi");
    ekle("Herkese açık anahtar", false, "Reddedildi: anon/publishable anahtar yanlış");
    return { ok: false, adimlar, sema: null, kurucu: null };
  }
  if (!saglik.ok) {
    ekle("Adres", false, `Beklenmeyen yanıt (HTTP ${saglik.durum}); adres Supabase'in ana adresi mi (…/auth/v1 değil)?`);
    return { ok: false, adimlar, sema: null, kurucu: null };
  }
  ekle("Adres", true, "Supabase yanıt verdi");
  ekle("Herkese açık anahtar", true, "Kabul edildi");

  const bas = (a) => ({ apikey: a, authorization: `Bearer ${a}`, "content-type": "application/json" });
  /* kurulum_bekliyor anon'a açık: şema var mı ve kurucu var mı */
  const kb = await istek(`${url}/rest/v1/rpc/kurulum_bekliyor`, { method: "POST", headers: bas(anon), body: "{}" });
  /* kb_web_paketi_veri yalnız servise açık ve 30m şemasıyla geldi: anahtar + şema sürümü tek istekte */
  const sv = await istek(`${url}/rest/v1/rpc/kb_web_paketi_veri`, { method: "POST", headers: bas(servis), body: "{}" });
  const servisRed = sv.durum === 401 || sv.durum === 403
    || (sv.govde && typeof sv.govde === "object" && /permission denied|JWT|invalid api key/i.test(String(sv.govde.message ?? "")));
  if (servisRed) {
    ekle("Servis anahtarı", false, "Reddedildi: service_role/secret anahtar yanlış");
    return { ok: false, adimlar, sema: null, kurucu: null };
  }
  const islevYok = (x) => x.durum === 404 || (x.govde && typeof x.govde === "object" && x.govde.code === "PGRST202");
  if (islevYok(kb)) {
    ekle("Servis anahtarı", sv.ok || islevYok(sv), sv.ok ? "Kabul edildi" : "Denetlenemedi (şema yok)");
    ekle("Veritabanı şeması", false, "Kurulmamış: kurulum.sql'i Supabase › SQL Editor'de çalıştırın, sonra yeniden sınayın");
    return { ok: false, adimlar, sema: { kurulu: false, guncel: false }, kurucu: null };
  }
  if (islevYok(sv)) {
    ekle("Servis anahtarı", true, "Kabul edildi");
    ekle("Veritabanı şeması", false, "Eski: paketteki kurulum.sql'i çalıştırın (veriler korunur), sonra yeniden sınayın");
    return { ok: false, adimlar, sema: { kurulu: true, guncel: false }, kurucu: null };
  }
  if (!sv.ok) {
    ekle("Servis anahtarı", false, `Beklenmeyen yanıt (HTTP ${sv.durum ?? "-"})`);
    return { ok: false, adimlar, sema: null, kurucu: null };
  }
  ekle("Servis anahtarı", true, "Kabul edildi");
  ekle("Veritabanı şeması", true, "Kurulu ve güncel");
  const bekliyor = kb.ok && kb.govde && typeof kb.govde === "object" ? Boolean(kb.govde.bekliyor) : null;
  return { ok: true, adimlar, sema: { kurulu: true, guncel: true }, kurucu: { var: bekliyor === null ? null : !bekliyor } };
}

/**
 * Oturum belirteci: geçerli Supabase'de bağlantıyı (servis anahtarı = sır) değiştirebilir mi; kim.
 * yama 315: izin veritabanında — kb_yetki('sir.yonet') (Sahip; Yönetici rolünde öntanımla açık).
 * Eski şema (kb_yetki yok, 404): eskisi gibi is_admin().
 */
async function yoneticiDogrula(erisim) {
  if (!baglanti || typeof erisim !== "string" || !/^[A-Za-z0-9._-]{20,4000}$/.test(erisim)) return null;
  const k = await istek(`${baglanti.url}/auth/v1/user`, { headers: { apikey: baglanti.anon, authorization: `Bearer ${erisim}` } });
  const id = k.ok && k.govde && typeof k.govde === "object" ? k.govde.id : null;
  if (typeof id !== "string") return null;
  const basliklar = { apikey: baglanti.anon, authorization: `Bearer ${erisim}`, "content-type": "application/json" };
  const y = await istek(`${baglanti.url}/rest/v1/rpc/kb_yetki`, {
    method: "POST", headers: basliklar, body: JSON.stringify({ p_izin: "sir.yonet" }),
  });
  if (y.durum === 404) {
    const e = await istek(`${baglanti.url}/rest/v1/rpc/is_admin`, { method: "POST", headers: basliklar, body: "{}" });
    return e.ok && e.govde === true ? id : null;
  }
  return y.ok && y.govde === true ? id : null;
}

async function kayitYaz(eylem, kisi, ayrinti) {
  if (!baglanti) return;
  await istek(`${baglanti.url}/rest/v1/admin_log`, {
    method: "POST",
    headers: {
      apikey: baglanti.servis, authorization: `Bearer ${baglanti.servis}`,
      "content-type": "application/json", prefer: "return=minimal",
    },
    body: JSON.stringify({ actor_id: kisi, action: eylem, detail: ayrinti }),
  });
}

/* ── Kurulum kodu ──────────────────────────────────────────────── */

const KOD_YOL = join(VERI_DIZIN, "kurulum.kodu");
const ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const kodNormal = (s) => String(s ?? "").toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/[IL]/g, "1").replace(/O/g, "0");
let kurulumKodu = null;

function kodUret() {
  const b = randomBytes(12);
  let k = "";
  for (let i = 0; i < 12; i++) k += ABC[b[i] % 32];
  return `${k.slice(0, 4)}-${k.slice(4, 8)}-${k.slice(8, 12)}`;
}

function kurulumKoduHazirla() {
  let k = (metinOku(KOD_YOL) ?? "").trim();
  if (!/^[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(k)) {
    k = kodUret();
    guvenliYaz(KOD_YOL, `${k}\n`);
  }
  kurulumKodu = k;
  /* ⚠ Kod log DOSYASINA yazılmıyor (panel Sistem › Loglar'da okuyor); yalnız konsola (Dokploy logları) */
  const satirlar = [
    "╔══════════════════════════════════════════════════════════╗",
    `║  KURULUM KODU:  ${k}                           ║`,
    "║  Panelin adresini açın; kurulum ekranı bu kodu isteyecek. ║",
    "╚══════════════════════════════════════════════════════════╝",
  ];
  for (const s of satirlar) logla("yonetici", s, false, true);
  ylog("kurulum kipinde: kurulum kodu konsola yazıldı (Dokploy › Yönetim › Logs)");
}

const deneme = { sayi: 0, pencere: 0 };
function kodDogru(girdi) {
  if (!kurulumKodu) return false;
  const simdi = Date.now();
  if (simdi - deneme.pencere > 15 * 60_000) { deneme.sayi = 0; deneme.pencere = simdi; }
  if (deneme.sayi >= 10) return false;
  const a = createHash("sha256").update(kodNormal(girdi)).digest();
  const b = createHash("sha256").update(kodNormal(kurulumKodu)).digest();
  const ok = timingSafeEqual(a, b);
  if (!ok) {
    deneme.sayi += 1;
    if (deneme.sayi === 10) ylog("UYARI: kurulum koduna 10 yanlış deneme; 15 dakika yeni deneme kabul edilmiyor");
  }
  return ok;
}

/* ── Süreç ortamları ───────────────────────────────────────────── */

/** Yönetici kendi ayar değişkenlerini ve diske taşınan sırları süreçlere geçirmiyor */
const YONETICI_DEGISKENLERI = /^(ISCI_|PANEL_PORT$|KIMLIK_PORT$|KIMLIK_TRUST_PROXY_HOPS$|YONETICI_|LOG_DOSYA_|KAPANMA_SURESI_MS$|POSTA_KOPRU_|KOPRU_|KIMLIK_IC_SIRRI$|KB_YONETICI_|KB_KURULUM$|VERI_DIZIN$|KASA_MODULU$|SUPABASE_URL$|SUPABASE_ANON_KEY$|SUPABASE_SERVICE_ROLE_KEY$|SUPABASE_SERVICE_KEY$|NEXT_PUBLIC_SUPABASE_|KB_KASA_ANAHTARI)/;

function temelOrtam() {
  const o = {};
  for (const [k, v] of Object.entries(ORTAM)) {
    if (v !== undefined && !YONETICI_DEGISKENLERI.test(k)) o[k] = v;
  }
  return o;
}

/** Kimlik API'sinin görmeyeceği değişkenler: kasa ve bildirim anahtarları onun işi değil */
const KIMLIK_YASAK = [/^IHA_/, /^FCM_/, /^VAPID_PRIVATE_KEY$/, /^CLOUDFLARE_API_TOKEN$/, /^OPENAI_/, /^ANTHROPIC_/];

function suz(kaynak, yasaklar) {
  const out = {};
  for (const [k, v] of Object.entries(kaynak)) if (!yasaklar.some((r) => r.test(k))) out[k] = v;
  return out;
}

/*
 * ⚠ PANEL İZİN LİSTESİYLE: tarayıcıya sayfa sunan süreç; yalnız işine
 *   yarayan değişkenleri alıyor. Servis anahtarı, kasa anahtarı, R2 ve
 *   diğer eski sırlar HİÇ verilmiyor (eskiden yasak listesiyle süzülüyordu).
 */
const PANEL_IZINLI = /^(NODE_ENV|TZ|PATH|LANG|LC_ALL|NEXT_TELEMETRY_DISABLED|CDN_BASE|NEXT_PUBLIC_CDN_BASE|SITE_URL|NEXT_PUBLIC_SITE_URL|LOG_LEVEL)$/;

function panelOrtami(kurulum) {
  const o = {};
  for (const [k, v] of Object.entries(ORTAM)) if (v !== undefined && PANEL_IZINLI.test(k)) o[k] = v;
  o.PORT = PANEL_PORT;
  o.HOSTNAME = "0.0.0.0";
  o.HOME = "/tmp";
  o.LOG_DIZIN = LOG_DIZIN;
  o.KB_YONETICI_URL = `http://127.0.0.1:${SAGLIK_PORT}`;
  o.KB_YONETICI_SIRRI = YONETICI_SIRRI;
  if (kurulum || !baglanti) {
    o.KB_KURULUM = "1";
    return o;
  }
  o.SUPABASE_URL = baglanti.url;
  o.SUPABASE_ANON_KEY = baglanti.anon;
  /* Kimlik API'si aynı konteynerde: panel ona içeriden, açılış başına sırla ulaşıyor */
  o.MAIL_API_URL = `http://127.0.0.1:${KIMLIK_PORT}`;
  o.KIMLIK_IC_SIRRI = KIMLIK_IC_SIRRI;
  /* İç köprü (bot): web postası ve depolama imzası */
  o.POSTA_KOPRU_URL = `http://127.0.0.1:${KOPRU_PORT}`;
  o.POSTA_KOPRU_SIRRI = KOPRU_SIRRI;
  return o;
}

function botOrtami() {
  const o = temelOrtam();
  delete o.PORT;
  delete o.HOSTNAME;
  o.HOME = "/tmp";
  o.SUPABASE_URL = baglanti.url;
  o.SUPABASE_ANON_KEY = baglanti.anon;
  o.SUPABASE_SERVICE_ROLE_KEY = baglanti.servis;
  if (kasa.anahtar) o.KB_KASA_ANAHTARI = kasa.anahtar;
  if (kasa.eski) o.KB_KASA_ANAHTARI_ESKI = kasa.eski;
  o.HEALTH_PORT = BOT_SAGLIK_PORT;
  o.POSTA_KOPRU_PORT = KOPRU_PORT;
  o.POSTA_KOPRU_SIRRI = KOPRU_SIRRI;
  o.KOPRU_KIMLIK_SIRRI = KOPRU_KIMLIK_SIRRI;
  /* Tek örnek: hız sınırı deposu bellekte (Redis konteyneri yok) */
  if (!o.REDIS_URL) o.REDIS_URL = "yok";
  o.TMP_DIR = TMP_DIZIN;
  if (!o.INSTANCE_ID) o.INSTANCE_ID = "yonetim-bot";
  if (!o.NODE_OPTIONS) o.NODE_OPTIONS = "--max-old-space-size=2048";
  if (!o.UV_THREADPOOL_SIZE) o.UV_THREADPOOL_SIZE = "6";
  return o;
}

function kimlikOrtami() {
  const o = suz(temelOrtam(), KIMLIK_YASAK);
  o.PORT = KIMLIK_PORT;
  o.HOME = "/tmp";
  delete o.HOSTNAME;
  delete o.HEALTH_PORT;
  delete o.NODE_OPTIONS;
  o.SUPABASE_URL = baglanti.url;
  o.SUPABASE_SERVICE_ROLE_KEY = baglanti.servis;
  o.KIMLIK_IC_SIRRI = KIMLIK_IC_SIRRI;
  o.KOPRU_URL = `http://127.0.0.1:${KOPRU_PORT}`;
  o.KOPRU_KIMLIK_SIRRI = KOPRU_KIMLIK_SIRRI;
  /*
   * ⚠ ÖNÜNDE VEKİL YOK: web sunucusu iç ağdan doğrudan çağırıyor ve okurun
   *   IP'sini imzalı `X-KB-Istemci-IP` başlığıyla iletiyor. Vekil sayısı 0;
   *   1 olsaydı iç ağdaki biri sahte X-Forwarded-For ile hız sınırını aşardı.
   */
  o.TRUST_PROXY_HOPS = String(ORTAM.KIMLIK_TRUST_PROXY_HOPS || "0");
  if (!o.WORKER_NAME) o.WORKER_NAME = "yonetim-kimlik";
  return o;
}

const SURECLER = [
  {
    ad: "panel",
    etkin: ORTAM.ISCI_PANEL !== "0",
    gerekSupabase: false,
    komut: process.execPath,
    arg: [join(KOK, "panel", "server.js")],
    cwd: join(KOK, "panel"),
    ortam: () => panelOrtami(kip === "kurulum"),
  },
  {
    ad: "bot",
    etkin: ORTAM.ISCI_BOT !== "0",
    gerekSupabase: true,
    /*
     * ⚠ DÜŞÜK ÖNCELİK (nice 10): video dönüştürmesi (ffmpeg, bottan
     *   doğuyor ve önceliği miras alıyor) bütün çekirdekleri doldursa
     *   bile panel ve kimlik API'si yanıt vermeye devam ediyor.
     */
    komut: "nice",
    arg: ["-n", String(ORTAM.ISCI_BOT_NICE || 10), process.execPath,
          join(KOK, "isciler", "haber-bot", "dist", "index.js")],
    cwd: join(KOK, "isciler", "haber-bot"),
    ortam: botOrtami,
  },
  {
    ad: "kimlik",
    etkin: ORTAM.ISCI_KIMLIK !== "0",
    gerekSupabase: true,
    komut: process.execPath,
    arg: [join(KOK, "isciler", "kimlik", "dist", "index.js")],
    cwd: join(KOK, "isciler", "kimlik"),
    ortam: kimlikOrtami,
  },
];

/* ── Süreç yaşam döngüsü ─────────────────────────────────────── */

/** "kurulum": Supabase bilgisi yok, yalnız panel (kurulum ekranı) · "normal" */
let kip = "kurulum";
let kapaniyor = false;
const durum = new Map();

function baslat(s) {
  const d = durum.get(s.ad) ?? { yenidenBaslatma: 0, ardisik: 0, sonCikis: null, cocuk: null, baslama: null, bekleme: null, planli: false };
  durum.set(s.ad, d);
  if (kapaniyor || d.cocuk) return;
  if (s.gerekSupabase && kip !== "normal") return;
  const k = KULLANICI[s.ad];
  let cocuk;
  try {
    cocuk = spawn(s.komut, s.arg, {
      cwd: s.cwd, env: s.ortam(), stdio: ["ignore", "pipe", "pipe"],
      ...(k ? { uid: k.uid, gid: k.gid } : {}),
    });
  } catch (e) {
    ylog(`${s.ad} başlatılamadı: ${e instanceof Error ? e.message : String(e)}`);
    planla(s, d);
    return;
  }
  d.cocuk = cocuk;
  d.baslama = Date.now();
  ylog(`${s.ad} başladı (pid ${cocuk.pid ?? "?"}${k ? `, kullanıcı ${k.ad}` : ""})`);
  satirlara(s.ad, cocuk.stdout, false);
  satirlara(s.ad, cocuk.stderr, true);
  cocuk.on("error", (e) => ylog(`${s.ad} hata: ${e.message}`));
  cocuk.on("exit", (kod, sinyal) => {
    const sure = Date.now() - (d.baslama ?? Date.now());
    d.cocuk = null;
    d.sonCikis = { kod, sinyal, zaman: new Date().toISOString(), sure_ms: sure };
    if (kapaniyor) { ylog(`${s.ad} kapandı (${sinyal ?? kod})`); return; }
    if (d.planli) {
      /* Kip ya da bağlantı değişti: beklemeden, sayacı artırmadan yeniden */
      d.planli = false;
      d.ardisik = 0;
      ylog(`${s.ad} yeni ayarlarla yeniden başlatılıyor`);
      baslat(s);
      return;
    }
    ylog(`${s.ad} beklenmedik biçimde çıktı (kod ${kod ?? "-"}, sinyal ${sinyal ?? "-"}, ${Math.round(sure / 1000)} sn çalıştı)`);
    /* Bir dakikadan uzun çalıştıysa geri çekilme sıfırlanıyor */
    d.ardisik = sure > 60_000 ? 1 : d.ardisik + 1;
    planla(s, d);
  });
}

function planla(s, d) {
  if (kapaniyor) return;
  const bekle = Math.min(60_000, 1_000 * 2 ** Math.max(0, d.ardisik - 1));
  d.yenidenBaslatma += 1;
  ylog(`${s.ad} ${Math.round(bekle / 1000)} sn sonra yeniden başlatılacak (${d.yenidenBaslatma}. kez)`);
  d.bekleme = setTimeout(() => { d.bekleme = null; baslat(s); }, bekle);
}

/** Çalışanı düzgün kapatıp yeni ortamla başlat; çalışmıyorsa başlat */
function yenidenBaslat(s) {
  if (!s.etkin) return;
  const d = durum.get(s.ad);
  if (d?.bekleme) { clearTimeout(d.bekleme); d.bekleme = null; }
  if (d?.cocuk) {
    d.planli = true;
    try { d.cocuk.kill("SIGTERM"); } catch { /* çıkmış */ }
    const c = d.cocuk;
    setTimeout(() => { if (d.cocuk === c) { try { c.kill("SIGKILL"); } catch { /* yok */ } } }, KAPANMA_MS);
  } else {
    baslat(s);
  }
}

async function kapat(sinyal) {
  if (kapaniyor) return;
  kapaniyor = true;
  ylog(`${sinyal} alındı; süreçler kapatılıyor (en çok ${Math.round(KAPANMA_MS / 1000)} sn)`);
  for (const d of durum.values()) if (d.bekleme) clearTimeout(d.bekleme);
  const canli = [...durum.entries()].filter(([, d]) => d.cocuk);
  for (const [, d] of canli) { try { d.cocuk.kill("SIGTERM"); } catch { /* çoktan çıkmış */ } }
  const son = Date.now() + KAPANMA_MS;
  while (Date.now() < son && [...durum.values()].some((d) => d.cocuk)) {
    await new Promise((r) => setTimeout(r, 200));
  }
  for (const [ad, d] of durum.entries()) {
    if (d.cocuk) { ylog(`${ad} süresinde kapanmadı; zorla durduruluyor`); try { d.cocuk.kill("SIGKILL"); } catch { /* yok */ } }
  }
  sunucu.close();
  ylog("kapandı");
  process.exit(0);
}

/** Kurulum bitti: bot ve kimlik başlar, panel normal kipte yeniden açılır */
function normaleGec() {
  kip = "normal";
  try { unlinkSync(KOD_YOL); } catch { /* yok */ }
  kurulumKodu = null;
  ylog("kurulum tamamlandı: Supabase bağlantısı kaydedildi; süreçler normal kipte başlıyor");
  void kasaBildir();
  for (const s of SURECLER) {
    if (!s.etkin) continue;
    if (s.ad === "panel") yenidenBaslat(s);
    else baslat(s);
  }
}

/* ── İç uç (yalnız 127.0.0.1) ─────────────────────────────────── */

function govdeOku(req, enCok = 64 * 1024) {
  return new Promise((coz, red) => {
    let boy = 0;
    const parcalar = [];
    req.on("data", (p) => {
      boy += p.length;
      if (boy > enCok) { red(new Error("çok büyük")); req.destroy(); return; }
      parcalar.push(p);
    });
    req.on("end", () => {
      try { coz(JSON.parse(Buffer.concat(parcalar).toString("utf8") || "{}")); } catch { red(new Error("JSON değil")); }
    });
    req.on("error", red);
  });
}

function yanit(res, kod, veri) {
  res.writeHead(kod, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(veri));
}

function sirDogru(req) {
  const g = req.headers["x-kb-yonetici"];
  if (typeof g !== "string" || g.length !== YONETICI_SIRRI.length) return false;
  return timingSafeEqual(Buffer.from(g), Buffer.from(YONETICI_SIRRI));
}

/* yama 312 (denetim O-04): tek sürüm kaynağı — paketin kökündeki SURUM dosyası */
const SURUM = (() => {
  for (const y of [join(KOK, "SURUM"), join(KOK, "..", "SURUM")]) {
    try { const t = readFileSync(y, "utf8").trim(); if (/^[0-9A-Za-z._-]{3,40}$/.test(t)) return t; } catch { /* yok */ }
  }
  return "geliştirme";
})();

function surecDurumu() {
  return SURECLER.map((s) => {
    const d = durum.get(s.ad);
    return {
      ad: s.ad,
      etkin: s.etkin && (!s.gerekSupabase || kip === "normal"),
      calisiyor: Boolean(d?.cocuk),
      pid: d?.cocuk?.pid ?? null,
      baslama: d?.baslama ? new Date(d.baslama).toISOString() : null,
      yeniden_baslatma: d?.yenidenBaslatma ?? 0,
      son_cikis: d?.sonCikis ?? null,
      kullanici: KULLANICI[s.ad]?.ad ?? null,
    };
  });
}

let kaydediliyor = false;
/* 32 (S-04): yedek üretimi pahalı (scrypt): 10 dakikada en çok 5 */
const yedekSayac = { pencere: 0, sayi: 0 };

async function isle(req, res) {
  const yol = (req.url ?? "").split("?")[0];
  if (req.method === "GET" && yol === "/saglik") {
    yanit(res, 200, { kapaniyor, kip, surecler: surecDurumu() });
    return;
  }
  if (!sirDogru(req)) { yanit(res, 404, { hata: "yok" }); return; }

  if (req.method === "GET" && yol === "/durum") {
    yanit(res, 200, {
      kip,
      supabase: baglanti ? {
        url: baglanti.url, anon: ipucu(baglanti.anon), servis: ipucu(baglanti.servis), guncellendi: baglanti.guncellendi,
      } : null,
      kasa: { kimlik: kasa.kimlik, kaynak: kasa.kaynak, eski_anahtar: Boolean(kasa.eski) },
      veri: { dizin: VERI_DIZIN, kalici: veriKalici() },
      ayri_kullanici: KOK_MU && Boolean(KULLANICI.panel && KULLANICI.panel.uid !== 0),
      surecler: surecDurumu(),
      surum: SURUM,
    });
    return;
  }
  if (req.method !== "POST") { yanit(res, 405, { hata: "yöntem" }); return; }

  let g;
  try { g = await govdeOku(req); } catch (e) { yanit(res, 400, { hata: e instanceof Error ? e.message : "gövde" }); return; }

  /* ── kurulum kipi ── */
  if (yol.startsWith("/kurulum/")) {
    if (kip !== "kurulum") { yanit(res, 409, { hata: "Kurulum zaten tamamlanmış" }); return; }
    if (deneme.sayi >= 10 && Date.now() - deneme.pencere <= 15 * 60_000) {
      yanit(res, 429, { hata: "Çok fazla yanlış deneme; 15 dakika sonra yeniden deneyin" });
      return;
    }
    if (!kodDogru(g.kod)) { yanit(res, 403, { hata: "Kurulum kodu yanlış" }); return; }
    if (yol === "/kurulum/kod") { yanit(res, 200, { ok: true }); return; }
    if (yol === "/kurulum/sina") { yanit(res, 200, await supabaseSina(g.supabase)); return; }
    if (yol === "/kurulum/kaydet") {
      if (kaydediliyor) { yanit(res, 409, { hata: "Kaydediliyor" }); return; }
      kaydediliyor = true;
      try {
        const sonuc = await supabaseSina(g.supabase);
        if (!sonuc.ok) { yanit(res, 200, { ...sonuc, kaydedildi: false }); return; }
        const d = baglantiDenetle(g.supabase);
        baglanti = baglantiYaz(d.deger);
        /* panelin adresi biliniyorsa ve veritabanında boşsa yaz (e-postalardaki panel bağlantıları) */
        const panelAdresi = adresTemiz(g.panel_adresi);
        if (panelAdresi && panelAdresi.startsWith("https://")) {
          await istek(`${baglanti.url}/rest/v1/mail_settings?id=is.true&panel_url=is.null`, {
            method: "PATCH",
            headers: {
              apikey: baglanti.servis, authorization: `Bearer ${baglanti.servis}`,
              "content-type": "application/json", prefer: "return=minimal",
            },
            body: JSON.stringify({ panel_url: panelAdresi }),
          });
        }
        await kayitYaz("kurulum_supabase", null, { url: baglanti.url, yol: "kurulum_ekrani" });
        yanit(res, 200, { ...sonuc, kaydedildi: true });
        setTimeout(normaleGec, 1200);
      } finally {
        kaydediliyor = false;
      }
      return;
    }
    yanit(res, 404, { hata: "yok" });
    return;
  }

  /*
   * ── 32 (S-04): kasa anahtarının parolalı yedeği (yalnız sir.yonet) ──
   * Anahtar panele düz hâlde hiç gelmez: burada yöneticinin parolasıyla şifrelenir; indirme zamanı
   * veritabanına kişinin kendi belirteciyle yazılır (admin_kasa_yedeklendi — yetki orada da denetlenir).
   */
  if (yol === "/kasa/yedek") {
    if (kip !== "normal") { yanit(res, 409, { hata: "Önce kurulum" }); return; }
    const simdi = Date.now();
    if (simdi - yedekSayac.pencere > 10 * 60_000) { yedekSayac.pencere = simdi; yedekSayac.sayi = 0; }
    if (++yedekSayac.sayi > 5) { yanit(res, 429, { hata: "Çok sık; 10 dakika sonra yeniden deneyin" }); return; }
    const kisi = await yoneticiDogrula(g.erisim);
    if (!kisi) { yanit(res, 403, { hata: "Yalnız sır yönetme izni olanlar (oturum yeniden doğrulanamadı)" }); return; }
    const ph = parolaHatasi(g.parola);
    if (ph) { yanit(res, 400, { hata: ph }); return; }
    if (!kasa.anahtar) { yanit(res, 409, { hata: "Kasa anahtarı yok ya da okunamadı" }); return; }
    const isaret = await istek(`${baglanti.url}/rest/v1/rpc/admin_kasa_yedeklendi`, {
      method: "POST",
      headers: { apikey: baglanti.anon, authorization: `Bearer ${g.erisim}`, "content-type": "application/json" },
      body: "{}",
    });
    if (!isaret.ok && isaret.durum !== 404) { yanit(res, 403, { hata: "Yedek kaydı yazılamadı (izin?)" }); return; }
    const yedek = yedekSifrele({ anahtar: kasa.anahtar, eski: kasa.eski || null, kimlik: kasa.kimlik }, g.parola);
    ylog(`kasa yedeği indirildi (kimlik ${kasa.kimlik ?? "?"})`);
    yanit(res, 200, { yedek, kimlik: kasa.kimlik, olusturuldu: new Date().toISOString() });
    return;
  }

  /* ── normal kip: Supabase bağlantısını değiştirme (yalnız yönetici) ── */
  if (yol === "/supabase/sina" || yol === "/supabase/kaydet") {
    if (kip !== "normal") { yanit(res, 409, { hata: "Önce kurulum" }); return; }
    const kisi = await yoneticiDogrula(g.erisim);
    if (!kisi) { yanit(res, 403, { hata: "Yalnız yöneticiler (oturum yeniden doğrulanamadı)" }); return; }
    const yeni = {
      url: g.supabase?.url,
      anon: g.supabase?.anon,
      /* servis anahtarı boş bırakıldıysa mevcut kalır (değeri panele hiç gelmiyor) */
      servis: typeof g.supabase?.servis === "string" && g.supabase.servis.trim() ? g.supabase.servis : baglanti.servis,
    };
    const sonuc = await supabaseSina(yeni);
    if (yol === "/supabase/sina" || !sonuc.ok) { yanit(res, 200, { ...sonuc, kaydedildi: false }); return; }
    if (kaydediliyor) { yanit(res, 409, { hata: "Kaydediliyor" }); return; }
    kaydediliyor = true;
    try {
      const eskiUrl = baglanti.url;
      await kayitYaz("kurulum_supabase", kisi, { eski_url: eskiUrl, yeni_url: adresTemiz(yeni.url), yol: "panel" });
      baglanti = baglantiYaz(baglantiDenetle(yeni).deger);
      ylog(`Supabase bağlantısı panelden değiştirildi (${eskiUrl} → ${baglanti.url}); bütün süreçler yeniden başlıyor`);
      yanit(res, 200, { ...sonuc, kaydedildi: true });
      setTimeout(() => { for (const s of SURECLER) yenidenBaslat(s); }, 1200);
    } finally {
      kaydediliyor = false;
    }
    return;
  }

  yanit(res, 404, { hata: "yok" });
}

const sunucu = createServer((req, res) => {
  isle(req, res).catch((e) => {
    ylog(`iç uç hatası: ${e instanceof Error ? e.message : String(e)}`);
    try { yanit(res, 500, { hata: "iç hata" }); } catch { /* yanıt gitmiş */ }
  });
});
sunucu.on("error", (e) => ylog(`iç uç açılamadı: ${e.message}`));

/* ── Başlangıç ─────────────────────────────────────────────────── */

process.on("SIGTERM", () => void kapat("SIGTERM"));
process.on("SIGINT", () => void kapat("SIGINT"));

async function basla() {
  dizinleriHazirla();
  if (KOK_MU && !kullaniciBul("kbpanel")) {
    ylog(`UYARI: ayrı süreç kullanıcıları yok (eski imaj?); süreçler ${YEDEK_KULLANICI ? YEDEK_KULLANICI.ad : "?"} ile çalışacak`);
  }
  if (!KOK_MU) ylog("root değil: süreçler aynı kullanıcıyla çalışıyor (geliştirme kipi)");
  if (veriKalici() === false) {
    ylog(`UYARI: ${VERI_DIZIN} kalıcı bir disk değil. Konteyner yeniden oluşturulunca Supabase bilgisi ve kasa anahtarı KAYBOLUR. docker-compose.yml'deki "veri" volume'ünü kullanın.`);
  }
  try {
    await kasaHazirla();
  } catch (e) {
    ylog(`UYARI: kasa hazırlanamadı: ${e instanceof Error ? e.message : String(e)}`);
  }
  baglantiHazirla();
  kip = baglanti ? "normal" : "kurulum";
  if (kip === "kurulum") kurulumKoduHazirla();
  else { try { unlinkSync(KOD_YOL); } catch { /* yok */ } }

  sunucu.listen(SAGLIK_PORT, "127.0.0.1");
  const acik = SURECLER.filter((s) => s.etkin && (!s.gerekSupabase || kip === "normal"));
  ylog(`sürüm ${SURUM}`);
  ylog(`başlıyor (${kip === "kurulum" ? "KURULUM KİPİ" : "normal kip"}): ${acik.map((s) => s.ad).join(", ")}${SURECLER.length > acik.length
    ? ` (bekleyen/kapalı: ${SURECLER.filter((s) => !acik.includes(s)).map((s) => s.ad).join(", ")})` : ""}; loglar ${dosyaLogu ? LOG_DIZIN : "yalnız konsolda"}`);
  for (const s of acik) baslat(s);
  if (kip === "normal") void kasaBildir();
  setInterval(() => { if (kip === "normal") void kasaBildir(); }, 10 * 60_000).unref();
}

basla().catch((e) => {
  process.stderr.write(`[yonetici] açılamadı: ${e instanceof Error ? e.stack ?? e.message : String(e)}\n`);
  process.exit(1);
});
