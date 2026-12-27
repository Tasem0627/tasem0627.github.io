/*
 * Kar: hava kapanır, taneler düşer, açık yerler yavaş yavaş beyazlar.
 * Örtünün kendisi oyunun kasaba malzemelerinde (oyun/core.js, KH_ETK); burada yalnızca miktarı ve havası ayarlanır.
 */
import { ara, kis, rastgele } from './yardim.js';

/*
 * İki aşama: önce bulutlar kapanır (gun), sonra kar biriktikçe akşam olur (aksam): gök koyu mavi, ampuller parlar.
 * poz: pozlama çarpanı, kasabanın pişmiş ışığını karartır.
 */
const HAVA = {
  kumburnu: {
    gun: { gunes: [4.6, 3.7, 3.0], sis: [0.72, 0.77, 0.86], sisG: [0.7, 0.5, 0.34], sisD: 0.0046, wb: [0.99, 1, 1.02], tepe: [0.4, 0.49, 0.63], ufuk: [0.84, 0.86, 0.92], poz: 0.98, sat: 1.18, con: 1.18 },
    aksam: { gunes: [1.15, 0.72, 0.8], sis: [0.2, 0.235, 0.37], sisG: [0.42, 0.2, 0.2], sisD: 0.0036, wb: [0.8, 0.95, 1.2], tepe: [0.05, 0.085, 0.21], ufuk: [0.5, 0.35, 0.45], poz: 0.62, sat: 1.26, con: 1.25 },
  },
  gece: {
    gun: { gunes: [0.22, 0.3, 0.46], sis: [0.036, 0.047, 0.078], sisG: [0.045, 0.06, 0.095], sisD: 0.0045, wb: [0.95, 1, 1.07], tepe: [0.011, 0.017, 0.036], ufuk: [0.045, 0.058, 0.1], poz: 1.3, sat: 1.22, con: 1.16 },
    aksam: { gunes: [0.24, 0.32, 0.5], sis: [0.036, 0.048, 0.085], sisG: [0.045, 0.06, 0.095], sisD: 0.005, wb: [0.93, 1, 1.09], tepe: [0.01, 0.016, 0.036], ufuk: [0.05, 0.062, 0.108], poz: 1.3, sat: 1.24, con: 1.16 },
  },
};

/* Zemheri zaten karlıdır: bulutlar kapanır, akşam iner */
HAVA.zemheri = {
  gun: { gunes: [3.6, 3.3, 3.1], sis: [0.66, 0.74, 0.86], sisG: [0.5, 0.45, 0.4], sisD: 0.005, wb: [0.985, 1, 1.03], tepe: [0.42, 0.5, 0.62], ufuk: [0.78, 0.82, 0.9], poz: 0.84, sat: 1.18, con: 1.16 },
  aksam: { gunes: [0.9, 0.75, 1.0], sis: [0.16, 0.2, 0.33], sisG: [0.25, 0.16, 0.2], sisD: 0.0038, wb: [0.84, 0.96, 1.16], tepe: [0.04, 0.07, 0.17], ufuk: [0.36, 0.32, 0.46], poz: 0.55, sat: 1.25, con: 1.22 },
};

