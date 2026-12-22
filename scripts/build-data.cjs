/* Hợp nhất dữ liệu: 77 địa danh cũ (legacy-places.json) + địa danh mới (scripts/data/*.cjs) + kết quả enrich (ảnh, tọa độ).
   Sinh: src/data/generated/{places,index,regions}.json, ảnh thumbnail public/img/t/*.webp, trang chuyển hướng liên kết cũ. */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const GEN = path.join(ROOT, 'src', 'data', 'generated');
const PUB = path.join(ROOT, 'public');
const regionsSrc = require('./data/regions.cjs');
const newPlaces = [].concat(require('./data/places-bac.cjs'), require('./data/places-trung.cjs'), require('./data/places-nam.cjs'));
const legacy = JSON.parse(fs.readFileSync(path.join(GEN, 'legacy-places.json'), 'utf8'));
const legacyGroups = JSON.parse(fs.readFileSync(path.join(GEN, 'legacy-groups.json'), 'utf8'));
const cacheFile = path.join(__dirname, 'cache', 'enrich.json');
const enrich = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};
const reject = fs.existsSync(path.join(__dirname, 'cache', 'reject.json')) ? JSON.parse(fs.readFileSync(path.join(__dirname, 'cache', 'reject.json'), 'utf8')) : [];
fs.mkdirSync(path.join(PUB, 'img', 't'), { recursive: true });

const IMAP = { 'binh-yen': 'yen-tinh', 'lich-su': 'van-hoa', bien: 'bien-dao' };
const normI = (arr) => [...new Set((arr || []).map((x) => IMAP[x] || x))];
const reg = (re, s) => re.test(s.toLowerCase());
const LOVE = new Set(['xuanhuong', 'thunglungtinhyeu', 'ho-than-tho', 'cap-treo-da-lat', 'bai-sau', 'mui-nghinh-phong', 'hai-dang-vung-tau', 'thung-lung-vang', 'hon-ba', 'bai-truoc']);

