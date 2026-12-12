// @ts-nocheck
/* eslint-disable */
/* Kaynak: StaffOnboarding.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import StaffOnboardingSablon from "../sablon/StaffOnboarding";
import { sifreGucu, EN_AZ_PUAN } from "@/lib/sifre-gucu";
/* GERÇEK: /davet/<anahtar> sayfası bu bileşeni props.gercek (hesap aç → profil → kurumsal kutu) ve
   props.musaitMi (davet_posta_musait) ile kullanır. Mail'deki önizleme invite.gercekMetin ile GERÇEK akışın
   metinlerini gösterir (ayrı posta parolası vb.; 30u), hesap açmaz.
   Şifre ölçüsü sunucunun kuralıyla aynı (sifreGucu, en az 10 karakter, puan ≥ 2). */

export default class StaffOnboarding extends DCLogic {
  dots(labels,cur,fin,txt){ const n=labels.length, c=Math.max(1,Math.min(cur||1,n)), i0=c-1, m=Math.min(n,4); this.flowTop(); const st=n>m?Math.min(Math.max(i0-1,0),n-m):0, pos=fin?m-1:i0-st, pc=fin||m<2?100:pos===0?5:Math.round(pos/(m-1)*100); return {total:n,now:fin?n:c,key:(fin?'f':'s'+c)+(txt?':'+txt:''),text:txt||(fin?'Tamamlandı':'Adım '+c+' / '+n+': '+labels[c-1]),w:Math.max(1,m-1)*132+'px',pw:pc+'%',rl:pc>=100?'100%':'calc('+pc+'% + 6px)',sw:(m>1?(n-1)/(m-1)*100:100)+'%',tx:'translateX(-'+(n>1?st/(n-1)*100:0)+'%)',dots:labels.map((l,i)=>{ const on=!fin&&i===i0, inw=i>=st&&i<st+m; return {label:l,i,on:on?'1':'0',op:inw?1:0,pe:inw?'auto':'none',lc:on?'#0E0F0C':'#454745',lw:on?700:400,ac:on?'step':undefined,aria:'Adım '+(i+1)+': '+l}; })}; }
  flowTop(){ if(typeof window==='undefined'||typeof MutationObserver==='undefined'||window.__flowTop) return; window.__flowTop=1; try{ new MutationObserver(ms=>ms.forEach(m=>{ const el=m.target; if(el&&el.scrollTop) el.scrollTop=0; })).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-step']}); }catch(e){} }
  state = { step:1, err:false, f:{first:'',last:'',user:'',bio:'',photo:'',cover:'',pw:'',pw2:'',twofa:true}, userTouched:false, pick:'', custom:'', checking:false, checked:null, prog:0, crop:null, uygun:{}, son:null, adDurum:null };
  TR={ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u'};
  slug(s){ return (s||'').toLocaleLowerCase('tr').replace(/[çğıöşü]/g,c=>this.TR[c]).replace(/[^a-z0-9]+/g,'').slice(0,24); }
  autoUser(first,last){ const a=this.slug(first), b=this.slug(last); return [a,b].filter(Boolean).join('-'); }
  inv(){ return this.props.invite||{name:'',role:'Yazar',inviter:'',mail:{can:false,mode:'none',fixed:''}}; }
  mailStep(){ const m=this.inv().mail; return !!(m&&m.can&&m.mode!=='none'); }
  componentDidMount(){ this.__kapandi=false; const n=(this.inv().name||'').trim().split(/\s+/).filter(Boolean); if(n[0]){ const first=n[0], last=n.slice(1).join(' '); this.setState(s=>({f:{...s.f,first,last,user:this.autoUser(first,last)}})); } }
  /* GERÇEK: kullanıcı adı sunucuda denetlenir (davet anahtarıyla; change_username kuralları) */
  componentDidUpdate(_p,ps){ const u=this.state.f.user; if(!this.props.adMusaitMi||ps.f.user===u) return; clearTimeout(this.ut);
    if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(u)||u.length<3) return;
    this.ut=setTimeout(()=>{ this.props.adMusaitMi(u).then(r=>{ if(!this.__kapandi&&this.state.f.user===u) this.setState({adDurum:{ad:u,musait:!!(r&&r.musait),neden:r&&r.neden}}); },e=>{ if(!this.__kapandi&&this.state.f.user===u) this.setState({adDurum:{ad:u,musait:false,neden:e&&e.message}}); }); },400); }
  componentWillUnmount(){ this.__kapandi=true; clearTimeout(this.ct); clearTimeout(this.ut); clearInterval(this.pt); clearTimeout(this.dt); this.dropCrop(); }
  set(p){ this.setState(s=>({f:{...s.f,...p}})); }
  isTaken(l){ if(this.props.musaitMi) return this.state.uygun[l]===false; const t=this.props.taken||[]; return ['admin','info','iletisim','editor','reklam','destek','haber','noreply','postmaster'].includes(l)||t.includes(l); }
  /* GERÇEK: öneriler sunucuda denetlenir (davet anahtarıyla) */
  adaylar(cands){ const m=this.props.musaitMi; if(!m) return; cands.forEach(l=>{ if(this.state.uygun[l]!==undefined) return; m(l).then(r=>{ if(!this.__kapandi) this.setState(x=>({uygun:{...x.uygun,[l]:!!(r&&r.musait)}})); },()=>{}); }); }
  checkCustom(v){ clearTimeout(this.ct); const l=v.toLowerCase(); this.setState({custom:l,checked:null,checking:!!l,pick:''}); if(!l) return;
    if(this.props.musaitMi){ this.ct=setTimeout(()=>{ this.props.musaitMi(l).then(r=>{ if(this.__kapandi||this.state.custom!==l) return; const ok=!!(r&&r.musait); this.setState({checking:false,checked:ok?'free':(/^[a-z0-9](?:[a-z0-9._-]{0,48}[a-z0-9])?$/.test(l)?'taken':'bad'),pick:ok?l:'',neden:r&&r.neden}); },e=>{ if(!this.__kapandi) this.setState({checking:false,checked:'bad',neden:e&&e.message}); }); },550); return; }
    this.ct=setTimeout(()=>{ const ok=/^[a-z0-9](?:[a-z0-9._-]{0,30}[a-z0-9])?$/.test(l); this.setState({checking:false,checked:ok?(this.isTaken(l)?'taken':'free'):'bad',pick:ok&&!this.isTaken(l)?l:''}); },550); }
  finish(){ const steps=this.mailStep()?4:3; this.setState({prog:0}); clearInterval(this.pt);
    if(this.props.gercek){ this.props.gercek(this.result(),i=>{ if(!this.__kapandi) this.setState({prog:Math.min(i,steps-1)}); })
        .then(son=>{ if(this.__kapandi) return; this.setState({prog:steps,son}); this.dt=setTimeout(()=>this.props.onDone&&this.props.onDone(this.result(),son),900); },
              e=>{ if(this.__kapandi) return; this.toast('Hesap açılamadı',e&&e.message?e.message:String(e)); this.setState({step:2,prog:0,err:false}); });
      return; }
    this.pt=setInterval(()=>{ this.setState(s=>{ const p=s.prog+1; if(p>=steps){ clearInterval(this.pt); this.dt=setTimeout(()=>this.props.onDone&&this.props.onDone(this.result()),1100); } return {prog:Math.min(p,steps)}; }); },800); }
  addr(){ const m=this.inv().mail; return m.mode==='fixed'?m.fixed:this.state.pick; }
  result(){ const s=this.state; return {name:(s.f.first+' '+s.f.last).trim(),user:s.f.user,photo:s.f.photo,cover:s.f.cover,bio:s.f.bio,address:this.mailStep()?this.addr():null,pwMode:this.props.gercek?'ayri':'same',twofa:s.f.twofa,...(this.props.gercek?{first:s.f.first.trim(),last:s.f.last.trim(),pw:s.f.pw}:{})}; }
  toast(t,d){ const a=this.props.api; if(a&&a.toast) a.toast('error',t,d); }
  // ---- crop (avatar: circle, cover: 3:1) ----
  geom(kind){ const vw=(typeof window!=='undefined'&&window.innerWidth)||900, avail=Math.max(240,Math.min(504,vw-104));
    return kind==='cover'?{W:avail,H:Math.round(avail/3),outW:1500,outH:500}:{W:Math.min(280,avail),H:Math.min(280,avail),outW:480,outH:480}; }
  dropCrop(){ const c=this.state&&this.state.crop; if(c&&c.src&&c.src.startsWith('blob:')){ try{ URL.revokeObjectURL(c.src); }catch(e){} } this.cropImg=null; }
  openCrop(kind,e){ const input=e.target, file=input.files&&input.files[0]; input.value=''; if(!file) return;
    if(!/^image\/(png|jpeg|webp)$/.test(file.type)) return this.toast('Desteklenmeyen dosya','JPG, PNG ya da WebP seç.');
    if(file.size>5*1024*1024) return this.toast('Dosya çok büyük','En fazla 5 MB.');
    const src=URL.createObjectURL(file), img=new Image();
    img.onload=()=>{ this.dropCrop(); this.cropImg=img; const g=this.geom(kind); this.setState({crop:{kind,src,nw:img.naturalWidth||1,nh:img.naturalHeight||1,zoom:1,ox:0,oy:0,W:g.W,H:g.H,drag:null}}); };
    img.onerror=()=>{ try{ URL.revokeObjectURL(src); }catch(err){} this.toast('Görsel açılamadı','Başka bir dosya dene.'); };
    img.src=src; }
  clamp(c,ox,oy,zoom){ const s=Math.max(c.W/c.nw,c.H/c.nh)*zoom, dw=c.nw*s, dh=c.nh*s, mx=Math.max(0,(dw-c.W)/2), my=Math.max(0,(dh-c.H)/2); return {ox:Math.max(-mx,Math.min(mx,ox)),oy:Math.max(-my,Math.min(my,oy))}; }
  confirmCrop(){ const c=this.state.crop, img=this.cropImg; if(!c||!img) return; const g=this.geom(c.kind);
    const sc=Math.max(c.W/c.nw,c.H/c.nh)*c.zoom, dw=c.nw*sc, dh=c.nh*sc, left=c.W/2-dw/2+c.ox, top=c.H/2-dh/2+c.oy;
    let url=c.src;
    try{ const cv=document.createElement('canvas'); cv.width=g.outW; cv.height=g.outH; const ctx=cv.getContext('2d'); ctx.imageSmoothingQuality='high'; ctx.drawImage(img,-left/sc,-top/sc,c.W/sc,c.H/sc,0,0,g.outW,g.outH); url=cv.toDataURL('image/jpeg',.9); }catch(err){}
    this.set(c.kind==='cover'?{cover:url}:{photo:url}); if(url!==c.src) this.dropCrop(); else this.cropImg=null; this.setState({crop:null}); }
  renderVals(){
    const s=this.state, f=s.f, inv=this.inv(), m=inv.mail||{}, domain=this.props.domain||'', ms=this.mailStep();
    const labels=['Profil','Şifre',...(ms?['E-posta']:[]),'Hazır'];
    const idx=s.step===4?labels.length:(s.step===3?3:s.step);
    const guc=sifreGucu(f.pw,[f.first,f.last,f.user]), sc=guc.puan, gercekIs=!!this.props.gercek, gercek=gercekIs||!!inv.gercekMetin, hv=gercekIs&&!!this.props.hesapVar, reklam=gercek&&inv.rolKod==='reklam';
    const E=c=>c?'#CB272F':'#C9CCC5';
    const adBicim=/^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.user)&&f.user.length>=3&&f.user.length<=24;
    const ad=this.props.adMusaitMi?(s.adDurum&&s.adDurum.ad===f.user?s.adDurum:null):undefined;
    const userOk=adBicim&&(ad===undefined||(!!ad&&ad.musait));
    const v1=f.first.trim()&&f.last.trim()&&userOk, v2=hv?f.pw.length>0:(sc>=EN_AZ_PUAN&&f.pw===f.pw2), v3=m.mode==='fixed'||!!s.pick;
    const first=this.slug(f.first), last=this.slug(f.last);
    const cands=[...new Set([first,first+last].filter(x=>x&&x.length>1))].slice(0,2);
    const go=n=>this.setState({step:n,err:false});
    const next=()=>{ if(s.step===1){ if(!v1) return this.setState({err:true}); go(2); }
      else if(s.step===2){ if(!v2) return this.setState({err:true}); if(ms){ go(3); this.adaylar(cands); } else { go(4); this.finish(); } }
      else if(s.step===3){ if(!v3) return this.setState({err:true}); go(4); this.finish(); } };
    const checks=(gercek?[[reklam?'Reklam hesabın açıldı':'Panel hesabı açıldı, ekibe eklendin'],['Profil kaydedildi'],...(ms?[['Posta hesabın sunucuda açılıyor · '+(this.addr()||'')+'@'+domain]]:[]),['Panel hazırlanıyor']]:[['Profil kaydedildi'],['Panel hesabı oluşturuldu'],...(ms?[['Posta hesabın sunucuda açılıyor · '+(this.addr()||'')+'@'+domain]]:[]),['Yayın ekibine eklendin']]).map(([label],i)=>({label,o:i<=s.prog?1:.4,bg:i<s.prog?'#9FE870':'#EDF0EA',ck:i<s.prog?1:0}));
    const c=s.crop; let crop={};
    if(c){ const scl=Math.max(c.W/c.nw,c.H/c.nh)*c.zoom, dw=c.nw*scl, dh=c.nh*scl;
      crop={title:c.kind==='cover'?'Kapak fotoğrafı':'Profil fotoğrafı',src:c.src,w:c.W+'px',h:c.H+'px',r:c.kind==='cover'?'20px':'999px',iw:dw+'px',ih:dh+'px',left:(c.W/2-dw/2+c.ox)+'px',top:(c.H/2-dh/2+c.oy)+'px',zoom:c.zoom,cur:c.drag?'grabbing':'grab',
        down:e=>{ try{ e.currentTarget.setPointerCapture(e.pointerId); }catch(err){} this.setState(x=>({crop:{...x.crop,drag:{x:e.clientX,y:e.clientY,ox:x.crop.ox,oy:x.crop.oy}}})); },
        move:e=>{ const cc=this.state.crop; if(!cc||!cc.drag) return; const p=this.clamp(cc,cc.drag.ox+(e.clientX-cc.drag.x),cc.drag.oy+(e.clientY-cc.drag.y),cc.zoom); this.setState({crop:{...cc,...p}}); },
        up:()=>{ const cc=this.state.crop; if(cc&&cc.drag) this.setState({crop:{...cc,drag:null}}); },
        onZoom:e=>{ const cc=this.state.crop; if(!cc) return; const z=Math.max(1,Math.min(3,parseFloat(e.target.value)||1)); this.setState({crop:{...cc,zoom:z,...this.clamp(cc,cc.ox,cc.oy,z)}}); },
        cancel:()=>{ this.dropCrop(); this.setState({crop:null}); }, stop:e=>e.stopPropagation(), confirm:()=>this.confirmCrop()};
    }
    const name=(f.first.trim()+' '+f.last.trim()).trim();
    return {
      stp:this.dots(labels,idx,false),
      s1:s.step===1,s2:s.step===2,s3:s.step===3,s4:s.step===4, canBack:s.step===2||s.step===3, hasFooter:s.step<4,
      inviteLine:(inv.inviter?inv.inviter+' seni ':'Seni ')+(inv.role||'Yazar').toLocaleLowerCase('tr')+' olarak davet etti', domain,
      f, hasPhoto:!!f.photo, noPhoto:!f.photo, photoBtn:f.photo?'Profil fotoğrafını değiştir':'Profil fotoğrafı seç',
      hasCover:!!f.cover, noCover:!f.cover, coverBtn:f.cover?'Kapağı değiştir':'Kapak ekle',
      displayName:name||'Adın Soyadın', handle:'@'+(f.user||'kullanici-adi')+' · '+(inv.role||'Yazar'),
      initials:((f.first.trim()[0]||'')+(f.last.trim()[0]||'')).toLocaleUpperCase('tr')||'?',
      onPhotoFile:e=>this.openCrop('avatar',e), onCoverFile:e=>this.openCrop('cover',e),
      onFirst:e=>{ const v=e.target.value; this.set(s.userTouched?{first:v}:{first:v,user:this.autoUser(v,f.last)}); },
      onLast:e=>{ const v=e.target.value; this.set(s.userTouched?{last:v}:{last:v,user:this.autoUser(f.first,v)}); },
      onUser:e=>{ this.setState(x=>({userTouched:true,f:{...x.f,user:e.target.value.toLocaleLowerCase('tr').replace(/[çğıöşü]/g,ch=>this.TR[ch]).replace(/[^a-z0-9-]/g,'').slice(0,24)}})); },
      onBio:e=>this.set({bio:e.target.value}),
      onPw:e=>this.set({pw:e.target.value}), onPw2:e=>this.set({pw2:e.target.value}), onTwofa:e=>this.set({twofa:e.target.checked}),
      err:{first:E(s.err&&!f.first.trim()),last:E(s.err&&!f.last.trim()),user:E(s.err&&!userOk),pw:E(s.err&&(hv?!f.pw:sc<EN_AZ_PUAN)),pw2:E(s.err&&!hv&&f.pw!==f.pw2)},
      userHint:ad&&!ad.musait?(ad.neden||'Bu kullanıcı adı alınmış'):s.err&&!adBicim?'En az 3 karakter; küçük harf, rakam ve tek tire kullanabilirsin.':ad===null&&adBicim?'Denetleniyor…':gercek?((ad&&ad.musait?'✓ Uygun · ':'')+(reklam?'Panelde görünür.':'Yazar sayfanın adresinde kullanılır: /yazar/'+(f.user||'kullanici-adi'))):'Panel girişinde ve yazar sayfanda kullanılır.',
      userHintC:(ad&&!ad.musait)||(s.err&&!userOk&&ad!==null)?'#CB272F':'#454745',
      pwMismatch:!hv&&!!f.pw2&&f.pw!==f.pw2, pwAuto:hv?'current-password':'new-password', pwMeter:!hv, pw2Show:!hv,
      pwTitle:hv?'Hesabınla katıl':ms?'Şifreni belirle':'Panel şifreni belirle',
      profileIntro:reklam?'Bu bilgiler panelde görünür; reklam hesabın bu adla listelenir.':'Bu bilgiler yazar sayfanda ve haberlerinin altında görünür.',
      mailPwTitle:gercek?'E-posta şifren ayrı':'Şifren panel şifrenle aynı',
      mailPwBody:gercek?'Kutun için güçlü bir şifre üretilir ve kurulum bitince bir kez gösterilir. Postalarını panelin Mail sayfasından şifresiz okursun; telefona ya da Outlook’a kurarken o şifreyi kullanırsın.':'Telefona ya da Outlook’a kurarken bir önceki adımda belirlediğin şifreyi kullanırsın.',
      pwIntro:hv?'Bu e-postayla sitede bir hesabın var. Mevcut şifreni yaz; hesabın ekip hesabına dönüşür, şifren değişmez.':gercek?(ms?'Panele bu şifreyle gireceksin. Kurumsal e-postan için ayrı, güçlü bir şifre üretilir ve son adımda bir kez gösterilir.':'Panele bu şifreyle gireceksin.'):(ms?'Panele ve kurumsal e-postana bu şifreyle gireceksin.':'Admin paneline bu şifreyle gireceksin.'),
      strength:{label:hv?'Sitedeki hesabının şifresi':f.pw?(guc.etiket+(guc.ipucu?' · '+guc.ipucu:'')):'En az 10 karakter; uzun ve çeşitli bir şifre seç.',bars:[0,1,2,3].map(i=>({c:i<sc?(sc<2?'#CB272F':sc<3?'#DF8700':'#163300'):'#E2E7DD'}))},
      mailChoose:m.mode==='choose', mailFixed:m.mode==='fixed', fixedAddr:(m.fixed||'')+'@'+domain,
      mailIntro:gercek?(m.mode==='fixed'?'Adresin hazır. Onayladığında posta hesabın sunucumuzda açılır; postalarını panelin Mail sayfasından okursun.':'Bir adres seç. Onayladığında posta hesabın sunucumuzda açılır. Adres sonradan değişmez; gerekirse yöneticin takma ad ekler.'):m.mode==='fixed'?'Adresin hazır. Onayladığında posta hesabın sunucumuzda açılır ve paneldeki E-posta sayfandan kullanırsın.':'Bir adres seç. Onayladığında posta hesabın sunucumuzda açılır; sonradan yalnızca yöneticin değiştirebilir.',
      suggestions:cands.map(l=>{ const t=this.isTaken(l), on=s.pick===l; return {local:l,on,disabled:t,cur:t?'not-allowed':'pointer',fg:t?'#6A6C6A':'#0E0F0C',bg:on?'#F6FBF1':t?'#F6F7F4':'#fff',ring:on?'#163300':'#C9CCC5',dot:on?'#163300':'transparent',status:t?'Kullanımda':on?'Seçildi':(this.props.musaitMi&&s.uygun[l]===undefined?'Denetleniyor…':'Uygun'),sc:t?'#A11F26':'#2F5711',pick:()=>{ if(!t&&!(this.props.musaitMi&&s.uygun[l]!==true)) this.setState({pick:l,custom:'',checked:null,err:false}); }}; }),
      custom:{v:s.custom,show:!!s.custom,checking:s.checking,msg:s.checking?'Kontrol ediliyor…':s.checked==='free'?'✓ Uygun, seçildi':s.checked==='taken'?(s.neden||'Bu adres kullanımda'):(s.neden||'Yalnızca küçük harf, rakam, nokta ve tire'),c:s.checking?'#454745':s.checked==='free'?'#2F5711':'#A11F26',border:s.err&&!s.pick?'#CB272F':s.checked==='free'?'#163300':'#C9CCC5'},
      onCustom:e=>this.checkCustom(e.target.value.replace(/\s/g,'')),
      working:s.prog<checks.length, checks, doneTitle:s.prog<checks.length?'Hesabın hazırlanıyor…':'Aramıza hoş geldin',
      cropOpen:!!c, crop,
      next, back:()=>go(s.step-1),
      nextLabel:s.step===3?'Adresi onayla ve oluştur':s.step===2&&!ms?(hv?'Ekibe katıl':'Hesabımı oluştur'):'Devam',
      close:()=>this.props.onClose&&this.props.onClose(), closeLabel:gercekIs?'Çık':'Önizlemeyi kapat',
    };
  }
  render() { return <StaffOnboardingSablon v={kapsam(this)} />; }
}
