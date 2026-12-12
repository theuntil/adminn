// @ts-nocheck
/* eslint-disable */
/* Kaynak: AdminLogin.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import AdminLoginSablon from "../sablon/AdminLogin";
/* GERÇEK (30l): Supabase Auth — şifre, iki adım (TOTP + yedek kod), geçiş anahtarı (kayıt: Profil › Güvenlik), Google/Apple,
   şifremi unuttum = kimlik servisinden 6 haneli kod + yeni şifre (bağlantı gönderilmez) */
import { supabaseBrowser } from "@/lib/supabase/client";
import { oturumOku } from "../veri/oturum";
import { sifreGucu, EN_AZ_PUAN } from "@/lib/sifre-gucu";

const HESAP_ANAHTARI = 'kb_panel_hesap';
function hesapOku(){ try{ const h=JSON.parse(localStorage.getItem(HESAP_ANAHTARI)||'null'); return h&&h.email?h:null; }catch(e){ return null; } }
function hesapYaz(h){ try{ localStorage.setItem(HESAP_ANAHTARI,JSON.stringify(h)); }catch(e){} }
function cfg(){ return (typeof window!=='undefined'&&window.__KB_CONFIG)||{}; }
const EKIP_DISI='Bu hesabın panele erişimi yok. Ekipteysen yöneticinden davet bağlantısı iste.';

