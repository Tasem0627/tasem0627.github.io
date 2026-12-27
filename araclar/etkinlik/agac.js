/*
 * Dev yılbaşı ağacı. Meydandaki çeşmenin tam ortasına düşer: gövdesi havuzun içinden yükselir, dallar 2,5 metreden başlar,
 * altından yürünür ve ateş edilir. Her şey burada hesaplanır, dosya inmez.
 */
import { yeri } from './yerler.js';
import { T2, Yapi, ara, cos, isiklar, kis, malzeme, rastgele, sin, tuval, yum, yumusakKutu } from './yardim.js';

export const TEPE = 16.4; // yıldızın yüksekliği
const ALT = 2.5;
const UST = 15.5;
const GENIS = 4.7;
const KAT = 1.42;

/* Ağacın y yüksekliğindeki yarıçapı: dokuz kat etek gibi üst üste biner */
const yaricap = (y) => {
  const t = kis((y - ALT) / (UST - ALT));
  const kat = ((y - ALT) / KAT) % 1;
  return (GENIS * Math.pow(1 - t, 0.9) + 0.16) * (1.07 - 0.2 * kat);
};

/* Çam dalı: kahverengi çubuk, iki yanında iğneler */
function dalDokusu(T) {
  const W = 1024;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  const r = rastgele(7);
  x.lineCap = 'round';
  /* Bir çubuk ve iki yanındaki iğneler: önce koyu alt kat, sonra açık üst kat */
  const cubuk = (x0, y0, a, l, b, sik) => {
    for (const kat of [0, 1])
      for (let s = 8; s < l; s += sik) {
        const t = s / l;
        const px = x0 + cos(a) * s;
        const py = y0 + sin(a) * s;
        for (const yan of [-1, 1]) {
          const ac = a + yan * (0.8 - 0.42 * t + (r() - 0.5) * 0.42);
          const u = b * (1 - 0.45 * t) * (0.75 + 0.45 * r());
          const g = kat ? 0.5 + 0.5 * r() + 0.35 * t : 0.12 + 0.25 * r();
          x.strokeStyle = `rgb(${(18 + 58 * g) | 0},${(52 + 92 * g) | 0},${(32 + 42 * g) | 0})`;
          x.lineWidth = kat ? 2.6 : 3.4;
          x.beginPath();
          x.moveTo(px, py);
          x.quadraticCurveTo(px + cos(ac) * u * 0.55, py + sin(ac) * u * 0.55, px + cos(ac - yan * 0.12) * u, py + sin(ac - yan * 0.12) * u);
          x.stroke();
        }
      }
    x.strokeStyle = '#4b3422';
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(x0, y0);
    x.lineTo(x0 + cos(a) * l * 0.93, y0 + sin(a) * l * 0.93);
    x.stroke();
  };
  for (let i = 0; i < 9; i++) {
    const l = (92 + 235 * (1 - i / 10)) * (i < 1 ? 0.62 : 1);
    for (const yan of [-1, 1]) cubuk(24 + i * 100 + (yan > 0 ? 46 : 0), H / 2, yan * (0.62 + r() * 0.16), l * (0.86 + 0.2 * r()), 30, 5.2);
  }
  cubuk(4, H / 2, 0, 1000, 34, 4.4);
  // saydam yerlerin rengi de yeşil olsun: uzaktan bakınca kenarlar kararmaz
  const im = x.getImageData(0, 0, W, H);
  const d = new Uint8Array(im.data.length);
  for (let i = 0; i < d.length; i += 4) {
    const a = im.data[i + 3];
    d[i] = a > 20 ? im.data[i] : 46;
    d[i + 1] = a > 20 ? im.data[i + 1] : 96;
    d[i + 2] = a > 20 ? im.data[i + 2] : 56;
    d[i + 3] = Math.min(255, a * 1.2);
  }
  const t = new T.DataTexture(d, W, H, T.RGBAFormat);
  Object.assign(t, { colorSpace: T.SRGBColorSpace, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, anisotropy: 6, needsUpdate: true });
  return t;
}

