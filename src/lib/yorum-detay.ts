/* ══════════════════════════════════════════════════════════════
   YORUM SAYFASI (30k · YAMA 298) — tipler ve geçmiş metinleri

   `admin_yorum(uuid)` yanıtının biçimi ve geçmiş satırlarının Türkçe
   karşılığı. Saf işlevler; sınavı `test-yorum-detay.ts`.
   ══════════════════════════════════════════════════════════════ */

export interface YorumOlayi {
  olay: "yazildi" | "durum" | "silindi" | "geri_alindi" | "sabitlendi" | "sabit_kalkti" | "not" | string;
  eski: string | null;
  yeni: string | null;
  aciklama: string | null;
  zaman: string;
  kisi: string | null;
  kisi_rol: string | null;
}

export interface YorumAyrinti {
  yorum: {
    id: string; body: string; status: string; created_at: string; updated_at: string | null;
    deleted_at: string | null; report_count: number; reject_note: string | null; reviewed_at: string | null;
    guest_name: string | null; parent_id: string | null; sabit: boolean; begeni: number; reviewer: string | null;
  };
  okur: null | {
    id: string; display_name: string | null; username: string | null; avatar_key: string | null; role: string;
    is_active: boolean; created_at: string; yorum_toplam: number; yorum_onayli: number; yorum_red: number;
    yasak_bitis: string | null; yasak_sebep: string | null; guven: string | null;
  };
  haber: null | { id: string; title: string; slug: string; status: string; yorum_acik: boolean | null };
  ust: null | { id: string; body: string; yazan: string };
  yanitlar: { id: string; body: string; status: string; created_at: string; yazan: string; rol: string | null }[];
  sikayetler: { id: string; sebep: string; aciklama: string | null; durum: string; created_at: string; bildiren: string | null }[];
  not: null | { metin: string; yazan: string | null; guncellendi: string };
  gecmis: YorumOlayi[];
}

export const YORUM_DURUM: Record<string, { ad: string; ton: "green" | "orange" | "danger" | "muted" }> = {
  approved: { ad: "Onaylı", ton: "green" },
  pending: { ad: "Onay bekliyor", ton: "orange" },
  rejected: { ad: "Reddedildi", ton: "danger" },
  spam: { ad: "Spam", ton: "danger" },
  deleted: { ad: "Silinmiş", ton: "muted" },
};

const DURUM_AD: Record<string, string> = {
  approved: "onaylandı", pending: "incelemeye alındı", rejected: "reddedildi", spam: "spam olarak işaretlendi", deleted: "silindi",
};

/** Geçmiş satırının cümlesi */
export function olayMetni(o: Pick<YorumOlayi, "olay" | "eski" | "yeni" | "aciklama">): string {
  switch (o.olay) {
    case "yazildi":
      return o.yeni === "approved" ? "Yorum yazıldı ve yayımlandı"
        : o.yeni === "pending" ? "Yorum yazıldı, incelemeye düştü"
        : `Yorum yazıldı (${DURUM_AD[o.yeni ?? ""] ?? o.yeni ?? "?"})`;
    case "durum": {
      const ne = DURUM_AD[o.yeni ?? ""] ?? o.yeni ?? "?";
      const cumle = `Yorum ${ne}`;
      return o.aciklama ? `${cumle} — ${o.aciklama}` : cumle;
    }
    case "silindi": return "Yorum silindi";
    case "geri_alindi": return "Silinen yorum geri alındı";
    case "sabitlendi": return "Haberin en üstüne sabitlendi";
    case "sabit_kalkti": return o.aciklama ? `Sabit kaldırıldı (${o.aciklama})` : "Sabit kaldırıldı";
    case "not": return o.aciklama === "not silindi" ? "İç not silindi" : "İç not yazıldı";
    default: return o.olay;
  }
}
