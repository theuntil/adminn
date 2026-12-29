// @ts-nocheck
/* eslint-disable */
/* Kaynak: Haber Admin.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import HaberAdminSablon from "../sablon/HaberAdmin";
/* GERÇEK (30l): oturum, adres ↔ rota, canlı veri katmanı */
import { supabaseBrowser } from "@/lib/supabase/client";
import { rotaBul, yolYap } from "../rota";
import { servisYeri } from "@/lib/servis-tanim";
import { rpc, hataMetni, renkSec, izin } from "../veri/canli";
/* yama 315: menü ve sayfa izinlerden (lib/yetki.ts; sunucu yine kb_yetki ile denetler) */
import { sayfaIzinli, ilkSayfa, menuSuz } from "@/lib/yetki";
import { bulunmaEki } from "@/lib/pano";
import { rotaDegisti } from "@/components/admin/ortak/acilir";
import { r2Yukle, r2Vazgec } from "@/lib/upload";
import { yuklemeDurumu, yuklemelerBitsin } from "@/lib/yukleme-durumu";
import { kirpmaHatasi } from "@/components/admin/ortak/GorselKirpma";
import { oturumOku, benMe } from "../veri/oturum";
import SurumUyarisi from "@/components/admin/SurumUyarisi";
import { YUKLEYICILER, KOLEKSIYONLAR, SAYFA, birlestirDizi } from "../veri/kayit";
import { bosAyarlar } from "../veri/alan/ortak";
import { haberSil, haberKaldir, haberYayinla } from "../veri/alan/haberEylem";
import { qrOlustur, aboneEkle, engelEkle } from "../veri/alan/sistem";
import { siteKok } from "../veri/canli";
import { apiGozcusunuKur, hataninKaydi, sonHataKaydi } from "@/lib/hata-gunlugu";
import "../veri/alan";
/* Tur 61: kişinin panel rengi ve teması (hesaba kayıtlı; renk değerleri lib/panel-renk.ts) */
import { ilkTema, temaUygula, temaKaydet, gorunumuYukle, gorunumuTazele, oturumKapandi, sekmeleriEsitle, aktifTema } from "@/lib/panel-gorunum";
import { GORSEL_KABUL, GORSEL_SINIRI, gorselDosyaHatasi } from "@/lib/gorsel-dosya";
/* 68: her yükleme alanında sürükle-bırak */
import { dosyaBirakKur } from "@/lib/dosya-birak";

