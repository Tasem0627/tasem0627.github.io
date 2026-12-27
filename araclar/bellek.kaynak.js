/*
 * Hafıza koruması. game.js'ten önce çalışır.
 *
 *   seviye 0: tam boy resimler (bilgisayar)
 *   seviye 1: küçük resimler, k/ klasörü (telefon, tablet ve hafızası az bilgisayar)
 *   seviye 2: küçük resimlerin de yarısı ve daha düşük çözünürlük
 *
 * Hafıza yetmezse tarayıcı sayfayı habersizce kapatıp baştan açar. Yükleme ve oyun sırasında bir iz bırakılır; sayfa düzgün
 * kapanınca ya da arka plana geçince iz silinir. Açılışta taze bir iz duruyorsa oyun çökmüştür: bu cihazda bir seviye inilir.
 */
import { CIHAZ } from './oyun/cihaz.js';

const ANAHTAR = 'kumhatti-hafif'; // { iz: oyun sürerken son an, c: [çökme zamanları] }
const SAKLA = 7 * 86400000;
const d = (() => {
  try {
    return JSON.parse(localStorage.getItem(ANAHTAR)) || {};
  } catch {
    return {};
  }
})();
const yaz = () => {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(d));
  } catch {}
};
const simdi = Date.now();
const kucukEkran = CIHAZ.mobil || matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory || 8) <= 4;
d.c = (Array.isArray(d.c) ? d.c : []).filter((t) => simdi - t < SAKLA);
const coktu = simdi - d.iz < 90000;
if (coktu) d.c = [...d.c, simdi].slice(-4);
// bilgisayarda tek çökme rastlantı olabilir, telefonda ilk çökme yeter
const inis = kucukEkran ? d.c.length : Math.max(0, d.c.length - 1);
const seviye = Math.min(2, (kucukEkran ? 1 : 0) + inis);

window.KH_SEVIYE = seviye;
window.KH_K = seviye ? window.KH_KUCUK : null;
if (window.KH_K) Object.assign(window.KH_SIZES, window.KH_K);
if (seviye > 1)
  window.KH_RESIM = async (dosya, secenek) => {
    const tam = await createImageBitmap(dosya, secenek);
    if (tam.width <= 256) return tam;
    try {
      const yari = await createImageBitmap(tam, {
        resizeWidth: tam.width >> 1,
        resizeHeight: tam.height >> 1,
        resizeQuality: 'medium',
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'none',
      });
      tam.close();
      return yari;
    } catch {
      return tam;
    }
  };

const iz = (var_) => {
  if (!var_ && !d.iz) return;
  d.iz = var_ ? Date.now() : 0;
  yaz();
};
iz(!document.hidden);
let soyle = coktu && inis > 0;
setInterval(() => {
  const K = window.KH;
  const riskli = !K?.ready || K.K.mod !== 'menu' || K.mac.hal !== 'bos';
  iz(riskli && !document.hidden);
  if (soyle && K?.ready) {
    soyle = false;
    K.ui.uyar('Oyun geçen sefer kapandı, bu kez daha hafif açıldı');
  }
}, 1000);
addEventListener('pagehide', () => iz(false));
document.addEventListener('visibilitychange', () => document.hidden && iz(false));
