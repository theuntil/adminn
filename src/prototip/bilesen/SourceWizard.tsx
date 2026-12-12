// @ts-nocheck
/* eslint-disable */
/* Kaynak: SourceWizard.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import SourceWizardSablon from "../sablon/SourceWizard";
import { hataMetni } from "../veri/canli";
import { kaydet, kaydetTam, sirYaz, sina } from "@/components/admin/saglayici/islemler";
import { hataAcikla } from "@/lib/saglayici/hata-katalogu";

export default class SourceWizard extends DCLogic {
  dots(labels,cur,fin,txt){ const n=labels.length, c=Math.max(1,Math.min(cur||1,n)), i0=c-1, m=Math.min(n,4); this.flowTop(); const st=n>m?Math.min(Math.max(i0-1,0),n-m):0, pos=fin?m-1:i0-st, pc=fin||m<2?100:pos===0?5:Math.round(pos/(m-1)*100); return {total:n,now:fin?n:c,key:(fin?'f':'s'+c)+(txt?':'+txt:''),text:txt||(fin?'Tamamlandı':'Adım '+c+' / '+n+': '+labels[c-1]),w:Math.max(1,m-1)*132+'px',pw:pc+'%',rl:pc>=100?'100%':'calc('+pc+'% + 6px)',sw:(m>1?(n-1)/(m-1)*100:100)+'%',tx:'translateX(-'+(n>1?st/(n-1)*100:0)+'%)',dots:labels.map((l,i)=>{ const on=!fin&&i===i0, inw=i>=st&&i<st+m; return {label:l,i,on:on?'1':'0',op:inw?1:0,pe:inw?'auto':'none',lc:on?'#0E0F0C':'#454745',lw:on?700:400,ac:on?'step':undefined,aria:'Adım '+(i+1)+': '+l}; })}; }
  flowTop(){ if(typeof window==='undefined'||typeof MutationObserver==='undefined'||window.__flowTop) return; window.__flowTop=1; try{ new MutationObserver(ms=>ms.forEach(m=>{ const el=m.target; if(el&&el.scrollTop) el.scrollTop=0; })).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-step']}); }catch(e){} }
  /* GERÇEK: sağlayıcılar gerçek türler (AA abone API, İHA abone RSS, RSS); kayıt saglayicilar + şifreli sırlar; sınama işçide */
  state = { step:1, pid:'aa', f:{url:'',user:'',user2:'',pass:''}, pw:false, err:{}, prog:-1, sonuc:null, map:{}, types:['Fotoğraf'], prio:'Tümü', freq:'2 dk', res:'web', pub:'direct', telif:true, ag:null, agErr:{}, saved:null, agw:false, newId:'', srcId:null };
  componentDidMount(){ this.__kapandi=false; }
  P(){ return {
    aa:{name:'Anadolu Ajansı',agency:{name:'Anadolu Ajansı',short:'AA',byline:'AA',site:'https://www.aa.com.tr',logo:'/assets/logos/aa.png',logoDark:'/assets/logos/aa-white.png'},desc:'Abone Haber API · NewsML 2.9 · Basic Auth',logo:'/assets/logos/aa.png',tile:'#EAF1F8',base:'https://api.aa.com.tr/abone/',auth:true,guide:true,guideTitle:'API kullanıcısını oluştur',
      steps:['haber.aa.com.tr adresine master hesabınla gir (7 haneli kullanıcı adı).','Üst menüden Yönetim sekmesine geç, + Yeni butonuna tıkla.','Kullanıcı adı, şifre ve bitiş tarihi gir; Aktif kutusunu işaretle, kaydet.','Oluşturduğun API kullanıcısını aşağıya yaz. Master hesap API’de çalışmaz.'],
      userLabel:'API kullanıcı adı',userPh:'api kullanıcı adı',passLabel:'API şifresi',sirlar:['kullanici','parola'],sistemId:'aa',
      scope:[['Paket','Aboneliğine göre'],['Formatlar','NewsML · web · print'],['Fotoğraf','Kotadan düşer'],['Yoklama','30 sn – 1 sa']],cats:[]},
    iha:{name:'İhlas Haber Ajansı',agency:{name:'İhlas Haber Ajansı',short:'İHA',byline:'İHA',site:'https://www.iha.com.tr',logo:'/assets/logos/iha-a.png',logoDark:''},desc:'Abone RSS servisi · kullanıcı kodu, adı ve şifre',logo:'/assets/logos/iha-a.png',tile:'#FDECEC',base:'https://abone.iha.com.tr/yeni/',auth:true,guide:true,guideTitle:'İHA abone bilgilerin',
      steps:['İHA abonelik e-postasındaki kullanıcı kodu ve şifreyi hazırla.','Sunucu IP’ni İHA abone hizmetlerine bildir.','Bilgileri aşağıya gir; kategori ve şehir filtrelerini sonraki adımda seç.'],
      userLabel:'Kullanıcı kodu',userPh:'12345',user2Label:'Kullanıcı adı',user2Ph:'abone kullanıcı adı',passLabel:'Şifre',sirlar:['kullanici_kodu','kullanici_adi','parola'],sistemId:'iha',
      scope:[['Paket','Ulusal + yerel'],['Biçim','RSS (XML)'],['İstek aralığı','En az 33 sn (İHA kuralı)'],['Fotoğraf','Var']],cats:[]},
    rss:{name:'RSS / Atom',desc:'Herhangi bir sitenin akışı, kimlik gerekmez',icon:'M5 19a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16',tile:'#E2F6D5',auth:false,guide:false,urlPh:'Akışın adresi (https://…)',sirlar:[],
      scope:[['Biçim','RSS 2.0 · Atom'],['Turda en fazla','30 haber'],['Yoklama','1 dk – 1 gün'],['Görsel','Akıştaki medya']],cats:[]}
  }; }
  /* sınama adımları: kaydet → şifrele → işçide dene */
  checks(){ const s=this.state, pv=this.pv(), sn=s.sonuc, bitti=!!sn; return [['Kaynak kaydedildi','admin_saglayici_kaydet','Tamam'],['Kimlik bilgileri şifrelendi',pv.sirlar.length?'kasa · tarayıcıda şifreleme':'kimlik gerekmez','Tamam'],['İşçi bağlantıyı denedi',pv.base||'akış adresi',sn?(sn.ok?'Çalışıyor'+(sn.ms?' · '+sn.ms+' ms':''):'Hata'):'']].map(([label,ep,res],i)=>{ const done=s.prog>i||(i===2&&bitti&&sn.ok), hata=i===2&&bitti&&!sn.ok, H=hata?hataAcikla(sn.kod,sn.ileti):null; return {label:H?H.ne:label,ep:H?((H.ayrinti?H.ayrinti+' · ':'')+'Kod: '+H.kod):ep,res:done||hata?res:'',done,active:s.prog===i&&!bitti,o:s.prog>=i?1:.45,bg:hata?'#FBE6E7':done?'#9FE870':'#EDF0EA'}; }); }
  pv(){ return this.P()[this.state.pid]; }
  set(p){ this.setState(s=>({f:{...s.f,...p},err:{}})); }
  key(x){ return (x||'').toLocaleLowerCase('tr').replace(/\s+/g,' ').trim(); }
  agencies(){ const db=this.props.db||{}; return (db.agencies||[]).filter(g=>g.kind!=='house'); }
  agSet(p){ this.setState(s=>({ag:{...(s.ag||{}),...p},agErr:{}})); }
  initAgency(){ const s=this.state, pv=this.pv(), list=this.agencies(); if(s.ag&&s.ag.pid===s.pid) return;
    const preset=this.props.presetAgency?list.find(g=>g.id===this.props.presetAgency):null;
    const d=pv.agency, match=d?list.find(g=>this.key(g.name)===this.key(d.name)||this.key(g.short)===this.key(d.short)):null, pick=preset||match;
    this.setState({agErr:{},ag:{pid:s.pid,id:pick?pick.id:''}}); }
  agValidate(){ const a=this.state.ag||{}, e={}; if(!a.id||!this.agencies().some(g=>g.id===a.id)) e.pick='Devam etmek için bir ajans hesabı seç ya da yenisini oluştur.'; return e; }
  agChosen(){ const a=this.state.ag||{}, g=this.agencies().find(x=>x.id===a.id); return g?{id:g.id,name:g.name,short:g.short,byline:g.byline||g.short,logo:g.logo||'',logoDark:g.logoDark||'',color:g.color||'#EDF0EA',archived:g.status==='Arşivlendi'}:null; }
  /* ayar: seçilen tercihler sağlayıcı şemasına çevrilir (yalnız şemada olan alanlar) */
  ayar(){ const s=this.state, pid=s.pid, A={};
    if(pid==='rss'){ A.adres=s.f.url.trim(); A.aralik_sn={'1 dk':60,'2 dk':120,'5 dk':300,'15 dk':900}[s.freq]||300; A.yayinla=s.pub==='direct'; A.taslak=s.pub==='draft'; }
    if(pid==='iha'&&s.f.url.trim()) A.adres=s.f.url.trim();
    if(pid==='aa'){ A.aralik_sn={'1 dk':60,'2 dk':120,'5 dk':300,'15 dk':900}[s.freq]||60; A.oncelikler={'Tümü':'','Acil+':'1,2','Flaş':'1'}[s.prio]??''; A.foto_boyutu=s.res==='print'?'print':s.res==='web'?'web':'otomatik';
      A.yayinla=s.pub==='direct'; A.taslak=s.pub==='draft'; }
    /* yama 316: haber ortak şeması — fotoğraf, video ve telif satırı her kaynakta gerçek (işçi süzgeci) */
    A.fotograf=s.types.includes('Fotoğraf'); A.video=s.types.includes('Video'); A.telif_alt_metin=s.telif!==false;
    return A; }
  /* kaydet → sırları şifrele → işçide sına (sihirbaz kapanırsa sonuç yazılmaz) */
  async sinaVeKaydet(){ const s=this.state, pv=this.pv(), api=this.props.api, db=this.props.db||{}, ch=this.agChosen(); const tok=this.__tok=(this.__tok||0)+1, yaz=p=>{ if(this.__tok===tok&&!this.__kapandi) this.setState(p); };
    const vals0={kullanici:s.f.user,kullanici_kodu:s.f.user,kullanici_adi:s.f.user2,parola:s.f.pass};
    if(pv.sirlar.some(a=>String(vals0[a]||'').trim())&&!db.kasa){ yaz({prog:-1,sonuc:{ok:false,ileti:'Kasa anahtarı henüz bildirilmedi. Yönetim konteyneri yeni açıldıysa birkaç saniye sonra yeniden dene.'}}); return; }
    try{ yaz({prog:0,sonuc:null}); const sb=api.sb(), A=this.ayar();
      const p={tur:'haber',tip:s.pid,etkin:true,ayar:A,...(pv.sistemId?{id:pv.sistemId}:{ad:(ch?ch.name:'RSS')+' RSS',kaynak_slug:(this.agencies().find(g=>g.id===(s.ag||{}).id)||{}).slug||null}),...(s.srcId?{id:s.srcId}:{})};
      /* yama 312 (P-03): ayar + sırlar + açma tek işlemde */
      const sirlar={}; for(const alan of pv.sirlar){ const v=String(vals0[alan]||'').trim(); if(v) sirlar[alan]=v; }
      const id=await kaydetTam(sb,db.kasa||null,p,sirlar); yaz({prog:1,srcId:id});
      yaz({prog:2}); const k=await sina(sb,id,()=>{}); const ok=!!(k&&k.sonuc&&k.sonuc.ok);
      yaz({prog:ok?3:2,sonuc:{ok,ileti:(k&&k.sonuc&&k.sonuc.ileti)||(ok?'Bağlantı çalışıyor':'Sınama başarısız'),kod:(k&&k.sonuc&&k.sonuc.kod)||null,ms:k&&k.sonuc&&k.sonuc.sure_ms}}); api.yenile();
    }catch(e){ yaz({sonuc:{ok:false,ileti:hataMetni(e)}}); } }
  save(){ const s=this.state, pv=this.pv(), a=s.ag||{}, ch=this.agChosen()||{name:'',short:'',logo:'',color:'#EDF0EA'}, api=this.props.api;
    /* GERÇEK: son tercihler kaynağa yazılır (yayın, sıklık, öncelik, fotoğraf) */
    kaydet(api.sb(),{id:s.srcId,ayar:this.ayar()}).then(()=>{ const r=this.props.onDone?this.props.onDone({name:(s.pid==='aa'||s.pid==='iha')?pv.name:ch.name+' RSS',kind:s.pid==='rss'?'RSS':s.pid==='aa'?'AA API':'İHA RSS',provider:s.pid,sourceId:s.srcId,
        agencyId:a.id,agencyName:ch.name,agencyByline:ch.byline||ch.short||ch.name}):null; this.setState({step:6,saved:{...(r||{}),agencyId:a.id,ch}}); },e=>api.toast('error','Kaydedilemedi',hataMetni(e))); }
  componentWillUnmount(){ this.__kapandi=true; }
  next=()=>{ const s=this.state, pv=this.pv(), api=this.props.api;
    if(s.step===1){ this.initAgency(); this.setState({step:2}); return; }
    if(s.step===2){ const e=this.agValidate(); if(Object.keys(e).length){ this.setState({agErr:e}); api&&api.toast&&api.toast('error','Ajans hesabı eksik','Bir hesap seç ya da yenisini oluştur.'); return; } this.setState({step:3}); return; }
    if(s.step===3){ const e={}; if(!pv.base&&!/^https?:\/\/.+\..+/.test(s.f.url)) e.url=1; if(pv.auth&&!s.f.user.trim()) e.user=1; if(pv.auth&&pv.user2Label&&!s.f.user2.trim()) e.user2=1; if(pv.auth&&s.f.pass.length<4) e.pass=1;
      if(Object.keys(e).length){ this.setState({err:e}); api&&api.toast&&api.toast('error','Eksik bilgi','İşaretli alanları doldur.'); return; }
      this.setState({step:4}); this.sinaVeKaydet(); return; }
    if(s.step===4){ if(!s.sonuc) return; if(!s.sonuc.ok){ this.sinaVeKaydet(); return; } this.setState({step:5}); return; }
    if(s.step===5){ this.save(); return; }
    if(s.step===6){ this.props.onClose&&this.props.onClose(); } };
  back=()=>{ this.__tok=(this.__tok||0)+1; this.setState(s=>({step:s.step>=4?3:Math.max(1,s.step-1),prog:-1,sonuc:null})); };
  renderVals(){
    const s=this.state, P=this.P(), pv=P[s.pid], db=this.props.db||{}, topics=db.topics||[{id:'gundem',name:'Gündem'}];
    const labels=['Sağlayıcı','Ajans hesabı','Bağlantı','Test','Ayarlar'], cur=Math.min(s.step,5);
    const a=s.ag||{id:''}, list=this.agencies(), ch=(s.step===6&&s.saved&&s.saved.ch)||this.agChosen(), ae=s.agErr||{}, srcs=db.sources||[];
    const ini=g=>((g.short&&g.short.length<=3)?g.short:(g.name||'?').split(' ').map(w=>w[0]).slice(0,2).join('')).toLocaleUpperCase('tr');
    const sug=pv.agency?list.find(g=>this.key(g.name)===this.key(pv.agency.name)||this.key(g.short)===this.key(pv.agency.short)):null;
    const dup=a.id?srcs.filter(x=>x.agencyId===a.id&&(x.provider||'')===s.pid):[];
    const agName=ch?ch.name:'seçtiğin ajans', agBy=ch?(ch.byline||ch.short||ch.name):'seçtiğin ajans', srcName=(s.pid==='aa'||s.pid==='iha')?pv.name:agName;
    /* yama 316 (6f): kaynakta karşılığı olmayan seçenek gösterilmez (eskiden "bu kaynakta sabit" bildirimi veriyordu) */
    const destek={freq:s.pid!=='iha',prio:s.pid==='aa',res:s.pid==='aa',pub:s.pid!=='iha'};
    const seg=(key,opts,label,hint)=>({label,hint,opts:opts.map(o=>({label:o,bg:s[key]===o?'#163300':'transparent',fg:s[key]===o?'#fff':'#163300',pick:()=>this.setState({[key]:o})}))});
    const card=(val,label,desc)=>({label,desc,ring:s.pub===val?'#163300':'#E8EAE5',bg:s.pub===val?'#F6FBF1':'#fff',/* GERÇEK (yama 312): taslak → saglayicilar.ayar.taslak; yeni haber taslak gelir */ pick:()=>this.setState({pub:val})});
    const telifAcik=s.telif!==false;
    const guess=c=>{ const n=c.toLocaleLowerCase('tr'); const t=topics.find(x=>n.includes(x.name.toLocaleLowerCase('tr').split('-')[0])||x.name.toLocaleLowerCase('tr').includes(n.split(/[- ]/)[0])); return (t||topics[0]).id; };
    const heads={1:{t:'Haberler nereden gelsin?',s:'Ajansını seç; kurulum adımları seçtiğin sağlayıcıya göre şekillenir.',icon:'/assets/3d/satellite.webp'},
      ag:{noIcon:1,t:'Haberler kimin adıyla yayınlansın?',s:'Bu kaynaktan gelen her haber bir ajans hesabına bağlanır. Kaynağı ileride kaldırsan da haberler o hesapta kalır.'},
      2:{noIcon:1,t:pv.name+' bağlantısı',s:pv.auth?'Kimlik bilgileri yalnızca sunucuda şifreli saklanır, tarayıcıya gönderilmez.':'Akış adresini yapıştır, gerisini biz hallederiz.',icon:'/assets/3d/lock.webp'},
      3:{t:s.sonuc?(s.sonuc.ok?'Bağlantı hazır':hataAcikla(s.sonuc.kod,s.sonuc.ileti).ne):'Bağlantı test ediliyor',s:s.sonuc?(s.sonuc.ok?'İşçi kaynağa ulaştı; haberler birkaç dakika içinde gelmeye başlar.':(()=>{ const H=hataAcikla(s.sonuc.kod,s.sonuc.ileti); return H.neden+' '+H.yapilacak; })()):'Kaydediliyor ve işçi bağlantıyı deniyor…',icon:'/assets/3d/search.webp'},
      4:{noIcon:1,t:'Nasıl içe aktaralım?',s:'Kategorileri eşle, sıklığı ve yayın akışını belirle.',icon:'/assets/3d/gear.webp'},
      5:{noIcon:1,t:srcName+' bağlandı',s:'Kaynak kaydedildi; işçi bir sonraki turda çekmeye başlar. Haberler “'+agBy+'” imzasıyla yayınlanacak.'}};
    const hk={1:1,2:'ag',3:2,4:3,5:4,6:5}[s.step];
    const nextLabel={1:'Devam',2:'Devam',3:'Kaydet ve sına',4:!s.sonuc?'Test ediliyor…':s.sonuc.ok?'Devam':'Yeniden dene',5:'Kaynağı kaydet',6:'Kaynaklara dön'}[s.step];
    return {
      head:{...heads[hk],hasIcon:!heads[hk].noIcon}, s1:s.step===1,sAg:s.step===2,s2:s.step===3,s3:s.step===4,s4:s.step===5,s5:s.step===6,
      stp:this.dots(labels,cur,s.step===6), fill:{h:s.step===6?'calc(100% - 90px)':'0',jc:s.step===6?'center':'flex-start'},
      bar:labels.map((label,i)=>({label,w:i+1<cur||s.step===6?'100%':i+1===cur?'50%':'0%',fw:i+1===cur?700:500,c:i+1<=cur?'#163300':'#6A6C6A'})),
      agNone:!list.length,
      agList:list.slice().sort((x,y)=>(y.id===s.newId)-(x.id===s.newId)).map(g=>{ const on=a.id===g.id; return {isNew:g.id===s.newId,name:g.name,byline:g.byline||g.short,initials:ini(g),tile:g.color||'#EDF0EA',hasLogo:!!g.logo,noLogo:!g.logo,logo:g.logo||'',suggested:!!(sug&&sug.id===g.id),archived:g.status==='Arşivlendi',on,ring:on?'#163300':'#E8EAE5',bg:on?'#F6FBF1':'#fff',dot:on?'#163300':'transparent',pick:()=>this.agSet({id:g.id})}; }),
      agPickErr:!!ae.pick, agPickErrTxt:ae.pick||'', agArchNote:!!(ch&&ch.archived),
      agWarn:dup.length>0, agWarnTxt:dup.length?'Bu hesaba bağlı başka bir “'+dup[0].name+'” kaynağı var; aynı haberler iki kez gelebilir.':'',
      newAgency:()=>this.setState({agw:true}),
      newAgencyHint:pv.agency&&!sug?pv.agency.name+' bilgileri hazır gelir; kontrol edip oluştur.':'Ad, kısa ad, web sitesi ve logo; bitince burada seçili gelir.',
      agwOpen:!!s.agw, agwPreset:pv.agency&&!sug?pv.agency:null,
      agwDone:rec=>this.setState(x=>({agw:false,agErr:{},newId:rec.id,ag:{...(x.ag||{}),pid:x.pid,id:rec.id}})),
      agwClose:()=>this.setState({agw:false}),
      db, api:this.props.api,
      done:{tile:ch?ch.color:'#EDF0EA',hasLogo:!!(ch&&ch.logo),noLogo:!(ch&&ch.logo),logo:(ch&&ch.logo)||'',ini:ch?ini(ch):'?'},
      canAgency:s.step===6&&!!(s.saved&&s.saved.agencyId),
      openAgency:()=>{ const id=s.saved&&s.saved.agencyId, api=this.props.api; if(id&&api) api.go('agencyDetail',id); },
      providers:Object.entries(P).map(([id,p])=>({...p,hasLogo:!!p.logo,noLogo:!p.logo,ring:s.pid===id?'#163300':'#E8EAE5',bg:s.pid===id?'#F6FBF1':'#fff',dot:s.pid===id?'#163300':'transparent',pick:()=>this.setState({pid:id,map:{}})})),
      pv:{...pv,urlLabel:pv.base?'Uç nokta':'Adres'},hasGuide:!!pv.guide,guide:(pv.steps||[]).map((t,i)=>({n:i+1,t})),
      fixedUrl:!!pv.base,editUrl:!pv.base,needsAuth:!!pv.auth,isAA:s.pid==='aa',f:s.f,needsUser2:!!pv.user2Label,cikisIp:'sunucunun dış IP adresi (barındırma panelinde yazar)',
      err:{url:s.err.url?'#CB272F':'#C9CCC5',user:s.err.user?'#CB272F':'#C9CCC5',user2:s.err.user2?'#CB272F':'#C9CCC5',pass:s.err.pass?'#CB272F':'#C9CCC5'},
      onUrl:e=>this.set({url:e.target.value}),onUser:e=>this.set({user:e.target.value}),onUser2:e=>this.set({user2:e.target.value}),onPass:e=>this.set({pass:e.target.value}),
      pwType:s.pw?'text':'password',pwLabel:s.pw?'Gizle':'Göster',togglePw:()=>this.setState({pw:!s.pw}),
      /* yama 316: sağ sütunda kaynağın kurulum dokümanı (saglayicilar/dokuman/<kaynak>.md) */
      pid:s.pid, notlar:['Kimlik bilgileri tarayıcında kasanın açık anahtarıyla şifrelenir; panel sunucusu düz metni görmez, geri gösterilmez.','Bot kapalıyken de kaydedilir; sınama bot açılınca yapılır.','Her işlem Kayıtlar sayfasına yazılır.'],
      checks:this.checks(),
            maps:pv.cats.map(c=>({src:c,value:s.map[c]||guess(c),onChange:e=>this.setState(x=>({map:{...x.map,[c]:e.target.value}}))})),
      topicOpts:topics.map(t=>({id:t.id,name:t.name})),
      types:['Fotoğraf','Video'].map(l=>{ const on=s.types.includes(l); return {label:l,bd:on?'#163300':'#E8EAE5',bg:on?'#E2F6D5':'#fff',toggle:()=>this.setState({types:on?s.types.filter(x=>x!==l):[...s.types,l]})}; }),
      segs:[...(destek.freq?[seg('freq',['1 dk','2 dk','5 dk','15 dk'],'Çekme sıklığı','İstekler arasında 500 ms otomatik beklenir.')]:[]),...(destek.prio?[seg('prio',['Tümü','Acil+','Flaş'],'Öncelik','Flaş: yalnızca en yüksek öncelikli haberler.')]:[]),...(destek.res?[seg('res',['web','print'],'Fotoğraf boyutu','Aboneliğinde olmayan boyut 403 döner.')]:[])],
      hasPub:destek.pub,pubOpts:destek.pub?[card('draft','Taslak olarak','Editör düzenleyip yayınlar.'),card('review','Onaya gönder','Onay bekleyenler listesine düşer.'),card('direct','Doğrudan yayınla','Beklemeden sitede görünür.')]:[],
      hasToggles:true,toggles:[{label:'Telif satırını görsellere ekle',desc:'Görselin alt metnine “Foto: '+(ch?(ch.short||ch.name):pv.name)+'” eklenir.',track:telifAcik?'#163300':'#C9CCC5',x:telifAcik?'20px':'0px',fn:()=>this.setState({telif:!telifAcik})}],
      canBack:s.step>1&&s.step<6&&!(s.step===4&&!s.sonuc), next:this.next, back:this.back, nextLabel, nextBg:s.step===4&&!s.sonuc?'#E2E7DD':'#9FE870',
      close:()=>this.props.onClose&&this.props.onClose(),
    };
  }
  render() { return <SourceWizardSablon v={kapsam(this)} />; }
}
