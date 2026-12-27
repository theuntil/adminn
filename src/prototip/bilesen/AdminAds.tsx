// @ts-nocheck
/* eslint-disable */
/* Kaynak: AdminAds.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import AdminAdsSablon from "../sablon/AdminAds";
import { hataMetni } from "../veri/canli";
import { r2Yukle } from "@/lib/upload";
import { GORSEL_SINIRI, gorselDosyaHatasi } from "@/lib/gorsel-dosya";
import { ALANLAR, BUGUN, bitisAni } from "../veri/alan/reklam";

export default class AdminAds extends DCLogic {
  /* GERÇEK: bugün ve aralıklar gerçek tarihten; alanlar sitedeki gerçek yerleşimler (veri/alan/reklam.ts) */
  TODAY=BUGUN();
  state = { cfgOpen:false, sideF:'', tab:'rail', q:'', f:'all', ownerF:'', limit:30, ed:null, range:'month', from:BUGUN().slice(0,8)+'01', to:BUGUN(), accList:'range', ridSeen:null };
  ZONES=ALANLAR.map(z=>[z.id,z.ad,z.olcu]);
  islem(ad,args,ok,sonra){ const {api}=this.props; return api.rpc(ad,args).then(r=>{ if(ok) api.toast('success',ok); api.yenile(); if(sonra) sonra(r); return r; },e=>{ api.toast('error','İşlem yapılamadı',hataMetni(e)); throw e; }); }
  componentDidMount(){ this.chk(); } componentDidUpdate(){ this.chk(); }
  chk(){ const {rid,view}=this.props; if(view==='ads'&&rid==='new'&&this.state.ridSeen!=='new'){ this.setState({ridSeen:'new'}); this.openEd(null); } if(rid!=='new'&&this.state.ridSeen==='new') this.setState({ridSeen:null}); }
  /* yama 315: reklam yönetme izni yalnız "kendi" kapsamındaysa kişi yalnız kendi reklamlarını görür ve açar */
  me(){ const a=this.props.api; const tam=!!(a&&a.izin&&a.izin('reklam.yonet')); return tam?null:String(((a&&a.ben&&a.ben())||{}).id||'')||null; }
  d2s(d){ return d.toISOString().slice(0,10); }
  addM(s,m){ const d=new Date((s||this.TODAY)+'T12:00:00'); d.setMonth(d.getMonth()+m); return this.d2s(d); }
  fmt(s){ if(!s) return ''; const M=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara']; const d=new Date(s+'T12:00:00'); return d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear(); }
  days(a,b){ return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5); }
  st(a){ const t=this.TODAY; if(a.paused) return ['Duraklatıldı','var(--kb-notr, #EDF0EA)','#454745']; if(a.start&&a.start>t) return ['Planlandı','#E6F0FF','#1A3D8F']; if(a.end&&a.end<t) return ['Süresi doldu','#FBE6E7','#A11F26']; if(a.end&&this.days(t,a.end)<=7) return ['Yakında bitiyor','#FFF1D1','#6B4500']; return ['Yayında','var(--kb-basari-zemin, #E2F6D5)','var(--kb-basari-yazi, #163300)']; }
  openEd(a,owner){ const me=this.me(); this.setState({ed:{mode:a?'view':'edit',id:a?a.id:null,d:a?{...a}:{img:'',imgKey:'',file:null,link:'',side:'İkisi',note:'',start:this.TODAY,end:this.addM(this.TODAY,1),owner:owner||me||''},err:{}}}); }
  eset(p){ this.setState(s=>({ed:{...s.ed,d:{...s.ed.d,...p},err:{}}})); }
  closeEd=()=>{ this.setState({ed:null}); if(this.props.rid==='new') this.props.api.go('ads'); };
  /* GERÇEK: görsel R2'ye (önek izni "reklam", klasör nötr "kg/" — 46), kayıt admin_reklam_ekle / admin_reklam_guncelle; reklam eklendiği an yayına girer */
  saveEd=async()=>{ const {api}=this.props, e=this.state.ed, d=e.d, err={}; if(!d.img) err.img=1; if(!/^https?:\/\/.+\..+/.test(d.link||'')) err.link=1; if(d.end&&d.end<=this.TODAY) err.end=1;
    if(Object.keys(err).length){ this.setState({ed:{...e,err}}); api.toast('error','Eksik bilgi',err.img?'Reklam görseli gerekli.':err.link?'Geçerli bir adres gir (https://…).':'Bitiş tarihi bugünden sonra olmalı.'); return; }
    if(this.__kaydediyor) return; this.__kaydediyor=true;
    try{ let key=d.imgKey||''; if(d.file){ const y=await r2Yukle(d.file,'reklam',d.file.name); key=y.key; }
      const p={hedef_url:d.link.trim(),not_metni:d.note||'',biter_at:d.end?bitisAni(d.end):'',...(key&&key!==d.imgKey?{gorsel_key:key}:{})};
      if(e.id) await api.rpc('admin_reklam_guncelle',{p:{id:e.id,...p}});
      else await api.rpc('admin_reklam_ekle',{p:{...p,gorsel_key:key,tur:'rail',yer:'rail',...(this.me()?{}:d.owner?{sahip:d.owner}:{})}});
      api.toast('success',e.id?'Reklam güncellendi':'Reklam eklendi',(d.link||'').replace(/^https?:\/\//,'').split('/')[0]); api.yenile();
      if(e.id) this.setState({ed:{...e,mode:'view',err:{},d:{...d,file:null,imgKey:key}}}); else this.closeEd(); }
    catch(x){ api.toast('error','Kaydedilemedi',hataMetni(x)); } finally{ this.__kaydediyor=false; } };
  extend(a,m){ const base=a.end&&a.end>this.TODAY?a.end:this.TODAY; const end=this.addM(base,m); return this.islem('admin_reklam_guncelle',{p:{id:a.id,biter_at:bitisAni(end),aktif:true}},m+' ay uzatıldı').then(()=>end,()=>null); }
  range(){ const s=this.state, t=this.TODAY, ay=t.slice(0,8)+'01'; if(s.range==='custom') return [s.from,s.to]; if(s.range==='month') return [ay,t]; if(s.range==='last'){ const bas=this.addM(ay,-1); return [bas,this.d2s(new Date(new Date(ay+'T12:00:00').getTime()-864e5))]; } if(s.range==='7') return [this.d2s(new Date(new Date(t).getTime()-6*864e5)),t]; if(s.range==='30') return [this.d2s(new Date(new Date(t).getTime()-29*864e5)),t]; return [t.slice(0,4)+'-01-01',t]; }
  renderVals(){
    const {db,api,view,rid}=this.props; if(!db||!api) return {isMain:true,ed:{open:false}};
    const s=this.state, me=this.me(), isSuper=!me, accs=db.adAccounts||[], acc=id=>accs.find(a=>a.id===id);
    const all=(db.railAds||[]).filter(a=>!me||a.owner===me);
    const host=l=>(l||'').replace(/^https?:\/\//,'').split('/')[0]||'—';
    const nf=n=>Number(n||0).toLocaleString('tr-TR');
    const mapAd=a=>{ const [status,sBg,sFg]=this.st(a), o=acc(a.owner); return {...a,status,sBg,sFg,host:host(a.link),side:a.side==='İkisi'?'Sol + Sağ':a.side,dateTxt:a.end?('Bitiş '+this.fmt(a.end)):'Süresiz',ownerL:(o?o.name:'Yönetim')[0],open:()=>this.openEd(a),clicks:nf(a.clicks),views:nf(a.views),added:this.fmt(a.added),op:1 /* 63: duraklatılmış/süresi dolmuş satır soluklaşmıyor (yazı okunmuyordu); durum rozeti söylüyor */,showOwner:isSuper,owner:o?o.name:'Yönetim',ownerColor:o?o.color:'#C9CCC5',edit:()=>this.openEd(a),ext1:()=>this.extend(a,1),ext2:()=>this.extend(a,2)}; };
    const q=s.q.toLocaleLowerCase('tr');
    const FL=[['all','Tümü',()=>true,'var(--kb-ana, #163300)'],['live','Yayında',a=>this.st(a)[0]==='Yayında','var(--kb-basari, #2F7D1E)'],['soon','Yakında bitiyor',a=>this.st(a)[0]==='Yakında bitiyor','#DF8700'],['exp','Süresi doldu',a=>this.st(a)[0]==='Süresi doldu','#CB272F'],['open','Süresiz',a=>!a.end,'#868685']];
    const base=all.filter(a=>(!s.ownerF||(s.ownerF==='__admin'?!a.owner:a.owner===s.ownerF))&&(!s.sideF||a.side===s.sideF)&&(!q||(a.link+' '+(a.note||'')+' '+((acc(a.owner)||{}).name||'')).toLocaleLowerCase('tr').includes(q)));
    const filt=base.filter((FL.find(x=>x[0]===s.f)||FL[0])[2]);
    const cfgD=db.railCfg||{on:true,mobil:true,speed:5,order:'Sıralı',gap:'Orta',side:'İkisi',hover:true,mobile:true,newTab:true};
    const setCfg=p=>{ api.setDb('railCfg',x=>({...(x||cfgD),...p})); };
    /* GERÇEK: hız, sıra ve açık/kapalı site ayarı. yama 316 (6f): sitede sabit olanlar (aralık, üstte durma, yeni sekme, mobil)
       seçilebilir gibi gösterilmez */
    const seg=(k,label,o)=>({label,items:o.map(x=>({label:x,bg:cfgD[k]===x?'var(--kb-ana, #163300)':'transparent',fg:cfgD[k]===x?'#fff':'var(--kb-ana, #163300)',pick:()=>setCfg({[k]:x})}))});
    const tog=(k,label)=>({label,on:!!cfgD[k],track:cfgD[k]?'var(--kb-ana, #163300)':'#C9CCC5',x:cfgD[k]?'18px':'0px',fn:()=>setCfg({[k]:!cfgD[k]})});
    const live=all.filter(a=>this.st(a)[0]==='Yayında'||this.st(a)[0]==='Yakında bitiyor').slice(0,10);
    const dur=Math.max(2,Math.round([8,6,4.5,3.5,2.6,2,1.5,1.1,0.8,0.5][Math.min(10,Math.max(1,cfgD.speed))-1]*Math.max(3,live.length)));
    const h=React.createElement; const col=[...live,...live].map((a,i)=>h('div',{key:i,style:{height:'78px',margin:'0 8px 8px',borderRadius:'8px',backgroundImage:'url('+a.img+')',backgroundSize:'cover',backgroundPosition:'center'}}));
    const railPreview=h('div',{style:{paddingTop:'8px',animation:'adRail '+dur+'s linear infinite'}},col);
    /* GERÇEK: alan = sitedeki yerleşim; bant alanında sıradaki ilk reklam, yerleşimde ilk kayıt gösterilir */
    const AC=db.adsCfg||{}, BA=db.bandAds||[], SL=db.adSlots||[];
    /* 69: yalnız uygulamadaki alan (akış bandı) sitenin genel bant anahtarına bağlı değil — kendi anahtarı yeter;
       açınca sitenin bantları açılmaz (web ve mobil ayrı) */
    const zc=id=>{ const Z=ALANLAR.find(x=>x.id===id)||ALANLAR[0], bant=Z.sis==='bant', r=bant?BA.find(x=>x.yer===Z.yer):SL.find(x=>x.yer===Z.yer), yalnizUygulama=Z.sayfa.length===1&&Z.sayfa[0]==='app', genel=yalnizUygulama?true:bant?AC.bant!==false:AC.slot===true;
      return {Z,r,bant,genel,on:!!r&&genel&&(bant?!r.paused:!!r.on),src:!bant&&r&&r.code&&!r.imgKey?'code':'img',img:r?r.img:'',link:r?r.link:'',code:r&&r.code?r.code:'',views:r?r.views:0,clicks:r?r.clicks:0,pages:Z.sayfa,devs:['desktop','mobile']}; };
    const zKaydet=(id,p)=>{ const z=zc(id), Z=z.Z;
      if(z.bant){ if(z.r) return this.islem('admin_reklam_guncelle',{p:{id:z.r.id,...(p.gorsel_key?{gorsel_key:p.gorsel_key}:{}),...(p.hedef_url!==undefined?{hedef_url:p.hedef_url}:{}),...(p.aktif!==undefined?{aktif:p.aktif}:{})}},'Alan güncellendi');
        if(!p.gorsel_key) return api.toast('info','Önce görsel yükle','Bant alanı görsel ve bağlantıyla açılır.');
        if(!/^https?:\/\//.test(p.hedef_url||'')) return api.toast('error','Önce bağlantıyı yaz','Görsel yüklemeden önce https:// ile başlayan adresi gir.');
        return this.islem('admin_reklam_ekle',{p:{tur:'banner',yer:Z.yer,gorsel_key:p.gorsel_key,hedef_url:p.hedef_url,biter_at:'',on_sira:true}},'Alan yayında'); }
      const q={placement:Z.yer,name:Z.ad,...p}; if(z.r) q.id=z.r.id;
      if(!z.r&&!q.image_key&&!q.embed_html) return api.toast('info','Önce görsel ya da reklam kodu ekle');
      /* 32 (G-05): ayar yönetme izni olmayanın yazdığı kod onaya düşer (okura gitmez) */
      const onayci=!!(api.izin&&api.izin('ayar.yonet'));
      return this.islem('admin_ad_upsert',{p:q},p.embed_html!==undefined&&!onayci&&p.embed_html?'Kod yönetici onayına gönderildi':z.r?'Alan güncellendi':'Alan yayında'); };
    const zGenel=(z,ac)=>this.islem('admin_update_settings',{p_patch:z.bant?{ads_banner_enabled:ac}:{ads_enabled:ac}},ac?(z.bant?'Bant reklamları açıldı':'Yerleşim reklamları açıldı'):null);
    const zToggle=id=>{ const z=zc(id); if(!z.r) return this.setState({zone:id,zOpen:true});
      if(z.on) return zKaydet(id,z.bant?{aktif:false}:{is_active:false});
      const ac=()=>zKaydet(id,z.bant?{aktif:true}:{is_active:true}); if(!z.genel) return zGenel(z,true).then(ac); return ac(); };
    const out={isMain:view==='ads',isAcc:view==='adAccount',isSuper,
      tabs:[['rail','Dikey kayan'],['other','Diğer alanlar']].map(([k,label])=>({label,bg:s.tab===k?'var(--kb-ana, #163300)':'transparent',fg:s.tab===k?'#fff':'var(--kb-ana, #163300)',pick:()=>this.setState({tab:k})})),
      tabRail:s.tab==='rail'||!isSuper&&s.tab==='acc',tabOther:s.tab==='other',tabAcc:isSuper&&s.tab==='acc',newAd:()=>this.openEd(null),
      cfg:{speed:cfgD.speed,speedLabel:['','Çok yavaş','Yavaş','Yavaş','Orta','Orta','Orta','Hızlı','Hızlı','Çok hızlı','En hızlı'][cfgD.speed]+' · '+dur+' sn tur',onSpeed:e=>setCfg({speed:+e.target.value}),
        segs:[seg('order','Sıra',['Sıralı','Rastgele','Yeniler önce'])],
        /* 69 (YAMA 349): web sitesi ve mobil uygulama ayrı açılır */
        toggles:[tog('on','Web sitesinde'),tog('mobil','Mobil uygulamada')]},
      railPreview, q:s.q, onQ:e=>this.setState({q:e.target.value,limit:30}),
      /* 55: süzgeç kartları ortak özet kartı tasarımında (Bildirimler); seçili kart koyu */
      filtreKart:FL.map(([k,label,fn])=>{ const O={all:['Bütün dikey reklamlar','var(--kb-notr-acik, #F6F7F4)','M4 6h16M4 12h16M4 18h10'],live:['Şu an sitede dönüyor','var(--kb-yumusak, #E2F6D5)','M5 12.5l4.5 4.5L19 7'],soon:['7 gün içinde bitiyor','#FFF1D1','M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'],exp:['Bitiş tarihi geçti','#FBE6E7','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9l6 6M15 9l-6 6'],open:['Bitiş tarihi yok','var(--kb-notr-acik, #F6F7F4)','M6.5 8.5C3 8.5 3 15.5 6.5 15.5S11 12 12 12s2.5-3.5 5.5-3.5 3.5 7 0 7S13 12 12 12 10 8.5 6.5 8.5z']}[k];
        return {anahtar:k,etiket:label,deger:base.filter(fn).length.toLocaleString('tr-TR'),aciklama:O[0],ton:O[1],ikon:O[2],secili:s.f===k,tikla:()=>this.setState({f:k,limit:30})}; }),sideF:s.sideF,onSideF:e=>this.setState({sideF:e.target.value,limit:30}),cfgOpen:s.cfgOpen,openCfg:()=>this.setState({cfgOpen:true}),closeCfg:()=>this.setState({cfgOpen:false}),stop:e=>e.stopPropagation(),showCfgBtn:isSuper&&(s.tab==='rail'),
      ownerF:s.ownerF,onOwnerF:e=>this.setState({ownerF:e.target.value,limit:30}),accOpts:accs.map(a=>({id:a.id,name:a.name})),
      rail:filt.slice(0,s.limit).map(mapAd),noRail:!filt.length,
      /* 68: boş durum (3B simge) */
      railBos:((s.q||'').trim()||s.f!=='all'||s.sideF||s.ownerF)?{simge:'search',baslik:'Bu süzgece uyan reklam yok'}:{simge:'pay',baslik:'Henüz reklam yok'},hasMore:filt.length>s.limit,moreLabel:'Daha fazla göster ('+(filt.length-s.limit)+' kaldı)',more:()=>this.setState({limit:s.limit+30}),
      zones:this.ZONES.map(([id,name,size])=>{ const z=zc(id), ctr=z.views?'%'+(z.clicks/z.views*100).toFixed(2).replace('.',','):'%0';
        return {name,size,line:!z.r?'Reklam yok · eklemek için dokun':!z.genel?'Kapalı · '+(z.bant?'bant':'yerleşim')+' reklamları genel olarak kapalı':z.on?(nf(z.views)+' gösterim · '+nf(z.clicks)+' tık · CTR '+ctr):'Kapalı',where:z.on?'Yayında':'Kapalı',op:1 /* 63: kapalı yuva soluklaşmıyor; durum yazısı söylüyor */,on:z.on,track:z.on?'var(--kb-ana, #163300)':'#C9CCC5',x:z.on?'18px':'0px',stats:[['Gösterim',z.r?nf(z.views):'—'],['CTR',z.r?ctr:'—']].map(([k,v])=>({k,v})),toggle:()=>zToggle(id),open:()=>this.setState({zone:id,zOpen:true})}; }),
      zn:(()=>{ const o={}; this.ZONES.forEach(([id])=>{ const on=(s.zone||'top')===id, z=zc(id); o[id]={pick:()=>this.setState({zone:id}),bd:on?'var(--kb-ana, #163300)':(z.on?'var(--kb-vurgu, #9FE870)':'#C9CCC5'),bg:on?'var(--kb-yumusak, #E2F6D5)':(z.on?'var(--kb-acik, #F6FBF1)':'#fff'),fg:on?'var(--kb-ana, #163300)':(z.on?'var(--kb-ana, #163300)':'#868685')}; }); return o; })(),
      zs:(()=>{ const id=s.zone||ALANLAR[0].id, D=this.ZONES.find(x=>x[0]===id)||this.ZONES[0], z=zc(id), src=s.zSrc&&s.zSrc[id]?s.zSrc[id]:z.src, tl=s.zTaslak&&s.zTaslak[id]||{};
        /* bağlantı ve kod yazılırken 0,8 sn durunca kaydedilir */
        const yaz=(alan,deger)=>{ this.setState(x=>({zTaslak:{...(x.zTaslak||{}),[id]:{...((x.zTaslak||{})[id]||{}),[alan]:deger}}})); clearTimeout(this.__zt); this.__zt=setTimeout(()=>{
          if(alan==='link'){ const u=deger.trim(); if(u&&!(z.bant?/^https?:\/\//:/^https:\/\//).test(u)) return api.toast('error','Geçerli bir adres gir',z.bant?'http:// ya da https:// ile başlamalı.':'https:// ile başlamalı.'); if(!z.r) return; zKaydet(id,z.bant?{hedef_url:u}:{target_url:u||''}); }
          else { if(z.bant) return; zKaydet(id,{embed_html:deger}); } },800); };
        return {isOpen:!!s.zOpen,close:()=>this.setState({zOpen:false,zTaslak:{}}),stop:e=>e.stopPropagation(),name:D[1],size:D[2]+' önerilen',where:z.on?'Yayında':z.r?'Kapalı':'Reklam yok',on:z.on,track:z.on?'var(--kb-ana, #163300)':'#C9CCC5',x:z.on?'20px':'0px',toggle:()=>zToggle(id),
          /* 68: sıfır 0 yazılır */stats:[['Gösterim',nf(z.views||0)],['CTR',z.views?'%'+(z.clicks/z.views*100).toFixed(2).replace('.',','):'%0'],['Tık',nf(z.clicks||0)]].map(([k,v])=>({k,v})),
          /* 69: bant alanı (site ve uygulama) yalnız görsel + bağlantıyla çalışır — işe yaramayan "Reklam kodu" seçeneği gösterilmez */
          kaynakSecimi:!z.bant,
          srcs:[['img','Görsel + bağlantı'],['code','Reklam kodu']].map(([v,label])=>({label,bg:src===v?'var(--kb-ana, #163300)':'transparent',fg:src===v?'#fff':'var(--kb-ana, #163300)',pick:()=>{ if(v==='code'&&z.bant) return api.toast('info','Bu alana reklam kodu konamaz','Bant alanları görsel ve bağlantıyla çalışır; reklam kodu için yerleşim alanlarını kullan.'); this.setState(x=>({zSrc:{...(x.zSrc||{}),[id]:v}})); }})),isImg:src==='img',isCode:src==='code',
          /* 32 (G-05): onay bekleyen kod */
          bekleyen:!!(z.r&&z.r.pending),bekleyenKod:z.r&&z.r.pending?String(z.r.pending).slice(0,4000):'',
          bekleyenAlt:z.r&&z.r.pendingAt?new Date(z.r.pendingAt).toLocaleString('tr-TR',{dateStyle:'medium',timeStyle:'short'})+' · onay bekliyor':'Onay bekliyor',
          onaylayabilir:!!(api.izin&&api.izin('ayar.yonet')),beklemeNotu:'Yönetici onaylayınca yayına girer; o zamana kadar önceki kod görünür.',
          onayla:()=>z.r&&this.islem('admin_reklam_kod_karar',{p_id:z.r.id,p_onay:true},'Reklam kodu onaylandı'),
          reddet:()=>z.r&&this.islem('admin_reklam_kod_karar',{p_id:z.r.id,p_onay:false},'Reklam kodu reddedildi'),
          img:z.img||'',imgTxt:z.img?'':'Görsel yükle',link:tl.link!==undefined?tl.link:(z.link||''),code:tl.code!==undefined?tl.code:(z.code||''),onLink:e=>yaz('link',e.target.value),onCode:e=>yaz('code',e.target.value),
          onFile:e=>{ const fl=e.target.files&&e.target.files[0]; e.target.value=''; if(!fl) return; const link=(tl.link!==undefined?tl.link:z.link||'').trim();
            /* 64: imzanın reddedeceği görsel yüklenmeye çalışılmaz (reklam: en çok 8 MB) */
            const gh=gorselDosyaHatasi(fl,GORSEL_SINIRI.reklam); if(gh){ api.toast('error','Bu görsel yüklenemez',gh); return; }
            api.toast('info','Görsel yükleniyor'); r2Yukle(fl,'reklam',fl.name).then(y=>zKaydet(id,z.bant?{gorsel_key:y.key,hedef_url:link}:{image_key:y.key,...(link?{target_url:link}:{}),is_active:true}),x=>api.toast('error','Görsel yüklenemedi',hataMetni(x))); },
          /* 69/70: bant alanları sitede ve iOS uygulamasında, yerleşimler yalnız sitede, akış bandı yalnız iOS uygulamasında
             (Android uygulaması yalnız kayan şeridi gösterir) */
          yer:(z.pages||[]).includes('app')?'iOS uygulamasında, ana sayfa akışında':(z.pages||[]).map(x=>({all:'Tüm sayfalarda',home:'Ana sayfada',news:'Haber sayfasında',cat:'Kategori sayfasında'})[x]).filter(Boolean).join(', ')+(z.bant?' · sitede ve iOS uygulamasında':' · sitede')}; })(),
      slots:[],
      accounts:accs.map(a=>{ const mine=(db.railAds||[]).filter(r=>r.owner===a.id); return {...a,l:a.name[0],open:()=>api.go('adAccount',a.id),stats:[['Reklam',mine.length],['Yayında',mine.filter(r=>['Yayında','Yakında bitiyor'].includes(this.st(r)[0])).length],['Tık',nf(mine.reduce((t,r)=>t+r.clicks,0))]].map(([k,v])=>({k,v}))}; }),
      /* GERÇEK: reklam hesabı davetle açılır (admin_davet_olustur rol=reklam); hesap adı, kabulde yazılan ad soyaddır */
      /* 66: reklam hesabı daveti panelin tek davet ekranında (tam sayfa; rol: reklam) */
      newAcc:()=>api.davet({rol:'reklam'})};
    if(view==='adAccount'){ const a=acc(rid)||accs[0]||{name:'—',color:'var(--kb-notr, #EDF0EA)'}; const [f,t]=this.range(); const mine=(db.railAds||[]).filter(r=>r.owner===a.id); const inR=mine.filter(r=>r.added>=f&&r.added<=t);
      /* GERÇEK: tıklama günlük tutulmaz; grafik reklam başına toplam tıklamayı gösterir */
      const srl=[...mine].sort((x,y)=>(x.added||'').localeCompare(y.added||'')), bars=srl.map(r=>({v:r.clicks,t:host(r.link)+' · '+nf(r.clicks)+' tık'})), tc=mine.reduce((x,r)=>x+r.clicks,0);
      const mx=Math.max(1,...bars.map(b=>b.v)); const views=mine.reduce((x,r)=>x+r.views,0);
      const R=[['month','Bu ay'],['last','Geçen ay'],['7','Son 7 gün'],['30','Son 30 gün'],['year','Bu yıl'],['custom','Özel']];
      const list=s.accList==='range'?inR:mine;
      out.ac={...a,l:(a.name||'?')[0],addFor:()=>this.openEd(null,a.id),custom:s.range==='custom',from:s.from,to:s.to,onFrom:e=>this.setState({from:e.target.value}),onTo:e=>this.setState({to:e.target.value}),rangeTxt:this.fmt(f)+' – '+this.fmt(t),
        ranges:R.map(([k,label])=>({label,bg:s.range===k?'var(--kb-ana, #163300)':'transparent',fg:s.range===k?'#fff':'var(--kb-ana, #163300)',pick:()=>this.setState({range:k})})),
        /* 55: ortak özet kartları (Bildirimler tasarımı) */
        ozet:[{etiket:'Toplam tıklama',deger:nf(tc),aciklama:'Seçili aralıkta',vurgu:true,ikon:'M9 3v6M4.2 5.2l4.2 4.2M3 10h6M13 13l8 3-3.5 1.5L16 21z'},
          {etiket:'Eklenen reklam',deger:String(inR.length),aciklama:'Seçili aralıkta eklenen',ton:'var(--kb-notr-acik, #F6F7F4)',ikon:'M12 5v14M5 12h14'},
          {etiket:'Yayında',deger:String(mine.filter(r=>['Yayında','Yakında bitiyor'].includes(this.st(r)[0])).length),aciklama:'Şu an sitede dönen',ton:'var(--kb-yumusak, #E2F6D5)',ikon:'M5 12.5l4.5 4.5L19 7'},
          {etiket:'Toplam gösterim',deger:nf(views),aciklama:'Seçili aralıkta',ton:'var(--kb-notr-acik, #F6F7F4)',ikon:'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'},
          {etiket:'Tıklama oranı',deger:views?'%'+(tc/views*100).toFixed(2).replace('.',','):'%0',aciklama:'Tıklama / gösterim',ton:'var(--kb-notr-acik, #F6F7F4)',ikon:'M19 5L5 19M7.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM16.5 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z'}],
        bars:bars.map(b=>({h:Math.max(3,Math.round(b.v/mx*100))+'%',c:'var(--kb-vurgu, #9FE870)',t:b.t})),chartNote:'reklam başına toplam tıklama',d0:srl.length?this.fmt(srl[0].added):'',d1:srl.length?this.fmt(srl[srl.length-1].added):'',
        listOpts:[['range','Bu aralıkta eklenenler'],['all','Tümü']].map(([k,label])=>({label,bg:s.accList===k?'var(--kb-ana, #163300)':'transparent',fg:s.accList===k?'#fff':'var(--kb-ana, #163300)',pick:()=>this.setState({accList:k})})),
        ads:list.map(mapAd),noAds:!list.length}; }
    const e=s.ed;
    if(e){ const d=e.d, left=d.end?this.days(this.TODAY,d.end):null, editing=e.mode==='edit', o=acc(d.owner), [stx,,sfg]=this.st(d);
      const tot=d.end?Math.max(1,this.days(d.start||d.added||this.TODAY,d.end)):0, used=d.end?Math.min(tot,Math.max(0,this.days(d.start||d.added||this.TODAY,this.TODAY))):0;
      const ext=m=>()=>{ if(e.id&&!editing){ this.extend(d,m).then(end=>{ if(end){ this.eset({end,paused:false}); this.setState(x=>({ed:{...x.ed,mode:'view'}})); } }); } else { const b=d.end&&d.end>this.TODAY?d.end:this.TODAY; this.eset({end:this.addM(b,m)}); } };
      const ini=n=>(n||'?').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
      out.ed={open:true,d,isView:!editing,isEditing:editing,heading:editing?(e.id?'Reklamı düzenle':'Yeni dikey reklam'):host(d.link),status:stx,sFg:sfg,saveLabel:e.id?'Kaydet':'Reklamı ekle',
        hasImg:!!d.img,noImg:!d.img,canChangeImg:editing&&!!d.img,imgCur:editing?'pointer':'default',imgBd:e.err.img?'#CB272F':(editing?'#C9CCC5':'transparent'),linkBd:e.err.link?'#CB272F':'#C9CCC5',endBd:e.err.end?'#CB272F':'#C9CCC5',canOwner:isSuper,dated:!!d.end,hasNote:!!d.note,
        by:o?{name:o.contact||o.name,sub:o.name+' · '+o.email,l:ini(o.contact||o.name),color:o.color,hasAcc:isSuper,go:()=>{ this.setState({ed:null}); api.go('adAccount',o.id); }}:{name:d.ekleyen||((api.ben&&api.ben()||{}).ad)||'Yönetim',sub:'Yönetim reklamı'+(d.ekleyenEposta?' · '+d.ekleyenEposta:''),l:ini(d.ekleyen||'Yönetim'),color:'#FFC091',hasAcc:false,go:()=>{}},
        stats:[['Tıklama',nf(d.clicks)],['Gösterim',nf(d.views)],['Tıklama oranı',d.views?'%'+(d.clicks/d.views*100).toFixed(2).replace('.',','):'%0']].map(([k,v])=>({k,v})),
        range:d.end?(this.fmt(d.start||d.added)+' → '+this.fmt(d.end)):('Başlangıç '+this.fmt(d.start||d.added)+' · süresiz'),left:left===null?'Süresiz':left<0?(-left)+' gün önce bitti':left+' gün kaldı',pct:d.end?Math.round(used/tot*100)+'%':'100%',barC:left!==null&&left<0?'#CB272F':left!==null&&left<=7?'#DF8700':'var(--kb-vurgu, #9FE870)',
        exts:[1,2,3].map(m=>({label:'+'+m+' ay uzat',fn:ext(m)})),extsEdit:[1,2,3,6].map(m=>({label:'+'+m+' ay',fn:ext(m)})),
        sideTxt:d.side==='İkisi'?'Sol + Sağ':d.side,addedTxt:this.fmt(d.added||d.start),
        close:this.closeEd,save:this.saveEd,toEdit:()=>this.setState(x=>({ed:{...x.ed,mode:'edit'}})),cancel:()=>{ if(e.id){ const orig=(db.railAds||[]).find(x=>x.id===e.id); this.setState({ed:{...e,mode:'view',d:{...orig},err:{}}}); } else this.closeEd(); },
        onLink:ev=>this.eset({link:ev.target.value}),onNote:ev=>this.eset({note:ev.target.value}),
        /* GERÇEK: sahip yalnız yeni reklamda seçilir (YAMA 310 {sahip}); reklam eklendiği an yayına girer */
        onOwner:ev=>{ if(e.id) return api.toast('info','Reklamın sahibi değiştirilemez','Hesaba ait reklamı silip o hesap adına yeniden ekleyebilirsin.'); this.eset({owner:ev.target.value}); },
        onStart:()=>api.toast('info','Reklam eklendiği an yayına girer','Başlangıç tarihi seçilemez; ileri tarihli reklamı o gün ekle.'),onEnd:ev=>this.eset({end:ev.target.value}),
        onFile:ev=>{ const fl=ev.target.files&&ev.target.files[0]; ev.target.value=''; if(!fl) return; const gh=gorselDosyaHatasi(fl,GORSEL_SINIRI.reklam); if(gh){ api.toast('error','Bu görsel yüklenemez',gh); return; } const r=new FileReader(); r.onload=()=>this.eset({img:r.result,file:fl}); r.readAsDataURL(fl); },
        sides:['Sol','Sağ','İkisi'].map(x=>({label:x==='İkisi'?'İki taraf':x,bg:d.side===x?'var(--kb-ana, #163300)':'transparent',fg:d.side===x?'#fff':'var(--kb-ana, #163300)',pick:()=>x==='İkisi'?this.eset({side:x}):api.toast('info','Kayan reklamlar iki yanda birlikte döner','Sağdaki şerit aynı reklamları ters sırada gösterir.')})),
        durs:[['Süresiz',false],['Bitiş tarihi',true]].map(([label,v])=>({label,bg:!!d.end===v?'var(--kb-ana, #163300)':'transparent',fg:!!d.end===v?'#fff':'var(--kb-ana, #163300)',pick:()=>this.eset({end:v?(d.end||this.addM(d.start,1)):''})})),
        pauseLabel:d.paused?'Yayına al':'Duraklat',pause:()=>this.islem('admin_reklam_guncelle',{p:{id:e.id,aktif:!!d.paused}},d.paused?'Reklam yayında':'Reklam duraklatıldı').then(()=>{ this.eset({paused:!d.paused}); this.setState(x=>({ed:{...x.ed,mode:'view'}})); },()=>{}),
        del:()=>api.confirm('Reklam silinsin mi?','','Sil',()=>this.islem('admin_reklam_sil',{p_id:e.id},'Reklam silindi').then(()=>this.setState({ed:null}),()=>{}))};
    } else out.ed={open:false,d:{}};
    return out;
  }
  render() { return <AdminAdsSablon v={kapsam(this)} />; }
}
