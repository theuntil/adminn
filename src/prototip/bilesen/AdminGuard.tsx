// @ts-nocheck
/* eslint-disable */
/* Kaynak: AdminGuard.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import AdminGuardSablon from "../sablon/AdminGuard";
import { hataMetni } from "../veri/canli";
import { engelKaldir } from "../veri/alan/sistem";
import { kullanicilariGetir } from "../veri/alan/kisiler";

export default class AdminGuard extends DCLogic {
  state = { bq:'', bf:'all', bsel:null, gp:null, gpQ:'', gpText:'', w:'', bolum:null };
  /* 43: kural grupları ayrı bölümde açılıyor; başka sayfaya geçip dönünce ana görünüm */
  componentDidUpdate(onceki){ if(onceki.view!==this.props.view&&this.state.bolum) this.setState({bolum:null,gp:null}); }
  LEVELS={
    'Hafif':{gap:0,perHour:0,perDay:0,newWait:0,captcha:'Kapalı',links:'İzin ver',reportHide:10,strikes:5},
    'Dengeli':{gap:30,perHour:10,perDay:40,newWait:1,captcha:'Şüpheli durumda',links:'Onaya düşür',reportHide:5,strikes:3},
    'Sıkı':{gap:60,perHour:5,perDay:15,newWait:24,captcha:'Her zaman',links:'Engelle',reportHide:3,strikes:2}};
  nf(n){ return Number(n||0).toLocaleString('tr-TR'); }
  ini(n){ return (n||'?').split(' ').map(w=>w[0]).join('').slice(0,2).toLocaleUpperCase('tr'); }
  closeGp=()=>this.setState({gp:null,gpQ:'',gpText:''});
  /* yama 314: Ayarlar › Dil artık ayrı bileşen (components/admin/dil/DilYonetimi) — dil, çeviri dosyası ve yükleyici buradan kalktı */

  renderVals(){
    const {db,api}=this.props, s=this.state, view=this.props.view, nf=n=>this.nf(n);
    const out={v:{blocks:view==='blocks',guard:view==='commentGuard',locale:view==='locale'},stop:e=>e.stopPropagation(),
      bl:{hero:{},cards:[],rows:[]},bd:{open:false,cards:[],rows:[]},gp:{open:false,opts:[],items:[],cards:[]},
      cg:{hero:{},cards:[],levels:[],words:[],wordRows:[],content:[],bot:[],auto:[],muted:[],bars:[]}};
    if(!db||!api) return out;
    const sw=on=>({track:on?'var(--kb-ana, #163300)':'#C9CCC5',x:on?'18px':'0px'});
    const opt=(label,on,pick,desc)=>({label,on,desc:desc||'',hasDesc:!!desc,bd:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-acik, #F6FBF1)':'#fff',rb:on?'var(--kb-ana, #163300)':'#C9CCC5',ro:on?1:0,pick});
    const gp=s.gp;

    // ================= Engellemeler
    if(out.v.blocks){
      const B=db.blocks||[], kOf=b=>b.kind==='IP'?'ip':b.kind==='Cihaz'?'dev':'user';
      /* GERÇEK: IP engelleri (ip_bans), hesap/yorum engelleri ve e-posta adresi/alan adı engelleri (yama 312); cihaz engeli bu sürümde yok */
      const IC={ip:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',dev:'M7 3h10v18H7zM11 18h2',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0'};
      const TN={ip:'#E6F0FF',dev:'#FFF1D1',user:'#FFD7EF'};
      const q=s.bq.trim().toLocaleLowerCase('tr'), cnt=k=>B.filter(b=>kOf(b)===k).length, pickF=k=>()=>this.setState({bf:s.bf===k?'all':k});
      const rows=B.filter(b=>(s.bf==='all'||kOf(b)===s.bf)&&(!q||[b.value,b.note,b.reason,b.by].join(' ').toLocaleLowerCase('tr').includes(q)));
      out.bl={q:s.bq,onQ:e=>this.setState({bq:e.target.value}),add:()=>api.flow&&api.flow('block'),toGuard:()=>api.go('commentGuard'),
        hero:{k:'Aktif engel',v:String(B.length),d:cnt('ip')+' IP · '+cnt('user')+' hesap',ring:'transparent',go:()=>this.setState({bf:'all'})},
        /* yama 316 (6f): cihaz engeli yok — "Bu sürümde yok" kartı kalktı */
        cards:[['ip','IP adresi','Tek adres'],['user','Kullanıcı','Hesap, yorum yasağı ve e-posta']].map(([k,label,d])=>({k:label,v:String(cnt(k)),d,icon:IC[k],bg:s.bf===k?'var(--kb-yumusak, #E2F6D5)':'var(--kb-notr-acik, #F6F7F4)',ring:s.bf===k?'var(--kb-ana, #163300)':'transparent',cur:'pointer',go:pickF(k)})),
        rows:rows.map(b=>{ const k=kOf(b); return {value:b.value,kind:b.kind,icon:IC[k],tint:TN[k],ff:k==='user'?'inherit':'ui-monospace,Menlo,monospace',line:[b.kind==='Kullanıcı'&&b.userName?b.userName:b.note,b.reason,(b.by&&b.by!=='—'?b.by+' · ':'')+(b.time||'')].filter(Boolean).join(' · '),dur:b.dur||'Kalıcı',scope:b.scope||'Tüm site',open:()=>this.setState({bsel:b.id})}; }),
        empty:!rows.length,emptyT:B.length?'Bu süzgece uyan engel yok':'Henüz engel yok',emptyS:''};
      const b=B.find(x=>x.id===s.bsel);
      if(b&&!gp){ const k=kOf(b), close=()=>this.setState({bsel:null});
        out.bd={open:true,close,title:b.value,desc:[{ip:'IP engeli',dev:'Cihaz engeli',user:b.eposta?'E-posta engeli':'Kullanıcı engeli'}[k],b.note].filter(Boolean).join(' · '),
          cards:[['Durum',b.kind==='IP'?(b.vpc==='kaldirilacak'?'Kaldırılıyor':'Etkin'):b.eposta?(b.expired?'Süresi doldu':'Etkin'):(b.closed?'Hesap kapalı':'Yorum yasağı'),b.kind==='IP'?'Sunucu ve Cloudflare engeli':b.eposta?'Kayıt, giriş ve bülten':'Hesap kısıtı','#FBE6E7'],['Süre',b.durKisa||b.dur||'Kalıcı',(b.durAlt||'')+(b.scope||'Tüm site'),'var(--kb-notr-acik, #F6F7F4)']].map(([k2,v,d,bg])=>({k:k2,v,d,bg})),
          rows:[['Tür',b.kind],['Sebep',b.reason||'Belirtilmedi'],['Kapsam',b.kind==='IP'?'Tüm site · bu adresten sayfalar açılmaz':b.eposta?'Giriş ve üyelik · bu adresle kayıt ve giriş yapılamaz, bültene abone olunamaz':b.closed?'Giriş ve üyelik · hesap kapalı, site okunabilir':'Yorumlar · okur yorum yazamaz'],['Ekleyen',b.by||'—'],['Eklendi',b.time||'—']].map(([k2,v])=>({k:k2,v})),
          changeDur:()=>b.kind==='IP'?this.setState({gp:{kind:'dur',id:b.id}}):api.toast('info','Süre değiştirilemez','Engeli kaldırıp yeni süreyle yeniden ekle.'),
          remove:()=>api.confirm('Engel kaldırılsın mı?','','Engeli kaldır',()=>{ engelKaldir({sb:api.sb()},b).then(()=>{ this.setState({bsel:null}); api.toast('success','Engel kaldırıldı',b.value); api.yenile(); },e=>api.toast('error','Kaldırılamadı',hataMetni(e))); })}; }
      if(gp&&gp.kind==='dur'){ const b2=B.find(x=>x.id===gp.id)||{};
        out.gp={...out.gp,open:true,close:this.closeGp,title:'Engel süresi',desc:'Süre dolunca engel kendiliğinden kalkar.',isOpts:true,
          opts:['24 saat','7 gün','Kalıcı'].map(d=>opt(d,(b2.dur||'Kalıcı')===d,()=>{ this.closeGp(); api.rpc('admin_ip_yasakla',{p_ip:b2.value,p_sebep:b2.reason||null,p_sure:d==='24 saat'?'24h':d==='7 gün'?'7d':'',p_not:b2.note||null}).then(()=>{ api.toast('success','Süre güncellendi',d); api.yenile(); },e=>api.toast('error','Güncellenemedi',hataMetni(e))); }))}; }
    }

    // ================= Yorum güvenliği
    if(out.v.guard){
      const G=db.cguard||{}, set=(p,keepLevel)=>api.setDb('cguard',g=>({...g,...p,...(keepLevel?{}:{level:'Özel'})}));
      const PK={
        gap:{title:'Yorumlar arası bekleme',desc:'Aynı okur iki yorum arasında en az bu kadar bekler.',icon:'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',map:{'Bekleme yok':0,'15 saniye':15,'30 saniye':30,'1 dakika':60,'5 dakika':300}},
        perHour:{title:'Saatlik yorum sınırı',desc:'Bir okurun bir saatte yazabileceği en fazla yorum.',icon:'M4 20V10M10 20V4M16 20v-7M22 20H2',map:{'5 yorum':5,'10 yorum':10,'20 yorum':20,'Sınırsız':0}},
        perDay:{title:'Günlük yorum sınırı',desc:'Bir okurun bir günde yazabileceği en fazla yorum.',icon:'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4',map:{'15 yorum':15,'40 yorum':40,'100 yorum':100,'Sınırsız':0}},
        newWait:{title:'Yeni üye bekleme süresi',desc:'Yeni açılan hesap ilk yorumunu bu süreden sonra yazabilir.',icon:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',map:{'Bekleme yok':0,'1 saat':1,'24 saat':24,'3 gün':72}},
        captcha:{title:'Doğrulama (CAPTCHA)',desc:'Yorum gönderirken “robot değilim” doğrulaması.',icon:'M12 3l8 3v6c0 4.5-3.5 7.6-8 9-4.5-1.4-8-4.5-8-9V6z',map:{'Kapalı':'Kapalı','Şüpheli durumda':'Şüpheli durumda','Her zaman':'Her zaman'},d:{'Şüpheli durumda':'Hızlı yazan, yeni ya da engelli ağdan gelen okurlara sorulur.','Her zaman':'Her yorumda sorulur; yorum sayısını düşürebilir.'}},
        links:{title:'Bağlantı içeren yorumlar',desc:'İçinde link olan yorumlara ne yapılsın?',icon:'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',map:{'İzin ver':'İzin ver','Onaya düşür':'Onaya düşür','Engelle':'Engelle'}},
        maxLinks:{title:'En fazla bağlantı',desc:'Bir yorumda bulunabilecek bağlantı sayısı.',icon:'M5 9h14M5 15h14M10 4L8 20M16 4l-2 16',map:{'1 bağlantı':1,'2 bağlantı':2,'3 bağlantı':3}},
        minLen:{title:'En kısa yorum',desc:'Bundan kısa yorumlar gönderilemez.',icon:'M5 12h6',map:{'Sınır yok':0,'10 karakter':10,'20 karakter':20}},
        maxLen:{title:'En uzun yorum',desc:'Bundan uzun yorumlar gönderilemez.',icon:'M5 6h14M5 11h14M5 16h9',map:{'500 karakter':500,'1.000 karakter':1000,'2.000 karakter':2000}},
        reportHide:{title:'Şikâyetle gizleme',desc:'Bir yorum bu kadar şikâyet alınca incelemeye kadar gizlenir.',icon:'M5 21V4h11l-2 4 2 4H5',map:{'3 şikâyet':3,'5 şikâyet':5,'10 şikâyet':10,'Kapalı':0}},
        strikes:{title:'İhlalde susturma',desc:'Bir okurun bu kadar yorumu reddedilince hesabı susturulur.',icon:'M5 5l14 14M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',map:{'2 ihlal':2,'3 ihlal':3,'5 ihlal':5,'Kapalı':0}},
        muteDays:{title:'Susturma süresi',desc:'Susturulan okur ne kadar süre yorum yazamasın?',icon:'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',map:{'1 gün':1,'7 gün':7,'30 gün':30,'Süresiz':0}},
        trustAfter:{title:'Güvenilir okur eşiği',desc:'Bu kadar yorumu onaylanan okurun sonraki yorumları onay beklemeden yayınlanır.',icon:'M5 12.5l4.5 4.5L19 7',map:{'3 yorum':3,'5 yorum':5,'10 yorum':10}},
        wordMode:{title:'Eşleşme biçimi',desc:'Yeni eklenen kelime yorumda nasıl aransın?',icon:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',map:{'Tam kelime':'Tam kelime','İçinde geçen':'İçinde geçen'},d:{'Tam kelime':'“bahis” yalnızca ayrı bir kelimeyse yakalanır.','İçinde geçen':'“bahisçi” gibi içinde geçen kelimeler de yakalanır; yanlış eşleşme artabilir.'}},
        wordAction:{title:'Yakalanınca',desc:'Yasaklı kelime içeren yoruma ne yapılsın?',icon:'M13 2L4 14h7l-1 8 9-12h-7z',map:{'Yıldızla gizle':'Yıldızla gizle','Onaya düşür':'Onaya düşür','Reddet':'Reddet'},d:{'Yıldızla gizle':'Yorum yayınlanır, kelime *** olarak görünür.','Onaya düşür':'Yorum bir editör onaylayana kadar görünmez.','Reddet':'Yorum hiç kaydedilmez; okura uyarı gösterilir.'}}};
      const cur=k=>{ const m=PK[k].map; return Object.keys(m).find(l=>m[l]===G[k])||String(G[k]); };
      /* GERÇEK: ayarlar yorum_guvenlik tablosunda; gizli tuzak alanı gerçek (yama 312).
         CAPTCHA kaldırıldı: sunucuda doğrulama Supabase'in kendi ayarı */
      const prow=(k,label,desc)=>({label:label||PK[k].title,desc:desc||PK[k].desc,icon:PK[k].icon,isPick:true,isToggle:false,val:cur(k),run:()=>this.setState({gp:{kind:'opts',key:k}})});
      const trow=(k,label,desc,icon)=>{ const on=!!G[k]; return {label,desc:'',icon,isPick:false,isToggle:true,on,...sw(on),run:e=>{ if(e&&e.stopPropagation) e.stopPropagation(); set({[k]:!on}); }}; };
      const W=G.words||[], st=G.stats||{}, days=(st.days||[]).slice(-7), mx=Math.max(1,...days);
      const addWords=list=>{ const have=W.map(x=>x.w), fresh=[...new Set(list.map(x=>x.trim().toLocaleLowerCase('tr')).filter(x=>x.length>=2&&!have.includes(x)))]; if(!fresh.length) return 0; set({words:[...fresh.map((w,i)=>({id:'w'+Date.now().toString(36)+i,w,hits:0})),...W]},true); return fresh.length; };
      const addOne=()=>{ const t=s.w.trim(); if(t.length<2){ api.toast('error','En az 2 karakter yaz'); return; } const n=addWords([t]); this.setState({w:''}); api.toast(n?'success':'info',n?'Kelime eklendi':'Bu kelime zaten listede',t); };
      out.cg={
        hero:{k:'Son 7 günde reddedilen',v:nf(days.reduce((a,b)=>a+b,0)),d:'Bugün '+nf(days.length?days[days.length-1]:0)+' yorum · düzey: '+(G.level||'Özel'),ring:'transparent',go:()=>api.go('comments')},
        bars:days.map((v,i)=>({h:Math.round(v/mx*100)+'%',hc:i===days.length-1?'var(--kb-vurgu, #9FE870)':'rgba(var(--kb-vurgu-rgb, 159,232,112),.4)',t:v+' yorum'})),
        cards:[['İncelemede',String(st.held||0),'Son 7 gün · bir editörün bakması gerekiyor','M4 5h16v11H9l-5 4z','#FFF1D1',()=>api.go('comments')],['Yasaklı kelime',String(W.length),(G.filterOn?'Süzgeç açık':'Süzgeç kapalı')+' · '+String(G.wordAction||'').toLocaleLowerCase('tr'),'M5 5l14 14M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z','var(--kb-notr-acik, #F6F7F4)',()=>this.setState({bolum:'words',gp:null})],['Susturulan okur',String((G.muted||[]).length),'Yorum yazamıyor','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0','var(--kb-notr-acik, #F6F7F4)',()=>this.setState({bolum:'muted',gp:null})]].map(([k,v,d,icon,bg,go])=>({k,v,d,icon,bg,ring:'transparent',cur:go?'pointer':'default',go:go||(()=>{})})),
        levels:[['Hafif','','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 14s1.5 2 4 2 4-2 4-2'],['Dengeli','','M12 3l8 3v6c0 4.5-3.5 7.6-8 9-4.5-1.4-8-4.5-8-9V6z'],['Sıkı','','M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z']].map(([k,desc,icon])=>{ const on=G.level===k; return {label:k,desc,icon,on,bd:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-acik, #F6FBF1)':'#fff',ib:on?'var(--kb-vurgu, #9FE870)':'var(--kb-notr, #EDF0EA)',rb:on?'var(--kb-ana, #163300)':'#C9CCC5',ro:on?1:0,pick:()=>{ set({...this.LEVELS[k],level:k},true); api.toast('success','Koruma düzeyi: '+k,'Sınırlar bu düzeye göre ayarlandı.'); }}; }),
        w:s.w,onW:e=>this.setState({w:e.target.value}),wKey:e=>{ if(e.key==='Enter'){ e.preventDefault(); addOne(); } },addW:addOne,
        wordSub:W.length+' ifade · süzgeç '+(G.filterOn?'açık':'kapalı'),
        words:W.map(x=>({w:x.w,hits:'',aria:x.w+' kelimesini kaldır',del:()=>set({words:W.filter(y=>y.id!==x.id)},true)})),noWords:!W.length,
        bulk:()=>this.setState({gp:{kind:'bulk'},gpText:''}),
        /* GERÇEK: süzgecin ana anahtarı (kapalıyken liste yorumlarda aranmaz) */
        wordRows:[trow('filterOn','Yasaklı kelime süzgeci','Açıkken listedeki ifadeler yorumlarda aranır.','M12 3l8 3v6c0 4.5-3.5 7.6-8 9-4.5-1.4-8-4.5-8-9V6z'),prow('wordMode'),prow('wordAction')],
        content:[prow('links'),prow('maxLinks'),prow('minLen'),prow('maxLen'),trow('caps','BÜYÜK HARF süzgeci','Tamamı büyük harfle yazılan yorumlar onaya düşer.','M4 18l5-12 5 12M6 14h6M16 18V9l4 9'),trow('repeat','Tekrarlanan karakterler','“çoooook” gibi uzatmalar kısaltılır.','M4 12h4l2-6 4 12 2-6h4'),trow('emojiOnly','Yalnızca emoji yorumu engelle','İçinde hiç yazı olmayan yorumlar gönderilemez.','M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 10h.01M15 10h.01M8 14s1.5 2 4 2 4-2 4-2')],
        bot:[prow('gap'),prow('perHour'),prow('perDay'),prow('newWait'),trow('dupe','Aynı yorumu tekrar engelle','Bir okur aynı metni ikinci kez gönderemez.','M8 8h11v11H8zM5 16V5h11'),trow('honeypot','Gizli tuzak alanı','Botların doldurduğu görünmez alan; okurlar fark etmez.','M12 3l8 3v6c0 4.5-3.5 7.6-8 9-4.5-1.4-8-4.5-8-9V6z')],
        auto:[prow('reportHide'),prow('strikes'),prow('muteDays'),trow('trustOn','Güvenilir okurlar','Yeterince onaylı yorumu olan okurlar onay beklemez.','M5 12.5l4.5 4.5L19 7'),prow('trustAfter')],
        /* 43: KURALLAR AYRI BÖLÜMDE — ana sayfada koruma düzeyi ve özet; her grup kendi bölümünde açılır */
        ...(()=>{ const B=s.bolum, ac=k=>()=>this.setState({bolum:k,gp:null}), M=(G.muted||[]).length, sayiMetni=(n,b)=>n?nf(n)+' '+b:null;
          const gun=n=>n?n+' gün':'süresiz', aralik=(G.minLen?nf(G.minLen):'0')+'–'+nf(G.maxLen||0)+' karakter';
          const GIR=[
            ['words','Yasaklı kelimeler','M5 5l14 14M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',[W.length?nf(W.length)+' ifade':'Liste boş',G.filterOn?'süzgeç açık':'süzgeç kapalı',G.filterOn?String(G.wordAction||'').toLocaleLowerCase('tr'):null]],
            ['content','İçerik kuralları','M5 6h14M5 11h14M5 16h9',['Bağlantı: '+cur('links').toLocaleLowerCase('tr'),aralik]],
            ['bot','Bot ve spam koruması','M12 3l8 3v6c0 4.5-3.5 7.6-8 9-4.5-1.4-8-4.5-8-9V6z',[G.gap?cur('gap')+' bekleme':'Bekleme yok',G.perHour?'saatte '+nf(G.perHour):'saatlik sınır yok',G.perDay?'günde '+nf(G.perDay):'günlük sınır yok']],
            ['auto','Otomatik işlemler','M13 2L4 14h7l-1 8 9-12h-7z',[G.reportHide?nf(G.reportHide)+' şikâyette gizle':'Şikâyetle gizleme kapalı',G.strikes?nf(G.strikes)+' ihlalde '+gun(G.muteDays)+' susturma':'İhlalde susturma kapalı',G.trustOn?'güvenilir okur '+nf(G.trustAfter||0)+' yorum':null]],
            ['muted','Susturulan okurlar','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',[sayiMetni(M,'okur susturuldu')||'Susturulan okur yok']]];
          const sec=GIR.find(x=>x[0]===B);
          return {ana:!sec,detay:!!sec,geri:()=>this.setState({bolum:null,gp:null}),bolumAd:sec?sec[1]:'',
            b:{words:B==='words',content:B==='content',bot:B==='bot',auto:B==='auto',muted:B==='muted'},
            girisler:GIR.map(([k,label,icon,ozet])=>({label,icon,ozet:ozet.filter(Boolean).join(' · '),aria:label+' ayarlarını aç',ac:ac(k)}))}; })(),
        muted:(G.muted||[]).map(m=>({name:m.name,ini:this.ini(m.name),line:[m.reason,m.left].filter(Boolean).join(' · '),lift:()=>{ set({muted:(G.muted||[]).filter(x=>x.id!==m.id)},true); api.toast('success','Susturma kaldırıldı',m.name); }})),noMuted:!(G.muted||[]).length,
        mute:()=>this.setState({gp:{kind:'mute'},gpQ:''})};
      if(gp&&gp.kind==='opts'&&PK[gp.key]){ const P=PK[gp.key], c=cur(gp.key);
        out.gp={...out.gp,open:true,close:this.closeGp,title:P.title,desc:P.desc,isOpts:true,opts:Object.keys(P.map).map(l=>opt(l,l===c,()=>{ set({[gp.key]:P.map[l]},gp.key==='wordMode'||gp.key==='wordAction'||gp.key==='muteDays'||gp.key==='trustAfter'||gp.key==='maxLinks'||gp.key==='minLen'||gp.key==='maxLen'); this.closeGp(); api.toast('success',P.title+' güncellendi',l); },(P.d||{})[l]))}; }
      if(gp&&gp.kind==='bulk'){ const list=s.gpText.split(/[\n,;]+/).map(x=>x.trim()).filter(x=>x.length>=2);
        out.gp={...out.gp,open:true,close:this.closeGp,title:'Toplu kelime ekle',desc:'Bir listeyi yapıştır; zaten ekli olanlar atlanır.',isBulk:true,text:s.gpText,onText:e=>this.setState({gpText:e.target.value}),count:list.length?list.length+' kelime algılandı':'Henüz kelime yok',
          save:()=>{ if(!list.length){ api.toast('error','Eklenecek kelime yok'); return; } const n=addWords(list); this.closeGp(); api.toast(n?'success':'info',n?n+' kelime eklendi':'Hepsi zaten listede',list.length-n?(list.length-n)+' tanesi atlandı':''); }}; }
      if(gp&&gp.kind==='mute'){ const M=G.muted||[], U=(s.muteU||[]).filter(u=>!M.some(m=>m.id===u.id));
        const ara=v=>{ this.setState({gpQ:v}); clearTimeout(this.__mAra); this.__mAra=setTimeout(()=>kullanicilariGetir({sb:api.sb(),cdn:''},{q:v.trim()}).then(r=>this.setState({muteU:r.users}),()=>{}),300); };
        if(!s.muteU&&!this.__mIlk){ this.__mIlk=true; setTimeout(()=>ara(''),0); }
        out.gp={...out.gp,open:true,close:()=>{ this.__mIlk=false; this.setState({muteU:null}); this.closeGp(); },title:'Okur sustur',desc:'Seçtiğin okur '+cur('muteDays').toLocaleLowerCase('tr')+' boyunca yorum yazamaz; siteyi okumaya devam eder.',isList:true,q:s.gpQ,onQ:e=>ara(e.target.value),ph:'Ad ya da e-posta ara',empty:!U.length,
          items:U.slice(0,30).map(u=>({title:u.name,sub:u.email||'',flag:'',fbg:u.color||'#FFD7EF',fini:this.ini(u.name),pick:()=>{ this.__mIlk=false; this.setState({muteU:null}); set({muted:[{id:u.id,name:u.name,email:u.email,reason:'Elle susturuldu',left:G.muteDays?G.muteDays+' gün':'Süresiz'},...M]},true); this.closeGp(); api.toast('success','Okur susturuldu',u.name); }}))}; }
    }

    // ================= Bölge ve dil: <DilYonetimi> (şablonda yerleşik; mantık bileşende)
    return out;
  }
  render() { return <AdminGuardSablon v={kapsam(this)} />; }
}
