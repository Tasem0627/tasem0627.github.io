/** Telefon ve tablet: cihazı tanır, dokunmatik tuşları koyar, oyunu yatay tutar. */
import {WPN} from './vm.js'; import {CIHAZ} from './cihaz.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sar=a=>Math.atan2(Math.sin(a),Math.cos(a));
export {CIHAZ};
const IK={ates:'<path d="M12 3c2.7 2.1 3.7 4.8 3.7 8.2V17H8.3v-5.8C8.3 7.800 9.300 5.100 12 3z"/><path d="M8.300 20.800h7.400"/>',nisan:'<circle cx="12" cy="12" r="6.500"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',zipla:'<path d="M5.500 11 12 4.500l6.500 6.500M12 5v10M6 20h12"/>',egil:'<path d="M5.500 9.500 12 16l6.500-6.500M12 15.500V4M6 20.500h12"/>',sarj:'<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.800 3.200v4.300h-4.300"/>',nabiz:'<path d="M2 12.500h4.700l2.500-7 4.600 13 2.700-6H22"/>',sohbet:'<path d="M4 5h16v11h-9.500L6 19.800V16H4z"/>',dur:'<path d="M8.700 5.500v13M15.300 5.500v13"/>',al:'<path d="M5 8.500h14L17.800 20H6.200zM8.600 8.500V7.200a3.400 3.400 0 0 1 6.800 0v1.300"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IK[k]}</svg>`,BAK=new Set(['ates','nisan','zipla','egil','sarj','nabiz']);
export class Dokunma{
 constructor(K){ this.K=K; const o=K.opt,$=K.$; for(const [k,d] of [['kon','oto'],['dsens',1],['yar',true],['oat',false],['tboy',1],['titre',true],['tam',true]])o[k]=K.LS.get(k,d);
  this.oto=CIHAZ.mobil; this.ac=false; this.yan=false; this.oyun=false; this.J={f:0,s:0,m:0,kos:false}; this.T=new Map(); this.yavas=1; this.yer=K.LS.get('tyer',{}); this.kok=$('kok'); this.e=$('dk'); this.B={}; this.kur(); this.bagla(); this.sec(); }
 // ---------- tuşları koy
 kur(){ const e=this.e,bt=(d,ad,ic,c)=>{ const b=document.createElement('button'); b.type='button'; b.tabIndex=-1; b.dataset.d=d; if(c)b.className=c; b.setAttribute('aria-label',ad); b.innerHTML=ic; return this.B[d]=b; },yap=(c,h)=>{ const q=document.createElement('div'); q.id=c; q.innerHTML=h||''; return q; };
  this.cu=yap('cub','<i></i>'); this.tp=this.cu.firstChild; const al=this.al=yap('alts','<div id="tcan"><b>100</b><small>can</small><i><u></u></i><em></em></div>'); for(const y of[1,2,3])al.append(bt('s'+y,'Silah '+y,'','sl')); al.append(bt('bomba','Bomba','Bomba','sl bo'));
  e.append(this.cu,al,bt('nabiz','Nabız',svg('nabiz')),bt('sarj','Şarjör','<b>30</b><small>90</small>'+svg('sarj')),bt('egil','Eğil',svg('egil')),bt('zipla','Zıpla',svg('zipla')),bt('nisan','Nişan al',svg('nisan')),bt('ates','Ateş',svg('ates')),bt('is','Bomba','<b></b><small>basılı tut</small>'),bt('al','Silah al',svg('al')+'<b>Silah al</b>'),bt('sohbet','Sohbet',svg('sohbet')),bt('dur','Durdur',svg('dur')));
  const ip=yap('tip','<span></span>'); e.append(ip); this.ip=ip; }
 bagla(){ const e=this.e; for(const n of['touchstart','touchmove'])e.addEventListener(n,q=>{ if(q.cancelable)q.preventDefault(); },{passive:false}); e.addEventListener('pointerdown',q=>this.bas(q)); addEventListener('pointermove',q=>{ if(this.T.has(q.pointerId))this.oyn(q); },true); for(const n of['pointerup','pointercancel'])addEventListener(n,q=>{ if(this.T.has(q.pointerId))this.kal(q); },true);
  // dokunmatik ekranlı bilgisayar: son kullanılan ne ise tuşlar ona göre
  if(!CIHAZ.mobil){ addEventListener('pointerdown',q=>{ const d=q.pointerType==='touch'; if(q.pointerType!=='pen'&&d!==this.oto){ this.oto=d; this.sec(); } },true); }
  document.addEventListener('gesturestart',q=>{ if(this.ac&&this.oyun)q.preventDefault(); });
  const y=()=>this.yon(); addEventListener('resize',y); addEventListener('orientationchange',()=>setTimeout(y,120)); document.addEventListener('fullscreenchange',()=>setTimeout(y,60)); addEventListener('focusout',()=>setTimeout(y,250)); }
 /** ayara ve cihaza göre dokunmatik tuşları aç ya da kapat */
 sec(){ const o=this.K.opt,a=o.kon==='dok'||o.kon==='oto'&&this.oto; if(a!==this.ac){ this.birak(); this.ac=a; } this.kok.classList.toggle('dok',a); this.kok.style.setProperty('--tb',o.tboy); this.goster(this.oyun); this.K.ui?.kontrolYaz(); }
 goster(b){ const ilk=b&&!this.oyun; this.oyun=b; this.e.hidden=!(b&&this.ac); this.yon(); if(this.e.hidden){ this.birak(); return; } this.yerlestir(); if(ilk){ const n=this.K.LS.get('tgor',0); if(n<2){ this.K.LS.set('tgor',n+1); this.e.classList.add('ilk'); clearTimeout(this.iT); this.iT=setTimeout(()=>this.e.classList.remove('ilk'),16000); } if(this.yan)this.cevir(); } }
 cevir(){ const c=this.K.$('cevir'); c.hidden=false; clearTimeout(this.cT); this.cT=setTimeout(()=>{ c.hidden=true; },2800); }
 // ---------- yön ve boy
 /** telefon dik tutuluyorsa oyun alanı yan çevrilir; telefon dönünce kendiliğinden düzelir */
 yon(){ if(document.activeElement?.matches?.('input[type=text]'))return; const k=this.kok,W=innerWidth,H=innerHeight,y=this.ac&&this.K.mod!=='menu'&&H>W*1.06; this.yan=y; k.classList.toggle('yan',y); k.style.width=y?H+'px':''; k.style.height=y?W+'px':''; if(!y)this.K.$('cevir').hidden=true; [this.W,this.H]=[k.clientWidth,k.clientHeight]; this.R=(this.cu.offsetWidth||116)/2; this.yerlestir(); this.K.boyut?.(); }
 nokta(q){ return this.yan?[q.clientY,innerWidth-q.clientX]:[q.clientX,q.clientY]; }
 /** tam ekran ve yatay kilit: yalnız destekleyen telefonlarda */
 tam(){ if(!this.ac||CIHAZ.ios||!this.K.opt.tam||document.fullscreenElement||!document.fullscreenEnabled)return; try{ document.documentElement.requestFullscreen({navigationUI:'hide'})?.then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{}); }catch{} }
 tamCik(){ try{ screen.orientation?.unlock?.(); if(document.fullscreenElement)document.exitFullscreen().catch(()=>{}); }catch{} }
 titre(ms){ if(this.ac&&this.K.opt.titre)try{ navigator.vibrate?.(ms); }catch{} }
 // ---------- parmaklar
 bas(q){ if(q.pointerType==='mouse'&&q.button)return; q.preventDefault(); if(this.dz)return this.dzBas(q); const K=this.K; K.sesAc(); const [x,y]=this.nokta(q),b=q.target.closest?.('[data-d]'),t={x,y,yol:0}; if(b){ t.d=b.dataset.d; t.b=b; t.bak=BAK.has(t.d); this.T.set(q.pointerId,t); b.classList.add('b'); this.tus(t.d,1); return; }
  if(!K.P.alive)t.d='izle'; else if(!this.cb&&x<this.W*.44&&y>this.H*.22){ const R=this.R,s=getComputedStyle(this.e); t.d='cub'; this.cb=t; t.mx=cl(x,(parseFloat(s.paddingLeft)||0)+R*.8,this.W); t.my=cl(y,R,this.H-(parseFloat(s.paddingBottom)||0)-R*.75); this.cuYer(t); this.cu.classList.add('v'); this.T.set(q.pointerId,t); this.cub(t); return; } else { t.d='bak'; t.bak=true; }
  this.T.set(q.pointerId,t); }
 oyn(q){ const t=this.T.get(q.pointerId),[x,y]=this.nokta(q),dx=x-t.x,dy=y-t.y; t.x=x; t.y=y; t.yol+=Math.hypot(dx,dy); if(t.d==='dz')this.dzOyn(t,dx,dy); else if(t.d==='cub')this.cub(t); else if(t.bak&&(!t.b||t.yol>8))this.bak(dx,dy); }
 kal(q){ const t=this.T.get(q.pointerId),ip=q.type==='pointercancel'; this.T.delete(q.pointerId); if(t.d==='dz')return this.dzKal(t); if(t.b){ t.b.classList.remove('b'); this.tus(t.d,0,ip); } else if(t.d==='cub')this.cuBos(); else if(t.d==='izle'&&!ip&&t.yol<16&&this.K.G.mac())this.K.mac.sonrakiIzle(1); }
 birak(){ for(const t of[...this.T.values()])if(t.b){ t.b.classList.remove('b'); this.tus(t.d,0,true); } this.T.clear(); this.cuBos(); if(this.of){ this.of=0; this.K.P.fire=false; } }
 // çubuk
 cuYer(t){ this.cu.style.left=t.mx+'px'; this.cu.style.top=t.my+'px'; } cuBos(){ this.cb=null; const J=this.J; J.f=J.s=J.m=0; J.kos=false; this.cu.style.left=this.cu.style.top=''; this.cu.classList.remove('v','kos'); this.tp.style.transform=''; }
 cub(t){ const R=this.R,J=this.J; let dx=t.x-t.mx,dy=t.y-t.my,L=Math.hypot(dx,dy)||1e-6; if(L>R*1.7){ const k=(L-R*1.7)/L; t.mx+=dx*k; t.my+=dy*k; dx-=dx*k; dy-=dy*k; L=R*1.7; this.cuYer(t); } const m=cl((L/R-.15)/.70); J.f=-dy/L*m; J.s=dx/L*m; J.m=m; J.kos=L>R*1.05&&-dy/L>.60; const g=Math.min(1,R/L); this.tp.style.transform=`translate(${(dx*g).toFixed(1)}px,${(dy*g).toFixed(1)}px)`; this.cu.classList.toggle('kos',J.kos); }
 // bakış: hızlı kaydırmada biraz ivmelenir, nişanda yavaşlar
 bak(dx,dy){ const K=this.K,P=K.P,vm=K.vm; if(!K.on||!P.alive||P.is||K.ui.acik)return; const n=performance.now(),v=Math.hypot(dx,dy)/cl(n-(this.bz||0),5,40); this.bz=n; const s=.0056*K.opt.dsens*(K.G.durbun?.24:1-vm.aim*(vm.w.s==='u'?.45:.25))*this.yavas*(1+cl((v-.45)/1.7)*.75); P.yaw-=dx*s; P.pit=cl(P.pit-dy*s*.82,-1.5,1.5); P.mx=(P.mx||0)+dx*2; P.my=(P.my||0)+dy*2; }
 tus(d,b,ip){ const K=this.K,P=K.P,k=K.keys,vm=K.vm; switch(d){
  case'ates':if(b){ if(P.alive&&K.on){ P.fire=true; P.run=false; K.shoot(); } } else P.fire=false; break;
  case'nisan':if(b&&P.alive&&!P.is&&vm.w.ads){ P.ads=!P.ads; P.run=false; } break;
  case'zipla':k.Space=b; if(b)k.KeyC=0; break; case'egil':if(b)k.KeyC=k.KeyC?0:1; break; case'is':k.KeyE=b; break; case'sarj':if(b)K.reload(); break; case'nabiz':if(b)K.pulse(); break;
  case's1':case's2':case's3':if(b&&P.alive&&!P.is){ const i=P.sl[+d[1]]; if(i!==vm.i){ P.ads=false; K.secSilah(i); } else if(!vm.busy()&&!P.ads)vm.play('inspect',3.3); } break;
  case'bomba':if(b)this.bT=performance.now(); else if(!ip){ if(performance.now()-this.bT>500)K.mac.birakBomba(); else K.say('Bombayı bırakmak için basılı tut',1.8); } break;
  case'al':if(!b&&!ip)K.ui.alAc(); break; case'sohbet':if(!b&&!ip)K.ui.sohbetAc('takim'); break; case'dur':if(!b&&!ip)K.pause(); break; } }
 // ---------- her adımda
 adim(dt){ this.yavas=1; if(!this.ac)return; const K=this.K,P=K.P,J=this.J; if(K.ui.acik||!K.on){ if(this.T.size)this.birak(); return; } if(J.kos&&P.alive&&!P.ads&&!P.fire&&P.shT>.35)P.run=true; this.yardim(dt); }
 /** nişan yardımı: hedefin üstünde bakış yavaşlar ve hafifçe hedefe kayar. İstenirse kendiliğinden ateş */
 yardim(dt){ const K=this.K,P=K.P,G=K.G,o=K.opt,vm=K.vm,w=vm.w; let e=null,es=3.2; if((o.yar||o.oat)&&P.alive&&!P.is&&!G.buz&&w.s!=='b'){ const g=P.eye(); for(const b of G.dusman()){ if(!b.alive||!b.grp.visible)continue; const h=b.wp(3),x=h.x-g.x,y=h.y-g.y,z=h.z-g.z,L=Math.hypot(x,y,z); if(L>60||L<.7)continue; const a=sar(Math.atan2(-x,-z)-P.yaw),q=Math.atan2(y,Math.hypot(x,z))-P.pit,r=Math.atan(.33/L)+.012,s=Math.hypot(a*Math.cos(P.pit),q)/r; if(s<es&&K.ph.los(g,h)){ es=s; e={a,q,L}; } } }
  if(e&&o.yar){ const y=1-cl((es-1)/2.2); this.yavas=1-.42*y; if((P.fire||this.J.m>.1||performance.now()-(this.bz||0)<120)&&es>.3){ const k=1-Math.exp(-dt*(P.fire||vm.aim>.5?2.7:1.3)*y),m=.75*dt; P.yaw+=cl(e.a*k,-m,m); P.pit=cl(P.pit+cl(e.q*k,-m*.6,m*.6),-1.5,1.5); } }
  const uy=e&&o.oat&&es<.75&&!vm.busy()&&(!w.durbun||G.durbun)&&(!w.tane||e.L<16)&&P.w[vm.i].a>0; this.oz=uy?(this.oz||0)+dt:0; if(uy&&this.oz>.13){ P.run=false; if(w.auto){ P.fire=true; this.of=1; } else if(P.cd<=0)K.shoot(); } else if(this.of&&!uy){ this.of=0; if(![...this.T.values()].some(t=>t.d==='ates'))P.fire=false; } }
 // ---------- gösterge
 kare(){ if(!this.ac||this.e.hidden)return; const K=this.K,P=K.P,G=K.G,vm=K.vm,w=vm.w,m=G.mac(),M=K.mac,B=this.B,n=performance.now(),D=this.D||(this.D={}),yz=(k,v,f)=>{ if(D[k]!==v){ D[k]=v; f(v); } },sn=(e,c,v)=>yz(e.dataset.d+c,!!v,q=>e.classList.toggle(c,q)),gz=(e,v)=>yz(e.dataset.d+'h',!!v,q=>{ e.hidden=q; });
  yz('olu',!P.alive,v=>this.e.classList.toggle('olu',v)); const c=this.al.firstChild; yz('hp',Math.ceil(Math.max(0,P.hp)),v=>{ c.children[0].textContent=v; c.children[2].firstChild.style.transform=`scaleX(${cl(v/100)})`; c.classList.toggle('az',v<30); }); yz('ar',P.ar>0?Math.ceil(P.ar)+(P.kask?' zırh, kask':' zırh'):'',v=>{ c.children[3].textContent=v; });
  for(const y of[1,2,3]){ const i=P.sl[y],b=B['s'+y],v=i!==null&&i!==undefined; gz(b,!v); if(v){ yz('s'+y+'t',WPN[i].ad,q=>{ b.textContent=q; }); sn(b,'v',i===vm.i); } } gz(B.bomba,!(m&&M.d.bm.s==='t'&&M.d.bm.kim===M.ben));
  const a=P.w[vm.i]; gz(B.sarj,!w.mag); gz(B.nisan,!w.ads); if(w.mag){ yz('am',a.a+'|'+a.r,()=>{ B.sarj.children[0].textContent=a.a; B.sarj.children[1].textContent=a.r; B.sarj.style.setProperty('--k',a.a/w.mag); }); sn(B.sarj,'az',a.a<=w.mag*.2); } sn(B.egil,'v',K.keys.KeyC); sn(B.nisan,'v',P.ads); yz('nb',Math.round((1-G.pcd/(G.pcm||20))*60),v=>{ B.nabiz.style.setProperty('--k',v/60); }); sn(B.nabiz,'r',G.pcd<=0);
  const ip=m&&P.alive?(P.is===1||/kur$/.test(M.ipucu)?'Bombayı kur':P.is===2||/çöz$/.test(M.ipucu)?'Bombayı çöz':''):''; gz(B.is,!ip); if(ip)yz('ipt',ip,v=>{ B.is.firstChild.textContent=v; }); gz(B.sohbet,!m); if((this.aT||0)<n){ this.aT=n+180; const y=m?M.alisverisYok():P.alive?'':'x'; gz(B.al,!!y||!!this.dz); sn(B.al,'parla',m&&!y&&M.d.p==='h'); } }
 // ---------- tuşları yerleştir: her tuş sürüklenip bırakılır
 yerlestir(){ const W=this.W,H=this.H; for(const d in this.B){ const b=this.B[d],y=this.yer[d]; b.style.setProperty('--dx',y?(y[0]*W).toFixed(1)+'px':'0px'); b.style.setProperty('--dy',y?(y[1]*H).toFixed(1)+'px':'0px'); } }
 duzenle(b){ this.birak(); this.dz=b; this.e.classList.toggle('dz',b); if(b)this.D={}; this.kare(); if(!b){ this.K.LS.set('tyer',this.yer); this.D={}; } }
 sifirla(){ this.yer={}; this.K.LS.set('tyer',{}); this.yerlestir(); }
 dzBas(q){ const b=q.target.closest?.('[data-d]'); if(!b||b.classList.contains('sl'))return; const [x,y]=this.nokta(q),r=b.getBoundingClientRect(); b.classList.add('b'); this.T.set(q.pointerId,{d:'dz',b,x,y,yol:0,k:b.dataset.d}); }
 dzOyn(t,dx,dy){ const y=this.yer[t.k]||(this.yer[t.k]=[0,0]),b=t.b,W=this.W,H=this.H,r=[b.offsetLeft+y[0]*W+dx,b.offsetTop+y[1]*H+dy]; y[0]+=(cl(r[0],2,W-b.offsetWidth-2)-r[0]+dx)/W; y[1]+=(cl(r[1],2,H-b.offsetHeight-2)-r[1]+dy)/H; this.yerlestir(); }
 dzKal(t){ t.b.classList.remove('b'); }
}
