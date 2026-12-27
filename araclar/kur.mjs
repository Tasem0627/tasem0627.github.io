/*
 * Siteyi kurar:  cd araclar  &&  npm i  &&  node kur.mjs
 *
 *   araclar/oyun/, oyun.html           -> oyna/game.js, oyna/index.html (oyunun kendisi; başlangıcı oyun/main.js)
 *   araclar/*.kaynak.js                -> oyna/*.js (ağ, hafıza, yönetim, silah animasyonları, kasalar, etkinlik)
 *   oyna/a/, araclar/telefon/          -> oyna/k/ (telefonlar için küçük resimler ve sade modeller)
 *   araclar/sayfa/                     -> ana sayfa, 404, site haritası
 *
 * Site adresi araclar/adres.txt içindedir. Alan adı değişince o satırı değiştirip betiği yeniden çalıştır:
 * bütün sayfalar, site haritası ve (kendi alan adınsa) CNAME dosyası yeni adrese göre yazılır.
 */
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kucukler } from './kucult.mjs';

const kok = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cikti = join(kok, 'oyna');
const ADRES = readFileSync(join(kok, 'araclar/adres.txt'), 'utf8').trim().replace(/\/$/, '');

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
 * kimse eski ve yeni dosyaları karışık kullanmaz, değişmeyen dosya yeniden inmez.
 */
const ozet = (...veri) => veri.reduce((h, v) => h.update(v), createHash('sha256')).digest('hex').slice(0, 10);
const resimler = join(cikti, 'a');

/* ---- telefonlar için küçük resimler ---- */
rmSync(join(cikti, 'k'), { recursive: true, force: true });
const kucuk = await kucukler(resimler, join(cikti, 'k'), join(kok, 'araclar/telefon'));
const damga = (d) => Object.fromEntries(readdirSync(join(cikti, d)).sort().map((f) => [f, ozet(readFileSync(join(cikti, d, f))).slice(0, 8)]));
const damgalar = { a: damga('a'), k: damga('k') }; // oyun/harita.js, dosya()

/* ---- oyun sayfası ---- */
const html = readFileSync(join(kok, 'araclar/oyun.html'), 'utf8');
const son = html.indexOf('</style>');
if (!html.startsWith('<style>') || son < 0) throw Error('oyun.html beklenen biçimde değil');
const stil = html.slice(7, son);
// yükleme çubuğu: her dosyanın boyu
const boylar = Object.fromEntries(readdirSync(resimler).filter((f) => f !== 'logo.svg').sort().map((f) => [f, statSync(join(resimler, f)).size]));
const govde = uyarla(
  html.slice(son + 8),
  [
    ['<div id="load" class="kat"><h1><img src="a/logo.svg"', '<div id="load" class="kat"><h1><img fetchpriority="high" src="a/logo.svg"'],
    ['<header id="nav"><h1><img src="a/logo.svg" alt="Kum Hattı" width="1600" height="800"></h1>', '<header id="nav"><h1><a href="../"><img src="a/logo.svg" alt="Kum Hattı" width="1600" height="800"></a></h1>'],
  ],
  'oyun.html',
);
const kaynaklar = readdirSync(join(kok, 'araclar/oyun')).map((f) => readFileSync(join(kok, 'araclar/oyun', f), 'utf8'));
if (/claude/i.test(html + kaynaklar.join(''))) throw Error('Claude\'a özel bir parça kalmış');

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
<style>[hidden]{display:none!important}img{max-width:100%}${stil}
/* site */
#nav h1 a{display:block}
</style>
</head>
<body>
<noscript><p style="padding:24px">Kum Hattı'nı oynamak için tarayıcında JavaScript açık olmalı.</p></noscript>
${govde}<script>window.KH_SIZES=${JSON.stringify(boylar)};window.KH_KUCUK=${JSON.stringify(kucuk)};window.KH_DAMGA=${JSON.stringify(damgalar)}</script>
<script src="bellek.js"></script>
<script src="ag.js"></script>
<script src="yonetim.js"></script>
<script src="silah.js"></script>
<script src="bicak.js"></script>
<script src="kasa.js"></script>
<script src="game.js"></script>
</body>
</html>
`;

/* ---- yaz ---- */
writeFileSync(join(cikti, 'index.html'), sayfa);
await build({
  entryPoints: Object.fromEntries(['bellek', 'ag', 'yonetim', 'silah', 'bicak', 'kasa', 'etkinlik'].map((b) => [b, join(kok, `araclar/${b}.kaynak.js`)])),
  outdir: cikti,
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2021',
  legalComments: 'eof',
  logLevel: 'warning',
});
// three.js: derlemesi süren bir malzeme sahneden kalkarsa compileAsync beklemede kalıyordu
const ucYama = {
  name: 'three-yama',
  setup(b) {
    b.onLoad({ filter: /three\.module\.js$/ }, (a) => ({
      contents: uyarla(readFileSync(a.path, 'utf8'), [['if ( program.isReady() ) {', 'if ( ! program || program.isReady() ) {']], 'three.module.js'),
      loader: 'js',
    }));
  },
};
// oyunun kendisi
await build({
  entryPoints: { game: join(kok, 'araclar/oyun/main.js') },
  outdir: cikti,
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2022',
  charset: 'utf8',
  plugins: [ucYama],
  legalComments: 'eof',
  logLevel: 'warning',
});

/* ---- betiklere sürüm ekle ---- */
let surumlu = readFileSync(join(cikti, 'index.html'), 'utf8');
for (const f of ['bellek.js', 'ag.js', 'yonetim.js', 'silah.js', 'bicak.js', 'kasa.js', 'game.js']) {
  const v = `${f}?v=${ozet(readFileSync(join(cikti, f)))}`;
  if (!surumlu.includes(`src="${f}"`)) throw Error(f + ' sayfada yok');
  surumlu = surumlu.replaceAll(`src="${f}"`, `src="${v}"`).replaceAll(`href="${f}"`, `href="${v}"`);
}
// etkinliğin görüntüsü yalnızca etkinlik başlayınca iner (etkinlik/saat.js)
surumlu = surumlu.replace('<script>window.KH_SIZES=', `<script>window.KH_ETK_ADRES="etkinlik.js?v=${ozet(readFileSync(join(cikti, 'etkinlik.js')))}";window.KH_SIZES=`);
const surum = ozet(surumlu);
writeFileSync(join(cikti, 'index.html'), uyarla(surumlu, [['%SURUM%', surum]], 'index.html'));
writeFileSync(join(cikti, 'surum.txt'), surum + '\n');

/* ---- ana sayfa ve Google dosyaları ---- */
// ilk açılışta inen dosyalar (öbür haritalar, skinler ve öbür silahlar sonradan iner), sunucunun sıkıştırdığı haliyle
const inen = (f) => (/\.(json|js|svg|html)$/.test(f) ? gzipSync(readFileSync(f)).length : statSync(f).size);
const sonradan = /^(s_|h_|gece|kis|skin_|kasa_|lm_|gok_|cam_dal|tabela_kis|t_(kar|yol|kutuk|kabuk|kaya|buz|tugla|halka)_|reis_|meltem_|lodos_|poyraz_|karayel_)|_b\.webp$/;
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

console.log(`Tamam: ${Object.keys(boylar).length} oyun dosyası, game.js ${statSync(join(cikti, 'game.js')).size} bayt, ag.js ${statSync(join(cikti, 'ag.js')).size} bayt, ilk indirme ~${MB} MB (telefonda ~${telefonMB} MB), adres ${ADRES}`);
