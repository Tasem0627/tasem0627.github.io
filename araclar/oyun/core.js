import * as THREE from 'three';
/** ışık ekleyen malzemeler: rengi toplar, saydamlık kanalına dokunmaz (o kanal güneş payını taşır; dokununca ışığın çevresinde halka ve çizgi kalıyordu) */
export const ISIK={blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor};
export const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
/** telefon için sade gölgelendirici: main.js açılışta bir kez ayarlar */
export const AY={mob:false};
// ---------- paylaşılan değişkenler
export const U={uSunDir:{value:V3(-.68,.39,.62)},uSunCol:{value:new THREE.Color(9,6.7,4.3)},uTime:{value:0},
 tShS:{value:null},tShB:{value:null},tShD:{value:null},tShV:{value:null},uSX:{value:V3()},uSY:{value:V3()},uSC:{value:V3()},uSS:{value:V3(1,1,1)},uDC:{value:V3()},uDS:{value:V3(1,1,1)},uDOn:{value:0},uVC:{value:V3()},uVS:{value:V3(1,1,1)},
 tV0:{value:null},tV1:{value:null},tV2:{value:null},uVA:{value:new THREE.Vector4()},uFlP:{value:[V3(),V3()]},uFlC:{value:[V3(),V3()]},tNoise:{value:null},tCati:{value:null},uCati:{value:new THREE.Vector4(0,0,1,1)},uCatiY:{value:new THREE.Vector2(0,1)},uFogC:{value:V3(.60,.56,.52)},uFogS:{value:V3(2.6,1.75,1.0)},uFogD:{value:.0021},uRay:{value:1.2e-4},uUf:{value:Array.from({length:8},()=>V3(.60,.56,.52))},uDen:{value:1},uRL:{value:6},tLM:{value:null},uTaps:{value:12},uPOM:{value:1},
 // etkinlik karı (etkinlik.kaynak.js): uKar = örtü 0..1, haritanın üstü, aralığı, parıltı; tKar = tepeden bakan derinlik, uKarA = onun yeri
 uKar:{value:new THREE.Vector4(0,40,50,1)},uKarA:{value:new THREE.Vector4(0,0,1,1)},tKar:{value:null},
 // bulutlu kış göğü 0..1, tepe ve ufuk rengi; akşam yanan pencereler 0..1; akşam doğan büyük ay 0..1
 uHava:{value:0},uHvT:{value:V3(.36,.44,.56)},uHvU:{value:V3(.78,.80,.86)},uPen:{value:0},uAy:{value:0}};
