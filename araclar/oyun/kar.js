import {THREE,V3,U} from './core.js';
/** karda çöken izler. tIz: altta kamerayı izleyen yakın pencere, üstte bütün harita. R çukur (m×10), G kenar kabarıklığı (m×50) */
const IZ={tIz:{value:null},uIzN:{value:V3(0,0,1)},uIzF:{value:V3(0,0,1)},uIzM:{value:1}};
export const izU=IZ;
export const IZ_PARS=`uniform sampler2D tIz; uniform vec3 uIzN,uIzF; uniform float uIzM; float khIk=0.,khIf=0.,khIl=0.,khIg=0.;
float khCuk(vec2 p){ vec2 n=vec2(0.),f=vec2(0.),a; if(khIf<1.){ a=(p-uIzN.xy)*uIzN.z+.5; n=textureLod(tIz,vec2(a.x,clamp(a.y,.004,.996)*.5),khIl).rg; } if(khIf>0.){ a=(p-uIzF.xy)*uIzF.z+.5; f=textureLod(tIz,vec2(a.x,clamp(a.y,.004,.996)*.5+.5),khIg).rg; } n=mix(n,f,khIf); float d=n.r*.1*khIk; return n.g*.02*khIk*(1.-smoothstep(0.,.014,d))-d; }
`;
/** basılmış yoldaki eski izler: tYn'nin mavi kanalı yükseklik (3,47 cm aralık). Alçak güneşte kendi gölgesi, dibinde koyuluk */
export const YOL_ALB=`{ vec2 yS=vec2(textureSize(tYn,0)); float yL=max(0.,log2(.5*yS.x*(length(dFdx(khUy))+length(dFdy(khUy))))); if(khYl>.02&&khDist<24.){ float fd=khYl*(1.-smoothstep(14.,24.,khDist)),h0=textureLod(tYn,khUy,yL).b,dd=clamp((textureLod(tYn,khUy,max(yL,log2(yS.x)-4.6)).b-h0)*2.6-.06,0.,1.),sh=length(uSunDir.xz),sl=uSunDir.y/max(sh,.01),s=0.; vec2 sd=vec2(uSunDir.x,-uSunDir.z)/max(sh,.01)*.25;
 for(int i=1;i<=KH_IZG;i++){ float d=.080*float(i)/float(KH_IZG); s=max(s,(textureLod(tYn,khUy+sd*d,yL).b-h0)*.0347-d*sl); } khSx*=1.-clamp(s*170.,0.,1.)*fd*.92; khAx*=1.-.36*dd*fd; diffuseColor.rgb*=mix(vec3(1.),vec3(.78,.87,.97),dd*fd*.85); } }
`;
/** khYl (basılmış yol) ve khKy (kaya) hesaplandıktan sonra */
export const IZ_ALB=`float khCz=0.; vec3 khCn=vec3(0.); vec2 khIx=dFdx(vWP.xz),khIy=dFdy(vWP.xz);
{ vec3 ng=normalize((vec4(vNormal,0.)*viewMatrix).xyz); float fd=1.-smoothstep(30.,44.,khDist); khIk=(1.-.78*khYl)*(1.-khKy)*fd; if(ng.y>.72&&khIk>.03){
 khIf=smoothstep(6.0,7.4,khDist); float g=max(length(khIx),1e-5)*max(length(khIy),1e-5),Tn=uIzM*uIzN.z,Tf=uIzM*uIzF.z; khIl=max(0.,.5*log2(g*Tn*Tn)); khIg=max(0.,.5*log2(g*Tf*Tf));
 vec2 a=khIf<1.?(vWP.xz-uIzN.xy)*uIzN.z+.5:(vWP.xz-uIzF.xy)*uIzF.z+.5; float yk=textureLod(tIz,vec2(a.x,clamp(a.y,.02,.98)*.5+(khIf<1.?0.:.5)),max(khIf<1.?khIl:khIg,log2(.30*(khIf<1.?Tn:Tf)))).r;
 if(yk>.0015){ vec3 rd=normalize(vWP-cameraPosition); float dn=max(-dot(rd,ng),.10),top=.012,alt=.100,dz=(top+alt)/float(KH_IZN),z=top; vec2 dl=rd.xz/dn*dz,p=vWP.xz-rd.xz/dn*top; float h=khCuk(p),hp=h; for(int i=0;i<KH_IZN;i++){ if(h>=z)break; hp=h; p+=dl; z-=dz; h=khCuk(p); }
  float q=h-z,b=z+dz-hp,k=clamp(q/max(q+b,1e-5),0.,1.); if(z<top){ p-=dl*k; z+=dz*k; } khCz=-z;
  float e=mix(exp2(khIl)/Tn,exp2(khIg)/Tf,khIf)*.85; vec2 gr=vec2(khCuk(p+vec2(e,0.))-khCuk(p-vec2(e,0.)),khCuk(p+vec2(0.,e))-khCuk(p-vec2(0.,e)))/(2.*e); khCn=vec3(-gr.x,0.,-gr.y)*min(1.,1.6/max(length(gr),1e-3));
  /* alçak güneşte çukurun kendi gölgesi */
  float sh=length(uSunDir.xz),sl=uSunDir.y/max(sh,.01),L=min((top-z)/max(sl,.05),.42),s=0.; vec2 sd=uSunDir.xz/max(sh,.01); for(int i=0;i<KH_IZG;i++){ float t=(float(i)+.6)/float(KH_IZG); s=max(s,(khCuk(p+sd*L*t)-(z+L*t*sl)-.0015)*(1.-t*.45)); } khSx*=1.-clamp(s*130.,0.,1.);
  float dr=smoothstep(0.,.065,khCz); khAx*=1.-.36*dr; diffuseColor.rgb*=mix(vec3(1.),vec3(.84,.92,1.),dr); } } }
`;
export const IZ_NOR=`normal=normalize(normal+(viewMatrix*vec4(khCn,0.)).xyz);
`;
const VS=`attribute vec4 a,b; uniform vec3 uP; varying vec2 q,w; varying vec4 B; void main(){ vec2 e=b.x<1.5?vec2(.135,.30):b.x<2.5?vec2(b.z+.10,b.y*.5+b.z+.10):vec2(b.z+.10); q=position.xy*e; B=b; w=a.xy+vec2(-a.w,a.z)*q.x+a.zw*q.y; gl_Position=vec4((w-uP.xy)*uP.z,0.,1.); }`;
const FS=`uniform sampler2D tNoise; varying vec2 q,w; varying vec4 B;
float sm(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float el(vec2 p,vec2 r){ return (length(p/r)-1.)*min(r.x,r.y); }
float ka(vec2 p,float y0,float y1,float r){ p.y-=clamp(p.y,y0,y1); return length(p)-r; }
void main(){ vec4 n=texture2D(tNoise,w*1.3),m=texture2D(tNoise,w*5.1+.3); float nz=(n.g-.5)*.7+(m.b-.5)*.6,d,h=0.,r=0.,D=B.w;
 if(B.x<1.5){ vec2 p=q; p.x*=B.x; d=sm(sm(el(p-vec2(.004,.060),vec2(.051,.092)),el(p-vec2(0.,-.100),vec2(.039,.053)),.03),ka(p-vec2(.004,0.),-.08,.03,.031),.02)+nz*.012;
  float i=smoothstep(.008,-.013,d),t=smoothstep(.25,.6,abs(fract((q.y+abs(q.x)*.55)/.036)-.5)*2.); h=D*i*(.90+.12*smoothstep(0.,.13,q.y)+.05*smoothstep(-.06,-.13,q.y))-.006*t*i;
  float s1=ka(p,-.235,-.10,.030)+nz*.018,s2=ka(p,.12,.215,.028)+nz*.018; h=max(h,D*.34*smoothstep(.012,-.018,s1)*smoothstep(-.27,-.12,q.y)); h=max(h,D*.42*smoothstep(.012,-.018,s2)*smoothstep(.25,.12,q.y));
  r=smoothstep(.042,.010,d)*smoothstep(-.012,.008,d)*(.30+1.2*n.g)*.012; }
 else if(B.x<2.5){ d=ka(q,-B.y*.5,B.y*.5,B.z)+nz*.055+(texture2D(tNoise,w*.41).b-.5)*.10; h=D*smoothstep(.03,-B.z*.75,d)*(.8+.4*n.r); r=smoothstep(.09,.02,d)*smoothstep(-.02,.02,d)*(.3+n.g)*.013; }
 else { d=length(q)-B.z*(1.+nz*.5); h=D*smoothstep(.012,-B.z*.9,d); r=smoothstep(.05,.008,d)*smoothstep(-.012,.006,d)*(.2+1.3*m.b)*.012; }
 if(h<.0005&&r<.0003)discard; gl_FragColor=vec4(h*10.,r*50.,0.,1.); }`;