export function karYap(KH, dusuk) {
  const T = KH.THREE;
  const U = KH.U;
  const g = KH.g;
  const H = HAVA[KH.G.har] || HAVA.kumburnu;
  const F = g.mFin.uniforms;
  // havanın eski hali: etkinlik bitince geri konur
  const ilk = {
    gunes: U.uSunCol.value.toArray(),
    sis: U.uFogC.value.toArray(),
    ufuk: U.uUf.value.map((v) => v.toArray()), // sekiz yönün sis rengi
    sisG: U.uFogS.value.toArray(),
    sisD: U.uFogD.value,
    wb: F.wb.value.toArray(),
    hava: g.hava,
    sat: g.grade.sat,
    con: g.grade.con,
    poz: KH.W.poz,
  };
  g.tepeden(KH.W.root);

  /* ---- düşen taneler ---- */
  const n = dusuk ? 2600 : 7000;
  const r = rastgele(41);
  const t4 = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i++) t4[i] = r();
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('t', new T.BufferAttribute(t4, 4));
  const u = { uT: { value: 0 }, uYog: { value: 0 }, uPx: { value: 800 }, uGuc: { value: 1 }, uHiz: { value: 1 } };
  for (const k of ['uKar', 'uKarA', 'tKar', 'tV0', 'tV1', 'tV2', 'uVA', 'uSunCol']) u[k] = U[k];
  const mat = new T.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    vertexShader: `precision highp sampler3D; attribute vec4 t; uniform float uT,uYog,uPx,uGuc; uniform vec4 uKar,uKarA,uVA; uniform highp sampler2D tKar; uniform sampler3D tV0,tV1,tV2; uniform vec3 uSunCol; varying vec4 vR;
vec3 amb(vec3 p){ float y=p.y,k=y<1.4?clamp((y-.35)/1.05,0.,1.):y<2.7?1.+(y-1.4)/1.3:y<4.6?2.+(y-2.7)/1.9:min(4.,3.+(y-4.6)/3.); vec3 q=vec3((p.x-uVA.x)/uVA.y,(p.z-uVA.z)/uVA.w,(k+.5)/5.); return vec3(textureLod(tV0,q,0.).x,textureLod(tV1,q,0.).x,textureLod(tV2,q,0.).x); }
void main(){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; vR=vec4(0.); float id=fract(t.w*97.31); if(id>uYog)return; bool uz=t.w>.66; vec3 B=uz?vec3(68.,30.,68.):vec3(22.,13.,22.); float h=.7+.6*fract(t.w*13.7);
 vec3 p=t.xyz*B; p.y-=uT*1.65*h; p.x+=uT*.62+sin(uT*1.1*h+t.w*60.)*.34; p.z+=uT*.27+cos(uT*.9*h+t.w*90.)*.34; vec3 c=cameraPosition; p=mod(p-c+B*.5,B)-B*.5+c;
 vec2 g=(p.xz-uKarA.xy)*uKarA.zw; if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.){ float y=uKar.y-textureLod(tKar,g,0.).r*uKar.z; if(p.y<y+.02)return; } else if(p.y<0.)return;
 vec4 mv=viewMatrix*vec4(p,1.); float z=-mv.z; if(z<.18)return; float b=(uz?.045:.019+.024*fract(t.w*7.3))*uPx/z; gl_PointSize=clamp(b,1.3,46.);
 float a=min(1.,b/1.3)*smoothstep(.18,1.1,z)*(1.-smoothstep(B.x*.36,B.x*.5,z)); a*=mix(1.,.35,smoothstep(10.,40.,b)); vR=vec4((amb(p)*1.35+uSunCol*.06+.02)*uGuc,a*.95); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: 'varying vec4 vR; void main(){ float r=length(gl_PointCoord*2.-1.); gl_FragColor=vec4(vR.rgb,vR.a*smoothstep(1.,.28,r)); if(gl_FragColor.a<.004)discard; }',
  });
  const tane = new T.Points(geo, mat);
  tane.frustumCulled = false;
  tane.renderOrder = 6;
  tane.userData.cast = false;
  g.scene.add(tane);

  const kar = (a, b, t) => a.map((x, i) => ara(x, b[i], t));
  return {
    W: KH.W,
    /* hava: göğün kapanması, aksam: havanın kararması, yog: düşen kar, ortu: yerdeki kar (hepsi 0..1), t: etkinliğin saniyesi */
    guncelle(hava, aksam, yog, ortu, t) {
      hava = kis(hava);
      aksam = kis(aksam) * hava;
      const h = (k) => (Array.isArray(H.gun[k]) ? kar(H.gun[k], H.aksam[k], aksam) : ara(H.gun[k], H.aksam[k], aksam));
      U.uKar.value.x = kis(ortu);
      U.uHava.value = hava * 0.96;
      U.uPen.value = aksam;
      U.uAy.value = aksam;
      U.uHvT.value.set(...h('tepe'));
      U.uHvU.value.set(...h('ufuk'));
      U.uSunCol.value.setRGB(...kar(ilk.gunes, h('gunes'), hava));
      U.uFogC.value.set(...kar(ilk.sis, h('sis'), hava));
      ilk.ufuk.forEach((c, i) => U.uUf.value[i].set(...kar(c, h('sis'), hava)));
      U.uFogS.value.set(...kar(ilk.sisG, h('sisG'), hava));
      U.uFogD.value = ara(ilk.sisD, h('sisD'), hava);
      F.wb.value.set(...kar(ilk.wb, h('wb'), hava));
      g.grade.sat = ara(ilk.sat, h('sat'), hava);
      g.grade.con = ara(ilk.con, h('con'), hava);
      KH.W.poz = ara(ilk.poz, h('poz'), hava);
      g.hava = { ...(ilk.hava || {}), ray: ara(ilk.hava?.ray ?? 1, 0.06, hava), par: ara(ilk.hava?.par ?? 1, 0, Math.min(1, hava * 1.5)) };
      u.uT.value = t % 5000;
      u.uYog.value = kis(yog);
      u.uPx.value = (g.H || 720) / (2 * Math.tan((g.cam.fov * Math.PI) / 360));
      tane.visible = yog > 0.002;
    },
    birak(dunyaAyni) {
      g.scene.remove(tane);
      geo.dispose();
      mat.dispose();
      U.uKar.value.x = 0;
      U.uHava.value = 0;
      U.uPen.value = 0;
      U.uAy.value = 0;
      g.grade.sat = ilk.sat;
      g.grade.con = ilk.con;
      if (!dunyaAyni) return; // yeni harita kendi havasını kurdu
      KH.W.poz = ilk.poz;
      U.uSunCol.value.setRGB(...ilk.gunes);
      U.uFogC.value.set(...ilk.sis);
      ilk.ufuk.forEach((c, i) => U.uUf.value[i].set(...c));
      U.uFogS.value.set(...ilk.sisG);
      U.uFogD.value = ilk.sisD;
      F.wb.value.set(...ilk.wb);
      g.hava = ilk.hava;
    },
  };
}
