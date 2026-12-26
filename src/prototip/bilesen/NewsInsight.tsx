// @ts-nocheck
/* eslint-disable */
/* Kaynak: NewsInsight.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. Çıktı alanları prototiple aynı. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import NewsInsightSablon from "../sablon/NewsInsight";
import { basHarf, hataMetni, renkSec, zamanKisa } from "../veri/canli";

const ARALIK={'1':'24s','7':'7g','30':'30g','all':'tum'};
const KAYNAK=[['Arama motorları','arama'],['Doğrudan','dogrudan'],['Sosyal medya','sosyal'],['Anlık bildirim','bildirim'],['Diğer','diger']];
const dkSn=sn=>{ if(sn==null||!isFinite(sn)) return '—'; sn=Math.round(sn); return Math.floor(sn/60)+':'+String(sn%60).padStart(2,'0'); };

export default class NewsInsight extends DCLogic {
  state = { rng:'7', q:'', cf:'Tümü', ic:{}, kisi:{} };
  ini(n){ return basHarf(n); }
  componentDidMount(){ this.bitti=false; this.getir(); }
  componentDidUpdate(pp,ps){ if(pp.view!==this.props.view||pp.rid!==this.props.rid||ps.rng!==this.state.rng) this.getir(); }
  componentWillUnmount(){ this.bitti=true; clearTimeout(this.__ara); }
  /* ── GERÇEK: istatistik (admin_haber_icgoru_panel) ve beğenen/kaydeden listeleri (admin_haber_okurlari) ── */
  getir(){ const {view,rid,api}=this.props; if(!rid||!api||!api.rpc) return;
    if(view==='newsStats'){ const a=ARALIK[this.state.rng], k=rid+'|'+a; if(this.state.ic[k]) return;
      api.rpc('admin_haber_icgoru_panel',{p_id:rid,p_aralik:a}).then(v=>{ if(!this.bitti) this.setState(s=>({ic:{...s.ic,[k]:v||{}}})); },e=>api.toast('error','İstatistik alınamadı',hataMetni(e))); }
    if(view==='newsLikes'||view==='newsSaves') this.kisiler(); }
  kisiler(){ const {view,rid,api}=this.props, tur=view==='newsLikes'?'begeni':'kayit', q=this.state.q.trim(), k=rid+'|'+tur+'|'+q;
    if(this.state.kisi[k]) return;
    api.rpc('admin_haber_okurlari',{p_id:rid,p_tur:tur,p_ara:q||null,p_limit:60,p_offset:0}).then(v=>{ if(!this.bitti) this.setState(s=>({kisi:{...s.kisi,[k]:v||{}}})); },e=>api.toast('error','Liste alınamadı',hataMetni(e))); }
  renderVals(){
    const {db,api,view,rid}=this.props; if(!db||!api) return {};
    const s=this.state, n=db.news.find(x=>x.id===rid)||{}, dt=(db.haberDetay||{})[rid]||{}, st=dt.stats||{}, tp=db.topics.find(t=>t.id===n.topic)||{};
    const fmt=x=>Number(x||0).toLocaleString('tr-TR');
    const cs=dt.comments||[];
    const likes=Number(st.begeni||0), saves=Number(st.kaydedilen||0), v=Number(st.goruntulenme??n.views??0);
    /* 59: beğenen ve kaydeden listeleri (okur adı, e-posta) yalnız tam kapsamlı istatistik izniyle; yazar kendi haberinde sayıları ve okunmayı görür */
    const listeIzni=!!(api.izin&&api.izin('istatistik.gor'));
    const T=[['newsStats','Okunma',fmt(v)],...(listeIzni?[['newsLikes','Beğeniler',fmt(likes)],['newsSaves','Kaydedenler',fmt(saves)]]:[]),['newsComments','Yorumlar',String(dt.commentTotal??cs.length)]];
    const out={title:n.title||'Yükleniyor…',sub:(tp.name||n.topicName||'—')+' · '+(n.date||''),cover:n.cover||tp.cover||'',openNews:()=>api.go('newsDetail',rid),
      tabs:T.map(([k,label,c])=>({label,n:c,bg:view===k?'var(--kb-ana, #163300)':'transparent',fg:view===k?'#fff':'var(--kb-ana, #163300)',pick:()=>api.go(k,rid)})),
      isStats:view==='newsStats',isList:view==='newsLikes'||view==='newsSaves',isComments:view==='newsComments'};
    if(out.isStats){ const a=ARALIK[s.rng], I=s.ic[rid+'|'+a], oz=(I&&I.ozet)||{}, on=I&&I.onceki, seri=((I&&I.seri)||[]).map(x=>({t:x.t,n:Number(x.n||0)}));
      const arr=seri.length>1?seri.map(x=>x.n):[seri[0]?seri[0].n:0,seri[0]?seri[0].n:0], N=arr.length, mx=Math.max(1,...arr), pts=arr.map((y,i)=>[(i/(N-1))*600,190-(y/mx)*170]); const line='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L');
      const etiket=t=>{ const d=new Date(t); if(isNaN(d)) return ''; if(I&&I.adim==='saat') return d.toLocaleTimeString('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'}); return d.toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul',day:'numeric',month:'short'}); };
      const ticks=seri.length?[0,Math.round((seri.length-1)/3),Math.round((seri.length-1)*2/3),seri.length-1].filter((x,i,a)=>a.indexOf(x)===i).map((i,j,a)=>j===a.length-1&&a.length>1?(I.adim==='saat'?'Şimdi':'Bugün'):etiket(seri[i].t)):['…'];
      out.chart={line,area:line+' L600 200 L0 200 Z',ticks};
      out.rngLabel={'1':'24 saat','7':'7 gün','30':'30 gün','all':'Yayından beri'}[s.rng]; out.rngs=[['1','24 saat'],['7','7 gün'],['30','30 gün'],['all','Tüm zamanlar']].map(([k,label])=>({label,bg:s.rng===k?'var(--kb-ana, #163300)':'transparent',fg:s.rng===k?'#fff':'var(--kb-ana, #163300)',pick:()=>this.setState({rng:k})}));
      const ok=Number(oz.okuma||0), tek=Number(oz.tekil||0), sr=(I&&I.sure)||{}, olc=Number(sr.olcum||0);
      const fark=(a,b)=>{ if(!on||b==null||!(Number(b)>0)) return ''; const p=(Number(a)-Number(b))/Number(b)*100; return (p>=0?'↑ ':'↓ ')+Math.abs(Math.round(p))+'% önceki döneme göre'; };
      const sureFark=(()=>{ if(!on||on.ort_sure==null||oz.ort_sure==null) return s.rng==='all'?'Genel':'—'; const f=Number(oz.ort_sure)-Number(on.ort_sure); return (f>=0?'↑ ':'↓ ')+Math.abs(f)+' sn'; })();
      out.kpis=!I?[['Okunma','…',''],['Tekil okuyucu','…',''],['Ort. okuma süresi','…',''],['Uzun okuyan (3 dk+)','…','']].map(([k,vv,d])=>({k,v:vv,d}))
        :[['Okunma',fmt(ok),fark(ok,on&&on.okuma)],['Tekil okuyucu',fmt(tek),ok?'%'+Math.round(tek/ok*100)+' tekil':'%0 tekil'],['Ort. okuma süresi',dkSn(oz.ort_sure),sureFark],['Uzun okuyan (3 dk+)',olc?'%'+Math.round(Number(sr.tam||0)/olc*100):'—',olc?fmt(olc)+' ölçülen okuma':'Süre ölçümü yok']].map(([k,vv,d])=>({k,v:vv,d}));
      const B=(title,rows,c,toplam)=>({title,rows:rows.map(([k,x])=>{ const p=toplam>0?Math.round(Number(x||0)/toplam*100):0; return {k,v:'%'+p+' · '+fmt(x),w:p+'%',c}; })});
      const ky=(I&&I.kaynak)||{}, kyT=KAYNAK.reduce((t,[,k])=>t+Number(ky[k]||0),0);
      const ch=(I&&I.cihaz)||{}, chT=['mobil','masaustu','tablet','uygulama'].reduce((t,k)=>t+Number(ch[k]||0),0);
      const M=window.TR_MAP, ilAd=p=>((M&&M.cities||[]).find(c=>c.p===Number(p))||{}).n||('İl '+p);
      const il=(I&&I.iller)||[], ilT=Number((I&&I.il_konumlu)||0), ilUst=il.slice(0,4), ilD=Math.max(0,ilT-ilUst.reduce((t,x)=>t+Number(x.n),0));
      out.breakdowns=[B('Nereden geldiler',KAYNAK.map(([ad,k])=>[ad,ky[k]||0]).sort((a,b)=>b[1]-a[1]),'var(--kb-ana, #163300)',kyT),
        B('Cihaz',[['Mobil',ch.mobil],['Uygulama',ch.uygulama],['Masaüstü',ch.masaustu],['Tablet',ch.tablet]],'var(--kb-vurgu, #9FE870)',chT),
        B('Şehirler',ilT?[...ilUst.map(x=>[ilAd(x.plaka),x.n]),...(ilD>0?[['Diğer',ilD]]:[])]:[['İl bilgisi yok',0]],'#A0E1E1',ilT),
        B('Ne kadar okundu',[['30 sn altı',sr.kisa],['30 sn – 1 dk',sr.orta],['1 – 3 dk',sr.uzun],['3 dk üstü',sr.tam]],'#FFC091',olc)];
    }
    if(out.isList){ const isL=view==='newsLikes', tur=isL?'begeni':'kayit', q=s.q.trim(), R=s.kisi[rid+'|'+tur+'|'+q]||s.kisi[rid+'|'+tur+'|'], total=isL?likes:saves;
      const satir=(R&&R.satirlar)||[];
      out.people=satir.map(p=>{ const ad=p.display_name||p.username||'Okur'; return {id:p.id,name:ad,email:p.email||'',city:p.sehir||'',color:renkSec(p.id),l:this.ini(ad),sub:(p.email?p.email+' · ':'')+(p.sehir||'—'),time:zamanKisa(p.zaman)+(/^(Şimdi|Dün)$/.test(zamanKisa(p.zaman))?'':' önce'),cur:'pointer',open:()=>api.go('userDetail',p.id),verb:''}; });
      out.noPeople=!!R&&!out.people.length; out.q=s.q; out.onQ=e=>{ const q2=e.target.value; this.setState({q:q2}); clearTimeout(this.__ara); this.__ara=setTimeout(()=>this.kisiler(),300); };
      out.listNote=fmt(Number((R&&R.toplam)??total))+(isL?' kişi beğendi':' kişi kaydetti')+(Number((R&&R.bulunan)||0)>60?' · ilk 60 gösteriliyor':'');
    }
    if(out.isComments){ const CF=['Tümü','Onaylı','Bekliyor','Spam'], DB={Onaylı:'approved',Bekliyor:'pending',Spam:'spam'};
      const tone={Onaylı:['var(--kb-basari-zemin, #E2F6D5)','var(--kb-basari-yazi, #163300)'],Bekliyor:['#FFF1D1','#6B4500'],Spam:['#FBE6E7','#A11F26'],Gizli:['var(--kb-notr, #EDF0EA)','#454745']}, ad={approved:'Onaylı',pending:'Bekliyor',spam:'Spam',rejected:'Gizli',deleted:'Gizli'};
      out.cf=CF.map(f=>({label:f,n:f==='Tümü'?cs.length:cs.filter(c=>c.status===DB[f]).length,bd:s.cf===f?'var(--kb-ana, #163300)':'#E8EAE5',bg:s.cf===f?'var(--kb-ana, #163300)':'#fff',fg:s.cf===f?'#fff':'var(--kb-ana, #163300)',pick:()=>this.setState({cf:f})}));
      const list=cs.filter(c=>s.cf==='Tümü'||c.status===DB[s.cf]);
      out.noComments=!list.length;
      const yerel=(id,p)=>api.setDb('haberDetay',hd=>({...hd,[rid]:{...hd[rid],comments:p(hd[rid].comments)}}));
      out.comments=list.map(c=>{ const etk=ad[c.status]||'Gizli', [b,fg]=tone[etk]||tone.Gizli;
        return {...c,status:etk,name:c.userName,l:this.ini(c.userName),color:c.color,sBg:b,sFg:fg,canApprove:c.status!=='approved',openUser:()=>{},
          approve:async()=>{ yerel(c.id,a=>a.map(x=>x.id===c.id?{...x,status:'approved'}:x)); try{ await api.rpc('moderate_comment',{p_comment_id:c.id,p_status:'approved'}); api.toast('success','Yorum onaylandı'); }catch(e){ api.toast('error','Onaylanamadı',hataMetni(e)); api.yenile(); } },
          del:()=>api.confirm('Yorum silinsin mi?','','Sil',async()=>{ yerel(c.id,a=>a.filter(x=>x.id!==c.id)); try{ await api.rpc('delete_article_comment',{p_comment_id:c.id}); api.toast('success','Yorum silindi'); }catch(e){ api.toast('error','Silinemedi',hataMetni(e)); api.yenile(); } })}; });
    }
    return out;
  }
  render() { return <NewsInsightSablon v={kapsam(this)} />; }
}
