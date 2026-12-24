/*
 * Yeni bıçak modelleri: karambit ve kelebek.
 *
 * Geometri burada hesaplanır, dokular (renk, pürüz, kabartma, desen maskesi) ilk gerektiğinde ekran kartında bir kez pişirilir.
 * Ölçüler milimetre: a namlu yönü (oyunda -z), b yukarı (y), kalınlık x ekseninde. En sonda OLCEK ile metreye çevrilir.
 *
 * Her köşenin "parça" numarası vardır, doku pişirici malzemeyi buna göre seçer:
 *   0 namlu yanağı, 1 ağız (bilenmiş), 2 çelik kenar ve sırt, 3 kabza yanağı, 4 vida ve perçin, 5 halka
 */
const YENI = {};
let k; // THREE

/* ---------- yapı taşları ---------- */

class Ag {
  constructor() {
    Object.assign(this, { p: [], n: [], uv: [], prt: [], ao: [], i: [], karo: [] });
  }
  /* Doku haritasında yer ayır (mm). Dönen numara köşelerle birlikte verilir. */
  yer(w, h) {
    return this.karo.push([w, h]) - 1;
  }
  kose(a, b, x, na, nb, nx, u, v, karo, prt, ao = 1) {
    this.p.push(x, b, -a);
    this.n.push(nx, nb, -na);
    this.uv.push([karo, u, v]);
    this.prt.push(prt);
    this.ao.push(ao);
    return this.prt.length - 1;
  }
  uc(a, b, c) {
    this.i.push(a, b, c);
  }
}

/* Kapalı çizgiyi yumuşat: [a, b] noktalarından Catmull-Rom, saat yönünün tersine */
function yumusat(nk, n, kapali = true) {
  const e = new k.CatmullRomCurve3(nk.map(([a, b]) => new k.Vector3(a, b, 0)), kapali, 'centripetal');
  const s = e.getSpacedPoints(n);
  if (kapali) s.pop();
  return s.map((p) => [p.x, p.y]);
}
const daire = (a, b, r, n = 40, r2 = r) => Array.from({ length: n }, (_, i) => [a + r * Math.cos((i / n) * 2 * Math.PI), b + r2 * Math.sin((i / n) * 2 * Math.PI)]);

/* Kenarları yuvarlatılmış levha: x0..x1 arası, delikli olabilir */
function levha(g, dis, delik, x0, x1, r, prt, { kenar = prt, ao = null, adim = 4 } = {}) {
  const cizgiler = [dis, ...delik.map((d) => d.slice().reverse())];
  const nor = cizgiler.map((c) =>
    c.map((_, i) => {
      const o = c[(i + c.length - 1) % c.length];
      const s = c[(i + 1) % c.length];
      const d = [s[1] - o[1], -(s[0] - o[0])];
      const b = Math.hypot(...d) || 1;
      return [d[0] / b, d[1] / b];
    }),
  );
  const ice = cizgiler.map((c, j) => c.map((p, i) => [p[0] - nor[j][i][0] * r, p[1] - nor[j][i][1] * r]));
  let [aMin, aMax, bMin, bMax] = [1e9, -1e9, 1e9, -1e9];
  for (const [a, b] of dis) (aMin = Math.min(aMin, a)), (aMax = Math.max(aMax, a)), (bMin = Math.min(bMin, b)), (bMax = Math.max(bMax, b));
  const ucgen = k.ShapeUtils.triangulateShape(
    ice[0].map((p) => new k.Vector2(...p)),
    ice.slice(1).map((c) => c.map((p) => new k.Vector2(...p))),
  );
  const nokta = ice.flat();
  for (const yon of [1, -1]) {
    const kr = g.yer(aMax - aMin, bMax - bMin);
    const x = yon > 0 ? x1 : x0;
    const ilk = nokta.map(([a, b]) => g.kose(a, b, x, 0, 0, yon, a - aMin, b - bMin, kr, prt, ao ? ao(a, b, yon) : 1));
    for (const [p, q, s] of ucgen) yon > 0 ? g.uc(ilk[p], ilk[q], ilk[s]) : g.uc(ilk[p], ilk[s], ilk[q]);
  }
  const profil = [];
  for (let j = 0; j <= adim; j++) {
    const f = ((j / adim) * Math.PI) / 2;
    profil.push([x1 - r + r * Math.cos(f), -r + r * Math.sin(f), Math.cos(f), Math.sin(f)]);
  }
  for (let j = adim; j >= 0; j--) {
    const f = ((j / adim) * Math.PI) / 2;
    profil.push([x0 + r - r * Math.cos(f), -r + r * Math.sin(f), -Math.cos(f), Math.sin(f)]);
  }
  const boyP = profil.reduce((t, p, i) => (i ? [...t, t[i - 1] + Math.hypot(p[0] - profil[i - 1][0], p[1] - profil[i - 1][1])] : [0]), []);
  cizgiler.forEach((c, j) => {
    const n = c.length;
    let cevre = 0;
    const u = c.map((p, i) => (i ? (cevre += Math.hypot(p[0] - c[i - 1][0], p[1] - c[i - 1][1])) : 0));
    cevre += Math.hypot(c[0][0] - c[n - 1][0], c[0][1] - c[n - 1][1]);
    const kr = g.yer(cevre, boyP.at(-1));
    const sira = [];
    for (let i = 0; i <= n; i++) {
      const m = i % n;
      sira.push(
        profil.map(([x, o, nx, nr], q) => {
          const a = c[m][0] + nor[j][m][0] * o;
          const b = c[m][1] + nor[j][m][1] * o;
          return g.kose(a, b, x, nor[j][m][0] * nr, nor[j][m][1] * nr, nx, i === n ? cevre : u[m], boyP[q], kr, kenar, ao ? ao(a, b, 0) : 1);
        }),
      );
    }
    for (let i = 0; i < n; i++)
      for (let q = 0; q < profil.length - 1; q++) {
        const [A, B, C, D] = [sira[i][q], sira[i + 1][q], sira[i + 1][q + 1], sira[i][q + 1]];
        g.uc(A, D, B), g.uc(B, D, C);
      }
  });
}

