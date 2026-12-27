// @ts-nocheck
/* eslint-disable */
/* Kaynak: AdminPeople.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import AdminPeopleSablon from "../sablon/AdminPeople";
import { hataMetni } from "../veri/canli";
import { kullanicilariGetir, hesapSilmeIzni } from "../veri/alan/kisiler";
import { rolKoduCoz } from "@/lib/ekip";

/* GERÇEK: ekip daveti (admin_davet_olustur) + isteğe bağlı kurumsal posta (admin_davet_kurumsal) */
/* yama 315: rol kodu roller tablosundan (eski ekranların adları da çözülür; Editör artık gerçek rol) */
export async function davetGonder(api, d){ const rol=rolKoduCoz(String(d.role||'Yazar'));
  const r=await api.rpc('admin_davet_olustur',{p_eposta:String(d.email||'').trim(),p_rol:rol,p_taban:window.location.origin}); const id=r&&(r.id||r.davet_id);
  if(id&&d.mail&&d.mail.can&&d.mail.mode&&d.mail.mode!=='none'){ const tur=d.mail.mode==='fixed'?'sabit':d.mail.mode==='choose'?'secsin':'yok'; await api.rpc('admin_davet_kurumsal',{p_davet:id,p_tur:tur,p_yerel:d.mail.fixed||null}); }
  return r; }

