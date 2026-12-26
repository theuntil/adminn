/**
 * Sağlayıcı türü manifesti (yama 316 · Faz 6 · PDF 6.3.2).
 *
 * Her tür `saglayicilar/turler/<tip>.json` dosyasında: alanlar (bağlantı ve ayar), sırlar, ayar grupları,
 * sınama adımları ve türün kartları (hazır ayarlı sürümleri: ör. OpenRouter, Groq …).
 * Her kartın Markdown dokümanı `saglayicilar/dokuman/<anahtar>.md`. Panel formu, kartları ve doküman
 * panelini bunlardan üretir (`turler.gen.ts`, `dokumanlar.gen.ts`: `npm run saglayici`); veritabanı da aynı
 * dosyalardan `saglayici_turleri`ne eşitlenir ve ayarları sunucuda bu şemaya göre denetler.
 *
 * Yeni sağlayıcı türü = manifest + doküman (+ işçide bağdaştırıcı); panel kodu değişmez.
 */

/** "model": metin + sınamada hesabın modellerinden öneri */
export type AyarTuru = "metin" | "url" | "sayi" | "anahtar" | "secim" | "kodlar" | "model"
  /* smtp(s)://sunucu:port (sunucu, port, güvenlik ayrı girilir) ve e-posta adresi */
  | "sunucu" | "eposta"
  /* yama 316: virgülle ayrılmış metin listesi (anahtar kelimeler, alan adları) */
  | "liste";

export interface AyarAlani {
  ad: string;
  etiket: string;
  tur: AyarTuru;
  ipucu?: string;
  yerTutucu?: string;
  ontanim?: string | number | boolean;
  alt?: number;
  ust?: number;
  /** seçim: seçenekler (31: `aciklama` seçenek kartının alt satırı); kodlar: bilinen kodların adları (çip) */
  secenekler?: Array<{ deger: string; etiket: string; aciklama?: string }>;
  /** 31: "0 = genel ayar" gibi sayı alanında "Özel" seçilince önerilen değer */
  oneri?: number;
  /** "sunucu" alanı: smtp ya da imap */
  sema?: "smtp" | "imap";
  /**
   * Bağlantı adımında sorulur ve sırdan ÖNCE kaydedilir: sırrın bağlandığı adres (sunucu, bölge)
   * ya da bağlantının parçası (kullanıcı, gönderen).
   */
  baglanti?: boolean;
  /** Bağlantı adımında boş geçilemez */
  zorunlu?: boolean;
  /** yama 316: Ayarlar sekmesindeki grup (Çekim, Filtre, Medya, Yayın, Kota, Çalışma…) */
  grup?: string;
  /** yama 316: ortak şablondan geldi (saglayicilar/ortak.json: calisma, yedek, kota, uyari, haber) */
  ortak?: string;
  /** 51: metin alanının biçimi (düzenli ifade kaynağı; boş değer denetlenmez) ve uymazsa ileti */
  bicim?: string;
  bicimIletisi?: string;
}

export interface SirAlaniManifest {
  ad: string;
  etiket: string;
  ipucu?: string;
  yerTutucu?: string;
  /** Biçim denetimi (düzenli ifade kaynağı; istek atmadan önce) */
  bicim?: string;
  bicimBayrak?: string;
  bicimIletisi?: string;
  /** Zorunlu değilse sağlayıcı bu sır olmadan da çalışır */
  istege?: boolean;
}

/** Türün bir kartı: ekleme ekranındaki seçenek (hazır ayarlı sürüm ya da türün kendisi) */
export interface KartManifesti {
  anahtar: string;
  /** Katalogdaki sıra (küçük önce) */
  sira: number;
  ad: string;
  kisa: string;
  renk: string;
  harf: string;
  /** Tek örnekli (yerleşik) sağlayıcının satır kimliği; çok örnekli türde yok */
  sistemId?: string;
  /** Marka logosu (public/assets/logos); yoksa harf */
  logo?: string;
  /** Hazır ayar: adres ve ayar alanları (model adı YOK: sınamada hesabın modellerinden seçilir) */
  onayar?: { adres?: string; ayar?: Record<string, string | number | boolean> };
}

export interface TurManifesti {
  tip: string;
  surum: number;
  hizmet: "haber" | "piyasa" | "ai" | "mail" | "guvenlik" | "altyapi" | "icerik";
  baslik: string;
  aciklama: string;
  veriler?: string[];
  ayarlar: AyarAlani[];
  /** ortak şablondan bu türe eklenmeyecek alanlar */
  ortak_disi?: string[];
  /** ortak şablon alanlarının bu türdeki öntanımı */
  ortak_ontanim?: Record<string, string | number | boolean>;
  sirlar: SirAlaniManifest[];
  /** Ekleme sihirbazının ayar adımında gösterilen temel alanlar; gerisi sağlayıcı sayfasının Ayarlar sekmesinde */
  temel?: string[];
  /** Adres alanı bağlantı adımında sorulur (ayarlarda değil) */
  adresli?: boolean;
  /** "Sına": işçinin denediği adımlar (panelde canlı adımlar) */
  sina?: { adimlar: string[]; zaman_asimi_sn?: number };
  /** 51: birlikte girilmesi gereken alanlar (ayar ya da sır): biri doluysa hepsi gerekli */
  birlikte?: Array<{ alanlar: string[]; ileti: string }>;
  kartlar: KartManifesti[];
}

/** Ayar grubunun panelde sırası (bilinmeyen grup sonda) */
export const GRUP_SIRASI: readonly string[] = [
  "Bağlantı", "Çekim", "Filtre", "Medya", "Görsel", "Video", "Yayın", "Kota", "Çalışma", "Gönderim", "Model", "Diğer", "Gelişmiş",
];

/** 36: seyrek değişen alanlar (ör. AA paketleri, günlük istek tavanı) kapalı "Gelişmiş" bölümünde */
export const GELISMIS_GRUP = "Gelişmiş";
