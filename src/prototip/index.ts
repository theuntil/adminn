"use client";
/**
 * Prototip bileşen kaydı: <dc-import name="…"> adları → bileşenler.
 * Varlık betikleri (bayraklar, QR, il haritası) tarayıcıda window'a yazar;
 * bileşenlerden önce yüklenir. (yama 316: prototipin örnek servis kataloğu — hazır
 * sağlayıcı ve model adları — ve koddaki il/ülke listeleri kaldırıldı: sağlayıcılar
 * manifestlerden, il ve ülkeler veritabanından gelir.)
 */
import "./varlik/flags";
import "./varlik/qr";
import "./varlik/trmap";
import { dcKaydet } from "./dc";
import AdminAds from "./bilesen/AdminAds";
import AdminContent from "./bilesen/AdminContent";
import AdminGuard from "./bilesen/AdminGuard";
import AdminInsights from "./bilesen/AdminInsights";
/* 33: giriş tipli bileşende (hesap kartı + yalnız şifre, Anahtar Zinciri, zorunlu iki adım kurulumu) */
import AdminLogin from "@/components/admin/giris/GirisEkrani";
import AdminNews from "./bilesen/AdminNews";
import AdminNotify from "./bilesen/AdminNotify";
import AdminPeople from "./bilesen/AdminPeople";
import AdminServices from "./bilesen/AdminServices";
import AdminSystem from "./bilesen/AdminSystem";
import AgencyWizard from "./bilesen/AgencyWizard";
import HaberAdmin from "./bilesen/HaberAdmin";
import NewsComposer from "./bilesen/NewsComposer";
import NewsInsight from "./bilesen/NewsInsight";
import PushDialog from "./bilesen/PushDialog";
import SourceWizard from "./bilesen/SourceWizard";
import StaffOnboarding from "./bilesen/StaffOnboarding";
/* yama 313: kişisel bildirim kutusu (zil, sayfa, yönetici tür ayarları) — elle yazılmış, tipli */
import BildirimKutusu from "@/components/admin/bildirim/BildirimKutusu";
import BildirimTurleri from "@/components/admin/bildirim/BildirimTurleri";
import KutuZili from "@/components/admin/bildirim/KutuZili";
import PanelGorunumu from "@/components/admin/profil/PanelGorunumu";
import ProfilOturumlari from "@/components/admin/profil/ProfilOturumlari";
import YuklemeGostergesi from "@/components/admin/ortak/YuklemeGostergesi";
import DavetEkrani from "@/components/admin/ekip/DavetEkrani";
import ErisimSayfasi from "@/components/admin/erisim/ErisimSayfasi";
/* 74: Vitrin (ana sayfa, kategori ve şehir vitrinleri) — elle yazılmış, tipli */
import VitrinSayfasi from "@/components/admin/vitrin/VitrinSayfasi";
/* 74: Konular sayfası ve haber editöründeki konu seçici — elle yazılmış, tipli */
import KonuSayfasi from "@/components/admin/konu/KonuSayfasi";
import KonuSecici from "@/components/admin/konu/KonuSecici";
/* yama 313: Servisler sayfası (az bilgili kartlar) ve Ayarlar/Bildirimler'e taşınan altyapı kartları */
import AltyapiKartlari from "@/components/admin/servis/AltyapiKartlari";
import YerlesikServis from "@/components/admin/servis/YerlesikServis";
import AiSayfasi from "@/components/admin/ai/AiSayfasi";
import BildirimOnizleme, { BildirimPlatformu } from "@/components/admin/bildirim/BildirimOnizleme";
import HaberAiSayfasi from "@/components/admin/ai/HaberAiSayfasi";
import HaberSurumu from "@/components/admin/haber/HaberSurumu";
import HaberSurumListesi from "@/components/admin/haber/HaberSurumListesi";
import HaberVitrinPenceresi from "@/components/admin/vitrin/HaberVitrinPenceresi";
import ServislerSayfasi from "@/components/admin/servis/ServislerSayfasi";
/* yama 314: Ayarlar › Dil — diller veritabanında (elle yazılmış, tipli) */
import DilYonetimi from "@/components/admin/dil/DilYonetimi";
/* yama 315: Kullanıcılar › Ekip — roller, izinler, davetler (tipli bileşen) */
import EkipYonetimi from "@/components/admin/ekip/EkipYonetimi";
/* yama 316: sağlayıcı kurulum dokümanı (ekle/düzenle ekranının sağ sütunu, sağlayıcı sayfasının Doküman sekmesi) */
import SaglayiciDokuman from "@/components/admin/saglayici/SaglayiciDokuman";
/* yama 316: sağlayıcı sayfasının sekmeleri (Genel, Bağlantı, Ayarlar, Doküman, Sağlık ve kota, Çalışma günlüğü, Değişiklik geçmişi) */
import SaglayiciSekmeleri from "@/components/admin/saglayici/SaglayiciSekmeleri";
import Tostlar from "@/components/admin/Tostlar";
/* yama 317: ilk kurulum sihirbazı tipli bileşen (prototipin SiteSetup'ı yerine; kabuk aynı adla açar) */
import KurulumSihirbazi, { DepolamaAyari } from "@/components/admin/kurulum/KurulumSihirbazi";
/* yama 317: konum sistemi — haber konumu seçici ve Ayarlar › Konumlar */
import KonumSecici from "@/components/admin/konum/KonumSecici";
/* yama 317i (30s): e-posta tek kaynak (kendi posta sunucumuz, Stalwart) — Ayarlar › E-posta parçaları tipli.
   yama 317j (30t): Mail sayfası prototipin tasarımıyla (şablon üretilir, ekran verisi tipli: MailSayfasi) */
