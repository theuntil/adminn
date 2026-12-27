// @ts-nocheck
/* eslint-disable */
/* Kaynak: AdminNotify.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import AdminNotifySablon from "../sablon/AdminNotify";
import { hataMetni, onceMetni } from "../veri/canli";
import { cihazlariGetir } from "../veri/alan/bildirim";

export default class AdminNotify extends DCLogic {
  state = { tab:'overview', hf:'Tümü', hq:'', df:'all', dp:'all', dw:'all', dq:'', dev:null, token:'', seen:null, sp:null, spd:null, ruleSel:null, hsel:null, prevTab:'overview', hdx:{}, ddx:{}, cAra:null };
  /* GERÇEK: ayrıntılar açılınca sunucudan (bildirim: admin_bildirim_ayrinti, cihaz: admin_cihaz_detay) */
  ayrintiGetir(tur,id){ const {api}=this.props, key=tur==='h'?'hdx':'ddx'; if(!id||this.state[key][id]||(this.__ay||{})[tur+id]) return; this.__ay={...(this.__ay||{}),[tur+id]:1};
    api.rpc(tur==='h'?'admin_bildirim_ayrinti':'admin_cihaz_detay',{p_id:id}).then(d=>this.setState(x=>({[key]:{...x[key],[id]:d||{}}})),e=>api.toast('error','Ayrıntı alınamadı',hataMetni(e))).finally(()=>{ const a={...(this.__ay||{})}; delete a[tur+id]; this.__ay=a; }); }
  /* GERÇEK: cihaz araması/süzgeci sunucuda (en çok 200 satır); durum süzgeci ekranda */
  cihazAra(){ const {api}=this.props, s=this.state; clearTimeout(this.__cz); this.__cz=setTimeout(()=>{ const p={ara:s.dq.trim()||null,platform:s.dp==='all'?null:s.dp,hesap:s.dw==='all'?null:s.dw==='acc'?'hesapli':'anonim'};
    cihazlariGetir({sb:api.sb()},p).then(r=>{ this.setState({cAra:r.eslesen}); api.ata({pushDevices:r.satirlar}); },e=>api.toast('error','Cihazlar alınamadı',hataMetni(e))); },300); }
  islem(ad,args,ok,sonra){ const {api}=this.props; return api.rpc(ad,args).then(r=>{ if(ok) api.toast('success',ok); this.setState({hdx:{},ddx:{}}); api.yenile(); if(sonra) sonra(r); return r; },e=>{ api.toast('error','İşlem yapılamadı',hataMetni(e)); }); }
  LOGO={ios:'/assets/logos/appstore.webp',android:'/assets/logos/android.png',web:'/assets/logos/web.svg'};
  componentDidMount(){ this.chk(); } componentDidUpdate(){ this.chk(); }
  chk(){ const r=this.props.rid; if(r&&r!==this.state.seen){ if(String(r).startsWith('device:')) this.setState({seen:r,tab:'devices',dev:r.slice(7)}); else if(['send','history','devices','rules','settings'].includes(r)) this.setState({seen:r,tab:r}); else this.setState({seen:r}); } }
  flowTop(){ if(typeof window==='undefined'||typeof MutationObserver==='undefined'||window.__flowTop) return; window.__flowTop=1; try{ new MutationObserver(ms=>ms.forEach(m=>{ const el=m.target; if(el&&el.scrollTop) el.scrollTop=0; })).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-step']}); }catch(e){} }
  // Otomatik kurallar: liste + aynı pencerede ayrıntı (istatistik + ayarlar)
  rulesView(db,api,s,cfg,sent){
    const R=db.pushRules||[], H=db.pushHistory||[], sel=s.tab==='rules'?R.find(r=>r.id===s.ruleSel):null;
    const nf=n=>Number(n||0).toLocaleString('tr-TR');
    const cmp=n=>{ try{ return new Intl.NumberFormat('tr-TR',{notation:'compact',maximumFractionDigits:1}).format(n||0); }catch(e){ return nf(n); } };
    const f1=v=>Number(v||0).toFixed(1).replace('.',',');
    const qh=(cfg.qFrom||'23:00')+'–'+(cfg.qTo||'07:00');
    const updR=(id,p)=>api.setDb('pushRules',a=>(a||[]).map(x=>x.id===id?{...x,...p}:x));
    const flip=r=>e=>{ if(e&&e.stopPropagation) e.stopPropagation(); updR(r.id,{on:!r.on}); api.toast('info',r.name+(r.on?' kapatıldı':' açıldı')); };
    const sw=on=>({track:on?'var(--kb-ana, #163300)':'#C9CCC5',x:on?'18px':'0px'});
    const descOf=r=>{ const c=r.cfg||{};
      if(r.kind==='breaking') return 'Son dakika işaretli haber yayınlanınca bildirime izin veren herkese gönderilir.';
      if(r.kind==='author') return 'Takip edilen yazar ya da kategori yeni haber yayınlayınca takipçilerine gönderilir.';
      if(r.kind==='quake') return 'Eşiği geçen depremde merkez üssüne yakın şehirlerdeki cihazlara gönderilir (AFAD / Kandilli).';
      return r.desc||''; };
    const out={rules:R.map(r=>({...r,desc:descOf(r),...sw(r.on),sw:r.name+(r.on?' kuralını kapat':' kuralını aç'),toggle:flip(r),open:()=>this.setState({ruleSel:r.id})})),
      rl:{list:!sel,detail:!!sel,key:sel?'rule:'+sel.id:'rules',aria:sel?sel.name:'Otomatik kurallar',back:()=>this.setState({ruleSel:null}),toSet:()=>this.setState({tab:'settings',ruleSel:null})},rd:{}};
    const on=R.filter(r=>r.on), wk=R.reduce((t,r)=>t+((r.stats||{}).days||[]).reduce((a,b)=>a+b,0),0), rch=R.reduce((t,r)=>t+((r.stats||{}).reach||0),0), act=R.filter(r=>((r.stats||{}).open||0)>0);
    out.rs={cards:[['Açık kural',on.length+' / '+R.length,'Koşul oluşunca kendiliğinden gönderir','M13 2L4 14h7l-1 8 9-12h-7z','var(--kb-yumusak, #E2F6D5)'],['Bu hafta gönderilen',String(wk),'Tüm kurallar, son 7 gün','M22 2L11 13M22 2l-7 20-4-9-9-4z','#E6F0FF'],['Ulaşılan cihaz',cmp(rch),'Son 7 gün','M7 3h10v18H7zM11 18h2','#FFF1D1'],['Teslim oranı','%'+(act.length?Math.round(act.reduce((t,r)=>t+r.stats.open,0)/act.length):0),'Ulaşan / hedeflenen cihaz','M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z','#FFD7EF']].map(([k,v,d,icon,tint])=>({k,v,d,icon,tint}))};
    if(!sel) return out;
    const r=sel, c=r.cfg||{}, st=r.stats||{}, days=(st.days||[]).slice(-7); while(days.length<7) days.unshift(0);
    const tot=days.reduce((a,b)=>a+b,0), prev=st.prev||0, mx=Math.max(1,...days), diff=tot-prev;
    const avg=sent.length?Math.round(sent.reduce((t,h)=>t+(h.open||0),0)/sent.length):0;
    const WD=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'], now=new Date();
    const dayLabel=i=>{ if(i===6) return 'Bugün'; const d=new Date(now); d.setDate(d.getDate()-(6-i)); return WD[d.getDay()]; };
    const upd=p=>updR(r.id,{cfg:{...c,...p}});
    const seg=(label,desc,key,opts)=>({label,desc,isSeg:true,opts:opts.map(([v,l])=>({label:l,on:c[key]===v,bg:c[key]===v?'var(--kb-ana, #163300)':'transparent',fg:c[key]===v?'#fff':'var(--kb-ana, #163300)',pick:()=>upd({[key]:v})}))});
    const chips=(label,desc,key,opts)=>({label,desc,isChips:true,opts:opts.map(([v,l])=>{ const cur=c[key]||[], on=cur.includes(v); return {label:l,on,bd:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-yumusak, #E2F6D5)':'#fff',pick:()=>{ if(on&&cur.length===1){ api.toast('error','En az bir seçenek açık kalmalı'); return; } upd({[key]:on?cur.filter(x=>x!==v):[...cur,v]}); }}; })});
    const step=(label,desc,key,min,max,by,fmt)=>{ const v=Number(c[key]!=null?c[key]:min); return {label,desc,isStep:true,val:fmt(v),dO:v<=min?.4:1,uO:v>=max?.4:1,downAria:label+' azalt',upAria:label+' artır',
      down:()=>{ if(v>min) upd({[key]:Math.max(min,Math.round((v-by)*100)/100)}); },up:()=>{ if(v<max) upd({[key]:Math.min(max,Math.round((v+by)*100)/100)}); }}; };
    const tog=(label,desc,key)=>{ const on=!!c[key]; return {label,desc,isToggle:true,on,...sw(on),toggle:()=>upd({[key]:!on})}; };
    const PL=[['ios','iOS'],['android','Android'],['web','Web']];
    /* GERÇEK: yalnız sunucuda karşılığı olan ayarlar (son dakika: site ayarları; yazar: kişisel bildirim ayarı; kurallar: bildirim_kural) */
    const sets={
      breaking:[seg('Kime gitsin','Son dakika bildirimi bildirime izin veren bütün cihazlara gider.','aud',[['all','Herkes']]),
        step('Okur başına günlük tavan','Bir okura bir günde gidebilecek en fazla bildirim (genel ayar; son dakika da sayılır).','cap',1,50,1,v=>v+' bildirim'),
        /* 32 (M-02): iptal penceresi — bu sürede Geçmiş'ten iptal edilebilir; kaynak haberi değiştirirse kendiliğinden durur */
        seg('Göndermeden önce bekle','Bu sürede bildirimi Geçmiş sekmesinden iptal edebilirsin. Kaynak haberi değiştirir ya da iptal ederse bildirim kendiliğinden durur.','delay',[[0,'Hemen'],[60,'1 dk'],[120,'2 dk'],[300,'5 dk'],[600,'10 dk']])],
      db:[step('Günlük tavan','Bu kuralla bir okura bir günde gidebilecek en fazla bildirim.','cap',1,50,1,v=>v+' bildirim'),
        tog('Aynı haberi tekrar gönderme','Bir haber bir cihaza yalnızca bir kez gider.','dupe')],
      /* GERÇEK (yama 312): site_settings.push_deprem_*; işçi AFAD/Kandilli'yi dakikada bir yoklar */
      quake:[step('Büyüklük eşiği','Bu büyüklük ve üzerindeki depremlerde gönderilir.','mag',3,7,.5,v=>f1(v)),
        step('Mesafe','Merkez üssüne bu uzaklıktaki şehirlerin cihazlarına gider.','radius',50,1000,50,v=>v+' km'),
        seg('Veri kaynağı','Deprem bilgisinin alınacağı kurum.','src',[['afad','AFAD'],['kandilli','Kandilli'],['both','İkisi de']]),
        tog('Gece de gönder','Paneldeki sessiz saatleri yok sayar; can güvenliği için açık kalması önerilir.','night'),
        chips('Platformlar','Bildirimin gideceği uygulamalar.','plats',PL)],
      author:[step('Takip başına','Aynı yazardan ya da kategoriden bir okura bir günde gidebilecek en fazla bildirim.','per',1,50,1,v=>v+' bildirim')]}[r.kind]||[];
    const lastSub={breaking:'Okur başına günde en fazla '+(c.cap||5)+(Number(c.delay)>0?' · '+Math.round(Number(c.delay)/60*10)/10+' dk bekler':''),quake:'Eşik '+f1(c.mag||4.5)+' · '+(c.radius||200)+' km',author:'Takip başına günde '+(c.per||1),db:'Günde en fazla '+(c.cap||5)}[r.kind]||'';
    const I={send:'M22 2L11 13M22 2l-7 20-4-9-9-4z',dev:'M7 3h10v18H7zM11 18h2',eye:'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',clock:'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'};
    const hasData=tot>0||(st.reach||0)>0;
    out.rd={name:r.name,desc:descOf(r),icon:r.icon,tint:r.tint,on:!!r.on,...sw(r.on),sw:r.name+(r.on?' kuralını kapat':' kuralını aç'),toggle:flip(r),
      stBg:r.on?'var(--kb-yumusak, #E2F6D5)':'var(--kb-notr-acik, #F6F7F4)',stTitle:r.on?'Kural açık':'Kural kapalı',stDesc:r.on?'Koşul oluştuğunda bildirim kendiliğinden gider.':'Şu an bu kuralla bildirim gönderilmiyor.',
      hasData,noData:!hasData,emptyTxt:r.on?'Kural açık; koşul oluştuğunda ilk gönderim burada görünür.':'Kuralı açtığında gönderimler ve istatistikler burada birikir.',
      total:tot+' bildirim',
      cards:[{k:'Gönderilen',v:String(tot),d:diff>0?'Geçen haftadan '+diff+' fazla':diff<0?'Geçen haftadan '+(-diff)+' az':'Geçen haftayla aynı',icon:I.send,bg:r.tint},
        {k:'Ulaşılan cihaz',v:cmp(st.reach),d:tot?'Bildirim başına '+cmp(Math.round((st.reach||0)/tot)):'—',icon:I.dev,bg:'var(--kb-notr-acik, #F6F7F4)'},
        {k:'Teslim oranı',v:'%'+(st.open||0),d:'Bütün bildirimlerde ortalama %'+avg,icon:I.eye,bg:'var(--kb-notr-acik, #F6F7F4)',good:(st.open||0)>=avg},
        {k:'Son gönderim',v:st.last||'—',d:lastSub,icon:I.clock,bg:'var(--kb-notr-acik, #F6F7F4)'}].map(x=>({...x,dc:x.good||x.k==='Gönderilen'&&diff>0?'var(--kb-ana, #163300)':'#454745',dw:x.good||x.k==='Gönderilen'&&diff>0?600:400})),
      bars:days.map((v,i)=>({d:dayLabel(i),n:v?String(v):'',h:Math.round(v/mx*100)+'%',c:v?(i===6?'var(--kb-vurgu, #9FE870)':'var(--kb-ana, #163300)'):'#E3E6E0',t:dayLabel(i)+' · '+v+' bildirim',lc:i===6?'#0E0F0C':'#6A6C6A',lw:i===6?600:400})),
      sets,
      /* yama 316 (6f): bildirim başlığı haberin başlığı, metni özeti (ön ek / özet anahtarı yoktu, kaldırıldı); önizlemede örnek haber yok */
      spot:true,
      pvTitle:{breaking:'Son dakika haberinin başlığı',quake:'Deprem haberinin başlığı',author:'Yazarın adı: köşe yazısının başlığı'}[r.kind]||'Haberin başlığı',
      pvBody:'Haberin özeti başlığın altında görünür.',
      test:()=>{ if(r.kind==='db') return api.confirm(r.name+' şimdi çalıştırılsın mı?','Kural hemen çalışır; koşula uyan okurlara GERÇEK bildirim gider.','Şimdi çalıştır',()=>this.islem('admin_bildirim_kural_dene',{p_id:r.dbId},'Kural çalıştırıldı'),'neutral');
        api.toast('info','Deneme bildirimi Ayarlar’dan gönderilir','Ayarlar › Deneme bildirimi ile tek bir cihaza gönderebilirsin.'); this.setState({tab:'settings',ruleSel:null}); },
      recent:H.filter(h=>h.rule===r.id).slice(0,4).map(h=>({title:h.title,sub:h.target+' · '+h.time+(h.status==='Gönderildi'?' · '+nf(h.reached)+' cihaz':' · '+h.status),open:()=>this.setState({hsel:h.id})})),noRecent:!H.some(h=>h.rule===r.id)};
    return out; }
  renderVals(){
    const {db,api}=this.props; if(!db||!api) return {tabs:[],dd:{open:false}};
    const s=this.state, D=db.pushDevices||[], H=db.pushHistory||[], cfg=db.pushCfg||{}, users=db.users||[], OZ=db.pushOzet||{};
    /* GERÇEK: cihazın hesabı cihaz satırından (ad, e-posta) */
    const user=id=>{ if(!id) return null; const u=users.find(x=>x.id===id); if(u) return u; const dv=D.find(x=>x.userId===id); return dv?{id,name:dv.userName||'Okur',email:dv.userEmail||'',color:'#FFD7EF'}:null; };
    const ini=n=>(n||'?').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
    const ST={Açık:['var(--kb-basari-zemin, #E2F6D5)','var(--kb-basari-yazi, #163300)'],Kapalı:['var(--kb-notr, #EDF0EA)','#454745'],Durduruldu:['#FFF1D1','#6B4500'],'Jeton geçersiz':['#FBE6E7','#A11F26']};
    const HS={Gönderildi:['var(--kb-basari-zemin, #E2F6D5)','var(--kb-basari-yazi, #163300)'],Sürüyor:['#E6F0FF','#1A3D8F'],Zamanlanmış:['#FFF1D1','#6B4500'],Kuyrukta:['var(--kb-notr, #EDF0EA)','#454745'],Ulaşmadı:['#FBE6E7','#A11F26'],İptal:['var(--kb-notr, #EDF0EA)','#868685']};
    const nf=n=>Number(n||0).toLocaleString('tr-TR');
    const setCfg=p=>api.setDb('pushCfg',x=>({...(x||{}),...p}));
    const T=[['overview','Genel bakış'],['history','Geçmiş'],['devices','Cihazlar'],['settings','Ayarlar']];
    const out={db,api,tabs:T.map(([k,label])=>({label,bg:(s.tab===k||(k==='settings'&&s.tab==='rules'))?'var(--kb-ana, #163300)':'transparent',fg:(s.tab===k||(k==='settings'&&s.tab==='rules'))?'#fff':'var(--kb-ana, #163300)',pick:()=>this.setState({tab:k,ruleSel:null})})),
      goSend:()=>this.setState(x=>({tab:'send',prevTab:x.tab==='send'?x.prevTab:x.tab})),sendClose:to=>this.setState(x=>({tab:to||x.prevTab||'overview'})),sendBg:s.tab==='send'?'var(--kb-vurgu-hover, #80E142)':'var(--kb-vurgu, #9FE870)',openRules:()=>this.setState({tab:'rules',ruleSel:null}),/* 55 */openTypes:()=>this.props.api.go('notifyTypes'),stopR:e=>e.stopPropagation(),rulesSum:(db.pushRules||[]).filter(r=>r.on).length+' kural açık · '+(db.pushRules||[]).length+' kural',tOverview:s.tab==='overview',tSend:s.tab==='send',tHist:s.tab==='history',tDev:s.tab==='devices',tRules:s.tab==='rules',tSet:s.tab==='settings'};
    const P=[['ios','iOS'],['android','Android'],['web','Web']];
    const sent=H.filter(h=>h.status==='Gönderildi');
    /* GERÇEK: sayılar admin_bildirim_ozet ve admin_bildirim_gunluk'tan (UTC günleri); "açılma" ölçülmez → teslim oranı */
    const todayN=Number(OZ.bugun_toplam||0), waitN=Number(OZ.bekleyen||0)||H.filter(h=>h.status==='Kuyrukta'||h.status==='Zamanlanmış').length, capN=cfg.cap||5;
    const SERI=(((db.pushGunluk||{}).seri)||[]).slice(-7), S7=SERI.reduce((t,x)=>({u:t.u+Number(x.ulasan||0),n:t.n+Number(x.ulasmayan||0)}),{u:0,n:0});
    out.ov={devTotal:nf(OZ.cihaz_toplam||0),goDev:()=>this.setState({tab:'devices'}),
      stats:[['Bugün gönderilen',String(todayN),(cfg.on===false?'Bildirimler kapalı · ':'')+'Okur başına günlük tavan '+capN,'M22 2L11 13M22 2l-7 20-4-9-9-4z',cfg.on===false?'#FBE6E7':'var(--kb-yumusak, #E2F6D5)','history'],
        ['Teslim oranı','%'+(S7.u+S7.n?Math.round(S7.u/(S7.u+S7.n)*100):0),'Son 7 gün · '+nf(S7.u)+' cihaza ulaştı','M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z','var(--kb-notr-acik, #F6F7F4)','history'],
        ['Bekleyen',String(waitN),waitN?'Kuyrukta ve zamanlanmış':'Bekleyen bildirim yok','M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',waitN?'#FFF1D1':'var(--kb-notr-acik, #F6F7F4)','history']].map(([k,v,d,icon,bg,to])=>({k,v,d,icon,bg,go:()=>this.setState({tab:to})})),
      ...(()=>{ const PL=[['ios','iOS uygulaması',Number(OZ.cihaz_ios||0),'var(--kb-ana, #163300)'],['android','Android uygulaması',Number(OZ.cihaz_android||0),'var(--kb-vurgu, #9FE870)'],['web','Web bildirimi',Number(OZ.cihaz_web||0),'#A0E1E1']]; const tot=PL.reduce((t,p)=>t+p[2],0); let acc=0; const arr=PL.map(([id,name,n,c])=>{ const pct=tot?n/tot*100:0; const o={name,short:name.split(' ')[0],hc:{ios:'var(--kb-vurgu, #9FE870)',android:'#FFEB69',web:'#A0E1E1'}[id],c,n:nf(n),pct:Math.round(pct),logo:this.LOGO[id],dash:pct.toFixed(2)+' '+(100-pct).toFixed(2),off:(-acc).toFixed(2)}; acc+=pct; return o; }); return {totalDev:tot>=10000?(tot/1000).toFixed(0)+'B':nf(tot),plats:arr,d0:arr[0],d1:arr[1],d2:arr[2]}; })(),
      week:(()=>{ const WD=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'], mx=Math.max(1,...SERI.map(x=>Number(x.ulasan||0)+Number(x.ulasmayan||0))); return SERI.map(x=>{ const d=WD[new Date(x.tarih+'T00:00:00Z').getUTCDay()], a=Number(x.ulasan||0), b2=Number(x.ulasmayan||0); return {d,h1:Math.round(a/mx*100)+'%',h2:Math.round(b2/mx*100)+'%',t1:d+' · '+nf(a)+' ulaştı',t2:d+' · '+nf(b2)+' ulaşmadı'}; }); })(),
      upcoming:H.filter(h=>h.status==='Zamanlanmış'||h.status==='Kuyrukta').slice(0,4),noUp:!H.some(h=>h.status==='Zamanlanmış'||h.status==='Kuyrukta'),rulesTxt:(db.pushRules||[]).filter(r=>r.on).length+' otomatik kural açık · okur başına günlük tavan '+(cfg.cap||5),
      recent:H.slice(0,5).map(h=>({...h,open:h.open||0})),allHist:()=>this.setState({tab:'history'})};
    const HF=['Tümü','Sürüyor','Zamanlanmış','Gönderildi','Ulaşmadı','İptal'];
    const hq=s.hq.toLocaleLowerCase('tr'); const inF=(h,f)=>f==='Tümü'||h.status===f||(f==='Zamanlanmış'&&h.status==='Kuyrukta');
    const hrows=H.filter(h=>inF(h,s.hf)&&(!hq||(h.title+' '+(h.body||'')).toLocaleLowerCase('tr').includes(hq)));
    out.hi={q:s.hq,onQ:e=>this.setState({hq:e.target.value}),empty:!hrows.length,
      filters:HF.map(f=>({label:f,n:H.filter(h=>inF(h,f)).length,bd:s.hf===f?'var(--kb-ana, #163300)':'#E8EAE5',bg:s.hf===f?'var(--kb-ana, #163300)':'#fff',fg:s.hf===f?'#fff':'var(--kb-ana, #163300)',pick:()=>this.setState({hf:f})})),
      rows:hrows.map(h=>{ const [b,f]=HS[h.status]||HS.Kuyrukta; const rl=(db.pushRules||[]).find(x=>x.id===h.rule); return {...h,sub:[h.target,h.time,rl?'Otomatik kural':h.by].filter(Boolean).join(' · '),open:()=>this.setState({hsel:h.id}),sBg:b,sFg:f,ib:h.breaking?'#FBE6E7':'var(--kb-yumusak, #E2F6D5)',plats:(h.plats||['ios','android','web']).map(p=>this.LOGO[p]),reach:h.status==='Gönderildi'?nf(h.reached)+' · %'+h.open:h.done+'/'+h.parts}; })};
    { const h=H.find(x=>x.id===s.hsel);
      if(!h) out.hd={open:false}; else { const [b,f]=HS[h.status]||HS.Kuyrukta, sentOk=h.status==='Gönderildi', wait=h.status==='Zamanlanmış'||h.status==='Kuyrukta';
        /* GERÇEK: platform dağılımı ve gönderen admin_bildirim_ayrinti'den */
        this.ayrintiGetir('h',h.id); const X=s.hdx[h.id]||null, XP=(X&&X.platform)||[];
        const PN={ios:'iOS',android:'Android',web:'Web'}, pl=XP.length?XP.map(x=>x.ad).filter(k=>PN[k]):['ios','android','web'];
        const base=sentOk?h.reached:h.est, opened=0, platN=k=>{ const x=XP.find(y=>y.ad===k); return x?(sentOk?Number(x.gonderildi||0):Number(x.toplam||0)):0; }, platT=pl.reduce((t,k)=>t+platN(k),0)||1;
        const rl=(db.pushRules||[]).find(x=>x.id===h.rule), byAd=(X&&X.olusturan)||h.by, tm=(db.team||[]).find(t=>t.name===byAd), nw=(db.news||[]).find(n=>n.id===h.news);
        const close=()=>this.setState({hsel:null});
        const OB=[];
        out.hd={open:true,close,back:s.dev?'Cihaza dön':'Geçmiş',meta:[h.target,h.time].filter(Boolean).join(' · '),site:(db.settings||{}).siteName||'Site',siteIni:ini((db.settings||{}).siteName||'S').slice(0,1),pTime:sentOk?h.time:'şimdi',
          hasOpens:false,opens:[],title:h.title,body:h.body||'',hasBody:!!h.body,status:h.status,sBg:b,sFg:f,breaking:!!h.breaking,
          cards:sentOk||h.status==='Ulaşmadı'?[['Ulaşan cihaz',nf(h.reached),'Bildirimi alan cihazlar','var(--kb-yumusak, #E2F6D5)'],['Teslim oranı','%'+h.open,'Bütün bildirimlerde ortalama %'+(sent.length?Math.round(sent.reduce((t,x)=>t+x.open,0)/sent.length):0),'var(--kb-notr-acik, #F6F7F4)'],['Hedeflenen',nf(h.est),'Gönderim anında uygun cihaz','var(--kb-notr-acik, #F6F7F4)'],['Ulaşmayan',nf(h.failed),(X&&(X.hatalar||[])[0])?X.hatalar[0].metin:'Kapalı ya da geçersiz jeton','var(--kb-notr-acik, #F6F7F4)']].map(([k,v,d,bg])=>({k,v,d,bg}))
            :[['Hedeflenen',base?nf(base):'—',wait?'Gönderilince kesinleşir':h.status==='Sürüyor'?'Gönderim sürüyor':'Gönderilmedi','var(--kb-notr-acik, #F6F7F4)'],['İlerleme',(wait||h.status==='İptal'?0:h.done)+' / '+h.parts,wait?'Henüz başlamadı':'Denenen cihaz','var(--kb-notr-acik, #F6F7F4)']].map(([k,v,d,bg])=>({k,v,d,bg})),
          hasProg:h.status==='Sürüyor',progTxt:h.done+' / '+h.parts+' cihaz',progW:Math.round(h.done/h.parts*100)+'%',
          plats:pl.map(k=>({name:PN[k],logo:this.LOGO[k],w:Math.round(platN(k)/platT*100)+'%',n:X?nf(platN(k)):'—'})),
          rows:[['Zaman',h.time],['Hedef kitle',h.target],['Tür',h.test?'Deneme':h.breaking?'Son dakika':'Normal bildirim'],['Dokununca',nw?nw.title:h.url?h.url:(X&&X.haber)?X.haber:'Ana sayfa'],['Bildirim no',h.id.slice(0,8).toUpperCase()]].map(([k,v])=>({k,v})),
          byTitle:rl?'Gönderen kural':'Gönderen',byRule:!!rl,byUser:!rl,byName:rl?rl.name:(byAd||'Bilinmiyor'),bySub:rl?'Otomatik kural · ayarlarını aç':tm?tm.role+' · '+tm.email:'Ekip üyesi',byIni:ini(byAd||'?'),byColor:rl?rl.tint:tm?tm.color:'var(--kb-notr, #EDF0EA)',
          byGo:()=>{ if(rl) this.setState({hsel:null,tab:'rules',ruleSel:rl.id}); else { close(); api.go('team'); } },
          actions:[...(nw?[{label:'Haberi aç',bg:'var(--kb-notr, #EDF0EA)',fg:'var(--kb-ana, #163300)',run:()=>{ close(); api.go('newsDetail',nw.id); }}]:[]),
            /* GERÇEK: iptal admin_bildirim_iptal; yeniden gönder = aynı içerik ve kitleyle yeni bildirim (admin_bildirim_gonder) */
            ...(wait||h.status==='Sürüyor'?[{label:'Gönderimi iptal et',bg:'#FBE6E7',fg:'#A11F26',run:()=>api.confirm('Gönderim iptal edilsin mi?','','İptal et',()=>this.islem('admin_bildirim_iptal',{p_id:h.id},'Gönderim iptal edildi'))}]
              :h.test?[]:[{label:'Yeniden gönder',bg:'var(--kb-vurgu, #9FE870)',fg:'var(--kb-ana, #163300)',run:()=>api.confirm('Bildirim yeniden gönderilsin mi?','','Yeniden gönder',()=>{
                api.rpc('admin_bildirim_ayrinti',{p_id:h.id}).then(d=>this.islem('admin_bildirim_gonder',{p:{baslik:d.baslik,metin:d.govde||'',kitle:d.kitle||{},tur:'manuel',tekrar_engel:false,...(d.haber_id?{article_id:d.haber_id}:{}),...(d.derin_link?{yol:d.derin_link}:{}),...(d.gorsel?{gorsel:d.gorsel}:{})}},null,r=>{ close(); const n=Number((r||{}).hedef||0); api.toast(n?'success':'error',n?'Yeniden gönderiliyor':'Gönderilmedi',n?nf(n)+' cihaz':((r||{}).uyari||'Uygun cihaz yok')); }),e=>api.toast('error','Gönderilemedi',hataMetni(e))); },'neutral')}])]}; } }
    const dq=s.dq.toLocaleLowerCase('tr');
    const DF=[['all','Tümü',()=>true,'var(--kb-ana, #163300)'],['Açık','Açık',d=>d.status==='Açık','var(--kb-basari, #2F7D1E)'],['Kapalı','Kapalı',d=>d.status==='Kapalı','#868685'],['Durduruldu','Durduruldu',d=>d.status==='Durduruldu','#DF8700'],['Jeton geçersiz','Geçersiz',d=>d.status==='Jeton geçersiz','#CB272F']];
    const base=D.filter(d=>(s.dp==='all'||d.platform===s.dp)&&(s.dw==='all'||(s.dw==='acc'?!!d.userId:!d.userId))&&(!dq||[((user(d.userId)||{}).name||''),((user(d.userId)||{}).email||''),d.city||'',d.client,d.version||'',d.tokenIz||''].join(' ').toLocaleLowerCase('tr').includes(dq)));
    const rows=base.filter((DF.find(x=>x[0]===s.df)||DF[0])[2]);
    const seg=(cur,key,opts)=>opts.map(([v,label])=>({label,bg:cur===v?'var(--kb-ana, #163300)':'transparent',fg:cur===v?'#fff':'var(--kb-ana, #163300)',pick:()=>{ this.setState({[key]:v},()=>this.cihazAra()); }}));
    out.dv={q:s.dq,onQ:e=>{ this.setState({dq:e.target.value},()=>this.cihazAra()); },
      filters:DF.map(([k,label,fn,dot])=>{ const n=k==='all'&&s.cAra!=null&&s.cAra>base.length?s.cAra:base.filter(fn).length, on=s.df===k, hero=k==='all', TB={on:'var(--kb-yumusak, #E2F6D5)',off:'var(--kb-notr-acik, #F6F7F4)',paused:'#FFF1D1',bad:'#FBE6E7'}; const bgc=hero?'var(--kb-ana, #163300)':(Object.values(TB)[DF.findIndex(x=>x[0]===k)-1]||'var(--kb-notr-acik, #F6F7F4)'); return {label,dot:hero?'var(--kb-vurgu, #9FE870)':dot,n,on,off:!on,grow:hero?2:1,basis:hero?'240px':'150px',bg:bgc,ring:on?(hero?'var(--kb-vurgu, #9FE870)':'var(--kb-ana, #163300)'):'transparent',kc:hero?'var(--kb-vurgu, #9FE870)':'var(--kb-ana, #163300)',vc:hero?'var(--kb-vurgu, #9FE870)':'#0E0F0C',dc:hero?'rgba(255,255,255,.82)':'#454745',ib:on?(hero?'var(--kb-vurgu, #9FE870)':'var(--kb-ana, #163300)'):(hero?'rgba(var(--kb-vurgu-rgb, 159,232,112),.16)':'#fff'),ic:hero?'var(--kb-ana, #163300)':'var(--kb-vurgu, #9FE870)',sub:hero?'Bu listede kayıtlı cihaz':(base.length?'%'+Math.round(n/base.length*100)+' · ':'')+({'Açık':'bildirim alıyor','Kapalı':'izin kapatılmış','Durduruldu':'gönderim durdu','Geçersiz':'jeton geçersiz'}[label]||''),pick:()=>this.setState({df:k})}; }),
      plats:seg(s.dp,'dp',[['all','Hepsi'],...P]),who:seg(s.dw,'dw',[['all','Herkes'],['acc','Hesaplı'],['guest','Misafir']]),
      rows:rows.map(d=>{ const u=user(d.userId), [b,f]=ST[d.status]||ST.Kapalı; return {...d,uName:u?u.name:'Misafir',uSub:u?u.email:'jeton '+d.token,uL:u?ini(u.name):'?',uColor:u?u.color:'var(--kb-notr, #EDF0EA)',logo:this.LOGO[d.platform],cityTxt:d.city||'Şehir seçilmedi',cityC:d.city?'#0E0F0C':'#868685',sBg:b,sFg:f,open:()=>this.setState({dev:d.id})}; })};
    Object.assign(out,this.rulesView(db,api,s,cfg,sent));
    const pr={first:6,next:20,gap:3,max:4,where:'all',devs:['mobile','desktop'],...(cfg.prompt||{})};
    const setP=p=>setCfg({prompt:{...pr,...p}});
    const stp=(k,label,desc,unit,min,max,step)=>({label,desc,v:pr[k]+' '+unit,down:()=>setP({[k]:Math.max(min,pr[k]-step)}),up:()=>setP({[k]:Math.min(max,pr[k]+step)})});
    const devs=pr.devs||[];
    const capV=cfg.cap||5, PLs=cfg.plats||['ios','android','web'];
    const pick=(k,map)=>e=>setP({[k]:map[e.target.value]});
    /* GERÇEK: site_settings push_davet_* sınırları (ilk 0–300 sn, bekleme 1–365 gün, en çok 1–20 kez) */
    const WH={'Hemen':0,'5 saniye sonra':5,'10 saniye sonra':10,'20 saniye sonra':20,'1 dakika sonra':60}, GP={'1 gün':1,'3 gün':3,'7 gün':7,'30 gün':30}, MX={'1 kez':1,'2 kez':2,'4 kez':4,'20 kez (en çok)':20}, WR={'Bütün sayfalar':'all','Haber sayfaları':'news'}, DV={'Telefon ve bilgisayar':['mobile','desktop'],'Yalnızca telefon':['mobile'],'Yalnızca bilgisayar':['desktop']};
    const inv=(map,v)=>Object.keys(map).find(k=>JSON.stringify(map[k])===JSON.stringify(v))||Object.keys(map)[0];
    const DCN={ios:Number(OZ.cihaz_ios||0),android:Number(OZ.cihaz_android||0),web:Number(OZ.cihaz_web||0)};
    const openSp=k=>()=>this.setState({sp:k,spd:k==='quiet'?{from:cfg.qFrom||'23:00',to:cfg.qTo||'07:00'}:k==='test'?{token:'',err:false}:null});
    const closeSp=()=>this.setState({sp:null,spd:null});
    const capLabel=v=>v>=50?'50 bildirim (en çok)':v+' bildirim';
    const CAP={'3 bildirim':3,'5 bildirim':5,'8 bildirim':8,'12 bildirim':12,'50 bildirim (en çok)':50};
    const PK={cap:{title:'Günlük üst sınır',desc:'Bir okura bir gün içinde en fazla kaç bildirim gitsin? Son dakika bildirimleri de sayılır.',map:CAP,cur:capLabel(capV),set:v=>setCfg({cap:v}),icon:'M4 20V10M10 20V4M16 20v-7M22 20H2'},
      first:{title:'Ne zaman sorulsun',desc:'Okur siteye geldikten ne kadar sonra izin penceresi çıksın?',map:WH,cur:Object.keys(WH).find(k=>WH[k]===pr.first)||(pr.first+' saniye sonra'),set:v=>setP({first:v}),icon:'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',d:{'Hemen':'Sayfa açılır açılmaz'}},
      gap:{title:'Reddedilince',desc:'Okur “Şimdi değil” derse tekrar sormadan önce ne kadar beklensin?',map:GP,cur:inv(GP,pr.gap),set:v=>setP({gap:v}),icon:'M4 4v6h6M20 20v-6h-6M20 9A8 8 0 0 0 6 6L4 10M4 15a8 8 0 0 0 14 3l2-4'},
      max:{title:'En fazla',desc:'Bir okura toplamda en çok kaç kez sorulsun?',map:MX,cur:inv(MX,pr.max),set:v=>setP({max:v}),icon:'M5 9h14M5 15h14M10 4L8 20M16 4l-2 16'},
      where:{title:'Nerede',desc:'İzin penceresi hangi sayfalarda çıkabilsin?',map:WR,cur:inv(WR,pr.where),set:v=>setP({where:v}),icon:'M4 5h16v14H4zM4 9h16',d:{'Haber sayfaları':'Ana sayfa ve listelerde çıkmaz'}},
      devs:{title:'Cihaz',desc:'İzin penceresi hangi cihazlarda gösterilsin?',map:DV,cur:inv(DV,pr.devs||['mobile','desktop']),set:v=>setP({devs:v}),icon:'M7 3h10v18H7zM11 18h2'}};
    const prow=(k,label,desc)=>({label,desc,icon:PK[k].icon,isPick:true,isToggle:false,val:PK[k].cur,run:openSp(k)});
    const trow=(label,desc,icon,on,fn)=>({label,desc:'',icon,isPick:false,isToggle:true,on,track:on?'var(--kb-ana, #163300)':'#C9CCC5',x:on?'18px':'0px',run:e=>{ if(e&&e.stopPropagation) e.stopPropagation(); fn(); }});
    /* GERÇEK (yama 312): platform tek tek kapanır (site_settings.push_ios/android/web); kapalı platformda bekleyenler atlanır */
    out.cf={plats:[['ios','iOS uygulaması','iOS'],['android','Android uygulaması','Android'],['web','Web bildirimi','Web']].map(([id,name,short])=>{ const P=cfg.plats||['ios','android','web'], acik=P.includes(id), on=cfg.on!==false&&acik; return {name,short:name,on,count:nf(DCN[id]),state:on?'cihaz · açık':'cihaz · kapalı',logo:this.LOGO[id],bd:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-acik, #F6FBF1)':'#fff',track:on?'var(--kb-ana, #163300)':'#C9CCC5',x:on?'18px':'0px',toggle:()=>{
        /* 43: AKILLI ANA ANAHTAR — bildirimler kapalıyken bir platform açılınca bildirimler o platformla açılır
           (ekranda kapalı görünen öteki platformlar kapalı kalır); son açık platform kapatılınca bildirimler de kapanır */
        if(cfg.on===false){ setCfg({on:true,plats:[id]}); api.toast('success','Bildirimler açıldı',name+' cihazlarına bildirim gider.'); return; }
        if(acik){ const kalan=P.filter(x=>x!==id);
          if(!kalan.length) return api.confirm('Bütün bildirimler kapatılsın mı?','','Kapat',()=>setCfg({on:false}));
          api.confirm(name+' kapatılsın mı?','','Kapat',()=>setCfg({plats:kalan})); }
        else setCfg({plats:[...P,id]}); }}; }),
      send:[trow('Bildirimler açık','Kapalıyken hiçbir bildirim gönderilmez (son dakika ve kurallar dâhil)','M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',cfg.on!==false,()=>{ const on=cfg.on!==false; if(on) api.confirm('Bütün bildirimler kapatılsın mı?','','Kapat',()=>setCfg({on:false})); else setCfg({on:true,...((cfg.plats||['ios','android','web']).length?{}:{plats:['ios','android','web']})}); }),
        prow('cap','Günlük üst sınır','Bir okura gün içinde en fazla'),
        {label:'Sessiz saatler',desc:'Bu aralıkta bildirimler sabaha ertelenir (son dakika hariç)',icon:'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',isPick:true,isToggle:false,val:(cfg.qFrom||'23:00')+' – '+(cfg.qTo||'07:00'),run:openSp('quiet')},
        trow('Son dakikada otomatik gönder','Son dakika haberleri yayınlanınca bildirim gider','M13 2L4 14h7l-1 8 9-12h-7z',cfg.auto!==false,()=>setCfg({auto:cfg.auto===false}))],
      prompt:[prow('first','Ne zaman sorulsun','Siteye geldikten sonra'),prow('gap','Reddedilince','Tekrar sormadan önce beklenecek süre'),prow('max','En fazla','Bir okura toplam kaç kez sorulsun'),prow('where','Nerede','Hangi sayfalarda çıkabilir'),prow('devs','Cihaz','Hangi cihazlarda gösterilsin')],
      openTest:openSp('test')};
    { const k=s.sp, d0=s.spd||{};
      if(!k) out.sp={open:false};
      else if(PK[k]){ const P2=PK[k]; out.sp={open:true,close:closeSp,title:P2.title,desc:P2.desc,isOpts:true,isQuiet:false,isTest:false,
        opts:Object.keys(P2.map).map(label=>{ const on=label===P2.cur; return {label,on,desc:(P2.d||{})[label]||'',hasDesc:!!(P2.d||{})[label],bd:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-acik, #F6FBF1)':'#fff',rb:on?'var(--kb-ana, #163300)':'#C9CCC5',ro:on?1:0,pick:()=>{ P2.set(P2.map[label]); closeSp(); api.toast('success',P2.title+' güncellendi',label); }}; })}; }
      else if(k==='quiet'){ const fr=d0.from||'23:00', to=d0.to||'07:00', setD=p2=>this.setState(x=>({spd:{...(x.spd||{}),...p2}}));
        const hrs=(()=>{ const m=t=>+t.slice(0,2)*60+ +t.slice(3,5); let df=m(to)-m(fr); if(df<=0) df+=1440; return Math.floor(df/60)+' saat'+(df%60?' '+(df%60)+' dk':''); })();
        out.sp={open:true,close:closeSp,title:'Sessiz saatler',desc:'Bu aralıkta bildirimler bekletilir ve bitiş saatinde gönderilir. Son dakika bildirimleri etkilenmez.',isOpts:false,isQuiet:true,isTest:false,from:fr,to,onFrom:e=>setD({from:e.target.value}),onTo:e=>setD({to:e.target.value}),
          presets:[['22:00','08:00'],['23:00','07:00'],['00:00','06:00']].map(([a2,b2])=>{ const on=fr===a2&&to===b2; return {label:a2+' – '+b2,bd:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-yumusak, #E2F6D5)':'#fff',pick:()=>setD({from:a2,to:b2})}; }),
          quietNote:'Her gece '+fr+' ile '+to+' arası sessiz: toplam '+hrs+'.',
          save:()=>{ if(!fr||!to||fr===to){ api.toast('error','Başlangıç ve bitiş farklı olmalı'); return; } if(!/:00$/.test(fr)||!/:00$/.test(to)){ api.toast('error','Sessiz saatler tam saat olmalı','Örn. 23:00 – 07:00'); return; } setCfg({qFrom:fr,qTo:to}); closeSp(); api.toast('success','Sessiz saatler güncellendi',fr+' – '+to); }}; }
      else { const tok=d0.token||'', setD=p2=>this.setState(x=>({spd:{...(x.spd||{}),...p2}}));
        out.sp={open:true,close:closeSp,title:'Deneme bildirimi',desc:'Tek bir cihaza gider; okurlar görmez ve istatistiklere eklenmez.',isOpts:false,isQuiet:false,isTest:true,token:tok,onToken:e=>setD({token:e.target.value,err:false}),tokErr:!!d0.err,tokBd:d0.err?'#CB272F':'#C9CCC5',
          devs:D.filter(x=>x.status==='Açık').slice(0,3).map(x=>{ const u=user(x.userId), on=d0.cihaz===x.id; return {title:(u?u.name:'Misafir')+' · '+x.client,sub:[x.city||'Şehir seçilmedi',x.last,'jeton '+x.token].join(' · '),logo:this.LOGO[x.platform],bd:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-acik, #F6FBF1)':'#fff',pick:()=>setD({cihaz:on?null:x.id,token:'',err:false})}; }),
          /* GERÇEK: listeden seçilen cihaza admin_bildirim_test_cihaz; elle yazılan jetona admin_bildirim_test */
          send:()=>{ const T='Deneme bildirimi', B='Bu bir deneme bildirimidir; okurlara gitmez.';
            if(d0.cihaz){ closeSp(); this.islem('admin_bildirim_test_cihaz',{p_cihaz:d0.cihaz,p_baslik:T,p_govde:B},'Deneme bildirimi gönderildi'); return; }
            if(tok.trim().length<20){ setD({err:true}); return; } closeSp(); this.islem('admin_bildirim_test',{p_token:tok.trim(),p_baslik:T,p_govde:B},'Deneme bildirimi gönderildi'); }}; } }
    const d=s.dev&&D.find(x=>x.id===s.dev);
    if(d){ const u=user(d.userId), [sb,f]=ST[d.status]||ST.Kapalı;
      /* GERÇEK: cihaz kaydı cihazdan gelir; panel yalnız durdurur/açar, hesaptan ayırır, siler, deneme yollar */
      this.ayrintiGetir('d',d.id); const X=s.ddx[d.id]||{}, T30=X.teslim_30||{};
      const dead=d.status==='Jeton geçersiz', off=d.status==='Kapalı', locked=dead||off, why=dead?'Jeton geçersiz; ayar değiştirilemez':'Okur bildirimleri kapatmış; ayar değiştirilemez';
      const PLN={ios:'iOS uygulaması',android:'Android uygulaması',web:'Web bildirimi'}[d.platform], rcv=Number(T30.ulasan||0), tot30=Number(T30.toplam||0), rate=tot30?rcv/tot30:0;
      const WD=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'], SB=(X.son_bildirimler||[]);
      const days=Array.from({length:7},(_,i)=>{ const g=new Date(); g.setUTCHours(0,0,0,0); g.setUTCDate(g.getUTCDate()-(6-i)); const ayni=x=>{ const t=new Date(x.denendi||x.created_at); return t.getUTCFullYear()===g.getUTCFullYear()&&t.getUTCMonth()===g.getUTCMonth()&&t.getUTCDate()===g.getUTCDate(); };
        const gun=SB.filter(ayni); return {r:gun.filter(x=>x.durum==='gonderildi').length,o:gun.filter(x=>x.durum==='hata'||x.durum==='gecersiz').length,day:i===6?'Bugün':WD[g.getUTCDay()]}; });
      const mx=Math.max(1,...days.map(x=>x.r+x.o)), wk=days.reduce((t,x)=>t+x.r,0);
      const act=d.status==='Açık', cap='Genel ayar', TS=(db.topics||[]), mine=(X.konular||[]).map(k=>k.ad||((TS.find(t=>t.slug===k.slug)||{}).name)||k.slug).filter(Boolean), TN=[...new Set([...mine,...TS.map(t=>t.name)])];
      out.dd={open:true,back:'Cihazlar',client:d.client,status:d.status,sBg:sb,sFg:f,logo:this.LOGO[d.platform],meta:[PLN,d.city||'Şehir seçilmedi','son görülme '+d.last].join(' · '),
        hasNote:!act,note:dead?'Bu jeton artık geçerli değil ('+(d.errors||0)+' hata); bildirim ulaşmıyor. Okur uygulamayı ya da siteyi yeniden açınca jeton yenilenir.':off?'Okur bildirimleri cihaz ayarlarından kapatmış. Yeniden açana kadar bildirim ulaşmaz.':'Bu cihaza gönderim panelden durduruldu. Aşağıdan yeniden açabilirsin.',
        hasUser:!!u,uName:u?u.name:'Misafir',uSub:u?u.email:'Hesaba bağlı değil; giriş yapmadan izin vermiş.',uL:u?ini(u.name):'?',uColor:u?u.color:'#E3E6E0',uCur:u?'pointer':'default',
        goUser:()=>{ if(!u) return; this.setState({dev:null}); api.go('userDetail',u.id); },
        cards:[['Ulaşan',nf(rcv),'Son 30 gün','var(--kb-yumusak, #E2F6D5)'],['Ulaşmayan',nf(T30.hata||0),'Hata ya da geçersiz jeton','var(--kb-notr-acik, #F6F7F4)'],['Teslim oranı',tot30?'%'+Math.round(rate*100):'—','Son 30 günde denenenler','var(--kb-notr-acik, #F6F7F4)'],['Bu hafta',nf(wk),'Son 7 günde ulaşan','var(--kb-notr-acik, #F6F7F4)']].map(([k,v,dd2,bg])=>({k,v,d:dd2,bg})),
        days:days.map(x=>({day:x.day,r:String(x.r),rh:Math.max(x.r?6:2,Math.round(x.r/mx*120))+'px',oh:Math.max(x.o?6:2,Math.round(x.o/mx*120))+'px',tip:x.day+': '+x.r+' ulaşan, '+x.o+' ulaşmayan'})),
        recent:SB.slice(0,5).map(x=>{ const fail=x.durum==='hata'||x.durum==='gecersiz', ok=x.durum==='gonderildi'; return {t:(x.test_mi?'Deneme · ':'')+x.baslik,time:onceMetni(x.denendi||x.created_at),s:fail?'Ulaşmadı':ok?'Ulaştı':x.durum==='atlandi'?'Atlandı':'Bekliyor',c:fail?'#A11F26':'var(--kb-ana, #163300)',bg:fail?'#FBE6E7':ok?'var(--kb-yumusak, #E2F6D5)':'var(--kb-notr-acik, #F6F7F4)',icon:fail?'M6 6l12 12M18 6 6 18':ok?'M5 12.5l4.5 4.5L19 7':'M5 12h14M13 6l6 6-6 6',open:()=>{ if(H.some(h=>h.id===x.id)) this.setState({hsel:x.id}); }}; }),
        groups:(()=>{ const mono='ui-monospace,Menlo,monospace', L='/assets/logos/', G=L+'google.png', A=L+'apple.svg', AN=L+'android.png', W=L+'web.svg';
          const parts=d.client.split(' · '), model=parts[0]||'', os=parts[1]||'', svc=d.svc||{ios:'Apple (APNs)',android:'Google (FCM)',web:'Web Push'}[d.platform];
          const bl=/chrome/i.test(model)?G:/safari|iphone|ipad|mac/i.test(model)?A:/samsung|android|pixel|xiaomi/i.test(model)?AN:'', ol=/ios|macos|ipados/i.test(os)?A:/android/i.test(os)?AN:'';
          const PL=['iOS uygulaması','Android uygulaması','Web bildirimi'], PK=['ios','android','web'];
          const R=(k,v,o)=>({k,v:v||'—',ff:o.mono?mono:'inherit',img:o.img||'',hasImg:!!o.img,noImg:!o.img,icon:o.icon||'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',canCopy:!!o.copy,copy:e=>{ e.stopPropagation(); try{ navigator.clipboard&&navigator.clipboard.writeText(o.copy); }catch(_){} api.toast('success',k+' kopyalandı'); }});
          const need=v=>!v?'Boş bırakılamaz.':'';
          return [{title:'Cihaz',rows:[
              R(d.platform==='web'?'Tarayıcı':'Cihaz',model,{img:bl,icon:'M4 5h16v11H4zM9 20h6M12 16v4'}),
              R('İşletim sistemi',os,{img:ol,icon:'M4 5h16v11H4zM9 20h6M12 16v4'}),
              R('Platform',PLN,{img:this.LOGO[d.platform]}),
              R('Uygulama sürümü',d.version||(d.platform==='web'?'Web sitesi':''),{icon:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5'})]},
            {title:'Konum ve dil',rows:[
              R('Şehir',d.city||'Şehir seçilmedi',{icon:'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'}),
              R('Dil',d.lang||'Türkçe',{icon:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z'}),
              R('Sessiz saatler',X.sessiz_bas!=null&&X.sessiz_bit!=null?String(X.sessiz_bas).padStart(2,'0')+':00 – '+String(X.sessiz_bit).padStart(2,'0')+':00':'Genel ayar',{icon:'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'}),
              ...(((X.hesap_adresleri||[])[0]||{}).ip?[R('Hesabın son IP adresi',X.hesap_adresleri[0].ip,{mono:true,copy:X.hesap_adresleri[0].ip,icon:'M4 7h16v4H4zM4 13h16v4H4zM7 9h.01M7 15h.01'})]:[])]},
            {title:'Kayıt',rows:[
              R('Bildirim izni',off?'Okur kapattı':dead?'Bilinmiyor':'Verildi',{icon:off?'M6 6l12 12M18 6 6 18':'M5 12.5l4.5 4.5L19 7'}),
              R('Bildirim servisi',svc,{img:/apple/i.test(svc)?A:/google/i.test(svc)?G:W}),
              R('İlk kayıt',d.created,{icon:'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4'}),
              R('Son görülme',d.last,{icon:'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'}),
              /* ⚠ jeton panele gelmez; yalnız son 6 karakteri gösterilir */
              R('Jeton (son 6 karakter)',d.token,{mono:true,icon:'M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0 1 15 7z'})]}];
        })(),
        hero:(()=>{ const m=d.client.split(' · ')[0]||'', L='/assets/logos/'; const img=/chrome/i.test(m)?L+'google.png':/safari|iphone|ipad|mac/i.test(m)?L+'apple.svg':/samsung|android|pixel/i.test(m)?L+'android.png':this.LOGO[d.platform]; return {img,hasImg:!!img,noImg:!img,icon:'M4 5h16v11H4zM9 20h6M12 16v4'}; })(),
        sets:[{label:'Bildirim gönder',desc:act?'Bu cihaza bildirim gidiyor.':locked?'Şu an gönderilemiyor.':'Panelden durduruldu.',on:act,track:act?'var(--kb-ana, #163300)':'#C9CCC5',x:act?'20px':'0px',op:locked&&d.status!=='Durduruldu'?.45:1,cur:locked&&d.status!=='Durduruldu'?'not-allowed':'pointer',toggle:()=>{ if(locked&&d.status!=='Durduruldu'){ api.toast('info',why); return; } this.islem('admin_cihaz_durdur',{p_cihaz:d.id,p_durdur:act},act?'Bu cihaza bildirim durduruldu':'Cihaz yeniden açıldı'); }},
          /* yama 316 (6f): okurun cihazındaki tercihler (son dakika, sessiz saat, ses, görsel) panelden değişmez: anahtar olarak gösterilmez */
          ],
        setOp:locked?.45:1,
        ops:[...(locked&&d.status!=='Durduruldu'?[]:[{label:act?'Gönderimi durdur':'Yeniden aç',desc:act?'Cihaz kayıtlı kalır, bildirim gitmez.':'Bu cihaza yeniden bildirim gönderilir.',icon:act?'M9 5v14M15 5v14':'M7 5l12 7-12 7z',ib:'var(--kb-notr-acik, #F6F7F4)',fg:'var(--kb-ana, #163300)',run:()=>this.islem('admin_cihaz_durdur',{p_cihaz:d.id,p_durdur:act},act?'Bu cihaza bildirim durduruldu':'Cihaz yeniden açıldı')}]),
...(u?[{label:'Hesaptan ayır',desc:'Cihaz misafir olarak kalır; kişisel bildirimler kesilir.',icon:'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M4 4l16 16',ib:'var(--kb-notr-acik, #F6F7F4)',fg:'var(--kb-ana, #163300)',run:()=>api.confirm('Cihaz hesaptan ayrılsın mı?','','Hesaptan ayır',()=>this.islem('admin_cihaz_ayir',{p_cihaz:d.id},'Cihaz hesaptan ayrıldı'),'neutral')}]:[]),
                    {label:'Jetonu sil',desc:'Kayıt silinir. Okur uygulamayı açınca yeniden kaydolur.',icon:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',ib:'#FBE6E7',fg:'#A11F26',run:()=>api.confirm('Jeton silinsin mi?','','Sil',()=>this.islem('admin_cihaz_sil',{p_cihaz:d.id},'Jeton silindi',()=>this.setState({dev:null})))}],
        test:()=>{ if(locked){ api.toast('error',dead?'Jeton geçersiz':off?'Bildirimler kapalı':'Gönderim durduruldu',dead?'Cihaz uygulamayı yeniden açınca yenilenir.':off?'Okur izni yeniden verene kadar gönderilemez.':'Önce cihazı yeniden aç.'); return; } this.islem('admin_bildirim_test_cihaz',{p_cihaz:d.id,p_baslik:'Deneme bildirimi',p_govde:'Bu bir deneme bildirimidir; okurlara gitmez.'},'Deneme bildirimi gönderildi'); },
        close:()=>this.setState({dev:null})};
      out.dd.quick=[{label:'Deneme gönder',icon:'M4 12l16-8-6 16-3-7z',bg:'var(--kb-vurgu, #9FE870)',fg:'var(--kb-ana, #163300)',run:out.dd.test},...out.dd.ops.map(x=>({label:({'Gönderimi durdur':'Durdur','Jetonu sil':'Sil'})[x.label]||x.label,icon:x.icon,bg:x.fg==='#A11F26'?'#FBE6E7':'var(--kb-notr, #EDF0EA)',fg:x.fg,run:x.run}))];
    } else out.dd={open:false};
    if(out.hd.open||out.dd.open){ ['tOverview','tSend','tHist','tDev','tRules','tSet'].forEach(k=>{ out[k]=false; }); if(out.hd.open) out.dd={...out.dd,open:false}; }
    out.noDetail=!(out.hd.open||out.dd.open);
    { const dk=(s.hsel||'')+'|'+(s.dev||''); if(this._dk!==undefined&&this._dk!==dk&&typeof document!=='undefined') setTimeout(()=>{ try{ document.querySelectorAll('*').forEach(e=>{ if(e.scrollTop>0) e.scrollTop=0; }); window.scrollTo(0,0); }catch(e){} },0); this._dk=dk; }
    return out;
  }
  render() { return <AdminNotifySablon v={kapsam(this)} />; }
}
