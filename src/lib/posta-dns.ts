/* ══════════════════════════════════════════════════════════════
   POSTA SUNUCUSUNUN DNS KAYITLARI (yama 317i · 30s) — saf; test-posta-dns.ts sınıyor

   Stalwart her alan adı için önerdiği kayıtları BIND bölge dosyası olarak verir (x:Domain/get ›
   dnsZoneFile; bot 6 saatte bir okur, admin_posta_durum › baglanti.dns). Biçim (dns-update 0.6
   BindSerializer):
       <ad>. IN MX 10 posta.alan.com.
       <ad>. IN TXT "v=spf1 mx -all"
       <ad>. IN TXT (
           "…255 bayt…"
           "…"
       )
   Panel bu kayıtları okur, önem sırasına koyar ve canlı DNS'le (/api/kurulum/dns) karşılaştırır.
   ══════════════════════════════════════════════════════════════ */

export type DnsTuru = "MX" | "TXT" | "CNAME" | "SRV" | "CAA" | "TLSA" | "A" | "AAAA" | "NS";
export const SORGULANAN: readonly DnsTuru[] = ["MX", "TXT", "CNAME", "SRV", "CAA", "TLSA"];

export type Onem = "zorunlu" | "onerilen";

export interface DnsKaydi {
  /** tam ad, sonunda nokta yok, küçük harf */
  ad: string;
  tur: DnsTuru;
  /** BIND değeri (TXT için birleştirilmiş, tırnaksız) */
  deger: string;
  onem: Onem;
  baslik: string;
  aciklama: string;
}

const TURLER = new Set<string>(["MX", "TXT", "CNAME", "SRV", "CAA", "TLSA", "A", "AAAA", "NS"]);
const AD = /^[a-z0-9_*]([a-z0-9_*-]{0,62})?(\.[a-z0-9_]([a-z0-9_-]{0,62})?)*$/;

const adDuzelt = (x: string): string => x.trim().toLowerCase().replace(/\.$/, "");

/** TXT içindeki tırnaklı parçaları birleştir ("a" "b" → ab; \" ve \\ çözülür) */
function txtBirlestir(ham: string): string {
  const parcalar: string[] = [];
  const re = /"((?:[^"\\]|\\.)*)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(ham))) parcalar.push(m[1]!.replace(/\\(.)/g, "$1"));
  return parcalar.length ? parcalar.join("") : ham.trim();
}

/** Bölge dosyasını satırlara böl: parantezli çok satırlı kayıtlar tek satır olur; ; yorumları atılır */
function mantiksalSatirlar(metin: string): string[] {
  const out: string[] = [];
  let birikim = "";
  let derinlik = 0;
  for (const hamSatir of metin.replace(/\r\n?/g, "\n").split("\n")) {
    /* tırnak dışındaki ; sonrası yorum */
    let satir = "";
    let tirnak = false;
    for (let i = 0; i < hamSatir.length; i++) {
      const c = hamSatir[i]!;
      if (c === "\\" && tirnak) { satir += c + (hamSatir[i + 1] ?? ""); i++; continue; }
      if (c === '"') tirnak = !tirnak;
      if (c === ";" && !tirnak) break;
      if (!tirnak && c === "(") { derinlik++; satir += " "; continue; }
      if (!tirnak && c === ")") { derinlik = Math.max(0, derinlik - 1); satir += " "; continue; }
      satir += c;
    }
    birikim += ` ${satir}`;
    if (derinlik === 0) {
      if (birikim.trim()) out.push(birikim.trim());
      birikim = "";
    }
  }
  if (birikim.trim()) out.push(birikim.trim());
  return out;
}