export default class AdminPeople extends DCLogic {
  dots(labels,cur,fin,txt){ const n=labels.length, c=Math.max(1,Math.min(cur||1,n)), i0=c-1, m=Math.min(n,4); this.flowTop(); const st=n>m?Math.min(Math.max(i0-1,0),n-m):0, pos=fin?m-1:i0-st, pc=fin||m<2?100:pos===0?5:Math.round(pos/(m-1)*100); return {total:n,now:fin?n:c,key:(fin?'f':'s'+c)+(txt?':'+txt:''),text:txt||(fin?'Tamamlandı':'Adım '+c+' / '+n+': '+labels[c-1]),w:Math.max(1,m-1)*132+'px',pw:pc+'%',rl:pc>=100?'100%':'calc('+pc+'% + 6px)',sw:(m>1?(n-1)/(m-1)*100:100)+'%',tx:'translateX(-'+(n>1?st/(n-1)*100:0)+'%)',dots:labels.map((l,i)=>{ const on=!fin&&i===i0, inw=i>=st&&i<st+m; return {label:l,i,on:on?'1':'0',op:inw?1:0,pe:inw?'auto':'none',lc:on?'#0E0F0C':'#454745',lw:on?700:400,ac:on?'step':undefined,aria:'Adım '+(i+1)+': '+l}; })}; }
  flowTop(){ if(typeof window==='undefined'||typeof MutationObserver==='undefined'||window.__flowTop) return; window.__flowTop=1; try{ new MutationObserver(ms=>ms.forEach(m=>{ const el=m.target; if(el&&el.scrollTop) el.scrollTop=0; })).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-step']}); }catch(e){} }
  state = { q:'', uf:'Tümü', fw:null, inv:false, onb:null, pend:[], agQ:'', agF:'Tümü' };
  initials(n){ return (n||'?').split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase(); }
  tone(st){ return {Aktif:['var(--kb-basari-zemin, #E2F6D5)','var(--kb-basari-yazi, #163300)'],Engelli:['#FBE6E7','#A11F26'],Doğrulanmadı:['#FFF1D1','#6B4500'],İzinli:['#FFF1D1','#6B4500'],Premium:['var(--kb-ana, #163300)','var(--kb-vurgu, #9FE870)'],Ücretsiz:['var(--kb-notr, #EDF0EA)','#454745'],Yayında:['var(--kb-yumusak, #E2F6D5)','var(--kb-ana, #163300)'],'Onay bekliyor':['#FFF1D1','#6B4500'],Taslak:['var(--kb-notr, #EDF0EA)','#454745'],Planlandı:['#DDF3F3','#0B4F55'],Onaylı:['var(--kb-yumusak, #E2F6D5)','var(--kb-ana, #163300)'],Bekliyor:['#FFF1D1','#6B4500'],Spam:['#FBE6E7','#A11F26']}[st]||['var(--kb-notr, #EDF0EA)','#454745']; }
  componentDidMount(){ this.sync(); this.__kay=()=>this.kulDaha(); window.addEventListener('scroll',this.__kay,{passive:true}); }
  componentWillUnmount(){ window.removeEventListener('scroll',this.__kay); clearTimeout(this.__ara); }
  componentDidUpdate(pp){ this.sync(); if(pp.view!==this.props.view&&this.props.view==='users'&&(this.state.q.trim()||this.state.uf!=='Tümü')) this.kulGetir(this.state.q,this.state.uf,false); }
  /* ── GERÇEK: okurlar sunucuda süzülür ve 50'şer gelir; liste ekrana yazılır (silme/ekleme sayılmaz) ── */
  __kulIstek=0;
  kulGetir(q,f,ek){ const {api,db}=this.props; if(!api||!api.sb||!api.sb()) return; const ks=(db&&db.kullaniciSorgu)||{};
    const durum={Tümü:'tumu',Aktif:'aktif',Engelli:'engelli',Doğrulanmadı:'dogrulanmadi'}[f]||'tumu', sayfa=ek?(ks.sayfa||1)+1:1, istek=++this.__kulIstek; this.__kulYuk=true;
    kullanicilariGetir({sb:api.sb(),cdn:((window.__KB_CONFIG||{}).cdnBase||'')},{q:(q||'').trim(),durum,sayfa}).then(r=>{ if(istek!==this.__kulIstek) return;
      const eski=ek?((this.props.db&&this.props.db.users)||[]):[]; const var_=new Set(eski.map(x=>x.id));
      api.ata({users:[...eski,...r.users.filter(x=>!var_.has(x.id))],kullaniciSayac:r.sayilar,kullaniciSorgu:{q:(q||'').trim(),durum,toplam:r.toplam,sayfa}}); },
      e=>{ if(istek===this.__kulIstek) api.toast('error','Kullanıcılar alınamadı',hataMetni(e)); }).finally(()=>{ if(istek===this.__kulIstek) this.__kulYuk=false; }); }
  kulDaha(){ const {view,db}=this.props; if(view!=='users'||this.__kulYuk||!db) return; const ks=db.kullaniciSorgu; if(!ks||(db.users||[]).filter(u=>(u.role||'reader')==='reader').length>=ks.toplam) return;
    try{ if(window.innerHeight+window.scrollY<document.documentElement.scrollHeight-600) return; }catch(e){ return; } this.kulGetir(this.state.q,this.state.uf,true); }
  sync(){
    const {view,rid,db}=this.props; if(!db) return;
    /* 46: kişi ve yazar ayrıntısı, düzenleme tipli bileşende (KisiSayfasi) */
    /* 47: okur panelden açılmaz; eski /kullanicilar/yeni bağlantısı listeye döner */
    if(view==='userNew'){ this.props.api&&this.props.api.go('users'); return; }
    if(view==='authorNew'){ if(!this.__yazarDavet&&this.props.api&&this.props.api.davet){ this.__yazarDavet=true; this.props.api.davet({rol:'yazar',posta:'secsin',donus:()=>{ this.__yazarDavet=false; this.props.api.go('authors'); }}); } }
    else this.__yazarDavet=false;
    const kind=null;  /* yama 315: ekip daveti EkipYonetimi'nde (rol listesi veritabanından) */
    if(kind&&(!this.state.fw||this.state.fw.kind!==kind)) this.startFlow(kind);
    if(!kind&&this.state.fw) this.setState({fw:null});
  }
  startFlow(kind){ this.setState({fw:{kind,step:1,err:{},closing:false,createdId:null,d:{name:'',email:'',phone:'',plan:'Ücretsiz',invite:'Davet e-postası',title:'',bio:'',twitter:'',topics:[],role:'Yazar',panel:true,perms:this.preset('Yazar')}}}); }
  PERMS=[['publish','Haber yayınlama','Onaysız yayına alabilir'],['moderate','Yorum moderasyonu','Onaylar, siler, spam işaretler'],['users','Kullanıcı yönetimi','Okurları düzenler ve engeller'],['settings','Site ayarları','Bakım modu dahil tüm ayarlar'],['mail','Mail','Kurumsal posta kutularına erişim'],['ads','Reklam ve abonelik','Gelir alanlarını yönetir'],['logs','Kayıtları görme','Tüm panel hareketlerini izler']];
  preset(role){ const all=Object.fromEntries(this.PERMS.map(p=>[p[0],true])); return {'Süper admin':all,Admin:all,'Reklam hesabı':{ads:true},Yazar:{mail:true}}[role]||{}; }
  fwSet=p=>this.setState(s=>({fw:{...s.fw,...p}}));
  fdSet=p=>this.setState(s=>({fw:{...s.fw,d:{...s.fw.d,...p},err:{}}}));
  renderVals(){
    const {db,api,view,rid}=this.props; if(!db||!api) return {};
    const s=this.state, I=api.icons, out={v:{[view]:true}};
    /* yama 315: Ekip sayfası tipli bileşende (EkipYonetimi); /ekip/davet daveti açar */
    out.ekipSayfasi=view==='team'||view==='teamNew'; out.ekipDavet=view==='teamNew';
    const mt=m=>!m.can?'Yok':m.mode==='fixed'?m.fixed+'@…':m.mode==='later'?'Sonra':'Kendisi seçecek';
    /* 66: Yazar ekle (/yazarlar/yeni) panelin tek davet ekranını açar (kabuk › DavetEkrani); davetlinin ekranının önizlemesi yok */
    /* GERÇEK: bekleyen davetler sunucudan (admin_davetler); iptal admin_davet_iptal */
    const PD=db.davetler||[];
    out.hasPending=PD.length>0;
    out.pending=PD.map(d=>({...d,name:d.name||d.email,l:(d.name||d.email||'?')[0].toLocaleUpperCase('tr'),mailTxt:d.sent?'Gönderildi · '+d.sent:(d.error?'Gönderilemedi: '+d.error:'Kuyrukta'),open:()=>this.setState({onb:{...d,inviter:(api.ben()||{}).ad||'',mail:{can:false,mode:'none',fixed:''}}}),
      cancel:()=>api.confirm('Davet iptal edilsin mi?','','İptal et',()=>{ api.setDb('davetler',a=>(a||[]).filter(x=>x.id!==d.id)); api.rpc('admin_davet_iptal',{p_id:d.id}).then(()=>api.toast('info','Davet iptal edildi',d.email),e=>{ api.toast('error','İptal edilemedi',hataMetni(e)); api.yenile(); }); },'neutral')}));
    const topic=id=>db.topics.find(t=>t.id===id)||{name:'—',color:'var(--kb-notr, #EDF0EA)'};
    const news=id=>db.news.find(n=>n.id===id)||{title:'Silinmiş haber'};
    const cc=id=>db.comments.filter(c=>c.user===id).length;

    const UF=['Tümü','Aktif','Engelli','Doğrulanmadı'];
    const ql=s.q.trim().toLocaleLowerCase('tr');
    const match=(u,f)=>f==='Tümü'||u.status===f||u.plan===f;
    /* yalnız okurlar (ayrıntıdan gelen ekip hesabı listeye karışmaz) */
    const ul=db.users.filter(u=>(u.role||'reader')==='reader'&&match(u,s.uf)&&(!ql||(u.name+' '+u.email+' '+(u.username||'')).toLocaleLowerCase('tr').includes(ql.replace(/^@/,''))));
    const KS=db.kullaniciSayac||{};
    /* GERÇEK: arama ve süzgeç sunucuda (admin_kullanici_liste) */
    const ara=(q,f)=>{ clearTimeout(this.__ara); this.__ara=setTimeout(()=>this.kulGetir(q,f,false),300); };
    out.q=s.q; out.onQ=e=>{ const q=e.target.value; this.setState({q}); ara(q,s.uf); };
    out.uf=UF.map(f=>({label:f,count:({Tümü:KS.tumu,Aktif:KS.aktif,Engelli:KS.engelli,Doğrulanmadı:KS.dogrulanmadi}[f])??db.users.filter(u=>match(u,f)).length,pick:()=>{ this.setState({uf:f}); ara(s.q,f); },bg:s.uf===f?'var(--kb-ana, #163300)':'var(--kb-notr, #EDF0EA)',fg:s.uf===f?'#fff':'var(--kb-ana, #163300)'}));
    out.users=ul.map(u=>{ const [sBg,sFg]=this.tone(u.status),[pBg,pFg]=this.tone(u.plan); return {...u,sub:u.username?'@'+u.username+' · '+(u.email||''):(u.email||''),lastSeen:u.lastSeen||'—',initials:this.initials(u.name),sBg,sFg,pBg,pFg,cc:(u.commentCount!=null?u.commentCount:cc(u.id)),open:()=>api.go('userDetail',u.id),edit:e=>{e.stopPropagation();api.go('userEdit',u.id);}}; });
    out.noUsers=!ul.length;
    /* 68: boş durumlar (3B simge) */
    out.kulBos=(ql||s.uf!=='Tümü')?{simge:'search',baslik:'Bu süzgece uyan kullanıcı yok'}:{simge:'account',baslik:'Henüz kullanıcı yok'};
    out.noAuthors=!db.authors.length; out.yazarEkle=()=>api.go('authorNew');


    const TK=db.yazarTakipci; const fol=a=>Number((TK?TK[a.id]:a.followers)||0).toLocaleString('tr-TR');
    out.authors=db.authors.map(a=>{ const [sBg,sFg]=this.tone(a.status); return {...a,followers:fol(a),sub:[a.role,a.username?'@'+a.username:''].filter(Boolean).join(' · '),initials:this.initials(a.name),sBg,sFg,open:()=>api.go('authorDetail',a.id)}; });
    const AG=db.agencies||[], SRC=db.sources||[];
    /* GERÇEK: toplam haber sunucudan (admin_ajanslar/admin_ajans); servisler kaynak kısa adıyla eşleşir */
    const agTotal=g=>{ const D=(db.ajansDetay||{})[g.id]; return D&&D.sayilar?Number(D.sayilar.haber||0):(g.newsBase||0); };
    const agSrc=g=>SRC.filter(x=>x.agencyId===g.id||(x.agencySlug&&x.agencySlug===g.slug)).map(x=>({...x,status:x.status==='Aktif'?'Bağlı':x.status,last:x.lastOk?new Date(x.lastOk).toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'—'}));
    const agIni=g=>g.short&&g.short.length<=3?g.short.toLocaleUpperCase('tr'):this.initials(g.name);
    const fmtN=n=>Number(n||0).toLocaleString('tr-TR');
    const cmpN=n=>{ try{ return new Intl.NumberFormat('tr-TR',{notation:'compact',maximumFractionDigits:1}).format(n||0); }catch(e){ return fmtN(n); } };
    /* GERÇEK: son 7 günün haber sayıları sunucudan (admin_imza_ozet, UTC günleri); listede haftalık sayı (admin_ajanslar) */
    const agOz=g=>(db.imzaOzet||{})[g.id];
    const agDays=g=>{ const O=agOz(g); return O&&Array.isArray(O.gunluk)?O.gunluk.map(x=>Number(x.n||0)):[0,0,0,0,0,0,0]; };
    const agWeek=g=>{ const O=agOz(g); return O&&Array.isArray(O.gunluk)?agDays(g).reduce((a,b)=>a+b,0):Number(g.week||0); };
    const H=AG.find(g=>g.kind==='house');
    out.hasHouse=!!H;
    out.house=H?{...H,byline:H.byline||H.short,initials:agIni(H),tile:H.color||'var(--kb-vurgu, #9FE870)',hasLogo:!!H.logo,noLogo:!H.logo,total:fmtN(agTotal(H)),open:()=>api.go('agencyDetail',H.id),write:()=>api.go('newsNew','agency:'+H.id)}:{};
    const ext=AG.filter(g=>g.kind!=='house'), agf=s.agF||'Tümü';
    const fOk=(g,f)=>f==='Tümü'||(f==='Aktif'?g.status!=='Arşivde':g.status==='Arşivde');
    const aq=(s.agQ||'').trim().toLocaleLowerCase('tr');
    const agList=ext.filter(g=>fOk(g,agf)&&(!aq||(g.name+' '+(g.short||'')).toLocaleLowerCase('tr').includes(aq)));
    out.agQ=s.agQ||''; out.onAgQ=e=>this.setState({agQ:e.target.value});
    { const act=ext.filter(g=>g.status!=='Arşivde'), allS=ext.flatMap(g=>agSrc(g)), bad=allS.filter(x=>x.status==='Hata').length, wk=ext.reduce((t,g)=>t+agWeek(g),0);
      out.agStats=[['Ajans hesabı',String(ext.length),act.length+' aktif'+(ext.length-act.length?' · '+(ext.length-act.length)+' arşivde':''),'M4 20V9l8-5 8 5v11M9 20v-6h6v6','var(--kb-yumusak, #E2F6D5)'],['Bu hafta gelen',fmtN(wk),'Ajans imzalı haber, son 7 gün','M4 20V10M10 20V4M16 20v-7M22 20H2','var(--kb-notr-acik, #F6F7F4)'],['Bağlı kaynak',String(allS.length),bad?bad+' kaynakta hata var':'Hepsi sorunsuz çalışıyor','M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',bad?'#FBE6E7':'var(--kb-notr-acik, #F6F7F4)']].map(([k,v,d,icon,bg])=>({k,v,d,icon,bg})); }
    out.agF=['Tümü','Aktif','Arşivde'].map(f=>({sbg:agf===f?'var(--kb-ana, #163300)':'transparent',label:f,count:ext.filter(g=>fOk(g,f)).length,on:agf===f,pick:()=>this.setState({agF:f}),bg:agf===f?'var(--kb-ana, #163300)':'var(--kb-notr, #EDF0EA)',fg:agf===f?'#fff':'var(--kb-ana, #163300)'}));
    out.agencies=agList.map(g=>{ const ss=agSrc(g), live=ss.filter(x=>x.status==='Bağlı').length, arch=g.status==='Arşivde';
      return {...g,byline:g.byline||g.short,initials:agIni(g),tile:g.color||'var(--kb-notr, #EDF0EA)',hasLogo:!!g.logo,noLogo:!g.logo,statusLabel:arch?'Arşivde':'Aktif',sBg:arch?'#FFF1D1':'var(--kb-basari-zemin, #E2F6D5)',sFg:arch?'#6B4500':'var(--kb-basari-yazi, #163300)',
        total:fmtN(agTotal(g)),week:fmtN(agWeek(g)),arch,srcCount:ss.length,line:[g.short,!ss.length?'kaynak bağlı değil':ss.some(x=>x.status==='Hata')?'kaynakta hata var':ss.length===1?'1 kaynak bağlı':ss.length+' kaynak'].filter(Boolean).join(' · '),
        feed:!ss.length?'Bağlı kaynak yok':ss.length===1?ss[0].name+' · '+ss[0].status:ss.length+' kaynak · '+live+' bağlı',
        dot:!ss.length?'#A8AAA6':ss.some(x=>x.status==='Hata')?'#CB272F':live?'var(--kb-basari, #2F7D1E)':'#DF8700',
        open:()=>api.go('agencyDetail',g.id)}; });
    out.noAgencies=!agList.length;
    /* 68: boş durum (3B simge) */
    out.agBos=(aq||agf!=='Tümü')?{simge:'search',baslik:'Bu süzgece uyan ajans yok'}:{simge:'briefcase',baslik:'Henüz ajans yok'};
    out.addAgency=()=>api.go('agencyNew');
    out.agwDone=rec=>{ if(rec&&rec.id) api.go('agencyDetail',rec.id); else api.go('agencies'); };
    out.agwClose=()=>api.go('agencies');

    if(view==='agencyDetail'){
      const g=AG.find(x=>x.id===rid)||H||AG[0];
      if(g){
        const house=g.kind==='house', arch=g.status==='Arşivde', ss=agSrc(g), ns=db.news.filter(n=>n.agency===g.id||n.sourceId===g.id), total=agTotal(g), OZ=agOz(g);
        const upd=p=>api.setDb('agencies',a=>a.map(x=>x.id===g.id?{...x,...p}:x));
        const blockSrc=what=>api.modal({title:what==='archive'?'Ajans arşivlenemiyor':'Ajans silinemiyor',body:'Bu hesaba bağlı '+ss.length+' kaynak var: '+ss.map(x=>x.name).join(', ')+'. Önce kaynakları kaldır ya da başka bir ajans hesabına bağla.',icon:I.info,tone:'neutral',confirm:ss.length===1?'Kaynağı aç':'Kaynaklara git',onConfirm:()=>{ if(ss.length===1) api.go('sourceDetail',ss[0].id); else api.go('services'); }});
        const targets=AG.filter(x=>x.id!==g.id&&x.kind!=='house');
        const merge=()=>{ if(!targets.length){ api.toast('info','Birleştirilecek başka ajans yok','Önce yeni bir ajans hesabı oluştur.'); return; }
          api.modal({title:'Başka ajansla birleştir',body:'“'+g.name+'” hesabındaki '+fmtN(total)+' haber ve '+ss.length+' kaynak seçtiğin hesaba taşınır, bu hesap silinir. Bu işlem geri alınamaz.',icon:I.agency,tone:'danger',confirm:'Birleştir',
            fields:[{key:'to',label:'Birleşeceği hesap',type:'select',options:targets.map(x=>x.name),value:targets[0].name,required:true}],
            onConfirm:v=>{ const to=targets.find(x=>x.name===v.to); if(!to) return {errors:{to:'Bir hesap seç.'}};
              /* GERÇEK: haberler ve servis bağları sunucuda taşınır, hesap silinir (admin_ajans_birlestir) */
              api.rpc('admin_ajans_birlestir',{p_kaynak:g.id,p_hedef:to.id}).then(()=>{ api.go('agencyDetail',to.id); api.toast('success','Ajanslar birleştirildi',g.name+' → '+to.name); api.yenile(); },e=>api.toast('error','Birleştirilemedi',hataMetni(e))); }}); };
        const del=()=>{ if(house) return; if(ss.length){ blockSrc('delete'); return; }
          if(total>0){ api.modal({title:'Haberi olan ajans silinemez',body:'Bu imzayla '+fmtN(total)+' haber var. Haberler sahipsiz kalmasın diye hesabı arşivleyebilir ya da başka bir ajansla birleştirebilirsin.',icon:I.info,tone:'neutral',confirm:'Başka ajansla birleştir',onConfirm:()=>{ setTimeout(merge,260); }}); return; }
          api.confirm('“'+g.name+'” silinsin mi?','','Sil',()=>{ api.setDb('agencies',a=>a.filter(x=>x.id!==g.id)).then(()=>{ api.go('agencies'); api.toast('success','Ajans hesabı silindi',g.name); },()=>{}); }); };
        const toggleArchive=()=>{ if(house) return;
          if(arch){ upd({status:'Aktif'}).then(()=>api.toast('success','Ajans yeniden etkin',g.name),()=>{}); return; }
          if(ss.length){ blockSrc('archive'); return; }
          api.confirm('“'+g.name+'” arşivlensin mi?','','Arşivle',()=>{ upd({status:'Arşivde'}).then(()=>api.toast('info','Ajans arşivlendi',g.name),()=>{}); },'neutral'); };
        const via=n=>{ const sx=SRC.find(x=>x.id===n.sourceId); return sx?sx.name+' kaynağından':n.importedVia?n.importedVia:'Elle girildi'; };
        const stOf=st=>({Bağlı:['var(--kb-basari-zemin, #E2F6D5)','var(--kb-basari-yazi, #163300)'],Hata:['#FBE6E7','#A11F26'],Duraklatıldı:['#FFF1D1','#6B4500']}[st]||['var(--kb-notr, #EDF0EA)','#454745']);
        out.gd={...g,byline:g.byline||g.short,logoDark:g.logoDark||'',hasDark:!!g.logoDark,noDark:!g.logoDark,isHouse:house,isAgency:!house,canManage:!house,initials:agIni(g),tile:g.color||'var(--kb-notr, #EDF0EA)',hasLogo:!!g.logo,noLogo:!g.logo,
          kindLabel:house?'Kendi haber merkezi':'Ajans',kBg:house?'var(--kb-ana, #163300)':'var(--kb-notr, #EDF0EA)',kFg:house?'var(--kb-vurgu, #9FE870)':'var(--kb-ana, #163300)',
          statusLabel:arch?'Arşivde':'Aktif',sDot:arch?'#DF8700':'var(--kb-basari, #2F7D1E)',sBg:arch?'#FFF1D1':'var(--kb-basari-zemin, #E2F6D5)',sFg:arch?'#6B4500':'var(--kb-basari-yazi, #163300)',
          bioTxt:g.bio||'',siteTxt:g.site||'',created:'Oluşturuldu: '+(g.created||'—'),archLabel:arch?'Yeniden etkinleştir':'Arşivle',
          stats:[['Toplam haber',fmtN(total)],['Bağlı kaynak',String(ss.length)],['Bu ay okunma',OZ?fmtN(OZ.ay_okuma):'—']].map(([label,value])=>({label,value})),
          sources:ss.map(x=>{ const [b,f]=stOf(x.status), lg=x.logo||g.logo||''; return {name:x.name,meta:(x.kind||'').toLocaleUpperCase('tr')+' · Son çekim '+(x.last||'—')+(x.failures?' · '+x.failures+' ardışık hata':''),status:x.status,sBg:b,sFg:f,l:(x.name||'?')[0],hasLogo:!!lg,noLogo:!lg,logo:lg,open:()=>api.go('sourceDetail',x.id)}; }),
          noSources:!ss.length,
          news:ns.map(n=>{ const [b,f]=this.tone(n.status); return {/* 55: kapak görseli (yalnız renkli kutu çiziliyordu) */thumb:n.cover||'',hasThumb:!!n.cover,title:n.title,meta:topic(n.topic).name+' · '+n.date+(house?'':' · '+via(n)),color:topic(n.topic).color,status:n.status,sBg:b,sFg:f,open:()=>api.go('newsDetail',n.id)}; }),
          noNews:!ns.length,hasNewsNote:total>ns.length,newsNote:'Son '+ns.length+' haber · toplam '+fmtN(total),
          rules:(house?['Bu hesap sitenin kendisidir; silinemez ve arşivlenemez.','Kaynak bağlanmaz; ekibinin kurum adına yazdığı haberler içindir.','Adını ve kısa adını Düzenle ile, logolarını soldaki kutulardan değiştirebilirsin.']:['Kaynak kaldırılsa da haberler bu hesapta kalır; sahipsiz haber oluşmaz.','Haberi olan ajans silinmez; arşivlenir ya da başka bir ajansla birleştirilir.','Arşivdeki ajans yeni haberde imza olarak seçilemez; eski haberlerin imzası değişmez.']).map(t=>({t})),
          edit:()=>api.agencyModal(g),
          editLogo:()=>api.image({title:'Açık zemin logosu',sub:g.name,src:g.logo||'',shape:'cover',onek:'varlik',color:'#F6F7F4',onChange:(src,key)=>upd({logo:src,logoKey:key||''}),onRemove:()=>upd({logo:'',logoKey:''})}),
          editLogoDark:()=>api.image({title:'Koyu zemin logosu',sub:g.name,src:g.logoDark||'',shape:'cover',onek:'varlik',color:'#121511',onChange:(src,key)=>upd({logoDark:src,logoDarkKey:key||''}),onRemove:()=>upd({logoDark:'',logoDarkKey:''})}),
          totalTxt:fmtN(total),totalSub:(house?'Kurum adına yayınlanan haberler':'“'+(g.short||g.name)+'” imzasıyla yayınlanan haberler')+' · '+(g.created?g.created+'’ten beri':''),
          ...(()=>{ const days=agDays(g), wk=days.reduce((a,b)=>a+b,0), mx=Math.max(1,...days), WD=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'], now=new Date(), views=OZ?Number(OZ.ay_okuma||0):null, GN=(OZ&&OZ.gunluk)||[];
            const dl=i=>{ if(i===6) return 'Bugün'; if(GN[i]&&GN[i].gun){ const p=String(GN[i].gun).split('-').map(Number); return WD[new Date(Date.UTC(p[0],p[1]-1,p[2])).getUTCDay()]; } const d=new Date(now); d.setDate(d.getDate()-(6-i)); return WD[d.getDay()]; };
            return {weekTxt:'Son 7 gün · '+fmtN(wk)+' haber',
              bars:days.map((v,i)=>({d:dl(i),n:v?String(v):'',h:Math.round(v/mx*100)+'%',c:v?(i===6?'var(--kb-vurgu, #9FE870)':'var(--kb-ana, #163300)'):'#E3E6E0',hc:i===6?'var(--kb-vurgu, #9FE870)':'rgba(var(--kb-vurgu-rgb, 159,232,112),.4)',t:dl(i)+' · '+v+' haber',lc:i===6?'#0E0F0C':'#6A6C6A',lw:i===6?600:400})),
              cards:[['Bu hafta',fmtN(wk),wk?'Günde ortalama '+fmtN(Math.round(wk/7))+' haber':'Son 7 günde haber yok','M4 20V10M10 20V4M16 20v-7M22 20H2','var(--kb-yumusak, #E2F6D5)'],['Bu ay okunma',views==null?'—':cmpN(views),views==null?'Okunma verisi yükleniyor':'Bu ayın haber okumaları (doğrulanmış)','M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z','var(--kb-notr-acik, #F6F7F4)'],
                house?['Yazarsız haber',fmtN(total),'Kurum imzasıyla','M4 20h4L19 9l-4-4L4 16z','var(--kb-notr-acik, #F6F7F4)']:['Bağlı kaynak',String(ss.length),!ss.length?'Haberler elle giriliyor':ss.some(x=>x.status==='Hata')?'Kaynakta hata var':'Son çekim '+(ss[0].last||'—'),'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',ss.some(x=>x.status==='Hata')?'#FBE6E7':'var(--kb-notr-acik, #F6F7F4)']].map(([k,v,d,icon,bg])=>({k,v,d,icon,bg}))}; })(),
          info:[['Ajans adı',g.name,'M4 20V9l8-5 8 5v11M9 20v-6h6v6',1],['Kısa ad · haberlerde imza',g.short||'—','M4 20h4L19 9l-4-4L4 16z',1],['Web sitesi',g.site||'Eklenmedi','M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',g.site?1:0],['Biyografi',g.bio||'Eklenmedi','M5 6h14M5 11h14M5 16h9',g.bio?1:0],['Açık zemin logosu',g.logo?'Yüklü':'Yok · baş harfler kullanılıyor','M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5',g.logo?1:0,'l'],['Koyu zemin logosu',g.logoDark?'Yüklü':'Yok · açık logo kullanılıyor','M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',g.logoDark?1:0,'d'],['Oluşturuldu',g.created||'—','M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',1,'x']]
            .map(([k,v,icon,has,kind])=>({k,v,icon,vc:has?'#0E0F0C':'#6A6C6A',run:()=>{ if(kind==='x') return; if(kind==='l') return api.image({title:'Açık zemin logosu',sub:g.name,src:g.logo||'',shape:'cover',onek:'varlik',color:'#F6F7F4',onChange:(src,key)=>upd({logo:src,logoKey:key||''}),onRemove:()=>upd({logo:'',logoKey:''})}); if(kind==='d') return api.image({title:'Koyu zemin logosu',sub:g.name,src:g.logoDark||'',shape:'cover',onek:'varlik',color:'#121511',onChange:(src,key)=>upd({logoDark:src,logoDarkKey:key||''}),onRemove:()=>upd({logoDark:'',logoDarkKey:''})}); api.agencyModal(g); }})),
          ops:[[arch?'Yeniden etkinleştir':'Arşivle',arch?'Yeni haberlerde yeniden imza olarak seçilebilir.':'Yeni haberlerde seçilemez; eski haberlerin imzası değişmez.','M4 7h16v4H4zM6 11v8h12v-8M10 15h4','var(--kb-notr, #EDF0EA)','var(--kb-ana, #163300)','#0E0F0C',toggleArchive],['Başka ajansla birleştir','Haberler ve kaynaklar seçtiğin hesaba taşınır, bu hesap silinir.','M7 4v6a5 5 0 0 0 5 5h5M14 12l3 3-3 3','var(--kb-notr, #EDF0EA)','var(--kb-ana, #163300)','#0E0F0C',merge],['Hesabı sil','Yalnızca haberi ve kaynağı olmayan hesap silinebilir.','M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13','#FBE6E7','#A11F26','#A11F26',del]].map(([k,v,icon,ib,ic,tc,run])=>({k,v,icon,ib,ic,tc,run})),
          toggleArchive,merge,del,connect:()=>api.go('sourceNew','agency:'+g.id),write:()=>api.go('newsNew','agency:'+g.id)};
      } else out.gd={};
    } else out.gd={};

    /* GERÇEK roller: kurucu (Süper admin), admin, yazar, reklam hesabı — ayrı "Editör" yetkisi yok */
    const RD={'Süper admin':'Kurucu; her şeye erişir, kurucu devri ona özel',Admin:'Ayarlar dahil tüm içerik, kullanıcılar ve ekip',Yazar:'Haber yazar, onaya gönderir','Reklam hesabı':'Yalnız kendi reklamlarını ve raporlarını görür'};
    const RC={'Süper admin':['var(--kb-ana, #163300)','var(--kb-vurgu, #9FE870)','var(--kb-orta, #C5EDAB)'],Admin:['var(--kb-yumusak, #E2F6D5)','var(--kb-ana, #163300)','#454745'],Yazar:['var(--kb-notr, #EDF0EA)','var(--kb-ana, #163300)','#454745'],'Reklam hesabı':['var(--kb-notr, #EDF0EA)','var(--kb-ana, #163300)','#454745']};
    out.roles=Object.keys(RD).map(r=>({name:r,desc:RD[r],count:db.team.filter(t=>t.role===r).length,bg:RC[r][0],fg:RC[r][1],sub:RC[r][2]}));
    out.team=db.team.map(t=>{ const sup=t.role==='Süper admin'; return {...t,uname:t.username||(t.email||'').split('@')[0],initials:this.initials(t.name),rBg:sup?'var(--kb-ana, #163300)':'var(--kb-notr, #EDF0EA)',rFg:sup?'var(--kb-vurgu, #9FE870)':'var(--kb-ana, #163300)',o:sup?.35:1,
      changeRole:()=>{ if(sup) return; api.modal({title:t.name+' için rol',icon:I.shield,tone:'neutral',confirm:'Rolü kaydet',fields:[{key:'role',label:'Rol',type:'seg',options:['Admin','Yazar','Reklam hesabı'],value:t.role==='Editör'?'Admin':t.role}],onConfirm:v=>{ api.setDb('team',a=>a.map(x=>x.id===t.id?{...x,role:v.role}:x)).then(()=>api.toast('success','Rol güncellendi',t.name+' → '+v.role),()=>{}); }}); },
      remove:()=>{ if(sup) return; api.confirm(t.name+' ekipten çıkarılsın mı?','','Çıkar',()=>{ api.setDb('team',a=>a.filter(x=>x.id!==t.id)).then(()=>api.toast('success','Ekipten çıkarıldı'),()=>{}); }); }}; });

    const w=s.fw;
    out.fwOpen=!!w;
    if(w){
      const d=w.d, err=w.err;
      const cfg={user:{heading:'Yeni kullanıcı',labels:['Kimlik','Hesap','Bitti']},author:{heading:'Yeni yazar',labels:['Kimlik','Profil','Yetki','Bitti']},team:{heading:'Yeni yönetici',labels:['Kişi','Rol','İzinler','Bitti']}}[w.kind];
      const last=cfg.labels.length, isDone=w.step===last;
      const inp=(k,label,ph,type)=>({label,ph,value:d[k],isArea:type==='area',isInput:type!=='area',onChange:e=>this.fdSet({[k]:e.target.value}),hasErr:!!err[k],err:err[k],border:err[k]?'#CB272F':'#C9CCC5'});
      const card=(key,val,label,desc,icon)=>{ const on=d[key]===val; return {label,desc,icon:I[icon],on:on?1:0,border:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-acik, #F6FBF1)':'#fff',iconBg:on?'var(--kb-vurgu, #9FE870)':'var(--kb-notr, #EDF0EA)',radio:on?'var(--kb-ana, #163300)':'#C9CCC5',pick:()=>this.fdSet(key==='role'?{role:val,perms:this.preset(val)}:{[key]:val})}; };
      let st={title:'',sub:'',inputs:[],chips:[],cards:[],toggles:[]};
      const k=w.kind+w.step;
      if(k==='user1'||k==='author1'||k==='team1') st={title:{user1:'Kullanıcının bilgileri',author1:'Yazarı tanıyalım',team1:'Kimi ekliyorsun?'}[k],sub:{user1:'Okurlar sitede kendileri kayıt olur; panelden okur hesabı açılmaz.',author1:'Davet bu adrese gider; profil bilgilerini yazar katılınca kendisi tamamlar.',team1:'Davet bu adrese gönderilir.'}[k],
        inputs:[inp('name','Ad soyad','Ad ve soyad'),inp('username','Kullanıcı adı','kullanici.adi'),inp('email','E-posta','E-posta adresi'),...(w.kind==='user'?[inp('phone','Telefon (isteğe bağlı)','+90 5xx')]:[]),...(w.kind==='author'?[inp('title','Unvan','Örn. Ekonomi Muhabiri')]:[])]};
      if(k==='user2') st={title:'Giriş yöntemi',sub:'Kullanıcı hesabına nasıl erişecek?',cards:[],
        chipLabel:'Giriş',chips:['Davet e-postası','Geçici şifre'].map(o=>({label:o,pick:()=>this.fdSet({invite:o}),bg:d.invite===o?'var(--kb-ana, #163300)':'var(--kb-notr, #EDF0EA)',fg:d.invite===o?'#fff':'var(--kb-ana, #163300)'}))};
      if(k==='author2') st={title:'Profil',sub:'Okurlar yazarı bu metinle tanır.',inputs:[inp('bio','Kısa biyografi','2–3 cümle','area'),inp('twitter','X / Twitter','@kullaniciadi')],
        chipLabel:'Uzmanlık alanları',chips:db.topics.map(t=>{ const on=d.topics.includes(t.id); return {label:t.name,pick:()=>this.fdSet({topics:on?d.topics.filter(x=>x!==t.id):[...d.topics,t.id]}),bg:on?'var(--kb-ana, #163300)':'var(--kb-notr, #EDF0EA)',fg:on?'#fff':'var(--kb-ana, #163300)'}; })};
      if(k==='author3') st={title:'Yetki',sub:'Yazar davetle katılır ve haberleri onaya gider. Doğrudan yayın izni katıldıktan sonra Yazarlar sayfasından açılır.',cards:[card('role','Yazar','Onaya gönderir','Haberleri yönetici onayından geçer','inbox')],
        toggles:[['panel','Panel erişimi ver','Yazar panelde haber yazabilir']].map(([kk,label,desc])=>({label,desc,track:d[kk]?'var(--kb-ana, #163300)':'#C9CCC5',x:d[kk]?'20px':'0px',toggle:()=>this.fdSet({[kk]:!d[kk]})}))};
      if(k==='team2') st={title:'Rol seç',sub:'Yetki role göre gelir. Süper admin kurucudur; devri Profil › Kurucu devri ile yapılır.',cards:Object.keys(RD).filter(r=>r!=='Süper admin').map(r=>card('role',r,r,RD[r],r==='Admin'?'lock':r==='Reklam hesabı'?'check':'pen'))};
      /* yama 316 (6f): ekip daveti ve izinler EkipYonetimi'nde (rol listesi ve izinler veritabanından); eski sabit izin sayfası kalktı */
      const validate=()=>{ const e={}; if(w.step===1){ if(!d.name.trim()) e.name='Ad zorunlu.'; if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email.trim())) e.email='Geçerli bir e-posta gir.'; } this.fwSet({err:e}); return !Object.keys(e).length; };
      const create=()=>{ const id=w.kind[0]+Date.now(), nm=d.name.trim(), em=d.email.trim(), colors=['#FFC091','#A0E1E1','#FFD7EF','#FFEB69','var(--kb-yumusak, #E2F6D5)'], color=colors[nm.length%5];
        if(w.kind==='user'){ api.toast('info','Okur hesabı panelden açılmaz','Okurlar sitede kayıt olur. Ekip üyesi için Ekip → Davet gönder.'); return; }
        if(w.kind==='author'||w.kind==='team'){ if(this.state.fwBusy) return; this.setState({fwBusy:true});
          davetGonder(api,{email:em,name:nm,role:w.kind==='author'?'Yazar':d.role}).then(()=>{ this.setState({fwBusy:false}); this.fwSet({step:last,createdId:null}); api.yenile(); },e=>{ this.setState({fwBusy:false}); api.toast('error','Davet gönderilemedi',hataMetni(e)); });
          return; }
        this.fwSet({step:last,createdId:id}); };
      const parent={user:'users',author:'authors',team:'team'}[w.kind];
      out.fw={...st,heading:cfg.heading,isForm:!isDone,isDone,canBack:w.step>1&&!isDone,anim:w.closing?'flowOut .28s ease forwards':'flowIn .5s cubic-bezier(.2,.8,.2,1) both',
        hasChips:!!(st.chips&&st.chips.length),hasCards:!!(st.cards&&st.cards.length),hasToggles:!!(st.toggles&&st.toggles.length),
        stp:this.dots(cfg.labels.slice(0,-1),w.step,isDone),
        steps:cfg.labels.map((label,i)=>({label,w:i+1<w.step||isDone?'100%':i+1===w.step?'50%':'0%',fw:i+1===w.step?700:500,c:i+1<=w.step?'var(--kb-ana, #163300)':'#6A6C6A'})),
        nextLabel:w.step===last-1?({user:'Kullanıcıyı oluştur',author:'Yazarı ekle',team:'Davet gönder'}[w.kind]):'Devam',
        next:()=>{ if(!validate()) return; if(w.step===last-1) create(); else this.fwSet({step:w.step+1}); },
        back:()=>this.fwSet({step:w.step-1,err:{}}),
        close:()=>{ this.fwSet({closing:true}); setTimeout(()=>api.go(parent),280); },
        doneTitle:{user:d.name.trim()+' eklendi',author:d.name.trim()+' artık yazarımız',team:'Davet gönderildi'}[w.kind],
        doneSub:{user:d.invite==='Davet e-postası'?d.email+' adresine doğrulama e-postası gitti.':'Geçici şifre e-postayla iletildi.',author:'Yazar sayfası oluşturuldu'+(d.panel?' ve panel daveti gönderildi.':'.'),team:d.email+' adresine '+d.role+' daveti gönderildi.'}[w.kind],
        openLabel:{user:'Profili görüntüle',author:'Yazar sayfasını aç',team:'Ekibe dön'}[w.kind],
        openCreated:()=>{ this.fwSet({closing:true}); setTimeout(()=>api.go(w.kind==='user'?'userDetail':w.kind==='author'?'authorDetail':'team',w.kind==='team'?null:w.createdId),280); },
        again:()=>this.startFlow(w.kind)};
    } else out.fw={};
    return out;
  }
  render() { return <AdminPeopleSablon v={kapsam(this)} />; }
}