import MailSayfasi from "@/components/admin/posta/MailSayfasi";
import { EpostaBaglanti, EpostaDns, EpostaGenel } from "@/components/admin/posta/EpostaAyarlari";
/* 39: Ayarlar › E-posta › Şablonlar (bütün sistem postaları, 3B simge, önem tonu, gerçek önizleme) ve Günlük özet önizlemesi */
import { EpostaRaporOnizleme, EpostaSablonlari } from "@/components/admin/posta/PostaOnizleme";
/* 41: Ayarlar › Marka › Renkler — vurgu, koyu tema vurgusu, bağlantı ve son dakika rengi (önizlemeli) */
import MarkaRenkleri from "@/components/admin/ayar/MarkaRenkleri";
/* 52: Ayarlar › Marka › Varsayılan haber görseli (görselsiz haberler; açık ve koyu tema) */
import VarsayilanHaberGorseli from "@/components/admin/ayar/VarsayilanHaberGorseli";
/* 31: Ayarlar › Haber botu — tüm haber kaynakları için genel çekim, görsel, video, uyarı ve depo temizliği ayarları */
import HaberBotuAyarlari from "@/components/admin/ayar/HaberBotuAyarlari";
/* 31: Servisler › Piyasalar ve piyasa sağlayıcısı sihirbazı — sitede gösterilen kurlar, pariteler, altın, kripto */
import PiyasaGosterimi from "@/components/admin/ayar/PiyasaGosterimi";
/* 32: Ayarlar › Güvenlik — güvenlik panosu, içerik politikası, olay anahtarları, kişisel veri, kasa yedeği */
import GuvenlikAyarlari from "@/components/admin/ayar/GuvenlikAyarlari";
/* 32: haber yazma › yayındaki haberin sürüm geçmişi */
import HaberSurumleri from "@/components/admin/haber-ekle/HaberSurumleri";
/* 33: Profil › Güvenlik — şifre, e-posta, iki adımlı doğrulama (ortak pencere) */
import ProfilAkisi from "@/components/admin/profil/HesapAkislari";
/* 33: kabuğun onay ve form pencereleri (api.confirm, api.modal) ortak pencere tasarımında */
import KabukPenceresi from "@/components/admin/ortak/KabukPenceresi";
/* 45: haber yazma › sosyal medya gömüleri (düzenleyici kart, salt okunur liste) ve düzenlemede kısa kategori seçici */
import SosyalGomuler, { SosyalGomuListesi } from "@/components/admin/haber-ekle/SosyalGomuler";
import KategoriSecimi from "@/components/admin/haber-ekle/KategoriSecimi";
/* 45: yazarın yayındaki habere önerdiği değişikliği onaylama (Onay bekleyenler, haber ayrıntısı) */
import BekleyenDegisiklikler from "@/components/admin/haber/BekleyenDegisiklikler";
/* 46: kullanıcı ve yazar sayfası (genel, etkinlik, listeler, güvenlik, yetkiler, posta hesabı) tipli bileşende */
import KisiSayfasi from "@/components/admin/kisi/KisiSayfasi";
/* 50: medya kütüphanesi karoları ve ayrıntı penceresi dosyanın kendisini gösteriyor */
import MedyaOnizleme from "@/components/admin/medya/MedyaOnizleme";
import PlatformDagilimi from "@/components/admin/mobil/PlatformDagilimi";
/* 52: Mobil uygulama › Web tanıtımı (tipli) */
import WebTanitimi from "@/components/admin/mobil/WebTanitimi";
/* 51: panelde şehir seçilen her yerde aynı pencere (haber eklemedeki konum penceresiyle aynı görünüm) */
import SehirPenceresi, { SehirAlani } from "@/components/admin/konum/SehirPenceresi";
/* 51: Abonelik özeti ve Abonelik › İstatistikler */
import AbonelikOzeti from "@/components/admin/abonelik/AbonelikOzeti";
import AbonelikIstatistikleri from "@/components/admin/abonelik/AbonelikIstatistikleri";
import AbonelikAyarlari from "@/components/admin/abonelik/AbonelikAyarlari";
import CeviriBayraklari from "@/components/admin/haber/CeviriBayraklari";
import HaberSuzgeci from "@/components/admin/haber/HaberSuzgeci";
import BosDurum from "@/components/admin/ortak/BosDurum";
/* 53: profil fotoğrafı ve kapak kırpma penceresi (görsel penceresinden açılır) */
import { GorselKirpma } from "@/components/admin/ortak/GorselKirpma";
/* 55: Ayarlar › Kurum ve künye (imtiyaz sahibi kartı, künye listesi) ve imtiyaz sahibi sayfası */
import KurumKunye from "@/components/admin/ayar/KurumKunye";
import ImtiyazSahibiSayfasi from "@/components/admin/ayar/ImtiyazSahibiSayfasi";
/* 55: sayfaların üstündeki istatistik kartları (Bildirimler › Genel bakış tasarımı) */
import OzetKartlari from "@/components/admin/ortak/OzetKartlari";
/* 58: haber yazma › zengin metin editörü (seçim araç çubuğu, "/" komutları, metin içi görsel, haber kartı) */
import HaberMetni from "@/components/admin/haber-ekle/HaberMetni";
/* 64: haberin yorumları (ağaç, yanıtla) ve yazarın bekleyen değişikliğinin ayrıntı sayfası */
import HaberYorumlari from "@/components/admin/haber/HaberYorumlari";
import DegisiklikAyrintisi from "@/components/admin/haber/DegisiklikAyrintisi";
/* 67: haber ekleme ve düzenleme › Yayın: editörün önem puanı (yatay kaydırıcı) */
import OnemSecici from "@/components/admin/haber-ekle/OnemSecici";