export default class HaberAdmin extends DCLogic {
  dots(labels,cur,fin,txt){ const n=labels.length, c=Math.max(1,Math.min(cur||1,n)), i0=c-1, m=Math.min(n,4); this.flowTop(); const st=n>m?Math.min(Math.max(i0-1,0),n-m):0, pos=fin?m-1:i0-st, pc=fin||m<2?100:pos===0?5:Math.round(pos/(m-1)*100); return {total:n,now:fin?n:c,key:(fin?'f':'s'+c)+(txt?':'+txt:''),text:txt||(fin?'Tamamlandı':'Adım '+c+' / '+n+': '+labels[c-1]),w:Math.max(1,m-1)*132+'px',pw:pc+'%',rl:pc>=100?'100%':'calc('+pc+'% + 6px)',sw:(m>1?(n-1)/(m-1)*100:100)+'%',tx:'translateX(-'+(n>1?st/(n-1)*100:0)+'%)',dots:labels.map((l,i)=>{ const on=!fin&&i===i0, inw=i>=st&&i<st+m; return {label:l,i,on:on?'1':'0',op:inw?1:0,pe:inw?'auto':'none',lc:on?'#0E0F0C':'#454745',lw:on?700:400,ac:on?'step':undefined,aria:'Adım '+(i+1)+': '+l}; })}; }
  flowTop(){ if(typeof window==='undefined'||typeof MutationObserver==='undefined'||window.__flowTop) return; window.__flowTop=1; try{ new MutationObserver(ms=>ms.forEach(m=>{ const el=m.target; if(el&&el.scrollTop) el.scrollTop=0; })).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-step']}); }catch(e){} }
  I = {
    home:'M3 11.9896V14.5C3 17.7998 3 19.4497 4.02513 20.4749C5.05025 21.5 6.70017 21.5 10 21.5H14C17.2998 21.5 18.9497 21.5 19.9749 20.4749C21 19.4497 21 17.7998 21 14.5V11.9896C21 10.3083 21 9.46773 20.6441 8.74005C20.2882 8.01237 19.6247 7.49628 18.2976 6.46411L16.2976 4.90855C14.2331 3.30285 13.2009 2.5 12 2.5C10.7991 2.5 9.76689 3.30285 7.70242 4.90855L5.70241 6.46411C4.37533 7.49628 3.71179 8.01237 3.3559 8.74005C3 9.46773 3 10.3083 3 11.9896Z', chart:'M12 21C7.75736 21 5.63604 21 4.31802 19.682C3 18.364 3 16.2426 3 12C3 7.75736 3 5.63604 4.31802 4.31802C5.63604 3 7.75736 3 12 3C16.2426 3 18.364 3 19.682 4.31802C21 5.63604 21 7.75736 21 12C21 16.2426 21 18.364 19.682 19.682C18.364 21 16.2426 21 12 21Z M8 17V10M12 17L12 7M16 17V13',
    inbox:'M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z M21.5 13.5H16.5743C15.7322 13.5 15.0706 14.2036 14.6995 14.9472C14.2963 15.7551 13.4889 16.5 12 16.5C10.5111 16.5 9.70373 15.7551 9.30054 14.9472C8.92942 14.2036 8.26777 13.5 7.42566 13.5H2.5', news:'M10.5 8H18.5M10.5 12H13M18.5 12H16M10.5 16H13M18.5 16H16 M7 7.5H6C4.11438 7.5 3.17157 7.5 2.58579 8.08579C2 8.67157 2 9.61438 2 11.5V18C2 19.3807 3.11929 20.5 4.5 20.5C5.88071 20.5 7 19.3807 7 18V7.5Z M16 3.5H11C10.07 3.5 9.60504 3.5 9.22354 3.60222C8.18827 3.87962 7.37962 4.68827 7.10222 5.72354C7 6.10504 7 6.57003 7 7.5V18C7 19.3807 5.88071 20.5 4.5 20.5H16C18.8284 20.5 20.2426 20.5 21.1213 19.6213C22 18.7426 22 17.3284 22 14.5V9.5C22 6.67157 22 5.25736 21.1213 4.37868C20.2426 3.5 18.8284 3.5 16 3.5Z',
    star:'M12.7972 2.90494C13.2554 3.57043 13.9479 4.70769 14.6514 6.04507C15.1942 7.07701 15.4657 7.59298 15.8551 7.86959C16.2444 8.14621 16.812 8.2313 17.9472 8.40149C19.5204 8.63736 20.6806 8.89214 21.3467 9.05516C21.735 9.15017 21.9976 9.50036 21.9976 9.9001C21.9976 10.1262 21.9127 10.344 21.7606 10.5113C21.0637 11.2777 20.3487 12.0836 19.4701 12.961C18.605 13.8249 18.1724 14.2569 18.0253 14.7261C17.8781 15.1954 17.9834 15.7792 18.1939 16.9469C18.3735 17.9433 18.5569 19.1306 18.6921 20.4219C18.7528 21.0024 18.2921 21.5 17.7085 21.5C17.6522 21.5 17.5967 21.4962 17.542 21.4824C17.0502 21.3578 15.919 20.7845 14.1246 19.7243C13.0722 19.1025 12.5461 18.7917 11.9993 18.7917C11.4526 18.7917 10.9265 19.1026 9.87427 19.7244C8.08025 20.7845 6.94977 21.3578 6.45797 21.4824C6.40334 21.4962 6.34784 21.5 6.29148 21.5C5.70788 21.5 5.24716 21.0024 5.30793 20.4219C5.44314 19.1306 5.6265 17.9433 5.80612 16.9469C6.01661 15.7792 6.12186 15.1954 5.97471 14.7261C5.82756 14.2569 5.395 13.8249 4.52987 12.961C3.65132 12.0836 2.93633 11.2777 2.23944 10.5113C2.08729 10.344 2.00244 10.1262 2.00244 9.9001C2.00244 9.50036 2.265 9.15017 2.65328 9.05516C3.31945 8.89214 4.4796 8.63736 6.05284 8.40149C7.18801 8.2313 7.75559 8.14621 8.14498 7.86958C8.53437 7.59295 8.80577 7.07698 9.34859 6.04505C10.0521 4.70768 10.7445 3.57044 11.2026 2.90495C11.3825 2.64364 11.6827 2.5 11.9999 2.5C12.3171 2.5 12.6173 2.64364 12.7972 2.90494Z', tag:'M8 2H9.01472C10.241 2 10.8541 2 11.4054 2.22836C11.9567 2.45672 12.3903 2.89027 13.2574 3.75736L21.1262 11.6263C21.6841 12.1867 21.9982 12.9449 22 13.7357L22 13.75L22 13.7643C21.9982 14.5551 21.6841 15.3133 21.1262 15.8737L15.8737 21.1262C15.3133 21.6841 14.5551 21.9982 13.7643 22L13.75 22L13.7357 22C12.9449 21.9982 12.1867 21.6841 11.6263 21.1262L3.75736 13.2574C2.89027 12.3903 2.45672 11.9567 2.22836 11.4054C2 10.8541 2 10.241 2 9.01472V8C2 5.17157 2 3.75736 2.87868 2.87868C3.75736 2 5.17157 2 8 2Z M7.5 7.25V7.5M8 7.5C8 7.77614 7.77614 8 7.5 8C7.22386 8 7 7.77614 7 7.5C7 7.22386 7.22386 7 7.5 7C7.77614 7 8 7.22386 8 7.5Z',
    rss:'M19.5 19.5C19.5 11.2157 12.7843 4.5 4.5 4.5 M12.5 19.5C12.5 15.0817 8.91828 11.5 4.5 11.5 M5.25 19H5M5.5 19C5.5 19.2761 5.27614 19.5 5 19.5C4.72386 19.5 4.5 19.2761 4.5 19C4.5 18.7239 4.72386 18.5 5 18.5C5.27614 18.5 5.5 18.7239 5.5 19Z', comment:'M8 13.0012H16M8 8.00122H12 M12 18.0012H15C18.2998 18.0012 19.9497 18.0012 20.9749 16.9761C22 15.951 22 14.3011 22 11.0012V9.50122C22 6.20139 22 4.55147 20.9749 3.52635C19.9497 2.50122 18.2998 2.50122 15 2.50122H9C5.70017 2.50122 4.05025 2.50122 3.02513 3.52635C2 4.55147 2 6.20139 2 9.50122V14.0012C2 14.4656 2 14.6978 2.02201 14.8931C2.20484 16.5158 3.48545 17.7964 5.10812 17.9792C5.30344 18.0012 5.53563 18.0012 6 18.0012V20.0819C6 20.9044 6 21.3157 6.26407 21.457C6.52814 21.5983 6.87033 21.3702 7.5547 20.914L12 18.0012Z', flag:'M4 7L4 21 M11.7576 3.90865C8.45236 2.22497 5.85125 3.21144 4.55426 4.2192C4.32048 4.40085 4.20358 4.49167 4.10179 4.69967C4 4.90767 4 5.10138 4 5.4888V14.7319C4.9697 13.6342 7.87879 11.9328 11.7576 13.9086C15.224 15.6744 18.1741 14.9424 19.5697 14.1795C19.7633 14.0737 19.8601 14.0207 19.9301 13.9028C20 13.7849 20 13.6569 20 13.4009V5.87389C20 5.04538 20 4.63113 19.8027 4.48106C19.6053 4.33099 19.1436 4.459 18.2202 4.71504C16.64 5.15319 14.3423 5.22532 11.7576 3.90865Z',
    image:'M6 7.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z M5 21C9.37246 15.775 14.2741 8.88406 21.4975 13.5424', user:'M20 21.0001C19.713 17.269 16.7289 14.3151 12.995 14.0662L12 13.9999C11.6446 14.0096 11.3134 14.0225 11.0008 14.0378C7.3 14.2192 4.28417 17.3057 4 21.0001 M8 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z',
    pen:'M5.07579 17C4.08939 4.54502 12.9123 1.0121 19.9734 2.22417C20.2585 6.35185 18.2389 7.89748 14.3926 8.61125C15.1353 9.38731 16.4477 10.3639 16.3061 11.5847C16.2054 12.4534 15.6154 12.8797 14.4355 13.7322C11.8497 15.6004 8.85421 16.7785 5.07579 17Z M4 22C4 15.5 7.84848 12.1818 10.5 10', phone:'M13.5 2H10.5C8.14298 2 6.96447 2 6.23223 2.73223C5.5 3.46447 5.5 4.64298 5.5 7V17C5.5 19.357 5.5 20.5355 6.23223 21.2678C6.96447 22 8.14298 22 10.5 22H13.5C15.857 22 17.0355 22 17.7678 21.2678C18.5 20.5355 18.5 19.357 18.5 17V7C18.5 4.64298 18.5 3.46447 17.7678 2.73223C17.0355 2 15.857 2 13.5 2Z M12.125 19H12M12.25 19C12.25 19.1381 12.1381 19.25 12 19.25C11.8619 19.25 11.75 19.1381 11.75 19C11.75 18.8619 11.8619 18.75 12 18.75C12.1381 18.75 12.25 18.8619 12.25 19Z', shield:'M18.7088 3.49534C16.8165 2.55382 14.5009 2 12 2C9.4991 2 7.1835 2.55382 5.29116 3.49534C4.36318 3.95706 3.89919 4.18792 3.4496 4.91378C3 5.63965 3 6.34248 3 7.74814V11.2371C3 16.9205 7.54236 20.0804 10.173 21.4338C10.9067 21.8113 11.2735 22 12 22C12.7265 22 13.0933 21.8113 13.8269 21.4338C16.4576 20.0804 21 16.9205 21 11.2371L21 7.74814C21 6.34249 21 5.63966 20.5504 4.91378C20.1008 4.18791 19.6368 3.95706 18.7088 3.49534Z',
    qr:'M3 6C3 4.58579 3 3.87868 3.43934 3.43934C3.87868 3 4.58579 3 6 3C7.41421 3 8.12132 3 8.56066 3.43934C9 3.87868 9 4.58579 9 6C9 7.41421 9 8.12132 8.56066 8.56066C8.12132 9 7.41421 9 6 9C4.58579 9 3.87868 9 3.43934 8.56066C3 8.12132 3 7.41421 3 6Z M3 18C3 16.5858 3 15.8787 3.43934 15.4393C3.87868 15 4.58579 15 6 15C7.41421 15 8.12132 15 8.56066 15.4393C9 15.8787 9 16.5858 9 18C9 19.4142 9 20.1213 8.56066 20.5607C8.12132 21 7.41421 21 6 21C4.58579 21 3.87868 21 3.43934 20.5607C3 20.1213 3 19.4142 3 18Z M3 12L9 12 M12 3V8 M15 6C15 4.58579 15 3.87868 15.4393 3.43934C15.8787 3 16.5858 3 18 3C19.4142 3 20.1213 3 20.5607 3.43934C21 3.87868 21 4.58579 21 6C21 7.41421 21 8.12132 20.5607 8.56066C20.1213 9 19.4142 9 18 9C16.5858 9 15.8787 9 15.4393 8.56066C15 8.12132 15 7.41421 15 6Z M21 12H15C13.5858 12 12.8787 12 12.4393 12.4393C12 12.8787 12 13.5858 12 15M12 17.7692V20.5385M15 15V16.5C15 17.9464 15.7837 18 17 18C17.5523 18 18 18.4477 18 19M16 21H15M18 15C19.4142 15 20.1213 15 20.5607 15.44C21 15.8799 21 16.5881 21 18.0043C21 19.4206 21 20.1287 20.5607 20.5687C20.24 20.8898 19.7767 20.9766 19 21', ads:'M9 6V14H6C5.07003 14 4.60504 14 4.22354 13.8978C3.18827 13.6204 2.37962 12.8117 2.10222 11.7765C2 11.395 2 10.93 2 10C2 9.07003 2 8.60504 2.10222 8.22354C2.37962 7.18827 3.18827 6.37962 4.22354 6.10222C4.60504 6 5.07003 6 6 6H9Z M9 14L9.96466 18.8233C9.98816 18.9408 10 19.0604 10 19.1802V19.3411C10 20.2573 9.25728 21 8.34109 21C7.55885 21 6.8829 20.4536 6.719 19.6887L5.5 14 M9 6H10C11.2982 6 12.5614 5.57893 13.6 4.8L15.747 3.18974C15.9112 3.06658 16.111 3 16.3162 3C16.7246 3 17.0909 3.25961 17.2088 3.65054C17.5537 4.79327 18 6.72718 18 10C18 13.2728 17.5537 15.2067 17.2088 16.3495C17.0909 16.7404 16.7246 17 16.3162 17C16.111 17 15.9112 16.9334 15.747 16.8103L13.6 15.2C12.5614 14.4211 11.2982 14 10 14H9V6Z M21 9.99996H22M20.5 6.00109L21.5 5.40637M20.5 14L21.5 14.6481',
    bell:'M15.5 18C15.5 19.933 13.933 21.5 12 21.5C10.067 21.5 8.5 19.933 8.5 18 M19.2311 18H4.76887C3.79195 18 3 17.208 3 16.2311C3 15.762 3.18636 15.3121 3.51809 14.9803L4.12132 14.3771C4.68393 13.8145 5 13.0514 5 12.2558V9.5C5 5.63401 8.13401 2.5 12 2.5C15.866 2.5 19 5.634 19 9.5V12.2558C19 13.0514 19.3161 13.8145 19.8787 14.3771L20.4819 14.9803C20.8136 15.3121 21 15.762 21 16.2311C21 17.208 20.208 18 19.2311 18Z', card:'M10 4H14C17.7712 4 19.6569 4 20.8284 5.17157C22 6.34315 22 8.22876 22 12C22 15.7712 22 17.6569 20.8284 18.8284C19.6569 20 17.7712 20 14 20H10C6.22876 20 4.34315 20 3.17157 18.8284C2 17.6569 2 15.7712 2 12C2 8.22876 2 6.34315 3.17157 5.17157C4.34315 4 6.22876 4 10 4Z M2.5 9H21.5 M14 15L18 15',
    mail:'M2 6L8.91302 9.91697C11.4616 11.361 12.5384 11.361 15.087 9.91697L22 6 M2.01577 13.4756C2.08114 16.5412 2.11383 18.0739 3.24496 19.2094C4.37608 20.3448 5.95033 20.3843 9.09883 20.4634C11.0393 20.5122 12.9607 20.5122 14.9012 20.4634C18.0497 20.3843 19.6239 20.3448 20.7551 19.2094C21.8862 18.0739 21.9189 16.5412 21.9842 13.4756C22.0053 12.4899 22.0053 11.5101 21.9842 10.5244C21.9189 7.45886 21.8862 5.92609 20.7551 4.79066C19.6239 3.65523 18.0497 3.61568 14.9012 3.53657C12.9607 3.48781 11.0393 3.48781 9.09882 3.53656C5.95033 3.61566 4.37608 3.65521 3.24495 4.79065C2.11382 5.92608 2.08114 7.45885 2.01576 10.5244C1.99474 11.5101 1.99475 12.4899 2.01577 13.4756Z', ban:'M2.25 12C2.25 17.5228 6.72715 22 12.25 22C17.7728 22 22.25 17.5228 22.25 12C22.25 6.47715 17.7728 2 12.25 2C6.72715 2 2.25 6.47715 2.25 12Z M5.25 5L19.25 19',
    sliders:'M15.5 12C15.5 13.933 13.933 15.5 12 15.5C10.067 15.5 8.5 13.933 8.5 12C8.5 10.067 10.067 8.5 12 8.5C13.933 8.5 15.5 10.067 15.5 12Z M21.011 14.0965C21.5329 13.9558 21.7939 13.8854 21.8969 13.7508C22 13.6163 22 13.3998 22 12.9669V11.0332C22 10.6003 22 10.3838 21.8969 10.2493C21.7938 10.1147 21.5329 10.0443 21.011 9.90358C19.0606 9.37759 17.8399 7.33851 18.3433 5.40087C18.4817 4.86799 18.5509 4.60156 18.4848 4.44529C18.4187 4.28902 18.2291 4.18134 17.8497 3.96596L16.125 2.98673C15.7528 2.77539 15.5667 2.66972 15.3997 2.69222C15.2326 2.71472 15.0442 2.90273 14.6672 3.27873C13.208 4.73448 10.7936 4.73442 9.33434 3.27864C8.95743 2.90263 8.76898 2.71463 8.60193 2.69212C8.43489 2.66962 8.24877 2.77529 7.87653 2.98663L6.15184 3.96587C5.77253 4.18123 5.58287 4.28891 5.51678 4.44515C5.45068 4.6014 5.51987 4.86787 5.65825 5.4008C6.16137 7.3385 4.93972 9.37763 2.98902 9.9036C2.46712 10.0443 2.20617 10.1147 2.10308 10.2492C2 10.3838 2 10.6003 2 11.0332V12.9669C2 13.3998 2 13.6163 2.10308 13.7508C2.20615 13.8854 2.46711 13.9558 2.98902 14.0965C4.9394 14.6225 6.16008 16.6616 5.65672 18.5992C5.51829 19.1321 5.44907 19.3985 5.51516 19.5548C5.58126 19.7111 5.77092 19.8188 6.15025 20.0341L7.87495 21.0134C8.24721 21.2247 8.43334 21.3304 8.6004 21.3079C8.76746 21.2854 8.95588 21.0973 9.33271 20.7213C10.7927 19.2644 13.2088 19.2643 14.6689 20.7212C15.0457 21.0973 15.2341 21.2853 15.4012 21.3078C15.5682 21.3303 15.7544 21.2246 16.1266 21.0133L17.8513 20.034C18.2307 19.8187 18.4204 19.711 18.4864 19.5547C18.5525 19.3984 18.4833 19.132 18.3448 18.5991C17.8412 16.6616 19.0609 14.6226 21.011 14.0965Z', phone:'M13.5 2H10.5C8.14298 2 6.96447 2 6.23223 2.73223C5.5 3.46447 5.5 4.64298 5.5 7V17C5.5 19.357 5.5 20.5355 6.23223 21.2678C6.96447 22 8.14298 22 10.5 22H13.5C15.857 22 17.0355 22 17.7678 21.2678C18.5 20.5355 18.5 19.357 18.5 17V7C18.5 4.64298 18.5 3.46447 17.7678 2.73223C17.0355 2 15.857 2 13.5 2Z M12.125 19H12M12.25 19C12.25 19.1381 12.1381 19.25 12 19.25C11.8619 19.25 11.75 19.1381 11.75 19C11.75 18.8619 11.8619 18.75 12 18.75C12.1381 18.75 12.25 18.8619 12.25 19Z',
    tv:'M2 14C2 10.2288 2 8.34315 3.17157 7.17157C4.34315 6 6.22876 6 10 6H14C17.7712 6 19.6569 6 20.8284 7.17157C22 8.34315 22 10.2288 22 14C22 17.7712 22 19.6569 20.8284 20.8284C19.6569 22 17.7712 22 14 22H10C6.22876 22 4.34315 22 3.17157 20.8284C2 19.6569 2 17.7712 2 14Z M9 3L12 6L16 2', bot:'M13 7H11C8.19108 7 6.78661 7 5.77772 7.67412C5.34096 7.96596 4.96596 8.34096 4.67412 8.77772C4 9.78661 4 11.1911 4 14C4 16.8089 4 18.2134 4.67412 19.2223C4.96596 19.659 5.34096 20.034 5.77772 20.3259C6.78661 21 8.19108 21 11 21H13C15.8089 21 17.2134 21 18.2223 20.3259C18.659 20.034 19.034 19.659 19.3259 19.2223C20 18.2134 20 16.8089 20 14C20 11.1911 20 9.78661 19.3259 8.77772C19.034 8.34096 18.659 7.96596 18.2223 7.67412C17.2134 7 15.8089 7 13 7Z M4 14H2 M10 17H14 M22 14H20 M15 11V13 M9 11V13 M12 7C12 5.11438 12 4.17157 11.4142 3.58579C10.8284 3 9.88562 3 8 3', log:'M8 5.5L20 5.5 M8 12.5L20 12.5 M8 19.5L20 19.5 M4.375 5.5H4.25M4.5 5.5C4.5 5.63807 4.38807 5.75 4.25 5.75C4.11193 5.75 4 5.63807 4 5.5C4 5.36193 4.11193 5.25 4.25 5.25C4.38807 5.25 4.5 5.36193 4.5 5.5Z M4.375 12.5H4.25M4.5 12.5C4.5 12.6381 4.38807 12.75 4.25 12.75C4.11193 12.75 4 12.6381 4 12.5C4 12.3619 4.11193 12.25 4.25 12.25C4.38807 12.25 4.5 12.3619 4.5 12.5Z M4.375 19.5H4.25M4.5 19.5C4.5 19.6381 4.38807 19.75 4.25 19.75C4.11193 19.75 4 19.6381 4 19.5C4 19.3619 4.11193 19.25 4.25 19.25C4.38807 19.25 4.5 19.3619 4.5 19.5Z',
    plus:'M12.001 4.00101V20.001 M20.001 12.001L4.00098 12.001', check:'M5 14L8.5 17.5L19 6.5', x:'M18.9991 19L5 5.00098 M19 5L5.00092 18.999', info:'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z M12 16V12 M12.125 8.25H12M12.25 8.25C12.25 8.11193 12.1381 8 12 8C11.8619 8 11.75 8.11193 11.75 8.25C11.75 8.38807 11.8619 8.5 12 8.5C12.1381 8.5 12.25 8.38807 12.25 8.25Z',
    trash:'M18.8516 16.3743L19.5 6H4.5L5.14839 16.3743C5.315 19.0401 5.39831 20.373 6.26426 21.1865C7.13021 22 8.46571 22 11.1367 22H12.8633C15.5343 22 16.8698 22 17.7357 21.1865C18.6017 20.373 18.685 19.0401 18.8516 16.3743Z M16 6H21M16 6L15.3778 4.34082C15.0007 3.33524 14.8122 2.83245 14.4402 2.50292C14.3213 2.39765 14.1904 2.3069 14.0501 2.2326C13.6109 2 13.074 2 12 2C10.926 2 10.3891 2 9.9499 2.2326C9.8096 2.3069 9.67865 2.39765 9.55982 2.50292C9.18783 2.83245 8.99928 3.33524 8.62219 4.34082L8 6M16 6H8M3 6H8 M9.5 11V17M14.5 11V17', edit:'M16.4249 4.60509L17.4149 3.6151C18.2351 2.79497 19.5648 2.79497 20.3849 3.6151C21.205 4.43524 21.205 5.76493 20.3849 6.58507L19.3949 7.57506M16.4249 4.60509L9.76558 11.2644C9.25807 11.772 8.89804 12.4078 8.72397 13.1041L8 16L10.8959 15.276C11.5922 15.102 12.228 14.7419 12.7356 14.2344L19.3949 7.57506M16.4249 4.60509L19.3949 7.57506 M18.9999 13.5C18.9999 16.7875 18.9999 18.4312 18.092 19.5376C17.9258 19.7401 17.7401 19.9258 17.5375 20.092C16.4312 21 14.7874 21 11.4999 21H11C7.22876 21 5.34316 21 4.17159 19.8284C3.00003 18.6569 3 16.7712 3 13V12.5C3 9.21252 3 7.56879 3.90794 6.46244C4.07417 6.2599 4.2599 6.07417 4.46244 5.90794C5.56879 5 7.21252 5 10.5 5', eye:'M21.544 11.045C21.848 11.4713 22 11.6845 22 12C22 12.3155 21.848 12.5287 21.544 12.955C20.1779 14.8706 16.6892 19 12 19C7.31078 19 3.8221 14.8706 2.45604 12.955C2.15201 12.5287 2 12.3155 2 12C2 11.6845 2.15201 11.4713 2.45604 11.045C3.8221 9.12944 7.31078 5 12 5C16.6892 5 20.1779 9.12944 21.544 11.045Z M15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15C13.6569 15 15 13.6569 15 12Z',
    chevR:'M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18', chevD:'M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9', chevL:'M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18', up:'M12 5.5V19 M18 11C18 11 13.5811 5.00001 12 5C10.4188 4.99999 6 11 6 11', down:'M12 18.502V5.00195 M18 13.002C18 13.002 13.5811 19.0019 12 19.002C10.4188 19.002 6 13.002 6 13.002',
    refresh:'M20.0092 2V5.13219C20.0092 5.42605 19.6418 5.55908 19.4537 5.33333C17.6226 3.2875 14.9617 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12', send:'M21.0477 3.05293C18.8697 0.707363 2.48648 6.4532 2.50001 8.551C2.51535 10.9299 8.89809 11.6617 10.6672 12.1581C11.7311 12.4565 12.016 12.7625 12.2613 13.8781C13.3723 18.9305 13.9301 21.4435 15.2014 21.4996C17.2278 21.5892 23.1733 5.342 21.0477 3.05293Z M11.4999 12.5L14.9999 9', search:'M17 17L21 21 M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z',
    clock:'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z M12 8V12L14 14', lock:'M12 14.5V17.5M13 14.5C13 15.0523 12.5523 15.5 12 15.5C11.4477 15.5 11 15.0523 11 14.5C11 13.9477 11.4477 13.5 12 13.5C12.5523 13.5 13 13.9477 13 14.5Z M16.5 9V6.5C16.5 4.01472 14.4853 2 12 2C9.51471 2 7.49999 4.01472 7.49999 6.5V9 M4.2678 18.8447C4.49268 20.515 5.87612 21.8235 7.55965 21.9009C8.97627 21.966 10.4153 22 12 22C13.5847 22 15.0237 21.966 16.4403 21.9009C18.1239 21.8235 19.5073 20.515 19.7322 18.8447C19.8789 17.7547 20 16.6376 20 15.5C20 14.3624 19.8789 13.2453 19.7322 12.1553C19.5073 10.485 18.1239 9.17649 16.4403 9.09909C15.0237 9.03397 13.5847 9 12 9C10.4153 9 8.97627 9.03397 7.55965 9.09909C5.87612 9.17649 4.49268 10.485 4.2678 12.1553C4.12104 13.2453 3.99999 14.3624 3.99999 15.5C3.99999 16.6376 4.12104 17.7547 4.2678 18.8447Z', reply:'M11 6H15.5C17.9853 6 20 8.01472 20 10.5C20 12.9853 17.9853 15 15.5 15H4 M6.99998 12C6.99998 12 4.00001 14.2095 4 15C3.99999 15.7906 7 18 7 18',
    copy:'M7.5 14.5C7.5 11.2002 7.5 9.55025 8.52513 8.52513C9.55025 7.5 11.2002 7.5 14.5 7.5C17.7998 7.5 19.4497 7.5 20.4749 8.52513C21.5 9.55025 21.5 11.2002 21.5 14.5C21.5 17.7998 21.5 19.4497 20.4749 20.4749C19.4497 21.5 17.7998 21.5 14.5 21.5C11.2002 21.5 9.55025 21.5 8.52513 20.4749C7.5 19.4497 7.5 17.7998 7.5 14.5Z M7.5 16.5C6.10355 16.5 5.40533 16.5 4.84402 16.3036C3.83866 15.9518 3.0482 15.1613 2.69641 14.156C2.5 13.5947 2.5 12.8964 2.5 11.5V9.5C2.5 6.20017 2.5 4.55025 3.52513 3.52513C4.55025 2.5 6.20017 2.5 9.5 2.5H11.5C12.8964 2.5 13.5947 2.5 14.156 2.69641C15.1613 3.0482 15.9518 3.83866 16.3036 4.84402C16.5 5.40533 16.5 6.10355 16.5 7.5', play:'M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z', pause:'M4 7C4 5.58579 4 4.87868 4.43934 4.43934C4.87868 4 5.58579 4 7 4C8.41421 4 9.12132 4 9.56066 4.43934C10 4.87868 10 5.58579 10 7V17C10 18.4142 10 19.1213 9.56066 19.5607C9.12132 20 8.41421 20 7 20C5.58579 20 4.87868 20 4.43934 19.5607C4 19.1213 4 18.4142 4 17V7Z M14 7C14 5.58579 14 4.87868 14.4393 4.43934C14.8787 4 15.5858 4 17 4C18.4142 4 19.1213 4 19.5607 4.43934C20 4.87868 20 5.58579 20 7V17C20 18.4142 20 19.1213 19.5607 19.5607C19.1213 20 18.4142 20 17 20C15.5858 20 14.8787 20 14.4393 19.5607C14 19.1213 14 18.4142 14 17V7Z', download:'M2.99969 17.0002C2.99969 17.9302 2.99969 18.3952 3.10192 18.7767C3.37932 19.8119 4.18796 20.6206 5.22324 20.898C5.60474 21.0002 6.06972 21.0002 6.99969 21.0002L16.9997 21.0002C17.9297 21.0002 18.3947 21.0002 18.7762 20.898C19.8114 20.6206 20.6201 19.8119 20.8975 18.7767C20.9997 18.3952 20.9997 17.9302 20.9997 17.0002 M16.4998 11.5002C16.4998 11.5002 13.1856 16.0002 11.9997 16.0002C10.8139 16.0002 7.49976 11.5002 7.49976 11.5002M11.9997 15.0002V3.00016', upload:'M2.99994 17C2.99994 17.93 2.99994 18.395 3.10216 18.7765C3.37956 19.8117 4.18821 20.6204 5.22348 20.8978C5.60498 21 6.06997 21 6.99994 21L16.9999 21C17.9299 21 18.3949 21 18.7764 20.8978C19.8117 20.6204 20.6203 19.8117 20.8977 18.7765C20.9999 18.395 20.9999 17.93 20.9999 17 M16.5 7.49993C16.5 7.49993 13.1858 2.99997 12 2.99996C10.8141 2.99995 7.50002 7.49996 7.50002 7.49996M12 3.99996V16',
    wrench:'M3.74416 16.1113L8.66248 12.5982C9.18807 12.2228 9.5 11.6167 9.5 10.9708V7.5C9.5 4.73858 11.7386 2.5 14.5 2.5H18L14.9811 6.81268C14.7029 7.2102 14.7501 7.75013 15.0932 8.09325L15.9068 8.90675C16.2499 9.24987 16.7898 9.29714 17.1873 9.01888L21.5 6V9.5C21.5 12.2614 19.2614 14.5 16.5 14.5H13.0292C12.3833 14.5 11.7772 14.8119 11.4018 15.3375L7.88869 20.2558C7.33099 21.0366 6.43055 21.5 5.47105 21.5C3.83018 21.5 2.5 20.1698 2.5 18.529C2.5 17.5695 2.96338 16.669 3.74416 16.1113Z', archive:'M3.3902 21H14.7548C16.8059 21 17.8314 21 18.6101 20.449C19.3889 19.898 19.7302 18.931 20.4128 16.9969L21.8783 12.8448L21.8934 12.8015C21.9615 12.6013 21.9974 12.3916 21.9998 12.1802L21.9999 12.1344C21.9999 12.0096 21.9999 11.9472 21.9972 11.8945C21.9432 10.8729 21.127 10.0567 20.1054 10.0028C20.0527 10 19.9903 10 19.8655 10H11.7893C9.49251 10 8.3441 10 7.52307 10.6554C6.70204 11.3107 6.44753 12.4306 5.93851 14.6703L4.74588 19.9179C4.60203 20.5508 4.03931 21 3.3902 21ZM3.3902 21C2.62238 21 1.99994 20.3776 1.99994 19.6097V7C1.99994 5.11438 1.99994 4.17157 2.58573 3.58579C3.17151 3 4.11432 3 5.99994 3H6.51897C6.97961 3 7.20993 3 7.4115 3.09441C7.61307 3.18882 7.76052 3.36576 8.05541 3.71963L9.35603 5.28037C9.65092 5.63424 9.79837 5.81118 9.99994 5.90559C10.2015 6 10.4318 6 10.8925 6H11.1962 M10.4999 10L11.7199 4.30666C11.8833 3.5445 12.5568 3 13.3363 3C13.4451 3 13.5537 3.01075 13.6604 3.0321L19.7211 4.24423C20.4647 4.39295 20.9999 5.04585 20.9999 5.80416C20.9999 5.93423 20.984 6.06381 20.9524 6.18999L19.9999 10', starF:'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z',
    question:'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z M9.5 9.5C9.5 8.11929 10.6193 7 12 7C13.3807 7 14.5 8.11929 14.5 9.5C14.5 10.3569 14.0689 11.1131 13.4117 11.5636C12.7283 12.0319 12 12.6716 12 13.5 M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z', link:'M9.14339 10.691L9.35031 10.4841C11.329 8.50532 14.5372 8.50532 16.5159 10.4841C18.4947 12.4628 18.4947 15.671 16.5159 17.6497L13.6497 20.5159C11.671 22.4947 8.46279 22.4947 6.48405 20.5159C4.50532 18.5372 4.50532 15.329 6.48405 13.3503L6.9484 12.886 M17.0516 11.114L17.5159 10.6497C19.4947 8.67095 19.4947 5.46279 17.5159 3.48405C15.5372 1.50532 12.329 1.50532 10.3503 3.48405L7.48405 6.35031C5.50532 8.32904 5.50532 11.5372 7.48405 13.5159C9.46279 15.4947 12.671 15.4947 14.6497 13.5159L14.8566 13.309',
    globe:'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z M8 12C8 18 12 22 12 22C12 22 16 18 16 12C16 6 12 2 12 2C12 2 8 6 8 12Z M21 15H3 M21 9H3',
    agency:'M16 10L18.1494 10.6448C19.5226 11.0568 20.2092 11.2628 20.6046 11.7942C21 12.3256 21 13.0425 21 14.4761V22 M8 9L11 9M8 13L11 13 M12 22V19C12 18.0572 12 17.5858 11.7071 17.2929C11.4142 17 10.9428 17 10 17H9C8.05719 17 7.58579 17 7.29289 17.2929C7 17.5858 7 18.0572 7 19V22 M2 22L22 22 M3 22V6.71724C3 4.20649 3 2.95111 3.79118 2.32824C4.58237 1.70537 5.74742 2.04355 8.07752 2.7199L13.0775 4.17122C14.4836 4.57937 15.1867 4.78344 15.5933 5.33965C16 5.89587 16 6.65344 16 8.16857V22',
  };
  seed(){
    /* yama 313: prototipin örnek verisi (örnek marka, kişiler, e-postalar, haberler) kaldırıldı. Gerçek panel
       veriyi yükleyicilerden alır; burada yalnız bosDb()'nin kullandığı anahtarlar ve boş değerleri var. */
    return {subscribers:[],notifSettings:{},topics:[],authors:[],agencies:[],news:[],users:[],comments:[],complaints:[],team:[],sources:[],qrs:[],ads:[],plans:[],blocks:[],cguard:{},i18n:{base:'tr',langs:[],strings:[]},bots:[],logs:[],settings:{},mobile:{},presentation:{},services:{},demo:{on:false},adAccounts:[],railAds:[],railCfg:null,policies:[],pushDevices:[],pushHistory:[],pushRules:[],pushCfg:{},unreadMail:0};
  }
  state = {theme:ilkTema(),pmOpen:false,route:(typeof window!=='undefined'?rotaBul(window.location.pathname):{page:'dashboard',id:null}),role:'super',closed:{adv:true},modal:null,modalLeaving:false,mvals:{},merr:{},toasts:[],bar:null,saving:false,ob:null,davet:null,vitrinHaber:null,db:this.bosDb(),oturum:'bekliyor',hazir:{}};
  /* GERÇEK: prototipin örnek verisi yerine boş koleksiyonlar (sayfa açılınca sunucudan dolar) */
  bosDb(){ const t=this.seed(), o={}; for(const k of Object.keys(t)) o[k]=Array.isArray(t[k])?[]:t[k]; /* GERÇEK: örnek nesneler gerçek veri gibi görünmesin */ o.demo={on:false}; o.presentation={}; o.mobile={}; o.cguard={}; o.i18n={base:'tr',langs:[],strings:[]}; o.pushCfg={}; o.railCfg=null; o.adZones={}; o.notifSettings={ios:true,android:true,web:true,quiet:true,quietFrom:'23:00',quietTo:'07:00',maxPerDay:5,autoBreaking:true,sound:true,webPrompt:'İlk ziyarette'}; o.settings=bosAyarlar(); o.sayac={haber:0,yorum:0,sikayet:0,posta:0}; o.unreadMail=0; this.__db=o; return o; }

  /* 53 · GÖRSELLER GİDİP GELİYORDU: her sayfa değişiminde ana alan (main) saydamdan açılıyordu (200 ms). Önceki sayfada
     görünen görsel (liste küçük resmi → haberin kapağı, profil fotoğrafı…) bir an kaybolup yeniden geliyordu. Sayfa
     değişiminde içerik artık doğrudan görünür; yeni inen görsel kendi kısa solmasıyla gelir (gorsel-yumusak).
     Yalnız girişten sonra (önce görünen bir şey yok) kabuk yumuşakça açılır. */
  componentDidUpdate(pp,ps){ if(ps&&ps.loggedOut&&!this.state.loggedOut){ try{ const m=document.querySelector('.sh-root main'); if(m&&m.animate&&!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)) m.animate([{opacity:0},{opacity:1}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'}); }catch(e){} } if(this.state.cmdOpen&&!(ps&&ps.cmdOpen)){ setTimeout(()=>{ const el=document.getElementById('g24-cmd'); if(el) el.focus(); },30); } }
  componentDidMount(){ /* GERÇEK: geliştirmede sınama kancası (üretimde yok) */ if(process.env.NODE_ENV!=='production') window.__kbKabuk=this; apiGozcusunuKur(); this.applyTheme(this.state.theme);
    /* 68: dosya sürükle-bırak bütün sayfalarda (alan dışına bırakılan dosya paneli terk ettirmez) */
    this.__birak=dosyaBirakKur({uyar:(b,m)=>this.toast('error',b,m)});
    /* 62: renk ve tema öbür sekmelerle anında, öbür cihazlarla sekmeye dönülünce eşit */
    sekmeleriEsitle(); this.__gorunur=()=>{ if(document.visibilityState==='visible'&&this.sb&&this.ben) gorunumuTazele(this.sb).then(()=>{ const t=aktifTema()==='koyu'?'dark':'light'; if(t!==this.state.theme) this.setState({theme:t}); }); };
    document.addEventListener('visibilitychange',this.__gorunur); window.addEventListener('focus',this.__gorunur); this.__ck=e=>{ if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){ e.preventDefault(); this.state.cmdOpen?this.setState({cmdOpen:false}):this.openCmd(); } else if(e.key==='Escape'&&this.state.cmdOpen) this.setState({cmdOpen:false}); }; window.addEventListener('keydown',this.__ck);
    /* 75: Esc görsel penceresini de kapatır (kırpma açıkken kırpmanın kendisi kapanır) */
    this.onKey=e=>{ if(e.key!=='Escape') return; if(this.state.modal) this.closeModal(); else if(this.state.gf) this.gfClose(); else if(this.state.img&&!this.state.kirp) this.closeImg(); };
    window.addEventListener('keydown',this.onKey);
    /* GERÇEK: kurulum sihirbazı ilk açılışta sunucudaki kurulum durumuna göre açılır (baslat) */
    this.__pop=()=>{ const r=rotaBul(window.location.pathname); this.setState({route:r,bar:null,saving:false,navOpen:false,pmOpen:false,vitrinHaber:null}); rotaDegisti(); this.yukle(r); };
    window.addEventListener('popstate',this.__pop);
    /* 35: hesap menüsü dışarı tıklanınca ve Esc ile kapanır (üst çubuğun backdrop-filter'ı sabit perdeyi üst çubuğa hapsediyordu) */
    this.__pmDis=e=>{ if(!this.state.pmOpen) return; const k=e.target&&e.target.closest?e.target.closest('[data-kb-pm]'):null; if(!k) this.setState({pmOpen:false}); };
    this.__pmTus=e=>{ if(e.key==='Escape'&&this.state.pmOpen) this.setState({pmOpen:false}); };
    document.addEventListener('pointerdown',this.__pmDis,true);
    /* 36: tipli bileşenlerin kayıt çubuğu da bu çubuk (kit.tsx KayitCubugu → "kb:kayit") — her yerde aynı görünüm */
    this.__kayit=e=>{ const d=e&&e.detail; if(d){ this.setState({bar:d}); } else if(this.state.bar&&this.state.bar.noToast) this.setState({bar:null,saving:false}); };
    window.__kbKayitKabugu=true; window.addEventListener('kb:kayit',this.__kayit);
    document.addEventListener('keydown',this.__pmTus);
    this.baslat();
  }
  componentWillUnmount(){ try{ this.__birak&&this.__birak(); }catch(e){} this.__birak=null; try{ this.__authAbone&&this.__authAbone.unsubscribe(); }catch(e){} this.__authAbone=null; if(this.__gorunur){ document.removeEventListener('visibilitychange',this.__gorunur); window.removeEventListener('focus',this.__gorunur); } window.removeEventListener('keydown',this.onKey); window.removeEventListener('popstate',this.__pop); window.removeEventListener('keydown',this.__ck); document.removeEventListener('pointerdown',this.__pmDis,true); document.removeEventListener('keydown',this.__pmTus); window.removeEventListener('kb:kayit',this.__kayit); window.__kbKayitKabugu=false; }

  /* ── GERÇEK: oturum ve canlı veri ─────────────────────────────── */
  sb=null; ben=null; kurucu=false; __onbellek={}; __bekleyen=null; eylemler={};
  baglam(r){ const cfg=(typeof window!=='undefined'&&window.__KB_CONFIG)||{}; return {sb:this.sb,ben:this.ben,rota:r||this.state.route,cdn:cfg.cdnBase||'',db:this.__db}; }
  /* GERÇEK: oturum dışarıdan düşerse (süresi doldu, başka yerde kapatıldı) giriş ekranına dönülür; route korunur,
     girişten sonra kaldığı sayfaya gelir (belge: "Oturum düştü"). Kendi çıkışımızda bildirim gösterilmez. */
  oturumIzle(){ if(this.__authAbone||!this.sb) return;
    try{ const {data}=this.sb.auth.onAuthStateChange(ev=>{ if(ev!=='SIGNED_OUT'||!this.ben||this.__cikiyor) return;
        this.ben=null; this.__onbellek={}; this.bosDb(); this.setState({loggedOut:true,oturum:'yok',db:this.__db,hazir:{},lgDurum:{tur:'yok'}}); oturumKapandi();
        this.toast('info','Oturumun kapandı','Yeniden giriş yap; kaldığın sayfaya dönersin.'); });
      this.__authAbone=data&&data.subscription; }catch(e){} }
  baslat=async()=>{
    try{ this.sb=this.sb||supabaseBrowser(); }catch(e){ this.setState({oturum:'yok',loggedOut:true}); return; }
    this.oturumIzle();
    const cfg=window.__KB_CONFIG||{};
    /* 37: sunucu CDN kökünü okuyamadıysa tarayıcı okur (okura açık kb_genel_yapilandirma); yoksa medya adresleri kurulamaz */
    if(!cfg.cdnBase&&window.__KB_CONFIG){ try{ const {data}=await this.sb.rpc('kb_genel_yapilandirma'); const c=data&&typeof data.cdn==='string'?data.cdn.trim().replace(/\/+$/,''):''; if(/^https:\/\/[^\s"'<>]+$/.test(c)) window.__KB_CONFIG.cdnBase=c; }catch(e){} }
    /* "Beni hatırla" kapalıysa oturum tarayıcı kapanınca biter */
    try{ if(localStorage.getItem('kb_oturum_gecici')==='1'&&!sessionStorage.getItem('kb_oturum_canli')){ await this.sb.auth.signOut({scope:'local'}); localStorage.removeItem('kb_oturum_gecici'); } }catch(e){}
    let o; try{ o=await oturumOku(this.sb,cfg.cdnBase||''); }catch(e){ o={tur:'yok'}; }
    if(o.tur!=='acik'){ this.ben=null;
      /* giriş ekranındaki site adı: herkese açık ayarlardan */
      try{ const {data}=await this.sb.from('public_site_settings').select('site_name').limit(1).maybeSingle(); if(data&&data.site_name) this.dbAta({settings:{...this.__db.settings,siteName:data.site_name}}); }catch(e){}
      this.setState({oturum:o.tur,loggedOut:true,lgDurum:o}); return; }
    this.ben=o.ben;
    try{ const {data}=await this.sb.rpc('admin_kurucu'); this.kurucu=!!(data&&(data===true||data.ben===true||data.kurucu===true)); }catch(e){ this.kurucu=false; }
    const rota=this.izinliRota(this.state.route, o.ben.rol);
    this.setState({oturum:'acik',loggedOut:false,role:o.ben.rol,route:rota});
    /* Tur 61: hesabın rengi ve (kayıtlıysa) teması — her girişte ve her cihazda aynı */
    gorunumuYukle(this.sb).then(g=>{ if(g&&g.tema){ const t=g.tema==='koyu'?'dark':'light'; if(g.tema!==aktifTema()) this.applyTheme(t); if(t!==this.state.theme) this.setState({theme:t}); } });
    if(rota!==this.state.route) try{ window.history.replaceState(null,'',yolYap(rota)); }catch(e){}
    await this.yukle(rota,true);
    /* GERÇEK: kurulum sihirbazı — yönetici, sihirbaz bitmemiş/ertelenmemiş ve sitede haber yoksa kendiliğinden açılır */
    if(izin(o.ben,'ayar.yonet')){ try{ const {data}=await this.sb.rpc('admin_sihirbaz_goster'); if(data===true&&!this.state.ob) this.startOb(); }catch(e){} }
  };
  /* yazar ve reklam hesabı yalnız kendi sayfalarına (sunucu yine de denetler) */
  /* yama 313: kişisel bildirim kutusu (kutu) herkese açık — yama 315: kural tek yerde, lib/yetki.ts SAYFA_IZNI */
  /* yama 315: sayfa açılır mı oturumun İZİNLERİNDEN (lib/yetki.ts SAYFA_IZNI); değilse menüdeki ilk açılabilen sayfa */
  izinliRota(r,rol){ const iz=this.ben&&this.ben.izinler; if(!iz) return r;
    return sayfaIzinli(iz,r.page)?r:{page:ilkSayfa(iz),id:null}; }
  dbAta(patch){ this.__db={...this.__db,...patch}; this.setState({db:this.__db}); }
  yukle=async(r,zorla)=>{
    if(!this.ben) return;
    const adlar=['ortak',...(SAYFA[r.page]||[])];
    const b=this.baglam(r), simdi=Date.now(), hazirAnahtar=r.page+'|'+(r.id||'');
    const isler=adlar.map(async ad=>{ const y=YUKLEYICILER[ad]; if(!y) return null;
      const ok=ad+'|'+(y.anahtar?y.anahtar(b):''), son=this.__onbellek[ok];
      if(!zorla&&son&&simdi-son<(y.taze??20000)) return null;
      try{ const sonuc=await y.oku(b); this.__onbellek[ok]=Date.now(); return sonuc; }
      catch(e){ this.toast('error','Veriler alınamadı',hataMetni(e)); return null; } });
    const sonuclar=await Promise.all(isler);
    let db=this.__db;
    for(const x of sonuclar){ if(!x) continue;
      if(x.ata) db={...db,...x.ata};
      if(x.birlestir) for(const [k,v] of Object.entries(x.birlestir)) db={...db,[k]:birlestirDizi(db[k],v)}; }
    this.__db=db;
    this.setState(st=>({db,hazir:{...st.hazir,[hazirAnahtar]:true}}));
  };
  yenile=(r)=>{ this.__onbellek={}; return this.yukle(r||this.state.route,true); };
  /* 66: çıkış yalnız bu cihazın oturumunu kapatır (öbür cihazlar Profil › Oturumlar'dan) */
  cikis=async()=>{ this.__cikiyor=true; try{ await this.sb?.auth.signOut({scope:'local'}); }catch(e){} finally{ this.__cikiyor=false; } this.ben=null; this.__onbellek={}; this.bosDb(); this.setState({loggedOut:true,oturum:'yok',db:this.__db,hazir:{}}); oturumKapandi(); };

  go=(page,id=null)=>{ const r=this.ben?this.izinliRota({page,id},this.ben.rol):{page,id}; this.setState({route:r,bar:null,saving:false,navOpen:false,pmOpen:false,vitrinHaber:null}); rotaDegisti(); try{ const y=yolYap(r); if(window.location.pathname!==y) window.history.pushState(null,'',y); }catch(e){} try{window.scrollTo({top:0});}catch(e){} this.yukle(r); };
  /* GERÇEK: önce ekran (prototipteki gibi anında), sonra sunucu; hata → geri al + bildirim */
  setDb=(key,v)=>{ const once=this.__db[key], sonra=typeof v==='function'?v(once):v;
    this.__db={...this.__db,[key]:sonra}; this.setState({db:this.__db});
    const k=KOLEKSIYONLAR[key]; if(!k||k.yalnizEkran||!k.yaz||!this.ben) return Promise.resolve(sonra);
    const is=k.yaz(this.baglam(),once,sonra).then(r=>{ if(r&&r.yenile) this.yenile(); return sonra; },e=>{ if(this.__db[key]===sonra) this.dbAta({[key]:once}); else this.yenile(); this.toast('error','Kaydedilemedi',hataMetni(e)); throw e; });
    if(this.__bekleyen) this.__bekleyen.push(is);
    is.catch(()=>{}); return is; };
  /* yama 317: tost kısa; hata tostu son başarısız isteğin kaydını "Ayrıntı" bölümünde taşır (açıkken kapanmaz) */
  toast=(tone,title,desc,kayit)=>{ let d=desc, k=kayit||null; if(d&&typeof d==='object'){ k=k||hataninKaydi(d); d=d.message||String(d); } if(!k&&tone==='error') k=sonHataKaydi(6000);
    const id=Math.random().toString(36).slice(2); this.setState(s=>({toasts:[...s.toasts,{id,tone,title,desc:d,kayit:k,acik:false,leaving:false}].slice(-3)})); this.tostSure(id,tone==='error'?(k?9000:5000):3400); };
  tostSure=(id,ms)=>setTimeout(()=>{ const t=this.state.toasts.find(x=>x.id===id); if(!t) return; if(t.acik){ this.tostSure(id,4000); return; } this.dismiss(id); },ms);
  tostAc=id=>this.setState(s=>({toasts:s.toasts.map(t=>t.id===id?{...t,acik:!t.acik}:t)}));
  dismiss=id=>{ this.setState(s=>({toasts:s.toasts.map(t=>t.id===id?{...t,leaving:true}:t)})); setTimeout(()=>this.setState(s=>({toasts:s.toasts.filter(t=>t.id!==id)})),260); };
  openModal=cfg=>{ const mvals={}; (cfg.fields||[]).forEach(f=>{ mvals[f.key]=f.value??(f.type==='checks'?[]:(f.options?f.options[0]:'')); }); this.setState({modal:cfg,modalLeaving:false,mvals,merr:{}}); };
  confirm=(title,body,label,onConfirm,tone='danger')=>this.openModal({title,body,confirm:label,onConfirm,tone,icon:tone==='danger'?this.I.trash:this.I.question});
  /* 30m: kapanış animasyonu bitmeden yeni pencere açıldıysa (ör. sınamadan sonra onay) o pencere kapatılmaz */
  closeModal=()=>{ const m=this.state.modal; if(!m) return; this.setState({modalLeaving:true}); setTimeout(()=>this.setState(s=>s.modal===m?{modal:null,modalLeaving:false}:null),200); };
  /* 66: yükleme sürüyorsa (pencerede seçilen görsel) önce biter; beklerken başarısız olduysa kaydedilmez */
  confirmModal=async()=>{
    const m0=this.state.modal; if(!m0) return;
    if(yuklemeDurumu().sayi){ const {hata}=await yuklemelerBitsin(); if(this.state.modal!==m0) return; if(hata){ this.toast('error','Yükleme tamamlanamadı','Kaydedilmedi'); return; } }
    const m=this.state.modal; if(!m) return; const v=this.state.mvals; const err={};
    (m.fields||[]).forEach(f=>{ const val=(v[f.key]||'').toString().trim(); if(f.required&&!val) err[f.key]='Bu alan zorunlu.'; else if(f.type==='email'&&val&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val)) err[f.key]='Geçerli bir e-posta gir.'; });
    if(Object.keys(err).length){ this.setState({merr:err}); return; }
    const r=m.onConfirm&&m.onConfirm(v);
    if(r&&r.errors&&Object.keys(r.errors).length){ this.setState({merr:r.errors}); return; }
    this.closeModal();
  };
  agencyKey=x=>(x||'').toLocaleLowerCase('tr').replace(/\s+/g,' ').trim();
  agencyCheck=(d,selfId)=>{ const k=this.agencyKey, e={}, others=(this.state.db.agencies||[]).filter(x=>x.id!==selfId);
    const name=String(d.name||'').trim().replace(/\s+/g,' '), short=String(d.short||'').trim(), site=String(d.site||'').trim();
    if(!name) e.name='Ajans adı zorunlu.'; else if(name.length>80) e.name='Ajans adı en fazla 80 karakter olabilir.';
    else { const h=others.find(x=>k(x.name)===k(name)||k(x.short)===k(name)); if(h) e.name=k(h.name)===k(name)?'Bu adla bir ajans hesabı zaten var.':'Bu ad “'+h.name+'” hesabının kısa adı.'; }
    if(!short) e.short='Kısa ad zorunlu.'; else if(short.length>16) e.short='Kısa ad en fazla 16 karakter olabilir.';
    else { const h=others.find(x=>k(x.short)===k(short)); if(h) e.short='“'+short+'” kısa adı “'+h.name+'” hesabında kullanılıyor.'; }
    if(d.byline!==undefined){ const by=String(d.byline||'').trim(); if(!by) e.byline='İmza zorunlu.'; else if(by.length>40) e.byline='İmza en fazla 40 karakter olabilir.'; }
    if(site&&!/^https?:\/\/[^\s.]+\.[^\s]+$/.test(site)) e.site='https:// ile başlayan bir adres gir.';
    if(String(d.bio||'').trim().length>280) e.bio='Biyografi en fazla 280 karakter olabilir.';
    return e; };
  /* GERÇEK: ajans hesabı sunucuda açılır (admin_source_upsert); kimlik ve imza sunucudan döner. Logolar R2'de (varlik/) */
  agencyCreate=async d=>{ const name=String(d.name||'').trim().replace(/\s+/g,' '), short=String(d.short||'').trim();
    const slug=(short||name).toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ö/g,'o').replace(/ç/g,'c').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)||'ajans';
    try{ const r=await rpc(this.sb,'admin_source_upsert',{p:{slug,name,short_name:short||name,website:String(d.site||'').trim()||null,description:String(d.bio||'').trim()||null,is_agency:true,is_active:true,
        ...(d.logoKey?{logo_key:d.logoKey}:{}),...(d.logoDarkKey?{logo_dark_key:d.logoDarkKey}:{})}});
      const rec={id:String(r&&r.id||''),kind:'agency',name:(r&&r.name)||name,short:(r&&r.short_name)||short,byline:(r&&r.short_name)||short,site:(r&&r.website)||'',bio:(r&&r.description)||'',email:'',logo:d.logo||'',logoDark:d.logoDark||'',color:'var(--kb-notr, #EDF0EA)',status:'Aktif',created:'Bugün',newsBase:0};
      this.dbAta({agencies:[...(this.state.db.agencies||[]),rec]}); this.toast('success','Ajans hesabı oluşturuldu',rec.name+' · imza: '+rec.byline); this.__onbellek={}; return rec;
    }catch(e){ this.toast('error','Ajans hesabı açılamadı',hataMetni(e)); return null; } };
  // Haber bildirimi: n = haber kaydı ya da taslak {title,spot,topic}. done verilirse yalnızca metni döndürür (haber eklerken), yoksa hemen gönderir.
  /* 66: prototipin yerel 'pushSend' kaydı (koda gömülü cihaz sayılarıyla) kaldırıldı; gönderim pdSend → admin_haber_bildirim_gonder */
  pushNews=(n)=>{ this.setState({pd:n}); };
  agencyModal=(a,done)=>{ if(!a){ this.go('agencyNew'); return; } const I=this.I;
    this.openModal({title:'Ajans hesabını düzenle',body:'Logoları ajans sayfasındaki logo kutularından değiştirebilirsin.',icon:I.agency,tone:'neutral',confirm:'Kaydet',
      fields:[{key:'name',label:'Ajans adı',type:'text',value:a.name,required:true},
        {key:'short',label:'Kısa ad (haberlerde imza olarak görünür)',type:'text',value:a.short||'',required:true},
        {key:'site',label:'Web sitesi',type:'text',value:a.site||'',placeholder:'https://'},
        {key:'bio',label:'Biyografi',type:'area',value:a.bio||'',placeholder:'Ajansı birkaç cümleyle anlat (en fazla 280 karakter)'}],
      onConfirm:v=>{ const errors=this.agencyCheck(v,a.id); if(Object.keys(errors).length) return {errors};
        const p={name:v.name.trim().replace(/\s+/g,' '),short:v.short.trim(),byline:v.short.trim(),site:(v.site||'').trim(),bio:(v.bio||'').trim()};
        this.setDb('agencies',x=>(x||[]).map(y=>y.id===a.id?{...y,...p}:y)).then(()=>{ this.toast('success','Ajans hesabı güncellendi',p.name); if(done) done({...a,...p}); },()=>{}); }});
  };
  saveBar=cfg=>this.setState({bar:cfg});
  doSave=async()=>{ const b=this.state.bar; if(!b||this.state.saving) return; this.setState({saving:true});
    /* 66: yükleme sürüyorsa (logo, kapak…) önce biter; beklerken başarısız olduysa kaydedilmez, çubuk kalır */
    if(yuklemeDurumu().sayi){ const {hata}=await yuklemelerBitsin(); if(hata){ this.setState({saving:false}); this.toast('error','Yükleme tamamlanamadı','Kaydedilmedi'); return; } }
    this.__bekleyen=[]; let r=null; try{ r=b.onSave&&b.onSave(); }catch(e){ this.__bekleyen=null; this.setState({saving:false}); this.toast('error','Kaydedilemedi',hataMetni(e)); return; }
    const isler=[...this.__bekleyen, ...(r&&typeof r.then==='function'?[r]:[])]; this.__bekleyen=null;
    const son=await Promise.allSettled(isler);
    /* GERÇEK: biri başarısızsa çubuk kalır (hata bildirimi yazıcıdan gelir), değişiklik kaybolmaz */
    if(son.every(x=>x.status==='fulfilled')){ this.setState({bar:null,saving:false}); if(!b.noToast) this.toast('success',b.toastTitle||'Değişiklikler kaydedildi'); }
    else this.setState({saving:false}); };
  discard=()=>{ const b=this.state.bar; b&&b.onDiscard&&b.onDiscard(); this.setState({bar:null}); };

  /* yama 317: sihirbazın kendisi tipli bileşende (KurulumSihirbazi); kabuk yalnız açar ve kapatır */
  /* 66: panelin TEK davet ekranı (tam sayfa onboarding: components/admin/ekip/DavetEkrani); her sayfa api.davet ile açar */
  davetAc=o=>{ if(this.state.davet) return; this.setState({davet:{rol:(o&&o.rol)||null,posta:(o&&o.posta)||'yok',donus:(o&&o.donus)||null}}); };
  davetKapat=()=>{ const d=this.state.davet; this.setState({davet:null}); if(d&&d.donus) d.donus(); };
  startOb=()=>this.setState({ob:{closing:false}});
  obSet=p=>this.setState(s=>({ob:{...s.ob,...p}}));
  /* GERÇEK: "Sonra" sihirbazı erteler (sunucuda); bitirince SiteSetup kendisi "bitti" yazar */
  obClose=(bitti)=>{ const o=this.state.ob; if(o&&bitti!==true&&!o.bitti&&this.sb) this.sb.rpc('admin_sihirbaz_isaretle',{p_durum:'ertele'}).then(()=>{},()=>{}); this.obSet({closing:true}); setTimeout(()=>this.setState({ob:null}),300); };

  FLOWS(key){
    const I=this.I, db=this.state.db;
    const F={
      qr:{heading:'Yeni QR kod',labels:['Amaç','Bağlantı','Görünüm','Kontrol'],processing:['QR kod üretiliyor','Takip bağlantısı oluşturuluyor'],steps:[
        {title:'QR kod ne için?',sub:'Tarama istatistikleri amaca göre gruplanır.',fields:[{key:'kind',type:'cards',required:true,options:[['Haber','Bir habere yönlendir','news'],['Özel bağlantı','İstediğin adres','link']]}]},
        {title:'Nereye gitsin?',fields:[{key:'name',label:'QR adı',type:'text',placeholder:'Örn. Gazete arka sayfa',required:true},{key:'url',label:'Hedef bağlantı',type:'text',placeholder:db.settings.domain+'/…',required:true},{key:'utm',type:'toggle',tLabel:'UTM etiketi ekle',desc:'Hedef adrese utm_source=qr eklenir (analitik araçlarında kaynak “qr”)',value:true}]},
        {title:'Görünüm',fields:[{key:'color',label:'Renk',type:'swatch',options:['#163300','#0E0F0C','#CB272F','#0B4F55','#6B4500']},{key:'size',label:'Baskı boyutu',type:'seg',options:['Küçük','Orta','Büyük'],value:'Orta'}]},
        {title:'Kontrol et',fields:[{type:'summary'}]}],
        submitLabel:'QR oluştur',
        /* GERÇEK: kod sunucuda üretilir (admin_qr_ekle); UTM ve renk kaydedilir; kısa bağlantı <site>/q/<kod> */
        submit:async v=>{ const url=String(v.url||'').trim().replace(/^https?:\/\//i,''); if(!/^[^\s\/]+\.[^\s]{2,}/.test(url)) return {error:'Hedef bağlantı geçerli bir adres olmalı (ör. '+db.settings.domain+'/sayfa).'};
          const rec=await qrOlustur({sb:this.sb},{name:v.name,url,utm:v.utm!==false,color:v.color||'#163300'}); this.dbAta({qrs:[rec,...(this.state.db.qrs||[]).filter(x=>x.id!==rec.id)]});
          return {title:'QR kod hazır',sub:'“'+rec.name+'” taranmaya hazır. İndirip baskıya gönderebilirsin.',page:'qr',qr:rec}; }},
      subscriber:{heading:'Yeni bülten abonesi',labels:['E-posta','Tercihler','Kontrol'],steps:[
        {title:'Kimi abone ediyorsun?',sub:'Abone, onay e-postasındaki bağlantıya tıklayınca aktifleşir.',fields:[{key:'email',label:'E-posta',type:'email',placeholder:'E-posta adresi',required:true},{key:'source',label:'Kaynak',type:'select',options:['Elle eklendi','Etkinlik','Kurumsal liste']}]},
        /* 51: şehir panelin ortak şehir penceresinden (boş = tüm Türkiye) */
        {title:'Bülten tercihleri',fields:[{key:'city',label:'Şehir',type:'sehir',value:''},{key:'topics',label:'Kategoriler',type:'chips',options:db.topics.map(t=>t.name),value:(db.topics&&db.topics[0])?[db.topics[0].name]:[]},{key:'freq',label:'Sıklık',type:'seg',options:['Günlük','Haftalık'],value:'Günlük'},{key:'time',label:'Gönderim saati',type:'select',options:['07:00','08:00','12:00','18:00','21:00']}]},
        {title:'Kontrol et',fields:[{type:'summary'}]}],
        submitLabel:'Aboneyi ekle',
        /* GERÇEK: onaylı bülten kuralı — onay e-postası gider, kişi bağlantıya tıklayınca abone olur (admin_abone_davet) */
        submit:async v=>{ const city=String(v.city||''); await aboneEkle({sb:this.sb,db:this.state.db},{email:v.email,city,topics:db.topics.filter(t=>(v.topics||[]).includes(t.name)).map(t=>t.id),freq:v.freq,time:v.freq==='Haftalık'?'Pazartesi '+v.time:v.time,source:v.source});
          this.__onbellek={}; this.yukle(this.state.route,true); return {title:'Onay e-postası gönderildi',sub:v.email+' onaylayınca abone olur · '+v.freq+(city?' · '+city:''),page:'subscription'}; }},
      block:{heading:'Yeni engel',labels:['Tür','Detay','Kontrol'],steps:[
        {title:'Neyi engelliyorsun?',fields:[{key:'kind',type:'cards',required:true,options:[['IP','Tek IP adresi (IPv4 ya da IPv6)','globe'],['Kullanıcı','E-posta ya da kullanıcı adıyla hesap','user'],['E-posta alan adı','Örn. @spam.com ile kayıt','mail']]}]},
        {title:'Detaylar',fields:[{key:'value',label:'Değer',type:'text',placeholder:'IP adresi, e-posta ya da alan adı',required:true},{key:'dur',label:'Süre',type:'seg',options:['24 saat','7 gün','30 gün','Kalıcı'],value:'Kalıcı'},{key:'scope',label:'Kapsam',type:'seg',options:['Tüm site','Giriş ve üyelik','Yorumlar'],value:'Tüm site'},{key:'reason',label:'Sebep',type:'area',placeholder:'Ekip için kısa bir not'}],
          check:v=>{ const val=String(v.value||'').trim(), e={};
            if(v.kind==='IP'){ if(val.includes('/')) e.value='Aralık (CIDR) engeli desteklenmiyor; tek bir adres yaz.'; else if(!/^(\d{1,3}\.){3}\d{1,3}$/.test(val)&&!/^[0-9a-f:]+$/i.test(val)) e.value='Geçerli bir IP adresi gir. Örn. 185.24.11.7';
              if(v.dur==='30 gün') e.dur='IP engeli 24 saat, 7 gün ya da kalıcı olabilir.'; if(v.scope!=='Tüm site') e.scope='IP engeli tüm siteyi kapsar.'; }
            /* yama 312: alan adı engeli — bu alan adıyla (alt alan adları dahil) kayıt, giriş ve bülten kapanır */
            else if(v.kind==='E-posta alan adı'){ if(!/^@?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i.test(val)) e.value='Geçerli bir alan adı gir. Örn. @spam.com'; if(v.scope!=='Giriş ve üyelik') e.scope='E-posta engeli kayıt ve girişi kapatır; kapsamı “Giriş ve üyelik” yap.'; }
            else { if(v.scope==='Tüm site') e.scope='Hesap engeli siteyi okumayı kapatmaz: “Giriş ve üyelik” hesabı kapatır, “Yorumlar” yorum yasağı koyar.';
              else if(v.scope==='Giriş ve üyelik'&&v.dur!=='Kalıcı') e.dur='Hesap kapatma süresizdir; süreli engel için kapsamı “Yorumlar” yap.'; }
            return e; }},
        {title:'Kontrol et',fields:[{type:'summary'}]}],
        submitLabel:'Engeli uygula',
        /* GERÇEK: IP → admin_ip_yasakla (tek adres; 24 saat/7 gün/kalıcı); kullanıcı → "Giriş ve üyelik" hesabı kapatır, "Yorumlar" yorum yasağı koyar; e-posta alan adı → admin_eposta_engelle (yama 312); cihaz bu sürümde yok */
        submit:async v=>{ const val=String(v.value||'').trim(); if(v.kind==='IP'&&!/^([0-9a-f:.]+)$/i.test(val)) return {error:'Geçerli bir IP adresi gir. Örn. 185.24.11.7'};
          await engelEkle({sb:this.sb,cdn:''},{kind:v.kind,value:val,dur:v.dur||'Kalıcı',scope:v.scope||'Tüm site',reason:v.reason||''}); this.__onbellek={}; this.yukle(this.state.route,true);
          return {title:'Engel uygulandı',sub:val+' · '+(v.kind==='Kullanıcı'?(v.scope==='Yorumlar'?'yorum yasağı · ':'hesap kapatıldı · '):'')+v.dur,page:'blocks'}; }},
      /* 64: kitaplık yalnız görsel alır (imza kuralı: JPG, PNG, WEBP, AVIF, GIF; en çok 10 MB). Kaydedilmeyen "Telif" ve
         "Konular" alanları ile yapılmayan "optimize ediliyor" adımı kalktı; alternatif metin library_add ile yazılır. */
      media:{heading:'Medya yükle',labels:['Dosyalar','Bilgiler','Yükleme'],processing:['Dosyalar yükleniyor','Kütüphaneye ekleniyor'],steps:[
        {title:'Dosyaları ekle',sub:'',fields:[{key:'files',type:'upload',required:true}]},
        {title:'Dosya bilgileri',sub:'Erişilebilirlik ve arama için.',fields:[{key:'alt',label:'Alternatif metin',type:'text',placeholder:'Görselde ne var?'}]}],
        submitLabel:'Yükle',
        submit:async v=>{ let n=0; for(const f of v.files){ if(!f.key) continue; await rpc(this.sb,'library_add',{p_key:f.key,p_name:f.name,p_mime:f.mime||'application/octet-stream',p_bytes:f.bytes||0,p_width:f.w||null,p_height:f.h||null,p_title:null,p_alt:(v.alt||'').trim()||null}); n++; }
          return {title:n+' dosya yüklendi',sub:'Medya kütüphanesinde ve haber ekleme ekranında kullanılabilir.',page:'media'}; }},
    };
    return F[key];
  }
  SAMPLE_FILES=[['secim-gecesi.jpg','Görsel','3,2 MB','#FFEB69','2400×1600','JPG'],['roportaj-kisa.mp4','Video','48 MB','#A0E1E1','1080p · 1:12','MP4'],['stadyum-dron.jpg','Görsel','2,7 MB','#9FE870','1920×1080','JPG']];
  openFlow=key=>{ const cfg=this.FLOWS(key); const vals={}; cfg.steps.forEach(s=>s.fields.forEach(f=>{ if(!f.key) return; vals[f.key]=f.value!==undefined?f.value:f.type==='chips'||f.type==='upload'?[]:f.type==='swatch'?f.options[0]:f.type==='select'?f.options[0]:f.type==='range'?f.min:''; })); this.setState({gf:{key,step:1,vals,err:{},prog:0,phase:'form',closing:false,done:null}}); };
  gfSet=p=>this.setState(s=>({gf:{...s.gf,...p}}));
  gfVal=(k,v)=>this.setState(s=>({gf:{...s.gf,vals:{...s.gf.vals,[k]:v},err:{...s.gf.err,[k]:null}}}));
  gfClose=()=>{ const g=this.state.gf; if(g&&g.phase!=='done') Object.values(g.vals||{}).forEach(v=>{ if(Array.isArray(v)) v.forEach(x=>{ if(x&&x.key&&x.__f) r2Vazgec(x.key); }); });
    this.gfSet({closing:true}); setTimeout(()=>this.setState({gf:null}),280); };
  gfNext=()=>{
    const g=this.state.gf, cfg=this.FLOWS(g.key), st=cfg.steps[g.step-1], err={};
    st.fields.forEach(f=>{ if(!f.required) return; const v=g.vals[f.key]; if(f.type==='upload'){ if(!v.length) err[f.key]='En az bir dosya ekle.'; else if(v.some(x=>x.p<100)) err[f.key]='Yükleme bitene kadar bekle.'; } else if(Array.isArray(v)?!v.length:!(v||'').toString().trim()) err[f.key]=f.type==='cards'?'Bir seçenek seç.':'Bu alan zorunlu.'; });
    if(Object.keys(err).length){ this.gfSet({err}); return; }
    /* GERÇEK: adım denetimi (desteklenmeyen seçenek ya da geçersiz değer burada söylenir) */
    if(st.check){ const e2=st.check(g.vals)||{}; if(Object.keys(e2).length){ this.gfSet({err:e2}); return; } }
    if(g.step<cfg.steps.length){ this.gfSet({step:g.step+1,err:{}}); return; }
    /* GERÇEK: gönderim sunucuya gider (submit async olabilir; setDb yazıcılarının sonucu beklenir) */
    const calis=(async()=>{ this.__bekleyen=[]; let r; try{ r=await cfg.submit(this.state.gf.vals); }catch(e){ r={error:hataMetni(e)}; }
      const isler=this.__bekleyen||[]; this.__bekleyen=null; const son=await Promise.allSettled(isler);
      if(!(r&&r.error)&&son.some(x=>x.status==='rejected')) r={error:'Sunucu değişikliği kaydetmedi',sessiz:true}; return r; })();
    const bitir=r=>{ if(r&&r.error){ this.gfSet({phase:'form',step:Math.max(1,(this.state.gf.step||2)-1)}); if(!r.sessiz) this.toast('error','Kaydedilemedi',r.error); return; } this.gfSet({phase:'done',done:r}); this.yenile(); };
    if(cfg.processing){ this.gfSet({phase:'proc',prog:0}); cfg.processing.forEach((_,i)=>setTimeout(()=>this.gfSet({prog:i+1}),700*(i+1))); const bekle=new Promise(z=>setTimeout(z,700*cfg.processing.length+400)); Promise.all([calis,bekle]).then(([r])=>bitir(r)); }
    else calis.then(bitir);
  };
  /* GERÇEK: dosyalar seçilir ve R2'ye ("library/") yüklenir; kütüphaneye kayıt akış bitince (library_add) */
  pickFiles=key=>{ let inp; try{ inp=document.createElement('input'); }catch(e){ return; } inp.type='file'; inp.multiple=true; inp.accept=GORSEL_KABUL;
    inp.onchange=()=>this.dosyalariEkle(key,[...(inp.files||[])]); inp.click(); };
  /* 68: seçilen ya da sürüklenip bırakılan dosyalar aynı yoldan (denetim, yükleme, ilerleme) */
  dosyalariEkle=(key,secilen)=>{ const boyut=n=>n>=1048576?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(n/1024))+' KB';
    { if(!secilen.length||!this.state.gf) return;
      /* 64: imzanın reddedeceği dosya yüklenmeye çalışılmaz; neden dosya adıyla söylenir */
      const fs=secilen.filter(f=>{ const h=gorselDosyaHatasi(f,GORSEL_SINIRI.library); if(h) this.toast('error','Yüklenemez',f.name+': '+h); return !h; }); if(!fs.length) return;
      const items=fs.map((f,i)=>({id:Date.now()+'_'+i,name:f.name,kind:f.type.startsWith('image/')?'Görsel':f.type.startsWith('video/')?'Video':'Belge',size:boyut(f.size),c:renkSec(f.name),dim:'—',ext:(f.name.split('.').pop()||'').toUpperCase(),p:0,__f:f}));
      this.gfVal(key,[...this.state.gf.vals[key],...items]);
      items.forEach(async it=>{ const guncel=p=>{ const g=this.state.gf; if(!g) return; this.gfVal(key,g.vals[key].map(x=>x.id===it.id?{...x,...p}:x)); };
        try{ let w=null,h=null; if(it.__f.type.startsWith('image/')){ try{ const bm=await createImageBitmap(it.__f); w=bm.width; h=bm.height; if(bm.close) bm.close(); }catch(_){} }
          const {key:k}=await r2Yukle(it.__f,'library',it.__f.name,y=>guncel({p:Math.min(99,Math.round(y))}));
          guncel({p:100,key:k,mime:it.__f.type,bytes:it.__f.size,w,h,dim:w&&h?w+'×'+h:'—'}); }
        catch(e){ this.toast('error','Yüklenemedi',it.name+': '+hataMetni(e)); const g=this.state.gf; if(g) this.gfVal(key,g.vals[key].filter(x=>x.id!==it.id)); } }); }
  };
  img=null;
  openImg=c=>this.setState({img:{...c,leaving:false},kirp:null});
  closeImg=()=>{ if(!this.state.img) return; this.setState(s=>({img:{...s.img,leaving:true}})); setTimeout(()=>this.setState({img:null,kirp:null}),200); };
  /* Tur 61: tema hesaba kaydedilir (her cihazda aynı); uygulama ve koyu temadaki vurgu düzeltmesi lib/panel-gorunum.ts */
  setTheme=t=>{ this.setState({theme:t}); this.applyTheme(t); if(this.sb&&this.ben) temaKaydet(this.sb,t==='dark'?'koyu':'acik'); };
  applyTheme=t=>{ temaUygula(t==='dark'?'koyu':'acik'); };
  cmdVals(db,I){ const s=this.state; if(!s.cmdOpen) return {isOpen:false,open:()=>this.openCmd()};
    const q=(s.cmdQ||'').toLocaleLowerCase('tr').trim(), m=x=>!q||String(x||'').toLocaleLowerCase('tr').includes(q);
    const close=()=>this.setState({cmdOpen:false,cmdQ:''}); const go=(p,id)=>()=>{ close(); this.go(p,id); };
    const PAGES=[['Gösterge paneli','dashboard',null,'home'],['İstatistikler','stats',null,'chart'],['Haberler','news',null,'news'],['Haber ekle','newsNew',null,'plus'],['Kategoriler','topics',null,'tag'],['Yorumlar','comments',null,'comment'],['Şikâyetler','complaints',null,'flag'],['Medya','media',null,'image'],['Kullanıcılar','users',null,'user'],['Yazarlar','authors',null,'pen'],['Ajanslar','agencies',null,'agency'],['Ajans ekle','agencyNew',null,'plus'],['Ekip','team',null,'shield'],['Reklamlar','ads',null,'ads'],['Bildirimler','notifications',null,'bell'],['Bildirim kutusu','kutu',null,'bell'],['Mail','mail',null,'mail'],['Servisler','services',null,'link'],['Mobil uygulama','mobile',null,'phone'],['Kayıtlar','logs',null,'log'],['Profilim','profile',null,'user'],['Görünüm','appearance',null,'sliders']];
    const SET=[['Genel ayarlar','general','Site adı, iletişim'],['Marka','brand','Logo, font, renk'],['Dil','region','Diller ve çeviriler'],['SEO ve analiz','seo','Google Analytics, site haritası'],['Yorum ve üyelik','comments','Yorum onayı, küfür filtresi'],['Sosyal medya','social','Facebook, X, Instagram'],['E-posta ayarları','mail','Posta sunucusu, şablonlar'],['Güvenlik','security','2FA, oturum süresi'],['Politikalar','policies','KVKK, gizlilik'],['Depolama','storage','Cloudflare R2'],['Bakım modu','maint','Siteyi geçici kapat']];
    const it=(t,sub,icon,tint,fn)=>({t,s:sub,icon:I[icon]||icon,tint,go:fn,bg:'transparent'});
    const G=[];
    /* GERÇEK: öneriler role göre (yazar/reklam yalnız girebildiği sayfaları görür); ayarlar yalnız yönetici */
    const izinli=p=>this.izinliRota({page:p[1],id:p[2]},s.role).page===p[1];
    const pg=PAGES.filter(p=>izinli(p)&&m(p[0])).slice(0,q?6:5).map(p=>it(p[0],'Sayfa','',  'var(--kb-notr, #EDF0EA)',go(p[1],p[2]))).map((x,i)=>({...x,icon:I[PAGES.find(p=>p[0]===x.t)[3]]||I.home}));
    if(pg.length) G.push({title:'Sayfalar',items:pg});
    const st=(izin(this.ben,'ayar.yonet')?SET:[]).filter(x=>m(x[0])||m(x[2])).slice(0,q?6:4).map(x=>it(x[0],'Ayarlar · '+x[2],I.sliders,'#FFF1D1',go('settings','tab:'+x[1])));
    if(st.length) G.push({title:'Ayarlar',items:st});
    /* GERÇEK: haber, kişi ve yorum sunucuda aranır (yüklenmemiş kayıtlar da bulunur); yanıt gelene dek yüklü veriden */
    const sv=s.cmdS&&s.cmdS.q===(s.cmdQ||'').trim()?s.cmdS:null;
    if(q&&sv){ if(sv.haber.length) G.push({title:'Haberler',items:sv.haber.map(n=>it(n.title,[n.kat,n.durum].filter(Boolean).join(' · '),I.news,'var(--kb-yumusak, #E2F6D5)',go('newsDetail',n.id)))});
      if(sv.kisi.length) G.push({title:'Kişiler',items:sv.kisi.map(u=>it(u.name,[u.rolAd,u.email].filter(Boolean).join(' · '),I.user,renkSec(u.id),go(u.role==='author'?'authorDetail':'userDetail',u.id)))});
      const au=(db.authors||[]).filter(a=>m(a.name)).slice(0,3).map(a=>it(a.name,a.role,I.pen,a.color||'var(--kb-notr, #EDF0EA)',go('authorDetail',a.id))); if(au.length&&izin(this.ben,'ekip.yonet')) G.push({title:'Yazarlar',items:au});
      const ag=(db.agencies||[]).filter(a=>m(a.name)||m(a.short)).slice(0,3).map(a=>it(a.name,a.kind==='house'?'Kendi haber merkezi':'Ajans · imza: '+a.short,I.agency,a.color||'var(--kb-notr, #EDF0EA)',go('agencyDetail',a.id))); if(ag.length&&izin(this.ben,'ekip.yonet')) G.push({title:'Ajanslar',items:ag});
      if(sv.yorum.length) G.push({title:'Yorumlar',items:sv.yorum.map(c=>it('“'+c.text.slice(0,70)+'”',[c.ad,c.haber].filter(Boolean).join(' · '),I.comment,'#E6F0FF',go('newsComments',c.haberId)))}); }
    else if(q){ const nw=db.news.filter(n=>m(n.title)||m(n.spot)).slice(0,5).map(n=>it(n.title,((db.topics.find(t=>t.id===n.topic)||{}).name||'')+' · '+n.status,I.news,'var(--kb-yumusak, #E2F6D5)',go('newsDetail',n.id))); if(nw.length) G.push({title:'Haberler',items:nw});
      const us=db.users.filter(u=>m(u.name)||m(u.email)).slice(0,5).map(u=>it(u.name,u.email,I.user,u.color||'var(--kb-notr, #EDF0EA)',go('userDetail',u.id))); if(us.length) G.push({title:'Kullanıcılar',items:us});
      const au=db.authors.filter(a=>m(a.name)).slice(0,3).map(a=>it(a.name,a.role,I.pen,a.color||'var(--kb-notr, #EDF0EA)',go('authorDetail',a.id))); if(au.length) G.push({title:'Yazarlar',items:au});
      const ag=(db.agencies||[]).filter(a=>m(a.name)||m(a.short)).slice(0,3).map(a=>it(a.name,a.kind==='house'?'Kendi haber merkezi':'Ajans · imza: '+a.short,I.agency,a.color||'var(--kb-notr, #EDF0EA)',go('agencyDetail',a.id))); if(ag.length) G.push({title:'Ajanslar',items:ag});
      const cm=db.comments.filter(c=>m(c.text)).slice(0,5).map(c=>{ const n=db.news.find(x=>x.id===c.news)||{}; return it('“'+c.text.slice(0,70)+'”',(db.users.find(u=>u.id===c.user)||{}).name+' · '+(n.title||''),I.comment,'#E6F0FF',go('newsComments',c.news)); }); if(cm.length) G.push({title:'Yorumlar',items:cm}); }
    if(G[0]&&G[0].items[0]) G[0].items[0].bg='var(--kb-notr-acik, #F6F7F4)';
    return {isOpen:true,q:s.cmdQ||'',groups:G,empty:!!q&&!G.length&&!(s.cmdAriyor),close,onQ:e=>{ const v=e.target.value; this.setState({cmdQ:v}); this.cmdAra(v); },onKey:e=>{ if(e.key==='Escape') close(); if(e.key==='Enter'&&G[0]&&G[0].items[0]) G[0].items[0].go(); },open:()=>this.openCmd()}; }
  /* GERÇEK: komut paleti sunucu araması (0,3 sn bekleyip); yalnız rolün yetkili olduğu kaynaklar sorulur, hata sessizce boş */
  cmdAra(v){ clearTimeout(this.__cmdT); const t=String(v||'').trim(); if(t.length<2){ this.setState({cmdS:null,cmdAriyor:false}); return; }
    this.setState({cmdAriyor:true});
    this.__cmdT=setTimeout(async()=>{ const sb=this.sb; if(!sb) return; const sup=izin(this.ben,'kullanici.gor'), yaz=izin(this.ben,'haber.yaz',true), yor=izin(this.ben,'yorum.yonet');
      const ROL={reader:'Okur',author:'Yazar',editor:'Editör',admin:'Yönetici',reklam:'Reklam hesabı'};
      const [h,k,y]=await Promise.all([
        yaz?rpc(sb,'admin_panel_haberler',{p:{q:t,limit:5}}).catch(()=>null):null,
        sup?rpc(sb,'admin_kullanici_liste',{p:{q:t,durum:'tumu',sayfa:1,boyut:5,sira:'yeni'}}).catch(()=>null):null,
        yor?rpc(sb,'admin_yorum_liste',{p:{q:t,limit:5}}).catch(()=>null):null]);
      if(String(this.state.cmdQ||'').trim()!==t) return;
      this.setState({cmdAriyor:false,cmdS:{q:t,
        haber:((h&&h.satirlar)||[]).map(r=>({id:String(r.id),title:String(r.title||'').trim()||'(başlıksız)',kat:r.kategori||'',durum:r.status==='published'?'Yayında':r.status==='pending_review'?'Onay bekliyor':r.status==='draft'?'Taslak':r.status==='rejected'?'Reddedildi':r.status==='archived'?'Arşiv':''})),
        kisi:((k&&k.satirlar)||[]).map(r=>({id:String(r.id),name:String(r.display_name||'').trim()||r.username||'İsimsiz',email:r.email||'',role:r.role||'reader',rolAd:ROL[r.role]||''})),
        yorum:((y&&y.satirlar)||[]).map(r=>({text:String(r.body||''),ad:r.yazar||'Okur',haber:r.haber_baslik||'',haberId:String(r.haber_id||'')})).filter(c=>c.haberId)}}); },300); }
  openCmd(){ this.setState({cmdOpen:true,cmdQ:'',cmdS:null,cmdAriyor:false}); setTimeout(()=>{ const el=document.getElementById('g24-cmd'); if(el) el.focus(); },60); }
  /* GERÇEK: sunum modu sunucuda (yalnız gösterim); istemci sayı büyütmez (belge › taşınmayacaklar) */
  api={ demo:()=>null, dm:(n)=>n,
    rpc:(ad,arg)=>rpc(this.sb,ad,arg), sb:()=>this.sb, ben:()=>this.ben, yonetici:()=>izin(this.ben,'ayar.yonet'), izin:(k,kendi)=>izin(this.ben,k,kendi),
    yenile:(r)=>this.yenile(r), eylem:(ad,fn)=>{ if(fn) this.eylemler[ad]=fn; else delete this.eylemler[ad]; }, setTheme:t=>this.setTheme(t), role:()=>this.state.role, image:c=>this.openImg(c), flow:k=>this.openFlow(k), go:(...a)=>this.go(...a), toast:(...a)=>this.toast(...a), modal:c=>this.openModal(c), confirm:(...a)=>this.confirm(...a), flow:k=>this.openFlow(k), pushNews:(n,cb)=>this.pushNews(n,cb), agencyModal:(a,cb)=>this.agencyModal(a,cb), agencyCheck:(d,id)=>this.agencyCheck(d,id), agencyCreate:d=>this.agencyCreate(d), setDb:(...a)=>this.setDb(...a), ata:(p)=>this.dbAta(p), saveBar:c=>this.saveBar(c), davet:o=>this.davetAc(o), startOnboarding:()=>this.startOb(), icons:this.I };

  renderVals(){
    const s=this.state, I=this.I, db=s.db, page=s.route.page, m=s.modal;
    const sy=db.sayac||{}, pendingN=sy.haber||0, comN=sy.yorum||0, compN=sy.sikayet||0;
    const parent={pendingChange:'pending',newsAi:'news',newsVersion:'news',bots:'settings',serviceDetail:servisYeri(s.route.id).sayfa,commentGuard:'comments',newsStats:'news',newsLikes:'news',newsSaves:'news',newsComments:'news',sourceDetail:'services',sources:'services',sourceNew:'services',adAccount:'ads',newsDetail:'news',newsNew:'news',newsEdit:'news',userDetail:'users',userNew:'users',userEdit:'users',authorDetail:'authors',authorNew:'authors',agencyDetail:'agencies',agencyNew:'agencies',teamNew:'team',teamMember:'team',subscriptionStats:'subscription',subscriptionSettings:'subscription',sourceNew:'sources',subscriberDetail:'subscription',/* 55 */imtiyaz:'settings',notifyTypes:'notifications'}[page]||page;
    const G=[
      {id:'main',items:[['dashboard','Gösterge paneli','home'],['stats','İstatistikler','chart']]},
      {id:'content',title:'İçerik',items:[['pending','Onay bekleyenler','inbox',pendingN],['news','Haberler','news'],['showcase','Vitrin','star'],['subjects','Konular','archive'],['topics','Kategoriler','tag'],['comments','Yorumlar','comment',comN],['complaints','Şikâyetler','flag',compN],['media','Medya','image']]},
      {id:'people',title:'Kullanıcılar',items:[['users','Kullanıcılar','user'],['authors','Yazarlar','pen'],['agencies','Ajanslar','agency'],['team','Ekip','shield']]},
      {id:'system',title:'Sistem',items:[['qr','QR kodlar','qr'],['ads','Reklamlar','ads'],['notifications','Bildirimler','bell'],['subscription','Abonelik','card'],['mail','Mail','mail',db.unreadMail],['blocks','Erişim','globe'],['settings','Ayarlar','sliders'],['services','Servisler','link'],['mobile','Mobil uygulama','phone'],['logs','Kayıtlar','log']]},
      {id:'adv',title:'Süper admin',items:[['presentation','Sunum modu','tv']]},
    ];
    const AUTH=['dashboard','news','pending','comments','media','mail','profile'];
    /* yama 315: menü izinlerden süzülür (yetkisi olmayan sayfa görünmez; sunucu yine reddeder) */
    /* 64: reklam hesabında posta kutusu varsa (davette kurumsal e-posta açtıysa) Mail menüde */
    const Gv=menuSuz(s.role==='advertiser'?[{id:'main',items:[['ads','Reklamlarım','ads'],...(db.postaVar?[['mail','Mail','mail',db.unreadMail]]:[])]}]:s.role==='author'?[{id:'main',items:[['dashboard','Gösterge paneli','home']]},{id:'content',title:'Benim alanım',items:[['news','Haberlerim','news'],['comments','Yorumlar','comment',comN],['media','Medya','image'],...(db.postaVar?[['mail','Mail','mail',db.unreadMail]]:[])]}]:G, this.ben&&this.ben.izinler);
    const groups=Gv.map((g,gi)=>{ const open=!s.closed[g.id]; return {hasTitle:!!g.title,title:g.title,open,rot:open?'0deg':'-90deg',pt:gi===0?'0px':'16px',
      toggle:()=>this.setState(x=>({closed:{...x.closed,[g.id]:!x.closed[g.id]}})),
      items:g.items.map(([id,label,ic,badge])=>({label,icon:I[ic],go:()=>this.go(id),bg:parent===id?'var(--kb-yumusak, #E2F6D5)':'transparent',fg:parent===id?'var(--kb-ana, #163300)':'#454745',fw:parent===id?600:500,hasBadge:!!badge,badge}))}; });
    const btn=(label,fn,primary,icon,danger,koyu)=>({label:icon?'':label,title:label,fn,bg:koyu?'#0E0F0C':danger?'#FBE6E7':primary?'var(--kb-vurgu, #9FE870)':'var(--kb-notr, #EDF0EA)',fg:koyu?'#fff':danger?'#CB272F':'var(--kb-ana, #163300)',hasIcon:!!icon,icon:icon||'',pad:icon?'0':'0 24px'});
    const back=(label,p,id)=>({hasBack:true,backLabel:label,back:()=>this.go(p,id)});
    const findName=(arr,id)=>(db[arr].find(x=>x.id===id)||{}).name||'';
    const M={
      dashboard:(()=>{ const hr=new Date().getHours(), nm=(this.ben&&this.ben.ilk)||''; const g=hr<5?'İyi geceler':hr<11?'Günaydın':hr<17?'İyi günler':hr<22?'İyi akşamlar':'İyi geceler';
        const L=hr<5?['Gece nöbetindeki haberler sende emanet.','Şehir uyurken gündem uyumuyor.']:hr<11?['Kahveni al, gündem seni bekliyor.','Bugünün ilk manşeti senden çıksın.']:hr<17?['Gündem tam gaz, sen de öyle.','Öğle sonrası okurlar en meraklı hâlinde.']:hr<22?['Akşam bülteni için güzel bir zaman.','Günün özetini okurlar bekliyor.']:['Yarının manşetleri şimdiden şekilleniyor.','Gece yayını için sakin bir an.'];
        return {title:g+', '+nm,sub:(()=>{ /* site adının bulunma eki okunuşa göre (’de/’da/’te/’ta); boş kurulumda ad yok */ const sa=String(db.settings.siteName||'').trim();
          return L[new Date().getDate()%L.length]+' '+(sa?sa+bulunmaEki(sa)+' bugün neler oluyor, aşağıda.':'Bugün neler oluyor, aşağıda.'); })(),actions:[]}; })(),
      stats:{title:'İstatistikler',sub:'Okuyucu, trafik ve içerik performansı.',actions:[btn('Raporu indir',()=>{ const f=this.eylemler.istatistikRaporu; if(f) f(); else this.toast('info','Rapor hazırlanıyor','Veriler yüklenince yeniden dene.'); })]},
      pending:{title:'Onay bekleyenler',sub:pendingN+' haber yayına çıkmak için onayını bekliyor.'},
      /* 64: bekleyen değişikliğin sayfası */
      pendingChange:{title:'Yazarın değişikliği',sub:'',...back('Onay bekleyenler','pending')},
      newsAi:{title:'',sub:'',actions:[]}, newsVersion:{title:'',sub:'',actions:[]},
      news:{title:'Haberler',sub:(()=>{ const SY=db.haberSayac||{}; return Number(SY.tumu||0).toLocaleString('tr-TR')+' haber · '+Number(SY.yayinda||0).toLocaleString('tr-TR')+' yayında'; })(),actions:[btn('Haber ekle',()=>this.go('newsNew'),true)]},
      newsDetail:(()=>{ const nw=db.news.find(x=>x.id===s.route.id)||{}; const pub=nw.status==='Yayında', yon=izin(this.ben,'haber.yayinla');
        /* GERÇEK: eylemler sunucuda (haberEylem); yazar yalnız düzenler.
           51: Düzenle simge (silmenin yanında); göz simgesi yayındaki haberi sitede yeni sekmede açar */
        const sk=(()=>{ try{ const u=String((window.__KB_CONFIG||{}).siteUrl||''); return /^https?:\/\//i.test(u)?u.replace(/\/+$/,''):''; }catch(e){ return ''; } })();
        const gor=pub&&nw.slug&&sk?[btn('Sitede gör',()=>{ window.open(sk+'/haber/'+encodeURIComponent(nw.slug),'_blank','noopener,noreferrer'); },false,'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z')]:[];
        const duz=btn('Düzenle',()=>this.go('newsEdit',nw.id),true,'M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 6.5l3 3');
        /* 78: haberin yapay zekâ sayfası — değerleri gör, düzenle, elle ekle ya da işlet */
        const yz=nw.id&&izin(this.ben,'haber.yaz')?[btn('Yapay zekâ',()=>this.go('newsAi',nw.id),false,'M12 3l1.9 4.7L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6-4.6-1.9 4.6-1.8zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z')]:[];
        /* 74: Vitrin — ana sayfa, haberin kategorisi ve şehri tek pencerede (HaberVitrinPenceresi); yalnız vitrin.yonet */
        const vt=nw.id&&izin(this.ben,'vitrin.yonet')?[btn('Vitrin',()=>this.setState({vitrinHaber:nw.id}))]:[];
        return {title:'Haber detayı',sub:'Performans, medya ve yorumlar.',...back(yon?'Haberler':'Haberlerim','news'),actions:!nw.id?[]:yon?[
          ...vt,
          btn(pub?'Yayından kaldır':'Yayınla',()=>{ if(pub) this.confirm('Yayından kaldırılsın mı?','','Yayından kaldır',()=>haberKaldir(this.api,nw),'neutral'); else haberYayinla(this.api,nw); }),
          ...gor, ...yz, duz,
          btn('Haberi sil',()=>this.confirm('Haber silinsin mi?','','Sil',()=>{ this.go('news'); haberSil(this.api,nw); }),false,'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',true)]:[...vt,...gor,...yz,duz]}; })(),
      newsNew:{title:'Haberler',sub:''}, newsEdit:{title:'Haberler',sub:''},
      showcase:{title:'Vitrin',sub:'Ana sayfanın, kategorilerin ve şehirlerin en başındaki haberler.',actions:[]},subjects:{title:'Konular',sub:'Olayların ve kişilerin haberleri, fotoğrafları, videoları ve ses kayıtları.',actions:[]},
      topics:{title:'Kategoriler',sub:db.topics.length+' kategori · menü, kapak ve SEO ayarları',actions:[btn('Kategori ekle',()=>this.go('topics','new'),true)]},
      sources:{title:'Haber kaynakları',sub:'Ajanslar, RSS akışları ve API bağlantıları.',actions:[btn('Kaynak ekle',()=>this.go('sourceNew'),true)]},
      sourceNew:{title:'Haber kaynakları',sub:''},
      comments:{title:'Yorumlar',sub:comN+' yorum onay bekliyor.'},
      commentGuard:{title:'Yorum ayarları',sub:'Yasaklı kelimeler, bot koruması, hız sınırları ve susturulan okurlar.',actions:[],...back('Yorumlar','comments')},
      complaints:{title:'Şikâyetler',sub:compN+' açık şikâyet.'},
      media:{title:'Medya',sub:'Görseller, videolar ve belgeler.',actions:[btn('Dosya yükle',()=>this.toast('success','3 dosya yüklendi','Medya kütüphanesine eklendi.'),true)]},
      /* 47: "Kullanıcı ekle" kaldırıldı — okur hesabı panelden açılmaz (son adımda yalnız bilgi veriyordu); okurlar sitede kayıt olur, ekip için Ekip › Davet */
      users:{title:'Kullanıcılar',sub:Number(db.okurToplam!=null?db.okurToplam:db.users.length).toLocaleString('tr-TR')+' kayıtlı okur · okurlar sitede kayıt olur',actions:[]},
      userDetail:{title:'Kullanıcı',sub:'Profil, etkinlik, güvenlik ve hesap.',...back('Kullanıcılar','users')},
      userNew:{title:'Kullanıcılar',sub:''},
      userEdit:{title:'Kullanıcıyı düzenle',sub:findName('users',s.route.id),...back('Profile dön','userDetail',s.route.id)},
      authors:{title:'Yazarlar',sub:db.authors.length+' yazar ve muhabir',actions:[btn('Yazar ekle',()=>this.go('authorNew'),true)]},
      authorDetail:{title:'Yazar',sub:'Profil, haberler, yetkiler, e-posta hesabı ve güvenlik.',...back('Yazarlar','authors')},
      authorNew:{title:'Yazarlar',sub:''},
      agencies:{title:'Ajanslar',sub:'Kendi haber merkezin ve '+(db.agencies||[]).filter(a=>a.kind!=='house').length+' ajans. Yazarı olmayan her haber bu hesaplardan birinin imzasını taşır.',actions:[btn('Ajans ekle',()=>this.go('agencyNew'),true)]},
      agencyNew:{title:'Ajanslar',sub:''},
      agencyDetail:{title:'Ajans',sub:'Profil, bağlı kaynaklar ve haberler.',...back('Ajanslar','agencies')},
      team:{title:'Ekip',sub:'Panele erişimi olan kişiler, rolleri ve izinleri.',actions:[btn('Davet gönder',()=>this.go('teamNew'),true)]},
      teamNew:{title:'Ekip',sub:''},
      /* 51: ekip üyesi — kullanıcı ve yazar sayfasıyla aynı bileşen; geri Ekip'e */
      teamMember:{title:'Ekip üyesi',sub:'Profil, roller ve izinler, kurumsal e-posta ve güvenlik.',...back('Ekip','team')},
      qr:{title:'QR kodlar',sub:'Basılı materyaller için takip edilebilir bağlantılar.'},
      ads:{title:'Reklamlar',sub:'Reklam alanları ve performansları.'},
      notifications:{title:'Bildirimler',sub:'Anlık bildirimler, kurallar ve bildirim kutusu türleri.'},/* 55 */notifyTypes:{title:'Bildirim kutusu türleri',sub:'Her bildirimin kime ve hangi kanaldan gideceğini seç. Değişiklik anında kaydedilir.',...back('Bildirimler','notifications')},imtiyaz:{title:'İmtiyaz sahibi',sub:'Sitedeki sayfası ve künyedeki adı.',...back('Kurum ve künye','settings','tab:kurum')},kutu:{title:'Bildirim kutusu',sub:'Sana gelen bildirimler ve bildirim tercihlerin.'},
      subscriberDetail:{title:'Abone detayı',sub:'Tercihler, gönderimler ve hesap bağlantısı.',...back('Abonelik','subscription')},
      subscription:{title:'Bülten aboneliği',sub:'E-posta bültenine kayıtlı okurlar ve tercihleri.'},
      /* 51: Abonelik › İstatistikler (özet kartından açılır) */
      subscriptionStats:{title:'Abonelik istatistikleri',sub:'Aboneler, hareket, teslim ve tercihler.',...back('Abonelik','subscription')},
      /* 68: bülten aboneliğinin bütün ayarları (Abonelik sayfasındaki koyu dişli düğme) */
      subscriptionSettings:{title:'Abonelik ayarları',sub:'Gönderim, bülten içeriği, kayıt ve sınırlar.',...back('Abonelik','subscription')},
      mail:{title:'Kurumsal e-posta',sub:'Kendi posta sunucumuz. Herkes yalnızca kendi kutusunu görür.'},
      /* 66: Erişim — ziyaretçiler, şu an sitede, engeller (sayfanın kendi başlıkları; açıklama yok) */
      blocks:{title:'Erişim',sub:''},
      settings:{title:'Ayarlar',sub:'Kimlik, marka, SEO, üyelik, güvenlik ve bakım.'},
      sourceDetail:{title:'Haber kaynağı',sub:'Gelen haberler, istatistikler ve ayarlar.',...back('Servisler','services')},
      newsStats:{title:'Haber istatistikleri',sub:'Okunma, kaynaklar, cihazlar ve okuma derinliği.',...back('Haber detayı','newsDetail',s.route.id)},
      newsLikes:{title:'Beğenenler',sub:'Bu haberi beğenen okurlar.',...back('Haber detayı','newsDetail',s.route.id)},
      newsSaves:{title:'Kaydedenler',sub:'Bu haberi kaydeden okurlar.',...back('Haber detayı','newsDetail',s.route.id)},
      newsComments:{title:'Yorumlar',sub:'Bu habere yapılan yorumlar.',...back('Haber detayı','newsDetail',s.route.id)},
      adAccount:{title:'Reklam hesabı',sub:'Tarih aralığına göre reklamlar ve istatistikler.',...back('Reklamlar','ads')},
      serviceDetail:{title:s.route.id==='ai'?'Yapay zekâ':'Servis',sub:'Sağlayıcılar, istatistikler ve ayarlar.',...(()=>{ const y=servisYeri(s.route.id); return back(y.ad,y.sayfa,y.id); })()},
      services:{title:'Servisler',sub:'Haber kaynakları, içerik servisleri ve yapay zekâ. Altyapı (depolama, e-posta, push, IP) Ayarlar’da.'},
      mobile:{title:'Mobil uygulama',sub:'iOS ve Android sürümleri, zorunlu güncelleme ve içerik.'},
      presentation:{title:'Sunum modu',sub:'Sunum ve demolar için panelde örnek istatistikler.'},
      bots:{title:'Arka plan görevleri',sub:'Haber botu, yapay zekâ, bülten, bildirim dağıtımı ve depo temizliği.',...back('Ayarlar › Altyapı','settings','tab:altyapi')},
      logs:{title:'Kayıtlar',sub:'Panelde kim, ne zaman, ne yaptı.',actions:[btn('CSV dışa aktar',()=>this.eylemler.kayitCsv?this.eylemler.kayitCsv():this.toast('info','Kayıtlar yükleniyor'))]},
      /* 67: "Kurulumu tekrar başlat" kaldırıldı (sihirbaz yalnız ilk kurulumda, sunucunun kararıyla açılır: admin_sihirbaz_goster) */
      profile:{title:'Profilim',sub:'Hesap bilgilerin, güvenlik ve oturumlar.',actions:[]},
      /* 66: Profil › Görünüm ayrı sayfa */
      appearance:{title:'Görünüm',sub:'',...back('Profilim','profile')},
    };
    const FL=k=>()=>this.openFlow(k);
    M.topics.actions=[btn('Kategori ekle',()=>this.go('topics','new'),true)]; { const _r=this.state.route; if(_r.page==='comments'&&_r.id&&db.comments.some(c=>c.id===_r.id)) M.comments={...M.comments,...back('Yorumlar','comments'),title:'',sub:'',actions:[]}; } { const _r=this.state.route, _tp=_r.page==='topics'&&_r.id&&_r.id!=='new'?db.topics.find(x=>x.id===_r.id):null; if(_tp) M.topics={...M.topics,...back('Kategoriler','topics'),title:'',sub:'',actions:[]}; } M.qr.actions=[btn('QR oluştur',FL('qr'),true)]; M.ads.actions=[];
    /* 51: "Abonelere bülten gönder" kalktı (Mail sayfasına gidiyordu; bülten abonenin seçtiği saatte kendiliğinden gider) */
    /* 68: koyu dişli (etiketsiz, "Abone ekle" ile aynı boy) → Abonelik ayarları */
    M.subscription.actions=[btn('Abonelik ayarları',()=>this.go('subscriptionSettings'),false,'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',false,true),btn('Abone ekle',FL('subscriber'),true)]; M.notifications.actions=[]; M.blocks.actions=[btn('Engel ekle',FL('block'),true)]; /* 66: ziyaretçi ayrıntısı (/erisim/<cihaz>): geri, başlık sayfanın */ { const _r=this.state.route; if(_r.page==='blocks'&&_r.id&&!['engeller','oneriler','ayarlar'].includes(_r.id)) M.blocks={...M.blocks,...back('Erişim','blocks'),title:'',sub:'',actions:[]}; } /* yama 313: arka plan görevleri sabit; ölü "Bot ekle" düğmesi yok */ M.bots.actions=[]; M.media.actions=[btn('Dosya yükle',FL('media'),true)];
    const meta={hasBack:false,actions:[],...(M[page]||{title:'',sub:''})};
    const g=s.gf; let gf={};
    if(g){
      const cfg=this.FLOWS(g.key), labels=[...cfg.labels,'Bitti'], cur=g.phase==='form'?g.step:labels.length, v=g.vals;
      const disp=(f)=>{ const x=v[f.key]; if(f.type==='toggle') return x?'Açık':'Kapalı'; if(f.type==='upload') return x.length+' dosya'; if(Array.isArray(x)) return x.join(', ')||'—'; if(f.type==='range') return (f.unit||'')+x; if(f.type==='swatch') return '●'; if(f.type==='sehir') return x||'Tüm Türkiye'; return x||'—'; };
      gf={heading:cfg.heading,anim:g.closing?'flowOut .28s ease forwards':'flowIn .5s cubic-bezier(.2,.8,.2,1) both',isForm:g.phase==='form',isProc:g.phase==='proc',isDone:g.phase==='done',canBack:g.phase==='form'&&g.step>1,
        nextLabel:g.step===cfg.steps.length?cfg.submitLabel:'Devam',doneTitle:g.done?.title,doneSub:g.done?.sub,hasQr:!!(g.done&&g.done.qr),noQr:!(g.done&&g.done.qr),qr:(()=>{ const q=g.done&&g.done.qr; if(!q) return {}; const link=siteKok()+'/q/'+(q.kod||q.id), full='https://'+link, p=window.QRPATH?window.QRPATH(full):{d:'',vb:'0 0 33 33'}; return {d:p.d,vb:p.vb,color:q.color||'#163300',link,download:()=>{ if(!window.QRDOWNLOAD) return this.toast('error','İndirilemedi','Sayfayı yenileyip tekrar dene'); window.QRDOWNLOAD(full,q.name,q.color,'png').then(f=>this.toast('success','QR indirildi',f)).catch(()=>this.toast('error','İndirilemedi','Tarayıcı indirmeye izin vermedi')); },copy:()=>{ const ok=()=>this.toast('success','Bağlantı kopyalandı',link), no=()=>this.toast('error','Kopyalanamadı',full); try{ navigator.clipboard.writeText(full).then(ok,no); }catch(e){ no(); } }}; })(),
        stp:this.dots(cfg.labels,g.phase==='form'?g.step:cfg.labels.length,g.phase==='done',g.phase==='proc'?'Hazırlanıyor…':''),
        bar:labels.map((label,i)=>({label,w:i+1<cur||g.phase==='done'?'100%':i+1===cur?'50%':'0%',fw:i+1===cur?700:500,c:i+1<=cur?'var(--kb-ana, #163300)':'#6A6C6A'})),
        checks:(cfg.processing||[]).map((label,i)=>({label,done:g.prog>i,active:g.prog===i,o:g.prog>=i?1:.4,bg:g.prog>i?'var(--kb-vurgu, #9FE870)':'var(--kb-notr, #EDF0EA)'})),
        steps:g.phase!=='form'?[]:cfg.steps.map((st,si)=>({icon:si===0?(({topic:'/assets/3d/target.webp',qr:'/assets/3d/search.webp',ad:'/assets/3d/convert.webp',ads:'/assets/3d/convert.webp',notif:'/assets/3d/plane.webp',block:'/assets/3d/lock.webp',bot:'/assets/3d/satellite.webp',subscriber:'/assets/3d/heart.webp'})[g.key]||'/assets/3d/gear.webp'):'',hasIcon:si===0&&st.fields.length<=4,active:si+1===g.step,title:st.title,sub:st.sub,hasSub:!!st.sub,fields:si+1!==g.step?[]:st.fields.map(f=>{ const t=f.type, val=v[f.key], e=g.err[f.key];
          const o={label:f.label,hasLabel:!!f.label,placeholder:f.placeholder||'',hint:f.hint,hasHint:!!f.hint,hasErr:!!e,err:e,border:e?'#CB272F':'#C9CCC5',value:val,
            isInput:['text','email','date'].includes(t),inputType:t==='date'?'date':'text',isArea:t==='area',isSelect:t==='select',isSeg:t==='seg',isCards:t==='cards',isChips:t==='chips',isSwatch:t==='swatch',isToggle:t==='toggle',isRange:t==='range',isUpload:t==='upload',isSummary:t==='summary',
            /* 51: şehir alanı (panelin ortak şehir penceresi; adla) */
            isSehir:t==='sehir',sehirDegis:ad=>this.gfVal(f.key,ad||''),
            onChange:ev=>this.gfVal(f.key,t==='range'?+ev.target.value:ev.target.value),options:f.options,min:f.min,max:f.max,step:f.step||1,display:(f.unit||'')+val};
          if(t==='seg') o.opts=f.options.map(x=>({label:x,pick:()=>this.gfVal(f.key,x),bg:val===x?'var(--kb-ana, #163300)':'transparent',fg:val===x?'#fff':'var(--kb-ana, #163300)'}));
          if(t==='cards') o.opts=f.options.map(([x,desc,ic])=>{ const on=val===x; return {label:x,desc,icon:I[ic],on:on?1:0,border:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-acik, #F6FBF1)':'#fff',iconBg:on?'var(--kb-vurgu, #9FE870)':'var(--kb-notr, #EDF0EA)',radio:on?'var(--kb-ana, #163300)':'#C9CCC5',pick:()=>this.gfVal(f.key,x)}; });
          if(t==='chips') o.opts=f.options.map(x=>{ const on=val.includes(x); return {label:x,bg:on?'var(--kb-ana, #163300)':'var(--kb-notr, #EDF0EA)',fg:on?'#fff':'var(--kb-ana, #163300)',dot:on?'var(--kb-vurgu, #9FE870)':'#fff',ck:on?1:0,pick:()=>this.gfVal(f.key,on?val.filter(y=>y!==x):[...val,x])}; });
          if(t==='swatch') o.opts=f.options.map(c=>({c,ring:val===c?'var(--kb-ana, #163300)':'transparent',pick:()=>this.gfVal(f.key,c)}));
          if(t==='toggle'){ o.tLabel=f.tLabel; o.desc=f.desc; o.track=val?'var(--kb-ana, #163300)':'#C9CCC5'; o.x=val?'20px':'0px'; o.toggle=()=>this.gfVal(f.key,!val); }
          if(t==='upload'){ o.pickFiles=()=>this.pickFiles(f.key);
            /* 68: sürükle-bırak (seçimle aynı yol); sürüklerken alan işaretlenir */
            const ust=this.state.birakAlan===f.key;
            o.over=e=>{ if(![...((e.dataTransfer||{}).types||[])].includes('Files')) return; e.preventDefault(); if(!ust) this.setState({birakAlan:f.key}); };
            o.leave=e=>{ if(e.currentTarget.contains(e.relatedTarget)) return; this.setState({birakAlan:null}); };
            o.drop=e=>{ if(![...((e.dataTransfer||{}).types||[])].includes('Files')) return; e.preventDefault(); this.setState({birakAlan:null}); this.dosyalariEkle(f.key,[...((e.dataTransfer||{}).files||[])]); };
            o.zoneBg=ust?'var(--kb-acik, #F2FAEC)':'var(--kb-notr-acik, #F6F7F4)'; if(ust) o.border='var(--kb-ana, #163300)';
            o.files=val.map(u=>({...u,w:u.p+'%',status:u.p<100?'%'+u.p:u.size,barC:u.p<100?'var(--kb-ana, #163300)':'var(--kb-vurgu, #9FE870)',remove:()=>this.gfVal(f.key,v[f.key].filter(y=>y.id!==u.id))})); }
          if(t==='summary') o.rows=cfg.steps.flatMap((ss,k)=>ss.fields.filter(ff=>ff.key&&ff.type!=='summary').map(ff=>({k:ff.label||ff.tLabel,v:disp(ff),edit:()=>this.gfSet({step:k+1})})));
          return o; })}))};
    }
    const owner={pendingChange:'degisiklik',newsAi:'haberAi',newsVersion:'surum',blocks:'erisim',commentGuard:'guard',dashboard:'insights',stats:'insights',pending:'news',news:'news',newsDetail:'news',newsNew:'news',newsEdit:'news',showcase:'vitrin',subjects:'konular',topics:'content',sources:'content',sourceNew:'content',sourceDetail:'content',comments:'content',complaints:'content',media:'content',users:'people',userDetail:'people',userNew:'people',userEdit:'people',authors:'people',authorDetail:'people',authorNew:'people',agencies:'people',agencyDetail:'people',agencyNew:'people',team:'people',teamNew:'people',teamMember:'people',/* 55 */imtiyaz:'imtiyaz',notifyTypes:'notifyTypes',mail:'mail',services:'servisler',serviceDetail:'services',ads:'ads',adAccount:'ads',notifications:'notify',kutu:'kutu',newsStats:'ninsight',newsLikes:'ninsight',newsSaves:'ninsight',newsComments:'ninsight'}[page]||'system';
    const b=s.bar;
    const tone=m?.tone||'neutral', mv=s.mvals;
    const md=m?{...m,hasBody:!!m.body,hasFields:!!(m.fields&&m.fields.length),icon:m.icon||I.question,
      iconBg:tone==='danger'?'#FBE6E7':'var(--kb-yumusak, #E2F6D5)',iconFg:tone==='danger'?'#CB272F':'var(--kb-ana, #163300)',
      btnBg:tone==='danger'?'#CB272F':'var(--kb-vurgu, #9FE870)',btnFg:tone==='danger'?'#fff':'var(--kb-ana, #163300)',
      overlayAnim:s.modalLeaving?'fadeOut .2s ease forwards':'fadeIn .2s ease both',cardAnim:s.modalLeaving?'modalOut .2s ease forwards':'modalIn .32s cubic-bezier(.2,.9,.3,1.1) both',
      fields:(m.fields||[]).map(f=>{ const t=f.type||'text'; const set=val=>this.setState(x=>({mvals:{...x.mvals,[f.key]:val},merr:{...x.merr,[f.key]:null}}));
        return {...f,isText:t==='text'||t==='email'||t==='password',inputType:t==='password'?'password':'text',autoComplete:t==='password'?'new-password':undefined,isArea:t==='area',isSelect:t==='select',isSeg:t==='seg',isChecks:t==='checks',checks:t==='checks'?(f.options||[]).map(o=>{ const arr=mv[f.key]||[], on=arr.includes(o); return {label:o,on,bd:on?(tone==='danger'?'#CB272F':'var(--kb-ana, #163300)'):'#C9CCC5',bg:on?(tone==='danger'?'#CB272F':'var(--kb-ana, #163300)'):'#fff',o:on?1:0,toggle:()=>set(on?arr.filter(x=>x!==o):[...arr,o])}; }):[],value:mv[f.key]??'',onChange:e=>set(e.target.value),
          hasErr:!!s.merr[f.key],err:s.merr[f.key],border:s.merr[f.key]?'#CB272F':'#C9CCC5',
          segs:(f.options||[]).map(o=>({label:o,pick:()=>set(o),bg:mv[f.key]===o?'var(--kb-ana, #163300)':'transparent',fg:mv[f.key]===o?'#fff':'var(--kb-ana, #163300)'}))}; })}:{};
    const o=s.ob;
    const _x=0;
    const tIcon={success:I.check,error:I.x,info:I.info}, /* 62: başarı ve hata anlamlı renkte (panel rengi kırmızı ya da sarı olsa da karışmaz); bilgi panel renginde */ tBg={success:'var(--kb-basari-vurgu, #9FE870)',error:'#FFB3B6',info:'#fff'}, tFg={success:'var(--kb-basari-yazi, #163300)',error:'#A11F26',info:'var(--kb-ana, #163300)'};
    return {
      siteName:db.settings.siteName, groups, meta, route:s.route, db, api:this.api,
      pdOpen:!!s.pd, pdNews:s.pd||{}, pdClose:()=>this.setState({pd:null}), pdSend:async v=>{ const n=this.state.pd; this.setState({pd:null}); if(!n) return;
        /* GERÇEK: admin_haber_bildirim_gonder (kitle: kategori/şehir kimlikleri, platform) */
        /* 66: sonuç sunucunun sayımıyla (tahmin değil); kimseye gitmediyse sebebi */
        try{ const r=await rpc(this.sb,'admin_haber_bildirim_gonder',{p_article_id:n.id,p:{baslik:v.title||null,metin:v.body||null,kitle:v.kitle||{}}})||{}; const h=Number(r.hedef||0);
          if(r.zamanli) this.toast('success','Bildirim planlandı','Haber yayınlanınca gider · '+v.target);
          else if(h>0) this.toast('success','Bildirim gönderiliyor',h.toLocaleString('tr-TR')+' cihaz · '+v.target);
          else this.toast('error','Bildirim kimseye gitmedi',r.uyari||'Bildirim alabilecek cihaz yok');
          this.yenile(); }
        catch(e){ this.toast('error','Bildirim gönderilemedi',hataMetni(e)); } },
      loggedOut:!!s.loggedOut, lgSite:db.settings.siteName||'', lgDurum:s.lgDurum||null, loginDone:async r=>{ await this.baslat(); if(!this.ben) return;
        if(r&&r.how==='backup'){ this.go('profile'); this.toast('info','İki adımlı doğrulama kapandı','Yedek kodla girdin. Güvenlik bölümünden doğrulamayı yeniden kur.'); return; }
        this.toast('success','Hoş geldin, '+(this.ben.ilk||this.ben.ad)); },
      show:s.hazir[page+'|'+(s.route.id||'')]?{[owner]:true}:{}, /* GERÇEK: sayfa verisi gelene dek iskelet */ yukleniyor:s.oturum==='acik'&&!s.hazir[page+'|'+(s.route.id||'')], showHead:page!=='mail'&&page!=='newsAi'&&page!=='newsVersion'&&!!s.hazir[page+'|'+(s.route.id||'')], rolDegistir:false, cmd:this.cmdVals(db,I), pm:{open:!!s.pmOpen,toggle:()=>this.setState(x=>({pmOpen:!x.pmOpen})),close:()=>this.setState({pmOpen:false}),profile:()=>{ this.setState({pmOpen:false}); this.go('profile'); },track:s.theme==='dark'?'var(--kb-ana, #163300)':'#C9CCC5',x:s.theme==='dark'?'16px':'0px',theme:()=>this.setTheme(s.theme==='dark'?'light':'dark'),temaVar:false,logout:()=>{ this.setState({pmOpen:false}); this.confirm('Çıkış yapılsın mı?','','Çıkış yap',()=>{ this.cikis(); },'neutral'); }}, isDashPage:false, mm:{label:db.settings.maintenance?'Açık':'Kapalı',dot:db.settings.maintenance?'#DF8700':'var(--kb-vurgu, #9FE870)',bg:db.settings.maintenance?'#FFF1D1':'#fff',bd:db.settings.maintenance?'#F5E6C4':'#E8EAE5',track:db.settings.maintenance?'var(--kb-ana, #163300)':'#C9CCC5',x:db.settings.maintenance?'16px':'0px'}, toggleMaintMini:()=>{ if(db.settings.maintenance){ this.setDb('settings',x=>({...x,maintenance:false})); this.toast('success','Bakım modu kapatıldı','Site yeniden yayında.'); } else this.confirm('Bakım modu açılsın mı?','','Bakım modunu aç',()=>{ this.setDb('settings',x=>({...x,maintenance:true})); this.toast('info','Bakım modu açık'); },'neutral'); }, showWrap:page!=='mail'&&page!=='newsAi'&&page!=='newsVersion', isAuthor:s.role==='author',notAdv:s.role!=='advertiser', me:this.ben?benMe(this.ben,this.kurucu):{i:'',n:'',bg:'var(--kb-notr, #EDF0EA)',r:''},
      nav:{open:!!s.navOpen,attr:s.navOpen?'1':'0',toggle:()=>this.setState(x=>({navOpen:!x.navOpen})),close:()=>this.setState({navOpen:false})},
      /* yama 312 (denetim S-02): sunum modu açıkken her sayfada kalıcı uyarı — ölçekli sayı gerçek sanılmasın */
      sunumUyari:izin(this.ben,'sunum.yonet')&&!!(db.settings&&db.settings.__sunum)&&page!=='presentation', sunumKapat:()=>this.go('presentation'),
      roleOpts:[['super','Süper admin'],['author','Yazar'],['advertiser','Reklam']].map(([k,label])=>({label,bg:s.role===k?'var(--kb-ana, #163300)':'transparent',fg:s.role===k?'#fff':'#454745',pick:()=>{ this.setState({role:k}); if(k==='author'&&!['dashboard','news','newsNew','newsEdit','newsDetail','comments','media','mail','profile'].includes(s.route.page)) this.go('dashboard'); if(k==='advertiser') this.go('ads'); this.toast('info',{author:'Yazar görünümü',advertiser:'Reklam hesabı görünümü',super:'Süper admin görünümü'}[k],{author:'Panel, yetkisi kısıtlı bir yazarın göreceği hâliyle gösteriliyor.',advertiser:'Yalnızca kendi dikey reklamlarını görür ve yönetir.',super:'Tüm bölümler açık.'}[k]); }})), maint:db.settings.maintenance, demoOn:!!(db.settings&&db.settings.sunumOn), goDemo:()=>this.go('presentation'),
      goSettings:()=>this.go('settings'), goNewsNew:()=>this.go('newsNew'), goNotifications:()=>this.go('notifications'), goProfile:()=>this.go('profile'),
      /* 30x: gizliyken görünmez ve odaklanamaz (ekran dışında kalan düğmeler Tab ve ekran okuyucuya açıktı); kayma hareketi bitince gizlenir */
      bar:{y:b?'0':'160%',o:b?1:0,pe:b?'auto':'none',vis:b?'visible':'hidden',visGec:b?'0s':'.5s',label:b?(b.label||((b.count||1)+' kaydedilmemiş değişiklik')):'',btn:s.saving?'Kaydediliyor':'Kaydet'},
      saving:s.saving, doSave:this.doSave, discard:this.discard,
      /* 55: kırpma açıkken görsel penceresi gizli (üst üste iki pencere olmasın); kırpma bitince yeni görselle geri gelir */
      modalOpen:!!m&&!s.modalLeaving, md, imgOpen:!!s.img&&!s.kirp, closeImg:this.closeImg,
      /* 53: kırpma penceresi (görsel penceresinin üstünde); kırpılan görsel yüklenir, alana yazılır */
      kirpAcik:!!(s.kirp&&s.img), kirp:(()=>{ const k=s.kirp, c=s.img; if(!k||!c) return {}; return {dosya:k.dosya,bicim:c.kirp==='kapak'?'kapak':'daire',baslik:c.title||'Görsel',
        kapat:()=>this.setState({kirp:null}),
        onayla:(blob,uzanti)=>r2Yukle(blob,c.onek,(c.kirp==='kapak'?'kapak':'profil')+'.'+uzanti,undefined,c.hedef||undefined).then(y=>Promise.resolve(c.onChange&&c.onChange(y.url,y.key)).then(()=>{
            this.setState(x=>({kirp:null,...(x.img?{img:{...x.img,src:y.url}}:{})})); this.toast('success',(c.title||'Görsel')+' güncellendi'); },
          er=>{ r2Vazgec(y.key).catch(()=>{}); throw new Error('Kaydedilemedi: '+hataMetni(er)); })) }; })(), im:(()=>{ const c=s.img; if(!c) return {}; const has=!!c.src; return {title:c.title||'Görsel',sub:c.sub||'',src:c.src||'',has,empty:!has,round:c.shape==='circle',w:c.shape==='circle'?'220px':'100%',h:c.shape==='circle'?'220px':'240px',r:c.shape==='circle'?'999px':'24px',color:c.color||'var(--kb-notr, #EDF0EA)',initials:c.initials||'',
        canRemove:has&&!!c.onRemove,hasGallery:!!(c.gallery&&c.gallery.length),gallery:(c.gallery||[]).map(g=>({src:g,ring:c.src===g?'var(--kb-ana, #163300)':'transparent',pick:()=>{ c.onChange&&c.onChange(g); this.setState(x=>({img:{...x.img,src:g}})); }})),
        anim:c.leaving?'fadeOut .2s ease forwards':'fadeIn .2s ease both',card:c.leaving?'modalOut .2s ease forwards':'modalIn .32s cubic-bezier(.2,.9,.3,1.1) both',changeLabel:has?'Değiştir':'Yükle',
        /* GERÇEK: c.onek verilmişse dosya R2'ye yüklenir, çağırana {adres, anahtar} gider; verilmemişse yalnız önizleme (veri adresi) */
        onFile:e=>{ const f=e.target.files&&e.target.files[0]; if(!f) return; e.target.value='';
          /* 53: kırpılacak görsel (profil fotoğrafı, kapak) doğrudan yüklenmiyor: önce kırpma penceresi */
          if(c.onek&&c.kirp){ const h=kirpmaHatasi(f); if(h) return this.toast('error','Bu görsel kullanılamaz',h); this.setState({kirp:{dosya:f}}); return; }
          if(c.onek){ if(!/^image\/(jpeg|png|webp|avif|gif)$/.test(f.type)) return this.toast('error','Bu dosya türü yüklenemez','JPG, PNG, WEBP, AVIF ya da GIF seç.');
            if(f.size>10*1024*1024) return this.toast('error','Dosya çok büyük','En fazla 10 MB.');
            this.toast('info','Yükleniyor…',f.name);
            r2Yukle(f,c.onek,f.name,undefined,c.hedef||undefined).then(y=>{ const ad=y.url; Promise.resolve(c.onChange&&c.onChange(ad,y.key)).then(()=>{ this.setState(x=>(x.img?{img:{...x.img,src:ad}}:{})); this.toast('success',(c.title||'Görsel')+' güncellendi'); },er=>{ r2Vazgec(y.key).catch(()=>{}); this.toast('error','Kaydedilemedi',hataMetni(er)); }); },
              er=>this.toast('error','Yüklenemedi',hataMetni(er)));
            return; }
          const r=new FileReader(); r.onload=()=>{ c.onChange&&c.onChange(r.result); this.setState(x=>({img:{...x.img,src:r.result}})); this.toast('success',(c.title||'Görsel')+' güncellendi'); }; r.readAsDataURL(f); },
        /* 55: kaldırma sözü bitene dek beklenir; başarısızsa görsel yerinde kalır ve hata söylenir (eskiden hemen "kaldırıldı" deniyordu) */
        remove:()=>{ if(this.__kaldiriyor) return; this.__kaldiriyor=true;
          Promise.resolve().then(()=>c.onRemove()).then(()=>{ this.setState(x=>(x.img?{img:{...x.img,src:''}}:{})); this.toast('success',(c.title||'Görsel')+' kaldırıldı'); },
            er=>this.toast('error','Kaldırılamadı',hataMetni(er))).finally(()=>{ this.__kaldiriyor=false; }); }}; })(), closeModal:this.closeModal, confirmModal:this.confirmModal, stop:e=>e.stopPropagation(),
      toasts:s.toasts.map(t=>({...t,hasDesc:!!t.desc,icon:tIcon[t.tone],bg:tBg[t.tone],fg:tFg[t.tone],anim:t.leaving?'toastOut .26s ease forwards':'toastIn .4s cubic-bezier(.2,.9,.3,1.2) both',close:()=>this.dismiss(t.id),ac:()=>this.tostAc(t.id)})),
      gfOpen:!!g, gf, gfClose:this.gfClose, gfNext:this.gfNext, gfBack:()=>this.gfSet({step:g.step-1,err:{}}),
      gfFinish:()=>{ const p=g?.done?.page; this.gfClose(); if(p) this.go(p); }, gfAgain:()=>this.openFlow(g.key),
      davetAcik:!!s.davet, davetRol:s.davet&&s.davet.rol, davetPosta:s.davet&&s.davet.posta, davetKapat:this.davetKapat,
      vitrinHaber:s.route.page==='newsDetail'?s.vitrinHaber:null, vitrinKapat:()=>this.setState({vitrinHaber:null}),
      obOpen:!!o, obFinish:()=>{ this.obClose(true); this.toast('success','Kurulum tamamlandı'); this.yenile(); },
    };
  }
  /* GERÇEK: oturum denetlenirken boş ekran yerine sade bir bekleme işareti (giriş ya da panel gelene dek) */
  render() { if(this.state.oturum==='surum'&&this.state.lgDurum&&this.state.lgDurum.db) return <SurumUyarisi durum={this.state.lgDurum.db} eposta={this.state.lgDurum.eposta} cikis={()=>{ void this.cikis(); }} />;
    if(this.state.oturum==='bekliyor') return <div role="status" aria-label="Yükleniyor" style={{minHeight:'100dvh',display:'grid',placeItems:'center',background:'#fff'}}><div className="kb-iskelet"><div style={{width:44,height:44,borderRadius:999,background:'var(--kb-vurgu, #9FE870)'}}></div></div></div>; return <HaberAdminSablon v={kapsam(this)} />; }
}
