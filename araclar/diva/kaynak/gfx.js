import { POM } from './tex.js'; import { T, V, C, clamp, lerp, smooth, makeNoise, canvasTex, TAU, PI } from './util.js';
import { Sky, SU, SKYUV, atmo, sunT } from './sky.js';
import { LU, LPARS, litChunks, FOGC, FarShadow, blankVolumes } from './light.js';
import { TX, TGLSL, initTex } from './tex.js';

export const noise = makeNoise();
export const U = {
  uTime: { value: 0 }, uNight: { value: 0 }, uSunDir: { value: V(0, 1, 0) }, uSunDirV: { value: V(0, 1, 0) }, uSunCol: { value: C('#fff') }, uFogSun: { value: C('#fff') },
  uZen: { value: C('#38f') }, uHor: { value: C('#cef') }, uAmb: { value: 1 }, uNoise: { value: noise.tex }, uNrm: { value: noise.nrm }, uWet: { value: 0 }, uStars: { value: 0 }, uBeat: { value: 0 }, uWind: { value: 1 }, uCube: { value: null }, uCubeK: { value: 0 }, uHour: { value: 10 }, uSunE: { value: C('#000') },
};
const LC = litChunks(T); blankVolumes();
export const COMMON = { uSky: SU.uSky, uSkyB: SU.uSkyB, uSkyK: SU.uSkyK, uCS: SU.uCS, uNoiseC: U.uNoise, ...LU };
const LIT = f => f.replace('#include <common>', '#include <common>\n' + LPARS + '\nvec3 gWP; float gVis=1.;').replace('void main() {', 'void main() {\n gWP=gW0(-vViewPosition);').replace('#include <lights_fragment_begin>', LC.begin).replace('#include <lights_fragment_maps>', LC.maps);
const use = (sh, ...k) => k.forEach(n => sh.uniforms[n] = U[n]);
/* Ortak malzeme: renk + pürüz/metal/ışıma tepe noktasından gelir.
   aM.z > 9 : örnek (instance) rengiyle boyanır, aM.z < 0 : yalnızca gece ışır */
