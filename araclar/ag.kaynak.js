/*
 * Kum Hattı ağ katmanı.
 *
 * Oyun tek bir "oda" arayüzü bekler: peers(), presence(), connected(), onConnection(), onPeers(), join(), leave().
 * Bu dosya o arayüzü kendi sunucumuz olmadan sağlar:
 *   - Lobi ve gruplar: kısa durum mesajları, birkaç ücretsiz ortak röleden aynı anda geçer (Kanal + YayinOda).
 *   - Maçlar: oyuncular birbirine WebRTC ile doğrudan bağlanır (MacOda). Röleler yalnızca tanışma için kullanılır.
 *     İki oyuncu doğrudan bağlanamazsa ikisini de gören üçüncü oyuncu paketleri aktarır.
 * Rölelerden gelen her şey güvenilmezdir: boyutu ve biçimi burada, içeriği oyunun kendisinde denetlenir.
 */
import { schnorr } from '@noble/secp256k1';
import { Defter, iskelet, kayitliAn, kisa } from './defter.kaynak.js';
import YONETICI from './yoneticiler.json'; // ad -> açık anahtar; gizli kodlar hiçbir dosyada durmaz

const SURUM = 'kumhatti/1';
const AYAR = {
  mqtt: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'],
  nostr: [
    'wss://relay.nostr.net',
    'wss://nostr.data.haus',
    'wss://relay.primal.net',
    'wss://relay.snort.social',
    'wss://nostr.sathoarder.com',
    'wss://nostr-01.yakihonne.com',
  ],
  buz: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }],
  // ad kayıtlarını saklayan röleler (defter.kaynak.js)
  defter: globalThis.KH_AG_AYAR?.nostr || [
    'wss://relay.nostr.net',
    'wss://relay.primal.net',
    'wss://relay.snort.social',
    'wss://nostr.sathoarder.com',
    'wss://nos.lol',
    'wss://relay.damus.io',
    'wss://offchain.pub',
  ],
  ...(globalThis.KH_AG_AYAR || {}),
};

const yaz8 = new TextEncoder();
const oku8 = new TextDecoder();
const simdi = () => performance.now();
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const HARF = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const rast = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => HARF[b % HARF.length]).join('');
const onalti = (u) => [...u].map((b) => b.toString(16).padStart(2, '0')).join('');
const ozet = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', yaz8.encode(s)));
const kimlikMi = (s) => typeof s === 'string' && /^[A-Za-z0-9]{8,24}$/.test(s);
const cagir = (kume, ...a) => {
  for (const f of [...kume])
    try {
      f(...a);
    } catch (e) {
      console.error(e);
    }
};

/* ---------- röleler ---------- */

class Role {
  constructor(url, kanal) {
    this.url = url;
    this.kanal = kanal;
    this.hazir = false;
    this.ara = 1000;
    this.sustu = 0; // röle "çok sık yazıyorsun" derse bu zamana kadar susulur
    this.baglan();
  }
  baglan() {
    let ws;
    try {
      ws = this.soket();
    } catch {
      return this.sonra();
    }
    this.ws = ws;
    const zaman = setTimeout(() => ws.readyState === 0 && ws.close(), 10000);
    ws.onopen = () => {
      clearTimeout(zaman);
      this.acildi();
    };
    ws.onmessage = (e) => {
      try {
        this.geldi(e.data);
      } catch {}
    };
    ws.onerror = () => {};
    ws.onclose = () => {
      clearTimeout(zaman);
      clearInterval(this.nabiz);
      this.hazirla(false);
      this.sonra();
    };
  }
  sonra() {
    if (this.emekli) return;
    setTimeout(() => this.baglan(), this.ara * (0.7 + Math.random() * 0.6));
    this.ara = Math.min(this.ara * 2, 60000);
  }
  hazirla(h) {
    if (this.hazir === h) return;
    this.hazir = h;
    if (h) this.ara = 1000;
    this.kanal.durum();
  }
  gonder(v) {
    if (this.ws?.readyState === 1) this.ws.send(v);
  }
}

/* MQTT 3.1.1, yalnızca QoS 0 */
class Mqtt extends Role {
  soket() {
    const ws = new WebSocket(this.url, 'mqtt');
    ws.binaryType = 'arraybuffer';
    this.tampon = new Uint8Array(0);
    this.sira = 0;
    return ws;
  }
  paket(bas, ...parca) {
    const govde = parca.flatMap((p) => (typeof p === 'string' ? ((p = yaz8.encode(p)), [p.length >> 8, p.length & 255, ...p]) : [...p]));
    const uz = [];
    let n = govde.length;
    do {
      const b = n % 128;
      n = (n - b) / 128;
      uz.push(n ? b | 128 : b);
    } while (n);
    this.gonder(new Uint8Array([bas, ...uz, ...govde]));
  }
  acildi() {
    this.paket(0x10, 'MQTT', [4, 2, 0, 120], 'kh' + rast(14));
    this.nabiz = setInterval(() => this.gonder(new Uint8Array([0xc0, 0])), 45000);
  }
  geldi(veri) {
    const gelen = new Uint8Array(veri);
    const t = new Uint8Array(this.tampon.length + gelen.length);
    t.set(this.tampon);
    t.set(gelen, this.tampon.length);
    let i = 0;
    for (;;) {
      let uz = 0;
      let k = 1;
      let j = i + 1;
      let b;
      do {
        if (j >= t.length || j - i > 4) {
          this.tampon = t.slice(i);
          if (j - i > 4) this.ws.close();
          return;
        }
        b = t[j++];
        uz += (b & 127) * k;
        k *= 128;
      } while (b & 128);
      if (uz > 262144) return this.ws.close();
      if (j + uz > t.length) {
        this.tampon = t.slice(i);
        return;
      }
      this.isle(t[i], t.subarray(j, j + uz));
      i = j + uz;
    }
  }
  isle(bas, g) {
    const tip = bas >> 4;
    if (tip === 2) {
      if (g[1] !== 0) return this.ws.close();
      const konular = [...this.kanal.konular.keys()];
      this.hazirla(true);
      if (konular.length) this.abone(...konular);
    } else if (tip === 9) this.kanal.aboneOldu();
    else if (tip === 3) {
      const n = (g[0] << 8) | g[1];
      const bas2 = 2 + n + (bas & 6 ? 2 : 0);
      this.kanal.geldi(oku8.decode(g.subarray(2, 2 + n)).slice(9), oku8.decode(g.subarray(bas2)));
    }
  }
  no() {
    this.sira = (this.sira % 65535) + 1;
    return [this.sira >> 8, this.sira & 255];
  }
  abone(...konular) {
    if (this.hazir) this.paket(0x82, this.no(), ...konular.flatMap((k) => ['kumhatti/' + k, [0]]));
  }
  birak(konu) {
    if (this.hazir) this.paket(0xa2, this.no(), 'kumhatti/' + konu);
  }
  yay(konu, metin) {
    if (this.hazir) this.paket(0x30, 'kumhatti/' + konu, yaz8.encode(metin));
  }
}

