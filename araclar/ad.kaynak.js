/*
 * Ad kuralları.
 *
 *   - Bir adı ilk alan onun sahibidir, başkası alamaz (kayıtlar: defter.kaynak.js).
 *   - Yönetici adları yalnızca gizli kodla alınır (yonetim.kaynak.js).
 *   - "Oyuncu123" gibi hazır adlar kaydedilmez, yalnızca o an çevrimiçi olan biriyle çakışmaz.
 */
export function adKur(KH, { adlar: D, yonetim: Y }) {
  const ui = KH.ui;
  const koy = ui.adDeg.bind(ui); // oyunun kendi "adı yaz" işi, denetlemez
  const temizle = (t) =>
    [...String(t ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '')].slice(0, 14).join('').trim();
  const hazirAd = (ad) => /^oyuncu\d*$/.test(D.iskelet(ad));
  const ayni = (a, b) => D.iskelet(a) === D.iskelet(b);
  const baskasinda = (ad) => D.cevrimici().some((o) => o.k !== D.kisa && ayni(o.ad, ad));
  const yeniHazirAd = () => {
    for (let i = 0; ; i++) {
      const ad = 'Oyuncu' + ((100 + Math.random() * 900) | 0);
      if (i > 50 || (!baskasinda(ad) && !ayni(ad, KH.mac.ad))) return ad;
    }
  };

  const st = document.createElement('style');
  st.textContent = '.adnot{font-size:15px;line-height:1.35;color:#c9d6e2}.adnot[data-t=h]{color:#ffb09a}.adnot[data-t=i]{color:#8fe08a}';
  document.head.append(st);
  const kutular = ['ad', 'ona'].map((id) => document.getElementById(id));
  const notlar = kutular.map((k) => {
    const p = document.createElement('p');
    p.className = 'adnot';
    p.hidden = true;
    p.setAttribute('role', 'status');
    k.after(p);
    return p;
  });
  const soyle = (t, tur = '') => {
    for (const p of notlar) {
      p.textContent = t;
      p.hidden = !t;
      p.dataset.t = tur;
    }
  };

  const AD = { notlar, soyle, koy, istenen: null, korumaliIste: null };
  let istek = 0;

  function alinmis(ad) {
    soyle(`${ad} adı alınmış, başka bir ad yaz. Şu anki adın ${KH.mac.ad}.`, 'h');
    ui.uyar(`${ad} adı alınmış`);
  }

  async function iste(ham) {
    const no = ++istek;
    const ad = temizle(ham);
    AD.istenen = null;
    if (!ad || ayni(ad, KH.mac.ad)) {
      koy(ad || KH.mac.ad);
      return soyle('');
    }
    const i = D.iskelet(ad);
    if (Y.adlar.includes(i)) {
      AD.istenen = i;
      soyle(`${i} adı korumalı. Almak için gizli kodu yaz.`);
      return AD.korumaliIste?.(i);
    }
    if (hazirAd(ad)) {
      if (baskasinda(ad)) return alinmis(ad);
      koy(ad);
      return soyle('');
    }
    soyle('Ad denetleniyor');
    const d = baskasinda(ad) ? 'alinmis' : await D.durum(ad).catch(() => 'bilinmiyor');
    if (no !== istek) return;
    if (d === 'alinmis') return alinmis(ad);
    koy(ad);
    soyle(d === 'bilinmiyor' ? '' : `${KH.mac.ad} adı artık senin.`, 'i');
    if (d !== 'bilinmiyor' && (await D.al(ad))) setTimeout(denetle, 4000); // aynı anda bir başkası da almış olabilir
  }

  /* Adı elinden giden oyuncu hazır bir adla sürdürür */
  function birak(ad) {
    koy(yeniHazirAd());
    if (hazirAd(ad)) return;
    soyle(`${ad} adı başkasının. Şimdilik adın ${KH.mac.ad}, yeni bir ad yazabilirsin.`, 'h');
    ui.uyar(`${ad} adı alınmış. Yeni bir ad yaz.`);
  }
  AD.korumaliBirak = (i) => {
    koy(yeniHazirAd());
    AD.istenen = i;
    soyle(`${i} adı korumalı. Almak için gizli kodu yaz.`);
  };

  const menude = () => KH.K.mod === 'menu' && KH.mac.hal === 'bos';
  const denetlenir = (ad) => !hazirAd(ad) && !Y.adlar.includes(D.iskelet(ad));

  /* Kullanılan ad hâlâ bizim mi: sahipsizse al, başkası daha önce almışsa bırak */
  async function denetle() {
    const ad = KH.mac.ad;
    if (!denetlenir(ad)) return;
    const d = await D.durum(ad).catch(() => 'bilinmiyor');
    if (!ayni(ad, KH.mac.ad)) return;
    if (d === 'alinmis') {
      const z = setInterval(() => {
        if (!menude()) return;
        clearInterval(z);
        if (ayni(ad, KH.mac.ad)) birak(ad);
      }, 500);
    } else if (d === 'bos' || (d === 'benim' && D.bayat())) await D.al(ad);
  }

  ui.adDeg = iste;
  for (const k of kutular) {
    // telefonda yazıp klavyeyi kapatmadan da olsun: yönetici adı yazılınca bekleme
    const bak = () => Y.adlar.includes(D.iskelet(k.value)) && !ayni(k.value, KH.mac.ad) && iste(k.value);
    let z;
    k.addEventListener('input', () => {
      clearTimeout(z);
      z = setTimeout(bak, 500);
    });
    if (document.activeElement === k) bak(); // oyun yüklenirken yazılmış olabilir
  }
  setTimeout(denetle, 1500);

  /* Çevrimiçi iki kişi aynı adı taşıyorsa adı sonra alan bırakır */
  setInterval(() => {
    const ad = KH.mac.ad;
    if (!menude() || Y.adlar.includes(D.iskelet(ad))) return;
    const es = D.cevrimici().filter((o) => o.k !== D.kisa && ayni(o.ad, ad));
    if (!es.length) return;
    const ben = [D.kayitliAn(ad) || Infinity, D.kisa];
    if (es.some((o) => (o.ilk || Infinity) < ben[0] || ((o.ilk || Infinity) === ben[0] && o.k && o.k < ben[1]))) birak(ad);
  }, 2500);

  return AD;
}
