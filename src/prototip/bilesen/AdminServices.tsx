// @ts-nocheck
/* eslint-disable */
/* Kaynak: AdminServices.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli.
   GERÇEK: prototipteki örnek servis kataloğu (window.SERVICES) yerine gerçek sağlayıcılar
   (saglayicilar + lib/saglayici-sema + lib/saglayici-katalog) ve sitenin yerleşik servisleri
   (site_settings *_enabled) kullanılır. Anahtarlar tarayıcıda kasanın açık anahtarıyla
   şifrelenir; sınama işçide yapılır (admin_saglayici_sina). */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import AdminServicesSablon from "../sablon/AdminServices";
import { hataMetni, onceMetni } from "../veri/canli";
import { SEMA, ayarDenetle } from "@/lib/saglayici-sema";
import { hataAcikla } from "@/lib/saglayici/hata-katalogu";
import { YERLESIK, SAGLAYICILI, katalogKartlari, ayarAlanlari, saglayiciDurumu, eksikSirlar, saglayiciIstatistik, sonHata, DURUM_ROZETI } from "../veri/alan/servis";
import { kaydet, kaydetTam, sirYaz, sina, sirSil, saglayiciSil, sirala } from "@/components/admin/saglayici/islemler";
import { sirAlanAdi } from "@/lib/kasa";
import { KATALOG } from "@/lib/saglayici-katalog";
import { servisHedefi } from "@/lib/servis-tanim";
/* 31: sırlar sağlayıcının adresine bağlı şifrelenir (AAD). Adres/hesap değişince kayıtlı sırlar artık çözülemez:
   yeniden girilmeden kaydedilmez (yoksa "bilgiler doğru ama bağlanmıyor" olur). */
const adresDegisti=(tip,eski,yeni)=>!!eski&&sirAlanAdi(tip,eski||{})!==sirAlanAdi(tip,yeni||{});

const DURUM_TON={'Bağlı':['#E2F6D5','#163300'],'Duraklatıldı':['#FFF1D1','#6B4500'],'Hata':['#FBE6E7','#A8200D'],'Bağlanmadı':['#EDF0EA','#454745'],'Açık':['#E2F6D5','#163300'],'Kapalı':['#FFF1D1','#6B4500'],
  /* yama 316: durum makinesinin öbür durumları */
  'Taslak':['#EDF0EA','#454745'],'Sınanmadı':['#E6F0FF','#1A3D8F'],'Sınanıyor':['#E6F0FF','#1A3D8F'],'Bot yok':['#FFF1D1','#6B4500']};
/* hata kataloğu (Ek B): ne oldu · neden · ne yapmalı; kod ikincil */
const hataSatiri=(kod,ileti)=>{ const A=hataAcikla(kod,ileti); return {...A,metin:A.ne+' '+A.yapilacak,kisa:A.ne+(A.ayrinti?' ('+A.ayrinti.slice(0,120)+')':'')+' · '+A.kod}; };
const nf=n=>Number(n||0).toLocaleString('tr-TR');
const acik=h=>{ const x=String(h||'#EDF0EA').replace('#',''); if(x.length!==6) return '#EDF0EA'; const k=i=>Math.round(parseInt(x.slice(i,i+2),16)*.18+255*.82).toString(16).padStart(2,'0'); return '#'+k(0)+k(2)+k(4); };