/*
 * Namlu: eksen(s) -> [a, b, yön açısı], kesit(s) -> { sirt, agiz, T } (eksenden sırta ve ağza uzaklık, kalınlık)
 * Kesit: sırt, pah, düz yanak, bilenmiş ağız. yanak: ağzın başladığı yer (0 sırt, 1 ağız).
 */
function namlu(g, eksen, kesit, boy, N, yanak = 0.52, ikiAgiz = null) {
  const sat = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const [a, b, th] = eksen(s);
    const { sirt, agiz, T } = kesit(s);
    const na = -Math.sin(th);
    const nb = Math.cos(th);
    const nok = (v) => [a + na * (sirt - (sirt + agiz) * v), b + nb * (sirt - (sirt + agiz) * v)];
    const yk = typeof yanak === 'function' ? yanak(s) : yanak;
    const y2 = ikiAgiz ? ikiAgiz(s) : 0.07;
    const h2 = ikiAgiz && y2 > 0.08 ? 0.16 : 0.36;
    sat.push({ s, th, gen: sirt + agiz, nok: [[...nok(0), T * h2], [...nok(y2), T * 0.5], [...nok(yk), T * 0.5], [...nok(1), Math.min(T * 0.5, 0.12)]], v: [0, y2, yk, 1], cift: y2 > 0.08 });
  }
  const V = (p, yon) => new k.Vector3(p[2] * yon, p[1], -p[0]);
  for (const yon of [1, -1]) {
    const kr = g.yer(boy, Math.max(...sat.map((x) => x.gen)));
    for (let q = 0; q < 3; q++) {
      const ilk = sat.map((c, i) => {
        const o = sat[Math.max(0, i - 1)];
        const z = sat[Math.min(N, i + 1)];
        return [q, q + 1].map((j) => {
          const ds = V(z.nok[j], yon).sub(V(o.nok[j], yon));
          let dv = V(c.nok[q + 1], yon).sub(V(c.nok[q], yon));
          if (dv.lengthSq() < 1e-6) dv = V(sat[Math.max(0, i - 3)].nok[q + 1], yon).sub(V(sat[Math.max(0, i - 3)].nok[q], yon));
          const n = new k.Vector3().crossVectors(ds, dv).normalize();
          if (n.x * yon < 0) n.negate();
          const p = c.nok[j];
          return g.kose(p[0], p[1], p[2] * yon, -n.z, n.y, n.x, c.s * boy, c.v[j] * c.gen, kr, q === 2 || (q === 0 && c.cift) ? 1 : q === 0 ? 2 : 0);
        });
      });
      for (let i = 0; i < N; i++) {
        const [A, B] = ilk[i];
        const [D, C] = ilk[i + 1];
        yon > 0 ? (g.uc(A, B, D), g.uc(B, C, D)) : (g.uc(A, D, B), g.uc(B, D, C));
      }
    }
  }
  // sırt ve ağız şeritleri
  for (const [j, yonu, prt] of [[0, 1, 2], [3, -1, 1]]) {
    const kr = g.yer(boy, 3);
    const ilk = sat.map((c) => [1, -1].map((yon) => g.kose(c.nok[j][0], c.nok[j][1], c.nok[j][2] * yon, -Math.sin(c.th) * yonu, Math.cos(c.th) * yonu, 0, c.s * boy, yon > 0 ? 3 : 0, kr, prt)));
    for (let i = 0; i < N; i++) {
      const [A, B] = ilk[i];
      const [D, C] = ilk[i + 1];
      yonu > 0 ? (g.uc(A, D, B), g.uc(B, D, C)) : (g.uc(A, B, D), g.uc(B, C, D));
    }
  }
}

