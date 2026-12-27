/*
 * Diva Simülatör'ü kurar:  cd araclar/diva  &&  npm i  &&  node kur.mjs
 *
 *   kaynak/main.js ve yanındakiler           -> diva/oyun.js, diva/res/ (yüz, saç ve kumaş resimleri)
 *   kaynak/sayfa.html, govde.html, style.css -> diva/index.html
 *   npm paketlerindeki yazı tipleri          -> diva/yazi/
 *
 * diva/ içindeki tex (dokular), snd (sesler), art (açılış resimleri), veri (modeller ve hareketler),
 * simgeler, paylas.jpg ve kaynaklar.html hazır dosyalardır, betik onlara dokunmaz.
 */
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const bura = dirname(fileURLToPath(import.meta.url));
const kok = resolve(bura, '../..');
const cikti = join(kok, 'diva');
const kaynak = (f) => readFileSync(join(bura, 'kaynak', f), 'utf8');
const ADRES = readFileSync(join(kok, 'araclar/adres.txt'), 'utf8').trim().replace(/\/$/, '') + '/diva/';
// dosya değişince adresi de değişir (oyun.js?v=...), kimse eski ve yeni dosyaları karışık kullanmaz
const ozet = (f) => createHash('sha256').update(readFileSync(join(cikti, f))).digest('hex').slice(0, 10);

/* ---- oyunun kendisi ---- */
rmSync(join(cikti, 'res'), { recursive: true, force: true });
await build({
  entryPoints: { oyun: join(bura, 'kaynak/main.js') },
  outdir: cikti,
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  charset: 'utf8',
  loader: { '.webp': 'file' },
  assetNames: 'res/[name]-[hash]',
  legalComments: 'eof',
  logLevel: 'warning',
});

/* ---- yazı tipleri ---- */
const ARALIK = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  'latin-ext': 'U+0100-0130,U+0132-0151,U+0154-024F,U+0259,U+1E00-1EFF,U+20A0-20AB,U+20AD-20CF',
};
const TIP = [['Shrikhand', 'shrikhand', 400], ['Barlow Condensed', 'barlow-condensed', 500], ['Barlow Condensed', 'barlow-condensed', 700], ['Barlow Condensed', 'barlow-condensed', 800]];
mkdirSync(join(cikti, 'yazi'), { recursive: true });
let yazi = '';
const onYukle = [];
for (const [aile, paket, kalin] of TIP)
  for (const [bolum, aralik] of Object.entries(ARALIK)) {
    const f = `${paket}-${bolum}-${kalin}-normal.woff2`;
    copyFileSync(join(bura, 'node_modules/@fontsource', paket, 'files', f), join(cikti, 'yazi', f));
    yazi += `@font-face{font-family:'${aile}';font-weight:${kalin};font-display:block;src:url(yazi/${f}) format('woff2');unicode-range:${aralik}}\n`;
    if (kalin !== 500 && kalin !== 800) onYukle.push(`<link rel="preload" href="yazi/${f}" as="font" type="font/woff2" crossorigin>`);
  }

/* ---- sayfa ---- */
const boy = (f) => statSync(join(cikti, f)).size;
// açılışta çubuğu dolduran dosyalar: [ad, adres, bayt]
const inecek = ['oyun.js', ...readdirSync(join(cikti, 'veri')).sort().map((f) => 'veri/' + f)].map((f) => [f.replace(/^.*\//, '').replace(/\..*$/, ''), `${f}?v=${ozet(f)}`, boy(f)]);
const yerine = { '%ADRES%': ADRES, '/*YAZI*/': yazi, '/*STIL*/': kaynak('style.css'), '<!--ONYUKLE-->': onYukle.join('\n'), '<!--GOVDE-->': kaynak('govde.html'), '%LISTE%': JSON.stringify(inecek) };
let sayfa = kaynak('sayfa.html');
for (const [k, v] of Object.entries(yerine)) {
  if (!sayfa.includes(k)) throw Error(`sayfa.html içinde ${k} yok`);
  sayfa = sayfa.split(k).join(v);
}
if (/claude/i.test(sayfa + readFileSync(join(cikti, 'oyun.js'), 'utf8'))) throw Error("Claude'a özel bir parça kalmış");
writeFileSync(join(cikti, 'index.html'), sayfa);

const topla = (d) => readdirSync(join(cikti, d), { withFileTypes: true }).reduce((t, e) => t + (e.isDirectory() ? topla(join(d, e.name)) : boy(join(d, e.name))), 0);
console.log(`Tamam: oyun.js ${(boy('oyun.js') / 1e6).toFixed(2)} MB, veri ${(topla('veri') / 1e6).toFixed(1)} MB, bütün klasör ${(topla('.') / 1e6).toFixed(1)} MB, adres ${ADRES}`);
