/*
 * Telefon ve tabletler için küçük resimler üretir (oyna/k/). Telefon tarayıcısı hafıza yetmeyince sayfayı kapatır:
 * tam boy resimlerle maç ekran kartında ~900 MB, bunlarla ~200 MB tutar.
 */
import { mkdirSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

/* Dosya adına göre yeni genişlik. Listede olmayan resimler (menü resimleri, silah simgeleri) aynen a/ klasöründen iner. */
const GENISLIK = [
  [/^t_\w+_[cn]\.webp$/, 512],
  [/^t_\w+_r\.webp$/, 256],
  [/^g_\w+\.webp$/, 512],
  [/^d_\w+\.webp$/, 320],
  [/^(el|rifle|pistol)_c\.webp$/, 1024],
  [/^knife_c\.webp$/, 768],
  [/^yen_[cn]\.webp$/, 512],
  [/^yen_r\.webp$/, 256],
  [/^(reis|meltem|lodos|poyraz|karayel)_c\.webp$/, 768],
  [/^(el|rifle|pistol|knife|reis|meltem|lodos|poyraz|karayel)_[nrb]\.webp$/, 512],
  [/^lm(_gece)?\.webp$/, 1024],
  [/^(sky|gok_gece)\.webp$/, 2048],
  [/^tabela\.webp$/, 768],
  [/^(yaprak|cam)\.webp$/, 512],
  [/^skin_\w+\.webp$/, 1024],
];

async function kucult(kaynak, hedef, w) {
  const { width, height, hasAlpha } = await sharp(kaynak).metadata();
  if (width <= w) return false;
  const h = Math.round((height * w) / width);
  const boy = { fit: 'fill', kernel: 'lanczos3' };
  let r = sharp(kaynak).removeAlpha().resize(w, h, boy);
  if (hasAlpha) {
    // saydam yerlerin rengi de korunmalı (yoksa yaprak kenarları kararır): renk ve saydamlık ayrı ayrı küçültülür
    const renk = await r.raw().toBuffer();
    const a = await sharp(kaynak).extractChannel('alpha').resize(w, h, boy).raw().toBuffer();
    r = sharp(renk, { raw: { width: w, height: h, channels: 3 } }).joinChannel(a, { raw: { width: w, height: h, channels: 1 } });
  }
  await r.webp({ quality: 86, alphaQuality: 92, smartSubsample: true, effort: 5, exact: true }).toFile(hedef);
  return true;
}

/* Küçük resimleri yazar, { dosya adı: bayt } döndürür */
export async function kucukler(a, k) {
  mkdirSync(k, { recursive: true });
  const boy = {};
  for (const f of readdirSync(a).sort()) {
    const w = GENISLIK.find(([d]) => d.test(f))?.[1];
    if (w && (await kucult(join(a, f), join(k, f), w))) boy[f] = statSync(join(k, f)).size;
  }
  return boy;
}
