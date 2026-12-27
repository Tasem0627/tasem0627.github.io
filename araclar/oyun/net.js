/** Oda bağlantısı: grup kodu, üyeler, olay halkası, lider seçimi.
 *  Bütün veri "presence" ile gider: böylece sayfayı yalnızca görüntüleyebilenler de oynar ve kaçan olay, halkada bir sonraki gönderimde yeniden gelir.
 *  Karşıdan gelen her şey güvenilmez veridir: sayılar sınırlanır, yazılar textContent ile basılır. */
import {TOPLAM} from './skin.js';
export const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',VER=5,ENCOK=5;
export const N=(v,a,b,d=0)=>{ v=+v; return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d; };
export const yazi=(s,n)=>typeof s==='string'?[...s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,'')].slice(0,n).join('').trim():'';
export const kodAyikla=s=>{ const t=String(s||'').toUpperCase(); const m=t.match(/(?:^|[^A-Z0-9])([A-HJKMNP-Z2-9]{5})(?![A-Z0-9])/g); if(m&&t.replace(/[^A-Z0-9]/g,'').length>5)return m[m.length-1].replace(/[^A-Z0-9]/g,''); return [...t].filter(c=>ABC.includes(c)).slice(0,5).join(''); };
export const yeniKod=()=>{ const a=new Uint32Array(5); crypto.getRandomValues(a); return [...a].map(v=>ABC[v%ABC.length]).join(''); };
const AC=Math.PI*2; const acFark=d=>{ d%=AC; return d>Math.PI?d-AC:d<-Math.PI?d+AC:d; };
/** zaman damgalı durumlar arasında ara değerleme. ac: açı olan sıralar, hiz: [konum sırası, hız sırası] çiftleri */
export class Tampon{ constructor(ac=[],hiz=[],sicra=4){ this.a=[]; this.ac=ac; this.hiz=hiz; this.sicra=sicra; this.o=null; }
 sil(){ this.a.length=0; }
 ekle(t,v){ const a=this.a,s=a[a.length-1]; if(s&&t<=s.t)return; if(s&&this.sicra&&Math.hypot(v[0]-s.v[0],v[2]-s.v[2])>this.sicra)a.length=0; a.push({t,v}); if(a.length>24)a.shift(); }
 al(t){ const a=this.a,n=a.length; if(!n)return null; const o=this.o||(this.o=[]); if(t<=a[0].t){ for(let k=0;k<a[0].v.length;k++)o[k]=a[0].v[k]; return o; } for(let i=n-1;i>=0;i--)if(a[i].t<=t){ const p=a[i],q=a[i+1]; if(!q){ const e=Math.min(.22,(t-p.t)/1000); for(let k=0;k<p.v.length;k++)o[k]=p.v[k]; for(const [x,h] of this.hiz)o[x]+=p.v[h]*e; return o; } const u=(t-p.t)/(q.t-p.t); for(let k=0;k<p.v.length;k++)o[k]=p.v[k]+(this.ac.includes(k)?acFark(q.v[k]-p.v[k]):q.v[k]-p.v[k])*u; return o; } return null; } }
/** karşı tarafın saatini bizimkine bağlar; gecikme dalgalanmasına göre tampon süresini ayarlar */
export class Saat{ constructor(){ this.fark=null; this.dal=30; this.son=0; }
 gel(t,now){ const d=now-t; if(this.fark===null||d<this.fark-1500||d>this.fark+4000){ this.fark=d; this.dal=30; } else { this.fark=Math.min(d,this.fark+(now-this.son)*.004); this.dal=Math.max(this.dal*Math.exp(-(now-this.son)/6000),d-this.fark); } this.son=now; }
 simdi(now){ return this.fark===null?0:now-this.fark-Math.min(280,Math.max(95,70+this.dal*1.05)); } }
