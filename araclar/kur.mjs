/*
 * Oyunun Claude'dan indirilen klasöründen (index.html, game.js, a/) sitenin oyna/ klasörünü kurar.
 *
 *   npm i esbuild @noble/secp256k1 sharp
 *   node araclar/kur.mjs <oyun klasörü>
 *
 * Site adresi araclar/adres.txt içindedir. Alan adı değişince o satırı değiştirip betiği yeniden çalıştır:
 * bütün sayfalar, site haritası ve (kendi alan adınsa) CNAME dosyası yeni adrese göre yazılır.
 *
 * Oyun dosyaları değiştirilmeden alınır; yalnızca aşağıdaki "uyarlama" listesi uygulanır.
 * Listedeki bir satır oyunda bulunamazsa betik durur, sessizce bozuk site üretmez.
 */
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kucukler } from './kucult.mjs';

const kok = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const oyun = resolve(process.argv[2] || '');
const cikti = join(kok, 'oyna');
const ADRES = readFileSync(join(kok, 'araclar/adres.txt'), 'utf8').trim().replace(/\/$/, '');
if (!process.argv[2] || !existsSync(join(oyun, 'game.js'))) throw Error('Kullanım: node araclar/kur.mjs <oyun klasörü>');

function uyarla(metin, liste, ad) {
  for (const [eski, yeni, adet = 1] of liste) {
    const n = metin.split(eski).length - 1;
    if (n !== adet) throw Error(`${ad}: "${eski.slice(0, 60)}" ${adet} kez beklenirken ${n} kez bulundu`);
    metin = metin.split(eski).join(yeni);
  }
  return metin;
}

/*
 * Tarayıcılar dosyaları bir süre saklar. Adrese içeriğin özeti eklenir (game.js?v=...): dosya değişince adres de değişir,
 * kimse eski ve yeni dosyaları karışık kullanmaz.
 */
const ozet = (...veri) => veri.reduce((h, v) => h.update(v), createHash('sha256')).digest('hex').slice(0, 10);
const varlik = ozet(readFileSync(join(kok, 'araclar/kucult.mjs')), ...readdirSync(join(oyun, 'a')).sort().flatMap((f) => [f, readFileSync(join(oyun, 'a', f))]));

