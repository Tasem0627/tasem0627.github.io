/** Cüzdan ve koleksiyon. Kişiye özel tek belge (db: data/users/<kimlik>/profil); db yoksa bu tarayıcıda saklanır.
 *  İlk okuma kesinleşmeden hiçbir şey yazılmaz: o ana kadar kazanılanlar "bekleyen" olarak eklenir. */
import {TOPLAM} from './skin.js';
const AD='kumhatti-kasa',BOS=()=>({n:0,p:2000,s:{},t:{},g:'',a:[],m:[0,0,0]});
const duz=d=>{ const o=BOS(); if(d&&typeof d==='object'){ o.n=Math.max(0,+d.n||0); o.p=Math.max(0,Math.min(9999999,Math.round(+d.p||0))); if(d.s&&typeof d.s==='object')for(const k in d.s){ const i=+k,v=+d.s[k]; if(Number.isInteger(i)&&i>=0&&i<TOPLAM&&v>0)o.s[i]=Math.min(999,Math.round(v)); } if(d.t&&typeof d.t==='object')for(const k in d.t){ const v=+d.t[k]; if(/^[a-z]{2,12}$/.test(k)&&Number.isInteger(v)&&v>=0&&v<TOPLAM)o.t[k]=v; } o.g=typeof d.g==='string'?d.g.slice(0,10):''; o.a=Array.isArray(d.a)?d.a.filter(Number.isInteger).slice(0,5):[]; o.m=Array.isArray(d.m)?[0,1,2].map(i=>Math.max(0,+d.m[i]||0)):[0,0,0]; } return o; };
export class Kayit{
 constructor(){ this.d=BOS(); this.hazir=false; this.kaynak=''; this.dinle=new Set(); this.ref=null; this.kid=''; this.bek=0; this.kirli=false; this.yaziyor=false; }
 haber(){ for(const f of this.dinle)try{ f(); }catch(e){ console.error(e); } }
 yerelOku(){ try{ return JSON.parse(localStorage.getItem(AD)||'null'); }catch{ return null; } }
 yerelYaz(){ try{ localStorage.setItem(AD,JSON.stringify({...this.d,k:this.kid})); }catch{} }
 async ac(){ const y=this.yerelOku(); if(y){ this.d=duz(y); this.haber(); } let db=null,id=null; try{ const c=window.KH_AG; if(c?.use){ const [a,u]=await Promise.all([c.use('db'),c.use('user')]); db=a; id=u?await u.id():null; } }catch{} if(!db||!id)return this.bitir(y,'yerel');
  this.kid=id; try{ this.ref=db.doc('data/users/'+id+'/profil'); }catch{ return this.bitir(y,'yerel'); } const benim=y&&y.k===id?duz(y):null; await new Promise(r=>{ let tamam=false; const son=(d,k)=>{ if(tamam)return; tamam=true; clearTimeout(z); this.bitir(d,k); r(); }; const z=setTimeout(()=>son(y,'yerel'),12000); this.birak=this.ref.onSnapshot(s=>{ if(s.metadata?.fromCache&&!tamam)return; if(!tamam){ const u=s.exists?duz(s.data()):null; son(u&&benim?(benim.n>u.n?benim:u):u||benim||(y&&!y.k?y:null),'hesap'); } else if(s.exists&&!s.metadata?.hasPendingWrites){ const u=duz(s.data()); if(u.n>this.d.n&&!this.kirli){ this.d=u; this.yerelYaz(); this.haber(); } } },()=>son(y,'yerel')); }); }
 bitir(d,k){ if(d)this.d=duz(d); this.kaynak=k; this.hazir=true; if(this.bek){ this.d.p=Math.max(0,this.d.p+this.bek); this.bek=0; this.yaz(); } this.haber(); }
 yaz(){ this.d.n++; this.yerelYaz(); this.haber(); if(this.kaynak!=='hesap')return; this.kirli=true; clearTimeout(this.z); this.z=setTimeout(()=>this.gonder(),1400); }
 async gonder(){ if(this.yaziyor||!this.kirli||!this.ref)return; this.yaziyor=true; this.kirli=false; try{ await this.ref.set(JSON.parse(JSON.stringify(this.d))); this.hata=0; }catch(e){ if(e?.code==='invalid_argument'||e?.code==='not_granted'||e?.code==='revoked'){ this.kaynak='yerel'; this.haber(); } else { this.kirli=true; this.hata=(this.hata||0)+1; if(this.hata<5)setTimeout(()=>this.gonder(),4000*this.hata); } } this.yaziyor=false; if(this.kirli&&!this.hata)this.gonder(); }
 get para(){ return this.d.p+this.bek; } set para(v){ const f=Math.round(v)-this.para; if(!f)return; if(!this.hazir){ this.bek+=f; this.haber(); return; } this.d.p=Math.max(0,Math.min(9999999,this.d.p+f)); this.yaz(); }
 harca(v){ if(!this.hazir||this.d.p<v)return false; this.para-=v; return true; }
 say(i){ return this.d.s[i]||0; } adet(){ return Object.keys(this.d.s).length; }
 ekle(i){ this.d.s[i]=(this.d.s[i]||0)+1; this.yaz(); } cikar(i){ if(!this.d.s[i])return false; if(--this.d.s[i]<=0){ delete this.d.s[i]; for(const k in this.d.t)if(this.d.t[k]===i)delete this.d.t[k]; } this.yaz(); return true; }
 tak(w,i){ if(i===null)delete this.d.t[w]; else this.d.t[w]=i; this.yaz(); } takili(w){ const i=this.d.t[w]; return i!==undefined&&this.d.s[i]?i:null; }
}