/** Sayfanın oda yetkisi ve herkesin ortak salonu (maç ilanları, genel sohbet, çevrimiçi sayısı) */
export class Baglanti{
 constructor(){ this.r=null; this.hal='bekle'; this.neden=''; this.dinle=new Set(); this.ben_={}; }
 haber(){ for(const f of this.dinle)try{ f(); }catch(e){ console.error(e); } }
 ac(){ return this.ac_||(this.ac_=(async()=>{ let r=null; try{ r=await window.KH_AG?.use?.('room'); }catch{} if(!r){ this.hal='yok'; this.haber(); return false; } this.r=r; this.hal=r.connected()?'hazir':'bekle'; const kapan=e=>{ this.hal='yok'; this.neden=e?.code||''; this.haber(); }; r.onConnection(c=>{ if(this.hal!=='yok'){ this.hal=c?'hazir':'bekle'; this.haber(); } },kapan); r.onPeers(()=>this.haber(),()=>{}); this.haber(); return true; })()); }
 async bagliBekle(ms=9000){ if(!await this.ac())return false; return !!await bekle(()=>this.r.connected()||this.hal==='yok',ms)&&this.hal!=='yok'; }
 /** ortak salondaki kendi durumumuz: yalnızca değişince gönderilir */
 yaz(p){ Object.assign(this.ben_,p); const j=JSON.stringify(this.ben_); if(j===this.son_||!this.r)return; this.son_=j; this.r.presence({kh:{v:VER,...this.ben_}}).catch(()=>{}); }
 herkes(){ if(!this.r)return []; const o=[]; for(const p of this.r.peers()){ const k=p.presence?.kh; if(p.sameTab||p.kind==='agent'||!k||typeof k!=='object'||k.v!==VER)continue; o.push([p.peer,k]); } return o; }
 ilanlar(){ const m=new Map(); for(const [,k] of this.herkes()){ const c=k.mc; if(!c||typeof c!=='object')continue; const kod=kodAyikla(c.c); if(kod.length!==5)continue; m.set(kod,{c:kod,h:yazi(c.h,12),a:[N(c.a?.[0],0,9),N(c.a?.[1],0,9)],p:c.p==='t'?'t':'o',r:N(c.r,0,99),n:yazi(k.n,16)}); } return [...m.values()]; } }
