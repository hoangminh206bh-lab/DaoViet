/* Làm giàu địa danh mới: tọa độ (Wikipedia) + ảnh (Wikimedia Commons, giấy phép tự do).
   Chạy lại được nhiều lần: kết quả lưu ở scripts/cache/enrich.json, chỉ xử lý mục còn thiếu.
   Dùng: node scripts/enrich.cjs            (xử lý tất cả mục chưa có)
         RETRY_IMG=1 node scripts/enrich.cjs (thử lại các mục chưa có ảnh) */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const regions = require('./data/regions.cjs');
const places = [].concat(require('./data/places-bac.cjs'), require('./data/places-trung.cjs'), require('./data/places-nam.cjs'));
const CACHE = path.join(__dirname, 'cache', 'enrich.json');
const OUTDIR = path.join(__dirname, '..', 'public', 'img', 'p');
fs.mkdirSync(path.dirname(CACHE), { recursive: true });
fs.mkdirSync(OUTDIR, { recursive: true });
const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};
const UA = 'DaoVietPreview/1.0 (https://github.com/hoangminh206bh-lab/DaoViet; hoangminh206bh@gmail.com)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const regionById = Object.fromEntries(regions.map((r) => [r.id, r]));

async function api(host, params, tries = 5) {
  const url = `https://${host}/w/api.php?format=json&origin=*&` + new URLSearchParams(params).toString();
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      const txt = await res.text();
      const j = JSON.parse(txt);
      if (j.error) { await sleep(1500 * (i + 1)); continue; }
      return j;
    } catch (e) { await sleep(1500 * (i + 1)); }
  }
  return null;
}
function km(a, b) {
  const R = 6371, d2r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * d2r, dLng = (b[1] - a[1]) * d2r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * d2r) * Math.cos(b[0] * d2r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
const strip = (h) => (h || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim();
function okLicense(meta) {
  const l = ((meta.LicenseShortName && meta.LicenseShortName.value) || '').toLowerCase();
  if (!l) return false;
  if (/nc|nd|fair use|non-free|copyrighted/.test(l)) return false;
  return /cc by|cc0|public domain|pd|attribution/.test(l);
}
function toImage(info, title) {
  const m = info.extmetadata || {};
  return {
    file: title,
    thumb: info.thumburl || info.url,
    w: info.thumbwidth || info.width, h: info.thumbheight || info.height,
    author: strip(m.Artist && m.Artist.value) || 'Không rõ tác giả',
    license: strip(m.LicenseShortName && m.LicenseShortName.value),
    licenseUrl: strip(m.LicenseUrl && m.LicenseUrl.value) || null,
    sourceUrl: info.descriptionurl,
    desc: strip(m.ImageDescription && m.ImageDescription.value).slice(0, 160),
  };
}
async function coordsFor(p) {
  const tries = [];
  if (p.w) { const [l, t] = [p.w.slice(0, 2), p.w.slice(3)]; tries.push([l, t]); if (l === 'en') tries.push(['vi', p.n]); else tries.push(['en', null]); }
  else tries.push(['vi', p.n]);
  const c = regionById[p.r].center;
  for (const [lang, title] of tries) {
    if (!title) continue;
    const j = await api(`${lang}.wikipedia.org`, { action: 'query', prop: 'coordinates|pageimages', piprop: 'original|name', titles: title, redirects: 1 });
    const pages = j && j.query && j.query.pages;
    if (!pages) continue;
    const pg = Object.values(pages)[0];
    if (pg && pg.coordinates && pg.coordinates[0]) {
      const co = pg.coordinates[0];
      const dist = km(c, [co.lat, co.lon]);
      if (dist <= 90) return { lat: +co.lat.toFixed(6), lng: +co.lon.toFixed(6), source: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(pg.title.replace(/ /g, '_'))}`, label: `Wikipedia (${lang}): ${pg.title}`, pageimage: pg.pageimage || null };
    }
    if (pg && pg.pageimage && !tries.pageimage) tries.pageimage = { lang, file: pg.pageimage };
  }
  return { pageimage: (tries.pageimage && tries.pageimage.file) || null };
}
async function imageFor(p, pageimage) {
  const toks = fold(p.cq).split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
  const bad = /map|logo|flag|locator|coat of arms|diagram|chart|poster|stamp|banner|signboard|menu|plan of/i;
  const j = await api('commons.wikimedia.org', { action: 'query', generator: 'search', gsrnamespace: 6, gsrsearch: p.cq + ' filetype:bitmap', gsrlimit: 20, prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: 1400 });
  const pages = j && j.query ? Object.values(j.query.pages) : [];
  pages.sort((a, b) => a.index - b.index);
  for (const pg of pages) {
    const info = pg.imageinfo && pg.imageinfo[0];
    if (!info || !/jpeg|png|webp/.test(info.mime || '')) continue;
    if (info.width < (process.env.RELAX ? 900 : 1100) || info.height < (process.env.RELAX ? 550 : 700) || info.width / info.height < 1.1) continue;
    if (bad.test(pg.title) || !okLicense(info.extmetadata || {})) continue;
    const ft = fold(pg.title + ' ' + strip((info.extmetadata.ImageDescription || {}).value));
    const hit = toks.filter((t) => ft.includes(t)).length;
    if (toks.length && hit / toks.length < (process.env.RELAX ? 0.45 : 0.6)) continue;
    return toImage(info, pg.title.replace(/^File:/, ''));
  }
  if (pageimage) {
    const j2 = await api('commons.wikimedia.org', { action: 'query', titles: 'File:' + pageimage, prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: 1400 });
    const pg = j2 && j2.query && Object.values(j2.query.pages)[0];
    const info = pg && pg.imageinfo && pg.imageinfo[0];
    if (info && /jpeg|png|webp/.test(info.mime || '') && info.width >= 900 && okLicense(info.extmetadata || {})) { const r = toImage(info, pageimage); r.viaArticle = true; return r; }
  }
  return null;
}
async function download(p, img) {
  const out = path.join(OUTDIR, p.id + '.webp');
  const tmp = path.join(OUTDIR, p.id + '.tmp');
  for (let i = 0; i < 4; i++) {
    try {
      const res = await fetch(img.thumb, { headers: { 'User-Agent': UA } });
      if (!res.ok) { await sleep(2500 * (i + 1)); continue; }
      fs.writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
      execFileSync('convert', [tmp, '-auto-orient', '-strip', '-resize', '1400x>', '-quality', '76', out]);
      const dim = execFileSync('identify', ['-format', '%w %h', out]).toString().split(' ').map(Number);
      fs.unlinkSync(tmp);
      return { w: dim[0], h: dim[1], bytes: fs.statSync(out).size };
    } catch (e) { await sleep(2000); }
  }
  return null;
}
async function work(p) {
  const prev = cache[p.id] || {};
  if (prev.done && (prev.image || !process.env.RETRY_IMG)) return;
  const res = { coords: prev.coords || null, image: prev.image || null };
  if (!res.coords) {
    const c = await coordsFor(p);
    if (c.lat) res.coords = c; else res.pageimage = c.pageimage;
    if (c.pageimage) res.pageimage = c.pageimage;
  }
  res.pageimage = res.pageimage || (res.coords && res.coords.pageimage) || null;
  if (!res.image) {
    const img = await imageFor(p, res.pageimage);
    if (img) {
      const d = await download(p, img);
      if (d) res.image = { ...img, w: d.w, h: d.h, bytes: d.bytes };
    }
  }
  res.done = true;
  cache[p.id] = res;
  fs.writeFileSync(CACHE, JSON.stringify(cache, null, 1));
  console.log(p.id, res.coords ? 'C' : '-', res.image ? 'I' + (res.image.viaArticle ? '*' : '') : '-');
}
(async () => {
  const todo = places.filter((p) => { const c = cache[p.id]; return !(c && c.done && (c.image || !process.env.RETRY_IMG)); });
  console.log('todo', todo.length, 'of', places.length);
  let idx = 0;
  const N = 3;
  await Promise.all(Array.from({ length: N }, async () => { while (idx < todo.length) { const p = todo[idx++]; try { await work(p); } catch (e) { console.log('ERR', p.id, e.message); } await sleep(300); } }));
  const vals = places.map((p) => cache[p.id] || {});
  console.log('DONE coords', vals.filter((v) => v.coords).length, 'images', vals.filter((v) => v.image).length, 'of', places.length);
})();
