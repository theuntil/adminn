// @ts-nocheck
/* eslint-disable */
/* Kaynak: AdminNews.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. Çıktı alanları (renderVals) prototiple aynı.
   Yeni/düzenle akışı NewsComposer'da (şablon onu içe aktarır). */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import AdminNewsSablon from "../sablon/AdminNews";
import { basHarf, hataMetni, renkSec } from "../veri/canli";
import { SUZGEC, haberleriGetir } from "../veri/alan/haber";
/* 68: ayrıntılı süzgeç (kategori, yazar, kaynak, tarih, kelime, adres, etiket, özellik, sıralama) */
import { bosSuzgec, suzgecAnahtari, suzgecYuku } from "@/lib/haber-suzgec";
import { haberYayinla, haberKaldir, haberReddet, haberSil } from "../veri/alan/haberEylem";

const AYLAR=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const uzunTarih=t=>{ if(!t) return '—'; const d=new Date(t); if(isNaN(d)) return '—'; return d.getDate()+' '+AYLAR[d.getMonth()]+' '+d.getFullYear(); };
const dakikaSn=sn=>{ if(sn==null||!isFinite(sn)) return '—'; sn=Math.round(sn); return Math.floor(sn/60)+':'+String(sn%60).padStart(2,'0'); };

export default class AdminNews extends DCLogic {
  state = { q:'', filter:'Tümü', lb:null, yukleniyor:false, suzgec:bosSuzgec() };
  lbVals(){ const {db,rid,view}=this.props; const s=this.state; if(view!=='newsDetail'||s.lb==null||!db) return {open:false};
    const nn=db.news.find(x=>x.id===rid)||{}; const md=(nn.media&&nn.media.length?nn.media:[]);
    if(!md.length) return {open:false}; const i=((s.lb%md.length)+md.length)%md.length, m=md[i];
    /* 43: GERÇEK OYNATICI — video ve ses artık oynuyor (önceden yalnız oynat simgesi çizilen bir kutuydu); oynatılamayan videoda nedeni */
    return {open:true,name:m.name,src:m.src||'',isImg:m.kind==='image',isVid:m.kind==='video',isAud:m.kind==='audio',dur:m.dur||'—',counter:(i+1)+' / '+md.length,
      poster:m.poster||'',oynar:m.kind==='video'&&!!m.src,oynamaz:m.kind==='video'&&!m.src,mesaj:m.mesaj||'Video dosyası yok.',sesVar:m.kind==='audio'&&!!m.src,meta:{image:'Görsel',video:'Video',audio:'Ses'}[m.kind]+(m.size?' · '+(m.size/1048576).toFixed(1).replace('.',',')+' MB':''),
      prev:()=>this.setState({lb:i-1}),next:()=>this.setState({lb:i+1}),close:()=>this.setState({lb:null}),
      thumbs:md.map((t,k)=>({src:t.kind==='image'?(t.src||''):(t.poster||''),bg:{image:'#333',video:'var(--kb-ana, #163300)',audio:'#FFD7EF'}[t.kind],lbl:t.kind==='image'?'':(t.kind==='video'?(t.src?'▶':''):'♪'),ring:k===i?'var(--kb-vurgu, #9FE870)':'transparent',op:k===i?1:.55,pick:()=>this.setState({lb:k})}))}; }
  componentDidMount(){ this.__k=e=>{ if(this.state.lb==null) return; if(e.key==='Escape') this.setState({lb:null});
      /* 43: oynatıcıdayken oklar videoyu sarar; öğe değiştirmez */
      if(/VIDEO|AUDIO|INPUT|TEXTAREA/.test((e.target&&e.target.tagName)||'')) return;
      if(e.key==='ArrowRight') this.setState(x=>({lb:x.lb+1})); if(e.key==='ArrowLeft') this.setState(x=>({lb:x.lb-1})); }; window.addEventListener('keydown',this.__k);
    /* GERÇEK: sonsuz kaydırma — liste sonuna yaklaşınca sıradaki sayfa */
    this.__kay=()=>this.dahaFazla(); window.addEventListener('scroll',this.__kay,{passive:true}); this.esitle(); }
  componentWillUnmount(){ window.removeEventListener('keydown',this.__k); window.removeEventListener('scroll',this.__kay); clearTimeout(this.__ara); }
  componentDidUpdate(pp){ if(pp.view!==this.props.view||(pp.db&&pp.db.haberSorgu)!==(this.props.db&&this.props.db.haberSorgu)) this.esitle(); }