function sinifla(ad: string, tur: DnsTuru, deger: string, alan: string): Pick<DnsKaydi, "onem" | "baslik" | "aciklama"> {
  const alt = ad === alan ? "" : ad.endsWith(`.${alan}`) ? ad.slice(0, -alan.length - 1) : ad;
  if (tur === "MX") return { onem: "zorunlu", baslik: "MX · posta alma", aciklama: "Alan adına gelen postanın hangi sunucuya gideceğini söyler. Yoksa posta gelmez." };
  if (tur === "TXT" && /^v=spf1\b/i.test(deger)) {
    return ad === alan
      ? { onem: "zorunlu", baslik: "SPF", aciklama: "Bu alan adı adına hangi sunucuların posta gönderebileceğini söyler. Yoksa postalar spam'e düşer." }
      : { onem: "onerilen", baslik: "SPF · sunucu adı", aciklama: "Posta sunucusunun kendi adıyla gönderdiği raporlar (geri dönen posta bildirimi) için." };
  }
  if (tur === "TXT" && /\._domainkey$/.test(alt) && /(^|;)\s*p=/i.test(deger)) {
    return { onem: "zorunlu", baslik: `DKIM · ${alt.replace(/\._domainkey$/, "")}`, aciklama: "Postaların yolda değiştirilmediğini imzayla kanıtlar. Yoksa büyük posta servisleri postayı reddedebilir." };
  }
  if (tur === "TXT" && alt === "_domainkey") return { onem: "onerilen", baslik: "DKIM politikası", aciklama: "Alt alan adlarının imzalanma kuralı." };
  if (tur === "TXT" && alt === "_dmarc") return { onem: "zorunlu", baslik: "DMARC", aciklama: "SPF ya da DKIM'i geçemeyen sahte postalara ne yapılacağını söyler ve rapor adresini bildirir." };
  if (tur === "TXT" && alt === "_smtp._tls") return { onem: "onerilen", baslik: "TLS raporu (TLS-RPT)", aciklama: "Şifreli teslimde sorun olursa raporun nereye gönderileceği." };
  if (alt === "mta-sts" || alt === "_mta-sts") return { onem: "onerilen", baslik: "MTA-STS", aciklama: "Gelen postaların yalnız şifreli bağlantıyla teslim edilmesini ister." };
  if (tur === "SRV") return { onem: "onerilen", baslik: `Uygulama keşfi · ${alt.split(".")[0]!.replace(/^_/, "")}`, aciklama: "Telefon ve masaüstü posta uygulamaları sunucuyu kendiliğinden bulsun." };
  if (/^(autoconfig|autodiscover|ua-auto-config|_ua-auto-config)$/.test(alt)) {
    return { onem: "onerilen", baslik: `Otomatik ayar · ${alt.replace(/^_/, "")}`, aciklama: "Outlook, Thunderbird ve telefonlar hesabı adres ve parolayla kendiliğinden kurar." };
  }
  if (tur === "CAA") return { onem: "onerilen", baslik: "CAA", aciklama: "Bu alan adına hangi sertifika kuruluşunun sertifika verebileceği." };
  if (tur === "TLSA") return { onem: "onerilen", baslik: "DANE (TLSA)", aciklama: "Sunucu sertifikasını DNS'te sabitler (DNSSEC gerekir)." };
  return { onem: "onerilen", baslik: tur, aciklama: "" };
}

/** Bölge dosyasını oku; alan adının dışındaki ve tanınmayan satırlar atılır. Önce zorunlular. */
export function bolgeCoz(metin: string | null | undefined, alanHam: string): DnsKaydi[] {
  const alan = adDuzelt(alanHam);
  if (!metin || !alan) return [];
  const kayitlar: DnsKaydi[] = [];
  const gorulen = new Set<string>();
  for (const satir of mantiksalSatirlar(metin.slice(0, 64_000))) {
    const m = /^(\S+)\s+(?:(\d+)\s+)?IN\s+([A-Za-z]+)\s+(.+)$/i.exec(satir) ?? /^(\S+)\s+(?:(\d+)\s+)?([A-Za-z]+)\s+(.+)$/.exec(satir);
    if (!m) continue;
    const ad = adDuzelt(m[1]!);
    const tur = m[3]!.toUpperCase();
    if (!TURLER.has(tur) || !AD.test(ad) || (ad !== alan && !ad.endsWith(`.${alan}`))) continue;
    const ham = m[4]!.trim();
    const deger = tur === "TXT" ? txtBirlestir(ham) : ham.replace(/\s+/g, " ");
    if (!deger || deger.length > 8_000) continue;
    const anahtar = `${ad}|${tur}|${deger}`;
    if (gorulen.has(anahtar)) continue;
    gorulen.add(anahtar);
    kayitlar.push({ ad, tur: tur as DnsTuru, deger, ...sinifla(ad, tur as DnsTuru, deger, alan) });
  }
  const sira = (k: DnsKaydi) => (k.onem === "zorunlu" ? 0 : 1) * 100 + ["MX", "SPF", "DKIM", "DMARC"].findIndex((x) => k.baslik.startsWith(x)) + 1;
  return kayitlar.map((k, i) => ({ k, i })).sort((a, b) => sira(a.k) - sira(b.k) || a.i - b.i).map((x) => x.k);
}

/** DNS'e girilecek ad (alan adının kökü için "@"); panelde "Ad" sütunu */
export function goreliAd(ad: string, alanHam: string): string {
  const alan = adDuzelt(alanHam);
  return ad === alan ? "@" : ad.endsWith(`.${alan}`) ? ad.slice(0, -alan.length - 1) : ad;
}

/* ── canlı DNS ile karşılaştırma ────────────────────────────────── */

export type DnsSonucu = "dogru" | "farkli" | "yok" | "bilinmiyor";

const bosluk = (x: string) => x.replace(/\s+/g, " ").trim();
const host = (x: string) => adDuzelt(x.replace(/^"|"$/g, ""));

/** SPF mekanizmaları (all hariç, niteleyici + atılır) */
const spfMekanizmalari = (x: string) => bosluk(x).toLowerCase().split(" ").slice(1)
  .filter((p) => p && !/^[-~?+]?all$/.test(p) && !/^redirect=|^exp=/.test(p)).map((p) => p.replace(/^\+/, ""));

