// Lấy tọa độ (Wikipedia) và ảnh + giấy phép (Wikimedia Commons) cho các địa danh mới.
// Kết quả lưu ở data-src/wiki-cache.json; ảnh tải về public/img/p/<id>-1.webp. Chạy lại chỉ xử lý mục còn thiếu.
import fs from 'node:fs'; import sharp from 'sharp';
import { NORTH } from '../data-src/places-north.mjs';
import { CENTRAL, SOUTH } from '../data-src/places-central-south.mjs';
import { REGIONS } from '../data-src/regions.mjs';
const UA = { 'User-Agent': 'DaoVietPreview/1.0 (https://hoangminh206bh-lab.github.io/DaoViet/; educational travel guide) node-fetch' };
const CACHE = 'data-src/wiki-cache.json';
const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function jget(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url, { headers: UA }); if (r.status === 429 || r.status >= 500) { await sleep(1500 * (i + 1)); continue; } if (!r.ok) return null; return await r.json(); } catch (e) { await sleep(800); }
  } return null;
}
const BAD = /(nha nghi|hotel|stadium|station|railway|train|cuisine|\bfc\b|football|aircraft|bus\b|map|logo|flag|icon|symbol|coat of arms|location|diagram|plan|locator|\.svg|\.gif|\.png|\.tif|\.webm|\.ogg|poster|stamp|emblem|commons-logo|wikidata|edit-clear|question)/i;
const OKLIC = /^(CC[ -]BY|CC0|Public domain|PD|CC BY-SA|Attribution|GFDL|FAL)/i;
const strip = (h) => (h || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim();
async function commonsInfo(fileTitle) {
  const t = fileTitle.startsWith('File:') ? fileTitle : 'File:' + fileTitle;
  const j = await jget(`https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(t)}&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=1280`);
  if (!j) return null; const p = Object.values(j.query.pages)[0]; const ii = p.imageinfo && p.imageinfo[0]; if (!ii || !/jpeg|webp|png/.test(ii.mime)) return null;
  const m = ii.extmetadata || {}; const lic = strip(m.LicenseShortName && m.LicenseShortName.value);
  if (!lic || !OKLIC.test(lic)) return { reject: 'license:' + lic, title: p.title };
  if (ii.width < 900) return { reject: 'small', title: p.title };
  return { title: p.title, url: ii.thumburl || ii.url, author: strip(m.Artist && m.Artist.value) || 'Không rõ tác giả', license: lic, licenseUrl: strip(m.LicenseUrl && m.LicenseUrl.value), descUrl: ii.descriptionurl, descr: strip(m.ImageDescription && m.ImageDescription.value).slice(0, 160), w: ii.thumbwidth, h: ii.thumbheight };
}
async function wikiPage(lang, title) {
  const j = await jget(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&titles=${encodeURIComponent(title)}&prop=coordinates|pageimages|images&piprop=name&colimit=1&imlimit=60`);
  if (!j) return null; const p = Object.values(j.query.pages)[0]; if (p.missing !== undefined) return null; return p;
}
async function search(lang, q) {
  const j = await jget(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&list=search&srlimit=1&srsearch=${encodeURIComponent(q)}`);
  return j && j.query.search[0] ? j.query.search[0].title : null;
}
async function pickImage(p, lang, name) {
  const cands = []; if (p.pageimage && !BAD.test(p.pageimage)) cands.push(p.pageimage);
  for (const im of p.images || []) { const n = im.title.replace(/^(File|Tập tin|Tệp):/i, ''); if (/\.jpe?g$/i.test(n) && !BAD.test(n) && relevant(n, name, p.title)) cands.push(n); }
  const seen = new Set(); let tried = 0;
  for (const n of cands) { if (seen.has(n) || BAD.test(n) || BAD.test(norm(n))) continue; seen.add(n); if (/\.svg$/i.test(n)) continue; if (++tried > 5) break; const info = await commonsInfo(n); if (info && !info.reject) return info; }
  return null;
}
const GEN = new Set(['khu','danh','thang','quan','the','vuon','quoc','gia','bai','nui','chua','cho','dao','hon','thac','deo','dong','hang','ho','lang','nha','di','tich','du','lich','va','tu','den','cua','bien','vinh','song','cau','thanh','pho','co','phong','bao','tang','mieu','dinh','lang','nghe','buon','ban']);
const sameThing = (name, title) => { const n = norm(name).split(/[^a-z0-9]+/).filter((x) => x.length > 1 && !GEN.has(x)); const t = new Set(norm(title).split(/[^a-z0-9]+/)); if (!n.length) return false; return n.filter((x) => t.has(x)).length / n.length >= 0.6; };
const relevant = (file, name, title) => { const f = norm(file); const toks = (norm(name) + ' ' + norm(title)).split(/[^a-z0-9]+/).filter((x) => x.length > 2 && !GEN.has(x)); return toks.some((t) => f.includes(t)); };
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
async function commonsSearch(q, nameTokens) {
  const j = await jget(`https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}`);
  if (!j || !j.query) return null;
  const pages = Object.values(j.query.pages).sort((a, b) => a.index - b.index);
  for (const p of pages) { const n = norm(p.title); if (!/\.jpe?g$/.test(n) || BAD.test(n)) continue; const flat = n.replace(/[^a-z0-9]/g, ''); if (!(flat.includes(nameTokens.phrase) || (nameTokens.length >= 2 && nameTokens.every((t) => n.includes(t))))) continue; const info = await commonsInfo(p.title); if (info && !info.reject) return info; }
  return null;
}
async function download(url, out) {
  for (let i = 0; i < 4; i++) { const r = await fetch(url, { headers: UA }).catch(() => null); if (r && r.ok) { const buf = Buffer.from(await r.arrayBuffer()); await sharp(buf).rotate().resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 76 }).toFile(out); return true; } await sleep(2000 * (i + 1)); } return false;
}
const all = []; const regionName = Object.fromEntries(REGIONS.map((r) => [r.id, r.n]));
for (const S of [NORTH, CENTRAL, SOUTH]) for (const [reg, list] of Object.entries(S)) for (const a of list) all.push({ reg, id: a[0], name: a[1], w: a[2] });
const only = process.argv[2];
let done = 0;
async function work(it) {
  if (cache[it.id] && cache[it.id].done) return;
  const rec = { done: true, notes: [] }; let page = null; let lang = null;
  if (it.w) { const [l, t] = [it.w.slice(0, 2), it.w.slice(3)]; page = await wikiPage(l, t); lang = l; if (!page) rec.notes.push('title-miss:' + it.w); }
  if (!page && it.w) { let alt = await search(lang === 'en' ? 'vi' : 'en', lang === 'en' ? it.name : it.w.slice(3)) || await search('vi', it.name + ' ' + regionName[it.reg]); if (alt && !sameThing(it.name, alt)) { rec.notes.push('rejected-fallback:' + alt); alt = null; } if (alt) { lang = lang === 'en' ? 'vi' : 'en'; page = await wikiPage(lang, alt); if (!page) { lang = 'vi'; page = await wikiPage('vi', alt); } if (page) rec.notes.push('fallback:' + lang + ':' + alt); } }
  if (page) {
    rec.wiki = { lang, title: page.title, url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}` };
    if (page.coordinates && page.coordinates[0]) rec.coord = { lat: page.coordinates[0].lat, lng: page.coordinates[0].lon };
    const img = await pickImage(page, lang, it.name); if (img) rec.image = img;
  }
  if (!rec.image) { const toks = norm(it.name).split(/[^a-z0-9]+/).filter((x) => x.length > 3 && !GEN.has(x)); toks.phrase = norm(it.name).replace(/[^a-z0-9]/g, '').replace(/^(khu|vuon|di|tich)+/, ''); let img = toks.phrase.length > 4 ? await commonsSearch(`${it.name} ${regionName[it.reg]}`, toks) : null; if (!img && toks.phrase.length > 4) img = await commonsSearch(it.name, toks); if (img) { rec.image = img; rec.notes.push('commons-search'); } }
  if (rec.image) { const out = `public/img/p/${it.id}-1.webp`; const ok = await download(rec.image.url, out); if (!ok) { delete rec.image; rec.notes.push('download-fail'); } }
  cache[it.id] = rec; done++;
  if (done % 10 === 0) fs.writeFileSync(CACHE, JSON.stringify(cache, null, 1));
}
const queue = all.filter((x) => !only || x.id === only); let idx = 0;
await Promise.all(Array.from({ length: 3 }, async () => { while (idx < queue.length) { const it = queue[idx++]; await work(it); console.log(idx + '/' + queue.length, it.id, cache[it.id] && (cache[it.id].image ? 'img' : 'NOIMG'), cache[it.id] && cache[it.id].coord ? 'coord' : 'NOCOORD', (cache[it.id].notes || []).join(',')); await sleep(200); } }));
fs.writeFileSync(CACHE, JSON.stringify(cache, null, 1));
console.log('finished', all.length);
