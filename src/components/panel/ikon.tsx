"use client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Home01Icon, Analytics01Icon, News01Icon, Comment01Icon, UserGroup02Icon,
  Image01Icon, Mail01Icon, Settings01Icon, Clock01Icon, Logout01Icon,
  Menu01Icon, Cancel01Icon, Tick02Icon, Alert01Icon,
  ViewIcon, FavouriteIcon, BookmarkAdd01Icon, Bookmark02Icon, BookmarkCheck02Icon,
  StarIcon, Archive02Icon, ArrowLeft01Icon, ArrowRight01Icon, PlayIcon,
  Search02Icon, PlusSignIcon,
  Sun01Icon, Moon02Icon, PencilEdit01Icon, Delete02Icon, Copy01Icon,
  UserIcon, SentIcon, File01Icon, RefreshIcon, CheckmarkCircle02Icon,
  Camera01Icon, Loading03Icon, Shield01Icon, Layers01Icon, FirewallIcon,
  FilterIcon, SmartPhone01Icon, BrowserIcon,
  /* Sosyal bağlantılar — düzenleme penceresinde her alan kendi işaretiyle */
  InstagramIcon, Facebook01Icon, NewTwitterIcon, YoutubeIcon,
  Linkedin01Icon, TiktokIcon, GlobeIcon, Link01Icon,
  /* Künye alanları */
  IdentityCardIcon, Briefcase01Icon, Location01Icon, Calendar01Icon,
  LaptopIcon, UserBlock01Icon,
  /* Konu dosyaları */
  FolderLibraryIcon, RssConnectedIcon,
  /*
   * ⚠ `pin` RAPTİYE DEĞİL, EV ÇİZİYORDU.
   *   `Home01Icon`a eşlenmişti: "Öne çıkan" konunun yanında ve
   *   şehir seçicide EV görünüyordu. Şehir seçici zaten var olan
   *   `konum` (harita iğnesi) işaretine alındı, `pin` ise gerçek
   *   raptiye oldu.
   */
  PinIcon,
  /* Vitrinde "süresiz" seçeneği */
  InfinityIcon,
  /* shadcn düzeni: bilgi ipucu, açılır menü, aşağı ok, dış bağlantı */
  InformationCircleIcon, MoreHorizontalIcon, MoreVerticalIcon, ArrowDown01Icon,
  ArrowUp01Icon, LinkSquare02Icon, DragDropVerticalIcon, Sorting05Icon, ViewOffIcon,
  Notification03Icon, ArrowUpRight01Icon,
  Download01Icon, Wrench01Icon, Store01Icon,
  /* Bildirim merkezi: cihaz yönetimi, hedefleme, zamanlama */
  NotificationOff01Icon, Unlink04Icon, LanguageCircleIcon, PauseCircleIcon,
  PlayCircleIcon, NotificationSnooze01Icon, Activity01Icon, UserMultipleIcon,
  Target02Icon, TestTube01Icon, InboxIcon, CalendarAdd01Icon, FlashIcon,
  CancelCircleIcon, TimeQuarterPassIcon, SquareLock02Icon, Tag01Icon,
  /* Platform farkları (uygulama / mobil web) kartları */
  VolumeHighIcon, AiMagicIcon, Megaphone01Icon, Login01Icon, UserAdd01Icon,
  DashboardSpeed02Icon, LayoutTopIcon, LayoutRightIcon, ShuffleIcon, ArrowUpDownIcon,
} from "@hugeicons/core-free-icons";

/**
 * İKONLAR
 *
 * Tek dosyada eşleştirme: bileşenler ikon paketini tanımıyor,
 * yalnızca ad veriyor. Paket değişirse yalnızca burası değişir.
 */