const dkimAnahtari = (x: string) => /(?:^|;)\s*p=([^;]*)/i.exec(x.replace(/\s+/g, ""))?.[1] ?? null;

/**
 * Beklenen kayıt canlı DNS'te var mı. `bulunan` null: sorgu yapılamadı (zaman aşımı, desteklenmeyen tür).
 * Biçimler (/api/kurulum/dns): MX "10 posta.alan.com", SRV "0 1 993 posta.alan.com", CAA '0 issue "letsencrypt.org"',
 * TLSA "3 1 1 abcd…", TXT birleştirilmiş metin, CNAME hedef ad.
 */
export function karsilastir(k: DnsKaydi, bulunan: readonly string[] | null): DnsSonucu {
  if (bulunan === null) return "bilinmiyor";
  if (!bulunan.length) return "yok";
  switch (k.tur) {
    case "MX": {
      const hedef = host(k.deger.split(" ").pop() ?? "");
      return bulunan.some((b) => host(b.split(" ").pop() ?? "") === hedef) ? "dogru" : "farkli";
    }
    case "CNAME":
      return bulunan.some((b) => host(b) === host(k.deger)) ? "dogru" : "farkli";
    case "SRV": {
      const [, , port, hedef] = k.deger.split(" ");
      return bulunan.some((b) => { const p = b.split(" "); return p[2] === port && host(p[3] ?? "") === host(hedef ?? ""); }) ? "dogru" : "farkli";
    }
    case "CAA": {
      const n = (x: string) => bosluk(x).toLowerCase().replace(/"/g, "").split(" ").slice(1).join(" ");
      return bulunan.some((b) => n(b) === n(k.deger)) ? "dogru" : "farkli";
    }
    case "TLSA":
      return bulunan.some((b) => bosluk(b).toLowerCase() === bosluk(k.deger).toLowerCase()) ? "dogru" : "farkli";
    case "TXT": {
      if (/^v=spf1\b/i.test(k.deger)) {
        const spf = bulunan.filter((b) => /^v=spf1\b/i.test(b.trim()));
        if (!spf.length) return "yok";
        const gerekli = spfMekanizmalari(k.deger);
        return spf.some((b) => { const v = spfMekanizmalari(b); return gerekli.every((g) => v.includes(g)); }) ? "dogru" : "farkli";
      }
      const p = dkimAnahtari(k.deger);
      if (p && /^v=DKIM1\b/i.test(k.deger)) {
        const d = bulunan.filter((b) => /v=DKIM1|(^|;)\s*p=/i.test(b));
        if (!d.length) return "yok";
        return d.some((b) => dkimAnahtari(b) === p) ? "dogru" : "farkli";
      }
      if (/^v=DMARC1\b/i.test(k.deger)) return bulunan.some((b) => /^v=DMARC1\b/i.test(b.trim())) ? "dogru" : "farkli";
      return bulunan.some((b) => bosluk(b) === bosluk(k.deger)) ? "dogru" : "farkli";
    }
    default:
      return bulunan.some((b) => bosluk(b).toLowerCase() === bosluk(k.deger).toLowerCase()) ? "dogru" : "farkli";
  }
}

export const SONUC_ADI: Record<DnsSonucu, string> = { dogru: "Doğru", farkli: "Farklı", yok: "Yok", bilinmiyor: "Denetlenemedi" };

/** Sorgulanacak (ad, tür) çiftleri: tekil, en çok 40 */
export function sorgular(kayitlar: readonly DnsKaydi[]): Array<{ ad: string; tur: DnsTuru }> {
  const g = new Set<string>();
  const l: Array<{ ad: string; tur: DnsTuru }> = [];
  for (const k of kayitlar) {
    if (!SORGULANAN.includes(k.tur)) continue;
    const a = `${k.ad}|${k.tur}`;
    if (g.has(a)) continue;
    g.add(a);
    l.push({ ad: k.ad, tur: k.tur });
    if (l.length >= 40) break;
  }
  return l;
}

/** Özet: zorunlulardan kaç tanesi doğru */
export function dnsOzeti(kayitlar: readonly DnsKaydi[], sonuc: (k: DnsKaydi) => DnsSonucu | null): { zorunlu: number; dogru: number; metin: string } {
  const z = kayitlar.filter((k) => k.onem === "zorunlu");
  const d = z.filter((k) => sonuc(k) === "dogru").length;
  const denetlendi = z.some((k) => sonuc(k) !== null);
  return { zorunlu: z.length, dogru: d, metin: !z.length ? "Sunucu henüz kayıt önermedi" : !denetlendi ? "Denetlenmedi" : d === z.length ? "Gerekli kayıtların hepsi doğru" : `${z.length - d} gerekli kayıt eksik ya da farklı` };
}
