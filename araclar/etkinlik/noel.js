/*
 * Noel Baba, kızağı ve geyikleri. Hepsi basit parçalardan burada örülür, dosya inmez. İleri yön +z, yukarı +y, ölçü metre.
 */
import { T2, Yapi, ara, cos, kis, malzeme, sin, yum, yumusakKutu } from './yardim.js';
import { hediyeGeo, kagitDokusu } from './agac.js';

const KIRMIZI = '#a80f1b';
const BEYAZ = '#f3efe8';
const ALTIN = '#e9b23a';

/* İki nokta arasında uçları yuvarlak kol */
function kol(T, a, b, r0, r1 = r0, n = 12) {
  const A = new T.Vector3(...a);
  const B = new T.Vector3(...b);
  const d = B.clone().sub(A);
  const l = d.length();
  const p = [];
  for (let i = 0; i <= 5; i++) p.push(new T.Vector2(r0 * sin((i / 5) * Math.PI * 0.5) + 1e-4, -r0 * cos((i / 5) * Math.PI * 0.5)));
  for (let i = 0; i <= 5; i++) p.push(new T.Vector2(r1 * cos((i / 5) * Math.PI * 0.5) + 1e-4, l + r1 * sin((i / 5) * Math.PI * 0.5)));
  const g = new T.LatheGeometry(p, n);
  const m = new T.Matrix4().compose(A, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1));
  return g.applyMatrix4(m);
}
/* Yol boyunca incelen boru */
function boru(T, nok, r0, r1, n = 20, k = 8) {
  const e = new T.CatmullRomCurve3(nok.map((p) => new T.Vector3(...p)));
  const g = new T.TubeGeometry(e, n, 1, k);
  const P = g.attributes.position;
  const c = new T.Vector3();
  const v = new T.Vector3();
  for (let i = 0; i <= n; i++) {
    e.getPointAt(i / n, c);
    const r = ara(r0, r1, i / n);
    for (let j = 0; j <= k; j++) {
      const q = i * (k + 1) + j;
      v.fromBufferAttribute(P, q).sub(c).multiplyScalar(r).add(c);
      P.setXYZ(q, v.x, v.y, v.z);
    }
  }
  return g;
}
const kure = (T, n = 16) => new T.SphereGeometry(1, n, Math.round(n * 0.75));

