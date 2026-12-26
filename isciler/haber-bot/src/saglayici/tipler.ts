/**
 * Sağlayıcı altyapısı — ortak tipler (yama 278).
 *
 * Panel › Sağlayıcılar'daki her satır bir `SaglayiciKaydi`. Sırlar
 * veritabanında şifreli (kb1); `SaglayiciDeposu` onları kasa
 * anahtarıyla çözüp bu yapıya koyuyor. Çözülmüş sır YALNIZ
 * bellekte duruyor; loglanmıyor, veritabanına geri yazılmıyor.
 */
import type { BotSettings } from "../db/client.js";
import type { HataKodu } from "./hata-kodu.js";
import type { ParseResult } from "../parser/types.js";

/* yama 282: güvenlik (IP Yönetim API'si) */
export type SaglayiciTur = "haber" | "piyasa" | "ai" | "mail" | "guvenlik" | "altyapi" | "icerik";
export type SaglayiciTip =
  | "iha" | "aa" | "rss"
  | "piyasalar" | "marketcore" | "tcmb" | "coingecko"
  /* yama 279: yapay zekâ */
  | "openai" | "anthropic" | "uyumlu"
  /* yama 281: e-posta hesabı türleri — hepsi emekli (yama 317i–317l): e-posta yalnız Stalwart'tan; kodda yalnız tip adları */
  | "kutu" | "smtp" | "resend" | "postmark" | "sendgrid" | "mailgun" | "brevo"
  /* yama 282: IP Yönetim API'si (sunucu güvenlik duvarı + Cloudflare) */
  | "ipapi"
  /* yama 287: altyapı anahtarları */
  | "cloudflare" | "fcm" | "vapid"
  /* yama 294: Hostinger ana API'si (emekli, yama 317i) · yama 317i: Stalwart (e-postanın tek kaynağı) */
  | "hostinger" | "stalwart"
  /* yama 311: depolama (Cloudflare R2) ve sitenin içerik servisleri */
  | "r2" | "skor" | "eczane"
  /* yama 331 (50): mağaza verileri — Mobil uygulama › Platform dağılımı */
  | "appstore" | "googleplay";

export interface SaglayiciKaydi {
  id: string;
  tur: SaglayiciTur;
  tip: SaglayiciTip;
  ad: string;
  etkin: boolean;
  oncelik: number;
  ayar: Record<string, unknown>;
  kaynakSlug: string | null;
  /** İşçinin kalıcı durumu (ör. AA'nın son penceresi) */
  durum: Record<string, unknown>;
  /** Çözülmüş sırlar (alan → değer) */
  sirlar: Record<string, string>;
  /** Var ama çözülemeyen sır alanları (kasa anahtarı yok / değişmiş) */
  cozulemeyen: string[];
  /** Bilgiler ortam değişkenlerinden geldiyse (yalnız İHA, panel yedeği) */
  ortamdan?: boolean;
  /** yama 316: son başarılı çalışma (null = hiç çalışmadı: ilk tur) */
  sonBasariAt?: string | null;
}

export interface SinamaSonucu {
  ok: boolean;
  ileti: string;
  ayrinti?: Record<string, unknown>;
  /** yama 316: hata kodu (Ek B); verilmezse iletiden sınıflanır */
  kod?: HataKodu;
}

export interface HaberGetirBaglami {
  settings: BotSettings;
  signal?: AbortSignal;
  /** Verilen kodlardan veritabanında olanlar (gereksiz indirmeyi önler) */
  varOlanlar(kodlar: string[]): Promise<Set<string>>;
  /** 32 (M-02): bilinen haberlerin kaynaktaki sürüm zamanı (kod → ISO; bilinmiyorsa null) */
  kaynakZamanlari?(kaynak: string, kodlar: string[]): Promise<Map<string, string | null>>;
  /** 32 (M-02): kaynak haberi iptal etti — haber silinmez, "İnceleme gerekli" işaretlenir */
  kaynakIptal?(kaynak: string, kod: string, neden: string): Promise<void>;
}

export interface HaberGetirSonucu {
  sonuc: ParseResult;
  /** Başarılı turdan sonra kalıcı duruma eklenecekler */
  durum?: Record<string, unknown>;
}

/** Haber hangi fonksiyonla yazılacak */
export type GirisYolu =
  | { tur: "iha" }
  | { tur: "genel"; kaynak: string; yayinla: boolean };

/** Medya indirmede sağlayıcıya özel istek ayarı (ör. AA Basic başlığı) */
export interface MedyaIstekAyari {
  basliklar: Record<string, string>;
  /** Paylaşılan hız kısıcının anahtarı ve aralığı */
  kisiciAnahtari: string;
  aralikMs: number;
  /** 200 ile gelen kısa metin yanıtı geçici hata say (AA hız sınırı) */
  metinGecici: boolean;
  /** Sağlayıcı bu adresin sahibi ama şu an hazır değil: GEÇİCİ hata, sonra dene */
  beklet?: string;
}

export interface HaberSaglayici {
  readonly kayit: SaglayiciKaydi;
  readonly giris: GirisYolu;
  /** Sağlayıcının kendi aralığı (sn); bot turu bundan sık olsa da beklenir */
  readonly aralikSn: number;
  /**
   * 36: isteğin önünde zorunlu bekleme olabilir (İHA: aynı hesapla iki istek arası 33 sn). Tur zaman aşımı
   * bu kadar uzatılır; yoksa bekleme sırasında istek "zaman aşımı" sayılıp gereksiz yeniden deneniyordu.
   */
  readonly ekSureMs?: number;
  /** Eksik bilgi varsa ne eksik (null = hazır) */
  eksik(): string | null;
  getir(ctx: HaberGetirBaglami): Promise<HaberGetirSonucu>;
  sina(signal?: AbortSignal): Promise<SinamaSonucu>;
  /** Bu adres bu sağlayıcının medyasıysa istek ayarı */
  medyaIstegi?(url: URL): MedyaIstekAyari | null;
}
