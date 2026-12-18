'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dalat = fs.readFileSync(path.join(root, 'dalat.html'), 'utf8');
const vungTau = fs.readFileSync(path.join(root, 'vung-tau.html'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'css/region-hero.css'), 'utf8');

function verifyResponsivePexelsPicture(page, photoId, mobileWidth, desktopWidth, author, dimensions) {
  assert.match(page, new RegExp(`<source media="\\(max-width: 760px\\)" type="image/webp" srcset="https://images\\.pexels\\.com/photos/${photoId}/[^\\"]*w=${mobileWidth}&amp;fm=webp"`),
    `${author}: narrow layouts use the responsive WebP rendition`);
  assert.match(page, new RegExp(`<source type="image/webp" srcset="https://images\\.pexels\\.com/photos/${photoId}/[^\\"]*w=${desktopWidth}&amp;fm=webp"`),
    `${author}: wider layouts use the larger WebP rendition`);
  assert.match(page, new RegExp(`width="${dimensions[0]}" height="${dimensions[1]}"`),
    `${author}: source dimensions are retained for intrinsic ratio`);
  assert.match(page, new RegExp(`${photoId}[^\\"]*`), `${author}: approved Pexels asset ID is referenced`);
  assert.match(page, new RegExp(`https://www\\.pexels\\.com/photo/[^\\"]*${photoId}/[^\\"]*`),
    `${author}: image attribution links to the original photo page`);
  assert.match(page, /https:\/\/www\.pexels\.com\/license\//,
    `${author}: visible Pexels license credit is linked`);
  assert.match(page, new RegExp(`>${author}[^<]*Pexels<\\/a>`),
    `${author}: visible author and Pexels attribution is present`);
}

verifyResponsivePexelsPicture(dalat, '31013295', 1280, 1920, 'Nguyên Đoàn', [6240, 4160]);
verifyResponsivePexelsPicture(vungTau, '35372427', 1280, 1920, 'Duy Quang', [4592, 3056]);

assert.match(styles, /\.region-hero--dalat\s*\{[^}]*--region-hero-position:\s*55%\s+50%/s,
  'Đà Lạt keeps the requested center crop near 55% X');
assert.match(styles, /\.region-hero--vung-tau\s*\{[^}]*--region-hero-position:\s*48%\s+50%/s,
  'Vũng Tàu keeps the requested center crop within 46–50% X');
assert.match(styles, /\.region-hero--vung-tau \.vt-hero-art\s*\{[^}]*aspect-ratio:\s*1\.5/s,
  'the sea photo remains a wide standalone frame to preserve the sun, reflection, and rock');
assert.match(styles, /\.region-hero__midground\s*\{[^}]*blur\(/s);
assert.match(styles, /\.region-hero__foreground\s*\{[^}]*mask-image:/s,
  'the forest foreground is a feathered mask rather than a hard overlay');
assert.match(styles, /\.region-hero__title-texture[\s\S]*?mask-image:[^;]*linear-gradient\(180deg, transparent 47%/,
  'the Đà Lạt photo texture is restricted to the lower portion of its HTML title');
assert.match(styles, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?animation:\s*none/,
  'hero transitions respect reduced-motion preferences');
assert.match(dalat, /href="lap-ke-hoach\.html"/);
assert.match(vungTau, /href="lap-ke-hoach\.html"/);
assert.match(dalat, /href="dalat-3d\.html"/);
assert.doesNotMatch(vungTau, /href="vung-tau-3d\.html"/,
  'the rejected Vũng Tàu 3D tour stays out of the overview hero');

console.log('PASS: approved Pexels hero IDs, responsive WebP renditions, photographer/license credit, crop positions, layered Đà Lạt text/forest treatment, non-overlapping Vũng Tàu sun composition, working planner CTAs, and reduced-motion styles.');
