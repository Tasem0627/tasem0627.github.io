/*
 * Kum Hattı yönetim paneli ve hediyeler.
 *
 * Panel, takma adı yöneticilerden biri olana "Yönetim" sekmesi ve ad kutusunun altında bir düğme olarak görünür, gizli kodla
 * açılır (ag.kaynak.js, yonetim). .../oyna/#yonetim bağlantısı takma ada bakmadan kodu sorar ve kod sahibinin adını yazar.
 * Hediye alma kısmı herkeste çalışır: imzası doğrulanan hediye koleksiyona ya da hediye kasalara eklenir.
 */
(() => {
  const DEPO = 'kumhatti-hediye'; // { k: {kasa no: adet}, a: [alınan hediye kimlikleri] }
  const ANAHTAR = 'kumhatti-yonetici'; // { ad, kod, sonsuz }
  const oku = (ad, yoksa) => {
    try {
      return JSON.parse(localStorage.getItem(ad)) || yoksa;
    } catch {
      return yoksa;
    }
  };
  const yaz = (ad, v) => {
    try {
      localStorage.setItem(ad, JSON.stringify(v));
    } catch {}
  };
  const depo = oku(DEPO, {});
  depo.k = depo.k && typeof depo.k === 'object' ? depo.k : {};
  depo.a = Array.isArray(depo.a) ? depo.a : [];
  let sonsuz = false;
  let birKez = false;

  /* Oyunun kasa ekranı bunlara sorar: bu kasa ücretsiz mi, kaç hediye kasa var */
  window.KH_BEDAVA = (k, harca) => {
    if (sonsuz || birKez) return harca && (birKez = false), true;
    if (!(depo.k[k] > 0)) return false;
    if (harca) {
      if (!--depo.k[k]) delete depo.k[k];
      yaz(DEPO, depo);
    }
    return true;
  };
  window.KH_HEDIYE = (k) => (depo.k[k] > 0 ? `. ${depo.k[k]} hediye kasan var` : '');

  const bekle = setInterval(() => {
    if (!window.KH?.ready || !window.KH_AG?.yonetim) return;
    clearInterval(bekle);
    kur(window.KH, window.KH_AG.yonetim);
  }, 250);

  function kur(KH, Y) {
    const K = KH.K;
    const kayit = KH.kayit;
    const kol = K.kol;
    const bilgi = K.skinBilgi;
    const el = (e, c, t) => {
      const x = document.createElement(e);
      if (c) x.className = c;
      if (t != null) x.textContent = t;
      return x;
    };
    const dugme = (t, c, f) => {
      const b = el('button', c, t);
      b.type = 'button';
      b.onclick = f;
      return b;
    };
    const SILAH = { knife: 'Bıçak', rifle: 'KH-7', reis: 'Reis', poyraz: 'Poyraz', lodos: 'Lodos', meltem: 'Meltem', karayel: 'Karayel', pistol: 'P9' };
    const esyaAdi = (h) => (h.tur === 'skin' ? bilgi(h.no).ad : K.kasalar[h.no].ad + ' kasası');
    const esyaAlt = (h) => {
      if (h.tur === 'kasa') return K.kasalar[h.no].ac;
      const b = bilgi(h.no);
      return `${b.sil === 'knife' ? b.kasa.bic[0] : SILAH[b.sil]}, ${b.kasa.ad} kasası`;
    };
    const resim = (h) => {
      if (h.tur === 'skin') return kol.res(bilgi(h.no));
      const i = el('img');
      Object.assign(i, { src: `a/kasa_${K.kasalar[h.no].id}.webp`, alt: '', width: 600, height: 460 });
      return i;
    };

    const st = el('style');
    st.textContent = `
#syon .kd{gap:10px}#syon .kd .sr{margin-block:4px}#syon .kd img{max-height:210px;object-fit:contain}#syon label{display:grid;gap:5px;font-weight:700}#syon .yan>*{flex:1 1 130px}#syon input[type=number]{font:700 17px/1 Overpass,"Segoe UI",sans-serif;color:var(--kemik);background:#0a1420;border:1.5px solid #48617e;border-radius:9px;padding:14px 13px 10px;min-height:46px;width:100%}
#syon .cizgi{border:0;border-top:1.5px solid #ffffff2b;width:100%;margin:4px 0}#syon .on{display:flex;align-items:center;gap:10px}#syon .kilit{max-width:460px}#syon .sc.secili,#syon .ksec.secili{outline:3px solid var(--kum);outline-offset:1px}#syon .durum{min-height:1.4em;color:#8fe08a;font-weight:700}#syon .durum.h{color:#ffb09a}
#syon .ara{max-width:280px}#syon .ksec{display:grid;justify-items:center;text-align:center;padding:4px 10px 10px;border-radius:12px;color:var(--kemik);background:linear-gradient(180deg,color-mix(in srgb,var(--a) 78%,#24435f),#0f2033 82%);font-weight:800;font-size:16px}#syon .ksec img{width:100%;height:auto}
#hediye{display:grid;place-content:center;justify-items:center;gap:12px;text-align:center;z-index:8;background:radial-gradient(ellipse 62% 54% at 50% 40%,color-mix(in srgb,var(--r) 48%,#0f2033),#0a1420f5 82%)}#hediye h2{font-size:clamp(26px,4vw,44px)}#hediye p{font-size:18px;max-width:40ch}#hediye .sr{width:min(560px,80vw)}#hediye img{width:min(380px,62vw);height:auto}#hediye .yan{justify-content:center}
@media(max-width:640px),(max-height:500px){#syon .kdu{display:flex;flex-direction:column;align-items:stretch;gap:12px}#syon .sagk{order:-1;min-width:0}#syon .cip{flex-wrap:nowrap;overflow-x:auto;width:100%;padding-bottom:4px}#syon .cip button{flex:none}#syon .kg{display:flex;overflow-x:auto;padding:4px 4px 8px;gap:9px}#syon .kg>*{flex:0 0 148px}#syon .sagk>.ince{align-self:flex-start}#syon .kd{position:static}#syon .kd .sr{max-width:260px;margin-inline:auto}#syon .kd img{max-height:130px;width:auto;margin:0 auto}}
@media(max-height:500px){#hediye{gap:6px}#hediye .sr{width:min(300px,50vw)}#hediye img{width:min(190px,30vw)}#hediye h2{font-size:24px}#hediye p{font-size:15px}}`;
    document.head.append(st);

    /* ---------- hediye alma ---------- */
    const kutu = el('div', 'kat');
    kutu.id = 'hediye';
    kutu.hidden = true;
    document.body.append(kutu);
    const sira = [];

    function al(h) {
      if (depo.a.includes(h.id) || !kayit.hazir) return false;
      depo.a.push(h.id);
      if (depo.a.length > 600) depo.a.splice(0, 200);
      if (h.tur === 'kasa') depo.k[h.no] = Math.min(999, (depo.k[h.no] || 0) + h.adet);
      yaz(DEPO, depo);
      if (h.tur === 'skin') for (let i = 0; i < h.adet; i++) kayit.ekle(h.no);
      else kol.tazele();
      if (K.mod !== 'menu') K.feed(`${h.kimden} sana ${esyaAdi(h)} hediye etti`, 1);
      sira.push(h);
      return true;
    }
    function goster() {
      if (!sira.length || !kutu.hidden || K.mod !== 'menu' || kol.ortulu || KH.mac.hal !== 'bos') return;
      const h = sira.shift();
      kutu.style.setProperty('--r', h.tur === 'skin' ? K.nadir[bilgi(h.no).n].renk : K.kasalar[h.no].renk[0]);
      const kapat = () => (kutu.hidden = true);
      const yan = el('div', 'yan');
      yan.append(
        h.tur === 'skin'
          ? dugme('İncele ve tak', '', () => (kapat(), kol.incele(h.no)))
          : dugme('Kasalara git', '', () => (kapat(), KH.ui.git('kasa'))),
        dugme('Tamam', 'ince', kapat),
      );
      const n = h.adet > 1 ? `${h.adet} tane ` : '';
      kutu.replaceChildren(el('h2', '', `${h.kimden} sana hediye gönderdi`), resim(h), el('h3', '', n + esyaAdi(h)), el('p', '', h.tur === 'skin' ? esyaAlt(h) : 'Kasalar sekmesinden ücretsiz açabilirsin.'), yan);
      kutu.hidden = false;
      K.au?.play('nadir', { v: 0.6 });
      yan.firstChild.focus({ preventScroll: true });
    }

    /* Bağlantıyla gelen hediye: .../oyna/#hediye-... */
    async function baglanti() {
      if (location.hash === '#yonetim' && K.mod === 'menu') {
        history.replaceState(null, '', location.pathname);
        davetli = true;
        const kod = Y.ben !== adAnahtar() && oku(ANAHTAR, {}).kod;
        if (kod) await gir(kod);
        return panelAc();
      }
      const m = /^#hediye-([\w-]{40,1400})$/.exec(location.hash);
      if (!m) return;
      history.replaceState(null, '', location.pathname);
      let h = null;
      try {
        const b = atob(m[1].replace(/-/g, '+').replace(/_/g, '/'));
        h = await Y.dogrula(JSON.parse(new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0)))));
      } catch {}
      if (!h || h.kime !== 'baglanti') return KH.ui.uyar('Bu hediye bağlantısı geçersiz');
      if (!al(h)) KH.ui.uyar('Bu hediyeyi bu tarayıcıda zaten aldın');
    }
    const hazirOlunca = setInterval(() => {
      if (!kayit.hazir) return;
      clearInterval(hazirOlunca);
      baglanti();
      addEventListener('hashchange', baglanti);
    }, 200);

    /* ---------- panel ---------- */
    const bolum = el('section', 'say');
    bolum.id = 'syon';
    bolum.dataset.s = 'yon';
    bolum.hidden = true;
    document.getElementById('menu').append(bolum);
    let davetli = false; // #yonetim bağlantısıyla geldi, henüz kod yazmadı
    const panelAc = () => {
      KH.ui.git('yon');
      ciz();
      document.getElementById('nav').scrollIntoView({ block: 'start' });
    };
    const sekme = dugme('Yönetim', '', panelAc);
    sekme.dataset.g = 'yon';
    sekme.hidden = true;
    document.getElementById('sek').append(sekme);
    // telefonda ad kutusu sayfanın altında, sekmeler üstte kalır: panelin düğmesi ad kutusunun hemen altında da dursun
    const girisler = ['ad', 'ona'].map((id) => {
      const g = dugme('Yönetim panelini aç', '', panelAc);
      g.hidden = true;
      document.getElementById(id).after(g);
      return g;
    });

    let kanal = null;
    Y.kanal(al, (id, kim) => {
      const g = giden.get(id);
      if (!g) return;
      g.alan.add(kim);
      durum(g.herkes ? `${g.ad}: ${g.alan.size} kişi aldı` : `${g.kime}, ${g.ad} hediyesini aldı`);
    }).then((k) => (kanal = k));
    const giden = new Map();

    const adAnahtar = () => String(KH.mac.ad).trim().toLocaleLowerCase('tr-TR');
    let sec = { tur: 'skin', no: 79 };
    let suz = 'knife';
    let ara = '';
    let kadar = 60;
    let durumE = null;
    const durum = (t, hata) => {
      if (!durumE) return;
      durumE.textContent = t;
      durumE.classList.toggle('h', !!hata);
    };
    const oyuncular = () =>
      (KH.mac.B.r?.peers() || []).filter((p) => !p.sameTab && p.presence?.kh?.n).map((p) => ({ id: p.peer, ad: String(p.presence.kh.n).slice(0, 16), d: p.presence.kh.d }));

    /* Yöneticinin kim olduğunu kod belirler: takma ad başkaysa kod sahibinin adı yazılır */
    async function gir(kod) {
      const simdi = adAnahtar();
      for (const ad of [...Y.adlar].sort((a, b) => (b === simdi) - (a === simdi))) {
        if (!(await Y.gir(ad, kod))) continue;
        if (adAnahtar() !== ad) KH.ui.adDeg(ad);
        davetli = false;
        sonsuz = !!oku(ANAHTAR, {}).sonsuz;
        yaz(ANAHTAR, { ad, kod, sonsuz });
        return true;
      }
      return false;
    }

    function kilitCiz() {
      const f = el('form', 'pan kilit');
      f.autocomplete = 'off';
      const l = el('label', '', 'Yönetici kodu');
      const i = el('input');
      Object.assign(i, { type: 'text', placeholder: 'XXXX-XXXX-XXXX-XXXX', maxLength: 24, autocapitalize: 'characters', spellcheck: false });
      l.append(i);
      const b = el('button', '', 'Paneli aç');
      durumE = el('p', 'durum');
      f.append(el('h2', '', 'Yönetim'), el('p', '', `${Y.adlar.includes(adAnahtar()) ? KH.mac.ad + ' adına' : 'Sana'} verilen gizli kodu yaz. Bu cihazda bir kez yeter.`), l, b, durumE);
      f.onsubmit = async (e) => {
        e.preventDefault();
        b.disabled = true;
        durum('Denetleniyor');
        if (await gir(i.value)) ciz();
        else durum('Kod yanlış. Harfleri ve rakamları denetle.', true);
        b.disabled = false;
      };
      bolum.replaceChildren(f);
      i.focus({ preventScroll: true });
    }

    let kisiS = null;
    function kisiDoldur() {
      if (!kisiS || bolum.hidden) return;
      const o = oyuncular();
      const imza = o.map((x) => x.id + x.ad + x.d).join();
      if (kisiS.dataset.i === imza) return;
      const once = kisiS.value;
      const ayni = (a) => o.filter((x) => x.ad === a).length > 1;
      kisiS.replaceChildren(
        new Option(o.length ? `Çevrimiçi herkes (${o.length} kişi)` : 'Çevrimiçi kimse yok', o.length ? '*' : ''),
        ...o.map((x) => new Option(`${x.ad}${ayni(x.ad) ? ' #' + x.id.slice(-3) : ''}${x.d === 'm' ? '' : ' (maçta)'}`, x.id)),
      );
      kisiS.dataset.i = imza;
      if ([...kisiS.options].some((x) => x.value === once)) kisiS.value = once;
      else if (o.length === 1) kisiS.value = o[0].id;
    }

    function ciz() {
      if (Y.ben !== adAnahtar()) return kilitCiz();
      const sol = el('div', 'pan kd');
      const sag = el('div', 'sagk');
      const kdu = el('div', 'kdu');
      kdu.append(sol, sag);
      const bas = el('div', 'bas2');
      const on = el('label', 'on');
      const kutucuk = el('input');
      Object.assign(kutucuk, { type: 'checkbox', checked: sonsuz });
      kutucuk.onchange = () => {
        sonsuz = kutucuk.checked;
        yaz(ANAHTAR, { ...oku(ANAHTAR, {}), sonsuz });
        KH.ui.uyar(sonsuz ? 'Sonsuz kasa açık: bütün kasalar ücretsiz' : 'Sonsuz kasa kapalı');
      };
      on.append(kutucuk, 'Sonsuz kasa açma');
      bas.append(el('h2', '', 'Yönetim'), on);
      bolum.replaceChildren(bas, kdu);
      solCiz(sol);
      sagCiz(sag);
    }

    function solCiz(sol = bolum.querySelector('.kd')) {
      const skin = sec.tur === 'skin';
      sol.style.setProperty('--a', skin ? K.nadir[bilgi(sec.no).n].renk : K.kasalar[sec.no].renk[0]);
      const yan = el('div', 'yan');
      if (skin) {
        yan.append(
          dugme('Bana ekle', '', () => {
            kayit.ekle(sec.no);
            K.sesAc();
            K.au?.play('coin', { v: 0.6 });
            durum(`${esyaAdi(sec)} koleksiyonuna eklendi`);
          }),
          dugme('Ekle ve tak', 'ince', () => {
            const b = bilgi(sec.no);
            if (!kayit.say(sec.no)) kayit.ekle(sec.no);
            kayit.tak(b.sil, sec.no);
            K.giydir?.(b.sil);
            durum(`${b.ad} takıldı`);
          }),
        );
      } else
        yan.append(
          dugme('Kasayı ücretsiz aç', '', () => {
            birKez = true;
            kol.k = sec.no;
            KH.ui.git('kasa');
            kol.kasaAc(sec.no);
          }),
        );
      const kimL = el('label', '', 'Kime');
      kisiS = el('select');
      kimL.append(kisiS);
      kisiDoldur();
      const adetL = el('label', '', 'Kaç tane');
      const adet = el('input');
      Object.assign(adet, { type: 'number', min: 1, max: 100, value: 1, inputMode: 'numeric' });
      adetL.append(adet);
      const kac = () => Math.min(100, Math.max(1, Math.round(+adet.value) || 1));
      const gonder = dugme('Hediye gönder', '', async () => {
        const kime = kisiS.value;
        if (!kime) return durum('Çevrimiçi oyuncu yok. Hediye bağlantısı gönderebilirsin.', true);
        if (!kanal || !KH.mac.B.r?.connected()) return durum('Bağlantı yok, biraz sonra tekrar dene', true);
        gonder.disabled = true;
        const h = { kime, tur: sec.tur, no: sec.no, adet: kac() };
        const p = await Y.imzala(h);
        const ad = (h.adet > 1 ? h.adet + ' tane ' : '') + esyaAdi(h);
        const adi = kisiS.selectedOptions[0].textContent.replace(/ \(maçta\)$/, '');
        giden.set(JSON.parse(p.g).id, { ad, kime: adi, herkes: kime === '*', alan: new Set() });
        durum(`${ad} gönderiliyor`);
        const id = JSON.parse(p.g).id;
        // röleler mesaj kaçırabilir: alındı bilgisi gelene kadar birkaç kez yolla, alan taraf ikinciyi saymaz
        for (let i = 0; i < 4 && (kime === '*' ? i < 2 : !giden.get(id).alan.size); i++) {
          kanal.yolla(p).catch(() => {});
          await new Promise((r) => setTimeout(r, 1500));
        }
        if (!giden.get(id).alan.size) durum(`${adi} hediyeyi almadı. Sayfayı kapatmış olabilir.`, true);
        gonder.disabled = false;
      });
      const bag = dugme('Hediye bağlantısı kopyala', 'ince', async () => {
        const p = await Y.imzala({ kime: 'baglanti', tur: sec.tur, no: sec.no, adet: kac() });
        let s = '';
        for (const x of new TextEncoder().encode(JSON.stringify(p))) s += String.fromCharCode(x);
        const url = `${location.origin}${location.pathname}#hediye-${btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
        try {
          await navigator.clipboard.writeText(url);
          durum('Bağlantı kopyalandı. Açan her kişi hediyeyi bir kez alır.');
        } catch {
          prompt('Bağlantıyı kopyala', url);
        }
      });
      const ikili = el('div', 'iki');
      ikili.style.gridTemplateColumns = 'minmax(0,1fr) 96px';
      ikili.append(kimL, adetL);
      durumE = el('p', 'durum');
      sol.replaceChildren(resim(sec), el('h2', '', esyaAdi(sec)), el('p', '', esyaAlt(sec)), yan, el('hr', 'cizgi'), el('h3', '', 'Hediye et'), ikili, gonder, bag, durumE);
    }

    function sagCiz(sag = bolum.querySelector('.sagk')) {
      const cip = el('div', 'cip');
      for (const [k, ad] of [['kasa', 'Kasalar'], ...Object.entries(SILAH)]) {
        const b = dugme(ad, '', () => {
          suz = k;
          kadar = 60;
          sagCiz();
        });
        b.setAttribute('aria-pressed', suz === k);
        cip.append(b);
      }
      const a = el('input', 'ara');
      Object.assign(a, { type: 'text', placeholder: 'Skin ara', value: ara });
      a.setAttribute('aria-label', 'Skin ara');
      const g = el('div', 'kg');
      const daha = dugme('Daha fazla göster', 'ince', () => {
        kadar += 60;
        liste();
      });
      const isaretle = (b, tur, no) => {
        b.classList.toggle('secili', sec.tur === tur && sec.no === no);
        b.onclick = () => {
          sec = { tur, no };
          g.querySelector('.secili')?.classList.remove('secili');
          b.classList.add('secili');
          solCiz();
        };
        return b;
      };
      function liste() {
        if (suz === 'kasa') {
          a.hidden = daha.hidden = true;
          return g.replaceChildren(
            ...K.kasalar.map((x, i) => {
              const b = el('button', 'ksec');
              b.type = 'button';
              b.style.setProperty('--a', x.renk[0]);
              b.append(resim({ tur: 'kasa', no: i }), x.ad);
              return isaretle(b, 'kasa', i);
            }),
          );
        }
        a.hidden = false;
        const s = ara.trim().toLocaleLowerCase('tr-TR');
        const hepsi = [];
        for (let i = 0; i < 800; i++) {
          const b = bilgi(i);
          if (s ? (b.ad + ' ' + b.kasa.ad).toLocaleLowerCase('tr-TR').includes(s) : b.sil === suz) hepsi.push(b);
        }
        hepsi.sort((x, y) => y.n - x.n || x.i - y.i);
        daha.hidden = hepsi.length <= kadar;
        g.replaceChildren(...hepsi.slice(0, kadar).map((b) => isaretle(kol.kart(b.i, { say: true }), 'skin', b.i)));
        if (!hepsi.length) g.replaceChildren(el('p', '', 'Bu adda skin yok.'));
      }
      a.oninput = () => {
        ara = a.value;
        kadar = 60;
        liste();
      };
      sag.style.cssText = 'display:flex;flex-direction:column;gap:12px;align-items:flex-start';
      g.style.width = '100%';
      sag.replaceChildren(cip, a, g, daha);
      liste();
    }

    /* Telefonda yazıp klavyeyi kapatmadan da ad kaydolsun: yönetici adı yazılınca bekleme */
    for (const id of ['ad', 'ona']) {
      const i = document.getElementById(id);
      const bak = () => {
        const yazilan = i.value.trim().toLocaleLowerCase('tr-TR');
        if (yazilan !== adAnahtar() && Y.adlar.includes(yazilan)) KH.ui.adDeg(i.value);
      };
      let z;
      i.addEventListener('input', () => {
        clearTimeout(z);
        z = setTimeout(bak, 500);
      });
      if (document.activeElement === i) bak(); // oyun yüklenirken yazılmış olabilir
    }

    /* Ad değişince sekme açılır ya da kapanır; kayıtlı kod varsa panel kendiliğinden açılır */
    let sonAd = null;
    setInterval(async () => {
      goster();
      kisiDoldur();
      const ad = adAnahtar();
      const yetkili = Y.adlar.includes(ad);
      sekme.hidden = !yetkili && !davetli;
      for (const g of girisler) g.hidden = !yetkili || K.mod !== 'menu';
      if (ad === sonAd) return;
      sonAd = ad;
      if (Y.ben && Y.ben !== ad) {
        Y.cik();
        sonsuz = false;
      }
      if (!yetkili) {
        if (!davetli && !bolum.hidden && K.mod === 'menu') KH.ui.git('oyna');
        return;
      }
      const s = oku(ANAHTAR, null);
      if (s?.ad === ad && s.kod && Y.ben !== ad && (await gir(s.kod)) && !bolum.hidden) ciz();
    }, 400);
  }
})();
