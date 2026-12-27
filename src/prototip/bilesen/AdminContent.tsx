// @ts-nocheck
/* eslint-disable */
/* Kaynak: AdminContent.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import AdminContentSablon from "../sablon/AdminContent";
import { hataMetni, onceMetni } from "../veri/canli";
import { haberleriGetir } from "../veri/alan/haber";
import { vitrinAyarla, vitrinSirala } from "../veri/alan/icerik";
/* 64: kategori kapağı yüklenir VE kapak kataloğuna yazılır (yoksa kaydederken "Görsel bulunamadı", P0002) */
import { kapakHatasi, kategoriKapagiYukle } from "@/lib/kapak-yukle";
import { yuklemeIsi } from "@/lib/yukleme-durumu";

/* GERÇEK: haber kaynakları = saglayicilar (tur=haber); işlemler sağlayıcı katmanından */
import { hataAcikla } from "@/lib/saglayici/hata-katalogu";
import { kaydet as sgKaydet, kaydetTam as sgKaydetTam, sina as sgSina, sirSil as sgSirSil, saglayiciSil as sgSil } from "@/components/admin/saglayici/islemler";
import { SEMA as SG_SEMA } from "@/lib/saglayici-sema";
import { KATALOG } from "@/lib/saglayici-katalog";

/* 35: kaynağın marka logosu katalogdan (sistem kimliği, yoksa tür) — Servisler listesindeki kartla aynı */
const katalogLogosu=(id,tip)=>((KATALOG.find(k=>k.sistemId===id)||KATALOG.find(k=>k.tip===tip&&k.logo)||{}).logo||'');