/* Tek dal: ortası çıkık, ucu aşağı kıvrık yaprak. x boyunca uzanır, boyu 1. */
function dalGeo(T) {
  const p = [];
  const n = [];
  const uv = [];
  const ix = [];
  const levha = (gen, egim, kay) => {
    const b = p.length / 3;
    const N = 5;
    for (let i = 0; i <= N; i++)
      for (let j = -1; j <= 1; j++) {
        const t = i / N;
        const g = gen * (0.35 + 0.65 * Math.min(1, t * 2.4)) * (1 - 0.35 * Math.max(0, t - 0.7) / 0.3);
        const z = j * g;
        const y = kay + 0.1 * t - 0.3 * t * t + 0.06 * t * t * t - Math.abs(j) * g * egim;
        p.push(t, y, z);
        const k = [0.35 + 0.2 * t, 1, j * 0.55];
        const m = Math.hypot(...k);
        n.push(k[0] / m, k[1] / m, k[2] / m);
        uv.push(t, 0.5 + j * 0.5);
      }
    for (let i = 0; i < N; i++)
      for (let j = 0; j < 2; j++) {
        const a = b + i * 3 + j;
        ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
      }
  };
  levha(0.33, 0.35, 0);
  levha(0.2, -1.5, -0.03);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  return g;
}

/* Hediye kutularının kâğıtları: dört desen, altında dört düz renk */
let kagit = null;
export function kagitDokusu(T) {
  if (kagit) return kagit;
  kagit = tuval(T, 1024, 512, (x) => {
    const r = rastgele(3);
    const zemin = ['#b8202c', '#17603f', '#1f3f86', '#f4efe6'];
    zemin.forEach((z, i) => {
      x.save();
      x.beginPath();
      x.rect(i * 256, 0, 256, 256);
      x.clip();
      x.translate(i * 256, 0);
      x.fillStyle = z;
      x.fillRect(0, 0, 256, 256);
      if (i === 0) for (let k = 0; k < 64; k++) (x.fillStyle = '#fbf4ea'), x.beginPath(), x.arc((k % 8) * 32 + ((k >> 3) % 2) * 16 + 8, (k >> 3) * 32 + 16, 6.5, 0, 7), x.fill();
      if (i === 1)
        for (let k = 0; k < 25; k++) {
          x.save();
          x.translate((k % 5) * 51 + ((k / 5) | 0) % 2 * 25 + 12, ((k / 5) | 0) * 51 + 26);
          x.rotate(r());
          x.fillStyle = '#f0c456';
          x.beginPath();
          for (let q = 0; q < 10; q++) x.lineTo(cos((q / 10) * T2) * (q % 2 ? 5.5 : 14), sin((q / 10) * T2) * (q % 2 ? 5.5 : 14));
          x.fill();
          x.restore();
        }
      if (i === 2)
        for (let k = 0; k < 20; k++) {
          x.save();
          x.translate((k % 5) * 52 + (((k / 5) | 0) % 2) * 26 + 10, ((k / 5) | 0) * 64 + 32);
          x.strokeStyle = '#e6f1ff';
          x.lineWidth = 3.4;
          x.lineCap = 'round';
          for (let q = 0; q < 6; q++) {
            x.rotate(T2 / 6);
            x.beginPath();
            x.moveTo(0, 0), x.lineTo(19, 0), x.moveTo(11, 0), x.lineTo(16, 5), x.moveTo(11, 0), x.lineTo(16, -5);
            x.stroke();
          }
          x.restore();
        }
      if (i === 3) for (let k = -8; k < 9; k++) (x.fillStyle = k % 2 ? '#c4202c' : '#1c6a44'), x.beginPath(), x.moveTo(k * 32, 0), x.lineTo(k * 32 + 15, 0), x.lineTo(k * 32 + 271, 256), x.lineTo(k * 32 + 256, 256), x.fill();
      x.restore();
    });
    ['#e9b83c', '#c4202c', '#f7f2ea', '#1c6a44'].forEach((z, i) => {
      x.fillStyle = z;
      x.fillRect(i * 256, 256, 256, 256);
    });
  });
  return kagit;
}
/* Kurdeleli hediye kutusu: taban y=0, boyu 1. desen 0..3 kâğıt, serit 0..3 kurdele rengi */
export function hediyeGeo(T, desen, serit, [w, h, d] = [1, 0.86, 1]) {
  const par = [];
  const koy = (g, m, uv) => {
    const e = g.index ? g.toNonIndexed() : g;
    if (m) e.applyMatrix4(m);
    const U = e.attributes.uv;
    const P = e.attributes.position;
    const N = e.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      if (uv != null) U.setXY(i, (uv + 0.5) / 4, 0.25);
      else {
        const [a, b] = Math.abs(N.getY(i)) > 0.7 ? [P.getX(i) / w, P.getZ(i) / d] : Math.abs(N.getX(i)) > 0.7 ? [P.getZ(i) / d, P.getY(i) / h - 0.5] : [P.getX(i) / w, P.getY(i) / h - 0.5];
        U.setXY(i, (desen + 0.02 + 0.96 * kis(a + 0.5)) / 4, 0.51 + 0.48 * kis(b + 0.5));
      }
    }
    par.push(e);
  };
  const M = (x, y, z, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(...s));
  koy(yumusakKutu(T, w, h * 0.8, d, 0.035, 3), M(0, h * 0.4, 0));
  koy(yumusakKutu(T, w * 1.07, h * 0.24, d * 1.07, 0.035, 3), M(0, h * 0.88, 0));
  const kal = 0.17;
  koy(yumusakKutu(T, w * 1.09, h * 0.27, kal, 0.02, 2), M(0, h * 0.885, 0), serit);
  koy(yumusakKutu(T, kal, h * 0.27, d * 1.09, 0.02, 2), M(0, h * 0.885, 0), serit);
  koy(yumusakKutu(T, w * 1.02, h * 0.79, kal, 0.02, 2), M(0, h * 0.4, 0), serit);
  koy(yumusakKutu(T, kal, h * 0.79, d * 1.02, 0.02, 2), M(0, h * 0.4, 0), serit);
  // fiyonk: dört ilmek ve düğüm
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * T2 + 0.78;
    const g = new T.TorusGeometry(0.15, 0.055, 6, 14);
    g.applyMatrix4(M(0, 0, 0, 0, 0, 0, [1, 0.62, 1.5]));
    koy(g, M(cos(a) * 0.17, h * 1.1, sin(a) * 0.17, 0, -a, 0.5), serit);
  }
  koy(new T.SphereGeometry(0.085, 10, 8), M(0, h * 1.08, 0), serit);
  const g = new T.BufferGeometry();
  for (const k of ['position', 'normal', 'uv']) {
    const l = par.map((e) => e.attributes[k].array);
    const a = new Float32Array(l.reduce((t, e) => t + e.length, 0));
    let y = 0;
    for (const e of l) a.set(e, y), (y += e.length);
    g.setAttribute(k, new T.BufferAttribute(a, k === 'uv' ? 2 : 3));
  }
  return g;
}

