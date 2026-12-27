import { NextResponse, type NextRequest } from "next/server";
import { createAuthedClient } from "@/lib/supabase/server";
import { r2Sil } from "@/lib/r2";
import { jsonGovde } from "@/lib/govde";
import { ayniKoken } from "@/lib/posta-servisi";

export const dynamic = "force-dynamic";

/**
 * KULLANICIYI TAMAMEN SİL
 *
 * ┌─ İKİ AŞAMALI, SIRASI ÖNEMLİ ⚠️ ───────────────────────────┐
 * │ 1. `admin_hesap_sil` — haberler için karar, posta kutusu,  │
 * │    yorum, beğeni, kitaplık, profil (tek işlemde)            │
 * │ 2. Mail servisi `/api/auth/delete-user` — auth kaydı       │
 * │                                                              │
 * │ İkinci adım neden burada değil: `auth.users` silmek         │
 * │ `service_role` anahtarı gerektiriyor ve o anahtar YALNIZCA │
 * │ mail servisinde. Panele koymak, tarayıcıya sızma riski     │
 * │ olan bir anahtarı bir sunucuya daha yaymak olurdu.          │
 * │                                                              │
 * │ ⚠ SIRA TERS OLAMAZ. Auth önce silinirse ve içerik silme    │
 * │ hata verirse, giriş yapamayan ama profili duran bir hesap  │
 * │ kalırdı.                                                     │
 * │                                                              │
 * │ ⚠ İKİNCİ ADIM BAŞARISIZ OLURSA UYARILIYOR.                 │
 * │ Sessizce başarı dönmek, tam da şu an yaşanan soruna yol    │
 * │ açıyordu: yönetici sildiğini sanıyor, hesap duruyor.       │
 * └──────────────────────────────────────────────────────────────┘
 *
 * ┌─ 55 · HABERLER İÇİN KARAR, HABER MEDYASINA DOKUNULMAZ ⚠️ ─────┐
 * │ Haberi olan hesap silinemiyordu (yama 310). Panel artık        │
 * │ soruyor: "kurum" (haberler kendi haber merkezinin imzasıyla    │
 * │ kalır) ya da "sil" (normal silme: yayından kalkar, medyası    │
 * │ silme kuyruğuna girer). Karar verilmezse sunucu reddeder.      │
 * │                                                                  │
 * │ Eskiden silinecek dosyalar `admin_kullanici_dosyalari` ile      │
 * │ alınıyor, kişinin HABERLERİNİN medyası da buradan doğrudan      │
 * │ siliniyordu. Haberler kurumda kalınca görselleri kırılırdı.     │
 * │ Liste artık `admin_hesap_sil`'den: yalnız kişisel dosyalar      │
 * │ (profil fotoğrafı, kapak, başka yerde kullanılmayan kitaplık    │
 * │ dosyaları). Silinen haberin medyası kuyruktan (bot denetleyerek)│
 * └──────────────────────────────────────────────────────────────────┘
 */