export default class AdminContent extends DCLogic {
  state = { mapDraft:null, ted:null, cf:'Tümü', sel:{}, fetching:{}, mtab:'Tümü', msel:'f1', files:null, sw:null };
  initials(n){ return n.split(' ').map(x=>x[0]).slice(0,2).join(''); }
  componentDidUpdate(){ const {view,rid}=this.props; const _t=this.state.ted; if(view==='topics'&&rid==='new'&&(!_t||_t.id)) this.openTed(null); else if(view==='topics'&&rid&&rid!=='new'){ const t=((this.props.db||{}).topics||[]).find(x=>x.id===rid); if(t&&(!_t||_t.id!==rid)) this.openTed(t); else if(!t&&!this._tgo){ this._tgo=1; setTimeout(()=>{ this._tgo=0; this.props.api.go('topics'); },0); } } else if(view==='topics'&&!rid&&_t) this.setState({ted:null}); if(view!=='topics'&&_t) this.setState({ted:null}); if(view==='sourceNew'&&!this.state.sw) this.setState({sw:{step:1,kind:'RSS',name:'',url:'',key:'',topic:'gundem',auto:false,prog:0,err:false,closing:false}}); if(view!=='sourceNew'&&this.state.sw) this.setState({sw:null}); }
  componentDidMount(){ this.componentDidUpdate(); }
  swSet=p=>this.setState(s=>({sw:{...s.sw,...p}}));
  TR={ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u'};
  slug(x){ return (x||'').toLocaleLowerCase('tr').replace(/[çğıöşü]/g,ch=>this.TR[ch]).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
  dots(labels,cur,fin,txt){ const n=labels.length, c=Math.max(1,Math.min(cur||1,n)), i0=c-1, m=Math.min(n,4); this.flowTop(); const st=n>m?Math.min(Math.max(i0-1,0),n-m):0, pos=fin?m-1:i0-st, pc=fin||m<2?100:pos===0?5:Math.round(pos/(m-1)*100); return {total:n,now:fin?n:c,key:(fin?'f':'s'+c)+(txt?':'+txt:''),text:txt||(fin?'Tamamlandı':'Adım '+c+' / '+n+': '+labels[c-1]),w:Math.max(1,m-1)*132+'px',pw:pc+'%',rl:pc>=100?'100%':'calc('+pc+'% + 6px)',sw:(m>1?(n-1)/(m-1)*100:100)+'%',tx:'translateX(-'+(n>1?st/(n-1)*100:0)+'%)',dots:labels.map((l,i)=>{ const on=!fin&&i===i0, inw=i>=st&&i<st+m; return {label:l,i,on:on?'1':'0',op:inw?1:0,pe:inw?'auto':'none',lc:on?'#0E0F0C':'#454745',lw:on?700:400,ac:on?'step':undefined,aria:'Adım '+(i+1)+': '+l}; })}; }
  flowTop(){ if(typeof window==='undefined'||typeof MutationObserver==='undefined'||window.__flowTop) return; window.__flowTop=1; try{ new MutationObserver(ms=>ms.forEach(m=>{ const el=m.target; if(el&&el.scrollTop) el.scrollTop=0; })).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-step']}); }catch(e){} }
  place(d,selfId){ const {api,db}=this.props, s=this.state, tops=db.topics.filter(x=>!x.parent&&x.id!==selfId), myKids=selfId?db.topics.filter(x=>x.parent===selfId):[], locked=myKids.length>0;
    const cnt=t=>db.news.filter(n=>n.topic===t.id).length+(t.count||0), par=d.parent?db.topics.find(x=>x.id===d.parent):null, nm=(d.name||'').trim()||'Yeni kategori';
    const pk=s.ppk, q=pk?(pk.q||'').trim().toLocaleLowerCase('tr'):'';
    const pick=id=>{ this.tedSet({parent:id}); this.setState({ppk:null}); };
    const allTops=db.topics.filter(x=>!x.parent), navBase=par?allTops:(selfId&&allTops.some(x=>x.id===selfId)?allTops:[...allTops.filter(x=>x.id!==selfId),{id:selfId||'_new',name:nm}]);
    const sibs=par?[...db.topics.filter(x=>x.parent===par.id&&x.id!==selfId),{id:selfId||'_new',name:nm}]:[];
    const rows=[{id:'',name:'Ana kategori',sub:'Menüde kendi başlığıyla yer alır',color:'var(--kb-notr, #EDF0EA)',cover:'',dis:false},...tops.map(t=>{ const k=db.topics.filter(x=>x.parent===t.id&&x.id!==selfId).length; return {id:t.id,name:t.name+' altında',sub:cnt(t).toLocaleString('tr-TR')+' haber'+(k?' · '+k+' alt kategori':''),color:t.color,cover:t.cover||'',dis:locked}; })].filter(r=>!q||r.name.toLocaleLowerCase('tr').includes(q));
    return {val:par?par.name+' › '+nm:'Ana kategori', sub:par?'Menüde '+par.name+' başlığının altında açılır.':'Menüde kendi başlığıyla yer alır.', isTop:!par, thumb:par?(par.cover||''):'', thumbBg:par?par.color:'var(--kb-notr, #EDF0EA)',
      open:()=>this.setState({ppk:{q:''}}), hidden:!d.inMenu,
      nav:navBase.map(t=>{ const me=!par&&t.id===(selfId||'_new'), on=par&&t.id===par.id; return {name:t.name===undefined?nm:(me?nm:t.name),bg:me?'var(--kb-vurgu, #9FE870)':on?'var(--kb-ana, #163300)':'#fff',fg:on?'#fff':'var(--kb-ana, #163300)',hasKids:on||db.topics.some(x=>x.parent===t.id&&x.id!==selfId)}; }),
      hasDrop:!!par, dropTitle:par?par.name+' altında':'', drop:sibs.map(x=>{ const me=x.id===(selfId||'_new'); return {name:x.name,bg:me?'var(--kb-vurgu, #9FE870)':'transparent',fw:me?700:500}; }),
      pkOpen:!!pk, q:pk?pk.q:'', onQ:e=>this.setState({ppk:{q:e.target.value}}), close:()=>this.setState({ppk:null}), stop:e=>e.stopPropagation(),
      locked, lockMsg:locked?'Bu kategorinin '+myKids.length+' alt kategorisi var ('+myKids.map(x=>x.name).join(', ')+'). Menü iki seviyeyi geçemediği için başka bir kategorinin altına alınamaz. Önce alt kategorilerini taşı ya da ana kategori yap.':'',
      rows:rows.map(r=>{ const on=(d.parent||'')===r.id; return {...r,bg:on?'var(--kb-acik, #F2FAEC)':'transparent',ring:on?'var(--kb-ana, #163300)':'#C9CCC5',dot:on?'var(--kb-ana, #163300)':'#fff',op:r.dis?.45:1,cur:r.dis?'not-allowed':'pointer',pick:()=>{ if(r.dis) return api.toast('error','Buraya alınamaz','Önce alt kategorilerini taşı'); pick(r.id); }}; }), noRows:!rows.length}; }
  openTed(t){ const d=t?{name:t.name,slug:t.slug||t.id,desc:t.desc||'',color:t.color,cover:t.cover||'',parent:t.parent||'',inMenu:t.inMenu!==false,home:!!t.home,app:!!t.app,push:t.push!==false,rss:t.rss!==false,comments:t.comments!==false,seoTitle:t.seoTitle||'',seoDesc:t.seoDesc||'',coverKey:t.coverKey||''}:{name:'',slug:'',desc:'',color:'#9FE870',cover:'',coverKey:'',parent:this._np||'',inMenu:true,home:false,app:false,push:true,rss:true,comments:true,seoTitle:'',seoDesc:''}; this._np='';
    this.setState({ted:{id:t?t.id:null,d,orig:{...d},err:false,autoSlug:!t,step:1}}); }
  tedSet(p){ this.setState(s=>({ted:{...s.ted,d:{...s.ted.d,...p},err:false}})); }
  /* GERÇEK: hazır kapaklar da R2'ye kopyalanır (site panelin dosyalarına erişemez) */
  hazirKapak=async(src)=>{ const api=this.props.api; this.tedSet({cover:src,coverKey:''}); this.setState({kapakYuk:true});
    /* 66: hazır kapağın indirilmesi de yüklemenin parçası (kaydet düğmesi bitene dek bekler) */
    try{ const {key}=await yuklemeIsi('kapak-'+src.split('/').pop(),async()=>{ const b=await (await fetch(src)).blob(); return kategoriKapagiYukle(api.sb(),b,'kapak-'+src.split('/').pop()); }); this.tedSet({coverKey:key}); }
    catch(e){ this.__kapakSonraKaydet=false; this.tedSet({cover:'',coverKey:''}); api.toast('error','Kapak yüklenemedi',hataMetni(e)); } finally{ this.setState({kapakYuk:false},this.kapakBitti); } };
  /* 66: kapak yüklenirken basılan Kaydet yükleme bitince kendiliğinden çalışır (başarısızsa çalışmaz) */
  kapakBitti=()=>{ if(!this.__kapakSonraKaydet) return; this.__kapakSonraKaydet=false; if(this.state.ted&&this.state.ted.d.coverKey) this.saveTed(); };
  /* GERÇEK: kapak R2'ye ("kapak/") yüklenir ve kataloğa yazılır (64); anahtar kategori kaydedilince bağlanır */
  kapakYukle=async(f)=>{ const api=this.props.api, h=kapakHatasi(f); if(h) return api.toast('error','Bu görsel kullanılamaz',h);
    const yerel=(()=>{ try{ return URL.createObjectURL(f); }catch(_){ return ''; } })(); this.tedSet({cover:yerel,coverKey:''}); this.setState({kapakYuk:true});
    try{ const {key}=await kategoriKapagiYukle(api.sb(),f,f.name); this.tedSet({coverKey:key}); }catch(e){ this.__kapakSonraKaydet=false; this.tedSet({cover:'',coverKey:''}); api.toast('error','Kapak yüklenemedi',hataMetni(e)); }
    finally{ this.setState({kapakYuk:false},this.kapakBitti); } };
  closeTed=()=>{ this.setState({ted:null}); if(this.props.rid==='new') this.props.api.go('topics'); };
  saveTed=()=>{ const {api,db}=this.props, t=this.state.ted, d={...t.d,name:t.d.name.trim()}; if(!d.name){ this.setState({ted:{...t,err:'name'}}); api.toast('error','Kategori adı boş olamaz'); return; }
    const slug=d.slug||this.slug(d.name); if(!slug||db.topics.some(x=>x.id!==t.id&&(x.slug||x.id)===slug)){ this.setState({ted:{...t,err:'slug'}}); api.toast('error',slug?'Bu bağlantı kullanımda':'Bağlantı boş olamaz',slug?'Başka bir bağlantı yaz':''); return; }
    if(db.topics.some(x=>x.id!==t.id&&x.name.toLocaleLowerCase('tr')===d.name.toLocaleLowerCase('tr'))){ this.setState({ted:{...t,err:'name'}}); api.toast('error','Bu adda bir kategori var',d.name); return; }
    if(d.parent&&t.id&&db.topics.some(x=>x.parent===t.id)){ api.toast('error','Alt kategorisi olan kategori taşınamaz','Menü iki seviyeyi geçemez'); return; }
    if(d.parent&&(d.parent===t.id||!db.topics.some(x=>x.id===d.parent&&!x.parent))){ api.toast('error','Üst kategori geçersiz'); return; }
    if((d.seoTitle||'').length>60||(d.seoDesc||'').length>160){ api.toast('error','SEO alanları çok uzun','Başlık 60, açıklama 160 karakteri geçmemeli'); return; }
    /* 66: kapak yükleniyorsa bitince kendiliğinden kaydedilir (hata vermez); yükleme başarısızsa kaydedilmez */
    if(this.state.kapakYuk){ this.__kapakSonraKaydet=true; return; }
    /* GERÇEK: topics yazıcısı admin_category_upsert / admin_kategori_ek / admin_category_cover_set çağırır */
    if(t.id){ api.setDb('topics',a=>a.map(x=>x.id===t.id?{...x,...d,slug}:x)).then(()=>{ api.toast('success','Kategori güncellendi',d.name); this.setState({ted:{...t,d:{...d,slug},orig:{...d,slug},err:false}}); },()=>{}); }
    else { const id='yeni-'+slug; api.setDb('topics',a=>[...a,{id,count:0,...d,slug}]).then(()=>{ api.toast('success','Kategori eklendi',d.name); this.setState({ted:null}); api.go('topics'); },()=>{}); } };
  renderVals(){
    const {db,api,view}=this.props; if(!db||!api) return {};
    const s=this.state, I=api.icons;
    const topic=id=>db.topics.find(t=>t.id===id)||{name:'—',color:'var(--kb-notr, #EDF0EA)'};
    const author=id=>db.authors.find(a=>a.id===id)||{name:'—'};
    const user=id=>db.users.find(u=>u.id===id)||{name:'Silinmiş kullanıcı',color:'var(--kb-notr, #EDF0EA)'};
    const news=id=>db.news.find(n=>n.id===id)||{title:'Silinmiş haber'};
    const tone=st=>({Onaylı:['var(--kb-basari-zemin, #E2F6D5)','var(--kb-basari-yazi, #163300)'],Bekliyor:['#FFF1D1','#6B4500'],Spam:['#FBE6E7','#A11F26'],Açık:['#FBE6E7','#A11F26'],İnceleniyor:['#FFF1D1','#6B4500'],Çözüldü:['var(--kb-basari-zemin, #E2F6D5)','var(--kb-basari-yazi, #163300)'],Bağlı:['var(--kb-basari-zemin, #E2F6D5)','var(--kb-basari-yazi, #163300)'],Hata:['#FBE6E7','#A11F26'],Duraklatıldı:['var(--kb-notr, #EDF0EA)','#454745']}[st]||['var(--kb-notr, #EDF0EA)','#454745']);
    const out={v:{[view]:true}};
    const AGS=db.agencies||[];
    const agOf=x=>AGS.find(g=>g.id===(x&&x.agencyId))||null;
    const agIni=g=>g?((g.short&&g.short.length<=3)?g.short:g.name.split(' ').map(w=>w[0]).slice(0,2).join('')).toLocaleUpperCase('tr'):'!';
    const bumpAg=(agencyId,k)=>{ if(agencyId) api.setDb('agencies',a=>(a||[]).map(g=>g.id===agencyId?{...g,newsBase:(g.newsBase||0)+k}:g)); };
    /* GERÇEK: işlem kayıtları sunucuda (log_admin); burada yalnız ekrandaki liste güncellenir */
    const logAct=(action,target,tn)=>api.setDb('logs',a=>[{who:(api.ben&&api.ben()||{}).ad||'Yönetici',action,target,ip:'—',time:'Şimdi',tone:tn||'gray'},...(a||[])]);
    /* GERÇEK: RSS kaynağı silinir; yerleşik ajans kaynağı (AA, İHA) durdurulur ve kimlik bilgileri silinir. Haberler ajans hesabında kalır (hiçbir haber silinmez). */
    const removeSource=(x,after)=>{ const ag=agOf(x), agName=ag?ag.name:'ajans', n=x.count||0;
      api.confirm(x.name+' kaldırılsın mı?',(x.system?'Kaynak durdurulur ve kimlik bilgileri silinir; yeni haber çekilmez.':'Bağlantı ve kimlik bilgileri silinir, yeni haber çekilmez.')+' Bu kaynaktan gelen '+n.toLocaleString('tr-TR')+' haber “'+agName+'” hesabında ve yayında kalır; hiçbir haber silinmez.','Kaynağı kaldır',async()=>{
        try{ const sb=api.sb(); for(const z of (x.sirlar||[])) await sgSirSil(sb,x.id,z.alan); if(x.system) await sgKaydet(sb,{id:x.id,etkin:false}); else await sgSil(sb,x.id);
          logAct('Kaynağı kaldırdı',x.name+' · haberler '+agName+' hesabında','red'); api.toast('success','Kaynak kaldırıldı','Haberler '+agName+' hesabında kalıyor.'); api.yenile(); after&&after(); }
        catch(e){ api.toast('error','Kaynak kaldırılamadı',hataMetni(e)); } }); };
    /* GERÇEK: "Şimdi çek" işçide bağlantı sınaması çalıştırır (işçi akışı dener, sonucu yazar) */
    const sinaKaynak=x=>{ if(s.fetching[x.id]) return; this.setState(st=>({fetching:{...st.fetching,[x.id]:true}}));
      sgSina(api.sb(),x.id,()=>{}).then(k=>{ const r=(k&&k.sonuc)||{}; if(r.ok) api.toast('success',x.name+' çalışıyor',r.sure_ms?r.sure_ms+' ms':''); else { const H=hataAcikla(r.kod,r.ileti); api.toast('error',x.name+': '+H.ne,H.yapilacak+' ('+H.kod+')'); } api.yenile(); },e=>api.toast('error','Sınanamadı',hataMetni(e)))
        .finally(()=>this.setState(st=>({fetching:{...st.fetching,[x.id]:false}}))); };

    { const MAX=15, now=Date.now(), st=s.scv||{}, isExp=n=>n.scMode==='date'&&!!n.showcaseUntil&&new Date(n.showcaseUntil).getTime()<now;
      const inSc=db.news.filter(n=>n.showcase&&n.status==='Yayında'), shown=inSc.filter(n=>!isExp(n)).slice(0,MAX), expired=inSc.filter(isExp);
      /* GERÇEK: vitrin admin_sabit_ayarla ile (en çok 15; süre sonu sunucuda) */
      const upd=(id,p)=>{ api.setDb('news',a=>a.map(x=>x.id===id?{...x,...p}:x)); const n={...(db.news.find(x=>x.id===id)||{}),...p};
        vitrinAyarla(api.sb(),id,!!n.showcase,n.scMode==='date'?n.showcaseUntil:null).catch(e=>{ api.toast('error','Vitrin güncellenemedi',hataMetni(e)); api.yenile(); }); };
      const move=(id,dir)=>{ const idx=shown.findIndex(x=>x.id===id), other=shown[idx+dir]; if(!other) return;
        api.setDb('news',arr=>{ const a=arr.slice(), i1=a.findIndex(x=>x.id===id), i2=a.findIndex(x=>x.id===other.id); [a[i1],a[i2]]=[a[i2],a[i1]]; return a; });
        const yeni=shown.slice(); [yeni[idx],yeni[idx+dir]]=[yeni[idx+dir],yeni[idx]];
        vitrinSirala(api.sb(),yeni).catch(e=>{ api.toast('error','Sıra kaydedilemedi',hataMetni(e)); api.yenile(); }); };
      const iso=ms=>{ const d=new Date(ms), p=x=>String(x).padStart(2,'0'); return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes()); };
      const DUR=[['none','Kaldırana kadar',0],['1d','24 saat',864e5],['1w','1 hafta',7*864e5],['1m','1 ay',30*864e5]], durP=k=>{ const d=DUR.find(x=>x[0]===k)||DUR[0]; return d[2]?{scMode:'date',showcaseUntil:iso(Date.now()+d[2])}:{scMode:'none',showcaseUntil:''}; };
      const left=n=>{ if(n.scMode!=='date'||!n.showcaseUntil) return {l:'Süresiz',bg:'var(--kb-notr, #EDF0EA)',fg:'var(--kb-ana, #163300)',soon:false}; const ms=new Date(n.showcaseUntil).getTime()-now, h=ms/36e5; const l=h<1?'1 saatten az':h<24?Math.round(h)+' saat kaldı':h<24*14?Math.round(h/24)+' gün kaldı':Math.round(h/24/7)+' hafta kaldı'; return {l,bg:h<24?'#FFF1D1':'var(--kb-yumusak, #E2F6D5)',fg:h<24?'#6B4E00':'var(--kb-ana, #163300)',soon:h<24}; };
      const fmtD=v=>{ const d=new Date(v); return d.toLocaleDateString('tr-TR',{day:'numeric',month:'short'}).replace('.','')+' '+d.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}); };
      const img=n=>n.cover||topic(n.topic).cover||'';
      const cur=Math.min(st.i||0,Math.max(0,shown.length-1)), H=shown[cur], mob=st.dev==='mob', sSet=p=>this.setState(x=>({scv:{...(x.scv||{}),...p}}));
      const editDur=(n,isNew)=>api.modal({title:isNew?'Yeniden vitrine ekle':'Vitrinde kalma süresi',body:'“'+n.title.slice(0,70)+'” süre dolunca vitrinden kendiliğinden kalkar; haber yayında kalır.',icon:'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',tone:'neutral',confirm:isNew?'Vitrine ekle':'Kaydet',
        fields:[{key:'d',label:'Süre',type:'select',value:isNew||n.scMode!=='date'?'Kaldırana kadar':'Tarih seç',options:['Kaldırana kadar','24 saat','1 hafta','1 ay','Tarih seç']},{key:'t',label:'Tarih seçtiysen · GG.AA.YYYY SS:DD',type:'text',value:n.scMode==='date'&&n.showcaseUntil&&!isNew?(()=>{ const d=new Date(n.showcaseUntil),p=x=>String(x).padStart(2,'0'); return p(d.getDate())+'.'+p(d.getMonth()+1)+'.'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes()); })():'',placeholder:'31.12.2026 18:00'}],
        onConfirm:v=>{ let p; if(v.d==='Tarih seç'){ const m=/^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2}))?$/.exec(String(v.t||'').trim()); if(!m) return {errors:{t:'Tarihi 31.12.2026 18:00 biçiminde yaz.'}}; const d=new Date(+m[3],+m[2]-1,+m[1],+(m[4]||23),+(m[5]||59)); if(isNaN(d)||d.getTime()<=Date.now()) return {errors:{t:'İleri bir tarih yaz.'}}; p={scMode:'date',showcaseUntil:iso(d.getTime())}; } else p=durP((DUR.find(x=>x[1]===v.d)||DUR[0])[0]);
          if(isNew&&shown.length>=MAX) return {errors:{d:'Vitrin dolu ('+MAX+' haber). Önce birini çıkar.'}}; upd(n.id,{showcase:true,...p}); api.toast('success',isNew?'Vitrine eklendi':'Süre güncellendi',p.scMode==='date'?fmtD(p.showcaseUntil)+' tarihine kadar':'Kaldırana kadar'); }});
      const A=st.add, aq=A?(A.q||'').trim().toLocaleLowerCase('tr'):'', aDur=A?(A.dur||'none'):'none';
      const cands=db.news.filter(n=>n.status==='Yayında'&&(!n.showcase||isExp(n))&&(!aq||n.title.toLocaleLowerCase('tr').includes(aq)));
      const soon=shown.filter(n=>left(n).soon).length;
      out.sc={has:shown.length>0,empty:!shown.length,total:shown.length,
        kpis:[['Vitrindeki haber',shown.length+' / '+MAX,shown.length>=MAX?'Vitrin dolu':(MAX-shown.length)+' yer boş',shown.length>=MAX?'#FFF1D1':'var(--kb-yumusak, #E2F6D5)'],['Süresi yaklaşan',String(soon),soon?'24 saat içinde kalkacak':'Yakında kalkacak haber yok',soon?'#FFF1D1':'var(--kb-notr-acik, #F6F7F4)'],['Süresiz',String(shown.filter(n=>n.scMode!=='date').length),'Sen kaldırana kadar kalır','var(--kb-notr-acik, #F6F7F4)']].map(([k,v,sx,bg])=>({k,v,s:sx,bg})),
        devs:[['desk','Masaüstü'],['mob','Mobil']].map(([k,label])=>({label,pick:()=>sSet({dev:k}),bg:(st.dev||'desk')===k?'var(--kb-ana, #163300)':'transparent',fg:(st.dev||'desk')===k?'#fff':'var(--kb-ana, #163300)'})),
        isMobile:mob,arrows:!mob&&shown.length>1,stagePad:mob?'20px 12px':'12px',heroMax:mob?'340px':'100%',ratio:mob?'3 / 2':'16 / 9',heroR:mob?'8px':'12px',
        hGap:mob?'6px':'8px',hPad:mob?'0 16px 16px':'0 112px 20px 16px',hFs:mob?'20px':'clamp(20px,2.6vw,30px)',hLh:mob?'22px':'1.2',hFw:mob?600:550,hLs:mob?'0':'-0.0375rem',
        h:H?{n:cur+1,title:H.title,img:img(H),color:topic(H.topic).color||'var(--kb-notr, #EDF0EA)',breaking:!!H.breaking,ini:String(db.settings.siteName||'').slice(0,1),src:(H.agency?((db.agencies||[]).find(g=>g.id===H.agency)||{}).short:'')||db.settings.siteName||'',comments:(H.comments||0).toLocaleString('tr-TR'),aria:(cur+1)+'. slayt, toplam '+shown.length}:{},
        prev:()=>sSet({i:(cur-1+shown.length)%shown.length}),next:()=>sSet({i:(cur+1)%shown.length}),
        dots:shown.map((n,i)=>({w:i===cur?'28px':'8px',c:i===cur?'var(--kb-ana, #163300)':'#C9CCC5',aria:(i+1)+'. habere git',pick:()=>sSet({i})})),
        listSub:shown.length?'Sıra, manşetin dönüş sırasıdır.':'Vitrine haber ekleyerek başla.',
        items:shown.map((n,i)=>{ const L=left(n); return {n:i+1,title:n.title,img:img(n),color:topic(n.topic).color||'var(--kb-notr, #EDF0EA)',cat:topic(n.topic).name,bg:i===cur?'var(--kb-acik, #F2FAEC)':'transparent',dLabel:L.l,dBg:L.bg,dFg:L.fg,upO:i===0?.35:1,downO:i===shown.length-1?.35:1,
          pick:()=>sSet({i}),dur:e=>{ e.stopPropagation(); editDur(n,false); },up:e=>{ e.stopPropagation(); if(i>0){ move(n.id,-1); if(cur===i) sSet({i:i-1}); else if(cur===i-1) sSet({i}); } },down:e=>{ e.stopPropagation(); if(i<shown.length-1){ move(n.id,1); if(cur===i) sSet({i:i+1}); else if(cur===i+1) sSet({i}); } },
          remove:e=>{ e.stopPropagation(); upd(n.id,{showcase:false,scMode:'none',showcaseUntil:''}); sSet({i:Math.max(0,Math.min(cur,shown.length-2))}); api.toast('success','Vitrinden çıkarıldı',n.title.slice(0,50)); }}; }),
        hasExpired:expired.length>0,expired:expired.map(n=>({title:n.title,meta:fmtD(n.showcaseUntil)+' tarihinde süresi doldu',renew:()=>editDur(n,true),drop:()=>upd(n.id,{showcase:false,scMode:'none',showcaseUntil:''})})),
        openAdd:()=>{ if(shown.length>=MAX) return api.toast('error','Vitrin dolu','En fazla '+MAX+' haber olabilir; önce birini çıkar'); sSet({add:{q:'',dur:'none'}}); },
        add:A?{open:true,q:A.q||'',onQ:e=>{ const q=e.target.value; sSet({add:{...A,q}}); clearTimeout(this.__va); if(q.trim().length>1) this.__va=setTimeout(()=>haberleriGetir({sb:api.sb(),cdn:((window.__KB_CONFIG||{}).cdnBase||'')},'yayinda',q.trim(),0,30).then(r=>api.setDb('news',a=>{ const m=new Map((a||[]).map(x=>[x.id,x])); r.satirlar.forEach(x=>{ if(!m.has(x.id)) m.set(x.id,x); }); return [...m.values()]; })).catch(()=>{}),350); },close:()=>sSet({add:null}),stop:e=>e.stopPropagation(),
          durs:DUR.map(([k,label])=>({label,pick:()=>sSet({add:{...A,dur:k}}),bg:aDur===k?'var(--kb-ana, #163300)':'#fff',fg:aDur===k?'#fff':'var(--kb-ana, #163300)',bd:aDur===k?'var(--kb-ana, #163300)':'#C9CCC5'})),
          rows:cands.slice(0,30).map(n=>({title:n.title,img:img(n),color:topic(n.topic).color||'var(--kb-notr, #EDF0EA)',meta:topic(n.topic).name+' · '+n.date+(n.views==null?'':' · '+n.views.toLocaleString('tr-TR')+' okunma'),bBg:'var(--kb-vurgu, #9FE870)',bLabel:'Ekle',add:()=>{ if(shown.length>=MAX) return api.toast('error','Vitrin dolu','En fazla '+MAX+' haber'); upd(n.id,{showcase:true,...durP(aDur)}); api.toast('success','Vitrine eklendi',(DUR.find(x=>x[0]===aDur)||DUR[0])[1]+' · '+n.title.slice(0,40)); }})),
          none:!cands.length,noneTxt:aq?'“'+A.q.trim()+'” için yayında haber bulunamadı.':'Yayındaki tüm haberler zaten vitrinde.',foot:shown.length+' / '+MAX+' haber vitrinde'}:{open:false,durs:[],rows:[]}};
    }

    const colors={Yeşil:'var(--kb-vurgu, #9FE870)',Turuncu:'#FFC091',Mavi:'#A0E1E1',Pembe:'#FFD7EF',Sarı:'#FFEB69'};
    out.topics=db.topics.filter(t=>!t.parent||!db.topics.some(x=>x.id===t.parent)).map(t=>({...t,slug:t.slug||t.id,desc:t.desc||'Açıklama eklenmemiş.',cover:t.cover||'',count:db.news.filter(n=>n.topic===t.id).length+t.count, countLabel:(db.news.filter(n=>n.topic===t.id).length+t.count).toLocaleString('tr-TR')+' haber'+(db.topics.some(x=>x.parent===t.id)?' · '+db.topics.filter(x=>x.parent===t.id).length+' alt kategori':''),
      tags:[t.inMenu!==false?{l:'Menüde',bg:'var(--kb-yumusak, #E2F6D5)',fg:'var(--kb-ana, #163300)'}:{l:'Menüde gizli',bg:'var(--kb-notr, #EDF0EA)',fg:'#454745'},...(t.home?[{l:'Ana sayfa',bg:'var(--kb-notr, #EDF0EA)',fg:'var(--kb-ana, #163300)'}]:[]),...(t.app?[{l:'Uygulama',bg:'var(--kb-notr, #EDF0EA)',fg:'var(--kb-ana, #163300)'}]:[]),...(t.parent?[{l:'Alt kategori',bg:'#FFF1D1',fg:'#6B4500'}]:[])],
      edit:()=>api.go('topics',t.id),
      /* GERÇEK: haberler önce seçilen kategoriye taşınır (admin_kategori_tasi), sonra silinir */
      del:e=>{ e&&e.stopPropagation&&e.stopPropagation(); const n=Number(t.count||0), others=db.topics.filter(x=>x.id!==t.id);
        if(!n) return api.confirm(t.name+' silinsin mi?','','Sil',()=>{ api.setDb('topics',a=>a.filter(x=>x.id!==t.id).map(x=>x.parent===t.id?{...x,parent:''}:x)).then(()=>api.toast('success','Kategori silindi'),()=>{}); });
        if(!others.length) return api.toast('error','Son kategori silinemez','Önce başka bir kategori ekle');
        api.modal({title:t.name+' silinsin mi?',body:n.toLocaleString('tr-TR')+' haber seçtiğin kategoriye taşınır. Bu işlem geri alınamaz.',icon:I.trash,tone:'danger',confirm:'Taşı ve sil',fields:[{key:'to',label:'Haberler nereye taşınsın?',type:'select',value:others[0].name,options:others.map(x=>x.name)}],
          onConfirm:v=>{ const to=others.find(x=>x.name===v.to)||others[0]; api.rpc('admin_kategori_tasi',{p_kaynak:t.id,p_hedef:to.id}).then(k=>api.setDb('topics',a=>a.filter(x=>x.id!==t.id).map(x=>x.parent===t.id?{...x,parent:''}:x)).then(()=>api.toast('success','Kategori silindi',Number(k||0).toLocaleString('tr-TR')+' haber '+to.name+' altına taşındı'),()=>{})).catch(er=>{ api.toast('error','Taşınamadı',hataMetni(er)); api.yenile(); }); }}); }}));
    out.newTopic=()=>api.go('topics','new');
    out.tpList=true; out.tp={open:false,d:{}}; out.pp=s.ted?this.place(s.ted.d,s.ted.id):{nav:[],drop:[],rows:[]};
    if(s.ted&&s.ted.id&&view==='topics'&&db.topics.some(x=>x.id===s.ted.id)){ const T=s.ted, d=T.d, t=db.topics.find(x=>x.id===T.id), idx=db.topics.indexOf(t), domain=(db.settings&&db.settings.domain)||(typeof window!=='undefined'&&window.__KB_CONFIG&&String(window.__KB_CONFIG.siteUrl||'').replace(/^https?:\/\//,'').replace(/\/.*$/,''))||'';
      /* GERÇEK: sayılar ve okunma serisi sunucudan (admin_kategori_istatistik) */
      const KI=(db.konuIst||{})[t.id]||{}, ns=[], hist=Number(KI.toplam??t.count??0), total=hist;
      const by=st=>({Yayında:Number(KI.yayinda||0),'Onay bekliyor':Number(KI.bekleyen||0),Taslak:Number(KI.taslak||0)})[st]||0, pub=by('Yayında');
      const fmt=n=>n>=1e6?(n/1e6).toFixed(1).replace('.',',')+' Mn':n>=1e4?(n/1e3).toFixed(1).replace('.',',')+' B':n.toLocaleString('tr-TR');
      const liveV=ns.reduce((a,n)=>a+(+n.views||0),0), base=total?total*34+liveV/30:0;
      const series=((KI.gunluk||[]).map(x=>Number(x.n||0))).concat(Array(30).fill(0)).slice(0,30);
      const rng=s.tpRange||7, sl=series.slice(-rng), mx=Math.max(1,...sl), sum=a=>a.reduce((x,y)=>x+y,0), v30=sum(series), v7=sum(series.slice(-7)), p7=sum(series.slice(-14,-7)), tr=p7?Math.round((v7-p7)/p7*100):0;
      const DAY=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
      const coms=Number(KI.yorum||0), subs=Number(KI.abone||0), wk=Number(KI.son2gun||0);
      const dirty=JSON.stringify(d)!==JSON.stringify(T.orig||d);
      const slug=d.slug||'', dup=db.topics.some(x=>x.id!==t.id&&(x.slug||x.id)===slug);
      const kids=db.topics.filter(x=>x.parent===t.id), others=db.topics.filter(x=>x.id!==t.id);
      /* GERÇEK (yama 312): bildirim konusu, RSS akışı ve yorum varsayılanı kategoride saklanır */ const tg=(k,label,desc)=>({label,desc:'',on:d[k]!==false,track:d[k]!==false?'var(--kb-ana, #163300)':'#C9CCC5',x:d[k]!==false?'20px':'0px',fn:()=>this.tedSet({[k]:d[k]===false})});
      const wr={}; ns.forEach(n=>{ const a=n.author?db.authors.find(x=>x.id===n.author):null, g=!a&&n.agency?(db.agencies||[]).find(x=>x.id===n.agency):null, key=a?a.id:g?g.id:'_'; if(!wr[key]) wr[key]={name:a?a.name:g?(g.short||g.name):'İmzasız',kind:a?(a.role||'Yazar'):g?'Ajans':'',bg:(a&&a.color)||(g&&g.color)||'var(--kb-notr, #EDF0EA)',n:0}; wr[key].n++; });
      /* GERÇEK: bütün haberler sunucuda taşınır (silmeden), sonra sayılar yeniden okunur */
      const moveNews=(to)=>api.rpc('admin_kategori_tasi',{p_kaynak:t.id,p_hedef:to}).then(k=>{ api.yenile(); return k; },e=>{ api.toast('error','Haberler taşınamadı',hataMetni(e)); throw e; });
      const sib=db.topics.filter(x=>(x.parent||'')===(t.parent||'')), sIdx=sib.findIndex(x=>x.id===t.id);
      const swapIn=(id,dir,quiet)=>{ api.setDb('topics',a=>{ const me=a.find(x=>x.id===id); const ss=a.filter(x=>(x.parent||'')===(me.parent||'')); const i=ss.findIndex(x=>x.id===id), o=ss[i+dir]; if(!o) return a; const b=[...a], ia=b.indexOf(me), ib=b.indexOf(o); [b[ia],b[ib]]=[b[ib],b[ia]]; return b; }); if(!quiet) api.toast('success','Menü sırası güncellendi'); };
      const swap=dir=>{ if(sIdx+dir<0||sIdx+dir>=sib.length) return; swapIn(t.id,dir); };
      const cntOf=x=>Number(x.count||0), par=t.parent?db.topics.find(x=>x.id===t.parent):null, kidsTotal=kids.reduce((a,x)=>a+cntOf(x),0);
      const movable=db.topics.filter(x=>x.id!==t.id&&!x.parent&&!db.topics.some(y=>y.parent===x.id));
      const Q=(label,icon,fn,tone)=>({label,icon,fn,bg:tone==='red'?'#FBE6E7':tone==='lime'?'var(--kb-vurgu, #9FE870)':'var(--kb-notr, #EDF0EA)',fg:tone==='red'?'#A11F26':'var(--kb-ana, #163300)'});
      const url=domain+'/'+(t.slug||t.id);
      const del=()=>{ if(db.topics.length<2) return api.toast('error','Son kategori silinemez','Önce başka bir kategori ekle'); if(!total) return api.confirm(t.name+' silinsin mi?','','Sil',()=>{ api.setDb('topics',a=>a.filter(x=>x.id!==t.id).map(x=>x.parent===t.id?{...x,parent:''}:x)); api.toast('success','Kategori silindi',t.name); api.go('topics'); });
        api.modal({title:t.name+' silinsin mi?',body:total.toLocaleString('tr-TR')+' haber seçtiğin kategoriye taşınır. Bu işlem geri alınamaz.',icon:I.trash,tone:'danger',confirm:'Taşı ve sil',fields:[{key:'to',label:'Haberler nereye taşınsın?',type:'select',value:others[0].name,options:others.map(x=>x.name)}],onConfirm:v=>{ const to=others.find(x=>x.name===v.to)||others[0]; moveNews(to.id).then(k=>api.setDb('topics',a=>a.filter(x=>x.id!==t.id).map(x=>x.parent===t.id?{...x,parent:''}:x)).then(()=>{ api.toast('success','Kategori silindi',Number(k||0).toLocaleString('tr-TR')+' haber '+to.name+' altına taşındı'); api.go('topics'); },()=>{}),()=>{}); }}); };
      out.tpList=false;
      out.tp={open:true,d,name:d.name||t.name,url,dirty,padB:dirty?'96px':'24px',
        tags:[d.inMenu?{l:'Menüde',bg:'var(--kb-vurgu, #9FE870)',fg:'var(--kb-ana, #163300)'}:{l:'Menüde gizli',bg:'rgba(255,255,255,.94)',fg:'#454745'},...(d.home?[{l:'Ana sayfada',bg:'rgba(255,255,255,.94)',fg:'var(--kb-ana, #163300)'}]:[]),...(d.app?[{l:'Uygulamada',bg:'rgba(255,255,255,.94)',fg:'var(--kb-ana, #163300)'}]:[]),...(d.parent?[{l:'Alt kategori · '+((db.topics.find(x=>x.id===d.parent)||{}).name||''),bg:'#FFF1D1',fg:'#6B4500'}]:[])],
        quick:[Q('Haber ekle',I.plus||'M12 5v14M5 12h14',()=>api.go('newsNew'),'lime'),Q('Haberleri gör',I.news||'M5 5h14v14H5zM8 9h8M8 13h8',()=>api.go('news')),Q('Bağlantıyı kopyala','M9 9h11v11H9zM5 15V4h11',()=>{ try{navigator.clipboard.writeText('https://'+url);}catch(e){} api.toast('success','Bağlantı kopyalandı','https://'+url); }),
          Q('Haberleri taşı','M4 8h13l-3-3M20 16H7l3 3',()=>{ if(!total) return api.toast('error','Taşınacak haber yok'); if(!others.length) return api.toast('error','Başka kategori yok'); api.modal({title:'Haberleri taşı',body:t.name+' altındaki '+total.toLocaleString('tr-TR')+' haber seçtiğin kategoriye geçer. Kategori boş olarak kalır.',icon:'M4 8h13l-3-3M20 16H7l3 3',tone:'neutral',confirm:'Taşı',fields:[{key:'to',label:'Hedef kategori',type:'select',value:others[0].name,options:others.map(x=>x.name)}],onConfirm:v=>{ const to=others.find(x=>x.name===v.to)||others[0]; moveNews(to.id).then(k=>api.toast('success','Haberler taşındı',Number(k||0).toLocaleString('tr-TR')+' haber → '+to.name),()=>{}); }}); }),
          Q('Sil',I.trash,del,'red')],
        kpis:[['Toplam haber',total.toLocaleString('tr-TR'),kids.length?'Alt kategorilerle '+(total+kidsTotal).toLocaleString('tr-TR'):wk?'Son 2 günde +'+wk:'Son 2 günde yeni yok',wk?'var(--kb-basari, #2F7D1E)':'#6A6C6A'],['Yayında',pub.toLocaleString('tr-TR'),total?'%'+Math.round(pub/total*100)+' yayında':'—','#6A6C6A'],['30 günlük okunma',fmt(v30),(tr>=0?'↑ %':'↓ %')+Math.abs(tr)+' · haftalık',tr>=0?'var(--kb-basari, #2F7D1E)':'#A11F26'],['Yorum',fmt(coms),total?'Haber başına '+(coms/total).toFixed(1).replace('.',','):'—','#6A6C6A'],['Bülten abonesi',subs.toLocaleString('tr-TR'),'Bu kategoriyi seçenler','#6A6C6A'],['Alt kategori',String(kids.length),kids.length?kids.map(x=>x.name).join(', '):'Yok','#6A6C6A']].map(([k,v,sx,sc],i)=>({k,v,s:sx,sc,bg:i===0?t.color:'var(--kb-notr-acik, #F6F7F4)'})),
        chartSub:'Son '+rng+' gün · '+fmt(sum(sl))+' okunma · günlük ortalama '+fmt(Math.round(sum(sl)/rng)),
        ranges:[[7,'7 gün'],[30,'30 gün']].map(([k,label])=>({label,pick:()=>this.setState({tpRange:k}),bg:rng===k?'var(--kb-ana, #163300)':'transparent',fg:rng===k?'#fff':'var(--kb-ana, #163300)'})),
        barGap:rng===7?'12px':'4px',
        bars:sl.map((v,i)=>{ const dt=new Date(Date.now()-(rng-1-i)*864e5), last=i===rng-1; return {h:Math.max(3,Math.round(v/mx*100))+'%',c:last?'var(--kb-ana, #163300)':'var(--kb-vurgu, #9FE870)',l:rng===7?DAY[dt.getDay()]:(i%5===4||i===0?String(dt.getDate()):''),tip:dt.toLocaleDateString('tr-TR',{day:'numeric',month:'long'})+' · '+v.toLocaleString('tr-TR')+' okunma'}; }),
        states:[['Yayında',pub,'var(--kb-basari, #2F7D1E)'],['Onay bekliyor',by('Onay bekliyor'),'#DF8700'],['Planlandı',by('Planlandı'),'#2E8A93'],['Taslak',by('Taslak'),'#868685']].map(([k,v,c])=>({k,v:v.toLocaleString('tr-TR'),c,w:(total?Math.max(v?2:0,Math.round(v/total*100)):0)+'%'})),
        stateNote:by('Onay bekliyor')?by('Onay bekliyor')+' haber onayını bekliyor.':'Onay bekleyen haber yok.',
        top:(KI.en_cok||[]).map((n,i)=>({rank:i+1,title:n.baslik,meta:(n.yazar?n.yazar+' · ':'')+(n.tarih?new Date(n.tarih).toLocaleDateString('tr-TR',{day:'numeric',month:'short'}):'')+' · '+Number(n.yorum||0)+' yorum',views:fmt(+n.okuma||0),open:()=>api.go('newsDetail',n.id)})),
        noTop:!(KI.en_cok||[]).length, allNews:()=>api.go('news'), addNews:()=>api.go('newsNew'),
        writers:(KI.yazanlar||[]).map(w=>({name:w.ad,kind:w.tur==='yazar'?'Yazar':w.tur==='ajans'?'Ajans':'',bg:(db.authors.find(a=>a.id===w.id)||db.agencies.find(g=>g.id===w.id)||{}).color||'var(--kb-notr, #EDF0EA)',l:this.initials(w.ad),n:w.n+' haber'})), noWriters:!(KI.yazanlar||[]).length,
        nameBd:T.err==='name'?'#CB272F':'#C9CCC5', nameErr:T.err==='name', nameMsg:'Kategori adı boş olamaz.',
        slugBd:dup||T.err==='slug'?'#CB272F':'#C9CCC5', slugC:dup||T.err==='slug'?'#CB272F':'#6A6C6A', slugMsg:!slug?'Bağlantı boş olamaz.':dup?'Bu bağlantı başka bir kategoride kullanılıyor.':slug!==(t.slug||t.id)?'Eski adres ('+(t.slug||t.id)+') yeni adrese kalıcı yönlendirilir.':'Yalnızca küçük harf, rakam ve tire.',
        descN:(d.desc||'').length+' / 200',
        parents:[{id:'',name:'Yok (ana kategori)'},...others.filter(x=>x.parent!==t.id).map(x=>({id:x.id,name:x.name}))], parentNote:kids.length?'Alt kategorisi olan bir kategori ('+kids.map(x=>x.name).join(', ')+') üstüne başka kategori alırsa menü iki seviyeyi geçer; alt kategorileri seçilemez.':'Alt kategoriler menüde üst kategorinin altında açılır.',
        toggles:[tg('inMenu','Menüde göster','Sitenin üst menüsünde yer alır.'),tg('home','Ana sayfada blok','Ana sayfada bu kategoriye ait bir bölüm açılır.'),tg('app','Mobil uygulamada sekme','Uygulamanın üst sekmelerinde görünür.'),tg('push','Bildirim konusu','Okurlar bu kategori için bildirim açabilir.'),tg('rss','RSS akışı',url+'/rss adresinde yayınlanır.'),tg('comments','Yorumlar açık','Bu kategorideki yeni haberlerde varsayılan.')],
        orderTxt:(par?par.name+' altında ':'Ana menüde ')+(sIdx+1)+'. sırada · '+sib.length+' kategori içinde. Hemen uygulanır.', up:()=>swap(-1), down:()=>swap(1), upO:sIdx===0?.35:1, downO:sIdx===sib.length-1?.35:1,
        isTop:!par&&!d.parent, isKid:!!par, parentName:par?par.name:'', openParent:()=>par&&api.go('topics',par.id),
        kidsSub:kids.length?kids.length+' alt kategori · '+kidsTotal.toLocaleString('tr-TR')+' haber. Menüde '+t.name+' başlığının altında açılır.':'Menüde bu kategorinin altında açılan başlıklar.',
        kids:kids.map((k,i)=>({name:k.name,color:k.color,cover:k.cover||'',sub:cntOf(k).toLocaleString('tr-TR')+' haber'+(k.inMenu===false?' · menüde gizli':''),open:()=>api.go('topics',k.id),up:()=>swapIn(k.id,-1),down:()=>swapIn(k.id,1),upO:i===0?.35:1,downO:i===kids.length-1?.35:1,detach:()=>api.confirm(k.name+' ana kategori olsun mu?','','Ana kategori yap',()=>{ api.setDb('topics',a=>a.map(x=>x.id===k.id?{...x,parent:''}:x)); api.toast('success',k.name+' artık ana kategori'); },'neutral')})), noKids:!kids.length,
        addKid:()=>{ if(dirty) return api.toast('error','Önce değişiklikleri kaydet'); this._np=t.id; api.go('topics','new'); },
        moveIn:()=>{ if(!movable.length) return api.toast('error','Taşınabilecek kategori yok','Alt kategorisi olan kategoriler başka bir kategorinin altına alınamaz'); api.modal({title:'Var olan kategoriyi taşı',body:'Seçtiğin kategori '+t.name+' altına alınır. Haberleri ve adresi değişmez.',icon:'M4 8h13l-3-3M20 16H7l3 3',tone:'neutral',confirm:'Taşı',fields:[{key:'k',label:'Kategori',type:'select',value:movable[0].name,options:movable.map(x=>x.name)}],onConfirm:v=>{ const k=movable.find(x=>x.name===v.k)||movable[0]; api.setDb('topics',a=>a.map(x=>x.id===k.id?{...x,parent:t.id}:x)); api.toast('success',k.name+' taşındı',t.name+' altında'); }}); },
        seoTN:(d.seoTitle||'').length+' / 60', seoTC:(d.seoTitle||'').length>60?'#CB272F':'#6A6C6A', seoDN:(d.seoDesc||'').length+' / 160', seoDC:(d.seoDesc||'').length>160?'#CB272F':'#6A6C6A',
        onFile:e=>{ const f=e.target.files&&e.target.files[0]; e.target.value=''; if(!f) return; this.kapakYukle(f); },
        delNote:(total?total.toLocaleString('tr-TR')+' haberi başka bir kategoriye taşıman istenir.':'Bu kategoride haber yok; menüden, ana sayfadan ve uygulamadan kalkar.')+(kids.length?' '+kids.length+' alt kategorisi ('+kids.map(x=>x.name).join(', ')+') silinmez, ana kategori olur.':''), del,
        reset:()=>this.setState(x=>({ted:{...x.ted,d:{...x.ted.orig},err:false}}))};
    }

    if(s.ted){ const T=s.ted, d=T.d, domain=(db.settings&&db.settings.domain)||(typeof window!=='undefined'&&window.__KB_CONFIG&&String(window.__KB_CONFIG.siteUrl||'').replace(/^https?:\/\//,'').replace(/\/.*$/,''))||'', site=(db.settings&&db.settings.siteName)||'';
      const tg=(k,label,desc)=>({label,desc:'',on:d[k]!==false,track:d[k]!==false?'var(--kb-ana, #163300)':'#C9CCC5',x:d[k]!==false?'20px':'0px',fn:()=>this.tedSet({[k]:d[k]===false})});
      out.ted={open:!T.id,d,err:T.err,/* 66: kapak yüklenirken önizlemede dönen işaret */yukleniyor:!!s.kapakYuk,heading:T.id?'Kategoriyi düzenle':'Yeni kategori',saveLabel:T.id?'Kaydet':'Kategoriyi ekle',domain,nameBd:T.err==='name'?'#CB272F':'#C9CCC5',
        close:this.closeTed,save:this.saveTed,
        onName:e=>{ const v=e.target.value; this.tedSet(T.autoSlug?{name:v,slug:this.slug(v)}:{name:v}); },
        onSlug:e=>this.setState(x=>({ted:{...x.ted,autoSlug:false,d:{...x.ted.d,slug:this.slug(e.target.value)}}})),
        onDesc:e=>this.tedSet({desc:e.target.value}),onParent:e=>this.tedSet({parent:e.target.value}),
        onSeoTitle:e=>this.tedSet({seoTitle:e.target.value}),onSeoDesc:e=>this.tedSet({seoDesc:e.target.value}),
        seoPh:(d.name||'Kategori')+' haberleri — '+site, seoT:d.seoTitle||((d.name||'Kategori')+' haberleri — '+site), seoD:d.seoDesc||d.desc||'Arama sonuçlarında görünen açıklama.',
        onFile:e=>{ const f=e.target.files&&e.target.files[0]; e.target.value=''; if(!f) return; this.kapakYukle(f); },
        gallery:[1,2,3,5,7,9].map(n=>{ const src='/assets/bg/t'+n+'.jpg'; return {src,ring:d.cover===src?'var(--kb-ana, #163300)':'transparent',pick:()=>this.hazirKapak(src)}; }),
        colors:['#9FE870','#FFC091','#A0E1E1','#FFD7EF','#FFEB69','#E2F6D5'].map(k=>({c:k,ring:d.color===k?'#0E0F0C':'transparent',pick:()=>this.tedSet({color:k})})),
        parents:[{id:'',name:'Yok (ana kategori)'},...db.topics.filter(x=>x.id!==T.id).map(x=>({id:x.id,name:x.name}))],
        toggles:[tg('inMenu','Menüde göster','Sitenin üst menüsünde yer alır'),tg('home','Ana sayfada blok','Ana sayfada bu kategoriye ait bir bölüm açılır'),tg('app','Mobil uygulamada sekme','Uygulamanın üst sekmelerinde görünür')]};
      out.wz={stp:{dots:[]},parents:[],toggles:[],sum:[]}; if(!T.id)
      { const st=T.step||1, others=db.topics, slug=d.slug||'', dupS=others.some(x=>(x.slug||x.id)===slug), dupN=!!d.name.trim()&&others.some(x=>x.name.toLocaleLowerCase('tr')===d.name.trim().toLocaleLowerCase('tr'));
        const setStep=n=>this.setState(x=>({ted:{...x.ted,step:n,err:false}}));
        const tg2=(k,label,desc)=>({label,desc,on:d[k]!==false,track:d[k]!==false?'var(--kb-ana, #163300)':'#C9CCC5',x:d[k]!==false?'20px':'0px',fn:()=>this.tedSet({[k]:d[k]===false})});
        const tops=others.filter(x=>!x.parent), pn=(others.find(x=>x.id===d.parent)||{}).name;
        const vis=[d.inMenu&&'Menü',d.home&&'Ana sayfa',d.app&&'Uygulama',d.push&&'Bildirim',d.rss&&'RSS',d.comments&&'Yorumlar'].filter(Boolean);
        const TT=[['Kategorinin adı ne olsun?','Okurların menüde göreceği ad. Bağlantıyı senin için hazırlarız.'],['Nasıl görünsün?','Bir renk ve kapak seç. Kategori sayfasında ve kartlarda kullanılır.'],['Nerede yer alsın?','Hepsini sonradan kategori sayfasından değiştirebilirsin.'],['Her şey hazır','Bir göz at; onaylayınca kategori hemen açılır.']];
        out.wz={stp:this.dots(['Ad','Görünüm','Yerleşim','Özet'],st,false),canBack:st>1,icon:'/assets/3d/'+['target','puzzle','globe','heart'][st-1]+'.webp',s1:st===1,s2:st===2,s3:st===3,s4:st===4,stepTxt:'Adım '+st+' / 4',title:TT[st-1][0],sub:TT[st-1][1],
          dots:[1,2,3,4].map(i=>({c:i<=st?'var(--kb-ana, #163300)':'var(--kb-notr-koyu, #E2E7DD)'})),
          back:()=>st>1?setStep(st-1):this.closeTed(), backLabel:st>1?'Geri':'Kapat', backIcon:'M15 6l-6 6 6 6',
          nameBd:T.err==='name'||dupN?'#CB272F':'#C9CCC5', nameErr:T.err==='name'||dupN, nameMsg:dupN?'Bu adda bir kategori zaten var.':'Kategori adını yaz.',
          slugBd:(slug&&dupS)||T.err==='slug'?'#CB272F':'#C9CCC5', slugC:(slug&&dupS)||T.err==='slug'?'#CB272F':'#6A6C6A', slugMsg:slug&&dupS?'Bu bağlantı başka bir kategoride kullanılıyor.':T.err==='slug'?'Bağlantı boş olamaz.':'Addan otomatik üretilir; istersen değiştir. Küçük harf, rakam ve tire.',
          descN:(d.desc||'').length+' / 200', nameShow:d.name.trim()||'Yeni kategori', url:domain+'/'+(slug||'kategori'),
          onFile:e=>{ const f=e.target.files&&e.target.files[0]; e.target.value=''; if(!f) return; this.kapakYukle(f); },
          parents:[{id:'',name:'Ana kategori'},...tops.map(x=>({id:x.id,name:x.name+' altında'}))].map(p=>({name:p.name,pick:()=>this.tedSet({parent:p.id}),bg:d.parent===p.id?'var(--kb-ana, #163300)':'#fff',fg:d.parent===p.id?'#fff':'var(--kb-ana, #163300)',bd:d.parent===p.id?'var(--kb-ana, #163300)':'#C9CCC5'})),
          parentNote:d.parent?'Menüde '+pn+' başlığının altında açılır.':'Menüde kendi başlığıyla yer alır.',
          toggles:[tg2('inMenu','Menüde göster','Sitenin üst menüsünde yer alır.'),tg2('home','Ana sayfada blok','Ana sayfada bu kategoriye ait bir bölüm açılır.'),tg2('app','Mobil uygulamada sekme','Uygulamanın üst sekmelerinde görünür.'),tg2('push','Bildirim konusu','Okurlar bu kategori için bildirim açabilir.'),tg2('rss','RSS akışı',domain+'/'+(slug||'kategori')+'/rss adresinde yayınlanır.'),tg2('comments','Yorumlar açık','Bu kategorideki yeni haberlerde varsayılan.')],
          sum:[['Ad',d.name.trim(),1],['Bağlantı',domain+'/'+slug,1],['Menüdeki yeri',d.parent?pn+' altında':'Ana kategori',3],['Görünürlük',vis.length?vis.join(' · '):'Hiçbir yerde görünmüyor',3]].map(([k,v,n])=>({k,v,edit:()=>setStep(n)})),
          seoTN:(d.seoTitle||'').length+' / 60', seoTC:(d.seoTitle||'').length>60?'#CB272F':'#6A6C6A', seoDN:(d.seoDesc||'').length+' / 160', seoDC:(d.seoDesc||'').length>160?'#CB272F':'#6A6C6A',
          nextLabel:st===4?'Kategoriyi oluştur':'Devam',
          next:()=>{ if(st===1){ if(!d.name.trim()||dupN){ this.setState(x=>({ted:{...x.ted,err:'name'}})); return; } if(!slug||dupS){ this.setState(x=>({ted:{...x.ted,err:'slug'}})); return; } return setStep(2); } if(st<4) return setStep(st+1); this.saveTed(); }};
      }
    } else { out.ted={open:false,d:{}}; out.wz={stp:{dots:[]},parents:[],toggles:[],sum:[]}; }

    out.swAgency=String(this.props.rid||'').startsWith('agency:')?String(this.props.rid).slice(7):'';
    out.swClose=()=>api.go('services');
    /* GERÇEK: kaynak sihirbazda kaydedilir (saglayicilar); burada yalnız kayıt satırı, bildirim ve yenileme */
    out.swDone=r=>{ logAct('Kaynak bağladı',r.name+' · '+r.agencyName+' hesabına','green');
      api.toast('success','Kaynak bağlandı',r.name+' · “'+(r.agencyByline||r.agencyName)+'” imzasıyla'); api.yenile();
      return {sourceId:r.sourceId,agencyId:r.agencyId}; };

    /* GERÇEK: kaynak ayrıntısı — sağlayıcı (saglayicilar), istatistik admin_saglayici_istatistik, eşleştirme category_mappings (ajansın kaynağı için) */
    if(view==='sourceDetail'){ const x=db.sources.find(y=>y.id===this.props.rid)||db.sources[0];
      if(!x){ out.sd={stats:[],bars:[],items:[],pub:[],freq:[],prio:[],toggles:[],mapChips:[],creds:[]}; }
      else {
      const [sBg,sFg]=tone(x.status), f=s.fetching[x.id], cfg=x.cfg||{}, on=x.active, ag=agOf(x), lg=(ag&&ag.logo)||x.logo||katalogLogosu(x.id,x.provider), isAA=x.provider==='aa', isIHA=x.provider==='iha', isRSS=x.provider==='rss';
      const sb=api.sb(), SEM=SG_SEMA[x.provider]||{sirlar:[],ayarlar:[]};
      if(!s.srcIst||s.srcIst.id!==x.id){ if(this.__srcIstId!==x.id){ this.__srcIstId=x.id; setTimeout(()=>{ sb.rpc('admin_saglayici_istatistik',{p_id:x.id,p_gun:1}).then(r=>this.setState({srcIst:{id:x.id,v:r.data||{}}}),()=>this.setState({srcIst:{id:x.id,v:{}}}));
        /* 36: ajans kimliği ajans listesinden (ekip izni) ya da kaynağın kısa adından; eşleme listesi 200 satıra kadar */
        (async()=>{ let kid=x.agencyId; if(!kid&&x.agencySlug){ const r0=await sb.from('sources').select('id').eq('slug',x.agencySlug).maybeSingle(); kid=r0&&r0.data?String(r0.data.id):''; }
          if(!kid) return this.setState({srcMap:{id:x.id,rows:[]}});
          const r=await sb.from('category_mappings').select('id,raw_ust,raw_kategori,raw_field,raw_value,category_id,hit_count').eq('source_id',kid).not('raw_field','is',null).order('hit_count',{ascending:false}).order('raw_value',{ascending:true}).limit(200);
          if(r.error) throw r.error; this.setState({srcMap:{id:x.id,rows:r.data||[]}}); })().catch(()=>this.setState({srcMap:{id:x.id,rows:[],hata:true}})); },0); } }
      const IST=(s.srcIst&&s.srcIst.id===x.id&&s.srcIst.v)||{}, OZ=IST.ozet||{}, HB=IST.haber||{}, MAPR=(s.srcMap&&s.srcMap.id===x.id&&s.srcMap.rows)||[];
      const changeAgency=()=>{ if(!isRSS) return;
        const opts=AGS.filter(g=>g.kind!=='house'&&g.status!=='Arşivlendi'&&(!ag||g.id!==ag.id));
        if(!opts.length){ api.modal({title:'Başka ajans hesabı yok',body:'',icon:I.agency,tone:'neutral',confirm:'Ajans hesabı oluştur',onConfirm:()=>{ setTimeout(()=>api.agencyModal(null),260); }}); return; }
        api.modal({title:'Ajans hesabını değiştir',body:'Önceki haberler eski hesapta kalır.',icon:I.agency,tone:'neutral',confirm:'Değiştir',
          fields:[{key:'to',label:'Yeni ajans hesabı',type:'select',options:opts.map(g=>g.name),value:opts[0].name,required:true}],
          onConfirm:v=>{ const to=opts.find(g=>g.name===v.to); if(!to) return {errors:{to:'Bir hesap seç.'}};
            sgKaydet(sb,{id:x.id,kaynak_slug:to.slug}).then(()=>{ logAct('Kaynağın ajansını değiştirdi',x.name+' → '+to.name,'amber'); api.toast('success','Ajans hesabı değişti',x.name+' → '+to.name+' · eski haberler '+(ag?ag.name:'önceki')+' hesabında'); api.yenile(); },e=>api.toast('error','Değiştirilemedi',hataMetni(e))); }}); };
      const saat=((IST.saatlik)||[]).slice(-24), smx=Math.max(1,...saat.map(h=>Number(h.oge||0)));
      const bars=saat.map(h=>({h:Math.max(2,Math.round(Number(h.oge||0)/smx*100))+'%',c:Number(h.hata||0)?'#FFC091':'var(--kb-vurgu, #9FE870)',t:String(h.saat||'').slice(11,16)+' · '+Number(h.oge||0)+' haber'+(h.hata?' · '+h.hata+' hata':'')}));
      const bugun=(HB.gunluk||[]).slice(-1)[0]||{};
      const DURUM={published:['Yayında','Onaylı'],pending_review:['Onay bekliyor','Bekliyor'],draft:['Taslak','Duraklatıldı'],archived:['Arşiv','Duraklatıldı']};
      const items=(HB.son||[]).slice(0,6).map(n=>{ const [st,tn]=DURUM[n.durum]||[n.durum||'—','Duraklatıldı'], [b2,f2]=tone(tn); return {p:'HABER',pBg:'var(--kb-notr, #EDF0EA)',pFg:'#454745',t:n.baslik,cat:'',time:n.tarih?onceMetni(n.tarih):'',st,sBg:b2,sFg:f2,open:()=>api.go('newsDetail',n.id)}; });
      const yay=cfg.yayinla===undefined?(isAA):!!cfg.yayinla;
      const kayitli=new Map((x.sirlar||[]).map(z=>[z.alan,z]));
      const MSEC=[{id:'__skip',name:'Alınmıyor (eşleşmesiz)'},...db.topics.map(t2=>({id:t2.id,name:t2.name}))];
      /* yama 316: sekmeler (Genel prototipin gövdesi; öbürleri SaglayiciSekmeleri) — kaynak değişince Genel'e döner */
      const sekme=s.sekmeRid===x.id?(s.sekme||'genel'):'genel';
      out.sd={...x,logo:lg,l:x.name[0],hasLogo:!!lg,noLogo:!lg,tile:ag?(ag.color||'var(--kb-notr, #EDF0EA)'):'var(--kb-notr, #EDF0EA)',sBg,sFg,
        db,api,idler:[x.id],sekme,genelSekme:sekme==='genel',sekmeSec:k=>this.setState({sekme:k,sekmeRid:x.id}),duzenle:()=>out.sd.editCreds(),
        agName:ag?ag.name:'Ajans hesabı bağlı değil',agShort:ag?(ag.byline||ag.short):'—',agCount:ag?Number(ag.newsBase||0).toLocaleString('tr-TR'):'0',agTile:ag?(ag.color||'var(--kb-notr, #EDF0EA)'):'#FBE6E7',agHasLogo:!!(ag&&ag.logo),agNoLogo:!(ag&&ag.logo),agLogo:(ag&&ag.logo)||'',agIni:agIni(ag),
        openAgency:()=>{ if(ag) api.go('agencyDetail',ag.id); else changeAgency(); },changeAgency,ajansDegisir:isRSS,
        activeLabel:on?'Aktif':'Duraklatıldı',aTrack:on?'var(--kb-ana, #163300)':'#C9CCC5',aX:on?'18px':'0px',
        toggleActive:()=>sgKaydet(sb,{id:x.id,etkin:!on}).then(()=>{ api.toast('info',x.name+(on?' duraklatıldı':' yeniden aktif')); api.yenile(); },e=>api.toast('error','Kaydedilemedi',hataMetni(e))),
        fetchLabel:f?'Sınanıyor':'Şimdi sına',spin:f?'spin .8s linear infinite':'none',fetch:()=>sinaKaynak(x),
        remove:()=>removeSource(x,()=>api.go('services')),
        stats:[['Son 24 saat',Number(OZ.oge||0).toLocaleString('tr-TR'),Number(OZ.istek||0).toLocaleString('tr-TR')+' istek'],['Bugün gelen',Number(bugun.adet||0).toLocaleString('tr-TR'),'Haber'],['Bugün yayında',Number(bugun.yayinda||0).toLocaleString('tr-TR'),yay?'Doğrudan yayın':'Onaylananlar'],['Toplam',Number(x.count||0).toLocaleString('tr-TR'),ag?ag.name+' hesabında':'Ajans hesabında']].map(([k2,v2,d2],i2)=>({k:k2,v:v2,d:d2,
          /* 35: simgeli kutular */
          ic:['M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z','M4 13h4l2 3h4l2-3h4M5 5h14l1 8v6H4v-6z','M5 12.5l4.5 4.5L19 7','M4 6h16M4 12h16M4 18h10'][i2],
          tint:['#E6F0FF','var(--kb-yumusak, #E2F6D5)','#FFF1D1','var(--kb-notr, #EDF0EA)'][i2]})),
        bars,items,itemsBos:!items.length,
        /* 68: özet kartları sekmeler arasında aynı (Sağlık ve kota ile): ilki vurgulu, ötekiler simgeli açık ton */
        get ozet(){ return (this.stats||[]).map((s,i)=>({anahtar:s.k,etiket:s.k,deger:s.v,aciklama:s.d,vurgu:i===0,ikon:s.ic,...(i?{ton:s.tint}:{})})); },
        /* yama 316: yayın, sıklık, öncelik ve medya ayarları Ayarlar sekmesinde (manifestten; eski "her zaman açık" anahtarları kozmetikti) */
        mapSummary:MAPR.length?MAPR.filter(m=>m.category_id).length+' / '+MAPR.length+' kategori eşleşti':(s.srcMap&&s.srcMap.hata?'Eşleme listesi okunamadı; sayfayı yenileyin':'Kaynağın kategorileri ilk haberlerle burada listelenir'),
        mapVar:MAPR.length>0,
        mapChips:MAPR.slice(0,4).map(m=>({src:m.raw_value||m.raw_kategori||m.raw_ust||'—',dst:m.category_id?((db.topics.find(t2=>t2.id===m.category_id)||{}).name||'—'):'Eşleşmesiz'})).concat(MAPR.length>4?[{src:'+'+(MAPR.length-4),dst:'diğer'}]:[]),
        openMap:()=>{ if(!MAPR.length) return; this.setState({mapDraft:Object.fromEntries(MAPR.map(m=>[m.id,m.category_id||'__skip'])),mapRows:MAPR,mapOpts:MSEC}); },
        logoLight:lg,logoDark:(ag&&ag.logoDark)||'',lightLabel:lg?'Açık zemin':'+ Açık zemin',darkLabel:ag&&ag.logoDark?'Koyu zemin':'+ Koyu zemin',
        editLight:()=>ag?api.go('agencyDetail',ag.id):changeAgency(),editDark:()=>ag?api.go('agencyDetail',ag.id):changeAgency(),
        site:(ag&&ag.site)||(isAA?'https://www.aa.com.tr':isIHA?'https://www.iha.com.tr':(x.url||'Eklenmemiş')),bio:(ag&&ag.bio)||SEM.aciklama||'Henüz açıklama eklenmedi.',
        editInfo:()=>api.modal({title:'Kaynak bilgileri',body:'',icon:api.icons.edit,tone:'neutral',confirm:'Kaydet',fields:[{key:'name',label:'Kaynak adı',type:'text',value:x.name,required:true}],
          onConfirm:v=>{ sgKaydet(sb,{id:x.id,ad:String(v.name||'').trim()}).then(()=>{ api.toast('success','Kaynak adı kaydedildi'); api.yenile(); },e=>api.toast('error','Kaydedilemedi',hataMetni(e))); }}),
        creds:[[isRSS?'Akış adresi':'Uç nokta',isRSS?(x.url||'—'):isAA?'api.aa.com.tr/abone':(cfg.adres||'abonerss.iha.com.tr (öntanımlı)')],...SEM.sirlar.map(z=>{ const k=kayitli.get(z.ad); return [z.etiket,k?(k.ipucu||'••••')+(k.cozulebilir===false?' · yeniden girilmeli':''):(z.istege?'—':'girilmedi')]; })].map(([k2,v2])=>({k:k2,v:v2})),
        editCreds:()=>{ if(!db.kasa&&SEM.sirlar.length) return api.toast('error','Kasa anahtarı henüz bildirilmedi','Yönetim konteyneri yeni açıldıysa birkaç saniye sonra yeniden dene.');
          api.modal({title:'Kimlik bilgilerini güncelle',body:'Boş bırakılan alan değişmez.',icon:api.icons.lock,tone:'neutral',confirm:'Kaydet ve sına',
            fields:[...(isRSS?[{key:'__adres',label:'Akış adresi',type:'text',value:x.url||'',required:true}]:[]),...SEM.sirlar.map(z=>({key:z.ad,label:z.etiket+(z.istege?' (isteğe bağlı)':''),type:'text',value:''}))],
            onConfirm:v=>{ (async()=>{ try{ const yeniAdres=isRSS&&String(v.__adres||'').trim()&&String(v.__adres).trim()!==x.url?String(v.__adres).trim():null;
                /* yama 312 (P-03): adres + kimlik bilgileri tek işlemde (adres değişince eski sırlar zaten geçersiz) */
                const sirlar={}; for(const z of SEM.sirlar){ const val=String(v[z.ad]||'').trim(); if(val) sirlar[z.ad]=val; }
                await sgKaydetTam(sb,db.kasa||null,{id:x.id,tip:x.provider,ayar:yeniAdres?{...cfg,adres:yeniAdres}:cfg},sirlar);
                api.toast('success','Kimlik bilgileri kaydedildi','Bağlantı sınanıyor…'); sinaKaynak(x); }catch(e){ api.toast('error','Kaydedilemedi',hataMetni(e)); } })(); }}); }};
      }
    }
    if(view==='sourceDetail'&&s.mapDraft){ const x=db.sources.find(y=>y.id===this.props.rid)||db.sources[0]; const dr=s.mapDraft, R=s.mapRows||[];
      out.mapOpen=true; out.mp={sub:(x?x.name:'Kaynak'),topicOpts:s.mapOpts||[],rows:R.map(m=>({src:(m.raw_value?(m.raw_field==='ust'?'Üst: ':'')+m.raw_value:(m.raw_ust?m.raw_ust+' › ':'')+(m.raw_kategori||'—'))+' · '+Number(m.hit_count||0)+' haber',value:dr[m.id],onChange:e=>this.setState(st=>({mapDraft:{...st.mapDraft,[m.id]:e.target.value}}))})),
        close:()=>this.setState({mapDraft:null}),stop:e=>e.stopPropagation(),
        /* GERÇEK: category_mappings satırları güncellenir (personel yetkisi; eşleşmesiz = null) */
        save:async()=>{ const sb=api.sb(), me=(api.ben&&api.ben()||{}).id||null; let n=0; try{ for(const m of R){ const yeni=dr[m.id]==='__skip'?null:dr[m.id]; if((m.category_id||null)!==yeni){ const {error}=await sb.from('category_mappings').update({category_id:yeni,mapped_at:new Date().toISOString(),mapped_by:me}).eq('id',m.id); if(error) throw error; n++; } }
          this.setState({mapDraft:null,srcMap:null}); this.__srcIstId=null; api.toast('success','Eşleştirme kaydedildi',n+' kategori güncellendi'); api.yenile(); }catch(e){ api.toast('error','Kaydedilemedi',hataMetni(e)); } }};
    } else { out.mapOpen=false; out.mp={}; }
    out.sources=db.sources.map(x=>{ const [sBg,sFg]=tone(x.status), f=s.fetching[x.id], ag=agOf(x), lg=(ag&&ag.logo)||x.logo||katalogLogosu(x.id,x.provider); return {...x,logo:lg,agencyShort:ag?(ag.byline||ag.short):'—',l:x.name[0],hasLogo:!!lg,noLogo:!lg,tile:ag?(ag.color||'var(--kb-notr, #EDF0EA)'):(lg?(lg.includes('iha')?'#FDECEC':'#EAF1F8'):'var(--kb-notr, #EDF0EA)'),sBg,sFg,dot:sFg,track:x.auto?'var(--kb-ana, #163300)':'#C9CCC5',x:x.auto?'18px':'0px',
      open:()=>api.go('sourceDetail',x.id),
      fetchLabel:f?'Sınanıyor':(x.status==='Hata'?'Yeniden sına':'Şimdi sına'),fetchBg:x.status==='Hata'?'#FFEB69':'var(--kb-notr, #EDF0EA)',spin:f?'spin .8s linear infinite':'none',
      fetch:e=>{ e&&e.stopPropagation&&e.stopPropagation(); sinaKaynak(x); },
      del:e=>{ e&&e.stopPropagation&&e.stopPropagation(); removeSource(x); }}; });

    const CF=['Tümü','Bekliyor','Onaylı','Spam'];
    const crow=db.comments.filter(c=>s.cf==='Tümü'||c.status===s.cf);
    const selIds=Object.keys(s.sel).filter(k=>s.sel[k]);
    const setStatus=(ids,st)=>api.setDb('comments',a=>a.map(x=>ids.includes(x.id)?{...x,status:st}:x));
    { const K=view==='comments'&&this.props.rid?db.comments.find(x=>x.id===this.props.rid):null;
      if(view==='comments'&&this.props.rid&&!K&&!this._cgo){ this._cgo=1; setTimeout(()=>{ this._cgo=0; api.go('comments'); },0); }
      if(K){ const u=user(K.user), n=news(K.news), [b,f]=tone(K.status==='Gizli'?'':K.status), cs=s.cdS||{};
        const nowT='Bugün '+new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
        const me=(api.ben&&api.ben()||{}).ad||'Yönetici';
        const upd=(p,what)=>api.setDb('comments',a=>a.map(x=>x.id===K.id?{...x,...p,hist:what?[{who:me,what,t:me+' '+what,time:nowT},...(x.hist||[])]:(x.hist||[])}:x));
        const set=(st,what,msg,tone2)=>{ upd({status:st},what); api.toast(tone2||'success',msg); };
        const ini=(u.name||'?').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
        const mine=db.comments.filter(x=>x.user===K.user), cps=db.complaints.filter(k=>k.target===K.id), openCp=cps.filter(k=>k.status!=='Çözüldü');
        /* GERÇEK: yasaklı ifadeler yorum yükleyicisinden (yasakliKelime) ya da yorum güvenliği sayfasından gelir */
        const words=[...new Set([...(db.yasakliKelime||[]),...(((db.cguard||{}).words)||[]).map(w=>typeof w==='string'?w:(w&&w.w))])].filter(w=>typeof w==='string'&&w&&K.text.toLocaleLowerCase('tr').includes(w.toLocaleLowerCase('tr')));
        const links=/https?:\/\/|www\./i.test(K.text), blocked=u.status==='Engelli', muted=!!u.mutedUntil;
        const tab=cs.tab||'news', pool=(tab==='news'?db.comments.filter(x=>x.news===K.news):mine).filter(x=>x.id!==K.id);
        const reply=cs.id===K.id?(cs.reply||''):'', note=cs.id===K.id&&cs.note!==undefined?cs.note:(K.note||'');
        const cSet=p=>this.setState(x=>({cdS:{...((x.cdS&&x.cdS.id===K.id)?x.cdS:{tab:(x.cdS||{}).tab}),id:K.id,...p}}));
        const Q=(label,icon,fn,tone3)=>({label,icon,fn,bg:tone3==='red'?'#FBE6E7':tone3==='lime'?'var(--kb-vurgu, #9FE870)':'var(--kb-notr, #EDF0EA)',fg:tone3==='red'?'#A11F26':'var(--kb-ana, #163300)'});
        const row=(k,v,c)=>({k,v,c:c||'#0E0F0C'});
        out.cmList=false;
        out.cd={open:true,...K,name:u.name,color:u.color||'var(--kb-notr, #EDF0EA)',initials:ini,sBg:K.status==='Gizli'?'var(--kb-notr, #EDF0EA)':b,sFg:K.status==='Gizli'?'#454745':f,
          meta:(u.email||'E-posta yok')+(u.plan?' · '+u.plan:'')+(blocked?' · Engelli':muted?' · Susturuldu':''),
          newsTitle:n.title,newsMeta:((db.topics.find(t=>t.id===n.topic)||{}).name||'Haber')+(n.date?' · '+n.date:''),
          hasFlag:openCp.length>0||words.length>0||links, flagBg:openCp.length||words.length?'#FBE6E7':'#FFF1D1', flagFg:openCp.length||words.length?'#A11F26':'#4A3600',
          flagTxt:[openCp.length&&openCp.length+' açık şikâyet var: '+openCp.map(k=>k.reason).join(', '),words.length&&'Yasaklı kelime içeriyor: '+words.join(', '),links&&'Bağlantı içeriyor'].filter(Boolean).join(' · '),
          hasComplaint:openCp.length>0, openComplaint:()=>api.go('complaints',openCp[0].id),
          openUser:()=>{ if(u.id) api.go('userDetail',u.id); else api.toast('error','Kullanıcı silinmiş'); },openNews:()=>api.go('newsDetail',K.news),
          acts:[...(K.status!=='Onaylı'?[Q('Onayla','M5 12.5l4.5 4.5L19 7',()=>set('Onaylı','yorumu onayladı','Yorum onaylandı'),'lime')]:[]),
            Q('Yanıtla','M9 14l-4-4 4-4M5 10h9a5 5 0 0 1 5 5v3',()=>{ const el=document.getElementById('cd-reply'); if(el){ el.scrollIntoView({block:'center',behavior:'smooth'}); el.focus(); } }),
            Q(K.pinned?'Sabiti kaldır':'Sabitle','M12 17v5M8 3h8l-1 6 3 4H6l3-4z',()=>{ if(!K.pinned&&K.status!=='Onaylı') return api.toast('error','Önce onayla','Yalnızca yayındaki yorum sabitlenir'); upd({pinned:!K.pinned},K.pinned?'sabiti kaldırdı':'yorumu sabitledi'); api.toast('success',K.pinned?'Sabit kaldırıldı':'Yorum haberin üstüne sabitlendi'); }),
            ...(K.status!=='Gizli'?[Q('Gizle','M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M6.6 6.6C4 8.3 2 12 2 12s3.6 7 10 7c1.700 0 3.200-.4 4.500-1',()=>set('Gizli','yorumu gizledi','Yorum gizlendi','info'))]:[]),
            ...(K.status!=='Spam'?[Q('Spam','M12 9v4M12 17h.01M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',()=>set('Spam','spam olarak işaretledi','Spam olarak işaretlendi','info'))]:[]),
            ...(u.id&&!blocked?[Q(muted?'Susturmayı kaldır':'Sustur','M11 5L6 9H3v6h3l5 4zM16 9l5 6M21 9l-5 6',()=>{ if(muted){ api.setDb('users',a=>a.map(x=>x.id===K.user?{...x,mutedUntil:''}:x)); return api.toast('success','Susturma kaldırıldı',u.name); } api.modal({title:u.name+' susturulsun mu?',body:'Süre boyunca yorum yazamaz; haberleri okumaya devam eder.',icon:'M11 5L6 9H3v6h3l5 4zM16 9l5 6M21 9l-5 6',tone:'neutral',confirm:'Sustur',fields:[{key:'d',label:'Süre',type:'seg',value:'7 gün',options:['24 saat','7 gün','30 gün']},{key:'r',label:'Okura gösterilecek neden',type:'text',value:'Yorum kurallarına aykırı içerik',placeholder:'Neden'}],onConfirm:v=>{ if(!String(v.r||'').trim()) return {errors:{r:'Bir neden yaz.'}}; api.setDb('users',a=>a.map(x=>x.id===K.user?{...x,mutedUntil:v.d,__muteGun:{'24 saat':1,'7 gün':7,'30 gün':30}[v.d]||7,__muteSebep:String(v.r||'').trim()}:x)); upd({},'okuru '+v.d+' susturdu'); api.toast('success',u.name+' susturuldu',v.d); }}); }),
              Q('Engelle','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8',()=>api.confirm((u.name||'Kullanıcı')+' engellensin mi?','Yorum yapamaz, oturumu kapanır. '+mine.filter(x=>x.status==='Bekliyor').length+' bekleyen yorumu spam’e taşınır.','Engelle',()=>{ api.setDb('users',a=>a.map(x=>x.id===K.user?{...x,status:'Engelli'}:x)); api.setDb('comments',a=>a.map(x=>x.user===K.user&&(x.status==='Bekliyor'||x.id===K.id)?{...x,status:'Spam'}:x)); upd({},'okuru engelledi'); api.toast('success','Kullanıcı engellendi'); }),'red')]:[]),
            Q('Sil','M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',()=>api.confirm('Yorum silinsin mi?','','Sil',()=>{ api.setDb('comments',a=>a.filter(x=>x.id!==K.id)); if(cps.length) api.setDb('complaints',a=>a.map(k=>k.target===K.id?{...k,status:'Çözüldü'}:k)); api.toast('success','Yorum silindi'); api.go('comments'); }),'red')],
          replies:(K.replies||[]).map((r,i)=>({...r,l:'G24',del:()=>{ upd({replies:(K.replies||[]).filter((_,j)=>j!==i)},'editör yanıtını sildi'); api.toast('success','Yanıt silindi'); }})),
          reply, replyN:reply.length+' / 500', replyPh:u.name+' adlı okura site adına yanıt yaz…', onReply:e=>cSet({reply:e.target.value}),
          sendReply:()=>{ const t=reply.trim(); if(t.length<2) return api.toast('error','Yanıt boş'); if(K.status==='Spam') return api.toast('error','Spam yoruma yanıt verilemez'); upd({replies:[...(K.replies||[]),{by:(db.settings.siteName?db.settings.siteName+' ':'')+'Editör',text:t,time:nowT}],...(K.status==='Bekliyor'?{status:'Onaylı'}:{})},'yanıt yazdı'); cSet({reply:''}); api.toast('success','Yanıt yayınlandı',K.status==='Bekliyor'?'Yorum da onaylandı':'Okura bildirim gider'); },
          tabs:[['news','Bu haberdeki yorumlar · '+db.comments.filter(x=>x.news===K.news&&x.id!==K.id).length],['user','Okurun diğer yorumları · '+(mine.length-1)]].map(([k,label])=>({label,pick:()=>this.setState(x=>({cdS:{...(x.cdS||{}),tab:k}})),bg:tab===k?'var(--kb-ana, #163300)':'transparent',fg:tab===k?'#fff':'var(--kb-ana, #163300)'})),
          others:pool.slice(0,6).map(o=>{ const ou=user(o.user),[ob,of]=tone(o.status); return {text:o.text,line:(tab==='news'?ou.name:news(o.news).title)+' · '+o.time+' önce',l:this.initials(ou.name),color:ou.color||'var(--kb-notr, #EDF0EA)',status:o.status,sBg:o.status==='Gizli'?'var(--kb-notr, #EDF0EA)':ob,sFg:o.status==='Gizli'?'#454745':of,open:()=>api.go('comments',o.id)}; }),
          noOthers:!pool.length, noOthersTxt:tab==='news'?'Bu haberde başka yorum yok.':'Bu okurun başka yorumu yok.',
          ustats:[['Yorum',mine.length,'var(--kb-notr-acik, #F6F7F4)'],['Onaylı',mine.filter(x=>x.status==='Onaylı').length,'var(--kb-basari-zemin, #E2F6D5)'],['Spam',mine.filter(x=>x.status==='Spam').length,mine.some(x=>x.status==='Spam')?'#FBE6E7':'var(--kb-notr-acik, #F6F7F4)']].map(([k,v,bg])=>({k,v,bg})),
          urows:[row('Üyelik',u.joined||'—'),row('Hesap durumu',blocked?'Engelli':muted?'Susturuldu · '+u.mutedUntil:(u.status||'—'),blocked||muted?'#A11F26':'#0E0F0C'),row('E-posta doğrulaması',u.verified?'Doğrulandı':'Doğrulanmadı',u.verified?'#0E0F0C':'#6B4E00'),row('Şehir',u.city||'—')],
          rows:[row('Yazıldı',K.time+' önce'),row('Beğeni',String(K.likes)),row('Şikâyet',cps.length?cps.length+' ('+openCp.length+' açık)':'Yok',openCp.length?'#A11F26':'#0E0F0C'),row('Otomatik denetim',words.length?'Yasaklı kelime':links?'Bağlantı içeriyor':'Temiz',words.length?'#A11F26':links?'#6B4E00':'#0E0F0C'),/* GERÇEK: ham IP saklanmaz (yalnız özet); IP engeli ve cihaz yorumun kendi kaydından (admin_yorum, YAMA 310) */ row('IP',K.ipEngelli?'Engelli':K.ipVar?'Kayıtlı (yalnız özet; ham adres tutulmaz)':K.ipVar===false?'Kaydı yok':'—',K.ipEngelli?'#A11F26':'#0E0F0C'),row('Cihaz',K.cihaz||'—'),row('Sabit',K.pinned?'Haberin üstünde':'Hayır')],
          note, onNote:e=>cSet({note:e.target.value}), noteDirty:note!==(K.note||''), saveNote:()=>{ upd({note:note.trim()},'ekip notunu güncelledi'); cSet({note:undefined}); api.toast('success','Not kaydedildi'); },
          hist:(K.hist||[]).slice(0,6)};
      } else { out.cmList=true; out.cd={open:false,acts:[],replies:[],tabs:[],others:[],ustats:[],urows:[],rows:[],hist:[]}; } }
    /* GERÇEK: yorum ayarları (ayar.yonet) ve silme (yorum.yonet tam) izne göre — yama 315; sunucu da reddeder */
    const izinV=(k,kendi)=>!!(api.izin&&api.izin(k,kendi));
    out.cm={settings:()=>api.go('commentGuard'),canSettings:izinV('ayar.yonet'),filters:CF.map(f=>({label:f,count:f==='Tümü'?db.comments.length:db.comments.filter(c=>c.status===f).length,pick:()=>this.setState({cf:f}),bg:s.cf===f?'var(--kb-ana, #163300)':'var(--kb-notr, #EDF0EA)',fg:s.cf===f?'#fff':'var(--kb-ana, #163300)'})),
      hasSel:selIds.length>0, selCount:selIds.length, empty:!crow.length,
      /* 68: boş durum (3B simge) */
      bos:s.cf==='Tümü'?{simge:'headset',baslik:'Henüz yorum yok'}:{simge:'search',baslik:'Bu süzgeçte yorum yok'},
      bulkApprove:()=>{ setStatus(selIds,'Onaylı'); this.setState({sel:{}}); api.toast('success',selIds.length+' yorum onaylandı'); },
      bulkDelete:()=>api.confirm(selIds.length+' yorum silinsin mi?','Bu işlem geri alınamaz.','Sil',()=>{ api.setDb('comments',a=>a.filter(x=>!selIds.includes(x.id))); this.setState({sel:{}}); api.toast('success','Yorumlar silindi'); }),
      rows:crow.map(c=>{ const u=user(c.user),[sBg,sFg]=tone(c.status), on=!!s.sel[c.id]; return {...c,view:()=>api.go('comments',c.id),name:u.name,color:u.color,initials:this.initials(u.name),sBg,sFg,newsTitle:news(c.news).title,
        rowBg:on?'var(--kb-acik, #F6FBF1)':'#fff',boxBorder:on?'var(--kb-ana, #163300)':'#C9CCC5',boxBg:on?'var(--kb-ana, #163300)':'#fff',ck:on?1:0,toggleSel:()=>this.setState(st=>({sel:{...st.sel,[c.id]:!st.sel[c.id]}})),
        canApprove:c.status!=='Onaylı',canSpam:c.status!=='Spam',
        openUser:()=>api.go('userDetail',c.user),openNews:()=>api.go('newsDetail',c.news),
        approve:()=>{ setStatus([c.id],'Onaylı'); api.toast('success','Yorum onaylandı'); },spam:()=>{ setStatus([c.id],'Spam'); api.toast('info','Spam olarak işaretlendi'); },
        canDel:izinV('yorum.yonet'), del:()=>api.confirm('Yorum silinsin mi?','','Sil',()=>{ api.setDb('comments',a=>a.filter(x=>x.id!==c.id)); api.toast('success','Yorum silindi'); })}; })};

    const KF=['Açık','İnceleniyor','Çözüldü','Tümü']; const kfs=s.kf||'Açık', kts=s.kt||'all';
    const CA=db.complaints, ICN='M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6', ICC='M4 5h16v11H9l-5 4z';
    const kinfo=k=>{ const isC=k.kind==='Yorum', tc=isC?db.comments.find(c=>c.id===k.target):null, tn=isC?(tc?news(tc.news):null):news(k.target); return {isC,tc,tn}; };
    const inT=k=>kts==='all'||(kts==='news'?k.kind==='Haber':k.kind==='Yorum'), inS=k=>kfs==='Tümü'||k.status===kfs;
    out.kf=[];
    const vis=CA.filter(k=>inT(k)&&inS(k));
    out.noComplaints=!vis.length;
    /* 68: boş durum (3B simge) */
    out.sikBos={simge:'fence',baslik:kfs==='Açık'&&kts==='all'?'Açık şikâyet yok':kfs==='Tümü'&&kts==='all'?'Henüz şikâyet yok':'Bu süzgeçte şikâyet yok'};
    const uname=id=>((db.users.find(u=>u.id===id)||{}).name)||'Bilinmiyor';
    out.complaints=vis.map(k=>{ const {isC,tc,tn}=kinfo(k), [sBg,sFg]=tone(k.status); const open=k.status!=='Çözüldü';
      return {...k,sBg,sFg,o:open?1:.6,kind:isC?'Yorum şikâyeti':'Haber şikâyeti',icon:isC?ICC:ICN,ib:isC?'#E6F0FF':'#FFF1D1',tBg:isC?'#E6F0FF':'#FFF1D1',
        short:isC?(tc?'“'+tc.text.slice(0,90)+'”':'Yorum silinmiş'):(tn?tn.title:'Haber silinmiş'),line:'Bildiren: '+uname(k.reporter)+' · '+k.time+(/\d/.test(k.time)?' önce':''),view:()=>this.setState({kd:k.id,kdNote:k.note||''})}; });
    const K=s.kd&&CA.find(x=>x.id===s.kd);
    const cnt=st=>CA.filter(k=>inT(k)&&k.status===st).length;
    out.kl={show:!K,
      /* 55: süzgeç kartları ortak özet kartı tasarımında (Bildirimler); seçili kart koyu */
      cards:[['Açık','Karar bekliyor','#FBE6E7','M12 8v5M12 16.5h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'],['İnceleniyor','Ekip bakıyor','#FFF1D1','M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4'],['Çözüldü','Kapatıldı','var(--kb-yumusak, #E2F6D5)','M5 12.5l4.5 4.5L19 7'],['Tümü','Bütün şikâyetler','var(--kb-notr-acik, #F6F7F4)','M4 6h16M4 12h16M4 18h10']].map(([k,d,bg,ik])=>({anahtar:k,etiket:k,aciklama:d,ton:bg,ikon:ik,secili:kfs===k,deger:(k==='Tümü'?CA.filter(inT).length:cnt(k)).toLocaleString('tr-TR'),tikla:()=>this.setState({kf:k})})),
      types:[['all','Tümü',CA.filter(inS).length],['news','Haber',CA.filter(k=>inS(k)&&k.kind==='Haber').length],['comment','Yorumlar',CA.filter(k=>inS(k)&&k.kind==='Yorum').length]].map(([k,label,n])=>({label,n,on:kts===k,bg:kts===k?'var(--kb-ana, #163300)':'transparent',fg:kts===k?'#fff':'var(--kb-ana, #163300)',pick:()=>this.setState({kt:k})}))};
    if(K){ const {isC,tc,tn}=kinfo(K), [sBg,sFg]=tone(K.status), done=K.status==='Çözüldü';
      const upd=p=>api.setDb('complaints',a=>a.map(x=>x.id===K.id?{...x,...p}:x));
      /* GERÇEK: kararlar sunucuda (admin_sikayet_karar: yoksayildi | icerik_silindi | kullanici_engellendi) */
      const sunucu=(is,msg,tone)=>is.then(()=>{ if(msg) api.toast(tone||'success',msg); api.yenile(); },e=>{ api.toast('error','İşlem yapılamadı',hataMetni(e)); api.yenile(); });
      const karar=(k,msg,gun)=>{ upd({status:'Çözüldü',note:s.kdNote}); this.setState({kd:null}); sunucu(api.rpc('admin_sikayet_karar',{p_id:K.id,p_karar:k,p_not:(s.kdNote||'').trim()||null,p_yasak_gun:gun||null}),msg); };
      const incele=msg=>{ upd({status:'İnceleniyor',note:s.kdNote}); sunucu(api.rpc('admin_sikayet_incele',{p_id:K.id}).then(()=>api.rpc('admin_sikayet_not',{p_id:K.id,p_not:s.kdNote||''})),msg,'info'); };
      const resolve=msg=>karar('yoksayildi',msg);
      const ini=n=>(n||'?').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
      const pc=(title,uid,meta,fallback)=>{ const u=uid?db.users.find(x=>x.id===uid):null; const ip=(uid&&uid===K.reporter&&K.ip)?K.ip+'…':'—';
        return {title,name:u?u.name:(fallback?fallback.name:'Bilinmiyor'),email:u?u.email:(fallback?fallback.email:''),l:ini(u?u.name:(fallback||{}).name),color:u?u.color:((fallback||{}).color||'var(--kb-notr, #EDF0EA)'),ip,meta,
          open:()=>{ if(u){ this.setState({kd:null}); api.go('userDetail',u.id); } else if(fallback&&fallback.authorId){ this.setState({kd:null}); api.go('authorDetail',fallback.authorId); } },openIp:()=>{ if(ip==='—') return; this.setState({kd:null}); api.go('logs','ip:'+ip); }}; };
      const au=tn?db.authors.find(a=>a.id===tn.author):null, same=CA.filter(x=>x.id!==K.id&&x.kind===K.kind&&x.target===K.target).length;
      const q=(label,icon,run,tone2)=>({label,icon,run,bg:tone2==='red'?'#FBE6E7':tone2==='green'?'var(--kb-vurgu, #9FE870)':'var(--kb-notr, #EDF0EA)',fg:tone2==='red'?'#A11F26':'var(--kb-ana, #163300)'});
      const removeC=()=>api.confirm('Yorum silinsin mi?','','Yorumu sil',()=>{ karar('icerik_silindi','Yorum silindi'); });
      const removeN=()=>api.confirm('Haber yayından kaldırılsın mı?','','Yayından kaldır',()=>{ karar('icerik_silindi','Haber yayından kaldırıldı'); });
      const quick=done?[q('Yeniden aç','M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5',()=>{ upd({status:'Açık'}); sunucu(api.rpc('admin_sikayet_yeniden_ac',{p_id:K.id}),'Şikâyet yeniden açıldı','info'); })]
        :isC?[...(tc?[q('Yorumu sil','M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',removeC,'red'),q('Yazanı engelle','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8',()=>api.confirm(uname(tc.user)+' engellensin mi?','','Engelle',()=>{ karar('kullanici_engellendi','Kullanıcı engellendi',3650); }),'red')]:[]),
            ...(K.status==='Açık'?[q('İncelemeye al','M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',()=>incele('İncelemeye alındı'))]:[]),q('Yoksay','M5 12.5l4.5 4.5L19 7',()=>resolve('Şikâyet yoksayıldı'),'green')]
        :[...(tn?[q('Yayından kaldır','M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM4 4l16 16',removeN,'red'),q('Düzeltme iste','M4 20h4L19 9l-4-4L4 16zM13 7l4 4',()=>incele('İncelemeye alındı · düzeltme notun kaydedildi'))]:[]),
            ...(K.status==='Açık'?[q('İncelemeye al','M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',()=>incele('İncelemeye alındı'))]:[]),q('Yoksay','M5 12.5l4.5 4.5L19 7',()=>resolve('Şikâyet yoksayıldı'),'green')];
      out.kd={open:true,...K,sBg,sFg,isC,isN:!isC,isDone:done,icon:isC?ICC:ICN,ib:isC?'#E6F0FF':'#FFF1D1',quick,
        meta:(isC?'Yorum şikâyeti':'Haber şikâyeti')+' · '+K.time+(/\d/.test(K.time)?' önce':''),
        tgTitle:isC?'Şikâyet edilen yorum':'Şikâyet edilen haber',
        text:isC?(tc?'“'+tc.text+'”':'Bu yorum silinmiş.'):(tn?tn.title:'Bu haber silinmiş.'),
        tgMeta:isC?(tc?uname(tc.user)+' yazdı · '+tc.time+' önce · durum: '+tc.status:'Yorum artık sitede değil.'):(tn?[((db.topics||[]).find(t=>t.id===(tn.topic||tn.category))||{}).name||tn.category||tn.topic,au?au.name:(tn.authorName||tn.agencyName||tn.byline||null),tn.status].filter(Boolean).join(' · '):'Haber artık sitede değil.'),
        linkLabel:isC?'Yorumun yazıldığı haber':'Haber sayfası',newsTitle:tn?(isC?tn.title:'Haberi aç ve incele'):'—',
        openTarget:()=>{ if(!tn){ api.toast('info','Haber bulunamadı'); return; } this.setState({kd:null}); api.go('newsDetail',tn.id); },
        /* 62: şikâyet edenin yazdığı yoksa bölüm yok (nedene göre uydurma açıklama gösterilmez) */ detail:K.detail||'',
        by:pc('Şikâyet eden',K.reporter,CA.filter(x=>x.reporter===K.reporter).length+' şikâyet bildirdi'),
        /* 74: haberin yazarı sunucudan (kişi → ajans → imza); bulunamazsa "Belirtilmemiş" — kurumun adına düşülmez */
        to:isC&&tc?pc('Yorumu yazan',tc.user,db.comments.filter(x=>x.user===tc.user).length+' yorum · '+CA.filter(x=>{ const t=db.comments.find(c=>c.id===x.target); return t&&t.user===tc.user; }).length+' kez şikâyet edildi')
          :!isC&&tn&&tn.author&&db.users.some(u=>u.id===tn.author)?pc('Haberin yazarı',tn.author,({author:'Yazar',editor:'Editör',admin:'Yönetici',reader:'Okur'})[tn.authorRole]||'Haberin yazarı')
          :pc(isC?'Yorumu yazan':'Haberin yazarı',null,isC?'Yorum silinmiş':(tn&&tn.agencyName?'Ajans':tn&&tn.byline?'İmza':'Haberin yazarı'),au?{name:au.name,email:au.email,color:au.color,authorId:au.id}:{name:isC?'Bilinmiyor':((tn&&(tn.agencyName||tn.byline||tn.authorName))||'Belirtilmemiş'),email:'',color:'var(--kb-notr, #EDF0EA)'}),
        rows:[['Tür',isC?'Yorum şikâyeti':'Haber şikâyeti'],['Neden',K.reason],['Aynı içeriğe gelen',same?same+' şikâyet daha':'Başka şikâyet yok'],['Şikâyet no',K.id.toUpperCase()]].map(([k,v])=>({k,v})),
        note:s.kdNote||'',onNote:e=>this.setState({kdNote:e.target.value}),
        close:()=>{ if((s.kdNote||'')!==(K.note||'')){ upd({note:s.kdNote}); api.rpc('admin_sikayet_not',{p_id:K.id,p_not:s.kdNote||''}).catch(e=>api.toast('error','Not kaydedilemedi',hataMetni(e))); } this.setState({kd:null}); }};
    } else out.kd={open:false};
    { const dk=s.kd||''; if(this._kdk!==undefined&&this._kdk!==dk&&typeof document!=='undefined') setTimeout(()=>{ try{ document.querySelectorAll('*').forEach(e=>{ if(e.scrollTop>0) e.scrollTop=0; }); window.scrollTo(0,0); }catch(e){} },0); this._kdk=dk; }

    /* GERÇEK: medya kütüphanesi (library_media); yükleme kabuktaki "Medya yükle" akışında */
    const files=(db.kutuphane||[]).map(f=>({...f,icon:I[{Görsel:'image',Video:'play',Belge:'news'}[f.kind]]}));
    const mi=files.filter(f=>s.mtab==='Tümü'||f.kind===s.mtab), sel=files.find(f=>f.id===s.msel)||files[0]||{name:'—',c:'var(--kb-notr, #EDF0EA)',icon:I.image,kind:'',size:'',dim:''};
    /* 68: boş durum (3B simge) — kitaplık boşsa "Dosya yükle" (yükleme akışı) */
    const mdBos=mi.length?null:s.mtab==='Tümü'?{simge:'puzzle',baslik:'Henüz medya yok',eylem:'Dosya yükle',tikla:()=>api.flow('media')}:{simge:'search',baslik:'Bu türde dosya yok'};
    out.md={bos:mdBos,tabs:['Tümü','Görsel','Video','Belge'].map(t=>({label:t,pick:()=>this.setState({mtab:t}),bg:s.mtab===t?'var(--kb-ana, #163300)':'transparent',fg:s.mtab===t?'#fff':'var(--kb-ana, #163300)'})),
      items:mi.map(f=>({...f,border:'transparent',pick:()=>this.setState({msel:f.id,mOpen:true})})),open:!!s.mOpen,close:()=>this.setState({mOpen:false}),stop:e=>e.stopPropagation(),url:sel.url||'',prev:()=>{ const i=mi.findIndex(x=>x.id===sel.id); const p=mi[(i-1+mi.length)%mi.length]; if(p) this.setState({msel:p.id}); },next:()=>{ const i=mi.findIndex(x=>x.id===sel.id); const p=mi[(i+1)%mi.length]; if(p) this.setState({msel:p.id}); },
      sel:{...sel,info:[['Tür',sel.kind],['Boyut',sel.size],['Ölçü',sel.dim],['Eklendi',sel.created||'—']].map(([k,v])=>({k,v}))},
      copy:()=>{ const u=sel.url||''; try{ navigator.clipboard.writeText(u).then(()=>api.toast('success','Bağlantı kopyalandı',u),()=>api.toast('error','Kopyalanamadı',u)); }catch(e){ api.toast('error','Kopyalanamadı',u); } },
      del:()=>api.confirm(sel.name+' silinsin mi?','Dosya kütüphaneden ve depodan silinir. Bu dosyayı kullanan içeriklerde görsel boş kalır.','Sil',()=>{ api.setDb('kutuphane',a=>(a||[]).filter(f=>f.id!==sel.id)); this.setState({msel:null,mOpen:false});
        api.rpc('library_delete',{p_id:sel.id}).then(()=>api.toast('success','Dosya silindi'),e=>{ api.toast('error','Silinemedi',hataMetni(e)); api.yenile(); }); })};

    const w=s.sw;
    if(w){
      const KINDS=[['RSS','RSS / Atom akışı','En hızlı kurulum; çoğu ajans destekler','rss'],['API','Ajans API’si','Anahtar ile tam metin ve görsel','link'],['E-posta','E-posta ile bülten','Gelen bültenleri habere dönüştür','mail']];
      const ss={}; [1,2,3,4].forEach(i=>ss['s'+i]=w.step===i);
      const err=w.err;
      out.sf={...ss,...w,anim:w.closing?'flowOut .28s ease forwards':'flowIn .5s cubic-bezier(.2,.8,.2,1) both',
        steps:['Tür','Bağlantı','Test','Bitti'].map((label,i)=>({label,w:i+1<w.step||w.step===4?'100%':i+1===w.step?'50%':'0%',fw:i+1===w.step?700:500,c:i+1<=w.step?'var(--kb-ana, #163300)':'#6A6C6A'})),
        kinds:KINDS.map(([k,label,desc,ic])=>{ const on=w.kind===k; return {label,desc,icon:I[ic],on:on?1:0,border:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-acik, #F6FBF1)':'#fff',iconBg:on?'var(--kb-vurgu, #9FE870)':'var(--kb-notr, #EDF0EA)',radio:on?'var(--kb-ana, #163300)':'#C9CCC5',pick:()=>this.swSet({kind:k})}; }),
        isApi:w.kind==='API', urlLabel:w.kind==='E-posta'?'Gönderen adres':w.kind==='API'?'API adresi':'Akış adresi', urlPh:w.kind==='E-posta'?'bulten@ajans.com':w.kind==='API'?'https://api.ajans.com/v2':'https://ajans.com/rss/gundem.xml',
        hasErr:err, nameBorder:err&&!w.name.trim()?'#CB272F':'#C9CCC5', urlBorder:err&&!w.url.trim()?'#CB272F':'#C9CCC5',
        topics:db.topics.map(t=>({name:t.name,pick:()=>this.swSet({topic:t.id}),bg:w.topic===t.id?'var(--kb-ana, #163300)':'var(--kb-notr, #EDF0EA)',fg:w.topic===t.id?'#fff':'var(--kb-ana, #163300)'})),
        track:w.auto?'var(--kb-ana, #163300)':'#C9CCC5', x:w.auto?'20px':'0px', toggleAuto:()=>this.swSet({auto:!w.auto}),
        onName:e=>this.swSet({name:e.target.value}), onUrl:e=>this.swSet({url:e.target.value}), onKey:e=>this.swSet({key:e.target.value}),
        checks:['Sunucuya bağlanılıyor','Akış okunuyor','Haberler eşleştiriliyor'].map((label,i)=>({label,done:w.prog>i,active:w.prog===i,o:w.prog>=i?1:.4,bg:w.prog>i?'var(--kb-vurgu, #9FE870)':'var(--kb-notr, #EDF0EA)'})),
        sample:[{t:'Ekonomi bakanı yeni teşvik paketini açıkladı',m:'2 dk önce · '+topic(w.topic).name},{t:'Kuvvetli yağış uyarısı: 12 ilde sarı kod',m:'6 dk önce · '+topic(w.topic).name},{t:'Belediye meclisi bütçeyi onayladı',m:'11 dk önce · '+topic(w.topic).name}],
        hasFooter:w.step<=2, nextLabel:w.step===2?'Bağlantıyı test et':'Devam',
        back:()=>this.swSet({step:1}),
        next:()=>{ if(w.step===1){ this.swSet({step:2}); return; }
          if(!w.name.trim()||!w.url.trim()){ this.swSet({err:true}); return; }
          this.swSet({step:3,prog:0,err:false}); [700,1400,2100].forEach((t,i)=>setTimeout(()=>this.swSet({prog:i+1}),t));
          setTimeout(()=>{ const x=this.state.sw; if(!x) return; api.setDb('sources',a=>[...a,{id:'s'+Date.now(),name:x.name.trim(),kind:x.kind,status:'Bağlı',last:'şimdi',count:14,auto:x.auto,topic:x.topic}]); this.swSet({step:4}); },2600); },
        close:()=>{ this.swSet({closing:true}); setTimeout(()=>api.go('sources'),280); },
        finish:()=>{ this.swSet({closing:true}); setTimeout(()=>{ api.go('sources'); api.toast('success',w.name+' eklendi'); },280); }};
    } else out.sf={};
    return out;
  }
  render() { return <AdminContentSablon v={kapsam(this)} />; }
}