/* ---------- geyik ---------- */
function geyikGovde(KH) {
  const T = KH.THREE;
  const y = new Yapi(KH);
  const post = (px, py, pz, k) => k.clone().lerp(new T.Color('#d8c4a2'), kis((0.98 - py) * 2.4) * 0.75).multiplyScalar(0.9 + 0.12 * sin(px * 40 + pz * 23) * sin(py * 31));
  const K = '#6d4629';
  const o = (s, p, r = [0, 0, 0], renk = K, b = post) => y.ekle('kumas', kure(T, 18), renk, { s, p, r, boya: b });
  o([0.26, 0.3, 0.62], [0, 1.06, 0]);
  o([0.255, 0.33, 0.32], [0, 1.09, 0.42]);
  o([0.25, 0.3, 0.3], [0, 1.09, -0.44]);
  y.ekle('kumas', kol(T, [0, 1.16, 0.52], [0, 1.66, 0.94], 0.185, 0.115, 14), '#c9b18c', { boya: (a, b, c, k) => k.clone().lerp(new T.Color(K), kis((b - 1.28) * 2.2)) });
  o([0.15, 0.24, 0.15], [0, 1.2, 0.68], [-0.4, 0, 0], '#dccbae', null); // boyun tüyü
  o([0.115, 0.125, 0.2], [0, 1.77, 1.06], [0.3, 0, 0], K, null);
  o([0.078, 0.075, 0.13], [0, 1.7, 1.25], [0.25, 0, 0], '#8d6a47', null);
  for (const s of [-1, 1]) {
    o([0.036, 0.095, 0.02], [s * 0.165, 1.87, 0.96], [0.2, 0, -s * 1.1], '#7d5636', null);
    y.ekle('boya', kure(T, 10), '#0d0906', { s: [0.02, 0.026, 0.026], p: [s * 0.098, 1.81, 1.14] });
    const b = (n, r0, r1, q = 14) => y.ekle('mat', boru(T, n.map(([a, c, d]) => [s * a, c, d]), r0, r1, q, 7), '#cbb38c');
    b([[0.05, 1.86, 0.98], [0.16, 2.06, 0.86], [0.33, 2.3, 0.8], [0.4, 2.56, 0.9], [0.34, 2.76, 1.04]], 0.026, 0.01, 22);
    b([[0.13, 2.02, 0.88], [0.14, 2.12, 1.02], [0.12, 2.17, 1.16]], 0.018, 0.007);
    b([[0.3, 2.26, 0.81], [0.44, 2.36, 0.72], [0.52, 2.5, 0.68]], 0.018, 0.007);
    b([[0.4, 2.52, 0.88], [0.5, 2.62, 0.92], [0.55, 2.74, 0.98]], 0.015, 0.006);
    b([[0.38, 2.42, 0.84], [0.33, 2.56, 0.74], [0.3, 2.68, 0.7]], 0.014, 0.006);
  }
  o([0.07, 0.11, 0.07], [0, 1.24, -0.74], [0.7, 0, 0], '#e9ddc6', null);
  // koşum: kırmızı kayışlar, altın çanlar
  for (const [z, rx, ry] of [[0.36, 0.268, 0.335], [-0.12, 0.27, 0.312]]) {
    y.ekle('kumas', new T.TorusGeometry(1, 0.075, 8, 34), KIRMIZI, { s: [rx, ry, 0.5], p: [0, 1.07, z] });
    y.ekle('altin', new T.TorusGeometry(1, 0.02, 6, 34), ALTIN, { s: [rx + 0.013, ry + 0.013, 0.5], p: [0, 1.07, z + 0.04] });
  }
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) y.ekle('altin', kure(T, 10), ALTIN, { s: 0.035, p: [sin(a) * 0.285, 1.07 - cos(a) * 0.355, 0.4] });
  y.ekle('kumas', boru(T, [[-0.12, 1.42, 0.62], [0, 1.33, 0.86], [0.12, 1.42, 0.62]], 0.03, 0.03, 12), KIRMIZI);
  y.ekle('altin', kure(T, 12), ALTIN, { s: 0.05, p: [0, 1.29, 0.88] });
  return y.geo();
}
function bacakGeo(KH) {
  const T = KH.THREE;
  const u = new Yapi(KH);
  u.ekle('kumas', kol(T, [0, 0, 0], [0, -0.47, 0], 0.098, 0.048, 10), '#6a4428');
  const a = new Yapi(KH);
  a.ekle('kumas', kol(T, [0, 0, 0], [0, -0.42, 0], 0.045, 0.032, 10), '#8a6847');
  a.ekle('kumas', new T.CylinderGeometry(0.036, 0.052, 0.09, 10), '#1f1610', { p: [0, -0.475, 0.012] });
  return [u.geo().kumas, a.geo().kumas];
}

