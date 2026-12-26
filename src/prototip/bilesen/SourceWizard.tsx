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
/* 64 · 68: kalite basamakları (Düşük / Orta / Orijinal); tek yeri servisin kendisi — genel ayar seçeneği yok, öntanım Orta */
import { KALITE_BASAMAKLARI } from "@/lib/bot-ayarlari";

/* 64: çekme sıklığı (sn) — kaynağın üst sınırına kadar (AA 1 sa, İHA ve RSS 6 sa; botta da aynı sınırlar) */
const SIKLIK=[['1 dk',60],['2 dk',120],['5 dk',300],['15 dk',900],['30 dk',1800],['1 saat',3600],['3 saat',10800],['6 saat',21600]];
const SIKLIK_UST={aa:3600,iha:21600,rss:21600}, SIKLIK_ONTANIM={aa:60,iha:60,rss:300};
const dkYazi=sn=>sn%3600===0?(sn/3600)+' saat':sn%60===0?(sn/60)+' dk':sn+' sn';

export default class SourceWizard extends DCLogic {
  dots(labels,cur,fin,txt){ const n=labels.length, c=Math.max(1,Math.min(cur||1,n)), i0=c-1, m=Math.min(n,4); this.flowTop(); const st=n>m?Math.min(Math.max(i0-1,0),n-m):0, pos=fin?m-1:i0-st, pc=fin||m<2?100:pos===0?5:Math.round(pos/(m-1)*100); return {total:n,now:fin?n:c,key:(fin?'f':'s'+c)+(txt?':'+txt:''),text:txt||(fin?'Tamamlandı':'Adım '+c+' / '+n+': '+labels[c-1]),w:Math.max(1,m-1)*132+'px',pw:pc+'%',rl:pc>=100?'100%':'calc('+pc+'% + 6px)',sw:(m>1?(n-1)/(m-1)*100:100)+'%',tx:'translateX(-'+(n>1?st/(n-1)*100:0)+'%)',dots:labels.map((l,i)=>{ const on=!fin&&i===i0, inw=i>=st&&i<st+m; return {label:l,i,on:on?'1':'0',op:inw?1:0,pe:inw?'auto':'none',lc:on?'#0E0F0C':'#454745',lw:on?700:400,ac:on?'step':undefined,aria:'Adım '+(i+1)+': '+l}; })}; }
  flowTop(){ if(typeof window==='undefined'||typeof MutationObserver==='undefined'||window.__flowTop) return; window.__flowTop=1; try{ new MutationObserver(ms=>ms.forEach(m=>{ const el=m.target; if(el&&el.scrollTop) el.scrollTop=0; })).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-step']}); }catch(e){} }
  /* GERÇEK: sağlayıcılar gerçek türler (AA abone API, İHA abone RSS, RSS); kayıt saglayicilar + şifreli sırlar; sınama işçide */
  state = { step:1, pid:'aa', f:{url:'',user:'',user2:'',pass:''}, pw:false, err:{}, prog:-1, sonuc:null, aralik:null, gk:null, vk:null, prio:null, pub:null, ag:null, agErr:{}, saved:null, agw:false, newId:'', srcId:null };
  componentDidMount(){ this.__kapandi=false; }

  /* 64: adım 5'in gösterdiği ve kaydettiği değer: bu oturumda seçilen > kaynağın kayıtlı ayarı > öntanım. Kaynak yeniden
     kurulurken kayıtlı sıklık, kalite, öncelik ve yayın biçimi sessizce sıfırlanmaz. Sıklığın öntanımı botun turundan
     sık değildir (en yakın üst basamak). */
  etkin(){ const s=this.state, pv=this.pv()||{}, hedef=s.srcId||pv.sistemId||null, o=hedef?this.oncekiAyar(hedef):{};
    /* 68: sıklığın öntanımı kaynağın türünden (botun turu servislerin en kısa aralığına kendisi uyar) */
    const ust=SIKLIK_UST[s.pid]||21600, kayitli=Number(o.aralik_sn), ontanim=Math.min(ust,SIKLIK_ONTANIM[s.pid]||60);
    const yukari=(SIKLIK.find(([,sn])=>sn>=ontanim&&sn<=ust)||['',ust])[1], kal=v=>KALITE_BASAMAKLARI.some(k=>k.deger===v)?v:null;
    const prioK=typeof o.oncelikler==='string'?({'':'Tümü','1,2':'Acil+','1':'Flaş'})[o.oncelikler]??null:null;
    const pubK=o.yayinla===true?'direct':o.taslak===true?'draft':o.yayinla===false?'review':null;
    return {aralik:s.aralik||(Number.isFinite(kayitli)&&kayitli>0?Math.min(kayitli,ust):yukari),gk:s.gk||kal(o.gorsel_kalite)||'orta',vk:s.vk||kal(o.video_kalite)||'orta',
      prio:s.prio??prioK??'Tümü',pub:s.pub??pubK??'direct',
      /* kayıtlı değeri bilinen basamaklara uymayan (elle girilmiş) öncelik ve yayın biçimi, seçilmedikçe yazılmaz */
      prioYaz:s.prio!==null||o.oncelikler===undefined||prioK!==null,pubYaz:s.pub!==null||(o.yayinla===undefined&&o.taslak===undefined)}; }
  aralikSn(){ return this.etkin().aralik; }
  /* 64: sihirbaz yalnız kendi alanlarını yazar; kaynağın öteki ayarları (süzgeçler, sınırlar) korunur */
  oncekiAyar(id){ const db=this.props.db||{}; const x=(db.sources||[]).find(y=>y.id===id||y.sourceId===id); return x&&x.cfg&&typeof x.cfg==='object'?x.cfg:{}; }
  P(){ return {
    aa:{name:'Anadolu Ajansı',agency:{name:'Anadolu Ajansı',short:'AA',byline:'AA',site:'https://www.aa.com.tr',logo:'/assets/logos/aa.png',logoDark:'/assets/logos/aa-white.png'},desc:'Abone Haber API · NewsML 2.9 · Basic Auth',logo:'/assets/logos/aa.png',tile:'#EAF1F8',base:'https://api.aa.com.tr/abone/',auth:true,guide:true,guideTitle:'API kullanıcısını oluştur',
      steps:['haber.aa.com.tr adresine master hesabınla gir (7 haneli kullanıcı adı).','Üst menüden Yönetim sekmesine geç, + Yeni butonuna tıkla.','Kullanıcı adı, şifre ve bitiş tarihi gir; Aktif kutusunu işaretle, kaydet.','Oluşturduğun API kullanıcısını aşağıya yaz. Master hesap API’de çalışmaz.'],
      userLabel:'API kullanıcı adı',userPh:'api kullanıcı adı',passLabel:'API şifresi',sirlar:['kullanici','parola'],sistemId:'aa',
      scope:[['Paket','Aboneliğine göre'],['Formatlar','NewsML · web · print'],['Fotoğraf','Kotadan düşer'],['Yoklama','30 sn – 1 sa']],cats:[]},
    iha:{name:'İhlas Haber Ajansı',agency:{name:'İhlas Haber Ajansı',short:'İHA',byline:'İHA',site:'https://www.iha.com.tr',logo:'/assets/logos/iha-a.png',logoDark:''},desc:'Abone RSS servisi · kullanıcı kodu, adı ve şifre',logo:'/assets/logos/iha-a.png',tile:'#FDECEC',base:'https://abone.iha.com.tr/yeni/',auth:true,guide:true,guideTitle:'İHA abone bilgilerin',
      steps:['İHA abonelik e-postasındaki kullanıcı kodu ve şifreyi hazırla.','Sunucu IP’ni İHA abone hizmetlerine bildir.','Bilgileri aşağıya gir; kategori ve şehir filtrelerini sonraki adımda seç.'],
      userLabel:'Kullanıcı kodu',userPh:'12345',user2Label:'Kullanıcı adı',user2Ph:'abone kullanıcı adı',passLabel:'Şifre',sirlar:['kullanici_kodu','kullanici_adi','parola'],sistemId:'iha',
      scope:[['Paket','Ulusal + yerel'],['Biçim','RSS (XML)'],['İstek aralığı','En az 33 sn (İHA kuralı)'],['Fotoğraf','Var']],cats:[]},
    rss:{name:'RSS / Atom',desc:'Herhangi bir sitenin akışı, kimlik gerekmez',icon:'M5 19a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16',tile:'var(--kb-yumusak, #E2F6D5)',auth:false,guide:false,urlPh:'Akışın adresi (https://…)',sirlar:[],
      scope:[['Biçim','RSS 2.0 · Atom'],['Turda en fazla','30 haber'],['Yoklama','1 dk – 1 gün'],['Görsel','Akıştaki medya']],cats:[]}
  }; }
  /* sınama adımları: kaydet → şifrele → işçide dene */
  checks(){ const s=this.state, pv=this.pv(), sn=s.sonuc, bitti=!!sn; return [['Kaynak kaydedildi','admin_saglayici_kaydet','Tamam'],['Kimlik bilgileri şifrelendi',pv.sirlar.length?'kasa · tarayıcıda şifreleme':'kimlik gerekmez','Tamam'],['İşçi bağlantıyı denedi',pv.base||'akış adresi',sn?(sn.ok?'Çalışıyor'+(sn.ms?' · '+sn.ms+' ms':''):'Hata'):'']].map(([label,ep,res],i)=>{ const done=s.prog>i||(i===2&&bitti&&sn.ok), hata=i===2&&bitti&&!sn.ok, H=hata?hataAcikla(sn.kod,sn.ileti):null; return {label:H?H.ne:label,ep:H?((H.ayrinti?H.ayrinti+' · ':'')+'Kod: '+H.kod):ep,res:done||hata?res:'',done,active:s.prog===i&&!bitti,o:s.prog>=i?1:.45,bg:hata?'#FBE6E7':done?'var(--kb-vurgu, #9FE870)':'var(--kb-notr, #EDF0EA)'}; }); }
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
  agChosen(){ const a=this.state.ag||{}, g=this.agencies().find(x=>x.id===a.id); return g?{id:g.id,name:g.name,short:g.short,byline:g.byline||g.short,logo:g.logo||'',logoDark:g.logoDark||'',color:g.color||'var(--kb-notr, #EDF0EA)',archived:g.status==='Arşivlendi'}:null; }
  /* ayar: seçilen tercihler sağlayıcı şemasına çevrilir (yalnız şemada olan alanlar; sihirbazın yönetmediği alanlara dokunulmaz) */
  ayar(){ const s=this.state, pid=s.pid, A={}, sn=Math.min(this.aralikSn(),SIKLIK_UST[pid]||21600);
    const e=this.etkin();
    if(pid==='rss'){ A.adres=s.f.url.trim(); A.aralik_sn=sn; if(e.pubYaz){ A.yayinla=e.pub==='direct'; A.taslak=e.pub==='draft'; } }
    /* 64: İHA'dan bütün fotoğraf ve videolar alınır; çekme sıklığı kaynağın kendisinde */
    if(pid==='iha'){ if(s.f.url.trim()) A.adres=s.f.url.trim(); A.aralik_sn=sn; A.fotograf=true; A.video=true; }
    if(pid==='aa'){ A.aralik_sn=sn; if(e.prioYaz) A.oncelikler={'Tümü':'','Acil+':'1,2','Flaş':'1'}[e.prio]??''; if(e.pubYaz){ A.yayinla=e.pub==='direct'; A.taslak=e.pub==='draft'; } }
    /* 68: kalite her zaman kaynağa yazılır (tek yeri servis; seçilmezse kayıtlı değer ya da Orta) */
    A.gorsel_kalite=e.gk; A.video_kalite=e.vk;
    return A; }
  /* kaydet → sırları şifrele → işçide sına (sihirbaz kapanırsa sonuç yazılmaz) */
  async sinaVeKaydet(){ const s=this.state, pv=this.pv(), api=this.props.api, db=this.props.db||{}, ch=this.agChosen(); const tok=this.__tok=(this.__tok||0)+1, yaz=p=>{ if(this.__tok===tok&&!this.__kapandi) this.setState(p); };
    const vals0={kullanici:s.f.user,kullanici_kodu:s.f.user,kullanici_adi:s.f.user2,parola:s.f.pass};
    if(pv.sirlar.some(a=>String(vals0[a]||'').trim())&&!db.kasa){ yaz({prog:-1,sonuc:{ok:false,ileti:'Kasa anahtarı henüz bildirilmedi. Yönetim konteyneri yeni açıldıysa birkaç saniye sonra yeniden dene.'}}); return; }
    try{ yaz({prog:0,sonuc:null}); const sb=api.sb(), A=this.ayar();
      const hedef=s.srcId||pv.sistemId||null;
      const p={tur:'haber',tip:s.pid,etkin:true,ayar:{...(hedef?this.oncekiAyar(hedef):{}),...A},...(pv.sistemId?{id:pv.sistemId}:{ad:(ch?ch.name:'RSS')+' RSS',kaynak_slug:(this.agencies().find(g=>g.id===(s.ag||{}).id)||{}).slug||null}),...(s.srcId?{id:s.srcId}:{})};
      this.__ayar=p.ayar;
      /* yama 312 (P-03): ayar + sırlar + açma tek işlemde */
      const sirlar={}; for(const alan of pv.sirlar){ const v=String(vals0[alan]||'').trim(); if(v) sirlar[alan]=v; }
      const id=await kaydetTam(sb,db.kasa||null,p,sirlar); yaz({prog:1,srcId:id});
      yaz({prog:2}); const k=await sina(sb,id,()=>{}); const ok=!!(k&&k.sonuc&&k.sonuc.ok);
      yaz({prog:ok?3:2,sonuc:{ok,ileti:(k&&k.sonuc&&k.sonuc.ileti)||(ok?'Bağlantı çalışıyor':'Sınama başarısız'),kod:(k&&k.sonuc&&k.sonuc.kod)||null,ms:k&&k.sonuc&&k.sonuc.sure_ms}}); api.yenile();
    }catch(e){ yaz({sonuc:{ok:false,ileti:hataMetni(e)}}); } }
  save(){ const s=this.state, pv=this.pv(), a=s.ag||{}, ch=this.agChosen()||{name:'',short:'',logo:'',color:'var(--kb-notr, #EDF0EA)'}, api=this.props.api;
    /* GERÇEK: son tercihler kaynağa yazılır (yayın, sıklık, öncelik, fotoğraf) */
    kaydet(api.sb(),{id:s.srcId,ayar:{...(this.__ayar||this.oncekiAyar(s.srcId)),...this.ayar()}}).then(()=>{ const r=this.props.onDone?this.props.onDone({name:(s.pid==='aa'||s.pid==='iha')?pv.name:ch.name+' RSS',kind:s.pid==='rss'?'RSS':s.pid==='aa'?'AA API':'İHA RSS',provider:s.pid,sourceId:s.srcId,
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
    const s=this.state, P=this.P(), pv=P[s.pid], db=this.props.db||{};
    const labels=['Sağlayıcı','Ajans hesabı','Bağlantı','Test','Ayarlar'], cur=Math.min(s.step,5);
    const a=s.ag||{id:''}, list=this.agencies(), ch=(s.step===6&&s.saved&&s.saved.ch)||this.agChosen(), ae=s.agErr||{}, srcs=db.sources||[];
    const ini=g=>((g.short&&g.short.length<=3)?g.short:(g.name||'?').split(' ').map(w=>w[0]).slice(0,2).join('')).toLocaleUpperCase('tr');
    const sug=pv.agency?list.find(g=>this.key(g.name)===this.key(pv.agency.name)||this.key(g.short)===this.key(pv.agency.short)):null;
    const dup=a.id?srcs.filter(x=>x.agencyId===a.id&&(x.provider||'')===s.pid):[];
    const agName=ch?ch.name:'seçtiğin ajans', agBy=ch?(ch.byline||ch.short||ch.name):'seçtiğin ajans', srcName=(s.pid==='aa'||s.pid==='iha')?pv.name:agName;
    /* yama 316 (6f): kaynakta karşılığı olmayan seçenek gösterilmez (eskiden "bu kaynakta sabit" bildirimi veriyordu) */
    /* yama 316 (6f): kaynakta karşılığı olmayan seçenek gösterilmez; 64: sıklık her kaynakta (İHA dahil), kalite her kaynakta */
    const destek={prio:s.pid==='aa',pub:s.pid!=='iha'};
    const seg=(key,opts,label,secili)=>({label,opts:opts.map(([deger,etiket])=>{ const on=secili===deger; return {label:etiket,on,bg:on?'var(--kb-ana, #163300)':'transparent',fg:on?'#fff':'var(--kb-ana, #163300)',pick:()=>this.setState({[key]:deger})}; })});
    const E=this.etkin();
    const card=(val,label,desc)=>({label,desc,ring:E.pub===val?'var(--kb-ana, #163300)':'#E8EAE5',bg:E.pub===val?'var(--kb-acik, #F6FBF1)':'#fff',/* GERÇEK (yama 312): taslak → saglayicilar.ayar.taslak; yeni haber taslak gelir */ pick:()=>this.setState({pub:val})});
    const heads={1:{t:'Haberler nereden gelsin?',s:'',icon:'/assets/3d/satellite.webp'},
      ag:{noIcon:1,t:'Haberler kimin adıyla yayınlansın?',s:''},
      2:{noIcon:1,t:pv.name+' bağlantısı',s:'',icon:'/assets/3d/lock.webp'},
      3:{t:s.sonuc?(s.sonuc.ok?'Bağlantı hazır':hataAcikla(s.sonuc.kod,s.sonuc.ileti).ne):'Bağlantı test ediliyor',s:s.sonuc?(s.sonuc.ok?'':(()=>{ const H=hataAcikla(s.sonuc.kod,s.sonuc.ileti); return H.neden+' '+H.yapilacak; })()):'',icon:'/assets/3d/search.webp'},
      4:{noIcon:1,t:'Nasıl içe aktaralım?',s:'',icon:'/assets/3d/gear.webp'},
      5:{noIcon:1,t:srcName+' bağlandı',s:''}};
    const hk={1:1,2:'ag',3:2,4:3,5:4,6:5}[s.step];
    const nextLabel={1:'Devam',2:'Devam',3:'Kaydet ve sına',4:!s.sonuc?'Test ediliyor…':s.sonuc.ok?'Devam':'Yeniden dene',5:'Kaynağı kaydet',6:'Kaynaklara dön'}[s.step];
    return {
      head:{...heads[hk],hasIcon:!heads[hk].noIcon}, s1:s.step===1,sAg:s.step===2,s2:s.step===3,s3:s.step===4,s4:s.step===5,s5:s.step===6,
      stp:this.dots(labels,cur,s.step===6), fill:{h:s.step===6?'calc(100% - 90px)':'0',jc:s.step===6?'center':'flex-start'},
      bar:labels.map((label,i)=>({label,w:i+1<cur||s.step===6?'100%':i+1===cur?'50%':'0%',fw:i+1===cur?700:500,c:i+1<=cur?'var(--kb-ana, #163300)':'#6A6C6A'})),
      agNone:!list.length,
      agList:list.slice().sort((x,y)=>(y.id===s.newId)-(x.id===s.newId)).map(g=>{ const on=a.id===g.id; return {isNew:g.id===s.newId,name:g.name,byline:g.byline||g.short,initials:ini(g),tile:g.color||'var(--kb-notr, #EDF0EA)',hasLogo:!!g.logo,noLogo:!g.logo,logo:g.logo||'',suggested:!!(sug&&sug.id===g.id),archived:g.status==='Arşivlendi',on,ring:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-acik, #F6FBF1)':'#fff',dot:on?'var(--kb-ana, #163300)':'transparent',pick:()=>this.agSet({id:g.id})}; }),
      agPickErr:!!ae.pick, agPickErrTxt:ae.pick||'', agArchNote:!!(ch&&ch.archived),
      agWarn:dup.length>0, agWarnTxt:dup.length?'Bu hesaba bağlı başka bir “'+dup[0].name+'” kaynağı var; aynı haberler iki kez gelebilir.':'',
      newAgency:()=>this.setState({agw:true}),
      newAgencyHint:pv.agency&&!sug?pv.agency.name+' bilgileri hazır gelir; kontrol edip oluştur.':'Ad, kısa ad, web sitesi ve logo; bitince burada seçili gelir.',
      agwOpen:!!s.agw, agwPreset:pv.agency&&!sug?pv.agency:null,
      agwDone:rec=>this.setState(x=>({agw:false,agErr:{},newId:rec.id,ag:{...(x.ag||{}),pid:x.pid,id:rec.id}})),
      agwClose:()=>this.setState({agw:false}),
      db, api:this.props.api,
      done:{tile:ch?ch.color:'var(--kb-notr, #EDF0EA)',hasLogo:!!(ch&&ch.logo),noLogo:!(ch&&ch.logo),logo:(ch&&ch.logo)||'',ini:ch?ini(ch):'?'},
      canAgency:s.step===6&&!!(s.saved&&s.saved.agencyId),
      openAgency:()=>{ const id=s.saved&&s.saved.agencyId, api=this.props.api; if(id&&api) api.go('agencyDetail',id); },
      providers:Object.entries(P).map(([id,p])=>({...p,hasLogo:!!p.logo,noLogo:!p.logo,ring:s.pid===id?'var(--kb-ana, #163300)':'#E8EAE5',bg:s.pid===id?'var(--kb-acik, #F6FBF1)':'#fff',dot:s.pid===id?'var(--kb-ana, #163300)':'transparent',pick:()=>this.setState({pid:id,aralik:null,gk:null,vk:null,prio:null,pub:null})})),
      pv:{...pv,urlLabel:pv.base?'Uç nokta':'Adres'},hasGuide:!!pv.guide,guide:(pv.steps||[]).map((t,i)=>({n:i+1,t})),
      fixedUrl:!!pv.base,editUrl:!pv.base,needsAuth:!!pv.auth,isAA:s.pid==='aa',f:s.f,needsUser2:!!pv.user2Label,cikisIp:'sunucunun dış IP adresi (barındırma panelinde yazar)',
      err:{url:s.err.url?'#CB272F':'#C9CCC5',user:s.err.user?'#CB272F':'#C9CCC5',user2:s.err.user2?'#CB272F':'#C9CCC5',pass:s.err.pass?'#CB272F':'#C9CCC5'},
      onUrl:e=>this.set({url:e.target.value}),onUser:e=>this.set({user:e.target.value}),onUser2:e=>this.set({user2:e.target.value}),onPass:e=>this.set({pass:e.target.value}),
      pwType:s.pw?'text':'password',pwLabel:s.pw?'Gizle':'Göster',togglePw:()=>this.setState({pw:!s.pw}),
      /* yama 316: sağ sütunda kaynağın kurulum dokümanı (saglayicilar/dokuman/<kaynak>.md) */
      pid:s.pid, notlar:['Kimlik bilgileri tarayıcında kasanın açık anahtarıyla şifrelenir; panel sunucusu düz metni görmez, geri gösterilmez.','Bot kapalıyken de kaydedilir; sınama bot açılınca yapılır.','Her işlem Kayıtlar sayfasına yazılır.'],
      checks:this.checks(),
      /* 64: çekme sıklığı (dakika ve saat; kaynağın üst sınırına kadar). Bot turundan sık olamaz: o zaman bir satır söylenir */
      siklik:(()=>{ const ust=SIKLIK_UST[s.pid]||21600, sec=Math.min(E.aralik,ust);
        /* kaynak sayfasında elle girilmiş, basamaklarda olmayan sıklık da seçili görünür (sessizce değişmez) */
        const opts=SIKLIK.filter(([,sn])=>sn<=ust).concat(SIKLIK.some(([,sn])=>sn===sec)?[]:[[dkYazi(sec),sec]]).sort((x,y)=>x[1]-y[1]);
        return {kolon:opts.length%4===0?4:3,not:'',
          opts:opts.map(([label,sn])=>{ const on=sn===sec; return {label,on,bw:on?'2px':'1px',bd:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-acik, #F6FBF1)':'#fff',pick:()=>this.setState({aralik:sn})}; })}; })(),
      /* 64 · 68: kalite basamakları; kayıtlı değer ya da Orta seçili görünür ve kaydedilir */
      segs:[seg('gk',KALITE_BASAMAKLARI.slice().reverse().map(k=>[k.deger,k.etiket]),'Fotoğraf kalitesi',E.gk),
        seg('vk',KALITE_BASAMAKLARI.slice().reverse().map(k=>[k.deger,k.etiket]),'Video kalitesi',E.vk),
        ...(destek.prio?[seg('prio',[['Tümü','Tümü'],['Acil+','Acil+'],['Flaş','Flaş']],'Öncelik',E.prio)]:[])],
      hasPub:destek.pub,pubOpts:destek.pub?[card('draft','Taslak olarak','Editör düzenleyip yayınlar.'),card('review','Onaya gönder','Onay bekleyenler listesine düşer.'),card('direct','Doğrudan yayınla','Beklemeden sitede görünür.')]:[],
      canBack:s.step>1&&s.step<6&&!(s.step===4&&!s.sonuc), next:this.next, back:this.back, nextLabel, nextBg:s.step===4&&!s.sonuc?'var(--kb-notr-koyu, #E2E7DD)':'var(--kb-vurgu, #9FE870)',
      close:()=>this.props.onClose&&this.props.onClose(),
    };
  }
  render() { return <SourceWizardSablon v={kapsam(this)} />; }
}
