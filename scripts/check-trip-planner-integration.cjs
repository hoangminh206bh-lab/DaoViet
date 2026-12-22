const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SITE = new URL('https://example.test/DaoViet/');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const planner = read('prototype-trip-planner/index.html');
const rootPlanner = read('lap-ke-hoach.html');
const plannerRuntime = read('prototype-trip-planner/planner.js');

function pageBase(pagePath, html) {
  const pageUrl = new URL(pagePath, SITE);
  const match = html.match(/<base\s+href="([^"]+)"/i);
  return match ? new URL(match[1], pageUrl) : pageUrl;
}

function localFile(baseUrl, href) {
  const url = new URL(href, baseUrl);
  if (url.origin !== SITE.origin) return null;
  const rootPrefix = SITE.pathname;
  assert.ok(url.pathname.startsWith(rootPrefix), `${href} should stay inside the site root`);
  return path.join(ROOT, decodeURIComponent(url.pathname.slice(rootPrefix.length)));
}

function verifyLocalAssets(pagePath, html) {
  const baseUrl = pageBase(pagePath, html);
  const references = [];
  for (const match of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)) references.push(match[1]);
  for (const match of html.matchAll(/<link\b(?=[^>]*\brel="stylesheet")(?=[^>]*\bhref="([^"]+)")[^>]*>/gi)) references.push(match[1]);
  for (const href of references) {
    const file = localFile(baseUrl, href);
    if (file) assert.ok(fs.existsSync(file), `${pagePath} references missing local asset ${href}`);
  }
}

function verifyUniqueIds(label, html) {
  const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), (match) => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  assert.deepEqual(duplicates, [], `${label} should not duplicate element IDs`);
}

assert.ok(fs.existsSync(path.join(ROOT, 'lap-ke-hoach.html')), 'public planner entry should exist');
assert.match(rootPlanner, /<meta name="dv-site-root" content="\.\/">/);
assert.match(planner, /<meta name="dv-site-root" content="\.\.\/">/);
assert.match(rootPlanner, /<title>Lên kế hoạch chuyến đi · Dạo Việt<\/title>/);
assert.doesNotMatch(rootPlanner, /href="\.\.\/index\.html/, 'root-route navigation must not escape the project subpath');
assert.match(rootPlanner, /id="import-favorites"/);
assert.match(rootPlanner, /id="favorite-import-status"/);
assert.match(rootPlanner, /class="advanced-rail"/);
assert.doesNotMatch(rootPlanner, /class="step-number"/);
assert.ok(rootPlanner.indexOf('class="stops-wrap"') < rootPlanner.indexOf('class="lodging-planner"'));
assert.ok(rootPlanner.indexOf('id="active-day"') < rootPlanner.indexOf('id="route-tools-disclosure"'));
assert.match(plannerRuntime, /function applyPlaceHandoff\(\)/);
assert.match(plannerRuntime, /function importFavoritesToActiveDay\(\)/);
assert.match(plannerRuntime, /function detailPageUrl\(path, placeId\)/);
assert.match(plannerRuntime, /Danh sách yêu thích của bạn không bị thay đổi/);
verifyLocalAssets('lap-ke-hoach.html', rootPlanner);
verifyLocalAssets('prototype-trip-planner/index.html', planner);
verifyUniqueIds('root planner', rootPlanner);
verifyUniqueIds('prototype planner', planner);

const homepage = read('index.html');
assert.match(homepage, /<a href="lap-ke-hoach\.html">Lên kế hoạch<\/a>/);
const hero = homepage.match(/<section\b[^>]*\baria-labelledby=(["'])hero-title\1[^>]*>([\s\S]*?)<\/section>/i);
assert.ok(hero, 'homepage hero section is present');
const heroLinks = [...hero[2].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
assert.ok(heroLinks.some(([, attributes, label]) => {
  const href = attributes.match(/(?:^|\s)href\s*=\s*(["'])(.*?)\1/i)?.[2];
  return href === 'lap-ke-hoach.html' && /Lên kế hoạch/i.test(label.replace(/<[^>]*>/g, ''));
}), 'homepage hero has its own labeled link directly to the planner');
for (const page of ['dalat.html', 'vung-tau.html']) {
  const html = read(page);
  assert.match(html, /<a class="vt-cta" href="lap-ke-hoach\.html">Lên kế hoạch chuyến đi/);
}

const detailRuntime = read('js/diadanh.js');
const vungTauRuntime = read('js/vung-tau-detail.js');
assert.match(detailRuntime, /plannerUrl\.searchParams\.set\('add', 'dalat:' \+ entry\.id\)/);
assert.match(vungTauRuntime, /plannerUrl\.searchParams\.set\('add', regionId \+ ':' \+ place\.id\)/);
// Keep the independent Maps label/caveat behavior in the Vung Tau detail runtime.
assert.match(vungTauRuntime, /Mở vị trí tham khảo trên Google Maps/);
assert.match(vungTauRuntime, /không nhất thiết là lối vào/);

for (const [region, ids] of [
  ['dalat', ['caudat', 'chodem', 'datanla', 'dinh', 'domainemarie', 'ga', 'lamvien', 'langbiang', 'linhphuoc', 'nhathotho', 'thunglungtinhyeu', 'truclam', 'tuyenlam', 'vuonhoa', 'xuanhuong', 'bao-tang-lam-dong', 'cap-treo-da-lat', 'thac-prenn', 'thung-lung-vang', 'ho-than-tho', 'chua-linh-son', 'ca-phe-tung', 'bao-tang-tra-long-dinh']],
  ['vung-tau', ['bach-dinh', 'bai-sau', 'bai-truoc', 'dinh-than-thang-tam', 'hai-dang-vung-tau', 'mui-nghinh-phong', 'thap-quang-truong-tam-thang', 'tuong-chua-kito-vua', 'nha-lon-long-son', 'ho-may-park', 'thich-ca-phat-dai', 'bao-tang-ba-ria-vung-tau', 'xom-chai-long-son', 'hon-ba', 'cho-xom-luoi', 'aqua-adventure']]
]) {
  for (const id of ids) {
    const page = `dia-danh/${region}/${id}.html`;
    const html = read(page);
    const encodedKey = encodeURIComponent(`${region}:${id}`);
    assert.ok(html.includes(`href="lap-ke-hoach.html?add=${encodedKey}"`), `${page} should add its own place to the planner`);
    verifyLocalAssets(page, html);
  }
}

assert.match(read('lap-ke-hoach.html'), /href="index\.html#vung-dat"/);
assert.doesNotMatch(read('lap-ke-hoach.html'), /href="index\.html""/);
const sitemap = read('sitemap.xml');
assert.match(sitemap, /<loc>https:\/\/hoangminh206bh-lab\.github\.io\/DaoViet\/lap-ke-hoach\.html<\/loc>/);
const build = read('scripts/build-destinations.cjs');
assert.match(build, /write\('lap-ke-hoach\.html',plannerPage\)/);
const jekyll = read('_config.yml');
assert.match(jekyll, /prototype-trip-planner\/index\.html/);
assert.doesNotMatch(jekyll, /^\s*- prototype-trip-planner\s*$/m, 'planner support assets stay available for the root entry');

console.log('PASS: root planner entry, safe add-place handoff, favorite preservation, local asset paths, responsive layout markup, all 39 generated detail links, dynamic detail links, sitemap, and Pages exclusions.');
