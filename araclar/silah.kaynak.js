/*
 * Silah animasyonları: ele alma, şarjör değiştirme, inceleme ve bıçak hareketleri.
 *
 * Oyun her karede oynat() çağırır ve dönen değerleri silaha, şarjöre ve ellere uygular (oyun.kaynak.js, Pd.update).
 * Konumlar metre, açılar radyan. Eksenler: x sağ, y yukarı, z geri; açı sırası [namlu yukarı, sola dönüş, sola yatış].
 *
 *   F, O        silahın yerine ve açısına eklenenler
 *   sol         sol elin tuttuğu yer: [[duruş, ağırlık], [duruş, ağırlık]]
 *   sarjor      şarjörün yuvasına göre yeri (null: yuvada), sarjorVar: görünsün mü, dusen: yere düşen boş şarjör
 *   kol, surgu  kurma kolunun ve sürgünün geri çekilmesi
 *   tetik       işaret parmağı tetikten çekilsin mi (0..1)
 *   don         silahın elin içinde dönmesi: [[eksen noktası], [açılar]]
 *   parmak      sağ el parmakları: [ağırlık, 5 parmak x 4 açı]
 *   kam         kameraya eklenen küçük hareket
 */

/* Anahtar kareler arasında duraksamadan akan eğri. Üçüncü değer 1 ise o anahtarda bir an durulur. */
export function egri(t, k) {
  const n = k.length;
  if (t <= k[0][0]) return k[0][1];
  if (t >= k[n - 1][0]) return k[n - 1][1];
  let i = 0;
  while (t >= k[i + 1][0]) i++;
  const [t0, a] = k[i];
  const [t1, b] = k[i + 1];
  const h = t1 - t0;
  const u = (t - t0) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  const egim = (j, d) => {
    if (j <= 0 || j >= n - 1 || k[j][2]) return 0;
    const al = (x) => (d < 0 ? x : x[d]);
    const once = (al(k[j][1]) - al(k[j - 1][1])) / (k[j][0] - k[j - 1][0]);
    const sonra = (al(k[j + 1][1]) - al(k[j][1])) / (k[j + 1][0] - k[j][0]);
    if (once * sonra <= 0) return 0; // tepe noktası: taşma yapma
    const w = (k[j + 1][0] - k[j][0]) / (k[j + 1][0] - k[j - 1][0]);
    const m = once * w + sonra * (1 - w);
    return Math.sign(m) * Math.min(Math.abs(m), 3 * Math.min(Math.abs(once), Math.abs(sonra)));
  };
  const bir = (x, y, d) => (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * h * egim(i, d) + (3 * u2 - 2 * u3) * y + (u3 - u2) * h * egim(i + 1, d);
  return Array.isArray(a) ? a.map((x, d) => bir(x, b[d], d)) : bir(a, b, -1);
}
const S = [0, 0, 0];
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/* Elin bir duruştan ötekine geçişi: [[zaman, duruş], ...]; iki anahtar aynı duruşsa el orada kalır */
function el(t, k) {
  let i = 0;
  while (i < k.length - 2 && t >= k[i + 1][0]) i++;
  const u = kis((t - k[i][0]) / (k[i + 1][0] - k[i][0]));
  const w = u * u * u * (u * (6 * u - 15) + 10);
  return [
    [k[i][1], 1 - w],
    [k[i + 1][1], w],
  ];
}

/* Kurma kolu ya da sürgü: a'da tutulur, b'ye kadar çekilir, c'de bırakılır ve şak diye kapanır */
const cek = (t, a, b, c, boy) => (t < a || t > c + 0.03 ? 0 : t < b ? boy * egri(t, [[a, 0], [b, 1]]) : t < c ? boy : boy * (1 - (t - c) / 0.03));

/* ---------- ele alma ---------- */

/* hazir: bu andan sonra ateş edilebilir, animasyonun kalanı kesilir */
const CEK = {
  /* KH-7: alttan gelir, kabza yanındaki kol çekilir */
  rifle: {
    sure: 0.98,
    hazir: 0.62,
    F: [[0, [0.05, -0.36, 0.1]], [0.17, [0.012, -0.07, 0.03]], [0.31, [-0.014, 0.02, 0.004]], [0.47, [-0.022, 0.024, -0.006], 1], [0.59, [-0.016, 0.014, 0.026]], [0.65, [-0.016, 0.022, -0.012]], [0.98, S]],
    O: [[0, [-0.95, 0.5, 0.8]], [0.17, [0.26, -0.06, 0.02]], [0.31, [0.17, 0.2, -0.36]], [0.47, [0.16, 0.24, -0.44], 1], [0.59, [0.24, 0.22, -0.4]], [0.65, [0.06, 0.2, -0.38]], [0.98, S]],
    sol: [[0, 'out'], [0.06, 'out'], [0.4, 'chg'], [0.6, 'chg'], [0.84, 'base'], [1, 'base']],
    kol: [0.45, 0.58, 0.61],
    ses: [['chgB', 0.5], ['chgF', 0.61]],
    kam: [[0, S], [0.3, [0.006, 0.004, -0.006]], [0.59, [0.012, 0.002, -0.01]], [0.65, [-0.006, 0, -0.004]], [0.98, S]],
  },
  /* Reis: ağır tüfek, sol el şarjöre vurup kolu çeker */
  reis: {
    sure: 1.14,
    hazir: 0.76,
    F: [[0, [-0.02, -0.38, 0.12]], [0.22, [-0.02, -0.05, 0.02]], [0.36, [-0.04, 0.05, -0.02]], [0.43, [-0.04, 0.068, -0.02]], [0.56, [-0.026, 0.026, -0.004]], [0.72, [-0.018, 0.012, 0.034]], [0.78, [-0.018, 0.022, -0.014]], [1.14, S]],
    O: [[0, [-0.8, -0.45, -0.7]], [0.22, [0.34, 0.1, -0.5]], [0.36, [0.36, 0.2, -0.5]], [0.43, [0.42, 0.21, -0.46]], [0.56, [0.18, 0.24, -0.42]], [0.72, [0.28, 0.22, -0.4]], [0.78, [0.06, 0.2, -0.36]], [1.14, S]],
    sol: [[0, 'out'], [0.12, 'out'], [0.36, 'mag'], [0.44, 'mag'], [0.6, 'chg'], [0.73, 'chg'], [0.98, 'base'], [1.2, 'base']],
    kol: [0.61, 0.71, 0.74],
    ses: [['magI', 0.41], ['chgB', 0.65], ['chgF', 0.74]],
    kam: [[0, S], [0.4, [0.01, 0.004, -0.012]], [0.72, [0.016, 0, -0.01]], [0.79, [-0.008, 0, -0.004]], [1.14, S]],
  },
  /* Meltem: yan yatık fırlar, bilekten doğrulur */
  meltem: {
    sure: 0.8,
    hazir: 0.5,
    F: [[0, [0.16, -0.26, 0.12]], [0.15, [0.05, -0.02, 0.01]], [0.29, [-0.012, 0.03, -0.03]], [0.41, [-0.004, 0.006, 0.016]], [0.52, [0, 0.006, -0.004]], [0.8, S]],
    O: [[0, [-0.35, 0.9, 1.7]], [0.15, [0.22, 0.42, 1.25]], [0.29, [0.16, -0.05, -0.26]], [0.41, [-0.05, 0.03, 0.07]], [0.52, [0.02, 0, -0.02]], [0.8, S]],
    sol: [[0, 'out'], [0.1, 'out'], [0.38, 'base'], [1, 'base']],
    ses: [['tak', 0.36]],
    kam: [[0, S], [0.29, [0.006, -0.004, 0.012]], [0.41, [-0.006, 0, -0.005]], [0.8, S]],
  },
  /* Lodos: namlu yukarıda gelir, indirirken sertçe kurulur */
  lodos: {
    sure: 1.06,
    hazir: 0.72,
    F: [[0, [-0.05, -0.4, 0.06]], [0.2, [-0.06, -0.05, 0.05]], [0.36, [-0.05, 0.03, 0.03]], [0.5, [-0.03, 0.02, 0.0]], [0.64, [-0.02, -0.004, 0.05]], [0.71, [-0.02, 0.02, -0.024]], [1.06, S]],
    O: [[0, [0.9, 0.35, 0.3]], [0.2, [0.95, 0.3, 0.12]], [0.36, [0.62, 0.26, -0.16]], [0.5, [0.24, 0.26, -0.42]], [0.64, [0.36, 0.24, -0.42]], [0.71, [0.02, 0.2, -0.36]], [1.06, S]],
    sol: [[0, 'base'], [0.32, 'base'], [0.5, 'chg'], [0.66, 'chg'], [0.9, 'base'], [1.2, 'base']],
    kol: [0.52, 0.63, 0.67],
    ses: [['chgB', 0.57], ['chgF', 0.67]],
    kam: [[0, S], [0.34, [0.012, 0.004, 0.006]], [0.64, [0.02, 0, -0.012]], [0.72, [-0.012, 0, -0.004]], [1.06, S]],
  },
  /* Poyraz: uzun namlu soldan süzülür, mermi yatağa sürülür, dürbün yerine oturur */
  poyraz: {
    sure: 1.26,
    hazir: 0.86,
    F: [[0, [-0.12, -0.42, 0.08]], [0.26, [-0.07, -0.05, 0.06]], [0.42, [-0.04, 0.026, 0.02]], [0.58, [-0.026, 0.026, 0], 1], [0.74, [-0.022, 0.012, 0.04]], [0.82, [-0.018, 0.024, -0.016]], [1.0, [0, 0.008, -0.004]], [1.26, S]],
    O: [[0, [0.5, -0.7, -0.5]], [0.26, [0.44, -0.16, -0.3]], [0.42, [0.2, 0.18, -0.36]], [0.58, [0.16, 0.24, -0.46], 1], [0.74, [0.27, 0.22, -0.42]], [0.82, [0.03, 0.18, -0.36]], [1.0, [0.02, 0.02, -0.05]], [1.26, S]],
    sol: [[0, 'base'], [0.36, 'base'], [0.56, 'chg'], [0.77, 'chg'], [1.04, 'base'], [1.4, 'base']],
    kol: [0.59, 0.73, 0.78],
    ses: [['chgB', 0.65], ['chgF', 0.78]],
    kam: [[0, S], [0.3, [0.01, -0.008, 0.008]], [0.74, [0.018, 0, -0.01]], [0.83, [-0.01, 0, -0.004]], [1.26, S]],
  },
  /* P9: kılıftan çıkar, sol el sürgüyü çeker */
  pistol: {
    sure: 0.8,
    hazir: 0.52,
    F: [[0, [0.09, -0.26, 0.16]], [0.14, [0.03, -0.05, 0.03]], [0.27, [-0.012, 0.03, -0.05]], [0.38, [-0.016, 0.034, -0.062], 1], [0.47, [-0.014, 0.024, -0.036]], [0.52, [-0.01, 0.03, -0.08]], [0.8, S]],
    O: [[0, [-1.35, 0.25, 0.35]], [0.14, [0.06, 0.1, -0.02]], [0.27, [0.3, 0.26, -0.3]], [0.38, [0.3, 0.32, -0.38], 1], [0.47, [0.4, 0.3, -0.34]], [0.52, [0.16, 0.24, -0.3]], [0.8, S]],
    sol: [[0, 'out'], [0.04, 'out'], [0.32, 'sur'], [0.49, 'sur'], [0.7, 'base'], [1, 'base']],
    surgu: [0.36, 0.46, 0.49],
    ses: [['chgB', 0.4], ['chgF', 0.49]],
    kam: [[0, S], [0.3, [0.004, 0.003, -0.005]], [0.47, [0.01, 0, -0.007]], [0.53, [-0.006, 0, -0.003]], [0.8, S]],
  },
  /* Karayel: tetik parmağında bir tur döner, avuca oturur */
  karayel: {
    sure: 0.94,
    hazir: 0.66,
    F: [[0, [0.05, -0.28, 0.1]], [0.16, [0.01, -0.01, 0.0]], [0.4, [-0.004, 0.03, -0.02]], [0.53, [0, 0.004, 0.01]], [0.62, [0, 0.012, -0.004]], [0.94, S]],
    O: [[0, [-0.6, 0.15, 0.25]], [0.16, [0.2, 0.1, -0.12]], [0.4, [0.16, 0.12, -0.16]], [0.53, [-0.1, 0.03, -0.02]], [0.62, [0.05, 0, -0.02]], [0.94, S]],
    sol: [[0, 'out'], [0.44, 'out'], [0.72, 'base'], [1, 'base']],
    don: { nokta: [0, -0.046, -0.012], tur: [[0.08, -0.5], [0.16, 0.2], [0.5, 6.2832]] },
    parmak: { a: [[0.05, 0.1, 0.1, -0.5], [0.35, 1.15, 1.15, 0.1], [0.1, 0.35, 0.3, 0], [0.12, 0.4, 0.35, 0], [0.15, 0.45, 0.4, 0]], w: [[0, 0.6], [0.1, 1], [0.44, 1], [0.54, 0], [1, 0]] },
    ses: [['don', 0.14], ['tak', 0.5]],
    kam: [[0, S], [0.4, [0.006, 0, -0.004]], [0.53, [-0.008, 0, 0.003]], [0.94, S]],
  },
};

/* ---------- şarjör değiştirme ---------- */

/*
 * Uzun silahlar: silah yana yatar, sol el şarjörü bilekten çevirip söker, yenisini alttan getirir, ağzını yuvaya dayayıp iter ve
 * avucuyla vurur. Silah boşsa eski şarjör elden bırakılıp yere düşer, sonunda kurma kolu çekilir.
 */
function uzunSarjor(t, D, bos, w) {
  const k = D / (bos ? 2.55 : 2.2); // süre değişse de oran bozulmasın
  const T = (x) => x * k;
  const son = D - T(0.42);
  const y = w.id === 'lodos' ? 0.9 : 1;
  const F = [
    [0, S],
    [T(0.26), [-0.045, 0.062, -0.03]],
    [T(0.4), [-0.052, 0.074, -0.044]],
    [T(0.5), [-0.052, 0.062, -0.036]],
    [T(0.78), [-0.06, 0.088, -0.05]],
    [T(1.02), [-0.056, 0.086, -0.05]],
    [T(1.18), [-0.052, 0.098, -0.046]],
    [T(1.3), [-0.05, 0.078, -0.044]],
    [T(1.4), [-0.048, 0.106, -0.05]],
    [T(1.54), [-0.044, 0.07, -0.04]],
  ];
  const O = [
    [0, S],
    [T(0.26), [0.34, 0.2, -0.46]],
    [T(0.4), [0.42, 0.26, -0.6]],
    [T(0.5), [0.32, 0.27, -0.66]],
    [T(0.78), [0.5, 0.3, -0.62]],
    [T(1.02), [0.48, 0.3, -0.58]],
    [T(1.18), [0.55, 0.3, -0.54]],
    [T(1.3), [0.42, 0.28, -0.52]],
    [T(1.4), [0.55, 0.28, -0.46]],
    [T(1.54), [0.34, 0.26, -0.44]],
  ];
  const kam = [
    [0, S],
    [T(0.4), [0.004, 0.006, -0.014]],
    [T(0.5), [-0.006, 0.006, -0.016]],
    [T(1.0), [0.004, 0.008, -0.016]],
    [T(1.3), [-0.004, 0.006, -0.014]],
    [T(1.4), [0.012, 0.006, -0.01]],
  ];
  const sol = [
    [0, 'base'],
    [T(0.06), 'base'],
    [T(0.36), 'mag'],
    [T(1.44), 'mag'],
  ];
  let kol = 0;
  if (bos) {
    F.push([T(1.76), [-0.03, 0.036, -0.02], 1], [T(1.92), [-0.022, 0.022, 0.022]], [T(1.99), [-0.022, 0.034, -0.02]]);
    O.push([T(1.76), [0.18, 0.28, -0.46], 1], [T(1.92), [0.28, 0.25, -0.42]], [T(1.99), [0.06, 0.22, -0.38]]);
    kam.push([T(1.76), [0.004, 0.004, -0.01]], [T(1.92), [0.014, 0, -0.01]], [T(1.99), [-0.008, 0, -0.004]]);
    sol.push([T(1.74), 'chg'], [T(1.95), 'chg'], [T(2.26), 'base'], [D + 1, 'base']);
    kol = cek(t, T(1.76), T(1.9), T(1.95), 0.058);
  } else sol.push([T(1.8), 'base'], [D + 1, 'base']);
  F.push([son, F.at(-1)[1].map((x) => x * 0.55)], [D, S]);
  O.push([son, O.at(-1)[1].map((x) => x * 0.5)], [D, S]);
  kam.push([D, S]);

  let sarjor = null;
  let sarjorVar = true;
  let dusen = null;
  const sok = T(0.42);
  const cikti = T(0.72);
  const gelir = T(0.86);
  const agiz = T(1.16);
  const otur = T(1.32);
  if (t > sok && t < cikti)
    sarjor = egri(t, [
      [sok, [0, 0, 0, 0, 0, 0]],
      [T(0.5), [0, -0.05 * y, 0.006, 0.05, 0, 0]],
      [T(0.6), bos ? [-0.03, -0.17, 0.03, 0.3, 0.1, 0.1] : [-0.05, -0.2, 0.05, 0.45, 0.1, 0.24]],
      [cikti, bos ? [-0.1, -0.4, 0.06, 0.6, 0.1, 0.3] : [-0.16, -0.46, 0.1, 0.7, 0.1, 0.4]],
    ]);
  else if (t >= cikti && t < otur) {
    sarjorVar = t >= gelir; // arada el görünmeyen yeni şarjöre uzanır
    sarjor = egri(t, [
      [cikti, bos ? [-0.1, -0.4, 0.06, 0.6, 0.1, 0.3] : [-0.16, -0.46, 0.1, 0.7, 0.1, 0.4]],
      [gelir, [-0.17, -0.48, 0.13, 0.5, 0.1, 0.5]],
      [T(1.02), [-0.035, -0.16, 0.035, 0.26, 0.04, 0.14]],
      [agiz, [0, -0.062, 0.008, 0.07, 0, 0.01], 1],
      [T(1.24), [0, -0.05, 0.003, 0.02, 0, 0]],
      [otur, [0, 0, 0, 0, 0, 0]],
    ]);
  }
  // tak: şarjör oturduktan sonra avuçla vurulur
  if (t >= otur && t < T(1.44)) sarjor = [0, egri(t, [[otur, 0], [T(1.36), -0.004], [T(1.4), 0.002], [T(1.44), 0]]), 0, 0, 0, 0];
  if (bos && t > T(0.56) && t < T(1.4)) {
    const s = t - T(0.56);
    dusen = [-0.02 - s * 0.14, -0.1 - s * 0.35 - 4.9 * s * s, 0.02 + s * 0.1, 0.2 + s * 3.4, s * 1.2, s * 2.2];
    if (t < cikti) sarjorVar = false; // elden çıkan şarjör düşen şarjördür
  }
  return {
    F: egri(t, F),
    O: egri(t, O),
    kam: egri(t, kam),
    sol: el(t, sol),
    sarjor,
    sarjorVar,
    dusen,
    kol,
    surgu: bos ? (t < T(1.95) ? 0.05 : 0.05 * kis(1 - (t - T(1.95)) / 0.03)) : 0,
    tetik: egri(t, [[0, 0], [T(0.2), 1], [D - T(0.2), 1], [D, 0]]),
    ses: [['magO', sok], ['magI', otur - 0.01], ['tak', T(1.4)], ...(bos ? [['chgB', T(1.84)], ['chgF', T(1.95)]] : [])],
    dolu: otur + 0.04,
  };
}

/* Tabancalar: şarjör kendi ağırlığıyla düşer, yenisi alttan vurulur, boşsa sürgü bırakılır */
function tabancaSarjor(t, D, bos) {
  const k = D / 1.85;
  const T = (x) => x * k;
  const F = [[0, S], [T(0.2), [-0.03, 0.05, 0.02]], [T(0.32), [-0.034, 0.066, 0.02]], [T(0.4), [-0.034, 0.05, 0.02]], [T(0.84), [-0.036, 0.07, 0.014]], [T(1.04), [-0.034, 0.066, 0.016]], [T(1.14), [-0.03, 0.094, 0.012]], [T(1.24), [-0.03, 0.06, 0.018]], [T(1.42), [-0.016, 0.03, 0.02]], [T(1.5), [-0.012, 0.02, -0.012]], [D, S]];
  const O = [[0, S], [T(0.2), [0.42, 0.24, -0.42]], [T(0.32), [0.54, 0.3, -0.56]], [T(0.4), [0.42, 0.3, -0.6]], [T(0.84), [0.5, 0.3, -0.56]], [T(1.04), [0.48, 0.28, -0.5]], [T(1.14), [0.66, 0.26, -0.44]], [T(1.24), [0.42, 0.22, -0.36]], [T(1.42), [0.24, 0.16, -0.24]], [T(1.5), [bos ? 0.0 : 0.12, 0.1, -0.16]], [D, S]];
  const birak = T(1.44);
  const dus = T(0.34);
  const gelir = T(0.66);
  const otur = T(1.12);
  let sarjor = null;
  let sarjorVar = true;
  let dusen = null;
  if (t > dus) {
    if (t < gelir) sarjorVar = false;
    else if (t < otur)
      sarjor = egri(t, [
        [gelir, [-0.1, -0.36, 0.1, 0.4, 0, 0.36]],
        [T(0.86), [-0.022, -0.15, 0.03, 0.18, 0, 0.1]],
        [T(1.0), [0, -0.064, 0.004, 0.02, 0, 0], 1],
        [otur, [0, 0, 0, 0, 0, 0]],
      ]);
    const s = t - dus;
    if (s < 0.7) dusen = [-s * 0.05, -s * 0.5 - 4.9 * s * s, s * 0.12, s * 1.4, 0, s * 0.9];
  }
  return {
    F: egri(t, F),
    O: egri(t, O),
    kam: egri(t, [[0, S], [T(0.32), [0.003, 0.004, -0.01]], [T(1.04), [0.002, 0.005, -0.011]], [T(1.14), [0.012, 0.003, -0.006]], [T(1.24), [-0.004, 0.002, -0.006]], [D, S]]),
    sol: el(t, [[0, 'base'], [T(0.04), 'base'], [T(0.36), 'out'], [T(0.5), 'out'], [T(0.68), 'mag'], [T(1.18), 'mag'], [T(1.5), 'base'], [D + 1, 'base']]),
    sarjor,
    sarjorVar,
    dusen,
    kol: 0,
    surgu: bos ? (t < birak ? 0.036 : 0.036 * kis(1 - (t - birak) / 0.03)) : 0,
    tetik: egri(t, [[0, 0], [T(0.18), 1], [D - T(0.18), 1], [D, 0]]),
    ses: [['magO', dus], ['magI', otur - 0.01], ...(bos ? [['chgF', birak]] : [])],
    dolu: otur + 0.04,
  };
}

/* Dönen değerlerin boş hali */
const bos = { F: S, O: S, kam: S, sol: null, sarjor: null, sarjorVar: true, dusen: null, kol: 0, surgu: null, tetik: 0, don: null, parmak: null, ses: [], el: null, kay: null, parca: null, havada: null };

/* ---------- bıçaklar ---------- */

const TAM = 2 * Math.PI;
const ACIK_EL = [[0.02, 0.05, 0.05, -0.45], [0.12, 0.3, 0.25, 0.06], [0.06, 0.22, 0.2, 0], [0.08, 0.26, 0.24, 0], [0.14, 0.34, 0.3, 0]];
const HALKA_EL = [[-0.05, 0.1, 0.1, -0.5], [0.3, 0.95, 0.8, 0.05], [0.1, 0.3, 0.25, 0], [0.12, 0.38, 0.3, 0], [0.2, 0.45, 0.35, 0]];

/* Karambit halkasının ortası ve döndürürken elin kayması: işaret parmağı halkaya gelir */
const HALKA = [0, -0.0186, 0.062];
const HALKA_EL_YERI = [0, 0.0144, 0.071, 0, 0, 0];

/* Kelebek: namlu A menteşesinde a, B kolu B menteşesinde g kadar döner (0,0 açık; pi,0 kapalı) */
const MA = [0, 0.0062, -0.0305];
const MB = [0, -0.0092, -0.0305];
MA[1] = 6.3 * 1.22e-3;
MB[1] = -6.3 * 1.22e-3;
MA[2] = MB[2] = -25 * 1.22e-3;
function kelebekParca(a, g) {
  const don = (p, t) => [p[0], p[1] * Math.cos(t) - p[2] * Math.sin(t), p[1] * Math.sin(t) + p[2] * Math.cos(t)];
  const ra = don(MA, a);
  const qb = don([0, MB[1] - MA[1], 0], a).map((x, i) => x + MA[i]);
  const rb = don(MB, g);
  return { namlu: [MA[0] - ra[0], MA[1] - ra[1], MA[2] - ra[2], a, 0, 0], kolB: [qb[0] - rb[0], qb[1] - rb[1], qb[2] - rb[2], g, 0, 0] };
}
const katla = (v, ...l) => l.reduce((t, x) => t.map((y, i) => y + x[i]), v);

const BICAK = {
  /* ---- ele alma ---- */
  karambit_cek: {
    sure: 1.02,
    hazir: 0.66,
    F: [[0, [0.06, -0.3, 0.1]], [0.16, [0.0, 0.0, -0.03]], [0.4, [-0.012, 0.03, -0.05]], [0.58, [-0.006, 0.026, -0.04]], [0.68, [0.0, -0.014, 0.012]], [0.79, [0, 0.008, -0.006]], [1.02, S]],
    O: [[0, [-0.7, -0.2, 0.5]], [0.16, [0.1, 0.05, 0.3]], [0.4, [0.12, 0.08, 0.24]], [0.58, [0.16, 0.05, 0.16]], [0.68, [-0.12, 0.06, -0.12]], [0.79, [0.05, -0.02, 0.05]], [1.02, S]],
    don: { nokta: HALKA, tur: [[0, -2.35 * TAM], [0.3, -1.1 * TAM], [0.62, -0.02 * TAM], [0.68, 0.0]] },
    el: { yer: HALKA_EL_YERI, w: [[0, 1], [0.56, 1], [0.68, 0], [2, 0]] },
    parmak: { a: HALKA_EL, w: [[0, 1], [0.55, 1], [0.68, 0], [2, 0]] },
    ses: [['halka', 0.05], ['halka', 0.34], ['tut', 0.64]],
    kam: [[0, S], [0.4, [0.005, 0, 0.004]], [0.68, [-0.007, 0, -0.005]], [1.02, S]],
  },
  kelebek_cek: {
    sure: 1.16,
    hazir: 0.74,
    F: [[0, [0.05, -0.28, 0.08]], [0.12, [0.0, -0.03, 0.0]], [0.28, [-0.02, 0.03, -0.03]], [0.42, [-0.014, 0.0, -0.01]], [0.6, [-0.022, 0.034, -0.03]], [0.8, [-0.004, -0.012, 0.008]], [0.91, [0, 0.006, -0.004]], [1.16, S]],
    O: [[0, [-0.5, 0.2, 0.3]], [0.12, [0.45, 0.15, 0.3]], [0.28, [-0.18, 0.1, 0.12]], [0.42, [0.2, 0.05, -0.1]], [0.6, [0.02, 0.22, 0.26]], [0.8, [-0.12, 0, -0.06]], [0.91, [0.05, 0, 0.02]], [1.16, S]],
    a: [[0, Math.PI], [0.09, Math.PI], [0.3, 0.0], [0.42, 0.0, 1], [0.76, -TAM]],
    g: [[0, 0], [0.09, 0], [0.26, -Math.PI * 0.9], [0.4, -TAM, 1], [0.44, -TAM, 1], [0.8, -2 * TAM]],
    parmak: { a: ACIK_EL, w: [[0, 0.2], [0.1, 0.9], [0.34, 0.9], [0.42, 0.25], [0.5, 0.95], [0.7, 0.95], [0.82, 0], [3, 0]] },
    ses: [['kele', 0.1], ['klak', 0.4], ['kele', 0.48], ['klak', 0.8]],
    kam: [[0, S], [0.28, [0.004, 0.002, 0.004]], [0.42, [-0.004, 0, -0.002]], [0.8, [-0.006, 0, -0.004]], [1.16, S]],
  },
  /* Eski bıçaklar: üç ayrı tarz */
  b0_cek: {
    sure: 0.7,
    hazir: 0.4,
    F: [[0, [0.16, -0.2, 0.1]], [0.14, [0.03, 0.03, -0.02]], [0.28, [-0.1, 0.03, -0.05]], [0.44, [0.012, -0.006, 0.004]], [0.7, S]],
    O: [[0, [-0.3, -1.2, -0.4]], [0.14, [0.15, -0.5, -0.5]], [0.28, [0.16, 0.7, 0.45]], [0.44, [-0.04, -0.08, -0.06]], [0.7, S]],
    ses: [['swing', 0.1]],
    kam: [[0, S], [0.28, [0, 0.006, 0.006]], [0.44, [0, -0.002, -0.002]], [0.7, S]],
  },
  /* avuçta bir tur döner */
  b1_cek: {
    sure: 0.82,
    hazir: 0.52,
    F: [[0, [0.05, -0.27, 0.08]], [0.14, [0.0, 0.0, -0.01]], [0.34, [-0.014, 0.032, -0.03]], [0.5, [0.0, -0.01, 0.006]], [0.6, [0, 0.005, -0.003]], [0.82, S]],
    O: [[0, [-0.7, 0.2, 0.4]], [0.14, [0.1, 0.1, 0.1]], [0.34, [0.14, 0.12, 0.14]], [0.5, [-0.1, 0, -0.06]], [0.6, [0.04, 0, 0.02]], [0.82, S]],
    don: { nokta: [0, 0.0, 0.0], tur: [[0, -1.3 * TAM], [0.12, -TAM], [0.46, 0]] },
    parmak: { a: ACIK_EL, w: [[0, 0.5], [0.12, 1], [0.38, 1], [0.5, 0], [2, 0]] },
    ses: [['don', 0.1], ['tut', 0.45]],
    kam: [[0, S], [0.34, [0.004, 0, 0.003]], [0.5, [-0.006, 0, -0.003]], [0.82, S]],
  },
  /* havaya atılıp yakalanır */
  b2_cek: {
    sure: 0.94,
    hazir: 0.66,
    F: [[0, [0.04, -0.26, 0.06]], [0.14, [0.0, -0.02, 0.0]], [0.2, [0, -0.03, 0]], [0.4, [0, -0.012, 0]], [0.62, [0, -0.034, 0.01]], [0.74, [0, 0.008, -0.004]], [0.94, S]],
    O: [[0, [-0.4, 0.1, 0.2]], [0.14, [-0.1, 0, 0]], [0.2, [0.12, 0, 0]], [0.62, [-0.14, 0, -0.04]], [0.74, [0.05, 0, 0.02]], [0.94, S]],
    don: { nokta: [0, 0.0, 0.0], tur: [[0, 0], [0.18, 0], [0.6, TAM], [2, TAM]] },
    havada: [[0, S], [0.18, S], [0.39, [-0.05, 0.14, -0.05]], [0.6, S], [2, S]],
    parmak: { a: ACIK_EL, w: [[0, 0], [0.16, 0], [0.24, 1], [0.54, 1], [0.64, 0], [2, 0]] },
    ses: [['don', 0.2], ['tut', 0.6]],
    kam: [[0, S], [0.39, [0.006, 0, 0.002]], [0.62, [-0.007, 0, -0.002]], [0.94, S]],
  },

  /* ---- inceleme ---- */
  karambit_bak: {
    F: [[0, S], [0.4, [-0.05, 0.05, 0.03]], [1.05, [-0.055, 0.052, 0.03]], [1.4, [-0.06, 0.05, -0.02]], [2.1, [-0.05, 0.055, -0.02]], [2.4, [-0.05, 0.04, 0.03]], [2.95, [-0.045, 0.045, 0.03]], [3.3, S]],
    O: [[0, S], [0.4, [0.1, 0.34, -0.3]], [1.05, [0.2, 0.18, -0.1]], [1.4, [0.2, 0.1, 0.35]], [2.1, [0.22, 0.15, 0.3]], [2.4, [0.1, 0.5, -0.6]], [2.95, [0.05, 0.75, -0.85]], [3.3, S]],
    don: { nokta: HALKA, tur: [[0, 0], [1.2, 0], [1.5, 0.9 * TAM], [2.0, 3.0 * TAM - 0.05], [2.12, 3 * TAM], [4, 3 * TAM]] },
    el: { yer: HALKA_EL_YERI, w: [[0, 0], [1.16, 0], [1.3, 1], [1.96, 1], [2.12, 0], [4, 0]] },
    parmak: { a: HALKA_EL, w: [[0, 0], [1.14, 0], [1.28, 1], [1.96, 1], [2.12, 0], [4, 0]] },
    ses: [['halka', 1.24], ['halka', 1.52], ['halka', 1.78], ['tut', 2.08]],
  },
  kelebek_bak: {
    F: [[0, S], [0.35, [-0.04, 0.045, 0.02]], [0.9, [-0.045, 0.05, 0.02]], [1.5, [-0.05, 0.05, -0.02]], [2.1, [-0.05, 0.05, -0.02]], [2.5, [-0.045, 0.045, 0.025]], [2.95, [-0.045, 0.045, 0.025]], [3.3, S]],
    O: [[0, S], [0.35, [0.08, 0.42, -0.5]], [0.9, [0.14, 0.3, -0.38]], [1.2, [0.34, 0.1, 0.2]], [1.5, [-0.1, 0.12, 0.2]], [1.8, [0.3, 0.1, -0.05]], [2.1, [-0.05, 0.1, 0.16]], [2.5, [0.1, 0.45, -0.5]], [2.95, [0.08, 0.55, -0.6]], [3.3, S]],
    a: [[0, 0], [0.98, 0], [1.28, Math.PI, 1], [1.38, Math.PI, 1], [1.62, 0], [1.72, 0, 1], [2.1, -TAM], [4, -TAM]],
    g: [[0, 0], [0.94, 0], [1.14, Math.PI * 1.1], [1.3, TAM, 1], [1.36, TAM, 1], [1.56, Math.PI * 1.05], [1.7, 0, 1], [1.74, 0, 1], [2.14, -TAM], [4, -TAM]],
    parmak: { a: ACIK_EL, w: [[0, 0], [0.92, 0], [1.02, 1], [1.26, 0.9], [1.34, 0.3], [1.42, 1], [1.64, 0.9], [1.72, 0.3], [1.82, 1], [2.02, 1], [2.16, 0], [4, 0]] },
    ses: [['kele', 0.98], ['klak', 1.29], ['kele', 1.4], ['klak', 1.7], ['kele', 1.78], ['klak', 2.13]],
  },
};
const SAPLA = {
  /* karambit pençesiyle iki yana biçer */
  karambit: [
    { F: [[0, S], [0.1, [0.09, 0.07, 0.05]], [0.19, [-0.13, 0.02, -0.17]], [0.28, [-0.24, -0.05, -0.1]], [0.46, S]], O: [[0, S], [0.1, [0.3, -0.7, -0.5]], [0.19, [0.05, 0.6, 0.3]], [0.28, [-0.15, 1.25, 0.5]], [0.46, S]] },
    { F: [[0, S], [0.1, [-0.17, 0.1, 0.04]], [0.2, [0.0, 0.03, -0.2]], [0.29, [0.12, -0.09, -0.1]], [0.46, S]], O: [[0, S], [0.1, [0.4, 1.1, 1.3]], [0.2, [0.1, -0.1, 0.5]], [0.29, [-0.3, -0.8, -0.1]], [0.46, S]] },
  ],
};

function bicak(ad, t, D, tur, o) {
  const c = BICAK[`${tur}_${ad}`];
  if (!c) return null;
  const r = {
    ...bos,
    F: egri(t, c.F),
    O: egri(t, c.O),
    kam: c.kam ? egri(t, c.kam) : S,
    don: c.don ? [c.don.nokta, [egri(t, c.don.tur), 0, 0]] : null,
    parmak: c.parmak ? [egri(t, c.parmak.w), c.parmak.a] : null,
    ses: c.ses || [],
  };
  if (c.havada) r.havada = egri(t, c.havada);
  if (c.el) {
    const w = egri(t, c.el.w);
    r.el = c.el.yer.map((x) => x * w);
    // el bıçağa göre kayınca ekranda yerinde kalsın
    r.kay = r.el.slice(0, 3).map((x) => -x * 0.85);
  }
  if (c.a) r.parca = kelebekParca(egri(t, c.a), egri(t, c.g));
  return r;
}

/* ---------- oyunun çağırdığı ---------- */


export function oynat(ad, t, D, w, o, tur) {
  if (w.s === 'b') {
    if (ad === 'draw') return bicak('cek', t, D, tur, o);
    if (ad === 'inspect') return bicak('bak', t, D, tur, o);
    if (ad === 'slash' && SAPLA[tur]) {
      const c = SAPLA[tur][o.k & 1];
      return { ...bos, F: egri(t, c.F), O: egri(t, c.O), ses: [['swing', 0.08], ['slashHit', 0.17]] };
    }
    return null;
  }
  if (ad === 'draw') {
    const c = CEK[w.id];
    if (!c) return null;
    const boy = w.s === 't' ? w.bolt : 0.058;
    return {
      ...bos,
      F: egri(t, c.F),
      O: egri(t, c.O),
      kam: egri(t, c.kam),
      sol: el(t, c.sol),
      kol: c.kol ? cek(t, ...c.kol, 0.058) : 0,
      surgu: c.surgu ? cek(t, ...c.surgu, boy) : c.kol ? cek(t, ...c.kol, 0.05) : null,
      don: c.don ? [c.don.nokta, [egri(t, c.don.tur), 0, 0]] : null,
      parmak: c.parmak ? [egri(t, c.parmak.w), c.parmak.a] : null,
      tetik: egri(t, [[0, 1], [c.hazir - 0.06, 1], [c.hazir + 0.04, 0], [D + 1, 0]]),
      ses: c.ses,
    };
  }
  if (ad === 'reload') return { ...bos, ...(w.s === 't' ? tabancaSarjor(t, D, o.empty) : uzunSarjor(t, D, o.empty, w)) };
  return null;
}

/* ---------- yeni bıçakların elde duruşu ---------- */

/* hip: ekrandaki yer ve açı, el: bıçağın olağan tutuşuna göre elin yeri, a: parmak açıları, omuz ve dirsek: kolun yönü */
const durus = {
  karambit: {
    hip: [
      [0.108, -0.104, -0.33],
      [0.2, 0.48, -0.85],
    ],
    el: [
      [0, 0, -0.004],
      [0, 0, 0],
    ],
  },
  kelebek: {
    hip: [
      [0.125, -0.116, -0.315],
      [0.28, 0.44, -0.32],
    ],
    el: [S, S],
  },
};
/* Hareket yokken parçaların yeri (kelebek açık durur) */
const dinlen = { karambit: null, kelebek: null };

const cekim = (w, tur) => (w.s === 'b' ? BICAK[`${tur}_cek`] : CEK[w.id]) || {};
window.KH_SILAH = { oynat, egri, durus, dinlen, sure: (w, tur) => cekim(w, tur).sure ?? 0.6, hazir: (w, tur) => cekim(w, tur).hazir ?? 0.3 };