export default class AdminServices extends DCLogic {
  dots(labels,cur,fin,txt){ const n=labels.length, c=Math.max(1,Math.min(cur||1,n)), i0=c-1, m=Math.min(n,4); this.flowTop(); const st=n>m?Math.min(Math.max(i0-1,0),n-m):0, pos=fin?m-1:i0-st, pc=fin||m<2?100:pos===0?5:Math.round(pos/(m-1)*100); return {total:n,now:fin?n:c,key:(fin?'f':'s'+c)+(txt?':'+txt:''),text:txt||(fin?'Tamamlandı':'Adım '+c+' / '+n+': '+labels[c-1]),w:Math.max(1,m-1)*132+'px',pw:pc+'%',rl:pc>=100?'100%':'calc('+pc+'% + 6px)',sw:(m>1?(n-1)/(m-1)*100:100)+'%',tx:'translateX(-'+(n>1?st/(n-1)*100:0)+'%)',dots:labels.map((l,i)=>{ const on=!fin&&i===i0, inw=i>=st&&i<st+m; return {label:l,i,on:on?'1':'0',op:inw?1:0,pe:inw?'auto':'none',lc:on?'#0E0F0C':'#454745',lw:on?700:400,ac:on?'step':undefined,aria:'Adım '+(i+1)+': '+l}; })}; }
  flowTop(){ if(typeof window==='undefined'||typeof MutationObserver==='undefined'||window.__flowTop) return; window.__flowTop=1; try{ new MutationObserver(ms=>ms.forEach(m=>{ const el=m.target; if(el&&el.scrollTop) el.scrollTop=0; })).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-step']}); }catch(e){} }
  state = { wz:null, ridSeen:null, drag:null, over:null, dcfg:null, dkey:null, ist:{}, aiv:null, aiSel:null, r2:null };
  /* ⚠ geliştirmede React bileşeni bağlayıp söküp yeniden bağlar: sökme bayrağı bağlanınca sıfırlanır */
  componentDidMount(){ this.__kapandi=false; this.chk(); } componentDidUpdate(){ this.chk(); }
  componentWillUnmount(){ this.__kapandi=true; }
  chk(){ const {rid,view}=this.props;
    if(this.props.wizardOnly){ const k=this.props.wizardKey; if(k&&k!==this.state.ridSeen){ this.setState({ridSeen:k}); this.open(k,1,this.props.wizardMode||''); } return; }
    if(view==='serviceDetail'){
      /* 37: bilinmeyen anahtar (bildirimdeki sağlayıcı kimliği, eski bağlantı) doğru karta ya da yönetildiği sayfaya */
      if(rid&&!this.svc(rid)){ const L=this.props.db.saglayicilar, h=servisHedefi(rid,Array.isArray(L)?L:[]);
        /* sağlayıcı listesi gelmeden çözülemeyen kimlik listeye atılmaz; liste gelince yeniden bakılır */
        if(h.page==='services'&&!Array.isArray(L)) return;
        if(h.page!=='serviceDetail'||h.id!==rid){ this.props.api.go(h.page,h.id); return; } }
      if(this.state.dkey!==rid){ this.setState({dkey:rid,dcfg:null}); this.istGetir(rid); } return; }
    if(rid&&rid!==this.state.ridSeen&&this.svc(rid)){ this.setState({ridSeen:rid}); this.open(rid,1); }
    if(!rid&&this.state.ridSeen) this.setState({ridSeen:null}); }
  sb(){ return this.props.api.sb(); }
  /* ── katalog: anahtar → servis tanımı ─────────────────────────── */
  /* 30m: depolama (storage), skor ve eczane artık kasadaki sağlayıcılar (SAGLAYICILI); ortam değişkeni yok */
  svc(key){ const y=YERLESIK.find(x=>x.key===key); if(y) return {...y,tur:'yerlesik'}; const s=SAGLAYICILI.find(x=>x.key===key); if(s) return {...s,tur:'saglayici'}; return null; }
  satirlar(key){ const s=this.svc(key), L=this.props.db.saglayicilar||[]; if(!s||s.tur!=='saglayici') return [];
    return L.filter(x=>x.tur===s.hizmet&&(!s.tipler||s.tipler.includes(x.tip))).sort((a,b)=>(a.oncelik||0)-(b.oncelik||0)); }
  etkinler(key){ return this.satirlar(key).filter(x=>x.etkin); }
  kart(tip,ad){ return katalogKartlari('haber').concat(katalogKartlari('piyasa'),katalogKartlari('ai'),katalogKartlari('altyapi'),katalogKartlari('guvenlik'),katalogKartlari('icerik')).find(k=>k.tip===tip&&(!ad||k.ad===ad))||{ad:ad||tip,harf:String(tip).slice(0,2).toUpperCase(),renk:'#6B7080',kisa:''}; }
  istGetir(key){ const s=this.svc(key); if(!s||s.tur!=='saglayici') return; const P=this.etkinler(key)[0]||this.satirlar(key)[0]; if(!P) return;
    saglayiciIstatistik({sb:this.sb()},P.id,1).then(v=>{ if(!this.__kapandi) this.setState(x=>({ist:{...x.ist,[key]:v}})); },()=>{});
    if(key==='ai') this.aiGetir(); }
  aiGetir(){ const sb=this.sb();
    /* GERÇEK: maliyet/token admin_ai_istatistik, kuyruk admin_ai_isler, son sonuçlar admin_ai_son_sonuclar (YAMA 310) */
    Promise.all([sb.rpc('admin_ai_istatistik',{p_gun:30}).then(r=>r.data,()=>null),sb.rpc('admin_ai_isler',{p:{boyut:20}}).then(r=>r.data,()=>null),sb.rpc('admin_ai_son_sonuclar',{p_limit:6}).then(r=>r.data||[],()=>[])])
      .then(([ist,is,son])=>{ if(this.__kapandi) return; this.setState({aiv:{ist,is:(is&&is.isler)||[],son:(son||[]).map(x=>({...x,haber:{title:x.baslik}}))}}); }); }
  /* ── sihirbaz ─────────────────────────────────────────────────── */
  open(key,step,mode,pid){ const s=this.svc(key); if(!s) return;
    if(s.tur==='yerlesik'){ this.ayarYaz({[s.ayar]:true},s.ad+' açıldı'); return; }
    let satir=pid?(this.props.db.saglayicilar||[]).find(x=>x.id===pid):null;
    /* 35: yalnız belirli türler eklenebiliyorsa (Piyasalar: MarketCore) bağlan/ekle akışı eski türün satırını açmaz */
    if(satir&&s.ekle&&mode!=='edit'&&step!==4&&!s.ekle.includes(satir.tip)) satir=null;
    const kartlar=katalogKartlari(s.hizmet,s.ekle||s.tipler);
    /* tek seçenek: sağlayıcı seçme adımı atlanır */
    if(!satir&&(step||1)===1&&kartlar.length===1) step=2;
    const varolan=this.satirlar(key), mevcutTip=new Set(varolan.filter(x=>x.etkin||!(x.sistem)).map(x=>x.tip+'|'+x.ad));
    let kart=satir?(katalogKartlari(s.hizmet,s.tipler).find(k=>k.sistemId===satir.id)||katalogKartlari(s.hizmet,s.tipler).find(k=>k.tip===satir.tip)||this.kart(satir.tip,null)):null;
    if(!kart) kart=(mode==='add'?kartlar.find(k=>!varolan.some(v=>v.tip===k.tip&&v.etkin)):null)||kartlar[0];
    const ayar=satir?{...(satir.ayar||{})}:{...((kart.onayar&&kart.onayar.ayar)||{}),...(kart.onayar&&kart.onayar.adres?{adres:kart.onayar.adres}:{})};
    this.setState({wz:{mode:mode||'',key,step:step||1,kart:kart.anahtar,satirId:satir?satir.id:null,f:{},show:{},err:{},prog:-1,sonuc:null,ayar,editing:!!satir&&step===4}}); }
  wset(p){ this.setState(s=>({wz:{...s.wz,...p}})); }
  close=()=>{ this.__wzTok=(this.__wzTok||0)+1; this.setState({wz:null}); if(this.props.wizardOnly){ this.setState({ridSeen:null}); this.props.onWizardClose&&this.props.onWizardClose(); return; } if(this.props.rid&&this.props.view==='services') this.props.api.go('services'); };
  kartOf(w){ const s=this.svc(w.key); return katalogKartlari(s.hizmet,s.tipler).find(k=>k.anahtar===w.kart)||katalogKartlari(s.hizmet,s.tipler)[0]; }
  /* Sağlayıcıyı kaydet → sırları şifreleyip yaz → işçide sına */
  async sinaVeKaydet(){ const {api,db}=this.props, w=this.state.wz, s=this.svc(w.key), K=this.kartOf(w), S=SEMA[K.tip]||{sirlar:[],ayarlar:[]};
    const kasa=db.kasa; if(S.sirlar.some(a=>String(this.state.wz.f[a.ad]||'').trim())&&!kasa){ this.wset({prog:-1,sonuc:{ok:false,kod:'KASA_HAZIR_DEGIL',ileti:'Kasa anahtarı henüz bildirilmedi.'}}); return; }
    /* sihirbaz kapanırsa (ya da yeniden başlarsa) eski sınamanın sonucu yeni pencereye yazılmaz */
    const tok=this.__wzTok=(this.__wzTok||0)+1, canli=()=>this.__wzTok===tok&&!!this.state.wz&&!this.__kapandi, yaz=p2=>{ if(canli()) this.wset(p2); };
    try{ yaz({prog:0,sonuc:null});
      const varolan=w.satirId?(db.saglayicilar||[]).find(x=>x.id===w.satirId):null;
      const p={...(varolan?{id:varolan.id}:{}),tur:s.hizmet,tip:K.tip,ad:varolan?varolan.ad:K.ad,etkin:true,ayar:w.ayar,...(K.sistemId&&!varolan?{id:K.sistemId}:{})};
      /* yama 312 (P-03): ayar + sırlar + açma tek işlemde; arada hata olursa yarım kayıt kalmaz */
      const sirlar={}; for(const a of S.sirlar){ const v=String(w.f[a.ad]||'').trim(); if(v) sirlar[a.ad]=v; }
      const id=await kaydetTam(this.sb(),kasa,p,sirlar); yaz({prog:1,satirId:id});
      yaz({prog:2});
      const k=await sina(this.sb(),id,()=>{}); const ok=!!(k&&k.sonuc&&k.sonuc.ok);
      /* 38: yapay zekâ — sınama hesabın listesinden model önerir: model boşsa önerilen seçilip yeniden sınanır (bir kez) */
      const ay=k&&k.sonuc&&k.sonuc.ayrinti, oneri=ay&&Array.isArray(ay.oneri)?ay.oneri.filter(x=>typeof x==='string'&&x.length>0&&x.length<100).slice(0,6):[];
      if(!ok&&s.hizmet==='ai'&&!String(w.ayar.model_analiz||'').trim()&&oneri.length&&!w.oto&&canli()){
        this.setState(st=>({wz:{...st.wz,ayar:{...st.wz.ayar,model_analiz:oneri[0]},oto:oneri[0],satirId:id,f:{}}}),()=>this.sinaVeKaydet()); return; }
      /* 38: ilk bağlantıda yapay zekâ açılır (ai_settings.is_enabled); eskiden kapalı kalıyor, hiçbir haber analiz edilmiyordu */
      let acildi=false;
      if(ok&&s.hizmet==='ai'&&!w.mode&&!(db.servisAyar||{}).ai_acik){ await api.rpc('admin_update_ai',{p_patch:{is_enabled:true}}); acildi=true; }
      yaz({prog:ok?3:2,sonuc:{ok,ileti:((k&&k.sonuc&&k.sonuc.ileti)||(ok?'Bağlantı çalışıyor':'Sınama başarısız'))+(acildi?' · Yapay zekâ açıldı':''),kod:(k&&k.sonuc&&k.sonuc.kod)||null,ms:k&&k.sonuc&&k.sonuc.sure_ms,oneri:s.hizmet==='ai'&&!ok?oneri:[]}});
      api.yenile();
    }catch(e){ yaz({sonuc:{ok:false,ileti:hataMetni(e),kod:/kasa anahtarı/i.test(hataMetni(e))?'KASA_HAZIR_DEGIL':null}}); } }
  next=()=>{ const w=this.state.wz, api=this.props.api, K=this.kartOf(w), S=SEMA[K.tip]||{sirlar:[],ayarlar:[]}, A=ayarAlanlari(K.tip);
    if(w.step===1){ this.wset({step:2}); return; }
    if(w.step===2){ const e={}; let ilk=''; const ay={...w.ayar};
      A.baglanti.forEach(a=>{ const m=ayarDenetle(a,ay[a.ad]); if(m){ e['a:'+a.ad]=1; ilk=ilk||m; } });
      const varSatir=w.satirId?((this.props.db.saglayicilar||[]).find(x=>x.id===w.satirId)||null):null, degisti=!!varSatir&&adresDegisti(K.tip,varSatir.ayar,ay);
      const kayitli=varSatir?(varSatir.sirlar||[]).map(x=>x.alan):[];
      S.sirlar.forEach(a=>{ const v=String(w.f[a.ad]||''); if(!v.trim()&&((!a.istege&&!kayitli.includes(a.ad))||(degisti&&kayitli.includes(a.ad)))){ e['s:'+a.ad]=1; if(degisti&&kayitli.includes(a.ad)) ilk=ilk||'Adres ya da hesap değişti: kayıtlı anahtarlar eski adrese bağlı, yeniden gir.'; } if(v.trim()&&a.bicim&&!a.bicim.test(v.trim())) e['s:'+a.ad]=1; });
      if(Object.keys(e).length){ this.wset({err:e,ayar:ay}); api.toast('error','Eksik ya da hatalı bilgi',ilk||'İşaretli alanları düzelt.'); return; }
      this.setState(st=>({wz:{...st.wz,step:3,ayar:ay}}),()=>this.sinaVeKaydet()); return; }
    if(w.step===3){ if(w.prog<0||(w.prog<3&&!w.sonuc)) return; if(w.sonuc&&!w.sonuc.ok){ this.sinaVeKaydet(); return; }
      /* 31: piyasa sağlayıcısı eklenince (yedek de olsa) "Sitede ne görünsün?" adımı gelir */
      if(w.mode==='edit'||(w.mode==='add'&&this.svc(w.key).hizmet!=='piyasa')){ api.toast('success',w.mode==='add'?'Yedek sağlayıcı eklendi':'Bağlantı güncellendi',K.ad); this.close(); return; }
      this.wset({step:A.tercih.length||this.svc(w.key).hizmet==='piyasa'?4:5}); return; }
    if(w.step===4){ kaydet(this.sb(),{id:w.satirId,ayar:w.ayar}).then(()=>{ api.yenile(); if(w.editing){ api.toast('success','Ayarlar kaydedildi',K.ad); this.close(); } else this.wset({step:5}); },e=>api.toast('error','Kaydedilemedi',hataMetni(e))); return; }
    if(w.step===5){ api.toast('success',this.svc(w.key).ad+' bağlandı',K.ad); this.close(); return; } };
  /* ── ortak işlemler ───────────────────────────────────────────── */
  /* 36: yapay zekânın anahtarı ai_settings.is_enabled (işçinin baktığı); site ayarı değil */
  ayarYaz(p,ok){ const {api}=this.props; const yz='ai_acik' in p, rest={...p}; delete rest.ai_acik;
    const isler=[...(yz?[api.rpc('admin_update_ai',{p_patch:{is_enabled:!!p.ai_acik}})]:[]),...(Object.keys(rest).length?[api.rpc('admin_update_settings',{p_patch:rest})]:[])];
    return Promise.all(isler).then(()=>{ if(ok) api.toast('success',ok); api.yenile(); },e=>api.toast('error','Kaydedilemedi',hataMetni(e))); }
  saglayiciSina(id,ad){ const {api}=this.props; api.toast('info',ad+' sınanıyor','İşçi bağlantıyı deniyor…');
    sina(this.sb(),id,()=>{}).then(k=>{ const r=(k&&k.sonuc)||{}, ok=!!r.ok;
      if(ok) api.toast('success',ad+' çalışıyor',r.sure_ms?r.sure_ms+' ms':''); else { const H=hataSatiri(r.kod,r.ileti); api.toast('error',ad+': '+H.ne,H.yapilacak+' ('+H.kod+')'); }
      api.yenile(); },e=>api.toast('error','Sınanamadı',hataMetni(e))); }
  renderVals(){
    const {db,api}=this.props; if(!db||!api) return {groups:[],wz:{open:false}};
    const w=this.state.wz, SA=db.servisAyar||{}, OZ=db.saglayiciOzet||{};
    const srcGroup=(()=>{ const list=db.sources||[]; return {title:'Haber servisleri',hasAdd:true,addLabel:'Kaynak ekle',add:()=>api.go('sourceNew'),empty:!list.length,emptyTxt:'Henüz haber kaynağı yok. Ajans ya da RSS kaynağı ekleyerek başla.',
      items:list.map(x=>{ const ag=(db.agencies||[]).find(g=>g.id===x.agencyId), lg=(ag&&ag.logo)||x.logo||'', eks=x.active&&eksikSirlar({tip:x.provider,sirlar:x.sirlar}).length>0, st=eks?'Taslak':x.status, [sBg,sFg]=DURUM_TON[st]||['#FFF1D1','#6B4500'], o=OZ[x.id]||{};
        return {logo:lg,hasLogo:!!lg,noLogo:!lg,name:x.name,desc:(x.kind||'Kaynak')+' · İmza: '+(ag?(ag.byline||ag.short):'ajans hesabı yok')+(x.cfg&&x.cfg.yayinla?' · doğrudan yayın':''),icon:'M4 5h13v14H4zM17 9h3v10h-3M7 9h7M7 13h7M7 17h4',tint:(ag&&ag.color)||'#EDF0EA',connected:true,notConnected:false,status:st||'—',sBg,sFg,op:x.active?1:.7,provider:eks?'Kimlik bilgisi girilmedi':nf(o.oge_24s||0)+' öğe · son 24 saat',meta:'Son başarılı çekim '+x.last,open:()=>api.go('sourceDetail',x.id)}; })}; })();
    const card=key=>{ const s=this.svc(key);
      if(s.tur==='yerlesik'){ const on=SA[s.ayar]!==false; const st=on?'Açık':'Kapalı', [sBg,sFg]=DURUM_TON[st];
        return {logo:'',hasLogo:false,noLogo:true,name:s.ad,desc:s.desc,icon:s.icon,tint:s.tint,connected:true,notConnected:false,status:st,sBg,sFg,op:on?1:.7,provider:s.kaynak,short:s.kaynak.slice(0,2),meta:s.kaynakDesc,options:[s.kaynak],optCount:1,
          open:()=>api.go('serviceDetail',key),track:on?'#163300':'#C9CCC5',x:on?'18px':'0px',toggle:()=>this.ayarYaz({[s.ayar]:!on},s.ad+(on?' kapatıldı':' açıldı')),
          connect:e=>{ e&&e.stopPropagation&&e.stopPropagation(); this.ayarYaz({[s.ayar]:true},s.ad+' açıldı'); },settings:()=>api.go('serviceDetail',key),reconnect:()=>api.go('serviceDetail',key),
          test:()=>{},disconnect:()=>this.ayarYaz({[s.ayar]:false},s.ad+' kapatıldı')}; }
      const L=this.satirlar(key), E=L.filter(x=>x.etkin), P=E[0]||L[0], du=E.length?saglayiciDurumu(E[0],db.isciNabiz?db.isciNabiz.canli:null):'Bağlanmadı', st=DURUM_ROZETI[du], [sBg,sFg]=DURUM_TON[st]||DURUM_TON['Bağlanmadı'], K=P?this.kart(P.tip,null):null, o=P?(OZ[P.id]||{}):{};
      const siteAcik=!s.ayar||SA[s.ayar]!==false, bagli=E.length>0&&du!=='Bağlanmadı'&&du!=='Taslak', on=bagli&&siteAcik;
      return {logo:'',hasLogo:false,noLogo:true,name:s.ad,desc:s.desc,icon:s.icon,tint:s.tint,connected:bagli,notConnected:!bagli,status:bagli&&!siteAcik?'Duraklatıldı':st,sBg:bagli&&!siteAcik?'#FFF1D1':sBg,sFg:bagli&&!siteAcik?'#6B4500':sFg,op:on?1:.75,
        provider:P&&bagli?(P.ad+(E.length>1?' +'+(E.length-1)+' yedek':'')):'',short:K?K.harf:'',meta:bagli?(nf(o.istek_24s||0)+' istek · son 24 saat · '+(P.son_basari_at?onceMetni(P.son_basari_at):'henüz yanıt yok')):(L.length&&eksikSirlar(L[0]).length?'Anahtar girilmedi':''),
        options:katalogKartlari(s.hizmet,s.ekle||s.tipler).map(k=>k.ad),optCount:katalogKartlari(s.hizmet,s.ekle||s.tipler).length,
        open:()=>{ if(bagli) api.go('serviceDetail',key); else this.open(key,1,'',P&&!P.etkin?P.id:(L.find(x=>x.sistem)||{}).id); },track:on?'#163300':'#C9CCC5',x:on?'18px':'0px',
        toggle:()=>{ if(s.ayar) return this.ayarYaz({[s.ayar]:!siteAcik},s.ad+(siteAcik?' sitede kapatıldı':' sitede açıldı')); if(P) kaydet(this.sb(),{id:P.id,etkin:!P.etkin}).then(()=>{ api.toast('info',s.ad+(P.etkin?' duraklatıldı':' yeniden etkin')); api.yenile(); },e=>api.toast('error','Kaydedilemedi',hataMetni(e))); },
        connect:e=>{ e&&e.stopPropagation&&e.stopPropagation(); this.open(key,1,'',(L.find(x=>x.sistem&&!x.etkin)||{}).id); },settings:()=>P&&this.open(key,4,'',P.id),reconnect:()=>P&&this.open(key,2,'edit',P.id),
        test:()=>P?this.saglayiciSina(P.id,P.ad):api.toast('info','Önce bağlan'),
        disconnect:()=>api.confirm(s.ad+' bağlantısı kesilsin mi?','Sağlayıcılar durdurulur ve kayıtlı anahtarları silinir.','Bağlantıyı kes',()=>this.kes(key))}; };
    const wo=!!this.props.wizardOnly;
    const out={db,api,addSource:()=>api.go('sourceNew'),isList:!wo&&this.props.view!=='serviceDetail',isDetail:!wo&&this.props.view==='serviceDetail',
      groups:[srcGroup,{title:'İçerik servisleri',items:['weather','prayer','markets','scores','pharmacy','quake','onthisday'].map(card)},{title:'Yapay zekâ',items:['ai'].map(card)},{title:'Altyapı',items:['storage','fcm','vapid','stalwart','ipapi'].map(card)}]};
    if(out.isDetail) out.d=this.detail();
    if(!w){ out.wz={open:false}; return out; }
    const s=this.svc(w.key), K=this.kartOf(w), S=SEMA[K.tip]||{sirlar:[],ayarlar:[],aciklama:''}, A=ayarAlanlari(K.tip), tekKart=katalogKartlari(s.hizmet,s.ekle||s.tipler).length===1,
      /* 36: tek sağlayıcılı serviste (Piyasalar: MarketCore) sağlayıcı seçme adımı yok — noktalar da üç */
      labels=tekKart?['Bağlantı','Test','Ayarlar']:['Sağlayıcı','Bağlantı','Test','Ayarlar'], cur=tekKart?Math.max(1,Math.min(w.step,4)-1):Math.min(w.step,4);
    const sn=w.sonuc, bitti=!!sn;
    const T={1:[s.ad+' sağlayıcısı',''],2:[K.ad+' bağlantısı',S.sirlar.length?'':'Bu sağlayıcı anahtar istemez.'],
      3:[bitti?(sn.ok?'Bağlantı hazır':hataSatiri(sn.kod,sn.ileti).ne):'Test ediliyor',bitti?(sn.ok?'':(()=>{ const H=hataSatiri(sn.kod,sn.ileti); return H.neden+' '+H.yapilacak; })()):''],
      /* 31: piyasa sağlayıcısında ayar adımı "Sitede ne görünsün?" (kurlar, pariteler, altın, kripto) */
      4:s.hizmet==='piyasa'?['Sitede ne görünsün?','']:[K.ad+' ayarları',''],5:[s.ad+' bağlandı','']}[w.step];
    /* 31: adımların 3B simgesi (alan çok olan adımlarda yok: bağlantı ve ayarlar) */
    const SVC_SIMGE={haber:'satellite',piyasa:'convert',ai:'puzzle',mail:'plane',altyapi:'briefcase',guvenlik:'lock',icerik:'globe'};
    const wzIcon=(w.step===1||(w.step===2&&tekKart))?'/assets/3d/'+(SVC_SIMGE[s.hizmet]||'gear')+'.webp':w.step===3?'/assets/3d/'+(bitti&&!sn.ok?'search':bitti?'target':'search')+'.webp':w.step===5?'/assets/3d/heart.webp':'';
    const satir=w.satirId?(db.saglayicilar||[]).find(x=>x.id===w.satirId):null, kayitliSir=new Map(((satir&&satir.sirlar)||[]).map(x=>[x.alan,x])), sirAdresDegisti=!!satir&&adresDegisti(K.tip,satir.ayar,w.ayar);
    const setA=(k,v)=>this.wset({ayar:{...w.ayar,[k]:v},err:{}});
    const opts=A.tercih.map(a=>{ const v=w.ayar[a.ad]!==undefined?w.ayar[a.ad]:a.ontanim; const base={label:a.etiket,isToggle:a.tur==='anahtar',isLabeled:a.tur!=='anahtar',isSeg:a.tur==='secim',isChips:false,isCities:false,span:'auto'};
      if(a.tur==='anahtar') return {...base,track:v?'#163300':'#C9CCC5',x:v?'20px':'0px',toggle:()=>setA(a.ad,!v)};
      return {...base,items:(a.secenekler||[]).map(o=>({label:o.etiket,bg:String(v)===o.deger?'#163300':'transparent',fg:String(v)===o.deger?'#fff':'#163300',pick:()=>setA(a.ad,o.deger)}))}; });
    const kartlar=katalogKartlari(s.hizmet,s.ekle||s.tipler), varolan=this.satirlar(w.key);
    out.wz={z:wo?80:50,open:true,svc:s.ad,title:T[0],sub:T[1],icon:wzIcon,s1:w.step===1,s2:w.step===2,s3:w.step===3,s4:w.step===4&&s.hizmet!=='piyasa',s5:w.step===5,
      piyasa:w.step===4&&s.hizmet==='piyasa',db,api,
      stp:this.dots(labels,cur,w.step===5),bar:labels.map((label,i)=>({label,w:i+1<cur||w.step===5?'100%':i+1===cur?'50%':'0%',fw:i+1===cur?700:500,c:i+1<=cur?'#163300':'#6A6C6A'})),
      providers:kartlar.filter(k=>w.mode!=='add'||!varolan.some(v=>v.tip===k.tip&&v.ad===k.ad&&v.etkin)).map(k=>({name:k.ad,short:k.harf,desc:k.kisa||(SEMA[k.tip]||{}).aciklama||'',logo:k.logo||'',hasLogo:!!k.logo,noLogo:!k.logo,ring:w.kart===k.anahtar?'#163300':'#E8EAE5',bg:w.kart===k.anahtar?'#F6FBF1':'#fff',dot:w.kart===k.anahtar?'#163300':'transparent',tile:acik(k.renk),
        keyTxt:(SEMA[k.tip]||{sirlar:[]}).sirlar.some(x=>!x.istege)?'Anahtar gerekir':'Anahtarsız',kBg:(SEMA[k.tip]||{sirlar:[]}).sirlar.some(x=>!x.istege)?'#EDF0EA':'#E2F6D5',kFg:'#163300',
        /* seçilen karta karşılık gelen kayıt (yerleşik satır) varsa onunla devam edilir; yoksa yeni kayıt açılır */
        pick:()=>{ const v=varolan.find(x=>k.sistemId?x.id===k.sistemId:(x.tip===k.tip&&x.ad===k.ad)); this.wset({kart:k.anahtar,satirId:v?v.id:null,f:{},err:{},
          ayar:v?{...(v.ayar||{})}:{...((k.onayar&&k.onayar.ayar)||{}),...(k.onayar&&k.onayar.adres?{adres:k.onayar.adres}:{})}}); }})),
      noFields:!A.baglanti.length&&!S.sirlar.length,
      /* yama 316: sağ sütunda kartın kurulum dokümanı (saglayicilar/dokuman/<kart>.md) */
      kart:K.anahtar,
      fields:[...A.baglanti.map(a=>({label:a.etiket+(a.zorunlu?'':' (isteğe bağlı)'),ph:a.yerTutucu||(a.ontanim!=null?String(a.ontanim):'')||a.ipucu||'',value:w.ayar[a.ad]!=null?String(w.ayar[a.ad]):'',type:'text',secret:false,eye:'',bd:w.err['a:'+a.ad]?'#CB272F':'#C9CCC5',toggle:()=>{},
          onChange:e=>{ const v=e.target.value; setA(a.ad,a.tur==='sayi'?(v===''?'':Number(v)):v); }})),
        ...S.sirlar.map(a=>{ const shown=w.show[a.ad], k=kayitliSir.get(a.ad); return {label:a.etiket+(a.istege?' (isteğe bağlı)':''),ph:k?(sirAdresDegisti?'Adres değişti · yeniden gir':'Kayıtlı '+(k.ipucu||'••••')+' · değiştirmek için yaz'):(a.yerTutucu||''),value:w.f[a.ad]||'',type:shown?'text':'password',secret:true,eye:shown?'Gizle':'Göster',bd:w.err['s:'+a.ad]?'#CB272F':'#C9CCC5',
          toggle:()=>this.wset({show:{...w.show,[a.ad]:!shown}}),onChange:e=>this.wset({f:{...w.f,[a.ad]:e.target.value},err:{}})}; })],
      notes:['Anahtarlar tarayıcında şifrelenir; panel sunucusu düz metnini görmez, geri gösterilmez.'],
      checks:[['Ayarlar kaydedildi','admin_saglayici_kaydet','Tamam'],['Anahtarlar şifrelendi',S.sirlar.length?'kasa · tarayıcıda şifreleme':'anahtar yok','Tamam'],['İşçi bağlantıyı denedi','sağlayıcı sınaması',sn?(sn.ok?('Çalışıyor'+(sn.ms?' · '+sn.ms+' ms':'')):'Hata'):'']].map(([label,ep,res],i)=>{ const done=w.prog>i||(i===2&&bitti&&sn.ok), hata=i===2&&bitti&&!sn.ok;
        const H=hata?hataSatiri(sn.kod,sn.ileti):null;
        return {label:H?H.ne:label,ep:H?((H.ayrinti?H.ayrinti+' · ':'')+'Kod: '+H.kod):ep,res:done||hata?res:'',done,active:w.prog===i&&!bitti,o:w.prog>=i?1:.45,bg:hata?'#FBE6E7':done?'#9FE870':'#EDF0EA'}; }),
      opts,
      /* 38: sınama başarısızsa hesabın listesinden önerilen modeller — seçilen kaydedilip yeniden sınanır */
      modelOneri:w.step===3&&sn&&!sn.ok&&Array.isArray(sn.oneri)?sn.oneri.map(m=>({ad:m,sec:()=>this.setState(st=>({wz:{...st.wz,ayar:{...st.wz.ayar,model_analiz:m},oto:m,prog:-1,sonuc:null}}),()=>this.sinaVeKaydet())})):[],
      summary:[['Sağlayıcı',K.ad],...A.tercih.map(a=>{ const v=w.ayar[a.ad]!==undefined?w.ayar[a.ad]:a.ontanim; return [a.etiket,a.tur==='anahtar'?(v?'Açık':'Kapalı'):((a.secenekler||[]).find(o=>o.deger===String(v))||{}).etiket||String(v??'—')]; })].map(([k,v])=>({k,v})),
      canBack:w.step>1&&w.step<5&&!w.editing&&!(w.mode==='edit'&&w.step===2)&&!(tekKart&&w.step===2)&&!(w.step===3&&w.prog>=0&&!bitti),back:()=>this.wset({step:w.step===4?2:Math.max(1,w.step-1),prog:-1,sonuc:null}),next:this.next,close:this.close,
      nextLabel:{1:'Devam',2:'Kaydet ve sına',3:!bitti?'Test ediliyor…':sn.ok?(w.mode&&!(w.mode==='add'&&s.hizmet==='piyasa')?'Kaydet':'Devam'):'Yeniden dene',4:w.editing?'Kaydet':w.mode==='add'?'Bitir':'Servisi etkinleştir',5:wo?'Kuruluma dön':'Servislere dön'}[w.step],
      nextBg:w.step===3&&!bitti?'#E2E7DD':'#9FE870'};
    return out;
  }
  async kes(key){ const {api}=this.props; try{ for(const P of this.satirlar(key)){ for(const x of (P.sirlar||[])) await sirSil(this.sb(),P.id,x.alan); if(P.sistem) await kaydet(this.sb(),{id:P.id,etkin:false}); else await saglayiciSil(this.sb(),P.id); }
      api.toast('success','Bağlantı kesildi',this.svc(key).ad); api.go('services'); api.yenile(); }catch(e){ api.toast('error','Bağlantı kesilemedi',hataMetni(e)); } }
  aiVals(db,api){ const v=this.state.aiv||{}, ist=v.ist||{}, G=(ist.gunluk||[]); const top=G.reduce((t,x)=>({c:t.c+Number(x.cagri||0),h:t.h+Number(x.hata||0),m:t.m+Number(x.maliyet||0),i:t.i+Number(x.tokens_in||0),o:t.o+Number(x.tokens_out||0)}),{c:0,h:0,m:0,i:0,o:0});
    const USD=String.fromCharCode(36), M=n=>n>=1e6?(n/1e6).toFixed(1).replace('.',',')+' M':n>=1e3?(n/1e3).toFixed(1).replace('.',',')+' B':nf(n);
    const bekl=(v.is||[]).filter(x=>x.status==='pending'||x.status==='running'), hata=(v.is||[]).filter(x=>x.status==='failed'||x.status==='error');
    const aiKpis=[['Son 30 gün maliyet',USD+top.m.toFixed(2),nf(top.c)+' çağrı','0%','#163300',false],['İşlenen',nf(top.c-top.h),'Son 30 gün · '+nf(top.h)+' hata','0%','#163300',false],['Token',M(top.i+top.o),'Giriş '+M(top.i)+' · çıkış '+M(top.o),'0%','#163300',false],['Kuyrukta',nf(bekl.length),hata.length?nf(hata.length)+' iş hata verdi':'Hata yok','0%','#163300',false]].map(([k,vv,d,w,c,hasBar])=>({k,v:vv,d,w,c,hasBar}));
    const sonlar=v.son||[];
    return {aiKpis,reviewTitle:hata.length?hata.length+' yapay zekâ işi hata verdi':bekl.length?bekl.length+' haber analiz sırasında':'Kuyruk boş',reviewSub:hata.length?'Sağlayıcı yanıt vermediğinde iş en çok 3 kez denenir; sonra hata olarak kalır.':'Yayınlanan ve onaya düşen haberler sırayla analiz edilir (önem puanı, çocuğa uygunluk, özet, sosyal metin).',reviewGo:()=>api.go('pending'),qCount:bekl.length+' iş',qEmpty:!bekl.length,
      queue:bekl.slice(0,6).map(x=>({title:x.baslik||'(başlıksız)',meta:(x.status==='running'?'İşleniyor':'Sırada')+' · '+(x.kind||'analiz')+(x.attempts?' · '+x.attempts+'. deneme':''),running:x.status==='running',waiting:x.status!=='running',bg:x.status==='running'?'#E2F6D5':'#FFF1D1'})),
      runQueue:()=>{ this.aiGetir(); api.toast('info','Kuyruk işçi tarafından sürekli işlenir','Liste yenilendi.'); },
      done:sonlar.map(x=>{ const sc=Number(x.onem_puani||0), kid=x.cocuk_guvenli===true, kidYok=typeof x.cocuk_guvenli!=='boolean'; /* 32 (M-01): değerlendirilmemiş haber "uygun" sayılmaz */ const tg=[{l:kidYok?'Çocuk kararı bekliyor':kid?'Çocuklara uygun':'Çocuklara uygun değil',bg:kidYok?'#FFF1D1':kid?'#E2F6D5':'#FBE6E7',fg:kidYok?'#6B4500':kid?'#163300':'#A11F26'}]; if(x.instagram) tg.push({l:'Sosyal metin',bg:'#E6F0FF',fg:'#1A3D8F'}); if(x.ozet) tg.push({l:'Özet',bg:'#FFF1D1',fg:'#6B4500'});
        return {title:(x.haber&&x.haber.title)||'(başlıksız)',score:sc||'—',sBg:sc>=9?'#163300':sc>=7?'#9FE870':'#EDF0EA',sFg:sc>=9?'#9FE870':'#163300',time:x.generated_at?onceMetni(x.generated_at):'',tags:tg,insta:x.instagram?'“'+String(x.instagram).slice(0,90)+(String(x.instagram).length>90?'…':'')+'”':'',open:()=>this.setState({aiSel:x.article_id})}; }),
      ai:(()=>{ const id=this.state.aiSel; if(!id) return {open:false}; const x=sonlar.find(y=>y.article_id===id)||{}; const sc=Number(x.onem_puani||0), kid=x.cocuk_guvenli===true, kidYok=typeof x.cocuk_guvenli!=='boolean';
        const texts=[['INSTAGRAM',x.instagram],['ÖZET',x.ozet],['BAŞLIK ÖNERİSİ',x.baslik_onerisi]].filter(t=>t[1]);
        return {open:true,title:(x.haber&&x.haber.title)||'',score:sc||'—',sBg:sc>=9?'#163300':sc>=7?'#9FE870':'#EDF0EA',sFg:sc>=9?'#9FE870':'#163300',meta:'Model: '+(x.model||'—')+(x.generated_at?' · '+onceMetni(x.generated_at):''),
          why:x.onem_gerekce||'Gerekçe yazılmadı.',kidT:kidYok?'ÇOCUK KARARI BEKLİYOR':kid?'ÇOCUKLARA UYGUN':'ÇOCUKLARA UYGUN DEĞİL',kidC:kidYok?'#6B4500':kid?'#163300':'#A11F26',kidWhy:kidYok?((x.guvenlik_sebepleri||[]).join(', ')||'Karar verilmedi; haber çocuk modunda gizli. Haberi açıp kararı ver.'):kid?'Şiddet, cinsellik ya da rahatsız edici ifade bulunmadı.':((x.guvenlik_sebepleri||[]).join(', ')||'Hassas içerik bulundu.'),
          texts:texts.map(([k,vv])=>({k,v:vv,copy:()=>{ try{ navigator.clipboard.writeText(vv); }catch(e){} api.toast('success',k+' metni kopyalandı'); }})),close:()=>this.setState({aiSel:null}),stop:e=>e.stopPropagation(),goNews:()=>{ this.setState({aiSel:null}); api.go('newsDetail',id); },
          rerun:()=>api.toast('info','Yeniden analiz haberden istenir','Haber ayrıntısındaki “Yapay zekâ” bölümünden yeniden çalıştır.'),apply:()=>{ this.setState({aiSel:null}); api.go('newsDetail',id); }}; })()}; }
  detail(){ const {db,api,rid}=this.props, key=rid, s=this.svc(key);
    const bos={name:'Servis bulunamadı',desc:'',stats:[],provs:[],bars:[],logs:[],opts:[],timeoutOpts:[],retryOpts:[],isAI:false};
    if(!s) return bos;
    const SA=db.servisAyar||{};
    /* yama 316: eski "Yedeğe geçiş" satırları (bekleme, deneme, dönüş, uyarı) sabit bildirimdi; gerçekleri Ayarlar sekmesinde */
    const ortak={sekmeli:false,genelSekme:true};
    if(s.tur==='yerlesik'){ const on=SA[s.ayar]!==false;
      return {...ortak,logo:'',hasLogo:false,noLogo:true,name:s.ad,desc:s.desc,icon:s.icon,tint:s.tint,acik:on,activeLabel:on?'Açık':'Kapalı',track:on?'#163300':'#C9CCC5',x:on?'18px':'0px',toggle:()=>this.ayarYaz({[s.ayar]:!on},s.ad+(on?' kapatıldı':' açıldı')),
        saglayicili:false,test:()=>{},disconnect:()=>this.ayarYaz({[s.ayar]:false},s.ad+' kapatıldı'),
        /* 36: gerçek görüntülenme ve sitede görünüm (YerlesikServis); sabit bilgi kartları yok */
        stats:[],yerlesikKey:key,api,db,
        provs:[{name:s.kaynak,n:1,meta:s.kaynakDesc,role:'Birincil',rBg:'#E2F6D5',rFg:'#163300',nBg:'#163300',nFg:'#9FE870',bd:'#E8EAE5',bg:'#fff',op:1,canRm:false,duzenlenir:false,dragStart:()=>{},dragOver:e=>e.preventDefault(),dragEnd:()=>{},drop:e=>e.preventDefault(),edit:()=>{},rm:()=>{}}],
        addProv:()=>{},foSummary:'Bu servisin yedek kaynağı yok; site kaynağa ulaşamazsa alan geçici olarak gizlenir.',isAI:false,bars:[],logs:[],refresh:()=>api.yenile(),opts:[]}; }
    const L=this.satirlar(key), E=L.filter(x=>x.etkin), P=E[0]||L[0], OZ=db.saglayiciOzet||{}, o=P?(OZ[P.id]||{}):{}, ist=this.state.ist[key]||null, st=this.state;
    const on=E.length>0&&(!s.ayar||SA[s.ayar]!==false);
    const istek=Number(o.istek_24s||0), ok=Number(o.basarili_24s||0);
    const saat=((ist&&ist.saatlik)||[]).slice(-24), mx=Math.max(1,...saat.map(x=>Number(x.istek||0)));
    const bars=saat.map(x=>({h:Math.max(2,Math.round(Number(x.istek||0)/mx*100))+'%',c:Number(x.hata||0)>0?'#FFC091':'#9FE870',t:String(x.saat||'').slice(11,16)+' · '+nf(x.istek)+' istek'+(x.hata?' · '+x.hata+' hata':'')}));
    const SH=P?sonHata(P):null, HS=SH?hataSatiri(SH.kod,SH.ileti):null;
    const logs=[...(HS?[{code:'HATA',bg:'#FBE6E7',fg:'#A11F26',ep:HS.ne+' '+HS.yapilacak,prov:P.ad+' · '+HS.kod+(HS.ayrinti?' · '+HS.ayrinti.slice(0,80):''),note:(P.ardisik_hata||0)+' ardışık hata',ms:'—',time:SH.an?onceMetni(SH.an):'—'}]:[]),
      ...saat.slice().reverse().filter(x=>Number(x.istek||0)>0).slice(0,8).map(x=>({code:Number(x.hata||0)?String(x.hata)+' hata':'200',bg:Number(x.hata||0)?'#FBE6E7':'#E2F6D5',fg:Number(x.hata||0)?'#A11F26':'#163300',ep:nf(x.istek)+' istek · '+nf(x.oge||0)+' öğe',prov:P?P.ad:'',note:'Saatlik özet',ms:x.ort_ms!=null?nf(Math.round(x.ort_ms))+' ms':'—',time:String(x.saat||'').slice(11,16)}))];
    const dcfg=st.dcfg||(P?{...(P.ayar||{})}:{}), A=P?ayarAlanlari(P.tip):{tercih:[]};
    const setCfg=(k,v)=>{ const n={...dcfg,[k]:v}; this.setState({dcfg:n}); api.saveBar({label:(P?P.ad:s.ad)+' ayarları değişti',toastTitle:'Ayarlar kaydedildi',onSave:()=>kaydet(this.sb(),{id:P.id,ayar:n}).then(()=>{ this.setState({dcfg:null}); api.yenile(); })}); };
    const opts=A.tercih.map(a=>{ const v=dcfg[a.ad]!==undefined?dcfg[a.ad]:a.ontanim; const base={label:a.etiket,isToggle:a.tur==='anahtar',isLabeled:a.tur!=='anahtar',isSeg:a.tur==='secim',isChips:false,isCities:false};
      if(a.tur==='anahtar') return {...base,track:v?'#163300':'#C9CCC5',x:v?'18px':'0px',toggle:()=>setCfg(a.ad,!v)};
      return {...base,items:(a.secenekler||[]).map(x=>({label:x.etiket,bg:String(v)===x.deger?'#163300':'transparent',fg:String(v)===x.deger?'#fff':'#163300',pick:()=>setCfg(a.ad,x.deger)}))}; });
    const sira=L.slice();
    /* yama 316: sekmeler (Genel prototipin gövdesi; öbürleri SaglayiciSekmeleri) — sayfa değişince Genel'e döner */
    const sekme=st.sekmeRid===key?(st.sekme||'genel'):'genel', sekmeli=sira.length>0;
    const sekmeler={sekmeli,genelSekme:!sekmeli||sekme==='genel',sekme,sekmeSec:k=>this.setState({sekme:k,sekmeRid:key}),idler:sira.map(x=>x.id),
      duzenle:id=>this.open(key,2,'edit',id),db,api};
    /* 35: başlıkta birincil sağlayıcının marka logosu (katalogdan; Servisler listesindeki kartla aynı) */
    const pLogo=P?((KATALOG.find(k=>k.sistemId===P.id)||KATALOG.find(k=>k.tip===P.tip&&k.logo)||{}).logo||''):'';
    return {...ortak,...sekmeler,isPiyasa:s.hizmet==='piyasa',db,api,saglayicili:true,logo:pLogo,hasLogo:!!pLogo,noLogo:!pLogo,name:s.ad,
      duzenlenir:!!P,edit:()=>{ if(P) this.open(key,2,'edit',P.id); },
      /* 35: tek türlü servis (Piyasalar: MarketCore) — yedek sağlayıcı yok; sağlayıcı listesi yalnız eski tür bağlıysa (kaldırılabilsin) */
      saglayiciListesi:!(s.ekle&&s.ekle.length===1)||sira.some(x=>!s.ekle.includes(x.tip)),
      gecisVar:!!(s.ekle&&s.ekle.length===1)&&!sira.some(x=>s.ekle.includes(x.tip)),
      gecisEtiket:s.ekle&&s.ekle.length===1?((katalogKartlari(s.hizmet,s.ekle)[0]||{}).ad||'Sağlayıcı')+"'u bağla":'',
      gecis:()=>this.open(key,1,'add'),yedekEklenir:!(s.ekle&&s.ekle.length===1),yedekGecis:!(s.ekle&&s.ekle.length===1),desc:s.desc,icon:s.icon,tint:s.tint,acik:on,activeLabel:key==='ai'?(on?'Açık':'Kapalı'):on?'Aktif':'Duraklatıldı',track:on?'#163300':'#C9CCC5',x:on?'18px':'0px',
      toggle:()=>{ if(s.ayar) return this.ayarYaz({[s.ayar]:!(SA[s.ayar]!==false)},s.ad+(SA[s.ayar]!==false?' sitede kapatıldı':' sitede açıldı')); if(P) kaydet(this.sb(),{id:P.id,etkin:!P.etkin}).then(()=>{ api.toast('info',s.ad+(P.etkin?' duraklatıldı':' etkin')); api.yenile(); },e=>api.toast('error','Kaydedilemedi',hataMetni(e))); },
      test:()=>P?this.saglayiciSina(P.id,P.ad):api.toast('info','Önce bağlan'),
      disconnect:()=>api.confirm(s.ad+' bağlantısı kesilsin mi?','Sağlayıcılar durdurulur ve kayıtlı anahtarları silinir.','Bağlantıyı kes',()=>this.kes(key)),
      stats:[['Son 24 saat istek',nf(istek),nf(o.oge_24s||0)+' öğe'],['Başarı oranı',istek?'%'+(ok/istek*100).toFixed(1).replace('.',','):'—',E.length>1?'Yedekle korunuyor':'Yedek yok'],['Ortalama yanıt',o.ort_ms_24s!=null?nf(Math.round(o.ort_ms_24s))+' ms':'—','Son 24 saat'],['Son başarılı',P&&P.son_basari_at?onceMetni(P.son_basari_at):'—',P&&P.ardisik_hata?P.ardisik_hata+' ardışık hata':'Otomatik']].map(([k,v,d2],i2)=>({k,v,d:d2==='Yedek yok'&&s.ekle&&s.ekle.length===1?'Tek sağlayıcı':d2,dc:(d2==='Yedek yok'&&!(s.ekle&&s.ekle.length===1))||/hata/.test(d2)?'#CB272F':'#454745',
        /* 35: simgeli kutular */
        ic:['M4 19V9M10 19V5M16 19v-7M22 19H2','M5 12.5l4.5 4.5L19 7','M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z','M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6'][i2],
        tint:['#E6F0FF','#E2F6D5','#FFF1D1','#EDF0EA'][i2]})),
      provs:sira.map((x,i)=>{ const drag=st.drag===i, over=st.over===i&&st.drag!==null&&st.drag!==i, oo=OZ[x.id]||{};
        return {name:x.ad+(x.etkin?'':' · kapalı'),n:i+1,meta:(i===0?'İsteklerin tamamı buradan':'Birincil yanıt vermezse')+(oo.ort_ms_24s!=null?' · '+nf(Math.round(oo.ort_ms_24s))+' ms':'')+(eksikSirlar(x).length?' · anahtar eksik':''),role:i===0?'Birincil':'Yedek '+i,rBg:i===0?'#E2F6D5':'#EDF0EA',rFg:'#163300',nBg:i===0?'#163300':'#EDF0EA',nFg:i===0?'#9FE870':'#163300',bd:over?'#163300':'#E8EAE5',bg:over?'#F6FBF1':'#fff',op:drag?.45:x.etkin?1:.6,canRm:sira.length>1,
          dragStart:e=>{ try{ e.dataTransfer.effectAllowed='move'; e.dataTransfer.setData('text/plain',String(i)); }catch(z){} this.setState({drag:i}); },
          dragOver:e=>{ e.preventDefault(); if(st.over!==i) this.setState({over:i}); },dragEnd:()=>this.setState({drag:null,over:null}),
          drop:e=>{ e.preventDefault(); const from=this.state.drag; this.setState({drag:null,over:null}); if(from===null||from===i) return; const a=sira.slice(); const [m]=a.splice(from,1); a.splice(i,0,m);
            sirala(this.sb(),s.hizmet,a.map(y=>y.id)).then(()=>{ api.toast('success','Öncelik güncellendi','Birincil: '+a[0].ad); api.yenile(); },z=>api.toast('error','Sıralanamadı',hataMetni(z))); },
          duzenlenir:true,edit:()=>this.open(key,2,'edit',x.id),
          rm:()=>api.confirm(x.ad+' kaldırılsın mı?',x.sistem?'Yerleşik sağlayıcı silinmez: durdurulur ve anahtarları silinir.':'Sağlayıcı ve anahtarları silinir; sıradaki devralır.','Kaldır',async()=>{ try{ for(const z of (x.sirlar||[])) await sirSil(this.sb(),x.id,z.alan); if(x.sistem) await kaydet(this.sb(),{id:x.id,etkin:false}); else await saglayiciSil(this.sb(),x.id); api.toast('success','Sağlayıcı kaldırıldı',x.ad); api.yenile(); }catch(z){ api.toast('error','Kaldırılamadı',hataMetni(z)); } })}; }),
      addProv:()=>{ const kalan=katalogKartlari(s.hizmet,s.ekle||s.tipler).filter(k=>!E.some(v=>v.tip===k.tip&&v.ad===k.ad)); if(!kalan.length){ api.toast('info','Tüm sağlayıcılar ekli'); return; } this.open(key,1,'add'); },
      foSummary:E.length>1?('Birincil yanıt vermezse işçi sıradaki '+E[1].ad+' sağlayıcısına geçer; birincil düzelince geri döner.'):'Yedek sağlayıcı eklersen birincil çalışmadığında otomatik ona geçilir.',
      isAI:key==='ai',...(key==='ai'?this.aiVals(db,api):{}),aiBagla:()=>this.open(key,1,''),
      bars,logs,refresh:()=>{ this.istGetir(key); api.yenile(); api.toast('info','Ölçümler yenilendi'); },opts};
  }
  render() { return <AdminServicesSablon v={kapsam(this)} />; }
}