/* Nostr röleleri: saklanmayan (ephemeral) olaylar */
const NOSTR_TUR = 21923;
class Nostr extends Role {
  soket() {
    this.kimlik = rast(16);
    this.bitti = false;
    return new WebSocket(this.url);
  }
  acildi() {
    this.hazirla(true);
    this.iste();
  }
  iste() {
    clearTimeout(this.isteZ);
    this.isteZ = setTimeout(() => {
      const x = [...this.kanal.konular.keys()];
      if (!this.hazir || !x.length) return;
      this.bitti = false;
      this.gonder(JSON.stringify(['REQ', this.kimlik, { kinds: [NOSTR_TUR], '#x': x, since: Math.floor(Date.now() / 1000) - 300 }]));
    }, 5);
  }
  abone() {
    this.iste();
  }
  birak() {
    this.iste();
  }
  yay(olay) {
    if (this.hazir && simdi() > this.sustu) this.gonder(olay);
  }
  geldi(veri) {
    const [tur, a, b, c] = JSON.parse(veri);
    if (tur === 'EVENT') {
      const konu = b?.tags?.find?.((t) => t[0] === 'x')?.[1];
      // abonelik oturmadan gelenler eski olabilir, yalnızca taze olanı al
      if (konu && (this.bitti || Math.abs(Date.now() / 1000 - b.created_at) < 25)) this.kanal.geldi(konu, b.content);
    } else if (tur === 'EOSE') {
      this.bitti = true;
      this.kanal.aboneOldu();
    } else if ((tur === 'OK' && b === false) || tur === 'CLOSED') {
      const neden = String(tur === 'OK' ? c : b);
      if (/^rate-limited/.test(neden)) this.sustu = simdi() + 30000;
      else if (/^(blocked|restricted|auth-required|pow|invalid)/.test(neden)) {
        this.emekli = true;
        this.ws.close();
      } else if (tur === 'CLOSED') setTimeout(() => this.iste(), 4000);
    }
  }
}

/* Bütün röleleri tek bir yayın kanalı gibi gösterir; aynı mesajın kopyalarını eler. */
class Kanal {
  constructor() {
    this.konular = new Map();
    this.gorulen = new Set();
    this.dinle = new Set();
    this.aboneBek = new Set();
    this.sonDurum = false;
    this.imza = null;
    this.roleler = [];
    this.mqtt = AYAR.mqtt.map((u) => new Mqtt(u, this));
    this.nostr = AYAR.nostr.map((u) => new Nostr(u, this));
    this.roleler = [...this.mqtt, ...this.nostr];
  }
  get acik() {
    return this.roleler.some((r) => r.hazir);
  }
  durum() {
    const a = this.acik;
    if (a !== this.sonDurum) {
      this.sonDurum = a;
      cagir(this.dinle, a);
    }
  }
  aboneOldu() {
    const b = [...this.aboneBek];
    this.aboneBek.clear();
    cagir(b);
  }
  async abone(konu, f) {
    let k = this.konular.get(konu);
    if (!k) {
      this.konular.set(konu, (k = new Set()));
      for (const r of this.roleler) r.abone(konu);
      // en az bir röle aboneliği onaylayana kadar kısa süre bekle
      if (this.acik) await Promise.race([new Promise((r) => this.aboneBek.add(r)), bekle(500)]);
    }
    k.add(f);
    return () => {
      k.delete(f);
      if (!k.size && this.konular.get(konu) === k) {
        this.konular.delete(konu);
        for (const r of this.roleler) r.birak(konu);
      }
    };
  }
  gor(no) {
    this.gorulen.add(no);
    if (this.gorulen.size > 4000) for (const x of this.gorulen) if ((this.gorulen.delete(x), this.gorulen.size <= 3000)) break;
  }
  geldi(konu, m) {
    if (typeof m !== 'string' || m.length < 12 || m.length > 32000) return;
    const k = this.konular.get(konu);
    const no = m.slice(0, 10);
    if (!k || this.gorulen.has(no)) return;
    this.gor(no);
    cagir(k, m.slice(10));
  }
  async yay(konu, metin) {
    const no = rast(10);
    this.gor(no);
    for (const r of this.mqtt) r.yay(konu, no + metin);
    if (!this.nostr.some((r) => r.hazir)) return;
    if (!this.imza) {
      const { secretKey, publicKey } = schnorr.keygen();
      this.imza = { gizli: secretKey, acik: onalti(publicKey) };
    }
    const { gizli, acik } = this.imza;
    const o = { pubkey: acik, created_at: Math.floor(Date.now() / 1000), kind: NOSTR_TUR, tags: [['x', konu]], content: no + metin };
    const id = await ozet(JSON.stringify([0, o.pubkey, o.created_at, o.kind, o.tags, o.content]));
    const olay = JSON.stringify(['EVENT', { ...o, id: onalti(id), sig: onalti(await schnorr.signAsync(id, gizli)) }]);
    for (const r of this.nostr) r.yay(olay);
  }
}