/* Yön açısından eksen çiz: bas noktasından başlayıp th(s) yönünde ilerler */
function yol(bas, th, boy, n = 200) {
  const p = [[...bas, th(0)]];
  for (let i = 1; i <= n; i++) {
    const t = th((i - 0.5) / n);
    const o = p[i - 1];
    p.push([o[0] + (Math.cos(t) * boy) / n, o[1] + (Math.sin(t) * boy) / n, th(i / n)]);
  }
  return (s) => {
    const x = Math.min(n - 1e-6, Math.max(0, s * n));
    const i = Math.floor(x);
    return p[i].map((v, j) => v + (p[i + 1][j] - v) * (x - i));
  };
}

/* ---------- karambit ---------- */

function karambit() {
  const g = new Ag();
  const bukum = (a) => (a < 0 ? -0.0078 : -0.0036) * a * a;
  const egri = (l) => l.map(([a, b]) => [a, b + bukum(a)]);
  const kabza = (ic) =>
    yumusat(
      egri([
        [-35, -8.6 + ic], [-28, -7.2 + ic], [-18.5, -10.8 + ic], [-8.5, -7.4 + ic], [1.5, -11 + ic], [11, -7.6 + ic], [20.5, -11.4 + ic], [26, -10 + ic], [31 - ic, -12.4 + ic],
        [33 - ic, 0], [31.5 - ic, 12.6 - ic], [19, 13.8 - ic], [3, 14.8 - ic], [-12, 14.2 - ic], [-26, 12.2 - ic], [-35, 9.6 - ic], [-38 + ic, 0.5],
      ]),
      150,
    );
  const halkaM = [-50, bukum(-46) - 1.5];
  // çelik gövde ve halka
  levha(g, kabza(0), [], -2.3, 2.3, 0.5, 2);
  levha(g, daire(...halkaM, 20.4, 72), [daire(...halkaM, 13.7, 56)], -3.6, 3.6, 2.4, 5, { adim: 6 });
  // kabza yanakları: parmak yerleri oyuk, kenarları yuvarlak
  const ao = (a, b) => 0.72 + 0.28 * Math.min(1, Math.abs(b - bukum(a)) / 11);
  for (const yon of [1, -1]) levha(g, kabza(1.1), [], yon > 0 ? 2.2 : -7.6, yon > 0 ? 7.6 : -2.2, 3.2, 3, { adim: 6, ao: (a, b) => 1.2 - 0.2 * ao(a, b) });
  for (const a of [-23, -1, 21]) levha(g, daire(a, 2.4 + bukum(a), 3.1, 22), [], -8.3, 8.3, 0.7, 4, { adim: 3 });
  // pençe
  const boy = 92;
  const th = (s) => -0.22 - 1.74 * Math.pow(s, 1.12);
  const ek = yol([28, bukum(28) + 0.2], th, boy);
  namlu(g, ek, (s) => ({ sirt: 13.2 * Math.pow(1 - Math.pow(s, 2.1), 0.72) + 0.05, agiz: 11.8 * Math.pow(1 - s, 0.66) * (1 + 0.1 * Math.sin(s * 3)) + 0.05, T: 4.4 * (1 - 0.6 * s * s) }), boy, 64, (s) => 0.5 + 0.08 * s, (s) => (s > 0.55 ? 0.07 + 0.2 * Math.min(1, (s - 0.55) / 0.2) : 0.07));
  // ağız dibindeki çentik ve sırt tırnakları
  for (let i = 0; i < 5; i++) {
    const [a, b, t] = ek(0.03 + i * 0.045);
    const n = [-Math.sin(t), Math.cos(t)];
    levha(g, daire(a + n[0] * 13, b + n[1] * 13, 1.25, 12), [], -2.05, 2.05, 0.3, 2, { adim: 2 });
  }
  return { govde: g, sinir: 32, halka: halkaM };
}

