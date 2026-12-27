/*
 * Kamera yolları. Her çekim: [başlangıç, bitiş, f(t, s)] ve f -> { p: kamera, h: baktığı yer, f: görüş açısı, r: yana yatma }
 * t etkinlik sinematiğinin saniyesi, s çekimin içindeki 0..1.
 */
import { GIRIS, HEDIYE, SON } from './saat.js';
import { akis, ara, cos, kis, sin, yol, yum } from './yardim.js';
import { tasi, YER0, yeri } from './yerler.js';

/* Buradaki bütün noktalar Kumburnu'ya göredir; tasi() onları oynanan haritaya götürür */
const [X, Z] = YER0;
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
  [0, 3.5, (t, s) => ({ p: L([-3.4, 1.25, 12.7], [-2.6, 1.35, 11.2], s), h: L([X, 9, -4], [X, 62, -9], akis(0.12, 0.8, s)), f: ara(60, 66, s), r: 0 })],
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
  [12.2, AGAC_SURE, (t, s) => ({ p: L([0.4, 8.6, 25.5], [-0.8, 12.6, 33.5], yum(0, 1, s)), h: L([X, 10.4, Z], [X, 11.4, Z], s), f: ara(58, 54, s), r: 0 })],
];

const bul = (cek, t) => {
  const c = cek.find(([, b]) => t < b) || cek.at(-1);
  return { ...c[2](t, kis((t - c[0]) / (c[1] - c[0]))), no: cek.indexOf(c) };
};
export function agacKamera(t) {
  const k = bul(AGAC, t);
  const a = yeri().a[k.no];
  k.p = tasi(k.p, a);
  k.h = tasi(k.h, a);
  const x = t - CARPMA;
  // yaklaşırken titreme, çarpınca sarsıntı
  const g = (x < 0 ? 0.05 * yum(-1.6, 0, x) : 0.42 * Math.exp(-2.5 * x)) + (t < 5.75 && t > 3.5 ? 0.05 : 0);
  k.p = k.p.map((v, i) => v + g * sin(t * (37 + i * 9.7) + i * 2) * cos(t * (23 + i * 4)));
  k.r += g * 0.09 * sin(t * 41);
  return k;
}
export const kararma = (t, sure, giris = 0.35, cikis = 0.55) => Math.max(1 - kis(t / giris), kis((t - (sure - cikis)) / (cikis - 0.08)));

/* ---- NOEL: Noel Baba'nın yolu ---- */

const DON = 0.52;
/* Hediye yağarken kasabanın üstünde döner */
const tur = (t) => {
  const a = -0.9 - DON * (t - GIRIS);
  return [X + (23 + 3 * sin(a * 2.3)) * cos(a), 18.8 + 1.7 * sin(a * 1.9), Z + (21 + 3 * cos(a * 1.7)) * sin(a)];
};
export const SONB = GIRIS + HEDIYE; // son sinematiğin başı
const n4 = (t) => [t, ...tur(t)];
// 2,5. saniyede sahildeki kameradan bakınca tam ayın önünden geçer
const gelis = yol([
  [-4, -372, 118, 372], [0, -240, 94, 232], [2.5, -133, 66.5, 115], [4.4, -92, 44.5, 62], [6.4, -60, 31.5, 25], [8.6, -32.5, 25.8, 7], [10.3, -12, 22.6, 5], [11.8, 6, 21, 8.5],
  [13.3, 19, 19.8, 3], [14.7, 22.5, 19.1, -7.5], n4(16), n4(17.4), n4(18.8),
]);
const veda = yol([
  n4(SONB - 3), n4(SONB - 1.5), n4(SONB), [SONB + 1.7, -13.2, 14.9, 13.8], [SONB + 3, -7.6, 12.9, 12.8], [SONB + 4.4, -4.9, 12.35, 11.4], [SONB + 7, -4.4, 12.2, 11.05],
  [SONB + 11.6, -3.7, 12.6, 10.5], [SONB + 12.8, 3.4, 15.2, 9.4], [SONB + 13.8, 9.6, 20, -2], [SONB + 14.8, 8.4, 28, -23], [SONB + 15.6, 3, 38, -48], [SONB + 17.4, -16, 64, -112],
]);
const yol0 = (t) => (t < GIRIS ? gelis(t) : t < SONB ? tur(t) : veda(t));
export const kizakYolu = (t) => tasi(yol0(t), yeri().n);

