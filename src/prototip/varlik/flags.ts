// @ts-nocheck
/* eslint-disable */
/* Prototip varlığı: SOURCE/assets/flags.js (birebir; yalnız varlık yolları köke alındı). Tarayıcıda window'a yazar. */
if (typeof window !== "undefined") {
// Bayraklar: assets/flags/<iso2>.svg
(function(){
  var C=["ae", "al", "ar", "at", "au", "az", "ba", "be", "bg", "br", "ca", "ch", "cn", "cy", "cz", "de", "dk", "dz", "eg", "es", "eu", "fi", "fr", "gb", "ge", "gr", "hu", "id", "ie", "il", "in", "it", "jo", "jp", "kg", "kr", "kw", "kz", "lb", "ma", "mk", "mx", "my", "nl", "no", "pk", "pl", "ps", "pt", "qa", "ro", "rs", "sa", "se", "sg", "tm", "tn", "tr", "ua", "us", "uz", "xk"], N={"Türkiye": "tr", "Almanya": "de", "Hollanda": "nl", "Fransa": "fr", "ABD": "us", "Amerika Birleşik Devletleri": "us", "İngiltere": "gb", "Birleşik Krallık": "gb", "Azerbaycan": "az", "İtalya": "it", "İspanya": "es", "Yunanistan": "gr", "Portekiz": "pt", "Suudi Arabistan": "sa", "Ukrayna": "ua", "Belçika": "be", "Avusturya": "at", "İsviçre": "ch", "İsveç": "se", "Norveç": "no", "Danimarka": "dk", "Finlandiya": "fi", "Polonya": "pl", "Romanya": "ro", "Bulgaristan": "bg", "Sırbistan": "rs", "Bosna Hersek": "ba", "Kosova": "xk", "Kuzey Makedonya": "mk", "Arnavutluk": "al", "Gürcistan": "ge", "Kazakistan": "kz", "Özbekistan": "uz", "Türkmenistan": "tm", "Kırgızistan": "kg", "Katar": "qa", "Kuveyt": "kw", "BAE": "ae", "Birleşik Arap Emirlikleri": "ae", "Mısır": "eg", "Fas": "ma", "Tunus": "tn", "Cezayir": "dz", "Ürdün": "jo", "Lübnan": "lb", "İsrail": "il", "Filistin": "ps", "Pakistan": "pk", "Hindistan": "in", "Çin": "cn", "Japonya": "jp", "Güney Kore": "kr", "Kanada": "ca", "Brezilya": "br", "Arjantin": "ar", "Meksika": "mx", "Avustralya": "au", "Kıbrıs": "cy", "KKTC": "cy", "Macaristan": "hu", "Çekya": "cz", "İrlanda": "ie", "Singapur": "sg", "Endonezya": "id", "Malezya": "my"}, L={"Türkçe": "tr", "English": "gb", "Deutsch": "de", "العربية": "sa", "Français": "fr", "Español": "es", "Italiano": "it", "Nederlands": "nl", "Português": "pt", "Azərbaycanca": "az", "Українська": "ua", "Ελληνικά": "gr"}, S={}; C.forEach(function(c){ S[c]=1; });
  var keys=Object.keys(N).sort(function(a,b){ return b.length-a.length; });
  window.FLAG=function(code){ code=String(code||'').toLowerCase(); return S[code]?'/assets/flags/'+code+'.svg':''; };
  window.FLAG_LANG=function(name){ return window.FLAG(L[name]||''); };
  window.FLAG_OF=function(text){ text=String(text||''); for(var i=0;i<keys.length;i++){ if(text.indexOf(keys[i])>-1) return window.FLAG(N[keys[i]]); } return ''; };
})();

}
export {};