/* ---------- kelebek ---------- */

function kelebek() {
  const MENTESE = 6.3;
  const kol = (yon) => {
    const g = new Ag();
    const b0 = yon * MENTESE;
    const sekil = (ic) =>
      yumusat(
        [
          [-103, -4.8 + ic], [-88, -5.4 + ic], [-60, -5.1 + ic], [-30, -5.4 + ic], [-8, -5.2 + ic], [1.5, -4.2 + ic], [5.4 - ic, 0], [1.5, 4.2 - ic], [-8, 5.2 - ic], [-30, 5.4 - ic], [-60, 5.1 - ic], [-88, 5.4 - ic], [-103, 4.8 - ic],
          [-107 + ic, 0],
        ].map(([a, b]) => [a, b + b0]),
        150,
      );
    const delik = [-20, -36, -52, -68, -84].map((a, i) => daire(a, b0, i % 2 ? 3.1 : 4.6, 28, 3.1));
    for (const x of [1, -1]) levha(g, sekil(0), delik, x > 0 ? 3.1 : -5.9, x > 0 ? 5.9 : -3.1, 0.9, 3, { adim: 4 });
    // sırttaki ara parça ve perçinler
    levha(g, sekil(0.9).map(([a, b]) => [Math.min(-13, a), b0 + yon * (2.1 + (Math.abs(b - b0) > 0.2 ? Math.sign((b - b0) * yon) * 1.6 : 0))]), [], -3.2, 3.2, 0.25, 2, { adim: 1 });
    for (const a of [-98, 0]) levha(g, daire(a, b0, a ? 2.1 : 3.3, 24), [], -6.6, 6.6, 0.6, 4, { adim: 3 });
    if (yon < 0) {
      // mandal
      levha(g, yumusat([[-113.5, b0 - 2.3], [-103, b0 - 2.3], [-101, b0], [-103, b0 + 2.3], [-113.5, b0 + 2.3], [-115.5, b0]], 44), [], -1.5, 1.5, 0.6, 2, { adim: 2 });
      levha(g, daire(-112.6, b0, 1.9, 20), [], -5.6, 5.6, 0.7, 4, { adim: 2 });
    }
    return g;
  };
  const nm = new Ag();
  levha(nm, yumusat([[-10, -9.4], [-6, -10.4], [3, -10.2], [9, -8.9], [9, 8.9], [3, 10.2], [-6, 10.4], [-10, 9.4], [-8.4, 0]], 70), [], -2.1, 2.1, 0.4, 2, { adim: 2 });
  const boy = 104;
  namlu(
    nm,
    (s) => [6 + s * boy, 0, 0],
    (s) => ({
      sirt: s < 0.6 ? 9 : 9 - 9.4 * Math.pow((s - 0.6) / 0.4, 1.25) + (s > 0.985 ? 0.2 : 0),
      agiz: s < 0.52 ? 9.2 : 9.2 - 9.3 * Math.pow((s - 0.52) / 0.48, 2.1) + (s > 0.97 ? 0.35 : 0),
      T: 3.9 * (1 - 0.45 * s * s),
    }),
    boy,
    56,
    (s) => 0.55 - 0.1 * s,
    (s) => (s > 0.5 ? 0.07 + 0.22 * Math.min(1, (s - 0.5) / 0.12) : 0.07),
  );
  return { kolA: kol(1), namlu: nm, kolB: kol(-1), mentese: MENTESE, sinir: 7 };
}