/* ---- oyun kodu ---- */
const js = uyarla(
  readFileSync(join(oyun, 'game.js'), 'utf8'),
  [
    // çok oyunculu bağlantı artık sitenin kendi ağ katmanından (ag.js) gelir
    ['window.claude', 'window.KH_AG', 3],
    // "Davet et" düğmesi grup bağlantısını kopyalar
    [
      'let u=document.createElement("claude-share");u.hidden=!0,u.append(i("Davet et","ince",()=>{}));',
      'let u=i("Davet et","ince",()=>window.KH_AG?.davet(t.grupKod,y=>this.uyar(y)));',
    ],
    ['\\xC7ok oyunculu i\\xE7in Claude hesab\\u0131yla a\\xE7\\u0131lm\\u0131\\u015F olmal\\u0131', '\\u0130nternetini kontrol edip tekrar dene'],
    // yavaş bağlantılarda maça girmek için daha uzun bekle (oyuncu bulununca hemen devam eder)
    ['sure:s=3800', 'sure:s=7000'],
    // grup lideri başka bir maçla birleşirse arkadaşları eski odayı beklemesin, yeni maça kendiliğinden geçsin
    [
      'let o=await $h(()=>{let l=this.es(a);return l.length?l:null},e?700:s);',
      'let o=await $h(()=>{let l=this.es(a);return l.length?l:this.vazgec?.()?"x":null},e?700:s);o==="x"&&(o=null);',
    ],
    [
      'if(this.hal!=="bos")return;this.hal="ariyor";let i=++this.no;this.K.ui?.arama("Ma\\xE7a ba\\u011Flan\\u0131yor");',
      'if(this.hal!=="bos")return;this.hal="ariyor";let i=++this.no;this.K.ui?.arama("Ma\\xE7a ba\\u011Flan\\u0131yor");this.ot.vazgec=()=>{let y=this.gr.uye.get(this.gr.lider)?.mk;return!!y&&y.z!==this.mkZ};',
    ],
    ['i!==this.no)return this.ot.cik();this.girdi(t,e)}catch(n){if(i!==this.no)return;this.hal="bos",this.hazir=!1,',
     'i!==this.no)return this.ot.cik();this.ot.vazgec=null;this.girdi(t,e)}catch(n){if(i!==this.no)return;this.ot.vazgec=null;let y=this.gr.uye.get(this.gr.lider)?.mk;if(y&&y.z!==this.mkZ)return this.hal="bos",this.mkZ=y.z,this.macaGir(y.c,y.h);this.hal="bos",this.hazir=!1,'],
    // hediye kasalar ve yöneticinin sonsuz kasası ücretsiz açılır (yonetim.js)
    ['if(this.donuyor||!i.hazir||i.para<Tr)return;this.acilis=!0,i.harca(Tr);', 'if(this.donuyor||!i.hazir||!window.KH_BEDAVA?.(t)&&i.para<Tr)return;this.acilis=!0,window.KH_BEDAVA?.(t,1)||i.harca(Tr);'],
    ['o=e.hazir&&e.para>=Tr;', 'o=e.hazir&&(window.KH_BEDAVA?.(t)||e.para>=Tr);'],
    ['a.append("Kasay\\u0131 a\\xE7",Kt("small","",es(Tr)))', 'a.append("Kasay\\u0131 a\\xE7",Kt("small","",window.KH_BEDAVA?.(t)?"\\xDCcretsiz":es(Tr)))'],
    ['_.disabled=n.para<Tr', '_.disabled=!window.KH_BEDAVA?.(e.k)&&n.para<Tr'],
    ['Mn("Bir kasa daha a\\xE7, "+es(Tr),"ince"', 'Mn("Bir kasa daha a\\xE7, "+(window.KH_BEDAVA?.(e.k)?"\\xFCcretsiz":es(Tr)),"ince"'],
    ['Kt("small","s",m?`${m}/80 sende`:`B\\u0131\\xE7a\\u011F\\u0131: ${d.bic[1]}`)', 'Kt("small","s",(m?`${m}/80 sende`:`B\\u0131\\xE7a\\u011F\\u0131: ${d.bic[1]}`)+(window.KH_HEDIYE?.(p)||""))'],
    ['get kol(){return ou}', 'skinBilgi:an,kasalar:Xs,nadir:zn,get kol(){return ou}'],
    // telefonda küçük resimler iner (bellek.kaynak.js, kucult.mjs)
    ['fetch("a/"+r)', `fetch((window.KH_K?.[r]?"k/":"a/")+r+"?v=${varlik}")`],
    ['url(a/skin_', 'url(${window.KH_K?"k":"a"}/skin_'],
    ['await createImageBitmap(r,{imageOrientation:', 'await(window.KH_RESIM||createImageBitmap)(r,{imageOrientation:'],
    ['$s.al(e,512)', '$s.al(e,window.KH_K?256:512)'],
    ['.firin.al(t,1024)', '.firin.al(t,window.KH_K?512:1024)'],
    ['vt.q==="dusuk"||vt.maxT<4096?1024:2048', 'window.KH_K?512:vt.q==="dusuk"||vt.maxT<4096?1024:2048'],
    ['vt.q==="yuksek"?1.5:1)', 'vt.q==="yuksek"?1.5:window.KH_SEVIYE===1?1.35:1)'],
    // ilk 5 raundu alan takım maçı kazanır, 4 raunt sonra taraflar değişir
    ['FA=7,OA=6', 'FA=5,OA=4'],
    // botlar maçtaki bir oyuncunun adını almasın
    [
      'Kv.filter(f=>!c.includes(f))[Bn()*(Kv.length-c.length)|0]',
      '(y=>y[Bn()*y.length|0])(Kv.filter(f=>!c.includes(f)&&f!==this.ad&&![...this.ot.uye.values()].some(y=>y.n===f)))',
    ],
    // dokunmatik çubuk her açıda yürütür (jx, jy: dokun.js)
    ['i=e?(Qe.KeyW||Qe.ArrowUp?1:0)-(Qe.KeyS||Qe.ArrowDown?1:0):0', 'i=e?(Qe.KeyW||Qe.ArrowUp?1:0)-(Qe.KeyS||Qe.ArrowDown?1:0)+(Qe.jy||0):0'],
    ['n=e?(Qe.KeyD||Qe.ArrowRight?1:0)-(Qe.KeyA||Qe.ArrowLeft?1:0):0', 'n=e?(Qe.KeyD||Qe.ArrowRight?1:0)-(Qe.KeyA||Qe.ArrowLeft?1:0)+(Qe.jx||0):0'],
    ['"Kapatmak i\\xE7in M"', '"Kapatmak i\\xE7in "+(document.body.classList.contains("dokun")?"dokun":"M")'],
    // telefonda otomatik kalite hafif ayarla başlar
    ['Sn.q==="oto"?"yuksek":Sn.q', 'Sn.q==="oto"?(matchMedia("(pointer:coarse)").matches?"dusuk":"yuksek"):Sn.q'],
  ],
  'game.js',
);

