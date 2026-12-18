'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dalat = fs.readFileSync(path.join(root, 'dalat.html'), 'utf8');
const vungTau = fs.readFileSync(path.join(root, 'vung-tau.html'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'css/region-hero.css'), 'utf8');

function verifyResponsiveLocalPicture(page, prefix, mobileVariant, author, photoId, mobile, desktop) {
  const mobileFile = `images/final/${prefix}-${mobileVariant}.webp`;
  const desktopFile = `images/final/${prefix}-desktop.webp`;
  const picture = page.match(/<picture>\s*([\s\S]*?)<\/picture>/)?.[1] || '';
  assert.ok(picture.includes(`<source media="(max-width: 760px)" type="image/webp" srcset="${mobileFile}" width="${mobile[0]}" height="${mobile[1]}">`),
    `${author}: narrow layouts use the local, correctly sized WebP`);
  assert.ok(picture.includes(`<img src="${desktopFile}" width="${desktop[0]}" height="${desktop[1]}"`),
    `${author}: wider layouts and the image fallback use the same local WebP`);
  assert.doesNotMatch(page, /images\.pexels\.com/i, 'no remote Pexels image or preconnect');
  for (const file of [mobileFile, desktopFile]) {
    const data = fs.readFileSync(path.join(root, file));
    assert.equal(data.toString('ascii', 0, 4), 'RIFF', file);
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', file);
  }
  assert.match(page, new RegExp(`https://www\\.pexels\\.com/photo/[^"]*${photoId}/[^"]*`),
    `${author}: image attribution links to the original photo page`);
  assert.match(page, /https:\/\/www\.pexels\.com\/license\//,
    `${author}: visible Pexels license credit is linked`);
  assert.match(page, new RegExp(`>${author}[^<]*Pexels<\\/a>`),
    `${author}: visible author and Pexels attribution is present`);
  return { mobileFile, desktopFile };
}

const forest = verifyResponsiveLocalPicture(dalat, 'dalat-mist', 'mobile', 'Nguyên Đoàn', '31013295', [756, 1344], [1920, 1280]);
verifyResponsiveLocalPicture(vungTau, 'vung-tau-sunset', 'region', 'Duy Quang', '35372427', [1280, 852], [1920, 1278]);

const forestImageLayers = [...styles.matchAll(/--region-hero-image:\s*url\("\.\.\/([^"]+)"\);/g)].map(([, file]) => file);
assert.deepEqual(forestImageLayers, [forest.desktopFile, forest.mobileFile],
  'the forest layers reuse exactly the same WebP URLs as picture in each layout');
assert.doesNotMatch(styles, /images\.pexels\.com/i);

assert.match(styles, /\.region-hero--dalat\s*\{[^}]*--region-hero-position:\s*55%\s+50%/s,
  'Đà Lạt keeps the requested center crop near 55% X');
assert.match(styles, /\.region-hero--vung-tau\s*\{[^}]*--region-hero-position:\s*48%\s+50%/s,
  'Vũng Tàu keeps the requested center crop within 46–50% X');
assert.match(styles, /\.region-hero--vung-tau \.vt-hero-art\s*\{[^}]*aspect-ratio:\s*1\.5/s,
  'the sea photo remains a wide standalone frame to preserve the sun, reflection, and rock');
assert.match(styles, /\.region-hero__midground\s*\{[^}]*blur\(/s);
assert.match(styles, /\.region-hero__foreground\s*\{[^}]*mask-image:/s,
  'the forest foreground is a feathered mask rather than a hard overlay');
assert.match(styles, /\.region-hero__title-texture[\s\S]*?mask-image:[^;]*linear-gradient\(180deg, transparent 64%/,
  'the Đà Lạt photo texture is softly faded into the lower portion of its HTML title');
assert.match(styles, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?animation:\s*none/,
  'hero transitions respect reduced-motion preferences');
assert.match(dalat, /href="lap-ke-hoach\.html"/);
assert.match(vungTau, /href="lap-ke-hoach\.html"/);
assert.match(dalat, /href="dalat-3d\.html"/);
assert.doesNotMatch(vungTau, /href="vung-tau-3d\.html"/,
  'the rejected Vũng Tàu 3D tour stays out of the overview hero');

console.log('PASS: approved Pexels source IDs, local responsive WebPs shared by the forest layers, photographer/license credit, crop positions, layered Đà Lạt text/forest treatment, non-overlapping Vũng Tàu sun composition, working planner CTAs, and reduced-motion styles.');
