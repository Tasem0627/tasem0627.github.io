/*
 * Etkinlikler: YILBAŞI (kar, 5 dakika sonra gökten düşen dev ağaç) ve NOEL (Noel Baba, vurulan hediyeler, herkese karambit).
 *
 * Bu dosya yalnızca bir etkinlik başlayınca iner (yonetim.kaynak.js başlatır, durdurur ve saati tutar: KH_ETKINLIK).
 * Oyun her karede KH_ETK.kare(dt) çağırır. Görünen her şey etkinliğin başından beri geçen saniyeden hesaplanır,
 * bu yüzden aynı maçtaki herkes ağacı aynı anda düşerken görür ve sonradan giren de doğru yerden devam eder.
 */
import { agacYap, haleYap } from './etkinlik/agac.js';
import { altinKutu, hediyeListe, hediyeYap, karambitYap } from './etkinlik/hediye.js';
import { karYap } from './etkinlik/kar.js';
import { kizakYap } from './etkinlik/noel.js';
import { havaiFisek, karPatlamasi, konfeti } from './etkinlik/parcacik.js';
import { sesYap } from './etkinlik/ses.js';
import { AGAC_SURE, agacHali, agacKamera, altinYeri, CARPMA, gelisKamera, kararma, kizakYolu, SONB, vedaKamera } from './etkinlik/sinema.js';
import { akis, ara, kis, sin, yum } from './etkinlik/yardim.js';
import { tasi, yeri } from './etkinlik/yerler.js';