  /* ── GERÇEK: sunucuda süzme, arama ve sayfalama ── */
  __istek=0;
  baglam(){ return {sb:this.props.api.sb(),cdn:((typeof window!=='undefined'&&window.__KB_CONFIG)||{}).cdnBase||''}; }
  hedef(){ const v=this.props.view; return v==='pending'?{f:'Onay bekliyor',q:'',suz:''}:v==='news'?{f:this.state.filter,q:this.state.q.trim(),suz:suzgecAnahtari(this.state.suzgec)}:null; }
  esitle(){ const {db,api}=this.props; const hs=db&&db.haberSorgu, h=this.hedef(); if(!hs||!h||!api||!api.sb||!api.sb()) return;
    const d=SUZGEC[h.f]||'tumu'; if(hs.durum===d&&(hs.q||'')===h.q&&(hs.suz||'')===(h.suz===suzgecAnahtari(bosSuzgec())?'':h.suz)) return;
    const k=d+'|'+h.q+'|'+h.suz; if(this.__esit===k&&Date.now()-this.__esitT<3000) return; this.__esit=k; this.__esitT=Date.now(); this.sorgula(h.f,h.q,false); }
  /* 68: süzgeç değişince liste baştan */
  suzgecDegis=s=>this.setState({suzgec:s},()=>this.sorgula(this.state.filter,this.state.q,false));
  sorgula=async(filtre,q,ek)=>{ const {api,db,view}=this.props; const durum=SUZGEC[filtre]||'tumu', hs=(db&&db.haberSorgu)||{}, offset=ek?(hs.ids||[]).length:0, istek=++this.__istek;
    const suz=view==='news'?this.state.suzgec:bosSuzgec(), suzA=suzgecAnahtari(suz)===suzgecAnahtari(bosSuzgec())?'':suzgecAnahtari(suz);
    this.setState({yukleniyor:true});
    try{ const r=await haberleriGetir(this.baglam(),durum,(q||'').trim(),offset,50,suzgecYuku(suz)); if(istek!==this.__istek) return;
      const yeni=r.satirlar.map(x=>x.id), ids=ek?[...(hs.ids||[]),...yeni.filter(x=>!(hs.ids||[]).includes(x))]:yeni;
      api.setDb('news',a=>{ const m=new Map((ek?(a||[]):[]).map(x=>[x.id,x])); r.satirlar.forEach(x=>m.set(x.id,{...(m.get(x.id)||{}),...x})); return [...m.values()]; });
      api.setDb('haberSayac',r.sayilar); api.setDb('haberSorgu',{durum,q:(q||'').trim(),suz:suzA,toplam:r.toplam,ids});
    }catch(e){ if(istek===this.__istek) api.toast('error','Haberler alınamadı',hataMetni(e)); }
    finally{ if(istek===this.__istek) this.setState({yukleniyor:false}); } };
  dahaFazla(){ const {view,db}=this.props; if((view!=='news'&&view!=='pending')||this.state.yukleniyor||!db) return; const hs=db.haberSorgu; if(!hs||(hs.ids||[]).length>=hs.toplam) return;
    try{ if(window.innerHeight+window.scrollY<document.documentElement.scrollHeight-700) return; }catch(e){ return; }
    const h=this.hedef(); if(h) this.sorgula(h.f,h.q,true); }