function inferLegacy(p) {
  const txt = (p.name + ' ' + (p.intro || '') + ' ' + (p.kicker || '')).toLowerCase();
  const it = new Set(normI(p.interests));
  const tags = new Set();
  if (reg(/biển|bãi |đảo|vịnh|hải đăng/, txt)) it.add('bien-dao');
  if (reg(/nhà thờ|dinh |tháp|ga |kiến trúc|bảo tàng|chùa|đình|miếu|dinh thự/, txt)) it.add('kien-truc');
  if (reg(/chợ đêm|buổi tối|về đêm|phố biển/, txt)) { it.add('ve-dem'); tags.add('dem'); }
  if (reg(/bảo tàng|trong nhà/, p.name + ' ' + (p.kicker || ''))) { it.add('trong-nha'); tags.add('trongnha'); }
  if (reg(/chợ|làng|bản|ẩm thực|quán/, p.name + ' ' + (p.kicker || ''))) it.add('dia-phuong');
  if (LOVE.has(p.id)) it.add('lang-man');
  if (reg(/đèo|núi|cột cờ|cáp treo|đỉnh|hải đăng|tượng chúa|đồi|cột mốc|dốc/, p.name)) tags.add('cao');
  if (reg(/hồ/, p.name)) tags.add('ho');
  if (reg(/cà phê/, p.name)) tags.add('cafe');
  if (p.group === 'food' || p.group === 'am-thuc-doi-song' || reg(/chợ|ẩm thực/, p.name)) { tags.add('an'); it.add('am-thuc'); }
  let walk = 2;
  if (reg(/đèo|thác|núi|leo|trekking|hang|dốc|ruộng bậc thang|thung lũng/, p.name)) walk = 3;
  if (reg(/chợ|hồ |nhà thờ|bảo tàng|ga |quảng trường|phố|bãi|vườn hoa|cà phê|dinh|trường/, p.name.toLowerCase() + ' ')) walk = Math.min(walk, 1.5) === 1.5 ? 1 : walk;
  if (reg(/bảo tàng|chợ|cà phê|quảng trường|ga |nhà thờ/, p.name)) walk = 1;
  return { interests: [...it], tags: [...tags], walk };
}
const regionName = Object.fromEntries(regionsSrc.map((r) => [r.id, r.name]));
const places = [];
for (const p of legacy) {
  const inf = inferLegacy(p);
  const t = p.tr || { ui: {}, map: null };
  const nm = {}; const sl = {};
  for (const [l, v] of Object.entries(t.ui || {})) { nm[l] = v.name; sl[l] = v.s; }
  places.push({
    ...p, interests: inf.interests, tags: inf.tags, walk: inf.walk,
    durationMin: p.durationMin || (inf.walk === 3 ? 150 : inf.tags.includes('trongnha') ? 60 : 90),
    durationEst: !p.durationMin, pick: p.pickText || p.special, aka: [], editorial: false, nm, sl, trMap: t.map,
    thumbFrom: p.image ? p.image.file : null, tr: undefined, pickText: undefined,
  });
}
for (const p of newPlaces) {
  const e = enrich[p.id] || {};
  const rej = reject.includes(p.id);
  const co = e.coords;
  const img = e.image && !rej ? e.image : null;
  const sources = [];
  if (co) sources.push({ label: co.label, publisher: co.osm ? 'OpenStreetMap' : 'Wikipedia', url: co.source });
  places.push({
    id: p.id, region: p.r, name: p.n, aka: p.a || [], group: p.g, groups: [p.g], interests: normI(p.i), tags: (p.t || []).concat(p.i.includes('lich-su') ? ['lich-su'] : []),
    kicker: null, subtitle: null, intro: p.s, special: null, experiences: p.e || [], facts: [], sections: [], notes: p.tip ? [p.tip] : [],
    durationMin: p.d, durationEst: false, durationText: null, walk: p.walk || 2,
    ticket: p.free ? { text: 'Thường không thu vé vào khu vực công cộng; dịch vụ bên trong có thể tính phí. Chưa xác minh với đơn vị quản lý.', amount: 0, unverified: true } : null,
    hours: null,
    coords: co ? { lat: co.lat, lng: co.lng, type: co.osm ? 'osm' : 'wikipedia', status: 'source-backed' } : null,
    mapsQuery: p.n + ', ' + regionName[p.r] + ', Việt Nam',
    image: img ? { file: 'p/' + p.id + '.webp', w: img.w, h: img.h, alt: 'Ảnh ' + p.n, caption: img.file.replace(/\.[a-z]+$/i, '').replace(/_/g, ' '), author: img.author, sourceUrl: img.sourceUrl, license: img.license, licenseUrl: img.licenseUrl, modification: 'Đã thu nhỏ tối đa 1400 px, bỏ metadata, chuyển sang WebP.', rights: 'commons-free', viaArticle: !!img.viaArticle } : null,
    gallery: [], sources, pick: p.pick, legacy: false, editorial: true, nm: {}, sl: { en: p.en }, trMap: null, thumbFrom: img ? 'p/' + p.id + '.webp' : null,
  });
}
// kiểm tra id
const seen = new Set();
for (const p of places) { if (seen.has(p.id)) throw new Error('Trùng ID ' + p.id); seen.add(p.id); }
// thumbnails
for (const p of places) {
  if (!p.thumbFrom) continue;
  const to = path.join(PUB, 'img', 't', p.id + '.webp');
  if (!fs.existsSync(to)) {
    try { execFileSync('convert', [path.join(PUB, 'img', p.thumbFrom), '-resize', '560x>', '-quality', '72', '-strip', to]); } catch (e) { console.log('thumb fail', p.id); }
  }
}
// regions
const byRegion = {};
for (const p of places) (byRegion[p.region] = byRegion[p.region] || []).push(p);
const regions = regionsSrc.map((r) => {
  const groups = (r.groups || legacyGroups[r.id] || []).filter((g) => (byRegion[r.id] || []).some((p) => p.group === g.id));
  const list = byRegion[r.id] || [];
  let hero = list.find((p) => p.id === r.hero && p.image) || list.find((p) => p.image);
  return { ...r, groups, hero: hero ? hero.id : null };
});
const idx = places.map((p) => ({
  id: p.id, r: p.region, n: p.name, nm: p.nm, a: p.aka, g: p.group, gs: p.groups, i: p.interests, t: p.tags,
  lat: p.coords ? p.coords.lat : null, lng: p.coords ? p.coords.lng : null, img: p.image ? 1 : 0, d: p.durationMin, de: p.durationEst ? 1 : 0, w: p.walk,
  tk: p.ticket && typeof p.ticket.amount === 'number' ? p.ticket.amount : null, hours: p.hours ? 1 : 0,
  s: (p.intro || '').slice(0, 150), ed: p.editorial ? 1 : 0, iw: p.image ? p.image.w : 0, ih: p.image ? p.image.h : 0, f: p.image ? p.image.file : null,
}));
fs.writeFileSync(path.join(GEN, 'places.json'), JSON.stringify(places.map(({ thumbFrom, ...r }) => r)));
fs.writeFileSync(path.join(GEN, 'index.json'), JSON.stringify(idx));
fs.writeFileSync(path.join(GEN, 'regions.json'), JSON.stringify(regions));
// chuyển hướng liên kết cũ (GitHub Pages cũ: /DaoViet/dia-danh/<vung>/<id>.html ...)
const redirect = (target) => `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Dạo Việt</title><meta name="robots" content="noindex"><script>var p=location.pathname,i=p.indexOf('/dia-danh/');if(i<0){i=p.lastIndexOf('/')}var b=p.slice(0,i);location.replace(b+'${target}');</script><noscript><a href="${target}">Đi tới trang mới</a></noscript></html>`;
const folders = { 'da-lat': 'dalat', 'vung-tau': 'vung-tau', 'ha-giang': 'ha-giang', 'phan-thiet': 'phan-thiet' };
let nred = 0;
for (const p of places.filter((x) => x.legacy)) {
  const f = p.region === 'mui-ne' ? 'phan-thiet' : folders[p.region];
  const dir = path.join(PUB, 'dia-danh', f);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, p.id + '.html'), redirect('/dia-danh/' + p.id + '/'));
  nred++;
}
const top = { 'dalat.html': '/vung-dat/da-lat/', 'vung-tau.html': '/vung-dat/vung-tau/', 'ha-giang.html': '/vung-dat/ha-giang/', 'phan-thiet.html': '/vung-dat/phan-thiet/', 'dalat-3d.html': '/hanh-trinh/da-lat/', 'vung-tau-3d.html': '/hanh-trinh/vung-tau/', 'ha-giang-3d.html': '/hanh-trinh/ha-giang/', 'phan-thiet-3d.html': '/hanh-trinh/phan-thiet/', 'vung-tau-diem-den.html': '/vung-dat/vung-tau/', 'ha-giang-diem-den.html': '/vung-dat/ha-giang/', 'phan-thiet-diem-den.html': '/vung-dat/phan-thiet/', 'lap-ke-hoach.html': '/lich-trinh/', 'lienhe.html': '/lien-he/', 'diadanh.html': '/kham-pha/', 'international.html': '/', 'hanh-trinh-ven-bien.html': '/vung-dat/vung-tau/' };
for (const [f, t] of Object.entries(top)) fs.writeFileSync(path.join(PUB, f), redirect(t).replace("i=p.lastIndexOf('/')", "i=p.lastIndexOf('/')"));
const st = { places: places.length, regions: regions.length, withImage: places.filter((p) => p.image).length, withCoords: places.filter((p) => p.coords).length, legacy: places.filter((p) => p.legacy).length, newPlaces: places.filter((p) => !p.legacy).length, redirects: nred + Object.keys(top).length };
fs.writeFileSync(path.join(GEN, 'stats.json'), JSON.stringify(st));
console.log(st);
console.log('no image:', places.filter((p) => !p.image).map((p) => p.id).join(' '));
console.log('no coords:', places.filter((p) => !p.coords).map((p) => p.id).join(' '));