export default class AdminLogin extends DCLogic {
  state = { soc:null, mode:(()=>{ const h=typeof window!=='undefined'?hesapOku():null; return h&&h.pk?'passkey':'password'; })(), hesap:typeof window!=='undefined'?hesapOku():null, saglayici:{google:false,apple:false}, pk:'idle', pkErr:'', email:(typeof window!=='undefined'&&hesapOku()?.email)||'', pass:'', show:false, remember:true, err:'', fe:{}, fails:0, lockUntil:0, busy:false, code:'', otpErr:'', backup:false, sent:false, resendAt:0, tick:0 };
  EM=/^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  componentDidMount(){ this.sb=supabaseBrowser(); this.hazirla(); this._iv=setInterval(()=>{ const s=this.state; if(s.lockUntil>Date.now()||s.resendAt>Date.now()||s._wasTimed){ this.setState({tick:Date.now(),_wasTimed:s.lockUntil>Date.now()||s.resendAt>Date.now()}); } },500); }
  componentWillUnmount(){ clearInterval(this._iv); (this._ts||[]).forEach(clearTimeout); }
  /* GERÇEK: açık sağlayıcılar, ikinci adımı bekleyen oturum, OAuth dönüş hatası */
  hazirla=async()=>{
    const c=cfg();
    /* GERÇEK: hiç yönetici yoksa (yeni kurulum) "İlk kurulum" kartı; anon da sorabilir, yalnız evet/hayır döner */
    try{ const {data}=await this.sb.rpc('kurulum_bekliyor'); this.setState({kurulumVar:!!(data&&data.bekliyor)}); }catch(e){}
    /* yama 312: hatalı giriş sınırı panelden (3/5/10); sunucu kancası da aynı sayıyı uyguluyor */
    try{ const {data}=await this.sb.from('public_site_settings').select('giris_deneme_siniri').maybeSingle(); const n=Number(data&&data.giris_deneme_siniri); if(n>=3&&n<=10) this.setState({denemeSiniri:n}); }catch(e){}
    try{ const r=await fetch(String(c.supabaseUrl||'').replace(/\/+$/,'')+'/auth/v1/settings',{headers:{apikey:c.supabaseAnonKey||''}}); const j=await r.json(); const e=j&&j.external||{}; this.setState({saglayici:{google:!!e.google,apple:!!e.apple}}); }catch(e){}
    try{ const q=new URLSearchParams(window.location.search), h=q.get('giris_hata');
      if(h){ this.setState({mode:'password',err:h==='ekip'?EKIP_DISI:'Giriş tamamlanamadı. Yeniden dene.'}); window.history.replaceState(null,'',window.location.pathname); } }catch(e){}
    try{ const o=await oturumOku(this.sb,c.cdnBase||'');
      if(o.tur==='ikinci_adim') this.setState({mode:'otp',email:o.eposta||this.state.email,code:'',otpErr:''});
      else if(o.tur==='yetkisiz'){ await this.sb.auth.signOut(); this.setState({mode:'password',err:EKIP_DISI}); } }catch(e){}
  };
  /* Şifre / geçiş anahtarı / OAuth sonrası: ikinci adım gerekiyor mu, ekipte mi */
  girisSonrasi=async(how)=>{
    const {data:aal}=await this.sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if(aal&&aal.nextLevel==='aal2'&&aal.currentLevel!=='aal2'){ this.setState({busy:false,fails:0,soc:null,pk:'idle',mode:'otp',code:'',otpErr:'',backup:false,__how:how}); return; }
    const o=await oturumOku(this.sb,cfg().cdnBase||'');
    /* yama 312: iki adım ZORUNLU ve bu personel henüz kurmamış → girişte kurdur (yoksa rolü okur sayılır) */
    if(o.tur==='yetkisiz'){ const k=await this.ikiAdimKur(); if(k){ this.setState({busy:false,fails:0,soc:null,pk:'idle',mode:'otp',code:'',otpErr:'',backup:false,kurulum2fa:k,__how:how}); return; } }
    if(o.tur==='yetkisiz'){ await this.sb.auth.signOut(); this.setState({busy:false,soc:null,pk:'idle',mode:'password',err:EKIP_DISI}); return; }
    /* yama 317k: veritabanı panelin gerisinde — kabuk sürüm uyarısını gösterir */
    if(o.tur==='surum'){ this.setState({busy:false,soc:null,pk:'idle'}); this.props.onDone&&this.props.onDone({}); return; }
    if(o.tur!=='acik'){ this.setState({busy:false,soc:null,pk:'idle',err:'Oturum açılamadı. Yeniden dene.'}); return; }
    const onceki=hesapOku();
    hesapYaz({name:o.ben.ad,email:o.ben.eposta,pk:how==='passkey'||!!(onceki&&onceki.email===o.ben.eposta&&onceki.pk)});
    try{ if(this.state.remember) localStorage.removeItem('kb_oturum_gecici'); else localStorage.setItem('kb_oturum_gecici','1'); sessionStorage.setItem('kb_oturum_canli','1'); }catch(e){}
    this.finish(how);
  };
  /* yama 312: zorunlu iki adım — yarım kalmış kurulumu sil, yenisini aç; QR ve gizli anahtar döner */
  ikiAdimKur=async()=>{ try{ const {data:d}=await this.sb.rpc('panel_iki_adim_durumu');
      if(!(d&&d.personel&&d.zorunlu&&!d.kurulu)) return null;
      const {data:et}=await this.sb.auth.mfa.listFactors(); for(const f of ((et&&et.all)||[])){ if(f.status!=='verified') await this.sb.auth.mfa.unenroll({factorId:f.id}).catch(()=>{}); }
      const {data:en,error}=await this.sb.auth.mfa.enroll({factorType:'totp',friendlyName:'Panel '+new Date().toISOString().slice(0,10)});
      if(error||!en) return null;
      return {id:en.id,qr:(en.totp&&en.totp.qr_code)||'',gizli:(en.totp&&en.totp.secret)||''}; }catch(e){ return null; } };
  later(fn,ms){ (this._ts=this._ts||[]).push(setTimeout(fn,ms)); }
  finish(how){ let called=false; const once=()=>{ if(called) return; called=true; if(this.props.onDone) this.props.onDone({email:this.state.email||this.props.email,how,remember:this.state.remember}); }; try{ const r=document.querySelector('.lg-root'); if(r&&r.animate){ const a=r.animate([{opacity:1},{opacity:0}],{duration:180,easing:'ease-out',fill:'forwards'}); a.onfinish=once; setTimeout(once,260); return; } }catch(e){} once(); }
  renderVals(){
    const s=this.state, p=this.props, site=p.site||'', name=(s.hesap&&s.hesap.name)||'', email=(s.hesap&&s.hesap.email)||s.email||'', now=Date.now();
    const lockLeft=Math.max(0,Math.ceil((s.lockUntil-now)/1000)), locked=lockLeft>0, resendLeft=Math.max(0,Math.ceil((s.resendAt-now)/1000));
    const go=(mode,x)=>this.setState({soc:null,mode,err:'',fe:{},pk:'idle',pkErr:'',code:'',otpErr:'',backup:false,sent:false,busy:false,...(x||{})});
    const startPk=async()=>{ if(s.pk==='waiting'||s.pk==='done') return; this.setState({pk:'waiting',pkErr:''});
      /* GERÇEK: navigator.credentials.get — Supabase Auth passkeys (GOTRUE_PASSKEY_ENABLED) */
      try{ const {error}=await this.sb.auth.signInWithPasskey();
        if(error){ const kod=error.code||'', m=String(error.message||'');
          const t=kod==='passkey_disabled'?'Geçiş anahtarıyla giriş bu sunucuda açık değil. Şifrenle gir.'
            :/NotAllowed|abort|cancel|timed out|zaman/i.test(m+(error.name||''))?'Doğrulama iptal edildi ya da süresi doldu. Yeniden dene.'
            :/not found|no credential|unknown/i.test(m)?'Bu cihazda kayıtlı geçiş anahtarı yok. Şifrenle gir; Profil › Güvenlik\'ten ekleyebilirsin.'
            :'Geçiş anahtarıyla girilemedi. Şifrenle dene.';
          return this.setState({pk:'idle',pkErr:t}); }
        this.setState({pk:'done'}); await this.girisSonrasi('passkey');
      }catch(e){ this.setState({pk:'idle',pkErr:'Bu tarayıcı geçiş anahtarını desteklemiyor ya da işlem iptal edildi.'}); } };
    const submitPw=()=>{ if(locked||s.busy) return; const fe={}; if(!this.EM.test(s.email.trim())) fe.email=1; if(!s.pass) fe.pass=1; if(fe.email||fe.pass) return this.setState({fe,err:''});
      this.setState({busy:true,err:'',fe:{}});
      (async()=>{ const st=this.state; const {error}=await this.sb.auth.signInWithPassword({email:st.email.trim(),password:st.pass});
        if(error){ const m=String(error.message||'');
          /* YAMA 301 kimlik kancası: 15 dakikada 5 hatalı şifre → 15 dakika kilit (sunucu) */
          if(/çok fazla hatalı deneme|too many/i.test(m)) return this.setState({busy:false,fails:0,pass:'',lockUntil:Date.now()+15*60000,err:''});
          if(/fetch|network/i.test(m)) return this.setState({busy:false,err:'Sunucuya ulaşılamadı. Bağlantını denetleyip yeniden dene.'});
          const lim=st.denemeSiniri||5, f=st.fails+1; if(f>=lim) return this.setState({busy:false,fails:0,pass:'',lockUntil:Date.now()+30000,err:''});
          return this.setState({busy:false,fails:f,pass:'',err:'E-posta ya da şifre hatalı. '+(lim-f)+' deneme hakkın kaldı.'}); }
        await this.girisSonrasi('password'); })().catch(()=>this.setState({busy:false,err:'Giriş tamamlanamadı. Yeniden dene.'})); };
    const submitOtp=()=>{ if(s.busy) return; const c=s.code.trim(); if(s.backup?c.length<8:!/^\d{6}$/.test(c)) return this.setState({otpErr:s.backup?'Yedek kod 8 karakterdir.':'6 haneli kodu eksiksiz yaz.'}); this.setState({busy:true,otpErr:''});
      (async()=>{
        if(s.backup){ const {data,error}=await this.sb.rpc('mfa_yedek_kullan',{p_kod:c});
          if(error) return this.setState({busy:false,otpErr:/Çok fazla/i.test(error.message||'')?error.message:'Yedek kod denetlenemedi. Biraz sonra yeniden dene.'});
          if(!data||!data.ok) return this.setState({busy:false,code:'',otpErr:(data&&data.ileti)||'Kod hatalı ya da kullanılmış.'});
          /* iki adım kapandı: oturum aal1 yeterli; kabuk Profil › Güvenlik'e götürür */
          await this.sb.auth.refreshSession(); return this.girisSonrasi('backup'); }
        if(s.kurulum2fa){ const {error:ke}=await this.sb.auth.mfa.challengeAndVerify({factorId:s.kurulum2fa.id,code:c});
          if(ke) return this.setState({busy:false,code:'',otpErr:'Kod hatalı ya da süresi dolmuş. Uygulamadaki yeni kodu yaz.'});
          this.setState({kurulum2fa:null}); return this.girisSonrasi((this.state.__how||'password')+'+2fa-kurulum'); }
        const {data:et,error:le}=await this.sb.auth.mfa.listFactors(); const f=et&&et.totp&&et.totp[0];
        if(le||!f) return this.setState({busy:false,otpErr:'Doğrulama uygulaması bulunamadı. Yedek kod kullan ya da yöneticinden sıfırlamasını iste.'});
        const {error}=await this.sb.auth.mfa.challengeAndVerify({factorId:f.id,code:c});
        if(error) return this.setState({busy:false,code:'',otpErr:'Kod hatalı ya da süresi dolmuş. Yeni kodu yaz.'});
        await this.girisSonrasi(this.state.__how?this.state.__how+'+2fa':'password+2fa'); })().catch(()=>this.setState({busy:false,otpErr:'Doğrulama tamamlanamadı. Yeniden dene.'})); };
    /* GERÇEK: kimlik servisi 6 haneli kod gönderir (bağlantı yok); adres kayıtlı olsun olmasın aynı yanıt */
    const sendForgot=async()=>{ if(!this.EM.test(s.email.trim())) return this.setState({fe:{email:1}});
      if(this.state.fgGonderiyor) return; this.setState({fgGonderiyor:true});
      try{ const r=await fetch('/api/giris/sifre',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({adim:'kod',eposta:s.email.trim()})});
        if(!r.ok){ const j=await r.json().catch(()=>({})); return this.setState({fgGonderiyor:false,fe:{},err:j.error||'Kod gönderilemedi; biraz sonra yeniden dene.'}); } }
      catch(e){ return this.setState({fgGonderiyor:false,fe:{},err:'Bağlantı kurulamadı; internetini denetleyip yeniden dene.'}); }
      this.setState({fgGonderiyor:false,sent:true,fe:{},err:'',fgHata:'',fgKod:'',fgYeni:'',fgYeni2:'',fgTamam:false,resendAt:Date.now()+30000}); };
    const fgGuc=sifreGucu(s.fgYeni||'',[s.email.trim()]);
    const onayla=async()=>{ const st=this.state; if(st.fgTamam){ go('password',{pass:''}); return; }
      const kod=String(st.fgKod||'').trim(), yeni=String(st.fgYeni||'');
      if(!/^\d{6}$/.test(kod)) return this.setState({fgHata:'Kod 6 haneli olmalı.',fgE:{kod:1}});
      if(yeni.length<10||sifreGucu(yeni,[st.email.trim()]).puan<EN_AZ_PUAN) return this.setState({fgHata:'Şifre en az 10 karakter ve yeterince güçlü olmalı.',fgE:{yeni:1}});
      if(yeni!==st.fgYeni2) return this.setState({fgHata:'Şifreler aynı değil.',fgE:{yeni2:1}});
      if(st.busy) return; this.setState({busy:true,fgHata:'',fgE:{}});
      try{ const r=await fetch('/api/giris/sifre',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({adim:'onay',eposta:st.email.trim(),kod,sifre:yeni})});
        const j=await r.json().catch(()=>({}));
        if(!r.ok||!j.ok) return this.setState({busy:false,fgHata:j.error||'Şifre değiştirilemedi.',fgE:/kod/i.test(String(j.error||''))?{kod:1}:{}});
        this.setState({busy:false,fgTamam:true,fgKod:'',fgYeni:'',fgYeni2:''}); }
      catch(e){ this.setState({busy:false,fgHata:'Bağlantı kurulamadı; yeniden dene.'}); } };
    const enter=fn=>e=>{ if(e.key==='Enter') fn(); };
    const waiting=s.pk==='waiting', done=s.pk==='done';
    return {
      kurulumVar:!!s.kurulumVar, site, ini:site.slice(0,1).toLowerCase(), ePostaOrnek:'ad@'+(((p.alanAdi||'')||(()=>{ try{ return new URL(cfg().siteUrl||'').hostname.replace(/^www\./,''); }catch(e){ return ''; } })())||'alanadi.com'), mode:s.mode, isPasskey:s.mode==='passkey', isPassword:s.mode==='password', isOtp:s.mode==='otp', isForgot:s.mode==='forgot',
      acc:{name,email,ini:name.split(' ').map(w=>w[0]).slice(0,2).join('')},
      socials:[['google','Google','/assets/logos/google.png'],['apple','Apple','/assets/logos/apple.svg']].filter(([id])=>s.saglayici[id]).map(([id,n,logo])=>{ const on=s.soc===id, any=!!s.soc; return {logo,label:on?n+' hesabın bekleniyor…':n+' ile devam et',cur:any?'default':'pointer',o:any&&!on?.45:1,
        // Gerçekte OAuth yönlendirmesi yapılır; dönen e-posta ekip listesinde yoksa giriş reddedilir.
        go:async()=>{ if(this.state.soc||s.busy||locked) return; this.setState({soc:id,err:''});
          const {error}=await this.sb.auth.signInWithOAuth({provider:id,options:{redirectTo:window.location.origin+'/auth/callback?next='+encodeURIComponent(window.location.pathname)}});
          if(error) this.setState({soc:null,err:(id==='google'?'Google':'Apple')+' ile giriş başlatılamadı. Yeniden dene.'}); }}; }),
      toPassword:()=>go('password'), toPasskey:()=>go('passkey'), toForgot:()=>go('forgot'), otherAccount:()=>go('password',{email:'',pass:''}),
      pk:{waiting,done,showPrint:!done,busy:waiting||done,bg:done?'#9FE870':waiting?'#E2F6D5':'#E2F6D5',cur:waiting||done?'default':'pointer',o:waiting||done?.6:1,
        title:done?'Hoş geldin':'Tekrar hoş geldiniz',sub:done?'Kimliğin doğrulandı, panel açılıyor.':waiting?'Cihazın parmak izi, yüz tanıma ya da ekran kilidi istiyor…':'Giriş yapmak için geçiş anahtarınızı kullanın.',
        btn:done?'Açılıyor…':waiting?'Cihazın bekleniyor…':'Devam et',go:startPk,hasErr:!!s.pkErr,err:s.pkErr},
      pw:{email:s.email,pass:s.pass,onEmail:e=>this.setState({email:e.target.value,fe:{...s.fe,email:0}}),onPass:e=>this.setState({pass:e.target.value,fe:{...s.fe,pass:0}}),key:enter(submitPw),
        type:s.show?'text':'password',showLabel:s.show?'Gizle':'Göster',toggleShow:()=>this.setState({show:!s.show}),
        emailBd:s.fe.email?'#CB272F':'#C9CCC5',passBd:s.fe.pass?'#CB272F':'#C9CCC5',emailErr:!!s.fe.email,passErr:!!s.fe.pass,
        remember:s.remember,toggleRemember:()=>this.setState({remember:!s.remember}),cbBd:s.remember?'#163300':'#A8ACA4',cbBg:s.remember?'#163300':'#fff',cbO:s.remember?1:0,
        hasErr:locked||!!s.err,err:locked?'Çok fazla hatalı deneme. '+lockLeft+' saniye sonra yeniden dene ya da şifreni sıfırla.':s.err,
        submit:submitPw,btn:locked?lockLeft+' sn bekle':s.busy?'Kontrol ediliyor…':'Giriş yap',cur:locked||s.busy?'default':'pointer',o:locked||s.busy?.55:1},
      otpBaslik:s.kurulum2fa?'İki adımlı doğrulamayı kur':'Doğrulama kodu',
      otpMetin:s.kurulum2fa?'Yönetici iki adımlı doğrulamayı zorunlu yaptı. Doğrulama uygulamanla QR kodu okut, uygulamadaki 6 haneli kodu yaz.':'Doğrulama uygulamandaki 6 haneli kodu yaz.',
      otpKurulum:!!s.kurulum2fa, otpQr:(s.kurulum2fa&&s.kurulum2fa.qr)||'', otpGizli:(s.kurulum2fa&&s.kurulum2fa.gizli)||'',
      otp:{code:s.code,onCode:e=>this.setState({code:s.backup?e.target.value.toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,10):e.target.value.replace(/\D/g,'').slice(0,6),otpErr:''}),key:enter(submitOtp),bd:s.otpErr?'#CB272F':'#C9CCC5',hasErr:!!s.otpErr,err:s.otpErr,
        submit:submitOtp,btn:s.busy?'Doğrulanıyor…':'Doğrula ve gir',cur:s.busy?'default':'pointer',o:s.busy?.55:1,
        backup:()=>s.kurulum2fa?this.setState({otpErr:'Yedek kodlar kurulumdan sonra Profil › Güvenlik’te üretilir.'}):this.setState({backup:!s.backup,code:'',otpErr:''}),altLabel:s.kurulum2fa?'Yedek kod yok (önce kur)':s.backup?'Uygulamadaki kodu kullan':'Yedek kod kullan'},
      fg:{form:!s.sent,sent:s.sent,send:sendForgot,key:enter(sendForgot),
        intro:'Hesabının e-postasını yaz; 6 haneli sıfırlama kodu gönderelim.', hasErr:!s.sent&&!!s.err, err:s.err, sendLabel:s.fgGonderiyor?'Gönderiliyor…':'Kod gönder',
        title:s.fgTamam?'Şifren değişti':'E-postanı kontrol et',
        msg:s.fgTamam?'Yeni şifrenle giriş yapabilirsin. Açık oturumların kapatıldı; iki adımlı doğrulama açıksa kod yine sorulur.':s.email.trim()+' adresi bu panelde kayıtlıysa 6 haneli kod birkaç dakika içinde gelir. Kodu ve yeni şifreni aşağıya yaz.',
        kodForm:!s.fgTamam, kod:s.fgKod||'', onKod:e=>this.setState({fgKod:String(e.target.value||'').replace(/\D/g,'').slice(0,6),fgHata:''}),
        yeni:s.fgYeni||'', onYeni:e=>this.setState({fgYeni:e.target.value,fgHata:''}), yeni2:s.fgYeni2||'', onYeni2:e=>this.setState({fgYeni2:e.target.value,fgHata:''}),
        guc:s.fgYeni?(fgGuc.etiket+(fgGuc.ipucu?' · '+fgGuc.ipucu:'')):'En az 10 karakter; uzun ve çeşitli bir şifre seç.',
        kodBd:(s.fgE||{}).kod?'#CB272F':'#E8EAE5', yeniBd:(s.fgE||{}).yeni?'#CB272F':'#E8EAE5', yeni2Bd:(s.fgE||{}).yeni2||(s.fgYeni2&&s.fgYeni!==s.fgYeni2)?'#CB272F':'#E8EAE5',
        hata:s.fgHata||'', key2:enter(onayla), primary:onayla, primaryLabel:s.fgTamam?'Girişe dön':s.busy?'Değiştiriliyor…':'Şifreyi değiştir',
        resend:()=>{ if(resendLeft) return; this.setState({sent:false},()=>this.setState({sent:true})); sendForgot(); },resendLabel:resendLeft?'Yeniden gönder · '+resendLeft+' sn':'Yeniden gönder',rCur:resendLeft?'default':'pointer',rO:resendLeft?.5:1},
    };
  }
  render() { return <AdminLoginSablon v={kapsam(this)} />; }
}