  initials(n){ return basHarf(n); }
  fmt(n){ return (n||0).toLocaleString('tr-TR'); }
  tone(st){ return {Yayında:['var(--kb-basari-zemin, #E2F6D5)','var(--kb-basari-yazi, #163300)'],'Onay bekliyor':['#FFF1D1','#6B4500'],Taslak:['var(--kb-notr, #EDF0EA)','#454745'],Planlandı:['#DDF3F3','#0B4F55'],Onaylı:['var(--kb-basari-zemin, #E2F6D5)','var(--kb-basari-yazi, #163300)'],Bekliyor:['#FFF1D1','#6B4500'],Spam:['#FBE6E7','#A11F26'],Reddedildi:['#FBE6E7','#A11F26'],Arşivlendi:['var(--kb-notr, #EDF0EA)','#454745'],approved:['var(--kb-yumusak, #E2F6D5)','var(--kb-ana, #163300)'],pending:['#FFF1D1','#6B4500'],spam:['#FBE6E7','#A11F26'],rejected:['#FBE6E7','#A11F26']}[st]||['var(--kb-notr, #EDF0EA)','#454745']; }
  renderVals(){
    const {db,api,view,rid}=this.props; if(!db||!api) return {};
    const s=this.state, I=api.icons, yon=!!(api.izin&&api.izin('haber.yayinla'));
    /* GERÇEK: sözlükte yoksa satırın kendi adları (liste sunucudan zengin gelir) */
    const topic=n=>{ const t=db.topics.find(t=>t.id===(n&&n.topic)); return t||{name:(n&&n.topicName)||'Kategorisiz',color:(n&&n.topicColor)||'var(--kb-notr, #EDF0EA)',cover:''}; };
    const AGS=db.agencies||[];
    const by=n=>{ const g=n&&n.agency?AGS.find(x=>x.id===n.agency):null;
      if(g) return {kind:'agency',id:g.id,name:g.name,short:g.short,byline:g.byline||g.short,color:g.color||'var(--kb-notr, #EDF0EA)',logo:g.logo||'',ini:((g.short&&g.short.length<=3)?g.short:basHarf(g.name)).toLocaleUpperCase('tr'),house:g.kind==='house'};
      if(n&&n.agency&&n.agencyName) return {kind:'agency',id:n.agency,name:n.agencyName,short:n.agencyName,byline:n.agencyName,color:renkSec(n.agency),logo:'',ini:basHarf(n.agencyName),house:false};
      const a=db.authors.find(x=>x.id===(n&&n.author));
      if(a) return {kind:'author',id:a.id,name:a.name,short:a.name,color:a.color||'var(--kb-notr, #EDF0EA)',logo:a.avatar||'',ini:this.initials(a.name),house:false};
      if(n&&n.author&&n.authorName) return {kind:'author',id:n.author,name:n.authorName,short:n.authorName,color:renkSec(n.author),logo:'',ini:this.initials(n.authorName),house:false};
      return {kind:'none',id:'',name:(n&&n.byline)||'İmza seçilmemiş',short:'—',color:'var(--kb-notr, #EDF0EA)',logo:'',ini:'?',house:false}; };
    const byKind=b=>b.kind==='agency'?(b.house?'Kurum haberi':'Ajans haberi'):b.kind==='author'?'Yazar':'İmza seçilmemiş';
    const via=n=>n.importedVia||'';
    const del=n=>{ if(!yon) return api.toast('info','Yalnızca yöneticiler','Haberi yönetici siler.'); api.confirm('Haber silinsin mi?','','Sil',()=>{ if(view==='newsDetail') api.go('news'); haberSil(api,n); }); };
    const approve=n=>{ if(!yon) return api.toast('info','Yalnızca yöneticiler','Haberi yönetici onaylar.'); haberYayinla(api,n); };
    const out={isList:view==='news',lb:this.lbVals(),ncNew:view==='newsNew',ncEdit:view==='newsEdit',isPending:view==='pending',isDetail:view==='newsDetail',isFlow:view==='newsNew'||view==='newsEdit'};

    /* ── GERÇEK: liste = sunucunun döndürdüğü sıra (haberSorgu.ids) ── */
    const hs=db.haberSorgu||{ids:[]}, byId=new Map(db.news.map(x=>[x.id,x])), list=(hs.ids||[]).map(id=>byId.get(id)).filter(Boolean);
    const SY=db.haberSayac||{};
    const F=['Tümü','Yayında','Onay bekliyor','Taslak','Planlandı'];
    out.q=s.q; out.onQ=e=>{ const q=e.target.value; this.setState({q}); clearTimeout(this.__ara); this.__ara=setTimeout(()=>this.sorgula(this.state.filter,q,false),350); };
    out.filters=F.map(f=>({label:f,count:Number(SY[SUZGEC[f]]||0),pick:()=>{ this.setState({filter:f}); this.sorgula(f,s.q,false); },bg:s.filter===f?'var(--kb-ana, #163300)':'var(--kb-notr, #EDF0EA)',fg:s.filter===f?'#fff':'var(--kb-ana, #163300)'}));
    /* 68: ayrıntılı süzgeç (sekmelerin sonundaki düğme ve uygulanan süzgecin çipleri) */
    out.suzgec=s.suzgec; out.suzgecDegis=this.suzgecDegis; out.durumKodu=SUZGEC[s.filter]||'tumu';
    /* 69: süzgeçte kategori kartları (renk + kapak); üst kategori ardından alt kategorileri (haber ekleme akışındaki sıra) */
    out.suzKategoriler=(()=>{ const T=db.topics||[], ust=t=>t.parent?T.find(x=>x.id===t.parent):null, kart=t=>{ const u=ust(t); return {id:t.id,ad:t.name,ust:u?u.name:null,renk:t.color||null,kapak:t.cover||null}; };
      return T.filter(t=>!ust(t)).flatMap(t=>[t,...T.filter(x=>x.parent===t.id)]).map(kart); })()
      .sort((a,b)=>(a.ust||a.ad).localeCompare(b.ust||b.ad,'tr')||(a.ust?1:0)-(b.ust?1:0)||a.ad.localeCompare(b.ad,'tr'));
    /* 59: "Okunma" sütunu yalnız istatistik izniyle (tam kapsam ya da yazarın kendi haberleri); sunucu da izinsize sayıyı vermez */
    const okumaSutunu=!!(api.izin&&api.izin('istatistik.gor',true));
    out.okumaSutunu=okumaSutunu; out.izgara=okumaSutunu?'minmax(240px,3fr) 130px 90px 64px 110px 80px':'minmax(240px,3fr) 130px 64px 110px 80px';
    /* 44: satırda haberin kapağı (görsel ya da videonun afişi — listenin `cover` alanı, admin_panel_haberler › kapak); yoksa tür simgesi */
    out.rows=list.map(n=>{ const t=topic(n),[sBg,sFg]=this.tone(n.status); return {thumb:n.cover||'',hasThumb:!!n.cover,noThumb:!n.cover,title:n.title,meta:t.name+' · '+by(n).name+' · '+n.type,color:t.color,icon:I[{Galeri:'image',Video:'play','Son dakika':'bell','Köşe yazısı':'pen'}[n.type]||'news'],status:n.status,sBg,sFg,/* 68: sıfır 0 yazılır (— yalnız okunma izni yoksa) */views:n.views==null?'—':this.fmt(n.views),comments:this.fmt(Number(n.comments||0)),date:n.date,
      open:()=>api.go('newsDetail',n.id),edit:e=>{e.stopPropagation();api.go('newsEdit',n.id);},del:e=>{e.stopPropagation();del(n);}}; });
    out.noRows=!list.length&&!s.yukleniyor;
    /* 68: boş durum — süzgeç/arama/sekme varken "uyan yok", yoksa "henüz yok" (3B simge, BosDurum) */
    { const suzlu=s.filter!=='Tümü'||!!(s.q||'').trim()||suzgecAnahtari(s.suzgec)!==suzgecAnahtari(bosSuzgec());
      out.bos={simge:suzlu?'search':'globe',baslik:suzlu?'Bu süzgece uyan haber yok':'Henüz haber yok',eylem:suzlu?'Süzgeci temizle':'Haber ekle',
        tikla:suzlu?()=>{ this.setState({filter:'Tümü',q:'',suzgec:bosSuzgec()},()=>this.sorgula('Tümü','',false)); }:()=>api.go('newsNew')}; }

    const pend=view==='pending'?list.filter(n=>n.status==='Onay bekliyor'):[];
    out.pendingCount=view==='pending'?Math.max(pend.length,Number(SY.bekleyen||0)-(list.length-pend.length)):Number(SY.bekleyen||0); out.hasPending=pend.length>0; out.noPending=!pend.length&&!s.yukleniyor;
    out.approveAll=()=>{ if(!yon) return api.toast('info','Yalnızca yöneticiler','Haberleri yönetici onaylar.'); const liste=pend.slice();
      api.confirm(liste.length+' haber yayınlansın mı?','','Hepsini yayınla',async()=>{
        api.setDb('news',a=>a.map(x=>liste.some(p=>p.id===x.id)?{...x,status:'Yayında',date:'Şimdi'}:x)); let ok=0, hata='';
        for(const n of liste){ try{ await api.rpc('approve_article',{p_article_id:n.id}); ok++; }catch(e){ hata=hataMetni(e); } }
        if(ok) api.toast('success',ok+' haber yayınlandı',hata?(liste.length-ok)+' haber yayınlanamadı: '+hata:''); else api.toast('error','Yayınlanamadı',hata);
        api.yenile(); },'neutral'); };
    out.pendingCards=pend.map(n=>{ const a=by(n), t=topic(n), toAuthor=a.kind==='author'; return {cover:n.cover||'',hasCover:!!n.cover,noCover:!n.cover,title:n.title,spot:n.spot||'',topic:t.name,type:n.type,date:n.date,color:t.color,author:a.name,aColor:a.color,initials:a.ini,aHasLogo:!!a.logo,aNoLogo:!a.logo,aLogo:a.logo,source:via(n)||byKind(a),
      view:()=>api.go('newsDetail',n.id),edit:()=>api.go('newsEdit',n.id),approve:()=>approve(n),
      reject:()=>{ if(!yon) return api.toast('info','Yalnızca yöneticiler','Haberi yönetici geri gönderir.');
        api.modal({title:'Haber reddedilsin mi?',body:toAuthor?'Yazara geri bildirimin e-postayla iletilir ve haber düzeltme için ona döner.':'Haber reddedilenlere alınır; notun panel kayıtlarına eklenir.',icon:I.x,tone:'danger',confirm:'Reddet',fields:[{key:'reason',label:toAuthor?'Yazara not':'Not',type:'area',placeholder:'Neyin düzeltilmesi gerekiyor?',required:true}],
          onConfirm:v=>{ haberReddet(api,n,String(v.reason||'').trim()); }}); }}; });

    if(view==='newsDetail'){
      const n=db.news.find(x=>x.id===rid), dt=(db.haberDetay||{})[rid];
      if(!n){ out.d={title:'Yükleniyor…',spot:'',status:'',sBg:'var(--kb-notr, #EDF0EA)',sFg:'#454745',topicName:'',color:'var(--kb-notr, #EDF0EA)',author:'',aColor:'var(--kb-notr, #EDF0EA)',initials:'',aHasLogo:false,aNoLogo:true,aLogo:'',source:'',date:'',type:'',
        stats:[],bars:[],comments:[],media:[],hasMedia:false,noComments:true,commentCount:0,tagList:[],cover:'',noCover:true,coverLabel:'',pushInfo:'',canPush:false,push:()=>{},openAuthor:()=>{},goStats:()=>{},showcase:false}; return out; }
      const t=topic(n), a=by(n), [sBg,sFg]=this.tone(n.status), st=(dt&&dt.stats)||{}, cs=(dt&&dt.comments)||[];
      const v=Number(st.goruntulenme??n.views??0);
      const W=((dt&&dt.week)||[]).slice(-7), bv=W.map(x=>x.n), bm=Math.max(1,...bv), GUN=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
      const pushed=(dt&&dt.pushes)||[];
      /* 59: sayılar yalnız istatistik izniyle (sunucunun bayrağı: tam kapsam ya da yazarın kendi haberi) ve yayımlanmış haberde;
         beğenen/kaydeden listeleri (okur adı, e-posta) yalnız tam kapsamla */
      const yayimlandi=!!n.publishedAt&&new Date(n.publishedAt).getTime()<=Date.now();
      const istGoster=!!(dt&&dt.istatistikIzni)&&yayimlandi, listeIzni=!!(api.izin&&api.izin('istatistik.gor'));
      out.d={...n,gomuler:(dt&&dt.gomuler)||[],/* 68: hazır çeviriler (başlığın altında bayraklar) */ceviriler:(dt&&dt.translations)||[],canPush:!!(api.izin&&api.izin('bildirim.gonder'))&&n.status==='Yayında'&&!!api.pushNews,pushInfo:pushed.length?'Bu haber için '+pushed.length+' bildirim gönderildi · son: '+(pushed[0].at?new Date(pushed[0].at).toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'—')+(pushed[0].status?' ('+String(pushed[0].status).toLocaleLowerCase('tr')+')':''):'Bu haber için henüz bildirim gönderilmedi.',push:()=>api.pushNews(n),topicName:t.name,color:t.color,author:a.name,aColor:a.color,initials:a.ini,aHasLogo:!!a.logo,aNoLogo:!a.logo,aLogo:a.logo,source:byKind(a)+(via(n)?' · '+via(n):''),sBg,sFg,spot:n.spot||'',coverLabel:t.name?t.name+' · kapak':'Kapak görseli',
        openAuthor:()=>{ if(a.kind==='agency') api.go('agencyDetail',a.id); else if(a.kind==='author'&&api.izin&&api.izin('ekip.yonet')) api.go('authorDetail',a.id); else api.go('newsEdit',n.id); },goStats:()=>api.go('newsStats',n.id),istGoster,
        /* 68: sıfır 0 yazılır */stats:[['Okunma',this.fmt(v)],['Beğeni',this.fmt(Number(st.begeni||0))],['Yorum',this.fmt(Number(st.yorum??(dt&&dt.commentTotal)??cs.length)||0)],['Kaydetme',this.fmt(Number(st.kaydedilen||0))],['Ort. okuma',dt&&dt.avgRead!=null?dakikaSn(dt.avgRead):'0:00'],['Yayın tarihi',n.publishedAt?uzunTarih(n.publishedAt):(n.status==='Planlandı'?'Planlı':'—')]].map(([label,value],i)=>({label,value,icon:['M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z','M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z','M4 5h16v11H8l-4 4z','M6 3h12v18l-6-4-6 4z','M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z','M4 6h16v14H4zM4 10h16M8 3v4M16 3v4'][i],tint:['var(--kb-yumusak, #E2F6D5)','#FFD7EF','#E6F0FF','#FFEB69','#A0E1E1','var(--kb-notr, #EDF0EA)'][i],...(()=>{ const r=['newsStats',listeIzni?'newsLikes':null,'newsComments',listeIzni?'newsSaves':null,'newsStats',null][i]; return {go:r?()=>api.go(r,n.id):undefined,pasif:!r,cur:r?'pointer':'default'}; })()})).filter(()=>istGoster),
        bars:(istGoster?bv:[]).map((x,i)=>({h:Math.max(4,Math.round(x/bm*100))+'%',c:i===bv.length-1?'var(--kb-vurgu, #9FE870)':'var(--kb-notr-koyu, #E2E7DD)',label:(()=>{ const d=new Date(W[i].t); return isNaN(d)?'':GUN[d.getDay()]; })()})),
        commentCount:cs.length, noComments:!cs.length,
        /* 43: KAPAĞA BASINCA — kapak medyası büyük görünümde açılır; video ise oynar (önceden kapak tıklanmıyordu) */
        ...(()=>{ const md=(n.media&&n.media.length?n.media:[]), ki=n.kapakId?md.findIndex(m=>m.id===n.kapakId):-1, ci=ki>=0?ki:(md.length?0:-1), cm=ci>=0?md[ci]:null, ac=ci>=0?()=>this.setState({lb:ci}):null;
          return {coverAc:ac||undefined,coverRol:ac?'button':undefined,coverTab:ac?0:undefined,coverCur:ac?'pointer':'default',coverVid:!!(cm&&cm.kind==='video'),
            coverAria:cm?(cm.kind==='video'?'Videoyu oynat':'Medyayı büyüt'):undefined,coverTus:ac?e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); ac(); } }:undefined}; })(),
        ...(()=>{ const md=(n.media&&n.media.length?n.media:[]);
          const IC={image:'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4',video:'M8 5v14l11-7z',audio:'M9 18V6l10-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'};
          return {hasMedia:md.length>0,mediaCount:md.length+' dosya',media:md.map((m,mi)=>({open:()=>this.setState({lb:mi}),name:m.name,thumb:m.kind==='image'?(m.src||''):(m.poster||''),bg:{image:'var(--kb-yumusak, #E2F6D5)',video:'var(--kb-ana, #163300)',audio:'#FFD7EF'}[m.kind],icon:IC[m.kind],
            /* 43: oynatılamayan videoda oynat simgesi yok; durum doğru adıyla (atlanmış video "İşleniyor" görünüyordu) */
            iconOp:m.kind==='image'||(m.kind==='video'&&!m.src)?0:1,badge:{image:'Görsel',video:'Video'+(m.dur?' · '+m.dur:''),audio:'Ses'+(m.dur?' · '+m.dur:'')}[m.kind],
            meta:m.status&&m.status!=='ready'?({failed:'İşlenemedi',skipped:'Oynatılamıyor · çok uzun'}[m.status]||'İşleniyor'):''}))}; })(),
        comments:cs.map(c=>{ const [b,f]=this.tone(c.status), etiket={approved:'Onaylı',pending:'Bekliyor',spam:'Spam',rejected:'Reddedildi',deleted:'Silindi'}[c.status]||c.status; return {name:c.userName,color:c.color,initials:this.initials(c.userName),time:c.time,likes:c.likes,text:c.text,status:etiket,sBg:b,sFg:f,canApprove:c.status!=='approved',
          openUser:()=>{ if(c.username&&api.izin&&api.izin('kullanici.gor')) api.go('users'); },
          approve:async()=>{ api.setDb('haberDetay',hd=>({...hd,[rid]:{...hd[rid],comments:hd[rid].comments.map(x=>x.id===c.id?{...x,status:'approved'}:x)}}));
            try{ await api.rpc('moderate_comment',{p_comment_id:c.id,p_status:'approved'}); api.toast('success','Yorum onaylandı'); }catch(e){ api.toast('error','Onaylanamadı',hataMetni(e)); api.yenile(); } },
          del:()=>api.confirm('Yorum silinsin mi?','','Sil',async()=>{ api.setDb('haberDetay',hd=>({...hd,[rid]:{...hd[rid],comments:hd[rid].comments.filter(x=>x.id!==c.id)}}));
            try{ await api.rpc('delete_article_comment',{p_comment_id:c.id}); api.toast('success','Yorum silindi'); }catch(e){ api.toast('error','Silinemedi',hataMetni(e)); api.yenile(); } })}; }),
        edit:()=>api.go('newsEdit',n.id), del:()=>del(n),
        cover:n.cover||t.cover||'',noCover:!(n.cover||t.cover),tagList:(n.tags||[]),starIc:n.showcase?'★':'☆',publishLabel:n.status==='Yayında'?'Yayından kaldır':'Şimdi yayınla',
        togglePublish:()=>{ if(!yon) return; if(n.status==='Yayında') api.confirm('Yayından kaldırılsın mı?','','Yayından kaldır',()=>haberKaldir(api,n)); else approve(n); },
        showcaseLabel:n.showcase?'Vitrinden çıkar':'Vitrine ekle',
        info:[['Durum',n.status],['Tür',n.type],['Kategori',t.name],['İmza',a.kind==='agency'?(a.byline&&a.byline!==a.short?a.byline+' · Kaynak: '+a.short:a.short||a.byline):a.name],['Kaynak',via(n)?via(n).replace(/ servisinden/,''):(a.kind==='agency'&&!a.house?'Elle girildi':'—')],['Etiketler',(n.tags||[]).map(x=>'#'+x).join(' ')||'—'],['Yorumlar',n.allowComments===false?'Kapalı':'Açık']].map(([k,v])=>({k,v}))};
    }
    out.fl={}; out.f={};
    return out;
  }
  render() { return <AdminNewsSablon v={kapsam(this)} />; }
}