export const bekle=async(f,ms,ar=60)=>{ const t=performance.now(); while(performance.now()-t<ms){ const v=f(); if(v)return v; await new Promise(r=>setTimeout(r,ar)); } return f(); };
/** Bir odadaki oturum. Lider: oyunu yayımlayan en yeni çağdaki kişi; yoksa odaya en önce giren. Sekmesi gizli olan lider olamaz. */
export class Oturum{
 constructor(B){ this.B=B; this.oda=null; this.ad=''; this.uye=new Map(); this.ben=''; this.ord=0; this.olaylar=[]; this.eid=0; this.durum=()=>({}); this.kirli=true; this.sonG=0; this.lider=''; this.gizli=false; this.dinle={}; this.cag=0; this.canli=false; this.enc=ENCOK; this.yerel=false; /** beklerken doğru dönerse girişten vazgeçilir */ this.vazgec=null; }
 /** bağlantısız oturum: tek kişi, lider kendisi */
 yerelAc(){ this.cik(); this.yerel=true; this.ben=this.lider='ben'; this.ord=0; }
 es(R=this.oda){ return R?R.peers().filter(p=>!p.sameTab&&p.kind!=='agent'&&p.presence&&p.presence.v):[]; }
 /** kur: yeni oda; sart: içeride biri yoksa hata; enc: en çok kişi. Hatalar: baglanti, yogun, cakisma, yok, dolu, surum */
 async gir(ad,{kur=false,sart=false,enc=ENCOK,sure=7000}={}){ if(!await this.B.bagliBekle())throw Error('baglanti'); await this.cik(); let R; try{ R=await this.B.r.join(ad); }catch(e){ throw Error(e?.code==='limit_reached'?'yogun':'baglanti'); }
  await bekle(()=>R.peers().some(p=>p.sameTab),4000); let E=await bekle(()=>{ const e=this.es(R); return e.length?e:this.vazgec?.()?'x':null; },kur?700:sure); if(E==='x')E=null; if(kur?E:sart&&!E){ await R.leave().catch(()=>{}); throw Error(kur?'cakisma':'yok'); }
  if(!kur&&E){ await new Promise(r=>setTimeout(r,500)); const e=this.es(R); if(e.some(p=>p.presence.v!==VER)){ await R.leave().catch(()=>{}); throw Error('surum'); } if(e.length>=enc){ await R.leave().catch(()=>{}); throw Error('dolu'); } this.ord=1+Math.max(0,...e.map(p=>N(p.presence.o,0,1e6))); } else this.ord=kur?0:50+Math.random()*900|0;
  this.enc=enc; this.oda=R; this.ad=ad; this.ben=R.peers().find(p=>p.sameTab)?.peer||''; this.uye.clear(); this.olaylar=[]; this.lider=''; this.cag=0; this.kirli=true; R.onConnection(()=>this.dinle.hal?.(),e=>{ if(this.oda===R)this.dinle.koptu?.(e?.code); }); this.tik(performance.now(),true); }
 async cik(){ const R=this.oda; this.oda=null; this.yerel=false; this.ad=''; this.uye.clear(); this.olaylar=[]; this.lider=''; if(R)await R.leave().catch(()=>{}); }
 olay(...a){ const e=[++this.eid,...a]; if(this.yerel)return e; this.olaylar.push({t:performance.now(),e}); this.kirli=true; return e; }
 bagli(){ return this.yerel||!!this.oda&&this.oda.connected(); }
 tik(now,hemen){ const R=this.oda; if(!R)return; const ps=R.peers(),var_=new Set(); if(!this.ben)this.ben=ps.find(p=>p.sameTab)?.peer||'';
  for(const p of ps){ if(p.sameTab||p.kind==='agent')continue; const r=p.presence; if(!r||r.v!==VER)continue; var_.add(p.peer); let u=this.uye.get(p.peer); if(!u){ if(this.uye.size>=this.enc-1)continue; u={peer:p.peer,n:'',o:0,z:false,q:0,k:[0,0],hp:0,ar:0,w:1,fl:0,g:null,ham:null,son:-1,saat:new Saat(),tam:new Tampon([3,4],[[0,5],[2,6]]),ilk:now}; this.uye.set(p.peer,u); this.oku(u,r,now,true); this.dinle.geldi?.(u); } else if(u.ham!==r)this.oku(u,r,now,false); if(this.oda!==R)return; }
  if(R.connected())for(const [k,u] of this.uye)if(!var_.has(k)){ this.uye.delete(k); this.dinle.gitti?.(u); }
  if(this.oda!==R)return; this.sec(); this.gonder(now,hemen); }
 oku(u,r,now,ilk){ u.ham=r; u.n=yazi(r.n,16)||'Oyuncu'; u.o=N(r.o,0,1e6); u.z=!!r.z; u.q=N(r.q,0,1e9); u.g=r.g&&typeof r.g==='object'?r.g:null; if(Array.isArray(r.k))u.k=[N(r.k[0],0,9999),N(r.k[1],0,9999)]; const s=r.s; if(Array.isArray(s)&&s.length>=12){ const t=N(s[0],0,1e12); if(t!==u.t){ u.t=t; u.saat.gel(t,now); u.hp=N(s[10],0,100); u.ar=N(s[11],0,100); u.fl=N(s[8],0,4095)|0; u.w=N(s[9],0,31)|0; u.bo=N(s[12],-1,TOPLAM-1,-1)|0; u.tam.ekle(t,[N(s[1],-9000,9000)/100,N(s[2],-500,3000)/100,N(s[3],-9000,9000)/100,N(s[4],-1e5,1e5)/1000,N(s[5],-1600,1600)/1000,N(s[6],-1500,1500)/100,N(s[7],-1500,1500)/100]); } }
  this.dinle.oku?.(u,r,ilk);
  if(Array.isArray(r.e)){ const son=u.son; for(const e of r.e.slice(0,72))if(Array.isArray(e)&&e[0]>son){ u.son=Math.max(u.son,e[0]); if(!ilk)try{ this.dinle.olay?.(u,e); }catch(x){ console.error(x); } } } }
 sec(){ const L=[{peer:this.ben,o:this.ord,z:this.gizli,g:this.lider===this.ben&&!this.gizli&&this.cag?{ep:this.cag}:null},...this.uye.values()].filter(u=>!u.z); if(!L.length)return; const g=L.filter(u=>u.g); const s=(g.length?g:L).sort((a,b)=>(g.length?N(b.g.ep,0,1e9)-N(a.g.ep,0,1e9):0)||a.o-b.o||(a.peer<b.peer?-1:1))[0].peer; if(s!==this.lider){ const e=this.lider; this.lider=s; this.kirli=true; this.dinle.lider?.(s,e); } }
 get liderim(){ return this.yerel||!!this.oda&&!!this.ben&&this.lider===this.ben; }
 /** devralırken: ortalıktaki en yeni oyun durumu */
 enYeni(){ let b=null; for(const u of this.uye.values())if(u.g&&(!b||N(u.g.ep,0,1e9)>N(b.ep,0,1e9)))b=u.g; return b; }
 gonder(now,hemen){ if(!this.oda)return; const c=this.canli?46:260; if(!hemen&&(now-this.sonG<c||!this.canli&&!this.kirli))return; this.sonG=now; this.kirli=false; while(this.olaylar.length&&(now-this.olaylar[0].t>1800||this.olaylar.length>56))this.olaylar.shift(); const d={v:VER,o:this.ord,z:this.gizli?1:0,...this.durum(),e:this.olaylar.map(x=>x.e)}; let j=JSON.stringify(d); while(j.length>3450&&d.e.length>4){ d.e=d.e.slice(Math.ceil(d.e.length/5)); j=JSON.stringify(d); } this.boy=j.length; if(this.olaylar.length)this.kirli=true; this.oda.presence(d).catch(()=>{}); }
}