dcKaydet({
  AdminAds, AdminContent, AdminGuard, AdminInsights, AdminLogin, AdminMail: MailSayfasi, AdminNews, AdminNotify,
  AdminPeople, AdminServices, AdminSystem, AgencyWizard, HaberAdmin, NewsComposer, NewsInsight,
  PushDialog, SiteSetup: KurulumSihirbazi, DepolamaAyari, SourceWizard, StaffOnboarding,
  BildirimKutusu, BildirimTurleri, KutuZili, PanelGorunumu, ProfilOturumlari, YuklemeGostergesi, DavetEkrani, ErisimSayfasi, VitrinSayfasi, KonuSayfasi, KonuSecici, AltyapiKartlari, YerlesikServis, AiSayfasi, HaberAiSayfasi, HaberSurumu, HaberSurumListesi, HaberVitrinPenceresi, BildirimOnizleme, BildirimPlatformu, ServislerSayfasi, DilYonetimi, EkipYonetimi, SaglayiciDokuman, SaglayiciSekmeleri,
  Tostlar, KonumSecici, EpostaBaglanti, EpostaGenel, EpostaDns, EpostaSablonlari, EpostaRaporOnizleme, MarkaRenkleri, VarsayilanHaberGorseli, HaberBotuAyarlari, PiyasaGosterimi, GuvenlikAyarlari, HaberSurumleri, ProfilAkisi, KabukPenceresi,
  SosyalGomuler, SosyalGomuListesi, KategoriSecimi, BekleyenDegisiklikler, KisiSayfasi, MedyaOnizleme, PlatformDagilimi, SehirPenceresi, SehirAlani,
  AbonelikOzeti, AbonelikIstatistikleri, AbonelikAyarlari, CeviriBayraklari, HaberSuzgeci, BosDurum, WebTanitimi, GorselKirpma, KurumKunye, ImtiyazSahibiSayfasi, OzetKartlari, HaberMetni,
  HaberYorumlari, DegisiklikAyrintisi, OnemSecici,
});

export { HaberAdmin };
