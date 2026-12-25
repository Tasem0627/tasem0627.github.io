/* Parçacıklar: hepsi zamanın işlevidir, kare kare hesap tutulmaz. t negatifse görünmezler. */
import { T2, cos, rastgele, sin } from './yardim.js';

const nokta = (KH, oz, uni, vs, fs, ek = {}) => {
  const T = KH.THREE;
  const g = new T.BufferGeometry();
  let n = 0;
  for (const [k, [a, b]] of Object.entries(oz)) g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), b)), (n = a.length / b);
  if (!oz.position) g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, vertexShader: vs, fragmentShader: fs, ...ek }));
  m.frustumCulled = false;
  m.userData.cast = false;
  m.visible = false;
  return m;
};
const EKLE = (T) => ({ blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor });

/* Ağaç yere çarpınca savrulan kar ve yayılan halka */
export function karPatlamasi(KH, yer, n = 700) {
  const T = KH.THREE;
  const r = rastgele(5);
  const v = [];
  const t = [];
  for (let i = 0; i < n; i++) {
    const a = r() * T2;
    const h = r();
    const s = h < 0.62 ? 7 + 13 * r() : 2 + 6 * r();
    v.push(cos(a) * s, h < 0.62 ? 0.6 + 3 * r() : 5 + 9 * r(), sin(a) * s);
    t.push(r(), r(), r(), r());
  }
  const u = { uT: { value: -1 }, uPx: { value: 800 }, uIsik: { value: new T.Vector3(1, 1, 1) } };
  const p = nokta(
    KH,
    { v: [v, 3], k: [t, 4] },
    u,
    `attribute vec3 v; attribute vec4 k; uniform float uT,uPx; varying vec2 vA; void main(){ float t=max(0.,uT-k.x*.08); float d=1.8+k.y*1.6; vec3 p=v*(1.-exp(-t*d))/d; p.xz+=normalize(v.xz)*(1.1+k.z*.8); p.y+=.25-1.15*t*t*(.35+.65*k.w)*.55; p.y=max(p.y,.08+.12*k.z); vec4 mv=modelViewMatrix*vec4(p,1.); float s=(.12+.55*k.w)*(1.+t*1.7); gl_PointSize=clamp(s*uPx/max(.4,-mv.z),1.,260.); vA=vec2((1.-smoothstep(1.2,4.2+k.y,t))*(.30+.4*k.z)*smoothstep(.35,1.6,-mv.z),k.w); gl_Position=projectionMatrix*mv; }`,
    'uniform vec3 uIsik; varying vec2 vA; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=length(q); if(r>1.)discard; float a=smoothstep(1.,.0,r); gl_FragColor=vec4(uIsik*(.82+.25*(-q.y)*(1.-r)),a*a*vA.x); }',
  );
  p.position.set(yer[0], 0, yer[1]);
  p.renderOrder = 7;
  const hal = new T.Mesh(
    new T.RingGeometry(0.02, 1, 72, 1).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { uA: { value: 0 }, uIsik: u.uIsik },
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -6,
      polygonOffsetUnits: -6,
      vertexShader: 'varying float r; void main(){ r=length(position.xz); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform float uA; uniform vec3 uIsik; varying float r; void main(){ float k=smoothstep(.62,.93,r)*smoothstep(1.,.95,r); gl_FragColor=vec4(uIsik*1.15,k*uA); }',
    }),
  );
  hal.position.set(yer[0], 0.09, yer[1]);
  hal.renderOrder = 3;
  hal.visible = false;
  hal.userData.cast = false;
  return {
    l: [p, hal],
    kur(t, px, isik) {
      p.visible = t >= 0 && t < 6;
      hal.visible = t >= 0 && t < 1.5;
      u.uT.value = t;
      u.uPx.value = px;
      if (isik) u.uIsik.value.copy(isik);
      const s = 1.5 + 20 * (1 - Math.exp(-Math.max(0, t) * 2.1));
      hal.scale.set(s, 1, s);
      hal.material.uniforms.uA.value = 0.85 * Math.exp(-Math.max(0, t) * 2.6);
    },
  };
}

