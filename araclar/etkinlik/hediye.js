/*
 * Gökten yağan hediyeler. Ne zaman nereye düşecekleri etkinliğin kimliğinden hesaplanır: herkes aynı hediyeleri aynı yerde görür.
 * Vuran kendi ödülünü alır, hediye yalnızca onun ekranında kaybolur; kimse kimsenin hediyesini kapmaz.
 */
import { GIRIS, HEDIYE } from './saat.js';
import { ilkHediye, SONB } from './sinema.js';
import { T2, Yapi, ara, cos, kis, malzeme, ozetSayi, rastgele, sin, yum } from './yardim.js';
import { hediyeGeo, kagitDokusu } from './agac.js';
import { tasi, yeri } from './yerler.js';

const UCUS = 5.4; // düşüş süresi
const OMUR = 27; // yerde bekleme
const BOY = 0.74;
const EN = 26; // aynı anda görünen en çok hediye
const CIFT = [[0, 0], [1, 1], [2, 2], [3, 1]]; // kâğıt ve kurdele

export function hediyeListe(no, ph, yol) {
  const r = rastgele(ozetSayi('hediye' + no));
  const l = [
    { ...ilkHediye(), d: 0 },
    ...[[11.25, 4.9, 10.4], [11.8, -1.2, 15.5]].map(([t, x, z], i) => {
      const n = tasi([x, 0, z], yeri().n);
      const p = ph.pos(ph.near(n[0], n[2]));
      return { t, x: p.x, z: p.z, d: i + 1 };
    }),
  ];
  for (let t = GIRIS - 1; t < GIRIS + HEDIYE - 11; t += 1.5) {
    const k = yol(t + 0.6);
    let en = null;
    let m = 1e9;
    for (let i = 0; i < 16; i++) {
      const p = ph.pos(ph.free[(r() * ph.free.length) | 0]);
      // ağacın altına ve çatılı yerlere inmesin
      const u = Math.hypot(p.x - k[0], p.z - k[2]) + (Math.hypot(p.x - yeri().x, p.z - yeri().z) < 5 ? 40 : 0) + (ph.ray({ x: p.x, y: p.y + 1.2, z: p.z }, { x: 0.01, y: 1, z: 0.01 }, 14) ? 60 : 0);
      if (u < m) (m = u), (en = p);
    }
    l.push({ t, x: en.x, z: en.z, d: (r() * 4) | 0 });
  }
  return l.map((h, i) => ({ ...h, i, f: r() * T2 }));
}

