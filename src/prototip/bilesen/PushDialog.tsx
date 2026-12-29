// @ts-nocheck
/* eslint-disable */
/* Kaynak: PushDialog.dc.html (prototip mantığı). Gerçek veriye uyarlanan yerler
   "GERÇEK:" yorumuyla işaretli. */
"use client";
import React from "react";
import { DCLogic, kapsam } from "../dc";
import PushDialogSablon from "../sablon/PushDialog";
import { supabaseBrowser } from "@/lib/supabase/client";
import { rpc } from "../veri/canli";

/* GERÇEK: şehir listesi (bildirim kitlesi kimlikle gider) — bir kez */
let SEHIRLER=null;
const sehirler=()=>SEHIRLER||(SEHIRLER=rpc(supabaseBrowser(),'admin_sehir_liste').then(v=>(v||[]).filter(x=>x.is_domestic)).catch(e=>{ SEHIRLER=null; throw e; }));

export default class PushDialog extends DCLogic {
  state = { title:null, body:null, aud:'all', cats:null, cities:null, plats:['ios','android','web'], pa:null, err:{}, est:null, estSebep:null, estK:'' };
  /* GERÇEK: kitle sunucu biçiminde (kategori/şehir kimlikleri, platform) */
  async kitle(){ const s=this.state, n=this.props.n||{}, k={}; const cats=s.cats||[n.topic].filter(Boolean), cities=s.cities||[n.city].filter(Boolean);
    if(s.aud==='cat') k.kategori=cats; if(s.aud==='city'){ const L=await sehirler(), ad=x=>String(x).toLocaleLowerCase('tr'); const yok=cities.filter(c=>!L.some(x=>ad(x.name)===ad(c))); if(yok.length) throw new Error('Şehir bulunamadı: '+yok.join(', ')); k.sehir=cities.map(c=>L.find(x=>ad(x.name)===ad(c)).id); }
    if(s.plats.length<3) k.platform=s.plats; return k; }
  componentDidUpdate(){ const s=this.state, n=this.props.n; if(!n||!n.id) return; const key=JSON.stringify([n.id,s.aud,s.cats,s.cities,s.plats]); if(key===s.estK) return;
    /* 66: gönderimle aynı sayım (admin_bildirim_tahmini: kategori süzgeci, günlük sınır, platform anahtarı, aynı haberi alan cihaz) ve sıfırsa sebebi */
    this.setState({estK:key}); clearTimeout(this.__t); this.__t=setTimeout(async()=>{ try{ const v=await rpc(supabaseBrowser(),'admin_bildirim_tahmini',{p:{haber:n.id,kitle:await this.kitle()}}); const x=Number(v&&v.hedef); if(this.state.estK===key) this.setState({est:isFinite(x)?x:null,estSebep:(v&&typeof v.sebep==='string'&&v.sebep)||null}); }catch(e){ if(this.state.estK===key) this.setState({est:null,estSebep:null}); } },400); }
  componentDidMount(){ /* GERÇEK (yama 316): seçim listesi veritabanındaki illerden (koddaki hazır liste yok) */ sehirler().then(l=>this.setState({sh:l}),()=>this.setState({sh:[]})); this.componentDidUpdate(); }
  componentWillUnmount(){ clearTimeout(this.__t); }
  renderVals(){
    const {db,n}=this.props, s=this.state; if(!db||!n) return {stats:[],auds:[],chips:[],plats:[],pa:{open:false,rows:[]}};
    const site=db.settings.siteName||'', tDef=String((n.breaking?'Son dakika: ':'')+(n.title||'')).slice(0,65), bDef=String(n.spot||'').slice(0,140);
    const title=s.title!=null?s.title:tDef, body=s.body!=null?s.body:bDef;
    const cats=s.cats||[n.topic].filter(Boolean), cities=s.cities||[n.city].filter(Boolean), aud=s.aud;
    /* GERÇEK: ulaşacak cihaz sunucudan (66: admin_bildirim_tahmini, gönderimle aynı sayım); açılma oranı uydurulmaz */
    const est=s.est, fm=x=>x>=1e4?(x/1e3).toFixed(0)+' B':Number(x).toLocaleString('tr-TR');
    const sent=(((db.haberDetay||{})[n.id]||{}).pushes||[]).length;
    const tname=id=>{ const t=db.topics.find(x=>x.id===id); if(!t) return id; const p=t.parent&&db.topics.find(x=>x.id===t.parent); return (p?p.name+' › ':'')+t.name; };
    const chips=aud==='cat'?cats.map(id=>({name:tname(id),remove:()=>this.setState({cats:cats.filter(x=>x!==id)})})):cities.map(c=>({name:c,remove:()=>this.setState({cities:cities.filter(x=>x!==c)})}));
    const target=aud==='all'?'Herkes':aud==='cat'?'Kategori: '+cats.map(tname).join(', '):'Şehir: '+cities.join(', ');
    const p=s.pa, isC=p&&p.kind==='cat', q=p?(p.q||'').trim().toLocaleLowerCase('tr'):'', cur=isC?cats:cities;
    const all=p?(isC?db.topics.map(t=>({id:t.id,name:tname(t.id)})):(s.sh||[]).map(x=>({id:x.name,name:x.name}))):[];
    const rows=all.filter(r=>!q||r.name.toLocaleLowerCase('tr').includes(q)).map(r=>{ const on=cur.includes(r.id); return {name:r.name,bg:on?'var(--kb-acik, #F2FAEC)':'transparent',bd:on?'var(--kb-ana, #163300)':'#A8ACA4',cb:on?'var(--kb-ana, #163300)':'#fff',o:on?1:0,pick:()=>this.setState(isC?{cats:on?cats.filter(x=>x!==r.id):[...cats,r.id],err:{},pickHata:null}:{cities:on?cities.filter(x=>x!==r.id):[...cities,r.id],err:{},pickHata:null})}; });
    const noSel=aud!=='all'&&!chips.length;
    return { site, ini:site.slice(0,1), sub:sent?'Bu haber için daha önce '+sent+' bildirim gönderildi.':'Bildirime dokunan okur doğrudan bu habere gider.',
      pvTitle:title.trim()||'Bildirim başlığı', pvBody:body.trim()||'Mesaj yazınca burada görünür.',
      stats:[[noSel||!s.plats.length||est==null?'—':'≈ '+fm(est),'Ulaşacak cihaz','var(--kb-yumusak, #E2F6D5)'],[s.plats.length?s.plats.length+' platform':'—','Platform','var(--kb-notr-acik, #F6F7F4)'],[aud==='all'?'Herkes':chips.length+(aud==='cat'?' kategori':' şehir'),'Hedef','var(--kb-notr-acik, #F6F7F4)']].map(([v,k,bg])=>({v,k,bg})),
      title, body, onTitle:e=>this.setState({title:e.target.value,err:{}}), onBody:e=>this.setState({body:e.target.value}), titleN:title.length+' / 65', titleNC:title.length>=65?'#6B4E00':'#6A6C6A', bodyN:body.length+' / 140', titleBd:s.err.title?'#CB272F':'#C9CCC5', titleErr:!!s.err.title,
      auds:[['all','Herkes'],['cat','Kategori'],...((s.sh||[]).length||aud==='city'?[['city','Şehir']]:[])].map(([v,label])=>({label,bg:aud===v?'var(--kb-ana, #163300)':'transparent',fg:aud===v?'#fff':'var(--kb-ana, #163300)',pick:()=>this.setState({aud:v,err:{},pickHata:null})})),
      hasPick:aud!=='all', chips, pickLabel:aud==='cat'?'+ Kategori seç':'+ Şehir seç', openPick:()=>this.setState(aud==='city'?{sp:true}:{pa:{kind:aud,q:''}}),
      /* 51: şehir seçimi panelin ortak şehir penceresinde (yalnız Türkiye'nin illeri: bildirim kitlesi il bazlı) */
      sp:{open:!!s.sp,deger:cities,degis:ad=>this.setState({cities:ad,err:{},pickHata:null}),kapat:()=>this.setState({sp:false})}, pickErr:!!s.err.pick&&(noSel||!!s.pickHata), pickErrTxt:s.pickHata||(aud==='cat'?'En az bir kategori seç.':'En az bir şehir seç.'),
      sebep:!noSel&&s.plats.length&&s.estSebep&&(s.est===0||s.est==null)?s.estSebep:null,
      plats:[['ios','iOS'],['android','Android'],['web','Web']].map(([id,label])=>{ const on=s.plats.includes(id); return {id,on,label,ring:on?'var(--kb-ana, #163300)':'#E8EAE5',bg:on?'var(--kb-acik, #F2FAEC)':'#fff',op:on?1:.6,toggle:()=>this.setState({plats:on?s.plats.filter(x=>x!==id):[...s.plats,id],err:{}})}; }), platErr:!!s.err.plat&&!s.plats.length,
      pa:p?{open:true,title:isC?'Kategori seç':'Şehir seç',ph:isC?'Kategori ara':'İl ara',q:p.q,onQ:e=>this.setState({pa:{...p,q:e.target.value}}),rows,none:!rows.length,done:cur.length?cur.length+' seçildi · Tamam':'Tamam',close:e=>{ if(e&&e.stopPropagation) e.stopPropagation(); this.setState({pa:null}); }}:{open:false,rows:[]},
      close:()=>{ if(this.props.onClose) this.props.onClose(); }, stop:e=>e.stopPropagation(),
      send:()=>{ const err={}; if(!title.trim()) err.title=1; if(noSel) err.pick=1; if(!s.plats.length) err.plat=1; if(Object.keys(err).length) return this.setState({err}); if(this.props.onSend) this.kitle().then(kitle=>this.props.onSend({title:title.trim().slice(0,65),body:body.trim().slice(0,140),aud:target,target,plats:s.plats,est,kitle}),e=>this.setState({err:{pick:1},pickHata:String(e&&e.message||e)})); },
    };
  }
  render() { return <PushDialogSablon v={kapsam(this)} />; }
}