/* Havai fişek: patlamalar [zaman, x, y, z, renk, yarıçap]. Her kıvılcımın ardında birkaç nokta kuyruk olur. */
export function havaiFisek(KH, liste, dusuk) {
  const T = KH.THREE;
  const r = rastgele(17);
  const N = dusuk ? 64 : 120;
  const IZ = dusuk ? 5 : 8;
  const yon = [];
  const bas = [];
  const ren = [];
  const kay = [];
  const yer = [];
  for (const [t, x, y, z, c, R] of liste) {
    const k = new T.Color(c);
    const h0 = r() * T2;
    for (let i = 0; i < N; i++) {
      const h = 1 - (2 * (i + 0.5)) / N;
      const a = i * 2.39996 + h0;
      const q = Math.sqrt(1 - h * h);
      const s = R * (0.82 + 0.26 * r());
      const b = r() < 0.14;
      const f = r();
      for (let j = 0; j < IZ; j++) {
        yon.push(cos(a) * q * s, h * s, sin(a) * q * s);
        yer.push(x, y, z);
        bas.push(x, y, z, t);
        const g = (1 - j / IZ) ** 1.5 * (j ? 0.6 : 1);
        ren.push((b ? 1 : k.r) * g, (b ? 0.85 : k.g) * g, (b ? 0.6 : k.b) * g);
        kay.push(f, j / IZ);
      }
    }
  }
  const u = { uT: { value: -1 }, uPx: { value: 800 } };
  const p = nokta(
    KH,
    { position: [yer, 3], bas: [bas, 4], yon: [yon, 3], renk: [ren, 3], kay: [kay, 2] },
    u,
    `attribute vec4 bas; attribute vec3 yon,renk; attribute vec2 kay; uniform float uT,uPx; varying vec3 vR; void main(){ float t0=uT-bas.w; float t=t0-kay.y*min(.34,t0*.5); vR=vec3(0.); gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; if(t0<0.||t0>3.2)return; vec3 p=bas.xyz+yon*(1.-exp(-t*2.5))+vec3(.4*t,-1.15*t*t,0.); vec4 mv=viewMatrix*vec4(p,1.); float s=1.-smoothstep(1.,2.9+kay.x*.3,t0); float kir=t0>1.4?.45+1.1*step(.5,fract(sin(kay.x*913.+floor(uT*20.))*43758.5)):1.; vR=(renk*5.2+renk*renk*3.)*s*kir*(1.+2.2*exp(-t0*8.)); gl_PointSize=clamp(.42*uPx/max(1.,-mv.z)*(1.-.55*kay.y)*(1.+.7*exp(-t0*6.)),2.4,60.); gl_Position=projectionMatrix*mv; }`,
    'varying vec3 vR; void main(){ float r=length(gl_PointCoord*2.-1.); if(r>1.)discard; gl_FragColor=vec4(vR*(smoothstep(.46,.06,r)+.16*exp(-r*r*5.)),1.); }',
    EKLE(T),
  );
  p.renderOrder = 5;
  return {
    l: [p],
    kur(t, px) {
      p.visible = t > 0;
      u.uT.value = t;
      u.uPx.value = px;
    },
  };
}

/* Vurulan hediyeden saçılan konfeti; aynı anda sekiz patlama */
export function konfeti(KH) {
  const T = KH.THREE;
  const K = 8;
  const N = 70;
  const r = rastgele(31);
  const v = [];
  const k = [];
  const c = [];
  const RENK = ['#ff3b46', '#ffd24a', '#38c172', '#4aa8ff', '#ffffff', '#ff7ac8'].map((x) => new T.Color(x));
  for (let i = 0; i < K * N; i++) {
    const a = r() * T2;
    const s = 1.4 + 4.2 * r();
    v.push(cos(a) * s, 2.2 + 4.6 * r(), sin(a) * s);
    k.push(i / N | 0, r(), r(), r());
    const q = RENK[(r() * 6) | 0];
    c.push(q.r, q.g, q.b);
  }
  const yer = Array.from({ length: K }, () => new T.Vector4(0, 0, 0, -99));
  const u = { uT: { value: 0 }, uPx: { value: 800 }, uYer: { value: yer }, uIsik: { value: 1 } };
  const p = nokta(
    KH,
    { v: [v, 3], k: [k, 4], c: [c, 3] },
    u,
    `attribute vec3 v,c; attribute vec4 k; uniform float uT,uPx; uniform vec4 uYer[${K}]; varying vec4 vC; varying float vD; void main(){ vec4 y=uYer[int(k.x+.5)]; float t=uT-y.w; vC=vec4(0.); gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; vD=0.; if(t<0.||t>2.6)return; vec3 p=y.xyz+v*(1.-exp(-t*2.4))/2.4*1.5+vec3(sin(t*7.+k.y*40.)*.12,-1.9*t*t*.62,cos(t*6.+k.z*40.)*.12); p.y=max(p.y,.04); vec4 mv=viewMatrix*vec4(p,1.); vD=t*(6.+k.w*9.)+k.y*6.; vC=vec4(c*(.7+.5*abs(cos(vD))),1.-smoothstep(1.7,2.6,t)); gl_PointSize=clamp(.075*uPx/max(.3,-mv.z),2.,30.); gl_Position=projectionMatrix*mv; }`,
    'uniform float uIsik; varying vec4 vC; varying float vD; void main(){ vec2 q=gl_PointCoord*2.-1.; float c=cos(vD),s=sin(vD); q=mat2(c,-s,s,c)*q; q.y/=max(.18,abs(cos(vD*.7))); if(abs(q.x)>.62||abs(q.y)>.62||vC.a<.02)discard; gl_FragColor=vec4(vC.rgb*uIsik,vC.a); }',
  );
  p.visible = true;
  p.renderOrder = 6;
  let s = 0;
  return {
    l: [p],
    at(x, y, z, t) {
      yer[s++ % K].set(x, y, z, t);
    },
    kur(t, px, isik) {
      u.uT.value = t;
      u.uPx.value = px;
      u.uIsik.value = isik;
    },
  };
}