export async function POST(req: NextRequest) {
  /* 56: geri alınamaz uç — başka siteden gelen istek (Origin/Referer panel değil) reddedilir; öteki durum değiştiren uçlarla aynı */
  if (!ayniKoken(req)) {
    return NextResponse.json({ error: "forbidden_origin" }, { status: 403 });
  }
  const sb = await createAuthedClient();

  const { data: { user } } = await sb.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await jsonGovde(req).catch(() => ({}))) as { user_id?: string; haberler?: unknown; posta?: unknown };
  const hedef = String(body.user_id ?? "").trim();
  const haberler = body.haberler === "kurum" || body.haberler === "sil" ? body.haberler : null;
  /* 61: posta kutusu kararı (sil: kutu ve içindeki her şey; tut: kutu kalır, kimseye bağlı olmaz). Karar sunucuda zorunlu. */
  const postaKarari = body.posta === "sil" || body.posta === "tut" ? body.posta : null;

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(hedef)) {
    return NextResponse.json({ error: "invalid_user_id" }, { status: 400 });
  }

  /*
   * 1. AŞAMA — haberler (karar), posta kutusu, içerik ve profil; tek işlem.
   * Yetki kontrolü RPC'nin içinde (`kb_yetki('kullanici.yonet')`, sahip ve son sahip koruması; haberleri silmek
   * için ayrıca haber yayınlama izni); burada tekrarlamak iki ayrı doğruluk kaynağı yaratırdı.
   */
  const { data: sonuc, error } = await sb.rpc("admin_hesap_sil", {
    p_user_id: hedef, p_haberler: haberler, p_posta: postaKarari,
  });

  if (error) {
    return NextResponse.json(
      { error: "content_delete_failed", detail: error.message },
      { status: error.code === "42501" ? 403 : 400 },
    );
  }

  const r = (sonuc && typeof sonuc === "object" ? sonuc : {}) as {
    ozet?: unknown; dosyalar?: unknown; posta?: unknown; posta_korunan?: unknown; posta_tutulan?: unknown;
  };
  const ozet = r.ozet ?? null;
  const posta = Array.isArray(r.posta) ? r.posta : [];
  const postaKorunan = Array.isArray(r.posta_korunan) ? r.posta_korunan : [];
  const postaTutulan = Array.isArray(r.posta_tutulan) ? r.posta_tutulan : [];
  const dosyaListesi = (Array.isArray(r.dosyalar) ? r.dosyalar : []).filter((x): x is string => typeof x === "string");

  /*
   * 2. AŞAMA — DOSYALAR R2'DEN DOĞRUDAN SİLİNİYOR.
   *
   * ⚠ KUYRUĞA BIRAKILMIYOR.
   * `storage_deletions` kuyruğu bot'un temizleyicisini
   * bekliyordu; bot durmuşsa ya da tur aralığı uzunsa profil
   * fotoğrafı saatlerce erişilebilir kalıyordu. Kişisel veride
   * bu gecikme kabul edilemez.
   *
   * Kuyruk yine de dolduruluyor (tetikleyiciler yazıyor) —
   * buradaki doğrudan silme başarısız olursa bot yedek olarak
   * yakalıyor.
   */
  let silinen = 0;
  const basarisiz: string[] = [];

  await Promise.all(
    dosyaListesi.map(async (anahtar) => {
      try {
        await r2Sil(anahtar);
        silinen += 1;
      } catch {
        /*
         * Tek bir dosyanın silinememesi tüm işlemi durdurmuyor:
         * kullanıcı zaten silindi, dosya kuyrukta duruyor.
         */
        basarisiz.push(anahtar);
      }
    }),
  );

  /* 3. AŞAMA — auth kaydı */
  const url = process.env.MAIL_API_URL?.replace(/\/+$/, "");
  const key = process.env.KIMLIK_IC_SIRRI || process.env.MAIL_API_KEY;

  /*
   * ⚠ EKSİK AYAR AÇIKÇA SÖYLENİYOR.
   * Bu durumda içerik siliniyor ama giriş kaydı duruyor;
   * yönetici aynı e-postayla yeniden kayıt olamıyor ve
   * sebebini bilemiyordu.
   */
  if (!url || !key) {
    /*
     * Mail servisi tanımlı değilse içerik silindi ama auth
     * kaydı duruyor. Bunu gizlemek yönetici için en kötü
     * sonuç: sildiğini sanıp aynı e-postayla kayıt olamaz.
     */
    return NextResponse.json({
      ozet, posta, posta_korunan: postaKorunan, posta_tutulan: postaTutulan, dosya_silindi: silinen, dosya_kalan: basarisiz.length,
      auth_silindi: false,
      uyari: "giriş kaydı silinemedi: kimlik servisine ulaşılamadı "
           + "(panel yönetim konteynerinin dışında çalışıyor olabilir). "
           + "Giriş kaydı silinmeden aynı e-postayla yeniden kayıt olunamaz; "
           + "işlemi yönetim konteynerindeki panelden yinele.",
    });
  }

  try {
    const kontrol = new AbortController();
    const zaman = setTimeout(() => kontrol.abort(), 15_000);

    const yanit = await fetch(`${url}/api/auth/delete-user`, {
      method: "POST",
      signal: kontrol.signal,
      headers: { "Content-Type": "application/json", "x-api-key": key },
      body: JSON.stringify({ user_id: hedef }),
    });
    clearTimeout(zaman);

    if (!yanit.ok) {
      const j = (await yanit.json().catch(() => ({}))) as { error?: string };
      /*
       * ┌─ YETİM KAYIT GERİ BİLDİRİLİYOR ⚠️ ─────────────────────────┐
       * │ Auth silinemediğinde içerik zaten silinmiş oluyor.        │
       * │ Yönetici bunu görmeden devam ederse aynı e-postayla       │
       * │ yeniden kayıt olunamıyor ve sebebi anlaşılmıyor.          │
       * │                                                              │
       * │ `temizlenebilir` alanı panele "sonradan toparlanabilir"   │
       * │ bilgisini veriyor.                                           │
       * └──────────────────────────────────────────────────────────────┘
       */
      return NextResponse.json({
        temizlenebilir: true,
        ozet, posta, posta_korunan: postaKorunan, posta_tutulan: postaTutulan,
        auth_silindi: false,
        uyari: `Giriş kaydı silinemedi (${j.error ?? yanit.status}). `
             + "Kullanıcı içeriği silindi ama aynı e-postayla yeniden "
             + "kayıt olunamaz.",
      });
    }

    return NextResponse.json({
      ozet, posta, posta_korunan: postaKorunan, posta_tutulan: postaTutulan, auth_silindi: true,
      dosya_silindi: silinen, dosya_kalan: basarisiz.length,
    });
  } catch {
    return NextResponse.json({
      ozet, posta, posta_korunan: postaKorunan, posta_tutulan: postaTutulan, dosya_silindi: silinen, dosya_kalan: basarisiz.length,
      auth_silindi: false,
      uyari: "Mail servisine ulaşılamadı — giriş kaydı silinemedi.",
    });
  }
}