(() => {
  const KH = window.KH;
  const K = KH.K;
  const D = window.KH_ETKINLIK;
  const T = KH.THREE;
  const DUSUK = !!window.KH_K || KH.g.q === 'dusuk';
  const { BIRIKME, GIRIS, HEDIYE, SON, NOEL } = D; // süreler (sn): etkinlik/saat.js
  const KASA = K.kasalar.findIndex((k) => k.id === 'yilbasi');
  const KARAMBIT = KASA * 80 + 79;
  const EN_COK = 14; // bir kişinin bir etkinlikte skin ve kasa çıkarabileceği hediye sayısı

  /* ---------- ekran: siyah bantlar, yazılar, küçük bilgi ---------- */
  const el = (e, c, t) => {
    const x = document.createElement(e);
    if (c) x.className = c;
    if (t != null) x.textContent = t;
    return x;
  };
  const st = el('style');
  st.textContent = `
#etk{position:fixed;inset:0;z-index:9;pointer-events:none;overflow:hidden;color:#fff6e4;text-align:center}
#etk .bant{position:absolute;left:0;right:0;height:10.5cqh;background:#05080d;transition:transform .8s cubic-bezier(.6,0,.2,1)}#etk .bant.u{top:0;transform:translateY(-101%)}#etk .bant.a{bottom:0;transform:translateY(101%)}#etk.ac .bant{transform:none}
#etk .kara{position:absolute;inset:0;background:#05080d;opacity:0}
#etk .baslik{position:absolute;left:4cqw;right:4cqw;bottom:14cqh;display:grid;justify-items:center;gap:.5cqh;opacity:0;transform:translateY(14px) scale(.97);transition:opacity .5s,transform .9s cubic-bezier(.2,.9,.3,1)}#etk .baslik.g{opacity:1;transform:none}
#etk .baslik b{font-weight:900;font-size:min(calc(134cqw / var(--n,12)),17cqh,170px);line-height:.92;letter-spacing:.02em;text-shadow:0 .03em 0 #7c0f1c,0 0 .35em #c4202ccc,0 .08em .3em #000c;-webkit-text-stroke:.012em #7c0f1c}
#etk .baslik span{font-weight:800;font-size:clamp(16px,min(3cqw,5cqh),40px);text-shadow:0 2px 10px #000d,0 0 3px #000}
#etk .baslik.ust{bottom:auto;top:15cqh}#etk .baslik.ust b{font-size:min(calc(118cqw / var(--n,12)),12cqh,110px)}
#etkc{position:absolute;left:50%;top:max(82px,12.5%);transform:translateX(-50%);display:flex;align-items:center;gap:7px;padding:6px 13px 5px;border-radius:99px;background:#0d2138c9;font-weight:700;font-size:15px;white-space:nowrap}#etkc svg{width:17px;height:17px;flex:none}
#kok.dok #etkc{top:64px;font-size:13px;padding:4px 10px 3px}
#etko{position:absolute;left:50%;top:60%;transform:translateX(-50%);display:grid;justify-items:center;gap:8px}#etko div{display:grid;grid-template-columns:128px auto;align-items:center;gap:12px;min-width:270px;padding:7px 18px 6px 9px;border-radius:12px;text-align:left;background:linear-gradient(90deg,color-mix(in srgb,var(--r) 62%,#0d2138),#0d2138ee 70%);box-shadow:0 8px 26px #0007;animation:etko 3.1s both}#etko .sr{width:128px;height:56px;background-size:800% 1000%}#etko img{width:74px;height:auto;justify-self:center}#etko b{display:block;font-size:19px;font-weight:900}#etko small{font-size:14px;opacity:.92}#etko i.p{font:900 25px/1 Overpass,sans-serif;justify-self:center;color:#ffe08a}@keyframes etko{0%{opacity:0;transform:translateY(20px) scale(.8)}9%{opacity:1;transform:scale(1.06)}14%,82%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-14px)}}
#kok.dok #etko{top:auto;bottom:34%}#kok.dok #etko div{grid-template-columns:92px auto;min-width:0;padding:4px 12px 3px 6px}#kok.dok #etko .sr{width:92px;height:40px}
body.sinema #hud,body.sinema #menu,body.sinema #dk,body.sinema #al,body.sinema #harita,body.sinema #tablo,body.sinema #fade,body.sinema #durbun{opacity:0!important;pointer-events:none!important}body.sinema #menu *{pointer-events:none!important}
@media(prefers-reduced-motion:reduce){#etk .bant,#etk .baslik{transition-duration:.01s}}`;
  document.head.append(st);
  const kok = el('div');
  kok.id = 'etk';
  kok.setAttribute('aria-live', 'polite');
  const kara = el('div', 'kara');
  const baslik = el('div', 'baslik');
  kok.append(el('div', 'bant u'), el('div', 'bant a'), kara, baslik);
  document.getElementById('kok').append(kok);
  const cip = el('div');
  cip.id = 'etkc';
  cip.hidden = true;
  cip.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="#dff0ff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M12 6 9.5 3.6M12 6l2.5-2.4M12 18l-2.5 2.4M12 18l2.5 2.4M6.9 9 3.6 9.700M6.9 9 6 5.700M17.100 15l3.300-.7M17.100 15l.9 3.300M6.900 15l-3.300-.7M6.900 15 6 18.300M17.100 9l3.300.7M17.100 9l.9-3.300"/></svg><span></span>';
  const odulE = el('div');
  odulE.id = 'etko';
  document.getElementById('hud').append(cip, odulE);
  const cipYaz = (t) => {
    cip.hidden = !t;
    if (t && cip.lastChild.textContent !== t) cip.lastChild.textContent = t;
  };
  let yaziK = '';
  /* Büyük yazı: [üst satır, alt satır, yukarıda mı] ya da null */
  const yaz = (y) => {
    const k = y ? y.join('|') : '';
    if (k === yaziK) return;
    yaziK = k;
    if (y) {
      baslik.style.setProperty('--n', Math.max(10, y[0].length)); // uzun yazı küçülür, hep tek satır
      baslik.replaceChildren(el('b', '', y[0]), ...(y[1] ? [el('span', '', y[1])] : []));
      baslik.classList.toggle('ust', !!y[2]);
      baslik.classList.remove('g');
      baslik.offsetWidth;
    }
    baslik.classList.toggle('g', !!y);
  };
  const sureYaz = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

  /* ---------- sahne ---------- */
  let S = null; // kurulu parçalar: { W, kar, agac, patlama, fisek }
  let ses = null;
  let sonNo = '';
  let bitti = false; // hata olunca etkinlik kendini kapatır, oyun sürer
  let oldu = new Set(); // çalınmış sesler, gösterilmiş yazılar
  const FISEK = [
    [12.25, -19, 27, -38, '#ffcf4a', 12], [12.7, 21, 32, -42, '#ff3b46', 14], [13.15, -7, 39, -52, '#4aa8ff', 15], [13.6, 33, 26, -36, '#7dff9a', 11],
    [14.0, -33, 34, -44, '#ff6ad0', 13], [14.45, 10, 41, -50, '#ffd24a', 16], [14.9, -20, 30, -34, '#ffffff', 12], [15.3, 26, 38, -46, '#ff9a3c', 14],
    [15.7, -4, 33, -40, '#ff3b46', 13], [16.2, -30, 38, -50, '#4aa8ff', 14], [16.7, 18, 31, -38, '#ffcf4a', 13],
  ];
  /* havai fişekler o çekimin baktığı yönde patlar */
  const fisekler = (aci) => FISEK.map(([t, x, y, z, ...kalan]) => [t, ...tasi([x, y, z], aci), ...kalan]);
  const ekle = (x) => x.l.forEach((m) => KH.g.scene.add(m));
  const cikar = (x) => x?.l.forEach((m) => (KH.g.scene.remove(m), m.geometry.dispose(), m.material.dispose()));

  const sureler = {}; // kurulumların süresi (ms), denemelerde bakılır
  const olc = (ad, f) => {
    const b = performance.now();
    const x = f();
    sureler[ad] = Math.round(performance.now() - b);
    return x;
  };
  function kur() {
    S = { W: KH.W, kar: olc('kar', () => karYap(KH, DUSUK)), golge: false };
  }
  function sok() {
    if (!S) return;
    const ayni = S.W === KH.W;
    S.kar.birak(ayni);
    if (S.agac) {
      S.agac.grup.removeFromParent();
      S.agac.birak();
      for (const b of S.kutular || []) {
        const i = KH.ph.b.indexOf(b);
        if (i >= 0) KH.ph.b.splice(i, 1);
      }
      if (S.golge && ayni) KH.g.bakeStatic(KH.W.root, null, KH.W.kutu);
    }
    cikar(S.patlama);
    cikar(S.fisek);
    noelSok();
    S = null;
  }
  /* Çekimlerde Noel Baba'ya ve karambite ön ışık (oyunun namlu ışığını ödünç alır) */
  function vur(g, x = 0, y = 0, z = 0) {
    if (!g && !S?.isik) return;
    if (S) S.isik = g;
    KH.U.uFlP.value[0].set(x, y, z);
    KH.U.uFlC.value[0].set(g, g * 0.86, g * 0.68);
  }
  /* Perde karayken bir kez çiz: dokular ve programlar ekran kartına gitsin, sinematiğin ortasında takılmasın */
  let geri = null;
  function isit(l) {
    geri = [];
    for (const o of l) {
      o.visible = true;
      o.traverse((m) => m.isMesh && m.frustumCulled && ((m.frustumCulled = false), geri.push(m)));
    }
  }
  function noelSok() {
    const n = S?.noel;
    if (!n) return;
    S.noel = null;
    n.kizak.birak();
    n.hediye.birak();
    n.altin.birak();
    n.karambit.removeFromParent();
    n.hale.removeFromParent();
    cikar(n.konfeti);
    cikar(n.puf);
    cikar(n.fisek);
    vur(0);
  }
  function noelKur(no) {
    if (S.noel) return;
    const n = (S.noel = {
      kizak: olc('kizak', () => kizakYap(KH)),
      hediye: olc('hediye', () => hediyeYap(KH, hediyeListe(no, KH.ph, kizakYolu), kizakYolu)),
      konfeti: konfeti(KH),
      altin: olc('altin', () => altinKutu(KH)),
      karambit: olc('karambit', () => karambitYap(KH, KARAMBIT)),
      hale: haleYap(KH, 5.2, [2.0, 1.25, 0.5], -0.9),
      alt: altinYeri(),
      puf: karPatlamasi(KH, altinYeri(), DUSUK ? 90 : 160),
      fisek: havaiFisek(KH, fisekler(yeri().v[4]), DUSUK),
      hazir: false,
      isit: 2,
    });
    KH.g.scene.add(n.kizak.kok, n.hediye.kok, n.altin.kok, n.karambit, n.hale);
    ekle(n.konfeti);
    ekle(n.puf);
    ekle(n.fisek);
    for (const i of odul.vurulan(no)) n.hediye.alinan.add(i);
    n.altin.kok.visible = n.karambit.visible = n.hale.visible = false;
    const parca = [n.kizak.kok, n.hediye.kok, n.altin.kok, n.karambit, n.hale, ...n.konfeti.l, ...n.puf.l, ...n.fisek.l];
    Promise.all(parca.map((o) => KH.g.r.compileAsync(o, KH.g.cam, KH.g.scene).catch(() => {}))).then(() => (n.hazir = true));
    setTimeout(() => (n.hazir = true), 1500);
  }
  function agacKur() {
    if (S.agac) return;
    S.agac = olc('agac', () => agacYap(KH, DUSUK));
    S.patlama = karPatlamasi(KH, [yeri().x, yeri().z], DUSUK ? 380 : 800);
    S.fisek = havaiFisek(KH, fisekler(yeri().a[4]), DUSUK);
    ekle(S.patlama);
    ekle(S.fisek);
    KH.g.scene.add(S.agac.grup);
    KH.g.r.compileAsync(S.agac.grup, KH.g.cam, KH.g.scene).catch(() => {});
    S.agac.grup.visible = false;
    S.isit = 2;
  }
  /* Ağaç yerine oturdu: gölgesi kasabaya işlensin, gövdesi mermiyi durdursun */
  function agacOtur() {
    if (S.golge) return;
    S.golge = true;
    S.agac.kur({ t: 0 });
    KH.W.root.add(S.agac.grup);
    KH.g.scene.updateMatrixWorld(true);
    olc('golge', () => KH.g.bakeStatic(KH.W.root, null, KH.W.kutu));
    const b = { x: yeri().x, y: yeri().y + 8.2, z: yeri().z, hx: 0.34, hy: 7.4, hz: 0.34, c: 1, s: 0, m: 'ahsap', rad: 0.5 };
    KH.ph.b.push(b);
    S.kutular = [b];
  }

  /* ---------- saat ---------- */
  /* yil, noel: başlayalı geçen saniye, yoksa -1. sin: süren sinematiğin adı, st: onun saniyesi */
  function an() {
    const d = D.durum();
    const o = { ...d, sin: '', st: 0 };
    if (bitti) return { ...o, yil: -1, noel: -1 };
    if (d.yil >= BIRIKME && d.yil < BIRIKME + AGAC_SURE) (o.sin = 'agac'), (o.st = d.yil - BIRIKME);
    else if (d.noel >= 0 && d.noel < GIRIS) (o.sin = 'gelis'), (o.st = d.noel);
    else if (d.noel >= SONB && d.noel < NOEL) (o.sin = 'veda'), (o.st = d.noel - SONB);
    return o;
  }
  let gor = ''; // bu sinematik bu ekranda gösteriliyor mu: 'agac:evet', 'agac:hayir'
  const menuBos = () => K.mod !== 'menu' || (!K.kol?.ortulu && KH.mac.hal === 'bos' && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName) && document.getElementById('hediye')?.hidden !== false);
  const bir = (ad, t, bas, f) => {
    if (t < bas || oldu.has(ad)) return;
    oldu.add(ad);
    if (t < bas + 1.2) f();
  };

  /* ---------- sinematikler ---------- */
  function agacSinema(t, k) {
    const s = ses;
    bir('a0', t, 0.2, () => s?.cal('buyu', { v: 0.32, wet: 0.5 }));
    bir('a1', t, CARPMA - 4, () => s?.cal('islik', { v: 0.75 }));
    bir('a2', t, CARPMA, () => (s?.cal('gum', { v: 1, wet: 0.5 }), s?.cal('cinla', { v: 0.55, wet: 0.5 })));
    for (let i = 0; i < 13; i++) bir('c' + i, t, 8.75 + i * 0.245, () => s?.cal('canN', { v: 0.3, r: Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][i] / 12) / 2, wet: 0.35 }));
    bir('a3', t, 12, () => (s?.cal('gum', { v: 0.35, r: 1.7 }), s?.muzik({ tekrar: 1, v: 0.36 })));
    FISEK.forEach((f, i) => bir('f' + i, t, f[0], () => s?.cal('havai', { v: 0.36, r: 0.8 + (i % 3) * 0.14, wet: 0.5 })));
    if (!k) return;
    yaz(t > 12.5 && t < 16.4 ? ['MUTLU YILLAR', `${D.yeniYil} hoş geldin!`] : null);
  }

  function gelisSinema(t, k) {
    const s = ses;
    bir('n0', t, 0.6, () => s?.cal('hoho', { v: 0.26, wet: 0.8, lp: 1500 }));
    bir('n1', t, 3.9, () => s?.muzik({ tekrar: 1, v: 0.38 }));
    bir('n2', t, 6.7, () => s?.cal('hoho', { v: 1, wet: 0.25 }));
    bir('n3', t, 10.7, () => s?.cal('buyu', { v: 0.4, r: 1.25, wet: 0.4 }));
    if (!k) return;
    yaz(t > 0.9 && t < 4 ? ['NOEL BABA GELİYOR', ''] : t > 12.6 && t < 15.6 ? ['HEDİYELERİ VUR!', 'İçinden çıkan senin olur'] : null);
  }
  function vedaSinema(t, k) {
    const s = ses;
    bir('v0', t, 0.2, () => s?.muzik({ tekrar: 1, v: 0.26 }));
    bir('v1', t, 1.9, () => s?.cal('hoho', { v: 0.95, wet: 0.25 }));
    bir('v2', t, 4.3, () => s?.cal('islik', { v: 0.34, r: 3 }));
    bir('v3', t, 5.6, () => (s?.cal('gum', { v: 0.5, r: 1.6, wet: 0.3 }), s?.cal('cinla', { v: 0.3 })));
    for (let i = 0; i < 9; i++) bir('w' + i, t, 6.9 + i * 0.12, () => s?.cal('zilN', { v: 0.2 + 0.03 * i, r: 1 + i * 0.03 }));
    bir('v4', t, 8, () => (s?.cal('patla', { v: 0.6 }), s?.cal('buyu', { v: 0.95, wet: 0.5 })));
    bir('v5', t, 9.2, () => (s?.cal('gum', { v: 0.3, r: 2.2 }), s?.muzik({ tekrar: 1, v: 0.4 })));
    bir('v6', t, 12.9, () => s?.cal('hoho', { v: 0.7, wet: 0.7 }));
    if (!k) return;
    yaz(t > 9 && t < 12.4 ? ['YILBAŞI KARAMBİTİ', 'Noel Baba’dan herkese hediye!'] : t > 13 && t < 15.4 ? ['MUTLU YILLAR', ''] : null);
  }

  /* ---------- ödüller (finaldeki karambiti yonetim.kaynak.js verir) ---------- */
  const odul = {
    ad: 'kumhatti-etkinlik-odul', // { no: etkinliğin kimliği, v: vurulan hediyeler, s: çıkan skin ve kasa sayısı }
    d: null,
    oku(no) {
      if (this.d?.no === no) return this.d;
      let o = null;
      try {
        o = JSON.parse(localStorage.getItem(this.ad));
      } catch {}
      return (this.d = o?.no === no && Array.isArray(o.v) ? o : { no, v: [], s: 0 });
    },
    yaz() {
      try {
        localStorage.setItem(this.ad, JSON.stringify(this.d));
      } catch {}
    },
    vurulan(no) {
      return this.oku(no).v;
    },
    goster(renk, resim, ad, alt) {
      const k = el('div');
      k.style.setProperty('--r', renk);
      const y = el('span');
      y.append(el('b', '', ad), el('small', '', alt));
      k.append(resim, y);
      odulE.append(k);
      while (odulE.children.length > 2) odulE.firstChild.remove();
      setTimeout(() => k.remove(), 3050);
    },
    /* i numaralı hediye vuruldu */
    ver(i, a) {
      const o = this.oku(a.no);
      if (o.v.includes(i)) return;
      o.v.push(i);
      const r = Math.random();
      const kayitsiz = a.dene;
      if (r < 0.54 && o.s < EN_COK) {
        const z = Math.random();
        const n = z < 0.5 ? 0 : z < 0.8 ? 1 : z < 0.95 ? 2 : 3;
        const no = KASA * 80 + [0, 40, 60, 72][n] + Math.floor(Math.random() * [40, 20, 12, 7][n]);
        const b = K.skinBilgi(no);
        o.s++;
        if (!kayitsiz) KH.kayit.ekle(no);
        this.goster(K.nadir[n].renk, K.kol.res(b), b.ad, `${b.tam.split(' | ')[0]}, ${K.nadir[n].ad.toLocaleLowerCase('tr-TR')}`);
        ses?.cal(n > 1 ? 'buyu' : 'patla', { v: n > 1 ? 0.5 : 0.01, r: 1.3 });
      } else if (r < 0.78 && o.s < EN_COK) {
        o.s++;
        if (!kayitsiz) window.KH_KASA_EKLE?.(KASA);
        const g = el('img');
        g.src = K.resim(`kasa_${K.kasalar[KASA].id}.webp`);
        g.alt = '';
        this.goster('#c4202c', g, 'Yılbaşı kasası', 'Kasalar sayfasında ücretsiz aç');
      } else {
        const p = [500, 750, 1000, 1500][Math.floor(Math.random() * 4)];
        if (!kayitsiz) KH.kayit.para += p;
        this.goster('#d9a02c', el('i', 'p', '$'), `$${p.toLocaleString('tr-TR')}`, 'Cüzdanına eklendi');
      }
      if (!kayitsiz) this.yaz();
    },
  };

  function kameraKoy(k) {
    const c = KH.g.cam;
    c.position.set(...k.p);
    c.up.set(0, 1, 0);
    c.lookAt(...k.h);
    if (k.r) c.rotateZ(k.r);
    if (Math.abs(c.fov - k.f) > 0.01) {
      c.fov = k.f;
      c.updateProjectionMatrix();
    }
    c.updateMatrixWorld();
  }

  /* ---------- her karede ---------- */
  function kare(dt) {
    const a = an();
    // sesler etkinlik başlamadan hazırlanır
    if (!ses && !bitti && KH.au?.buf) ses = sesYap(KH.au);
    if (a.yil < 0 && a.noel < 0) {
      if (S) sok();
      if (kok.classList.contains('ac') || yaziK || !cip.hidden) bitir();
      return;
    }
    if (a.no !== sonNo) {
      if (gor) bitir(); // süren sinematik başka bir etkinlikle kesildi
      sonNo = a.no;
      oldu = new Set();
    }
    if (S && S.W !== KH.W) sok();
    if (!S) kur();
    if (geri) for (const m of geri) m.frustumCulled = true;
    geri = null;
    const px = (KH.g.H || 720) / (2 * Math.tan((KH.g.cam.fov * Math.PI) / 360));

    /* kar */
    const y = a.yil;
    // NOEL kar etkinliği olmadan başlarsa gece, sinematiğin kararan ilk yarım saniyesinde iner
    const kapanma = Math.max(y >= 0 ? yum(0, 26, y) : 0, a.noel >= 0 ? yum(0, 0.45, a.noel) : 0);
    const yog = Math.max(y >= 0 ? yum(3, 45, y) * (y > BIRIKME + AGAC_SURE ? 0.6 : 1) : 0, a.noel >= 0 ? 0.45 * yum(0, 12, a.noel) : 0);
    const ortu = y >= 0 ? Math.pow(kis((y - 12) / (BIRIKME - 14)), 0.85) : 0;
    const aksam = Math.max(y >= 0 ? yum(45, BIRIKME - 20, y) : 0, a.noel >= 0 ? yum(0, 0.45, a.noel) : 0);
    S.kar.guncelle(kapanma, aksam, yog, ortu, Math.max(y, a.noel));
    ses?.ruzgar(yog * 0.1 * (K.mod === 'menu' ? 0.4 : 1));

    /* ağaç */
    const gece = KH.W.gece;
    // ağacı kurmak zayıf telefonda bir an sürer: raunt arasında, menüde ya da oyuncu ölüyken kurulur; fırsat çıkmazsa son 25 saniyede
    if (!S.agac && (y >= BIRIKME - 25 || (y > 8 && (K.mod === 'menu' || !KH.P.alive || (KH.G.mac() && KH.mac.d?.p !== 'o'))))) agacKur();
    if (S.agac) {
      const t = y - BIRIKME;
      S.agac.grup.visible = t >= 0.8;
      S.agac.olcek(px, gece);
      if (t < AGAC_SURE) {
        if (S.agac.grup.visible) S.agac.kur({ ...agacHali(t), t: y });
        if (t > CARPMA + 1.4) agacOtur();
      } else {
        agacOtur();
        S.agac.kur({ t: y });
      }
      const w = KH.W.amb(KH.g.cam.position);
      w.multiplyScalar(1.1).addScalar(0.02);
      S.patlama.kur(t - CARPMA, px, w);
      S.fisek.kur(t, px);
      // önceki dünyadan kalan gölge haritası yeniden pişmiş olabilir (görüntü kalitesi değişince): ağaç kökte olduğu için içindedir
    }

    /* NOEL */
    const n = a.noel;
    if (n >= 0) {
      noelKur(a.no);
      const N = S.noel;
      const t = n;
      const v = t - SONB;
      const kos = v < 0 ? 1 : 1 - 0.75 * yum(2, 4, v) * (1 - yum(11.5, 12.8, v));
      const el_ = t > 5.6 && t < 8.6 ? yum(5.6, 6, t) * (1 - yum(8.2, 8.6, t)) : v > 1.6 && v < 5 ? yum(1.6, 2.1, v) + yum(2.7, 3.3, v) * (1 - yum(4.2, 4.6, v)) * 1 - yum(4.4, 4.9, v) : v > 12.6 ? yum(12.6, 13, v) : v < 0 && t > GIRIS ? yum(0.35, 0.6, sin(t * 0.33)) : 0;
      N.kizak.kur(kizakYolu, t, { kos, el: el_, px, bak: t > 5.4 && t < 9 ? -yum(5.4, 6, t) : v > 1.5 && v < 4 ? -0.8 : 0, toz: v > 2 && v < 12 ? 0.25 : 1 });
      const uz = N.kizak.kizak.position.distanceTo(KH.g.cam.position);
      if (ses) ses.zil(t, 0.42 / (1 + uz / 15));
      if (!a.sin && uz < 26) bir('h' + Math.floor(t / 24), t, 0, () => 0);
      N.hediye.kur(t, px, gece);
      N.konfeti.kur(t, px, gece ? 0.5 : 1.1);
      N.altin.kok.visible = N.karambit.visible = N.hale.visible = v > 2.85;
      if (v > 2.85) {
        /* altın kutu elden çıkar, yere düşer, açılır, karambit yükselir */
        const e = N.kizak.yer(-0.6, ara(1.75, 2.06, yum(2.85, 3.4, v)), ara(-0.5, -0.05, yum(2.85, 3.4, v)));
        const s = kis((v - 4.35) / 1.3);
        const yer = s <= 0 ? e : [ara(e[0], N.alt[0], s), ara(e[1], N.alt.y, s * s), ara(e[2], N.alt[1], s)];
        const zip = v > 5.65 ? 0.24 * Math.abs(sin((v - 5.65) * 11)) * Math.exp(-(v - 5.65) * 6) : 0;
        N.altin.kok.visible = true;
        N.altin.kur(yer[0], yer[1] + zip, yer[2], 0.5 + (1 - s) * (v > 4.35 ? 5 : 0), t, yum(6.7, 7.9, v) * (v < 8 ? 1 : 0), kis((v - 8) / 0.85));
        N.altin.kok.scale.setScalar(ara(0.42 * yum(2.85, 3.2, v), 1, yum(0, 0.5, s)));
        S.altinY = yer;
        const c = yum(8.05, 9.6, v);
        N.karambit.visible = N.hale.visible = v > 8;
        N.karambit.position.set(N.alt[0], N.alt.y + ara(0.2, 1.72, c) + 0.05 * sin(t * 1.8), N.alt[1]);
        N.karambit.rotation.set(0.18 * sin(t * 1.1), 1.1 + (v - 8) * 1.75 + 3 * (1 - akis(8, 10, v)), 0.32, 'YXZ');
        N.karambit.scale.setScalar(6.6 * ara(0.25, 1, c));
        N.hale.position.copy(N.karambit.position);
        N.hale.guncelle(0.55 * yum(8, 8.4, v), t);
      }
      const w = KH.W.amb(KH.g.cam.position).multiplyScalar(1.1).addScalar(0.02);
      N.puf.kur(v > 0 ? (v - 5.65) * 1.6 : -1, px * 0.5, w);
      N.fisek.kur(v - 0.6, px);
      FISEK.forEach((f, i) => bir('vf' + i, v - 0.6, f[0], () => ses?.cal('havai', { v: 0.34, r: 0.8 + (i % 3) * 0.14, wet: 0.5 })));
      const g = gece ? 0.55 : 1;
      if (gor.endsWith('evet') && t > 6.4 && t < 9) vur(17 * g, ...N.kizak.yer(-2.2, 2.5, 2.3));
      else if (gor.endsWith('evet') && v > 1.7 && v < 4.6) vur(17 * g, ...N.kizak.yer(-2.1, 2.4, 2.2));
      else if (v > 8.2 && v < 12.6) {
        const c = KH.g.cam.position;
        vur(15 * g * yum(8.2, 9, v), ara(N.alt[0], c.x, 0.62), N.alt.y + 2.3, ara(N.alt[1], c.z, 0.62));
      } else vur(0);
      // vurmaya yetecek mermi hep olsun
      if (K.mod !== 'menu' && !a.sin && (S.mermi || 0) < performance.now()) {
        S.mermi = performance.now() + 700;
        KH.WPN.forEach((q, i) => {
          const m = KH.P.w?.[i];
          if (m && q.mag) m.r = Math.max(m.r, q.mag * 2);
        });
      }
    } else if (S.noel) noelSok();

    /* sinematik */
    if (a.sin) {
      if (!gor.startsWith(a.sin)) {
        const izle = a.st < (a.sin === 'agac' ? 2.5 : 3.2) && menuBos();
        gor = `${a.sin}:${izle ? 'evet' : 'hayir'}`;
        if (izle) {
          KH.ui.kapat?.(true);
          document.body.classList.add('sinema');
          kok.classList.add('ac');
        }
      }
      const izle = gor.endsWith('evet');
      if (a.sin === 'agac') {
        agacSinema(a.st, izle);
        if (izle) {
          kameraKoy(agacKamera(a.st));
          const ilk = a.st < 0.8 && S.isit-- > 0;
          if (ilk) isit([S.agac.grup]);
          kara.style.opacity = ilk ? 1 : kararma(a.st, AGAC_SURE);
        }
      } else {
        const N = S.noel;
        const gel = a.sin === 'gelis';
        (gel ? gelisSinema : vedaSinema)(a.st, izle);
        if (izle) {
          const h = gel ? N.hediye.yer(0, a.noel) : S.altinY || N.kizak.yer(0, 1.5, 0);
          kameraKoy((gel ? gelisKamera : vedaKamera)(a.st, N.kizak.yer, h));
          const ilk = a.st < 2 && N.isit-- > 0;
          if (ilk) {
            const c = KH.g.cam;
            const o = new T.Vector3(0, 0, -7).applyQuaternion(c.quaternion).add(c.position);
            for (const m of [N.altin.kok, N.karambit, N.hale]) m.position.copy(o);
            N.hediye.isit(o);
            isit([N.altin.kok, N.karambit, N.hale]);
          }
          kara.style.opacity = ilk ? 1 : Math.max(kararma(a.st, gel ? GIRIS : SON), N.hazir ? 0 : 1);
        }
      }
    } else if (gor) bitir();
    // 1: sinematik, herkes durur. 2: hediye zamanı, herkes serbest.
    const dur = a.sin ? 1 : n >= 0 ? 2 : 0;
    if (dur) KH.G.buz = dur === 1;
    else if (S.dur) KH.G.buz = KH.G.mac() && KH.mac.d?.p === 'h';
    S.dur = dur;

    /* yazılar */
    if (n >= GIRIS && n < SONB && !a.sin) {
      const k = odul.oku(a.no).v.length;
      const h = `Hediyen: ${k}`;
      yaz(null);
      cipYaz(K.mod === 'menu' ? '' : KH.G.mac() ? h : `Hediye zamanı ${sureYaz(SONB - n)}, ${h.toLowerCase()}`);
      bir('m0', n, GIRIS + 0.6, () => K.mod !== 'menu' && K.say('Hediyeleri vur!', 3.5, true));
      bir('m1', n, SONB - 10, () => K.mod !== 'menu' && K.say('Son 10 saniye!', 3, true));
    } else if (y >= 0 && n < 0 && !a.sin) {
      bir('y0', y, 0.3, () => (ses?.muzik({ tekrar: 1, v: 0.22, hiz: 190 }), (S.duyuru = performance.now() + 6500)));
      bir('y1', y, BIRIKME - 60, () => K.mod !== 'menu' && K.say('Bir dakika sonra meydana bak', 4, true));
      bir('y2', y, BIRIKME - 11, () => K.mod !== 'menu' && K.say('Gökyüzüne bak!', 8, true));
      for (let i = 1; i < 6; i++) bir('g' + i, y, BIRIKME - i, () => ses?.cal('canN', { v: 0.35, r: i === 1 ? 1.5 : 1 }));
      const duyuru = performance.now() < (S.duyuru || 0);
      yaz(duyuru ? ['YILBAŞI ETKİNLİĞİ', 'Kar başladı. Beş dakika sonra gökyüzüne bak!', true] : null);
      cipYaz(!duyuru && y < BIRIKME && K.mod !== 'menu' ? `Kar birikiyor ${sureYaz(BIRIKME - y)}` : '');
    } else cipYaz('');
  }
  function bitir() {
    gor = '';
    yaz(null);
    cipYaz('');
    kara.style.opacity = 0;
    kok.classList.remove('ac');
    document.body.classList.remove('sinema');
    if (an().yil < 0 && an().noel < 0) ses?.sus();
  }

  window.KH_ETK = {
    kare(dt) {
      try {
        kare(dt);
      } catch (e) {
        console.error('etkinlik', e);
        bitti = true;
        try {
          sok();
        } catch {}
        bitir();
        KH.G.buz = KH.mac.d?.p === 'h';
      }
    },
    /* Bu ekranda sinematik oynuyor: kamera etkinlikte */
    get sinema() {
      return gor.endsWith('evet');
    },
    /* Maçın saatleri beklesin */
    get bekle() {
      return !!an().sin;
    },
    /* Kimse yaralanmaz */
    get ateskes() {
      const a = an();
      return !!a.sin || a.noel >= 0;
    },
    /* NOEL sürüyor: maç hazırlık aşamasında bekler */
    get hediye() {
      return an().noel >= 0;
    },
    get kalan() {
      const a = an();
      return a.noel >= 0 ? NOEL - a.noel : 0;
    },
    get kalanHediye() {
      const a = an();
      return a.noel >= 0 ? Math.max(0, SONB - a.noel) : 0;
    },
      /* Atış bir hediyeye değdi mi (oyun/main.js, trace) */
    isin(o, d, en) {
      const a = an();
      if (!S?.noel || a.sin || a.noel < 0) return null;
      const c = S.noel.hediye.isin(o, d, en);
      if (!c) return null;
      S.noel.hediye.alinan.add(c.h.i);
      S.noel.hediye.kur(a.noel, 800, KH.W.gece);
      S.noel.konfeti.at(c.x, c.y, c.z, a.noel);
      ses?.cal('patla', { v: 0.6, rj: 0.05 });
      odul.ver(c.h.i, a);
      K.hitmark(false, true);
      return { t: c.t, p: new T.Vector3(c.x, c.y, c.z), n: d.clone().negate(), mat: 'kumas' };
    },
    /* Karda adım sesi: üstü açık yerlerde */
    adim(p) {
      return S && KH.U.uKar.value.x > 0.4 && KH.au?.B.kar && !KH.ph.ray({ x: p.x, y: p.y + 1.9, z: p.z }, { x: 0.01, y: 1, z: 0.01 }, 9) ? 'kar' : '';
    },
    get hata() {
      return bitti;
    },
    // denemeler için
    get ic() {
      return { S, an: an(), gor, odul, sureler, kam: { agacKamera, gelisKamera, vedaKamera, kizakYolu, altinYeri }, yer: yeri() };
    },
  };
})();
