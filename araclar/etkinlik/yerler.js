/*
 * Etkinliğin haritadaki yeri. Çekimler ve kızağın yolu Kumburnu meydanına göre yazılmıştır (sinema.js, YER0);
 * öbür haritalarda ağacın yerine taşınır, her çekim de önü açık olan yöne çevrilir.
 *
 *   x, z, y   ağacın yeri ve oradaki zemin
 *   n         kızağın, yere inen ilk hediyenin ve altın kutunun yönü (radyan)
 *   a, g, v   YILBAŞI, geliş ve veda çekimlerinin yönü (radyan)
 */
export const YER0 = [1.2, 0.6]; // Kumburnu: meydandaki çeşme
const SIFIR = { x: YER0[0], z: YER0[1], y: 0, n: 0, a: [0, 0, 0, 0, 0], g: [0, 0, 0, 0, 0], v: [0, 0, 0, 0, 0] };
const YERLER = {
  kumburnu: SIFIR,
  gece: SIFIR,
  zemheri: { x: 7.2, z: 6.2, y: 0, n: -2.44, a: [-2.18, 0, -2.27, -3.14, -2.2], g: [-2.44, 0, 0, 1.7, -2.44], v: [0, 0, -2.44, -2.44, -2.35] },
};
export const yeri = () => YERLER[window.KH.G.har] || SIFIR;

/* Kumburnu'ya göre verilmiş noktayı bu haritaya taşır: ağacın çevresinde a kadar döner */
export function tasi([x, y, z], a = 0) {
  const Y = yeri();
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const [dx, dz] = [x - YER0[0], z - YER0[1]];
  return [Y.x + c * dx - s * dz, y + Y.y, Y.z + s * dx + c * dz];
}
