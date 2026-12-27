import { T, V, clamp, lerp, PI, unz } from './util.js';
import { M as MH, NV, LEN, B as BIN } from './assets/mocap.js';
/* Gerçek hareket kayıtları (CMU Graphics Lab Motion Capture Database): eklem dönüşleri 30 kare/sn, dikişsiz döngüler */
let D; const data = () => { if (D) return D; const b = unz(BIN, LEN); D = {}; for (const k in MH) { const m = MH[k], n = m.n, o = m.o * 2, a = new Float32Array(n * NV), N = n * NV; for (let v = 0; v < NV; v++) { let p = 0; for (let i = 0; i < n; i++) { const q = v * n + i, z = b[o + q] | b[o + N + q] << 8; p = (p + ((z >> 1) ^ -(z & 1))) << 16 >> 16; a[i * NV + v] = p / 32767; } } D[k] = { ...m, a, T: n / m.f }; } return D; };
export const clip = k => data()[k]; export const CLIPS = Object.keys(MH); export const NVAL = NV;
export const pose = () => new Float32Array(NV);
// t: saniye (ya da c.phase ile 0..1), out: poz vektörü
export function sample(k, t, out, ph) { const c = data()[k], n = c.n, x = ph !== undefined ? (((ph % 1) + 1) % 1) * n : (((t * c.f) % n) + n) % n, i = Math.floor(x) % n, f = x - Math.floor(x), a = c.a, p = i * NV, q = ((i + 1) % n) * NV; for (let v = 0; v < NV; v++) { let A = a[p + v], B = a[q + v]; if (v === 39 || v === 41) { if (B - A > 1) B -= 2; else if (A - B > 1) B += 2; } out[v] = A + (B - A) * f; } return out; }
export function mix(a, b, w, out) { for (let v = 0; v < NV; v++) out[v] = a[v] + (b[v] - a[v]) * w; return out; }
const IDX = { aL: [15, 16, 17, 33, 34, 35, 39, 40], aR: [18, 19, 20, 36, 37, 38, 41, 42], torso: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] };
export function over(a, b, w, parts) { for (const p of parts) for (const v of IDX[p]) a[v] += (b[v] - a[v]) * w; return a; }
const q = new T.Quaternion(), q2 = new T.Quaternion(), v1 = V(), v2 = V(), DN = V(0, -1, 0), Y = V(0, 1, 0), X = V(1, 0, 0), e = new T.Euler(0, 0, 0, 'YXZ');
const Q = (P, i, o = q) => { const x = P[i], y = P[i + 1], z = P[i + 2]; return o.set(x, y, z, Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z))).normalize(); };
/* pozu iskelete uygular. w: ağırlık, m: {legs,torso,arms} maskesi; ground: ayak yere bassın */
export function layer(rig, P, w = 1, m = {}, ground = 1, k = 1) {
  if (w <= 0) return; const L = (m.legs ?? 1) * w, S = (m.torso ?? 1) * w, HD = (m.head ?? m.torso ?? 1) * w, h = rig.hips, sc = (rig.R.hips.y / .93) * k;
  if (L > 0) { h.position.x = lerp(h.position.x, P[45] * sc, L); h.position.z = lerp(h.position.z, rig.R.hips.z + P[47] * sc * .6, L); h.quaternion.slerp(Q(P, 0), L); }
  if (S > 0) { rig.spine.quaternion.slerp(Q(P, 3), S); rig.chest.quaternion.slerp(Q(P, 6), S); } if (HD > 0) { rig.neck.quaternion.slerp(Q(P, 9), HD); Q(P, 12); if (rig.look) q.premultiply(q2.setFromAxisAngle(Y, rig.look)); rig.head.quaternion.slerp(q, HD); }
  for (let i = 0; i < 2; i++) { const a = rig.arm[i], Lf = a.s > 0, o = Lf ? 0 : 3, wa = (Lf ? m.aL ?? m.arms ?? 1 : m.aR ?? m.arms ?? 1) * w; if (wa <= 0) continue; v1.set(P[33 + o], P[34 + o], P[35 + o]).normalize(); if (rig.armOut) { v1.x += a.s * rig.armOut; v1.normalize(); } const el = Math.acos(clamp(-v1.y, -1, 1)), ev = clamp((el - .45) * .32, -.04, .55); e.set(0, -a.s * clamp(v1.z * .12, -.12, .25), a.s * ev * clamp(Math.abs(v1.x) * 1.4 + .15), 'YXZ'); q2.setFromEuler(e); a.cl.quaternion.slerp(q2, wa); q.setFromUnitVectors(DN, v1); q.premultiply(q2.invert()); a.sh.quaternion.slerp(q, wa); const tw = P[Lf ? 39 : 41] * PI, fx = P[Lf ? 40 : 42] * PI; e.set(-fx, tw, 0, 'YXZ'); q.setFromEuler(e); a.el.quaternion.slerp(q, wa); Q(P, Lf ? 15 : 18); const ty = clamp(2 * Math.atan2(q.y, q.w), -1.3, 1.3); a.wr.quaternion.slerp(q, wa * (m.hand ?? .85)); a.uA.quaternion.copy(q.setFromAxisAngle(Y, tw * .25)).multiply(a.qu); if (a.uB) { a.uB.quaternion.copy(q.setFromAxisAngle(Y, tw * .72)).multiply(a.qu); a.fB.quaternion.copy(q.setFromAxisAngle(Y, ty * .55)).multiply(a.qf); } }
  if (L > 0) for (let i = 0; i < 2; i++) { const l = rig.leg[i], Lf = l.s > 0; l.h.quaternion.slerp(Q(P, Lf ? 21 : 24), L); q.setFromAxisAngle(X, P[Lf ? 43 : 44] * PI); l.k.quaternion.slerp(q, L); l.f.quaternion.slerp(Q(P, Lf ? 27 : 30), L); }
  rig.root.updateMatrixWorld(true);
  if (ground > 0) { const y0 = rig.root.matrixWorld.elements[13]; let mn = 9; for (const l of rig.leg) { const E = l.f.matrixWorld.elements, s = Math.hypot(E[8], E[9], E[10]) || 1, pt = Math.asin(clamp(-E[9] / s, -1, 1)), need = rig.gr * Math.cos(pt) + (pt > 0 ? rig.toe * Math.sin(pt) : rig.heel * Math.sin(-pt)); mn = Math.min(mn, E[13] - y0 - need); } h.position.y += (P[48] * sc * w * (m.lift ?? 1) - mn) * ground; rig.root.updateMatrixWorld(true); }
}

