/* yama 317i (30s): posta sunucusunun DNS kayıtları — Stalwart bölge dosyasını okuma ve canlı DNS'le karşılaştırma */
import { bolgeCoz, dnsOzeti, goreliAd, karsilastir, sorgular, type DnsKaydi } from "./posta-dns";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

const P = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA" + "q".repeat(300) + "IDAQAB";
/* Stalwart 1.2.4 BindSerializer biçimi (crates/common/src/network/dns/records.rs + dns-update 0.6 bind.rs) */
const bolge = [
  `202412e._domainkey.ornek.com. IN TXT "v=DKIM1; k=ed25519; h=sha256; p=11qYAYKxCrfVS/7TyWQHOg7hcvPapiMlrwIaaPcHURo="`,
  `202412r._domainkey.ornek.com. IN TXT (`,
  `    "${`v=DKIM1; k=rsa; h=sha256; p=${P}`.slice(0, 255)}"`,
  `    "${`v=DKIM1; k=rsa; h=sha256; p=${P}`.slice(255)}"`,
  `)`,
  `_25._tcp.posta.ornek.com. IN TLSA 3 1 1 a1b2c3d4`,
  `posta.ornek.com. IN TXT "v=spf1 a -all"`,
  `ornek.com. IN TXT "v=spf1 mx -all"`,
  `ornek.com. IN MX 10 posta.ornek.com.`,
  `_dmarc.ornek.com. IN TXT "v=DMARC1; p=reject; rua=mailto:postmaster@ornek.com"`,
  `_jmap._tcp.ornek.com. IN SRV 0 1 443 posta.ornek.com.`,
  `_imaps._tcp.ornek.com. IN SRV 0 1 993 posta.ornek.com.`,
  `_submissions._tcp.ornek.com. IN SRV 0 1 465 posta.ornek.com.`,
  `mta-sts.ornek.com. IN CNAME posta.ornek.com.`,
  `_mta-sts.ornek.com. IN TXT "v=STSv1; id=1234"`,
  `_smtp._tls.ornek.com. IN TXT "v=TLSRPTv1; rua=mailto:postmaster@ornek.com"`,
  `ornek.com. IN CAA 0 issue "letsencrypt.org"`,
  `autoconfig.ornek.com. IN CNAME posta.ornek.com.`,
  `autodiscover.ornek.com. IN CNAME posta.ornek.com.`,
  `_domainkey.ornek.com. IN TXT "v=DKIM1; f=strict"`,
  `baska.com. IN MX 10 posta.baska.com.`,
  `; yorum satırı`,
  `bozuk satır`,
  `ornek.com. IN MX 10 posta.ornek.com.`,
].join("\n");

const k = bolgeCoz(bolge, "Ornek.com.");
const bul = (baslik: string) => k.find((x) => x.baslik.startsWith(baslik));
es("kayıt sayısı (yabancı alan, yorum, bozuk ve tekrar atıldı)", k.length, 17);
es("önce zorunlular: MX, SPF, DKIM, DMARC", k.slice(0, 5).map((x) => x.baslik.split(" ")[0]), ["MX", "SPF", "DKIM", "DKIM", "DMARC"]);
es("zorunlu sayısı", k.filter((x) => x.onem === "zorunlu").length, 5);
es("çok satırlı TXT birleşir", bul("DKIM · 202412r")?.deger, `v=DKIM1; k=rsa; h=sha256; p=${P}`);
es("sunucu adının SPF'i önerilen", k.find((x) => x.ad === "posta.ornek.com" && x.tur === "TXT")?.onem, "onerilen");
es("göreli ad", [goreliAd("ornek.com", "ornek.com"), goreliAd("_dmarc.ornek.com", "ornek.com"), goreliAd("x.baska.com", "ornek.com")], ["@", "_dmarc", "x.baska.com"]);
es("boş bölge", bolgeCoz("", "ornek.com").length + bolgeCoz(null, "ornek.com").length + bolgeCoz(bolge, "").length, 0);
es("kaçışlı tırnak", bolgeCoz(`ornek.com. IN TXT "a\\"b" "c"`, "ornek.com")[0]?.deger, `a"bc`);

/* karşılaştırma */
const mx = bul("MX")!, spf = k.find((x) => x.baslik === "SPF")!, dkim = bul("DKIM · 202412r")!, dmarc = bul("DMARC")!;
es("MX: öncelik farklı da olsa hedef aynıysa doğru", karsilastir(mx, ["20 Posta.Ornek.com."]), "dogru");
es("MX: başka sunucu farklı, hiç yok yok, sorgu olmadı bilinmiyor", [karsilastir(mx, ["10 mx.google.com"]), karsilastir(mx, []), karsilastir(mx, null)],
  ["farkli", "yok", "bilinmiyor"]);
es("SPF: mx içeren başka kurallı kayıt da doğru", karsilastir(spf, ["v=spf1 mx include:_spf.google.com ~all"]), "dogru");
es("SPF: mx yoksa farklı; SPF yoksa yok", [karsilastir(spf, ["v=spf1 include:_spf.mail.hostinger.com ~all"]), karsilastir(spf, ["google-site-verification=x"])],
  ["farkli", "yok"]);
es("DKIM: aynı açık anahtar doğru (boşluk önemsiz)", karsilastir(dkim, [`v=DKIM1; k=rsa; p=${P.slice(0, 100)} ${P.slice(100)}`]), "dogru");
es("DKIM: başka anahtar farklı", karsilastir(dkim, ["v=DKIM1; k=rsa; p=BASKA"]), "farkli");
es("DMARC: başka politika da doğru (kayıt var)", karsilastir(dmarc, ["v=DMARC1; p=none"]), "dogru");
es("CNAME, SRV, CAA, TLSA", [
  karsilastir(k.find((x) => x.ad === "mta-sts.ornek.com")!, ["posta.ornek.com"]),
  karsilastir(k.find((x) => x.ad === "_imaps._tcp.ornek.com")!, ["5 1 993 posta.ornek.com"]),
  karsilastir(k.find((x) => x.ad === "_imaps._tcp.ornek.com")!, ["0 1 143 posta.ornek.com"]),
  karsilastir(k.find((x) => x.tur === "CAA")!, ['0 issue "LetsEncrypt.org"']),
  karsilastir(k.find((x) => x.tur === "TLSA")!, ["3 1 1 A1B2C3D4"]),
], ["dogru", "dogru", "farkli", "dogru", "dogru"]);

/* sorgular ve özet */
const s = sorgular(k);
es("sorgular tekil (aynı ad ve tür bir kez)", s.length, new Set(k.map((x) => `${x.ad}|${x.tur}`)).size);
es("sorgu türleri desteklenenler", s.every((x) => ["MX", "TXT", "CNAME", "SRV", "CAA", "TLSA"].includes(x.tur)), true);
const sonuc = (x: DnsKaydi) => (x.onem === "zorunlu" ? (x.tur === "MX" ? "yok" as const : "dogru" as const) : null);
es("özet", dnsOzeti(k, sonuc), { zorunlu: 5, dogru: 4, metin: "1 gerekli kayıt eksik ya da farklı" });
es("özet: denetlenmedi", dnsOzeti(k, () => null).metin, "Denetlenmedi");
es("özet: kayıt yok", dnsOzeti([], () => null).metin, "Sunucu henüz kayıt önermedi");

console.log(`\nposta DNS: ${ok} ok, ${hata} hata`);
if (hata) process.exit(1);
