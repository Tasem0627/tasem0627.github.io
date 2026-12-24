/* Etkinliklerin ortak yapı taşları: sayılar, rastgelelik, geometri birleştirme, çizilmiş dokular. */

export const sin = Math.sin;
export const cos = Math.cos;
export const T2 = Math.PI * 2;
export const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ara = (a, b, t) => a + (b - a) * t;
/* a'dan b'ye yumuşak geçiş: 0..1 */
export const yum = (a, b, x) => ((x = kis((x - a) / (b - a))), x * x * (3 - 2 * x));
/* Duran noktadan hızlanıp yavaşlayan geçiş (beşinci derece) */
export const akis = (a, b, x) => ((x = kis((x - a) / (b - a))), x * x * x * (x * (x * 6 - 15) + 10));

/* Aynı tohum her tarayıcıda aynı sayıları verir: hediyeler herkeste aynı yere düşer */
export const ozetSayi = (s) => {
  let h = 2166136261;
  for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
export const rastgele = (tohum) => () => {
  tohum = (tohum + 0x6d2b79f5) | 0;
  let t = Math.imul(tohum ^ (tohum >>> 15), 1 | tohum);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/* Noktalardan geçen yumuşak yol: [[zaman, x, y, z], ...] */
export function yol(n) {
  return (t) => {
    let i = 0;
    while (i < n.length - 2 && t > n[i + 1][0]) i++;
    const [a, b, c, d] = [n[Math.max(0, i - 1)], n[i], n[i + 1], n[Math.min(n.length - 1, i + 2)]];
    const s = kis((t - b[0]) / (c[0] - b[0]));
    const h = c[0] - b[0];
    return [1, 2, 3].map((e) => {
      const m0 = i > 0 ? ((c[e] - a[e]) / (c[0] - a[0])) * h : 0;
      const m1 = i < n.length - 2 ? ((d[e] - b[e]) / (d[0] - b[0])) * h : 0;
      const s2 = s * s;
      const s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * b[e] + (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) * c[e] + (s3 - s2) * m1;
    });
  };
}

/* Parçaları malzemelerine göre tek ağda toplar: y.ekle('kumas', geometri, renk, { p, r, s }) */
export class Yapi {
  constructor(KH) {
    this.K = KH;
    this.T = KH.THREE;
    this.g = {};
    this.ust = new this.T.Matrix4();
  }
  ekle(mal, geo, renk, { p = [0, 0, 0], r = [0, 0, 0], s = 1, m = null, boya = null } = {}) {
    const T = this.T;
    const M = m || new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
    M.premultiply(this.ust);
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(M);
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.position.count;
    const c = new Float32Array(n * 3);
    const k = new T.Color(renk);
    const P = g.attributes.position;
    for (let i = 0; i < n; i++) {
      const q = boya ? boya(P.getX(i), P.getY(i), P.getZ(i), k) || k : k;
      c.set([q.r, q.g, q.b], i * 3);
    }
    // ters çevrilmiş ölçek yüzleri içe döndürür
    if (M.determinant() < 0) for (const a of [P, g.attributes.normal]) for (let i = 0; i < n; i += 3) for (let e = 0; e < 3; e++) {
      const t = a.array[(i + 1) * 3 + e];
      a.array[(i + 1) * 3 + e] = a.array[(i + 2) * 3 + e];
      a.array[(i + 2) * 3 + e] = t;
    }
    (this.g[mal] ||= []).push([P.array, g.attributes.normal.array, c]);
    return this;
  }
  /* { malzeme: BufferGeometry } */
  geo() {
    const T = this.T;
    const o = {};
    for (const [ad, l] of Object.entries(this.g)) {
      const n = l.reduce((t, x) => t + x[0].length, 0);
      const g = new T.BufferGeometry();
      ['position', 'normal', 'color'].forEach((k, j) => {
        const a = new Float32Array(n);
        let y = 0;
        for (const x of l) a.set(x[j], y), (y += x[j].length);
        g.setAttribute(k, new T.BufferAttribute(a, 3));
      });
      g.computeBoundingSphere();
      o[ad] = g;
    }
    return o;
  }
}

/* Etkinlik eşyalarının malzemeleri: oyunun ışığını, gölgesini ve sisini kullanırlar */
let mal = null;
export function malzeme(KH) {
  if (mal) return mal;
  const T = KH.THREE;
  const y = (o, k = {}) => KH.fe(new T.MeshStandardMaterial({ vertexColors: true, ...o }), k);
  mal = {
    kumas: y({ roughness: 0.92 }),
    mat: y({ roughness: 0.7 }),
    boya: y({ roughness: 0.32 }),
    altin: y({ roughness: 0.24, metalness: 1 }),
    cam: y({ roughness: 0.12, metalness: 0.9 }, { env: 1.25 }),
  };
  return mal;
}

/* Köşeleri yuvarlak kutu */
export function yumusakKutu(T, w, h, d, r = 0.06, n = 4) {
  const g = new T.BoxGeometry(w, h, d, n, n, n);
  const P = g.attributes.position;
  const N = g.attributes.normal;
  const v = new T.Vector3();
  const c = new T.Vector3();
  const [a, b, e] = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    // bölme çizgilerini kenara topla ki yuvarlak yer dar kalsın
    for (const [k, y, ic] of [['x', w / 2, a], ['y', h / 2, b], ['z', d / 2, e]]) {
      const s = v[k] / y;
      v[k] = Math.sign(s) * (Math.abs(s) > 0.49 ? ic + ((Math.abs(s) - 0.5) / 0.5) * r : Math.abs(s) * 2 * ic);
    }
    c.set(kis(v.x, -a, a), kis(v.y, -b, b), kis(v.z, -e, e));
    v.sub(c);
    if (v.lengthSq() < 1e-9) v.fromBufferAttribute(N, i);
    v.normalize();
    N.setXYZ(i, v.x, v.y, v.z);
    P.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
  }
  return g;
}

/* Elde çizilmiş doku */
export function tuval(T, w, h, ciz, { sRGB = true, tekrar = false } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  ciz(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  if (sRGB) t.colorSpace = T.SRGBColorSpace;
  if (tekrar) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/* Kamera yönünden bağımsız ışık noktaları: konum, renk (HDR), boy, faz */
export function isiklar(KH, konum, renk, boy, { patla = 0 } = {}) {
  const T = KH.THREE;
  const g = new T.BufferGeometry();
  const n = konum.length / 3;
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(konum), 3));
  g.setAttribute('renk', new T.BufferAttribute(new Float32Array(renk), 3));
  g.setAttribute('boy', new T.BufferAttribute(new Float32Array(boy), 1));
  g.setAttribute('faz', new T.BufferAttribute(new Float32Array(n).map((_, i) => (i * 0.6180339) % 1), 1));
  const u = { uT: { value: 0 }, uYan: { value: 1 }, uBoy: { value: 16 }, uPx: { value: 800 }, uGuc: { value: 1 }, uDal: { value: 0 } };
  const m = new T.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneFactor,
    vertexShader: `attribute vec3 renk; attribute float boy,faz; uniform float uT,uYan,uBoy,uPx,uGuc,uDal; varying vec3 vR;
void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); float y=position.y/uBoy; float yan=smoothstep(y-.02,y+.03,uYan*1.06);
 float k=${patla ? '1.' : '.55+.45*sin(uT*(1.6+faz*1.9)+faz*44.)'}; k=mix(k,step(.5,fract(uT*.55+faz*3.+y*2.)),uDal);
 float px=boy*uPx/max(.3,-mv.z); vR=renk*yan*(.35+.65*k)*uGuc*min(1.,px*px*.08); gl_PointSize=clamp(px*7.,2.,220.); gl_Position=projectionMatrix*mv; if(yan<=.001)gl_Position=vec4(2.,2.,2.,1.); }`,
    fragmentShader: `varying vec3 vR; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p); if(r>1.)discard; float c=smoothstep(.20,.10,r)*2.4+exp(-r*r*16.)*.55+exp(-r*3.8)*.10*(1.-r); gl_FragColor=vec4(vR*c,1.); }`,
  });
  const p = new T.Points(g, m);
  p.frustumCulled = false;
  p.renderOrder = 4;
  p.userData.cast = false;
  return Object.assign(p, { u });
}