/* ---------- odaların ortak yanı ---------- */

/* Her odanın rölelerdeki adı özetlenir, içeriği oda adından türeyen anahtarla şifrelenir. */
class Hat {
  constructor(kanal, ad, al) {
    this.kanal = kanal;
    this.ad = ad;
    this.al = al;
    this.zincir = Promise.resolve();
  }
  async ac() {
    const [k, a] = await Promise.all([ozet(`${SURUM}/konu/${this.ad}`), ozet(`${SURUM}/anahtar/${this.ad}`)]);
    this.konu = onalti(k.subarray(0, 16));
    this.anahtar = await crypto.subtle.importKey('raw', a, 'AES-GCM', false, ['encrypt', 'decrypt']);
    this.kes = await this.kanal.abone(this.konu, (m) => {
      this.zincir = this.zincir.then(() => this.coz(m)).catch(() => {});
    });
    if (this.bitti) this.kes();
  }
  /* Sayfa kapanırken şifrelemeye zaman kalmaz; ayrılma mesajını baştan hazırla. */
  async vedaHazirla(v) {
    this.vedaP = await this.sifrele(v);
  }
  veda() {
    if (this.vedaP) this.kanal.yay(this.konu, this.vedaP).catch(() => {});
  }
  async coz(m) {
    const b = Uint8Array.from(atob(m), (c) => c.charCodeAt(0));
    const d = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, this.anahtar, b.subarray(12));
    const v = JSON.parse(oku8.decode(d));
    if (!this.bitti && v && typeof v === 'object' && kimlikMi(v.p)) this.al(v);
  }
  async yolla(v) {
    if (this.anahtar) await this.kanal.yay(this.konu, await this.sifrele(v));
  }
  async sifrele(v) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.anahtar, yaz8.encode(JSON.stringify(v))));
    let s = '';
    for (const x of iv) s += String.fromCharCode(x);
    for (const x of d) s += String.fromCharCode(x);
    return btoa(s);
  }
  kapat() {
    this.bitti = true;
    this.kes?.();
  }
}

/*
 * Harita yüklenirken ya da telefon uykudayken sayfa saniyelerce donabilir. O süre karşı tarafın suskunluğu değildir:
 * donma bitince herkesin son görülme zamanı donma kadar ileri alınır, yoksa sağlam bağlantılar yanlışlıkla kapanır.
 * Arka plandaki sekmede ise zamanlayıcı dakikada bir çalışır ve bu da donma gibi görünür. Bu yüzden kimseye iki mesajı arasında
 * bir dakikadan fazla eklenmez, yoksa ayrılanlar listede asılı kalır.
 */
const EN_COK_EK = 60000;
const ekler = new WeakMap();
const donmaDuzelt = (oda, aralik, ...kumeler) => {
  const t = simdi();
  const dondu = t - (oda.sonTik ?? t) - aralik;
  oda.sonTik = t;
  if (dondu > 1000)
    for (const k of kumeler)
      for (const x of k.values()) {
        const e = ekler.get(x);
        const ek = e && e.son === x.son ? e.ek : 0;
        const payi = Math.min(dondu, EN_COK_EK - ek);
        x.son = Math.min(t, x.son + payi);
        ekler.set(x, { ek: ek + payi, son: x.son });
      }
  return t;
};

/*
 * Yönetici adları korumalıdır. Yönetici her odada "bu odadaki şu kimlik benim" diye imzalı bir kanıt taşır; kanıtsız gelen
 * "tasem" adı ekranda sıradan bir oyuncu adıyla görünür (eski ya da değiştirilmiş bir sayfa ne derse desin).
 */
const korumali = (() => {
  const b = new Map();
  return (ad) => {
    if (typeof ad !== 'string') return '';
    if (!b.has(ad)) {
      if (b.size > 500) b.clear();
      const i = iskelet(ad.slice(0, 32));
      b.set(ad, Object.hasOwn(YONETICI, i) ? i : '');
    }
    return b.get(ad);
  };
})();
const takma = (p) => 'Oyuncu' + (100 + ([...p].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7) % 900));
const kanitGecerli = async (p, y) => {
  try {
    const [ad, s] = y;
    if (!Object.hasOwn(YONETICI, ad) || typeof s !== 'string' || s.length !== 128) return '';
    return (await schnorr.verifyAsync(onaltiCoz(s), await kanitOzet(ad, p), onaltiCoz(YONETICI[ad]))) ? ad : '';
  } catch {
    return '';
  }
};

/* ---------- lobi ve grup: durumlar röleden yayınlanır ---------- */