/* ---------- kızak ---------- */
function kizakGeo(KH) {
  const T = KH.THREE;
  const y = new Yapi(KH);
  const ust = [[1.36, 1.2], [1.5, 1.02], [1.34, 0.93], [0.95, 0.9], [0.45, 0.86], [0, 0.88], [-0.45, 1.02], [-0.85, 1.3], [-1.12, 1.62], [-1.38, 1.74]];
  const alt = [[-1.42, 1.5], [-1.3, 1.0], [-1.12, 0.6], [-0.8, 0.44], [0.6, 0.44], [1.1, 0.52], [1.46, 0.76], [1.56, 1.02], [1.46, 1.22]];
  const s = new T.Shape();
  const uc = new T.CatmullRomCurve3(ust.map(([a, b]) => new T.Vector3(a, b, 0))).getPoints(48);
  const ac = new T.CatmullRomCurve3(alt.map(([a, b]) => new T.Vector3(a, b, 0))).getPoints(40);
  [...uc, ...ac].forEach((p, i) => (i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y)));
  for (const x of [-0.56, 0.56]) {
    const g = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 2, curveSegments: 6 });
    // şekil düzlemi (z, y) olsun
    y.ekle('boya', g, KIRMIZI, { m: new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(1, 0, 0)).setPosition(x - 0.025, 0, 0) });
    y.ekle('altin', boru(T, uc.filter((_, i) => i % 4 === 0).map((p) => [x, p.y, p.x]), 0.032, 0.032, 60, 8), ALTIN);
    y.ekle('altin', boru(T, ac.filter((_, i) => i % 4 === 0).map((p) => [x, p.y, p.x]), 0.02, 0.02, 40, 6), ALTIN);
    // yandaki kıvrım süsü
    const d = x > 0 ? 0.045 : -0.045;
    const kv = Array.from({ length: 26 }, (_, i) => {
      const a = (i / 25) * T2 * 1.6;
      const r = 0.05 + 0.17 * (i / 25);
      return [x + d, 0.72 + sin(a) * r, 0.62 + cos(a) * r * 1.15];
    });
    y.ekle('altin', boru(T, kv, 0.012, 0.016, 60, 6), ALTIN);
    y.ekle('altin', boru(T, kv.map(([a, b, c]) => [a, b + 0.16, -0.55 - (c - 0.62)]), 0.012, 0.016, 60, 6), ALTIN);
    // kızak demirleri
    y.ekle('altin', boru(T, [[x, 0.1, -1.5], [x, 0.045, -1.1], [x, 0.04, 0], [x, 0.045, 1.2], [x, 0.14, 1.75], [x, 0.42, 2.06], [x, 0.72, 2.0], [x, 0.8, 1.76], [x, 0.66, 1.66]], 0.036, 0.022, 70, 8), ALTIN);
    for (const z of [-0.95, 0, 0.95]) {
      y.ekle('altin', kol(T, [x, 0.05, z], [x * 0.94, 0.46, z * 0.92], 0.022, 0.022, 8), ALTIN);
      y.ekle('altin', kol(T, [x, 0.05, z + 0.16], [x * 0.94, 0.46, z * 0.92], 0.016, 0.016, 8), ALTIN);
    }
  }
  // taban, ön ve arka perde
  const perde = (nok, renk) => {
    const g = new T.BufferGeometry();
    const p = [];
    for (let i = 1; i < nok.length; i++) {
      const [a, b] = [nok[i - 1], nok[i]];
      const [l, r] = [-0.55, 0.55];
      p.push(l, a[1], a[0], r, a[1], a[0], l, b[1], b[0], r, a[1], a[0], r, b[1], b[0], l, b[1], b[0]);
      p.push(l, a[1], a[0], l, b[1], b[0], r, a[1], a[0], r, a[1], a[0], l, b[1], b[0], r, b[1], b[0]);
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    y.ekle('boya', g, renk);
  };
  perde(ac.map((p) => [p.x, p.y]), '#8c0c16');
  y.ekle('kumas', yumusakKutu(T, 1.02, 0.18, 0.52, 0.07, 3), '#5c1a14', { p: [0, 0.74, -0.32] });
  y.ekle('kumas', yumusakKutu(T, 1.02, 0.62, 0.16, 0.07, 3), '#5c1a14', { p: [0, 1.08, -0.62], r: [-0.22, 0, 0] });
  // fener
  y.ekle('altin', boru(T, [[0, 1.1, 1.46], [0, 1.34, 1.62], [0, 1.4, 1.86], [0, 1.3, 1.98]], 0.018, 0.014, 20, 6), ALTIN);
  y.ekle('altin', new T.ConeGeometry(0.075, 0.07, 8), ALTIN, { p: [0, 1.27, 1.98] });
  y.ekle('altin', new T.CylinderGeometry(0.06, 0.06, 0.03, 8), ALTIN, { p: [0, 1.07, 1.98] });
  // çuval
  y.ekle('kumas', kure(T, 22), '#6d3a22', {
    s: [0.55, 0.62, 0.5],
    p: [0, 1.42, -1.02],
    boya: (a, b, c, k) => k.clone().multiplyScalar(0.82 + 0.2 * sin(a * 11 + b * 7) * sin(c * 9 + b * 5)),
  });
  y.ekle('kumas', new T.TorusGeometry(0.34, 0.075, 8, 22), '#7d4629', { p: [0, 1.95, -0.98], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.8] });
  y.ekle('altin', new T.TorusGeometry(0.335, 0.022, 6, 24), ALTIN, { p: [0, 1.89, -0.98], r: [Math.PI / 2, 0, 0] });
  return y.geo();
}