export const UBER_V = {
  pars: `attribute vec3 aM; varying vec3 vM; varying vec3 vOP; varying vec3 vWP; uniform float uTime, uWind;
#ifdef TAGS
 attribute vec3 iB; attribute vec3 iC;
#endif
#ifdef PEOPLE
 attribute float aBone; attribute vec4 iAnim;
 #include <people_pars>
#endif`,
  color: `#include <color_vertex>
 vM = aM;
 #if defined(USE_INSTANCING_COLOR)
  vColor.rgb = color; 
  if (aM.z > 9.5) { 
   vColor.rgb = color * instanceColor.rgb;
   #ifdef TAGS
   if (aM.z > 11.5) vColor.rgb = color * iC; else if (aM.z > 10.5) vColor.rgb = color * iB;
   #endif
  }
 #endif
 if (aM.z > 9.5) vM.z = 0.0;`
};
export function patch(m, o = {}) {
  m.onBeforeCompile = sh => {
    use(sh, 'uTime', 'uNight', 'uSunDirV', 'uFogSun', 'uNoise', 'uNrm', 'uWind', 'uWet', 'uBeat', 'uAmb', 'uCube', 'uCubeK', 'uSunCol', 'uHor', 'uZen'); if (o.uniforms) Object.assign(sh.uniforms, o.uniforms);
    let v = sh.vertexShader, f = sh.fragmentShader;
    if (o.uber) {
      v = v.replace('#include <common>', '#include <common>\n' + UBER_V.pars.replace('#include <people_pars>', o.people || '')).replace('#include <color_vertex>', UBER_V.color);
      if (o.people) v = v.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal; vec3 pplP = position; people(pplP, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = pplP;');
      v = v.replace('#include <project_vertex>', (o.vertex || '') + '\n#include <project_vertex>\n{ vec4 w=vec4(transformed,1.); \n#ifdef USE_INSTANCING\n w=instanceMatrix*w;\n#endif\n vWP=(modelMatrix*w).xyz; vOP=position; }');
      f = f.replace('#include <common>', '#include <common>\nvarying vec3 vM; varying vec3 vWP; varying vec3 vOP; uniform float uNight,uTime,uWet,uBeat,uAmb,uCubeK; uniform vec3 uSunDirV,uFogSun,uSunCol,uHor,uZen; uniform sampler2D uNoise,uNrm; uniform samplerCube uCube;\nvec3 envRefl(vec3 n, float lod){ vec3 v=normalize(vWP-cameraPosition); vec3 r=reflect(v,n); vec3 sk=skyL(vec3(r.x,abs(r.y),r.z),min(lod+1.,6.))*(r.y<0.?.35:1.); return mix(sk, textureLod(uCube, r, lod).rgb, uCubeK); }\nvec3 wnorm(vec3 n){ return normalize((vec4(n,0.)*viewMatrix).xyz); }\n' + (o.fpars || ''))
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vM.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vM.y;' + (o.surf || '') + (o.norefl ? '' : ' float rfl=vM.x<.34?smoothstep(.34,.2,vM.x):0.; float isM=step(.75,vM.y); metalnessFactor=mix(metalnessFactor,.22,isM*rfl);'))
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * (vM.z > 0. ? vM.z : -vM.z * uNight);' + (o.emis || '') + (o.norefl ? '' : ' if(rfl>0.){ vec3 wn=wnorm(normal); float nv=max(dot(-normalize(vWP-cameraPosition),wn),0.); float coat=step(.1,vM.y)*step(vM.y,.2); float f0=.045+.04*coat; float F=mix(f0+(1.-f0)*pow(1.-nv,5.),.9,isM); totalEmissiveRadiance+=envRefl(wn,vM.x*7.*(1.-.8*coat))*mix(vec3(1.),diffuseColor.rgb,isM)*F*rfl; diffuseColor.rgb*=1.-.75*isM*rfl; }'));
      if (o.nrm) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + o.nrm); const det = !o.people && !o.norefl && o.detail !== 0; if (o.color || det) f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + (det ? ' vec3 dN=vec3(0.); if(vM.x>.52&&vM.z==0.){ vec2 dp=vec2(vOP.x+vOP.z*.93,vOP.y+vOP.z*.37); float da=clamp(1.5-(fwidth(dp.x)+fwidth(dp.y))*7.,0.,1.); vec3 d1=texture2D(uNoise,dp*.9).rgb, d2=texture2D(uNoise,dp*vec2(.13,.11)).rgb; float k=smoothstep(.52,.75,vM.x); diffuseColor.rgb*=mix(1.,(.80+.4*d1.b)*(.86+.28*d2.g),k*(.35+.65*da)); dN=(texture2D(uNrm,dp*1.3).xyz*2.-1.)*.22*k*da; }' : '') + (o.color || '')); if (det) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal=normalize(normal+dN.x*normalize(dFdx(-vViewPosition)+1e-6)+dN.y*normalize(dFdy(-vViewPosition)+1e-6));');
    } else {
      f = f.replace('#include <common>', '#include <common>\nuniform float uNight,uTime,uBeat; uniform vec3 uSunDirV,uFogSun;');
      if (o.vertex) v = v.replace('#include <common>', '#include <common>\nuniform float uTime,uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vertex);
    }
    f = LIT(f); Object.assign(sh.uniforms, COMMON); f = f.replace('#include <fog_fragment>', FOGC + '\n' + (o.final || ''));
    sh.vertexShader = v; sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => (o.key || 'std') + JSON.stringify(m.defines || {}); return m;
}
export function uber(o = {}) {
  const { side = T.FrontSide, defines = {}, transparent = false, opacity = 1, env = 1, polygonOffset = false, ...rest } = o;
  const m = new T.MeshStandardMaterial({ vertexColors: true, side, transparent, opacity, envMapIntensity: env });
  if (polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4; }
  m.defines = { ...m.defines, ...defines }; return patch(m, { uber: true, key: 'uber' + (rest.key || ''), ...rest });
}
export const M = { base: uber(), dbl: uber({ side: T.DoubleSide, key: 'd' }) };
// yaprak: rüzgârda salınır
export const SWAY = `{ vec4 wp0 = vec4(transformed,1.);
#ifdef USE_INSTANCING
 wp0 = instanceMatrix*wp0;
#endif
 float hh = max(position.y-1.,0.); float w1 = sin(uTime*1.3+wp0.x*.35+wp0.z*.27)*.5+sin(uTime*2.7+wp0.x*.9)*.2;
 transformed.x += w1*hh*hh*.0045*uWind; transformed.z += w1*hh*hh*.003*uWind; transformed.y += sin(uTime*3.+position.x*2.+wp0.z)*.02*hh*step(2.,hh)*uWind; }`;
M.leaf = uber({ side: T.DoubleSide, vertex: SWAY, key: 'leaf' });
// zemin: aM.z yüzey tipini taşır (1 asfalt, 2 kaldırım, 3 çim, 4 kum, 5 meydan, 6 ahşap, 7 arnavut kaldırımı, 8 kilit parke, 9 çakıl yol, 10 desenli karo, 11 yamaç)
export const groundMat = uber({
  norefl: 1, key: 'ground', uniforms: { uTA: TX.A, uTN: TX.N, uRain: LU.uRain, uPom: POM }, fpars: `varying vec2 vGU; vec3 gN; float gRef; uniform float uRain,uPom; float gPS=1.;
#define HAS_PSH
${TGLSL}
float seaZ(float x){ return 181.+sin(x*.021)*5.+sin(x*.053+1.)*2.2; }
float hg(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void nt(float l, vec2 u, vec2 dx, vec2 dy, out vec3 c, out vec3 n){ float k=texture2D(uNoise,u*.043).r*7.+texture2D(uNoise,u*.31).g*.7; float i=floor(k), f=fract(k); vec2 oa=sin(vec2(3.7,7.3)*i)*.5, ob=sin(vec2(3.7,7.3)*(i+1.))*.5; vec3 a=tCol(l,u+oa,dx,dy), b=tCol(l,u+ob,dx,dy); float w=smoothstep(.2,.8,f-.6*dot(a-b,vec3(1.))); c=mix(a,b,w); n=mix(tNrm(l,u+oa,dx,dy),tNrm(l,u+ob,dx,dy),w); }
float gH(float gt, vec2 p, vec2 dx, vec2 dy){ if(gt<2.5){ vec2 tq=p/1.5; vec2 g=abs(fract(tq)-.5); float th=hg(floor(tq)); vec2 uo=vec2(th*7.3,hg(floor(tq)+5.)*5.1); return (.66+.30*hT(1.,p/2.6+uo,dx/2.6,dy/2.6)+.04*th)*smoothstep(.4985,.4915,max(g.x,g.y)); } if(gt<4.5) return .5*(sin(p.y*5.2+sin(p.x*.7)*1.5+textureLod(uNoise,p*.083,0.).g*10.)*.5+.5)+.5*hT(6.,p/1.7,dx/1.7,dy/1.7); if(gt<5.5){ vec2 e=abs(fract(p/.62)-.5); return (.78+.22*hT(13.,p/2.1,dx/2.1,dy/2.1))*smoothstep(.498,.486,max(e.x,e.y)); } float L=gt<7.5?3.:gt<8.5?2.:gt<9.5?14.:16.; float sc=gt<7.5?2.6:gt<8.5?2.2:gt<9.5?1.9:2.8; return hT(L,p/sc,dx/sc,dy/sc); }
vec2 ripl(vec2 p){ vec2 r=vec2(0.); for(int i=0;i<3;i++){ vec2 q=p*(2.6+float(i)*1.3)+float(i)*7.3; vec2 c=floor(q); vec2 f=fract(q)-.5; float h=hg(c+float(i)*3.); vec2 o=(vec2(h,hg(c+9.))-.5)*.5; float t=fract(uTime*(1.1+h*.5)+h*7.); vec2 d=f-o; float L=length(d); float w=sin((L-t*.42)*46.)*smoothstep(.42,.0,abs(L-t*.42)*9.)*(1.-t); r+=normalize(d+1e-4)*w*step(L,.45); } return r; }`,
  color: `float gt = vM.z; vec2 gp = vWP.xz; float n1 = texture2D(uNoise, gp*.011).r, n2 = texture2D(uNoise, gp*.083).g, n3 = texture2D(uNoise, gp*.71).b; float gaa = fwidth(gp.x)+fwidth(gp.y); float gfade = clamp(1.6-gaa*2.2,0.,1.), gfin=clamp(1.4-gaa*7.,0.,1.); float gR = vM.x; gN=vec3(0.); gRef=0.; vec2 gdx=dFdx(gp), gdy=dFdy(gp); vec3 tc,tn;
 // yer değiştirme: yakın taş, parke, kum gerçekten çukurlaşır; oyuklar kendi gölgesini alır
 if(uPom>.5&&gt>1.5&&gt<10.5&&!(gt>2.5&&gt<3.5)&&!(gt>5.5&&gt<6.5)){ vec3 vd=vWP-cameraPosition; float ds=length(vd), pf=smoothstep(17.,9.,ds); if(pf>0.&&vd.y<-.02){ float D=(gt<2.5?.016:gt<4.5?.055:gt<5.5?.011:gt<7.5?.055:gt<8.5?.022:gt<9.5?.034:.005)*pf; vec2 r=vd.xz/max(-vd.y,ds*.12)*D; float N=floor(mix(uPom*.45,uPom,clamp(1.-(-vd.y/ds),0.,1.))); float st=1./N, z=0., hz=1.-gH(gt,gp,gdx,gdy), pz=0., ph=hz; for(int i=0;i<24;i++){ if(z>=hz||float(i)>=N) break; pz=z; ph=hz; z+=st; hz=1.-gH(gt,gp+r*z,gdx,gdy); } float a=ph-pz, b=z-hz, t=z>=hz?mix(pz,z,clamp(a/(a+b+1e-4),0.,1.)):z; gp+=r*t; vec3 sw=normalize((vec4(uSunDirV,0.)*viewMatrix).xyz); if(sw.y>.04){ vec2 sr=sw.xz/max(sw.y,.16)*D; float sh=0.; for(int i=1;i<=5;i++){ float q=(float(i)-.4)/5., zz=t*(1.-q); sh=max(sh,(zz-1.+gH(gt,gp+sr*(t-zz),gdx,gdy))*(1.-q*.4)); } gPS=1.-clamp(sh*4.5,0.,1.)*.9*pf; } } } float mac=(.82+.36*n1)*(.93+.14*n2); vec3 bcol=diffuseColor.rgb;
 float pudz=smoothstep(.50,.62,texture2D(uNoise,gp*.027+.7).r+.10*n3-.05), pud=0.;
 if (gt < .5) {}
 else if (gt < 1.5) { // asfalt
  nt(0.,gp/3.4,gdx/3.4,gdy/3.4,tc,tn); vec3 c=tc*vec3(.98,.99,1.03)*.92; float l=abs(vGU.x); float lane=min(abs(abs(l-2.05)-.78),abs(abs(l-6.)-.78)); float wear=exp(-lane*lane*7.)*step(.01,abs(vGU.y));
  c*=mac*(1.+.10*wear*(.5+n2)); float mid=min(abs(l-2.05),abs(l-6.)); float oil=exp(-mid*mid*5.)*smoothstep(.42,.75,texture2D(uNoise,vec2(gp.x*.09,gp.y*.09)+.5).g+.25*n3)*step(.01,abs(vGU.y)); c*=1.-.42*oil;
  vec2 pc=floor(gp/11.3); float ph=hg(pc); vec2 pf=fract(gp/11.3); vec2 ps=vec2(.12+.26*hg(pc+3.),.08+.2*hg(pc+7.)); vec2 pd=abs(pf-vec2(.3+.4*hg(pc+1.),.3+.4*hg(pc+2.)))-ps; float pe0=max(pd.x,pd.y)*11.3; float pm=smoothstep(.02,-.02,pe0)*step(.70,ph); float pe=smoothstep(.05,.0,abs(pe0))*step(.70,ph); c=mix(c,c*vec3(.56,.57,.6),pm*.8); c*=1.-.5*pe*gfade;
  gR=clamp(tn.z*1.02-.16*oil-.06*wear,.3,1.); gN=vec3(tn.x,0.,-tn.y)*.42*(1.-.4*pm); diffuseColor.rgb=c; float wt=clamp(uWet*1.15-.15*n3,0.,1.); pud=pudz*uWet; diffuseColor.rgb*=1.-.5*wt-.12*pud; gR=mix(gR,.30+.16*n3,wt); gR=mix(gR,.04,pud); gN*=1.-.55*wt; gN*=1.-pud*.98; gRef=max(.03+.05*wear*(1.-gR),wt*(.30+.70*pud)); }
 else if (gt < 2.5) { // kaldırım plakaları
  vec2 tz=vec2(1.5,1.5); vec2 tq=gp/tz; vec2 g=abs(fract(tq)-.5); float jx=max(g.x,g.y); float jw=.0065+gaa*.35; float l=smoothstep(.5-jw*2.2,.5-jw*.6,jx); float th=hg(floor(tq)); vec2 uo=vec2(th*7.3,hg(floor(tq)+5.)*5.1); tc=tCol(1.,gp/2.6+uo,gdx/2.6,gdy/2.6); tn=tNrm(1.,gp/2.6+uo,gdx/2.6,gdy/2.6); vec3 c=tc*mix(vec3(1.),bcol/vec3(.485,.434,.371),.55)*(.80+.18*th)*mac; float dirt=smoothstep(.42,.5,jx)*.35+smoothstep(.55,.8,n2+.3*n3-.1)*.28; c*=1.-dirt*vec3(.8,.9,1.); c*=mix(1.,.38,l*gfade); vec2 gq=gp*1.9; float gu=smoothstep(.055,.035,length(fract(gq)-.5+(vec2(hg(floor(gq)),hg(floor(gq)+3.))-.5)*.7))*step(.88,hg(floor(gq)+11.))*gfin; c=mix(c,c*.42,gu);
  gN=vec3(tn.x,0.,-tn.y)*2.6*gfin+vec3((th-.5)*.012,0.,(hg(floor(tq)+9.)-.5)*.012)+vec3(sign(fract(tq.x)-.5)*step(g.y,g.x),0.,sign(fract(tq.y)-.5)*step(g.x,g.y))*l*.5*gfade; gR=clamp(tn.z+.04*n3,.4,1.); diffuseColor.rgb=c; float wt=clamp(uWet*1.1-.1*n3,0.,1.); pud=pudz*uWet*.8; diffuseColor.rgb*=1.-.40*wt; gR=mix(gR,.32,wt); gR=mix(gR,.05,pud); gN*=1.-pud*.95; gRef=max(.03,wt*(.22+.7*pud)); }
 else if (gt < 3.5) { nt(4.,gp/2.3,gdx/2.3,gdy/2.3,tc,tn); vec3 dc,dn; nt(5.,gp/3.7,gdx/3.7,gdy/3.7,dc,dn); float dr=smoothstep(.56,.80,n2*.7+n1*.5+.12*n3); diffuseColor.rgb=mix(tc*vec3(.80,.92,.72),dc*vec3(.95,.9,.75),dr*.8)*mac*(.85+.3*n3); gN=mix(vec3(tn.x,0.,-tn.y),vec3(dn.x,0.,-dn.y),dr)*.75; gR=.92; diffuseColor.rgb*=1.-.3*uWet; }
 else if (gt < 4.5) { // kum
  nt(6.,gp/1.7,gdx/1.7,gdy/1.7,tc,tn); float wsh=gp.y-seaZ(gp.x)+n3*1.4; float swp=fract((wsh*.30+uTime*.78+sin(gp.x*.031)*1.7+sin(gp.x*.083+2.)*.5)/6.2831853); float wetS=max(smoothstep(-8.5,-3.,wsh),smoothstep(-6.,-1.,wsh)*(.7+.3*swp)); vec3 c=tc*vec3(1.30,1.34,1.42)*mac; float rp=sin(gp.y*5.2+sin(gp.x*.7)*1.5+n2*10.)*.5+.5; float fp=0.; vec2 fN=vec2(0.); if(gfin>0.){ for(int i=0;i<2;i++){ vec2 q=gp*(1.05+.5*float(i))+float(i)*3.7; vec2 ci=floor(q); float h=hg(ci+float(i)*17.); vec2 o=(vec2(hg(ci+1.),hg(ci+2.))-.5)*.5; vec2 f=fract(q)-.5-o; float a=h*6.28; f=mat2(cos(a),-sin(a),sin(a),cos(a))*f; f.x*=2.1; float r=length(f)/.19; float d=smoothstep(1.,.55,r)*step(.32,h); float rim=smoothstep(.35,0.,abs(r-1.08))*step(.32,h); fp+=d-rim*.45; fN+=normalize(f+1e-4)*smoothstep(.5,.95,r)*smoothstep(1.35,1.,r)*step(.32,h); } }
  float dryK=1.-wetS; c*=mix(1.,(.90+.14*rp),gfade*dryK*.7)*(1.-.17*clamp(fp,0.,1.)*dryK*gfin); c=mix(c,c*vec3(.50,.46,.42),wetS); gN=vec3(tn.x,0.,-tn.y)*.55*(1.-.6*wetS)+(vec3(0.,0.,cos(gp.y*5.2+sin(gp.x*.7)*1.5+n2*10.)*.10*gfade)+vec3(fN.x,0.,fN.y)*.5*gfin)*dryK; gR=mix(.95,.22,wetS*wetS); gRef=wetS*wetS*.75; diffuseColor.rgb=c*mix(1.,.6,uWet*dryK); }
 else if (gt < 5.5) { // sahil yürüyüş yolu: iki renk dökme mozaik
  vec2 g=gp/3.2; float wv=sin(g.x*3.14159*1.)*.32; float bd=abs(fract(g.y+wv)-.5); float k=smoothstep(.25-gaa*.12,.25+gaa*.12+.004,bd); vec2 sq=gp/.62; vec2 e=abs(fract(sq)-.5); float jt=smoothstep(.485-gaa*.8,.497,max(e.x,e.y))*gfade; float id=hg(floor(sq)); tc=tCol(13.,gp/2.1,gdx/2.1,gdy/2.1); tn=tNrm(13.,gp/2.1,gdx/2.1,gdy/2.1); float sp=smoothstep(.60,.72,texture2D(uNoise,gp*3.1).b)*gfin; vec3 ca=vec3(.62,.36,.30), cb=vec3(.80,.70,.58); vec3 c=mix(ca,cb,k)*mix(vec3(1.),bcol/vec3(.62,.51,.35),.35)*(tc/.36)*(.86+.2*id)*mac; c*=1.-.35*sp*vec3(.3,.5,.6); c*=mix(1.,.55,jt); c*=1.-.22*smoothstep(.55,.8,n2); gN=vec3(tn.x,0.,-tn.y)*1.2*gfin+vec3((id-.5)*.012,0.,(hg(floor(sq)+4.)-.5)*.012); gR=mix(.52+.2*n3,.2,uWet); pud=pudz*uWet*.7; gR=mix(gR,.04,pud); gRef=.05+uWet*(.35+.5*pud); diffuseColor.rgb=c*(1.-.3*uWet); }
 else if (gt < 6.5) { vec2 u=gp.yx/vec2(2.4,1.5); vec2 ux=gdx.yx/vec2(2.4,1.5), uy=gdy.yx/vec2(2.4,1.5); float id=floor(gp.x/.1875); u.x+=hg(vec2(id,3.))*3.; tc=tCol(15.,vec2(u.y,u.x),ux.yx,uy.yx); tn=tNrm(15.,vec2(u.y,u.x),ux.yx,uy.yx); float bj=smoothstep(.0045+gaa*.4,.0,abs(fract(gp.y/2.4+hg(vec2(id,7.)))-.5)*2.4)*gfade; vec3 c=tc*vec3(2.5,1.75,1.18)*(.72+.5*hg(vec2(id,1.)))*mac*(1.-.6*bj); c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.05,1.,.93),.35*n2); gN=vec3(tn.x,0.,-tn.y)*1.1*gfin; gR=mix(.68,.28,uWet*.85); gRef=.03+.32*uWet; diffuseColor.rgb=c*(1.-.4*uWet); }
 else { float L=gt<7.5?3.:gt<8.5?2.:gt<9.5?14.:gt<10.5?16.:5.; float sc=gt<7.5?2.6:gt<8.5?2.2:gt<9.5?1.9:gt<10.5?2.8:4.6; if(gt<8.5||gt>9.5&&gt<10.5){ tc=tCol(L,gp/sc,gdx/sc,gdy/sc); tn=tNrm(L,gp/sc,gdx/sc,gdy/sc); } else nt(L,gp/sc,gdx/sc,gdy/sc,tc,tn);
  vec3 c=tc*mix(vec3(1.),bcol*2.4,gt>8.5&&gt<9.5?.35:gt<8.5?.18:.0); gN=vec3(tn.x,0.,-tn.y)*(gt<8.5?1.1:.8); gR=clamp(tn.z,.25,1.); gRef=gt<10.5?.04:0.; if(gt>10.5){ vec3 lc,ln; nt(4.,gp/3.1,gdx/3.1,gdy/3.1,lc,ln); float gk=smoothstep(.36,.66,n1*.6+n2*.6); c=mix(c*vec3(.98,.92,.74),lc*vec3(.72,.80,.52),gk*.85); vec3 wn=normalize(cross(dFdx(vWP),dFdy(vWP))); float sl=smoothstep(.80,.62,abs(wn.y)); if(sl>0.){ vec2 ru=vec2(gp.x+gp.y*.6,vWP.y*1.3)/6.; vec3 rc=tCol(7.,ru,dFdx(ru),dFdy(ru)); c=mix(c,rc*vec3(.95,.84,.70),sl); } c*=bcol/max(dot(bcol,vec3(.33)),.05)*.33+.67; gR=.94; }
  c*=mac; diffuseColor.rgb=c*(1.-.4*uWet); if(gt<10.5){ pud=pudz*uWet*.6; gR=mix(gR,.3,uWet*.8); gR=mix(gR,.05,pud); gN*=1.-.8*pud; gRef=max(gRef,uWet*(.25+.6*pud)); } }
 if(uRain>.01&&gt>.5&&gt<10.5&&gaa<.09){ vec2 r=ripl(gp)*uRain*(.10+.5*pud)*clamp(1.3-gaa*14.,0.,1.); gN.x+=r.x; gN.z+=r.y; }`,
  nrm: 'normal = normalize(normal + (viewMatrix*vec4(gN.x,0.,gN.z,0.)).xyz);',
  surf: ' roughnessFactor = gR; metalnessFactor = 0.;', emis: ' totalEmissiveRadiance = diffuseColor.rgb * vec3(1.,.93,.84) * vM.y;', final: ' gl_FragColor.a = 1.-clamp(gRef,0.,.98);'
});
{ const f = groundMat.onBeforeCompile; groundMat.onBeforeCompile = s => { f(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGU;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vGU=uv;'); }; }
export const markMat = uber({ key: 'mark', polygonOffset: true, uniforms: { uTA: TX.A, uTN: TX.N }, fpars: TGLSL, detail: 0, color: ' { vec2 p=vWP.xz; vec2 dx=dFdx(p), dy=dFdy(p); vec3 a=tCol(0.,p/3.4,dx/3.4,dy/3.4); float n3=texture2D(uNoise,p*.6).b, n2=texture2D(uNoise,p*.21).g, l=dot(a,vec3(.33))/.108; float wr=smoothstep(.40,.74,n3*.6+n2*.5+(1.-l)*.45); diffuseColor.rgb=mix(diffuseColor.rgb*(.72+.3*l),a*.95,wr*.72); diffuseColor.rgb*=1.-.35*uWet; }', surf: ' roughnessFactor=mix(.72,.3,uWet);' });

/* ---------- saat → ışık ---------- */
export const sunEl = h => h >= 6 && h <= 19.75 ? Math.sin((h - 6) / 13.75 * PI) * 64 : -Math.sin((h > 19.75 ? h - 19.75 : h + 4.25) / 10.25 * PI) * 40;
const sunAz = h => { let t = (h - 6) / 13.75; if (h < 1) t = (h + 24 - 6) / 13.75; return -.25 + t * 2.33; };
const DV = (el, az) => V(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)), MOON = V(-.35, .52, .72).normalize(), avg3 = a => (a[0] + a[1] + a[2]) / 3;
export const WX = { cov: .40, haze: 1, dark: 0, rain: 0, wet: 0, wind: 1 };

export class Gfx {
  constructor(canvas, q) {
    this.q = q; const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
    r.shadowMap.enabled = q.shadow > 0; { const sm = r.shadowMap, f = sm.render; sm.render = (l, s, c) => { const h = c === this.cam; if (h) c.layers.enable(3); f.call(sm, l, s, c); if (h) c.layers.disable(3); }; } r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NoToneMapping; r.info.autoReset = false; initTex(r, q.tex || 1024);
    this.scene = new T.Scene(); this.scene.fog = new T.FogExp2('#cde', .0016); this.cam = new T.PerspectiveCamera(58, 1, .25, 5200);
    this.sun = new T.DirectionalLight('#fff', 3); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(q.shadow || 512, q.shadow || 512); s.camera.near = 1; s.camera.far = 520; s.bias = -.0005; s.normalBias = .05; s.radius = 2; this.shR = 52;
    this.scene.add(this.sun, this.sun.target); this.sky = null; this.S = new Sky(r, q, U.uNoise.value); this.skyMat = this.S.dome; this.skyMat.uniforms.uTime = U.uTime; this.skyMat.uniforms.uStars = U.uStars;
    this.sky = new T.Mesh(new T.IcosahedronGeometry(10, 4), this.skyMat); this.sky.frustumCulled = false; this.sky.renderOrder = -100; this.scene.add(this.sky);
    this.envScene = new T.Scene(); this.envM = this.skyMat.clone(); this.envM.uniforms = { ...this.skyMat.uniforms, uEnv: { value: 1 } }; const es = new T.Mesh(this.sky.geometry, this.envM); this.envScene.add(es); this.pm = new T.PMREMGenerator(r); this.envT = -99; this.envA = 0;
    this.far = new FarShadow(r, q.far || 2048);
    this.lamps = []; for (let i = 0; i < q.lights; i++) { const l = new T.PointLight('#ffc98a', 0, 26, 1.6); this.scene.add(l); this.lamps.push(l); }
    this.head = new T.SpotLight('#fff0cf', 0, 60, .55, .6, 1.2); this.scene.add(this.head, this.head.target); this.wx = { ...WX };
    this.initPost(); this.hour = 10; this.resize();
  }
  setHour(h, force) {
    this.hour = h; h = ((h % 24) + 24) % 24; const w = this.wx, el = sunEl(h) * PI / 180, az = sunAz(h), sd = DV(el, az), key = h + w.haze * 7 + w.dark * 31 + w.cov * 3;
    const night = h > 12 ? smooth(19.7, 20.8, h) : 1 - smooth(5.1, 6.3, h); U.uNight.value = night; U.uStars.value = h > 12 ? smooth(20.3, 21.6, h) : 1 - smooth(4, 5.5, h);
    if (Math.abs(key - (this.lk ?? 1e9)) > .012 || force) {
      this.lk = key; const E = 9.4, hz = w.haze * (1 + .7 * smooth(.35, .05, sd.y)), s = [sd.x, sd.y, sd.z], tr = sunT([0, RP0, 0], s, hz), dim = lerp(1, .05, w.dark); SU.uSunA.value.copy(sd); SU.uE.value = E; SU.uHz.value = hz; SU.uCdk.value = w.dark; SU.uCov.value = w.cov;
      const A = [0, 0, 0], H = [0, 0, 0], Z = atmo([0, 1, 0], s, E, hz, 7); let W = 0; for (const e of [.06, .4, .95]) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, d = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], c = atmo(d, s, E, hz, 7), k = Math.sin(e) * Math.cos(e); for (let j = 0; j < 3; j++) { A[j] += c[j] * k; if (e < .1) H[j] += c[j] / 6; } W += k; } for (let j = 0; j < 3; j++) A[j] /= W;
      const gl = [.020, .0135, .026].map(v => v * night * 1.35); SU.uGlow.value.setRGB(...gl); SU.uEM.value = night * .55; SU.uMoonA.value.copy(MOON); const am = [.012, .018, .034].map(v => v * night); for (let j = 0; j < 3; j++) { A[j] += am[j] + gl[j] * .8; H[j] += am[j] + gl[j]; Z[j] += am[j] + gl[j] * .2; }
      if (w.dark > 0) { const g = avg3(A) * 1.15; for (let j = 0; j < 3; j++) { A[j] = lerp(A[j], g * [.96, 1, 1.05][j], w.dark * .85); H[j] = lerp(H[j], g, w.dark * .85); Z[j] = lerp(Z[j], g * .8, w.dark * .85); } }
      U.uHor.value.setRGB(...H); U.uZen.value.setRGB(...Z); SU.uAmbC.value.setRGB(...A); const Al = avg3(A), sy = Math.max(0, sd.y);
      const day = smooth(-.012, .05, sd.y), mo = smooth(-.05, -.16, sd.y); this.moon = day <= .001 && mo > 0; const sc = this.sun.color; if (!this.moon) { const mx = Math.max(tr[0], tr[1], tr[2], 1e-4); sc.setRGB(tr[0] / mx, tr[1] / mx, tr[2] / mx); this.sun.intensity = mx * E * .92 * dim * day; U.uSunDir.value.copy(sd); this.dir = sd.clone(); if (this.dir.y < .1) { this.dir.y = .1; this.dir.normalize(); } } else { sc.setRGB(.62, .78, 1); this.sun.intensity = .42 * mo * lerp(1, .12, w.dark); U.uSunDir.value.copy(MOON); this.dir = MOON.clone(); }
      U.uSunCol.value.copy(sc).multiplyScalar(this.sun.intensity * .31); U.uSunE.value.copy(sc).multiplyScalar(this.sun.intensity); this.skyMat.uniforms.uSunD.value.setRGB(...tr).multiplyScalar(dim); const si = this.sun.intensity * Math.max(0, this.dir.y);
      LU.uBnc.value.set((sc.r * si + A[0] * PI * .8) * .27, (sc.g * si + A[1] * PI * .8) * .25, (sc.b * si + A[2] * PI * .8) * .215); U.uAmb.value = clamp(Al * 2.6, .06, 1.1);
      this.scene.fog.color.setRGB(...H); this.fogD = lerp(.00062, .0011, night) * (.55 + .45 * hz) * lerp(1, 2.6, w.dark); LU.uFog.value.set(this.fogD, lerp(420, 900, w.dark), 0, 4.4); this.scene.fog.density = this.fogD * .9; U.uFogSun.value.copy(this.scene.fog.color);
      SU.uCS.value.z = this.moon ? 0 : .82 * smooth(.02, .2, sy) * (1 - w.dark); const dusk = smooth(.06, -.02, sd.y) * smooth(-.24, -.08, sd.y), gold = smooth(.0, .10, sd.y + .05) * smooth(.42, .14, sd.y); this.expo = lerp(lerp(1.15, .80, smooth(.0, .5, sy)), 2.3, night) * lerp(1, 1.25, w.dark * (1 - night)) * (1 + .55 * dusk); this.P && (this.P.sat.value = this.satB = (1.05 + .20 * gold + .14 * dusk) * (1 - .22 * w.dark)); { const K = [[1, [-.006, .008, .018], [1.030, 1.0, .960], .20], [gold * (1 - w.dark), [.022, -.003, .024], [1.070, .995, .885], .16], [dusk * (1 - w.dark), [.012, .0, .036], [1.03, .985, .985], .16], [night, [-.004, .006, .026], [1.045, 1.0, .925], .24], [w.dark, [-.004, .010, .014], [.980, 1.0, 1.0], .14]], a = [0, 0, 0], b = [0, 0, 0]; let c = 0, r = 1; for (let i = K.length - 1; i >= 0; i--) { const k = i ? K[i][0] * r : r; r -= k; for (let q = 0; q < 3; q++) { a[q] += K[i][1][q] * k; b[q] += K[i][2][q] * k; } c += K[i][3] * k; } if (this.P) { this.P.gSh.value.set(...a); this.P.gHi.value.set(...b); this.P.gCo.value = c; } } this.volK = lerp(1, .5, night); LU.uLampK.value = night; this.lampOn = night;
    }
    U.uWet.value = Math.max(w.wet, night * .5); LU.uRain.value = w.rain; U.uWind.value = w.wind; const t = U.uTime.value; SU.uWO.value.set(t * 9.5, t * 4.2); { const d = this.dir, k = 1900 / Math.max(d.y, .12); SU.uCS.value.x = SU.uWO.value.x + d.x * k; SU.uCS.value.y = SU.uWO.value.y + d.z * k; SU.uCS.value.w = w.cov; }
    if (force) { this.S.update(0, true); this.far.step(this.dir, true); this.env(); }
  }
  env() { const rt = this.pm.fromScene(this.envScene, 0, .1, 100, { size: 64 }); if (this.envRT) this.envRT.dispose(); this.envRT = rt; this.scene.environment = rt.texture; this.scene.environmentIntensity = 1; this.envT = this.lk; }
  follow(p) { // gölge kutusunu oyuncuyla birlikte, titremeden taşı
    const s = this.sun, d = this.dir, R = this.shR, c = s.shadow.camera; if (c.right !== R) { c.left = c.bottom = -R; c.right = c.top = R; c.updateProjectionMatrix(); }
    const st = R * 2 / s.shadow.mapSize.x * 4; const x = Math.round(p.x / st) * st, z = Math.round(p.z / st) * st, y = Math.round(p.y / 2) * 2; s.target.position.set(x, y, z); s.position.set(x + d.x * 240, y + d.y * 240, z + d.z * 240); s.target.updateMatrixWorld();
  }
  initPost() {
    const o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }; this.rt = new T.WebGLRenderTarget(4, 4, { ...o, depthBuffer: true, samples: this.q.msaa }); this.rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); this.rt.depthTexture.format = T.DepthFormat; this.ao = new T.WebGLRenderTarget(4, 4, { ...o, type: T.UnsignedByteType }); this.ao2 = this.ao.clone(); this.sr = new T.WebGLRenderTarget(4, 4, o); this.vo = new T.WebGLRenderTarget(4, 4, o); this.vo2 = this.vo.clone(); this.ex = [0, 1].map(() => new T.WebGLRenderTarget(1, 1, { ...o, minFilter: T.NearestFilter, magFilter: T.NearestFilter })); this.exk = 0; this.ex0 = true;
    this.mips = Array.from({ length: 6 }, () => new T.WebGLRenderTarget(4, 4, o)); const vs = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
    const mk = (fs, un) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false });
    this.mDown = mk(`uniform sampler2D t; uniform vec2 px; uniform float cl; varying vec2 vUv; vec3 s(float x,float y){ return min(texture2D(t,vUv+vec2(x,y)*px).rgb,vec3(cl)); }
void main(){ vec3 a=s(0.,0.), b=s(-1.,-1.), d=s(1.,-1.), e=s(-1.,1.), f=s(1.,1.), g=s(-2.,0.), h=s(2.,0.), i=s(0.,-2.), j=s(0.,2.); if(cl<100.){ float w0=.25/(1.+dot(a,vec3(.2))), w1=.125/(1.+dot(b,vec3(.2))), w2=.125/(1.+dot(d,vec3(.2))), w3=.125/(1.+dot(e,vec3(.2))), w4=.125/(1.+dot(f,vec3(.2))), w5=.0625/(1.+dot(g,vec3(.2))), w6=.0625/(1.+dot(h,vec3(.2))), w7=.0625/(1.+dot(i,vec3(.2))), w8=.0625/(1.+dot(j,vec3(.2))); gl_FragColor=vec4((a*w0+b*w1+d*w2+e*w3+f*w4+g*w5+h*w6+i*w7+j*w8)/(w0+w1+w2+w3+w4+w5+w6+w7+w8),1.); return; } gl_FragColor=vec4(a*.25+(b+d+e+f)*.125+(g+h+i+j)*.0625,1.); }`, { t: { value: null }, px: { value: new T.Vector2() }, cl: { value: 0 } });
    this.mUp = mk(`uniform sampler2D t; uniform vec2 px; uniform float k; varying vec2 vUv; void main(){ vec3 c=vec3(0.); for(int i=-1;i<2;i++) for(int j=-1;j<2;j++){ float w=(i==0?2.:1.)*(j==0?2.:1.); c+=texture2D(t,vUv+vec2(float(i),float(j))*px*1.2).rgb*w; } gl_FragColor=vec4(c/16.,k); }`, { t: { value: null }, px: { value: new T.Vector2() }, k: { value: 1 } }); this.mUp.transparent = true; this.mUp.blending = T.NormalBlending;
    this.mEx = mk(`uniform sampler2D t,p; uniform float k,base; varying vec2 vUv; void main(){ float s=0., w=0.; for(int i=0;i<12;i++) for(int j=0;j<8;j++){ vec2 u=(vec2(float(i),float(j))+.5)/vec2(12.,8.); vec2 q=(u-vec2(.5,.45))*vec2(1.5,1.7); float g=exp(-dot(q,q)*1.6); vec3 c=texture2D(t,u).rgb; float l=dot(c,vec3(.2126,.7152,.0722))*base; s+=log(clamp(l,.004,6.))*g; w+=g; } float a=exp(s/w); float e=clamp(pow(.26/a,.45),.60,1.8); float o=texture2D(p,vec2(.5)).r; gl_FragColor=vec4(k>=1.?e:mix(o,e,k),0.,0.,1.); }`, { t: { value: null }, p: { value: null }, k: { value: 1 }, base: { value: 1 } });
    const DEP = `uniform sampler2D tD; uniform vec4 cp; float ld(vec2 u){ float z=texture2D(tD,u).x; return cp.x*cp.y/(cp.y-z*(cp.y-cp.x)); } vec3 vp(vec2 u){ float d=ld(u); return vec3((u*2.-1.)*cp.zw*d,-d); } float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;
    this.cp = { value: new T.Vector4() }; const dU = { tD: { value: this.rt.depthTexture }, cp: this.cp };
    this.mAO = mk(`${DEP} uniform vec2 px; uniform float fr; varying vec2 vUv; void main(){ vec3 p=vp(vUv); if(-p.z>190.){ gl_FragColor=vec4(1.); return; } vec3 a=vp(vUv+vec2(px.x,0.))-p, b=p-vp(vUv-vec2(px.x,0.)), c=vp(vUv+vec2(0.,px.y))-p, d=p-vp(vUv-vec2(0.,px.y)); vec3 dx=abs(a.z)<abs(b.z)?a:b, dy=abs(c.z)<abs(d.z)?c:d; vec3 n=normalize(cross(dx,dy)); float o=0.; float ph=ign(gl_FragCoord.xy)*6.283; for(int k=0;k<2;k++){ float R=k==0?.32:1.9; float rs=min(R/(-p.z*cp.w*2.),.18); float s0=0.; for(int i=0;i<NS;i++){ float f=(float(i)+.5)/float(NS); float an=float(i)*2.399+ph; vec2 of=vec2(cos(an),sin(an))*sqrt(f)*rs; of.x*=cp.w/cp.z; vec3 q=vp(vUv+of)-p; float l=length(q)+1e-4; s0+=max(0.,dot(n,q)/l-.10)*smoothstep(R*1.7,R*.2,l); } o+=s0/float(NS)*(k==0?1.05:1.35); } float ao=clamp(1.-o*1.3,0.,1.); ao=mix(ao,1.,smoothstep(90.,190.,-p.z)); gl_FragColor=vec4(ao,ao,ao,1.); }`.replace(/NS/g, String(this.q.ns || 7)), { ...dU, px: { value: new T.Vector2() }, fr: { value: 0 } });
    this.mAB = mk(`${DEP} uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main(){ float d0=ld(vUv), s=0., w=0.; for(int i=-3;i<=3;i++){ vec2 u=vUv+dir*float(i); float d=ld(u); float k=exp(-float(i*i)*.12)*exp(-abs(d-d0)*(9./(1.+d0*.12))); s+=texture2D(t,u).r*k; w+=k; } gl_FragColor=vec4(vec3(s/w),1.); }`, { ...dU, t: { value: null }, dir: { value: new T.Vector2() } });
    this.mVB = mk(`${DEP} uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main(){ float d0=ld(vUv), w=0.; vec4 s=vec4(0.); for(int i=-3;i<=3;i++){ vec2 u=vUv+dir*float(i); float d=ld(u); float k=exp(-float(i*i)*.10)*(.04+exp(-abs(d-d0)*(4./(1.+d0*.25)))); s+=texture2D(t,u)*k; w+=k; } gl_FragColor=s/w; }`, { ...dU, t: { value: null }, dir: { value: new T.Vector2() } });
    this.mSR = mk(`${DEP} uniform sampler2D t,uNrm,uNoise; uniform mat4 iv; uniform vec3 upV; uniform float uTime; varying vec2 vUv; void main(){ float rf=1.-texture2D(t,vUv).a; if(rf<.02){ gl_FragColor=vec4(0.); return; } vec3 p=vp(vUv); if(-p.z>220.){ gl_FragColor=vec4(0.); return; } vec3 v=normalize(p); vec3 w=(iv*vec4(p,1.)).xyz; vec3 m=texture2D(uNrm,w.xz*.42).xyz*2.-1., m2=texture2D(uNrm,w.xz*2.3).xyz*2.-1.; float j=ign(gl_FragCoord.xy); vec3 N=normalize(upV+(vec4(m.x*.022+m2.x*.014,0.,m.y*.022+m2.y*.014,0.)*iv).xyz*(1.4-rf)); vec3 r=reflect(v,N); if(r.z>.92){ gl_FragColor=vec4(0.); return; } float st=.10+.02*-p.z; float tt=st*(.4+j); vec2 hu=vec2(-1.); float pt=0.; for(int i=0;i<26;i++){ vec3 q=p+r*tt; if(q.z>-.1) break; vec2 u=q.xy/(-q.z*cp.zw)*.5+.5; if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) break; float dz=-q.z-ld(u); if(dz>0.){ if(dz<.25+tt*.22){ float lo=pt,hi=tt; for(int k=0;k<5;k++){ float md=(lo+hi)*.5; vec3 qq=p+r*md; vec2 uu=qq.xy/(-qq.z*cp.zw)*.5+.5; if(-qq.z-ld(uu)>0.){ hi=md; u=uu; } else lo=md; } hu=u; } break; } pt=tt; tt+=st; st*=1.24; } if(hu.x<0.){ gl_FragColor=vec4(0.); return; } vec2 e=smoothstep(vec2(0.),vec2(.08,.06),hu)*smoothstep(vec2(0.),vec2(.08,.06),1.-hu); float F=.06+.94*pow(1.-max(dot(-v,N),0.),4.); float k=e.x*e.y*F*smoothstep(220.,120.,-p.z); vec3 c=min(texture2D(t,hu).rgb,vec3(14.)); gl_FragColor=vec4(c*k*rf,k*rf); }`, { ...dU, t: { value: null }, uNrm: U.uNrm, uNoise: U.uNoise, uTime: U.uTime, iv: { value: new T.Matrix4() }, upV: { value: V(0, 1, 0) } });
    // hacimsel ışık: güneş hüzmeleri + gece lamba ve neon pusu
    this.mVo = mk(`${LPARS} ${DEP} uniform mat4 iv; uniform vec3 sD,sC; uniform float vk; varying vec2 vUv; void main(){ vec3 p=vp(vUv); float L=length(p); vec3 wd=normalize((iv*vec4(p/L,0.)).xyz), o=(iv*vec4(0.,0.,0.,1.)).xyz; float D=min(L,230.), j=ign(gl_FragCoord.xy); float ds=D/float(NV); float s=0.; vec3 lp=vec3(0.); for(int i=0;i<NV;i++){ float t=(float(i)+j)*ds; vec3 w=o+wd*t; float hf=exp(-max(w.y,0.)/46.); s+=farSh(w)*hf; lp+=lampV(w)*exp(-max(w.y,0.)/9.); } float mu=dot(wd,sD); float ph=mix((1.-.55*.55)/pow(1.+.55*.55-1.1*mu,1.5),(1.-.82*.82)/pow(1.+.82*.82-1.64*mu,1.5),.35)*.0796; gl_FragColor=vec4(sC*ph*s*ds*vk*.0019*cldSh(o)+lp*ds*.0052,1.); }`.replace(/NV/g, String(this.q.nv || 14)), { ...dU, ...COMMON, iv: { value: new T.Matrix4() }, sD: U.uSunDir, sC: U.uSunE, vk: { value: 1 } });
    this.P = { ao: { value: null }, sr: { value: null }, vo: { value: null }, ex: { value: null }, aoK: { value: 1 }, srK: { value: 1 }, voK: { value: 1 }, blK: { value: .05 }, spx: { value: new T.Vector2() }, t: { value: null }, b: { value: null }, uTime: U.uTime, asp: { value: 1 }, expo: { value: 1 }, wave: { value: new T.Vector4(.5, .5, 0, 0) }, speed: { value: 0 }, flash: { value: 0 }, red: { value: 0 }, sat: { value: 1 }, night: U.uNight, fade: { value: 0 }, dof: { value: 0 }, px: { value: new T.Vector2() }, lens: { value: 0 }, sunS: { value: V(0, 0, 0) }, drop: { value: 0 }, tmk: { value: 2 }, gSh: { value: V() }, gHi: { value: V(1, 1, 1) }, gCo: { value: .18 } };
    this.mOut = mk(`uniform sampler2D ao,sr,vo,ex; uniform float aoK,srK,voK,blK; uniform vec2 spx; uniform sampler2D t,b; uniform float uTime,asp,expo,speed,flash,red,sat,night,fade,dof,drop; uniform vec4 wave; uniform vec3 sunS; uniform vec2 px; varying vec2 vUv;