class YayinOda {
  constructor(kanal, ad, { nabiz, omur, ara, sinir }) {
    Object.assign(this, { kanal, ad, nabiz, omur, ara, sinir });
    this.ben = rast(12);
    this.d = null;
    this.uye = new Map();
    this.giden = new Map(); // ayrılanlar: geciken ya da rölenin yinelediği eski bir mesaj onları listeye geri getirmesin
    this.kisiD = new Set();
    this.q = 0;
    this.sonG = -1e9;
    this.hat = new Hat(kanal, ad, (v) => this.al(v));
  }
  async ac() {
    await this.hat.ac();
    this.hat.vedaHazirla({ p: this.ben, b: 1 }).catch(() => {});
    await this.kanitla();
    this.selamla();
    this.z = setInterval(() => this.tik(), 1000);
    this.kanalD = (a) => a && this.selamla();
    this.kanal.dinle.add(this.kanalD);
    return this;
  }
  /* Yeni gelen "ben geldim" der, içeridekiler durumlarını hemen bildirir. */
  selamla() {
    for (const ms of [0, 450, 1500, 4000]) setTimeout(() => !this.cikti && this.gonder(1), ms);
  }
  /* Yönetici koduyla girilince ya da çıkılınca bu odadaki kanıtı yenile */
  async kanitla() {
    this.kanit = yonetim.kanit ? await yonetim.kanit(this.ben) : null;
  }
  gonder(selam) {
    if (this.cikti || this.uyku) return;
    clearTimeout(this.gz);
    this.gz = 0;
    this.sonG = simdi();
    this.sonY = this.js;
    this.hat.yolla({ p: this.ben, q: ++this.q, d: this.d, ...this.ekler(), ...(this.kanit ? { y: this.kanit } : {}), ...(selam ? { h: 1 } : {}) }).catch(() => {});
  }
  ekler() {
    return {};
  }
  planla(ms) {
    if (this.gz || this.cikti) return;
    this.gz = setTimeout(() => this.gonder(), ms);
  }
  presence(d) {
    const js = JSON.stringify(d);
    this.d = d;
    this.js = js;
    this.liste = null;
    if (js !== this.sonY) this.planla(Math.max(0, this.ara - (simdi() - this.sonG)));
    return Promise.resolve();
  }
  al(v) {
    if (v.p === this.ben) return;
    let u = this.uye.get(v.p);
    if (v.b) {
      this.giden.set(v.p, { q: u?.q || 0, t: simdi() });
      if (this.giden.size > 200) this.giden.delete(this.giden.keys().next().value);
      if (this.uye.delete(v.p)) this.degisti();
      return;
    }
    if (!Number.isInteger(v.q) || (u && v.q <= u.q)) return;
    // gerçekten dönen (telefonda sayfaya geri gelen) önce selam verir
    const g = this.giden.get(v.p);
    if (g && (v.q <= g.q || (!v.h && simdi() - g.t < 10000))) return;
    this.giden.delete(v.p);
    if (!u) {
      if (this.uye.size >= this.sinir) return;
      this.uye.set(v.p, (u = {}));
    }
    u.q = v.q;
    u.son = simdi();
    u.d = v.d && typeof v.d === 'object' ? v.d : undefined;
    u.a = Array.isArray(v.a) ? v.a : [];
    u.g = this.gorunen(v.p, u);
    if (Array.isArray(v.y) && u.y !== v.y[1]) {
      u.y = v.y[1];
      kanitGecerli(v.p, v.y).then((ad) => {
        u.yon = ad;
        u.g = this.gorunen(v.p, u);
        this.degisti();
      });
    }
    // kalabalık lobide herkes birden cevap vermesin; maç kuran her zaman cevap verir
    if (v.h && (this.d?.kh?.mc || Math.random() < 30 / (this.uye.size + 1))) this.planla(40 + Math.random() * Math.min(900, 60 * this.uye.size));
    this.degisti();
  }
  tik() {
    const t = donmaDuzelt(this, 1000, this.uye);
    let deg = false;
    for (const [p, u] of this.uye) if (t - u.son > this.omur) deg = this.uye.delete(p);
    if (deg) this.degisti();
    if (t - this.sonG > this.nabiz * (0.85 + 0.3 * Math.random())) this.gonder(!this.uye.size);
  }
  degisti() {
    this.liste = null;
    cagir(this.kisiD);
  }
  peers() {
    const t = simdi();
    if (!this.liste || t - this.listeT > 1000) {
      this.listeT = t;
      this.liste = [{ peer: this.ben, presence: this.d || {}, sameTab: true }];
      for (const [p, u] of this.uye) this.liste.push({ peer: p, presence: this.suz(u, t), sameTab: false });
    }
    return this.liste;
  }
  suz(u) {
    return u.g;
  }
  /* Karşı tarafın durumunun oyuna gösterilen hali: kanıtsız yönetici adı değiştirilir */
  gorunen(p, u) {
    const ad = u.d && korumali(u.d.n);
    return !ad || u.yon === ad ? u.d : { ...u.d, n: takma(p) };
  }
  connected() {
    return !this.cikti && this.kanal.acik;
  }
  onConnection(f) {
    this.kanal.dinle.add(f);
    (this.kapananlar ||= []).push(() => this.kanal.dinle.delete(f));
    return () => this.kanal.dinle.delete(f);
  }
  onPeers(f) {
    this.kisiD.add(f);
    return () => this.kisiD.delete(f);
  }
  veda() {
    this.hat.veda();
  }
  leave() {
    if (this.cikti) return Promise.resolve();
    this.veda();
    this.cikti = true;
    clearInterval(this.z);
    clearTimeout(this.gz);
    this.kanal.dinle.delete(this.kanalD);
    this.kapananlar?.forEach((f) => f());
    this.kisiD.clear();
    setTimeout(() => this.hat.kapat(), 50);
    return Promise.resolve();
  }
}

