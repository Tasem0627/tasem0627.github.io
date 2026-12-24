/*
 * Ad defteri: bir adı ilk alan onun sahibidir, başkası alamaz.
 *
 * Sunucumuz olmadığı için kayıtlar herkese açık ortak rölelerde durur (Nostr, uygulama verisi, tür 30078). Her tarayıcının kendi imza
 * anahtarı vardır (localStorage, kumhatti-kimlik). Ad alan tarayıcı "bu ad benim, şu andan beri" diyen imzalı bir kayıt bırakır;
 * kayıtta adın kendisi değil özeti yazar. Ad seçerken önce bu kayıtlara bakılır: daha eski bir sahibi varsa ad verilmez.
 *
 * Her tarayıcının tek kaydı olur, adını değiştirince eskisi boşa çıkar. Bir ay girmeyenin kaydı düşer, adı yine serbest kalır.
 */
import { schnorr } from '@noble/secp256k1';

const TUR = 30078;
const DEFTER = 'kumhatti/ad';
const GUN = 86400000;
const OMUR = 30 * GUN;
const ACILIS = Date.UTC(2026, 11, 24); // sitenin açıldığı gün: daha eski bir "şu andan beri" uydurmadır

const yaz8 = new TextEncoder();
const onalti = (u) => [...u].map((b) => b.toString(16).padStart(2, '0')).join('');
const coz16 = (s) => Uint8Array.from(String(s).match(/[0-9a-f]{2}/g) || [], (x) => parseInt(x, 16));
const ozet = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', yaz8.encode(s)));
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const rast = () => onalti(crypto.getRandomValues(new Uint8Array(6)));

/* ---------- aynı sayılan adlar ---------- */

/* Birbirine benzeyen harfler bir sayılır: büyük küçük harf, şapka, nokta, boşluk ve Kiril ya da Yunan eşleri adı farklı yapmaz. */
// prettier-ignore
const ES = {
  ı: 'i', ł: 'l', ø: 'o', đ: 'd', ð: 'd', æ: 'ae', œ: 'oe', ß: 'ss',
  а: 'a', в: 'b', с: 'c', ԁ: 'd', е: 'e', һ: 'h', і: 'i', ј: 'j', к: 'k', ӏ: 'l', м: 'm', о: 'o', р: 'p', ѕ: 's', т: 't', у: 'y', х: 'x',
  α: 'a', ε: 'e', ι: 'i', κ: 'k', ο: 'o', ρ: 'p', τ: 't', υ: 'u', χ: 'x',
};
export const iskelet = (ad) => {
  const d = [...String(ad ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()].map((c) => ES[c] ?? c).join('');
  return d.replace(/[^\p{L}\p{N}]/gu, '') || d.trim();
};

/* ---------- bu tarayıcının kimliği ---------- */

const ANAHTAR = 'kumhatti-kimlik'; // { g: gizli anahtar, ad: kayıtlı adın iskeleti, ilk: alındığı an, z: son yenileme (ms) }
const d = (() => {
  try {
    return JSON.parse(localStorage.getItem(ANAHTAR)) || {};
  } catch {
    return {};
  }
})();
const sakla = () => {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(d));
    return true;
  } catch {
    return false;
  }
};
if (!/^[0-9a-f]{64}$/.test(d.g)) {
  for (const k in d) delete d[k];
  d.g = onalti(schnorr.keygen().secretKey);
}
const kalici = sakla(); // gizli sekmede kimlik saklanamaz, o zaman ad da kaydedilmez
const gizli = coz16(d.g);
const acik = onalti(schnorr.getPublicKey(gizli));
export const kisa = acik.slice(0, 16);
/* Verilen ad bu tarayıcının kayıtlı adıysa alındığı an, değilse 0 */
export const kayitliAn = (ad) => (d.ad && d.ad === iskelet(ad) ? d.ilk : 0);

/* ---------- röleler: kısa süreli bağlantılar ---------- */