uniform float tmk,gCo; uniform vec3 gSh,gHi;
// renk düzenleme: gölgeye ve ışığa ayrı ton, hafif S eğrisi (saate ve havaya göre)
vec3 grade(vec3 c){ vec3 p=pow(clamp(c,0.,1.),vec3(1./2.2)); float l=dot(p,vec3(.2126,.7152,.0722)); p+=gSh*(1.-p)*pow(1.-l,2.2); p*=mix(vec3(1.),gHi,smoothstep(.28,.95,l)); p=mix(p,p*p*(3.-2.*p),gCo); return pow(clamp(p,0.,1.),vec3(2.2)); }
vec3 agx(vec3 x){ const mat3 a=mat3(.842479062,.042328242,.042375655,.0784336,.878468636,.0784336,.079223745,.079166127,.879142974); const mat3 o=mat3(1.196879005,-.052896852,-.052971636,-.098020881,1.15190313,-.09804345,-.099029744,-.098961177,1.151073673); x=a*max(x,0.); x=clamp((log2(max(x,1e-6))+12.47393)/(4.026069+12.47393),0.,1.); vec3 x2=x*x, x4=x2*x2; x=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232; x=pow(max(x,0.),vec3(1.35)); x=mix(vec3(dot(x,vec3(.2126,.7152,.0722))),x,1.4); x=o*x; return pow(max(x,0.),vec3(2.2)); }
vec3 aces(vec3 x){ const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777); const mat3 o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=a*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081); return clamp(o*x,0.,1.); }
vec3 gt(vec3 x){ const float P=1.,a=1.05,m=.20,l=.34,c=1.28,b=0.; float l0=((P-m)*l)/a, S0=m+l0, S1=m+a*l0, C2=(a*P)/(P-S1), CP=-C2/P; vec3 w0=1.-smoothstep(0.,m,x), w2=step(m+l0,x), w1=1.-w0-w2; vec3 T=m*pow(x/m,vec3(c))+b, S=P-(P-S1)*exp(CP*(x-S0)), L=m+a*(x-m); return T*w0+L*w1+S*w2; }
vec3 tm(vec3 x){ x=max(x,0.); if(tmk<.5) return agx(x); if(tmk<1.5) return aces(x); vec3 h=mat3(.90,.05,.05,.05,.90,.05,.05,.05,.90)*x; vec3 g=gt(h); if(tmk<2.5) return mix(aces(x*1.22),g,.42); return mix(g,agx(x*1.1),.35); }
void main(){ vec2 u=vUv; vec2 c=u-.5; 
 if(wave.w>0.){ vec2 q=u-wave.xy; q.x*=asp; float r=length(q); float d=r-wave.z; float k=exp(-d*d*260.)*wave.w; u-=normalize(q+1e-5)*k*.05*vec2(1./asp,1.); }
 if(drop>.01){ vec2 q=u*vec2(asp,1.)*7.; vec2 id=floor(q); float h=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5); q.y+=uTime*(.02+.05*h); vec2 f=fract(q)-.5; float r=length(f-(vec2(h,fract(h*17.))-.5)*.6); u+=f*smoothstep(.12*h+.02,.0,r)*.06*drop*step(.6,h); }
 float e=dot(c,c); vec3 col; vec2 ca=c*e*.0035*(1.+wave.w*4.+speed*2.);
 if(dof>.01){ col=vec3(0.); float w=0.; for(int i=0;i<16;i++){ float a=float(i)*2.4; float r=sqrt(float(i)+.5)*.25; vec2 o=vec2(cos(a),sin(a))*r*dof*smoothstep(.08,.5,length(c*vec2(1.,.8)))*.011*vec2(1./asp,1.); vec3 s=texture2D(t,u+o).rgb; float g=1.+min(dot(s,vec3(.3)),4.); col+=s*g; w+=g; } col/=w; }
 else if(speed>.01){ col=vec3(0.); for(int i=0;i<8;i++){ float f=float(i)/8.; col+=texture2D(t,u-c*f*speed*.07*smoothstep(.04,.3,e)).rgb; } col/=8.; }
 else col=vec3(texture2D(t,u+ca).r,texture2D(t,u).g,texture2D(t,u-ca).b);
 { float A=mix(1.,texture2D(ao,u).r,aoK); float lm=dot(col,vec3(.33))*expo; A=mix(A,1.,smoothstep(.55,2.2,lm)); col*=mix(vec3(A),vec3(pow(A,.80),A,pow(A,1.06)),.6); if(srK>0.){ vec4 q=texture2D(sr,u)*.28; float w=.28; for(int i=1;i<4;i++){ float f=float(i); float g=.2/f; q+=(texture2D(sr,u+vec2(0.,spx.y*f*2.2))+texture2D(sr,u-vec2(0.,spx.y*f*2.2)))*g+(texture2D(sr,u+vec2(spx.x*f*.9,0.))+texture2D(sr,u-vec2(spx.x*f*.9,0.)))*g*.4; w+=g*2.8; } q/=w; col=col*(1.-q.a*.85*srK)+q.rgb*srK; } }
 if(voK>0.) col+=texture2D(vo,u).rgb*voK;
 if(blK>0.) col=mix(col,texture2D(b,u).rgb,blK);
 if(sunS.z>0.){ vec2 d=(vUv-sunS.xy)*vec2(asp,1.); float k=0.; vec2 ax=-(sunS.xy-.5)*2.; for(int i=0;i<5;i++){ float f=.28+.36*float(i); vec2 q=(vUv-(sunS.xy+ax*f))*vec2(asp,1.); float R=.02+.022*fract(float(i)*2.7+.3); k+=smoothstep(R,R*.72,length(q))*.012*(1.+.5*float(i&1)); } col+=vec3(1.,.72,.5)*(k+.02*exp(-abs(d.y)*60.)*exp(-abs(d.x)*2.2))*sunS.z; }
 float ev=texture2D(ex,vec2(.5)).r; col*=expo*ev; col=mix(col,col*vec3(1.25,.55,.5),red*smoothstep(.02,.45,e)*.8);
 col*=1.-smoothstep(.16,.98,e*1.75)*.38; col=tm(col); float l=dot(col,vec3(.2126,.7152,.0722)); col=mix(vec3(l),col,sat); col=grade(col);
 col=mix(col,vec3(1.,.985,.95),clamp(flash,0.,1.)); col*=1.-fade; col=pow(clamp(col,0.,1.),vec3(1./2.2)); col+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.016; gl_FragColor=vec4(col,1.); }`, this.P);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    this.fsq = new T.Mesh(g, this.mOut); this.fsq.frustumCulled = false; this.ps = new T.Scene(); this.ps.add(this.fsq); this.pc = new T.Camera();
  }
  resize() {
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, this.q.dpr) * (this.scale || 1); this.r.setPixelRatio(1); this.r.setSize(Math.max(2, Math.round(w * d)), Math.max(2, Math.round(h * d)), false);
    const W = this.r.domElement.width, H = this.r.domElement.height; this.W = W; this.H = H; this.rt.setSize(W, H); let a = W, b = H; for (const m of this.mips) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); m.setSize(a, b); } const hw = Math.max(2, W >> 1), hh = Math.max(2, H >> 1); this.ao.setSize(hw, hh); this.ao2.setSize(hw, hh); this.sr.setSize(hw, hh); this.vo.setSize(Math.max(2, W >> 2), Math.max(2, H >> 2)); this.vo2.setSize(Math.max(2, W >> 2), Math.max(2, H >> 2)); this.P.spx.value.set(1 / hw, 1 / hh);
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.P.asp.value = w / h; this.P.px.value.set(1 / W, 1 / H);
  }
  pass(m, rt) { this.fsq.material = m; this.r.setRenderTarget(rt); this.r.render(this.ps, this.pc); }
  // çevrenin canlı küp haritası: araba, cam ve vitrinler gerçekten sokağı yansıtır
  cube(p) {
    if (!this.q.cube) { U.uCubeK.value = 0; return; } if (!this.cr) { this.cr = new T.WebGLCubeRenderTarget(this.q.cube, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter }); this.cc = new T.PerspectiveCamera(90, 1, .4, 900); this.cc.layers.set(1); this.cf = 0; this.cn = 0; this.cs = this.sky.clone(); this.cs.layers.set(1); this.scene.add(this.cs); this.cs.visible = false; }
    const D = [[1, 0, 0, 0, 1, 0], [-1, 0, 0, 0, 1, 0], [0, 1, 0, 0, 0, -1], [0, -1, 0, 0, 0, 1], [0, 0, 1, 0, 1, 0], [0, 0, -1, 0, 1, 0]], r = this.r, c = this.cc, once = this.cn < 6; const n = once ? 6 : 1; const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; const cube = U.uCube.value; U.uCube.value = null; const k = U.uCubeK.value; U.uCubeK.value = 0; this.cs.visible = true; this.sky.visible = false;
    for (let i = 0; i < n; i++) { const f = this.cf; this.cf = (this.cf + 1) % 6; if (f === 0 || once) this.cpos = V(p.x, p.y + 1.6, p.z); const d = D[f]; c.position.copy(this.cpos); c.up.set(d[3], d[4], d[5]); c.up.multiplyScalar(-1); c.lookAt(this.cpos.x + d[0], this.cpos.y + d[1], this.cpos.z + d[2]); c.projectionMatrix.makePerspective(-.4, .4, .4, -.4, .4, 900); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld(true); this.cs.position.copy(c.position); this.cr.texture.generateMipmaps = f === 5 || once && i === 5; r.setRenderTarget(this.cr, f); r.clear(); r.render(this.scene, c); this.cn++; }
    this.cs.visible = false; this.sky.visible = true; r.shadowMap.autoUpdate = au; U.uCube.value = this.cr.texture; U.uCubeK.value = this.cn >= 6 ? 1 : k; r.setRenderTarget(null);
  }
  // gökyüzü, uzak gölge ve ortam ışığı: kare başına küçük bir dilim
  tick(dt) { const n = this.S.update(dt); this.far.step(this.dir); this.envA += dt; if (n && (this.envA > 6 || Math.abs((this.envT ?? 0) - this.lk) > .12)) { this.envA = 0; this.env(); } }
  render(dt = .016) {
    const { r, cam, P } = this; r.info.reset(); U.uSunDirV.value.copy(U.uSunDir.value).transformDirection(cam.matrixWorldInverse); this.sky.position.copy(cam.position);
    const s = V().copy(SU.uSunA.value).multiplyScalar(1000).add(cam.position).project(cam), f = V(); cam.getWorldDirection(f); const vis = f.dot(SU.uSunA.value) > .1 && SU.uSunA.value.y > 0 ? 1 - smooth(.7, 1.15, Math.max(Math.abs(s.x), Math.abs(s.y))) : 0; P.sunS.value.set(s.x * .5 + .5, s.y * .5 + .5, vis * (this.q.bloom ? 1 : 0) * (this.sunVis ?? 0));
    r.shadowMap.needsUpdate = true;
    r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, cam);
    const tn = Math.tan(cam.fov * PI / 360); this.cp.value.set(cam.near, cam.far, tn * cam.aspect, tn); const hx = 1 / this.ao.width, hy = 1 / this.ao.height;
    if (this.q.ao) { this.mAO.uniforms.px.value.set(hx, hy); this.pass(this.mAO, this.ao); this.mAB.uniforms.t.value = this.ao.texture; this.mAB.uniforms.dir.value.set(hx * 1.15, 0); this.pass(this.mAB, this.ao2); this.mAB.uniforms.t.value = this.ao2.texture; this.mAB.uniforms.dir.value.set(0, hy * 1.15); this.pass(this.mAB, this.ao); P.ao.value = this.ao.texture; } P.aoK.value = this.q.ao ? 1 : 0;
    if (this.q.ssr) { const u = this.mSR.uniforms; u.t.value = this.rt.texture; u.iv.value.copy(cam.matrixWorld); u.upV.value.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); this.pass(this.mSR, this.sr); P.sr.value = this.sr.texture; } P.srK.value = this.q.ssr ? 1 : 0;
    if (this.q.vol) { const u = this.mVo.uniforms; u.iv.value.copy(cam.matrixWorld); u.vk.value = this.volK * (.6 + .4 * this.wx.haze); this.pass(this.mVo, this.vo); const vx = 1 / this.vo.width, vy = 1 / this.vo.height; this.mVB.uniforms.t.value = this.vo.texture; this.mVB.uniforms.dir.value.set(vx, 0); this.pass(this.mVB, this.vo2); this.mVB.uniforms.t.value = this.vo2.texture; this.mVB.uniforms.dir.value.set(0, vy); this.pass(this.mVB, this.vo); P.vo.value = this.vo.texture; } P.voK.value = this.q.vol ? 1 : 0;
    let src = this.rt.texture, w = this.W, h = this.H; const M_ = this.mips; M_.forEach((m, i) => { this.mDown.uniforms.t.value = src; this.mDown.uniforms.px.value.set(1 / w, 1 / h); this.mDown.uniforms.cl.value = i ? 1e3 : 60; this.pass(this.mDown, m); src = m.texture; w = m.width; h = m.height; });
    { const e = this.mEx.uniforms, a = this.ex[this.exk], b = this.ex[this.exk ^= 1]; e.t.value = M_[M_.length - 1].texture; e.p.value = a.texture; e.base.value = this.expo * (this.expoMul || 1); e.k.value = this.ex0 || this.snapEx ? 1 : 1 - Math.exp(-dt * 1.3); this.ex0 = this.snapEx = false; this.pass(this.mEx, b); P.ex.value = b.texture; }
    if (this.q.bloom) { const ac = r.autoClear; r.autoClear = false; for (let i = M_.length - 1; i > 0; i--) { this.mUp.uniforms.t.value = M_[i].texture; this.mUp.uniforms.px.value.set(1 / M_[i].width, 1 / M_[i].height); this.mUp.uniforms.k.value = .62; this.pass(this.mUp, M_[i - 1]); } r.autoClear = ac; P.b.value = M_[0].texture; P.blK.value = lerp(.055, .115, U.uNight.value); } else { P.b.value = null; P.blK.value = 0; }
    P.t.value = this.rt.texture; P.expo.value = this.expo * (this.expoMul || 1); this.pass(this.mOut, null);
  }
}
const RP0 = 6360e3 + 80;
/* ---------- deniz ---------- */
export { makeWater } from './water.js';
