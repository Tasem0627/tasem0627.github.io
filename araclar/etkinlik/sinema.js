/*
 * Kamera yolları. Her çekim: [başlangıç, bitiş, f(t, s)] ve f -> { p: kamera, h: baktığı yer, f: görüş açısı, r: yana yatma }
 * t etkinlik sinematiğinin saniyesi, s çekimin içindeki 0..1.
 */
import { akis, ara, cos, kis, sin, yum } from './yardim.js';
import { YER } from './agac.js';

const [X, Z] = YER;
const L = (a, b, s) => a.map((x, i) => ara(x, b[i], s));

/* ---- YILBAŞI: ağacın düşüşü ---- */
export const CARPMA = 6.6;
export const AGAC_SURE = 17;
export function agacHali(t) {
  const x = t - CARPMA;
  const s = kis((t - 1) / (CARPMA - 1));
  const h = x < 0 ? 215 * (1 - Math.pow(s, 1.35)) : 0;
  return {
    h,
    ez: x < 0 ? 1 : 1 - 0.17 * Math.exp(-4 * x) * cos(17 * x),
    egik: x < 0 ? 0.13 * sin(t * 2.3) * Math.min(1, h / 90) : 0.02 * Math.exp(-3 * x) * sin(15 * x),
    yan: x < 0 ? 0.42 + 0.2 * sin(t * 9) : yum(8.7, 11.9, t),
    dalga: x < 0 ? 1 : 1 - yum(13, 15, t),
    yil: x < 0 ? 1 : x < 0.25 ? 1 - x * 4 : yum(11.9, 12.15, t) * (1 + 1.6 * Math.exp(-3 * Math.max(0, t - 12.1))),
  };
}
const AGAC = [
  [0, 3.5, (t, s) => ({ p: L([-3.4, 1.25, 17.5], [-2.6, 1.35, 15.6], s), h: L([X, 9, -4], [X, 62, -9], akis(0.12, 0.8, s)), f: ara(60, 66, s), r: 0 })],
  [
    3.5,
    5.75,
    (t, s) => {
      const { h } = agacHali(t);
      const a = ara(2.5, 1.75, s);
      const R = ara(13.5, 11, s);
      return { p: [X + cos(a) * R, h + ara(9.5, 20.5, s), Z + sin(a) * R], h: [X, h + ara(9, 8, s), Z], f: 70, r: 0.1 * sin(t * 2) };
    },
  ],
  [
    5.75,
    8.6,
    (t, s) => {
      const { h } = agacHali(t);
      const y = ara(ara(17, 7.6, akis(0.05, 0.42, s)), 6.6, s) + Math.min(9, h * 0.25);
      return { p: L([-7.6, 0.85, 9.6], [-8.6, 1.5, 10.9], akis(0.3, 1, s)), h: [X, y, Z], f: 74, r: 0 };
    },
  ],
  [
    8.6,
    12.2,
    (t, s) => {
      const k = akis(0, 1, s);
      const a = ara(2.72, 1.72, k);
      const R = ara(10.2, 12.2, k);
      return { p: [X + cos(a) * R, ara(1.5, 15.5, k), Z + sin(a) * R], h: [X, ara(4.2, 14.6, k), Z], f: ara(66, 60, s), r: 0 };
    },
  ],
  [12.2, AGAC_SURE, (t, s) => ({ p: L([-13.5, 13.2, 20.5], [-17.5, 15.4, 27.5], yum(0, 1, s)), h: L([X, 11.4, Z], [X, 11.8, Z], s), f: ara(54, 51, s), r: 0 })],
];

const bul = (cek, t) => {
  const c = cek.find(([, b]) => t < b) || cek.at(-1);
  return { ...c[2](t, kis((t - c[0]) / (c[1] - c[0]))), no: cek.indexOf(c) };
};
export function agacKamera(t) {
  const k = bul(AGAC, t);
  const x = t - CARPMA;
  // yaklaşırken titreme, çarpınca sarsıntı
  const g = (x < 0 ? 0.05 * yum(-1.6, 0, x) : 0.42 * Math.exp(-2.5 * x)) + (t < 5.75 && t > 3.5 ? 0.05 : 0);
  k.p = k.p.map((v, i) => v + g * sin(t * (37 + i * 9.7) + i * 2) * cos(t * (23 + i * 4)));
  k.r += g * 0.09 * sin(t * 41);
  return k;
}
export const kararma = (t, sure, giris = 0.35, cikis = 0.55) => Math.max(1 - kis(t / giris), kis((t - (sure - cikis)) / (cikis - 0.08)));
