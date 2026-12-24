/* Etkinlik sesleri: hepsi burada üretilir. Ezgi "Jingle Bells" (James Pierpont, 1857), telifi yoktur. */
import { T2, kis, rastgele } from './yardim.js';

const NOTA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (n) => 440 * Math.pow(2, (NOTA[n[0]] + (n[1] === '#' ? 1 : 0) + 12 * (+n.at(-1) - 4) - 9) / 12);
// [nota, vuruş]
const EZGI = 'E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 G5 1 G5 1 F5 1 D5 1 C5 4'
  .split(' ')
  .reduce((l, x, i, a) => (i % 2 ? l : [...l, [x, +a[i + 1]]]), []);
const BAS = ['C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'G3', 'C3'];

export function sesYap(au) {
  if (!au?.buf || !au.c?.createGain) return { cal() {}, muzik() {}, ruzgar() {}, sus() {}, zil() {} };
  const r = rastgele(99);
  const B = au.B;
  const yap = (ad, sn, f, kanal = 1) => (B[ad] ||= au.buf(sn, f, kanal));
  /* Metal tını: verilen oranlardaki sinüsler, yüksekler çabuk söner */
  const tin = (o, n, sr, f0, oran, son, guc = 1) => {
    oran.forEach(([k, g, d], j) => {
      const w = (T2 * f0 * k) / sr;
      const faz = j * 1.7;
      for (let i = 0; i < n; i++) o[i] += Math.sin(w * i + faz) * g * guc * Math.exp((-i / sr) * d * son);
    });
  };
  const gurultu = (o, n, sr, f) => {
    let a = 0;
    let b = 0;
    for (let i = 0; i < n; i++) {
      const [ses, kes] = f(i / sr);
      const k = 1 - Math.exp((-T2 * kes) / sr);
      a += (r() * 2 - 1 - a) * k;
      b += (a - b) * k;
      o[i] += b * ses;
    }
  };
  const duz = (o, tepe = 0.9) => {
    let m = 1e-6;
    for (const x of o) m = Math.max(m, Math.abs(x));
    for (let i = 0; i < o.length; i++) o[i] *= tepe / m;
  };
  const CAN = [[1, 1, 2.2], [2.0, 0.5, 3], [2.76, 0.42, 4.2], [5.4, 0.22, 7], [8.93, 0.1, 12]];

  // karda adım: birbirine sürten taneler
  B.kar ||= [0, 1, 2, 3].map((k) =>
    au.buf(0.24, (o, n, sr) => {
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        const z = Math.sin(Math.PI * Math.min(1, t / 0.2)) ** 1.4;
        o[i] = (r() < 0.16 + 0.1 * z ? (r() * 2 - 1) * (0.4 + 0.6 * r()) : 0) * z;
      }
      let a = 0;
      let b = 0;
      for (let i = 0; i < n; i++) (a += (o[i] - a) * 0.42), (b += (o[i] - b) * 0.05), (o[i] = a - b);
      duz(o, 0.85 - k * 0.04);
    }),
  );
  yap('canN', 2.6, (o, n, sr) => (tin(o, n, sr, 523.25, CAN, 1), duz(o, 0.8))); // C5
  yap('zilN', 0.3, (o, n, sr) => {
    for (let k = 0; k < 9; k++) tin(o, n, sr, 2600 + k * 610 + r() * 300, [[1, 0.3, 17], [1.51, 0.2, 24]], 1);
    gurultu(o, n, sr, (t) => [0.5 * Math.exp(-t * 60), 9000]);
    duz(o, 0.7);
  });
  yap('islik', 4, (o, n, sr) => {
    let f = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr / 4;
      f += (T2 * (2300 * Math.pow(0.17, t) + 14 * Math.sin(t * 120))) / sr;
      o[i] = Math.sin(f) * (0.12 + 0.5 * t * t) * Math.min(1, t * 9) * 0.5;
    }
    gurultu(o, n, sr, (t) => [0.2 + 1.7 * (t / 4) ** 3, 500 + 1500 * (t / 4)]);
    duz(o, 0.75);
  });
  yap('gum', 3.4, (o, n, sr) => {
    let f = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      f += (T2 * (30 + 62 * Math.exp(-t * 7))) / sr;
      o[i] = Math.sin(f) * Math.exp(-t * 1.9) * 1.1;
    }
    gurultu(o, n, sr, (t) => [3.4 * Math.exp(-t * 5) + 0.7 * Math.exp(-t * 1.4), 240 + 2600 * Math.exp(-t * 9)]);
    for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i] * 1.5);
    duz(o, 0.98);
  });
  yap('cinla', 2.4, (o, n, sr) => {
    for (let k = 0; k < 26; k++) {
      const b = ((r() ** 1.5) * 1.5 * sr) | 0;
      const f0 = 1500 + r() * 3600;
      const m = Math.min(n - b, sr * 0.8) | 0;
      for (let i = 0; i < m; i++) o[b + i] += (Math.sin((T2 * f0 * i) / sr) + 0.5 * Math.sin((T2 * f0 * 2.7 * i) / sr)) * Math.exp((-i / sr) * 9) * (0.3 + 0.7 * r()) * 0.3;
    }
    duz(o, 0.7);
  });
  yap('havai', 1.7, (o, n, sr) => {
    gurultu(o, n, sr, (t) => [4 * Math.exp(-t * 16) + 0.5 * Math.exp(-t * 3), 900 + 3000 * Math.exp(-t * 20)]);
    for (let k = 0; k < 90; k++) {
      const b = ((0.16 + r() * 1.2) * sr) | 0;
      for (let i = 0; i < 90 && b + i < n; i++) o[b + i] += (r() * 2 - 1) * Math.exp(-i / 16) * 0.5 * (1 - b / n);
    }
    duz(o, 0.9);
  });
  yap('patla', 1.5, (o, n, sr) => {
    gurultu(o, n, sr, (t) => [3 * Math.exp(-t * 42), 2600]);
    [1046.5, 1318.5, 1568, 2093].forEach((f, k) => {
      const b = (0.05 + k * 0.065) * sr;
      for (let i = b | 0; i < n; i++) {
        const t = (i - b) / sr;
        o[i] += (Math.sin(T2 * f * t) + 0.35 * Math.sin(T2 * f * 2.76 * t) * Math.exp(-t * 9)) * Math.exp(-t * 5) * 0.32;
      }
    });
    duz(o, 0.85);
  });
  yap('buyu', 4, (o, n, sr) => {
    for (let k = 0; k < 44; k++) {
      const q = k / 44;
      const b = (q * 2.7 * sr) | 0;
      const f0 = 392 * Math.pow(2, [0, 4, 7, 11, 12, 16, 19, 23, 24][k % 9] / 12) * (1 + ((k / 9) | 0) * 0.25);
      for (let i = 0; i < sr * 1.1 && b + i < n; i++) o[b + i] += Math.sin((T2 * f0 * i) / sr) * Math.exp((-i / sr) * 4.5) * Math.min(1, i / 400) * (0.2 + 0.3 * q);
    }
    duz(o, 0.7);
  });
  /* Ho ho ho: gırtlak titreşimi ve iki ağız boşluğu */
  yap('hoho', 2.3, (o, n, sr) => {
    const x = new Float32Array(n);
    for (const [k, b] of [[0, 0.02], [1, 0.62], [2, 1.2]]) {
      let f = 0;
      const s = (0.46 * sr) | 0;
      const q = (b * sr) | 0;
      for (let i = 0; i < s && q + i < n; i++) {
        const t = i / s;
        f += (112 - 26 * t - k * 7 + 3 * Math.sin(t * 40)) / sr;
        const z = kis(t / 0.16) * kis((1 - t) / 0.45);
        x[q + i] += (2 * (f % 1) - 1) * z * 0.8 + (r() * 2 - 1) * (t < 0.2 ? 0.7 * (1 - t / 0.2) : 0.05 * z);
      }
    }
    for (const [f, bw, g] of [[430, 90, 1], [800, 120, 0.7], [2400, 260, 0.12]]) {
      const R = Math.exp((-Math.PI * bw) / sr);
      const c = 2 * R * Math.cos((T2 * f) / sr);
      let y1 = 0;
      let y2 = 0;
      for (let i = 0; i < n; i++) {
        const y = x[i] * (1 - R) * 2 + c * y1 - R * R * y2;
        y2 = y1;
        y1 = y;
        o[i] += y * g;
      }
    }
    duz(o, 0.95);
  });

  const c = au.c;
  let ruz = null;
  const calan = new Set();
  return {
    cal: (ad, o = {}) => au.play(ad, { v: 0.6, rj: 0, ...o }),
    /* Ezgi: tekrar kaç kez, hiz dakikadaki vuruş, v ses */
    muzik({ tekrar = 1, hiz = 208, v = 0.34, gecik = 0, zil = true } = {}) {
      const b = 60 / hiz;
      const bas = c.currentTime + 0.08 + gecik;
      const cik = c.createGain();
      cik.gain.value = v;
      cik.connect(au.m);
      const yan = c.createGain();
      yan.gain.value = 0.35;
      cik.connect(yan).connect(au.rev);
      const vur = (buf, t, oran, ses) => {
        const s = c.createBufferSource();
        const g = c.createGain();
        s.buffer = buf;
        s.playbackRate.value = oran;
        g.gain.value = ses;
        s.connect(g).connect(cik);
        s.start(t);
      };
      let t = 0;
      for (let k = 0; k < tekrar; k++) {
        for (const [n, u] of EZGI) {
          vur(B.canN, bas + t * b, hz(n) / 523.25, 0.9);
          vur(B.canN, bas + t * b, hz(n) / 523.25 / 2, 0.35);
          t += u;
        }
        BAS.forEach((n, i) => {
          for (const y of [0, 2]) vur(B.canN, bas + (k * 32 + i * 4 + y) * b, hz(n) / 523.25, y ? 0.35 : 0.6);
          if (zil) for (let y = 0; y < 8; y++) vur(B.zilN, bas + (k * 32 + i * 4 + y / 2) * b, 0.95 + 0.1 * (y % 2), y % 2 ? 0.12 : 0.24);
        });
      }
      calan.add(cik);
      setTimeout(() => (calan.delete(cik), cik.disconnect()), (gecik + t * b + 3) * 1000);
      return cik;
    },
    /* Kızağın çanı: kare kare çağrılır, tempoyu kendisi tutar */
    zil(t, v) {
      const k = Math.floor(t * 5.2);
      if (k === this.zk || v < 0.01) return;
      this.zk = k;
      au.play('zilN', { v: v * (k % 2 ? 0.5 : 1), r: k % 4 === 2 ? 1.06 : 1, rj: 0.02, wet: 0.2 });
    },
    ruzgar(v) {
      if (!ruz) {
        if (v < 0.01) return;
        const buf = au.buf(6, (o, n, sr) => {
          gurultu(o, n, sr, (t) => [0.7 + 0.3 * Math.sin((t / 6) * T2 * 2) + 0.2 * Math.sin((t / 6) * T2 * 5), 420 + 240 * Math.sin((t / 6) * T2)]);
          for (let i = 0; i < 4000; i++) (o[i] *= i / 4000), (o[n - 1 - i] *= i / 4000);
          duz(o, 0.8);
        });
        const s = c.createBufferSource();
        s.buffer = buf;
        s.loop = true;
        const g = c.createGain();
        g.gain.value = 0;
        s.connect(g).connect(au.m);
        s.start();
        ruz = { s, g };
      }
      ruz.g.gain.setTargetAtTime(v, c.currentTime, 0.6);
    },
    sus() {
      for (const g of calan) g.gain.setTargetAtTime(0, c.currentTime, 0.25);
      if (ruz) {
        const x = ruz;
        ruz = null;
        x.g.gain.setTargetAtTime(0, c.currentTime, 0.4);
        setTimeout(() => (x.s.stop(), x.g.disconnect()), 2500);
      }
    },
  };
}
