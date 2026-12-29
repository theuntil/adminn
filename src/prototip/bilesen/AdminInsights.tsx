// @ts-nocheck
/* eslint-disable */
/* Kaynak: AdminInsights.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. Çıktı alanları (renderVals) prototiple aynı. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import AdminInsightsSablon from "../sablon/AdminInsights";
import { basHarf, hataMetni, renkSec, sayiKisa } from "../veri/canli";
import { gunEkle, istanbulGun } from "../veri/alan/pano";
import { magazaOku, toplamIndirme } from "@/lib/magaza";

/* ── GERÇEK: biçim yardımcıları ── */
const AY = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const fmGun = x => { if(!x) return '—'; const d=new Date(x+'T12:00:00'); return d.getDate()+' '+AY[d.getMonth()]+' '+d.getFullYear(); };
const virgul = (x, n=1) => Number(x).toFixed(n).replace('.', ',');
const sureMetni = sn => (sn==null||!isFinite(sn)) ? '—' : (sn>=60 ? Math.floor(sn/60)+' dk '+Math.round(sn%60)+' sn' : Math.round(sn)+' sn');
const ULKE = (() => { try { return new Intl.DisplayNames(['tr'], { type: 'region' }); } catch(e) { return null; } })();
const ulkeAdi = k => { if(!k) return 'Bilinmiyor'; try { return (ULKE&&ULKE.of(k))||k; } catch(e) { return k; } };
/* 62: iyi yöndeki değişim anlamlı yeşil (panel rengi kırmızı ya da sarı olsa da karışmaz) */
const YESIL = { bg:'var(--kb-basari-zemin, #E2F6D5)', fg:'var(--kb-basari-yazi, #163300)' }, KIRMIZI = { bg:'#FBE6E7', fg:'#A11F26' }, NOTR = { bg:'var(--kb-notr, #EDF0EA)', fg:'#454745' };
/** Yüzde değişim pili: artış iyi (yeşil) ya da kötü (ters) */
function degisim(a, b, ters=false, son=''){ if(a==null||b==null||!(Number(b)>0)) return {delta:'—',...NOTR}; const p=(Number(a)-Number(b))/Number(b)*100; const yukari=p>=0; return {delta:(yukari?'↑ ':'↓ ')+virgul(Math.abs(p))+'%'+son, ...((yukari!==ters)?YESIL:KIRMIZI)}; }