/* ---------- Noel Baba (kızakta oturur); sallanan sağ kol ayrı ---------- */
function babaGeo(KH) {
  const T = KH.THREE;
  const y = new Yapi(KH);
  const v2 = (l) => l.map(([a, b]) => new T.Vector2(a, b));
  const tuy = (a, b, c, k) => k.clone().multiplyScalar(0.9 + 0.1 * sin(a * 90 + c * 40) * sin(b * 80 + c * 70));
  y.ekle('kumas', new T.LatheGeometry(v2([[0.02, -0.02], [0.37, 0], [0.43, 0.12], [0.435, 0.28], [0.4, 0.46], [0.33, 0.62], [0.24, 0.73], [0.12, 0.79], [0.01, 0.8]]), 26), KIRMIZI, { s: [1, 1, 0.92] });
  y.ekle('kumas', new T.TorusGeometry(0.405, 0.07, 10, 30), BEYAZ, { p: [0, 0.03, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.93, 1], boya: tuy });
  y.ekle('kumas', kol(T, [0, 0.08, 0.4], [0, 0.62, 0.3], 0.055, 0.05, 10), BEYAZ, { boya: tuy });
  y.ekle('boya', new T.TorusGeometry(0.425, 0.045, 8, 34), '#120d0b', { p: [0, 0.26, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.93, 1.35] });
  y.ekle('altin', yumusakKutu(T, 0.17, 0.14, 0.04, 0.015, 2), ALTIN, { p: [0, 0.26, 0.428] });
  y.ekle('boya', yumusakKutu(T, 0.09, 0.07, 0.05, 0.01, 2), '#120d0b', { p: [0, 0.26, 0.432] });
  // bacaklar ayrı: gövde dönünce kızağın içinde kalırlar
  const b = new Yapi(KH);
  for (const s of [-1, 1]) {
    b.ekle('kumas', kol(T, [s * 0.17, 0.06, 0.12], [s * 0.21, 0.1, 0.56], 0.15, 0.12, 14), KIRMIZI);
    b.ekle('kumas', kol(T, [s * 0.21, 0.08, 0.58], [s * 0.21, -0.18, 0.64], 0.115, 0.1, 14), KIRMIZI);
    b.ekle('kumas', new T.TorusGeometry(0.105, 0.045, 8, 18), BEYAZ, { p: [s * 0.21, -0.17, 0.635], r: [Math.PI / 2, 0, 0], boya: tuy });
    b.ekle('boya', kol(T, [s * 0.21, -0.2, 0.64], [s * 0.21, -0.32, 0.66], 0.095, 0.09, 12), '#17110d');
    b.ekle('boya', kure(T, 14), '#17110d', { s: [0.095, 0.075, 0.16], p: [s * 0.21, -0.35, 0.74] });
  }
  // sol kol dizginleri tutar
  y.ekle('kumas', kol(T, [0.33, 0.62, 0.02], [0.42, 0.42, 0.26], 0.115, 0.09, 14), KIRMIZI);
  y.ekle('kumas', kol(T, [0.42, 0.42, 0.26], [0.26, 0.42, 0.52], 0.09, 0.075, 14), KIRMIZI);
  y.ekle('kumas', kure(T, 14), BEYAZ, { s: [0.09, 0.085, 0.075], p: [0.25, 0.42, 0.53], boya: tuy });
  y.ekle('kumas', kure(T, 14), '#1d3a2a', { s: [0.075, 0.07, 0.085], p: [0.2, 0.43, 0.6] });
  /* baş */
  const ten = '#e2a684';
  y.ekle('mat', kure(T, 22), ten, { s: [0.178, 0.195, 0.18], p: [0, 0.99, 0.03] });
  for (const s of [-1, 1]) {
    y.ekle('mat', kure(T, 12), '#db7f6a', { s: [0.055, 0.045, 0.035], p: [s * 0.09, 0.975, 0.172] });
    y.ekle('boya', kure(T, 10), '#15100d', { s: [0.017, 0.021, 0.012], p: [s * 0.062, 1.035, 0.196] });
    y.ekle('kumas', kure(T, 10), BEYAZ, { s: [0.045, 0.017, 0.022], p: [s * 0.066, 1.085, 0.185], r: [0, 0, -s * 0.25], boya: tuy });
    y.ekle('kumas', kure(T, 14), BEYAZ, { s: [0.085, 0.036, 0.045], p: [s * 0.065, 0.925, 0.2], r: [0, s * 0.35, s * 0.35], boya: tuy });
    y.ekle('kumas', kure(T, 12), BEYAZ, { s: [0.05, 0.1, 0.085], p: [s * 0.168, 0.98, 0.03], boya: tuy });
  }
  y.ekle('mat', kure(T, 12), '#d9705c', { s: [0.036, 0.034, 0.036], p: [0, 0.985, 0.218] });
  // sakal: üst üste binen yumaklar
  for (const [a, b, c, s] of [
    [0, 0.86, 0.15, 0.115], [-0.09, 0.88, 0.12, 0.095], [0.09, 0.88, 0.12, 0.095], [-0.14, 0.93, 0.06, 0.08], [0.14, 0.93, 0.06, 0.08],
    [0, 0.77, 0.19, 0.115], [-0.08, 0.78, 0.17, 0.095], [0.08, 0.78, 0.17, 0.095], [0, 0.68, 0.225, 0.095], [-0.055, 0.69, 0.21, 0.075], [0.055, 0.69, 0.21, 0.075], [0, 0.6, 0.255, 0.062],
  ])
    y.ekle('kumas', kure(T, 14), BEYAZ, { s: [s, s * 1.12, s * 0.8], p: [a, b, c], boya: tuy });
  // külah
  y.ekle('kumas', boru(T, [[0, 1.08, 0.0], [0, 1.2, -0.02], [-0.02, 1.33, -0.05], [-0.1, 1.42, -0.1], [-0.2, 1.4, -0.15], [-0.26, 1.3, -0.18]], 0.19, 0.035, 26, 18), KIRMIZI);
  y.ekle('kumas', new T.TorusGeometry(0.182, 0.052, 10, 28), BEYAZ, { p: [0, 1.115, 0.01], r: [Math.PI / 2 - 0.1, 0, 0], boya: tuy });
  y.ekle('kumas', kure(T, 14), BEYAZ, { s: 0.066, p: [-0.275, 1.24, -0.19], boya: tuy });
  const k = new Yapi(KH);
  k.ekle('kumas', kol(T, [0, 0, 0], [-0.13, -0.02, 0.24], 0.118, 0.092, 14), KIRMIZI);
  const o = new Yapi(KH);
  o.ekle('kumas', kol(T, [0, 0, 0], [0, 0.27, 0], 0.092, 0.075, 14), KIRMIZI);
  o.ekle('kumas', new T.TorusGeometry(0.075, 0.034, 8, 18), BEYAZ, { p: [0, 0.27, 0], r: [Math.PI / 2, 0, 0], boya: tuy });
  o.ekle('kumas', kure(T, 14), '#1d3a2a', { s: [0.072, 0.09, 0.045], p: [0, 0.38, 0] });
  o.ekle('kumas', kol(T, [0.05, 0.34, 0], [0.105, 0.39, 0], 0.028, 0.026, 8), '#1d3a2a');
  return { govde: y.geo(), bacak: b.geo(), ust: k.geo().kumas, alt: o.geo().kumas };
}

