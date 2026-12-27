import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { inflateSync } from 'three/examples/jsm/libs/fflate.module.js';
export { T };
// paketli veriyi açar: tek dosyalık sürümde base64 yazı, sitede hazır bayt dizisi gelir
export const unz = (b, n) => inflateSync(typeof b === 'string' ? Uint8Array.from(atob(b), c => c.charCodeAt(0)) : b, { out: new Uint8Array(n) });
export const PI = Math.PI, TAU = PI * 2;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const wrapA = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
export const dampA = (a, b, k, dt) => a + wrapA(b - a) * (1 - Math.exp(-k * dt));
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const C = h => new T.Color(h);
export const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
export const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const fmt = n => Math.round(n).toLocaleString('tr-TR');
export const kfmt = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace('.', ',') + ' Mn' : n >= 1e4 ? Math.round(n / 1e3) + ' B' : fmt(n);

/* ---------- geometri ---------- */
// her tepe noktasına renk + (pürüz, metal, ışıma/etiket) yazar; tüm sahne az sayıda malzemeyle çizilir
export function tint(g, hex, rough = .75, metal = 0, em = 0) {
  if (g.index) g = g.toNonIndexed();
  const n = g.attributes.position.count, c = hex.isColor ? hex : C(hex), col = new Float32Array(n * 3), m = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; m[i * 3] = rough; m[i * 3 + 1] = metal; m[i * 3 + 2] = em; }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('aM', new T.BufferAttribute(m, 3));
  if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2));
  for (const k in g.attributes) if (!['position', 'normal', 'uv', 'color', 'aM', 'aBone'].includes(k)) g.deleteAttribute(k);
  return g;
}
export const merge = a => mergeGeometries(a.filter(Boolean).map(g => g.index ? g.toNonIndexed() : g), false);
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = V(), _s = V();
export const mat4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
export const at = (g, x, y, z, rx, ry, rz, sx, sy, sz) => g.applyMatrix4(mat4(x, y, z, rx, ry, rz, sx, sy, sz));
export const box = (w, h, d) => new T.BoxGeometry(w, h, d);
export const cyl = (r1, r2, h, s = 12, open = false) => new T.CylinderGeometry(r1, r2, h, s, 1, open);
export const sph = (r, w = 14, h = 10) => new T.SphereGeometry(r, w, h);
export const tor = (r, t, a = 8, b = 24, arc = TAU) => new T.TorusGeometry(r, t, a, b, arc);
// yuvarlatılmış kutu
export function rbox(w, h, d, r = .08, s = 2) {
  const g = new T.BoxGeometry(w, h, d, s * 2 + 1, s * 2 + 1, s * 2 + 1), p = g.attributes.position, n = g.attributes.normal, v = V(), c = V();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r, st = s * 2 + 1;
  const snap = (t, H, hh) => { const k = Math.round((t / (2 * H) + .5) * st); return k <= s ? -hh - r * Math.cos(k / s * PI / 2) * 1 : hh + r * Math.cos((st - k) / s * PI / 2); };
  for (let i = 0; i < p.count; i++) {
    v.set(snap(p.getX(i), w / 2, hx), snap(p.getY(i), h / 2, hy), snap(p.getZ(i), d / 2, hz));
    c.set(clamp(v.x, -hx, hx), clamp(v.y, -hy, hy), clamp(v.z, -hz, hz)); v.sub(c);
    if (v.lengthSq() > 1e-9) { v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } else v.set(n.getX(i), n.getY(i), n.getZ(i));
    p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
  }
  return g;
}
// halkalardan pürüzsüz gövde: [y, rx, rz, ox, oz, üs]
export function loft(rings, seg = 18, { sub = 3, cap = true, axis = 'y' } = {}) {
  const R = [];
  const cr = (a, b, c, d, t) => .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  const full = rings.map(r => [r[0], r[1], r[2], r[3] || 0, r[4] || 0, r[5] || 2]);
  for (let i = 0; i < full.length - 1; i++) {
    const a = full[Math.max(0, i - 1)], b = full[i], c = full[i + 1], d = full[Math.min(full.length - 1, i + 2)];
    for (let k = 0; k < sub; k++) { const t = k / sub; R.push(b.map((_, j) => j === 0 ? lerp(b[0], c[0], t) : (j === 1 || j === 2 || j === 5) ? Math.max(.0005, cr(a[j], b[j], c[j], d[j], t)) : cr(a[j], b[j], c[j], d[j], t))); }
  }
  R.push(full[full.length - 1]);
  const pos = [], uv = [], idx = [], N = R.length;
  for (let i = 0; i < N; i++) for (let j = 0; j <= seg; j++) {
    const th = j / seg * TAU, r = R[i], c = Math.cos(th), s = Math.sin(th), e = 2 / r[5];
    const x = Math.sign(c) * Math.pow(Math.abs(c), e) * r[1] + r[3], z = Math.sign(s) * Math.pow(Math.abs(s), e) * r[2] + r[4];
    if (axis === 'y') pos.push(x, r[0], z); else pos.push(x, z, r[0]);
    uv.push(j / seg, i / (N - 1));
  }
  const W = seg + 1, flip = axis !== 'y';
  const tri = (a, b, c) => flip ? idx.push(a, b, c) : idx.push(a, c, b);
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < seg; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; tri(a, b, c); tri(b, d, c); }
  if (cap) for (const e of [0, N - 1]) {
    const r = R[e], k = pos.length / 3;
    if (axis === 'y') pos.push(r[3], r[0], r[4]); else pos.push(r[3], r[4], r[0]);
    uv.push(.5, e ? 1 : 0);
    for (let j = 0; j < seg; j++) { const a = e * W + j; e ? tri(k, a, a + 1) : tri(k, a + 1, a); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let i = 0; i < N; i++) { const a = i * W, b = a + seg, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
}
// köşeleri yumuşak görünsün diye normalleri birleştirir
export function smoothN(g, tol = 1e-3) { g = g.clone(); for (const k in g.attributes) if (k !== 'position') g.deleteAttribute(k); g = mergeVertices(g, tol); g.computeVertexNormals(); return g; }
export function displace(g, fn) { const p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v, i); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
export function extrude(pts, depth, bevel = 0, curve = 6) {
  const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1])));
  const g = new T.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: curve, steps: 1 });
  g.translate(0, 0, -(depth - bevel * 2) / 2); return g;
}