export default class AdminInsights extends DCLogic {
  /* GERÇEK: canlı sayaç sunucudan (admin_pano_canli / yazar_pano_bugun), zamanlayıcıyla uydurulmaz */
  state = { range: 30, hover: null, live: 0, prev: 0, hist: [], ist: {}, il: {}, panoRapor: null };
  componentDidMount(){ this.bitti=false; this.canliKur(); clearInterval(this.t); this.t = setInterval(()=>this.canliYenile(), 15000); this.istatistikGuncelle();
    if(this.props.api&&this.props.api.eylem) this.props.api.eylem('istatistikRaporu',()=>this.raporIndir()); this.panoRaporu(0); }
  componentDidUpdate(pp, ps){ this.canliKur(); this.panoRaporu(0);
    if(this.props.view==='stats' && (pp.view!=='stats' || ps.range!==this.state.range || ps.cFrom2!==this.state.cFrom2 || ps.cTo2!==this.state.cTo2)) this.istatistikGuncelle(); }
  componentWillUnmount(){ this.bitti=true; clearInterval(this.t); clearTimeout(this.tekrar); clearTimeout(this.ilTekrar); clearTimeout(this.panoTekrar); if(this.props.api&&this.props.api.eylem) this.props.api.eylem('istatistikRaporu',null); }
  /* GERÇEK: "Raporu indir" seçili aralığın CSV raporunu indirir. Sunum modu açık olsa bile HAM sayılar
     (belge: sunum modu yalnız gösterimde, dışa aktarmaya yansımaz). */
  raporIndir=async()=>{ const api=this.props.api, {bas,bit}=this.aralik();
    let v; try{ v=await api.rpc('admin_panel_istatistik',{p_bas:bas,p_bit:bit,p_ham:true}); }catch(e){ return api.toast('error','Rapor hazırlanamadı',hataMetni(e)); }
    if(!v||v.hazirlaniyor) return api.toast('info','Rapor hazırlanıyor','Bu aralık hesaplanıyor; birkaç saniye sonra yeniden dene.');
    const M=window.TR_MAP, ilAd=p=>((M&&M.cities||[]).find(c=>c.p===Number(p))||{}).n||String(p);
    const q=x=>{ const t=x==null?'':String(x); return /[;"\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t; };
    const S=[]; const sat=(...a)=>S.push(a.map(q).join(';')); const bos=()=>S.push('');
    const site=(this.props.db&&this.props.db.settings&&this.props.db.settings.siteName)||'';
    sat(site+' istatistik raporu'); sat('Aralık',bas+' – '+bit); sat('Oluşturuldu',new Date().toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})); bos();
    const o=v.ozet||{}, on=v.onceki||{};
    sat('Özet','Bu dönem','Önceki dönem'); sat('Sayfa görüntüleme',o.goruntulenme,on.goruntulenme); sat('Tekil okuyucu',o.ziyaretci,on.ziyaretci);
    sat('Haber okuma',o.haber_okuma,''); sat('Ort. okuma süresi (sn)',o.ort_sure,on.ort_sure); sat('Hemen çıkma (%)',o.cikma,on.cikma); bos();
    sat('Gün','Sayfa görüntüleme','Tekil okuyucu'); (v.gunluk||[]).forEach(g=>sat(g.gun,g.goruntulenme,g.ziyaretci)); bos();
    const k=v.kaynak||{}; sat('Trafik kaynağı','Giriş'); [['Arama motorları','arama'],['Doğrudan','dogrudan'],['Sosyal medya','sosyal'],['Anlık bildirim','bildirim'],['Diğer','diger']].forEach(([a,b])=>sat(a,k[b]||0)); bos();
    const c=v.cihaz||{}; sat('Cihaz','Görüntüleme'); sat('Mobil',c.mobil||0); sat('Masaüstü',c.masaustu||0); sat('Tablet',c.tablet||0); bos();
    sat('Kategori','Okuma'); (v.kategori||[]).forEach(x=>sat(x.ad,x.okuma)); bos();
    sat('Haber','Kategori','Yazar / kaynak','Okuma'); (v.haberler||[]).forEach(x=>sat(x.baslik,x.kategori,x.yazar,x.okuma)); bos();
    sat('Yazar','Okuma'); (v.yazarlar||[]).forEach(x=>sat(x.ad,x.okuma)); bos();
    sat('Plaka','İl','Görüntüleme','Tekil okuyucu'); (v.iller||[]).slice().sort((a,b)=>b.okuma-a.okuma).forEach(x=>sat(x.plaka,ilAd(x.plaka),x.okuma,x.ziyaretci)); bos();
    sat('Ülke','Kod','Görüntüleme'); (v.ulkeler||[]).forEach(x=>sat(ulkeAdi(x.kod),x.kod,x.n));
    try{ const blob=new Blob(['\ufeff'+S.join('\r\n')],{type:'text/csv;charset=utf-8'}), url=URL.createObjectURL(blob), a=document.createElement('a'), ad='istatistik-'+bas+'_'+bit+'.csv';
      a.href=url; a.download=ad; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),4000); api.toast('success','Rapor indirildi',ad); }
    catch(e){ api.toast('error','İndirilemedi','Tarayıcı indirmeye izin vermedi.'); } };
  liveScaled(v){ return v; }

  /* ── GERÇEK: canlı ziyaretçi ── */
  canliKur(){ const c=this.props.db&&this.props.db.pano&&this.props.db.pano.canli; if(!c||c===this.__canli) return; this.__canli=c;
    const seri=(c.seri||[]).map(Number), simdi=Number(c.simdi||0);
    this.setState(s=>({prev:s.hist.length?s.live:simdi, live:simdi, hist:seri.length?seri:[simdi,simdi]})); }
  canliYenile=async()=>{ const {api,view}=this.props; if(view!=='dashboard'||!api||!api.ben||!api.ben()) return;
    try{ if(typeof document!=='undefined'&&document.hidden) return; }catch(e){}
    const rol=api.ben().rol, py=(this.props.db&&this.props.db.pano&&this.props.db.pano.yetki)||null;
    /* yama 315: istatistik izni yoksa canlı sayaç sorulmaz (uç zaten reddeder) */
    if(!py||!py.ist) return;
    try{
      let c=null;
      if(rol!=='author') c=await api.rpc('admin_pano_canli');
      else{ if(Date.now()-(this.__ys||0)<60000) return; this.__ys=Date.now(); const v=await api.rpc('yazar_pano_bugun'); c=v&&v.canli; }
      if(!c||this.bitti) return; const seri=(c.seri||[]).map(Number), simdi=Number(c.simdi||0);
      this.setState(s=>({prev:s.live, live:simdi, hist:seri.length?seri:s.hist}));
    }catch(e){ /* sessiz: bir sonraki turda yeniden denenir */ } };

  /* ── GERÇEK: istatistik aralığı ve sunucu çağrısı ── */
  aralik(){ const s=this.state, T=istanbulGun();
    switch(s.range){
      case 1: return {bas:T,bit:T};
      case 'y': { const d=gunEkle(T,-1); return {bas:d,bit:d}; }
      case 7: return {bas:gunEkle(T,-6),bit:T};
      case 90: return {bas:gunEkle(T,-89),bit:T};
      case 'm': return {bas:T.slice(0,8)+'01',bit:T};
      case 'c': return {bas:s.cFrom2||T,bit:s.cTo2||T};
      default: return {bas:gunEkle(T,-29),bit:T}; } }
  aralikMetni(){ const s=this.state, {bas,bit}=this.aralik(), n=Math.round((new Date(bit)-new Date(bas))/864e5)+1;
    if(s.range===1) return 'Bugün'; if(s.range==='y') return 'Dün'; if(s.range==='m') return 'Bu ay';
    if(s.range==='c') return fmGun(bas)+' – '+fmGun(bit)+' arasında'; return 'Son '+n+' günde'; }
  /* 76: gösterge panelinin 7 günlük raporu ilk kez hesaplanıyorsa (istatistik önbelleği "hazırlanıyor") birkaç saniyede bir
     yeniden sorulur; o sırada harita ve kartlar iskeletle görünür, bölüm kaybolmaz. Pano verisi yenilenince yeniden başlar. */
  panoRaporu=async(deneme)=>{ const {api,view,db}=this.props, P=db&&db.pano;
    if(this.bitti||view!=='dashboard'||!api||!api.rpc||!P||!P.yetki||!P.yetki.ist||P.rapor) return;
    if(deneme===0){ if(this.panoRaporIcin===P) return; this.panoRaporIcin=P; }
    else if(this.panoRaporIcin!==P) return;
    clearTimeout(this.panoTekrar);
    const T=P.bugun||istanbulGun();
    try{ const v=await api.rpc('admin_panel_istatistik',{p_bas:gunEkle(T,-6),p_bit:T}); if(this.bitti||this.panoRaporIcin!==P) return;
      if(v&&!v.hazirlaniyor) this.setState({panoRapor:{p:P,v,hata:false}});
      /* dakikalık istat_yenile hesaplar: ilk iki dakika 3 sn'de, sonra 15 sn'de bir (toplam ~7 dk); hâlâ hazırlanıyorsa hata değil */
      else if(deneme<60) this.panoTekrar=setTimeout(()=>this.panoRaporu(deneme+1),deneme<40?3000:15000);
      else this.setState({panoRapor:{p:P,v:null,hata:false,bekliyor:true}});
    }catch(e){ if(!this.bitti&&this.panoRaporIcin===P) this.setState({panoRapor:{p:P,v:null,hata:true}}); } };
  istatistikGuncelle(){ if(this.props.view!=='stats') return; const {bas,bit}=this.aralik(); this.istatistikGetir(bas,bit,0); this.magazaGetir(); }
  /* 74: mağaza indirmeleri (istatistik sayfasının "Uygulama indirmeleri" kartı) — ayar yetkisiyle, oturumda bir kez */
  magazaGetir=async()=>{ const api=this.props.api; if(this.magazaIstendi||!api||!api.rpc||!(api.izin&&api.izin('ayar.yonet'))) return; this.magazaIstendi=true;
    try{ const v=await api.rpc('admin_magaza_durumu'); if(!this.bitti) this.setState({magaza:v||null}); }catch(e){ this.magazaIstendi=false; } };
  istatistikGetir=async(bas,bit,deneme)=>{ const api=this.props.api, k=bas+'|'+bit, v0=this.state.ist[k];
    if(!api||!api.rpc) return;
    if(deneme===0&&v0&&!v0.hazirlaniyor&&!v0.hata&&Date.now()-v0.__t<120000) return;
    clearTimeout(this.tekrar);
    try{ const v=await api.rpc('admin_panel_istatistik',{p_bas:bas,p_bit:bit}); if(this.bitti) return;
      this.setState(s=>({ist:{...s.ist,[k]:{...(v||{}),__t:Date.now()}}}));
      if(v&&v.hazirlaniyor){ if(deneme===0) api.toast('info','İstatistikler hazırlanıyor','Bu aralık ilk kez hesaplanıyor; birkaç saniye içinde gelir.');
        if(deneme<60) this.tekrar=setTimeout(()=>{ const a=this.aralik(); if(a.bas===bas&&a.bit===bit&&this.props.view==='stats') this.istatistikGetir(bas,bit,deneme+1); },3000); }
    }catch(e){ if(this.bitti) return; this.setState(s=>({ist:{...s.ist,[k]:{hata:hataMetni(e),__t:Date.now()}}})); api.toast('error','İstatistikler alınamadı',hataMetni(e)); } };
  ilAc=(c)=>{ this.setState({geoCity:c.n}); const {bas,bit}=this.aralik(); this.ilGetir(c.p,bas,bit,0); };
  ilGetir=async(plaka,bas,bit,deneme)=>{ const api=this.props.api, k=plaka+'|'+bas+'|'+bit, v0=this.state.il[k];
    if(deneme===0&&v0&&!v0.hazirlaniyor&&!v0.hata) return;
    clearTimeout(this.ilTekrar);
    try{ const v=await api.rpc('admin_il_istatistik',{p_plaka:plaka,p_bas:bas,p_bit:bit}); if(this.bitti) return;
      this.setState(s=>({il:{...s.il,[k]:v||{}}}));
      if(v&&v.hazirlaniyor&&deneme<60) this.ilTekrar=setTimeout(()=>{ if(this.state.geoCity) this.ilGetir(plaka,bas,bit,deneme+1); },3000);
    }catch(e){ if(this.bitti) return; this.setState(s=>({il:{...s.il,[k]:{hata:hataMetni(e)}}})); api.toast('error','İl ayrıntısı alınamadı',hataMetni(e)); } };

  roll(str){
    const h=React.createElement, H=44;
    const chars=String(str).split('');
    return h('div',{style:{display:'flex',alignItems:'flex-end',fontFamily:"Wise,Inter,sans-serif",fontSize:H+'px',lineHeight:1,color:'#FFFFFF',height:H+'px',overflow:'hidden',fontVariantNumeric:'tabular-nums'}},
      chars.map((c,i)=>{ const key='p'+(chars.length-i);
        if(!/\d/.test(c)) return h('span',{key,style:{display:'inline-block',width:'.28em',textAlign:'center'}},c);
        const d=+c;
        return h('span',{key,style:{display:'inline-block',height:H+'px',overflow:'hidden',width:'.62em'}},
          h('span',{style:{display:'flex',flexDirection:'column',transform:'translateY('+(-d*H)+'px)',transition:'transform .9s cubic-bezier(.2,1.25,.3,1) '+(i*40)+'ms',willChange:'transform'}},
            [0,1,2,3,4,5,6,7,8,9].map(n=>h('span',{key:n,style:{height:H+'px',lineHeight:H+'px',textAlign:'center'}},n))));
      }));
  }
  /* GERÇEK: il haritası okurun ilinden (page_views.il_kodu), ülkeler page_views.country */
  geo(d,api){ const s=this.state, M=window.TR_MAP, nf=n=>Math.round(n).toLocaleString('tr-TR'), am=this.aralikMetni(), {bas,bit}=this.aralik();
    /* 74: iki ölçü — okurun ili (konum başlığı, yoksa girişli okurun profilindeki il) ya da haberin ili (okunan haberlerin ili) */
    const okurL=((d&&d.iller)||[]).filter(x=>Number(x.okuma)>0), haberL=((d&&d.haber_illeri)||[]).filter(x=>Number(x.okuma)>0);
    /* 76: "Okurun ili / Haberin ili" düğmesi kalktı: okurun ili; okurun ili bilinen okuma yoksa haberin ili */
    const iki=!!(d&&Array.isArray(d.haber_illeri)), mod=okurL.length||!haberL.length?'okur':'haber', haberMod=iki&&mod==='haber';
    const iller=new Map((haberMod?haberL:okurL).map(x=>[Number(x.plaka),x]));
    const cities=(M?M.cities:[]).map(c=>({...c,v:Number((iller.get(c.p)||{}).okuma||0),z:Number((iller.get(c.p)||{}).ziyaretci||0)}));
    const TR=cities.reduce((a,c)=>a+c.v,0); const sorted=cities.slice().sort((a,b)=>b.v-a.v||a.n.localeCompare(b.n,'tr')), mx=Math.max(1,sorted.length?sorted[0].v:0), rank={}; sorted.forEach((c,i)=>rank[c.n]=i+1);
    /* 62: harita ölçeği panel renginde (sıralı ölçek; yeşilde bugünküyle aynı) */ const SC=[1,2,3,4,5].map(k=>'var(--kb-olcek-'+k+', '+['#DCEFD0','#B9E39B','#8FD45F','#4E9A22','#163300'][k-1]+')'), fill=v=>{ const t=Math.sqrt(v/mx); return SC[Math.min(4,Math.floor(t*5))]; }, RB=['var(--kb-vurgu, #9FE870)','var(--kb-orta, #C9E9B4)','var(--kb-yumusak, #E2F6D5)'];
    const hv=s.geoHover&&cities.find(c=>c.n===s.geoHover), open=c=>haberMod?()=>{}:()=>this.ilAc(c);
    const konumlu=Number((d&&d.konumlu)||0), ulkeler=(d&&d.ulkeler)||[], ustT=ulkeler.reduce((a,x)=>a+Number(x.n),0), trN=Number((d&&d.tr)||0);
    const CT=ulkeler.map(x=>[ulkeAdi(x.kod),String(x.kod||'').toLowerCase(),Number(x.n)]); if(konumlu>ustT) CT.push(['Diğer','',konumlu-ustT]);
    const cmax=Math.max(1,...CT.map(x=>x[2]));
    const cd=(()=>{ const c=s.geoCity&&cities.find(x=>x.n===s.geoCity); if(!c) return {open:false,kpis:[],topics:[],devices:[],news:[]};
      const x=s.il[c.p+'|'+bas+'|'+bit], yuk=!x||!!x.hazirlaniyor, okuma=x&&!yuk?Number(x.okuma||0):c.v, z=x&&!yuk?Number(x.ziyaretci||0):c.z, sh=TR>0?okuma/TR:0;
      const cih=(x&&x.cihaz)||{}, cT=Math.max(1,Number(cih.mobil_web||0)+Number(cih.uygulama||0)+Number(cih.masaustu||0)), pc=n=>Math.round(Number(n||0)/cT*100);
      const hT=Math.max(1,Number((x&&x.haber_okuma)||0));
      return {open:true,name:c.n,sub:am+' · Türkiye’de '+rank[c.n]+'. sırada',close:()=>this.setState({geoCity:null}),stop:e=>e.stopPropagation(),
        kpis:[[nf(okuma),'Okunma','var(--kb-ana, #163300)','var(--kb-vurgu, #9FE870)'],[nf(z),'Tekil okuyucu','var(--kb-notr-acik, #F6F7F4)','#0E0F0C'],['%'+virgul(sh*100,sh>0&&sh<.01?2:1),'Toplamdaki pay','var(--kb-notr-acik, #F6F7F4)','#0E0F0C'],[yuk?'…':sureMetni(x.ort_sure),'Ort. okuma süresi','var(--kb-notr-acik, #F6F7F4)','#0E0F0C']].map(([v,kk,bg,fg])=>({v,k:kk,bg,fg})),
        topics:((x&&x.kategori)||[]).map(t=>({name:t.ad,p:Math.round(Number(t.okuma)/hT*100)+'%'})),
        devices:[['Mobil web',pc(cih.mobil_web),'var(--kb-ana, #163300)'],['Uygulama',pc(cih.uygulama),'var(--kb-vurgu, #9FE870)'],['Masaüstü',pc(cih.masaustu),'#A0E1E1']].map(([label,p,cc])=>({label,p:p+'%',c:cc})),
        news:((x&&x.haberler)||[]).map((n,i)=>({r:i+1,title:n.baslik,v:nf(n.okuma),open:api.izin&&api.izin('haber.yaz',true)?()=>{ this.setState({geoCity:null}); api.go('newsDetail',n.id); }:undefined}))}; })();
    const ilSayisi=cities.filter(c=>c.v>0).length;
    return {ready:!!M,loading:!M,vb:M?M.vb:'0 0 10 10',
      sub:!d?'Yükleniyor…':TR>0?(haberMod?am+' '+nf(TR)+' haber okuması · '+ilSayisi+' il':am+' Türkiye’den '+nf(TR)+' okunma · '+ilSayisi+' il'):(haberMod?'Bu aralıkta ili belli haber okunmadı.':'Bu aralıkta okurun ili bilinen okuma yok.'),
      modlar:[],
      legend:SC.map(c=>({c})),
      paths:M?cities.map(c=>({d:c.d,fill:s.geoHover===c.n?'#FFC091':fill(c.v),open:open(c),enter:()=>{ if(this.state.geoHover!==c.n) this.setState({geoHover:c.n}); }})):[],
      leave:()=>this.setState({geoHover:null}),tipO:hv?'1':'0',tipName:hv?hv.n:'',tipVal:hv?nf(hv.v)+' okunma · '+rank[hv.n]+'. sıra':'',
      top:sorted.filter(c=>c.v>0).slice(0,6).map((c,i)=>({r:i+1,rb:RB[i]||'#fff',name:c.n,n:nf(c.v),p:'%'+virgul(c.v/TR*100),w:Math.max(4,Math.round(c.v/mx*100))+'%',open:open(c),cur:haberMod?'default':'pointer'})),
      cSub:konumlu>0?am+' '+Number(d.ulke_sayisi||CT.length)+' ülkeden giriş · yurt dışı payı %'+virgul((konumlu-trN)/konumlu*100):(d?'Bu aralıkta ülke bilgisi olan ziyaret yok.':'Yükleniyor…'),
      countries:CT.map(([name,code,n])=>{ const fl=code&&window.FLAG?window.FLAG(code):''; const p=konumlu>0?n/konumlu*100:0; return {name,code:code?code.toUpperCase():'+',flag:fl,hasFlag:!!fl,noFlag:!fl,n:nf(n),p:'%'+virgul(p),w:Math.max(2,Math.round(Math.sqrt(n/cmax)*100))+'%',open:()=>{},cur:'default'}; }),cd}; }
  path(vals, W, H, max, pad=12){ const n=vals.length; const pts=vals.map((v,i)=>[ (i/(n-1))*W, H-pad-(v/max)*(H-pad*2) ]); const line='M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' L'); return { line, area: line+` L${W},${H} L0,${H} Z`, pts }; }
  fmt(n){ return Number(n||0).toLocaleString('tr-TR'); }
  initials(n){ return basHarf(n); }
  /* GERÇEK: küçük çizgi (kartlar) */
  kucukCizgi(arr){ const a=arr.length>1?arr:[arr[0]||0,arr[0]||0]; const mx=Math.max(...a), mn=Math.min(...a)*.8; const pts=a.map((v,i)=>[(i/(a.length-1))*200,52-((v-mn)/(mx-mn||1))*44]); const line='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L'); return {line,area:line+' L200 56 L0 56 Z'}; }
  renderVals(){
    const { db, api, view } = this.props; if(!db||!api) return {};
    /* 74: mağaza indirmeleri gerçek mağaza verisinden (admin_magaza_durumu; bot okur) — eski "db.mobile.stores" hiç dolmuyordu */
    const MZ=magazaOku((db.pano||{}).magaza); const AP=[['ios','App Store','/assets/logos/appstore.webp'],['android','Google Play','/assets/logos/android.png']].filter(([id])=>MZ[id]&&MZ[id].etkin);
    const indirme=id=>toplamIndirme(MZ[id]?MZ[id].indirme:null).deger;
    const app={show:AP.length>0,items:AP.map(([id,name,logo])=>({name,logo,n:indirme(id)||'—',rating:MZ[id].puan})),go:()=>api.go('mobile')};
    const s=this.state, I=api.icons, yon=!!(api.izin&&api.izin('haber.yayinla')), ist=!!(api.izin&&api.izin('istatistik.gor'));
    const maint=db.settings.maintenance;
    /* ── GERÇEK: gösterge paneli verisi (loader "pano") ── */
    const P=db.pano||{}, oz=P.ozet||{}, G=P.gunluk||[], T=P.bugun||istanbulGun();
    /* yama 315: veri gelene dek iskelet her bölümü gösterir; sonra izne göre */
    const PY=P.yetki?{ist:!!P.yetki.ist,hab:!!P.yetki.hab,yrm:!!P.yetki.yrm}:{ist:true,hab:true,yrm:true};
    const bugunO=Number((oz.bugun||{}).okuyucu||0), dunO=Number((oz.dun_ayni||{}).okuyucu||0), dg=dunO>0?(bugunO-dunO)/dunO*100:null;
    const saat=(oz.saatlik||[]).map(x=>Number(x.okuyucu||0)), dv=saat.length>1?saat:[saat[0]||0,saat[0]||0], dmax=Math.max(1,...dv)*1.1, dp=this.path(dv,600,180,dmax);
    /* GERÇEK: eksen sunucunun gün başından (gun_basi) şimdiye; etiketler Türkiye saatiyle */
    const gb=oz.gun_basi?new Date(oz.gun_basi).getTime():NaN, gecen=Math.max(0,(saat.length-1)),
      /* 53: günün ilk saatinde (tek saatlik dilim) etiketler aynı saati yazıyordu ("03:00 03:00 03:00"); o zaman geçen gerçek süre bölünür */
      sure=gecen>=1?gecen*3600e3:Math.max(0,Date.now()-gb),
      etk=f=>{ if(!isFinite(gb)) return ''; return new Date(gb+f*sure).toLocaleTimeString('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'}); };
    const gunDeg=g=>{ const r=G.find(x=>x.gun===g); return r?Number(r.okuma||0):0; };
    const topla=(a,b)=>{ let t=0; for(let g=a; g<=b; g=gunEkle(g,1)) t+=gunDeg(g); return t; };
    const dunGun=gunEkle(T,-1), dun=gunDeg(dunGun), oncekiGun=gunDeg(gunEkle(T,-2));
    const haftaGun=(()=>{ const d=new Date(T+'T12:00:00Z').getUTCDay(); return (d+6)%7; })(), haftaBas=gunEkle(T,-haftaGun);
    const buHafta=topla(haftaBas,T), gecenHafta=topla(gunEkle(haftaBas,-7),gunEkle(T,-7));
    const ayBas=T.slice(0,8)+'01', oncekiAyBas=(()=>{ const d=new Date(ayBas+'T12:00:00Z'); d.setUTCMonth(d.getUTCMonth()-1); return d.toISOString().slice(0,10); })();
    const buAy=topla(ayBas,T), gecenAyAyni=topla(oncekiAyBas,(()=>{ const x=gunEkle(oncekiAyBas,Number(T.slice(8,10))-1); return x>=ayBas?gunEkle(ayBas,-1):x; })());
    const seriAra=(a,b)=>{ const o=[]; for(let g=a; g<=b; g=gunEkle(g,1)) o.push(gunDeg(g)); return o; };
    const kart=(lbl,v,k,a,b,son,arr)=>{ const yuz=b>0?(a-b)/b*100:null, asagi=yuz!=null&&yuz<0;
      return {logo:'',hasLogo:false,noLogo:true,lbl,v,k,/* 62: önceki dönem yoksa rozet yok ("Önceki dönem verisi yok" yazısı kalktı); artış anlamlı yeşil */ delta:yuz==null?'':(asagi?'↓ ':'↑ ')+virgul(Math.abs(yuz))+'% '+son,...this.kucukCizgi(arr),
        ...(asagi?{pBg:'#CB272F',pFg:'#FFFFFF',stroke:'#CB272F',fill:'#FBE6E7'}:{pBg:'var(--kb-basari-zemin, #E2F6D5)',pFg:'var(--kb-basari-yazi, #163300)',stroke:'var(--kb-ana, #163300)',fill:'var(--kb-yumusak, #E2F6D5)'}),go:()=>api.go(ist?'stats':'news')}; };
    const buyuk=n=>n>=1e6?virgul(n/1e6,2)+' M':this.fmt(n);
    const LH=s.hist.length?s.hist:[0,0], lmx=Math.max(...LH), lmn=Math.min(...LH)*.97; const lpts=LH.map((v,i)=>[(i/(Math.max(1,LH.length-1)))*200,50-((v-lmn)/(lmx-lmn||1))*40]); const liveLine='M'+lpts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L');
    /* ── GERÇEK: istatistik sayfası verisi ── */
    const {bas,bit}=this.aralik(), D=s.ist[bas+'|'+bit], hazir=!!(D&&!D.hazirlaniyor&&!D.hata), X=hazir?D:null;
    const oz2=(X&&X.ozet)||{}, on2=(X&&X.onceki)||{};
    const GL=(X&&X.gunluk)||[], A0=GL.map(x=>Number(x.goruntulenme||0)), B0=GL.map(x=>Number(x.ziyaretci||0));
    const A=A0.length>1?A0:[A0[0]||0,A0[0]||0], B=B0.length>1?B0:[B0[0]||0,B0[0]||0], n=A.length;
    const cmax=Math.max(1,...A)*1.12, pa=this.path(A,800,280,cmax), pb=this.path(B,800,280,cmax);
    let hover={on:false};
    if(s.hover!=null&&GL.length){ const i=Math.min(s.hover,n-1); const pct=i/(n-1); const g=(GL[Math.min(i,GL.length-1)]||{}).gun; const d=g?new Date(g+'T12:00:00'):new Date();
      hover={on:true,x:(pct*100).toFixed(2)+'%',tx:pct>0.8?'calc(-100% - 12px)':'12px',label:d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'short'}),a:this.fmt(A[i]),b:this.fmt(B[i])}; }
    const yuk=v=>hazir?v:'…';
    /* 62: kategorilerin ilk ikisi ve "Diğer" panel renginde */ const KC=['var(--kb-ana, #163300)','var(--kb-vurgu, #9FE870)','#A0E1E1','#FFC091','var(--kb-notr-koyu, #E2E7DD)'];
    const kat=(X&&X.kategori)||[], katT=Number(oz2.haber_okuma||0), kat4=kat.slice(0,4), katD=Math.max(0,katT-kat4.reduce((t,x)=>t+Number(x.okuma),0));
    const shares=katT>0?[...kat4.map((x,i)=>[x.ad,Number(x.okuma)/katT*100,KC[i]]),...(katD>0?[['Diğer',katD/katT*100,KC[4]]]:[])]:[['',100,KC[4]]];
    let acc=0; const donut=shares.map(([label,p,c])=>{ const pr=Math.round(p*10)/10; const d={label,c,pct:Math.round(p)+'%',dash:pr+' '+(100-pr),off:String(-acc)}; acc+=pr; return d; });
    const KY=(X&&X.kaynak)||{}, kyT=Math.max(1,['arama','dogrudan','sosyal','bildirim','diger'].reduce((t,k)=>t+Number(KY[k]||0),0));
    const kaynaklar=[['Arama motorları','arama'],['Doğrudan','dogrudan'],['Sosyal medya','sosyal'],['Anlık bildirim','bildirim'],['Diğer','diger']].map(([label,k])=>[label,Number(KY[k]||0)]).sort((a,b)=>b[1]-a[1]);
    const KR=['var(--kb-ana, #163300)','var(--kb-ana, #163300)','var(--kb-vurgu-hover, #80E142)','var(--kb-vurgu-hover, #80E142)','#C9CCC5'];
    const CH=(X&&X.cihaz)||{}, chT=Math.max(1,Number(CH.mobil||0)+Number(CH.masaustu||0)+Number(CH.tablet||0));
    const SU=(X&&X.sure)||{}, appK=(Number(SU.app_n||0)>=20&&Number(SU.web_n||0)>=20&&Number(SU.web)>0)?Number(SU.app)/Number(SU.web):0;
    const kpiCikma=(()=>{ if(oz2.cikma==null) return {value:yuk('—'),delta:'—',...NOTR}; const v='%'+virgul(oz2.cikma); if(on2.cikma==null) return {value:v,delta:'—',...NOTR}; const f=Number(oz2.cikma)-Number(on2.cikma); return {value:v,delta:(f>=0?'↑ ':'↓ ')+virgul(Math.abs(f))+' puan',...(f>0?KIRMIZI:YESIL)}; })();
    const kpiSure=(()=>{ if(oz2.ort_sure==null) return {value:yuk('—'),delta:'—',...NOTR}; const v=sureMetni(oz2.ort_sure); if(on2.ort_sure==null) return {value:v,delta:'—',...NOTR}; const f=Number(oz2.ort_sure)-Number(on2.ort_sure); return {value:v,delta:(f>=0?'↑ ':'↓ ')+Math.abs(f)+' sn',...(f>=0?YESIL:KIRMIZI)}; })();
    const HB=(X&&X.haberler)||[], vmax=Math.max(1,...HB.map(x=>Number(x.okuma)));
    const yorumlar=P.yorumlar||[], bekleyen=P.bekleyen||[];
    return {app,todayReaders:this.fmt(bugunO),
      todayDeltaVar:dg!=null,todayDelta:dg==null?'':(dg>=0?'↑ ':'↓ ')+virgul(Math.abs(dg))+'% dünden',todayBg:dg!=null&&dg<0?'#FBE6E7':'var(--kb-yumusak, #E2F6D5)',todayFg:dg!=null&&dg<0?'#A11F26':'var(--kb-ana, #163300)',
      dashL1:etk(0),dashL2:etk(.25),dashL3:etk(.5),dashL4:etk(.75),
      liveLine,liveArea:liveLine+' L200 56 L0 56 Z',
      yest:[kart('Dün',this.fmt(dun),'Dünkü okuma',dun,oncekiGun,'önceki günden',seriAra(gunEkle(T,-14),dunGun))],
      /* 76: mağaza bağlıysa üst sırada "Bu hafta" ve "Bu ay" yerine mağaza kartları (toplam indirme, puan, son 30 günün
         indirme çizgisi; alttaki "Uygulama indirmeleri" kartı o zaman yok); bağlı değilse haftalık ve aylık okuma */
      stores:(()=>{ const okuma=[kart('Bu hafta',this.fmt(buHafta),'Bu haftaki okuma',buHafta,gecenHafta,'geçen haftadan',seriAra(haftaBas,T)),kart('Bu ay',buyuk(buAy),'Bu ayki okuma',buAy,gecenAyAyni,'geçen aydan',seriAra(ayBas,T))];
        if(!AP.length) return okuma;
        const mk=AP.map(([id,name,logo])=>{ const z=MZ[id], x=z?z.indirme:null, t=toplamIndirme(x), seri=x?x.seri.map(r=>r.n):[];
          const parca=[]; if(z&&z.puan!=null) parca.push('★ '+virgul(z.puan,1)); if(x&&x.toplam!=null) parca.push('son '+x.gun+' gün '+this.fmt(x.toplam));
          return {logo,hasLogo:true,noLogo:false,lbl:name,v:t.deger||(t.durum==='hata'?'—':'…'),k:name+' · toplam indirme',delta:parca.join(' · '),
            ...this.kucukCizgi(seri.length?seri:[0,0]),stroke:'var(--kb-ana, #163300)',fill:'var(--kb-yumusak, #E2F6D5)',go:()=>api.go('mobile')}; });
        return mk.length>1?mk:[mk[0],okuma[0]]; })(),
      alt:this.altBolum(P,PY,AP,MZ,indirme,api),
      maintShort:db.settings.maintenance?'Bakım modu açık':'Bakım modu kapalı',maintDot:db.settings.maintenance?'#DF8700':'var(--kb-vurgu, #9FE870)',maintX2:db.settings.maintenance?'16px':'0px',
      /* 35: gösterge paneli herkes için yeniden ilk tasarım (31'deki tipli pano kaldırıldı) */
      isDash:view==='dashboard', isStats:view==='stats', geo:view==='stats'?this.geo(X,api):{cd:{}},
      dash:{line:dp.line,area:dp.area}, live:this.fmt(s.live), liveRoll:this.roll(this.fmt(s.live)), liveDelta:s.live===s.prev?'0':(s.live>s.prev?'↑ ':'↓ ')+Math.abs(s.live-s.prev), /* 62: artış/azalış anlamlı renkte (başarı yeşili / kırmızı; panel rengi kırmızı olsa da karışmaz), değişmeyince nötr açık gri (koyu temada ters dönüp okunur kalır); alan aynı renk, %22 saydam */ liveDeltaC:s.live===s.prev?'#C9CCC5':s.live>s.prev?'var(--kb-basari-vurgu, #B9D9A4)':'#F2A3A7',liveStroke:s.live===s.prev?'#C9CCC5':s.live>s.prev?'var(--kb-basari-vurgu, #B9D9A4)':'#E57A80',liveFill:s.live===s.prev?'#C9CCC5':s.live>s.prev?'var(--kb-basari-vurgu, #8CBE6E)':'#E57A80', goStats:()=>api.go(ist?'stats':'news'),
      maintBg:maint?'#FFF1D1':'var(--kb-notr, #EDF0EA)', maintTrack:maint?'var(--kb-ana, #163300)':'#C9CCC5', maintX:maint?'20px':'0px',
      maintText:maint?'Site ziyaretçilere kapalı. Yalnızca yöneticiler giriş yapabilir.':'Site şu an herkese açık. Açarsan ziyaretçiler bakım notunu görür.',
      toggleMaint:()=>{ if(!(api.izin&&api.izin('ayar.yonet'))) return api.toast('info','Yalnızca yöneticiler','Bakım modunu yönetici açıp kapatır.');
        if(maint){ api.setDb('settings',st=>({...st,maintenance:false})).then(()=>api.toast('success','Bakım modu kapatıldı','Site yeniden yayında.'),()=>{}); }
        else api.modal({title:'Bakım modu açılsın mı?',body:'Ziyaretçiler bakım ekranını görür.',icon:I.wrench,tone:'neutral',confirm:'Bakım modunu aç',
          fields:[{key:'note',label:'Ziyaretçilere gösterilecek not',type:'area',value:db.settings.maintenanceNote}],
          onConfirm:v=>{ api.setDb('settings',st=>({...st,maintenance:true,maintenanceNote:v.note||st.maintenanceNote})).then(()=>api.toast('info','Bakım modu açık','Site ziyaretçilere kapatıldı.'),()=>{}); }}); },
      /* yama 315: yalnız verisi gelen (izni olan) kartlar — moderatöre sıfır yazılı kart çizilmez */
      istVar:PY.ist, pendingVar:PY.hab, yorumVar:PY.yrm,
      kpis:[
        oz.yayin_bugun!=null&&{label:'Bugün yayınlanan',value:this.fmt(oz.yayin_bugun),icon:I.news,bg:'var(--kb-yumusak, #E2F6D5)',go:()=>api.go('news')},
        (yon||P.tur==='yazar')&&{label:'Onay bekleyen',value:this.fmt(yon?(db.sayac||{}).haber:P.bekleyenSayi),icon:I.inbox,bg:'#FFEB69',go:()=>api.go('pending')},
        oz.yorum_bugun!=null&&{label:'Yeni yorum',value:this.fmt(oz.yorum_bugun),icon:I.comment,bg:'#A0E1E1',go:()=>api.go(api.izin&&api.izin('yorum.yonet',true)?'comments':'news')},
        (api.izin&&api.izin('bulten.yonet')&&oz.abone_bugun!=null)?{label:'Yeni abone',value:this.fmt(oz.abone_bugun),icon:I.card,bg:'#FFD7EF',go:()=>api.go('subscription')}
           :((P.etkilesim||{}).okuma!=null?{label:'Toplam okunma',value:sayiKisa(Number(P.etkilesim.okuma)||0),icon:I.card,bg:'#FFD7EF',go:()=>api.go('news')}:null),
      ].filter(Boolean),
      pending:bekleyen.map(p=>({title:p.title,sub:p.yazar+' · '+p.kategori+' · '+p.tarih,color:p.renk,initials:basHarf(p.yazar),open:()=>api.go('newsDetail',p.id),onaylar:yon,
        approve:async()=>{ if(!yon) return;
          api.setDb('pano',pn=>({...pn,bekleyen:(pn.bekleyen||[]).filter(x=>x.id!==p.id)}));
          try{ await api.rpc('approve_article',{p_article_id:p.id}); api.toast('success','Haber yayınlandı',p.title); api.yenile(); }
          catch(e){ api.toast('error','Yayınlanamadı',hataMetni(e)); api.yenile(); } }})),
      noPending:!bekleyen.length, noComments:!yorumlar.length, goPending:()=>api.go('pending'), goComments:()=>api.go('comments'),
      recentComments:yorumlar.map(c=>({name:c.ad,initials:basHarf(c.ad),color:c.renk,time:c.zaman,text:c.metin,newsTitle:'↳ '+c.haberBaslik,openNews:()=>c.haberId&&api.go('newsDetail',c.haberId)})),
      ranges:[[1,'Bugün'],['y','Dün'],[7,'7 gün'],[30,'30 gün'],[90,'90 gün'],['m','Bu ay']].map(([v,label])=>({label,pick:()=>this.setState({range:v,hover:null,geoCity:null}),bg:s.range===v?'var(--kb-ana, #163300)':'transparent',fg:s.range===v?'#fff':'var(--kb-ana, #163300)'})),
      rp:(()=>{ const fm=fmGun, d0=s.cFrom||gunEkle(T,-29), d1=s.cTo||T, days=Math.round((new Date(d1)-new Date(d0))/864e5)+1, isC=s.range==='c';
        const sh=k=>gunEkle(T,-k), oAy=(()=>{ const x=new Date(T.slice(0,8)+'01T12:00:00Z'); x.setUTCDate(0); return x.toISOString().slice(0,10); })();
        const hata=d1<d0?'Bitiş, başlangıçtan önce olamaz.':d1>T?'Bitiş bugünden sonra olamaz.':days>366?'En fazla 366 gün seçebilirsin.':d0<gunEkle(T,-800)?'En fazla 800 gün geriye gidebilirsin.':'';
        return {isOpen:!!s.rpOpen,label:isC?fm(s.cFrom2)+' – '+fm(s.cTo2):'Özel tarih',bd:isC?'var(--kb-ana, #163300)':'#C9CCC5',bg:isC?'var(--kb-yumusak, #E2F6D5)':'#fff',from:d0,to:d1,toBd:hata?'#CB272F':'#C9CCC5',summary:hata||days+' gün seçildi · '+fm(d0)+' – '+fm(d1),
          quick:[['Geçen hafta',sh(13),sh(7)],['Geçen ay',oAy.slice(0,8)+'01',oAy],['Bu yıl',T.slice(0,4)+'-01-01',T],['Son 6 ay',sh(182),T]].map(([label,a,b])=>({label,pick:()=>this.setState({cFrom:a,cTo:b})})),
          open:()=>this.setState({rpOpen:true}),close:()=>this.setState({rpOpen:false}),stop:e=>e.stopPropagation(),onFrom:e=>this.setState({cFrom:e.target.value}),onTo:e=>this.setState({cTo:e.target.value}),
          apply:()=>{ if(hata) return; this.setState({range:'c',cFrom2:d0,cTo2:d1,cDays:days,rpOpen:false,hover:null,geoCity:null}); }}; })(),
      statKpis:[
        {label:'Tekil okuyucu',value:yuk(this.fmt(oz2.ziyaretci)),...(hazir?degisim(oz2.ziyaretci,on2.ziyaretci):{delta:'…',...NOTR})},
        {label:'Sayfa görüntüleme',value:yuk(this.fmt(oz2.goruntulenme)),...(hazir?degisim(oz2.goruntulenme,on2.goruntulenme):{delta:'…',...NOTR})},
        {label:'Ort. okuma süresi',...(hazir?kpiSure:{value:'…',delta:'…',...NOTR})},
        {label:'Hemen çıkma',...(hazir?kpiCikma:{value:'…',delta:'…',...NOTR})},
      ].map((k,i)=>({etiket:k.label,deger:k.value,rozet:k.delta&&k.delta!=='—'&&k.delta!=='…'?{metin:k.delta,arka:k.bg,renk:k.fg}:undefined,
        /* 55: ortak özet kartları (Bildirimler tasarımı) — ilk kart vurgu */
        vurgu:i===0,ton:i===1?'var(--kb-yumusak, #E2F6D5)':'var(--kb-notr-acik, #F6F7F4)',
        ikon:['M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM22 19v-1a4 4 0 0 0-3-3.9M16 3.1a3.5 3.5 0 0 1 0 6.8','M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z','M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z','M9 21H5V3h4M16 17l5-5-5-5M21 12H9'][i]})),
      chart:{lineA:pa.line,areaA:pa.area,lineB:pb.line,from:fmGun(bas),to:bit===T?'Bugün':fmGun(bit)},
      hover,
      onChartMove:e=>{ const r=e.currentTarget.getBoundingClientRect(); const pct=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)); const i=Math.round(pct*(n-1)); if(i!==this.state.hover) this.setState({hover:i}); },
      onChartLeave:()=>this.setState({hover:null}),
      sources:kaynaklar.map(([label,v],i)=>({label,pct:Math.round(v/kyT*100)+'%',c:KR[i]})),
      donut,
      appKatVar:appK>=1.1,appKat:virgul(appK)+' kat',
      /* 76: mağazalar Trafik'in yanında tek kart: iki mağazanın toplamı, her mağazanın toplamı, son 30 gün ve puan */
      statMagaza:(()=>{ const Z=magazaOku(s.magaza); const L2=[['ios','App Store','/assets/logos/appstore.webp'],['android','Google Play','/assets/logos/android.png']].filter(([id])=>Z[id]&&Z[id].etkin);
        const tumler=L2.map(([id])=>{ const x=Z[id].indirme; return x&&x.tum!=null?x.tum:null; }).filter(n=>n!==null);
        const son=L2.map(([id])=>{ const x=Z[id].indirme; return x&&x.toplam!=null?x.toplam:null; }).filter(n=>n!==null);
        return {var:L2.length>0,toplam:tumler.length?this.fmt(tumler.reduce((t,n)=>t+n,0)):'—',
          son30:son.length?'Son 30 günde '+this.fmt(son.reduce((t,n)=>t+n,0))+' indirme':'',
          items:L2.map(([id,name,logo])=>{ const z=Z[id], x=z.indirme, t=toplamIndirme(x);
            return {ad:name,logo,n:t.deger||(t.durum==='hata'?'—':'Hesaplanıyor'),alt:x&&x.toplam!=null?'son '+x.gun+' gün '+this.fmt(x.toplam):'',
              puan:z.puan!=null?virgul(z.puan,1):null}; }),git:()=>api.go('mobile')}; })(),
      /* 74: "Mobil" artık ikiye ayrı: sitede mobil tarayıcı, uygulamada iOS ve Android (eski raporda yalnız toplamlar) */
      devices:(()=>{ const PL=X&&X.platform; if(!PL) return [['Mobil',CH.mobil,'var(--kb-ana, #163300)'],['Masaüstü',CH.masaustu,'var(--kb-vurgu, #9FE870)'],['Tablet',CH.tablet,'#A0E1E1']].map(([label,v,c])=>({label,pct:Math.round(Number(v||0)/chT*100)+'%',c}));
        const dig=Math.max(0,Number(PL.uygulama||0)-Number(PL.ios||0)-Number(PL.android||0));
        const R=[['Mobil tarayıcı',PL.web_mobil,'var(--kb-ana, #163300)'],['Masaüstü',PL.web_masaustu,'var(--kb-vurgu, #9FE870)'],['Tablet',PL.web_tablet,'#A0E1E1'],['iOS uygulaması',PL.ios,'#7E8FB8'],['Android uygulaması',Number(PL.android||0)+dig,'#FFD66B']];
        const tp=Math.max(1,R.reduce((t,[,v])=>t+Number(v||0),0));
        return R.filter(([,v],i)=>i<3||Number(v||0)>0).map(([label,v,c])=>({label,pct:Math.round(Number(v||0)/tp*100)+'%',c})); })(),
      topNews:HB.map((x,i)=>({rank:i+1,title:x.baslik,topic:x.kategori||'—',author:x.yazar||'—',views:this.fmt(x.okuma),w:Math.round(Number(x.okuma)/vmax*100)+'%',/* 59: haber ayrıntısını açamayan (analist) için satır bağlantısız */open:api.izin&&api.izin('haber.yaz',true)?()=>api.go('newsDetail',x.id):undefined})),
      topAuthors:((X&&X.yazarlar)||[]).map(a=>({id:a.id,name:a.ad,role:a.unvan||'Yazar',color:renkSec(a.id),initials:basHarf(a.ad),reads:sayiKisa(Number(a.okuma)),open:()=>api.go('authorDetail',a.id)})),
    };
  }
  /* 74: gösterge panelinin alt bölümü — son 7 gün: şehirlere göre okuma, en çok okunanlar, platform, uygulama indirmeleri.
     Hepsi gerçek veriden (admin_panel_istatistik, admin_magaza_durumu); veri yoksa kart sade bir boş durum gösterir. */
  altBolum(P,PY,AP,MZ,indirme,api){
    if(!PY.ist) return {var:false};
    /* 76: rapor hazırlanırken de bölüm görünür (harita nötr, satırlar iskelet); rapor alınamazsa sade bir not */
    const pr=this.state.panoRapor&&this.state.panoRapor.p===P?this.state.panoRapor:null;
    const R7=P.rapor||(pr&&pr.v)||{}, hazir=!!(P.rapor||(pr&&pr.v)), hata=!hazir&&!!(pr&&pr.hata), bekliyor=!hazir&&!hata&&!!(pr&&pr.bekliyor), yuk=!hazir&&!hata&&!bekliyor;
    const bosNot=hata?'Rapor şu an alınamadı.':bekliyor?'Rapor hazırlanıyor.':null;
    const M=window.TR_MAP, ilAd=p=>((M&&M.cities||[]).find(c=>c.p===Number(p))||{}).n||('İl '+p), nf=n=>this.fmt(n);
    const okur=(R7.iller||[]).filter(x=>Number(x.okuma)>0), haber=(R7.haber_illeri||[]).filter(x=>Number(x.okuma)>0);
    const mod=okur.length?'okur':haber.length?'haber':null;
    const il=(mod==='okur'?okur:haber).slice().sort((a,b)=>Number(b.okuma)-Number(a.okuma)).slice(0,6), ilMax=Math.max(1,...il.map(x=>Number(x.okuma)));
    /* 74: küçük harita — son 7 günün il okumaları (istatistik sayfasının ölçeğiyle); ile basınca İstatistikler'e gider */
    const ilDeger=new Map((mod==='okur'?okur:haber).map(x=>[Number(x.plaka),Number(x.okuma)])), hMax=Math.max(1,...ilDeger.values());
    const SC=[1,2,3,4,5].map(k=>'var(--kb-olcek-'+k+', '+['#DCEFD0','#B9E39B','#8FD45F','#4E9A22','#163300'][k-1]+')');
    const doldur=v=>v>0?SC[Math.min(4,Math.floor(Math.sqrt(v/hMax)*5))]:'var(--kb-notr, #EDF0EA)';
    const HB=(R7.haberler||[]).slice(0,5);
    const PL=R7.platform||{}, web=Number(PL.web_mobil||0)+Number(PL.web_tablet||0)+Number(PL.web_masaustu||0), ios=Number(PL.ios||0), andr=Math.max(0,Number(PL.uygulama||0)-ios);
    const pt=Math.max(1,web+ios+andr);
    const platform=[['Web',web,'var(--kb-ana, #163300)'],['iOS',ios,'#7E8FB8'],['Android',andr,'#FFD66B']].map(([ad,n,c])=>({ad,n:nf(n),p:Math.round(n/pt*100)+'%',w:(n/pt*100).toFixed(2)+'%',c}));
    return {var:true,
      sehirBaslik:mod==='haber'?'Haberin iline göre okuma':'Şehirlere göre okuma',
      sehirAlt:mod==='haber'?'Son 7 gün · okunan haberlerin ili':'Son 7 gün',
      sehirler:il.map((x,i)=>({r:i+1,ad:ilAd(x.plaka),n:nf(x.okuma),w:Math.max(6,Math.round(Number(x.okuma)/ilMax*100))+'%'})),
      sehirBos:!yuk&&!il.length,sehirBosMetin:bosNot||'Henüz il verisi yok.',sehirGit:()=>api.go('stats'),
      yuk,iskSehir:yuk?[64,52,44,36]:[],iskHaber:yuk?[92,78,86,70,60]:[],
      /* 76: veri yokken de harita (bütün iller nötr) */
      harita:!!M,haritaVb:M?M.vb:'0 0 10 10',
      haritaYollar:M?M.cities.map(c=>{ const v=ilDeger.get(c.p)||0; return {d:c.d,fill:doldur(v),t:c.n+(v?' · '+nf(v)+' okuma':' · okuma yok')}; }):[],
      haberler:HB.map((h,i)=>({r:i+1,baslik:h.baslik||'(başlıksız)',n:nf(h.okuma),ac:api.izin&&api.izin('haber.yaz',true)?()=>api.go('newsDetail',h.id):undefined})),
      haberBos:!yuk&&!HB.length,haberBosMetin:bosNot||'Henüz okuma yok.',
      platform:yuk?[]:platform,platformBos:web+ios+andr===0,iskPlatform:yuk?[46,38,30]:[],
      /* 76: mağazalar üst sırada (stores) — alttaki kart tekrar etmesin */
      magazaVar:false,
      magaza:AP.map(([id,name,logo])=>({ad:name,logo,n:indirme(id)||'—',puan:MZ[id]&&MZ[id].puan!=null?virgul(MZ[id].puan,1):null})),
      magazaGit:()=>api.go('mobile')};
  }
  render() { return <AdminInsightsSablon v={kapsam(this)} />; }
}
