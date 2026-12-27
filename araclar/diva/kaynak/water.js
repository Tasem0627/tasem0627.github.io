import { T, V, C, PI, TAU } from './util.js';
import { U, COMMON } from './gfx.js'; import { LPARS } from './light.js'; import { SU } from './sky.js';
/* Kameraya bağlı kutupsal ağ: Gerstner dalgaları, kıyıya yuvarlanan kırılan dalga, köpük, güneş pırıltısı */
const SEA = 'float seaZ(float x){ return 181.+sin(x*.021)*5.+sin(x*.053+1.)*2.2; }';
const WAVE = `${SEA}
uniform float uSw;
float shoreH(vec2 p, out float fr, out float sh){ sh=p.y-seaZ(p.x); float ph=sh*.30+uTime*.78+sin(p.x*.031)*1.7+sin(p.x*.083+2.)*.5; float s=fract(ph/6.2831853); float crest=pow(1.-abs(s*2.-1.),3.)*smoothstep(0.,.35,s); float env=smoothstep(46.,14.,sh)*smoothstep(-3.,7.,sh); fr=crest*env; return (crest*.62-.16)*env*(.65+.55*uSw); }
vec3 gers(vec2 p, float d, float att, out vec3 n, out float J){ vec3 o=vec3(0.); vec3 dn=vec3(0.); J=0.; float k0=uSw;
 for(int i=0;i<6;i++){ vec2 D; float L,A; if(i==0){D=vec2(.28,-.96);L=34.;A=.30;} else if(i==1){D=vec2(-.42,-.91);L=21.;A=.20;} else if(i==2){D=vec2(.62,-.78);L=13.;A=.115;} else if(i==3){D=vec2(-.12,-.99);L=8.1;A=.068;} else if(i==4){D=vec2(.85,-.52);L=5.;A=.038;} else {D=vec2(-.75,-.66);L=3.1;A=.020;}
  float k=6.2831853/L, w=sqrt(9.81*k); A*=k0*att*clamp(1.-d*.0016*(34./L)*.35,0.,1.); float f=k*dot(D,p)-w*uTime+float(i)*1.7; float Q=.75; o.xz+=D*Q*A*cos(f); o.y+=A*sin(f); float wa=k*A; dn.xz-=D*wa*cos(f); dn.y-=Q*wa*sin(f); J+=Q*wa*sin(f); } n=normalize(vec3(dn.x,1.+dn.y,dn.z)); return o; }`;