export class Defter {
  constructor(adresler) {
    this.adresler = adresler;
    this.baglar = new Map();
  }
  bag(url) {
    let b = this.baglar.get(url);
    if (!b) {
      this.baglar.set(url, (b = { bek: new Map() }));
      b.acik = new Promise((coz) => {
        const kapandi = () => {
          clearTimeout(b.z);
          if (this.baglar.get(url) === b) this.baglar.delete(url);
          coz(false);
          for (const f of [...b.bek.values()]) f(null);
        };
        try {
          b.ws = new WebSocket(url);
        } catch {
          return kapandi();
        }
        b.z = setTimeout(() => (kapandi(), b.ws.close()), 4000);
        b.ws.onopen = () => (clearTimeout(b.z), coz(true));
        b.ws.onclose = kapandi;
        b.ws.onmessage = (e) => {
          try {
            const m = JSON.parse(e.data);
            b.bek.get(m[1])?.(m);
          } catch {}
        };
      });
    }
    return b;
  }
  /* Bir röleyle tek alışveriş: mesajı yolla, isle(m) bir değer döndürene kadar gelenleri ona ver. Cevap yoksa null. */
  async konus(url, no, mesaj, isle) {
    const b = this.bag(url);
    if (!(await b.acik) || b.ws.readyState !== 1) return null;
    clearTimeout(b.z);
    return new Promise((coz) => {
      const bitir = (v) => {
        clearTimeout(z);
        b.bek.delete(no);
        if (!b.bek.size) b.z = setTimeout(() => b.ws.close(), 15000);
        coz(v);
      };
      const z = setTimeout(() => bitir(null), 3000);
      b.bek.set(no, (m) => {
        const v = m ? isle(m) : null;
        if (v !== undefined) bitir(v);
      });
      b.ws.send(JSON.stringify(mesaj));
    });
  }
  /* Bütün rölelere aynı işi yaptır. Üçü cevap verince öbürlerini yarım saniyeden fazla bekleme. */
  async hepsi(is) {
    const c = [];
    let yeter;
    const uc = new Promise((r) => (yeter = r));
    const isler = this.adresler.map(async (u) => {
      const v = await is(u).catch(() => null);
      if (v != null && c.push(v) === 3) setTimeout(yeter, 500);
    });
    await Promise.race([Promise.all(isler), uc, bekle(6000)]);
    return c;
  }
  /* Rölelerdeki kayıtlar, olduğu gibi. Hiçbir röleye ulaşılamadıysa null. */
  async ham(suzgec) {
    const c = await this.hepsi((u) => {
      const no = rast();
      const o = [];
      return this.konus(u, no, ['REQ', no, { kinds: [TUR], '#d': [DEFTER], limit: 40, ...suzgec }], (m) => {
        if (m[0] === 'EVENT') o.length < 40 && o.push(m[2]);
        else if (m[0] === 'EOSE') return this.baglar.get(u)?.ws.send(JSON.stringify(['CLOSE', no])), o;
        else if (m[0] === 'CLOSED') return null;
      });
    });
    if (!c.length) return null;
    return [...new Map(c.flat().map((o) => [o?.id, o])).values()].slice(0, 80);
  }
  /* İmzası doğru ve süresi geçmemiş ad kayıtları */
  async sor(suzgec) {
    const l = await this.ham(suzgec);
    return l && (await Promise.all(l.map(kayitCoz))).filter(Boolean);
  }
  /* Yöneticinin etkinlik kaydı (ag.kaynak.js): başka bir anahtarla imzalanır, etiketi başkadır, yenisi eskisinin yerine geçer */
  async ozelYaz(anahtar, etiket, icerik, gun = 40) {
    const kim = onalti(schnorr.getPublicKey(anahtar));
    const an = Math.floor(Date.now() / 1000);
    const govde = { created_at: an, kind: TUR, tags: [['d', etiket], ['expiration', String(an + gun * 86400)]], content: icerik };
    const id = await ozet(JSON.stringify([0, kim, govde.created_at, govde.kind, govde.tags, govde.content]));
    return this.yaz({ id: onalti(id), pubkey: kim, ...govde, sig: onalti(await schnorr.signAsync(id, anahtar)) });
  }
  async ozelOku(etiket, kimler) {
    const l = await this.ham({ '#d': [etiket], authors: kimler, limit: 8 });
    return (l || []).filter((o) => kimler.includes(o?.pubkey) && typeof o.content === 'string').map((o) => o.content);
  }
  async yaz(olay) {
    const c = await this.hepsi((u) => this.konus(u, olay.id, ['EVENT', olay], (m) => (m[0] === 'OK' ? m[2] === true || null : undefined)));
    return c.length;
  }

