/**
 * Prototip rotası ({page, id}) ↔ gerçek adres.
 *
 * Prototipte rota yalnız bellekteydi (`api.go(page, id)`); belge
 * (TECHNICAL/FRONTEND_ARCHITECTURE.md › Hedef projede önerilen karşılık)
 * gerçek adresleri öneriyor. Eşleme o tablodaki yollarla; tablo dışında
 * kalan sayfalar aynı biçimde adlandırıldı. Geri tuşu ve derin bağlantı çalışır.
 */
export interface Rota {
  page: string;
  id: string | null;
}

/* sayfa → yol (":id" kimlikle değiştirilir) */
const YOL: Record<string, string> = {
  dashboard: "/",
  stats: "/istatistikler",
  pending: "/onay-bekleyenler",
  /* 64: yazarın yayındaki habere önerdiği değişikliğin sayfası (farklar, Onayla / Reddet) */
  pendingChange: "/onay-bekleyenler/degisiklik/:id",
  news: "/haberler",
  newsNew: "/haberler/yeni",
  newsDetail: "/haberler/:id",
  newsEdit: "/haberler/:id/duzenle",
  /* 78: haberin yapay zekâ değerleri (HaberAiSayfasi) ve eski sürümü (HaberSurumu; :id = sürüm no) */
  newsAi: "/haberler/:id/yapay-zeka",
  newsVersion: "/haberler/surum/:id",
  newsStats: "/haberler/:id/istatistik",
  newsLikes: "/haberler/:id/begenenler",
  newsSaves: "/haberler/:id/kaydedenler",
  newsComments: "/haberler/:id/yorumlar",
  showcase: "/vitrin",
  /* 74: Konular (olay ve kişi dosyaları: haberler ve medya arşivi); /konular/<kimlik> konunun sayfası */
  subjects: "/konular",
  topics: "/kategoriler",
  sources: "/servisler/kaynaklar",
  sourceNew: "/servisler/kaynaklar/yeni",
  sourceDetail: "/servisler/kaynaklar/:id",
  comments: "/yorumlar",
  commentGuard: "/yorumlar/ayarlar",
  complaints: "/sikayetler",
  media: "/medya",
  users: "/kullanicilar",
  userNew: "/kullanicilar/yeni",
  userDetail: "/kullanicilar/:id",
  userEdit: "/kullanicilar/:id/duzenle",
  authors: "/yazarlar",
  authorNew: "/yazarlar/yeni",
  authorDetail: "/yazarlar/:id",
  agencies: "/ajanslar",
  agencyNew: "/ajanslar/yeni",
  agencyDetail: "/ajanslar/:id",
  team: "/ekip",
  teamNew: "/ekip/davet",
  /* 51: ekip üyesinin sayfası (kullanıcı ve yazar sayfasıyla aynı bileşen) */
  teamMember: "/ekip/kisi/:id",
  qr: "/qr",
  ads: "/reklamlar",
  adAccount: "/reklamlar/hesap/:id",
  notifications: "/bildirimler",
  /* 55: Bildirimler › Ayarlar › Bildirim kutusu türleri (ayrı sayfa) */
  notifyTypes: "/bildirimler/kutu-turleri",
  subscription: "/abonelik",
  subscriberDetail: "/abonelik/:id",
  /* 51: abonelik istatistikleri (sabit yol, /abonelik/:id'den önce eşleşir) */
  subscriptionStats: "/abonelik/istatistikler",
  /* 68: abonelik ayarları (gönderim, içerik, sınırlar; sabit yol, /abonelik/:id'den önce eşleşir) */
  subscriptionSettings: "/abonelik/ayarlar",
  mail: "/mail",
  /* 66: Engellemeler → Erişim (ziyaretçiler, şu an sitede, engeller); eski /engellemeler adresi buraya */
  blocks: "/erisim",
  settings: "/ayarlar",
  /* 55: Ayarlar › Kurum ve künye › İmtiyaz sahibi (tam yol, /ayarlar/:sekme'den önce eşleşir) */
  imtiyaz: "/ayarlar/imtiyaz-sahibi",
  services: "/servisler",
  serviceDetail: "/servisler/:id",
  mobile: "/mobil-uygulama",
  presentation: "/sunum-modu",
  bots: "/botlar",
  logs: "/kayitlar",
  profile: "/profil",
  /* 66: Profil › Görünüm (tema ve panel rengi) ayrı sayfa (tam yol, /profil/:sekme'den önce eşleşir) */
  appearance: "/profil/gorunum",
  /* yama 313: kişisel bildirim kutusu (üst çubuktaki zil → "Tümünü gör"); /bildirim-kutusu/tercihler */
  kutu: "/bildirim-kutusu",
};

/* kimliği yolun SONUNA isteğe bağlı eklenen sayfalar (ör. /kategoriler/:id, /ayarlar/:sekme) */
const KUYRUKLU = new Set(["topics", "comments", "settings", "notifications", "mail", "logs", "media", "complaints",
  "showcase", "subjects", "team", "qr", "ads", "subscription", "blocks", "services", "mobile", "profile", "stats", "kutu"]);

export function yolYap(r: Rota): string {
  const sablon = YOL[r.page] ?? "/";
  if (sablon.includes(":id")) return sablon.replace(":id", encodeURIComponent(r.id ?? ""));
  if (r.id && KUYRUKLU.has(r.page)) return (sablon === "/" ? "" : sablon) + "/" + encodeURIComponent(r.id);
  return sablon;
}

/* Yol → rota: önce tam kalıplar (uzun olan önce), sonra kuyruklu sayfalar */
const KALIPLAR = Object.entries(YOL)
  .map(([page, yol]) => {
    const parca = yol.split("/").filter(Boolean);
    return { page, parca, kimlikli: yol.includes(":id") };
  })
  .sort((a, b) => b.parca.length - a.parca.length || Number(a.kimlikli) - Number(b.kimlikli));

export function rotaBul(yol: string): Rota {
  const p = yol.split("?")[0].split("/").filter(Boolean).map((x) => {
    try { return decodeURIComponent(x); } catch { return x; }
  });
  if (!p.length) return { page: "dashboard", id: null };
  /* Diller prototipteki gibi Ayarlar › Dil sekmesinde; eski /dil adresi oraya gider */
  if (p.length === 1 && p[0] === "dil") return { page: "settings", id: "tab:region" };
  if (p[0] === "engellemeler" && p.length <= 2) return { page: "blocks", id: p[1] ?? null };
  for (const k of KALIPLAR) {
    if (k.parca.length !== p.length) continue;
    let id: string | null = null;
    let uydu = true;
    for (let i = 0; i < p.length; i++) {
      if (k.parca[i] === ":id") id = p[i];
      else if (k.parca[i] !== p[i]) { uydu = false; break; }
    }
    if (uydu) return { page: k.page, id };
  }
  /* kuyruklu: /kategoriler/<id>, /ayarlar/<sekme> … */
  if (p.length === 2) {
    for (const [page, sablon] of Object.entries(YOL)) {
      if (KUYRUKLU.has(page) && sablon === "/" + p[0]) return { page, id: p[1] };
    }
  }
  return { page: "dashboard", id: null };
}
