/*
 * Etkinlikler: YILBAŞI (kar, 5 dakika sonra gökten düşen dev ağaç) ve NOEL (Noel Baba, vurulan hediyeler, herkese karambit).
 *
 * Bu dosya yalnızca bir etkinlik başlayınca iner (yonetim.kaynak.js başlatır, durdurur ve saati tutar: KH_ETKINLIK).
 * Oyun her karede KH_ETK.kare(dt) çağırır. Görünen her şey etkinliğin başından beri geçen saniyeden hesaplanır,
 * bu yüzden aynı maçtaki herkes ağacı aynı anda düşerken görür ve sonradan giren de doğru yerden devam eder.
 */
import { agacYap, YER } from './etkinlik/agac.js';
import { karYap } from './etkinlik/kar.js';
import { havaiFisek, karPatlamasi } from './etkinlik/parcacik.js';
import { sesYap } from './etkinlik/ses.js';
import { AGAC_SURE, agacHali, agacKamera, CARPMA, kararma } from './etkinlik/sinema.js';
import { kis, yum } from './etkinlik/yardim.js';

(() => {
  const KH = window.KH;
  const K = KH.K;
  const D = window.KH_ETKINLIK;
  const T = KH.THREE;
  const DUSUK = !!window.KH_K || KH.g.q === 'dusuk';
  const BIRIKME = D.BIRIKME; // karın yeri tamamen örtmesi ve ağacın gelişi (sn)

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
#etk .bant{position:absolute;left:0;right:0;height:10.5vh;background:#05080d;transition:transform .8s cubic-bezier(.6,0,.2,1)}#etk .bant.u{top:0;transform:translateY(-101%)}#etk .bant.a{bottom:0;transform:translateY(101%)}#etk.ac .bant{transform:none}
#etk .kara{position:absolute;inset:0;background:#05080d;opacity:0}
#etk .baslik{position:absolute;left:4vw;right:4vw;bottom:14vh;display:grid;justify-items:center;gap:.5vh;opacity:0;transform:translateY(14px) scale(.97);transition:opacity .5s,transform .9s cubic-bezier(.2,.9,.3,1)}#etk .baslik.g{opacity:1;transform:none}
#etk .baslik b{font-weight:900;font-size:min(10.5vw,17vh,170px);line-height:.92;letter-spacing:.02em;text-shadow:0 .03em 0 #7c0f1c,0 0 .35em #c4202ccc,0 .08em .3em #000c;-webkit-text-stroke:.012em #7c0f1c}
#etk .baslik span{font-weight:800;font-size:clamp(16px,min(3vw,5vh),40px);text-shadow:0 2px 10px #000d,0 0 3px #000}
#etk .baslik.ust{bottom:auto;top:15vh}#etk .baslik.ust b{font-size:min(7.4vw,12vh,110px)}
#etkc{position:absolute;left:50%;top:max(82px,12.5%);transform:translateX(-50%);display:flex;align-items:center;gap:7px;padding:6px 13px 5px;border-radius:99px;background:#0d2138c9;font-weight:700;font-size:15px;white-space:nowrap}#etkc svg{width:17px;height:17px;flex:none}
body.dokun #etkc{top:64px;font-size:13px;padding:4px 10px 3px}
body.sinema #hud,body.sinema #menu,body.sinema #dk,body.sinema #al,body.sinema #harita,body.sinema #tablo,body.sinema #fade,body.sinema #durbun{opacity:0!important;pointer-events:none!important}body.sinema #menu *{pointer-events:none!important}
@media(prefers-reduced-motion:reduce){#etk .bant,#etk .baslik{transition-duration:.01s}}`;
  document.head.append(st);
  const kok = el('div');
  kok.id = 'etk';
  kok.setAttribute('aria-live', 'polite');
  const kara = el('div', 'kara');
  const baslik = el('div', 'baslik');
  kok.append(el('div', 'bant u'), el('div', 'bant a'), kara, baslik);
  document.body.append(kok);
  const cip = el('div');
  cip.id = 'etkc';
  cip.hidden = true;
  cip.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="#dff0ff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M12 6 9.5 3.6M12 6l2.5-2.4M12 18l-2.5 2.4M12 18l2.5 2.4M6.9 9 3.6 9.700M6.9 9 6 5.700M17.100 15l3.300-.7M17.100 15l.9 3.300M6.900 15l-3.300-.7M6.900 15 6 18.300M17.100 9l3.300.7M17.100 9l.9-3.300"/></svg><span></span>';
  document.getElementById('hud').append(cip);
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
    [12.25, 14, 34, -26, '#ffcf4a', 13], [12.8, -16, 40, -22, '#ff3b46', 15], [13.35, 24, 44, -12, '#4aa8ff', 14], [13.9, 2, 48, -34, '#7dff9a', 16],
    [14.4, -28, 36, -6, '#ffd24a', 13], [14.9, 14, 40, -30, '#ff6ad0', 15], [15.4, -10, 50, -28, '#ffffff', 17], [16.1, 26, 38, -18, '#ff9a3c', 14],
  ];
  const ekle = (x) => x.l.forEach((m) => KH.g.scene.add(m));
  const cikar = (x) => x?.l.forEach((m) => (KH.g.scene.remove(m), m.geometry.dispose(), m.material.dispose()));

  function kur() {
    S = { W: KH.W, kar: karYap(KH, DUSUK), golge: false };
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
    S = null;
  }
  function agacKur() {
    if (S.agac) return;
    S.agac = agacYap(KH, DUSUK);
    S.patlama = karPatlamasi(KH, YER, DUSUK ? 380 : 800);
    S.fisek = havaiFisek(KH, FISEK, DUSUK);
    ekle(S.patlama);
    ekle(S.fisek);
    S.agac.grup.visible = false;
    KH.g.scene.add(S.agac.grup);
  }
  /* Ağaç yerine oturdu: gölgesi kasabaya işlensin, gövdesi mermiyi durdursun */
  function agacOtur() {
    if (S.golge) return;
    S.golge = true;
    S.agac.kur({ t: 0 });
    KH.W.root.add(S.agac.grup);
    KH.g.scene.updateMatrixWorld(true);
    KH.g.bakeStatic(KH.W.root, null, KH.W.kutu);
    const b = { x: YER[0], y: 8.2, z: YER[1], hx: 0.34, hy: 7.4, hz: 0.34, c: 1, s: 0, m: 'ahsap', rad: 0.5 };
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
    if (a.yil < 0 && a.noel < 0) {
      if (S) sok();
      if (kok.classList.contains('ac') || yaziK || !cip.hidden) bitir();
      return;
    }
    if (a.no !== sonNo) {
      sonNo = a.no;
      oldu = new Set();
      gor = '';
    }
    if (S && S.W !== KH.W) sok();
    if (!S) kur();
    if (!ses && KH.au?.buf) ses = sesYap(KH.au);
    const px = (KH.g.H || 720) / (2 * Math.tan((KH.g.cam.fov * Math.PI) / 360));

    /* kar */
    const y = a.yil;
    const kapanma = Math.max(y >= 0 ? yum(0, 26, y) : 0, a.noel >= 0 ? 0.55 * yum(0, 10, a.noel) : 0);
    const yog = Math.max(y >= 0 ? yum(3, 45, y) * (y > BIRIKME + AGAC_SURE ? 0.6 : 1) : 0, a.noel >= 0 ? 0.45 * yum(0, 12, a.noel) : 0);
    const ortu = y >= 0 ? Math.pow(kis((y - 12) / (BIRIKME - 14)), 0.85) : 0;
    S.kar.guncelle(kapanma, yog, ortu, Math.max(y, a.noel));
    ses?.ruzgar(yog * 0.1 * (K.mod === 'menu' ? 0.4 : 1));

    /* ağaç */
    const gece = KH.W.gece;
    if (y >= BIRIKME - 25) agacKur();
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

    /* sinematik */
    if (a.sin) {
      if (!gor.startsWith(a.sin)) {
        const izle = a.st < 2.5 && menuBos();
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
          kara.style.opacity = kararma(a.st, AGAC_SURE);
        }
      }
    } else if (gor) bitir();
    KH.G.buz = a.sin ? true : S.buzdu ? KH.mac.d?.p === 'h' && KH.G.mac() : KH.G.buz;
    S.buzdu = !!a.sin;

    /* yazılar */
    if (y >= 0 && !a.sin) {
      bir('y0', y, 0.3, () => (ses?.muzik({ tekrar: 1, v: 0.22, hiz: 190 }), (S.duyuru = performance.now() + 6500)));
      bir('y1', y, BIRIKME - 60, () => K.mod !== 'menu' && K.say('Bir dakika sonra meydana bak', 4, true));
      bir('y2', y, BIRIKME - 11, () => K.mod !== 'menu' && K.say('Gökyüzüne bak!', 8, true));
      for (let i = 1; i < 6; i++) bir('g' + i, y, BIRIKME - i, () => ses?.cal('canN', { v: 0.35, r: i === 1 ? 1.5 : 1 }));
      yaz(performance.now() < (S.duyuru || 0) ? ['YILBAŞI ETKİNLİĞİ', 'Kar başladı. Beş dakika sonra gökyüzüne bak!', true] : null);
      cipYaz(y < BIRIKME && K.mod !== 'menu' ? `Kar birikiyor ${sureYaz(BIRIKME - y)}` : '');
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
      return !!an().sin;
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
      return { S, an: an(), gor };
    },
  };
})();
