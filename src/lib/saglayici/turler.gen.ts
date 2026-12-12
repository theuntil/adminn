/* ÜRETİLDİ: saglayicilar/uret.mjs (kaynak saglayicilar/). Elle değiştirme: npm run saglayici */
import type { TurManifesti } from "./manifest";

export const TUR_KODLARI = ["aa","anthropic","cloudflare","coingecko","eczane","fcm","iha","ipapi","marketcore","openai","piyasalar","r2","rss","skor","stalwart","tcmb","uyumlu","vapid"] as const;

export type SaglayiciTipKodu = (typeof TUR_KODLARI)[number];

export const TUR_MANIFESTLERI: readonly TurManifesti[] = [
  {
    "tip": "aa",
    "surum": 1,
    "hizmet": "haber",
    "baslik": "AA — Anadolu Ajansı",
    "aciklama": "Abone Haber API (api.aa.com.tr). Arama ve indirme aynı sunucudan yapılır; istekler arası en az 500 ms. Fotoğraflar abonelikteki boyutla indirilip kendi depomuza yazılır, AA bağlantısı okura verilmez.",
    "ayarlar": [
      {
        "ad": "dil",
        "etiket": "Dil",
        "tur": "kodlar",
        "ontanim": "1",
        "ipucu": "Aboneliğindeki diller; en az biri seçili olmalı.",
        "grup": "Filtre",
        "secenekler": [
          {
            "deger": "1",
            "etiket": "Türkçe"
          },
          {
            "deger": "2",
            "etiket": "İngilizce"
          },
          {
            "deger": "3",
            "etiket": "Arapça"
          },
          {
            "deger": "4",
            "etiket": "Boşnakça"
          },
          {
            "deger": "5",
            "etiket": "Rusça"
          },
          {
            "deger": "6",
            "etiket": "Fransızca"
          },
          {
            "deger": "9",
            "etiket": "Kürtçe (Kurmancî)"
          },
          {
            "deger": "10",
            "etiket": "Arnavutça"
          },
          {
            "deger": "13",
            "etiket": "Farsça"
          },
          {
            "deger": "14",
            "etiket": "Kürtçe (Soranî)"
          },
          {
            "deger": "15",
            "etiket": "Makedonca"
          }
        ]
      },
      {
        "ad": "kategoriler",
        "etiket": "Kategoriler",
        "tur": "kodlar",
        "ipucu": "Boş = hepsi. Yalnız seçilen kategorilerdeki haberler alınır.",
        "grup": "Filtre",
        "secenekler": [
          {
            "deger": "1",
            "etiket": "Genel"
          },
          {
            "deger": "2",
            "etiket": "Spor"
          },
          {
            "deger": "3",
            "etiket": "Ekonomi"
          },
          {
            "deger": "4",
            "etiket": "Sağlık"
          },
          {
            "deger": "5",
            "etiket": "Bilim, Teknoloji"
          },
          {
            "deger": "6",
            "etiket": "Politika"
          },
          {
            "deger": "7",
            "etiket": "Kültür, Sanat, Yaşam"
          }
        ]
      },
      {
        "ad": "oncelikler",
        "etiket": "Öncelikler",
        "tur": "kodlar",
        "ipucu": "Boş = hepsi. Önceliğe göre süzer (Flaş en acil).",
        "grup": "Filtre",
        "secenekler": [
          {
            "deger": "1",
            "etiket": "Flaş"
          },
          {
            "deger": "2",
            "etiket": "Önemli"
          },
          {
            "deger": "3",
            "etiket": "Acil"
          },
          {
            "deger": "4",
            "etiket": "Rutin"
          },
          {
            "deger": "5",
            "etiket": "Özel"
          },
          {
            "deger": "6",
            "etiket": "Arşiv"
          }
        ]
      },
      {
        "ad": "paketler",
        "etiket": "Paketler",
        "tur": "kodlar",
        "ipucu": "Boş = hepsi. Aboneliğindeki paketler.",
        "grup": "Filtre",
        "secenekler": [
          {
            "deger": "1",
            "etiket": "Genel"
          },
          {
            "deger": "2",
            "etiket": "Özel"
          },
          {
            "deger": "3",
            "etiket": "Yerel"
          },
          {
            "deger": "5",
            "etiket": "İnternet"
          },
          {
            "deger": "7",
            "etiket": "Şirket"
          },
          {
            "deger": "11",
            "etiket": "Mobil SMS"
          },
          {
            "deger": "12",
            "etiket": "Mobil Fotoğraf"
          },
          {
            "deger": "13",
            "etiket": "Mobil Video"
          },
          {
            "deger": "14",
            "etiket": "Mobil Web Haber"
          },
          {
            "deger": "15",
            "etiket": "Mobil Ekran"
          },
          {
            "deger": "16",
            "etiket": "Mobil Duyuru"
          },
          {
            "deger": "17",
            "etiket": "Yerel Yönetimler"
          },
          {
            "deger": "19",
            "etiket": "Energy Terminal"
          },
          {
            "deger": "20",
            "etiket": "anadoluimages.com"
          },
          {
            "deger": "21",
            "etiket": "İslam Dünyası"
          },
          {
            "deger": "22",
            "etiket": "Anadolu Türk"
          }
        ]
      },
      {
        "ad": "son_dakika_oncelikleri",
        "etiket": "Son dakika sayılan öncelikler",
        "tur": "kodlar",
        "ontanim": "1",
        "ipucu": "Bu önceliklerdeki haber son dakika olur ve bildirim gider.",
        "grup": "Yayın",
        "secenekler": [
          {
            "deger": "1",
            "etiket": "Flaş"
          },
          {
            "deger": "2",
            "etiket": "Önemli"
          },
          {
            "deger": "3",
            "etiket": "Acil"
          },
          {
            "deger": "4",
            "etiket": "Rutin"
          },
          {
            "deger": "5",
            "etiket": "Özel"
          },
          {
            "deger": "6",
            "etiket": "Arşiv"
          }
        ]
      },
      {
        "ad": "aralik_sn",
        "etiket": "Yoklama aralığı (sn)",
        "tur": "sayi",
        "ontanim": 60,
        "alt": 30,
        "ust": 3600,
        "grup": "Çekim"
      },
      {
        "ad": "ilk_pencere_dk",
        "etiket": "İlk turda geriye bakış (dk)",
        "tur": "sayi",
        "ontanim": 60,
        "alt": 5,
        "ust": 1440,
        "grup": "Çekim"
      },
      {
        "ad": "fotograf",
        "etiket": "Fotoğrafları al",
        "tur": "anahtar",
        "ontanim": true,
        "ipucu": "Fotoğraf indirmeleri AA kotasından düşer",
        "grup": "Görsel"
      },
      {
        "ad": "foto_boyutu",
        "etiket": "Fotoğraf boyutu",
        "tur": "secim",
        "ontanim": "otomatik",
        "secenekler": [
          {
            "deger": "otomatik",
            "etiket": "Otomatik (abonelikte print varsa print)"
          },
          {
            "deger": "print",
            "etiket": "print (yüksek çözünürlük)"
          },
          {
            "deger": "web",
            "etiket": "web"
          }
        ],
        "grup": "Görsel"
      },
      {
        "ad": "video",
        "etiket": "Videoları al",
        "tur": "anahtar",
        "ontanim": false,
        "grup": "Video"
      },
      {
        "ad": "yayinla",
        "etiket": "Doğrudan yayınla",
        "tur": "anahtar",
        "ontanim": false,
        "ipucu": "Kapalıysa haberler editör onayına düşer. Ajans haberi düzeltir ya da iptal ederse yayındaki haber İnceleme gerekli olarak işaretlenir",
        "grup": "Yayın"
      },
      {
        "ad": "taslak",
        "etiket": "Taslak olarak al",
        "tur": "anahtar",
        "ontanim": false,
        "ipucu": "Açıksa yeni haberler taslak gelir: onay kuyruğuna düşmez, yayınlanmaz",
        "grup": "Yayın"
      },
      {
        "ad": "zaman_asimi_sn",
        "etiket": "Yanıt bekleme süresi (sn)",
        "tur": "sayi",
        "ontanim": 20,
        "alt": 5,
        "ust": 300,
        "grup": "Çalışma",
        "ipucu": "Sağlayıcı bu sürede yanıt vermezse istek kesilir ve hata sayılır.",
        "ortak": "calisma"
      },
      {
        "ad": "yeniden_deneme",
        "etiket": "Geçici hatada yeniden deneme",
        "tur": "sayi",
        "ontanim": 2,
        "alt": 0,
        "ust": 5,
        "grup": "Çalışma",
        "ipucu": "Zaman aşımı, 5xx ya da 429 gibi geçici hatada aynı istek kaç kez daha denensin. Beklemeler 2, 4, 8 sn.",
        "ortak": "calisma"
      },
      {
        "ad": "gunluk_istek_tavani",
        "etiket": "Günlük istek tavanı",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 1000000,
        "oneri": 1000,
        "grup": "Kota",
        "ipucu": "0 = sınırsız. Tavan dolunca istek gönderilmez, sağlayıcı kota hatası gösterir; gece yarısı (Türkiye saati) yeniden başlar.",
        "ortak": "kota"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      },
      {
        "ad": "en_fazla",
        "etiket": "Turda en fazla haber",
        "tur": "sayi",
        "ontanim": 50,
        "alt": 1,
        "ust": 200,
        "grup": "Çekim",
        "ipucu": "Tek turda alınacak en çok haber (en yeniler önce).",
        "ortak": "haber"
      },
      {
        "ad": "dahil_kelimeler",
        "etiket": "Yalnız bu kelimeleri içerenler",
        "tur": "liste",
        "grup": "Filtre",
        "ipucu": "Virgülle ayırın; boşsa hepsi alınır. Başlıkta ve metinde aranır (büyük-küçük harf fark etmez).",
        "ortak": "haber"
      },
      {
        "ad": "haric_kelimeler",
        "etiket": "Bu kelimeleri içerenleri alma",
        "tur": "liste",
        "grup": "Filtre",
        "ipucu": "Virgülle ayırın. Başlıkta ve metinde aranır.",
        "ortak": "haber"
      },
      {
        "ad": "tekrar_esigi",
        "etiket": "Benzer haber eşiği (%)",
        "tur": "sayi",
        "ontanim": 85,
        "alt": 0,
        "ust": 100,
        "oneri": 85,
        "grup": "Filtre",
        "ipucu": "Son 48 saatte başlığı bu oranda benzeyen yeni haber alınmaz. 0 = kapalı.",
        "ortak": "haber"
      },
      {
        "ad": "cikti_bicimi",
        "etiket": "Görsel biçimi",
        "tur": "secim",
        "ontanim": "genel",
        "grup": "Görsel",
        "secenekler": [
          {
            "deger": "genel",
            "etiket": "Genel ayar"
          },
          {
            "deger": "avif",
            "etiket": "AVIF",
            "aciklama": "En küçük dosya"
          },
          {
            "deger": "webp",
            "etiket": "WebP",
            "aciklama": "Dengeli"
          },
          {
            "deger": "jpeg",
            "etiket": "JPEG",
            "aciklama": "En uyumlu"
          }
        ],
        "ortak": "haber"
      },
      {
        "ad": "en_buyuk_kenar_px",
        "etiket": "En büyük kenar (px)",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 6000,
        "oneri": 1920,
        "grup": "Görsel",
        "ipucu": "0 = genel ayar. Daha büyük görsel bu boyuta küçültülür.",
        "ortak": "haber"
      },
      {
        "ad": "kalite",
        "etiket": "Sıkıştırma kalitesi",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 100,
        "oneri": 80,
        "grup": "Görsel",
        "ipucu": "0 = genel ayar. Önerilen 75–85.",
        "ortak": "haber"
      },
      {
        "ad": "telif_alt_metin",
        "etiket": "Telif satırını alt metne ekle",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Görsel",
        "ipucu": "Görselin alt metnine kaynağın adı (\"Foto: …\") eklenir.",
        "ortak": "haber"
      },
      {
        "ad": "video_cozunurluk",
        "etiket": "En yüksek çözünürlük",
        "tur": "secim",
        "ontanim": "genel",
        "grup": "Video",
        "secenekler": [
          {
            "deger": "genel",
            "etiket": "Genel ayar"
          },
          {
            "deger": "360",
            "etiket": "360p",
            "aciklama": "Düşük"
          },
          {
            "deger": "480",
            "etiket": "480p",
            "aciklama": "Orta"
          },
          {
            "deger": "720",
            "etiket": "720p",
            "aciklama": "Yüksek"
          },
          {
            "deger": "1080",
            "etiket": "1080p",
            "aciklama": "Full HD"
          }
        ],
        "ortak": "haber"
      },
      {
        "ad": "video_en_uzun_dk",
        "etiket": "En uzun video (dk)",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 240,
        "oneri": 20,
        "grup": "Video",
        "ipucu": "0 = genel ayar. Daha uzun video alınmaz.",
        "ortak": "haber"
      },
      {
        "ad": "video_en_buyuk_mb",
        "etiket": "En büyük video dosyası (MB)",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 4096,
        "oneri": 500,
        "grup": "Video",
        "ipucu": "0 = genel ayar. Daha büyük dosya indirilmez.",
        "ortak": "haber"
      },
      {
        "ad": "taslak_saklama_gun",
        "etiket": "Yayınlanmayanları arşivle (gün)",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 3650,
        "oneri": 30,
        "grup": "Saklama",
        "ipucu": "0 = süresiz. Bu kaynaktan gelip bu süre içinde yayınlanmayan taslak ve onay bekleyen haberler arşive alınır; hiçbir haber silinmez.",
        "ortak": "haber"
      }
    ],
    "sirlar": [
      {
        "ad": "kullanici",
        "etiket": "API kullanıcı adı"
      },
      {
        "ad": "parola",
        "etiket": "API parolası"
      }
    ],
    "temel": [
      "yayinla",
      "fotograf",
      "kategoriler"
    ],
    "sina": {
      "adimlar": [
        "Abone girişi",
        "Örnek haber araması"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "aa",
        "sira": 10,
        "ad": "Anadolu Ajansı",
        "kisa": "Abone API · fotoğraf, video",
        "renk": "#D3122B",
        "harf": "AA",
        "sistemId": "aa",
        "logo": "/assets/logos/aa.png"
      }
    ]
  },
  {
    "tip": "anthropic",
    "surum": 1,
    "hizmet": "ai",
    "baslik": "Anthropic Claude",
    "aciklama": "Haber analizi ve çeviri. Claude 5.x modellerinde düşünme düzeyi seçilir; sıcaklık gönderilmez. Anahtar yalnız api.anthropic.com'a gider.",
    "veriler": [
      "Analiz",
      "Çeviri"
    ],
    "ayarlar": [
      {
        "ad": "model_analiz",
        "etiket": "Analiz modeli",
        "tur": "model",
        "ipucu": "Sınamadan sonra hesabındaki modeller listelenir",
        "grup": "Model"
      },
      {
        "ad": "model_ceviri",
        "etiket": "Çeviri modeli",
        "tur": "model",
        "ipucu": "Boş: analiz modeli. Sınamadan sonra hesabındaki modeller listelenir",
        "grup": "Model"
      },
      {
        "ad": "effort",
        "etiket": "Düşünme düzeyi",
        "tur": "secim",
        "ontanim": "low",
        "ipucu": "Düşünme çıktı olarak ücretlenir; haber için düşük yeterli",
        "secenekler": [
          {
            "deger": "low",
            "etiket": "Düşük (hızlı, ucuz)"
          },
          {
            "deger": "medium",
            "etiket": "Orta"
          },
          {
            "deger": "high",
            "etiket": "Yüksek"
          }
        ],
        "grup": "Model"
      },
      {
        "ad": "zaman_asimi_sn",
        "etiket": "Yanıt bekleme süresi (sn)",
        "tur": "sayi",
        "ontanim": 60,
        "alt": 5,
        "ust": 300,
        "grup": "Çalışma",
        "ipucu": "Sağlayıcı bu sürede yanıt vermezse istek kesilir ve hata sayılır.",
        "ortak": "calisma"
      },
      {
        "ad": "yeniden_deneme",
        "etiket": "Geçici hatada yeniden deneme",
        "tur": "sayi",
        "ontanim": 1,
        "alt": 0,
        "ust": 5,
        "grup": "Çalışma",
        "ipucu": "Zaman aşımı, 5xx ya da 429 gibi geçici hatada aynı istek kaç kez daha denensin. Beklemeler 2, 4, 8 sn.",
        "ortak": "calisma"
      },
      {
        "ad": "birincile_don",
        "etiket": "Birincil düzelince ona dön",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Çalışma",
        "ipucu": "Kapalıysa yedeğe geçildikten sonra, yedek hata verene dek onunla devam edilir.",
        "ortak": "yedek"
      },
      {
        "ad": "gunluk_istek_tavani",
        "etiket": "Günlük istek tavanı",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 1000000,
        "oneri": 1000,
        "grup": "Kota",
        "ipucu": "0 = sınırsız. Tavan dolunca istek gönderilmez, sağlayıcı kota hatası gösterir; gece yarısı (Türkiye saati) yeniden başlar.",
        "ortak": "kota"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "api_anahtari",
        "etiket": "API anahtarı",
        "yerTutucu": "sk-ant-…",
        "bicim": "^sk-ant-[A-Za-z0-9_-]{20,250}$",
        "bicimIletisi": "Anthropic anahtarı sk-ant- ile başlar"
      }
    ],
    "temel": [
      "model_analiz",
      "effort"
    ],
    "sina": {
      "adimlar": [
        "Anahtarı doğrula",
        "Hesabın modellerini oku",
        "Örnek istek"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "anthropic",
        "sira": 90,
        "ad": "Anthropic Claude",
        "kisa": "Claude modelleri",
        "renk": "#C8693F",
        "harf": "C",
        "sistemId": "anthropic",
        "logo": "/assets/logos/claude.webp"
      }
    ],
    "ortak_ontanim": {
      "zaman_asimi_sn": 60,
      "yeniden_deneme": 1
    }
  },
  {
    "tip": "cloudflare",
    "surum": 1,
    "hizmet": "altyapi",
    "baslik": "Cloudflare",
    "aciklama": "Silinen görsel ve videoları Cloudflare önbelleğinden de düşürür (yüklemeler bir yıl önbellekte tutuluyor). Belirteç: Cloudflare › Profil › API Tokens › Create Token › Custom token; izin Zone › Cache Purge › Purge, kaynak yalnız sitenizin alan adı. Belirteç tarayıcıda şifrelenir, yalnız bot çözer.",
    "ayarlar": [
      {
        "ad": "zone_id",
        "etiket": "Zone kimliği",
        "tur": "metin",
        "baglanti": true,
        "zorunlu": true,
        "yerTutucu": "32 karakter",
        "ipucu": "Alan adı › Genel bakış › sağ altta API bölümü",
        "grup": "Bağlantı"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "api_token",
        "etiket": "API belirteci",
        "yerTutucu": "Cache Purge izinli belirteç",
        "bicim": "^[A-Za-z0-9_-]{30,200}$",
        "bicimIletisi": "Belirteç harf, rakam, - ve _ içerir; boşluk yok"
      }
    ],
    "sina": {
      "adimlar": [
        "Belirteci doğrula",
        "Alan adı (zone) iznini denetle"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "cloudflare",
        "sira": 320,
        "ad": "Cloudflare",
        "kisa": "CDN önbellek temizliği",
        "renk": "#F38020",
        "harf": "CF",
        "sistemId": "cloudflare",
        "logo": "/assets/logos/cf.png"
      }
    ]
  },
  {
    "tip": "coingecko",
    "surum": 1,
    "hizmet": "piyasa",
    "baslik": "CoinGecko",
    "aciklama": "Kripto paralar (TL ve dolar). Anahtarsız da çalışır; demo anahtarıyla sınır yükselir.",
    "veriler": [
      "Kripto"
    ],
    "ayarlar": [
      {
        "ad": "plan",
        "etiket": "Plan",
        "tur": "secim",
        "ontanim": "demo",
        "secenekler": [
          {
            "deger": "demo",
            "etiket": "Demo / ücretsiz"
          },
          {
            "deger": "pro",
            "etiket": "Pro"
          }
        ],
        "grup": "Bağlantı"
      },
      {
        "ad": "zaman_asimi_sn",
        "etiket": "Yanıt bekleme süresi (sn)",
        "tur": "sayi",
        "ontanim": 15,
        "alt": 5,
        "ust": 300,
        "grup": "Çalışma",
        "ipucu": "Sağlayıcı bu sürede yanıt vermezse istek kesilir ve hata sayılır.",
        "ortak": "calisma"
      },
      {
        "ad": "yeniden_deneme",
        "etiket": "Geçici hatada yeniden deneme",
        "tur": "sayi",
        "ontanim": 1,
        "alt": 0,
        "ust": 5,
        "grup": "Çalışma",
        "ipucu": "Zaman aşımı, 5xx ya da 429 gibi geçici hatada aynı istek kaç kez daha denensin. Beklemeler 2, 4, 8 sn.",
        "ortak": "calisma"
      },
      {
        "ad": "birincile_don",
        "etiket": "Birincil düzelince ona dön",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Çalışma",
        "ipucu": "Kapalıysa yedeğe geçildikten sonra, yedek hata verene dek onunla devam edilir.",
        "ortak": "yedek"
      },
      {
        "ad": "gunluk_istek_tavani",
        "etiket": "Günlük istek tavanı",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 1000000,
        "oneri": 1000,
        "grup": "Kota",
        "ipucu": "0 = sınırsız. Tavan dolunca istek gönderilmez, sağlayıcı kota hatası gösterir; gece yarısı (Türkiye saati) yeniden başlar.",
        "ortak": "kota"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "api_anahtari",
        "etiket": "API anahtarı",
        "istege": true
      }
    ],
    "temel": [
      "plan"
    ],
    "sina": {
      "adimlar": [
        "Sunucuya bağlan",
        "Örnek fiyat oku"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "coingecko",
        "sira": 70,
        "ad": "CoinGecko",
        "kisa": "Kripto paralar",
        "renk": "#5FA62F",
        "harf": "CG",
        "sistemId": "coingecko"
      }
    ],
    "ortak_ontanim": {
      "zaman_asimi_sn": 15,
      "yeniden_deneme": 1
    }
  },
  {
    "tip": "eczane",
    "surum": 1,
    "hizmet": "icerik",
    "baslik": "Nöbetçi eczane API",
    "aciklama": "Nöbetçi eczaneler sayfası (il ve ilçe). Anahtar tarayıcıda şifrelenir, yalnız bot çözer; site onu yönetim konteynerinden (iç ağ) alır ve okura göndermez.",
    "ayarlar": [
      {
        "ad": "adres",
        "etiket": "API adresi",
        "tur": "url",
        "yerTutucu": "https://api.nobetecza.com",
        "ipucu": "Boş: öntanımlı adres",
        "grup": "Bağlantı"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "api_anahtari",
        "etiket": "API anahtarı",
        "bicim": "^\\S{8,400}$",
        "bicimIletisi": "Boşluk olmadan yapıştırın"
      }
    ],
    "sina": {
      "adimlar": [
        "Sunucuya bağlan",
        "Örnek veri oku"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "eczane",
        "sira": 380,
        "ad": "NöbetEcza",
        "kisa": "İl ve ilçeye göre nöbetçi eczane",
        "renk": "#E5484D",
        "harf": "NE",
        "sistemId": "eczane"
      }
    ]
  },
  {
    "tip": "fcm",
    "surum": 1,
    "hizmet": "altyapi",
    "baslik": "Firebase Cloud Messaging",
    "aciklama": "Android ve iOS uygulamalarına anlık bildirim. Firebase konsolu › Proje ayarları › Hizmet hesapları › Yeni özel anahtar oluştur; inen JSON dosyasını seçin (ya da içeriğini yapıştırın). Dosya tarayıcıda şifrelenir, yalnız bot çözer; jeton adresi sabittir, dosyadaki adres kullanılmaz.",
    "ayarlar": [
      {
        "ad": "project_id",
        "etiket": "Proje kimliği",
        "tur": "metin",
        "yerTutucu": "proje-kimligi",
        "ipucu": "Boş: JSON dosyasından",
        "grup": "Diğer"
      },
      {
        "ad": "client_email",
        "etiket": "Servis hesabı",
        "tur": "metin",
        "yerTutucu": "firebase-adminsdk-…@proje.iam.gserviceaccount.com",
        "ipucu": "Boş: JSON dosyasından",
        "grup": "Diğer"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "servis_hesabi",
        "etiket": "Servis hesabı anahtarı (JSON)",
        "yerTutucu": "{\"type\": \"service_account\", …}",
        "bicim": "^\\{[\\s\\S]*\"private_key\"[\\s\\S]*\\}$|^-----BEGIN [A-Z ]*PRIVATE KEY-----[\\s\\S]+-----END [A-Z ]*PRIVATE KEY-----$",
        "bicimIletisi": "JSON dosyasının tamamını ya da private_key değerini yapıştırın"
      }
    ],
    "temel": [
      "project_id",
      "client_email"
    ],
    "sina": {
      "adimlar": [
        "Servis hesabını oku",
        "Erişim jetonu al"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "fcm",
        "sira": 330,
        "ad": "Firebase (FCM)",
        "kisa": "Android ve iOS bildirimleri",
        "renk": "#FFA000",
        "harf": "FB",
        "sistemId": "fcm"
      }
    ]
  },
  {
    "tip": "iha",
    "surum": 1,
    "hizmet": "haber",
    "baslik": "İHA — İhlas Haber Ajansı",
    "aciklama": "Abone RSS'i. Bot iki istek arasında en az 33 saniye bekler (İHA kuralı). Kullanıcı kodu, kullanıcı adı ve parolayı İHA abone birimi verir.",
    "ayarlar": [
      {
        "ad": "adres",
        "etiket": "Akış adresi",
        "tur": "url",
        "yerTutucu": "https://abonerss.iha.com.tr/xml/standartrss",
        "ipucu": "Boş: İHA'nın öntanımlı adresi. Değişirse gizli bilgiler yeniden girilir.",
        "grup": "Bağlantı"
      },
      {
        "ad": "zaman_asimi_sn",
        "etiket": "Yanıt bekleme süresi (sn)",
        "tur": "sayi",
        "ontanim": 20,
        "alt": 5,
        "ust": 300,
        "grup": "Çalışma",
        "ipucu": "Sağlayıcı bu sürede yanıt vermezse istek kesilir ve hata sayılır.",
        "ortak": "calisma"
      },
      {
        "ad": "yeniden_deneme",
        "etiket": "Geçici hatada yeniden deneme",
        "tur": "sayi",
        "ontanim": 2,
        "alt": 0,
        "ust": 5,
        "grup": "Çalışma",
        "ipucu": "Zaman aşımı, 5xx ya da 429 gibi geçici hatada aynı istek kaç kez daha denensin. Beklemeler 2, 4, 8 sn.",
        "ortak": "calisma"
      },
      {
        "ad": "gunluk_istek_tavani",
        "etiket": "Günlük istek tavanı",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 1000000,
        "oneri": 1000,
        "grup": "Kota",
        "ipucu": "0 = sınırsız. Tavan dolunca istek gönderilmez, sağlayıcı kota hatası gösterir; gece yarısı (Türkiye saati) yeniden başlar.",
        "ortak": "kota"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      },
      {
        "ad": "en_fazla",
        "etiket": "Turda en fazla haber",
        "tur": "sayi",
        "ontanim": 50,
        "alt": 1,
        "ust": 200,
        "grup": "Çekim",
        "ipucu": "Tek turda alınacak en çok haber (en yeniler önce).",
        "ortak": "haber"
      },
      {
        "ad": "ilk_pencere_dk",
        "etiket": "İlk turda geriye bakış (dk)",
        "tur": "sayi",
        "ontanim": 60,
        "alt": 5,
        "ust": 1440,
        "grup": "Çekim",
        "ipucu": "Kaynak ilk kez çalışırken bundan eski haberler alınmaz.",
        "ortak": "haber"
      },
      {
        "ad": "dahil_kelimeler",
        "etiket": "Yalnız bu kelimeleri içerenler",
        "tur": "liste",
        "grup": "Filtre",
        "ipucu": "Virgülle ayırın; boşsa hepsi alınır. Başlıkta ve metinde aranır (büyük-küçük harf fark etmez).",
        "ortak": "haber"
      },
      {
        "ad": "haric_kelimeler",
        "etiket": "Bu kelimeleri içerenleri alma",
        "tur": "liste",
        "grup": "Filtre",
        "ipucu": "Virgülle ayırın. Başlıkta ve metinde aranır.",
        "ortak": "haber"
      },
      {
        "ad": "tekrar_esigi",
        "etiket": "Benzer haber eşiği (%)",
        "tur": "sayi",
        "ontanim": 85,
        "alt": 0,
        "ust": 100,
        "oneri": 85,
        "grup": "Filtre",
        "ipucu": "Son 48 saatte başlığı bu oranda benzeyen yeni haber alınmaz. 0 = kapalı.",
        "ortak": "haber"
      },
      {
        "ad": "fotograf",
        "etiket": "Fotoğrafları al",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Görsel",
        "ortak": "haber"
      },
      {
        "ad": "cikti_bicimi",
        "etiket": "Görsel biçimi",
        "tur": "secim",
        "ontanim": "genel",
        "grup": "Görsel",
        "secenekler": [
          {
            "deger": "genel",
            "etiket": "Genel ayar"
          },
          {
            "deger": "avif",
            "etiket": "AVIF",
            "aciklama": "En küçük dosya"
          },
          {
            "deger": "webp",
            "etiket": "WebP",
            "aciklama": "Dengeli"
          },
          {
            "deger": "jpeg",
            "etiket": "JPEG",
            "aciklama": "En uyumlu"
          }
        ],
        "ortak": "haber"
      },
      {
        "ad": "en_buyuk_kenar_px",
        "etiket": "En büyük kenar (px)",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 6000,
        "oneri": 1920,
        "grup": "Görsel",
        "ipucu": "0 = genel ayar. Daha büyük görsel bu boyuta küçültülür.",
        "ortak": "haber"
      },
      {
        "ad": "kalite",
        "etiket": "Sıkıştırma kalitesi",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 100,
        "oneri": 80,
        "grup": "Görsel",
        "ipucu": "0 = genel ayar. Önerilen 75–85.",
        "ortak": "haber"
      },
      {
        "ad": "telif_alt_metin",
        "etiket": "Telif satırını alt metne ekle",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Görsel",
        "ipucu": "Görselin alt metnine kaynağın adı (\"Foto: …\") eklenir.",
        "ortak": "haber"
      },
      {
        "ad": "video",
        "etiket": "Videoları al",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Video",
        "ipucu": "Kota ve disk etkisi nedeniyle kapalı başlar.",
        "ortak": "haber"
      },
      {
        "ad": "video_cozunurluk",
        "etiket": "En yüksek çözünürlük",
        "tur": "secim",
        "ontanim": "genel",
        "grup": "Video",
        "secenekler": [
          {
            "deger": "genel",
            "etiket": "Genel ayar"
          },
          {
            "deger": "360",
            "etiket": "360p",
            "aciklama": "Düşük"
          },
          {
            "deger": "480",
            "etiket": "480p",
            "aciklama": "Orta"
          },
          {
            "deger": "720",
            "etiket": "720p",
            "aciklama": "Yüksek"
          },
          {
            "deger": "1080",
            "etiket": "1080p",
            "aciklama": "Full HD"
          }
        ],
        "ortak": "haber"
      },
      {
        "ad": "video_en_uzun_dk",
        "etiket": "En uzun video (dk)",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 240,
        "oneri": 20,
        "grup": "Video",
        "ipucu": "0 = genel ayar. Daha uzun video alınmaz.",
        "ortak": "haber"
      },
      {
        "ad": "video_en_buyuk_mb",
        "etiket": "En büyük video dosyası (MB)",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 4096,
        "oneri": 500,
        "grup": "Video",
        "ipucu": "0 = genel ayar. Daha büyük dosya indirilmez.",
        "ortak": "haber"
      },
      {
        "ad": "taslak_saklama_gun",
        "etiket": "Yayınlanmayanları arşivle (gün)",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 3650,
        "oneri": 30,
        "grup": "Saklama",
        "ipucu": "0 = süresiz. Bu kaynaktan gelip bu süre içinde yayınlanmayan taslak ve onay bekleyen haberler arşive alınır; hiçbir haber silinmez.",
        "ortak": "haber"
      }
    ],
    "sirlar": [
      {
        "ad": "kullanici_kodu",
        "etiket": "Kullanıcı kodu"
      },
      {
        "ad": "kullanici_adi",
        "etiket": "Kullanıcı adı"
      },
      {
        "ad": "parola",
        "etiket": "Parola"
      }
    ],
    "adresli": true,
    "sina": {
      "adimlar": [
        "Akışa bağlan",
        "Abone girişi",
        "Örnek haberleri oku"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "iha",
        "sira": 20,
        "ad": "İhlas Haber Ajansı",
        "kisa": "Abone RSS",
        "renk": "#0B5CAD",
        "harf": "İHA",
        "sistemId": "iha",
        "logo": "/assets/logos/iha-a.png"
      }
    ],
    "ortak_ontanim": {
      "video": true
    }
  },
  {
    "tip": "ipapi",
    "surum": 1,
    "hizmet": "guvenlik",
    "baslik": "IP Yönetim API",
    "aciklama": "Engelleri sunucu güvenlik duvarına ve Cloudflare'e yazar. Anahtar tarayıcıda şifrelenir, yalnız bot süreci çözer; panel bir daha görmez. Aynı sunucudaysa http://172.17.0.1:8787, değilse yalnız https. ⚠ 15 dakikada 5 hatalı anahtar API'yi bütün projelere 1 saat kilitler: yapıştırırken dikkat.",
    "ayarlar": [
      {
        "ad": "adres",
        "etiket": "API adresi",
        "tur": "url",
        "yerTutucu": "http://172.17.0.1:8787",
        "baglanti": true,
        "zorunlu": true,
        "grup": "Bağlantı"
      },
      {
        "ad": "zaman_asimi_ms",
        "etiket": "Zaman aşımı (ms)",
        "tur": "sayi",
        "alt": 30000,
        "ust": 120000,
        "ontanim": 30000,
        "ipucu": "En az 30 sn: API Cloudflare eşitlemesini bekleyip yanıtlıyor",
        "grup": "Bağlantı"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "api_anahtari",
        "etiket": "API anahtarı (x-api-key)",
        "yerTutucu": "64 karakterlik onaltılık",
        "bicim": "^[0-9a-f]{64}$",
        "bicimIletisi": "Anahtar 64 karakterlik küçük harf onaltılık olmalı (boşluk yok)"
      }
    ],
    "adresli": true,
    "sina": {
      "adimlar": [
        "Sunucuya bağlan",
        "Anahtarı doğrula"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "ipapi",
        "sira": 310,
        "ad": "IP Yönetim API",
        "kisa": "Sunucu güvenlik duvarı + Cloudflare",
        "renk": "#163300",
        "harf": "IP",
        "sistemId": "ip-api"
      }
    ]
  },
  {
    "tip": "marketcore",
    "surum": 1,
    "hizmet": "piyasa",
    "baslik": "MarketCore",
    "aciklama": "Kendi sunucunuzdaki MarketCore. Gizli anahtar (mk_live_…) yalnız işçide kullanılır; anahtarın quotes ve candles yetkisi olmalı.",
    "veriler": [
      "Döviz",
      "Maden",
      "Kripto",
      "Seri"
    ],
    "ayarlar": [
      {
        "ad": "adres",
        "etiket": "API adresi",
        "tur": "url",
        "yerTutucu": "https://api.alanadiniz.com",
        "grup": "Bağlantı"
      },
      {
        "ad": "zaman_asimi_sn",
        "etiket": "Yanıt bekleme süresi (sn)",
        "tur": "sayi",
        "ontanim": 15,
        "alt": 5,
        "ust": 300,
        "grup": "Çalışma",
        "ipucu": "Sağlayıcı bu sürede yanıt vermezse istek kesilir ve hata sayılır.",
        "ortak": "calisma"
      },
      {
        "ad": "yeniden_deneme",
        "etiket": "Geçici hatada yeniden deneme",
        "tur": "sayi",
        "ontanim": 1,
        "alt": 0,
        "ust": 5,
        "grup": "Çalışma",
        "ipucu": "Zaman aşımı, 5xx ya da 429 gibi geçici hatada aynı istek kaç kez daha denensin. Beklemeler 2, 4, 8 sn.",
        "ortak": "calisma"
      },
      {
        "ad": "birincile_don",
        "etiket": "Birincil düzelince ona dön",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Çalışma",
        "ipucu": "Kapalıysa yedeğe geçildikten sonra, yedek hata verene dek onunla devam edilir.",
        "ortak": "yedek"
      },
      {
        "ad": "gunluk_istek_tavani",
        "etiket": "Günlük istek tavanı",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 1000000,
        "oneri": 1000,
        "grup": "Kota",
        "ipucu": "0 = sınırsız. Tavan dolunca istek gönderilmez, sağlayıcı kota hatası gösterir; gece yarısı (Türkiye saati) yeniden başlar.",
        "ortak": "kota"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "api_anahtari",
        "etiket": "Gizli anahtar",
        "yerTutucu": "mk_live_…",
        "bicim": "^mk_(live|test)_[A-Za-z0-9_-]{8,}$",
        "bicimIletisi": "Gizli anahtar mk_live_ ile başlamalı (mk_pub_ tarayıcı anahtarıdır, burada çalışmaz)"
      }
    ],
    "adresli": true,
    "sina": {
      "adimlar": [
        "Sunucuya bağlan",
        "Anahtarı doğrula",
        "Örnek veri oku"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "marketcore",
        "sira": 50,
        "ad": "MarketCore",
        "kisa": "Kendi sunucunuz",
        "renk": "#4E54FF",
        "harf": "MC",
        "sistemId": "marketcore",
        "logo": "/assets/logos/markets.webp"
      }
    ],
    "ortak_ontanim": {
      "zaman_asimi_sn": 15,
      "yeniden_deneme": 1
    }
  },
  {
    "tip": "openai",
    "surum": 1,
    "hizmet": "ai",
    "baslik": "OpenAI",
    "aciklama": "Haber analizi ve çeviri. Anahtar tarayıcıda şifrelenir, yalnız api.openai.com'a gider. Akıl yürütme modelleri (gpt-5…, o-serisi) sıcaklık almaz; işçi bunu kendisi ayarlar.",
    "veriler": [
      "Analiz",
      "Çeviri"
    ],
    "ayarlar": [
      {
        "ad": "model_analiz",
        "etiket": "Analiz modeli",
        "tur": "model",
        "ipucu": "Sınamadan sonra hesabındaki modeller listelenir",
        "grup": "Model"
      },
      {
        "ad": "model_ceviri",
        "etiket": "Çeviri modeli",
        "tur": "model",
        "ipucu": "Boş: analiz modeli. Sınamadan sonra hesabındaki modeller listelenir",
        "grup": "Model"
      },
      {
        "ad": "effort",
        "etiket": "Düşünme düzeyi",
        "tur": "secim",
        "ontanim": "low",
        "ipucu": "gpt-5 ve o-serisi için; düşünme çıktı olarak ücretlenir, haber için düşük yeterli",
        "secenekler": [
          {
            "deger": "low",
            "etiket": "Düşük (hızlı, ucuz)"
          },
          {
            "deger": "medium",
            "etiket": "Orta"
          },
          {
            "deger": "high",
            "etiket": "Yüksek"
          }
        ],
        "grup": "Model"
      },
      {
        "ad": "organizasyon",
        "etiket": "Organizasyon",
        "tur": "metin",
        "ipucu": "İsteğe bağlı (org-…)",
        "yerTutucu": "org-…",
        "grup": "Bağlantı"
      },
      {
        "ad": "zaman_asimi_sn",
        "etiket": "Yanıt bekleme süresi (sn)",
        "tur": "sayi",
        "ontanim": 60,
        "alt": 5,
        "ust": 300,
        "grup": "Çalışma",
        "ipucu": "Sağlayıcı bu sürede yanıt vermezse istek kesilir ve hata sayılır.",
        "ortak": "calisma"
      },
      {
        "ad": "yeniden_deneme",
        "etiket": "Geçici hatada yeniden deneme",
        "tur": "sayi",
        "ontanim": 1,
        "alt": 0,
        "ust": 5,
        "grup": "Çalışma",
        "ipucu": "Zaman aşımı, 5xx ya da 429 gibi geçici hatada aynı istek kaç kez daha denensin. Beklemeler 2, 4, 8 sn.",
        "ortak": "calisma"
      },
      {
        "ad": "birincile_don",
        "etiket": "Birincil düzelince ona dön",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Çalışma",
        "ipucu": "Kapalıysa yedeğe geçildikten sonra, yedek hata verene dek onunla devam edilir.",
        "ortak": "yedek"
      },
      {
        "ad": "gunluk_istek_tavani",
        "etiket": "Günlük istek tavanı",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 1000000,
        "oneri": 1000,
        "grup": "Kota",
        "ipucu": "0 = sınırsız. Tavan dolunca istek gönderilmez, sağlayıcı kota hatası gösterir; gece yarısı (Türkiye saati) yeniden başlar.",
        "ortak": "kota"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "api_anahtari",
        "etiket": "API anahtarı",
        "yerTutucu": "sk-…",
        "bicim": "^sk-[A-Za-z0-9_-]{20,250}$",
        "bicimIletisi": "OpenAI anahtarı sk- ile başlar, boşluk içermez"
      }
    ],
    "temel": [
      "model_analiz",
      "model_ceviri"
    ],
    "sina": {
      "adimlar": [
        "Anahtarı doğrula",
        "Hesabın modellerini oku",
        "Örnek istek"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "openai",
        "sira": 80,
        "ad": "OpenAI",
        "kisa": "GPT modelleri",
        "renk": "#111214",
        "harf": "AI",
        "sistemId": "openai",
        "logo": "/assets/logos/openai.svg"
      }
    ],
    "ortak_ontanim": {
      "zaman_asimi_sn": 60,
      "yeniden_deneme": 1
    }
  },
  {
    "tip": "piyasalar",
    "surum": 1,
    "hizmet": "piyasa",
    "baslik": "Piyasalar",
    "aciklama": "Sitenin bugün kullandığı piyasa sağlayıcısı (TCMB tabanlı döviz, madenler, kripto, altın türleri, döviz serileri).",
    "veriler": [
      "Döviz",
      "Maden",
      "Kripto",
      "Altın türleri",
      "Seri"
    ],
    "ayarlar": [
      {
        "ad": "adres",
        "etiket": "API adresi",
        "tur": "url",
        "yerTutucu": "https://piyasa.rovandcloud.com",
        "grup": "Bağlantı"
      },
      {
        "ad": "zaman_asimi_sn",
        "etiket": "Yanıt bekleme süresi (sn)",
        "tur": "sayi",
        "ontanim": 15,
        "alt": 5,
        "ust": 300,
        "grup": "Çalışma",
        "ipucu": "Sağlayıcı bu sürede yanıt vermezse istek kesilir ve hata sayılır.",
        "ortak": "calisma"
      },
      {
        "ad": "yeniden_deneme",
        "etiket": "Geçici hatada yeniden deneme",
        "tur": "sayi",
        "ontanim": 1,
        "alt": 0,
        "ust": 5,
        "grup": "Çalışma",
        "ipucu": "Zaman aşımı, 5xx ya da 429 gibi geçici hatada aynı istek kaç kez daha denensin. Beklemeler 2, 4, 8 sn.",
        "ortak": "calisma"
      },
      {
        "ad": "birincile_don",
        "etiket": "Birincil düzelince ona dön",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Çalışma",
        "ipucu": "Kapalıysa yedeğe geçildikten sonra, yedek hata verene dek onunla devam edilir.",
        "ortak": "yedek"
      },
      {
        "ad": "gunluk_istek_tavani",
        "etiket": "Günlük istek tavanı",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 1000000,
        "oneri": 1000,
        "grup": "Kota",
        "ipucu": "0 = sınırsız. Tavan dolunca istek gönderilmez, sağlayıcı kota hatası gösterir; gece yarısı (Türkiye saati) yeniden başlar.",
        "ortak": "kota"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "api_anahtari",
        "etiket": "API anahtarı (x-api-key)"
      }
    ],
    "adresli": true,
    "sina": {
      "adimlar": [
        "Sunucuya bağlan",
        "Anahtarı doğrula",
        "Örnek veri oku"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "piyasalar",
        "sira": 40,
        "ad": "Piyasalar",
        "kisa": "Döviz, maden, kripto, altın",
        "renk": "#0E8F6E",
        "harf": "P",
        "sistemId": "piyasalar"
      }
    ],
    "ortak_ontanim": {
      "zaman_asimi_sn": 15,
      "yeniden_deneme": 1
    }
  },
  {
    "tip": "r2",
    "surum": 1,
    "hizmet": "altyapi",
    "baslik": "Depolama (Cloudflare R2)",
    "aciklama": "Görsel, video ve eklerin durduğu kova. Cloudflare › R2: hesap kimliği (Account ID) sağ sütunda; Manage R2 API Tokens › Create API token (Object Read & Write, yalnız bu kova) erişim anahtarını ve gizli anahtarı verir. Genel adres okurun gördüğü CDN adresidir (kovaya bağlı özel alan adı). Anahtarlar tarayıcıda şifrelenir, yalnız bot çözer.",
    "ayarlar": [
      {
        "ad": "hesap",
        "etiket": "Hesap kimliği (Account ID)",
        "tur": "metin",
        "baglanti": true,
        "yerTutucu": "32 karakter",
        "ipucu": "Cloudflare › R2 › sağ sütun. Boş bırakılırsa uç adres girilir",
        "grup": "Bağlantı"
      },
      {
        "ad": "kova",
        "etiket": "Kova adı",
        "tur": "metin",
        "baglanti": true,
        "zorunlu": true,
        "yerTutucu": "haber-medya",
        "grup": "Bağlantı"
      },
      {
        "ad": "genel_adres",
        "etiket": "Genel adres (CDN)",
        "tur": "url",
        "baglanti": true,
        "zorunlu": true,
        "yerTutucu": "https://medya.alanadiniz.com",
        "ipucu": "Okurun gördüğü adres: kovaya bağlı özel alan adı",
        "grup": "Bağlantı"
      },
      {
        "ad": "adres",
        "etiket": "Uç adres (isteğe bağlı)",
        "tur": "url",
        "baglanti": true,
        "yerTutucu": "https://<hesap>.r2.cloudflarestorage.com",
        "ipucu": "Boş: hesap kimliğinden. Başka bir S3 uyumlu depolama için",
        "grup": "Bağlantı"
      },
      {
        "ad": "bolge",
        "etiket": "Bölge",
        "tur": "metin",
        "baglanti": true,
        "yerTutucu": "auto",
        "ipucu": "R2'de auto kalır; başka bir S3 uyumlu depolamada sağlayıcının bölge kodu",
        "grup": "Bağlantı"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "erisim_anahtari",
        "etiket": "Erişim anahtarı (Access Key ID)",
        "yerTutucu": "32 karakter",
        "bicim": "^[A-Za-z0-9]{16,128}$",
        "bicimIletisi": "Yalnız harf ve rakam; boşluk yok"
      },
      {
        "ad": "gizli_anahtar",
        "etiket": "Gizli anahtar (Secret Access Key)",
        "yerTutucu": "64 karakter",
        "bicim": "^[A-Za-z0-9/+=_-]{20,256}$",
        "bicimIletisi": "Boşluk olmadan yapıştırın"
      }
    ],
    "sina": {
      "adimlar": [
        "Kovaya bağlan",
        "Yazma ve silme izni",
        "Genel adresi denetle"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "r2",
        "sira": 360,
        "ad": "Cloudflare R2",
        "kisa": "Görsel, video ve ekler · CDN",
        "renk": "#F38020",
        "harf": "R2",
        "sistemId": "r2",
        "logo": "/assets/logos/cf.png"
      }
    ]
  },
  {
    "tip": "rss",
    "surum": 1,
    "hizmet": "haber",
    "baslik": "RSS / Atom akışı",
    "aciklama": "Herhangi bir RSS 2.0, RSS 1.0 ya da Atom akışı. Yalnız yayın hakkınız olan akışları ekleyin. Öntanım: haberler onay kuyruğuna düşer. Görseller yalnız akışın kendi alan adından ve aşağıda yazılan alanlardan alınır.",
    "ayarlar": [
      {
        "ad": "adres",
        "etiket": "Akış adresi",
        "tur": "url",
        "yerTutucu": "Akışın adresi (https://…)",
        "grup": "Bağlantı"
      },
      {
        "ad": "aralik_sn",
        "etiket": "Yoklama aralığı (sn)",
        "tur": "sayi",
        "ontanim": 300,
        "alt": 60,
        "ust": 86400,
        "grup": "Çekim"
      },
      {
        "ad": "en_fazla",
        "etiket": "Turda en fazla haber",
        "tur": "sayi",
        "ontanim": 30,
        "alt": 1,
        "ust": 100,
        "grup": "Çekim"
      },
      {
        "ad": "kategori",
        "etiket": "Sabit kategori",
        "tur": "metin",
        "ipucu": "Boş = akıştaki kategori (eşleştirme sayfasından eşlenir)",
        "grup": "Yayın"
      },
      {
        "ad": "sehir",
        "etiket": "Sabit şehir",
        "tur": "metin",
        "ipucu": "Yerel akışlar için (ör. Kırklareli)",
        "grup": "Yayın"
      },
      {
        "ad": "medya_alanlari",
        "etiket": "Ek görsel alanları",
        "tur": "metin",
        "ipucu": "Görseller başka alandaysa (CDN): virgülle, ör. img.ornekcdn.com",
        "grup": "Görsel"
      },
      {
        "ad": "yayinla",
        "etiket": "Doğrudan yayınla",
        "tur": "anahtar",
        "ontanim": false,
        "ipucu": "Kapalıysa haberler onay kuyruğuna düşer",
        "grup": "Yayın"
      },
      {
        "ad": "taslak",
        "etiket": "Taslak olarak al",
        "tur": "anahtar",
        "ontanim": false,
        "ipucu": "Açıksa yeni haberler taslak gelir: onay kuyruğuna düşmez, yayınlanmaz",
        "grup": "Yayın"
      },
      {
        "ad": "zaman_asimi_sn",
        "etiket": "Yanıt bekleme süresi (sn)",
        "tur": "sayi",
        "ontanim": 20,
        "alt": 5,
        "ust": 300,
        "grup": "Çalışma",
        "ipucu": "Sağlayıcı bu sürede yanıt vermezse istek kesilir ve hata sayılır.",
        "ortak": "calisma"
      },
      {
        "ad": "yeniden_deneme",
        "etiket": "Geçici hatada yeniden deneme",
        "tur": "sayi",
        "ontanim": 2,
        "alt": 0,
        "ust": 5,
        "grup": "Çalışma",
        "ipucu": "Zaman aşımı, 5xx ya da 429 gibi geçici hatada aynı istek kaç kez daha denensin. Beklemeler 2, 4, 8 sn.",
        "ortak": "calisma"
      },
      {
        "ad": "gunluk_istek_tavani",
        "etiket": "Günlük istek tavanı",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 1000000,
        "oneri": 1000,
        "grup": "Kota",
        "ipucu": "0 = sınırsız. Tavan dolunca istek gönderilmez, sağlayıcı kota hatası gösterir; gece yarısı (Türkiye saati) yeniden başlar.",
        "ortak": "kota"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      },
      {
        "ad": "ilk_pencere_dk",
        "etiket": "İlk turda geriye bakış (dk)",
        "tur": "sayi",
        "ontanim": 60,
        "alt": 5,
        "ust": 1440,
        "grup": "Çekim",
        "ipucu": "Kaynak ilk kez çalışırken bundan eski haberler alınmaz.",
        "ortak": "haber"
      },
      {
        "ad": "dahil_kelimeler",
        "etiket": "Yalnız bu kelimeleri içerenler",
        "tur": "liste",
        "grup": "Filtre",
        "ipucu": "Virgülle ayırın; boşsa hepsi alınır. Başlıkta ve metinde aranır (büyük-küçük harf fark etmez).",
        "ortak": "haber"
      },
      {
        "ad": "haric_kelimeler",
        "etiket": "Bu kelimeleri içerenleri alma",
        "tur": "liste",
        "grup": "Filtre",
        "ipucu": "Virgülle ayırın. Başlıkta ve metinde aranır.",
        "ortak": "haber"
      },
      {
        "ad": "tekrar_esigi",
        "etiket": "Benzer haber eşiği (%)",
        "tur": "sayi",
        "ontanim": 85,
        "alt": 0,
        "ust": 100,
        "oneri": 85,
        "grup": "Filtre",
        "ipucu": "Son 48 saatte başlığı bu oranda benzeyen yeni haber alınmaz. 0 = kapalı.",
        "ortak": "haber"
      },
      {
        "ad": "fotograf",
        "etiket": "Fotoğrafları al",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Görsel",
        "ortak": "haber"
      },
      {
        "ad": "cikti_bicimi",
        "etiket": "Görsel biçimi",
        "tur": "secim",
        "ontanim": "genel",
        "grup": "Görsel",
        "secenekler": [
          {
            "deger": "genel",
            "etiket": "Genel ayar"
          },
          {
            "deger": "avif",
            "etiket": "AVIF",
            "aciklama": "En küçük dosya"
          },
          {
            "deger": "webp",
            "etiket": "WebP",
            "aciklama": "Dengeli"
          },
          {
            "deger": "jpeg",
            "etiket": "JPEG",
            "aciklama": "En uyumlu"
          }
        ],
        "ortak": "haber"
      },
      {
        "ad": "en_buyuk_kenar_px",
        "etiket": "En büyük kenar (px)",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 6000,
        "oneri": 1920,
        "grup": "Görsel",
        "ipucu": "0 = genel ayar. Daha büyük görsel bu boyuta küçültülür.",
        "ortak": "haber"
      },
      {
        "ad": "kalite",
        "etiket": "Sıkıştırma kalitesi",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 100,
        "oneri": 80,
        "grup": "Görsel",
        "ipucu": "0 = genel ayar. Önerilen 75–85.",
        "ortak": "haber"
      },
      {
        "ad": "telif_alt_metin",
        "etiket": "Telif satırını alt metne ekle",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Görsel",
        "ipucu": "Görselin alt metnine kaynağın adı (\"Foto: …\") eklenir.",
        "ortak": "haber"
      },
      {
        "ad": "video",
        "etiket": "Videoları al",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Video",
        "ipucu": "Kota ve disk etkisi nedeniyle kapalı başlar.",
        "ortak": "haber"
      },
      {
        "ad": "video_cozunurluk",
        "etiket": "En yüksek çözünürlük",
        "tur": "secim",
        "ontanim": "genel",
        "grup": "Video",
        "secenekler": [
          {
            "deger": "genel",
            "etiket": "Genel ayar"
          },
          {
            "deger": "360",
            "etiket": "360p",
            "aciklama": "Düşük"
          },
          {
            "deger": "480",
            "etiket": "480p",
            "aciklama": "Orta"
          },
          {
            "deger": "720",
            "etiket": "720p",
            "aciklama": "Yüksek"
          },
          {
            "deger": "1080",
            "etiket": "1080p",
            "aciklama": "Full HD"
          }
        ],
        "ortak": "haber"
      },
      {
        "ad": "video_en_uzun_dk",
        "etiket": "En uzun video (dk)",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 240,
        "oneri": 20,
        "grup": "Video",
        "ipucu": "0 = genel ayar. Daha uzun video alınmaz.",
        "ortak": "haber"
      },
      {
        "ad": "video_en_buyuk_mb",
        "etiket": "En büyük video dosyası (MB)",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 4096,
        "oneri": 500,
        "grup": "Video",
        "ipucu": "0 = genel ayar. Daha büyük dosya indirilmez.",
        "ortak": "haber"
      },
      {
        "ad": "taslak_saklama_gun",
        "etiket": "Yayınlanmayanları arşivle (gün)",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 3650,
        "oneri": 30,
        "grup": "Saklama",
        "ipucu": "0 = süresiz. Bu kaynaktan gelip bu süre içinde yayınlanmayan taslak ve onay bekleyen haberler arşive alınır; hiçbir haber silinmez.",
        "ortak": "haber"
      }
    ],
    "sirlar": [
      {
        "ad": "kullanici",
        "etiket": "Kullanıcı adı",
        "istege": true,
        "ipucu": "Yalnız parolalı akışlar için"
      },
      {
        "ad": "parola",
        "etiket": "Parola",
        "istege": true
      }
    ],
    "temel": [
      "yayinla",
      "aralik_sn"
    ],
    "adresli": true,
    "sina": {
      "adimlar": [
        "Akışı indir",
        "Biçimi çöz",
        "Örnek haberleri oku"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "rss",
        "sira": 30,
        "ad": "RSS akışı",
        "kisa": "Herhangi bir RSS ya da Atom",
        "renk": "#F07B22",
        "harf": "RSS"
      }
    ],
    "ortak_ontanim": {
      "video": true
    }
  },
  {
    "tip": "skor",
    "surum": 1,
    "hizmet": "icerik",
    "baslik": "Skor API",
    "aciklama": "Skorlar sayfası ve ana sayfa skor kartı (Trendyol Süper Lig, TFF verisi). Anahtar tarayıcıda şifrelenir, yalnız bot çözer; site onu yönetim konteynerinden (iç ağ) alır ve okura göndermez.",
    "ayarlar": [
      {
        "ad": "adres",
        "etiket": "API adresi",
        "tur": "url",
        "yerTutucu": "https://skor.rovand.cloud",
        "ipucu": "Boş: öntanımlı adres",
        "grup": "Bağlantı"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "api_anahtari",
        "etiket": "API anahtarı",
        "bicim": "^\\S{8,400}$",
        "bicimIletisi": "Boşluk olmadan yapıştırın"
      }
    ],
    "sina": {
      "adimlar": [
        "Sunucuya bağlan",
        "Örnek veri oku"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "skor",
        "sira": 370,
        "ad": "Skor API",
        "kisa": "Süper Lig skorları ve puan durumu",
        "renk": "#12A594",
        "harf": "SK",
        "sistemId": "skor"
      }
    ]
  },
  {
    "tip": "stalwart",
    "surum": 1,
    "hizmet": "altyapi",
    "baslik": "Stalwart (kendi posta sunucunuz)",
    "aciklama": "E-postanın tek kaynağı: personel hesapları (aç, parola, takma ad, kota, dondur, sil), panelde web postası ve sistem postası (doğrulama, şifre, davet, bülten, rapor) aynı sunucudan. Anahtar Stalwart'ta Admin rolündeki servis hesabının API anahtarıdır; tarayıcıda şifrelenir, yalnız bot çözer. Başka e-posta sağlayıcısı yok: sunucuya ulaşılamazsa sistem postası kuyrukta bekler ve yeniden denenir.",
    "ayarlar": [
      {
        "ad": "adres",
        "etiket": "Sunucu adresi",
        "tur": "url",
        "baglanti": true,
        "zorunlu": true,
        "yerTutucu": "https://mail.alanadiniz.com",
        "ipucu": "Stalwart'ın web arayüzü ve API adresi (https, yol olmadan)",
        "grup": "Bağlantı"
      },
      {
        "ad": "alan_adi",
        "etiket": "Posta alan adı",
        "tur": "metin",
        "baglanti": true,
        "zorunlu": true,
        "yerTutucu": "alanadiniz.com",
        "ipucu": "Personel adresleri ad@bu-alan olur; küçük harf, http ve @ olmadan",
        "grup": "Bağlantı"
      },
      {
        "ad": "gonderen",
        "etiket": "Sistem postası gönderen adresi",
        "tur": "eposta",
        "yerTutucu": "noreply@alanadiniz.com",
        "ipucu": "Stalwart'taki bir hesap ya da takma ad (Ayarlar › E-posta › Gönderen adresi: listeden seçilir ya da açılır). Boşken sistem postası gönderilmez (kuyrukta bekler).",
        "grup": "Gönderim"
      },
      {
        "ad": "kota_yazar_mb",
        "etiket": "Yeni hesap kotası (yazar)",
        "tur": "sayi",
        "ontanim": 2048,
        "ipucu": "MB · 0: sınırsız. Değişince var olan hesaplar kendiliğinden değişmez; hesabın kotası Mail › Personel hesapları'ndan.",
        "grup": "Hesap varsayılanları",
        "alt": 0,
        "ust": 1048576
      },
      {
        "ad": "kota_editor_mb",
        "etiket": "Yeni hesap kotası (editör ve yönetici)",
        "tur": "sayi",
        "ontanim": 5120,
        "ipucu": "MB · 0: sınırsız",
        "grup": "Hesap varsayılanları",
        "alt": 0,
        "ust": 1048576
      },
      {
        "ad": "gonderim_siniri",
        "etiket": "Gönderen başına saatlik posta sınırı",
        "tur": "sayi",
        "ontanim": 100,
        "ipucu": "posta / saat · Ele geçirilen bir hesabın spam göndermesini önler (aşan postalar kuyrukta bekler). Sistem postası göndereni bu sınıra girmez. 0: kapalı.",
        "grup": "Güvenlik",
        "alt": 0,
        "ust": 100000
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "api_anahtari",
        "etiket": "API anahtarı",
        "yerTutucu": "API_…",
        "ipucu": "Stalwart › Admin rolündeki servis hesabıyla giriş › Account › Credentials › API Keys › Create (Permissions: Inherit)",
        "bicim": "^[A-Za-z0-9_.~+/=-]{16,512}$",
        "bicimIletisi": "Anahtar harf, rakam ve . _ ~ + / = - içerir; boşluk yok"
      }
    ],
    "sina": {
      "adimlar": [
        "Sunucuya bağlan",
        "Alan adını bul",
        "Hesap ve kutu yetkisini denetle"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "stalwart",
        "sira": 350,
        "ad": "Stalwart",
        "kisa": "Kendi posta sunucunuz (JMAP)",
        "renk": "#DB2D54",
        "harf": "S",
        "logo": "/assets/logos/stalwart.png",
        "sistemId": "stalwart"
      }
    ]
  },
  {
    "tip": "tcmb",
    "surum": 1,
    "hizmet": "piyasa",
    "baslik": "TCMB gösterge kurları",
    "aciklama": "Anahtarsız, resmî. Yalnız döviz; günde bir yayımlanır (hafta sonu son iş gününün bülteni). Değişim yüzdesi vermez.",
    "veriler": [
      "Döviz"
    ],
    "ayarlar": [
      {
        "ad": "zaman_asimi_sn",
        "etiket": "Yanıt bekleme süresi (sn)",
        "tur": "sayi",
        "ontanim": 15,
        "alt": 5,
        "ust": 300,
        "grup": "Çalışma",
        "ipucu": "Sağlayıcı bu sürede yanıt vermezse istek kesilir ve hata sayılır.",
        "ortak": "calisma"
      },
      {
        "ad": "yeniden_deneme",
        "etiket": "Geçici hatada yeniden deneme",
        "tur": "sayi",
        "ontanim": 1,
        "alt": 0,
        "ust": 5,
        "grup": "Çalışma",
        "ipucu": "Zaman aşımı, 5xx ya da 429 gibi geçici hatada aynı istek kaç kez daha denensin. Beklemeler 2, 4, 8 sn.",
        "ortak": "calisma"
      },
      {
        "ad": "birincile_don",
        "etiket": "Birincil düzelince ona dön",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Çalışma",
        "ipucu": "Kapalıysa yedeğe geçildikten sonra, yedek hata verene dek onunla devam edilir.",
        "ortak": "yedek"
      },
      {
        "ad": "gunluk_istek_tavani",
        "etiket": "Günlük istek tavanı",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 1000000,
        "oneri": 1000,
        "grup": "Kota",
        "ipucu": "0 = sınırsız. Tavan dolunca istek gönderilmez, sağlayıcı kota hatası gösterir; gece yarısı (Türkiye saati) yeniden başlar.",
        "ortak": "kota"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [],
    "sina": {
      "adimlar": [
        "Günün bültenini indir",
        "Kurları oku"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "tcmb",
        "sira": 60,
        "ad": "TCMB",
        "kisa": "Anahtarsız, resmî kur",
        "renk": "#8E1B2C",
        "harf": "TC",
        "sistemId": "tcmb",
        "logo": "/assets/logos/tcmb.png"
      }
    ],
    "ortak_ontanim": {
      "zaman_asimi_sn": 15,
      "yeniden_deneme": 1
    }
  },
  {
    "tip": "uyumlu",
    "surum": 1,
    "hizmet": "ai",
    "baslik": "OpenAI uyumlu servis",
    "aciklama": "OpenAI'nin sohbet API'siyle konuşan her servis: OpenRouter, DeepSeek, Mistral, Groq, Gemini, xAI, Together… Adres servisin belgesindeki taban adres (…/v1). Anahtar yalnız bu adrese gider; özel ağ adresleri kabul edilmez.",
    "veriler": [
      "Analiz",
      "Çeviri"
    ],
    "ayarlar": [
      {
        "ad": "adres",
        "etiket": "API adresi",
        "tur": "url",
        "yerTutucu": "https://…/v1",
        "ipucu": "Değişirse gizli bilgiler yeniden girilir",
        "grup": "Bağlantı"
      },
      {
        "ad": "model_analiz",
        "etiket": "Analiz modeli",
        "tur": "model",
        "ipucu": "Sınamadan sonra hesabındaki modeller listelenir",
        "grup": "Model"
      },
      {
        "ad": "model_ceviri",
        "etiket": "Çeviri modeli",
        "tur": "model",
        "ipucu": "Boş: analiz modeli. Sınamadan sonra hesabındaki modeller listelenir",
        "grup": "Model"
      },
      {
        "ad": "json_modu",
        "etiket": "JSON modu",
        "tur": "anahtar",
        "ontanim": true,
        "ipucu": "Servis desteklemiyorsa işçi kendisi kapatıp yeniden dener",
        "grup": "Model"
      },
      {
        "ad": "zaman_asimi_sn",
        "etiket": "Yanıt bekleme süresi (sn)",
        "tur": "sayi",
        "ontanim": 60,
        "alt": 5,
        "ust": 300,
        "grup": "Çalışma",
        "ipucu": "Sağlayıcı bu sürede yanıt vermezse istek kesilir ve hata sayılır.",
        "ortak": "calisma"
      },
      {
        "ad": "yeniden_deneme",
        "etiket": "Geçici hatada yeniden deneme",
        "tur": "sayi",
        "ontanim": 1,
        "alt": 0,
        "ust": 5,
        "grup": "Çalışma",
        "ipucu": "Zaman aşımı, 5xx ya da 429 gibi geçici hatada aynı istek kaç kez daha denensin. Beklemeler 2, 4, 8 sn.",
        "ortak": "calisma"
      },
      {
        "ad": "birincile_don",
        "etiket": "Birincil düzelince ona dön",
        "tur": "anahtar",
        "ontanim": true,
        "grup": "Çalışma",
        "ipucu": "Kapalıysa yedeğe geçildikten sonra, yedek hata verene dek onunla devam edilir.",
        "ortak": "yedek"
      },
      {
        "ad": "gunluk_istek_tavani",
        "etiket": "Günlük istek tavanı",
        "tur": "sayi",
        "ontanim": 0,
        "alt": 0,
        "ust": 1000000,
        "oneri": 1000,
        "grup": "Kota",
        "ipucu": "0 = sınırsız. Tavan dolunca istek gönderilmez, sağlayıcı kota hatası gösterir; gece yarısı (Türkiye saati) yeniden başlar.",
        "ortak": "kota"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "api_anahtari",
        "etiket": "API anahtarı"
      }
    ],
    "temel": [
      "model_analiz",
      "json_modu"
    ],
    "adresli": true,
    "sina": {
      "adimlar": [
        "Adrese bağlan",
        "Anahtarı doğrula",
        "Modelleri oku"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "openrouter",
        "sira": 100,
        "ad": "OpenRouter",
        "kisa": "Yüzlerce model, tek anahtar",
        "renk": "#5B5FE0",
        "harf": "OR",
        "onayar": {
          "adres": "https://openrouter.ai/api/v1"
        }
      },
      {
        "anahtar": "deepseek",
        "sira": 110,
        "ad": "DeepSeek",
        "kisa": "Uygun fiyatlı",
        "renk": "#4D6BFE",
        "harf": "DS",
        "onayar": {
          "adres": "https://api.deepseek.com/v1"
        }
      },
      {
        "anahtar": "mistral",
        "sira": 120,
        "ad": "Mistral",
        "kisa": "Avrupa merkezli",
        "renk": "#F26419",
        "harf": "M",
        "onayar": {
          "adres": "https://api.mistral.ai/v1"
        }
      },
      {
        "anahtar": "groq",
        "sira": 130,
        "ad": "Groq",
        "kisa": "Çok hızlı yanıt",
        "renk": "#E2462D",
        "harf": "G",
        "onayar": {
          "adres": "https://api.groq.com/openai/v1"
        }
      },
      {
        "anahtar": "gemini",
        "sira": 140,
        "ad": "Google Gemini",
        "kisa": "Uyumlu uç",
        "renk": "#1A73E8",
        "harf": "Ge",
        "logo": "/assets/logos/gemini.webp",
        "onayar": {
          "adres": "https://generativelanguage.googleapis.com/v1beta/openai"
        }
      },
      {
        "anahtar": "xai",
        "sira": 150,
        "ad": "xAI",
        "kisa": "Grok modelleri",
        "renk": "#2A2B2F",
        "harf": "x",
        "onayar": {
          "adres": "https://api.x.ai/v1"
        }
      },
      {
        "anahtar": "together",
        "sira": 160,
        "ad": "Together",
        "kisa": "Açık modeller",
        "renk": "#0F6FFF",
        "harf": "T",
        "onayar": {
          "adres": "https://api.together.xyz/v1"
        }
      },
      {
        "anahtar": "uyumlu",
        "sira": 170,
        "ad": "Diğer uyumlu servis",
        "kisa": "Adresini siz girin",
        "renk": "#6B7080",
        "harf": "+",
        "onayar": {
          "adres": ""
        }
      }
    ],
    "ortak_ontanim": {
      "zaman_asimi_sn": 60,
      "yeniden_deneme": 1
    }
  },
  {
    "tip": "vapid",
    "surum": 1,
    "hizmet": "altyapi",
    "baslik": "Web Push (VAPID)",
    "aciklama": "Tarayıcı bildirimleri. Site aboneliklerde buradaki açık anahtarı kullanır, bot özel anahtarla imzalar. Daha önce kullandığın bir anahtar çifti varsa aynısını gir. Yeni çift üretilirse tarayıcılar siteyi yeniden açtığında yeni anahtarla abone olur; o zamana dek bildirim almaz.",
    "ayarlar": [
      {
        "ad": "public_key",
        "etiket": "Açık anahtar",
        "tur": "metin",
        "baglanti": true,
        "zorunlu": true,
        "yerTutucu": "B ile başlayan 87 karakter",
        "grup": "Bağlantı"
      },
      {
        "ad": "subject",
        "etiket": "İletişim adresi",
        "tur": "metin",
        "baglanti": true,
        "zorunlu": true,
        "yerTutucu": "mailto:destek@alanadi.com",
        "ipucu": "Push servisleri sorun olursa buraya yazar",
        "grup": "Bağlantı"
      },
      {
        "ad": "hata_esigi",
        "etiket": "Kaç ardışık hatada bildirilsin",
        "tur": "sayi",
        "ontanim": 3,
        "alt": 0,
        "ust": 100,
        "oneri": 3,
        "grup": "Uyarı",
        "ipucu": "0 = bildirme. Bildirim, ayar yönetme izni olanların bildirim kutusuna düşer.",
        "ortak": "uyari"
      },
      {
        "ad": "uyari_kanali",
        "etiket": "Bildirim kanalı",
        "tur": "secim",
        "ontanim": "panel_eposta",
        "grup": "Uyarı",
        "secenekler": [
          {
            "deger": "panel",
            "etiket": "Yalnız bildirim kutusu"
          },
          {
            "deger": "panel_eposta",
            "etiket": "Bildirim kutusu ve e-posta"
          }
        ],
        "ortak": "uyari"
      }
    ],
    "sirlar": [
      {
        "ad": "ozel_anahtar",
        "etiket": "Özel anahtar",
        "yerTutucu": "43 karakter",
        "bicim": "^[A-Za-z0-9_-]{43}$",
        "bicimIletisi": "Özel anahtar 43 karakterlik base64url olmalı"
      }
    ],
    "sina": {
      "adimlar": [
        "Anahtar çiftini denetle"
      ],
      "zaman_asimi_sn": 30
    },
    "kartlar": [
      {
        "anahtar": "vapid",
        "sira": 340,
        "ad": "Web Push",
        "kisa": "Tarayıcı bildirimleri (VAPID)",
        "renk": "#2F6FED",
        "harf": "WP",
        "sistemId": "vapid",
        "logo": "/assets/logos/web.svg"
      }
    ]
  }
];
