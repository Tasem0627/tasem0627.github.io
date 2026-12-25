/*
 * Etkinlik saati: hangi etkinlik ne zaman başladı. Etkinliği yalnızca yönetici başlatır (yonetim.kaynak.js); başlangıç anı
 * onun anahtarıyla imzalıdır. Herkes geçen süreyi kendi hesaplar, görüntü etkinlik.kaynak.js'te kurulur ve ancak gerekince iner.
 */
const DEPO = 'kumhatti-etkinlik'; // { y, n, z: son bilinen durum }
export const BIRIKME = 300; // YILBAŞI: karın birikmesi, sonra ağaç
export const AGAC = 17; // ağacın sinematiği
export const GIRIS = 16; // NOEL: Noel Baba'nın gelişi
export const HEDIYE = 150; // hediye yağmuru
export const SON = 16; // karambit sinematiği
export const NOEL = GIRIS + HEDIYE + SON;
const OMUR = 7 * 24 * 3600; // YILBAŞI durdurulmazsa bir hafta sonra biter
const ONCE = 5; // NOEL düğmeden bu kadar saniye sonra başlar: herkesin haberi olsun, görüntü insin, sinematik aynı anda açılsın
const DENE_BIRIK = 20; // denemede kar bu kadar saniyede birikir
const DENE_HEDIYE = 40;

const oku = () => {
  try {
    return JSON.parse(localStorage.getItem(DEPO)) || {};
  } catch {
    return {};
  }
};
const tam = (x) => (Number.isInteger(x) && x > 0 ? x : 0);

export function saatKur() {
  // y, n: etkinliklerin başladığı an (ms, 0 = kapalı), z: yöneticinin bu durumu imzaladığı an
  let d = { y: 0, n: 0, z: 0 };
  {
    const o = oku();
    d = { y: tam(o.y), n: tam(o.n), z: tam(o.z) };
  }
  let fark = 0; // bu cihazın saati geriyse artı
  let dene = null;
  let yukleniyor = null;
  const dinle = new Set();
  const simdi = () => Date.now() + fark;
  /* b anından beri geçen saniye; henüz başlamamışsa ya da son saniyeyi geçmişse -1 */
  const sure = (b, son) => {
    const t = (simdi() - b) / 1000;
    return !b || t < 0 || t > son ? -1 : t;
  };

  const S = {
    BIRIKME,
    AGAC,
    GIRIS,
    HEDIYE,
    SON,
    NOEL,
    ONCE,
    get yeniYil() {
      const t = new Date(simdi());
      return t.getFullYear() + (t.getMonth() >= 6 ? 1 : 0);
    },
    dinle,
    simdi,
    /* { yil, noel: geçen saniye ya da -1, no: bu etkinliğin kimliği, dene } */
    durum() {
      if (S.sabit) return S.sabit; // yalnızca denemelerde: durdurulmuş saat
      if (dene) {
        const t = (performance.now() - dene.b) / 1000;
        if (t > dene.son) S.deneBitir();
        else if (dene.tur === 'yil') return { yil: t < DENE_BIRIK ? (t / DENE_BIRIK) * BIRIKME : t - DENE_BIRIK + BIRIKME, noel: -1, no: dene.no, dene: true };
        else return { yil: -1, noel: t < GIRIS + DENE_HEDIYE ? t : t - DENE_HEDIYE + HEDIYE, no: dene.no, dene: true };
      }
      return { yil: sure(d.y, OMUR), noel: sure(d.n, NOEL), no: `${d.y}.${d.n}`, dene: false };
    },
    get acik() {
      const x = S.durum();
      return x.yil >= 0 || x.noel >= 0;
    },
    /* Birazdan başlayacak bir etkinlik var */
    get yakin() {
      const t = simdi();
      return d.y > t || d.n > t;
    },
    get ham() {
      return { ...d };
    },
    /* İmzası doğrulanmış yeni durum: daha yenisi biliniyorsa sayılmaz */
    uygula(y) {
      if (!(tam(y.z) > d.z) || y.z > simdi() + 600000) return false;
      d = { y: tam(y.y), n: tam(y.n), z: y.z };
      try {
        localStorage.setItem(DEPO, JSON.stringify(d));
      } catch {}
      S.bak();
      for (const f of dinle) f();
      return true;
    },
    deneBasla(tur) {
      dene = { tur, b: performance.now(), no: 'dene' + performance.now(), son: tur === 'yil' ? DENE_BIRIK + AGAC + 14 : GIRIS + DENE_HEDIYE + SON };
      S.bak();
    },
    deneBitir() {
      dene = null;
      for (const f of dinle) f();
    },
    get deneme() {
      return dene?.tur || '';
    },
    /* Etkinlik varsa görüntüsünü indir */
    bak() {
      if (yukleniyor || (!dene && !S.acik && !S.yakin)) return yukleniyor;
      return (yukleniyor = new Promise((coz) => {
        const s = document.createElement('script');
        s.src = window.KH_ETK_ADRES || 'etkinlik.js';
        s.onload = () => coz(true);
        s.onerror = () => ((yukleniyor = null), s.remove(), coz(false));
        document.head.append(s);
      }));
    },
    /* Cihazın saati yanlış olabilir: sunucunun saatine bak, birkaç saniyeden çok kayıksa düzelt */
    async ayarla() {
      try {
        const a = Date.now();
        const c = await fetch('surum.txt?' + a, { method: 'HEAD', cache: 'no-store' });
        const b = Date.now();
        const s = Date.parse(c.headers.get('date'));
        const f = s + 500 - (a + b) / 2;
        if (Number.isFinite(f)) fark = Math.abs(f) > 2500 ? Math.round(f) : 0;
      } catch {}
    },
  };
  return S;
}