/* ---------- hepsi birlikte ---------- */
// geyiklerin kızağa uzaklığı (m) ve yana kayması; sonuncusu önder
const DIZI = [[3.35, -0.62], [3.35, 0.62], [5.35, -0.62], [5.35, 0.62], [7.35, -0.62], [7.35, 0.62], [9.3, 0]];

export function kizakYap(KH) {
  const T = KH.THREE;
  const M = malzeme(KH);
  const n = DIZI.length;
  const kok = new T.Group();
  const kizak = new T.Group();
  kok.add(kizak);
  const agla = (geo, ust) => {
    for (const [k, g] of Object.entries(geo)) {
      const m = new T.Mesh(g, M[k]);
      ust.add(m);
    }
  };
  agla(kizakGeo(KH), kizak);
  const baba = new T.Group();
  baba.position.set(0, 0.86, -0.22);
  kizak.add(baba);
  const bg = babaGeo(KH);
  agla(bg.govde, baba);
  const bacak = new T.Group();
  bacak.position.copy(baba.position);
  kizak.add(bacak);
  agla(bg.bacak, bacak);
  const omuz = new T.Group();
  omuz.position.set(-0.33, 0.64, 0.02);
  baba.add(omuz);
  omuz.add(new T.Mesh(bg.ust, M.kumas));
  const dirsek = new T.Group();
  dirsek.position.set(-0.13, -0.02, 0.24);
  omuz.add(dirsek);
  dirsek.add(new T.Mesh(bg.alt, M.kumas));
  // çuvaldan taşan hediyeler
  const kutuM = KH.fe(new T.MeshStandardMaterial({ map: kagitDokusu(T), roughness: 0.42 }), {});
  for (const [p, r, s, d, k] of [[[-0.17, 1.9, -1.0], [0.3, 0.4, 0.35], 0.34, 1, 1], [[0.18, 1.93, -0.92], [-0.2, 0.9, -0.3], 0.32, 0, 0], [[0.02, 2.02, -1.12], [0.2, 0.2, 0.1], 0.36, 2, 2]]) {
    const m = new T.Mesh(hediyeGeo(T, d, k), kutuM);
    m.position.set(...p);
    m.rotation.set(...r);
    m.scale.setScalar(s);
    kizak.add(m);
  }
  // fenerin ve önder geyiğin burnunun ışığı
  const isikM = KH.fe(new T.MeshStandardMaterial({ color: '#ffcf80', emissive: '#ffb648', emissiveIntensity: 11 }), {});
  const fener = new T.Mesh(kure(T, 12), isikM);
  fener.scale.set(0.045, 0.065, 0.045);
  fener.position.set(0, 1.16, 1.98);
  kizak.add(fener);
  const burun = new T.Mesh(kure(T, 12), KH.fe(new T.MeshStandardMaterial({ color: '#ff2a1c', emissive: '#ff1a0c', emissiveIntensity: 14, roughness: 0.3 }), {}));
  burun.scale.setScalar(0.052);
  kok.add(burun);

  const gg = geyikGovde(KH);
  const govde = Object.entries(gg).map(([k, g]) => new T.InstancedMesh(g, M[k], n));
  const siyah = new T.InstancedMesh(kure(T, 10), KH.fe(new T.MeshStandardMaterial({ color: '#14100e', roughness: 0.35 }), {}), n - 1);
  const [ug, ag] = bacakGeo(KH);
  const ust = new T.InstancedMesh(ug, M.kumas, n * 4);
  const alt = new T.InstancedMesh(ag, M.kumas, n * 4);
  kok.add(...govde, siyah, ust, alt);
  // dizginler
  const ipN = 26;
  const ipG = new T.BufferGeometry();
  const ipP = new Float32Array(2 * ipN * 2 * 3);
  ipG.setAttribute('position', new T.BufferAttribute(ipP, 3));
  const ix = [];
  for (let s = 0; s < 2; s++) for (let i = 0; i < ipN - 1; i++) { const a = (s * ipN + i) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  ipG.setIndex(ix);
  const ip = new T.Mesh(ipG, new T.MeshBasicMaterial({ color: new T.Color(0.09, 0.012, 0.012), side: T.DoubleSide }));
  kok.add(ip);
  /* ardında bıraktığı yıldız tozu */
  const tozN = 420;
  const toz = new T.Points(
    new T.BufferGeometry(),
    new T.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uPx: { value: 800 }, uG: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      vertexShader:
        'attribute vec4 k; attribute float yas; uniform float uT,uPx,uG; varying vec3 vR; void main(){ float a=yas/3.2; vec3 p=position+vec3(sin(k.x*40.+uT)*.3,-.55*yas*yas*.35,cos(k.y*50.+uT)*.3)*(.4+a); vec4 mv=viewMatrix*vec4(p,1.); float s=(1.-a)*(1.-a)*(.35+.65*step(.45,fract(k.z*9.+uT*(2.+k.w*3.)))); vR=mix(vec3(6.,3.7,1.1),vec3(4.5,5.,6.),step(.7,k.w))*s*uG; gl_PointSize=clamp((.04+.07*k.w)*uPx/max(.5,-mv.z),1.4,26.); gl_Position=projectionMatrix*mv; if(a>=1.||a<0.)gl_Position=vec4(2.,2.,2.,1.); }',
      fragmentShader: 'varying vec3 vR; void main(){ float r=length(gl_PointCoord*2.-1.); if(r>1.)discard; gl_FragColor=vec4(vR*(smoothstep(.4,.1,r)+.25*exp(-r*r*5.)),1.); }',
    }),
  );
  toz.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(tozN * 3), 3));
  toz.geometry.setAttribute('yas', new T.BufferAttribute(new Float32Array(tozN), 1));
  toz.geometry.setAttribute('k', new T.BufferAttribute(new Float32Array(tozN * 4).map((_, i) => (sin(i * 91.7) * 43758.5453) % 1).map(Math.abs), 4));
  toz.renderOrder = 6;
  kok.add(toz);
  kok.traverse((m) => {
    m.frustumCulled = false;
    m.userData.cast = false;
  });

  const O = new T.Object3D();
  const m4 = new T.Matrix4();
  const G = new T.Matrix4();
  const v = new T.Vector3();
  const w = new T.Vector3();
  const YU = new T.Vector3(0, 1, 0);
  /* yol(t) -> [x, y, z]; o noktadaki duruş: yöne bak, dönüşte içe yat */
  const dur = (yol, t, dizi, hedef, yat = 1) => {
    const p = yol(t);
    const q = yol(t + 0.09);
    const o = yol(t - 0.09);
    v.set(q[0] - o[0], q[1] - o[1], q[2] - o[2]);
    const hiz = v.length() / 0.18;
    // dönüş ivmesinin yana bileşeni
    w.set(q[0] + o[0] - 2 * p[0], 0, q[2] + o[2] - 2 * p[2]).multiplyScalar(1 / 0.0081);
    if (v.lengthSq() < 1e-6) v.set(0, 0, 1);
    v.normalize();
    const yan = -(w.x * v.z - w.z * v.x);
    hedef.position.set(...p);
    hedef.up.copy(YU);
    hedef.lookAt(p[0] + v.x, p[1] + v.y * 0.85, p[2] + v.z);
    hedef.rotateZ(kis(yan * 0.055 * yat, -0.6, 0.6));
    if (dizi) hedef.translateX(dizi);
    hedef.updateMatrix();
    return hiz;
  };
  /*
   * Kızağın d metre önündeki duruş: hızlı uçarken yolun kendisinde (dönüşte sıra kıvrılır), yavaşken kızağın tam önünde.
   * Sonuç O'nun matrisinde.
   */
  const duz = new T.Matrix4();
  const P0 = new T.Vector3();
  const P1 = new T.Vector3();
  const Q0 = new T.Quaternion();
  const Q1 = new T.Quaternion();
  const BIR = new T.Vector3(1, 1, 1);
  const onde = (yol, t, d, x, hiz) => {
    duz.makeTranslation(x, 0, d).premultiply(kizak.matrix).decompose(P0, Q0, w);
    const k = yum(4, 9, hiz);
    if (k > 0) {
      dur(yol, t + d / Math.max(hiz, 5), x, O);
      O.updateMatrix();
      O.matrix.decompose(P1, Q1, w);
      P0.lerp(P1, k);
      Q0.slerp(Q1, k);
    }
    O.position.copy(P0);
    O.quaternion.copy(Q0);
    O.scale.copy(BIR);
    O.updateMatrix();
  };
  /* Sağ kol: üst kolun ve ön kolun yönleri (Noel Baba'nın ekseninde). 0 dizgin, 1 el sallama, 2 kutu kaldırma */
  const UST0 = new T.Vector3(-0.13, -0.02, 0.24).normalize();
  const DIK = new T.Vector3(0, 1, 0);
  const qU = [0, 1, 2].map(() => new T.Quaternion());
  const qF = [0, 1, 2].map(() => new T.Quaternion());
  const kolDur = (e, t) => {
    const s8 = sin(t * 8.6);
    [[-0.28, -0.62, 0.74], [-0.95, 0.02 + 0.05 * s8, 0.32], [-0.82, 0.5, 0.28]].forEach((q, i) => qU[i].setFromUnitVectors(UST0, v.set(...q).normalize()));
    [[0.5, 0, 0.8], [-0.12 + 0.42 * s8, 1, 0.22], [-0.05, 1, 0.1]].forEach((q, i) => qF[i].setFromUnitVectors(DIK, v.set(...q).normalize()));
    const i = e >= 1 ? 1 : 0;
    const k = kis(e - i);
    omuz.quaternion.copy(qU[i]).slerp(qU[i + 1], k);
    Q1.copy(qF[i]).slerp(qF[i + 1], k);
    dirsek.quaternion.copy(omuz.quaternion).invert().multiply(Q1);
  };
  const omuzN = [[-0.13, 0.96, 0.42], [0.13, 0.96, 0.42], [-0.13, 0.98, -0.42], [0.13, 0.98, -0.42]];
  return {
    kok,
    kizak,
    baba,
    /* yol: zamana göre yer; t: saniye; el: sağ kolun hali 0 dizgin, 1 el sallama, 2 kutu kaldırma; kos: dörtnal 0..1 */
    kur(yol, t, { el = 0, kos = 1, px = 800, toz: tz = 1, bak = 0 } = {}) {
      const hiz = dur(yol, t, 0, kizak);
      kizak.position.y += 0.05 * sin(t * 2.7);
      kizak.updateMatrix();
      kizak.updateMatrixWorld(true);
      /* Noel Baba */
      baba.rotation.set(0.02 * sin(t * 3.1), bak * 0.55, 0.03 * sin(t * 2.3));
      kolDur(el, t);
      /* geyikler */
      DIZI.forEach(([d, x], i) => {
        onde(yol, t, d, x, hiz);
        const f = t * 7.6 + i * 1.9 + (i % 2) * 0.6;
        const z = kos * 0.09 * sin(f + 0.6);
        O.position.y += z;
        O.rotateX(kos * 0.075 * sin(f - 0.5));
        O.updateMatrix();
        G.copy(O.matrix);
        for (const g of govde) g.setMatrixAt(i, G);
        m4.compose(v.set(0, 1.715, 1.375), O.quaternion.clone().identity(), w.setScalar(0.034)).premultiply(G);
        if (i < n - 1) siyah.setMatrixAt(i, m4);
        else burun.position.set(0, 1.715, 1.385).applyMatrix4(G);
        omuzN.forEach(([ox, oy, oz], b) => {
          const on = b < 2;
          // dörtnal: ön ve arka çiftler ters evrede, ikizler az kayık
          const e = f + (on ? 0 : Math.PI * 0.9) + (b % 2) * 0.55;
          const a1 = kos * (on ? -0.35 + 0.95 * sin(e) : 0.3 + 0.9 * sin(e)) + (1 - kos) * 0.05;
          const a2 = kos * (on ? 0.95 + 0.85 * cos(e) : 0.75 - 0.75 * cos(e)) + (1 - kos) * 0.12;
          O.position.set(ox, oy, oz);
          O.rotation.set(a1, 0, 0);
          O.scale.set(1, 1, 1);
          O.updateMatrix();
          m4.multiplyMatrices(G, O.matrix);
          ust.setMatrixAt(i * 4 + b, m4);
          O.position.set(0, -0.47, 0);
          O.rotation.set(on ? a2 : -a2 * 0.55 + 0.25, 0, 0);
          O.updateMatrix();
          m4.multiply(O.matrix);
          alt.setMatrixAt(i * 4 + b, m4);
        });
      });
      for (const g of [...govde, siyah, ust, alt]) g.instanceMatrix.needsUpdate = true;
      /* dizginler: Noel Baba'nın elinden önder geyiğe */
      baba.updateMatrixWorld(true);
      const el0 = v.set(0.2, 0.44, 0.63).applyMatrix4(baba.matrixWorld).clone();
      for (let s0 = 0; s0 < 2; s0++)
        for (let i = 0; i < ipN; i++) {
          const q = i / (ipN - 1);
          onde(yol, t, q * 9.4, (s0 ? 1 : -1) * ara(0.2, 0.27, q) * (q > 0.93 ? (1 - q) / 0.07 : 1), hiz);
          v.set(0, 1.27 - 0.12 * sin(q * Math.PI * 4) ** 2, 0).applyMatrix4(O.matrix);
          v.lerp(el0, 1 - yum(0, 0.16, q));
          ipP.set([v.x, v.y + 0.011, v.z, v.x, v.y - 0.011, v.z], (s0 * ipN + i) * 6);
        }
      ipG.attributes.position.needsUpdate = true;
      /* yıldız tozu: kızağın geçtiği yerlerde kalır */
      toz.visible = tz > 0.01;
      if (toz.visible) {
        const P = toz.geometry.attributes.position.array;
        const Y = toz.geometry.attributes.yas.array;
        const K = toz.geometry.attributes.k.array;
        for (let i = 0; i < tozN; i++) {
          const y0 = 3.2 * ((i / tozN + t / 3.2) % 1);
          const o = yol(t - y0 - 0.1);
          P[i * 3] = o[0] + (K[i * 4] - 0.5) * 1.3;
          P[i * 3 + 1] = o[1] + 0.35 + (K[i * 4 + 1] - 0.5) * 0.9;
          P[i * 3 + 2] = o[2] + (K[i * 4 + 2] - 0.5) * 1.3;
          Y[i] = y0;
        }
        toz.geometry.attributes.position.needsUpdate = toz.geometry.attributes.yas.needsUpdate = true;
        Object.assign(toz.material.uniforms.uT, { value: t });
        toz.material.uniforms.uPx.value = px;
        toz.material.uniforms.uG.value = tz;
      }
    },
    /* Kızağın kendi ekseninde bir nokta (kamera yanına takılınca) */
    yer(x, y, z) {
      return v.set(x, y, z).applyMatrix4(kizak.matrixWorld).toArray();
    },
    birak() {
      kok.removeFromParent();
      kok.traverse((m) => m.geometry?.dispose());
    },
  };
}
