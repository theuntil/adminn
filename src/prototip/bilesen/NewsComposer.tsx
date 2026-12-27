// @ts-nocheck
/* eslint-disable */
/* Kaynak: NewsComposer.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import { konumEtiketi, yazmaListesi } from "@/lib/konum";
import NewsComposerSablon from "../sablon/NewsComposer";
import { hataMetni } from "../veri/canli";
import { taslakAc, medyaYukle, medyaSil, dosyaSorunu, haberAc, haberKaydet, yayinSonrasi, aiYetenek, aiCevir, kitleOnizle, siteDilleri } from "../veri/alan/haberYaz";
import { doluDiller } from "@/lib/haber-ceviri";
/* 45: sosyal medya gömüleri (tipli: lib/gomu.ts, components/admin/haber-ekle/SosyalGomuler) */
import { GOMU_METNI } from "@/lib/gomu";
/* 55: haber adresi (elle adres; başlıktan öneri; biçim denetimi) */
import { haberAdresiBicimSorunu, haberAdresiOner } from "@/lib/kunye";
/* 67: editörün önem puanı (Kontrol adımındaki satır) */
import { BANT_ADI, onemBandi } from "@/lib/haber-onem";

export default class NewsComposer extends DCLogic {
  dots(labels,cur,fin,txt){ const n=labels.length, c=Math.max(1,Math.min(cur||1,n)), i0=c-1, m=Math.min(n,4); this.flowTop(); const st=n>m?Math.min(Math.max(i0-1,0),n-m):0, pos=fin?m-1:i0-st, pc=fin||m<2?100:pos===0?5:Math.round(pos/(m-1)*100); return {total:n,now:fin?n:c,key:(fin?'f':'s'+c)+(txt?':'+txt:''),text:txt||(fin?'Tamamlandı':'Adım '+c+' / '+n+': '+labels[c-1]),w:Math.max(1,m-1)*132+'px',pw:pc+'%',rl:pc>=100?'100%':'calc('+pc+'% + 6px)',sw:(m>1?(n-1)/(m-1)*100:100)+'%',tx:'translateX(-'+(n>1?st/(n-1)*100:0)+'%)',dots:labels.map((l,i)=>{ const on=!fin&&i===i0, inw=i>=st&&i<st+m; return {label:l,i,on:on?'1':'0',op:inw?1:0,pe:inw?'auto':'none',lc:on?'#0E0F0C':'#454745',lw:on?700:400,ac:on?'step':undefined,aria:'Adım '+(i+1)+': '+l}; })}; }
  flowTop(){ if(typeof window==='undefined'||typeof MutationObserver==='undefined'||window.__flowTop) return; window.__flowTop=1; try{ new MutationObserver(ms=>ms.forEach(m=>{ const el=m.target; if(el&&el.scrollTop) el.scrollTop=0; })).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-step']}); }catch(e){} }
  state = { lb:null, drag:null, zone:false, cvOver:false, pa:null, trBusy:null, agw:false, locPickCountry:false, locOpen:false, locTab:'tr', locQ:'', f:null, step:1, max:1, err:{}, key:null, tr:null, created:null, base:null,
    /* GERÇEK */ sehirler:null, yet:null, yukluyor:0, kayit:false, kitleN:null, kitleK:'', dogrudan:false,
    /* 58: metin editörü form yeniden yüklenince (yeni haber, düzenleme açılışı, Vazgeç) yeniden kurulur */ metinSurum:0 };
  cdn(){ return ((typeof window!=='undefined'&&window.__KB_CONFIG)||{}).cdnBase||''; }
  /* şehir listesi (konum ve bildirim kitlesi için) — bir kez */
  sehirlerHazir=async()=>{ if(this.state.sehirler) return this.state.sehirler; if(!this.__sehirSoz) this.__sehirSoz=this.props.api.rpc('admin_sehir_liste').then(v=>{ const l=(v||[]).map(x=>({id:x.id,name:x.name,plate_code:x.plate_code,is_domestic:!!x.is_domestic})); this.setState({sehirler:l}); return l; }).catch(e=>{ this.__sehirSoz=null; throw e; }); return this.__sehirSoz; };
  /* taslak kimliği (yüklemeden önce gerekir) — tek istek */
  kimlikAl=async()=>{ const f=this.state.f; if(f&&f.id) return f.id; if(!this.__idSoz) this.__idSoz=taslakAc(this.props.api.sb()).then(id=>{ this.setState(s=>({f:s.f?{...s.f,id}:s.f})); return id; }).catch(e=>{ this.__idSoz=null; throw e; }); return this.__idSoz; };
  /* 68: onaysız yayın yetkisi olmayan yazarın yayındaki haberi — medya onay bekleyen sürüme (yayındaki haber değişmez) */
  yazarBekler(){ const f=this.state.f; return this.role()==='author'&&!!f&&f.dbStatus==='published'&&!this.state.dogrudan; }
  /* kaldırma: doğrudan düzenlemede anında silinir; bekleyen sürümde yayındaki medya "kaldırılacak" listesine girer
     (onaylanınca silinir), bekleyen dosya kayıtta düşer */
  medyaKaldir(id,bekleyen){ if(!id||String(id).startsWith('yukleniyor')) return; if(this.yazarBekler()){ if(!bekleyen) this.setState(s=>({f:s.f?{...s.f,kaldirilan:[...(s.f.kaldirilan||[]).filter(x=>x!==id),id]}:s.f})); return; } medyaSil(this.props.api.sb(),id); }
  yukle=async(kind,dosyalar,kapak)=>{ const api=this.props.api; const iyi=[];
    for(const d of dosyalar){ const sorun=dosyaSorunu(d); if(sorun) api.toast('error','Dosya eklenmedi',sorun); else iyi.push(d); }
    if(!iyi.length) return; let id; try{ id=await this.kimlikAl(); }catch(e){ return api.toast('error','Taslak açılamadı',hataMetni(e)); }
    for(const d of iyi){ const gec='yukleniyor-'+Math.random().toString(36).slice(2), yerel=(()=>{ try{ return URL.createObjectURL(d); }catch(_){ return ''; } })(), video=d.type.startsWith('video/');
      this.setState(s=>({yukluyor:s.yukluyor+1}));
      if(kapak){ const f0=this.state.f, eski=f0.coverId, eskiKapak=f0.cover, eskiVideo=f0.coverVideo||null, eskiCap=f0.caption||'', eskiBek=!!f0.coverBekleyen; this.set({cover:yerel,coverId:gec,coverVideo:null});
        try{ const m=await medyaYukle(api.sb(),this.cdn(),id,d,{bekleyen:this.yazarBekler()});
          /* 43: eski kapak VİDEOYSA SİLİNMEZ — haberin medyasına geçer (önceden yeni kapak yüklenince video siliniyordu) */
          if(eskiVideo&&eski&&!String(eski).startsWith('yukleniyor')){
            this.setState(x=>({f:{...x.f,media:[{id:eski,kind:'video',name:eskiVideo.name||'video',size:0,cap:eskiCap,src:'',url:eskiVideo.url||'',poster:eskiKapak||'',mesaj:eskiVideo.mesaj||'',...(eskiBek?{bekleyen:true}:{})},...x.f.media.filter(y=>y.id!==eski)]}}));
            this.set({coverId:m.id,cover:m.src||yerel,caption:'',coverBekleyen:!!m.bekleyen}); }
          else { this.set({coverId:m.id,cover:m.src||yerel,coverBekleyen:!!m.bekleyen}); this.medyaKaldir(eski,eskiBek); } }
        /* 43: yükleme olmadıysa eski kapak geri gelir (önceden kapak boşalıyor, kayıtta habersiz kalıyordu) */
        catch(e){ this.set({cover:eskiKapak||'',coverId:eski||'',coverVideo:eskiVideo,coverBekleyen:eskiBek}); api.toast('error','Kapak yüklenemedi',hataMetni(e)); } }
      else { this.setState(x=>({f:{...x.f,media:[...x.f.media,{id:gec,kind:video?'video':'image',name:d.name,size:d.size,cap:'',src:video?'':yerel,url:video?yerel:'',poster:'',yukleniyor:true}]}}));
        try{ const m=await medyaYukle(api.sb(),this.cdn(),id,d,{bekleyen:this.yazarBekler()}); this.setState(x=>({f:{...x.f,media:x.f.media.map(y=>y.id===gec?{...m,cap:y.cap,src:m.src||y.src,url:m.url||y.url}:y)}}),()=>this.set({})); }
        catch(e){ this.setState(x=>({f:{...x.f,media:x.f.media.filter(y=>y.id!==gec)}})); api.toast('error','Yüklenemedi',d.name+': '+hataMetni(e)); } }
      this.setState(s=>({yukluyor:s.yukluyor-1})); } };
  /* bildirim kitlesi tahmini (66: admin_bildirim_tahmini — gönderimle aynı sayım ve sıfırsa sebebi), değişince */
  kitleTahmin(){ const f=this.state.f; if(!f||!f.push||!this.bildirimVar()) return; const k=JSON.stringify([f.pushAud,f.pushCats,f.pushCities,f.pushPlats,f.topic,f.city]);
    if(k===this.state.kitleK) return; this.setState({kitleK:k}); clearTimeout(this.__kt);
    this.__kt=setTimeout(async()=>{ try{ const sehirler=await this.sehirlerHazir(); const t=await kitleOnizle(this.props.api.sb(),this.state.f,sehirler); if(this.state.kitleK===k) this.setState({kitleN:t.n,kitleSebep:t.sebep}); }catch(e){ this.setState({kitleN:null,kitleSebep:null}); } },500); };
  TUM_ADIMLAR=[['cat','Kategori'],['title','Başlık'],['body','Metin'],['cover','Kapak'],['media','Medya'],['pub','Yayın'],['lang','Diller'],['review','Kontrol']];
  /* 55: sitede başka dil yayında değilse Diller adımı hiç yok (dil listesi gelene dek görünür; boş gelince düşer) */
  get STEPS(){ const d=this.state&&this.state.diller; return Array.isArray(d)&&d.length===0?this.TUM_ADIMLAR.filter(x=>x[0]!=='lang'):this.TUM_ADIMLAR; }
  componentDidMount(){ this.sync(); this._key=e=>{ const i=this.state.lb; if(i==null) return; const n=this.state.f.media.length, inp=/INPUT|TEXTAREA/.test((e.target||{}).tagName||''); if(e.key==='Escape'){ e.preventDefault(); if(inp) e.target.blur(); else this.setState({lb:null}); } else if(!inp&&e.key==='ArrowRight'){ e.preventDefault(); this.setState({lb:(i+1)%n}); } else if(!inp&&e.key==='ArrowLeft'){ e.preventDefault(); this.setState({lb:(i-1+n)%n}); } }; window.addEventListener('keydown',this._key);
    const api=this.props.api; if(api&&api.sb&&api.sb()){ this.sehirlerHazir().catch(()=>{}); aiYetenek(api.sb()).then(yet=>this.setState({yet}));
      /* 45: çeviri dilleri sitenin yayındaki dilleri (Ayarlar › Dil); önceden hiç yüklenmiyordu */
      siteDilleri(api.sb()).then(diller=>this.setState({diller}));
      if(this.role()==='author'){ const b=api.ben(); api.rpc('yazar_dogrudan_yayin',{p_user_id:b.id}).then(v=>this.setState({dogrudan:!!v})).catch(()=>{}); } } }
  componentDidUpdate(){ this.sync(); this.kitleTahmin(); }
  /* yama 315: kayıt yolu izinden — haber.yaz TAM ise yönetici kaydı (admin_haber_kaydet), "kendi" ise yazar kaydı */
  role(){ const a=this.props.api; if(a&&a.izin) return a.izin('haber.yaz')?'super':'author'; const b=a&&a.ben&&a.ben(); return b?b.rol:'super'; }
  izinV(k,kendi){ const a=this.props.api; return a&&a.izin?!!a.izin(k,kendi):true; }
  /* yayına alma, zaman verme, son dakika: haber.yayinla (tam); yazar yolunda doğrudan yayın sunucunun kararı */
  yayinlar(){ return this.role()!=='author'&&this.izinV('haber.yayinla'); }
  bildirimVar(){ return this.yayinlar()&&this.izinV('bildirim.gonder'); }
  blank(){ const db=this.props.db, pre=String(this.props.preset||''), pa=pre.startsWith('agency:')?pre.slice(7):'', okA=!!pa&&this.role()!=='author'&&(db.agencies||[]).some(g=>g.id===pa&&g.status!=='Arşivlendi'); const hq=this.role()!=='author'&&!okA?(db.agencies||[]).find(g=>g.kind==='house'&&g.status!=='Arşivlendi'):null; return {id:null,type:'Standart',topic:'',title:'',spot:'',body:'',/* 58: gövde blokları (body: düz metni) */govde:[],tags:[],tagInput:'',cover:'',caption:'',media:[],by:okA||hq?'agency':'author',author:this.role()==='author'?((this.props.api.ben()||{}).id||''):(db.authors[0]||{}).id,agency:okA?pa:hq?hq.id:'',sourceId:'',breaking:false,showcase:false,scMode:'none',showcaseUntil:'',/* 74: kategori ve şehir vitrini (birincil kategori ve şehir) */vitrinKat:false,vitrinSehir:false,vitrinKatIlk:false,vitrinSehirIlk:false,/* 74: haberin konuları (seçmemek de olur) */konular:[],konularIlk:'[]',/* 32 (M-01): öntanım otomatik — yapay zekâ değerlendirene kadar çocuk modunda gizli */kids:'auto',kidsIlk:'auto',kidsReason:'',kidsReasonIlk:'',kidsAuto:'Yayından sonra yapay zekâ değerlendirir · o zamana kadar çocuk modunda gizli',loc:'tr',city:'',country:'',abroadCity:'',konumlar:[],konumDegisti:false,when:'now',date:'',allowComments:true,push:false,tr:{},trIlk:[],status:'Taslak',coverId:'',dbStatus:'draft',/* 45 */gomuler:[],gomulerIlk:[],gomuTaslak:'',/* 55: adres */slugIlk:'',slugElle:false,slugYeni:'',/* 67: editörün önem puanı (null: yapay zekânınki) */onem:null,onemIlk:null,onemYz:null}; }
  sync(){ const {mode,rid,db}=this.props; if(!db) return; const key=(mode||'new')+':'+(rid||'')+':'+(this.props.preset||''); if(key===this.state.key) return;
    let f=this.blank(); this.__idSoz=null;
    /* GERÇEK: düzenlemede haber sunucudan açılır (admin_haber_detay) */
    if(mode==='edit'&&rid){ this.setState({key,f:null,step:1,max:1,err:{},tr:null,created:null,base:null,adres:null,adresBlur:false}); this.duzenleAc(rid,key); return; }
    this.setState(s=>({key,f,step:1,max:1,err:{},tr:null,created:null,base:JSON.stringify(f),adres:null,adresBlur:false,metinSurum:(s.metinSurum||0)+1})); }
  duzenleAc=async(rid,key)=>{ const api=this.props.api; try{ const sehirler=await this.sehirlerHazir(); const g=await haberAc(api.sb(),this.cdn(),rid,sehirler,{yazar:this.role()==='author'}); if(this.state.key!==key) return;
      /* 74: haberin kategori ve şehir vitrinleri (vitrin yetkisiyle) */
      const hv=this.izinV('vitrin.yonet')?await api.rpc('admin_haber_vitrinleri',{p_haber:rid}).catch(()=>null):null; if(this.state.key!==key) return;
      const vk=!!(hv&&hv.kategori&&hv.kategori.acik), vs=!!(hv&&hv.sehir&&hv.sehir.acik);
      /* 74: haberin konuları */
      const hk=await api.rpc('admin_haber_konulari',{p_id:rid}).catch(()=>[]); if(this.state.key!==key) return;
      const kl=Array.isArray(hk)?hk.filter(x=>x&&typeof x.id==='string'):[];
      const f={...this.blank(),...g,type:'Standart',tagInput:'',__vitrin:g.showcase,vitrinKat:vk,vitrinSehir:vs,vitrinKatIlk:vk,vitrinSehirIlk:vs,konular:kl,konularIlk:JSON.stringify(kl.map(x=>x.id).sort())}; this.setState(s=>({f,base:JSON.stringify(f),metinSurum:(s.metinSurum||0)+1})); }
    catch(e){ api.toast('error','Haber açılamadı',hataMetni(e)); api.go('news'); } };
  set(p){ const {mode,api}=this.props; this.setState(s=>({f:{...s.f,...p},err:{}}),()=>{ if(mode==='edit'&&api&&api.saveBar){ const dirty=JSON.stringify(this.state.f)!==this.state.base; api.saveBar(dirty?{label:'Haberde kaydedilmemiş değişiklik var',toastTitle:'Haber güncellendi',onSave:()=>this.kaydetDuzenle(),onDiscard:()=>this.yenidenAc()}:null); } }); }
  /* 45: "Vazgeç" formu haberin sunucudaki hâline döndürür (önceden yalnız çubuk kalkıyor, değişiklikler formda kalıyor ve sonraki kayıtta gidiyordu) */
  /* form yüklenene dek ekranda kalır (sayfa boşalıp başa kaymaz); gelince sunucudaki hâl yazılır */
  yenidenAc=()=>{ const {rid,api}=this.props, key=this.state.key; if(!rid||!key) return; this.setState({err:{}}); this.duzenleAc(rid,key).then(()=>{ if(this.state.key===key&&api&&api.saveBar) api.saveBar(null); }); };
  words(){ return (this.state.f.body||'').trim().split(/\s+/).filter(Boolean).length; }
  validate(k){ const f=this.state.f, e={};
    /* 68: başlık ve metinde alt sınır yok; başlık boş olamaz (sunucu da ister) */
    if(k==='cat'&&!f.topic) e.cat=1; if(k==='title'&&!f.title.trim()) e.title=1;
    /* 55: elle adres biçimi ve sunucunun "dolu" yanıtı */
    if(k==='title'&&this.adresHatasi()) e.slug=1;
    if(k==='pub'){ if(this.yayinlar()&&f.when==='later'&&!f.date) e.date=1; if(f.push&&this.bildirimVar()&&((f.pushAud==='cat'&&!(f.pushCats||[f.topic]).filter(Boolean).length)||(f.pushAud==='city'&&!(f.pushCities||[f.city]).filter(Boolean).length))) e.pushAud=1; if(this.role()!=='author'&&(f.by==='agency'?!f.agency:!f.author)) e.owner=1; }
    this.setState({err:e}); if(Object.keys(e).length){ const a=this.props.api; a&&a.toast('error','Eksik bilgi','İşaretli alanları kontrol et.'); return false; } return true; }
  /* 55 · HABER ADRESİ: elle yazılınca biçim anında, boşta mı sunucuya (admin_slug_kontrol) yazmayı bırakınca sorulur */
  adresYaz(v){ return String(v||'').toLocaleLowerCase('tr').replace(/['’‘`´]/g,'').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ç/g,'c').replace(/â/g,'a').replace(/î/g,'i').replace(/û/g,'u').replace(/[\s_]+/g,'-').replace(/[^a-z0-9-]/g,'').replace(/-{2,}/g,'-').replace(/^-+/,'').slice(0,160); }
  adresHatasi(){ const f=this.state.f; if(!f||!f.slugElle) return null; const v=String(f.slugYeni||'').trim(); const b=haberAdresiBicimSorunu(v); if(b) return b; const a=this.state.adres; return a&&a.deger===v&&a.uygun===false?(a.sebep||'Bu adres kullanılamaz'):null; }
  adresDenetle=()=>{ const f=this.state.f, api=this.props.api, v=String((f&&f.slugYeni)||'').trim(); if(!f||!f.slugElle||haberAdresiBicimSorunu(v)||v===f.slugIlk){ this.setState({adres:null}); return; }
    const sb=api&&api.sb&&api.sb(); if(!sb) return;
    sb.rpc('admin_slug_kontrol',{p_slug:v,p_article_id:f.id||null}).then(({data,error})=>{ if(error||!data) return; const g=this.state.f; if(!g||String(g.slugYeni||'').trim()!==v) return;
      this.setState({adres:{deger:v,uygun:data.uygun===true,sebep:data.sebep||null,onerilen:data.onerilen||null}}); },()=>{}); };
  back(){ const f=this.state.f; return this.yayinlar()&&f.when==='later'&&!!f.date&&new Date(f.date)<new Date(); }
  fmtDate(v){ const d=new Date(v); return isNaN(d)?'':d.toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'}).replace(/\./g,'')+' '+d.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}); }
  audLabel(){ const f=this.state.f, db=this.props.db, a=f.pushAud||'all'; if(a==='cat'){ const n=(f.pushCats||[f.topic]).filter(Boolean).map(id=>(db.topics.find(t=>t.id===id)||{}).name).filter(Boolean); return n.length?'Kategori: '+n.join(', '):'Herkes'; } if(a==='city'){ const c=(f.pushCities||[f.city]).filter(Boolean); return c.length?'Şehir: '+c.join(', '):'Herkes'; } return 'Herkes'; }
  componentWillUnmount(){ clearTimeout(this._trT); clearTimeout(this._adT); window.removeEventListener('keydown',this._key); }
  status(){ const f=this.state.f; if(this.role()==='author') return this.state.dogrudan?'Yayında':'Onay bekliyor'; if(!this.yayinlar()) return 'Onay bekliyor'; if(this.back()) return 'Yayında'; return f.when==='later'?'Planlandı':'Yayında'; }
  /* GERÇEK: kayıt sunucuda (haberKaydet); yayın sonrası vitrin ve bildirim ayrı uçlarla */
  commit=async(tur)=>{ const {api}=this.props, f=this.state.f;
    if(this.state.yukluyor>0){ api.toast('error','Yükleme sürüyor','Dosyalar yüklenince tekrar dene.'); throw new Error('yukleme'); }
    /* 45: sosyal medya alanında eklenmemiş bağlantı varken kayıt durur (sessizce düşmesin) */
    if(String(f.gomuTaslak||'').trim()){ api.toast('error','Kaydedilmedi',GOMU_METNI.bekleyen);
      /* uyarı alanın altında da görünür (err.gomu; alana yazınca kalkar) */
      this.setState(this.props.mode!=='edit'?{err:{gomu:1},step:this.STEPS.findIndex(x=>x[0]==='media')+1,tr:null}:{err:{gomu:1}});
      requestAnimationFrame(()=>{ const el=document.getElementById('nc-gomu'); if(el){ el.scrollIntoView({behavior:'smooth',block:'center'}); const i=el.querySelector('input'); if(i) i.focus({preventScroll:true}); } });
      throw new Error('gomu'); }
    /* 55: elle adres geçersizse kayıt durur (sunucu da reddeder; burada alanın altında söylenir) */
    const adrH=this.adresHatasi();
    if(adrH){ api.toast('error','Haber adresi',adrH); this.setState(x=>this.props.mode!=='edit'?{err:{...x.err,slug:1},step:this.STEPS.findIndex(y=>y[0]==='title')+1,tr:null}:{err:{...x.err,slug:1}}); throw new Error('adres'); }
    this.setState({kayit:true});
    try{ const sehirler=await this.sehirlerHazir(), yon=this.role()!=='author';
      const r=await haberKaydet(api.sb(),f,{yonetici:yon,yayinlar:this.yayinlar(),tur,dogrudan:this.state.dogrudan});
      if(!f.id) this.setState(s=>({f:s.f?{...s.f,id:r.id}:s.f}));
      /* 45: kaydedilenler yeni "ilk" hâl — gömüler değişmediyse yine gönderilmez; temizlenen çeviri bir kez silinir */
      this.setState(s=>({f:s.f?{...s.f,gomulerIlk:f.gomuler||[],trIlk:doluDiller(f.tr),/* 67: kaydedilen önem puanı yeni "ilk" (değişmedikçe yeniden gönderilmez) */onemIlk:f.onem??null,
        /* 55: elle yazılan adres artık kayıtlı adres (yeniden kayıtta tekrar gönderilmez) */
        ...(f.slugElle&&String(f.slugYeni||'').trim()?{slugIlk:String(f.slugYeni).trim(),slugElle:false,slugYeni:''}:{})}:s.f,adres:null}));
      /* yama 317: konumlar (çoklu, birincil) haber kaydından sonra; yazarın yayındaki haberinde editör onayı gerekir */
      /* 74: haberin konuları — değiştiyse tek çağrıda (eklenen bağlanır, çıkarılan kopar) */
      { const ids=(f.konular||[]).map(x=>x&&x.id).filter(x=>typeof x==='string'), anahtar=JSON.stringify(ids.slice().sort());
        if(r&&r.id&&anahtar!==(f.konularIlk||'[]')){ try{ const kl=await api.rpc('admin_haber_konulari_yaz',{p:{haber:r.id,konular:ids}}); const yeni=Array.isArray(kl)?kl.filter(x=>x&&typeof x.id==='string'):[];
            this.setState(s=>({f:s.f?{...s.f,konular:yeni,konularIlk:JSON.stringify(yeni.map(x=>x.id).sort())}:s.f})); }
          catch(e){ api.toast('error','Konu bağlanamadı',hataMetni(e)); } } }
      if(f.konumDegisti&&r&&r.id){ try{ await api.rpc('admin_haber_konumlari_yaz',{p_haber:r.id,p_konumlar:yazmaListesi(f.konumlar||[])}); this.setState(s=>({f:s.f?{...s.f,konumDegisti:false}:s.f})); }
        catch(e){ api.toast('error','Konum kaydedilemedi',hataMetni(e)); } }
      if(yon&&this.yayinlar()&&tur!=='taslak'){ const g={...f,id:r.id,push:f.push&&this.bildirimVar(),showcase:f.showcase&&this.izinV('vitrin.yonet'),vitrinIzin:this.izinV('vitrin.yonet')};
        if(!g.showcase&&g.__vitrin&&this.izinV('vitrin.yonet')){ try{ await api.rpc('admin_sabit_ayarla',{p_id:r.id,p_sira:null,p_bitis:null}); }catch(e){ api.toast('error','Vitrinden çıkarılamadı',hataMetni(e)); } }
        (await yayinSonrasi(api.sb(),r.id,g,this.back(),sehirler)).forEach(u=>api.toast('error','Bir işlem tamamlanamadı',u));
        /* 74: kategori ve şehir vitrininin sunucudaki son hâli (dolu vitrin gibi reddedilen değişiklik geri döner) */
        if(g.vitrinIzin&&(g.vitrinKat||g.vitrinSehir||g.vitrinKatIlk||g.vitrinSehirIlk)){ const hv=await api.rpc('admin_haber_vitrinleri',{p_haber:r.id}).catch(()=>null);
          if(hv){ const vk=!!(hv.kategori&&hv.kategori.acik), vs=!!(hv.sehir&&hv.sehir.acik); this.setState(s=>({f:s.f?{...s.f,vitrinKat:vk,vitrinSehir:vs,vitrinKatIlk:vk,vitrinSehirIlk:vs}:s.f})); } } }
      api.yenile&&api.yenile(); return r; }
    catch(e){ if(e&&e.message!=='yukleme'&&e.message!=='gomu') api.toast('error','Kaydedilemedi',hataMetni(e)); throw e; }
    finally{ this.setState({kayit:false}); } };
  kaydetDuzenle=()=>{ const {api}=this.props, f=this.state.f; if(!f) return Promise.resolve();
    if(!f.title.trim()){ this.setState({err:{title:1}}); api.toast('error','Başlık boş','Haberin başlığını yaz.'); return Promise.reject(new Error('dogrulama')); }
    /* 45: yazarın yayındaki haberdeki kaydı bekleyen sürüme gider — başlıkta "onay bekliyor" görünür */
    const bek=this.role()==='author'&&f.dbStatus==='published'&&!this.state.dogrudan;
    return this.commit('guncelle').then(r=>{ this.setState(s=>{ const f2=bek?{...s.f,bekleyenSurum:true}:s.f; return {base:JSON.stringify(f2),f:{...f2,__vitrin:f2.showcase}}; }); api.saveBar(null);
      if(bek) api.toast('info','Değişiklik onaya gönderildi','Yayındaki haber, editör onaylayınca güncellenir.'); return r; }); };
  next=()=>{ const s=this.state, k=this.STEPS[s.step-1]?.[0];
    if(s.step>this.STEPS.length) return;
    if(k&&!this.validate(k)) return;
    if(k==='review'){ if(this.state.kayit) return; this.commit('yayin').then(r=>{ const st={yayinda:'Yayında',planli:'Planlandı',onayda:'Onay bekliyor'}[r.durum]||this.status(); this.setState({created:{id:r.id,st},step:this.STEPS.length+1}); this.props.api.toast('success',{Yayında:'Haber yayında','Onay bekliyor':'Onaya gönderildi',Planlandı:'Haber planlandı'}[st],s.f.title.slice(0,60)); },()=>{}); return; }
    this.setState({step:s.step+1,max:Math.max(s.max,s.step+1),tr:null}); };
  renderVals(){
    const {db,api,mode}=this.props; const s=this.state, f=s.f; if(!db||!f) return mode==='edit'?{ui:{flow:false,edit:true,pos:'relative',z:'auto',ov:'visible',max:'100%',gap:'20px',kol:'260px',duzen:'1',yanRol:'complementary',yanAd:'Yayın ayarları',pagePad:'0',bd:'#E8EAE5',pad:'24px',jc:'flex-start',ta:'left'},sh:{},editMeta:'Yükleniyor…',f:{title:'',tags:[],media:[]}}:{ui:{flow:true,gap:'28px',kol:'400px',pubKol:'100%',pubMax:'640px',kidIzgara:'display:grid;grid-template-columns:repeat(2,minmax(0,1fr))'}};
    const edit=mode==='edit', N=this.STEPS.length, k=this.STEPS[s.step-1]?.[0]||'done', role=this.role(), isSuper=role!=='author';
    /* yama 315: yayın kararları izinle — yayınlamayan (yazar ya da yalnız yazma izni olan) son dakika, zaman, vitrin ve bildirim seçmez */
    const yay=this.yayinlar(), bil=this.bildirimVar(), vit=yay&&this.izinV('vitrin.yonet');
    const show=x=>edit?x!=='review'&&x!=='done':k===x;
    const pill=(cur,val,label,fn,dis)=>({label,bg:cur===val?'var(--kb-ana, #163300)':'transparent',fg:cur===val?'#fff':'var(--kb-ana, #163300)',cur:dis?'not-allowed':'pointer',op:dis?.45:1,pick:dis?()=>{}:fn});
    const IC={bell:'M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',chat:'M4 5h16v11H8l-4 4z',push:'M7 3h10v18H7zM11 18h2',img:'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M15 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2',vid:'M4 6h11v12H4zM15 10l5-3v10l-5-3',aud:'M9 18V6l10-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0'};
    const st0=this.status();
    const tg=(key,label,desc,icon,danger)=>({label,desc,icon:IC[icon],ib:f[key]?(danger?'#FBE6E7':'var(--kb-yumusak, #E2F6D5)'):'var(--kb-notr, #EDF0EA)',ic:f[key]?(danger?'#CB272F':'var(--kb-ana, #163300)'):'#454745',track:f[key]?(danger?'#CB272F':'var(--kb-ana, #163300)'):'#C9CCC5',x:f[key]?'20px':'0px',fn:()=>this.set({[key]:!f[key]})});
    const topic=db.topics.find(t=>t.id===f.topic);
    /* 45: diller kodla (en, de, ar…): ad, yön ve bayrak dil tablosundan */
    const yazarBekler=role==='author'&&f.dbStatus==='published'&&!s.dogrudan;
    const langs=s.diller||[], LK=langs.map(d=>d.kod), dilVar=langs.length>0, dilAdi=k=>(langs.find(d=>d.kod===k)||{}).ad||String(k||'').toUpperCase();
    const heads={type:['Ne yazıyorsun?','Haber mi, köşe yazısı mı? Sayfa düzeni buna göre şekillenir.','/assets/3d/plane.webp'],cat:['Hangi kategoride?','Okurlar haberi bu kategoride bulacak.',''],title:['Başlık ve spot','Kısa, net ve merak uyandıran bir başlık.',''],body:['Haberi yaz','Ara başlık ve alıntılarla okunabilir tut.',''],cover:['Kapak görseli','Listelerde ve paylaşımlarda görünecek.',''],media:['Haber medyası','Görsel, video ve ses dosyalarını ekle. İstersen atla.',''],pub:['Yayın ayarları','Kim, nerede, nasıl yayınlanacak.',''],lang:['Diğer diller','Sitedeki dillere çeviri ekle. Bu adım isteğe bağlı.',''],review:['Son kontrol','Bir satıra tıklayıp o adıma dönebilirsin.',''],done:[s.created&&s.created.st==='Onay bekliyor'?'Onaya gönderildi':s.created&&s.created.st==='Planlandı'?'Haber planlandı':'Haber yayında','Harika iş. Okurların haberle buluştu.','/assets/3d/heart.webp']};
    const hd=heads[k]; const addM=m=>this.setState(x=>({f:{...x.f,media:[...x.f.media,m]}}));
    /* GERÇEK: dosyalar R2'ye yüklenir ve habere bağlanır (ses desteklenmiyor) */
    const fileTo=(kind,e)=>{ const fs=[...((e&&e.target&&e.target.files)||e||[])]; if(e&&e.target) e.target.value=''; this.yukle(kind,fs,false); };
    const dropFiles=fl=>{ const fs=[...(fl||[])]; let bad=0; ['image','video','audio'].forEach(kd=>{ const g=fs.filter(x=>(x.type||'').startsWith(kd+'/')); if(g.length) fileTo(kd,g); }); bad=fs.filter(x=>!/^(image|video|audio)\//.test(x.type||'')).length; if(bad) api.toast('error','Desteklenmeyen dosya',bad+' dosya eklenmedi. Yalnızca görsel ve video.'); };
    const mv=(a,b)=>{ const arr=f.media.slice(); if(b<0||b>=arr.length||a===b) return false; const [it]=arr.splice(a,1); arr.splice(b,0,it); this.set({media:arr}); return true; };
    const hasFiles=e=>{ const t=e.dataTransfer&&e.dataTransfer.types; return !!t&&[...t].includes('Files'); };
    const KL={image:'Görsel',video:'Video',audio:'Ses'}, KB={image:'var(--kb-notr, #EDF0EA)',video:'var(--kb-ana, #163300)',audio:'#FFD7EF'}, KI={image:IC.img,video:'M8 5.500v13l11-6.500z',audio:IC.aud};
    const mN=f.media.length, SP={1:[[6,2]],2:[[3,2],[3,2]],3:[[4,2],[2,1],[2,1]],4:[[3,1],[3,1],[3,1],[3,1]],5:[[3,1],[3,1],[2,1],[2,1],[2,1]],6:[[4,2],[2,1],[2,1],[2,1],[2,1],[2,1]],7:[[3,1],[3,1],[2,1],[2,1],[2,1],[3,1],[3,1]]}[Math.min(7,mN)]||[], lbI=s.lb!=null&&s.lb<mN?s.lb:null, lbM=lbI!=null?f.media[lbI]:null;
    const AGL=(db.agencies||[]).filter(g=>g.status!=='Arşivlendi'||g.id===f.agency).slice().sort((x,y)=>(y.kind==='house')-(x.kind==='house'));
    const HQ=(db.agencies||[]).find(g=>g.kind==='house');
    const owners=f.by!=='agency'?db.authors.map(a=>({name:a.name,l:a.name.split(' ').map(x=>x[0]).join('').slice(0,2),color:a.color,hasLogo:false,noLogo:true,hasTag:false,tag:'',ring:f.author===a.id?'var(--kb-ana, #163300)':'#E8EAE5',bg:f.author===a.id?'var(--kb-acik, #F6FBF1)':'#fff',pick:()=>this.set({author:a.id})}))
      :AGL.map(g=>({name:g.name,l:((g.short&&g.short.length<=3)?g.short:g.name.split(' ').map(w=>w[0]).slice(0,2).join('')).toLocaleUpperCase('tr'),color:g.color||'var(--kb-notr, #EDF0EA)',logo:g.logo||'',hasLogo:!!g.logo,noLogo:!g.logo,hasTag:g.kind==='house',tag:'Kurum',ring:f.agency===g.id?'var(--kb-ana, #163300)':'#E8EAE5',bg:f.agency===g.id?'var(--kb-acik, #F6FBF1)':'#fff',pick:()=>this.set({agency:g.id})}));
    const col=false, SI=key=>this.STEPS.findIndex(x=>x[0]===key)+1, back=this.back(), pastAuthor=!isSuper&&f.when==='later'&&!!f.date&&new Date(f.date)<new Date();
    /* GERÇEK: yapay zekâ yeteneği sunucudan (ai_anlik_yetenek); anahtar panele gelmez */
    const Y=s.yet||{}, aiS=Y.ai?{active:!Y.duraklatildi}:null, aiName='Yapay zekâ', aiDil=k=>!!Y.ai&&!Y.duraklatildi&&!!Y.ceviri&&(Y.diller||[]).includes(k);
    const trL=s.tr&&LK.includes(s.tr)?s.tr:(LK[0]||null), trD=trL?(f.tr[trL]||{}):{}, trDil=langs.find(d=>d.kod===trL)||null, trAd=trL?dilAdi(trL):'';
    const setTr=p=>this.set({tr:{...f.tr,[trL]:{...trD,...p}}});
    /* yama 317: konum etiketi birincil konumdan ("Finike, Antalya" +N) */
    const konumL=f.konumlar||[], konumB=konumL.find(x=>x.birincil)||konumL[0]||null;
    const locTxt=konumB?konumEtiketi(konumB)+(konumL.length>1?' +'+(konumL.length-1):''):'Konum seçilmedi';
    const go=i=>()=>{ if(i<=s.max) this.setState({step:i,tr:null}); };
    const selAg=(db.agencies||[]).find(g=>g.id===f.agency);
    const ownerName=f.by==='agency'?(selAg||{}).name:(db.authors.find(a=>a.id===f.author)||{}).name;
    const [stBg,stFg]={Yayında:['var(--kb-basari-zemin, #E2F6D5)','var(--kb-basari-yazi, #163300)'],'Onay bekliyor':['#FFF1D1','#6B4500'],Taslak:['var(--kb-notr, #EDF0EA)','#454745'],Planlandı:['#E6F0FF','#1A3D8F']}[f.status]||['var(--kb-notr, #EDF0EA)','#454745'];
    return {
      /* 55: haber adresi — başlıktan önerilir (yeni haber ve geçici adreste), elle değiştirilebilir; yayındaki haberin
         eski adresi yeni adrese yönlenir. Yazar yayındaki haberin adresini değiştiremez (sunucu da reddeder). */
      adr:(()=>{ const kat=((db.topics||[]).find(t=>t.id===f.topic)||{}).slug||'haber', site=String((typeof window!=='undefined'&&window.__KB_CONFIG&&window.__KB_CONFIG.siteUrl)||'').replace(/^https?:\/\//,'').replace(/\/+$/,'')||'site';
        const oto=!f.slugElle&&!f.slugIlk, deger=f.slugElle?String(f.slugYeni||''):(f.slugIlk||haberAdresiOner(f.title||'')), kilit=!yay&&f.dbStatus==='published';
        /* biçim hatası alandan çıkınca (ya da kayıtta) görünür — yazarken her harfte uyarı çıkmaz; "dolu" yanıtı hemen */
        const hata=this.adresHatasi(), sv=s.adres, sunucuH=!!(f.slugElle&&sv&&sv.uygun===false&&sv.deger===String(f.slugYeni||'').trim()), hataGor=!!hata&&(sunucuH||!!s.err.slug||!!s.adresBlur), uygun=!!(f.slugElle&&sv&&sv.uygun&&sv.deger===String(f.slugYeni||'').trim()), yonlenir=!!(f.slugIlk&&f.slugElle&&String(f.slugYeni||'').trim()!==f.slugIlk&&f.dbStatus==='published');
        const oneri=!haberAdresiBicimSorunu(String(f.slugYeni||'').trim())&&sv&&sv.uygun===false&&sv.onerilen?sv.onerilen:'';
        return {on:site+'/'+kat+'/',deger,yer:haberAdresiOner(f.title||'')||'haber-adresi',kilit,acik:!kilit,hata:hata||'',hasHata:hataGor,
          ipucu:kilit?'Yayındaki haberin adresini editör değiştirir':oto?'Başlıktan üretilir · istersen değiştir':yonlenir?'Eski adres yeni adrese yönlenir':uygun?'Adres uygun':'Küçük harf, rakam ve tire',
          hasSifirla:!!f.slugElle&&!kilit,sifirla:()=>{ this.set({slugElle:false,slugYeni:''}); this.setState(x=>({adres:null,adresBlur:false,err:{...x.err,slug:0}})); },
          hasOneri:!!oneri,oneri,oneriKullan:()=>{ this.set({slugElle:true,slugYeni:oneri}); this.setState({adres:null}); clearTimeout(this._adT); this._adT=setTimeout(this.adresDenetle,50); },
          bd:hataGor?'#CB272F':'#C9CCC5'}; })(),
      f, isSuper, zamanVar:yay, stBg, stFg, bekleyenNot:edit&&!!f.bekleyenSurum, editMeta:edit?((topic||{}).name||'Kategori yok')+' · '+(ownerName||'—'):'',
      /* 45: düzenleme iki sütunlu (temel.css › .nc-duzen): solda içerik, sağda kategori, kapak ve yayın; akış ekranı aynı */
      /* 55: kapak adımı tek sütun: önizleme ortada ve büyük (akışta 760 px), görsel altı yazısı altında */
      /* 60: Yayın adımı akışta tek sütundu (≤ 640 px). 67: yayınlayan (çok ayar) için masaüstünde genişliği kullanır — iki eşit sütun
         (en dar 340 px, en geniş 1040 px), bildirim ayrıntısı altta tam genişlik; dar ekranda tek sütun. Az ayarlı yazar adımı tek sütun ve
         ortada kalır (60: boş ve yamuk durmasın). Düzenlemede yan sütunda (260 px) tek sütun */
      ui:edit?{flow:false,edit:true,pos:'relative',z:(s.lb!=null||s.pa)?'60':'auto',ov:'visible',max:'100%',gap:'20px',kol:'260px',pubKol:'260px',pubMax:'100%',kidIzgara:'display:flex;flex-wrap:wrap',baslikMax:'100%',kapakMax:'100%',duzen:'1',yanRol:'complementary',yanAd:'Yayın ayarları',pagePad:'0',bd:'#E8EAE5',pad:'24px',jc:'flex-start',ta:'left'}:{flow:true,edit:false,pos:'fixed',z:'50',flowAttr:'1',ov:'auto',max:'1040px',gap:'28px',kol:'400px',pubKol:yay?'340px':'100%',pubMax:yay?'1040px':'640px',kidIzgara:'display:grid;grid-template-columns:repeat(2,minmax(0,1fr))',baslikMax:'640px',kapakMax:'760px',pagePad:'40px 32px 60px',bd:'transparent',pad:'0',jc:'center',ta:'center'},
      head:{t:hd[0],s:hd[1],icon:hd[2],hasIcon:!!hd[2]},
      /* 45: yazarın yayındaki haberinde değişiklik bekleyen sürüme gider; sunucu çeviriyi o yoldan almaz (yok sayar) —
         çalışmayacak alan gösterilmez, çeviriyi editör yazar */
      sh:{type:false,catGrid:!edit&&k==='cat',catSel:edit,title:show('title'),body:show('body'),cover:show('cover'),media:show('media'),pub:show('pub'),lang:show('lang')&&(!edit||(dilVar&&!yazarBekler)),review:show('review'),done:!edit&&k==='done'},
      katlar:db.topics,
      stp:(()=>{ const t=this.dots(this.STEPS.map(x=>x[1]),k==='done'?this.STEPS.length:s.step,k==='done'); t.dots=t.dots.map(dt=>({...dt,go:go(dt.i+1),cur:dt.i+1<=s.max?'pointer':'default'})); return t; })(),
      bar:this.STEPS.map(([,label],i)=>({label,go:go(i+1),cur:i+1<=s.max?'pointer':'default',w:i+1<s.step||k==='done'?'100%':i+1===s.step?'50%':'0%',fw:i+1===s.step?700:500,c:i+1<=s.step?'var(--kb-ana, #163300)':'#6A6C6A'})),
      /* 45: düzenlemede bölümler sütun sırasıyla; tıklanınca bölüme kayar, odak bölüm başlığına geçer (klavye ve ekran okuyucu) */
      jumps:[['title','Başlık'],['body','Metin'],['media','Medya'],['gomu','Sosyal medya'],...(dilVar&&!yazarBekler?[['lang','Diller']]:[]),['cat','Kategori'],['cover','Kapak'],['pub','Yayın']].map(([id,label])=>({label,go:()=>{ const el=document.getElementById('nc-'+id); if(!el) return; const y=el.getBoundingClientRect().top+window.scrollY-130, az=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches; window.scrollTo({top:y,behavior:az?'auto':'smooth'}); const h=el.querySelector('h2'); if(h) h.focus({preventScroll:true}); }})),
      types:[['Standart','Klasik haber sayfası: başlık, kapak, metin.','M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5M8 16h3'],['Köşe yazısı','Yazar fotoğrafı ve imzasıyla görüş yazısı.','M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4']].map(([label,desc,icon])=>({label,desc,icon,ib:f.type===label?'var(--kb-vurgu, #9FE870)':'var(--kb-notr, #EDF0EA)',ring:f.type===label?'var(--kb-ana, #163300)':'#E8EAE5',bg:f.type===label?'var(--kb-acik, #F6FBF1)':'#fff',pick:()=>this.set(label==='Köşe yazısı'?{type:label,by:'author',author:f.author||(db.authors[0]||{}).id||'',breaking:false}:{type:label})})),
      cats:db.topics.filter(t=>!t.parent||!db.topics.some(x=>x.id===t.parent)).flatMap(t=>[t,...db.topics.filter(x=>x.parent===t.id)]).map(t=>({name:t.parent&&db.topics.some(x=>x.id===t.parent)?db.topics.find(x=>x.id===t.parent).name+' › '+t.name:t.name,color:t.color,cover:t.cover||'',on:f.topic===t.id,ring:f.topic===t.id?'var(--kb-ana, #163300)':'transparent',pick:()=>this.set({topic:t.id,...(!f.id?{allowComments:t.comments!==false}:{})})})),
      err:{cat:!!s.err.cat,title:!!s.err.title,body:!!s.err.body,gomu:!!s.err.gomu},
      /* 45: sosyal medya kartı (tipli bileşen) ve düzenlemede kısa kategori seçici */
      gomu:{liste:f.gomuler||[],degis:l=>this.set({gomuler:l}),taslak:f.gomuTaslak||'',taslakDegis:m=>this.set({gomuTaslak:m})},
      catPick:id=>{ const t=db.topics.find(x=>x.id===id); if(!t) return; this.set({topic:t.id,...(!f.id?{allowComments:t.comments!==false}:{})}); },
      bd:{title:s.err.title?'#CB272F':'#C9CCC5',body:s.err.body?'#CB272F':'#C9CCC5',kids:s.err.kids?'#CB272F':'#C9CCC5',date:s.err.date?'#CB272F':'#C9CCC5'},
      titleCount:f.title.length,titleCountC:f.title.length>110?'#CB272F':'#6A6C6A',
      on:{duzeltme:e=>this.set({duzeltme:e.target.value.slice(0,600)}),title:e=>this.set({title:e.target.value}),
        /* 55: adres alanı */
        slug:e=>{ const v=this.adresYaz(e.target.value); this.set({slugElle:true,slugYeni:v}); this.setState(x=>({err:{...x.err,slug:0}})); clearTimeout(this._adT); this._adT=setTimeout(this.adresDenetle,350); },
        slugBlur:()=>{ const f=this.state.f; if(f&&f.slugElle){ const v=String(f.slugYeni||'').replace(/-+$/,''); if(v!==f.slugYeni) this.set({slugYeni:v}); this.setState({adresBlur:true}); clearTimeout(this._adT); this._adT=setTimeout(this.adresDenetle,50); } },spot:e=>this.set({spot:e.target.value}),body:e=>this.set({body:e.target.value}),caption:e=>this.set({caption:e.target.value}),
        tagInput:e=>this.set({tagInput:e.target.value}),tagKey:e=>{ if(e.key==='Enter'||e.key===','){ e.preventDefault(); const t=f.tagInput.trim().replace(/^#/,''); if(t&&!f.tags.includes(t)) this.set({tags:[...f.tags,t],tagInput:''}); } },
        coverFile:e=>{ const file=e.target.files&&e.target.files[0]; e.target.value=''; if(!file) return; if(!(file.type||'').startsWith('image/')) return api.toast('error','Görsel dosyası seç','Kapak için JPG, PNG ya da WebP kullan'); this.yukle('image',[file],true); },
        showcaseUntil:e=>this.set({showcaseUntil:e.target.value}),
        konumlar:l=>{ const b=l.find(x=>x.birincil)||l[0]||null, il=b?(b.tur==='il'?b:(b.atalar||[]).find(a=>a.tur==='il')):null, ulke=b?(b.tur==='ulke'?b:(b.atalar||[]).find(a=>a.tur==='ulke')):null;
          this.set({konumlar:l,konumDegisti:true,...(b?(b.ulke==='TR'?{loc:'tr',city:il?il.ad:'',country:''}:{loc:'abroad',country:ulke?ulke.ad:'',city:''}):{city:'',country:''})}); },kidsReason:e=>this.set({kidsReason:e.target.value}),city:e=>this.set({city:e.target.value}),country:e=>this.set({country:e.target.value}),abroadCity:e=>this.set({abroadCity:e.target.value}),date:e=>this.set({date:e.target.value}),pushTitle:e=>this.set({pushTitle:e.target.value})},
      tags:f.tags.map(t=>({t,rm:()=>this.set({tags:f.tags.filter(x=>x!==t)})})),
      /* 58: metin editörü — bloklar ve düz metin forma; görsel yüklemesi sürerken kayıt bekler; yazar yayındaki
         haberine (doğrudan yayın izni yoksa) görsel ekleyemez: dosya habere ancak editör onayıyla bağlanabilir */
      metin:{anahtar:String(s.key||'')+':'+(s.metinSurum||0),degis:(bloklar,duz)=>this.set({govde:bloklar,body:duz}),kimlikAl:this.kimlikAl,
        gorselKapali:role==='author'&&f.dbStatus==='published'&&!s.dogrudan?'Yayındaki habere görsel eklemek için editör onayı gerekir; görseli editörden iste.':'',
        yukleme:n=>this.setState(x=>({yukluyor:Math.max(0,(x.yukluyor||0)+n)}))},
      words:this.words(),readMin:Math.max(1,Math.round(this.words()/200)),
      /* 64: yalnız yüklenebilenler — görsel ve MP4 video (en çok 200 MB); hiç yüklenemeyen "Ses" düğmesi kalktı */
      mediaAdd:[['image','Görsel','JPG, PNG, WEBP · çoklu','image/*','var(--kb-yumusak, #E2F6D5)',IC.img],['video','Video','MP4 · en çok 200 MB','video/mp4','#A0E1E1',IC.vid]].map(([kind,label,hint,accept,bg,icon])=>({label,hint,accept,bg,icon,onFile:e=>fileTo(kind,e)})),
      /* 43: kapak video olabilir (botun yalnız videolu haberi): oynatılır, silmek onay ister, "Kapak görseli yükle" videoyu medyaya taşır */
      cv:{has:!!f.cover||!!f.coverVideo,empty:!f.cover&&!f.coverVideo,img:!f.coverVideo&&!!f.cover,
        vidOynar:!!(f.coverVideo&&f.coverVideo.url),vidUrl:f.coverVideo?f.coverVideo.url||'':'',vidYok:!!(f.coverVideo&&!f.coverVideo.url),vidMesaj:f.coverVideo?(f.coverVideo.mesaj||'Video dosyası yok.'):'',
        dugmeYer:f.coverVideo?'top:14px':'bottom:14px',degistir:f.coverVideo?'Kapak görseli yükle':'Değiştir',silAd:f.coverVideo?'Videoyu sil':'Kapağı kaldır',
        remove:()=>{ if(f.coverVideo) return api.confirm('Video silinsin mi?','','Videoyu sil',()=>{ this.medyaKaldir(f.coverId,f.coverBekleyen); this.set({cover:'',coverId:'',caption:'',coverVideo:null,coverBekleyen:false}); });
          this.medyaKaldir(f.coverId,f.coverBekleyen); this.set({cover:'',coverId:'',caption:'',coverBekleyen:false}); },bd:s.cvOver?'var(--kb-ana, #163300)':'#C9CCC5',bg:s.cvOver?'var(--kb-acik, #F2FAEC)':'var(--kb-notr-acik, #F6F7F4)',over:e=>{ e.preventDefault(); if(!s.cvOver) this.setState({cvOver:true}); },leave:()=>this.setState({cvOver:false}),drop:e=>{ e.preventDefault(); this.setState({cvOver:false}); const file=[...((e.dataTransfer||{}).files||[])].find(x=>(x.type||'').startsWith('image/')); if(!file) return api.toast('error','Görsel dosyası bırak','Kapak için JPG, PNG ya da WebP kullan'); this.yukle('image',[file],true); }},
      md:{has:mN>0,empty:!mN,info:mN+' medya'+(mN>1?' · ilk sıradaki haberde en üstte görünür':''),rowH:mN===1?'210px':mN===2?'170px':mN===4?'220px':'180px',zBd:s.zone?'var(--kb-ana, #163300)':'#C9CCC5',zBg:s.zone?'var(--kb-acik, #F2FAEC)':'var(--kb-notr-acik, #F6F7F4)',
        zoneOver:e=>{ if(!hasFiles(e)) return; e.preventDefault(); if(!s.zone) this.setState({zone:true}); },zoneLeave:()=>this.setState({zone:false}),zoneDrop:e=>{ if(!hasFiles(e)) return; e.preventDefault(); this.setState({zone:false}); dropFiles(e.dataTransfer.files); },
        tiles:f.media.slice(0,7).map((m,i)=>{ const img=m.kind==='image'?m.src:(m.poster||''), more=mN>7&&i===6, dg=s.drag===i; return {cs:SP[i][0],rs:SP[i][1],src:img||'',noImg:!img,hasImg:!!img,bg:KB[m.kind],fg:m.kind==='video'?'#fff':'var(--kb-ana, #163300)',icon:KI[m.kind],icFill:m.kind==='video'?'currentColor':'none',name:m.name,n:i+1,kind:KL[m.kind],hasKind:m.kind!=='image',cap:m.cap||'',hasCap:!!m.cap&&!more,more,moreTxt:'+'+(mN-7),aria:(i+1)+'. medya: '+m.name,o:dg?'.35':'1',tf:dg?'scale(.96)':'none',ol:dg?'3px dashed var(--kb-ana, #163300)':'0 solid transparent',
          dragStart:e=>{ try{ e.dataTransfer.effectAllowed='move'; e.dataTransfer.setData('text/plain',String(i)); }catch(_){ } this._dt=0; setTimeout(()=>this.setState({drag:i}),0); },
          dragOver:e=>{ if(this.state.drag==null) return; e.preventDefault(); e.stopPropagation(); const d=this.state.drag, now=Date.now(); if(d===i||now-(this._dt||0)<180) return; this._dt=now; if(mv(d,i)) this.setState({drag:i}); },
          drop:e=>{ if(this.state.drag==null) return; e.preventDefault(); e.stopPropagation(); this.setState({drag:null}); },dragEnd:()=>this.setState({drag:null}),
          open:()=>this.setState({lb:i}),rm:e=>{ e.stopPropagation(); this.medyaKaldir(m.id,m.bekleyen); this.set({media:f.media.filter((_,j)=>j!==i)}); }}; })},
      lb:lbM?{open:true,key:'m'+lbI+':'+lbM.name,counter:(lbI+1)+' / '+mN,name:lbM.name+' · '+KL[lbM.kind]+(lbM.size?' · '+(lbM.size/1048576).toFixed(1)+' MB':''),alt:lbM.cap||lbM.name,src:lbM.kind==='image'?lbM.src:(lbM.url||''),isImg:lbM.kind==='image'&&!!lbM.src,isVid:lbM.kind==='video'&&!!lbM.url,isAud:lbM.kind==='audio'&&!!lbM.url,noSrc:lbM.kind==='image'?!lbM.src:!lbM.url,
        /* 43: oynatılamayan videoda nedeni (atlanmış, işleniyor, başarısız) */
        poster:lbM.kind==='video'?(lbM.poster||''):'',yokMetni:lbM.kind==='video'&&lbM.mesaj?lbM.mesaj:'Önizleme yok',multi:mN>1,cap:lbM.cap||'',capN:(lbM.cap||'').length+'/160',
        onCap:e=>{ const v=e.target.value.slice(0,160); this.set({media:f.media.map((x,j)=>j===lbI?{...x,cap:v}:x)}); },
        close:()=>this.setState({lb:null}),prev:()=>this.setState({lb:(lbI-1+mN)%mN}),next:()=>this.setState({lb:(lbI+1)%mN}),
        left:()=>{ if(mv(lbI,lbI-1)) this.setState({lb:lbI-1}); },right:()=>{ if(mv(lbI,lbI+1)) this.setState({lb:lbI+1}); },leftO:lbI>0?'1':'.35',rightO:lbI<mN-1?'1':'.35',
        rm:()=>{ this.medyaKaldir(lbM.id,lbM.bekleyen); this.set({media:f.media.filter((_,j)=>j!==lbI)}); this.setState({lb:mN<=1?null:Math.min(lbI,mN-2)}); },
        ts:e=>{ this._tx=e.touches[0].clientX; this._ty=e.touches[0].clientY; },te:e=>{ if(this._tx==null||/INPUT|BUTTON|VIDEO|AUDIO/.test(e.target.tagName)) return; const t=e.changedTouches[0], dx=t.clientX-this._tx, dy=t.clientY-this._ty; this._tx=null; if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5&&mN>1) this.setState({lb:(lbI+(dx<0?1:-1)+mN)%mN}); },
        jc:mN>8?'flex-start':'center',thumbs:f.media.map((m,j)=>{ const img=m.kind==='image'?m.src:(m.poster||''); return {src:img||'',noImg:!img,hasImg:!!img,bg:img?'#1B1C19':m.kind==='video'?'var(--kb-vurgu, #9FE870)':KB[m.kind],icon:KI[m.kind],o:j===lbI?'1':'.5',ring:j===lbI?'var(--kb-vurgu, #9FE870)':'transparent',aria:(j+1)+'. medya',pick:()=>this.setState({lb:j})}; })}:{open:false,thumbs:[]},
      noMedia:!f.media.length,
      byOpts:[pill(f.by,'agency','Ajans',()=>this.set({by:'agency',agency:f.agency||(AGL[0]||{}).id||''}),col),pill(f.by,'author','Yazar',()=>this.set({by:'author',author:f.author||(db.authors[0]||{}).id||''}))],colNote:col,owners,
      byAgency:f.by==='agency', ownerErr:!!s.err.owner,
      agencyHint:'',_ah:HQ?'Kurum adına yayınlamak için “'+HQ.name+'” hesabını seç; haber yazar adı olmadan “'+(HQ.byline||HQ.short)+'” imzasıyla çıkar.':'Haber seçtiğin ajansın imzasıyla yayınlanır.',
      newAgency:()=>this.setState({agw:true}), agwOpen:!!s.agw,
      agwDone:rec=>{ this.setState({agw:false}); if(rec&&rec.id) this.set({by:'agency',agency:rec.id}); },
      agwClose:()=>this.setState({agw:false}),
      pubToggles:[...(col||!yay?[]:[tg('breaking','Son dakika','Kırmızı bantla öne çıkar, anlık bildirim gönder.','bell',true)]),...(vit?[tg('showcase','Ana sayfa vitrini','Ana sayfanın en üstünde gösterilsin.','star'),/* 74 */...(topic?[tg('vitrinKat',topic.name+' vitrini',topic.name+' sayfasının ve ana sayfadaki '+topic.name+' sırasının başında.','star')]:[]),...(f.city?[tg('vitrinSehir',f.city+' vitrini',f.city+' sayfasının ve ana sayfadaki '+f.city+' sırasının başında.','star')]:[])]:[]),...(bil?[{...tg('push','Bildirim gönder',back?'Geçmiş tarihli haberde bildirim gönderilmez.':st0==='Planlandı'?'Planlanan saatte yayınlanınca telefonlara bildirim gider.':'Haber yayınlanınca telefonlara bildirim gider.','push'),...(back?{fn:()=>api.toast('error','Geçmiş tarihli haberde bildirim gönderilmez')}:{})}]:[]),tg('allowComments','Yorumlar açık','Okurlar habere yorum yapabilir.','chat')],
      scOpts:[pill(f.scMode,'none','Süresiz',()=>this.set({scMode:'none'})),pill(f.scMode,'date','Bitiş tarihi seç',()=>this.set({scMode:'date'}))],scDated:f.scMode==='date',/* 74: süre seçimi açık her vitrin için (ana sayfa, kategori, şehir) */vitrinSure:!!(vit&&(f.showcase||(f.vitrinKat&&topic)||(f.vitrinSehir&&f.city))),
      /* 32 (M-01): üç seçenek — Otomatik (yapay zekâ), Uygun, Uygun değil; editör kararı Kayıtlar'a yazılır */
      /* 55: iki seçenek, açıklamasız (mini); seçili olana yeniden basınca seçim kalkar → yapay zekâ karar verir */
      kidOpts:[['yes','Uygun'],['no','Uygun değil']].map(([v,label])=>({label,on:f.kids===v,ic:v==='no'?'#CB272F':'var(--kb-ana, #163300)',ring:f.kids===v?(v==='no'?'#CB272F':'var(--kb-ana, #163300)'):'#E8EAE5',bg:f.kids===v?(v==='no'?'#FFF7F7':'var(--kb-acik, #F6FBF1)'):'#fff',fg:f.kids===v&&v==='no'?'#A11F26':'#0E0F0C',icon:v==='no'?'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8':'M5 12.5l4.5 4.5L19 7',pick:()=>this.set({kids:f.kids===v?'auto':v})})),kidNo:f.kids==='no',
      /* 60: yazarda da (okur isteği); yayındaki haberin onay bekleyen sürümünde yok — o kararı editör verir */
      kidOn:role!=='author'||!yazarBekler,
      /* 67: editörün önem puanı — yayınlama izni olana (admin_haber_kaydet › onem); seçilmezse yapay zekânın puanı */
      onemOn:yay,onem:{deger:f.onem??null,yz:f.onemYz??null,degis:n=>this.set({onem:n})},
      /* 74: konu seçici (konu_haber_yetki: personel ya da haberin yazarı) */konuOn:true,konuApi:api,konu:{secili:f.konular||[],degis:l=>this.set({konular:Array.isArray(l)?l:[]})},
      /* 32 (M-02): yayındaki haberde okura görünen düzeltme notu ve sürüm geçmişi (yayınlama izni olan) */
      duzOn:!!f.id&&f.dbStatus==='published'&&this.yayinlar(),duzHint:f.inceleme?('Kaynak bu haberi değiştirdi: '+(f.inceleme.neden||'güncelleme')+'. Gerekirse okura not yaz.'):'Boş bırakılırsa not görünmez. Not değişince tarihi yenilenir.',
      surumOn:!!f.id&&f.dbStatus==='published',
      /* yama 317: konum penceresi tipli KonumSecici (components/admin/konum): ara ya da gez, çoklu konum, biri birincil.
         Birincil konumun ili (ya da ülkesi) f.city/f.country'ye yazılır: bildirim kitlesinin öntanımı. city_id sunucuda konumdan türer (30r). */
      loc:{isOpen:s.locOpen,label:locTxt,c:konumB?'#0E0F0C':'#6A6C6A',open:()=>this.setState({locOpen:true}),close:()=>this.setState({locOpen:false})},
            whenOpts:[pill(f.when,'now','Hemen',()=>this.set({when:'now'})),pill(f.when,'later','Planla',()=>this.set({when:'later'}))],scheduled:f.when==='later',
      langs:langs.map(dl=>{ const l=dl.kod, d=f.tr[l], has=!!(d&&d.title), on=trL===l; const fg=dl.bayrak&&window.FLAG?window.FLAG(dl.bayrak):''; return {flag:fg,hasFlag:!!fg,noFlag:!fg,done:has,name:dl.ad,code:l.toUpperCase(),st:has?'Çeviri eklendi':'Çeviri yok',stC:has?'var(--kb-ana, #163300)':'#6A6C6A',codeBg:has?'var(--kb-vurgu, #9FE870)':'var(--kb-notr, #EDF0EA)',ring:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-acik, #F6FBF1)':'#fff',pick:()=>{ if(s.trBusy) return api.toast('info','Çeviri sürüyor','Bitmesini bekle ya da vazgeç'); this.setState({tr:l}); }}; }),
      trOpen:!!trL, trNone:!trL, dilYok:!dilVar,
      dilBos:dilVar?{t:'Bir dil seç',s:''}:{t:'Sitede başka dil yayında değil',s:'Çeviri, Ayarlar › Dil bölümünden yayına alınan dillere yazılır. Bu adımı atlayabilirsin.'},
tr:trL?(()=>{ const busy=s.trBusy===trL; return {name:trAd,title:trD.title||'',spot:trD.spot||'',body:trD.body||'',has:!!trD.title,dir:trDil&&trDil.yon==='rtl'?'rtl':'ltr',phT:'Başlık ('+trAd+')',
        onTitle:e=>setTr({title:e.target.value,ai:false}),onSpot:e=>setTr({spot:e.target.value}),onBody:e=>setTr({body:e.target.value}),
        busy, idle:!busy, canAuto:aiDil(trL)&&!busy, canClear:!!trD.title&&!busy, noAi:!aiDil(trL)&&!trD.title, noAiTxt:aiS?(aiS.active===false?'Yapay zekâ servisi duraklatılmış; çeviriyi elle yazabilirsin.':!Y.ceviri?'Otomatik doldurma kapalı. Servisler → Yapay zekâ ayarlarından haber çevirisini açabilirsin.':'Bu dil için otomatik çeviri tanımlı değil; çeviriyi elle yazabilirsin.'):'Otomatik doldurma için yapay zekâ servisi bağlı değil; çeviriyi elle yazabilirsin.', goAi:()=>api.go('services'),
        aiNote:!!trD.ai, aiNoteTxt:aiName+' çevirdi. Yayından önce bir kez oku; özel adları ve rakamları kontrol et.',
        busyTitle:aiName+' '+trAd+' diline çeviriyor…', busySub:'Başlık, spot ve '+this.words()+' kelimelik metin işleniyor. Birkaç saniye sürer.',
        // Gerçekte: POST /ai/translate {lang, title, spot, body} çağrılır; yanıt gelince alanlar dolar. Burada bekleme benzetilir.
        auto:()=>{ if(!f.title.trim()||this.words()<1) return api.toast('error','Önce başlık ve metni yaz','Çevrilecek içerik yok'); const go=async()=>{ /* GERÇEK: ai_anlik_baslat → bot → ai_anlik_durum */ this.setState({trBusy:trL}); const dil=trL;
            try{ const c=await aiCevir(api.sb(),this.state.f,dil,()=>this.state.trBusy!==dil); if(!c||this.state.trBusy!==dil) return; const cur=this.state.f; this.set({tr:{...cur.tr,[dil]:{...c,ai:true}}}); this.setState({trBusy:null}); api.toast('success',dilAdi(dil)+' çevirisi hazır','Yayından önce gözden geçir.'); }
            catch(e){ if(this.state.trBusy===dil) this.setState({trBusy:null}); api.toast('error','Çeviri yapılamadı',hataMetni(e)); } }; if(trD.title) return api.confirm('Mevcut çevirinin üzerine yazılsın mı?','Elle yazdığın '+trAd+' metni silinir.','Üzerine yaz',go,'neutral'); go(); },
        cancel:()=>{ this.setState({trBusy:null}); api.toast('info','Çeviri iptal edildi'); },
        /* 45: kayıtlı çeviri temizlenince kayıtta sunucudan da silinir (yama 328) — önce sorulur */
        clear:()=>{ const sil=()=>{ const t={...this.state.f.tr}; delete t[trL]; this.set({tr:t}); };
          if((f.trIlk||[]).includes(trL)) return api.confirm(trAd+' çevirisi kaldırılsın mı?','','Kaldır',sil); sil(); }}; })():{},
      pushWhen:back?'Geçmiş tarihli · gönderilmez':f.when==='later'?'Planlanan saatte gönderilir':'Yayınlanınca gönderilir',pushTitle:f.pushTitle??(f.breaking?'Son dakika':(topic||{}).name||db.settings.siteName||''),
      pushPlats:[['ios','iOS'],['android','Android'],['web','Web']].map(([id,label])=>{ const P=f.pushPlats||['ios','android','web'], on=P.includes(id); return {id,on,label,ring:on?'var(--kb-ana, #163300)':'#E8EAE5',op:on?1:.55,toggle:()=>this.set({pushPlats:on?P.filter(x=>x!==id):[...P,id]})}; }),
      pn:(()=>{ const site=db.settings.siteName||'', aud=f.pushAud==='cat'||f.pushAud==='city'?f.pushAud:'all', tDef=f.breaking?'Son dakika: '+f.title:f.title, tV=f.pushTitle!=null?f.pushTitle:'', bV=f.pushBody!=null?f.pushBody:'';
        const cats=(f.pushCats||[f.topic]).filter(Boolean), cities=(f.pushCities||[f.city]).filter(Boolean), pl=f.pushPlats||['ios','android','web'];
        /* GERÇEK: ulaşacak cihaz sunucudan (66: admin_bildirim_tahmini); açılma oranı tahmin edilmez */
        const est=s.kitleN, fm=n=>n>=1e4?(n/1e3).toFixed(0)+' B':Number(n).toLocaleString('tr-TR');
        const chips=aud==='cat'?cats.map(id=>({name:(db.topics.find(t=>t.id===id)||{}).name||id,remove:()=>this.set({pushCats:cats.filter(x=>x!==id)})})):cities.map(c=>({name:c,remove:()=>this.set({pushCities:cities.filter(x=>x!==c)})}));
        return {ini:site.slice(0,1),site,title:(tV.trim()||tDef||'Haber başlığı').slice(0,65),body:(bV.trim()||f.spot||'Spot yazınca burada görünür.').slice(0,140),
          titleV:tV,bodyV:bV,titlePh:(tDef||'Haber başlığı').slice(0,65),bodyPh:(f.spot||'Boş bırakırsan haberin spotu gider').slice(0,140),titleN:tV.length+' / 65',bodyN:bV.length+' / 140',
          onTitle:e=>this.set({pushTitle:e.target.value}),onBody:e=>this.set({pushBody:e.target.value}),
          auds:[['all','Herkes'],['cat','Kategori'],...((s.sehirler||[]).some(x=>x.is_domestic)||aud==='city'?[['city','Şehir']]:[])].map(([v,label])=>({label,bg:aud===v?'var(--kb-ana, #163300)':'transparent',fg:aud===v?'#fff':'var(--kb-ana, #163300)',pick:()=>this.set({pushAud:v,...(v==='cat'&&!f.pushCats?{pushCats:[f.topic].filter(Boolean)}:{}),...(v==='city'&&!f.pushCities?{pushCities:[f.city].filter(Boolean)}:{})})})),
          hasPick:aud!=='all',chips,pickLabel:aud==='cat'?'+ Kategori seç':'+ Şehir seç',openPick:()=>this.setState(aud==='city'?{sp:true}:{pa:{kind:aud,q:''}}),pickErr:!!s.err.pushAud&&!chips.length,pickErrTxt:aud==='cat'?'En az bir kategori seç.':'En az bir şehir seç.',
          sebep:(()=>{ const no=back||!pl.length||(aud!=='all'&&!chips.length); return !no&&s.kitleSebep&&(est===0||est==null)?s.kitleSebep:null; })(),
          stats:(()=>{ const no=back||!pl.length||(aud!=='all'&&!chips.length); return [[no||est==null?'—':'≈ '+fm(est),back?'Geçmiş tarihli · gönderilmez':'Ulaşacak cihaz',back?'#FFF1D1':'var(--kb-yumusak, #E2F6D5)'],/* 67: iki sütunlu düzende kutular daha dar — birim etikette, sayı tek başına (taşmaz) */[no?'—':String(pl.length),'Platform','var(--kb-notr-acik, #F6F7F4)'],[aud==='all'?'Herkes':String(chips.length),aud==='all'?'Hedef':aud==='cat'?'Kategori':'Şehir','var(--kb-notr-acik, #F6F7F4)']].map(([v,k,bg])=>({v,k,bg})); })()}; })(),
      /* 51: bildirim kitlesinin şehirleri panelin ortak şehir penceresinde (yalnız Türkiye'nin illeri) */
      sp:{open:!!s.sp,deger:(f.pushCities||[f.city]).filter(Boolean),degis:ad=>this.set({pushCities:ad}),kapat:()=>this.setState({sp:false})},
      pa:(()=>{ const p=s.pa; if(!p) return {open:false,rows:[]}; const isC=p.kind==='cat', q=(p.q||'').trim().toLocaleLowerCase('tr'), cur=isC?(f.pushCats||[]):(f.pushCities||[]);
        const all=isC?db.topics.map(t=>({id:t.id,name:(t.parent&&db.topics.find(x=>x.id===t.parent)?db.topics.find(x=>x.id===t.parent).name+' › ':'')+t.name})):(s.sehirler||[]).filter(x=>x.is_domestic).map(x=>({id:x.name,name:x.name}));
        const rows=all.filter(r=>!q||r.name.toLocaleLowerCase('tr').includes(q)).map(r=>{ const on=cur.includes(r.id); return {name:r.name,bg:on?'var(--kb-acik, #F2FAEC)':'transparent',bd:on?'var(--kb-ana, #163300)':'#A8ACA4',cb:on?'var(--kb-ana, #163300)':'#fff',o:on?1:0,pick:()=>this.set(isC?{pushCats:on?cur.filter(x=>x!==r.id):[...cur,r.id]}:{pushCities:on?cur.filter(x=>x!==r.id):[...cur,r.id]})}; });
        return {open:true,title:isC?'Kategori seç':'Şehir seç',ph:isC?'Kategori ara':'İl ara',q:p.q,onQ:e=>this.setState({pa:{...p,q:e.target.value}}),rows,none:!rows.length,done:cur.length?cur.length+' seçildi · Tamam':'Tamam',close:()=>this.setState({pa:null}),stop:e=>e.stopPropagation()}; })(),
      dateNote:(()=>{ if(f.when!=='later'||!f.date) return {has:false}; if(pastAuthor) return {has:true,c:'#CB272F',t:'Geçmiş bir tarih seçemezsin. İleri bir tarih seç ya da “Hemen”i kullan.'}; if(back) return {has:true,c:'#6B4E00',t:'Geçmiş tarih: haber '+this.fmtDate(f.date)+' tarihinde yayınlanmış olarak görünür. Bildirim gönderilmez.'}; return {has:true,c:'#454745',t:this.fmtDate(f.date)+' tarihinde kendiliğinden yayınlanır.'}; })(),
      rv:{cat:(topic||{}).name||'Kategori seçilmedi',loc:locTxt,title:f.title||'Başlıksız',spot:f.spot,spotShort:(f.spot||'Spot henüz yazılmadı.').slice(0,110),
        groups:(()=>{ const trs=doluDiller(f.tr).map(dilAdi), R=(k,v,icon,st,tone)=>({k,v,icon,c:tone==='red'?'#CB272F':'#0E0F0C',ib:tone==='red'?'#FBE6E7':tone==='on'?'var(--kb-yumusak, #E2F6D5)':'#fff',ic:tone==='red'?'#CB272F':'var(--kb-ana, #163300)',go:()=>this.setState({step:SI(st),tr:null})});
          /* 55: haber adresi (elle ya da başlıktan) */
          const adrD=f.slugElle?String(f.slugYeni||'').trim():(f.slugIlk||haberAdresiOner(f.title||''));
          return [{title:'İçerik',rows:[R('Kategori',(topic||{}).name||'—','M4 4h7l9 9-7 7-9-9zM8 8h.01','cat'),R('Adres',adrD?((topic||{}).slug||'haber')+'/'+adrD:'Başlıktan üretilir','M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1','title'),R('Metin',this.words()+' kelime · yaklaşık '+Math.max(1,Math.round(this.words()/200))+' dk okuma','M5 6h14M5 10h14M5 14h14M5 18h9','body'),R('Medya',f.media.length?f.media.length+' dosya':'Yalnızca kapak görseli','M4 6h16v12H4zM4 15l4-4 4 4 3-3 5 5M9 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2z','media'),R('Sosyal medya',(f.gomuler||[]).length?(f.gomuler.length+' paylaşım'):'Eklenmedi','M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1','media',(f.gomuler||[]).length?'on':''),R('Çeviriler',trs.length?trs.join(', '):'Yalnızca Türkçe','M4 6h8M8 4v2c0 4-2 7-5 8M5 10c1 2 3 4 6 5M13 20l4-9 4 9M14.500 17h5','lang',trs.length?'on':'')]},
            {title:'Yayın',rows:[R('Sahibi',isSuper?(f.by==='agency'?'Ajans · ':'Yazar · ')+(ownerName||'—'):'Senin adınla · editör onayına gider','M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21a8 8 0 0 1 16 0','pub'),R('Yayın zamanı',!yay?'Editör onaylayınca':f.when==='later'?(back?this.fmtDate(f.date)+' · geçmiş tarihli':this.fmtDate(f.date)+' · planlı'):'Hemen','M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z','pub',back?'on':''),R('Konum',locTxt,'M12 21s-7-6.200-7-11a7 7 0 1 1 14 0c0 4.800-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z','pub'),/* 74 */R('Konu',(f.konular||[]).length?(f.konular||[]).map(x=>x.ad).join(', '):'Yok','M4 6h16M4 12h10M4 18h7M17 15l2 2 4-4','pub',(f.konular||[]).length?'on':'')]},
            {title:'Öne çıkarma',rows:[/* 67 */...(yay?[R('Önem puanı',typeof f.onem==='number'?f.onem+' · '+BANT_ADI[onemBandi(f.onem)]:'Seçilmedi · yapay zekâ verir','M4 19V9M10 19V5M16 19v-7M22 19H2','pub',typeof f.onem==='number'?'on':'')]:[]),...(yay?[R('Son dakika',f.breaking?'Açık · kırmızı bantla çıkar':'Kapalı','M6 9a6 6 0 1 1 12 0c0 6 2.500 7.500 2.500 7.500h-17S6 15 6 9M10 20a2.200 2.200 0 0 0 4 0','pub',f.breaking?'red':'')]:[]),...(bil?[R('Bildirim',f.push&&!back?this.audLabel()+' · '+(f.when==='later'?'planlanan saatte':'yayınlanınca'):back&&f.push?'Gönderilmez · geçmiş tarihli':'Gönderilmeyecek','M8 3h8v18H8zM11 18h2','pub',f.push&&!back?'on':'')]:[]),...(vit?[R('Vitrin',(()=>{ const yer=[f.showcase&&'Ana sayfa',f.vitrinKat&&topic&&topic.name,f.vitrinSehir&&f.city].filter(Boolean); return yer.length?yer.join(' · ')+' · '+(f.scMode==='date'&&f.showcaseUntil?this.fmtDate(f.showcaseUntil)+' tarihine kadar':'Süresiz'):'Hayır'; })(),'M12 3l2.700 5.600 6.300.900-4.500 4.400 1 6.100L12 17l-5.500 3 1-6.100L3 9.500l6.300-.900z','pub',(f.showcase||(f.vitrinKat&&topic)||(f.vitrinSehir&&f.city))?'on':'')]:[])]},
            {title:'Uygunluk',rows:[...(role==='author'&&yazarBekler?[]:[R('Çocuklar için',f.kids==='yes'?'Uygun':f.kids==='no'?'Uygun değil':'Seçilmedi · yapay zekâ karar verir','M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 22v-7l-2-1 2-5h8l2 5-2 1v7','pub',f.kids==='no'?'red':'')]),R('Yorumlar',f.allowComments?'Açık':'Kapalı','M4 5h16v11H9l-5 4z','pub')]}]; })()},
      notDone:k!=='done',hasFooter:!edit&&k!=='done',canBack:s.step>1&&k!=='done',canSkip:k==='media'||k==='lang',
      skip:()=>this.setState({step:s.step+1,max:Math.max(s.max,s.step+1),tr:null}),back:()=>this.setState({step:Math.max(1,s.step-1),tr:null}),next:this.next,
      nextLabel:k==='review'?(s.kayit?'Kaydediliyor…':role==='author'?(s.dogrudan?'Yayınla':'Onaya gönder'):!yay?'Onaya gönder':f.when==='later'&&!back?'Planla':'Yayınla'):'Devam',
      saveDraft:()=>{ if(!f.title.trim()) return api.toast('error','Başlık gerekli','Taslak için en azından başlığı yaz.'); if(s.kayit) return; this.commit('taslak').then(()=>{ api.toast('success','Taslak kaydedildi'); api.go('news'); },()=>{}); },
      close:()=>api.go('news'), openNews:()=>api.go('newsDetail',s.created&&s.created.id), another:()=>{ this.__idSoz=null; this.setState({key:null}); },
      back2list:()=>{ api.saveBar(null); api.go('newsDetail',f.id); }, saveEdit:()=>{ this.kaydetDuzenle().then(()=>api.toast('success','Haber güncellendi',f.title.slice(0,60)),()=>{}); },
    };
  }
  render() { return <NewsComposerSablon v={kapsam(this)} />; }
}