/* Beş köşeli, ortası kabarık yıldız */
export function yildizGeo(T, R, r, kal) {
  const p = [];
  const nok = Array.from({ length: 10 }, (_, i) => [sin((i / 10) * T2) * (i % 2 ? r : R), cos((i / 10) * T2) * (i % 2 ? r : R), 0]);
  for (const yon of [1, -1])
    for (let i = 0; i < 10; i++) {
      const a = nok[i];
      const b = nok[(i + 1) % 10];
      p.push(...[0, 0, yon * kal], ...(yon > 0 ? [...b, ...a] : [...a, ...b]));
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}

export function agacYap(KH, dusuk) {
  const T = KH.THREE;
  const M = malzeme(KH);
  const r = rastgele(2027);
  const grup = new T.Group();
  const ic = new T.Group(); // düşünce yaylanan kısım
  grup.add(ic);
  const V = (...a) => new T.Vector3(...a);
  const O = new T.Object3D();
  const uYan = { value: 1 };

  /* ---- dallar ---- */
  const doku = dalDokusu(T);
  const dalMat = KH.fe(
    new T.MeshStandardMaterial({ map: doku, roughness: 0.72, alphaTest: 0.42, side: T.DoubleSide, alphaToCoverage: KH.g.p.ms > 0 }),
    { leaf: 1, wind: 1, tint: 1 },
  );
  dalMat.userData.k = 'cam-agaci' + yeri().x; // ışığın ortası haritaya göre değişir
  dalMat.userData.u = { uYan };
  dalMat.userData.pars = 'uniform float uYan; uniform vec4 uKar;';
  // dal uçlarında kar; ışıkların dallara vuran yansıması
  dalMat.userData.albedo = `{ float s=smoothstep(.50,.96,khUv.x)*smoothstep(.44,.62,texture2D(tNoise,vWP.xz*.83+vWP.y*.57).r)*uKar.x; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.97),s*.92); float g=texture2D(tNoise,vec2(atan(vWP.x-${yeri().x.toFixed(1)},vWP.z-${yeri().z.toFixed(1)})*.42,vWP.y*.19)).b; float y=(vWP.y-2.)/14.; float o=smoothstep(y-.03,y+.05,uYan*1.06); totalEmissiveRadiance+=diffuseColor.rgb*o*(vec3(1.7,1.15,.55)*smoothstep(.42,.80,g)*1.5+vec3(.05,.045,.03)); }`;
  const yer = [];
  let y = ALT;
  while (y < UST) {
    const t = (y - ALT) / (UST - ALT);
    const R = yaricap(y);
    const l = ara(1.6, 0.72, t) * (0.9 + 0.2 * r());
    const n = Math.max(5, Math.round((T2 * R) / (dusuk ? 0.56 : 0.4)));
    const f = r() * T2;
    for (let i = 0; i < n; i++) {
      const a = f + (i / n) * T2 + (r() - 0.5) * 0.18;
      const L = l * (0.85 + 0.3 * r());
      const ice = Math.max(0.05, R - L * 0.86);
      yer.push([a, ice, y + (r() - 0.5) * 0.2, L, ara(-0.12, 0.75, t * t) + (r() - 0.5) * 0.28, 0.72 + 0.28 * r()]);
    }
    y += (dusuk ? 0.4 : 0.29) * ara(1, 0.72, t);
  }
  // tepe filizi
  for (let i = 0; i < 7; i++) yer.push([(i / 7) * T2, 0.02, UST - 0.15 + r() * 0.2, 0.62, 1.05, 0.95]);
  const dg = dalGeo(T);
  const renk = new Float32Array(yer.length * 4);
  const dal = new T.InstancedMesh(dg, dalMat, yer.length);
  yer.forEach(([a, ice, yy, L, e, k], i) => {
    O.position.set(cos(a) * ice, yy, sin(a) * ice);
    O.rotation.set((r() - 0.5) * 0.5, -a, e, 'YZX');
    O.scale.set(L, L, L * 0.95);
    O.updateMatrix();
    dal.setMatrixAt(i, O.matrix);
    const s = Math.sqrt(k / 1.6);
    renk.set([s * (0.9 + 0.12 * r()), s, s * (0.88 + 0.14 * r()), 0.45], i * 4);
  });
  dg.setAttribute('tint', new T.InstancedBufferAttribute(renk, 4));
  dal.userData.cast = 'a';
  dal.userData.dm = new T.MeshBasicMaterial({ map: doku, alphaTest: 0.45, side: T.DoubleSide, colorWrite: false });
  ic.add(dal);

  /* ---- iç gövde: dalların arasından arkası görünmesin ---- */
  const y2 = new Yapi(KH);
  const N = 9;
  for (let i = 0; i < N; i++) {
    const a = ALT + 0.25 + i * KAT;
    const b = Math.min(UST - 0.2, a + KAT * 1.05);
    if (b <= a) break;
    y2.ekle('mat', new T.CylinderGeometry(yaricap(b) * 0.42, yaricap(a) * 0.68, b - a, 18, 1, true), '#0b2114', { p: [0, (a + b) / 2, 0] });
  }
  y2.ekle('mat', new T.CylinderGeometry(0.1, 0.42, 15, 14, 1), '#4b3221', { p: [0, 7.8, 0] });
  y2.ekle('mat', new T.CylinderGeometry(0.42, 0.62, 0.9, 14, 1), '#3f2a1c', { p: [0, 0.75, 0] });

  /* ---- altın kurdele: ağacı saran iki şerit ---- */
  const serit = (tohum, renk0, gen) => {
    const nn = 300;
    const p = [];
    const nm = [];
    const ix = [];
    for (let i = 0; i <= nn; i++) {
      const t = i / nn;
      const yy = ara(ALT + 0.5, UST - 1.1, t);
      const a = tohum + t * T2 * 5.2;
      const R = yaricap(yy) * 0.99 + 0.05 + 0.05 * sin(t * 90);
      const s = 0.05 * sin(t * 140);
      for (const k of [0.5, -0.5]) {
        p.push(cos(a) * (R - k * gen * 0.35), yy + k * gen + s, sin(a) * (R - k * gen * 0.35));
        nm.push(cos(a) * 0.95, 0.3, sin(a) * 0.95);
      }
      if (i) ix.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nm, 3));
    g.setIndex(ix);
    y2.ekle('altin', g, renk0);
  };
  serit(0.4, '#f0b437', 0.24);
  serit(0.4 + Math.PI, '#d8262f', 0.2);
  for (const [k, g] of Object.entries(y2.geo())) {
    const m = new T.Mesh(g, M[k]);
    m.userData.cast = true;
    if (k === 'altin') m.material = KH.fe(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.85, side: T.DoubleSide }), {});
    ic.add(m);
  }

  /* ---- süsler ---- */
  const susler = { top: [], damla: [], baston: [] };
  const RENK = ['#d01824', '#e8b030', '#1d6fd0', '#d01824', '#d9dee6', '#0f8a54', '#e8b030', '#8a2bc0'];
  let kac = 0;
  for (let k = 0; k < 9; k++) {
    const yy = ALT + 0.18 + k * KAT;
    if (yy > UST - 1) break;
    for (const kat of [0, 0.55]) {
      const h = yy + kat * KAT;
      const R = yaricap(h);
      const n = Math.max(4, Math.round((T2 * R) / (kat ? 1.9 : 1.35)));
      for (let i = 0; i < n; i++) {
        const a = ((i + (kat ? 0.5 : 0)) / n) * T2 + k * 1.3 + (r() - 0.5) * 0.2;
        const s = (0.14 + 0.1 * r()) * ara(1.15, 0.72, k / 9);
        const t = kac % 7 === 3 ? 'damla' : kac % 9 === 5 ? 'baston' : 'top';
        susler[t].push([a, R * 0.98, h - 0.12 - s, s, RENK[(kac * 5 + k) % RENK.length], r()]);
        kac++;
      }
    }
  }
  const susKoy = (geo, mat, l, renkli) => {
    const m = new T.InstancedMesh(geo, mat, l.length);
    const c = new T.Color();
    l.forEach(([a, R, h, s, z, f], i) => {
      O.position.set(cos(a) * R, h, sin(a) * R);
      O.rotation.set(0, f * T2, 0, 'XYZ');
      O.scale.setScalar(s);
      O.updateMatrix();
      m.setMatrixAt(i, O.matrix);
      if (renkli) m.setColorAt(i, c.set(z));
    });
    m.userData.cast = true;
    ic.add(m);
    return m;
  };
  const cam = KH.fe(new T.MeshStandardMaterial({ roughness: 0.14, metalness: 0.92 }), { env: 1.35 });
  const topG = new T.SphereGeometry(1, dusuk ? 14 : 22, dusuk ? 10 : 16);
  susKoy(topG, cam, susler.top, true);
  const prof = [[0, -1.75], [0.12, -1.35], [0.42, -0.95], [0.86, -0.35], [1, 0.1], [0.86, 0.55], [0.45, 0.9], [0.16, 1.08], [0.12, 1.3], [0, 1.34]].map(([a, b]) => new T.Vector2(a, b));
  susKoy(new T.LatheGeometry(prof, dusuk ? 12 : 18), cam, susler.damla, true);
  // baston şekeri
  {
    const e = new T.CatmullRomCurve3([V(0, -2, 0), V(0, 0, 0), V(0, 1.1, 0), V(0.3, 1.75, 0), V(0.85, 1.75, 0), V(1.1, 1.25, 0)]);
    const g = new T.TubeGeometry(e, 30, 0.24, 8);
    const c = new Float32Array(g.attributes.position.count * 3);
    const [k1, k2] = [new T.Color('#f6f1ea'), new T.Color('#cf1c28')];
    const U = g.attributes.uv;
    for (let i = 0; i < U.count; i++) {
      const k = (U.getX(i) * 7 + U.getY(i)) % 1 < 0.5 ? k1 : k2;
      c.set([k.r, k.g, k.b], i * 3);
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    susKoy(g, M.boya, susler.baston, false);
  }

  /* ---- ampuller ---- */
  const kon = [];
  const ren = [];
  const boy = [];
  const AMP = [[9, 5.6, 2.4], [9, 1.1, 0.9], [2.2, 7.4, 2.2], [1.9, 4.2, 9.5], [9.4, 4, 0.7]];
  const nA = dusuk ? 260 : 460;
  for (let i = 0; i < nA; i++) {
    const t = Math.pow(i / nA, 0.86);
    const h = ara(ALT + 0.1, UST - 0.1, t);
    const a = i * 2.39996 * 1.02;
    const R = yaricap(h) * 1.0 + 0.06;
    kon.push(cos(a) * R, h, sin(a) * R);
    ren.push(...AMP[i % 5]);
    boy.push(0.05 + 0.02 * r());
  }
  const amp = isiklar(KH, kon, ren, boy);
  amp.u.uBoy.value = UST;
  ic.add(amp);

  /* ---- yıldız ---- */
  const uYil = { value: 1 };
  const yilMat = KH.fe(new T.MeshStandardMaterial({ color: '#ffcf4a', roughness: 0.22, metalness: 1 }), { env: 1.4 });
  yilMat.userData.k = 'yildiz';
  yilMat.userData.u = { uYil };
  yilMat.userData.pars = 'uniform float uYil;';
  yilMat.userData.albedo = 'totalEmissiveRadiance+=vec3(3.6,2.0,.42)*uYil;';
  const yildiz = new T.Mesh(yildizGeo(T, 1.02, 0.44, 0.3), yilMat);
  yildiz.position.y = TEPE;
  yildiz.userData.cast = false;
  ic.add(yildiz);
  const hale = haleYap(KH, 7.5, [3.4, 2.1, 0.7]);
  hale.position.y = TEPE;
  ic.add(hale);
  /* düşerken ardında kalan ışık izi */
  const iz = new T.Mesh(
    new T.PlaneGeometry(1, 1).translate(0, 0.5, 0),
    new T.ShaderMaterial({
      uniforms: { uG: { value: 0 }, uT: { value: 0 } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      // dikey eksende kalır, yalnızca kameraya döner
      vertexShader: `varying vec2 q; void main(){ q=vec2(position.x*2.,position.y); vec4 a=modelMatrix*vec4(0.,position.y,0.,1.); vec3 v=normalize(cross(vec3(0.,1.,0.),cameraPosition-a.xyz)); a.xyz+=v*position.x*(2.2+5.5*position.y); gl_Position=projectionMatrix*viewMatrix*a; }`,
      fragmentShader: `varying vec2 q; uniform float uG,uT; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); } void main(){ float a=(1.-q.y)*(1.-q.y)*smoothstep(0.,.02,q.y); float k=exp(-q.x*q.x*9.)*.5+exp(-q.x*q.x*160.)*1.6*(1.-q.y); vec2 g=vec2(q.x*9.,q.y*150.+uT*30.); vec2 n=floor(g); float s=step(.93,h(n))*smoothstep(.5,.1,length(fract(g)-.5))*exp(-q.x*q.x*3.); gl_FragColor=vec4((vec3(2.6,1.55,.5)*k+vec3(6.,4.4,2.2)*s)*a*uG,1.); }`,
    }),
  );
  iz.position.y = TEPE + 0.2;
  iz.scale.y = 62;
  iz.renderOrder = 4;
  iz.userData.cast = false;
  ic.add(iz);

  /* ---- dipteki hediyeler: çeşmenin havuzunda ---- */
  const kutuM = KH.fe(new T.MeshStandardMaterial({ map: kagitDokusu(T), roughness: 0.42 }), { etk: 1 });
  kutuM.userData.k = 'kagit';
  const KUTU = [
    [0.98, 0.3, 0.95, 0, 0, 0.3], [1.02, 1.25, 0.8, 1, 1, 1.1], [0.95, 2.2, 1.0, 2, 2, 0.2], [1.05, 3.1, 0.74, 3, 1, 0.8],
    [0.98, 4.05, 0.92, 1, 0, 0.5], [1.0, 5.0, 0.86, 0, 3, 1.4], [1.02, 5.75, 0.7, 2, 0, 0.1],
  ];
  for (const [R, a, s, d, k, f] of KUTU) {
    const m = new T.Mesh(hediyeGeo(T, d, k), kutuM);
    m.position.set(cos(a) * R, 0.42, sin(a) * R);
    m.rotation.y = f;
    m.scale.set(s, s * (0.8 + 0.5 * ((a * 7) % 1)), s);
    m.userData.cast = true;
    grup.add(m);
  }

  /* ---- yere vuran renkli ışık ---- */
  const yerIsik = new T.Mesh(
    new T.PlaneGeometry(19, 19).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { uYan, uT: { value: 0 }, uG: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
      vertexShader: 'varying vec2 q; void main(){ q=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:
        'varying vec2 q; uniform float uYan,uT,uG; void main(){ float r=length(q); if(r>9.4)discard; float a=atan(q.y,q.x); float k=exp(-r*r*.045)*smoothstep(9.4,6.,r); vec3 c=vec3(.75,.44,.16); c+=.35*vec3(sin(a*3.+uT*.7)*.5+.5,sin(a*4.-uT*.5+2.)*.5+.3,sin(a*5.+uT*.4+4.)*.5+.3)*smoothstep(1.,4.,r); gl_FragColor=vec4(c*k*.16*min(1.,uYan*1.6)*uG,1.); }',
    }),
  );
  yerIsik.position.y = 0.05;
  yerIsik.renderOrder = 3;
  yerIsik.userData.cast = false;
  grup.add(yerIsik);

  grup.traverse((m) => {
    if (m.isMesh || m.isPoints) m.frustumCulled = m.isMesh && !m.isInstancedMesh;
  });
  return {
    grup,
    dal,
    /* h: yerden yükseklik, ez: yaylanma (1 = düz), yan: ampuller 0..1, yil: yıldız 0..1 */
    kur({ h = 0, ez = 1, yan = 1, yil = 1, t = 0, egik = 0, dalga = 0 }) {
      const Y = yeri(); // haritanın ortası
      grup.position.set(Y.x, Y.y + h, Y.z);
      grup.rotation.set(egik * 0.6, 0, egik);
      ic.scale.set(1 + (1 - ez) * 0.55, ez, 1 + (1 - ez) * 0.55);
      uYan.value = yan;
      amp.u.uYan.value = yan;
      amp.u.uT.value = t;
      amp.u.uDal.value = dalga;
      uYil.value = yil;
      hale.guncelle(yil * (0.86 + 0.14 * sin(t * 2.1)), t);
      // çok uzaktayken de yıldız gibi görünsün
      hale.material.uniforms.uB.value = 7.5 * (1 + Math.max(0, KH.g.cam.position.distanceTo(grup.position) - 45) / 26);
      iz.visible = h > 0.3;
      iz.material.uniforms.uG.value = Math.min(1, h / 25);
      iz.material.uniforms.uT.value = t;
      yildiz.rotation.y = t * 0.5;
      yerIsik.material.uniforms.uT.value = t;
      yerIsik.visible = h < 0.5;
      grup.updateMatrixWorld(true);
    },
    olcek(px, gece) {
      amp.u.uPx.value = px;
      amp.u.uGuc.value = gece ? 0.55 : 1;
      yerIsik.material.uniforms.uG.value = gece ? 1 : 2.2;
    },
    birak() {
      grup.traverse((m) => m.geometry?.dispose());
      doku.dispose();
    },
  };
}