class Lobi extends YayinOda {
  constructor(kanal) {
    super(kanal, 'lobi', { nabiz: 25000, omur: 75000, ara: 1200, sinir: 400 });
    this.kotu = new Map(); // bağlanılamayan maçlar bir süre listede gösterilmez
    // Telefonda arka plana geçen sayfa birazdan dondurulur. Listede hayalet kalmasın diye hemen ayrıl, dönünce yeniden gel.
    if (globalThis.matchMedia?.('(pointer:coarse)').matches) document.addEventListener('visibilitychange', () => this.uyu(document.hidden));
  }
  uyu(e) {
    if (e === !!this.uyku) return;
    if (e) this.veda();
    this.uyku = e;
    if (!e) this.selamla();
  }
  suz(u, t) {
    const kh = u.g?.kh;
    const kod = kh?.mc?.c;
    if (!kod || (t - u.son < 40000 && !(this.kotu.get(String(kod).toLowerCase()) > t))) return u.g;
    return { ...u.g, kh: { ...kh, mc: null } };
  }
  /* Kimlik ve adın alındığı an: iki kişi aynı adla karşılaşırsa eski sahibi kalır (ad.kaynak.js) */
  ekler() {
    return { a: [kisa, kayitliAn(this.d?.kh?.n)] };
  }
  gorunen(p, u) {
    const ad = u.d && korumali(u.d.kh?.n);
    return !ad || u.yon === ad ? u.d : { ...u.d, kh: { ...u.d.kh, n: takma(p) } };
  }
  tik() {
    // veda etmeden kapanmış sekme: aynı tarayıcının yenisi varsa (ya da o tarayıcı biziz) nabzı kesilince beklemeden sil
    const son = this.sonGorulme();
    for (const u of this.uye.values()) if (simdi() - u.son > 32000 && (u.a[0] === kisa || u.son < son.get(u.a[0]))) u.son = -1e9;
    super.tik();
  }
  sonGorulme() {
    const son = new Map();
    for (const { a, son: t } of this.uye.values()) if (a[0]) son.set(a[0], Math.max(son.get(a[0]) ?? -1e9, t));
    return son;
  }
  /* Şu an gerçekten bağlı olanlar, her tarayıcıdan yalnızca en son görülen sekme */
  cevrimici() {
    const son = this.sonGorulme();
    return [...this.uye]
      .filter(([, u]) => u.g?.kh?.n && simdi() - u.son < 35000 && !(u.son < son.get(u.a[0])))
      .map(([p, u]) => ({ p, ad: String(u.g.kh.n), k: String(u.a[0] || ''), ilk: +u.a[1] || 0 }));
  }
  async join(ad) {
    ad = String(ad);
    const oda = ad.startsWith('mc-')
      ? new MacOda(this.kanal, ad, () => this.kotu.set(ad.slice(3), simdi() + 120000))
      : new YayinOda(this.kanal, ad, { nabiz: 8000, omur: 28000, ara: 600, sinir: 12 });
    odalar.add(oda);
    const cik = oda.leave.bind(oda);
    oda.leave = () => (odalar.delete(oda), cik());
    return oda.ac();
  }
}

/* ---------- maç: oyuncular birbirine doğrudan bağlanır ---------- */

class Bag {
  constructor(oda, p, arayan, n) {
    Object.assign(this, { oda, p, arayan, n });
    this.acik = false;
    this.basla = simdi();
    this.son = simdi();
    this.komsu = null;
    this.aday = [];
    this.bekleyen = [];
    const pc = (this.pc = new RTCPeerConnection({ iceServers: AYAR.buz, bundlePolicy: 'max-bundle' }));
    // sırasız ve tekrarsız: durum paketlerinde her zaman en yenisi önemlidir
    const ch = (this.ch = pc.createDataChannel('d', { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 }));
    ch.onopen = () => {
      this.acik = true;
      this.son = simdi();
      clearTimeout(this.zaman);
      oda.baglandi(this);
    };
    ch.onmessage = (e) => {
      this.son = simdi();
      if (typeof e.data === 'string') oda.paket(this, e.data);
    };
    ch.onclose = () => oda.koptu(this);
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') oda.koptu(this);
    };
    pc.onicecandidate = (e) => {
      if (!e.candidate || !this.sdpGitti) return;
      this.aday.push(e.candidate.toJSON());
      this.adayZ ||= setTimeout(() => {
        this.adayZ = 0;
        this.imle('i', { c: this.aday.splice(0) });
      }, 200);
    };
    this.zaman = setTimeout(() => !this.acik && oda.koptu(this), 14000);
  }
  imle(t, ek) {
    if (!this.kapali) this.oda.hat.yolla({ t, p: this.oda.ben, a: this.p, n: this.n, ...ek }).catch(() => {});
  }
  /* Adayların çoğu ilk 300 ms içinde bulunur; onları tek mesajda gönder. */
  async sdpYolla(t) {
    const pc = this.pc;
    if (pc.iceGatheringState !== 'complete')
      await Promise.race([
        bekle(300),
        new Promise((r) => pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && r())),
      ]);
    if (this.kapali) return;
    this.sdpGitti = true;
    this.imle(t, { s: pc.localDescription.sdp });
  }
  async teklif() {
    await this.pc.setLocalDescription(await this.pc.createOffer());
    await this.sdpYolla('o');
  }
  async cevapla(sdp) {
    await this.pc.setRemoteDescription({ type: 'offer', sdp });
    this.uzakVar();
    await this.pc.setLocalDescription(await this.pc.createAnswer());
    await this.sdpYolla('c');
  }
  async kabul(sdp) {
    if (this.pc.signalingState !== 'have-local-offer') return;
    await this.pc.setRemoteDescription({ type: 'answer', sdp });
    this.uzakVar();
  }
  uzakVar() {
    this.uzak = true;
    for (const c of this.bekleyen.splice(0)) this.pc.addIceCandidate(c).catch(() => {});
  }
  adaylar(c) {
    for (const x of c.slice(0, 40)) {
      if (!x || typeof x !== 'object') continue;
      if (this.uzak) this.pc.addIceCandidate(x).catch(() => {});
      else if (this.bekleyen.length < 60) this.bekleyen.push(x);
    }
  }
  yolla(m) {
    if (this.ch.readyState === 'open' && this.ch.bufferedAmount < 65536)
      try {
        this.ch.send(m);
      } catch {}
  }
  kapat() {
    this.kapali = true;
    this.acik = false;
    clearTimeout(this.zaman);
    clearTimeout(this.adayZ);
    this.ch.onclose = this.ch.onmessage = this.ch.onopen = this.pc.onconnectionstatechange = this.pc.onicecandidate = null;
    try {
      this.pc.close();
    } catch {}
  }
}