export function karIzKur(g,W){
 const iyi=!g.mob&&g.p.pom>=2,N=iyi?2048:1024,SZ=iyi?20.48:19,FS2=80,K=g.mob?1500:4200,r=g.r; const rt=new THREE.WebGLRenderTarget(N,N*2,{type:THREE.HalfFloatType,format:THREE.RGFormat,depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter}); rt.scissorTest=true;
 IZ.tIz.value=rt.texture; IZ.uIzM.value=N; IZ.uIzN.value.set(1e4,1e4,1/SZ); IZ.uIzF.value.set(-1,0,1/FS2);
 const u={tNoise:U.tNoise,uP:{value:V3()}},mt=new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide,depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
 const kur=n=>{ const G=new THREE.InstancedBufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)); G.setIndex([0,1,2,0,2,3]); for(const k of 'ab')G.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage)); G.instanceCount=0; const m=new THREE.Mesh(G,mt),s=new THREE.Scene(); m.frustumCulled=false; s.add(m); s.matrixWorldAutoUpdate=false; return {G,s,A:G.attributes.a,B:G.attributes.b}; };
 const T=kur(K),Y=kur(96),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),bek=[]; let n=0,sbt=0,kirli=true,bosU=true,t0=0,sil=true;
 const yaz=(D,i,s)=>{ D.A.array.set(s.slice(0,4),i*4); D.B.array.set(s.slice(4),i*4); };
 const ekle=s=>{ const i=n<K?n:sbt+(n-sbt)%(K-sbt); yaz(T,i,s); n++; kirli=true; bek.push(s); };
 const ciz=(D,k,son)=>{ u.uP.value.set(...(k?[IZ.uIzF.value.x,IZ.uIzF.value.y,2/FS2]:[IZ.uIzN.value.x,IZ.uIzN.value.y,2/SZ])); rt.viewport.set(0,k*N,N,N); rt.scissor.set(0,k*N,N,N); rt.texture.generateMipmaps=son; r.setRenderTarget(rt); r.render(D.s,cam); };
 const temiz=k=>{ rt.viewport.set(0,k*N,N,N); rt.scissor.set(0,k*N,N,N); r.setRenderTarget(rt); r.setClearColor(0,0); r.clear(true,false,false); };
 const yukle=(D,m)=>{ D.G.instanceCount=m; D.A.needsUpdate=D.B.needsUpdate=true; };
 /** bot adımı, oyuncu adımı: yaw bakış yönü, sol: hangi ayak; ax,az verilirse gerçek ayak yeri */
 W.iz=(x,y,z,yaw,sol,gercek,dr=.072)=>{ const c=Math.cos(yaw),s=Math.sin(yaw),o=gercek?0:sol?-.095:.095,a=yaw+(sol?.10:-.10)+(Math.random()-.5)*.08; ekle([x+c*o,z-s*o,-Math.sin(a),-Math.cos(a),sol?-1:1,0,0,dr*(.86+Math.random()*.28)]); };
 W.izCizgi=(ax,az,bx,bz,yr,d)=>{ const L=Math.hypot(bx-ax,bz-az)||1e-3; ekle([(ax+bx)/2,(az+bz)/2,(bx-ax)/L,(bz-az)/L,2,L,yr,d]); };
 W.izMermi=(x,z)=>ekle([x,z,1,0,3,0,.022+Math.random()*.014,.045+Math.random()*.02]);
 /** haritada hazır duran, yürünmüş gibi görünen izler */
 W.izKur=ph=>{ let s0=7; const R=()=>(s0=s0*16807%2147483647)/2147483647; for(const [a,b,tek] of W.izYol||[]){ let P=ph.path(V3(a[0],0,a[1]),V3(b[0],0,b[1])); if(!P.length)continue; P=[V3(a[0],0,a[1]),...P]; for(let q=0;q<3;q++){ const O=[P[0]]; for(let i=0;i<P.length-1;i++)O.push(P[i].clone().lerp(P[i+1],.25),P[i].clone().lerp(P[i+1],.75)); O.push(P[P.length-1]); P=O; } let kal=0,k=0,o=(R()-.5)*.5,ad=.36+R()*.06; for(let i=0;i<P.length-1;i++){ const d=P[i+1].clone().sub(P[i]); d.y=0; const L=d.length(); if(L<1e-4)continue; d.divideScalar(L); while(kal<L){ const p=P[i].clone().addScaledVector(d,kal); p.x+=-d.z*o+(R()-.5)*.05; p.z+=d.x*o+(R()-.5)*.05; kal+=ad*(.92+R()*.16); k++; if(W.ayak(p)==='kar'&&n<K*.4)W.iz(p.x,0,p.z,Math.atan2(-d.x,-d.z),k&1,0,tek||.050); } kal-=L; } } sbt=n; bek.length=0; bosU=true; };
 /** dokuyu günceller; en çok saniyede on kez */
 const gun=c=>{ const N0=IZ.uIzN.value,x=c.position.x,z=c.position.z,uzak=Math.abs(x-N0.x)>SZ/2-7.5||Math.abs(z-N0.y)>SZ/2-7.5,t=performance.now(); if(!uzak&&!bosU&&!(bek.length&&t-t0>90))return; t0=t; const o=r.getRenderTarget(),px=SZ/N; if(uzak){ const f=V3(0,0,-1).applyQuaternion(c.quaternion); N0.x=Math.round((x+Math.sign(f.x)*Math.min(Math.abs(f.x),1)*(SZ/2-8.6))/px)*px; N0.y=Math.round((z+f.z*(SZ/2-8.6))/px)*px; }
  if(sil||bosU){ temiz(1); yukle(T,Math.min(n,K)); kirli=false; ciz(T,1,false); temiz(0); ciz(T,0,true); sil=bosU=false; bek.length=0; }
  else { const m=Math.min(bek.length,96),L=bek.splice(0,m); if(m){ L.forEach((s,i)=>yaz(Y,i,s)); yukle(Y,m); ciz(Y,1,!uzak&&0); } if(uzak){ if(kirli){ yukle(T,Math.min(n,K)); kirli=false; } temiz(0); ciz(T,0,true); } else ciz(Y,0,true); }
  r.setRenderTarget(o); };
 W.izRT=rt; return {gun,birak(){ rt.dispose(); T.G.dispose(); Y.G.dispose(); mt.dispose(); IZ.tIz.value=null; }};
}