/* ---- telefonlar için küçük resimler ---- */
rmSync(cikti, { recursive: true, force: true });
const kucuk = await kucukler(join(oyun, 'a'), join(cikti, 'k'));

/* ---- oyun sayfası ---- */
const html = readFileSync(join(oyun, 'index.html'), 'utf8');
const bas = html.indexOf('<style>\n:root{color-scheme:dark');
const son = html.indexOf('</style>', bas);
const govdeSon = html.indexOf('<script src="game.js"></script>');
if (bas < 0 || son < 0 || govdeSon < 0) throw Error('index.html beklenen biçimde değil');
const stil = html.slice(bas + 8, son).replace(/--claude-[a-z]+:[^;}]+;?/g, '');
const govde = uyarla(
  html.slice(son + 8, govdeSon),
  [
    ['<claude-people></claude-people><claude-comment></claude-comment><claude-share></claude-share>', ''],
    ['alt="Kum Hattı" width="1600" height="800"></h1><div id="iz">', 'alt="Kum Hattı" width="1600" height="800" fetchpriority="high"></h1><div id="iz">'],
  ],
  'index.html',
);
if (/claude/i.test(stil + govde + js)) throw Error('Claude\'a özel bir parça kalmış');

const baslik = "Kum Hattı Oyna: Tarayıcıda 5'e 5 Nişancı Oyunu";
const aciklama = "Kum Hattı'nı tarayıcında aç ve hemen oyna. Ücretsiz, indirme ve üyelik yok. 5'e 5 takım maçı, boş yerleri botlar doldurur.";
const sayfa = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<script>
/* Tarayıcı eski bir sayfayı saklamışsa yayındaki sürümü aç. Maçta, grupta ya da yazı yazarken dokunma. */
(() => {
  const S = '%SURUM%', soran = new URLSearchParams(location.search).get('s');
  if (soran) history.replaceState(null, '', location.pathname + location.hash);
  const bos = () => !window.KH?.ready || (KH.K.mod === 'menu' && KH.mac.hal === 'bos' && !KH.mac.grupKod && !KH.K.kol?.ortulu && !/^(INPUT|SELECT)$/.test(document.activeElement?.tagName));
  const bak = async () => {
    try {
      const v = (await (await fetch('surum.txt?' + Date.now(), { cache: 'no-store' })).text()).trim();
      if (/^[0-9a-f]{10}$/.test(v) && v !== S && v !== soran && bos()) location.replace(location.pathname + '?s=' + v + location.hash);
    } catch {}
  };
  let son = Date.now();
  bak();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || Date.now() - son < 60000) return;
    son = Date.now();
    bak();
  });
})();
</script>
<title>${baslik}</title>
<meta name="description" content="${aciklama}">
<link rel="canonical" href="${ADRES}/oyna/">
<meta name="theme-color" content="#14202c">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Kum Hattı">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Kum Hattı">
<meta property="og:locale" content="tr_TR">
<meta property="og:title" content="${baslik}">
<meta property="og:description" content="${aciklama}">
<meta property="og:url" content="${ADRES}/oyna/">
<meta property="og:image" content="${ADRES}/gorsel/paylas.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../favicon.ico" sizes="48x48">
<link rel="icon" href="../simge.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../simge-180.png">
<link rel="manifest" href="../site.webmanifest">
<link rel="preload" href="../yazi/overpass-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../yazi/overpass-tr.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="game.js" as="script">
<link rel="stylesheet" href="../yazi/overpass.css">
<style>[hidden]{display:none!important}img{max-width:100%}
${stil}
/* site */
#nav h1 a{display:block}
</style>
</head>
<body>
<noscript><p style="padding:24px">Kum Hattı'nı oynamak için tarayıcında JavaScript açık olmalı.</p></noscript>
${govde}<script>window.KH_KUCUK=${JSON.stringify(kucuk)}</script>
<script src="ag.js"></script>
<script src="dokun.js"></script>
<script src="yonetim.js"></script>
<script src="game.js"></script>
</body>
</html>
`.replace('<header id="nav"><h1><img', '<header id="nav"><h1><a href="../"><img').replace(/(<header id="nav"><h1><a href="\.\.\/"><img[^>]*>)<\/h1>/, '$1</a></h1>');

/* ---- yaz ---- */
cpSync(join(oyun, 'a'), join(cikti, 'a'), { recursive: true });
writeFileSync(join(cikti, 'game.js'), js);
writeFileSync(join(cikti, 'index.html'), sayfa);
await build({
  entryPoints: { ag: join(kok, 'araclar/ag.kaynak.js'), dokun: join(kok, 'araclar/dokun.kaynak.js'), yonetim: join(kok, 'araclar/yonetim.kaynak.js') },
  outdir: cikti,
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2021',
  legalComments: 'eof',
  logLevel: 'warning',
});

/* ---- betiklere sürüm ekle ---- */
let surumlu = readFileSync(join(cikti, 'index.html'), 'utf8');
for (const f of ['ag.js', 'dokun.js', 'yonetim.js', 'game.js']) {
  const v = `${f}?v=${ozet(readFileSync(join(cikti, f)))}`;
  if (!surumlu.includes(`src="${f}"`)) throw Error(f + ' sayfada yok');
  surumlu = surumlu.replaceAll(`src="${f}"`, `src="${v}"`).replaceAll(`href="${f}"`, `href="${v}"`);
}
const surum = ozet(surumlu);
writeFileSync(join(cikti, 'index.html'), uyarla(surumlu, [['%SURUM%', surum]], 'index.html'));
writeFileSync(join(cikti, 'surum.txt'), surum + '\n');

/* ---- ana sayfa ve Google dosyaları ---- */
// ilk açılışta inen dosyalar (gece haritası, skinler ve öbür silahlar sonradan iner), sunucunun sıkıştırdığı haliyle
const inen = (f) => (/\.(json|js|svg|html)$/.test(f) ? gzipSync(readFileSync(f)).length : statSync(f).size);
const sonradan = /^(s_|h_|gece|skin_|kasa_|lm_gece|gok_|reis_|meltem_|lodos_|poyraz_|karayel_)|_b\.webp$/;
const ilkMB = (yol) =>
  Math.round((readdirSync(join(cikti, 'a')).filter((f) => !sonradan.test(f)).reduce((t, f) => t + inen(join(cikti, yol(f), f)), 0) + inen(join(cikti, 'game.js'))) / 1e6);
const MB = ilkMB(() => 'a');
const telefonMB = ilkMB((f) => (kucuk[f] ? 'k' : 'a'));
const tarih = new Date().toISOString().slice(0, 10);
for (const ad of readdirSync(join(kok, 'araclar/sayfa')))
  writeFileSync(join(kok, ad), readFileSync(join(kok, 'araclar/sayfa', ad), 'utf8').replaceAll('%ADRES%', ADRES).replaceAll('%TARIH%', tarih).replaceAll('%MB%', MB).replaceAll('%TELEFONMB%', telefonMB));
writeFileSync(join(kok, '.nojekyll'), '');
if (/github\.io$/.test(ADRES)) rmSync(join(kok, 'CNAME'), { force: true });
else writeFileSync(join(kok, 'CNAME'), ADRES.replace(/^https?:\/\//, '') + '\n');

/* ---- denetle: yükleme çubuğunun beklediği her dosya yerinde mi ---- */
const boylar = JSON.parse(/window\.KH_SIZES=(\{.*?\})/.exec(html)[1]);
for (const [ad, boy] of Object.entries(boylar)) {
  const g = statSync(join(cikti, 'a', ad)).size;
  if (g !== boy) throw Error(`${ad}: ${boy} bayt beklenirken ${g}`);
}
console.log(`Tamam: ${Object.keys(boylar).length} oyun dosyası, ag.js ${statSync(join(cikti, 'ag.js')).size} bayt, dokun.js ${statSync(join(cikti, 'dokun.js')).size} bayt, ilk indirme ~${MB} MB (telefonda ~${telefonMB} MB), adres ${ADRES}`);