const MAP = {
  home: Home01Icon,
  dashboard: Analytics01Icon,
  news: News01Icon,
  box: Archive02Icon,
  comment: Comment01Icon,
  users: UserGroup02Icon,
  user: UserIcon,
  media: Image01Icon,
  mail: Mail01Icon,
  settings: Settings01Icon,
  system: Clock01Icon,
  clock: Clock01Icon,
  logout: Logout01Icon,
  menu: Menu01Icon,
  close: Cancel01Icon,
  chevronRight: ArrowRight01Icon,
  check: Tick02Icon,
  warn: Alert01Icon,
  /* IP engelleme ekrani — guvenlik isi oldugu belli olsun */
  shield: Shield01Icon,
  /*
   * ⚠ EN SIKI SEVİYENİN KENDİ İKONU.
   *   Engelleme seviyelerinde "Çok yüksek" için `system`
   *   kullanılmıştı ve o SAAT ikonuna eşleniyor: kartta bir
   *   saat çizilip "saldırı altındayken" yazıyordu.
   */
  guvenlikDuvari: FirewallIcon,
  /*
   * ⚠ SÜZGEÇ İKONU `grid` DEĞİL.
   *   Haber listesinde süzgeç düğmesi `grid` kullanıyordu ve o
   *   ANALİTİK ikonuna eşleniyor: düğmede çubuk grafik çizilip
   *   "Süzgeç" yazıyordu.
   */
  suzgec: FilterIcon,
  /*
   * ⚠ TELEFON VE TARAYICI AYRI İKONLAR.
   *   Platform seçicide "Uygulama" için `device` (katman),
   *   "Web (mobil)" için `system` (SAAT) kullanılıyordu:
   *   kartta saat çizilip "Web (mobil)" yazıyordu.
   */
  telefon: SmartPhone01Icon,
  tarayici: BrowserIcon,
  /* Platformlar: aynı ayarın üç katmanı */
  device: Layers01Icon,
  verified: CheckmarkCircle02Icon,
  eye: ViewIcon,
  heart: FavouriteIcon,
  /*
   * Kaydedilmiş mail yıldızı.
   *
   * Kütüphanede DOLU yıldız yok. Dolu görünümü `fill="currentColor"`
   * ile üretiliyor (bkz. Icon bileşenindeki `dolu` desteği) —
   * ayrı bir ikon paketi eklemekten hafif.
   */
  /* Geri: sol ok. Hamburger ikonu "menü aç" gibi duruyordu. */
  back: ArrowLeft01Icon,
  /* Liste kartında video işareti ve sayfalama okları */
  play: PlayIcon,
  chevronLeft: ArrowLeft01Icon,
  star: StarIcon,
  starFill: StarIcon,
  bookmark: Bookmark02Icon,
  /*
   * Dolu hâli için ayrı bir ikon yok; işaretli bookmark
   * kullanılıyor. Zaten arka planı da doluyor, ayrım net.
   */
  bookmarkFill: BookmarkCheck02Icon,
  bookmarkAdd: BookmarkAdd01Icon,
  search: Search02Icon,
  plus: PlusSignIcon,
  sun: Sun01Icon,
  moon: Moon02Icon,
  edit: PencilEdit01Icon,
  trash: Delete02Icon,
  copy: Copy01Icon,
  send: SentIcon,
  file: File01Icon,
  refresh: RefreshIcon,
  camera: Camera01Icon,
  loading: Loading03Icon,
  grid: Analytics01Icon,
  markets: Analytics01Icon,
  pin: PinIcon,
  /* Vitrinde "süresiz" seçeneği — takvim `konum` gibi aşağıda zaten var */
  suresiz: InfinityIcon,

  /*
   * ── SOSYAL BAĞLANTILAR ──
   *
   * ⚠ `x` ESKİ ADIYLA TWITTER. Paket ikonu `NewTwitterIcon`
   *   adında ama çizim X'in kendisi; ad paketin tarihçesinden
   *   geliyor, bizim ekranımızda "X" yazıyor.
   */
  instagram: InstagramIcon,
  facebook: Facebook01Icon,
  x: NewTwitterIcon,
  youtube: YoutubeIcon,
  linkedin: Linkedin01Icon,
  tiktok: TiktokIcon,
  web: GlobeIcon,
  link: Link01Icon,

  /*
   * ── KÜNYE ALANLARI ──
   *   Profil kartındaki satırlar ve düzenleme penceresindeki
   *   girdiler aynı işareti kullanıyor: "Şehir" satırındaki
   *   konum iğnesi, pencerede de şehir alanının içinde.
   */
  kimlik: IdentityCardIcon,
  unvan: Briefcase01Icon,
  konum: Location01Icon,
  takvim: Calendar01Icon,
  /* Giriş yapılan cihazlarda masaüstü tarayıcı satırı */
  bilgisayar: LaptopIcon,
  /* Hesap engelleme — `warn` üçgeni "hata" gibi okunuyordu */
  engelle: UserBlock01Icon,

  /*
   * ── KONU DOSYALARI ──
   *
   * ⚠ `box` (arşiv kutusu) KULLANILMADI: medya kitaplığı zaten
   *   onu kullanıyor ve kenar çubuğunda iki ayrı madde aynı
   *   çizimle görünürdü.
   */
  konu: FolderLibraryIcon,
  /*
   * ⚠ HABER KAYNAKLARI ARTIK SAAT DEĞİL.
   *   "Haber kaynakları" düğmesi `system` kullanıyordu ve o
   *   SAAT ikonuna eşleniyor: düğmede saat çizilip "Haber
   *   kaynakları" yazıyordu — `Çok yüksek` ve `Web (mobil)`
   *   kartlarındaki hatanın aynısı.
   */
  kaynak: RssConnectedIcon,

  /* ── shadcn düzeninin ortak işaretleri ── */
  bilgi: InformationCircleIcon,
  dahaFazla: MoreHorizontalIcon,
  dahaFazlaDikey: MoreVerticalIcon,
  chevronDown: ArrowDown01Icon,
  chevronUp: ArrowUp01Icon,
  disBaglanti: LinkSquare02Icon,
  tasi: DragDropVerticalIcon,
  sirala: Sorting05Icon,
  gizli: ViewOffIcon,
  bildirim: Notification03Icon,
  yukariSag: ArrowUpRight01Icon,

  /* ── Mobil uygulama sayfası ── */
  indir: Download01Icon,
  bakim: Wrench01Icon,
  magaza: Store01Icon,

  /* ── Bildirim merkezi ── */
  bildirimKapali: NotificationOff01Icon,
  hesaptanAyir: Unlink04Icon,
  dil: LanguageCircleIcon,
  durdur: PauseCircleIcon,
  baslat: PlayCircleIcon,
  sessiz: NotificationSnooze01Icon,
  etkinlik: Activity01Icon,
  kitle: UserMultipleIcon,
  hedef: Target02Icon,
  deneme: TestTube01Icon,
  gelen: InboxIcon,
  zamanla: CalendarAdd01Icon,
  sonDakika: FlashIcon,
  iptal: CancelCircleIcon,
  kumSaati: TimeQuarterPassIcon,
  kilit: SquareLock02Icon,
  etiket: Tag01Icon,

  /* ── Platform farkları ── */
  sesli: VolumeHighIcon,
  yapayZeka: AiMagicIcon,
  reklam: Megaphone01Icon,
  giris: Login01Icon,
  kayit: UserAdd01Icon,
  hiz: DashboardSpeed02Icon,
  bant: LayoutTopIcon,
  serit: LayoutRightIcon,
  karisik: ShuffleIcon,
  tersSira: ArrowUpDownIcon,
} as const;