/* Gelişte yere inişi gösterilen ilk hediye ve sondaki altın kutu */
export const ilkHediye = () => {
  const [x, , z] = tasi([-4.8, 0, 6.9], yeri().n);
  return { t: 10.45, x, z, u: 3.9 };
};
const ALTIN0 = [-5.2, 7.4];
/* { 0: x, 1: z, y: zemin } */
export const altinYeri = () => {
  const [x, y, z] = tasi([ALTIN0[0], 0, ALTIN0[1]], yeri().n);
  return Object.assign([x, z], { y });
};

/* yer(x, y, z): kızağın kendi ekseninde bir nokta (hazır çevrilmiş); T(nokta): Kumburnu'ya göre bir nokta, çekimin yönüyle çevrilir */
const AY = [-0.68, 0.39, 0.62];
const GELIS = [
  [0, 4, (t, s, yer, hed, T) => { const k = kizakYolu(t); const c = [-30.2, 7.4, 21]; return { p: T(c), h: L(T(c.map((v, i) => v + AY[i] * 120)), [k[0], k[1] + 0.5, k[2]], akis(0.55, 1, s)), f: ara(38, 24, akis(0, 0.75, s)), r: 0 }; }],
  [4, 6.4, (t, s, yer) => ({ p: yer(ara(-6.4, -4.6, s), ara(2.3, 1.6, s), ara(9.8, 5.2, s)), h: yer(0, 1.35, ara(3.9, 1.5, s)), f: 52, r: -0.03 })],
  [6.4, 9, (t, s, yer) => ({ p: yer(ara(-2.75, -2.25, s), 1.78, ara(2.45, 1.95, s)), h: yer(-0.2, 1.72, -0.12), f: ara(47, 41, s), r: -0.02 })],
  [9, 12.2, (t, s, yer, hed, T) => { const k = kizakYolu(t); return { p: T(L([1.2, 1.3, 25], [0.4, 1.4, 23.4], s)), h: L([k[0], k[1], k[2]], T([X, 15, Z]), 0.42), f: 66, r: 0 }; }],
  [12.2, GIRIS, (t, s, yer, hed, T) => ({ p: T(L([-9.6, 2.1, 11.9], [-7.9, 0.8, 9.9], akis(0, 0.9, s))), h: [hed[0], hed[1] + 0.35 + 0.9 * (1 - akis(0.2, 0.7, s)), hed[2]], f: ara(60, 50, s), r: 0 })],
];
const VEDA = [
  [0, 1.7, (t, s, yer) => ({ p: yer(ara(-6.4, -5.2, s), 3.1, ara(-3.5, 2.5, s)), h: yer(0, 1.3, 2), f: 60, r: 0 })],
  [1.7, 4.6, (t, s, yer) => ({ p: yer(ara(-2.5, -2.1, s), ara(1.5, 1.35, s), ara(2.2, 1.9, s)), h: yer(-0.05, ara(1.7, 2.0, s), -0.1), f: ara(48, 44, s), r: 0 })],
  [4.6, 6.7, (t, s, yer, hed, T) => ({ p: T(L([-9.0, 1.0, 11.1], [-8.6, 1.02, 10.8], s)), h: [hed[0], Math.min(hed[1], 4.6) + 0.32, hed[2]], f: ara(76, 50, yum(0.35, 1, s)), r: 0 })],
  [6.7, 12.6, (t, s, yer, hed, T) => {
    const k = akis(0.05, 1, s);
    const a = ara(2.32, 1.72, k);
    const R = ara(3.7, 3.15, yum(0, 0.4, s));
    return { p: T([ALTIN0[0] + cos(a) * R, ara(0.95, 1.55, yum(0.1, 0.6, s)), ALTIN0[1] + sin(a) * R]), h: T([ALTIN0[0], ara(0.42, 1.47, yum(0.16, 0.5, s)), ALTIN0[1]]), f: 50, r: 0 }; // bıçak yazının üstünde kalsın
  }],
  [12.6, SON, (t, s, yer, hed, T) => { const k = kizakYolu(t + SONB); return { p: T(L([0.9, 1.35, 24.2], [0.4, 1.5, 25.4], s)), h: L(k, T([X, 13.5, Z]), 0.42), f: ara(68, 62, s), r: 0 }; }],
];
export const gelisKamera = (t, yer, hed) => cekim(GELIS, yeri().g, t, yer, hed);
export const vedaKamera = (t, yer, hed) => cekim(VEDA, yeri().v, t, yer, hed);
function cekim(l, yon, t, yer, hed) {
  const c = l.find(([, b]) => t < b) || l.at(-1);
  const no = l.indexOf(c);
  return { ...c[2](t, kis((t - c[0]) / (c[1] - c[0])), yer, hed, (n) => tasi(n, yon[no])), no };
}