class MacOda {
  constructor(kanal, ad, olmadi) {
    Object.assign(this, { kanal, ad, olmadi });
    this.ben = rast(12);
    this.d = null;
    this.q = 0;
    this.bag = new Map(); // doğrudan bağlantılar
    this.uye = new Map(); // görülen oyuncular: doğrudan ya da aktarılan
    this.gorulen = new Map(); // tanışma mesajı gelenler
    this.yon = new Map(); // kanıtı doğrulanan yöneticiler
    this.kisiD = new Set();
    this.acilis = simdi();
    this.hat = new Hat(kanal, ad, (v) => this.al(v));
  }
  async ac() {
    await this.hat.ac();
    this.hat.vedaHazirla({ t: 'b', p: this.ben }).catch(() => {});
    await this.kanitla();
    for (const ms of [0, 300, 900, 2000, 4000]) setTimeout(() => this.selam(), ms);
    this.z = setInterval(() => this.tik(), 500);
    this.kanalD = (a) => a && this.selam();
    this.kanal.dinle.add(this.kanalD);
    return this;
  }
  async kanitla() {
    this.kanit = yonetim.kanit ? await yonetim.kanit(this.ben) : null;
  }
  selam(kime) {
    if (this.cikti) return;
    if (!kime) this.sonS = simdi();
    this.hat.yolla({ t: 's', p: this.ben, ...(this.kanit ? { y: this.kanit } : {}), ...(kime ? { a: kime } : {}) }).catch(() => {});
  }
  al(v) {
    if (v.p === this.ben || (v.a && v.a !== this.ben) || this.cikti) return;
    const { t, p, n } = v;
    let b = this.bag.get(p);
    if (t === 'b') {
      if (b) this.koptu(b, true);
      this.sil(p);
      this.gorulen.delete(p);
      return;
    }
    let g = this.gorulen.get(p);
    if (!g) {
      if (this.gorulen.size > 40) return;
      this.gorulen.set(p, (g = { deneme: 0, sonra: 0 }));
    }
    g.son = simdi();
    if (t === 's') {
      if (Array.isArray(v.y) && g.y !== v.y[1]) {
        g.y = v.y[1];
        kanitGecerli(p, v.y).then((ad) => ad && this.yon.set(p, ad));
      }
      if (b) return;
      if (this.ben < p) this.ara(p);
      else if (!v.a) this.selam(p);
    } else if (typeof n !== 'string' || n.length > 12) return;
    else if (t === 'o' && typeof v.s === 'string') {
      if (this.ben < p || (b && b.n === n) || this.bag.size >= 12) return;
      b?.kapat();
      this.bag.set(p, (b = new Bag(this, p, false, n)));
      for (const c of g.erken?.[n] || []) b.adaylar(c);
      g.erken = null;
      b.cevapla(v.s).catch(() => this.koptu(b));
    } else if (t === 'c' && typeof v.s === 'string') {
      if (b?.n === n && b.arayan) b.kabul(v.s).catch(() => this.koptu(b));
    } else if (t === 'i' && Array.isArray(v.c)) {
      if (b?.n === n) b.adaylar(v.c);
      else if (this.ben > p) ((g.erken = { [n]: g.erken?.[n] || [] })[n].push(v.c), g.erken[n].splice(0, g.erken[n].length - 10));
    }
  }
  ara(p) {
    const g = this.gorulen.get(p);
    if (this.cikti || this.bag.has(p) || this.bag.size >= 12 || !g || g.sonra > simdi()) return;
    g.deneme++;
    const b = new Bag(this, p, true, rast(8));
    this.bag.set(p, b);
    b.teklif().catch(() => this.koptu(b));
  }
  baglandi(b) {
    const g = this.gorulen.get(b.p);
    if (g) g.deneme = 0;
    this.komsuYolla();
    if (this.d) b.yolla('D' + this.q + '|' + this.js);
  }
  koptu(b, veda) {
    if (b.kapali) return;
    b.kapat();
    if (this.bag.get(b.p) !== b) return;
    this.bag.delete(b.p);
    const g = this.gorulen.get(b.p);
    // yeniden dene, ama her seferinde biraz daha seyrek
    if (g) {
      g.sonra = simdi() + Math.min(20000, 600 * 2 ** g.deneme);
      g.deneme ||= 1;
    }
    const u = this.uye.get(b.p);
    if (u && u.yol === b.p && !veda) u.son = Math.min(u.son, simdi() - 3500); // aktaran biri varsa kalır
    this.komsuYolla();
  }
  sil(p) {
    if (this.uye.delete(p)) this.degisti();
  }
  komsular() {
    const k = [];
    for (const b of this.bag.values()) if (b.acik) k.push(b.p);
    return k;
  }
  komsuYolla() {
    this.sonK = simdi();
    const m = 'K' + JSON.stringify(this.komsular());
    for (const b of this.bag.values()) if (b.acik) b.yolla(m);
  }
  /* x ile y birbirini görmüyorsa aktarma işi, ikisini de görenlerin en küçüğünündür. */
  aktarici(x, y) {
    for (const b of this.bag.values()) if (b.acik && b.p < this.ben && b.komsu?.has(x) && b.komsu.has(y)) return false;
    return true;
  }
  paket(b, m) {
    const tur = m[0];
    if (tur === 'D' || tur === 'R') {
      if (m.length > 16000) return;
      const i = m.indexOf('|');
      const j = tur === 'R' ? m.indexOf('|', i + 1) : i;
      if (i < 1 || j < 0) return;
      const kim = tur === 'R' ? m.slice(1, i) : b.p;
      const q = +m.slice(tur === 'R' ? i + 1 : 1, j);
      if (!kimlikMi(kim) || kim === this.ben || !Number.isInteger(q)) return;
      if (tur === 'R' && this.bag.get(kim)?.acik) return;
      this.durumAl(kim, q, m.slice(j + 1), b.p);
      if (tur === 'D')
        for (const c of this.bag.values())
          if (c !== b && c.acik && c.komsu && !c.komsu.has(kim) && this.aktarici(kim, c.p)) c.yolla('R' + kim + '|' + q + m.slice(j));
    } else if (tur === 'K') {
      try {
        const k = JSON.parse(m.slice(1));
        if (Array.isArray(k)) b.komsu = new Set(k.filter(kimlikMi).slice(0, 16));
      } catch {}
    } else if (tur === 'B') {
      for (const c of this.bag.values()) if (c !== b && c.acik && c.komsu && !c.komsu.has(b.p)) c.yolla('X' + b.p);
      const p = b.p;
      this.koptu(b, true);
      this.sil(p);
      this.gorulen.delete(p);
    } else if (tur === 'X') {
      const p = m.slice(1);
      if (this.uye.get(p)?.yol === b.p) this.sil(p);
    }
  }
  durumAl(kim, q, js, yol) {
    let u = this.uye.get(kim);
    if (u && q <= u.q) return;
    let d;
    try {
      d = JSON.parse(js);
    } catch {
      return;
    }
    if (!d || typeof d !== 'object') return;
    const ad = korumali(d.n);
    if (ad && this.yon.get(kim) !== ad) d.n = takma(kim);
    const yeni = !u;
    if (yeni) {
      if (this.uye.size >= 12) return;
      this.uye.set(kim, (u = {}));
    }
    Object.assign(u, { q, d, yol, son: simdi() });
    this.liste = null;
    this.gordu = true;
    if (yeni) cagir(this.kisiD);
  }
  presence(d) {
    this.d = d;
    this.js = JSON.stringify(d);
    const m = 'D' + ++this.q + '|' + this.js;
    for (const b of this.bag.values()) if (b.acik) b.yolla(m);
    this.liste = null;
    return Promise.resolve();
  }
  tik() {
    const t = donmaDuzelt(this, 500, this.bag, this.uye, this.gorulen);
    // bağlantı ayaktaysa sabırlı ol: karşı taraf harita yüklüyor olabilir
    for (const b of [...this.bag.values()]) if (b.acik && t - b.son > (b.pc.connectionState === 'connected' ? 20000 : 8000)) this.koptu(b);
    for (const [p, u] of this.uye) if (t - u.son > (this.bag.get(p)?.acik ? 20000 : 6000)) this.sil(p);
    for (const [p, g] of this.gorulen) {
      if (t - g.son > 45000 && !this.bag.has(p)) this.gorulen.delete(p);
      else if (this.ben < p && !this.bag.has(p) && t > g.sonra && t - g.son < 45000 && g.deneme) this.ara(p);
    }
    if (t - (this.sonK || 0) > 1000) this.komsuYolla();
    if (t - this.sonS > 11000 + Math.random() * 3000) this.selam();
  }
  degisti() {
    this.liste = null;
    cagir(this.kisiD);
  }
  peers() {
    if (!this.liste) {
      this.liste = [{ peer: this.ben, presence: this.d || {}, sameTab: true }];
      for (const [p, u] of this.uye) this.liste.push({ peer: p, presence: u.d, sameTab: false });
    }
    return this.liste;
  }
  connected() {
    return !this.cikti;
  }
  onConnection() {
    return () => {};
  }
  onPeers(f) {
    this.kisiD.add(f);
    return () => this.kisiD.delete(f);
  }
  veda() {
    this.hat.veda();
    for (const b of this.bag.values()) for (let i = 0; i < 3; i++) b.yolla('B');
  }
  leave() {
    if (this.cikti) return Promise.resolve();
    this.veda();
    this.cikti = true;
    if (!this.gordu && simdi() - this.acilis > 3000) this.olmadi?.();
    clearInterval(this.z);
    this.kanal.dinle.delete(this.kanalD);
    this.kisiD.clear();
    const bag = [...this.bag.values()];
    setTimeout(() => {
      for (const b of bag) b.kapat();
      this.hat.kapat();
    }, 120);
    return Promise.resolve();
  }
}