export function hediyeYap(KH, liste, yol) {
  const T = KH.THREE;
  const M = malzeme(KH);
  const kok = new T.Group();
  const kagit = KH.fe(new T.MeshStandardMaterial({ map: kagitDokusu(T), roughness: 0.42 }), {});
  const kutu = CIFT.map((c) => new T.InstancedMesh(hediyeGeo(T, ...c), kagit, EN));
  /* paraşüt: kırmızı beyaz dilimler, sekiz ip */
  const y = new Yapi(KH);
  const [k1, k2] = [new T.Color('#c4202c'), new T.Color('#f5f0e8')];
  const kub = new T.SphereGeometry(1, 32, 8, 0, T2, 0, 1.42);
  {
    const P = kub.attributes.position;
    // dilimlerin arası içeri çekik
    for (let i = 0; i < P.count; i++) {
      const a = Math.atan2(P.getZ(i), P.getX(i));
      const s = 1 - 0.05 * Math.abs(cos(a * 4)) * (1 - P.getY(i));
      P.setXYZ(i, P.getX(i) * s, P.getY(i) * 0.78, P.getZ(i) * s);
    }
    kub.computeVertexNormals();
  }
  y.ekle('kumas', kub, '#ffffff', { p: [0, 1.45, 0], boya: (a, b, c) => (Math.floor(((Math.atan2(c, a) + T2) / T2) * 8 + 1e-3) % 2 ? k1 : k2) });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * T2;
    const g = new T.CylinderGeometry(0.007, 0.007, 1, 4, 1);
    const A = new T.Vector3(cos(a) * 0.97, 1.55, sin(a) * 0.97);
    const B = new T.Vector3(0, 0.62, 0);
    const u = B.clone().sub(A);
    y.ekle('kumas', g, '#e8e2d6', { m: new T.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), u.clone().normalize()), new T.Vector3(1, u.length(), 1)) });
  }
  const par = new T.InstancedMesh(y.geo().kumas, KH.fe(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide }), {}), EN);
  /* ışık sütunu ve parıltı */
  const isinG = new T.InstancedBufferGeometry();
  {
    const q = new T.PlaneGeometry(1, 1);
    isinG.index = q.index;
    isinG.setAttribute('position', q.attributes.position);
    isinG.setAttribute('yer', new T.InstancedBufferAttribute(new Float32Array(EN * 4), 4));
  }
  const isin = new T.Mesh(
    isinG,
    new T.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uG: { value: 1 } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      vertexShader:
        'attribute vec4 yer; varying vec2 q; varying float g; void main(){ q=vec2(position.x*2.,position.y+.5); vec3 k=cameraPosition-yer.xyz; g=yer.w*smoothstep(1.4,5.,length(k.xz)); vec3 v=normalize(cross(vec3(0.,1.,0.),k)); vec3 p=yer.xyz+v*position.x*2.1+vec3(0.,q.y*7.5-.1,0.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); if(g<=.002)gl_Position=vec4(2.,2.,2.,1.); }',
      fragmentShader:
        'varying vec2 q; varying float g; uniform float uT,uG; void main(){ float a=(1.-q.y)*(1.-q.y)*smoothstep(0.,.04,q.y); float k=exp(-q.x*q.x*14.)*.55+exp(-q.x*q.x*3.)*.12*(1.-q.y); gl_FragColor=vec4(vec3(1.9,1.25,.5)*k*a*g*uG*(.85+.15*sin(uT*3.)),1.); }',
    }),
  );
  isin.renderOrder = 5;
  const kiv = new T.Points(
    new T.BufferGeometry(),
    new T.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uPx: { value: 800 }, uG: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      vertexShader:
        'attribute vec4 k; attribute vec4 yer; uniform float uT,uPx; varying float vA; void main(){ float t=fract(uT*(.18+.16*k.w)+k.x); vec3 p=yer.xyz+vec3(cos(k.y*6.28+uT*.9)*(.45+.35*k.z),t*1.9,sin(k.y*6.28+uT*.9)*(.45+.35*k.z)); vec4 mv=viewMatrix*vec4(p,1.); vA=yer.w*sin(t*3.14)*(.4+.6*step(.4,fract(k.z*17.+uT*2.3))); gl_PointSize=clamp((.03+.03*k.w)*uPx/max(.4,-mv.z),1.5,22.); gl_Position=projectionMatrix*mv; if(yer.w<=.002)gl_Position=vec4(2.,2.,2.,1.); }',
      fragmentShader: 'varying float vA; uniform float uG; void main(){ float r=length(gl_PointCoord*2.-1.); if(r>1.)discard; gl_FragColor=vec4(vec3(5.,3.5,1.3)*uG*vA*(smoothstep(.4,.05,r)+.2*exp(-r*r*5.)),1.); }',
    }),
  );
  const KV = 9;
  {
    const r = rastgele(12);
    const n = EN * KV;
    kiv.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
    kiv.geometry.setAttribute('k', new T.BufferAttribute(new Float32Array(n * 4).map(r), 4));
    kiv.geometry.setAttribute('yer', new T.BufferAttribute(new Float32Array(n * 4), 4));
  }
  kiv.renderOrder = 6;
  kok.add(...kutu, par, isin, kiv);
  kok.traverse((m) => {
    m.frustumCulled = false;
    m.userData.cast = false;
  });

  const O = new T.Object3D();
  const v = new T.Vector3();
  const alinan = new Set();
  let canli = []; // [{ h, x, y, z }]
  /* Hediyenin t anındaki yeri */
  const yerG = new Map();
  const zemin = (h) => {
    let y0 = yerG.get(h.i);
    if (y0 === undefined) yerG.set(h.i, (y0 = KH.ph.ground(v.set(h.x, 0, h.z).clone(), 0.1, KH.ph.hy[KH.ph.idx(h.x, h.z)] + 0.6)));
    return y0;
  };
  const yer = (h, t) => {
    const g = t - h.t;
    const s = kis(g / (h.u || UCUS));
    const A = yol(h.t);
    const y0 = zemin(h);
    const q = 1 - (1 - s) ** 1.7;
    const sal = (1 - s) * Math.min(1, g * 2);
    return [ara(A[0], h.x, q) + sin(g * 1.7 + h.f) * 0.5 * sal, ara(A[1] + 0.9, y0, s ** 1.12), ara(A[2], h.z, q) + cos(g * 1.4 + h.f) * 0.5 * sal, s];
  };
  const say = [0, 0, 0, 0];
  return {
    kok,
    liste,
    alinan,
    yer: (i, t) => yer(liste[i], t),
    kur(t, px, gece) {
      say.fill(0);
      canli = [];
      let n = 0;
      const Y = isinG.attributes.yer;
      const K = kiv.geometry.attributes.yer;
      for (const h of liste) {
        const g = t - h.t;
        if (g < 0 || g > UCUS + OMUR || alinan.has(h.i) || n >= EN) continue;
        const [x, y0, z, s] = yer(h, t);
        const in_ = g - (h.u || UCUS);
        // yere değince yaylanır, süresi dolunca küçülür
        const yay = in_ > 0 ? 1 - 0.22 * Math.exp(-6 * in_) * cos(17 * in_) : 1;
        const b = BOY * Math.min(1, 0.25 + g * 2.2) * (1 - yum(OMUR - 0.5, OMUR, in_)) * (1 - yum(SONB - 1.2, SONB - 0.2, t));
        if (b < 0.02) continue;
        const e = in_ < 0 ? 0.2 * sin(g * 2.3 + h.f) * Math.min(1, g) * (1 - s * s * 0.6) : 0;
        O.position.set(x, y0, z);
        O.rotation.set(e * 0.7, h.f + Math.min(g, h.u || UCUS) * 0.25, e);
        O.scale.set(b * (2 - yay), b * yay, b * (2 - yay));
        O.updateMatrix();
        kutu[h.d].setMatrixAt(say[h.d]++, O.matrix);
        // paraşüt yarım saniyede açılır, yere değince söner
        const p = yum(0.25, 0.8, g) * (1 - yum(0, 0.55, in_));
        O.scale.set(1.05 * p + 1e-4, (1.05 * p + 1e-4) * (in_ > 0 ? 1 - 0.7 * yum(0, 0.5, in_) : 1), 1.05 * p + 1e-4);
        O.updateMatrix();
        par.setMatrixAt(n, O.matrix);
        const gl = yum(0, 0.8, in_ + 0.6) * (1 - yum(OMUR - 2, OMUR, in_)) * (1 - yum(SONB - 1.5, SONB - 0.4, t));
        Y.setXYZW(n, x, y0, z, gl);
        for (let j = 0; j < KV; j++) K.setXYZW(n * KV + j, x, y0 + 0.1, z, 0.35 + 0.65 * gl);
        canli.push({ h, x, y: y0 + b * 0.46, z });
        n++;
      }
      for (let i = n; i < EN; i++) {
        Y.setXYZW(i, 0, 0, 0, 0);
        for (let j = 0; j < KV; j++) K.setXYZW(i * KV + j, 0, 0, 0, 0);
      }
      kutu.forEach((m, d) => {
        m.count = say[d];
        m.visible = say[d] > 0;
        m.instanceMatrix.needsUpdate = true;
      });
      par.count = n;
      par.visible = n > 0;
      par.instanceMatrix.needsUpdate = true;
      isinG.instanceCount = EN;
      Y.needsUpdate = K.needsUpdate = true;
      isin.material.uniforms.uT.value = kiv.material.uniforms.uT.value = t;
      isin.material.uniforms.uG.value = kiv.material.uniforms.uG.value = gece ? 0.6 : 1;
      kiv.material.uniforms.uPx.value = px;
      return n;
    },
    /* Her çeşitten bir tane o noktada dursun: ilk çizim perde karayken yapılır (etkinlik.kaynak.js, isit) */
    isit(o) {
      O.position.copy(o);
      O.rotation.set(0, 0, 0);
      O.scale.setScalar(1);
      O.updateMatrix();
      for (const m of [...kutu, par]) {
        m.setMatrixAt(0, O.matrix);
        m.count = 1;
        m.visible = m.instanceMatrix.needsUpdate = true;
      }
    },
    /* Mermi yolu bir hediyeye değiyor mu: { h, t, x, y, z } */
    isin(o, d, en) {
      let k = null;
      for (const c of canli) {
        const a = v.set(c.x - o.x, c.y - o.y, c.z - o.z);
        const u = a.dot(d);
        if (u < 0 || u > (k ? k.t : en) + 0.5) continue;
        if (a.lengthSq() - u * u < 0.58 * 0.58) k = { ...c, t: Math.max(0.1, u - 0.3) };
      }
      return k;
    },
    birak() {
      kok.removeFromParent();
      kok.traverse((m) => m.geometry?.dispose());
    },
  };
}

