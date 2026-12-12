// @ts-nocheck
/* eslint-disable */
/* Kaynak: AdminSystem.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import { PANEL_SURUMU, surumOku, surumUyumlu } from "@/lib/surum-uyumu";
import { epostaAyarYaz } from "../veri/alan/eposta";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import AdminSystemSablon from "../sablon/AdminSystem";
import { siteKok, renkSec, hataMetni, onceMetni } from "../veri/canli";
import { aboneleriGetir, aboneSilmeIzni, ABONE_SUZGEC, GUNLER, kayitlariGetir, KAYIT_GRUP } from "../veri/alan/sistem";
import { csvMetni } from "@/lib/kayitlar";
import { r2Yukle } from "@/lib/upload";
import { sifreGucu, EN_AZ_PUAN } from "@/lib/sifre-gucu";

const AYAR_SEKMELERI=new Set(['general','maint','brand','region','seo','comments','social','mail','security','policies','storage','altyapi']);
export default class AdminSystem extends DCLogic {
  dots(labels,cur,fin,txt){ const n=labels.length, c=Math.max(1,Math.min(cur||1,n)), i0=c-1, m=Math.min(n,4); this.flowTop(); const st=n>m?Math.min(Math.max(i0-1,0),n-m):0, pos=fin?m-1:i0-st, pc=fin||m<2?100:pos===0?5:Math.round(pos/(m-1)*100); return {total:n,now:fin?n:c,key:(fin?'f':'s'+c)+(txt?':'+txt:''),text:txt||(fin?'Tamamlandı':'Adım '+c+' / '+n+': '+labels[c-1]),w:Math.max(1,m-1)*132+'px',pw:pc+'%',rl:pc>=100?'100%':'calc('+pc+'% + 6px)',sw:(m>1?(n-1)/(m-1)*100:100)+'%',tx:'translateX(-'+(n>1?st/(n-1)*100:0)+'%)',dots:labels.map((l,i)=>{ const on=!fin&&i===i0, inw=i>=st&&i<st+m; return {label:l,i,on:on?'1':'0',op:inw?1:0,pe:inw?'auto':'none',lc:on?'#0E0F0C':'#454745',lw:on?700:400,ac:on?'step':undefined,aria:'Adım '+(i+1)+': '+l}; })}; }
  flowTop(){ if(typeof window==='undefined'||typeof MutationObserver==='undefined'||window.__flowTop) return; window.__flowTop=1; try{ new MutationObserver(ms=>ms.forEach(m=>{ const el=m.target; if(el&&el.scrollTop) el.scrollTop=0; })).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-step']}); }catch(e){} }
  state = { qrOpen:null, dgIn:'', dgErr:'', pfl:null, stw:null, me:null, pe:null, stTab:'general', pvDark:false, drafts:{}, bf:'Tümü', lq:'', lf:'Tümü', running:{}, nt:{title:'',body:'',news:'',target:'Herkes',err:false,plats:['ios','android'],img:true,when:'Hemen',at:'',aud:'all',cats:[],cities:[],users:[],devs:[],link:'news',url:''}, ntStep:1, pk:null, pkQ:'', ntDone:null, pvTab:'ios', nsOpen:false, nsd:null, sq:'', sf:'Tümü', sd:null, history:[{title:'Merkez Bankası faiz kararını açıkladı',target:'Herkes',time:'Bugün 09:43',reach:'412.300',open:'%18,2 açılma',plats:['iOS','Android','Web']},{title:'Milli takım kadrosu açıklandı',target:'Spor takipçileri',time:'Dün 21:31',reach:'186.920',open:'%24,7 açılma',plats:['iOS','Android']},{title:'Haftanın özeti hazır',target:'Premium',time:'Pazar 10:00',reach:'6.410',open:'%41,0 açılma',plats:['Web']}], slide:0, tick:0, full:false, now:new Date(), sessions:[{id:'s1',device:'MacBook Pro · Chrome',meta:'İstanbul · şu an aktif',icon:'M3 5h18v12H3zM8 21h8M12 17v4',current:true},{id:'s2',device:'iPhone 15 · Gündem24 uygulaması',meta:'İstanbul · 2 saat önce',icon:'M7 3h10v18H7zM11 18h2'},{id:'s3',device:'Windows · Edge',meta:'Ankara · 3 gün önce',icon:'M3 5h18v12H3zM8 21h8M12 17v4'}], prevView:null };
  PROFILE={name:'',email:'',title:'',twofa:false};
  componentDidMount(){ this.__kapandi=false; this.t=setInterval(()=>this.setState(s=>{ const iv=(this.tvOku().interval)||12; const tick=s.tick+1; return tick>=iv?{tick:0,slide:s.slide+1,now:new Date()}:{tick,now:new Date()}; }),1000);
    this.onKey=e=>{ if(e.key==='Escape'&&this.state.full) this.setState({full:false}); }; window.addEventListener('keydown',this.onKey);
    this.__kay=()=>{ this.abDaha(); this.kayitDaha(); }; window.addEventListener('scroll',this.__kay,{passive:true});
    if(this.props.api&&this.props.api.eylem) this.props.api.eylem('kayitCsv',()=>this.kayitCsv()); }
  /* ── GERÇEK: kayıtlar sunucuda süzülür (admin_kayitlar), 100'er satır; CSV en çok 5000 satır ── */
  __kIst=0;
  kayitGetir(ara,f,ek){ const {api,db}=this.props; if(!api||!api.sb||!api.sb()) return; const ist=++this.__kIst; this.__kYuk=true;
    const eski=ek?((db&&db.logs)||[]):[], son=eski[eski.length-1], grup=KAYIT_GRUP[f]||'';
    kayitlariGetir({sb:api.sb()},{ara:(ara||'').trim(),grup,once:ek&&son?{at:son.at,id:son.id}:null}).then(r=>{ if(ist!==this.__kIst) return; api.ata({logs:[...eski,...r.satirlar],kayitSorgu:{ara:(ara||'').trim(),grup,daha:r.daha}}); },
      e=>{ if(ist===this.__kIst) api.toast('error','Kayıtlar alınamadı',hataMetni(e)); }).finally(()=>{ if(ist===this.__kIst) this.__kYuk=false; }); }
  kayitDaha(){ const {view,db}=this.props; if(view!=='logs'||this.__kYuk||!db||!db.kayitSorgu||!db.kayitSorgu.daha) return;
    try{ if(window.innerHeight+window.scrollY<document.documentElement.scrollHeight-600) return; }catch(e){ return; } this.kayitGetir(this.state.lq,this.state.lf,true); }
  kayitCsv(){ const {api}=this.props, s=this.state; api.toast('info','Kayıtlar hazırlanıyor…');
    kayitlariGetir({sb:api.sb()},{ara:(s.lq||'').trim(),grup:KAYIT_GRUP[s.lf]||'',limit:5000}).then(r=>{
      const metin='\ufeff'+csvMetni(r.satirlar.map(x=>x.raw)), blob=new Blob([metin],{type:'text/csv;charset=utf-8'}), a=document.createElement('a'), ad='kayitlar-'+new Date().toISOString().slice(0,10)+'.csv';
      a.href=URL.createObjectURL(blob); a.download=ad; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500);
      api.toast('success','Kayıtlar dışa aktarıldı',ad+' · '+r.satirlar.length.toLocaleString('tr-TR')+' satır'+(r.daha?' (ilk 5000)':'')); },e=>api.toast('error','Dışa aktarılamadı',hataMetni(e))); }
  componentWillUnmount(){ this.__kapandi=true; clearInterval(this.t); window.removeEventListener('keydown',this.onKey); window.removeEventListener('scroll',this.__kay); clearTimeout(this.__ara); clearTimeout(this.__kAra); if(this.props.api&&this.props.api.eylem) this.props.api.eylem('kayitCsv',null); }
  /* ── GERÇEK: aboneler sunucuda süzülür ve 50'şer gelir; liste ekrana yazılır (silme sayılmaz) ── */
  __abIstek=0;
  abGetir(q,f,ek){ const {api,db}=this.props; if(!api||!api.sb||!api.sb()) return; const as=(db&&db.aboneSorgu)||{}, istek=++this.__abIstek, suzgec=ABONE_SUZGEC[f]||'tumu'; this.__abYuk=true;
    const eski=ek?((db&&db.subscribers)||[]):[];
    aboneleriGetir({sb:api.sb()},{q:(q||'').trim(),suzgec,offset:ek?eski.length:0}).then(r=>{ if(istek!==this.__abIstek) return; const var_=new Set(eski.map(x=>x.id));
      api.ata({subscribers:[...eski,...r.satirlar.filter(x=>!var_.has(x.id))],aboneSayac:r.sayilar,aboneDagilim:r.dagilim,aboneSorgu:{q:(q||'').trim(),suzgec,toplam:r.toplam}}); },
      e=>{ if(istek===this.__abIstek) api.toast('error','Aboneler alınamadı',hataMetni(e)); }).finally(()=>{ if(istek===this.__abIstek) this.__abYuk=false; }); }
  abDaha(){ const {view,db}=this.props; if(view!=='subscription'||this.__abYuk||!db) return; const as=db.aboneSorgu; if(!as||(db.subscribers||[]).length>=as.toplam) return;
    try{ if(window.innerHeight+window.scrollY<document.documentElement.scrollHeight-600) return; }catch(e){ return; } this.abGetir(this.state.sq,this.state.sf,true); }
  /* GERÇEK: geçiş anahtarları Supabase Auth'ta (deneysel passkey API); sunucuda kapalıysa satır bunu söyler */
  async pkYukle(){ if(this.__pkY) return; this.__pkY=true; const sb=this.props.api&&this.props.api.sb&&this.props.api.sb(); if(!sb){ this.__pkY=false; return; }
    try{ const {data,error}=await sb.auth.passkey.list(); if(error) throw error; this.setState({pkDurum:'acik',pkListe:Array.isArray(data)?data:[]}); }
    catch(e){ const m=String((e&&(e.code||''))+' '+(e&&e.message||'')+' '+(e&&e.status||'')); this.setState({pkDurum:/passkey_disabled|not.?enabled|disabled|404|not found/i.test(m)?'kapali':'hata',pkListe:[]}); }
    finally{ this.__pkY=false; } }
  /* ── 30m · AYARLAR › ALTYAPI ─────────────────────────────────────────
     Supabase bağlantısı (süreç yöneticisinden, maskeli), web sitesi bağlantıları
     (admin_web_istemcileri), kasa, veri diski ve süreçler. Anahtar değeri hiçbir
     yerde gösterilmez; servis anahtarı panele hiç gelmez. */
  altyapiYukle(zorla){ const {api}=this.props; if(!api||(this.state.altYuk&&!zorla)) return; this.setState({altYuk:true});
    Promise.all([fetch('/api/kurulum/supabase',{cache:'no-store'}).then(r=>r.json().then(j=>({ok:r.ok,j}))).catch(()=>({ok:false,j:{}})),
      api.sb().rpc('admin_web_istemcileri').then(r=>r.data||null,()=>null),
      api.sb().from('site_settings').select('android_sha256, app_store_url').maybeSingle().then(r=>r.data||{},()=>({})),
      /* yama 317k: veritabanının sürümü (panel ile aynı paketten olmalı) */
      api.sb().rpc('kb_surum').then(r=>surumOku(r),()=>null)])
      .then(([d,w,u,vs])=>{ if(this.__kapandi) return; this.setState({altD:d.ok?d.j:{hata:d.j.error||'Durum okunamadı',gelistirme:!!d.j.gelistirme},altW:w,altU:u,altVs:vs}); }); }
  altyapiVals(){ const {api}=this.props, s=this.state, d=s.altD, w=s.altW, I='M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z';
    if(!d) return {kartlar:[{bg:'#F6F7F4',icon:'M12 6v6l4 2',title:'Okunuyor…',meta:'Altyapı durumu süreç yöneticisinden alınıyor.',btns:[],hasRows:false,rows:[]}]};
    const tag=(ok,e,h)=>ok===true?{tag:e||'Hazır',tbg:'#E2F6D5',tfg:'#163300'}:ok===false?{tag:h||'Sorun',tbg:'#FBE6E7',tfg:'#A11F26'}:{tag:'—',tbg:'#EDF0EA',tfg:'#454745'};
    const row=(label,desc,t,btn)=>({label,desc,ust:'#F0F1EE',...t,hasBtn:!!btn,btn:btn?btn.label:'',fn:btn?btn.fn:()=>{},bbg:btn&&btn.tehlike?'#FBE6E7':'#EDF0EA',bfg:btn&&btn.tehlike?'#A11F26':'#163300'});
    const btn=(label,fn,birincil)=>({label,fn,bg:birincil?'#163300':'#EDF0EA',fg:birincil?'#9FE870':'#163300'});
    const kartlar=[];
    /* Supabase */
    const sb=d.supabase, deg=()=>this.supabaseDegistir(sb);
    kartlar.push({bg:d.hata?'#FFF1D1':'#E2F6D5',icon:'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
      title:d.hata?'Supabase durumu okunamadı':'Supabase bağlı',meta:d.hata?(d.gelistirme?'Panel yönetim konteynerinin dışında çalışıyor (geliştirme); bağlantı ortamdan okunuyor.':d.hata):(sb?sb.url:'—'),
      btns:d.hata?[btn('Yenile',()=>this.altyapiYukle(true))]:[btn('Bağlantıyı değiştir',deg,true),btn('Yenile',()=>this.altyapiYukle(true))],
      hasRows:!!sb,rows:sb?[row('Herkese açık anahtar','Tarayıcıya giden anahtar; satır güvenliği (RLS) korur.',{tag:sb.anon||'—',tbg:'#EDF0EA',tfg:'#163300'}),
        row('Servis anahtarı','Yalnız bot ve kimlik servisi kullanır; panel ve site görmez. Değeri burada gösterilmez.',{tag:sb.servis||'—',tbg:'#EDF0EA',tfg:'#163300'}),
        row('Son değişiklik',sb.guncellendi?new Date(sb.guncellendi).toLocaleString('tr-TR'):'Kurulumda girildi',tag(true,'Diskte'))]:[]});
    /* Web sitesi */
    const L=((w&&w.istemciler)||[]), acik=L.filter(x=>!x.iptal), kod=s.altKod&&new Date(s.altKod.son_gecerlilik)>new Date()?s.altKod:null;
    kartlar.push({bg:acik.length?'#E2F6D5':'#FFF1D1',icon:'M3 5h18v12H3zM8 21h8M12 17v4',
      title:acik.length?(acik.length===1?'Web sitesi bağlı':acik.length+' web sitesi bağlı'):'Web sitesi bağlı değil',
      meta:'',
      btns:[btn(kod?'Yeni kod oluştur':'Bağlantı kodu oluştur',()=>this.webKoduUret(),true)],hasRows:!!(kod||L.length),
      rows:[...(kod?[row('Bağlantı kodu: '+kod.kod,'Tek kullanımlık · '+new Date(kod.son_gecerlilik).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})+'’e kadar',tag(true,'Etkin'),{label:'Kopyala',fn:()=>{ try{ navigator.clipboard.writeText(kod.kod); api.toast('success','Kod kopyalandı',kod.kod); }catch(e){ api.toast('info','Kod',kod.kod); } }})]:[]),
        ...L.map(x=>row(x.ad+(x.adres?' · '+x.adres.replace(/^https:\/\//,''):''),(x.iptal?'Bağlantısı kesildi · ':'')+(x.son_gorulme?'Son görülme '+onceMetni(x.son_gorulme):'Henüz ayar almadı')+(x.surum?' · '+x.surum:'')+(x.yontem==='eski_anahtar'?' · eski anahtarla bağlandı':''),
          x.iptal?tag(false,'','Kesildi'):tag(x.son_gorulme&&Date.now()-new Date(x.son_gorulme).getTime()<5*60_000?true:null,'Çevrimiçi'),
          x.iptal?null:{label:'Bağlantıyı kes',tehlike:true,fn:()=>api.confirm('Site bağlantısı kesilsin mi?','“'+x.ad+'” birkaç dakika içinde ayarlarını alamaz; site kurulum ekranına döner ve önbellekteki anahtarlarını siler. Yeniden bağlamak için yeni kod gerekir.','Bağlantıyı kes',()=>api.sb().rpc('admin_web_istemci_iptal',{p_id:x.id}).then(r=>{ if(r.error) throw r.error; api.toast('success','Bağlantı kesildi',x.ad); this.altyapiYukle(true); }).catch(e=>api.toast('error','Kesilemedi',hataMetni(e))))}))]});
    /* Uygulama bağlantıları (eskiden web'in ANDROID_CERT_SHA256 / APP_STORE_ID ortam değişkenleri) */
    const U=s.altU||{}, izler=String(U.android_sha256||'').split(',').filter(Boolean), iosId=(String(U.app_store_url||'').match(/\/id(\d{5,15})/)||[])[1]||'';
    kartlar.push({bg:'#F6F7F4',icon:'M7 3h10v18H7zM11 18h2',title:'Uygulama bağlantıları',meta:'',btns:[],hasRows:true,
      rows:[row('Android uygulama bağlantısı (SHA-256)',izler.length?izler.map(x=>x.slice(0,11)+'…'+x.slice(-5)).join(', '):'Girilmedi',tag(izler.length?true:null,izler.length+' parmak izi'),{label:izler.length?'Değiştir':'Ekle',fn:()=>this.androidIzi(izler)}),
        row('iOS akıllı afişi',iosId?'App Store kimliği '+iosId+' (Mobil uygulama › mağaza bağlantısından)':'App Store bağlantısı girilmedi',tag(iosId?true:null,'Açık'),{label:'Mobil uygulama',fn:()=>api.go('mobile')})]});
    /* Sunucu: kasa, veri diski, süreçler */
    if(!d.hata){ const SA={panel:'Panel',bot:'Bot (haber, medya, yapay zekâ, e-posta)',kimlik:'Kimlik servisi (şifre, web bağlantısı)'};
      /* yama 313: arka plan görevleri (eskiden Botlar sayfası, menüde yoktu) */
    { const B=(this.props.db&&this.props.db.bots)||[];
      kartlar.push({bg:'#F6F7F4',icon:'M9 3h6v4H9zM5 7h14v12H5zM9 11v.01M15 11v.01M9 15h6',title:'Arka plan görevleri',
        meta:'',
        btns:[btn('Görevleri yönet',()=>api.go('bots'),true)],hasRows:B.length>0,
        rows:B.map(b=>row(b.name,b.desc||'',b.on?{tag:'Açık',tbg:'#E2F6D5',tfg:'#163300'}:{tag:'Kapalı',tbg:'#EDF0EA',tfg:'#454745'}))}); }
    kartlar.push({bg:'#F6F7F4',icon:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',title:'Kasa ve sunucu',
        meta:'Anahtarlar tarayıcıda şifrelenir; yalnız bot çözer.',btns:[],hasRows:true,
        /* yama 317k: sürüm hapın içinde (satır açıklaması bu kartta görünmüyor): panel paketi ve veritabanı aynı olmalı */
        rows:[row('Sürüm · panel, bot ve kimlik servisi',(d.surum||'bilinmiyor'),tag(d.surum&&d.surum!=='geliştirme'?d.surum===PANEL_SURUMU:null,d.surum,(d.surum||'')+' · panel '+PANEL_SURUMU)),
          row('Veritabanı',s.altVs?(s.altVs.surum||''):'Okunamadı',tag(s.altVs?surumUyumlu(s.altVs):null,s.altVs&&s.altVs.surum,s.altVs?(s.altVs.eksik?'30u\'dan eski · kurulum.sql':s.altVs.yarim?'Kurulum yarıda kaldı · kurulum.sql':(s.altVs.surum||'uyum '+s.altVs.uyum)+' · kurulum.sql'):'Okunamadı')),
          row('Kasa anahtarı',d.kasa&&d.kasa.kimlik?'Kimlik '+d.kasa.kimlik+(d.kasa.kaynak==='uretildi'?' · ilk açılışta üretildi':d.kasa.kaynak==='ortamdan_tasindi'?' · eski ortamdan taşındı':''):'Okunamadı',tag(!!(d.kasa&&d.kasa.kimlik),'Hazır','Yok')),
          row('Veri diski',(d.veri&&d.veri.dizin||'/app/veri')+(d.veri&&d.veri.kalici===false?' · kalıcı DEĞİL: konteyner yeniden oluşturulunca bağlantı ve kasa anahtarı kaybolur':' · Supabase bağlantısı ve kasa anahtarı; yedekleyin'),tag(d.veri?(d.veri.kalici!==false):null,'Kalıcı','Geçici')),
          row('Süreç ayrımı',d.ayri_kullanici?'Panel, bot ve kimlik ayrı kullanıcılarla çalışıyor; panel servis anahtarını ve kasayı okuyamaz.':'Süreçler aynı kullanıcıyla çalışıyor (geliştirme).',tag(d.ayri_kullanici?true:null,'Ayrı')),
          ...((d.surecler||[]).map(p=>row(SA[p.ad]||p.ad,(p.calisiyor?'Çalışıyor':'Durdu')+(p.kullanici?' · '+p.kullanici:'')+(p.yeniden_baslatma?' · '+p.yeniden_baslatma+' kez yeniden başladı':''),tag(p.etkin?p.calisiyor:null,'Çalışıyor','Durdu'))))]}); }
    return {kartlar}; }
  supabaseDegistir(sb){ const {api}=this.props;
    api.modal({title:'Supabase bağlantısını değiştir',body:'Önce sınanır; geçerse panel, bot ve kimlik servisi yeni bağlantıyla yeniden başlar. Servis anahtarını boş bırakırsan mevcut anahtar kalır.',icon:api.icons&&(api.icons.system||api.icons.question),tone:'neutral',confirm:'Sına',
      fields:[{key:'url',label:'Supabase adresi',type:'text',value:(sb&&sb.url)||'',required:true},{key:'anon',label:'Herkese açık anahtar (anon / publishable)',type:'text',required:true},{key:'servis',label:'Servis anahtarı (boş: mevcut kalır)',type:'password'}],
      onConfirm:v=>{ const g={url:String(v.url||'').trim(),anon:String(v.anon||'').trim(),servis:String(v.servis||'').trim()};
        if(!/^https?:\/\/[^\s/]+\/?$/.test(g.url)) return {errors:{url:'https://alanadi biçiminde (yol olmadan).'}};
        api.toast('info','Bağlantı sınanıyor','Adres, iki anahtar ve şema deneniyor…');
        const gonder=islem=>fetch('/api/kurulum/supabase',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({islem,supabase:g})}).then(r=>r.json().then(j=>{ if(!r.ok) throw new Error(j.error||'İşlem tamamlanamadı'); return j; }));
        gonder('sina').then(j=>{ if(!j.ok){ const a=(j.adimlar||[]).find(x=>!x.ok); api.toast('error','Bağlantı kurulamadı',a?a.ad+': '+a.ileti:'Sınama başarısız'); return; }
          api.confirm('Bağlantı değiştirilsin mi?','Sınama geçti ('+g.url+'). Kaydedince panel, bot ve kimlik servisi yeniden başlar; sayfa birkaç saniye içinde kendiliğinden yenilenir.','Kaydet ve yeniden başlat',()=>gonder('kaydet').then(k=>{ if(!k.kaydedildi) throw new Error('Kaydedilemedi'); api.toast('success','Bağlantı kaydedildi','Süreçler yeniden başlıyor…'); setTimeout(()=>{ try{ window.location.reload(); }catch(e){} },9000); }).catch(e=>api.toast('error','Kaydedilemedi',hataMetni(e))),'neutral'); })
          .catch(e=>api.toast('error','Sınanamadı',hataMetni(e))); } }); }
  androidIzi(izler){ const {api}=this.props;
    api.modal({title:'Android uygulama bağlantısı',body:'Play Console › Uygulama bütünlüğü › Uygulama imzalama sayfasındaki SHA-256 parmak izi. Birden çoksa (yükleme anahtarı da) virgülle ayır. Boş bırakılırsa kaldırılır.',icon:api.icons&&(api.icons.system||api.icons.question),tone:'neutral',confirm:'Kaydet',
      fields:[{key:'iz',label:'SHA-256 parmak izi',type:'area',value:izler.join(', ')}],
      onConfirm:v=>{ const ham=String(v.iz||'').toUpperCase().split(/[\s,;]+/).filter(Boolean);
        if(ham.some(x=>!/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(x))) return {errors:{iz:'Her parmak izi AB:CD:… biçiminde 32 çift olmalı.'}};
        api.rpc('admin_update_settings',{p_patch:{android_sha256:ham.join(',')}}).then(()=>{ api.toast('success','Kaydedildi',ham.length?ham.length+' parmak izi':'Kaldırıldı'); this.altyapiYukle(true); },e=>api.toast('error','Kaydedilemedi',hataMetni(e))); } }); }
  webKoduUret(){ const {api}=this.props;
    api.sb().rpc('admin_web_kodu_uret').then(r=>{ if(r.error) throw r.error; const k=r.data; this.setState({altKod:k}); this.altyapiYukle(true);
      api.modal({title:'Web sitesi bağlantı kodu',body:k.kod+' — tek kullanımlık, 30 dakika geçerli. Web sitesinin adresini aç; kurulum ekranı bu kodu ister. Site bağlanınca ayarlarını buradan alır.',icon:api.icons&&(api.icons.system||api.icons.question),tone:'neutral',confirm:'Kopyala',
        onConfirm:()=>{ try{ navigator.clipboard.writeText(k.kod); api.toast('success','Kod kopyalandı',k.kod); }catch(e){ api.toast('info','Kod',k.kod); } }}); })
      .catch(e=>api.toast('error','Kod oluşturulamadı',hataMetni(e))); }
  componentDidUpdate(){ const {view,rid,db}=this.props; if(view==='settings'&&(this.state.stTab||'general')==='altyapi'&&!this.state.altYuk) this.altyapiYukle(); if(view==='settings'&&rid&&String(rid).startsWith('tab:')&&this.state.tabSeen!==rid){ const t=String(rid).slice(4); /* 30q: kalkan sekme (ör. eski "konum" adresi) Genel'e düşer, sayfa çökmez */ this.setState({tabSeen:rid,stTab:AYAR_SEKMELERI.has(t)?t:'general'}); } if(view==='logs'&&rid&&String(rid).startsWith('ip:')&&this.state.ipSeen!==rid) this.setState({ipSeen:rid,lq:String(rid).slice(3)}); if(view!==this.state.prevView) this.setState({prevView:view,drafts:{},nsOpen:false});
    if(view==='subscriberDetail'&&db&&(!this.state.sd||this.state.sd.id!==rid)){ const m=db.subscribers.find(x=>x.id===rid); if(m){ const base={city:m.city,topics:m.topics,freq:m.freq,time:m.time,format:m.format||'HTML'}; this.setState({sd:{id:rid,base,d:{...base}}}); } } }
  sdSet(p){ const {api}=this.props; const sd={...this.state.sd,d:{...this.state.sd.d,...p}}; this.setState({sd}); const n=Object.keys(sd.d).filter(k=>JSON.stringify(sd.d[k])!==JSON.stringify(sd.base[k])).length;
    api.saveBar(n?{count:n,toastTitle:'Tercihler güncellendi',onSave:()=>{ const c=this.state.sd; api.setDb('subscribers',a=>a.map(x=>x.id===c.id?{...x,...c.d}:x)); this.setState({sd:{...c,base:{...c.d}}}); },onDiscard:()=>{ const c=this.state.sd; this.setState({sd:{...c,d:{...c.base}}}); }}:null); }
  base(key){ const db=this.props.db; return key==='profile'?(db.profile||this.PROFILE):db[key]; }
  cur(key){ return this.state.drafts[key]||this.base(key); }
  dset(key,patch,title){ const {api}=this.props; const d={...this.cur(key),...patch}; const b=this.base(key); const n=Object.keys(d).filter(k=>JSON.stringify(d[k])!==JSON.stringify(b[k])).length;
    this.setState(s=>({drafts:{...s.drafts,[key]:d}}));
    api.saveBar(n?{count:n,toastTitle:title||'Değişiklikler kaydedildi',onSave:()=>{ api.setDb(key,{...this.state.drafts[key]}); this.setState(s=>({drafts:{...s.drafts,[key]:null}})); },onDiscard:()=>this.setState(s=>({drafts:{...s.drafts,[key]:null}}))}:null); }
  qrPath(seed){ let h=0; for(const c of seed) h=(h*31+c.charCodeAt(0))>>>0; const rnd=()=>{ h^=h<<13; h^=h>>>17; h^=h<<5; return (h>>>0)/4294967296; };
    let p=''; const N=25, finder=(x,y)=>{ p+=`M${x} ${y}h7v7h-7zM${x+1} ${y+1}v5h5v-5zM${x+2} ${y+2}h3v3h-3z`; };
    const inF=(x,y)=>(x<8&&y<8)||(x>N-9&&y<8)||(x<8&&y>N-9);
    for(let y=0;y<N;y++) for(let x=0;x<N;x++){ if(inF(x,y)) continue; if(rnd()>.52) p+=`M${x} ${y}h1v1h-1z`; }
    finder(0,0); finder(N-7,0); finder(0,N-7); return p; }
  FONTS=[['Wise','Wise, Inter, sans-serif'],['Inter','Inter, sans-serif'],['DM Sans','"DM Sans", sans-serif'],['Manrope','Manrope, sans-serif'],['Space Grotesk','"Space Grotesk", sans-serif'],['Playfair Display','"Playfair Display", serif'],['Merriweather','Merriweather, serif'],['Source Serif 4','"Source Serif 4", serif']];
  brand(d){ const db=this.props.db, F=this.FONTS, T='Marka ayarları kaydedildi', set=p=>this.dset('settings',p,T);
    const fileH=k=>e=>{ const f=e.target.files&&e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>set({[k]:r.result}); r.readAsDataURL(f); e.target.value=''; };
    const logos=[['logoLight','Logo · açık zemin','SVG veya PNG, şeffaf arka plan','#F6F7F4','#454745'],['logoDark','Logo · koyu zemin','Karanlık tema ve altbilgide kullanılır','#163300','#9FE870'],['favicon','Favicon','512×512 kare PNG','#EDF0EA','#454745']].map(([k,label,hint,bg,fg])=>({label,hint,bg,fg,src:d[k]||'',has:!!d[k],empty:!d[k],onFile:fileH(k),remove:()=>set({[k]:''})}));
    const fo=key=>F.map(([name,css])=>{ const on=d[key]===name; return {name,css,ring:on?'#163300':'#E8EAE5',bg:on?'#F6FBF1':'#fff',pick:()=>set({[key]:name})}; });
    const css=n=>(F.find(x=>x[0]===n)||F[1])[1];
    return {logos,headFonts:fo('headFont'),bodyFonts:fo('bodyFont'),hCss:css(d.headFont),bCss:css(d.bodyFont),accent:d.accent||'#9FE870',
      accents:['#9FE870','#FFC091','#A0E1E1','#FFD7EF','#FFEB69','#163300'].map(c=>({c,ring:(d.accent||'#9FE870')===c?'#0E0F0C':'transparent',pick:()=>set({accent:c})})),
      navs:(db.topics||[]).slice(0,4).map(t=>({name:t.name})),
      pvLight:{src:d.logoLight||'',has:!!d.logoLight,empty:!d.logoLight},pvDark:{src:d.logoDark||'',has:!!d.logoDark,empty:!d.logoDark},
      region:[['tz','Saat dilimi',['İstanbul (GMT+3)','Londra (GMT+0)','Berlin (GMT+1)']],['dateFmt','Tarih biçimi',['29 Kasım 2026','29.11.2026','2026-11-29']]].map(([k,label,opts])=>({label,opts,value:d[k],onChange:e=>this.dset('settings',{[k]:e.target.value})})),
      social:[['fb','Facebook'],['x','X'],['ig','Instagram'],['yt','YouTube']].map(([k,label])=>({label,value:d['so_'+k]||'',ph:label.toLowerCase()+'.com/kullaniciadi',onChange:e=>this.dset('settings',{['so_'+k]:e.target.value})}))};
  }
  /* TV ekranı ayarları bu cihazda saklanır (ekranın kendisi bu sayfa: tam ekran) */
  tvOku(){ const v={interval:12,topics:[],theme:'Koyu',ticker:true,clock:true}; try{ return {...v,...JSON.parse(localStorage.getItem('kb_tv_ekran')||'{}')}; }catch(e){ return v; } }
  tvYaz(p){ try{ localStorage.setItem('kb_tv_ekran',JSON.stringify({...this.tvOku(),...p})); }catch(e){} this.forceUpdate(); }
  tg(on,toggle,label,desc,big=true){ return {label,desc,toggle,track:on?'#163300':'#C9CCC5',x:on?(big?'20px':'18px'):'0px'}; }
  initials(n){ return n.split(' ').map(x=>x[0]).slice(0,2).join(''); }
  renderVals(){
    const {db,api,view}=this.props; if(!db||!api) return {};
    const s=this.state, I=api.icons, out={v:{[view]:true}};
    const fmt=n=>n.toLocaleString('tr-TR');

    /* GERÇEK: kısa bağlantı sitenin kendi adresinde, kod sunucudan (qr_codes.kod) */
    { const dom=siteKok()||db.settings.domain||'', linkOf=q=>dom+'/q/'+(q.kod||q.id), P=q=>{ const full='https://'+linkOf(q); return window.QRPATH?window.QRPATH(full):{d:this.qrPath(full),vb:'0 0 25 25'}; };
      const dl=(q,fmt)=>{ if(!window.QRDOWNLOAD) return api.toast('error','İndirilemedi','Sayfayı yenileyip tekrar dene'); window.QRDOWNLOAD('https://'+linkOf(q),q.name,q.color,fmt).then(f=>api.toast('success','QR indirildi',f)).catch(()=>api.toast('error','İndirilemedi','Tarayıcı indirmeye izin vermedi')); };
      out.qrs=db.qrs.map(q=>{ const p=P(q); return {...q,path:p.d,vb:p.vb,color:q.color||'#163300',scansF:fmt(q.scans),aria:q.name+' ayrıntıları',open:()=>this.setState({qrOpen:q.id})}; });
      const q=db.qrs.find(x=>x.id===this.state.qrOpen), close=()=>this.setState({qrOpen:null});
      out.qv=q?(()=>{ const p=P(q), link=linkOf(q), A=(label,icon,run,tone)=>({label,icon,run,bg:tone?'#163300':'#EDF0EA',fg:tone?'#9FE870':'#163300',tc:'#163300'});
        const rows=[['Tarama',fmt(q.scans)+(q.last?' · son '+new Date(q.last).toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'')],['Kısa bağlantı',link],['Hedef',q.url.replace(/[?&]utm_[^&]*/g,'').replace(/\?$/,'')+(q.utm?' · UTM':'')],['Oluşturulma',q.created]];
        return {open:true,empty:false,name:q.name,meta:fmt(q.scans)+' tarama · '+q.created,path:p.d,vb:p.vb,color:q.color||'#163300',close,stop:e=>e.stopPropagation(),rows:rows.map(([k,v],i)=>({k,v,bd:i===rows.length-1?'transparent':'#E8EAE5'})),
          acts:[A('PNG indir','M12 4v12M7 11l5 5 5-5M4 20h16',()=>dl(q,'png'),1),A('SVG indir','M4 6h16v12H4zM4 15l5-5 4 4 3-3 4 4',()=>dl(q,'svg')),A('Bağlantıyı kopyala','M9 9h11v11H9zM5 15V4h11',()=>{ const full='https://'+link, ok=()=>api.toast('success','Bağlantı kopyalandı',link), no=()=>api.toast('error','Kopyalanamadı',full); try{ navigator.clipboard.writeText(full).then(ok,no); }catch(e){ no(); } }),
            A('Düzenle','M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4',()=>{ close(); api.modal({title:'QR kodu düzenle',body:'Kısa bağlantı ve basılı kod aynı kalır; yalnızca yönlendiği adres değişir.',icon:api.icons.qr,tone:'neutral',confirm:'Kaydet',fields:[{key:'name',label:'Ad',type:'text',value:q.name,placeholder:'Örn. Gazete arka sayfa'},{key:'url',label:'Hedef bağlantı',type:'text',value:q.url,placeholder:dom+'/…'}],onConfirm:v=>{ const name=String(v.name||'').trim(), url=String(v.url||'').trim().replace(/^https?:\/\//i,''), errors={}; if(name.length<2) errors.name='Bir ad yaz.'; else if(db.qrs.some(x=>x.id!==q.id&&x.name.toLowerCase()===name.toLowerCase())) errors.name='Bu adda bir QR kod var.'; if(!/^[^\s\/]+\.[^\s]{2,}/.test(url)) errors.url='Geçerli bir adres yaz.'; if(Object.keys(errors).length) return {errors}; api.setDb('qrs',a=>a.map(x=>x.id===q.id?{...x,name,url}:x)).then(()=>api.toast('success','QR kod güncellendi',name),()=>{}); }}); })],
          del:()=>api.confirm(q.name+' silinsin mi?','Basılı materyallerdeki kod çalışmayı bırakır. Bu işlem geri alınamaz.','Sil',()=>{ close(); api.setDb('qrs',a=>a.filter(x=>x.id!==q.id)).then(()=>api.toast('success','QR kod silindi'),()=>{}); })}; })():{open:false,empty:!db.qrs.length,acts:[],rows:[]}; }

    out.adKpis=[['Aktif alan',db.ads.filter(a=>a.on).length+' / '+db.ads.length],['Bu ay gösterim','4,67M'],['Tahmini gelir','₺186.400']].map(([label,value])=>({label,value}));
    out.ads=db.ads.map(a=>({...a,o:a.on?1:.55,track:a.on?'#163300':'#C9CCC5',x:a.on?'20px':'0px',toggle:()=>{ api.setDb('ads',arr=>arr.map(x=>x.id===a.id?{...x,on:!x.on}:x)); api.toast('success',a.name+(a.on?' durduruldu':' yayında')); },
      del:()=>api.confirm(a.name+' silinsin mi?','Bu alandaki reklamlar hemen kaldırılır.','Sil',()=>{ api.setDb('ads',arr=>arr.filter(x=>x.id!==a.id)); api.toast('success','Reklam alanı silindi'); })}));

    const nt=s.nt, pub=db.news.filter(n=>n.status==='Yayında'), ns=db.notifSettings||{}, OZ=db.pushOzet||{};
    /* GERÇEK: platform sayıları admin_bildirim_ozet; erişim sunucudan (admin_bildirim_onizleme, kitleye göre) */
    const PL=[['ios','iOS uygulaması',I.phone,Number(OZ.cihaz_ios||0),'iOS'],['android','Android uygulaması',I.phone,Number(OZ.cihaz_android||0),'Android'],['web','Web bildirimi',I.globe,Number(OZ.cihaz_web||0),'Web']];
    const TM={Herkes:1}; const fc=(nt.cats||[]).length, fcity=(nt.cities||[]).length; const aud=['user','device'].includes(nt.aud)?nt.aud:'all';
    const ntSet=p=>this.setState(x=>({nt:{...x.nt,...p}}));
    const DEV=(db.pushDevices||[]).filter(d=>d.status==='Açık'), selDev=DEV.filter(d=>(nt.devs||[]).includes(d.id));
    const selP=aud==='device'?PL.filter(p=>selDev.some(d=>d.platform===p[0])):PL.filter(p=>nt.plats.includes(p[0]));
    const SEH=db.sehirler||[], sehirId=ad=>{ const x=SEH.find(c=>String(c.name).toLocaleLowerCase('tr')===String(ad).toLocaleLowerCase('tr')); return x?x.id:null; };
    const kitle=aud==='device'?{cihaz:nt.devs||[]}:aud==='user'?{kullanici:nt.users||[],...(selP.length&&selP.length<3?{platform:selP.map(p=>p[0])}:{})}:{
      ...((nt.cats||[]).length?{konular:(nt.cats||[]).map(id=>(db.topics.find(t=>t.id===id)||{}).slug).filter(Boolean)}:{}),
      ...((nt.cities||[]).length?{sehir:(nt.cities||[]).map(sehirId).filter(Boolean)}:{}),
      ...(selP.length&&selP.length<3?{platform:selP.map(p=>p[0])}:{})};
    { const k=JSON.stringify(kitle); if(this.__kitle!==k&&this.props.view==='notifications'){ this.__kitle=k; clearTimeout(this.__ktz); this.__ktz=setTimeout(()=>api.rpc('admin_bildirim_onizleme',{p_kitle:kitle}).then(r=>this.setState({ntErisim:{k,hedef:Number((r||{}).hedef||0),acik:(r||{}).acik!==false}}),()=>this.setState({ntErisim:{k,hedef:null}})),350); } }
    const ER=s.ntErisim&&s.ntErisim.k===JSON.stringify(kitle)?s.ntErisim:null, usrDev=[];
    const reachN=ER&&ER.hedef!=null?ER.hedef:0;
    const lnk=db.news.find(n=>n.id===nt.news), imgC=lnk?((db.topics.find(t=>t.id===lnk.topic)||{}).color||'#9FE870'):'#FFC091';
    const pv=PL.some(p=>p[0]===s.pvTab)?s.pvTab:(PL[0]||['ios'])[0], isIos=pv==='ios', isAnd=pv==='android';
    const now=new Date(); const qh=+ns.quietFrom.slice(0,2), qt=+ns.quietTo.slice(0,2), h=now.getHours();
    const inQuiet=ns.quiet&&(qh>qt?(h>=qh||h<qt):(h>=qh&&h<qt));
    out.nt={...nt,tc:nt.title.length,bc:nt.body.length,tBorder:nt.err&&!nt.title.trim()?'#CB272F':'#C9CCC5',reach:ER?(ER.hedef==null?'—':fmt(ER.hedef)):'…',platNames:selP.map(p=>p[4]).join(', ')||'platform seçilmedi',
      platErr:nt.err&&!selP.length,
      reachTxt:ER?(ER.hedef==null?'hesaplanamadı':fmt(ER.hedef)):'hesaplanıyor…',
      platStats:PL.map(p=>({label:p[4],icon:p[2],count:fmt(p[3]),logo:({ios:'/assets/logos/appstore.webp',android:'/assets/logos/android.png'})[p[0]]||'',hasLogo:p[0]!=='web',noLogo:p[0]==='web'})),
      plats:PL.map(([id,label,icon,count])=>{ const on=nt.plats.includes(id); return {label,icon,logo:({ios:'/assets/logos/appstore.webp',android:'/assets/logos/android.png'})[id]||'',hasLogo:id!=='web',noLogo:id==='web',count:fmt(count),border:on?'#163300':'#E8EAE5',bg:on?'#F6FBF1':'#fff',iconBg:on?'#FFFFFF':'#F6F7F4',boxB:on?'#163300':'#C9CCC5',boxBg:on?'#163300':'#fff',ck:on?1:0,toggle:()=>{ ntSet({plats:on?nt.plats.filter(x=>x!==id):[...nt.plats,id]}); if(!on) this.setState({pvTab:id}); }}; }),
      newsOpts:[{id:'',title:'Bağlantı yok'},...pub.map(n=>({id:n.id,title:n.title}))],
      img:{on:nt.img,track:nt.img?'#163300':'#C9CCC5',x:nt.img?'20px':'0px'}, toggleImg:()=>ntSet({img:!nt.img}), imgC,
      filters:[['all','Herkes',!nt.fCat&&!nt.fCity],['cat','Kategori',!!nt.fCat],['city','Şehir',!!nt.fCity]].map(([k,label,on])=>({label:(on&&k!=='all'?'✓ ':'')+label,bd:on?'#163300':'#E8EAE5',bg:on?'#163300':'#fff',fg:on?'#fff':'#163300',pick:()=>{ if(k==='all') ntSet({fCat:false,fCity:false}); else if(k==='cat') ntSet({fCat:!nt.fCat}); else ntSet({fCity:!nt.fCity}); }})),
      active:[...(nt.fCat?[{label:'Kategori',val:(nt.cats||[]).length?(nt.cats||[]).map(id=>(db.topics.find(t=>t.id===id)||{}).name).join(', '):'Kategori seçilmedi',c:(nt.cats||[]).length?'#0E0F0C':'#868685',open:()=>this.setState({catPop:true})}]:[]),...(nt.fCity?[{label:'Şehir',val:(nt.cities||[]).length?(nt.cities||[]).join(', '):'Şehir seçilmedi',c:(nt.cities||[]).length?'#0E0F0C':'#868685',open:()=>this.setState({cpOpen:true,cpTab:'tr',cpQ:''})}]:[])],
      reachPlats:selP.map(p=>({ios:'/assets/logos/appstore.webp',android:'/assets/logos/android.png',web:'/assets/logos/web.svg'})[p[0]]),
      isCity:false,cityLabel:nt.city?(nt.city+(nt.country?', '+nt.country:'')):'Şehir seç',cityC:nt.city?'#0E0F0C':'#868685',openCity:()=>this.setState({cpOpen:true,cpTab:nt.country?'abroad':'tr',cpQ:''}),
      targets:Object.keys(TM).map(t=>({label:t,pick:()=>{ ntSet({target:t}); if(t==='Şehir'&&!nt.city) this.setState({cpOpen:true,cpTab:'tr',cpQ:''}); },bg:nt.target===t?'#163300':'transparent',fg:nt.target===t?'#fff':'#163300'})),
      whens:['Hemen','Planla'].map(w=>({label:w==='Hemen'?'Hemen gönder':'Planla',pick:()=>ntSet({when:w}),bg:nt.when===w?'#163300':'transparent',fg:nt.when===w?'#fff':'#163300'})),
      scheduled:nt.when==='Planla', onAt:e=>ntSet({at:e.target.value}), quietWarn:nt.when==='Hemen'&&inQuiet, quiet:ns.quietFrom+'–'+ns.quietTo,
      sendLabel:nt.when==='Planla'?'Bildirimi planla':'Bildirimi gönder',
      pvTabs:PL.map(p=>({label:p[4],pick:()=>this.setState({pvTab:p[0]}),bg:pv===p[0]?'#163300':'transparent',fg:pv===p[0]?'#fff':'#163300'})),
      pvPhone:pv!=='web', isWeb:pv==='web', sbVis:isIos?'hidden':'visible', isIos, isAndroid:isAnd, domain:db.settings.domain,
      wall:isIos?'linear-gradient(160deg,#2B4D12 0%,#163300 55%,#0E0F0C 100%)':'linear-gradient(180deg,#163300 0%,#2B4D12 60%,#80E142 160%)',
      dateStr:now.toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'}), clock:now.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}),
      clockFs:isIos?'76px':'64px', clockFw:isIos?'700':'400',
      cardR:isIos?'22px':'26px', cardBg:isIos?'rgba(255,255,255,.82)':'#fff', iconS:isIos?'26px':'20px', iconR:isIos?'7px':'999px', appName:isIos?db.settings.siteName.toUpperCase():db.settings.siteName+' • Son dakika', appLs:isIos?'.04em':'0',
      thumbSmall:isIos&&nt.img, thumbBig:isAnd&&nt.img,
      pvTitle:nt.title||db.settings.siteName, pvBody:nt.body||'Bildirim metni burada görünecek.',
      onTitle:e=>ntSet({title:e.target.value.slice(0,50)}), onBody:e=>ntSet({body:e.target.value.slice(0,140)}),
      onNews:e=>{ const n=db.news.find(x=>x.id===e.target.value); ntSet(n?{news:n.id,title:nt.title||n.title.slice(0,50),body:nt.body||(n.spot||'').slice(0,140)}:{news:''}); },
      history:s.history,
      openSettings:()=>this.setState({nsOpen:true,nsd:{...ns}}), closeSettings:()=>this.setState({nsOpen:false}), settingsOpen:s.nsOpen, stop:e=>e.stopPropagation(),
      send:()=>{}};
    { const step=s.ntStep||1, dn=s.ntDone, planned=nt.when==='Planla';
      const cats=(nt.cats||[]).map(id=>(db.topics.find(t=>t.id===id)||{}).name).filter(Boolean), cities=nt.cities||[];
      const UO=nt.userObjs||{}, unames=(nt.users||[]).map(id=>(UO[id]||((db.users||[]).find(u=>u.id===id))||{}).name||(UO[id]||{}).eposta).filter(Boolean);
      const audTxt=aud==='all'?([cats.length?'Kategori: '+cats.join(', '):'',cities.length?'Şehir: '+cities.join(', '):''].filter(Boolean).join(' · ')||'Herkes'):aud==='user'?(unames.length>2?unames.length+' kullanıcı':'Kullanıcı: '+unames.join(', ')):selDev.length+' cihaz';
      const urlOk=/^(https:\/\/[^\s.]+\.[^\s]+|\/[^\s]*)$/.test((nt.url||'').trim()), isUrl=nt.link==='url';
      const atTxt=nt.at?new Date(nt.at).toLocaleString('tr-TR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'';
      const go=n=>this.setState({ntStep:n});
      const heads={1:{t:'Ne söylemek istiyorsun?',s:'Başlık ve kısa bir mesaj yaz. Bir habere bağlarsan bildirime dokunan okur o habere gider.'},
        2:{t:'Kime gitsin?',s:'Herkese, bir kategorinin takipçilerine, bir şehre ya da seçtiğin kullanıcı ve cihazlara gönderebilirsin.'},
        3:{t:'Ne zaman gitsin?',s:'Hemen gönderebilir ya da ileri bir saate planlayabilirsin.'},
        4:{t:'Her şey hazır mı?',s:'Son bir kez göz at. Bir satırı düzenlemek için yanındaki düğmeye bas.'}};
      const me=(api.ben&&api.ben()||{}).ad||'Yönetici';
      const close=()=>{ this.setState({ntStep:1,ntDone:null}); if(this.props.onClose) this.props.onClose(dn?'history':''); };
      /* GERÇEK: admin_bildirim_gonder (kitle sunucuda çözülür; zamanlanan saat ISO) */
      const doSend=()=>{ if(this.__gonderiyor) return; const bilinmeyen=(nt.cities||[]).filter(c=>!sehirId(c)); if(aud==='all'&&bilinmeyen.length){ api.toast('error','Şehir bulunamadı',bilinmeyen.join(', ')); return; }
        const nw=isUrl?null:db.news.find(n=>n.id===nt.news), p={baslik:nt.title.trim(),metin:nt.body.trim(),kitle,tur:'manuel',tekrar_engel:true,
          ...(nw?{article_id:nw.id,yol:nw.slug?'/haber/'+nw.slug:undefined}:{}),...(isUrl&&(nt.url||'').trim()?{yol:(nt.url||'').trim()}:{}),...(planned&&nt.at?{zamanlanan:new Date(nt.at).toISOString()}:{})};
        this.__gonderiyor=true;
        api.rpc('admin_bildirim_gonder',{p}).then(r=>{ const n=Number((r||{}).hedef||0), z=!!(r||{}).zamanli;
          if(!z&&!n){ api.toast('error','Gönderilmedi',(r||{}).uyari||'Bu kitlede bildirime izin veren cihaz yok.'); return; }
          this.setState(x=>({ntStep:5,ntDone:{planned:z,title:p.baslik,reach:fmt(z?reachN:n),at:atTxt},nt:{...x.nt,title:'',body:'',news:'',err:false,at:'',when:'Hemen',aud:'all',cats:[],cities:[],users:[],userObjs:{},devs:[],link:'news',url:''}}));
          api.toast('success',z?'Bildirim planlandı':'Bildirim gönderiliyor',fmt(z?reachN:n)+' cihaz'); api.yenile(); },
          e=>api.toast('error','Bildirim gönderilemedi',hataMetni(e))).finally(()=>{ this.__gonderiyor=false; }); };
      const tp=id=>db.topics.find(t=>t.id===id)||{};
      const LOGO={ios:'/assets/logos/appstore.webp',android:'/assets/logos/android.png',web:'/assets/logos/web.svg'};
      const uOf=id=>(db.users||[]).find(u=>u.id===id);
      const ini2=n=>(n||'?').split(' ').map(w=>w[0]).join('').slice(0,2).toLocaleUpperCase('tr');
      out.lk={hint:isUrl?'Bildirime dokunan okur bu adrese gider.':lnk?'Bildirime dokunan okur bu habere gider.':'Haber seçmezsen ana sayfa açılır.',
        modes:[['news','Haber'],['url','Özel bağlantı']].map(([k,label])=>{ const on=(nt.link||'news')===k; return {label,on,bg:on?'#163300':'transparent',fg:on?'#fff':'#163300',pick:()=>ntSet({link:k})}; }),
        pickNews:!isUrl&&!lnk,hasNews:!isUrl&&!!lnk,isUrl,title:lnk?lnk.title:'',topic:lnk?(tp(lnk.topic).name||'Haber'):'',color:lnk?(tp(lnk.topic).color||'#EDF0EA'):'#EDF0EA',cover:lnk?(lnk.cover||tp(lnk.topic).cover||''):'',meta:lnk?[lnk.date,fmt(lnk.views||0)+' okunma'].filter(Boolean).join(' · '):'',
        open:()=>this.setState({pk:'news',pkQ:''}),clear:()=>ntSet({news:''}),url:nt.url||'',onUrl:e=>ntSet({url:e.target.value}),urlErr:!!nt.err&&isUrl&&!urlOk,urlBd:nt.err&&isUrl&&!urlOk?'#CB272F':'#C9CCC5'};
      const chip=(label,del)=>({label,del:e=>{ if(e&&e.stopPropagation) e.stopPropagation(); del(); },aria:label+' kaldır'});
      const sum=(arr,emptyTxt)=>!arr.length?emptyTxt:arr.slice(0,2).join(', ')+(arr.length>2?' +'+(arr.length-2):'');
      const row=(label,icon,arr,emptyTxt,open,clear)=>({label,icon,val:sum(arr,emptyTxt),set:arr.length>0,ib:arr.length?'#9FE870':'#EDF0EA',open,clear:e=>{ if(e&&e.stopPropagation) e.stopPropagation(); clear(); },clearAria:label+' seçimini temizle'});
      const dnames=selDev.map(d=>((uOf(d.userId)||{}).name||'Misafir')+' ('+d.client.split(' · ')[0]+')');
      out.au={showPlats:aud!=='device',modes:[['all','Okurlar'],['user','Kullanıcılar'],['device','Cihazlar']].map(([k,label])=>({label,on:aud===k,bg:aud===k?'#163300':'transparent',fg:aud===k?'#fff':'#163300',pick:()=>ntSet({aud:k})})),
        hint:{all:fc||fcity?'Yalnızca aşağıdaki seçimlere uyan okurlara gider.':'Şu an herkese gidiyor. İstersen kategori, şehir ya da ikisiyle birlikte daralt.',user:'Seçtiğin hesapların bütün açık cihazlarına gider.',device:'Yalnızca tek tek seçtiğin cihazlara gider; deneme için uygundur.'}[aud],
        rows:{all:[row('Kategori','M4 4h7l9 9-7 7-9-9zM8 8h.01',cats,'Tüm kategoriler',()=>this.setState({catPop:true}),()=>ntSet({cats:[]})),
            /* yama 316: şehir seçimi yalnız veritabanında il varken (boş kurulumda başlangıç paketiyle gelir) */
            ...((db.sehirler||[]).some(c=>c.domestic)||cities.length?[row('Şehir','M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',cities,'Tüm şehirler',()=>this.setState({cpOpen:true,cpTab:'tr',cpQ:''}),()=>ntSet({cities:[]}))]:[])],
          user:[row(unames.length?unames.length+' kullanıcı seçili':'Kullanıcılar','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',unames,'Kullanıcı seç',()=>this.setState({pk:'user',pkQ:''}),()=>ntSet({users:[]}))],
          device:[row(selDev.length?selDev.length+' cihaz seçili':'Cihazlar','M7 3h10v18H7zM11 18h2',dnames,'Cihaz seç',()=>this.setState({pk:'device',pkQ:''}),()=>ntSet({devs:[]}))]}[aud]};
      { const kind=s.pk, q=(s.pkQ||'').toLocaleLowerCase('tr'), hit=t=>!q||t.toLocaleLowerCase('tr').includes(q);
        const row=(on,o)=>({ini:'',img:'',color:'#EDF0EA',...o,on,bg:on?'#F6FBF1':'transparent',cb:on?'#163300':'#C9CCC5',cbg:on?'#163300':'#fff'});
        const tog=(key,id)=>()=>{ const a=nt[key]||[]; ntSet({[key]:a.includes(id)?a.filter(x=>x!==id):[...a,id]}); };
        const base={open:!!kind,q:s.pkQ||'',onQ:e=>this.setState({pkQ:e.target.value}),close:()=>this.setState({pk:null,pkQ:''}),stop:e=>e.stopPropagation(),multi:kind!=='news',tw:'56px',tr:'999px',ts:'cover'};
        if(kind==='news'){ const items=pub.filter(n=>hit(n.title+' '+(tp(n.topic).name||''))).map(n=>row(nt.news===n.id,{title:n.title,sub:[tp(n.topic).name,n.date,fmt(n.views||0)+' okunma'].filter(Boolean).join(' · '),img:n.cover||tp(n.topic).cover||'',color:tp(n.topic).color||'#EDF0EA',
            pick:()=>{ ntSet({news:n.id,link:'news',title:nt.title||n.title.slice(0,50),body:nt.body||(n.spot||'').slice(0,140)}); this.setState({pk:null,pkQ:''}); }}));
          out.pk={...base,title:'Haber seç',ph:'Başlık ya da kategori ara',items,empty:!items.length,tw:'84px',tr:'14px',count:''}; }
        else if(kind==='user'){ /* GERÇEK: hesaplar sunucuda aranır (admin_bildirim_kisi_ara) */
          const kq=s.pkQ||''; if(this.__kisiQ!==kq){ this.__kisiQ=kq; clearTimeout(this.__kz); this.__kz=setTimeout(()=>api.rpc('admin_bildirim_kisi_ara',{p_ara:kq.trim()||null,p_limit:30}).then(r=>this.setState({kisiAday:r||[]}),()=>this.setState({kisiAday:[]})),250); }
          const items=(s.kisiAday||[]).map(u=>{ const n=Number(u.acik||0), ad=u.ad||u.eposta||'Okur'; return row((nt.users||[]).includes(u.id),{title:ad,sub:(u.eposta||'')+' · '+(n?n+' açık cihaz':'açık cihazı yok'),ini:ini2(ad),color:'#EDF0EA',
            pick:()=>{ const a=nt.users||[], on=a.includes(u.id); ntSet({users:on?a.filter(x=>x!==u.id):[...a,u.id],userObjs:{...(nt.userObjs||{}),[u.id]:{name:ad,eposta:u.eposta,acik:n}}}); }}); });
          out.pk={...base,title:'Kullanıcı seç',ph:'Ad ya da e-posta ara',items,empty:!items.length,count:(nt.users||[]).length+' kullanıcı seçili'}; }
        else if(kind==='device'){ const items=DEV.filter(d=>hit([(uOf(d.userId)||{}).name||'misafir',d.client,d.city||'',d.token||''].join(' '))).map(d=>row((nt.devs||[]).includes(d.id),{title:((uOf(d.userId)||{}).name||'Misafir')+' · '+d.client,sub:[d.city||'Şehir seçilmedi',d.last,'jeton '+String(d.token||'').slice(0,8)+'…'].join(' · '),img:LOGO[d.platform],color:'#fff',pick:tog('devs',d.id)}));
          out.pk={...base,title:'Cihaz seç',ph:'Hesap, cihaz, şehir ya da jeton ara',items,empty:!items.length,ts:'46%',tr:'16px',count:(nt.devs||[]).length+' cihaz seçili'}; }
        else out.pk={open:false}; }
      out.nf={stp:this.dots(['İçerik','Kitle','Zamanlama','Kontrol'],Math.min(step,4),step===5),form:step<5,done:step===5,head:heads[Math.min(step,4)],
        s1:step===1,s2:step===2,s3:step===3,s4:step===4,titleErr:!!nt.err&&!nt.title.trim(),atErr:!!nt.err&&planned&&!nt.at,atBorder:nt.err&&planned&&!nt.at?'#CB272F':'#C9CCC5',
        whenCards:[['Hemen','Hemen gönder','Onayladığın anda kuyruğa girer, birkaç dakikada herkese ulaşır.','M13 2L4 14h7l-1 8 9-12h-7z'],['Planla','İleri bir zamana planla','Seçtiğin tarih ve saatte kendiliğinden gönderilir.','M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z']].map(([k,label,desc,icon])=>{ const on=nt.when===k; return {label,desc,icon,on,bd:on?'#163300':'#E8EAE5',bg:on?'#F6FBF1':'#fff',ib:on?'#9FE870':'#EDF0EA',rb:on?'#163300':'#C9CCC5',ro:on?1:0,pick:()=>ntSet({when:k})}; }),
        rows:[['Başlık',nt.title.trim()||'—',1],['Mesaj',nt.body.trim()||'Mesaj yok',1],['Dokununca',isUrl?(nt.url||'').trim():lnk?lnk.title:'Ana sayfa',1],['Platformlar',selP.map(p=>p[4]).join(', ')||'—',2],['Hedef kitle',audTxt,2],['Zaman',planned?(atTxt||'—'):'Hemen',3]].map(([k,v,n])=>({k,v,go:()=>go(n)})),
        canBack:step>1, backLabel:step===5?'Yeni bildirim':'Geri', back:()=>go(step===5?1:step-1), close,
        nextLabel:{1:'Devam',2:'Devam',3:'Devam',4:planned?'Bildirimi planla':'Bildirimi gönder',5:'Geçmişi aç'}[step],
        next:()=>{ if(step===1){ if(!nt.title.trim()||(isUrl&&!urlOk)){ ntSet({err:true}); api.toast('error',!nt.title.trim()?'Başlık zorunlu':'Bağlantıyı düzelt'); return; } ntSet({err:false}); return go(2); }
          if(step===2){ const need={user:[(nt.users||[]).length,'Kullanıcı seç'],device:[selDev.length,'Cihaz seç']}[aud]; if(need&&!need[0]){ api.toast('error',need[1],'Ya da başka bir hedef kitle seç.'); return; } if(aud!=='device'&&!selP.length){ ntSet({err:true}); api.toast('error','En az bir platform seç'); return; } if(ER&&ER.hedef===0){ api.toast('error','Bu kitlede bildirime izin veren cihaz yok','Kitleyi genişlet ya da başka platform seç.'); return; } ntSet({err:false}); return go(3); }
          if(step===3){ if(planned&&!nt.at){ ntSet({err:true}); api.toast('error','Tarih ve saat seç'); return; } ntSet({err:false}); return go(4); }
          if(step===4) return doSend();
          close(); },
        doneT:dn?(dn.planned?'Bildirim planlandı':'Bildirim yola çıktı'):'',doneS:dn?('“'+dn.title+'” '+(dn.planned?dn.at+' tarihinde yaklaşık '+dn.reach+' cihaza gönderilecek.':'yaklaşık '+dn.reach+' cihaza gönderiliyor. Durumunu Geçmiş sekmesinden izleyebilirsin.')):''}; }
    const nd=s.nsd||ns, ndSet=p=>this.setState(x=>({nsd:{...(x.nsd||ns),...p}}));
    const T=(on,fn)=>({on,track:on?'#163300':'#C9CCC5',x:on?'20px':'0px',toggle:fn});
    out.ns={d:nd,hours:['20:00','21:00','22:00','23:00','00:00','06:00','07:00','08:00','09:00'],
      /* GERÇEK: site_settings push_*; "3. sayfada", platform anahtarları ve ses gerçek (yama 312: push_davet_sayfa, push_ios/android/web, push_ses) */
      plats:[['ios','iOS uygulaması',I.phone],['android','Android uygulaması',I.phone],['web','Web bildirimi',I.globe]].map(([k,label,icon])=>({label,icon,...T(nd[k]!==false,()=>ndSet({[k]:nd[k]===false}))})),
      quiet:T(true,()=>api.toast('info','Sessiz saatler her zaman uygulanır','Saatleri aşağıdan değiştirebilirsin; son dakika etkilenmez.')), onFrom:e=>ndSet({quietFrom:e.target.value}), onTo:e=>ndSet({quietTo:e.target.value}), onMax:e=>ndSet({maxPerDay:+e.target.value}),
      toggles:[['autoBreaking','Son dakikada otomatik gönder','“Son dakika” türündeki haberler yayınlanınca bildirim gider'],['sound','Sesli bildirim','Mobilde varsayılan bildirim sesi çalar · okurun cihaz ayarına uyar']].map(([k,label,desc])=>({label,desc,...T(k==='sound'?nd.sound!==false:nd[k],k==='sound'?()=>ndSet({sound:nd.sound===false}):()=>ndSet({[k]:!nd[k]}))})),
      prompts:['İlk ziyarette','3. sayfada','Hiç sorma'].map(o=>({label:o,pick:()=>ndSet({webPrompt:o}),bg:nd.webPrompt===o?'#163300':'transparent',fg:nd.webPrompt===o?'#fff':'#163300'})),
      save:()=>{ if(!/:00$/.test(nd.quietFrom||'')||!/:00$/.test(nd.quietTo||'')){ api.toast('error','Sessiz saatler tam saat olmalı','Örn. 23:00 – 07:00'); return; } api.setDb('notifSettings',{...nd}); this.setState({nsOpen:false}); api.toast('success','Bildirim ayarları kaydedildi'); }};

    /* GERÇEK: üyelik eşleşmesi sunucuda (kullanıcı kimliği ya da e-posta) */
    const subs=db.subscribers||[], userBy=m=>m&&m.userId?{id:m.userId,name:m.userName||m.email,color:renkSec(m.userId)}:null;
    const AS=db.aboneSayac||{}, AD=db.aboneDagilim||{kategoriler:[],sehirler:[],sehirSayisi:0};
    const SF=['Tümü','Günlük','Haftalık','Kayıtlı kullanıcı','Çıkanlar'];
    const sm=(m,f)=>f==='Tümü'?m.status!=='Çıktı':f==='Çıkanlar'?m.status==='Çıktı':f==='Kayıtlı kullanıcı'?!!userBy(m):m.freq===f&&m.status!=='Çıktı';
    const abAra=(q,f)=>{ clearTimeout(this.__ara); this.__ara=setTimeout(()=>this.abGetir(q,f,false),300); };
    const sql=s.sq.trim().toLowerCase(), act=subs.filter(m=>m.status!=='Çıktı');
    const tc={}; act.forEach(m=>m.topics.forEach(t=>tc[t]=(tc[t]||0)+1)); const cc={}; act.forEach(m=>cc[m.city]=(cc[m.city]||0)+1);
    const tmax=Math.max(1,...Object.values(tc)), daily=act.filter(m=>m.freq==='Günlük').length;
    const rows=subs.filter(m=>sm(m,s.sf)&&(!sql||(m.email+' '+(m.name||'')).toLocaleLowerCase('tr').includes(sql)));
    /* GERÇEK: sayılar ve dağılım bütün abonelerden (admin_bulten_aboneler); açılma ölçülmediği için yerinde "onay bekleyen" */
    const ETK=Number(AS.tumu||0), SCOUNT={Tümü:AS.tumu,Günlük:AS.gunluk,Haftalık:AS.haftalik,'Kayıtlı kullanıcı':AS.uye,Çıkanlar:AS.cikan};
    out.sub={q:s.sq,onQ:e=>{ const v=e.target.value; this.setState({sq:v}); abAra(v,s.sf); },empty:!rows.length,
      kpis:[['Aktif abone',fmt(Number(AS.onayli||0)),'#163300','#9FE870','#C5EDAB'],['Bu hafta yeni','+'+fmt(Number(AS.bu_hafta||0)),'#EDF0EA','#0E0F0C','#454745'],['Onay bekleyen',fmt(Number(AS.bekleyen||0)),'#EDF0EA','#0E0F0C','#454745'],['Abonelikten çıkan','%'+(Number(AS.hepsi||0)?Math.round(Number(AS.cikan||0)/Number(AS.hepsi)*100):0),'#EDF0EA','#0E0F0C','#454745']].map(([label,value,bg,fg,sub])=>({label,value,bg,fg,sub})),
      freq:[['Günlük',Number(AS.gunluk||0),'#163300','#163300','#9FE870'],['Haftalık',Number(AS.haftalik||0),'#9FE870','#fff','#163300'],...(Number(AS.aninda||0)?[['Anında',Number(AS.aninda),'#C9E9B4','#C9E9B4','#163300']]:[])].map(([label,n,c,bg,fg])=>({label,n:fmt(n),c,bg,fg,pct:Math.round(n/Math.max(1,ETK)*100)+'%'})),freqSub:'Aktif aboneler bülteni ne sıklıkla alıyor',
      ...(()=>{ const RB=['#9FE870','#C9E9B4','#E2F6D5'], tot=Math.max(1,ETK), row=(name,n,i,mx)=>({name,n:fmt(Number(n)),r:i+1,rb:RB[i]||'#fff',p:'%'+Math.round(Number(n)/tot*100),w:Math.max(4,Math.round(Number(n)/Math.max(1,mx)*100))+'%'}); const T=AD.kategoriler||[], C5=AD.sehirler||[], CN=Number(AD.sehirSayisi||C5.length);
        return {topTopics:T.map((k,i)=>row(k.ad,k.n,i,(T[0]||{n:1}).n)),topTopicsNone:!T.length,cities:C5.map((c,i)=>row(c.ad,c.n,i,(C5[0]||{n:1}).n)),citiesNone:!C5.length,citySub:CN>5?'İlk 5 · toplam '+CN+' şehir':CN+' şehirden abone'}; })(),
      filters:SF.map(f=>({label:f,count:SCOUNT[f]!=null?fmt(Number(SCOUNT[f])):subs.filter(m=>sm(m,f)).length,pick:()=>{ this.setState({sf:f}); this.abGetir(s.sq,f,false); },bg:s.sf===f?'#163300':'#EDF0EA',fg:s.sf===f?'#fff':'#163300'})),
      rows:rows.map(m=>{ const u=userBy(m), out2=m.status==='Çıktı'; const tags=m.topics.slice(0,2).map(id=>{ const t=db.topics.find(x=>x.id===id)||{name:id,color:'#EDF0EA'}; return {name:t.name,c:t.color}; }); if(m.topics.length>2) tags.push({name:'+'+(m.topics.length-2),c:'#EDF0EA'});
        return {...m,l:u?u.name.split(' ').map(x=>x[0]).slice(0,2).join(''):m.email[0].toUpperCase(),av:u?u.color:'#EDF0EA',isUser:!!u,userName:u?.name,out:out2,o:out2?.55:1,tags,fBg:m.freq==='Günlük'?'#E2F6D5':'#DDF3F3',fFg:m.freq==='Günlük'?'#163300':'#0B4F55',freq:m.status==='Onay bekliyor'?m.freq+' · onay bekliyor':m.freq,sentF:fmt(Number(m.sent||0)),open:()=>api.go('subscriberDetail',m.id)}; })};

    if(view==='subscriberDetail'&&s.sd){
      const m=subs.find(x=>x.id===s.sd.id); 
      if(m){ const u=userBy(m), d=s.sd.d, out2=m.status==='Çıktı';
        /* GERÇEK: şehirler sunucudan (en çok bir şehir); saat 0–23, haftalıkta gün + saat */
        const cityOpts=['',...((db.sehirler||[]).filter(c=>c.domestic!==false).map(c=>c.name))];
        const timeOpts=d.freq==='Haftalık'?['Pazartesi 09:00','Cuma 18:00','Pazar 10:00',...GUNLER.map(g=>g+' '+((d.time||'').match(/\d{2}:\d{2}/)||['08:00'])[0])].filter((x,i,a)=>a.indexOf(x)===i):d.freq==='Anında'?['Yayınlanınca']:['06:00','07:00','08:00','09:00','12:00','18:00','21:00'];
        out.sd={...m,d,l:u?this.initials(u.name):m.email[0].toUpperCase(),av:u?u.color:'#EDF0EA',sBg:out2?'#FBE6E7':'#E2F6D5',sFg:out2?'#A11F26':'#163300',status:out2?'Abonelikten çıktı':'Aktif abone',
          isUser:!!u,notUser:!u,user:u?{...u,initials:this.initials(u.name)}:{},openUser:()=>u&&api.go('userDetail',u.id),
          /* GERÇEK (yama 312): üyelik daveti postası (aboneliğin dilinde; 7 günde bir) */
          invite:()=>api.rpc('admin_abone_siteye_davet',{p_id:m.id}).then(r=>{ const D={gonderildi:['success','Davet gönderildi',m.email],uye:['info','Bu adresle zaten üyelik var',m.email],cikmis:['info','Abonelikten çıkmış','Çıkan aboneye davet gönderilmez.'],engelli:['info','Adres engelli','Engelli adrese davet gönderilmez.'],yakin:['info','Davet yakın zamanda gönderildi','Aynı aboneye 7 günde bir davet gönderilir.'],posta_kapali:['error','E-posta gönderimi kapalı','Ayarlar › E-posta’dan aç.']}[(r||{}).durum]||['info','Davet gönderilemedi','']; api.toast(D[0],D[1],D[2]); },e=>api.toast('error','Davet gönderilemedi',hataMetni(e))),
          sendTest:()=>api.rpc('admin_bulten_test',{p_email:m.email}).then(ok=>api.toast(ok?'success':'info',ok?'Örnek bülten kuyruğa alındı':'Örnek bülten için haber yok',m.email),e=>api.toast('error','Gönderilemedi',hataMetni(e))),
          /* açılma/tıklanma ölçülmüyor: gerçek gönderim bilgileri */
          stats:[['Gönderilen',fmt(Number(m.sent||0))],['Son gönderim',m.lastSent?onceMetni(m.lastSent):'—'],['Kayıt',m.joined||'—'],['Onay',m.confirmed?(m.confirmedAt?new Date(m.confirmedAt).toLocaleDateString('tr-TR',{day:'numeric',month:'short'}):'Onaylı'):'Bekliyor']].map(([k,v])=>({k,v})),
          cityOpts:cityOpts.includes(d.city||'')?cityOpts:[d.city,...cityOpts], timeOpts:timeOpts.includes(d.time)?timeOpts:[d.time,...timeOpts],
          onCity:e=>this.sdSet({city:e.target.value}), onTime:e=>this.sdSet({time:e.target.value}),
          topics:db.topics.map(t=>{ const on=d.topics.includes(t.id); return {name:t.name,color:t.color,bg:on?'#163300':'#EDF0EA',fg:on?'#fff':'#163300',pick:()=>this.sdSet({topics:on?d.topics.filter(x=>x!==t.id):[...d.topics,t.id]})}; }),
          freqs:['Günlük','Haftalık','Anında'].map(f=>({label:f,pick:()=>this.sdSet({freq:f,time:f==='Haftalık'?'Pazartesi 09:00':f==='Anında'?'Yayınlanınca':'08:00'}),bg:d.freq===f?'#163300':'transparent',fg:d.freq===f?'#fff':'#163300'})),
          /* GERÇEK (yama 312): abone biçimi — Sade metin seçilirse bülten yalnız düz metin gider */
          formats:['HTML','Sade metin'].map(f=>({label:f,pick:()=>this.sdSet({format:f}),bg:(d.format||'HTML')===f?'#163300':'transparent',fg:(d.format||'HTML')===f?'#fff':'#163300'})),
          /* GERÇEK: bu adrese giden son 10 e-posta (mail_queue) */
          sends:((db.aboneMailler||{})[m.id]||[]).map(x=>{ const T={newsletter_daily:'Bülten',newsletter_weekly:'Haftalık bülten',newsletter_confirm:'Onay e-postası',newsletter_breaking:'Son dakika bülteni',welcome:'Hoş geldin'}, D={sent:['Gönderildi','#E2F6D5','#163300'],failed:['Gönderilemedi','#FBE6E7','#A11F26'],dead:['Gönderilemedi','#FBE6E7','#A11F26'],pending:['Kuyrukta','#EDF0EA','#454745'],sending:['Gönderiliyor','#FFF1D1','#6B4500']}[x.durum]||[x.durum||'—','#EDF0EA','#454745'];
            return {t:T[x.sablon]||x.sablon||'E-posta',d:onceMetni(x.gonderim||x.olusturma),s:D[0],bg:D[1],fg:D[2]}; }),
          danger:[
            {t:'Tercihleri sıfırla',d:'Kategori, şehir ve saat varsayılana döner.',btn:'Sıfırla',bg:'#EDF0EA',fg:'#163300',fn:()=>api.confirm('Tercihler sıfırlansın mı?','Abone bütün kategorilerden günlük 08:00 bültenine geçer (kategori ve şehir seçimi kalkar).','Sıfırla',()=>{ const base={city:'',topics:[],freq:'Günlük',time:'08:00',format:'HTML'}; api.saveBar(null); api.setDb('subscribers',a=>a.map(x=>x.id===m.id?{...x,...base}:x)).then(()=>{ this.setState({sd:{id:m.id,base,d:{...base}}}); api.toast('success','Tercihler sıfırlandı'); },()=>{}); },'neutral')},
            /* rıza kuralı: aboneliği bırakan kişi panelden yeniden abone edilmez (sunucu da davet göndermez) */
            out2?{t:'Aboneliği yeniden başlat',d:'Kişi isterse sitedeki formdan yeniden abone olur.',btn:'Yeniden abone et',bg:'#9FE870',fg:'#163300',fn:()=>api.rpc('admin_abone_davet',{p:{eposta:m.email}}).then(r=>api.toast(r&&r.durum==='onay_gonderildi'?'success':'info',r&&r.durum==='onay_gonderildi'?'Onay e-postası gönderildi':'Yeniden abone edilemez',(r&&r.ileti)||''),e=>api.toast('error','Olmadı',hataMetni(e)))}
              :{t:'Abonelikten çıkar',d:'Bülten gönderimi durur, kayıt arşivde kalır.',btn:'Abonelikten çıkar',bg:'#FBE6E7',fg:'#A11F26',fn:()=>api.confirm('Abonelikten çıkarılsın mı?',m.email+' artık bülten almayacak.','Çıkar',()=>{ api.setDb('subscribers',a=>a.map(x=>x.id===m.id?{...x,status:'Çıktı'}:x)).then(()=>api.toast('success','Abonelikten çıkarıldı'),()=>{}); })},
            {t:'Kaydı kalıcı sil',d:'KVKK talebi için tüm veriler silinir.',btn:'Kalıcı sil',bg:'#CB272F',fg:'#fff',fn:()=>api.confirm('Kayıt kalıcı olarak silinsin mi?','Bu işlem geri alınamaz.','Kalıcı sil',()=>{ aboneSilmeIzni(m.id); api.setDb('subscribers',a=>a.filter(x=>x.id!==m.id)).then(()=>{ api.go('subscription'); api.toast('success','Abone kaydı silindi'); },()=>{}); })},
          ]};
      } else out.sd={d:{},onCity:()=>{},onTime:()=>{}};
    } else out.sd={d:{},onCity:()=>{},onTime:()=>{}};

    const BF=['Tümü','IP','Kullanıcı','Kelime'];
    out.bf=BF.map(f=>({label:f,count:f==='Tümü'?db.blocks.length:db.blocks.filter(b=>b.kind===f).length,pick:()=>this.setState({bf:f}),bg:s.bf===f?'#163300':'#EDF0EA',fg:s.bf===f?'#fff':'#163300'}));
    const bl=db.blocks.filter(b=>s.bf==='Tümü'||b.kind===s.bf);
    out.blocks=bl.map(b=>({...b,remove:()=>api.confirm('Engel kaldırılsın mı?',b.value+' yeniden erişebilir.','Kaldır',()=>{ api.setDb('blocks',a=>a.filter(x=>x.id!==b.id)); if(b.kind==='Kullanıcı') api.setDb('users',a=>a.map(u=>u.email===b.value?{...u,status:'Aktif'}:u)); api.toast('success','Engel kaldırıldı'); },'neutral')}));
    out.noBlocks=!bl.length;

    if(view==='settings'){
      const d=this.cur('settings'), m=db.settings.maintenance, T='Site ayarları kaydedildi', set=p=>this.dset('settings',p,T), tab=s.stTab||'general';
      /* yama 316 (6f): her ayar sütunlu ve gerçek; "bu sürümde değiştirilemez" yolu kalktı (DESTEKSIZ_AYAR boştu) */
      /* 30m: alan adları gerçek (admin_alan_adlari); "https://" ve yol yazılmaz, kayıtta eklenir */
      const inp=(k,label,ph,hint,o={})=>{ const dom=k==='domain'||k==='panelDomain', v=d[k];
        return {label,ph:ph||'',hint:hint||'',hasHint:!!hint,value:v??'',type:o.type||'text',span:o.wide?'1 / -1':'auto',isInput:!o.area&&!o.opts,isArea:!!o.area,isSelect:!!o.opts,opts:o.opts||[],
          onChange:dom?e=>set({[k]:e.target.value.trim().toLowerCase().replace(/^https?:\/\//,'').replace(/\/.*$/,'')}):k==='ogImage'?()=>api.toast('info','Paylaşım görselini Marka sekmesinden yükle','Görsel R2’ye yüklenir; adres kendiliğinden gelir.'):e=>set({[k]:e.target.value})}; };
      const tgl=(k,label,desc)=>this.tg(!!d[k],()=>set({[k]:!d[k]}),label,desc);
      const TABS=[['general','Genel','M4 6h16M4 12h16M4 18h10'],['maint','Bakım modu','M14.5 4a5 5 0 0 0 5.5 5.5L11 18.5 6.5 14 15.5 5M7 15l-4 4 2 2 4-4'],['brand','Marka','M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'],['region','Dil','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z'],['seo','SEO ve analiz','M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4'],['comments','Üyelik ve etkileşim','M4 5h16v11H8l-4 4z'],['social','Sosyal medya','M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4'],['mail','E-posta','M3 6h18v12H3zM3 7l9 6 9-6'],['security','Güvenlik','M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],['policies','Politikalar','M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6'],['storage','Depolama','M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z'],['altyapi','Altyapı','M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01']];
      const SEC={
        general:{title:'Genel',desc:'Sitenin temel kimliği, iletişim bilgileri, saat ve tarih biçimi.',inputs:[inp('siteName','Site adı'),inp('domain','Alan adı','alanadiniz.com','Sitenin adresi. E-posta, bildirim ve paylaşım bağlantıları bununla kurulur.'),inp('panelDomain','Panel alan adı','panel.alanadiniz.com','Bu panelin adresi; yazara giden e-postalardaki bağlantılar.'),inp('slogan','Slogan','', '',{wide:true}),inp('email','İletişim e-postası'),inp('phone','Telefon','+90 212 000 00 00'),inp('address','Adres','Kurumsal adres','',{area:true,wide:true}),inp('copyright','Altbilgi metni','© '+new Date().getFullYear()+' '+(db.settings.siteName||'Site')+'. Tüm hakları saklıdır.','',{wide:true}),inp('tz','Saat dilimi','','',{opts:['İstanbul (GMT+3)','Londra (GMT+0)','Berlin (GMT+1)']}),inp('dateFmt','Tarih biçimi','','',{opts:['29 Kasım 2026','29.11.2026','2026-11-29']}),inp('timeFmt','Saat biçimi','','',{opts:['24 saat','12 saat']})]},
        brand:{title:'Marka',desc:'Logo, font ve vurgu rengi sitenin her yerinde kullanılır.'},
        region:{title:'Dil',desc:'Sitenin dilleri ve çeviri metinleri.'},
        seo:{title:'SEO ve analiz',desc:'Arama motorları ve ölçüm araçları.',inputs:[inp('seoTitle','Başlık etiketi','','Arama sonuçlarında görünür, 60 karakteri geçmesin.',{wide:true}),inp('seoDesc','Açıklama','','160 karakteri geçmesin.',{area:true,wide:true}),inp('gaId','Google Analytics kimliği','G-XXXXXXXXXX'),inp('gscCode','Search Console doğrulama kodu','google-site-verification=…'),inp('fbPixel','Meta Pixel kimliği','123456789012345'),inp('ogImage','Varsayılan paylaşım görseli (URL)','https://…/og.jpg')],toggles:[tgl('robotsIndex','Arama motorları indekslesin','Kapalıysa site “noindex” olarak işaretlenir.'),tgl('sitemap','Site haritası','sitemap.xml ve Google News site haritası otomatik üretilir.')]},
        comments:{title:'Üyelik ve etkileşim',desc:'Okurların hesap açması, giriş yapması ve haberlerle etkileşimi. Kapattığın özellik sitede ve uygulamada hemen gizlenir.',actions:[{label:'Yorum güvenliğini aç',fn:()=>api.go('commentGuard'),bg:'#163300',fg:'#fff'}]},
        social:{title:'Sosyal medya',desc:'Altbilgide ve paylaşım kartlarında kullanılır.'},
        mail:{title:'E-posta',desc:'Otomatik e-postalar (doğrulama, şifre, davet, bülten) aşağıdaki gönderim hesabından gider. Ekip posta kutuları Mail sayfasından yönetilir.'},
        security:{title:'Güvenlik',desc:'Yönetim paneli erişim kuralları.',inputs:[inp('sessionHours','Oturum süresi','','',{opts:['8 saat','24 saat','7 gün','30 gün']}),inp('loginLimit','Hatalı giriş sınırı','','Aşılınca hesap 15 dakika kilitlenir.',{opts:['3 deneme','5 deneme','10 deneme']}),inp('adminIps','İzinli IP adresleri','Boşsa her yerden erişilir','Virgülle ayır.',{wide:true})],toggles:[tgl('twofaRequired','Yöneticilere 2 adımlı doğrulama zorunlu','Ekip üyeleri giriş yaparken kod girer.'),tgl('loginAlerts','Yeni cihaz uyarısı','Tanınmayan cihazdan girişte e-posta ve bildirim kutusu uyarısı gider.')]},
        policies:{title:'Politikalar',desc:'Gizlilik, KVKK, çerez ve kullanım metinleri.'},
        storage:{title:'Depolama',desc:'Medya dosyaları Cloudflare üzerinde saklanır.'},
        /* 30m: ortam değişkeni yok — Supabase bağlantısı, web sitesi bağlantıları, kasa ve süreçler burada */
        altyapi:{title:'Altyapı',desc:'Veritabanı bağlantısı, web sitesi bağlantıları ve sunucu durumu. Hiçbiri Dokploy’a yazılmaz; bilgiler yönetim konteynerinin kalıcı diskinde ve kasada durur.'},
        maint:{title:'Bakım modu',desc:'Siteyi geçici olarak kapat. Ziyaretçiler haber yerine bakım ekranını görür.',}};
      const sec=SEC[tab]||SEC.general; const F=this.FONTS, css=n=>(F.find(x=>x[0]===n)||F[1])[1];
      /* GERÇEK: logo ve simgeler R2'ye (varlik/) yüklenir; kaydedilince eski dosya silme kuyruğuna girer */
      const fileH=k=>e=>{ const f=e.target.files&&e.target.files[0]; e.target.value=''; if(!f) return;
        if(!/^image\/(png|jpeg|webp|avif|gif)$/.test(f.type)) return api.toast('error','Bu dosya türü yüklenemez','PNG, JPG, WEBP, AVIF ya da GIF seç (SVG güvenlik için kapalı).');
        if(f.size>10*1024*1024) return api.toast('error','Dosya çok büyük','En fazla 10 MB.');
        api.toast('info','Yükleniyor…',f.name); r2Yukle(f,'varlik',f.name).then(y=>set({[k]:y.url,[k+'Key']:y.key}),er=>api.toast('error','Yüklenemedi',hataMetni(er))); };
      const fo=key=>F.map(([name,cs])=>{ const on=d[key]===name; return {name,css:cs,ring:on?'#163300':'#E8EAE5',bg:on?'#F6FBF1':'#fff',pick:()=>set({[key]:name})}; });
      const SO=[['fb','Facebook','#1877F2','M15 8h-2a1 1 0 0 0-1 1v3h3l-.5 3H12v7H9v-7H7v-3h2V9a4 4 0 0 1 4-4h2z'],['x','X','#0E0F0C','M4 4l16 16M20 4L4 20'],['ig','Instagram','#E1306C','M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17.5 6.5h.01'],['yt','YouTube','#FF0000','M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM10 9l5 3-5 3z'],['tt','TikTok','#0E0F0C','M14 3v11a4 4 0 1 1-4-4M14 3c.5 2.5 2.5 4.5 5 5'],['li','LinkedIn','#0A66C2','M4 9h4v11H4zM6 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM11 9h4v2c.8-1.3 2-2 3.5-2 2 0 2.5 1.5 2.5 4v7h-4v-6c0-1-.4-2-1.5-2S14 13 14 14v6h-3z'],['tg','Telegram','#229ED9','M21 4L3 11l6 2 2 6 3-4 5 4zM9 13l12-9'],['wa','WhatsApp kanalı','#25D366','M4 20l1.5-4A8 8 0 1 1 9 19.5zM9 9c0 3 3 6 6 6']];
      const DP=db.depolama||null, bayt=n=>{ n=Number(n||0); return n>=1073741824?(n/1073741824).toFixed(1).replace('.',',')+' GB':n>=1048576?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.round(n/1024)+' KB'; };
      out.st={d,sec:{...sec,inputs:sec.inputs||[],toggles:sec.toggles||[],actions:sec.actions||[],hasInputs:!!(sec.inputs&&sec.inputs.length),hasToggles:!!(sec.toggles&&sec.toggles.length),hasActions:!!(sec.actions&&sec.actions.length)},
        tabScroll:e=>{ const n=e.currentTarget, l=n.scrollLeft>6, r=n.scrollLeft+n.clientWidth<n.scrollWidth-6; if(l!==!!s.stFL||r!==(s.stFR!==false)) this.setState({stFL:l,stFR:r}); },fadeL:s.stFL?1:0,fadeR:s.stFR===false?0:1,
        tabs:TABS.map(([id,label,icon])=>({label,icon,desc:({"general":"Ad, iletişim, saat, tarih","brand":"Logo, font, renk","region":"Diller ve çeviriler","seo":"Arama ve ölçüm","comments":"Kayıt, giriş, yorum, beğeni","social":"Hesap bağlantıları","mail":"Posta sunucusu, şablonlar","security":"Giriş ve erişim","policies":"Gizlilik, KVKK","storage":"Cloudflare R2","altyapi":"Supabase, web sitesi, kasa","maint":"Siteyi geçici kapat"})[id]||'',dot:id==='maint'&&m,bg:tab===id?'#F6FBF1':'#fff',bd:tab===id?'#163300':'#E8EAE5',ib:tab===id?'#9FE870':'#EDF0EA',fw:tab===id?700:600,pick:e=>{ this.setState({stTab:id}); try{ const b=e&&e.currentTarget; if(b) b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'}); }catch(_){} }})),
        /* yama 317: kendi başlığı olan sekmelerde (Dil, Konumlar) bölüm başlığı yinelenmez */
        navDisp:'block',headDisp:tab==='region'?'none':'flex',isStorage:tab==='storage',isPol:tab==='policies',isMail:tab==='mail',pol:{isList:true,add:()=>this.setState({pe:{id:null,d:{title:'',slug:'',body:'',vis:'both',footer:true,consent:false,banner:false,published:true,effective:''},err:false,mode:'edit'}})},isAltyapi:tab==='altyapi',alt:tab==='altyapi'?this.altyapiVals():{kartlar:[]},/* yama 313: Servisler'den taşınan altyapı kartları — Depolama (CDN) ve Güvenlik (IP) sekmelerinin sonunda */
        /* yama 317: başlangıç verisi kurulumda hazır; Genel'de paket kartı yok */ ekKart:tab==='storage'||tab==='security',ekGrup:tab==='storage'?'depolama':tab==='security'?'guvenlik':'',
        stor:(()=>{ /* GERÇEK (30m): depolama bu sekmede (r2 sağlayıcısı; anahtarlar kasada); durum sağlayıcı kaydından ve yükleme sayılarından */ const R2=(db.saglayicilar||[]).find(x=>x.id==='r2'), r2Hazir=!!(R2&&R2.etkin&&(R2.sirlar||[]).length), c=r2Hazir?{provider:'r2'}:null, P={name:'Cloudflare R2'}; const cf={}, ty=[];
          const genel=(R2&&R2.ayar&&R2.ayar.genel_adres)||'', son=R2&&R2.son_sinama&&R2.son_sinama.sonuc;
          return {on:!!c,off:!c,title:c?(P?P.name:'Depolama')+' bağlı':'Depolama bağlı değil',meta:c?(((R2.ayar||{}).kova||'kova')+(genel?' · '+String(genel).replace(/^https:\/\//,''):'')+(son?(son.ok?' · Son sınama başarılı':' · Son sınama: '+(son.ileti||'hata')):'')):'',bg:c?'#E2F6D5':'#FFF1D1',btn:c?'Ayarları düzenle':'Depolamayı bağla',
            stats:DP?[['Kullanılan alan',bayt(Number(DP.haber_bayt||0)+Number(DP.kitaplik_bayt||0)),'Haber medyası ve medya kitaplığı'],['Dosya',(Number(DP.haber_dosya||0)+Number(DP.kitaplik_dosya||0)).toLocaleString('tr-TR'),'Bu ay '+Number(DP.bu_ay_dosya||0).toLocaleString('tr-TR')+' yeni'],['Silme kuyruğu',Number(DP.silme_kuyrugu||0).toLocaleString('tr-TR'),'Kaldırılan dosyalar R2’den silinir'],['Son yükleme',DP.son_yukleme?onceMetni(DP.son_yukleme):'—','Sınamak için “Bağlantıyı sına”']].map(([k,v,d2])=>({k,v,d:d2})):[],
            open:()=>api.go('services','storage')}; })(),isBrand:tab==='brand',isRegion:tab==='region',isSocial:tab==='social',isMaint:tab==='maint',
        logos:[['logoLight','Logo · açık zemin','Şeffaf PNG ya da WEBP','#F6F7F4','#454745'],['logoDark','Logo · koyu zemin','Karanlık tema ve altbilgi','#163300','#9FE870'],['favicon','Favicon · açık tema','512×512 kare PNG','#EDF0EA','#454745'],['faviconDark','Favicon · koyu tema','Koyu tarayıcı sekmesinde görünür','#121511','#9FE870'],['ogImage','Paylaşım görseli','1200×630 · görseli olmayan sayfa paylaşılınca','#EDF0EA','#454745']].map(([k,label,hint,bg,fg])=>({label,hint,bg,fg,src:d[k]||'',has:!!d[k],empty:!d[k],onFile:fileH(k),remove:()=>set({[k]:'',[k+'Key']:''})})),
        headFonts:fo('headFont'),bodyFonts:fo('bodyFont'),
        fontRows:[['headFont','Başlık yazı tipi','Doğru haber, hızlı haber'],['bodyFont','Metin yazı tipi','Haber metinleri bu yazı tipiyle okunur.']].map(([k,label,sample])=>{ const f=F.find(x=>x[0]===d[k])||F[1]; return {label,sample,name:f[0],css:f[1],open:()=>this.setState({fontPick:k})}; }),
        accents:['#9FE870','#FFC091','#A0E1E1','#FFD7EF','#FFEB69','#163300'].map(c=>({c,ring:String(d.accent||'').toUpperCase()===c.toUpperCase()?'#0E0F0C':'transparent',pick:()=>set({accent:c.toUpperCase()})})),
        /* yama 314: dil fişleri kalktı — diller Ayarlar › Dil'de (DilYonetimi) */
        social:SO.map(([k,label,c,icon])=>{ const v=String(d['so_'+k]||''), t=v.trim(), has=!!t, ok=has&&/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(t); const PH={fb:'facebook.com/sayfaniz',x:'x.com/hesabiniz',ig:'instagram.com/hesabiniz',yt:'youtube.com/@kanaliniz',tt:'tiktok.com/@hesabiniz',li:'linkedin.com/company/sirketiniz',tg:'t.me/kanaliniz',wa:'whatsapp.com/channel/…'};
          return {label,icon,value:v,ph:PH[k]||'',ok,bad:has&&!ok,bd:has&&!ok?'#A8200D':'#C9CCC5',ib:ok?c:'#F6F7F4',ic:ok?'#fff':'#163300',onChange:e=>set({['so_'+k]:e.target.value})}; }),
        socialN:String(SO.filter(([k])=>String(d['so_'+k]||'').trim()).length)+' / '+SO.length,
        isMember:tab==='comments',mb:(()=>{ const on=(k,def)=>d[k]===undefined?def!==false:!!d[k];
          const METH=['emailLogin','googleLogin','appleLogin','magicLink'], methDef={magicLink:false};
          const row=(k,label,desc,icon,o={})=>{ const v=on(k,o.def), dis=!!o.disabled; return {label,desc,icon,on:v,track:v?'#163300':'#C9CCC5',x:v?'20px':'0px',bg:'#F6F7F4',op:dis?.45:1,cur:dis?'not-allowed':'pointer',img:o.img||'',hasImg:!!o.img,noImg:!o.img,
            toggle:()=>{ if(dis){ api.toast('info',o.why||'Bu ayar şu an değiştirilemez'); return; } if(v&&o.guard&&!o.guard()) return; set({[k]:!v}); }}; };
          const regOn=on('registration'), logOn=on('loginOn'), comOn=on('commentsOn'), accOff=!regOn&&!logOn;
          const lastMethod=k=>()=>true;
          const U='M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', HEART='M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z';
          const mo=(k,extra={})=>({disabled:accOff,why:'Önce üyeliği ya da girişi aç',guard:lastMethod(k),...extra}), co={disabled:!comOn,why:'Önce yorum yapmayı aç'};
          return {
            masters:[
              row('registration','Yeni üyelik',regOn?'Ziyaretçiler hesap açabilir.':'Kapalı. Yalnızca mevcut üyeler girer.','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 12-6.9M19 14v6M16 17h6'),
              row('loginOn','Giriş',logOn?'Üyeler hesabına girebilir.':'Kapalı. Herkes misafir olarak okur.','M10 17l5-5-5-5M15 12H3M14 4h5v16h-5')],
            acct:[
              row('emailVerify','E-posta doğrulama','Yeni üye, e-postasındaki bağlantıya basmadan yorum yazamaz.','M3 6h18v12H3zM3 7l9 6 9-6',{disabled:!regOn,why:'Önce yeni üyeliği aç'}),
              row('accountDelete','Hesap silme','Okur kendi hesabını ayarlarından silebilir.','M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13')],
            methods:[
              row('googleLogin','Google','Google hesabıyla tek dokunuş.','',mo('googleLogin',{img:'/assets/logos/google.png'})),
              row('appleLogin','Apple','iOS uygulamasında zorunlu.','',mo('appleLogin',{img:'/assets/logos/apple.svg'})),
              row('emailLogin','E-posta ve şifre','Klasik kayıt ve giriş.','M3 6h18v12H3zM3 7l9 6 9-6',mo('emailLogin')),
              row('magicLink','Şifresiz bağlantı','E-postaya gelen tek kullanımlık bağlantı.','M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',mo('magicLink',{def:false}))],
            comMaster:[row('commentsOn','Yorum yapma',comOn?'Okurlar haberlere yorum yazabilir.':'Kapalı. Haberlerde yorum alanı görünmez.','M4 5h16v11H9l-5 4z')],
            comRows:[
              row('commentModeration','Yorum onayı','Yorumlar bir editör onayladıktan sonra görünür.','M5 12.5l4.5 4.5L19 7',co),
              row('guestComments','Misafir yorumu','Üye olmadan, yalnızca ad yazarak yorum yapılabilir.',U,{def:false,...co}),
              row('commentReplies','Yanıtlar','Okurlar birbirinin yorumuna yanıt yazabilir.','M9 14L4 9l5-5M4 9h10a6 6 0 0 1 6 6v4',co),
              row('commentLikes','Yorum beğenme','Yorumların altında beğeni düğmesi görünür.',HEART,co)],
            tiles:[
              row('likesOn','Beğenme','Beğeni sayısı görünür.',HEART),
              row('savesOn','Kaydetme','Sonra okumak için.','M6 4h12v17l-6-4-6 4z'),
              row('followOn','Takip etme','Yazar ve kategori.','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 12-6.9M17 18l2 2 4-4'),
              row('shareOn','Paylaşma','Paylaşım düğmeleri.','M8 12l8-5M8 12l8 5M6 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'),
              row('reportOn','Şikâyet etme','Haber ve yorumlar.','M5 21V4h11l-2 4 2 4H5')],
            gate:[row('reactionsMember','Etkileşim için üyelik şart','Beğenme, kaydetme ve takip yalnızca üyelere açık olur.','M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z')]}; })(),
        mt:(()=>{ const title=String(d.maintenanceTitle??''), note=String(d.maintenanceNote??''), eta=d.maintenanceEta||'Belirtme', adm=d.maintenanceAllowAdmins!==false, showMail=!!d.maintenanceShowMail, view=s.mtView||'desk', noteEmpty=!note.trim();
          const rw=(k,v,label,desc,icon)=>({label,desc,icon,on:v,track:v?'#163300':'#C9CCC5',x:v?'20px':'0px',op:1,cur:'pointer',toggle:()=>set({[k]:!v})});
          return {bg:m?'#FFF1D1':'#E2F6D5',icon:m?'M14.5 4a5 5 0 0 0 5.5 5.5L11 18.5 6.5 14 15.5 5M7 15l-4 4 2 2 4-4':'M5 12.5l4.5 4.5L19 7',title:m?'Bakım modu açık':'Site yayında',text:m?'Ziyaretçiler bakım ekranını görüyor.':'',btn:m?'Siteyi yayına al':'Bakım modunu aç',
            toggle:()=>{ if(m){ api.setDb('settings',x=>({...x,maintenance:false})).then(()=>api.toast('success','Site yeniden yayında','Bakım modu kapatıldı.'),()=>{}); return; }
              if(noteEmpty){ api.toast('error','Önce ziyaretçi notunu yaz'); return; }
              api.confirm('Bakım modu açılsın mı?','Ziyaretçiler haberlere erişemez, bakım ekranını görür.','Bakım modunu aç',()=>{ api.setDb('settings',x=>({...x,maintenance:true,maintenanceTitle:title,maintenanceNote:note,maintenanceEta:eta,maintenanceAllowAdmins:adm})).then(()=>api.toast('info','Bakım modu açık','Ziyaretçiler bakım ekranını görüyor.'),()=>{}); },'neutral'); },
            titleVal:title,onTitle:e=>set({maintenanceTitle:e.target.value.slice(0,60)}),noteVal:note,onNote:e=>set({maintenanceNote:e.target.value.slice(0,200)}),count:note.length+' / 200',noteEmpty,noteBd:noteEmpty?'#A8200D':'#C9CCC5',
            etas:['Belirtme','30 dakika','1 saat','2 saat','Bugün içinde'].map(l=>({label:l,on:eta===l,bd:eta===l?'#163300':'#C9CCC5',bg:eta===l?'#E2F6D5':'#fff',pick:()=>set({maintenanceEta:l})})),
            rows:[rw('maintenanceAllowAdmins',adm,'Ekip siteyi görmeye devam etsin','Giriş yapmış ekip üyeleri siteyi normal görür.','M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'),{...rw('maintenanceShowMail',!!d.maintenanceShowMail,'İletişim e-postasını göster',d.email?'Bakım ekranında '+d.email+' görünür.':'Önce Genel sekmesinde iletişim e-postasını yaz.','M3 6h18v12H3zM3 7l9 6 9-6'),...(d.email?{}:{op:.45,cur:'not-allowed',toggle:()=>api.toast('info','İletişim e-postası boş','Genel sekmesinden yaz; sonra burada açabilirsin.')})}],
            views:[['desk','Masaüstü'],['phone','Telefon']].map(([k,label])=>({label,on:view===k,bg:view===k?'#fff':'transparent',fg:view===k?'#0E0F0C':'#454745',pick:()=>this.setState({mtView:k})})),pw:view==='phone'?'280px':'100%',pr:view==='phone'?'28px':'16px',
            domain:d.domain||'siteadresi.com',site:d.siteName||'Site',pTitle:title.trim()||'Kısa bir ara',pNote:note.trim()||'Siteyi güncelliyoruz. Birazdan buradayız.',hasEta:eta!=='Belirtme',pEta:eta==='Bugün içinde'?'Bugün içinde döneceğiz':'Yaklaşık '+eta+' içinde döneceğiz',showMail:showMail&&!!d.email,mail:d.email||'',
            foot:adm?'Ekip siteyi normal görür.':'Ekip de bu ekranı görür.'}; })()};
      const PL=db.policies||[]; const fmt=x=>x; const VIS={both:'Site + mobil',web:'Yalnızca site',app:'Yalnızca mobil'};
      out.st.pol.list=PL.map(p=>({...p,dot:p.published===false?'#DF8700':'#9FE870',line:(p.published===false?'Taslak':'Güncellendi')+' · '+p.updated,tags:[{l:VIS[p.vis]||'Site + mobil',bg:'#EDF0EA',fg:'#163300'},...(p.consent?[{l:'Kayıtta onay',bg:'#E6F0FF',fg:'#1A3D8F'}]:[]),...(p.published===false?[{l:'Taslak',bg:'#FFF1D1',fg:'#6B4500'}]:[{l:'Yayında',bg:'#E2F6D5',fg:'#163300'}])],edit:()=>{ const {id:_i,version:_v,updated:_u,...dd}={body:'',effective:'',...p}; this.setState({pe:{id:p.id,d:dd,orig:{...dd},err:false,mode:'edit'}}); }}));
      /* GERÇEK (Ayarlar › E-posta · yama 317i): TEK KAYNAK kendi posta sunucumuz (Stalwart). İlk sekme (Genel: sunucu, gönderim
         özeti, gönderen adresi ve adları, yanıt adresi, altbilgi, saatlik sınır, kota, deneme postası) ve DNS tipli bileşenlerde
         (components/admin/posta/EpostaAyarlari: EpostaGenel, EpostaDns · 30x); burada şablonlar, günlük rapor, gönderim hızı ve
         liste sağlığı kuralları (mail_settings, admin_mail_update). Geri dönen ve şikâyet raporları gönderen adresinin kutusundan
         okunur (bot, 5 dakikada bir; web kancası yok). */
      const EP=db.eposta||{}, cfg=EP.cfg||{}, pd=EP.posta||{}, bg=pd.baglanti||null, ist=EP.ist||{}, SB=EP.sablonlar||[];
      const cfgYaz=(yama,ileti)=>epostaAyarYaz(api.sb(),yama).then(()=>{ api.toast('success',ileti||'E-posta ayarları kaydedildi'); api.yenile(); },e=>api.toast('error','Kaydedilemedi',hataMetni(e)));
      const dom=(bg&&bg.alan_adi)||d.domain||'alanadi.com';
      const sub=s.mlSub||'conn';
      const sayiB=n=>Math.round(Number(n)||0).toLocaleString('tr-TR');
      const DG=(()=>{ const on=!!cfg.rapor_enabled, to=Array.isArray(cfg.rapor_alicilar)?cfg.rapor_alicilar:[], time=String(cfg.rapor_saat||'23:00').slice(0,5), hafta=cfg.rapor_gun==='hafta_ici'||cfg.rapor_siklik==='hafta_ici';
        const EM=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, f2=n=>String(n).padStart(2,'0'), now=new Date(), dstr=k=>{ const x=new Date(now); x.setDate(x.getDate()-k); return f2(x.getDate())+'.'+f2(x.getMonth()+1)+'.'+x.getFullYear(); };
        const add=()=>{ const raw=String(s.dgIn||'').split(/[,;\s]+/).map(x=>x.trim().toLowerCase()).filter(Boolean); if(!raw.length) return this.setState({dgErr:'Bir e-posta adresi yaz.'}); const bad=raw.find(x=>!EM.test(x)); if(bad) return this.setState({dgErr:'“'+bad+'” geçerli bir e-posta adresi değil.'}); const fresh=[...new Set(raw)].filter(x=>!to.includes(x)); if(!fresh.length) return this.setState({dgErr:'Bu adres zaten listede.'}); if(to.length+fresh.length>10) return this.setState({dgErr:'En fazla 10 alıcı eklenebilir.'}); this.setState({dgIn:'',dgErr:''}); cfgYaz({rapor_alicilar:[...to,...fresh]},'Alıcı eklendi'); };
        const [hh,mm]=time.split(':').map(Number), passed=now.getHours()*60+now.getMinutes()>=hh*60+mm; let nd=new Date(now); if(passed) nd.setDate(nd.getDate()+1); if(hafta) while(nd.getDay()===0||nd.getDay()===6) nd.setDate(nd.getDate()+1); const dd=Math.round((new Date(nd.getFullYear(),nd.getMonth(),nd.getDate())-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5);
        const g=Array.isArray(ist.gunluk)?ist.gunluk:[], son=k=>{ const x=g[g.length-1-k]; return x?Number(x.gonderilen)||0:0; }, top=n=>g.slice(-n).reduce((a,x)=>a+(Number(x.gonderilen)||0),0);
        const tile=(v,k,dsc,bg)=>({v:sayiB(v),k,d:dsc,bg:bg||'#F6F7F4'});
        const tileGroups=[{title:'Son günler (gönderilen e-posta)',tiles:[[0,'Bugün'],[1,'Dün'],[2,'2 gün önce'],[3,'3 gün önce']].map(([i,k])=>tile(son(i),k,dstr(i),i?'#F6F7F4':'#E2F6D5'))},{title:'Dönem toplamları',tiles:[tile(top(7),'Son 7 gün','gönderilen e-posta'),tile(top(30),'Son 30 gün','gönderilen e-posta')]}];
        const sn=cfg.sys_from_name||cfg.from_name||d.siteName||'Sistem';
        return {on,track:on?'#163300':'#C9CCC5',x:on?'20px':'0px',cardBg:on?'#E2F6D5':'#F6F7F4',toggle:()=>cfgYaz({rapor_enabled:!on},on?'Günlük rapor kapatıldı':'Günlük rapor açıldı'),pvO:on?'1':'.5',
          next:!on?'Kapalı. Rapor gönderilmiyor.':!to.length?'Alıcı ekleyince gönderilmeye başlar.':'Sıradaki gönderim: '+(dd===0?'bugün':dd===1?'yarın':dstr(-dd))+' '+time+' · '+to.length+' alıcı',
          time,onTime:e=>{ if(/^\d\d:\d\d$/.test(e.target.value)) cfgYaz({rapor_saat:e.target.value},'Rapor saati kaydedildi'); },
          days:[['all','Her gün'],['week','Hafta içi']].map(([k,label])=>{ const sec=k==='week'?hafta:!hafta; return {label,bg:sec?'#163300':'transparent',fg:sec?'#fff':'#163300',pick:()=>cfgYaz({rapor_gun:k==='week'?'hafta_ici':'her_gun'},'Rapor günleri kaydedildi')}; }),
          to:to.map(a=>({addr:a,l:a[0].toUpperCase(),aria:a+' adresini kaldır',rm:()=>cfgYaz({rapor_alicilar:to.filter(x=>x!==a)},'Alıcı kaldırıldı')})),
          input:s.dgIn||'',onInput:e=>this.setState({dgIn:e.target.value,dgErr:''}),onKey:e=>{ if(e.key==='Enter'||e.key===','){ e.preventDefault(); add(); } },add,hasErr:!!s.dgErr,err:s.dgErr||'',inBd:s.dgErr?'#A8200D':'#C9CCC5',
          /* yama 312: rapor bölümleri gerçek (mail_settings.rapor_bolumleri; en az biri açık kalır) */
          parts:[['days','Son günler'],['totals','Dönem toplamları'],['today','Bugünün en çok okunanları'],['week','Son 7 günün en çok okunanları']].map(([k,label],i,a)=>{ const BL=Array.isArray(cfg.rapor_bolumleri)&&cfg.rapor_bolumleri.length?cfg.rapor_bolumleri:['days','totals','today','week'], on=BL.includes(k);
            return {label,on,track:on?'#163300':'#C9CCC5',x:on?'20px':'0px',bd:i===a.length-1?'transparent':'#E8EAE5',toggle:()=>{ const yeni=on?BL.filter(x=>x!==k):[...BL,k]; if(!yeni.length) return api.toast('error','En az bir bölüm kalmalı','Rapor boş gönderilmez.'); cfgYaz({rapor_bolumleri:yeni},'Rapor bölümleri kaydedildi'); }}; }),
          test:()=>{ if(!to.length) return api.toast('error','Alıcı yok','Önce en az bir e-posta adresi ekle.'); api.rpc('admin_mail_rapor_gonder').then(()=>api.toast('success','Rapor kuyruğa alındı',to.length===1?to[0]:to.length+' alıcıya'),e=>api.toast('error','Rapor gönderilemedi',hataMetni(e))); },
          sl:(sn[0]||'S').toUpperCase(),from:sn+' <'+((bg&&bg.gonderen)||('noreply@'+dom))+'>',toLine:to.length?'Kime: '+to[0]+(to.length>1?' +'+(to.length-1):''):'Kime: alıcı eklenmedi',stamp:(d.siteName||'Site')+' · '+dstr(0)+' '+time,tileGroups,lists:[],nothing:false}; })();
      const TYP=SB.map(t=>({k:t.anahtar,name:t.label||t.anahtar,when:t.aciklama||'',req:t.kapatilir===false,on:t.is_active!==false}));
      const ICON={verify_email:'M3 6h18v12H3zM3 7l9 6 9-6',password_reset:'M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0 1 15 7z',login_code:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',welcome:'M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z',newsletter_confirm:'M5 12.5l4.5 4.5L19 7',article_status:'M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2',raw:'M4 5h16v11H8l-4 4z'};
      const TINT={verify_email:'#E2F6D5',password_reset:'#FFF1D1',login_code:'#FBE6E7',welcome:'#FFD7EF',newsletter_confirm:'#E2F6D5',article_status:'#FFEB69',raw:'#E6F0FF'};
      out.st.ml={dg:DG,sub_digest:sub==='digest',subs:[['conn','Genel'],['types','Şablonlar'],['digest','Günlük özet'],['rules','Kurallar']].map(([k,label])=>({label,bg:sub===k?'#163300':'transparent',fg:sub===k?'#fff':'#163300',pick:()=>this.setState({mlSub:k})})),sub_conn:sub==='conn'||sub==='senders',sub_types:sub==='types',sub_rules:sub==='rules',
        typeSum:TYP.length?TYP.filter(t=>t.req||t.on).length+' / '+TYP.length+' açık':'Şablonlar okunamadı.',
        types:TYP.map(t=>{ const on=t.req||t.on; return {name:t.name,when:t.when,icon:ICON[t.k]||'M3 6h18v12H3zM3 7l9 6 9-6',tint:TINT[t.k]||'#EDF0EA',required:t.req,canOff:!t.req,op:on?1:.55,on,track:on?'#163300':'#C9CCC5',x:on?'20px':'0px',
          toggle:()=>{ if(t.req) return api.toast('error','Zorunlu e-posta','Bu e-posta kapatılamaz.'); api.rpc('admin_mail_template_save',{p:{anahtar:t.k,locale:'tr',is_active:!on}}).then(()=>{ api.toast('success',t.name+(on?' kapatıldı':' açıldı')); api.yenile(); },e=>api.toast('error','Kaydedilemedi',hataMetni(e))); },
          edit:()=>{ api.rpc('admin_mail_template_get',{p_anahtar:t.k,p_locale:'tr'}).then(r=>{ const x=Array.isArray(r)?r[0]:r; this.setState({me:{k:t.k,name:t.name,subject:(x&&(x.konu||x.subject))||'',body:(x&&(x.govde||x.body))||'',vars:(SB.find(y=>y.anahtar===t.k)||{}).degiskenler||[]}}); },e=>api.toast('error','Şablon okunamadı',hataMetni(e))); }}; }),
        limits:[['daily_limit','Günlük üst sınır','Sistem postalarının günlük üst sınırı.',[500,1000,2000,5000,20000],x=>sayiB(x)+' / gün'],['batch_size','Toplu gönderim boyu','Bülten gibi toplu gönderimlerde bir turda giden e-posta.',[20,50,100,200],x=>sayiB(x)+' / tur']].map(([k,label,desc,opts,etk])=>({label,desc,chips:opts.map(o=>{ const sec=Number(cfg[k])===o; return {label:etk(o),on:sec,bd:sec?'#163300':'#C9CCC5',bg:sec?'#E2F6D5':'#fff',pick:()=>cfgYaz({[k]:o},label+' kaydedildi')}; })})),
        /* GERÇEK (yama 317i): geri dönen (DSN) ve şikâyet (ARF) raporları sistem göndereninin kutusundan okunur; kural açıksa
           sert geri dönen ya da şikâyet eden adres bülten aboneliğinden çıkar. Web kancası yok. */
        rules:(()=>{ const son=cfg.son_olay_at?onceMetni(cfg.son_olay_at):'';
          const bag=bg&&bg.gonderen?('Raporlar '+bg.gonderen+' kutusundan beş dakikada bir okunur'+(son?' · son olay '+son:'')):'Gönderen adresi seçilince çalışır (Genel › Ayarlar)';
          return [
            ['bounce','Geri dönen adresleri listeden çıkar','Kalıcı geri dönen adres bülten listesinden çıkar. '+bag+'.',cfg.geri_donen_cikar!==false,'geri_donen_cikar'],
            ['complaint','Spam şikâyetinde aboneliği durdur','Spam diye işaretleyen okurun bülten aboneliği durur. '+bag+'.',cfg.sikayet_durdur!==false,'sikayet_durdur'],
          ].map(([k,label,desc,on,sutun])=>({label,desc,on,track:on?'#163300':'#C9CCC5',x:on?'20px':'0px',toggle:()=>cfgYaz({[sutun]:!on},label+(on?' kapatıldı':' açıldı'))})); })()};
      out.fp=(()=>{ const k=s.fontPick; if(!k) return {open:false}; const head=k==='headFont', close=()=>this.setState({fontPick:null});
        return {open:true,close,stop:e=>e.stopPropagation(),title:head?'Başlık yazı tipi':'Metin yazı tipi',desc:'',sample:head?'Doğru haber, hızlı haber':'Haber metinleri bu yazı tipiyle okunur.',size:head?'26px':'17px',
          opts:F.map(([name,cs])=>{ const on=d[k]===name; return {name,css:cs,on,bd:on?'#163300':'#E8EAE5',bg:on?'#F6FBF1':'#fff',rb:on?'#163300':'#C9CCC5',ro:on?1:0,pick:()=>{ set({[k]:name}); close(); }}; })}; })();
    } else { out.st={d:{}}; out.fp={open:false}; }
    /* yama 316 (6f): mağaza (App Store Connect / Google Play) bağlama sihirbazı benzetimdi (örnek sayılar, sahte adımlar) — kaldırıldı */
    out.sw={open:false};
    { const tab=s.cpTab||'tr', q=(s.cpQ||'').toLocaleLowerCase('tr'), SH=db.sehirler||[], list=SH.filter(c=>tab==='tr'?c.domestic:!c.domestic).map(c=>c.name), nt=s.nt||{}; const ntSet=p=>this.setState(x=>({nt:{...x.nt,...p}}));
      out.cp={open:!!s.cpOpen,q:s.cpQ||'',ph:tab==='tr'?list.length+' il içinde ara':'Ülke ara',close:()=>this.setState({cpOpen:false}),stop:e=>e.stopPropagation(),onQ:e=>this.setState({cpQ:e.target.value}),
        tabs:[['tr','Türkiye'],['abroad','Yurt dışı']].map(([k2,label])=>({label,bg:tab===k2?'#163300':'transparent',fg:tab===k2?'#fff':'#163300',pick:()=>this.setState({cpTab:k2,cpQ:''})})),
        items:list.filter(x=>!q||x.toLocaleLowerCase('tr').includes(q)).map(name=>{ const arr=nt.cities||[], on=arr.includes(name); return {name,bg:on?'#F6FBF1':'transparent',fw:on?700:500,ck:on?'✓':'',pick:()=>ntSet({cities:on?arr.filter(x=>x!==name):[...arr,name]})}; }),
        count:(nt.cities||[]).length,clear:()=>ntSet({cities:[]})};
      const ca=nt.cats||[]; out.catp={open:!!s.catPop,close:()=>this.setState({catPop:false}),stop:e=>e.stopPropagation(),done:ca.length?ca.length+' kategori seçildi · Tamam':'Tamam',items:db.topics.map(t=>{ const on=ca.includes(t.id); return {name:t.name,color:t.color,cover:t.cover||'',on,ring:on?'#163300':'transparent',pick:()=>ntSet({cats:on?ca.filter(x=>x!==t.id):[...ca,t.id]})}; })}; }
    const me=s.me;
    if(me){ const d0=this.cur('settings'), EP0=db.eposta||{}, cfg0=EP0.cfg||{};
      /* GERÇEK: mail_templates (admin_mail_template_save); değişkenler şablon türünden */
      out.me={open:true,name:me.name,from:'Gönderen: '+(cfg0.sys_from_name||cfg0.from_name||d0.siteName||'Site')+' <'+(cfg0.from_email||'gönderim hesabı')+'>',subject:me.subject,body:me.body,
        onSubject:e=>this.setState(x=>({me:{...x.me,subject:e.target.value}})),onBody:e=>this.setState(x=>({me:{...x.me,body:e.target.value}})),
        vars:(me.vars&&me.vars.length?me.vars:['ad','site']).map(v=>'{'+v+'}').map(t=>({t,add:()=>this.setState(x=>({me:{...x.me,body:x.me.body+' '+t}}))})),
        close:()=>this.setState({me:null}),stop:e=>e.stopPropagation(),
        test:()=>api.rpc('admin_mail_template_preview',{p_anahtar:me.k,p_locale:'tr'}).then(()=>api.toast('success','Önizleme hazır','Kaydedilmiş şablonun önizlemesi oluşturuldu; deneme e-postası Bağlantı sekmesinden gider.'),e=>api.toast('error','Önizleme oluşturulamadı',hataMetni(e))),
        save:()=>{ const konu=String(me.subject||'').trim(), govde=String(me.body||'').trim(); if(!konu) return api.toast('error','Konu boş olamaz'); if(!govde) return api.toast('error','Metin boş olamaz');
          api.rpc('admin_mail_template_save',{p:{anahtar:me.k,locale:'tr',konu,govde}}).then(()=>{ api.toast('success','Şablon kaydedildi',me.name); this.setState({me:null}); api.yenile(); },e=>api.toast('error','Şablon kaydedilemedi',hataMetni(e))); }};
    } else out.me={open:false};
    const pe=s.pe;
    if(pe){ const d=pe.d, TR={ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u'}, slug=x=>x.toLocaleLowerCase('tr').replace(/[çğıöşü]/g,c=>TR[c]).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      const set=p=>this.setState(x=>({pe:{...x.pe,d:{...x.pe.d,...p},err:false}}));
      const tg=(k,label,desc)=>({label,desc,on:!!d[k],track:d[k]?'#163300':'#C9CCC5',x:d[k]?'20px':'0px',fn:()=>set({[k]:!d[k]})});
      const all=db.policies||[], old=all.find(p=>p.id===pe.id), dom=db.settings.domain||siteKok(), pub=d.published!==false, body=d.body||'', words=body.trim().split(/\s+/).filter(Boolean).length;
      const dupS=!!d.slug&&all.some(p=>p.id!==pe.id&&p.slug===d.slug), dupT=!!d.title.trim()&&all.some(p=>p.id!==pe.id&&p.title.toLocaleLowerCase('tr')===d.title.trim().toLocaleLowerCase('tr'));
      const dirty=!pe.orig||JSON.stringify(d)!==JSON.stringify(pe.orig), mode=pe.mode||'edit', changed=!!old&&(old.body||'')!==body;
      const now=new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'}).replace('.','');
      const TPL=t=>{ const n=db.settings.siteName||'Sitemiz', k=t.toLocaleLowerCase('tr'); const sec=/çerez/.test(k)?['Çerez nedir?','Hangi çerezleri kullanıyoruz?','Çerezleri nasıl yönetirsiniz?','İletişim']:/kvkk|aydınlatma/.test(k)?['Veri sorumlusu','İşlenen kişisel veriler','İşleme amaçları ve hukuki sebepler','Verilerin aktarımı','Haklarınız ve başvuru']:/koşul|sözleşme/.test(k)?['Hizmetin kapsamı','Üyelik ve hesap güvenliği','İçerik ve yorum kuralları','Sorumluluğun sınırı','Değişiklikler']:['Topladığımız veriler','Verileri nasıl kullanıyoruz?','Verileri kimlerle paylaşıyoruz?','Saklama süresi','Haklarınız','İletişim'];
        return n+' olarak '+(t.trim()||'bu politika')+' kapsamında aşağıdaki esasları uyguluyoruz.\n\n'+sec.map((x,i)=>(i+1)+'. '+x+'\n\nBu bölümün metnini buraya yaz.').join('\n\n'); };
      const Q=(label,icon,fn,tone)=>({label,icon,fn,bg:tone==='red'?'#FBE6E7':tone==='lime'?'#9FE870':'#EDF0EA',fg:tone==='red'?'#A11F26':'#163300'});
      const paras=body.split(/\n{2,}/).map(x=>x.trim()).filter(Boolean).map((t,i)=>{ const h=t.length<70&&!/[.!?:;,]$/.test(t)&&!t.includes('\n'); return {t,fs:h?'19px':'16px',fw:h?700:400,mt:h&&i?'10px':'0'}; });
      const save=()=>{ const title=d.title.trim(), sl=d.slug||slug(title); if(!title||dupT){ this.setState({pe:{...pe,err:'title',mode:'edit'}}); api.toast('error',title?'Bu başlıkta bir politika var':'Başlık gerekli'); return; }
          if(!sl||all.some(p=>p.id!==pe.id&&p.slug===sl)){ this.setState({pe:{...pe,err:'slug',mode:'edit'}}); api.toast('error',sl?'Bu bağlantı kullanımda':'Bağlantı gerekli'); return; }
          if(pub&&body.trim().length<50){ this.setState({pe:{...pe,err:'body',mode:'edit'}}); api.toast('error','Metin çok kısa','Yayınlamak için en az 50 karakter; ya da taslak olarak kaydet'); return; }
          if(d.consent&&!pub){ api.toast('error','Taslak politika için onay istenemez','“Kayıtta onay iste”yi kapat ya da yayınla'); return; }
          const nd={...d,title,slug:sl};
          if(pe.id){ api.setDb('policies',a=>a.map(x=>x.id===pe.id?{...x,...nd,version:changed?x.version+1:x.version,updated:now}:x)).then(()=>{ api.toast('success','Politika kaydedildi',changed?'Yeni sürüm: v'+(old.version+1)+' · eski metin arşivlendi':title); this.setState({pe:{...pe,d:nd,orig:{...nd},err:false}}); },()=>{}); }
          else { const id='po'+Date.now(); api.setDb('policies',a=>[...(a||[]),{...nd,id,version:1,updated:now}]).then(()=>{ api.toast('success','Politika eklendi',title); this.setState({pe:null}); },()=>{}); } };
      const sil=()=>{ api.setDb('policies',a=>a.filter(x=>x.id!==pe.id)).then(()=>{ this.setState({pe:null}); api.toast('success','Politika silindi'); },()=>{}); };
      const del=()=>{ if(old&&old.consent&&old.published!==false) return api.confirm(d.title+' silinsin mi?','Bu politika için üye olurken onay isteniyor. Silersen kayıt formundaki onay kutusu kalkar, sayfa yayından çıkar ve bağlantıları kaldırılır.','Yine de sil',sil); api.confirm(d.title+' silinsin mi?','Sayfa yayından kalkar ve bağlantıları kaldırılır.','Sil',sil); };
      const leave=()=>{ if(dirty&&(pe.id||d.title.trim()||body.trim())) return api.confirm('Kaydedilmemiş değişiklikler var','Çıkarsan yazdıkların kaybolur.','Kaydetmeden çık',()=>this.setState({pe:null}),'neutral'); this.setState({pe:null}); };
      const ver=old?old.version:0;
      out.st.pol.isList=false; if(out.st.isPol){ out.st.navDisp='none'; out.st.headDisp='none'; }
      out.pe={open:true,d,isEdit:!!pe.id,heading:d.title.trim()||'Yeni politika',saveLabel:pe.id?'Kaydet':'Politikayı ekle',domain:dom,
        meta:dom+'/'+(d.slug||'…')+(old?' · v'+old.version+' · son güncelleme '+old.updated:' · henüz kaydedilmedi'),
        stL:!pe.id?'Yeni':pub?'Yayında':'Taslak', stBg:!pe.id?'#EDF0EA':pub?'#E2F6D5':'#FFF1D1', stFg:!pe.id?'#454745':pub?'#163300':'#6B4E00',
        padB:dirty?'96px':'24px', bar:dirty, barTxt:pe.id?'Kaydedilmemiş değişiklikler':'Yeni politika', cancel:()=>pe.id?this.setState({pe:{...pe,d:{...pe.orig},err:false}}):leave(),
        quick:[Q(mode==='preview'?'Düzenle':'Önizle',mode==='preview'?'M4 20h4L19 9l-4-4L4 16zM13 7l4 4':'M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',()=>this.setState({pe:{...pe,mode:mode==='preview'?'edit':'preview'}}),'lime'),
          Q('Bağlantıyı kopyala','M9 9h11v11H9zM5 15V4h11',()=>{ if(!d.slug) return api.toast('error','Önce bağlantıyı yaz'); try{navigator.clipboard.writeText('https://'+dom+'/'+d.slug);}catch(e){} api.toast('success','Bağlantı kopyalandı','https://'+dom+'/'+d.slug); }),
          ...(pe.id?[Q(pub?'Taslağa al':'Yayınla',pub?'M10 15V9M14 15V9M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z':'M8 5v14l11-7z',()=>set({published:!pub,...(pub?{consent:false}:{})})),
            Q('Çoğalt','M8 8h12v12H8zM4 16V4h12',()=>{ if(dirty) return api.toast('error','Önce değişiklikleri kaydet'); const id='po'+Date.now(), nd={...old,id,title:old.title+' (kopya)',slug:old.slug+'-kopya',published:false,consent:false,version:1,updated:now,__title:{},__body:{}}; api.setDb('policies',a=>[...a,nd]).then(()=>{ this.setState({pe:null}); api.toast('success','Kopya taslak olarak eklendi',nd.title); },()=>{}); }),
            Q('Sil','M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',del,'red')]:[])],
        modes:[['edit','Düzenle'],['preview','Önizleme']].map(([k,label])=>({label,pick:()=>this.setState({pe:{...pe,mode:k}}),bg:mode===k?'#163300':'transparent',fg:mode===k?'#fff':'#163300'})), isEditMode:mode==='edit', isPreview:mode==='preview',
        titleBd:pe.err==='title'||dupT?'#CB272F':'#C9CCC5', titleErr:pe.err==='title'||dupT, titleMsg:dupT?'Bu başlıkta bir politika zaten var.':'Başlık gerekli.',
        slugBd:dupS||pe.err==='slug'?'#CB272F':'#C9CCC5', slugC:dupS||pe.err==='slug'?'#CB272F':'#6A6C6A', slugMsg:dupS?'Bu bağlantı başka bir politikada kullanılıyor.':pe.err==='slug'?'Bağlantı gerekli.':old&&old.slug!==d.slug?'Eski adres ('+old.slug+') yeni adrese kalıcı yönlendirilir.':'Küçük harf, rakam ve tire.',
        bodyBd:pe.err==='body'?'#CB272F':'#C9CCC5', bodyErr:pe.err==='body', stats:words.toLocaleString('tr-TR')+' kelime · '+Math.max(1,Math.round(words/200))+' dk okuma',
        canTpl:!body.trim(), tpl:()=>set({body:TPL(d.title)}),
        prevMeta:'Sürüm v'+(old?(changed?old.version+1:old.version):1)+' · '+(d.effective?'Yürürlük: '+d.effective.split('-').reverse().join('.'):'Son güncelleme: '+(old&&!changed?old.updated:now)), paras, noBody:!paras.length,
        onTitle:e=>{ const v=e.target.value; set(pe.id?{title:v}:{title:v,slug:slug(v)}); },onSlug:e=>set({slug:slug(e.target.value)}),onBody:e=>set({body:e.target.value}),onEff:e=>set({effective:e.target.value}),
        vis:[['both','İkisi'],['web','Site'],['app','Mobil']].map(([v,label])=>({label,bg:d.vis===v?'#163300':'transparent',fg:d.vis===v?'#fff':'#163300',pick:()=>set({vis:v})})),
        status:[[true,'Yayında'],[false,'Taslak']].map(([v,label])=>({label,bg:pub===v?'#163300':'transparent',fg:pub===v?'#fff':'#163300',pick:()=>set({published:v,...(v?{}:{consent:false})})})),
        /* yama 312: altbilgi bağlantısı ve değişince duyuru gerçek (policies.altbilgi, policies.degisince_bildir) */
        toggles:[{...tg('footer','Altbilgide bağlantı','Açıkken sitenin altında doğrudan bağlantı; kapalıysa yalnız Politikalar sayfasında.'),fn:()=>set({footer:d.footer===false})},{...tg('consent','Kayıtta onay iste','Üye olurken onay kutusu çıkar; onay tarihi ve sürümü saklanır.'),fn:()=>{ if(!d.consent&&!pub) return api.toast('error','Önce yayınla','Taslak politika için onay istenemez'); set({consent:!d.consent}); }},{...tg('banner','Değişince bildir','Yeni sürüm yayımlanınca sitede 14 gün bilgi şeridi görünür; okur kapatabilir.'),fn:()=>set({banner:!d.banner})}],
        verNote:old?(changed?'Metin değişti: kaydedince v'+(ver+1)+' olur, v'+ver+' arşivlenir.':'Metni değiştirip kaydedersen yeni sürüm açılır, eskisi arşivlenir.'):'İlk sürüm v1 olarak kaydedilir.',
        vers:old?[...(changed?[{v:'v'+(ver+1),l:'Kaydedilmemiş taslak',s:'Şimdi',bg:'#FFF1D1'}]:[]),{v:'v'+ver,l:changed?'Yayındaki sürüm':'Geçerli sürüm',s:old.updated+(old.consents?' · '+old.consents+' onay':''),bg:'#E2F6D5'},...Array.from({length:Math.min(3,ver-1)},(_,i)=>({v:'v'+(ver-1-i),l:'Arşiv',s:'Onay kayıtları için saklanıyor',bg:'#EDF0EA'}))]:[{v:'v1',l:'İlk sürüm',s:'Kaydedince oluşur',bg:'#EDF0EA'}],
        delNote:old&&old.consent?'Kayıt formundaki onay kutusu kalkar. Daha önce alınmış onay kayıtları silinmez.':'Sayfa yayından kalkar ve altbilgideki bağlantısı kaldırılır.',
        close:leave,stop:e=>e.stopPropagation(),save,del};
    } else out.pe={open:false,d:{},quick:[],modes:[],paras:[],vers:[]};

    if(view==='mobile'){
      const d=this.cur('mobile'), T='Mobil ayarlar kaydedildi', set=p=>this.dset('mobile',p,T), dark=s.pvDark, tabs=d.tabs||[];
      const tp=id=>db.topics.find(t=>t.id===id)||{name:'Gündem',color:'#9FE870',cover:'/assets/bg/t1.jpg'};
      const pub=db.news.filter(n=>n.status==='Yayında'), items=pub.slice(0,5).map(n=>{ const t=tp(n.topic); return {title:n.title,topic:t.name,cover:t.cover||'/assets/bg/t1.jpg'}; });
      const TH=[['#163300','#9FE870'],['#0E0F0C','#FFFFFF'],['#9FE870','#163300'],['#260A2F','#FFD7EF'],['#21231D','#FFC091']];
      const theme=d.theme||'#163300', themeFg=(TH.find(x=>x[0]===theme)||TH[0])[1], isCard=(d.layout||'Kart')==='Kart';
      const active=dark?'#9FE870':(theme==='#9FE870'?'#163300':theme);
      /* GERÇEK: görseller R2'ye (varlik/), istatistikler admin_uygulama_istatistik; bakım başlığı/dönüşü, açılış duyurusu ve sürüm notları uygulamada (yama 312, app_durum); tema/düzen uygulamada sabit; mağaza API bağlantısı yok */
            const r2=(f,ok)=>{ if(!f) return; if(!/^image\/(png|jpeg|webp|avif|gif)$/.test(f.type)) return api.toast('error','Bu dosya türü yüklenemez','PNG, JPG, WEBP, AVIF ya da GIF seç.'); api.toast('info','Yükleniyor…',f.name); r2Yukle(f,'varlik',f.name).then(y=>ok(y.url,y.key),er=>api.toast('error','Yüklenemedi',hataMetni(er))); };
      const fileH=e=>{ const f=e.target.files&&e.target.files[0]; e.target.value=''; r2(f,(u,k)=>set({appIcon:u,appIconKey:k})); };
      out.mb={d,siteName:db.settings.siteName,theme,themeFg,isCard,hero:items[0]||{},list:isCard?items.slice(1,4):items.slice(0,5),
        ph:dark?{bg:'#0E0F0C',fg:'#FFFFFF',sub:'#A8AAA6',card:'#1C1D1A',bar:'#16170F',line:'#2A2B27'}:{bg:'#FFFFFF',fg:'#0E0F0C',sub:'#6A6C6A',card:'#F6F7F4',bar:'#FFFFFF',line:'#F0F1EE'},
        modes:[['Açık tema',false],['Koyu tema',true]].map(([label,v])=>({label,bg:dark===v?'#163300':'transparent',fg:dark===v?'#fff':'#163300',pick:()=>this.setState({pvDark:v})})),
        pTabs:(tabs.length?tabs:['gundem']).map((id,i)=>({name:tp(id).name,bg:i===0?themeFg:'transparent',fg:i===0?theme:themeFg})),
        tabbar:[['Anasayfa','M3 11l9-7 9 7v9h-6v-6H9v6H3z'],['Keşfet','M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4'],['Kaydedilen','M6 3h12v18l-6-4-6 4z'],['Profil','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0']].map(([label,dd],i)=>({label,d:dd,c:i===0?active:(dark?'#6A6C6A':'#A8AAA6')})),
        icon:{src:d.appIcon||'',has:!!d.appIcon,empty:!d.appIcon,onFile:fileH},
        tabChips:db.topics.map(t=>{ const i=tabs.indexOf(t.id), on=i>=0; return {name:t.name,color:on?t.color:'#EDF0EA',n:on?i+1:'+',bd:on?'#163300':'#E8EAE5',bg:on?'#F6FBF1':'#fff',toggle:()=>set({tabs:on?tabs.filter(x=>x!==t.id):[...tabs,t.id]})}; }),
        showMaint:!!d.appMaint,amDot:d.appMaint?'#DF8700':'#9FE870',amText:d.appMaint?'Uygulama kullanıcılara bakım ekranı gösteriyor.':'Site açık kalır; yalnızca uygulama bakım ekranı gösterir.',amBg:d.appMaint?'#FFF1D1':'#EDF0EA',amTrack:d.appMaint?'#163300':'#C9CCC5',amX:d.appMaint?'20px':'0px',toggleAppMaint:()=>set({appMaint:!d.appMaint}),onAppMaintNote:e=>set({appMaintNote:e.target.value}),
        fuBg:d.forceUpdate?'#FFF1D1':'#EDF0EA',fTrack:d.forceUpdate?'#163300':'#C9CCC5',fX:d.forceUpdate?'20px':'0px',toggleForce:()=>set({forceUpdate:!d.forceUpdate}),
        onMin:e=>set({minVersion:e.target.value}),onSplash:e=>set({splash:String(e.target.value||'').slice(0,90)}),onNotes:e=>set({notes:String(e.target.value||'').slice(0,400)}),
        ms:(()=>{ const rng=this.state.mbRng||7, fmt=n=>n>=1e4?(n/1e3).toFixed(1).replace('.',',')+' B':n.toLocaleString('tr-TR'), DAY=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
          const IS=db.mobilIst||{}, ser=(IS.seri||[]).map(x=>{ const q=String(x.gun).split('-').map(Number), io=Number(x.ios||0), an=Number(x.android||0); return {dt:new Date(q[0],q[1]-1,q[2]),t:io+an,io,an}; }); while(ser.length<30) ser.unshift({dt:new Date(Date.now()-(30-ser.length)*864e5),t:0,io:0,an:0});
          const sl=ser.slice(-rng), mx=Math.max(...sl.map(x=>x.t)), sum=(a,k)=>a.reduce((x,y)=>x+y[k],0), w=ser.slice(-7), pw=ser.slice(-14,-7), today=ser[29], yest=ser[28];
          const ses=sum(w,'t'), pses=sum(pw,'t'), tr=(a,b)=>b?Math.round((a-b)/b*100):0, up=n=>(n>=0?'↑ %':'↓ %')+Math.abs(n), col=n=>n>=0?'#2F5711':'#A11F26';
          const st=d.stores||{}, conn=!!(st.ios||st.android), mv=String(d.minVersion||'').trim(), mvN=mv.split('.').map(Number);
          const SV={}; (IS.surumler||[]).forEach(x=>{ const k=String(x.surum||'?'); SV[k]=(SV[k]||0)+Number(x.cihaz||0); }); const SVT=Object.values(SV).reduce((a,b)=>a+b,0), SVS=Object.entries(SV).sort((a,b)=>String(b[0]).localeCompare(String(a[0]),undefined,{numeric:true})); const V=(SVS.length>5?[...SVS.slice(0,4),[SVS[4][0]+' ve eskisi',SVS.slice(4).reduce((a,x)=>a+x[1],0)]]:SVS).map(([k,n])=>[k,SVT?Math.round(n/SVT*100):0]), below=V.filter(([k])=>{ const p=k.split(' ')[0].split('.').map(Number); return mvN.length>=2&&(p[0]<mvN[0]||(p[0]===mvN[0]&&p[1]<mvN[1])); }), bp=below.reduce((a,x)=>a+x[1],0), dev=SVT, ok=/^\d+\.\d+(\.\d+)?$/.test(mv);
          const sI=null, sA=null, nC=(sI?1:0)+(sA?1:0), tot=(sI?sI.total||0:0)+(sA?sA.total||0:0), num=x=>parseFloat(String(x||'0').replace(',','.'))||0, rate=nC?((sI?num(sI.rating):0)+(sA?num(sA.rating):0))/nC:0, wk=(sI?1240:0)+(sA?1880:0);
          const ioP=Math.round(sum(w,'io')/Math.max(1,sum(w,'t'))*100), TP=IS.toplam||{}, OK=IS.okuma||{}, BL=IS.bildirim||{}, bAc=Number((BL.ios||{}).acik||0)+Number((BL.android||{}).acik||0), bTop=Number((BL.ios||{}).toplam||0)+Number((BL.android||{}).toplam||0);
          const cw=w.map(q=>q.t), cmn=Math.min(...cw), cmx=Math.max(...cw), cy=v=>Math.round((88-(v-cmn)/Math.max(1,cmx-cmn)*72)*10)/10, pts=cw.map((v,i)=>[i*50,cy(v)]);
          const line=pts.reduce((p,[x1,y1],i)=>{ if(!i) return 'M'+x1+' '+y1; const [x0,y0]=pts[i-1]; return p+' C'+(x0+25)+' '+y0+' '+(x1-25)+' '+y1+' '+x1+' '+y1; },''), wT=Math.round(sum(w,'t')/7), pT=Math.round(sum(pw,'t')/7), ct=tr(wT,pT);
          const ch={big:fmt(wT),trend:up(ct)+' · geçen hafta',tBg:ct>=0?'#E2F6D5':'#FBE6E7',tFg:ct>=0?'#163300':'#A11F26',line,area:line+' L300 100 L0 100 Z',dotY:pts[6][1]+'%',days:w.map(q=>({l:DAY[q.dt.getDay()]}))};
          return {ch,iosPct:ioP,todayT:today.t,wTot:sum(w,'t'),
            kpis:[['Bugün aktif',fmt(today.t),up(tr(today.t,yest.t))+' · düne göre',col(tr(today.t,yest.t)),'#E2F6D5'],['Bu hafta giriş',fmt(ses),up(tr(ses,pses))+' · geçen haftaya göre',col(tr(ses,pses)),'#F6F7F4'],['Toplam kurulum',fmt(Number(TP.kurulum||0)),'Uygulamayı açan cihaz · iOS '+fmt(Number(TP.ios||0))+', Android '+fmt(Number(TP.android||0)),'#6A6C6A','#F6F7F4'],['Mağaza puanı',nC?rate.toFixed(1).replace('.',',')+' / 5':'—',nC?(nC===2?'App Store ve Google Play ortalaması':sI?'App Store':'Google Play'):'Mağaza bağlı değil','#6A6C6A','#F6F7F4']].map(([k,v,s2,sc,bg])=>({k,v,s:s2,sc,bg})),
            chartSub:'Son '+rng+' gün · ortalama '+fmt(Math.round(sum(sl,'t')/rng))+' kişi',ranges:[[7,'7 gün'],[30,'30 gün']].map(([k,label])=>({label,pick:()=>this.setState({mbRng:k}),bg:rng===k?'#163300':'transparent',fg:rng===k?'#fff':'#163300'})),gap:rng===7?'12px':'4px',
            bars:sl.map((x,i)=>({h:Math.round(45+(x.t-Math.min(...sl.map(y=>y.t)))/Math.max(1,mx-Math.min(...sl.map(y=>y.t)))*55)+'%',a:x.an,i:x.io,l:rng===7?DAY[x.dt.getDay()]:(i%5===4||i===0?String(x.dt.getDate()):''),tip:x.dt.toLocaleDateString('tr-TR',{day:'numeric',month:'long'})+' · '+x.t.toLocaleString('tr-TR')+' kişi (iOS '+x.io.toLocaleString('tr-TR')+', Android '+x.an.toLocaleString('tr-TR')+')'})),
            iosL:'iOS · %'+Math.round(sum(sl,'io')/Math.max(1,sum(sl,'t'))*100),andL:'Android · %'+Math.round(sum(sl,'an')/Math.max(1,sum(sl,'t'))*100),
            vers:V.map(([k,p],i)=>{ const b=below.some(x=>x[0]===k); return {k:'v'+k,tag:i===0?'· güncel':b?'· minimumun altında':'',tc:b?'#A11F26':'#6A6C6A',v:'%'+p+' · '+fmt(Math.round(dev*p/100))+' cihaz',w:p+'%',c:b?'#CB272F':i===0?'#163300':'#9FE870'}; }),
            note:!ok?'Minimum sürüm yazılınca kaç cihazın etkileneceği burada görünür.':bp?(d.forceUpdate?'Zorunlu güncelleme açık: cihazların %'+bp+'’i (yaklaşık '+fmt(Math.round(dev*bp/100))+') güncelleme ekranını görüyor.':'Zorunlu güncellemeyi açarsan cihazların %'+bp+'’i (yaklaşık '+fmt(Math.round(dev*bp/100))+') güncellemeden uygulamayı açamaz.'):'Minimum sürümün ('+mv+') altında cihaz yok; zorunlu güncelleme kimseyi etkilemez.',noteBg:ok&&bp?'#FFF1D1':'#F6F7F4',noteFg:ok&&bp?'#4A3600':'#454745',
            minis:[['Bildirim izni',bTop?'%'+Math.round(bAc/bTop*100):'—','M5 12.5l4.5 4.5L19 7'],['Giriş yapan (30 gün)',fmt(Number(TP.giris_yapan||0)),'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'],['Uygulamadan okuma',Number(OK.toplam||0)?'%'+Math.round(Number(OK.uygulama||0)/Number(OK.toplam)*100):'—','M4 12a8 8 0 0 1 14-5l2-2v6h-6l2-2a5 5 0 1 0 1 6'],['Mağaza puanı','Mağaza bağlı değil','M12 3l2.700 5.600 6.300.900-4.500 4.400 1 6.100L12 17l-5.500 3 1-6.100L3 9.500l6.300-.900z']].map(([k,v,icon])=>({k,v,icon}))}; })(),
        nt:(()=>{ const D=(db.pushDevices||[]).filter(x=>x.platform==='ios'||x.platform==='android'), on=D.filter(x=>x.status==='Açık').length, H=(db.pushHistory||[]).filter(h=>h.status==='Gönderildi'), last=H[0], avg=H.length?Math.round(H.reduce((a,h)=>a+(h.open||0),0)/H.length):0;
          return {sub:last?'Son bildirim '+last.time+' · %'+last.open+' ulaştı':'',icon:d.appIcon||'',ini:d.appIcon?'':String(db.settings.siteName||'G').slice(0,1),when:last?last.time:'şimdi',body:last?(last.target||'Herkes'):'',go:()=>api.go('notifications'),
            kpis:[[(()=>{ const BL=(db.mobilIst||{}).bildirim||{}, a=Number((BL.ios||{}).acik||0)+Number((BL.android||{}).acik||0), t=Number((BL.ios||{}).toplam||0)+Number((BL.android||{}).toplam||0); return t?'%'+Math.round(a/t*100):'—'; })(),'Bildirim izni açık'],[(()=>{ const BL=(db.mobilIst||{}).bildirim||{}; return (Number((BL.ios||{}).toplam||0)+Number((BL.android||{}).toplam||0)).toLocaleString('tr-TR'); })(),'Kayıtlı cihaz'],[H.length?'%'+avg:'—','Teslim oranı']].map(([v,k])=>({v,k})),
            mini:last?'Son: '+last.title:'Henüz bildirim gönderilmedi',lastMeta:last?'Son bildirim · '+last.time+' · %'+last.open+' teslim':'Henüz bildirim gönderilmedi',lastTitle:last?last.title:'İlk bildirimi gönder'}; })(),
        am:(()=>{ const eta=d.appMaintEta||'', site=db.settings.siteName||'Site'; return {title:(d.appMaintTitle||'').trim()||'Kısa bir ara',titleV:d.appMaintTitle||'',onTitle:e=>set({appMaintTitle:String(e.target.value||'').slice(0,60)}),note:(d.appMaintNote||'').trim()||'Uygulamada bakım çalışması var. Birazdan tekrar deneyebilirsin.',noteN:(d.appMaintNote||'').length+' / 160',hasEta:!!eta,etaTxt:'Tahmini dönüş: '+eta,
          etas:[['','Belirtme'],['15 dk','15 dk'],['1 saat','1 saat'],['Bugün içinde','Bugün'],['Yarın sabah','Yarın sabah']].map(([v,label])=>({label,pick:()=>set({appMaintEta:v}),bg:eta===v?'#163300':'#fff',fg:eta===v?'#fff':'#163300',bd:eta===v?'#163300':'#C9CCC5'})),
          pvLabel:d.appMaint?'Şu an uygulamada görünen ekran':'Önizleme · bakım modu kapalı',pvO:d.appMaint?1:.55}; })(),
        rl:(()=>{ const pv=this.state.mbPv||'upd', mv=String(d.minVersion||'').trim(), okV=/^\d+\.\d+(\.\d+)?$/.test(mv), notes=String(d.notes||'').split('\n').map(x=>x.replace(/^[-•*]\s*/,'').trim()).filter(Boolean), sp=String(d.splash||'').trim(), go=k=>()=>this.setState({mbPv:k});
          return {force:!!d.forceUpdate,forceTxt:d.forceUpdate?'Açık: '+(okV?mv:'minimum sürüm')+' altındaki uygulamalar güncellemeden açılmaz.':'Kapalı: eski sürümler çalışmaya devam eder, yalnızca öneri gösterilir.',
            toggleForce:()=>{ if(!d.forceUpdate&&!okV) return api.toast('error','Önce geçerli bir minimum sürüm yaz','Ör. 3.2.0'); set({forceUpdate:!d.forceUpdate}); this.setState({mbPv:'upd'}); },
            onMin:e=>set({minVersion:e.target.value.replace(/[^0-9.]/g,'').slice(0,12)}),minBd:mv&&!okV?'#CB272F':'#C9CCC5',minErr:!!mv&&!okV,minC:mv&&!okV?'#CB272F':'#6A6C6A',minMsg:mv&&!okV?'Sürüm 3.2.0 biçiminde olmalı.':'Bu sürümden eski uygulamalar güncelleme ekranını görür.',
            onSplash:e=>set({splash:String(e.target.value||'').slice(0,90)}),splashN:(d.splash||'').length+' / 90',onNotes:e=>set({notes:String(e.target.value||'').slice(0,400)}),notesN:notes.length+' madde',
            fUpd:go('upd'),fSplash:go('splash'),fNotes:go('notes'),
            tabs:[['upd','Güncelleme'],['splash','Duyuru'],['notes','Yenilikler']].map(([k,label])=>({label,pick:go(k),bg:pv===k?'#163300':'transparent',fg:pv===k?'#fff':'#163300'})),
            isUpd:pv==='upd',isSplash:pv==='splash',isNotes:pv==='notes',
            updTxt:'Devam etmek için uygulamayı '+(okV?mv:'son')+' sürümüne ya da daha yenisine güncelle.',updFoot:d.forceUpdate?'Kapatılamaz':'Zorunlu güncelleme kapalı · bu ekran gösterilmiyor',
            splash:sp||'Duyuru metni burada görünür.',ver:'Sürüm '+(okV?mv:'3.2.0'),notes:(notes.length?notes:['Sürüm notu yazınca burada madde madde görünür.']).slice(0,5).map(t=>({t})),
            pvNote:pv==='upd'?(d.forceUpdate?'Eski sürümü açan okur bu ekranı görür.':'Zorunlu güncelleme kapalı; açarsan böyle görünür.'):pv==='splash'?(sp?'Açılışta üstte bir kez görünür.':'Duyuru boş; şu an gösterilmiyor.'):(notes.length?'Güncellemeden sonraki ilk açılışta görünür.':'Not yok; pencere gösterilmiyor.')}; })(),
        toggles:[]};
      { const p={reels:true,site:true,stats:true,badges:true,title:'Uygulamamızı indir',name:'',desc:'',art:'',shots:[],...(d.promo||{})}, L={ios:d.appStore||'',android:d.playStore||'',huawei:'',...(p.links||{})}, setP=q=>set({promo:{...p,links:L,...q}});
        const name=p.name||db.settings.siteName, icon=d.appIcon||'', on=p.reels||p.site, sw=(k,label,desc,i,n)=>({label,desc,on:!!p[k],track:p[k]?'#163300':'#C9CCC5',x:p[k]?'20px':'0px',bd:i===n-1?'transparent':'#E8EAE5',toggle:()=>setP({[k]:!p[k]})});
        const img=k=>e=>{ const f=e.target.files&&e.target.files[0]; e.target.value=''; r2(f,(u,key)=>k==='icon'?set({appIcon:u,appIconKey:key}):setP({[k]:u,[k+'Key']:key})); };
        const ST=[['ios','App Store','/assets/logos/appstore.webp','apps.apple.com','apps.apple.com/app/…'],['android','Google Play','/assets/logos/android.png','play.google.com','play.google.com/store/apps/details?id=…'],['huawei','AppGallery','/assets/logos/appgallery.webp','appgallery.huawei.com','appgallery.huawei.com/app/…']];
        const links=ST.map(([k,nm,logo,host,ph])=>{ const v=String(L[k]||'').trim(), ok=!!v&&v.replace(/^https?:\/\//i,'').toLowerCase().startsWith(host), bad=!!v&&!ok; return {k,name:nm,logo,ph,value:L[k]||'',ok,bad,err:nm+' bağlantısı '+host+' ile başlamalı.',bd:bad?'#A8200D':'#C9CCC5',st:ok?'Bağlı':bad?'Hatalı adres':'Eklenmedi',stBg:ok?'#E2F6D5':bad?'#FBE6E7':'#EDF0EA',stFg:ok?'#163300':bad?'#A8200D':'#454745',dot:ok?'✓':bad?'!':'',dotBg:ok?'#9FE870':bad?'#FBE6E7':'transparent',dotFg:ok?'#163300':'#A8200D',onChange:e=>setP({links:{...L,[k]:e.target.value}})}; });
        const shots=(p.shots||[]).slice(0,4), TG=[['reels','Reels tanıtım kartı','Reels akışında araya girer'],['site','Site tanıtım bloğu','Ana sayfada ve haber altında']]; /* yama 316 (6f): istatistik şeridi satır girilince, rozetler bağlantı girilince görünür — sabit anahtarlar kalktı */
        out.mb.pr={st:on?'Yayında':'Kapalı',stBg:on?'#E2F6D5':'#EDF0EA',stFg:on?'#163300':'#454745',pvO:on?'1':'.5',where:on?'Şu an '+[p.site&&'sitede',p.reels&&'Reels akışında'].filter(Boolean).join(' ve ')+' görünüyor':'Şu an iki yerde de kapalı',tabs:[['site','Site bloğu'],['reels','Reels kartı']].map(([k,label])=>({label,bg:(s.prTab||'site')===k?'#163300':'transparent',fg:(s.prTab||'site')===k?'#fff':'#163300',pick:()=>this.setState({prTab:k})})),isSite:(s.prTab||'site')==='site',isReels:s.prTab==='reels',siteO:p.site?'1':'.45',reelsO:p.reels?'1':'.45',descD:p.desc?'rgba(255,255,255,.8)':'rgba(255,255,255,.5)',shot:shots[0]||'',hasShot:!!shots[0],noShot:!shots[0],art:p.art||'',hasArt:!!p.art,
          title:p.title||'Uygulamamızı indir',name,ini:(name[0]||'G').toUpperCase(),icon,hasIcon:!!icon,noIcon:!icon,icBg:theme,icFg:themeFg,desc:p.desc||'Kısa açıklama yok',descC:p.desc?'#454745':'#868685',
          statsOn:!!p.stats,stats:(p.statRows||[]).slice(0,4).map((r,i)=>({k:r.ust||'',v:r.orta||'',d:r.alt||'',bd:i?'#F0F1EE':'transparent'})),
          badgesOn:!!p.badges,badges:links.filter(l=>l.ok).map(l=>({name:l.name,logo:l.logo})),noBadges:!links.some(l=>l.ok),hasShots:shots.length>0,shots:shots.slice(0,3).map(src=>({src})),
          toggles:TG.map(([k,label,desc],i)=>sw(k,label,desc,i,TG.length)),
          fields:[['title','Blok başlığı','Uygulamamızı indir',40,'auto'],['name','Uygulama adı',db.settings.siteName,30,'auto'],['desc','Kısa açıklama','Örn. Son dakika haberleri cebinde',80,'1 / -1']].map(([k,label,ph,max,col])=>({label,ph,max,col,value:p[k]||'',count:(p[k]||'').length+'/'+max,onChange:e=>setP({[k]:e.target.value.slice(0,max)})})),
          ups:[['icon','Uygulama simgesi','Kare · en az 512×512',icon],['art','Tanıtım bloğu görseli','9:16 · şeffaf PNG',p.art]].map(([k,label,hint,src])=>({label,hint,src:src||'',has:!!src,none:!src,onFile:img(k)})),
          shotList:shots.map((src,i)=>({src,rm:()=>setP({shots:shots.filter((_,j)=>j!==i),shotKeys:(p.shotKeys||[]).filter((_,j)=>j!==i)})})),canShot:shots.length<4,shotInfo:'Ekran görüntüleri ('+shots.length+'/4)',
          onShots:e=>{ const fs=[...(e.target.files||[])].slice(0,4-shots.length); e.target.value=''; if(!fs.length) return; api.toast('info','Yükleniyor…',fs.length+' görsel');
            Promise.all(fs.map(f=>r2Yukle(f,'varlik',f.name))).then(ys=>setP({shots:[...shots,...ys.map(y=>y.url)].slice(0,4),shotKeys:[...(p.shotKeys||[]),...ys.map(y=>y.key)].slice(0,4)}),er=>api.toast('error','Yüklenemedi',hataMetni(er))); },
          links}; }
      { const m=out.mb.ms, st=d.stores||{}, f=n=>n>=1e4?(n/1e3).toFixed(1).replace('.',',')+' B':n.toLocaleString('tr-TR'), io=Math.round(m.todayT*m.iosPct/100);
        out.mb.ch=m.ch;
        const vy=m.wTot>0; out.mb.pd={sub:vy?'Son 7 günde uygulamayı açanlar':'Son 7 günde uygulama verisi yok',ios:vy?m.iosPct:0,and:vy?100-m.iosPct:0,rows:[['iOS','App Store · v'+(d.iosVersion||'—'),'/assets/logos/appstore.webp',m.iosPct,io,'ios'],['Android','Google Play · v'+(d.androidVersion||'—'),'/assets/logos/android.png',100-m.iosPct,m.todayT-io,'android']].map(([name,store,logo,p,n,id])=>({name,store,logo,pct:vy?'%'+p:'—',n:f(n)+' kişi bugün aktif',dot:id==='ios'?'#163300':'#9FE870'}))}; }
    } else out.mb={d:{},pr:{}};

    if(view==='presentation'){
      /* GERÇEK: sunum modu sunucuda — panelin istatistik ekranları günlük tabana göre ölçeklenir; site ve uygulama etkilenmez */
      const ST=db.settings||{}, TG={'50.000':50000,'100.000':100000,'250.000':250000,'300.000':300000,'500.000':500000,'1.000.000':1000000};
      const D={on:!!ST.sunumOn,target:Number(ST.sunumTaban||300000),trend:Number(ST.sunumOynaklik)>=0.25?'Dalgalı':Number(ST.sunumBuyume)>=0.2?'Yükselen':'Sabit',scope:['dash','stats']};
      const TR={Yükselen:{sunumBuyume:0.45,sunumOynaklik:0.15},Sabit:{sunumBuyume:0,sunumOynaklik:0.08},Dalgalı:{sunumBuyume:0.1,sunumOynaklik:0.35}};
      const upd=(p,msg)=>{ const x={}; if('on' in p) x.sunumOn=p.on; if('target' in p) x.sunumTaban=p.target; if('trend' in p) Object.assign(x,TR[p.trend]||{}); return api.setDb('settings',st=>({...st,...x})).then(()=>api.toast('info',msg||'Sunum modu kaydedildi','İstatistik önbelleği bir dakika içinde yenilenir.'),()=>{}); };
      const tKey=Object.keys(TG).find(k=>TG[k]===D.target), tOpts=tKey?Object.keys(TG):[Number(D.target).toLocaleString('tr-TR'),...Object.keys(TG)];
      out.dm={sub:D.on?'Açık · istatistik ekranları günlük '+Number(D.target).toLocaleString('tr-TR')+' okuyucu tabanına göre ölçekleniyor':'Kapalı · panel gerçek verileri gösteriyor',bg:D.on?'#E6F0FF':'#F6F7F4',track:D.on?'#163300':'#C9CCC5',x:D.on?'20px':'0px',toggle:()=>upd({on:!D.on},D.on?'Sunum modu kapatıldı':'Sunum modu açık'),
        target:tKey||Number(D.target).toLocaleString('tr-TR'),targetOpts:tOpts,onTarget:e=>{ const v=TG[e.target.value]; if(v) upd({target:v}); },
        trend:D.trend,trendOpts:['Yükselen','Sabit','Dalgalı'],onTrend:e=>upd({trend:e.target.value}),
        live:'Günlük tabana göre',liveOpts:['Günlük tabana göre'],onLive:()=>api.toast('info','Canlı okuyucu günlük tabandan türetilir','Ayrı bir aralık seçilmez.'),
        scopes:[['dash','Gösterge paneli'],['stats','İstatistikler'],['news','Haber istatistikleri']].map(([k,label])=>{ const on=D.scope.includes(k); return {label:(on?'✓ ':'')+label,bd:on?'#163300':'#E8EAE5',bg:on?'#E2F6D5':'#fff',pick:()=>api.toast('info','Kapsam sabit','Gösterge paneli ve istatistikler ölçeklenir; tek haber sayfaları gerçek sayıyı gösterir.')}; })};
      const d=this.tvOku(), dark=d.theme==='Koyu', NW=db.tvNews||[];
      const pool=NW.filter(n=>(d.topics||[]).includes(n.topic)); const list=pool.length?pool:NW;
      const n=list[s.slide%Math.max(1,list.length)]||{title:'Yayında haber yok',topic:''}, t=db.topics.find(x=>x.id===n.topic)||{name:'Gündem',color:'#9FE870'};
      const kayit=p=>{ this.tvYaz(p); api.toast('success','Ekran ayarı kaydedildi','Bu cihazda saklanır'); };
      out.pr={...d,site:db.settings.siteName,screenBg:dark?'#0E0F0C':'#F6F7F4',fg:dark?'#fff':'#0E0F0C',time:s.now.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}),
        slide:{title:n.title,topic:t.name,color:t.color},prog:Math.round(s.tick/d.interval*100)+'%',tickerText:list.map(x=>x.title).join('  •  '),
        full:s.full,fullscreen:()=>this.setState({full:true}),exitFull:()=>this.setState({full:false}),
        copyLink:()=>{ const u=window.location.origin+'/sunum-modu'; try{ navigator.clipboard.writeText(u); }catch(e){} api.toast('success','Ekran bağlantısı kopyalandı',u+' · ekranda panele giriş açık olmalı'); },
        onInterval:e=>kayit({interval:+e.target.value}),
        topics:db.topics.map(x=>{ const on=(d.topics||[]).includes(x.id); return {name:x.name,bg:on?'#163300':'#EDF0EA',fg:on?'#fff':'#163300',pick:()=>kayit({topics:on?d.topics.filter(y=>y!==x.id):[...(d.topics||[]),x.id]})}; }),
        themes:['Koyu','Açık'].map(x=>({label:x,pick:()=>kayit({theme:x}),bg:d.theme===x?'#163300':'transparent',fg:d.theme===x?'#fff':'#163300'})),
        toggles:[['ticker','Son dakika bandı'],['clock','Saat']].map(([k,label])=>this.tg(d[k],()=>kayit({[k]:!d[k]}),label,'',false))};
    } else out.pr={slide:{}};

    /* GERÇEK: sistemin arka plan görevleri (haber botu, yapay zekâ, bülten, bildirim, depo temizliği) */
    out.bots=(db.bots||[]).map(b=>{ const r=s.running[b.id]; return {...b,iconBg:b.on?'#9FE870':'#EDF0EA',track:b.on?'#163300':'#C9CCC5',x:b.on?'20px':'0px',degisir:!b.sabit,
      toggle:()=>{ if(b.sabit) return; api.setDb('bots',a=>a.map(x=>x.id===b.id?{...x,on:!x.on}:x)).then(()=>api.toast('success',b.name+(b.on?' durduruldu':' çalışıyor')),()=>{}); },
      runLabel:r?'Yenileniyor…':'Durumu yenile',runIcon:r?I.refresh:I.play,spin:r?'spin .8s linear infinite':'none',
      run:()=>{ if(r) return; this.setState(x=>({running:{...x.running,[b.id]:true}})); Promise.resolve(api.yenile()).finally(()=>{ this.setState(x=>({running:{...x.running,[b.id]:false}})); api.toast('info',b.name,'Görev kendi aralığında çalışır; durum yenilendi.'); }); },
      del:()=>api.toast('info','Sistem görevi silinmez',b.name+' gerekli değilse kapatabilirsin.')}; });

    const LF={Tümü:null,Yayın:['green'],Silme:['red'],Ayar:['amber'],Sistem:['blue'],Diğer:['gray']};
    const lq=s.lq.trim().toLocaleLowerCase('tr');
    /* GERÇEK: arama ("ip:1.2.3.4" de olur) ve grup sunucuda */
    out.lq=s.lq; out.onLq=e=>{ const v=e.target.value; this.setState({lq:v}); clearTimeout(this.__kAra); this.__kAra=setTimeout(()=>this.kayitGetir(v,this.state.lf,false),350); };
    out.lf=Object.keys(LF).map(f=>({label:f,pick:()=>{ this.setState({lf:f}); this.kayitGetir(s.lq,f,false); },bg:s.lf===f?'#163300':'#EDF0EA',fg:s.lf===f?'#fff':'#163300'}));
    const dot={green:'#9FE870',red:'#CB272F',amber:'#DF8700',blue:'#A0E1E1',gray:'#C9CCC5'};
    out.logs=(db.logs||[]).map(l=>({...l,target:l.target||'—',initials:l.who==='Sistem'?'⚙':this.initials(l.who),av:l.who==='Sistem'?'#DDF3F3':'#EDF0EA',dot:dot[l.tone]}));

    if(view==='profile'){
      /* GERÇEK: kişinin kendi hesabı — şifre e-posta koduyla (/api/profil/sifre), e-posta doğrulamalı değişim, doğrulama uygulaması Supabase MFA (+ yedek kodlar) */
      const d={emailVerified:false,username:'',phone:'',avatar:'',...this.cur('profile')}; const fl=s.pfl, theme=(()=>{ try{ return localStorage.getItem('g24_theme')||'light'; }catch(e){ return 'light'; } })();
      const sb=api.sb(), upd=(p,msg)=>api.setDb('profile',x=>({...x,...p})).then(()=>msg&&api.toast('success',msg),()=>{});
      const ask=(title,key,label,value)=>()=>api.modal({title,icon:api.icons.edit,tone:'neutral',confirm:'Kaydet',fields:[{key,label,type:'text',value,required:true}],onConfirm:v=>{ upd({[key]:String(v[key]).trim()},label+' güncellendi'); }});
      const mask=e=>{ const [u,dm]=String(e||'').split('@'); return (u||'').slice(0,2)+'•••@'+(dm||''); };
      const F={pw:[['Kod gönderelim',mask(d.email)+' adresine 6 haneli bir kod göndereceğiz; şifren kodla değişir.','','','intro'],['E-postana gelen kod',mask(d.email)+' adresine 6 haneli kod gönderdik.','','','code'],['Yeni şifre','En az 10 karakter; uzun ve tahmin edilmesi zor olsun.','password','Yeni şifre','pw'],['Şifren değişti','Bütün oturumların kapatıldı; yeni şifrenle yeniden giriş yap.','','','done']],
        email:[['Yeni e-posta','Doğrulama kodu bu adrese gönderilecek.','email','Yeni e-posta adresi','input'],['Kodu gir','Yeni adresine 6 haneli kod gönderdik.','','','code'],['E-posta değişti','Bundan sonra bu adresle giriş yapacaksın.','','','done']],
        auth:[['Doğrulama uygulaması','Girişte telefonundaki uygulamadan 6 haneli kod istenir. Önce bir uygulama yükle.','','','intro'],['QR kodu tara','Uygulamada “Hesap ekle”ye bas ve bu kodu tara. Tarayamıyorsan anahtarı elle gir.','','','qr'],['Kodu gir','Uygulamanın gösterdiği 6 haneli kodu yaz.','','','code'],['Yedek kodlar','Telefonuna ulaşamazsan bu kodlarla girebilirsin. Her kod bir kez kullanılır; güvenli bir yere kaydet.','','','backup'],['Kurulum tamam','Bundan sonra girişte uygulamadaki kod istenecek.','','','done']]};
      const setFl=p=>this.setState(x=>({pfl:x.pfl?{...x.pfl,...p}:x.pfl})), ileri=p=>this.setState(x=>({pfl:x.pfl?{...x.pfl,...(p||{}),step:x.pfl.step+1,v:'',err:false,busy:false}:x.pfl}));
      const hata=(t,dd)=>{ setFl({busy:false,err:true}); api.toast('error',t,dd||''); };
      const sifreIstek=async g=>{ const r=await fetch('/api/profil/sifre',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(g)}); const j=await r.json().catch(()=>({})); return r.ok&&j.ok?null:(j.error||'İşlem yapılamadı'); };
      const yarimBirak=async()=>{ try{ const {data}=await sb.auth.mfa.listFactors(); for(const f of ((data&&data.all)||[])) if(f.factor_type==='totp'&&f.status!=='verified') await sb.auth.mfa.unenroll({factorId:f.id}); }catch(e){} };
      const kapat=()=>{ const f=this.state.pfl; this.setState({pfl:null}); if(f&&f.kind==='auth'&&f.step<3) yarimBirak(); if(f&&f.kind==='pw'&&f.step===3) window.location.href='/giris'; if(f&&f.kind==='email'&&f.step===2) api.yenile(); if(f&&f.kind==='auth'&&f.step>=3) api.yenile(); };
      let flv={};
      if(fl){ const steps=F[fl.kind], st=steps[fl.step], kind=st[4], val=fl.v||''; const gc=kind==='pw'?sifreGucu(val,[d.email]):{puan:0}, sc=kind==='pw'?Math.max(0,Math.min(4,Math.round(gc.puan))):0;
        const M=fl.qrUri&&window.QRMATRIS?window.QRMATRIS(fl.qrUri):{n:21,cells:[]};
        flv={isIntro:kind==='intro',isQr:kind==='qr',isBackup:kind==='backup',apps:fl.kind==='auth'?['Google Authenticator','Microsoft Authenticator','Authy']:[],qr:M.cells,qrN:M.n,secret:String(fl.secret||'').replace(/(.{4})/g,'$1 ').trim(),
          copySecret:()=>{ try{ navigator.clipboard.writeText(String(fl.secret||'')); }catch(e){} api.toast('success','Anahtar kopyalandı'); },codes:fl.codes||[],copyCodes:()=>{ try{ navigator.clipboard.writeText((fl.codes||[]).join('\n')); }catch(e){} api.toast('success','Yedek kodlar kopyalandı'); },
          anim:(fl.step%2?'stA':'stB')+' .35s cubic-bezier(.2,.8,.2,1) both',icon:kind==='done'?'M5 12.5l4.5 4.5L19 7':kind==='code'?'M4 6h16v12H4zM4 7l8 6 8-6':fl.kind==='pw'?'M6 11V8a6 6 0 1 1 12 0v3M5 11h14v10H5z':'M3 6h18v12H3zM3 7l9 6 9-6',title:st[0],sub:st[1],type:st[2]||'text',ph:st[3],isInput:kind==='input'||kind==='pw',isCode:kind==='code',isPw:kind==='pw',isDone:kind==='done',value:val,bd:fl.err?'#CB272F':'#C9CCC5',meter:[0,1,2,3].map(i=>i<sc?(sc<2?'#CB272F':sc<3?'#DF8700':'#163300'):'#E2E7DD'),
          bar:steps.map((_,i)=>({c:i<=fl.step?'#163300':'#E2E7DD'})),nextLabel:fl.busy?'Bekle…':kind==='done'?'Tamam':kind==='code'?'Doğrula':kind==='intro'?(fl.kind==='pw'?'Kod gönder':'Başla'):kind==='backup'?'Kaydettim':'Devam',
          onChange:e=>this.setState(x=>({pfl:{...x.pfl,v:kind==='code'?e.target.value.replace(/\D/g,'').slice(0,6):e.target.value,err:false}})),
          resend:()=>{ if(fl.kind==='pw') sifreIstek({adim:'kod'}).then(h=>h?api.toast('error',h):api.toast('success','Kod tekrar gönderildi')); else if(fl.kind==='email'&&fl.newEmail) api.rpc('eposta_degisimi_iste',{p_yeni:fl.newEmail,p_locale:'tr'}).then(()=>api.toast('success','Kod tekrar gönderildi'),e=>api.toast('error','Gönderilemedi',hataMetni(e))); },
          close:kapat,
          next:async()=>{ const v=String(fl.v||'').trim(); if(fl.busy) return; if(kind==='done'){ kapat(); return; }
            if(kind==='code'&&v.length!==6){ setFl({err:true}); return; }
            setFl({busy:true});
            try{
              if(fl.kind==='pw'){
                if(kind==='intro'){ const h=await sifreIstek({adim:'kod'}); if(h) return hata(h); return ileri(); }
                if(kind==='code') return ileri({kod:v});
                if(kind==='pw'){ if(v.length<10) return hata('Şifre en az 10 karakter olmalı'); if(gc.puan<EN_AZ_PUAN) return hata('Şifre çok zayıf','Daha uzun ve çeşitli bir şifre seç.');
                  const h=await sifreIstek({adim:'onay',kod:fl.kod,sifre:fl.v}); if(h){ setFl({busy:false}); api.toast('error',h); if(/kod/i.test(h)) this.setState(x=>({pfl:{...x.pfl,step:1,v:'',err:true}})); return; } return ileri(); } }
              if(fl.kind==='email'){
                if(kind==='input'){ if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return hata('Geçerli bir e-posta yaz'); await api.rpc('eposta_degisimi_iste',{p_yeni:v.toLowerCase(),p_locale:'tr'}); return ileri({newEmail:v.toLowerCase()}); }
                if(kind==='code'){ await api.rpc('verify_email_change',{p_code:v}); return ileri(); } }
              if(fl.kind==='auth'){
                if(kind==='intro'){ await yarimBirak(); const {data,error}=await sb.auth.mfa.enroll({factorType:'totp',friendlyName:'Panel '+Date.now()}); if(error) throw error; return ileri({factorId:data.id,qrUri:data.totp.uri,secret:data.totp.secret}); }
                if(kind==='qr') return ileri();
                if(kind==='code'){ const {error}=await sb.auth.mfa.challengeAndVerify({factorId:fl.factorId,code:v}); if(error) return hata('Kod doğrulanamadı','Uygulamadaki güncel kodu yaz.'); await sb.auth.refreshSession().catch(()=>{});
                  const yk=await api.rpc('mfa_yedek_uret').catch(()=>null); const codes=Array.isArray(yk)?yk:((yk&&(yk.kodlar||yk.codes))||[]); return ileri({codes}); }
                if(kind==='backup') return ileri(); }
              setFl({busy:false});
            }catch(e){ hata('Olmadı',hataMetni(e)); } }};
      }
      out.pf={d,flowOpen:!!fl,fl:flv,avatar:d.avatar||'',ini:d.avatar?'':(d.name||'?').split(' ').map(w=>w[0]).join('').slice(0,2),
        editAvatar:()=>api.image({title:'Profil fotoğrafı',sub:d.name,src:d.avatar,shape:'circle',onek:'avatar',initials:(d.name||'?').split(' ').map(w=>w[0]).join('').slice(0,2),color:'#FFC091',onChange:(src,key)=>upd({avatar:src,avatarKey:key}),onRemove:()=>upd({avatar:'',avatarKey:''},'Profil fotoğrafı kaldırıldı')}),
        rows:[['Ad soyad',d.name,ask('Ad soyad','name','Ad soyad',d.name)],['Kullanıcı adı',d.username?'@'+d.username:'Belirlenmemiş',ask('Kullanıcı adı','username','Kullanıcı adı',d.username)],['E-posta',d.email+(d.emailVerified?' · Doğrulandı':''),()=>this.setState({pfl:{kind:'email',step:0,v:''}})],['Unvan',d.title||'—',ask('Unvan','title','Unvan',d.title)]].map(([k,v,fn])=>({k,v,fn})),
        pwStart:()=>this.setState({pfl:{kind:'pw',step:0,v:''}}),
        ...(()=>{ /* GERÇEK: geçiş anahtarı ekle/kaldır (WebAuthn, Supabase Auth); liste ilk açılışta çekilir */
          if(s.pkDurum===undefined&&!this.__pkY) setTimeout(()=>this.pkYukle(),0);
          const l=s.pkListe||[], kapali=s.pkDurum==='kapali', tarih=t=>{ try{ return new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'}); }catch(e){ return ''; } };
          const cihaz=()=>{ const u=navigator.userAgent||''; const os=/iPhone|iPad/.test(u)?'iPhone/iPad':/Android/.test(u)?'Android':/Mac/.test(u)?'Mac':/Windows/.test(u)?'Windows':/Linux/.test(u)?'Linux':'Cihaz';
            const t=/Edg\//.test(u)?'Edge':/Chrome\//.test(u)?'Chrome':/Firefox\//.test(u)?'Firefox':/Safari\//.test(u)?'Safari':'Tarayıcı'; return os+' · '+t; };
          const sil=async id=>{ try{ const {error}=await sb.auth.passkey.delete({passkeyId:id}); if(error) throw error; api.toast('success','Geçiş anahtarı kaldırıldı'); this.pkYukle(); }catch(e){ api.toast('error','Kaldırılamadı',String(e&&e.message||e)); } };
          const son=l.length?l.slice().sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))[0]:null;
          return {pkVar:true,
            pkSub:s.pkDurum===undefined?'Denetleniyor…':kapali?'Bu sunucuda açık değil':s.pkDurum==='hata'?'Durum alınamadı':!l.length?'Eklenmedi · parmak izi, yüz ya da cihaz kilidiyle şifresiz giriş':l.length+' anahtar · son eklenen '+(son.friendly_name||'cihaz')+' ('+tarih(son.created_at)+')',
            pkBtn:'Ekle', pkBg:kapali?'#EDF0EA':'#163300', pkFg:kapali?'#6A6C6A':'#fff', pkCur:kapali?'default':'pointer', pkO:kapali?.7:1,
            pkStart:async()=>{ if(kapali) return api.toast('info','Geçiş anahtarı bu sunucuda açık değil','Yönetici Supabase Auth’ta geçiş anahtarlarını açınca buradan eklenir.');
              if(this.state.pkEkliyor) return; this.setState({pkEkliyor:true});
              try{ const {data,error}=await sb.auth.registerPasskey(); if(error) throw error;
                if(data&&data.id) await sb.auth.passkey.update({passkeyId:data.id,friendlyName:cihaz()}).catch(()=>null);
                try{ const k='kb_panel_hesap', h=JSON.parse(localStorage.getItem(k)||'null'); if(h&&h.email) localStorage.setItem(k,JSON.stringify({...h,pk:true})); }catch(e){}
                api.toast('success','Geçiş anahtarı eklendi','Bu cihazla şifresiz girebilirsin.'); this.pkYukle(); }
              catch(e){ const m=String(e&&(e.name||'')+' '+(e&&e.message||''));
                api.toast(/NotAllowed|abort|cancel/i.test(m)?'info':'error',/NotAllowed|abort|cancel/i.test(m)?'İşlem iptal edildi':'Geçiş anahtarı eklenemedi',/NotAllowed|abort|cancel/i.test(m)?'':m.trim()); }
              finally{ this.setState({pkEkliyor:false}); } },
            pkKaldirVar:l.length>0,
            pkKaldir:()=>{ if(l.length===1) return api.confirm('Geçiş anahtarı kaldırılsın mı?',(l[0].friendly_name||'Bu anahtar')+' ile artık giriş yapılamaz.','Kaldır',()=>sil(l[0].id),'danger');
              /* kabuğun seçme alanı düz metin seçenek alır: sıra numarasıyla benzersiz etiket → kimlik */
              const et=l.map((x,i)=>(i+1)+') '+(x.friendly_name||'Cihaz')+' · '+tarih(x.created_at)+(x.last_used_at?' · son kullanım '+tarih(x.last_used_at):''));
              api.modal({title:'Geçiş anahtarını kaldır',body:'Kaldırılan anahtarla artık giriş yapılamaz.',icon:api.icons.trash,tone:'danger',confirm:'Kaldır',
                fields:[{key:'k',label:'Anahtar',type:'select',value:et[0],options:et}],
                onConfirm:v=>{ const i=et.indexOf(v.k); if(i>=0) sil(l[i].id); }}); }}; })(),
        authSub:d.totp?'Açık · Google Authenticator':'Kurulmadı · girişte ek güvenlik',authBtn:d.totp?'Kaldır':'Kur',authBg:d.totp?'#FBE6E7':'#163300',authFg:d.totp?'#A11F26':'#fff',authStart:()=>{ if(d.totp){ api.confirm('Doğrulama uygulaması kaldırılsın mı?','Girişte artık kod istenmez; yedek kodların da geçersiz olur.','Kaldır',async()=>{ try{ const {error}=await sb.auth.mfa.unenroll({factorId:d.factorId}); if(error) throw error; await sb.auth.refreshSession().catch(()=>{}); api.toast('success','Doğrulama uygulaması kaldırıldı'); api.yenile(); }catch(e){ api.toast('error','Kaldırılamadı',hataMetni(e)); } }); } else this.setState({pfl:{kind:'auth',step:0,v:''}}); },
        tfTrack:d.twofa?'#163300':'#C9CCC5',tfX:d.twofa?'18px':'0px',toggle2fa:()=>{ if(d.totp) out.pf.authStart(); else this.setState({pfl:{kind:'auth',step:0,v:''}}); },
        themes:[['light','Açık'],['dark','Koyu']].map(([k,label])=>({label,bg:theme===k?'#163300':'transparent',fg:theme===k?'#fff':'#163300',pick:()=>{ api.setTheme&&api.setTheme(k); this.forceUpdate(); }})),
        pwSon:db.profilSifreSon?'Son değişiklik '+onceMetni(db.profilSifreSon):'Şifre e-posta koduyla değişir',
        sessions:(db.profilOturum||[]).map(x=>({...x,canEnd:true,end:()=>api.confirm('Diğer bütün oturumlar kapatılsın mı?','Tek tek oturum kapatılamıyor; bu cihaz dışındaki bütün girişler sonlanır.','Kapat',async()=>{ const {error}=await sb.auth.signOut({scope:'others'}); if(error) api.toast('error','Kapatılamadı',hataMetni(error)); else api.toast('success','Diğer oturumlar kapatıldı'); },'neutral')}))};
    } else out.pf={d:{}};
    if(!out.catp) out.catp={open:false};
    if(!out.dm) out.dm={};
    return out;
  }
  render() { return <AdminSystemSablon v={kapsam(this)} />; }
}