/* klipler arası yumuşak geçiş (son poz dondurulup yenisine karışır) */
export class Blend {
  constructor() { this.o = pose(); this.p = pose(); this.f = 1; this.w = 0; this.key = null; this.t0 = 0; }
  step(dt, key, fn, w, snap, fd = .32) { if (key !== this.key) { if (this.w > .03 && !snap) { this.p.set(this.o); this.f = 0; } else this.f = 1; this.key = key; this.t0 = 0; } this.t0 += dt; this.f = Math.min(1, this.f + dt / fd); fn(this.o, this.t0); if (this.f < 1) { const k = this.f * this.f * (3 - 2 * this.f); mix(this.p, this.o, k, this.o); } this.w = snap ? w : this.w + (w - this.w) * (1 - Math.exp(-8 * dt)); return this.o; }
}
// tek döngülük yürüyüş: iki adımlı kayıtlar kendi içinde karıştırılır; bekleme: L saniyelik dikişsiz pencere
const _a = pose(), _b = pose();
export function cyc(k, u, out) { const c = clip(k); u = ((u % 1) + 1) % 1; if (c.c < 2) return sample(k, 0, out, u); sample(k, 0, _a, u / 2); sample(k, 0, _b, u / 2 + .5); return mix(_a, _b, u, out); }
export function win(k, u, L, t0, out) { const T = clip(k).T; if (T < L * .97) return sample(k, 0, out, u * Math.max(1, Math.round(L / T)) + t0 / T); const x = .7, t = ((u % 1) + 1) % 1 * L; sample(k, t0 + t, out); if (t > L - x) { sample(k, t0 + t - L, _b); const f = (t - L + x) / x; mix(out, _b, f * f * (3 - 2 * f), out); } return out; }
export const stride = k => { const c = clip(k); return c.v * c.T / (c.c || 1); };
