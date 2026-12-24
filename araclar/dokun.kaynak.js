/*
 * Kum Hattı dokunmatik kontroller.
 *
 * Telefonda ve tablette oyunun bütün tuşlarını ekrana taşır. Oyun kodunu değiştirmez:
 * hareketi KH.keys, bakışı ve ateşi KH.P, diğer işleri oyunun kendi tuş olayları üzerinden yapar.
 */
import './bellek.kaynak.js';

(() => {
  const dokunmatik = matchMedia('(pointer: coarse)').matches;
  const $ = (id) => document.getElementById(id);
  let acildi = false;

  // Dokunmatik ekranlı dizüstünde: ilk dokunuşta aç, fare kullanana karışma
  if (dokunmatik) hazirla();
  else addEventListener('touchstart', () => hazirla(), { once: true, passive: true });

  function hazirla() {
    if (acildi) return;
    acildi = true;
    window.KH_KILITSIZ = true;
    const bekle = setInterval(() => {
      if (!window.KH?.ready) return;
      clearInterval(bekle);
      kur();
    }, 200);
  }

  const S = {
    ates: '<circle cx="12" cy="12" r="6.5"/><path d="M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
    nisan: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
    zipla: '<path d="M12 20V5M5.5 11.5 12 5l6.5 6.5"/>',
    egil: '<path d="M12 4v15M5.5 12.5 12 19l6.5-6.5"/>',
    sarjor: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 3.5v5h-5"/>',
    duraklat: '<path d="M8 5v14M16 5v14"/>',
    sohbet: '<path d="M4 5h16v11H10l-4.5 4V16H4z"/>',
    isaret: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><path d="M12 7v4M12 13.4v.1"/>',
  };
  const simge = (ad) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${S[ad]}</svg>`;

  const STIL = `
#dk{position:fixed;inset:0;z-index:5;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;font:800 13px/1 Overpass,sans-serif;color:#f7f3e8;--sag:max(14px,env(safe-area-inset-right,0px));--sol:max(14px,env(safe-area-inset-left,0px));--alt:max(12px,env(safe-area-inset-bottom,0px));--ust:max(10px,env(safe-area-inset-top,0px))}
#dk[hidden],#dk [hidden]{display:none!important}
#dk button{position:absolute;display:grid;place-items:center;min-height:0;margin:0;padding:0;border-radius:50%;background:#0a142070;color:#f7f3e8;box-shadow:inset 0 0 0 1.5px #f7f3e885;touch-action:none;font:800 13px/1.05 Overpass,sans-serif;backdrop-filter:blur(2px)}
#dk button svg{width:54%;height:54%}#dk button.v{background:#e3c08cd9;color:#14202c}#dk button:active{transform:none}
#dk .ates{width:88px;height:88px;right:calc(var(--sag) + 26px);bottom:calc(var(--alt) + 34px);background:#d5402b8f;box-shadow:inset 0 0 0 2px #f7f3e8b0}
#dk .nisan{width:62px;height:62px;right:calc(var(--sag) + 2px);bottom:calc(var(--alt) + 140px)}
#dk .zipla{width:58px;height:58px;right:calc(var(--sag) + 128px);bottom:calc(var(--alt) + 2px)}
#dk .egil{width:54px;height:54px;right:calc(var(--sag) + 132px);bottom:calc(var(--alt) + 74px)}
#dk .sarjor{width:54px;height:54px;right:calc(var(--sag) + 82px);bottom:calc(var(--alt) + 136px)}
#dk .is{width:auto;height:58px;padding:5px 24px 0;border-radius:29px;font-size:19px;right:calc(var(--sag) + 206px);bottom:calc(var(--alt) + 84px);background:#e3c08cf0;color:#14202c;box-shadow:0 6px 18px #0007}
#dk .hap{border-radius:19px;height:38px;padding:4px 16px 0;width:auto;font-size:15px;position:static}
#dk .al{background:#e3c08cf0;color:#14202c;box-shadow:0 4px 14px #0006}
#dk .solust{position:absolute;left:calc(var(--sol) + 122px);top:var(--ust);display:flex;gap:8px}
#dk .sagust{position:absolute;right:var(--sag);top:var(--ust);display:flex;gap:8px}#dk .sagust button{position:static;width:40px;height:40px}
#dk .silahlar{position:absolute;left:50%;bottom:calc(var(--alt) + 50px);transform:translateX(-50%);display:flex;gap:6px}
#dk .silahlar button{position:static;border-radius:8px;height:34px;min-width:66px;padding:4px 10px 0;font-size:14px;white-space:nowrap}
#dk .cubuk{position:absolute;width:112px;height:112px;margin:-56px;border-radius:50%;background:#0a142052;box-shadow:inset 0 0 0 1.5px #f7f3e866;pointer-events:none;left:calc(var(--sol) + 92px);top:calc(100% - var(--alt) - 92px);opacity:.62}
#dk .cubuk.v{opacity:1}#dk .cubuk i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px;border-radius:50%;background:#f7f3e8b8;box-shadow:0 2px 10px #0006}#dk .cubuk.k i{background:#e3c08c}
#dk .sira{right:calc(var(--sag) + 20px);bottom:calc(var(--alt) + 30px);width:auto;height:52px;padding:5px 24px 0;border-radius:26px;font-size:17px}
#cevir{position:fixed;inset:0;z-index:30;display:grid;place-content:center;justify-items:center;gap:20px;padding:28px;text-align:center;background:#0a1420f2;color:#f7f3e8;font:800 24px/1.3 Overpass,sans-serif}#cevir[hidden]{display:none}
#cevir i{width:58px;height:96px;border:5px solid #e3c08c;border-radius:12px;animation:cevir 2.4s ease-in-out infinite}@keyframes cevir{0%,25%{transform:none}55%,85%{transform:rotate(-90deg)}100%{transform:none}}
/* gösterge telefona göre yeniden dizilir: solda çubuk, sağda düğmeler, altta ortada can ve mermi */
body.dokun #ip:has(>div[hidden]){display:none}body.dokun #kl{display:none!important}
body.dokun .sk kbd{display:none}body.dokun #hud .big1{font-size:27px}body.dokun .et{font-size:12px;margin-left:3px}
body.dokun .sol{left:auto;right:calc(50% + 34px);bottom:max(8px,env(safe-area-inset-bottom,0px));width:138px;text-align:right}body.dokun .sol .para{display:none}body.dokun #arw{white-space:nowrap}
body.dokun .sag{right:auto;left:calc(50% + 34px);bottom:max(8px,env(safe-area-inset-bottom,0px));text-align:left;white-space:nowrap}body.dokun #slot,body.dokun #wn{display:none}body.dokun #re{font-size:17px;margin-left:5px}
body.dokun #pc{bottom:max(6px,env(safe-area-inset-bottom,0px));width:44px;height:44px;font-size:15px;pointer-events:auto;z-index:6}
body.dokun #radar{width:108px;height:108px;top:max(10px,env(safe-area-inset-top,0px));left:max(12px,env(safe-area-inset-left,0px))}body.dokun #bol{width:108px;left:max(12px,env(safe-area-inset-left,0px));top:calc(max(10px,env(safe-area-inset-top,0px)) + 114px);font-size:13px}
body.dokun .ust{top:max(8px,env(safe-area-inset-top,0px));transform:translateX(-50%) scale(.82);transform-origin:50% 0}body.dokun .ust .tk span{display:none}
body.dokun #feed{top:calc(max(10px,env(safe-area-inset-top,0px)) + 50px);right:max(14px,env(safe-area-inset-right,0px));font-size:13px}
body.dokun #fps{left:134px;top:calc(max(10px,env(safe-area-inset-top,0px)) + 46px);font-size:12px}
body.dokun #kon{left:max(134px,calc(env(safe-area-inset-left,0px) + 134px));top:calc(max(10px,env(safe-area-inset-top,0px)) + 50px);bottom:auto;width:min(300px,38vw);font-size:13.5px;z-index:7}
body.dokun #msg{top:27%;font-size:17px}body.dokun #msg.big{font-size:28px;top:24%}body.dokun #rs{top:22%}body.dokun #unvan:not([hidden])~#rs{top:max(40%,158px)}body.dokun #rs h2{font-size:32px}body.dokun #rs p{font-size:16px}body.dokun #izl{bottom:64px;font-size:16px}
body.dokun #ip{top:64%}
@media(max-height:500px){
 body.dokun #menu{gap:8px;padding-block:8px}body.dokun #nav h1 img{width:124px;margin:-8px -4px -8px -8px}body.dokun #nav nav button{font-size:15.5px;padding:10px 10px 6px;min-height:40px}body.dokun .para{font-size:18px}
 body.dokun #oyna{grid-template-columns:minmax(0,230px) minmax(0,1fr) minmax(0,220px);gap:10px;height:100%;max-height:none}body.dokun #oyna .orta{grid-column:auto;order:0;gap:8px}body.dokun .pan{padding:12px;gap:8px;overflow:auto}
 body.dokun #haritalar{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-height:none}body.dokun .hk{min-height:0;padding:10px}body.dokun .hk b{font-size:17px}body.dokun .hk span{display:none}
 body.dokun #go{font-size:21px;padding:15px 14px 10px;min-height:0}body.dokun #go small{font-size:13px;margin-top:3px}body.dokun #ant{font-size:14.5px;padding:10px}body.dokun .soh{max-height:none}body.dokun .liste{flex:1 1 60px;min-height:40px;font-size:14px}body.dokun .kod{font-size:28px;padding-block:14px 8px}
 body.dokun button{padding-block:12px 8px;min-height:42px}body.dokun input[type=text]{min-height:42px;padding-block:10px 7px;font-size:16px}body.dokun #grp h2{font-size:18px}body.dokun .iki{gap:6px}body.dokun .iki button{padding-inline:12px;font-size:15px}
 body.dokun .alk{width:94vw;padding:10px 12px 14px;gap:8px}body.dokun .alk header h2{font-size:20px}body.dokun .alk header{position:sticky;top:-8px;background:#0b1725;z-index:2;padding-block:4px}body.dokun .sil{grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}body.dokun .alt{grid-template-columns:2fr 3.4fr;gap:8px 12px}body.dokun .alt .sil{grid-template-columns:repeat(2,minmax(0,1fr))}body.dokun .alt .zi{grid-template-columns:repeat(4,minmax(0,1fr))}
 body.dokun .sk{padding:7px 9px 6px}body.dokun .sk b{font-size:15px;flex-wrap:wrap;gap:0 6px}body.dokun .sk small{font-size:12px}body.dokun .bar4{display:none}body.dokun #al,body.dokun #sonuc{padding-block:8px}
 body.dokun #sonuc{gap:10px;place-content:start center}body.dokun #sonuc h2{font-size:28px}body.dokun .tb li{padding:6px 10px 3px;font-size:14px}body.dokun #ara{gap:10px}body.dokun #ara h2{font-size:28px}
 body.dokun .kasalar,body.dokun .mag{grid-template-columns:repeat(5,minmax(0,1fr));gap:9px}body.dokun .mr{padding:12px 0 8px}body.dokun .ks,body.dokun .mk{padding-inline:10px}body.dokun .ks b,body.dokun .mk b{font-size:15.5px}body.dokun .ks small,body.dokun .mk small{font-size:12.5px}body.dokun .mk button{font-size:14px;padding-inline:8px}
 body.dokun .svk{width:min(70vw,calc(56vh*98/43))}body.dokun .ibl h2{font-size:24px}body.dokun .ibl p{font-size:14px}body.dokun .ibl .yan{margin-top:6px}
}`;

  function kur() {
    const KH = window.KH;
    const K = KH.K;
    const P = KH.P;
    const kel = (e, c, h) => {
      const x = document.createElement(e);
      if (c) x.className = c;
      if (h) x.innerHTML = h;
      return x;
    };
    const st = document.createElement('style');
    st.textContent = STIL;
    document.head.append(st);
    document.body.classList.add('dokun');

    const dk = kel('div');
    dk.id = 'dk';
    dk.hidden = true;
    const dugme = (c, ad, ic, ana = dk) => {
      const b = kel('button', c, ic);
      b.type = 'button';
      b.setAttribute('aria-label', ad);
      ana.append(b);
      return b;
    };
    const cubuk = kel('div', 'cubuk', '<i></i>');
    dk.append(cubuk);
    const ates = dugme('ates', 'Ateş et', simge('ates'));
    const nisan = dugme('nisan', 'Nişan al', simge('nisan'));
    const zipla = dugme('zipla', 'Zıpla', simge('zipla'));
    const egil = dugme('egil', 'Eğil', simge('egil'));
    const sarjor = dugme('sarjor', 'Şarjör değiştir', simge('sarjor'));
    const is = dugme('is', 'Bomba', 'Kur');
    const sira = dugme('sira', 'Sonraki oyuncuyu izle', 'Sonraki oyuncu');
    const solust = kel('div', 'solust');
    const sagust = kel('div', 'sagust');
    const silahlar = kel('div', 'silahlar');
    dk.append(solust, sagust, silahlar);
    const al = dugme('hap al', 'Silah ve zırh al', 'Silah al', solust);
    const birak = dugme('hap', 'Bombayı bırak', 'Bombayı bırak', solust);
    const isaret = dugme('', 'Takıma yer işaretle', simge('isaret'), sagust);
    const sohbet = dugme('', 'Mesaj yaz', simge('sohbet'), sagust);
    const duraklat = dugme('', 'Duraklat ve ayarlar', simge('duraklat'), sagust);
    const slot = [1, 2, 3].map(() => dugme('', 'Silah', '', silahlar));
    // radar haritayı, skor levhası puan tablosunu açar: oyundaki göstergelerin üstüne görünmez düğme konur
    const alan = (ad) => {
      const b = dugme('', ad, '');
      b.style.cssText = 'background:none;box-shadow:none;border-radius:10px;backdrop-filter:none';
      return b;
    };
    const radar = alan('Haritayı aç');
    const skor = alan('Puan tablosunu aç');
    const nabiz = alan('Nabız saati');
    const cevir = kel('div', '', '<i></i><p>Oynamak için telefonunu yan çevir</p>');
    cevir.id = 'cevir';
    cevir.hidden = true;
    document.body.append(dk, cevir);

    const tus = (code) => {
      dispatchEvent(new KeyboardEvent('keydown', { code }));
      dispatchEvent(new KeyboardEvent('keyup', { code }));
    };
    const oynar = () => KH.on && P.alive && !P.is;

    /* ---- hareket çubuğu ---- */
    const R = 46;
    let hareket = null;
    const cubukKoy = (x, y) => {
      cubuk.style.left = x == null ? '' : x + 'px';
      cubuk.style.top = y == null ? '' : y + 'px';
    };
    function yuru(x, y) {
      const dx = x - hareket.x;
      const dy = y - hareket.y;
      const u = Math.hypot(dx, dy);
      const o = u > R ? R / u : 1;
      cubuk.firstChild.style.transform = `translate(${dx * o}px,${dy * o}px)`;
      const a = u < R * 0.18;
      KH.keys.jx = a ? 0 : dx / u;
      KH.keys.jy = a ? 0 : -dy / u;
      KH.keys.ShiftLeft = !a && u < R * 0.55 ? 1 : 0; // az itince sessiz yürü
      const kos = -dy > R * 1.25 && Math.abs(dx) < -dy * 0.75; // ileri iyice itince koş
      if (kos && !P.fire && !P.ads) P.run = true;
      else if (!kos && P.run) P.run = false;
      cubuk.classList.toggle('k', kos);
    }
    function dur() {
      hareket = null;
      KH.keys.jx = KH.keys.jy = KH.keys.ShiftLeft = 0;
      cubuk.classList.remove('v', 'k');
      cubuk.firstChild.style.transform = '';
      cubukKoy();
    }

    /* ---- bakış ---- */
    const V = KH.V3;
    let sonBak = 0;
    let yavas = 1;
    /* Nişangâh rakibin üstündeyken bakış biraz ağırlaşır, parmakla nişan almak kolaylaşır. */
    function surtunme() {
      const t = performance.now();
      if (t - sonBak < 60) return yavas;
      sonBak = t;
      yavas = 1;
      const c = KH.g.cam;
      const ileri = V(0, 0, -1).applyQuaternion(c.quaternion);
      for (const d of KH.G.dusman()) {
        if (!d.alive || !d.eye) continue;
        const g = d.eye().sub(c.position);
        g.y -= 0.35;
        const u = g.length();
        if (u > 45 || u < 1) continue;
        const aci = Math.acos(Math.min(1, g.dot(ileri) / u));
        if (aci < 0.03 + 0.5 / u && KH.ph.los(c.position, d.eye())) {
          yavas = 0.55;
          break;
        }
      }
      return yavas;
    }
    function bak(dx, dy) {
      if (!oynar()) return;
      const w = KH.vm.w;
      const k = 0.0052 * KH.opt.sens * surtunme() * (KH.G.durbun ? 0.24 : 1 - KH.vm.aim * (w.s === 'u' ? 0.42 : 0.22));
      P.yaw -= dx * k;
      P.pit = Math.min(1.5, Math.max(-1.5, P.pit - dy * k));
      P.mx = (P.mx || 0) + dx;
      P.my = (P.my || 0) + dy;
    }

    /* ---- parmaklar ---- */
    const parmak = new Map(); // pointerId -> {tur, x, y}
    dk.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); // taklit fare olaylarını engelle
    dk.addEventListener('contextmenu', (e) => e.preventDefault());
    dk.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('button');
      e.preventDefault();
      try {
        dk.setPointerCapture(e.pointerId);
      } catch {}
      K.sesAc();
      if (b && b !== ates) return bas(b, e.pointerId);
      if (!P.alive) return void (KH.G.mac() && KH.mac.sonrakiIzle(1));
      if (b === ates) {
        parmak.set(e.pointerId, { tur: 'ates', x: e.clientX, y: e.clientY });
        ates.classList.add('v');
        if (oynar()) {
          P.fire = true;
          P.run = false;
          KH.shoot();
        }
      } else if (e.clientX < innerWidth * 0.42 && !hareket) {
        // çubuk parmağın değdiği yere gelir
        hareket = { id: e.pointerId, x: Math.max(64, e.clientX), y: Math.min(innerHeight - 58, e.clientY) };
        parmak.set(e.pointerId, { tur: 'yuru' });
        cubukKoy(hareket.x, hareket.y);
        cubuk.classList.add('v');
        yuru(e.clientX, e.clientY);
      } else parmak.set(e.pointerId, { tur: 'bak', x: e.clientX, y: e.clientY });
    });
    dk.addEventListener('pointermove', (e) => {
      const p = parmak.get(e.pointerId);
      if (!p) return;
      if (p.tur === 'yuru') return hareket && yuru(e.clientX, e.clientY);
      if (p.tur !== 'bak' && p.tur !== 'ates') return;
      bak(e.clientX - p.x, e.clientY - p.y);
      p.x = e.clientX;
      p.y = e.clientY;
    });
    const kaldir = (e) => {
      const p = parmak.get(e.pointerId);
      parmak.delete(e.pointerId);
      if (!p) return;
      if (p.tur === 'yuru') dur();
      else if (p.tur === 'ates') {
        P.fire = false;
        ates.classList.remove('v');
      } else p.birak?.();
    };
    dk.addEventListener('pointerup', kaldir);
    dk.addEventListener('pointercancel', kaldir);
    function hepsiniBirak() {
      for (const id of [...parmak.keys()]) kaldir({ pointerId: id });
      KH.keys.KeyE = KH.keys.Space = 0;
    }

    function bas(b, id) {
      const tut = (kod) => {
        KH.keys[kod] = 1;
        parmak.set(id, { tur: 'tus', birak: () => (KH.keys[kod] = 0) });
      };
      if (b === nisan) P.ads = oynar() && !P.ads;
      else if (b === zipla) tut('Space');
      else if (b === egil) KH.keys.KeyC = KH.keys.KeyC ? 0 : 1;
      else if (b === sarjor) KH.reload();
      else if (b === is) tut('KeyE');
      else if (b === sira) KH.mac.sonrakiIzle(1);
      else if (b === al) tus('KeyB');
      else if (b === birak) tus('KeyG');
      else if (b === isaret) KH.G.mac() && KH.mac.isaretle();
      else if (b === sohbet) KH.G.mac() && KH.ui.sohbetAc('mac');
      else if (b === duraklat) K.pause();
      else if (b === radar) tus('KeyM');
      else if (b === skor) KH.G.mac() && KH.ui.tabloAc();
      else if (b === nabiz) KH.pulse();
      else {
        const n = slot.indexOf(b) + 1;
        const w = P.sl[n];
        if (w == null) return;
        if (w === KH.vm.i) tus('KeyF'); // elindekine tekrar dokununca silahı incele
        else K.secSilah(w);
      }
    }

    /* Açık harita ya da puan tablosu dokununca kapanır */
    for (const id of ['harita', 'tablo']) {
      $(id).style.pointerEvents = 'auto';
      $(id).addEventListener('pointerdown', (e) => {
        e.preventDefault();
        KH.ui.kapat();
      });
    }

    /* ---- ekran yönü ve tam ekran ---- */
    const tamEkran = async () => {
      try {
        const d = document.documentElement;
        if (!document.fullscreenElement) await (d.requestFullscreen || d.webkitRequestFullscreen)?.call(d, { navigationUI: 'hide' });
        await screen.orientation?.lock?.('landscape');
      } catch {}
    };
    for (const id of ['go', 'ant', 'devam', 'sot', 'again']) $(id)?.addEventListener('click', tamEkran);

    /* ---- metinler ---- */
    $('alx').textContent = 'Kapat';
    const hs = document.querySelector('label[for=os]');
    if (hs) hs.firstChild.textContent = 'Bakış hassasiyeti';
    const dl = document.querySelector('#menu section[data-s=ayar] dl');
    if (dl) {
      dl.replaceChildren();
      for (const [a, b] of [
        ['Sol yarı', 'parmağını koyduğun yerde hareket çubuğu çıkar. Az it: sessiz yürü. Sonuna kadar ileri it: koş'],
        ['Sağ yarı', 'parmağını kaydırarak bak'],
        ['Kırmızı düğme', 'ateş et. Basılıyken kaydırarak nişan alabilirsin'],
        ['Silah adları', 'silah değiştir. Elindekine tekrar dokun: incele'],
        ['Q', 'nabız saati: düşmanı duvar arkasından gösterir'],
        ['Radar', 'büyük harita'],
        ['Skor', 'puan tablosu'],
      ])
        dl.append(Object.assign(document.createElement('dt'), { textContent: a }), Object.assign(document.createElement('dd'), { textContent: b }));
      const h = dl.previousElementSibling;
      if (h) h.textContent = 'Dokunmatik kontroller';
    }

    /* ---- her karede: neyin görüneceği ---- */
    const oturt = (b, e) => {
      const r = e.getBoundingClientRect();
      Object.assign(b.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    };
    let sonra = 0;
    let acikti = false;
    function kare(t) {
      requestAnimationFrame(kare);
      const oyunda = K.mod !== 'menu' && KH.on;
      const dik = innerHeight > innerWidth;
      cevir.hidden = !(K.mod !== 'menu' && dik && (KH.on || KH.G.mac()));
      const goster = oyunda && !KH.ui.acik && !dik;
      if (goster !== acikti) {
        acikti = goster;
        dk.hidden = !goster;
        if (!goster) hepsiniBirak();
      }
      if (!goster) return;
      // yarı otomatik silahlarda basılı tutmak ateşi tekrarlar
      if (P.fire && !KH.vm.w.auto) KH.shoot();
      if (t < sonra) return;
      sonra = t + 120;
      const mac = KH.G.mac();
      const m = KH.mac;
      const canli = P.alive;
      const izle = !canli && mac;
      for (const b of [ates, nisan, zipla, egil, sarjor, cubuk, silahlar, nabiz]) b.hidden = !canli;
      sira.hidden = !izle;
      nisan.classList.toggle('v', !!P.ads);
      egil.classList.toggle('v', !!KH.keys.KeyC);
      al.hidden = !canli || (mac ? !!m.alisverisYok() : false);
      const bm = m.d?.bm;
      birak.hidden = !(canli && mac && bm?.s === 't' && bm.kim === m.ben);
      const ip = canli && mac ? (P.is === 1 ? 'Kuruluyor' : P.is === 2 ? 'Çözülüyor' : /kur/.test(m.ipucu) ? 'Basılı tut: kur' : m.ipucu ? 'Basılı tut: çöz' : '') : '';
      is.hidden = !ip;
      if (ip && is.textContent !== ip) is.textContent = ip;
      isaret.hidden = sohbet.hidden = skor.hidden = !mac;
      slot.forEach((b, i) => {
        const w = P.sl[i + 1];
        b.hidden = w == null;
        if (w == null) return;
        const ad = KH.WPN[w].ad;
        if (b.textContent !== ad) b.textContent = ad;
        b.classList.toggle('v', w === KH.vm.i);
      });
      if (!$('radar').hidden) oturt(radar, $('radar'));
      if (mac) oturt(skor, $('uma'));
      if (canli) oturt(nabiz, $('pc'));
    }
    requestAnimationFrame(kare);
    addEventListener('blur', hepsiniBirak);
  }
})();