export type IconName = keyof typeof MAP;

export default function Icon({
  name, size = 18, strokeWidth = 1.7, color, dolu = false, className,
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  color?: string;
  /**
   * ⚠ shadcn bileşenleri içindeki simgeler `[&_svg]:size-4` ile 16 px'e
   *   eşitleniyor (düğme, menü, sekme). Bilerek farklı ölçü gerekiyorsa
   *   `className="size-5"` gibi bir `size-` sınıfı verin; `size` özniteliği
   *   CSS kuralını ezmez.
   */
  className?: string;
  /**
   * İçi dolu çizim.
   *
   * Kütüphanede her ikonun dolu sürümü yok (yıldız gibi).
   * `fill` vererek aynı ikondan dolu görünüm elde ediliyor —
   * ikinci bir ikon paketi eklemekten çok daha hafif.
   */
  dolu?: boolean;
}) {
  /*
   * ⚠ TANIMSIZ İKON SAYFAYI ÇÖKERTİYORDU.
   *
   * `MAP[name]` bulunamayınca `HugeiconsIcon` içeride onu
   * yinelemeye çalışıyor ve şu hatayı veriyor:
   *   TypeError: (intermediate value) is not iterable
   *
   * Bu bir SAYFA ÇÖKMESİ — tek bir yazım hatası yüzünden
   * "Application error" ekranı geliyordu. Artık eksik ikon
   * sessizce atlanıyor; ekranın kalanı çalışmaya devam ediyor.
   */
  const cizim = MAP[name];
  if (!cizim) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[Icon] bilinmeyen ikon: ${String(name)}`);
    }
    return <span className={className} style={{ display: "inline-block", width: size, height: size }} />;
  }

  return (
    <HugeiconsIcon
      icon={cizim}
      size={size}
      strokeWidth={strokeWidth}
      color={color ?? "currentColor"}
      fill={dolu ? "currentColor" : "none"}
      className={className}
      aria-hidden="true"
    />
  );
}
