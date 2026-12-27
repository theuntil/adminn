import { cdnKok } from "../../altyapi/anahtarlar.js";
import { siteKok } from "../../altyapi/adresler.js";

/**
 * Şablonların ortam değerleri (yama 281: şablonlar kuzeybati-mail'den
 * haber-bot'a taşındı).
 *
 * 30m: ikisi de panelden — CDN kökü Servisler › Altyapı › Depolama'nın
 * genel adresi, site adresi Ayarlar › Alan adları. Panelde yoksa eski
 * CDN_BASE / SITE_URL ortam değişkenleri (geçiş).
 */
export const env = {
  /** Görsellerin CDN kökü */
  get cdnBase(): string {
    return cdnKok().replace(/\/+$/, "");
  },
  /** Site adresi */
  get siteUrl(): string {
    return siteKok();
  },
};