/* ---------- yönetim: imzalı hediyeler ---------- */

/*
 * Takma adı herkes değiştirebilir, bu yüzden yöneticiyi ad değil gizli kod belirler. Koddan bir imza anahtarı türer.
 * Her hediye bu anahtarla imzalanır ve alan oyuncu imzayı buradaki açık anahtarla doğrular: kodu bilmeyen hediye gönderemez.
 */
const onaltiCoz = (s) => Uint8Array.from(String(s).match(/[0-9a-f]{2}/g) || [], (x) => parseInt(x, 16));
const hediyeOzet = (g) => ozet(`${SURUM}/hediye|${g}`);
const kanitOzet = (ad, p) => ozet(`${SURUM}/kimlik|${ad}|${p}`);
const ETKINLIK = 'kumhatti/etkinlik';
const yonetim = {
  adlar: Object.keys(YONETICI),
  ben: null,
  async gir(ad, kod) {
    const m = await crypto.subtle.importKey('raw', yaz8.encode(String(kod).toUpperCase().replace(/[^A-Z0-9]/g, '')), 'PBKDF2', false, ['deriveBits']);
    const tuz = yaz8.encode(`${SURUM}/yonetici/${ad}`);
    const gizli = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: tuz, iterations: 200000 }, m, 256));
    if (!Object.hasOwn(YONETICI, ad) || onalti(schnorr.getPublicKey(gizli)) !== YONETICI[ad]) return false;
    this.ben = ad;
    this.imzala = async (h) => {
      const g = JSON.stringify({ v: 1, id: rast(14), z: Date.now(), ...h });
      return { y: ad, g, s: onalti(await schnorr.signAsync(await hediyeOzet(g), gizli)) };
    };
    this.kanit = async (p) => [ad, onalti(await schnorr.signAsync(await kanitOzet(ad, p), gizli))];
    this.sakla = (paket) => defter.ozelYaz(gizli, ETKINLIK, JSON.stringify(paket));
    kanitla();
    return true;
  },
  cik() {
    this.ben = this.imzala = this.kanit = this.sakla = null;
    kanitla();
  },
  /* Yöneticinin imzaladığı paketin içi; imza tutmuyorsa null */
  async coz(p) {
    try {
      if (!p || typeof p.g !== 'string' || p.g.length > 600 || !Object.hasOwn(YONETICI, p.y)) return null;
      if (!(await schnorr.verifyAsync(onaltiCoz(p.s), await hediyeOzet(p.g), onaltiCoz(YONETICI[p.y])))) return null;
      return JSON.parse(p.g);
    } catch {
      return null;
    }
  },
  /* Etkinlik durumu { y, n, z } (etkinlik/saat.js) */
  async etkinlik(p) {
    const h = await this.coz(p);
    const an = (x) => Number.isInteger(x) && x >= 0 && x < 1e14;
    return h?.v === 1 && h.tur === 'etk' && an(h.y) && an(h.n) && an(h.z) ? { y: h.y, n: h.n, z: h.z } : null;
  },
  /* Kalıcı kayıttaki en yeni durum ve imzalı paketi: [durum, paket] ya da null */
  async etkinlikOku() {
    let son = null;
    for (const c of await defter.ozelOku(ETKINLIK, Object.values(YONETICI)))
      try {
        const { y, g, s } = JSON.parse(c);
        const h = await this.etkinlik({ y, g, s });
        if (h && !(son?.[0].z >= h.z)) son = [h, { y, g, s }];
      } catch {}
    return son;
  },
  /* İmzası doğru ve içeriği geçerli olan hediyeyi döndürür, yoksa null */
  async dogrula(p) {
    try {
      const h = await this.coz(p);
      if (!h) return null;
      const kasa = globalThis.KH?.K.kasalar.length || 17;
      const sinir = h.tur === 'skin' ? kasa * 80 : h.tur === 'kasa' ? kasa : 0;
      const tam = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
      if (h.v !== 1 || !kimlikMi(h.id) || !tam(h.no, 0, sinir - 1) || !tam(h.adet, 1, 100) || !Number.isFinite(h.z)) return null;
      return { ...h, kimden: p.y };
    } catch {
      return null;
    }
  },
  /* Çevrimiçi oyunculara kanal: hediye gelince f(hediye), karşı taraf alınca alindi(id, kimlik), etkinlik durumu gelince
     etk(durum, paket), yeni giren biri etkinliği sorunca sor(bildiği an) */
  async kanal(f, alindi, etk, sor) {
    const l = await lobiAc();
    if (!l) return null;
    const hat = new Hat(l.kanal, 'yonetim', async (v) => {
      if (v.t === 'a') return typeof v.id === 'string' && alindi(v.id, v.p);
      if (v.t === 'e') return this.etkinlik(v).then((h) => h && etk?.(h, { y: v.y, g: v.g, s: v.s }));
      if (v.t === 's') return v.p !== l.ben && sor?.(+v.z || 0);
      const h = v.t === 'h' && (await this.dogrula(v));
      if (!h || (h.kime !== l.ben && h.kime !== '*') || Math.abs(Date.now() - h.z) > 1800000) return;
      if (v.p !== l.ben && f(h)) hat.yolla({ t: 'a', p: l.ben, id: h.id }).catch(() => {});
    });
    await hat.ac();
    return { yolla: (paket, t = 'h') => hat.yolla({ t, p: l.ben, ...paket }) };
  },
};