/* ---------- parçaları oyun geometrisine çevir ---------- */

const OLCEK = { karambit: 1.24e-3, kelebek: 1.22e-3 };
/* Modelin silah çerçevesindeki yeri: [a kayması mm, b kayması mm] */
const YER = { karambit: [0, 3], kelebek: [25, 0] };

function paketle(aglar) {
  // raf raf yerleştir: hepsi 1x1'e sığana kadar yoğunluğu ayarla
  const karo = aglar.flatMap((g, j) => g.karo.map(([w, h], i) => ({ j, i, w: Math.max(w, 1), h: Math.max(h, 1) }))).sort((x, y) => y.h - x.h);
  const dene = (d) => {
    const pay = 5 / 1024;
    let [x, y, r] = [pay, pay, 0];
    for (const t of karo) {
      const [w, h] = [t.w * d, t.h * d];
      if (w > 1 - 2 * pay) return false;
      if (x + w > 1 - pay) (x = pay), (y += r + pay), (r = 0);
      (t.x = x), (t.y = y), (x += w + pay), (r = Math.max(r, h));
    }
    return y + r <= 1 - pay;
  };
  let [az, cok] = [1e-4, 0.05];
  for (let n = 0; n < 30; n++) {
    const o = (az + cok) / 2;
    dene(o) ? (az = o) : (cok = o);
  }
  dene(az);
  const yer = aglar.map(() => []);
  for (const t of karo) yer[t.j][t.i] = [t.x, t.y, az];
  return yer;
}

function geometri(g, yer, tur) {
  const m = OLCEK[tur];
  const [ka, kb] = YER[tur];
  const geo = new k.BufferGeometry();
  const p = new Float32Array(g.p.length);
  for (let i = 0; i < p.length; i += 3) {
    p[i] = g.p[i] * m;
    p[i + 1] = (g.p[i + 1] + kb) * m;
    p[i + 2] = (g.p[i + 2] - ka) * m;
  }
  const uv = new Float32Array(g.uv.length * 2);
  g.uv.forEach(([t, u, v], i) => {
    const [x, y, d] = yer[t];
    uv[i * 2] = x + u * d;
    uv[i * 2 + 1] = y + v * d;
  });
  geo.setAttribute('position', new k.BufferAttribute(p, 3));
  geo.setAttribute('normal', new k.BufferAttribute(new Float32Array(g.n), 3));
  geo.setAttribute('uv', new k.BufferAttribute(uv, 2));
  geo.setAttribute('parca', new k.BufferAttribute(new Float32Array(g.prt), 1));
  geo.setAttribute('golge', new k.BufferAttribute(new Float32Array(g.ao), 1));
  geo.setIndex(g.i);
  return geo;
}
function birlestir(l) {
  const geo = new k.BufferGeometry();
  for (const [ad, n] of [['position', 3], ['normal', 3], ['uv', 2], ['parca', 1], ['golge', 1]]) {
    const v = l.flatMap((g) => [...g.attributes[ad].array]);
    geo.setAttribute(ad, new k.BufferAttribute(new Float32Array(v), n));
  }
  let kay = 0;
  const ix = [];
  for (const g of l) {
    for (const x of g.index.array) ix.push(x + kay);
    kay += g.attributes.position.count;
  }
  geo.setIndex(ix);
  geo.computeBoundingSphere();
  return geo;
}

/* { parca: { ana | kolA, namlu, kolB }, tam: birleşik (açık) geometri, sinir: desenin kabzadan namluya geçtiği yer (m) } */
export function model(tur) {
  k = window.KH.THREE;
  if (YENI[tur]) return YENI[tur];
  const m = OLCEK[tur];
  const [ka, kb] = YER[tur];
  let parca;
  let ek;
  if (tur === 'karambit') {
    const x = karambit();
    parca = { ana: x.govde };
    ek = { sinir: (x.sinir + ka) * m, halka: [0, (x.halka[1] + kb) * m, -(x.halka[0] + ka) * m] };
  } else {
    const x = kelebek();
    parca = { kolA: x.kolA, namlu: x.namlu, kolB: x.kolB };
    ek = { sinir: (x.sinir + ka) * m, menteseA: [0, (x.mentese + kb) * m, -ka * m], menteseB: [0, (-x.mentese + kb) * m, -ka * m] };
  }
  const adlar = Object.keys(parca);
  const yer = paketle(adlar.map((a) => parca[a]));
  const geo = Object.fromEntries(adlar.map((a, i) => [a, geometri(parca[a], yer[i], tur)]));
  for (const a of adlar) geo[a].computeBoundingSphere();
  return (YENI[tur] = { parca: geo, tam: birlestir(Object.values(geo)), ...ek });
}