/* ---------- gürültü ---------- */
export function makeNoise() {
  const S = 256, r = rng(7), perm = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1));[perm[i], perm[j]] = [perm[j], perm[i]]; }
  const gx = [], gy = []; for (let i = 0; i < 256; i++) { const a = r() * TAU; gx.push(Math.cos(a)); gy.push(Math.sin(a)); }
  const f = t => t * t * t * (t * (t * 6 - 15) + 10);
  const pn = (x, y, per) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, h = (a, b) => perm[(perm[((a % per) + per) % per] + ((b % per) + per) % per) & 255], d = (a, b) => { const k = h(xi + a, yi + b); return gx[k] * (xf - a) + gy[k] * (yf - b); }, u = f(xf), v = f(yf); return lerp(lerp(d(0, 0), d(1, 0), u), lerp(d(0, 1), d(1, 1), u), v); };
  const fb = (x, y, b, o) => { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += pn(x / S * b, y / S * b, b) * a; n += a; a *= .5; b *= 2; } return clamp(s / n * .95 + .5); };
  const d = new Uint8Array(S * S * 4), H = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x, a = fb(x, y, 4, 5), b = fb(x, y, 8, 4), c = fb(x, y, 24, 2); H[i] = b; d[i * 4] = a * 255; d[i * 4 + 1] = b * 255; d[i * 4 + 2] = c * 255; d[i * 4 + 3] = r() * 255; }
  const nd = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const g = (a, b) => H[((b + S) % S) * S + (a + S) % S], dx = (g(x - 1, y) - g(x + 1, y)) * 9, dy = (g(x, y - 1) - g(x, y + 1)) * 9, l = Math.hypot(dx, dy, 1), i = (y * S + x) * 4; nd[i] = (dx / l * .5 + .5) * 255; nd[i + 1] = (dy / l * .5 + .5) * 255; nd[i + 2] = (1 / l * .5 + .5) * 255; nd[i + 3] = 255; }
  const mk = a => { const t = new T.DataTexture(a, S, S, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const val = (x, y) => H[((Math.floor(y) % S + S) % S) * S + (Math.floor(x) % S + S) % S];
  return { tex: mk(d), nrm: mk(nd), val };
}
export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h, c);
  const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
