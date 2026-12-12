// @ts-nocheck
/* eslint-disable */
/* Kaynak: AgencyWizard.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import AgencyWizardSablon from "../sablon/AgencyWizard";

export default class AgencyWizard extends DCLogic {
  dots(labels,cur,fin,txt){ const n=labels.length, c=Math.max(1,Math.min(cur||1,n)), i0=c-1, m=Math.min(n,4); this.flowTop(); const st=n>m?Math.min(Math.max(i0-1,0),n-m):0, pos=fin?m-1:i0-st, pc=fin||m<2?100:pos===0?5:Math.round(pos/(m-1)*100); return {total:n,now:fin?n:c,key:(fin?'f':'s'+c)+(txt?':'+txt:''),text:txt||(fin?'Tamamlandı':'Adım '+c+' / '+n+': '+labels[c-1]),w:Math.max(1,m-1)*132+'px',pw:pc+'%',rl:pc>=100?'100%':'calc('+pc+'% + 6px)',sw:(m>1?(n-1)/(m-1)*100:100)+'%',tx:'translateX(-'+(n>1?st/(n-1)*100:0)+'%)',dots:labels.map((l,i)=>{ const on=!fin&&i===i0, inw=i>=st&&i<st+m; return {label:l,i,on:on?'1':'0',op:inw?1:0,pe:inw?'auto':'none',lc:on?'#0E0F0C':'#454745',lw:on?700:400,ac:on?'step':undefined,aria:'Adım '+(i+1)+': '+l}; })}; }
  flowTop(){ if(typeof window==='undefined'||typeof MutationObserver==='undefined'||window.__flowTop) return; window.__flowTop=1; try{ new MutationObserver(ms=>ms.forEach(m=>{ const el=m.target; if(el&&el.scrollTop) el.scrollTop=0; })).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-step']}); }catch(e){} }
  state = { step:1, d:null, err:{}, auto:true, created:null };
  SW=['#9FE870','#FFC091','#A0E1E1','#FFD7EF','#FFEB69','#E2F6D5'];
  BIO=280;
  suggest(n){ const w=(n||'').trim().split(/\s+/).filter(Boolean); if(!w.length) return ''; if(w.length===1) return w[0].slice(0,16); return w.map(x=>x[0]).join('').toLocaleUpperCase('tr').slice(0,6); }
  initial(){ const p=this.props.preset||{}, name=p.name||'';
    return {name,short:p.short||this.suggest(name),site:p.site||'',bio:p.bio||'',logo:p.logo||'',logoDark:p.logoDark||'',logoKey:p.logoKey||'',logoDarkKey:p.logoDarkKey||'',color:p.color||this.SW[(((this.props.db||{}).agencies)||[]).length%this.SW.length]}; }
  cur(){ return this.state.d||this.initial(); }
  setD(p,extra){ this.setState(s=>({d:{...(s.d||this.initial()),...p},err:{},...(extra||{})})); }
  clean(v){ return String(v||'').trim().replace(/\s+/g,' '); }
  // İmza = kısa ad. Hatalar kısa ad alanında gösterilir.
  check(d){ const api=this.props.api, payload={name:d.name,short:d.short,byline:this.clean(d.short),site:d.site,bio:d.bio};
    let e={};
    if(api&&api.agencyCheck) e={...(api.agencyCheck(payload)||{})};
    else { if(!d.name.trim()) e.name='Ajans adı zorunlu.'; if(!d.short.trim()) e.short='Kısa ad zorunlu.'; }
    if(!e.bio&&String(d.bio||'').length>this.BIO) e.bio='Biyografi en fazla '+this.BIO+' karakter olabilir.';
    if(e.byline&&!e.short) e.short=e.byline.replace('İmza','Kısa ad');
    delete e.byline; return e; }
  fail(e){ const api=this.props.api; this.setState({err:e,step:1}); if(api&&api.toast) api.toast('error','Eksik ya da hatalı bilgi','İşaretli alanları düzelt.'); }
  go(n){ this.setState({step:n,err:{}}); }
  next=()=>{ const s=this.state, d=this.cur(), api=this.props.api;
    if(s.step===1){ const e=this.check(d); if(Object.keys(e).length) return this.fail(e); return this.go(2); }
    if(s.step===2) return this.go(3);
    if(s.step===3){ const e=this.check(d); if(Object.keys(e).length) return this.fail(e);
      /* GERÇEK: hesap sunucuda açılır; dönen kayıt (gerçek kimlik) ile devam */
      if(!api||!api.agencyCreate||this.state.busy) return; this.setState({busy:true});
      Promise.resolve(api.agencyCreate({name:d.name,short:d.short,byline:this.clean(d.short),site:d.site,bio:String(d.bio||'').trim(),logo:d.logo,logoDark:d.logoDark,logoKey:d.logoKey,logoDarkKey:d.logoDarkKey,color:d.color})).then(rec=>{ this.setState({busy:false});
        if(!rec) return;
        if(this.props.embedded){ if(this.props.onDone) this.props.onDone(rec); return; }
        this.setState({step:4,created:rec}); },()=>this.setState({busy:false})); return; }
    if(s.step===4&&this.props.onDone) this.props.onDone(s.created); };
  back=()=>{ const s=this.state; if(s.step>1&&s.step<4) this.go(s.step-1); };
  renderVals(){
    const s=this.state, d=this.cur(), e=s.err||{}, api=this.props.api;
    const labels=['Bilgiler','Logo','Kontrol'], fin=s.step===4, c=Math.min(s.step,3);
    const stp=this.dots(labels,c,fin);
    const nm=d.name.trim(), sh=d.short.trim(), site=d.site.trim(), bio=String(d.bio||'').trim(), bl=String(d.bio||'').length;
    const ini=((sh&&sh.length<=3)?sh:(nm.split(/\s+/).filter(Boolean).map(w=>w[0]).slice(0,2).join('')||'?')).toLocaleUpperCase('tr');
    const heads={1:{t:'Ajansı tanıyalım',s:'Haberler bu hesabın kısa adıyla imzalanır. Web sitesi ve biyografi isteğe bağlı.'},
      2:{t:'Logosunu ekle',s:'Açık ve koyu zemin için ayrı logo yükleyebilirsin. Logo yoksa baş harfler ve seçtiğin renk kullanılır.'},
      3:{t:'Her şey yolunda mı?',s:'Bilgileri kontrol et. Bir satıra dokunup o adıma dönebilirsin.'},
      4:{t:(nm||'Ajans')+' hazır',s:'Artık kaynak bağlarken ve haber yazarken bu hesabı seçebilirsin.'}};
    const h=heads[s.step]||heads[1];
    const img=dark=>()=>{ if(!api||!api.image) return; api.image({title:dark?'Koyu zemin logosu':'Açık zemin logosu',sub:nm||'Yeni ajans',src:dark?d.logoDark:d.logo,shape:'cover',onek:'varlik',color:dark?'#121511':'#F6F7F4',onChange:(src,key)=>this.setD(dark?{logoDark:src,logoDarkKey:key||''}:{logo:src,logoKey:key||''}),onRemove:()=>this.setD(dark?{logoDark:'',logoDarkKey:''}:{logo:'',logoKey:''})}); };
    const bd=k=>e[k]?'#CB272F':'#C9CCC5';
    return {
      z:this.props.z||60, stp, head:{...h,hasIcon:!!h.icon}, d, ini, fill:{h:fin?'calc(100% - 90px)':'0',jc:fin?'center':'flex-start'},
      sum:{name:nm||'—',short:sh||'—',site:site.replace(/^https?:\/\//,'').replace(/\/$/,'')}, hasSite:!!site,
      tile:{bg:d.logo?'#fff':d.color,hasLogo:!!d.logo,noLogo:!d.logo},
      s1:s.step===1,s2:s.step===2,s3:s.step===3,s4:s.step===4,
      eb:{name:bd('name'),short:bd('short'),site:bd('site'),bio:bd('bio')},
      et:{hasName:!!e.name,name:e.name||'',hasShort:!!e.short,short:e.short||'',hasSite:!!e.site,site:e.site||'',hasBio:!!e.bio,bio:e.bio||''},
      shortHint:'Haberlerde imza olarak görünür: “Kaynak: '+(sh||'DHA')+'”. Adı yazarken önerilir, istersen değiştir.',
      bioInfo:{count:bl+' / '+this.BIO,c:bl>=this.BIO?'#CB272F':'#6A6C6A'},
      onName:ev=>{ const v=ev.target.value; this.setD(s.auto?{name:v,short:this.suggest(v)}:{name:v}); },
      onShort:ev=>this.setD({short:ev.target.value},{auto:false}),
      onSite:ev=>this.setD({site:ev.target.value}),
      onBio:ev=>this.setD({bio:String(ev.target.value||'').slice(0,this.BIO)}),
      lg:{hasLight:!!d.logo,noLight:!d.logo,hasDark:!!d.logoDark,darkFromLight:!d.logoDark&&!!d.logo,darkIni:!d.logoDark&&!d.logo,
        lightTxt:d.logo?'Değiştirmek için dokun':'Logo yükle',darkTxt:d.logoDark?'Değiştirmek için dokun':d.logo?'Yükle · şimdilik açık logo kullanılır':'Logo yükle'},
      pickLight:img(false), pickDark:img(true),
      swatches:this.SW.map(col=>({c:col,on:d.color===col,ring:d.color===col?'#163300':'#E8EAE5',label:'Renk '+col,pick:()=>this.setD({color:col})})),
      rows:[['Ajans adı',nm||'—',1],['Kısa ad',sh||'—',1],['Web sitesi',site||'Eklenmedi',1],['Biyografi',bio||'Eklenmedi',1],['Logolar',[d.logo?'Açık zemin':'',d.logoDark?'Koyu zemin':''].filter(Boolean).join(' + ')||'Yok · baş harfler kullanılır',2]].map(([k,v,n])=>({k,v,go:()=>this.go(n)})),
      tips:[['Kaynak bağla','AA, İHA ya da bir RSS akışını bu hesaba bağla; gelen haberler “'+(sh||nm)+'” imzasıyla yayınlanır.'],['Haber yaz','Yayın adımında Haberin sahibi → Ajans → '+(nm||'bu hesap')+' seç.']].map(([a,b],i)=>({n:i+1,t:a+': '+b})),
      canBack:s.step>1&&s.step<4, back:this.back, next:this.next,
      nextLabel:{1:'Devam',2:(d.logo||d.logoDark)?'Devam':'Logosuz devam et',3:this.props.embedded?'Oluştur ve seç':'Ajans hesabını oluştur',4:'Ajans sayfasını aç'}[s.step],
      hasAlt:s.step===4, altLabel:'Kaynak bağla', alt:()=>{ const r=s.created; if(r&&api) api.go('sourceNew','agency:'+r.id); },
      close:()=>{ if(this.props.onClose) this.props.onClose(); }
    };
  }
  render() { return <AgencyWizardSablon v={kapsam(this)} />; }
}