/* ---------- oyuna açılan kapı ---------- */

const odalar = new Set();
const kanitla = () => {
  for (const o of odalar) o.kanitla().then(() => (o.gonder ? o.gonder() : o.selam()));
};
const defter = new Defter(AYAR.defter);
let lobi = null;
let lobiO = null;
const lobiAc = () =>
  (lobi ||= (async () => {
    if (!globalThis.RTCPeerConnection || !globalThis.crypto?.subtle || !globalThis.WebSocket) return null;
    const l = new Lobi(new Kanal());
    odalar.add(l);
    await l.ac();
    lobiO = l;
    return l;
  })().catch((e) => (console.error(e), null)));

addEventListener('pagehide', () => {
  for (const o of odalar) o.veda();
});

globalThis.KH_AG = {
  use: (ad) => (ad === 'room' ? lobiAc() : Promise.resolve(null)),
  yonetim,
  /* Adlar tek kişiliktir (defter.kaynak.js, ad.kaynak.js) */
  adlar: {
    iskelet,
    kisa,
    durum: (ad) => defter.durum(ad),
    al: (ad) => defter.al(ad),
    bayat: () => defter.bayat,
    kayitliAn,
    ben: () => lobiO?.ben || '',
    cevrimici: () => lobiO?.cevrimici() || [],
  },
  /* Grup kodunu bağlantı olarak paylaş */
  async davet(kod, uyar) {
    const url = `${location.origin}${location.pathname}#grup-${kod}`;
    try {
      await navigator.clipboard.writeText(url);
      uyar('Davet bağlantısı kopyalandı, arkadaşına gönder');
    } catch {
      uyar('Bağlantıyı elle kopyala: ' + url);
    }
  },
};