/* Yıldızın ve hediyelerin çevresindeki parıltı: hep kameraya bakar. one: kameraya doğru kayma, eksi olursa nesnenin arkasında kalır */
export function haleYap(KH, boy, renk, one = 0.6) {
  const T = KH.THREE;
  const m = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      uniforms: { uB: { value: boy }, uR: { value: new T.Vector3(...renk) }, uG: { value: 1 }, uA: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      vertexShader: `uniform float uB; varying vec2 q; void main(){ q=position.xy*2.; vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.); p.xy+=position.xy*uB; p.z+=${one.toFixed(2)}; gl_Position=projectionMatrix*p; }`,
      fragmentShader:
        'uniform vec3 uR; uniform float uG,uA; varying vec2 q; void main(){ float r=length(q); if(r>1.)discard; float a=atan(q.y,q.x); float k=exp(-r*r*26.)*1.1+exp(-r*5.5)*.32; k+=(pow(abs(cos(a*2.+uA)),60.)*.55+pow(abs(cos(a*3.-uA*.7)),90.)*.22)*exp(-r*5.); gl_FragColor=vec4(uR*k*uG*smoothstep(1.,.55,r),1.); }',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 5;
  m.userData.cast = false;
  m.guncelle = (g, t = 0) => {
    m.material.uniforms.uG.value = g;
    m.material.uniforms.uA.value = sin(t * 0.6) * 0.12;
    m.visible = g > 0.003;
  };
  return m;
}