  /* 'bos', 'benim', 'alinmis' ya da (röleye ulaşılamadıysa) 'bilinmiyor' */
  async durum(ad) {
    const x = await adOzeti(ad);
    const gelen = await this.sor({ '#x': [x] });
    if (!gelen) return 'bilinmiyor';
    const benim = kayitliAn(ad) || Infinity;
    let rakip = sonlar(gelen.filter((r) => r.k !== acik)).filter((r) => r.x === x && (r.ilk < benim || (r.ilk === benim && r.k < acik)));
    if (rakip.length) {
      // adını sonradan değiştirmiş ama bir röle bunu kaçırmış olabilir: kişinin en yeni kaydına bak
      const yeni = sonlar((await this.sor({ authors: rakip.slice(0, 20).map((r) => r.k) })) || []);
      rakip = rakip.filter((r) => !yeni.some((y) => y.k === r.k && y.z > r.z && y.x !== x));
    }
    return rakip.length ? 'alinmis' : benim < Infinity ? 'benim' : 'bos';
  }
  /* Adı bu tarayıcının üstüne yaz (ya da kaydını tazele) */
  async al(ad) {
    if (!kalici) return false;
    const simdi = Date.now();
    const ilk = kayitliAn(ad) || simdi;
    const an = Math.max(Math.floor(simdi / 1000), (d.an || 0) + 1);
    const govde = {
      created_at: an,
      kind: TUR,
      tags: [['d', DEFTER], ['x', await adOzeti(ad)], ['expiration', String(an + OMUR / 1000)]],
      content: JSON.stringify({ v: 1, ilk }),
    };
    const id = await ozet(JSON.stringify([0, acik, govde.created_at, govde.kind, govde.tags, govde.content]));
    const olay = { id: onalti(id), pubkey: acik, ...govde, sig: onalti(await schnorr.signAsync(id, gizli)) };
    if (!(await this.yaz(olay))) return false;
    Object.assign(d, { ad: iskelet(ad), ilk, z: simdi, an });
    return sakla();
  }
  /* Kaydın tazelenme zamanı geldi mi: günde bir yeter */
  get bayat() {
    return !(Date.now() - d.z < GUN);
  }
}

const adOzeti = async (ad) => onalti((await ozet(DEFTER + '/' + iskelet(ad))).subarray(0, 16));

/* Her kişinin yalnızca en yeni kaydı geçerlidir */
const sonlar = (kayitlar) => {
  const m = new Map();
  for (const r of kayitlar) if (!(m.get(r.k)?.z >= r.z)) m.set(r.k, r);
  return [...m.values()];
};

async function kayitCoz(o) {
  try {
    const z = o.created_at * 1000;
    if (o.kind !== TUR || !/^[0-9a-f]{64}$/.test(o.pubkey) || !Number.isInteger(o.created_at) || z > Date.now() + 600000 || z < Date.now() - OMUR) return null;
    const id = await ozet(JSON.stringify([0, o.pubkey, o.created_at, o.kind, o.tags, o.content]));
    if (onalti(id) !== o.id || !(await schnorr.verifyAsync(coz16(o.sig), id, coz16(o.pubkey)))) return null;
    const ilk = JSON.parse(o.content).ilk;
    return { k: o.pubkey, x: o.tags.find((t) => t[0] === 'x')?.[1], z, ilk: ilk >= ACILIS && ilk <= z + 60000 ? ilk : z };
  } catch {
    return null;
  }
}