/* ---------- dokular ---------- */

const ORTAK = `precision highp float; varying vec3 vP,vN; varying vec2 vU; varying float vT,vG; uniform int uTur,uCik;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+9.1; a*=.5; } return s; }
`;
/* Kabza yüzeyinin kabartması (metre cinsinden konumdan): ince çapraz tırtık */
const KABARTMA = `float yuk(vec2 q){ vec2 r=mat2(.7071,-.7071,.7071,.7071)*q*620.; vec2 g=abs(fract(r)-.5); return smoothstep(.10,.34,min(g.x,g.y))*.55+.45*vn(q*1900.); }`;

/* Ağ dokusunu pişir: firin (oyunun skin fırını) çizim hedefini ve kenar doldurmayı üstlenir */
export function dokular(tur, firin, px) {
  const { tam } = model(tur);
  const mat = new k.ShaderMaterial({
    side: k.DoubleSide,
    depthTest: false,
    depthWrite: false,
    blending: k.NoBlending,
    uniforms: { uTur: { value: tur === 'karambit' ? 0 : 1 }, uCik: { value: 0 }, uK: { value: new k.Vector2() } },
    vertexShader: 'attribute float parca,golge; varying vec3 vP,vN; varying vec2 vU; varying float vT,vG; void main(){ vP=position; vN=normal; vU=uv; vT=parca; vG=golge; gl_Position=vec4(uv*2.-1.,0.,1.); }',
    fragmentShader: `${ORTAK}${KABARTMA}
void main(){ int t=int(vT+.5); vec3 n=normalize(vN); vec2 q=abs(n.x)>.6?vec2(-vP.z,vP.y):abs(n.y)>abs(n.z)?vec2(-vP.z,vP.x):vec2(vP.x,vP.y);
 float leke=fb(q*90.),ince=fb(vec2(q.x*2600.,q.y*240.)); vec3 c; float ro,me=1.,ao=vG; vec3 nm=vec3(0.,0.,1.); float dsn=1.,kes=0.;
 if(t==0){ c=vec3(.52,.53,.55)*(.92+.14*leke); ro=.26+.10*ince; }
 else if(t==1){ c=vec3(.72,.73,.75)*(.95+.08*leke); ro=.13+.07*ince; kes=1.; }
 else if(t==2){ c=vec3(.40,.41,.43)*(.9+.2*leke); ro=.34+.10*ince; dsn=.25; }
 else if(t==3){ float y=yuk(q); c=vec3(.038,.040,.045)*(.8+.5*leke)*(.75+.35*y); ro=.62-.10*y; me=0.; ao*=.80+.20*y; }
 else if(t==4){ vec2 u=q; c=vec3(.60,.58,.54)*(.85+.25*leke); ro=.28; dsn=0.; kes=1.; }
 else { c=vec3(.50,.51,.53)*(.9+.18*leke); ro=.24+.08*ince; dsn=.55; }
 if(uCik==0) gl_FragColor=vec4(c,1.);
 else if(uCik==1) gl_FragColor=vec4(ao,ro,me,1.);
 else if(uCik==2){ if(t==3&&abs(n.x)>.6){ float e=.00022; float h=yuk(q),hx=yuk(q+vec2(e,0.)),hy=yuk(q+vec2(0.,e)); nm=normalize(vec3((h-hx)*.42,(h-hy)*.42,1.)); } gl_FragColor=vec4(nm*.5+.5,1.); }
 else gl_FragColor=vec4(dsn,kes,0.,1.); }`,
  });
  return firin.pisirAg(tam, mat, px);
}

window.KH_BICAK = { model, dokular, turler: Object.keys(OLCEK) };