export function makeWater() {
  const P = [], I = [], S = 144, R = []; let r = .5; while (r < 5200) { R.push(r); r *= r < 60 ? 1.05 : r < 500 ? 1.075 : 1.14; if (r < 6) r += .12; } R.forEach((q, j) => { for (let i = 0; i <= S; i++) { const a = i / S * TAU; P.push(Math.cos(a) * q, 0, Math.sin(a) * q); } }); for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + S + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const m = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { ...COMMON, uTime: U.uTime, uNrm: U.uNrm, uNoise: U.uNoise, uSunDir: U.uSunDir, uSC: U.uSunE, uAmbC: SU.uAmbC, uC3: SU.uC3, uSw: { value: 1 }, uNight: U.uNight, uOff: { value: new T.Vector2() } },
    vertexShader: `uniform float uTime; uniform vec2 uOff; varying vec3 vW; varying vec3 vN; varying vec4 vI; ${WAVE}
void main(){ vec2 p=position.xz+uOff; float sh0=p.y-seaZ(p.x); float d=length(position.xz); vec3 n; float J, fr, sh; float att=smoothstep(4.,70.,sh0); vec3 o=gers(p,d,mix(.12,1.,att),n,J); float h=shoreH(p,fr,sh); float e=.35, f2,s2; float hx=shoreH(p+vec2(e,0.),f2,s2), hz=shoreH(p+vec2(0.,e),f2,s2); n=normalize(n+vec3(-(hx-h)/e,0.,-(hz-h)/e)*.9); vW=vec3(p.x+o.x,-.75+o.y+h,p.y+o.z); if(sh0<-9.) vW.y=-6.;  vN=n; vI=vec4(sh0,J,fr,o.y); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fragmentShader: `${LPARS} uniform float uTime,uNight,uSw; uniform sampler2D uNrm,uNoise; uniform sampler3D uC3; uniform vec3 uSunDir,uSC,uAmbC; varying vec3 vW; varying vec3 vN; varying vec4 vI; ${SEA}
float foamT(vec2 p, float k){ float a=texture(uC3,vec3(p*.11,uTime*.012)).a, b=texture(uC3,vec3(p*.23+.3,uTime*.02+.4)).g, c=texture2D(uNoise,p*.9).b; float n=(1.-a)*.44+(1.-b)*.34+c*.18+texture2D(uNoise,p*3.7).g*.14; return smoothstep(1.02-k,1.02-k+.30,1.-n)*(.72+.28*c); }
void main(){ vec3 v=vW-cameraPosition; float D=length(v); v/=D; vec2 p=vW.xz; float t=uTime; float cal=1./(1.+D*.012), far=smoothstep(60.,900.,D);
 vec3 a=texture2D(uNrm,p*.043+vec2(t*.013,-t*.021)).xyz*2.-1., b=texture2D(uNrm,p*.121+vec2(-t*.029,-t*.024)).xyz*2.-1., c=texture2D(uNrm,p*.41+vec2(t*.051,-t*.04)).xyz*2.-1., e=texture2D(uNrm,p*.0061+vec2(-t*.0016,-t*.0035)).xyz*2.-1.;
 vec2 rn=(a.xy*.20+b.xy*.17*mix(1.,.35,far)+c.xy*.13*cal+e.xy*.16)*(.55+.45*uSw); vec3 n=normalize(vN+vec3(rn.x,0.,rn.y)); if(dot(n,-v)<.02) n=normalize(n-v*(.02+dot(n,v)));
 float sh=p.y-seaZ(p.x); float gy=sh<0.? -.75+.89*pow(-sh/31.,1.2) : -.75-min(sh*.062,6.5); float dep=max(0.,vW.y-gy); float nv=max(dot(n,-v),0.); float F=.02+.98*pow(1.-nv,5.); F=mix(F,F*.72,far);
 vec3 r=reflect(v,n); r.y=abs(r.y)*.98+.02; vec3 refl=skyL(normalize(r),mix(1.2,4.2,clamp(far+.15,0.,1.)));
 float sv=farSh(vec3(vW.x,max(vW.y,-.4)+.4,vW.z))*cldSh(vW); vec3 E=uSC*max(uSunDir.y,0.)*sv+uAmbC*3.14159;
 vec3 ab=exp(-vec3(.95,.20,.155)*dep*(1.6+.9/max(nv,.25))*.62); vec3 bed=vec3(.60,.47,.32)*.31*E*ab; vec3 sct=vec3(.010,.115,.125)*E*(1.-ab)*.52*mix(1.,.55,smoothstep(20.,240.,sh)); 
 float cr=clamp(vI.w*1.1+vI.z*.9,0.,1.); vec3 sss=vec3(.03,.30,.26)*uSC*sv*pow(max(dot(v,normalize(vec3(uSunDir.x,0.,uSunDir.z)+vec3(0.,.12,0.))),0.),3.)*cr*.55;
 vec3 col=mix(bed+sct+sss,refl,F);
 { vec3 h=normalize(uSunDir-v); vec2 hf=texture2D(uNrm,p*1.7+vec2(t*.09,-t*.07)).xy*2.-1.; vec3 ng=normalize(n+vec3(hf.x,0.,hf.y)*.16*mix(1.,2.2,far)); float nh=max(dot(ng,h),0.); float al=mix(.0035,.02,far); float d2=al/(3.14159*pow(nh*nh*(al-1.)+1.,2.)); col+=uSC*sv*min(d2,60.)*F*.42*max(dot(n,uSunDir),0.); }
 float k=clamp(vI.y*1.1-.34,0.,1.)*.75*uSw+smoothstep(.22,.95,vI.z)*.78; float back=smoothstep(26.,3.,sh)*.46*(.6+.4*sin(sh*.30+t*.78+sin(p.x*.031)*1.7)); k=max(k,back); k=max(k,smoothstep(1.7,.1,sh+vI.z*2.2)*.75); float fo=foamT(p,clamp(k,0.,1.))*smoothstep(0.,.12,k); vec3 fc=vec3(.84,.87,.88)*(E*.318); col=mix(col,fc,clamp(fo,0.,.94)*mix(1.,.5,far));
 col+=lampV(vec3(vW.x,1.,vW.z-6.))*F*1.2; float fa=hazeA(cameraPosition,v,D); col=mix(col,hazeC(v),fa); float al=smoothstep(.0,.16,dep); gl_FragColor=vec4(col,max(al,fo*.8*smoothstep(0.,.03,dep))); }` });
  const w = new T.Mesh(g, m); w.frustumCulled = false; w.renderOrder = 1; w.userData.dyn = 1; w.onBeforeRender = (r, s, c) => { const q = V().setFromMatrixPosition(c.matrixWorld); m.uniforms.uOff.value.set(q.x, Math.max(q.z, 178)); }; w.userData.mat = m; return w;
}