/* Son sinematikteki altın kutu: kapağı ayrı, içinden karambit yükselir */
export function altinKutu(KH) {
  const T = KH.THREE;
  const y = new Yapi(KH);
  const govde = new T.Group();
  const kapak = new T.Group();
  const kok = new T.Group();
  kok.add(govde, kapak);
  const M = malzeme(KH);
  const [k, a] = ['#a80f1b', '#eab43c'];
  const kutuG = (w, h, d) => new T.BoxGeometry(w, h, d);
  // gövde: içi boş, dört duvar
  const D = 0.86;
  for (const [w, d, x, z] of [[D, 0.05, 0, D / 2], [D, 0.05, 0, -D / 2], [0.05, D, D / 2, 0], [0.05, D, -D / 2, 0]]) y.ekle('boya', kutuG(w + 0.05, 0.62, d + 0.05), k, { p: [x, 0.31, z] });
  y.ekle('boya', kutuG(D, 0.04, D), k, { p: [0, 0.03, 0] });
  for (const s of [-1, 1]) {
    y.ekle('altin', kutuG(0.17, 0.63, 0.03), a, { p: [0, 0.315, s * (D / 2 + 0.05)] });
    y.ekle('altin', kutuG(0.03, 0.63, 0.17), a, { p: [s * (D / 2 + 0.05), 0.315, 0] });
  }
  for (const [n, q] of Object.entries(y.geo())) govde.add(new T.Mesh(q, M[n]));
  const y2 = new Yapi(KH);
  y2.ekle('boya', kutuG(D + 0.16, 0.17, D + 0.16), k, { p: [0, 0.085, 0] });
  y2.ekle('altin', kutuG(0.17, 0.18, D + 0.18), a, { p: [0, 0.087, 0] });
  y2.ekle('altin', kutuG(D + 0.18, 0.18, 0.17), a, { p: [0, 0.087, 0] });
  for (let i = 0; i < 4; i++) {
    const c = (i / 4) * T2 + 0.78;
    y2.ekle('altin', new T.TorusGeometry(0.15, 0.05, 8, 18), a, { p: [cos(c) * 0.17, 0.27, sin(c) * 0.17], r: [0, -c, 0.5], s: [1, 0.62, 1.5] });
  }
  y2.ekle('altin', new T.SphereGeometry(0.09, 14, 10), a, { p: [0, 0.25, 0] });
  for (const [n, q] of Object.entries(y2.geo())) kapak.add(new T.Mesh(q, M[n]));
  /* yukarı vuran ışık */
  const huzme = new T.Mesh(
    new T.PlaneGeometry(1, 1).translate(0, 0.5, 0),
    new T.ShaderMaterial({
      uniforms: { uG: { value: 0 }, uT: { value: 0 } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      vertexShader:
        'varying vec2 q; void main(){ q=vec2(position.x*2.,position.y); vec4 a=modelMatrix*vec4(0.,position.y*5.5,0.,1.); vec3 v=normalize(cross(vec3(0.,1.,0.),cameraPosition-a.xyz)); a.xyz+=v*position.x*(1.1+3.4*position.y); vec4 p=viewMatrix*a; p.z-=.55*smoothstep(.02,.25,position.y); gl_Position=projectionMatrix*p; }',
      fragmentShader:
        'varying vec2 q; uniform float uG,uT; void main(){ float a=(1.-q.y)*smoothstep(0.,.05,q.y); float s=.62+.38*sin(q.x*9.+uT*.8)*sin(q.x*21.-uT*1.3); float k=smoothstep(1.,.1,abs(q.x))*s; gl_FragColor=vec4(vec3(2.1,1.35,.5)*k*a*a*uG,1.); }',
    }),
  );
  huzme.position.y = 0.45;
  huzme.renderOrder = 5;
  kok.add(huzme);
  kok.traverse((m) => {
    m.frustumCulled = false;
    m.userData.cast = false;
  });
  return {
    kok,
    /* titre: 0..1 sallanma, ac: 0..1 kapağın fırlaması */
    kur(x, y0, z, d, t, titre, ac) {
      kok.position.set(x, y0, z);
      kok.rotation.set(titre * 0.05 * sin(t * 47), d, titre * 0.07 * sin(t * 39));
      const p = ac * 1.5;
      kapak.position.set(-1.35 * p, Math.max(0.05, 0.6 + 2.6 * p - 3.0 * p * p), -0.9 * p);
      kapak.rotation.set(-3.1 * p, 0, 3.6 * p);
      huzme.material.uniforms.uG.value = titre * 0.12 + yum(0, 0.12, ac) * (1 - 0.72 * yum(0.35, 1, ac));
      huzme.material.uniforms.uT.value = t;
      huzme.visible = huzme.material.uniforms.uG.value > 0.01;
    },
    birak() {
      kok.removeFromParent();
      kok.traverse((m) => m.geometry?.dispose());
    },
  };
}

/* Büyütülmüş Yılbaşı Karambiti: oyundaki bıçağın kendisi */
export function karambitYap(KH, no) {
  const T = KH.THREE;
  const kok = new T.Group();
  let agr = null;
  const F = KH.K.firin;
  const hazirla = async () => {
    await F.hazir('karambit');
    const h = F.al(no, window.KH_K ? 512 : 1024);
    if (!h) return;
    h.kilit = 1;
    const N = KH.K.N.tx;
    agr = new T.Mesh(
      window.KH_BICAK.model('karambit').tam,
      KH.fe(new T.MeshStandardMaterial({ map: h.c.texture, roughnessMap: h.r.texture, metalnessMap: h.r.texture, aoMap: h.r.texture, normalMap: N.karambitn, metalness: 1 }), { env: 1.5 }),
    );
    agr.frustumCulled = false;
    kok.add(agr);
  };
  hazirla().catch((e) => console.warn(e));
  kok.scale.setScalar(6.6);
  return kok;
}