const PARS=`
uniform vec3 uSunDir,uSunCol,uSX,uSY,uSC,uSS,uDC,uDS,uVC,uVS,uFogC,uFogS; uniform float uTime,uDOn,uFogD,uRL,uTaps,uPOM; uniform vec3 uFlP[2]; uniform vec3 uFlC[2]; uniform vec3 uUf[8]; uniform float uRay;
uniform highp sampler2DShadow tShS,tShD,tShV; uniform highp sampler2D tShB; uniform highp sampler3D tV0,tV1,tV2; uniform vec4 uVA; uniform sampler2D tNoise,tLM;
varying vec3 vWP;
#ifdef KH_KAR
uniform highp sampler2D tCati; uniform vec4 uCati; uniform vec2 uCatiY; float khCati(vec3 p){ vec2 u=vec2(p.x-uCati.x,uCati.y-p.z)*uCati.zw; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return -9.; return uCatiY.x-textureLod(tCati,u,0.).r*uCatiY.y; }
#endif
float khIGN(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 khVol(vec3 p,vec3 n,out vec3 mean){ float y=p.y,t=y<1.4?clamp((y-.35)/1.05,0.,1.):y<2.7?1.+(y-1.4)/1.3:y<4.6?2.+(y-2.7)/1.9:min(4.,3.+(y-4.6)/3.); vec3 q=vec3((p.x-uVA.x)/uVA.y,(p.z-uVA.z)/uVA.w,(t+.5)/5.); vec4 r=textureLod(tV0,q,0.),g=textureLod(tV1,q,0.),b=textureLod(tV2,q,0.),N=vec4(1.,n); mean=vec3(r.x,g.x,b.x); return max(vec3(dot(r,N),dot(g,N),dot(b,N)),mean*.12); }
vec2 khVog(int i,float n,float a){ float r=sqrt((float(i)+.5)/n),t=float(i)*2.39996323+a; return vec2(cos(t),sin(t))*r; }
float khSun(vec3 p,vec3 ng){
 float lz=dot(ng,uSunDir); vec3 q=p+ng*(.012+.035*(1.-clamp(lz,0.,1.)))-uSC; vec3 s=vec3(dot(q,uSX),dot(q,uSY),-dot(q,uSunDir)); vec2 gr=vec2(dot(ng,uSX),dot(ng,uSY))/max(lz,.10); gr=clamp(gr,-3.5,3.5);
 float a=khIGN(gl_FragCoord.xy)*6.2831853,res=1.; vec3 c=s/uSS+.5;
 if(all(greaterThan(c.xy,vec2(.002)))&&all(lessThan(c.xy,vec2(.998)))&&c.z<1.){
  float pen=.022;
  #ifdef KH_MOB
  pen=.034; float t=0.; for(int i=0;i<4;i++){ vec2 o=khVog(i,4.,a)*pen; t+=textureLod(tShS,vec3(c.xy+o/uSS.xy,c.z+(dot(o,gr)-.016-pen*.10)/uSS.z),0.); } res=t*.25; }
  #else
  float zb=0.,nb=0.,nB=uTaps>15.?9.:6.; for(int i=0;i<9;i++){ if(float(i)>=nB)break; vec2 o=khVog(i,nB,a)*.30; float d=textureLod(tShB,c.xy+o/uSS.xy,0.).r*uSS.z, zr=(c.z*uSS.z)+dot(o,gr)-.06; if(d<zr){zb+=d;nb+=1.;} }
  if(nb>0.) pen=mix(.016,clamp((c.z*uSS.z-zb/nb)*.0125,.016,.30),min(1.,nb/nB*2.2));
  /* önce kenardaki dört örnek ve orta; hepsi aynıysa yarı gölgede değiliz */
  float t=0.; int N=int(uTaps); for(int i=0;i<5;i++){ vec2 o=i==4?vec2(0.):khVog(N-1-i,uTaps,a)*pen; t+=textureLod(tShS,vec3(c.xy+o/uSS.xy,c.z+(dot(o,gr)-.012-pen*.10)/uSS.z),0.); }
  if((nb>.5&&nb<nB-.5)||(t>.01&&t<4.99)){ for(int i=0;i<28;i++){ if(i>=N-4)break; vec2 o=khVog(i,uTaps,a)*pen; t+=textureLod(tShS,vec3(c.xy+o/uSS.xy,c.z+(dot(o,gr)-.012-pen*.10)/uSS.z),0.); } res=t/(uTaps+1.); } else res=t*.2; }
  #endif
 #ifndef KH_NODYN
 if(uDOn>.5&&res>.01){ vec3 d=vec3(dot(p-uDC,uSX),dot(p-uDC,uSY),-dot(p-uDC,uSunDir))/uDS+.5; if(all(greaterThan(d,vec3(.005)))&&all(lessThan(d,vec3(.995)))){ float t=0.;
 #ifdef KH_MOB
 for(int i=0;i<3;i++){ vec2 o=khVog(i,3.,a)*.045; t+=textureLod(tShD,vec3(d.xy+o/uDS.xy,d.z+(dot(o,gr)-.05)/uDS.z),0.); } res=min(res,t/3.);
 #else
 for(int i=0;i<6;i++){ vec2 o=khVog(i,6.,a)*.028; t+=textureLod(tShD,vec3(d.xy+o/uDS.xy,d.z+(dot(o,gr)-.03)/uDS.z),0.); } res=min(res,t/6.);
 #endif
 } }
 #endif
 #if defined(KH_VM)&&!defined(KH_MOB)
 { vec3 pv=p+ng*.0025,d=vec3(dot(pv-uVC,uSX),dot(pv-uVC,uSY),-dot(pv-uVC,uSunDir))/uVS+.5; float t=0.; for(int i=0;i<8;i++){ vec2 o=khVog(i,8.,a)*.0042; t+=textureLod(tShV,vec3(d.xy+o/uVS.xy,d.z+(dot(o,gr)-.0022)/uVS.z),0.); } res=min(res,t/8.); }
 #endif
 return res; }
/* ufuk halkası: bakılan yöndeki gökyüzü rengi */
vec3 khUfuk(vec3 r){ float a=(atan(r.x,-r.z)/6.2831853+.5)*8.; int i=int(floor(a)); float f=a-float(i); f=f*f*(3.-2.*f); return mix(uUf[i&7],uUf[(i+1)&7],f); }
/* geçirgenlik: pus (Mie) renksiz ve yere yakın, hava (Rayleigh) maviyi daha çok saçar */
vec3 khGec(vec3 v,out vec3 r){ float d=length(v); r=v/max(d,1e-3); float h=max(.0,cameraPosition.y+1.); float k=abs(r.y)>1e-3?(1.-exp(-d*r.y*.018))/(r.y*.018):d; return exp(-(uFogD*k*exp(-h*.018)+uRay*d*vec3(.40,.95,2.10))); }
vec3 khFog(vec3 c,vec3 wp){ vec3 r,T=khGec(wp-cameraPosition,r); float m=max(dot(r,uSunDir),0.); vec3 fc=khUfuk(r)+uFogS*(pow(m,5.)*.42+pow(m,40.)*.5); return c*T+fc*(1.-T); }
`;
export const GLSL={PARS};
/** etkinlik karı: açık yerler yavaş yavaş beyazlar (kh seçeneği etk) */
const EKAR=`
#ifdef KH_ETK
uniform vec4 uKar,uKarA; uniform highp sampler2D tKar; float khK=0.,khKz=0.;
float khAcik(vec3 p){ vec2 w=(texture2D(tNoise,p.xz*.61).rg-.5)*.55; vec2 g=(p.xz+w-uKarA.xy)*uKarA.zw; if(g.x<=0.||g.y<=0.||g.x>=1.||g.y>=1.)return 1.; float a=uKar.y-textureLod(tKar,g,0.).r*uKar.z,b=uKar.y-textureLod(tKar,g-w*1.7*uKarA.zw,0.).r*uKar.z; return .5*(smoothstep(.42,.12,a-p.y)+smoothstep(.42,.12,b-p.y)); }
#endif
`,EKARC=`
#ifdef KH_ETK
if(uKar.x>.001){
 #ifdef KH_LEAF
 float ky=smoothstep(.52,.64,texture2D(tNoise,vWP.xz*.47+vWP.y*.31).g*.6+texture2D(tNoise,vWP.xz*1.7-vWP.y*.9).r*.4); float ka=1.;
 #else
 vec3 kn=normalize((vec4(vNormal,0.)*viewMatrix).xyz);
 #ifdef DOUBLE_SIDED
 kn*=gl_FrontFacing?1.:-1.;
 #endif
 float ky=smoothstep(.22,.78,kn.y); float ka=ky>0.?khAcik(vWP):0.;
 #endif
 khKz=texture2D(tNoise,vWP.xz*.29).r*.58+texture2D(tNoise,vWP.xz*1.9+.2).g*.42;
 float kb=uKar.x*1.4; khK=smoothstep(1.-kb,1.42-kb,khKz*.8+ky*.34)*ky*ka;
 #ifdef KH_LEAF
 khK*=.86;
 #endif
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.72,.80,.92),vec3(.93,.95,.98),clamp(khKz*1.3,0.,1.)),khK);
}
#endif
`,EKARR=`
#ifdef KH_ETK
{ vec3 kq=floor(vWP*140.); float ks=fract(sin(dot(kq,vec3(12.9898,78.233,37.719)))*43758.5453); roughnessFactor=mix(roughnessFactor,ks>.985?.16:.74,khK); }
#endif
`,EKARN=`
#if defined(KH_ETK)&&!defined(KH_LEAF)
if(khK>.01){ vec2 kg=(texture2D(tNoise,vWP.xz*.23).rg-.5)*.34+(texture2D(tNoise,vWP.xz*1.1).gb-.5)*.24+(texture2D(tNoise,vWP.xz*5.3).rb-.5)*.16*khNear; vec3 kn=normalize((vec4(nonPerturbedNormal,0.)*viewMatrix).xyz); normal=normalize(mix(normal,normalize((viewMatrix*vec4(normalize(kn+vec3(kg.x,0.,kg.y)),0.)).xyz),khK*.92)); }
#endif
`,EKARL=`
#if defined(KH_ETK)&&defined(USE_CLEARCOAT)
material.clearcoat*=1.-khK;
#endif
`;
const LBEGIN=`
#ifdef KH_IGNE
#define KH_LC vec3(.72,.76,.72)
#else
#define KH_LC vec3(1.15,1.25,.55)
#endif
vec3 geometryPosition=-vViewPosition, geometryNormal=normal, geometryViewDir=normalize(vViewPosition), geometryClearcoatNormal=vec3(0.);
#ifdef USE_CLEARCOAT
geometryClearcoatNormal=clearcoatNormal;
#endif
IncidentLight directLight; vec3 khNW=normalize((vec4(normal,0.)*viewMatrix).xyz), khNG=normalize((vec4(nonPerturbedNormal,0.)*viewMatrix).xyz);
#ifdef KH_LEAF
vec3 khSP=vWP+uSunDir*(.12+.35*fract(sin(dot(floor(vWP*3.),vec3(12.9,78.2,37.7)))*43758.5)); float khSh=khSun(khSP,uSunDir);
#else
#ifdef KH_UZAK
float khSh=vTint.a;
#else
float khSh=dot(khNG,uSunDir)>-.12?khSun(vWP,khNG):0.;
#endif
#endif
khSh*=khSx;
#if defined(KH_POM)&&!defined(KH_MOB)
if(khPf>0.&&khSh>.01){ vec3 lt=(viewMatrix*vec4(uSunDir,0.)).xyz*khPT; float rem=1.-khPz; if(lt.z>.02&&rem>.03){ float N=uPOM>1.5?8.:4.,dz=rem/N,z=khPz,s=0.; vec2 dl=lt.xy/max(lt.z,.12)*KH_POM*khPf*dz,u=khPu; for(int i=1;i<=8;i++){ if(float(i)>N)break; u+=dl; z+=dz; s=max(s,(khYk(u)-z-.02)*(1.-float(i)/N*.55)); } khSh*=1.-clamp(s*5.,0.,1.)*.95; } }
#endif
directLight.direction=normalize((viewMatrix*vec4(uSunDir,0.)).xyz); directLight.color=uSunCol*khSh; directLight.visible=true;
RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
#ifdef KH_LEAF
{ float bk=max(0.,dot(-khNW,uSunDir)); reflectedLight.directDiffuse+=uSunCol*khSh*(bk*.75+.12)*material.diffuseColor*KH_LC*RECIPROCAL_PI; }
#endif
#ifdef KH_TRANS
vec3 khTr; { float bk=max(0.,dot(-khNW,uSunDir)); if(bk>.01){ float s2=khSun(vWP+uSunDir*.07,uSunDir); reflectedLight.directDiffuse+=uSunCol*s2*bk*.40*material.diffuseColor*vec3(1.08,.95,.76)*RECIPROCAL_PI; } vec3 m3; khTr=khVol(vWP-khNG*.3,-khNW,m3)*.34; }
#endif
#ifdef KH_SNOW
{ float w=dot(khNW,uSunDir),s=smoothstep(-.45,.30,w)*(1.-smoothstep(.0,.75,w)); reflectedLight.directDiffuse+=uSunCol*khSh*s*.17*material.diffuseColor*vec3(.62,.82,1.)*RECIPROCAL_PI; }
#endif
#ifdef KH_SKIN
{ float w=dot(khNW,uSunDir); float s=smoothstep(-.35,.25,w)*(1.-smoothstep(.0,.55,w)); reflectedLight.directDiffuse+=uSunCol*khSh*s*.30*material.diffuseColor*vec3(1.,.46,.32)*RECIPROCAL_PI; }
#endif
float khFk=1.;
#ifdef KH_VM
khFk=.22;
#endif
for(int i=0;i<2;i++){ vec3 L=uFlP[i]-vWP; float d2=dot(L,L); if(uFlC[i].x>0.&&d2<196.){ float d=sqrt(d2); directLight.direction=normalize((viewMatrix*vec4(L/d,0.)).xyz); directLight.color=uFlC[i]*khFk*pow(max(0.,1.-d2/196.),2.)/(d2+.06); RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);} }
vec3 iblIrradiance=vec3(0.), irradiance=vec3(0.), radiance=vec3(0.), clearcoatRadiance=vec3(0.), khMean;
vec3 khE=khVol(vWP+khNG*.25,khNW,khMean), khAmb=khE;
#if defined(KH_LM)||defined(KH_VL)
 { vec3 m2; vec3 e0=khVol(vWP+khNG*.25,khNG,m2);
 #ifdef KH_LM
 vec3 bk=texture2D(tLM,vLMuv).rgb; bk=bk*bk*uRL;
 #else
 vec3 bk=vLt;
 #endif
 khAmb=bk*clamp((khE+.06)/(e0+.06),.5,1.7); }
#endif
#ifdef USE_AOMAP
khAmb*=mix(1.,khAO,.85);
#endif
khAmb*=khAx;
#ifdef KH_POM
khAmb*=mix(1.,.36+.64*smoothstep(0.,.60,khPz),khPf*.85);
#endif
#ifdef KH_VM
khAmb=khAmb*1.45+.03;
#endif
#ifdef KH_TRANS
khAmb+=khTr;
#endif
#ifdef KH_KAO
khAmb*=vKao;
#endif
float khSO=clamp(dot(khAmb,vec3(.3,.5,.2))/(.9),.04,1.15);
iblIrradiance+=khAmb;
`;
const LMAPS=`
#if defined(USE_ENVMAP)
radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*khSO;
#ifdef USE_CLEARCOAT
clearcoatRadiance+=getIBLRadiance(geometryViewDir,geometryClearcoatNormal,material.clearcoatRoughness)*khSO;
#endif
#endif
`;
const NM=`
#ifdef USE_NORMALMAP_TANGENTSPACE
{ vec3 mapN; mapN.xy=(khTex(normalMap,khUv).xy*2.-1.)*normalScale; mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));
#ifdef KH_DETAIL
 vec2 dn=(textureGrad(tNoise,khUv*KH_DETAIL,khGx*KH_DETAIL,khGy*KH_DETAIL).gb+textureGrad(tNoise,khUv*KH_DETAIL*3.7+.3,khGx*KH_DETAIL*3.7,khGy*KH_DETAIL*3.7).gb*.6-.8)*khNear; mapN.xy+=dn*KH_DK;
#endif
normal=normalize(tbn*mapN); }
#endif
`;
/** malzemeyi oyunun ışık modeline bağlar. o: {lm,vl,vm,tint,leaf,pom,wind,detail,skin,dirt,fade,uv2} */
export function kh(m,o={}){
 const D=m.defines||(m.defines={}); if(AY.mob)D.KH_MOB=1; if(o.lm)D.KH_LM=1; if(o.vl)D.KH_VL=1; if(o.vm){D.KH_VM=1;D.KH_NODYN=1} if(o.leaf)D.KH_LEAF=1; if(o.pom)D.KH_POM=o.pom.toFixed(4); if(o.skin)D.KH_SKIN=1; if(o.detail){ D.KH_DETAIL=o.detail.toFixed(2); D.KH_DK=(o.dk??.55).toFixed(3); } if(o.tint)D.KH_TINT=1; if(o.maskTint)D.KH_MT=1; if(o.dirt)D.KH_DIRT=o.dirt; if(o.fade)D.KH_FADE=1; if(o.wind)D.KH_WIND=1; if(o.macro)D.KH_MACRO=1; if(o.kao)D.KH_KAO=1; if(o.trans)D.KH_TRANS=1; if(o.kar)D.KH_KAR=o.kar.toFixed(2); if(o.snow)D.KH_SNOW=1; if(o.etk)D.KH_ETK=1; if(o.igne)D.KH_IGNE=1;
 m.envMapIntensity=o.env??1; m.customProgramCacheKey=()=>JSON.stringify(o)+(m.userData.k||'');
 m.onBeforeCompile=s=>{
  for(const k in U)s.uniforms[k]=U[k]; if(m.userData.u)Object.assign(s.uniforms,m.userData.u);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vWP; uniform float uTime;
#if defined(KH_TINT)||defined(KH_WIND)
attribute vec4 tint; varying vec4 vTint;
#endif
#ifdef KH_LM
attribute vec2 uv1; varying vec2 vLMuv;
#endif
#ifdef KH_VL
attribute vec3 lt; varying vec3 vLt; uniform float uRL;
#endif
#ifdef KH_KAO
attribute float kao; varying float vKao;
#endif
`).replace('#include <begin_vertex>',`#include <begin_vertex>
#if defined(KH_TINT)||defined(KH_WIND)
vTint=vec4(tint.rgb*tint.rgb*1.6,tint.a);
#endif
#ifdef KH_WIND
{ vec3 w=(modelMatrix*vec4(transformed,1.)).xyz; float a=tint.a*tint.a; float g=sin(uTime*.7+w.x*.11+w.z*.13)*.5+.7; transformed+=vec3(sin(uTime*1.9+w.x*.7+w.y*.5),.35*sin(uTime*2.3+w.z*.9),cos(uTime*1.6+w.z*.8))*a*g*.085+vec3(sin(uTime*7.+w.y*9.+w.x*7.),cos(uTime*6.3+w.x*8.),sin(uTime*6.7+w.z*9.))*a*.012*g; }
#endif
#ifdef KH_LM
vLMuv=uv1;
#endif
#ifdef KH_VL
vLt=lt*lt*uRL;
#endif
#ifdef KH_KAO
vKao=kao;
#endif
`).replace('#include <project_vertex>',`{ vec4 khw=vec4(transformed,1.);
#ifdef USE_INSTANCING
khw=instanceMatrix*khw;
#endif
vWP=(modelMatrix*khw).xyz; }
#include <project_vertex>`);
  let f=s.fragmentShader; f=f.replace('#include <common>','#include <common>\n#include <packing>').replace('#include <packing>\n#include <dithering','#include <dithering');
  f=f.replace('#include <clipping_planes_pars_fragment>',`#include <clipping_planes_pars_fragment>
${PARS}
#ifdef KH_TINT
varying vec4 vTint;
#endif
#ifdef KH_LM
varying vec2 vLMuv;
#endif
#ifdef KH_VL
varying vec3 vLt;
#endif
#ifdef KH_KAO
varying float vKao;
#endif
vec2 khGx,khGy,khPu; float khPf=0.,khPz=1.,khPl=0.,khSx=1.,khAx=1.; mat3 khPT;
#ifdef KH_POM
#define khTex(t,u) textureGrad(t,u,khGx,khGy)
float khYk(vec2 u){ return textureLod(normalMap,u,khPl).b; }
#else
#define khTex(t,u) texture2D(t,u)
#endif
${EKAR}${m.userData.pars||''}`)
  .replace('#include <map_fragment>',`
float khDist=length(vViewPosition), khNear=1.-smoothstep(2.,9.,khDist);
#if defined(USE_MAP)||defined(USE_NORMALMAP)||defined(USE_ROUGHNESSMAP)
 #ifdef USE_MAP
 vec2 khUv=vMapUv;
 #else
 vec2 khUv=vNormalMapUv;
 #endif
 khGx=dFdx(khUv);khGy=dFdy(khUv);
 #ifdef KH_POM
 { float fd=uPOM>1.5?1.-smoothstep(8.,18.,khDist):(1.-smoothstep(3.5,8.,khDist))*step(.5,uPOM); if(fd>0.){ khPf=fd; khPT=getTangentFrame(-vViewPosition,normalize(vNormal),khUv); vec3 vt=normalize(vViewPosition)*khPT; vec2 sz=vec2(textureSize(normalMap,0)); khPl=max(0.,.5*log2(max(length(khGx*sz),1e-3)*max(length(khGy*sz),1e-3)));
  #ifdef KH_MOB
  vec2 dl=-vt.xy/max(vt.z,.38)*KH_POM*fd*.8,u=khUv; float h=1.; for(int i=0;i<3;i++){ h=khYk(u); u=mix(u,khUv+dl*(1.-h),.72); } khUv=u; khPz=h;
  #else
  float n=floor(mix(uPOM>2.5?34.:uPOM>1.5?20.:9.,uPOM>2.5?12.:uPOM>1.5?8.:5.,clamp(vt.z*1.1,0.,1.))),dz=1./n,z=1.,h=khYk(khUv),hp=h; vec2 dl=-vt.xy/max(vt.z,.18)*KH_POM*fd*dz,u=khUv; for(int i=0;i<34;i++){ if(h>=z||z<=0.)break; hp=h; u+=dl; z-=dz; h=khYk(u); } float a=h-z,b=z+dz-hp,k=clamp(a/max(a+b,1e-4),0.,1.); khUv=u-dl*k; khPz=min(1.,z+dz*k);
  #endif
  khPu=khUv; } }
 #endif
#endif
#ifdef USE_MAP
 vec4 khC=khTex(map,khUv);
 #ifdef KH_TINT
  #ifdef KH_MT
  diffuseColor.rgb*=khC.rgb*mix(vec3(1.),vTint.rgb*1.22,clamp(khC.a*1.25-.25,0.,1.));
  #else
  diffuseColor.rgb*=khC.rgb*vTint.rgb;
   #ifdef KH_LEAF
   diffuseColor.a*=clamp(khC.a*1.25-.25,0.,1.);
   #endif
  #endif
 #else
 diffuseColor*=khC;
 #endif
#elif defined(KH_TINT)
 diffuseColor.rgb*=vTint.rgb;
#endif
#ifdef KH_MACRO
{ vec3 an=abs(normalize((vec4(vNormal,0.)*viewMatrix).xyz)); vec2 w=an.y>.6?vWP.xz:(an.x>an.z?vWP.zy:vWP.xy); vec4 a=texture2D(tNoise,w*.043),b=texture2D(tNoise,w*.17+.37); float v=(a.r-.5)*.9+(b.r-.5)*.5; diffuseColor.rgb*=1.+v*KH_MACRO_K; diffuseColor.rgb*=mix(vec3(1.),vec3(1.05,1.,.92),clamp(a.g*1.6-.5,0.,1.)); }
#endif
#ifdef KH_DIRT
{ vec3 an=abs(normalize((vec4(vNormal,0.)*viewMatrix).xyz)); vec2 w=an.y>.6?vWP.xz*.6:vec2((an.x>an.z?vWP.z:vWP.x)*1.5,vWP.y*.16); float n=texture2D(tNoise,w).r*.62+texture2D(tNoise,w*3.7+.2).g*.38; float d=smoothstep(.18,.95,vTint.a*(.42+1.05*n)); vec3 dc=KH_DIRT; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*dc*.55+dc*.035,d*.88); }
#endif
#ifdef KH_FADE
{ float n=texture2D(tNoise,vWP.xz*.55).r*.5+texture2D(tNoise,vWP.xz*2.7).g*.5; diffuseColor.a*=smoothstep(.10,.55,vTint.a*1.15+(n-.5)*.75); }
#endif
#ifdef KH_KAR
float khKr=0.; { vec3 wn=normalize((vec4(vNormal,0.)*viewMatrix).xyz); if(wn.y>.25){ float n1=texture2D(tNoise,vWP.xz*.42).r,n2=texture2D(tNoise,vWP.xz*1.9+.3).g; khKr=clamp(smoothstep(.50-.4*(KH_KAR-1.),.80-.3*(KH_KAR-1.),wn.y+(n1-.5)*.60+(n2-.5)*.34)*smoothstep(.55,.25,khCati(vWP)-vWP.y)*KH_KAR,0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.845,.90)*(.94+.12*n2),khKr); } }
#endif
${m.userData.albedo||''}${EKARC}`).replace('#include <roughnessmap_fragment>',`float roughnessFactor=roughness;
#ifdef USE_ROUGHNESSMAP
vec4 khR=khTex(roughnessMap,khUv); roughnessFactor*=khR.g;
#endif
#ifdef KH_KAR
roughnessFactor=mix(roughnessFactor,.78,khKr);
#endif
${EKARR}`).replace('#include <metalnessmap_fragment>',`float metalnessFactor=metalness;
#ifdef USE_METALNESSMAP
metalnessFactor*=khR.b;
#endif
#ifdef KH_KAR
metalnessFactor*=1.-khKr;
#endif
#ifdef KH_ETK
metalnessFactor*=1.-khK;
#endif
#ifdef USE_AOMAP
float khAO=khTex(aoMap,khUv).r;
 #ifdef KH_ETK
 khAO=mix(khAO,1.,khK*.85);
 #endif
#endif
`).replace('#include <normal_fragment_maps>',NM+'#ifdef KH_KAR\nnormal=normalize(mix(normal,nonPerturbedNormal,khKr*.75));\n#endif\n'+(m.userData.normal||'')+EKARN).replace('#include <lights_fragment_begin>',(m.userData.surf||'')+EKARL+LBEGIN).replace('#include <lights_fragment_maps>',LMAPS).replace('#include <aomap_fragment>','').replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','').replace('#include <fog_fragment>',`${m.userData.son||''}
#if defined(OPAQUE)&&!defined(KH_VM)
{ vec3 kw=vec3(.3,.5,.2); float q=dot(reflectedLight.directDiffuse+reflectedLight.directSpecular,kw),w=dot(gl_FragColor.rgb,kw); vec3 kr; gl_FragColor.a=clamp(q/max(w,1e-4),0.,1.)*khGec(vWP-cameraPosition,kr).g; }
#endif
gl_FragColor.rgb=khFog(gl_FragColor.rgb,vWP);
gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(60.));`);
  if(!f.includes('KH_MACRO_K 1'))f=f.replace('#ifdef KH_MACRO','#define KH_MACRO_K .34\n#ifdef KH_MACRO');
  s.fragmentShader=f; m.userData.shader=s; };
 return m; }
// ---------- paket okuyucu
export async function unpack(txt){
 const s=txt.slice(1,txt.lastIndexOf('"')),bin=Uint8Array.from(atob(s),c=>c.charCodeAt(0)); const ab=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const hl=new DataView(ab).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,hl))),B=new Uint8Array(ab,4+hl);
 const get=k=>{ const d=h.m[k]; if(!d)return null; const b=B.subarray(d.o,d.o+d.l),n=d.n,K=d.k;
  if(d.e==='q'){ const o=new Float32Array(n*K),t=n*K; for(let c=0;c<K;c++){ let a=0; const r=d.r[c]/65535,m=d.mn[c]; for(let i=0,p=c*n;i<n;i++,p++){ const z=b[p]|b[p+t]<<8; a=(a+((z>>>1)^-(z&1)))&65535; o[i*K+c]=a*r+m; } } return o; }
  if(d.e==='u'||d.e==='n'){ const o=new Uint8Array(n*K); for(let c=0;c<K;c++){ let a=0; for(let i=0,p=c*n;i<n;i++,p++){ a=(a+b[p])&255; o[i*K+c]=a; } } return d.e==='n'?new Int8Array(o.buffer):o; }
  if(d.e==='i'){ const o=new Uint32Array(n); let w=0; for(let i=0;i<n;i++){ const c=b[i]|b[i+n]<<8|b[i+2*n]<<16,v=w-c; o[i]=v; if(v===w)w++; } return o; }
  const c=b.slice(); return d.e==='f'?new Float32Array(c.buffer):d.e==='h'?new Int16Array(c.buffer):c; };
 return {meta:h.meta,get,has:k=>k in h.m}; }
// ---------- gürültü dokusu (RGBA: düşük, orta, yüksek frekans, hücresel)
export function noiseTex(n=256){
 const d=new Uint8Array(n*n*4); let sd=9; const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 for(let c=0;c<4;c++){ const a=new Float32Array(n*n); let w=0; for(let o=0;o<6;o++){ const f=[4,8,32,6][c]<<o; if(f>n)break; const g=new Float32Array(f*f).map(rnd),am=Math.pow([.55,.6,.8,.5][c],o); w+=am; for(let y=0;y<n;y++)for(let x=0;x<n;x++){ const u=x/n*f,v=y/n*f,i=u|0,j=v|0; let p=u-i,q=v-j; p=p*p*(3-2*p);q=q*q*(3-2*q); const i1=(i+1)%f,j1=(j+1)%f; a[y*n+x]+=am*((g[j*f+i]*(1-p)+g[j*f+i1]*p)*(1-q)+(g[j1*f+i]*(1-p)+g[j1*f+i1]*p)*q); } }
  let mn=9,mx=-9; for(const v of a){mn=Math.min(mn,v);mx=Math.max(mx,v)} for(let i=0;i<n*n;i++)d[i*4+c]=Math.max(0,Math.min(255,((a[i]-mn)/(mx-mn)-.5)*1.25*255+127)); }
 const t=new THREE.DataTexture(d,n,n); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=8; t.needsUpdate=true; return t; }
// ---------- tam ekran geçişi
const quad=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)).setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2))),qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1); quad.frustumCulled=false; qs.add(quad); qs.matrixWorldAutoUpdate=false;
export const fsMat=(frag,un={},x={})=>new THREE.ShaderMaterial({uniforms:un,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 vUv;\n'+frag,depthTest:false,depthWrite:false,...x});
export function pass(r,m,t){ quad.material=m; r.setRenderTarget(t||null); r.render(qs,qc); }
export {THREE};
