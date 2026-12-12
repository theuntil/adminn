// @ts-nocheck
/* eslint-disable */
/* Kaynak: StaffInvite.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import StaffInviteSablon from "../sablon/StaffInvite";

export default class StaffInvite extends DCLogic {
  dots(labels,cur,fin,txt){ const n=labels.length, c=Math.max(1,Math.min(cur||1,n)), i0=c-1, m=Math.min(n,4); this.flowTop(); const st=n>m?Math.min(Math.max(i0-1,0),n-m):0, pos=fin?m-1:i0-st, pc=fin||m<2?100:pos===0?5:Math.round(pos/(m-1)*100); return {total:n,now:fin?n:c,key:(fin?'f':'s'+c)+(txt?':'+txt:''),text:txt||(fin?'Tamamlandı':'Adım '+c+' / '+n+': '+labels[c-1]),w:Math.max(1,m-1)*132+'px',pw:pc+'%',rl:pc>=100?'100%':'calc('+pc+'% + 6px)',sw:(m>1?(n-1)/(m-1)*100:100)+'%',tx:'translateX(-'+(n>1?st/(n-1)*100:0)+'%)',dots:labels.map((l,i)=>{ const on=!fin&&i===i0, inw=i>=st&&i<st+m; return {label:l,i,on:on?'1':'0',op:inw?1:0,pe:inw?'auto':'none',lc:on?'#0E0F0C':'#454745',lw:on?700:400,ac:on?'step':undefined,aria:'Adım '+(i+1)+': '+l}; })}; }
  flowTop(){ if(typeof window==='undefined'||typeof MutationObserver==='undefined'||window.__flowTop) return; window.__flowTop=1; try{ new MutationObserver(ms=>ms.forEach(m=>{ const el=m.target; if(el&&el.scrollTop) el.scrollTop=0; })).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-step']}); }catch(e){} }
  state = { step:1, who:'existing', q:'', uid:null, v:{name:'',email:'',role:this.props.presetRole||'Yazar',pub:'review',profile:true,mail:true,mode:'choose',fixed:'',comments:true,media:true,stats:true,statsAll:false,editOthers:false}, err:{}, token:'', copied:false };
  SW=['#9FE870','#FFC091','#A0E1E1','#FFD7EF','#FFEB69','#E2F6D5'];
  TR={ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u'};
  slug(s){ return (s||'').toLocaleLowerCase('tr').split(' ')[0].replace(/[çğıöşü]/g,c=>this.TR[c]).replace(/[^a-z0-9]/g,''); }
  set(p){ this.setState(s=>({v:{...s.v,...p},err:{}})); }
  pool(){ const d=this.props.db||{}; return (d.users||[]).map((u,i)=>({id:u.id||i,name:u.name,email:u.email,color:this.SW[i%6]})); }
  person(){ const s=this.state; if(s.who==='existing'){ const u=this.pool().find(x=>x.id===s.uid); return u||{name:'',email:''}; } return {name:s.v.name.trim(),email:s.v.email.trim()}; }
  invite(){ const s=this.state, p=this.person(); return {perms:{stats:s.v.stats,statsAll:s.v.statsAll,editOthers:s.v.editOthers,media:s.v.media,comments:s.v.comments,profile:s.v.profile},name:p.name,email:p.email,role:s.v.role,inviter:((this.props.api&&this.props.api.ben&&this.props.api.ben())||{}).ad||'',pub:s.v.pub,mail:{can:s.v.mail&&s.v.mode!=='none',mode:s.v.mail?s.v.mode:'none',fixed:s.v.fixed}}; }
  validate(){ const s=this.state, v=s.v, e={};
    if(s.step===1){ if(s.who==='existing'&&s.uid==null) e.user=1; if(s.who==='email'){ if(!v.name.trim()) e.name=1; if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) e.email=1; } }
    if(s.step===3&&v.mail&&v.mode==='fixed'&&!/^[a-z0-9._-]{2,}$/.test(v.fixed)) e.fixed=1;
    this.setState({err:e}); if(Object.keys(e).length){ const api=this.props.api; api&&api.toast&&api.toast('error','Eksik alan var','İşaretli alanları kontrol et.'); return false; } return true; }
  next=()=>{ if(!this.validate()) return; const s=this.state;
    if(s.step===4){ const token=Math.random().toString(36).slice(2,10); this.setState({step:5,token}); this.props.onSend&&this.props.onSend({...this.invite(),token}); return; }
    let n=s.step+1; if(n===3&&!s.v.mail) n=4; this.setState({step:n}); };
  back=()=>{ const s=this.state; let n=s.step-1; if(n===3&&!s.v.mail) n=2; this.setState({step:Math.max(1,n)}); };
  renderVals(){
    const s=this.state, v=s.v, domain=this.props.domain||String(((this.props.db||{}).settings||{}).domain||'').replace(/^https?:\/\//,'').replace(/\/.*$/,'')||'alanadiniz.com', labels=['Kişi','Yetki','E-posta','Gönder'];
    const tg=(key,label,desc)=>({label,desc,track:v[key]?'#163300':'#C9CCC5',x:v[key]?'20px':'0',fn:()=>this.set({[key]:!v[key]})});
    const card=(key,val,label,desc)=>{ const on=v[key]===val; return {label,desc,ring:on?'#163300':'#E8EAE5',bg:on?'#F6FBF1':'#fff',dot:on?'#163300':'transparent',pick:()=>this.set({[key]:val})}; };
    const q=s.q.toLocaleLowerCase('tr'), p=this.person(), slug=this.slug(p.name)||'ad';
    const heads={1:{noIcon:1,t:'Kimi davet ediyorsun?',s:'Kayıtlı bir kullanıcıyı seç ya da e-posta ile davet bağlantısı gönder.',icon:'/assets/3d/briefcase.webp'},
      2:{noIcon:1,t:'Ne yapabilsin?',s:'Yayın akışı ve izinler. Hepsi sonradan değiştirilebilir.',icon:'/assets/3d/gear.webp'},
      3:{t:'Kurumsal e-posta',s:'@'+domain+' adresini kim seçsin?',icon:'/assets/3d/plane.webp'},
      4:{t:'Her şey hazır',s:'Göndermeden önce son bir kontrol.',icon:'/assets/3d/target.webp'},
      5:{t:'Davet gönderildi',s:p.email+' adresine bağlantı gitti. Kabul edince profilini ve e-postasını kendisi kuracak.',icon:'/assets/3d/heart.webp'}};
    const cur=s.step>4?4:s.step;
    const modeTxt={choose:'Kendisi seçer',fixed:(v.fixed||'…')+'@'+domain,later:'Sonra atanacak',none:'Yok'};
    return {
      domain, v, q:s.q, head:{...heads[s.step],hasIcon:!heads[s.step].noIcon}, topLabel:this.props.presetRole==='Yazar'?'Yeni yazar':'Ekibe davet',
      stp:this.dots(labels,cur,s.step===5),
      bar:labels.map((label,i)=>({label,w:i+1<cur||s.step===5?'100%':i+1===cur?'50%':'0%',fw:i+1===cur?700:500,c:i+1<=cur?'#163300':'#6A6C6A'})),
      s1:s.step===1,s2:s.step===2,s3:s.step===3,s4:s.step===4,s5:s.step===5,
      whoOpts:[['existing','Kayıtlı kullanıcı'],['email','E-posta ile davet']].map(([k,label])=>({label,bg:s.who===k?'#163300':'transparent',fg:s.who===k?'#fff':'#163300',pick:()=>this.setState({who:k,err:{}})})),
      isExisting:s.who==='existing',isEmail:s.who==='email',
      onQ:e=>this.setState({q:e.target.value}),
      users:this.pool().filter(u=>!q||(u.name+' '+u.email).toLocaleLowerCase('tr').includes(q)).slice(0,30).map(u=>{ const on=u.id===s.uid; return {...u,l:(u.name||'?').slice(0,1),bg:on?'#F6FBF1':'#fff',ring:on?'#163300':'#C9CCC5',dot:on?'#163300':'transparent',pick:()=>this.setState({uid:u.id,err:{}})}; }),
      noUsers:!this.pool().filter(u=>!q||(u.name+' '+u.email).toLocaleLowerCase('tr').includes(q)).length,
      userBorder:s.err.user?'#CB272F':'#E8EAE5',
      err:{name:s.err.name?'#CB272F':'#C9CCC5',email:s.err.email?'#CB272F':'#C9CCC5',fixed:s.err.fixed?'#CB272F':'#C9CCC5'},
      onName:e=>this.set({name:e.target.value}),onEmail:e=>this.set({email:e.target.value}),onFixed:e=>this.set({fixed:e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g,'')}),
      roles:[['Yazar','Haber yazar, kendi içeriğini yönetir.'],['Editör','Haberleri düzenler ve onaylar.'],['Admin','Site ayarları dahil tam yönetim.']].map(([r,d])=>card('role',r,r,d)),
      pubOpts:[card('pub','review','Onaya gönder','Editör veya admin onaylayınca yayınlanır.'),card('pub','direct','Doğrudan yayınla','Haberleri beklemeden yayına alır.')],
      permToggles:[tg('stats','Kendi istatistikleri','Haberlerinin okunma, yorum ve paylaşım sayılarını görsün.'),tg('statsAll','Site istatistikleri','Tüm sitenin trafik ve gelir raporlarını görsün.'),tg('editOthers','Başkalarının haberleri','Diğer yazarların haberlerini düzenleyebilsin.'),tg('profile','Yazar sayfası','Sitede herkese açık profili olsun.'),tg('media','Medya yükleme','Görsel ve video yükleyebilsin.'),tg('comments','Yorum yönetimi','Kendi haberlerindeki yorumları yönetsin.'),tg('mail','Kurumsal e-posta','@'+domain+' posta kutusu açılabilsin.')],
      mailModes:[card('mode','choose','Kendisi seçsin','Kurulumda uygun adresi kendisi belirler, ör. '+slug+'@'+domain),card('mode','fixed','Ben belirleyeyim','Adresi şimdi sen atarsın, kurulumda yalnızca onaylar.'),card('mode','later','Sonra atanacak','Kurulumda e-posta adımı atlanır; adresi sonradan açarsın.')],
      mailFixed:v.mode==='fixed',
      sum:{l:(p.name||'?').slice(0,1),name:p.name,email:p.email,rows:[{k:'Rol',v:v.role},{k:'Yayın',v:v.pub==='review'?'Onaya gönderir':'Doğrudan yayınlar'},{k:'İstatistik',v:v.statsAll?'Tüm site':v.stats?'Yalnızca kendi':'Göremez'},{k:'Kurumsal e-posta',v:v.mail?modeTxt[v.mode]:'Kapalı'},{k:'Bağlantı süresi',v:'7 gün'}]},
      link:'https://'+domain+'/davet/'+(s.token||'…'),copyLabel:s.copied?'Kopyalandı':'Kopyala',
      copy:()=>{ try{navigator.clipboard.writeText('https://'+domain+'/davet/'+s.token);}catch(e){} this.setState({copied:true}); setTimeout(()=>this.setState({copied:false}),1600); },
      preview:()=>this.props.onPreview&&this.props.onPreview(this.invite()),
      again:()=>this.setState({step:1,uid:null,q:'',token:'',v:{...this.state.v,name:'',email:'',fixed:''}}),
      hasFooter:s.step<5,isDone:s.step===5,canBack:s.step>1&&s.step<5,
      nextLabel:s.step===4?'Daveti gönder':'Devam', next:this.next, back:this.back,
      close:()=>this.props.onClose&&this.props.onClose(),
    };
  }
  render() { return <StaffInviteSablon v={kapsam(this)} />; }
}
