import { T, unz } from './util.js'; import { H, B, LEN } from './assets/bl.js';
/* Blender 5.3 ile modellenip AO pişirilmiş modeller: cankurtaran kulesi, büfe, yat, saat kulesi */
let D; const C = {}; export function blGeo(n, l = 0) {
  const k = n + l; if (C[k]) return C[k]; D = D || unz(B, LEN); const m = H[n][Math.min(l, H[n].length - 1)], V = m.v, N = m.i; let o = m.o; const P = new Float32Array(V * 3), Nn = new Float32Array(V * 3), Cc = new Float32Array(V * 3), K = new Float32Array(V);
  for (let a = 0; a < 3; a++) { let p = 0; for (let i = 0; i < V; i++) { const q = a * V + i; p = (p + (D[o + q] | D[o + V * 3 + q] << 8)) & 65535; P[i * 3 + a] = m.lo[a] + (m.hi[a] - m.lo[a]) * p / 65535; } } o += V * 6;
  for (const [A, dv, sg] of [[Nn, 127, 1], [Cc, 255, 0]]) { for (let a = 0; a < 3; a++) { let p = 0; for (let i = 0; i < V; i++) { p = (p + D[o + a * V + i]) & 255; A[i * 3 + a] = (sg && p > 127 ? p - 256 : p) / dv; } } o += V * 3; }
  for (let i = 0; i < V; i++) K[i] = D[o + i]; o += V; const I = new Uint32Array(N); let p = 0; for (let i = 0; i < N; i++) { const z = (D[o + i] | D[o + N + i] << 8 | D[o + N * 2 + i] << 16 | D[o + N * 3 + i] << 24) >>> 0; p += (z >>> 1) ^ -(z & 1); I[i] = p; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Nn, 3)); g.setAttribute('aK', new T.BufferAttribute(K, 1)); g.setAttribute('aC', new T.BufferAttribute(Cc, 3)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere(); return C[k] = g;
}
