/* Bổ sung tọa độ từ OpenStreetMap (Nominatim) cho địa danh chưa có tọa độ từ Wikipedia.
   Chỉ nhận kết quả nằm trong bán kính hợp lý quanh trung tâm vùng; không có kết quả → để trống (không đặt ghim). */
const fs = require('fs');
const path = require('path');
const regions = require('./data/regions.cjs');
const places = [].concat(require('./data/places-bac.cjs'), require('./data/places-trung.cjs'), require('./data/places-nam.cjs'));
const CACHE = path.join(__dirname, 'cache', 'enrich.json');
const cache = JSON.parse(fs.readFileSync(CACHE, 'utf8'));
const UA = 'DaoVietPreview/1.0 (hoangminh206bh@gmail.com)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rid = Object.fromEntries(regions.map((r) => [r.id, r]));
function km(a, b) { const R = 6371, d = Math.PI / 180; const x = Math.sin(((b[0] - a[0]) * d) / 2) ** 2 + Math.cos(a[0] * d) * Math.cos(b[0] * d) * Math.sin(((b[1] - a[1]) * d) / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); }
async function q(query, c) {
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=3&countrycodes=vn&accept-language=vi&q=' + encodeURIComponent(query);
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url, { headers: { 'User-Agent': UA } }); if (r.ok) return await r.json(); } catch (e) { /* thử lại */ }
    await sleep(2000);
  }
  return [];
}
(async () => {
  let ok = 0, tot = 0;
  for (const p of places) {
    const e = cache[p.id] || (cache[p.id] = {});
    if (e.coords) continue;
    tot++;
    const reg = rid[p.r];
    const maxKm = p.id === 'pu-luong' || p.r === 'phu-quoc' || p.r === 'con-dao' ? 70 : 45;
    let found = null;
    for (const query of [p.n + ', ' + reg.name, p.n + ', ' + reg.name + ', Việt Nam', ...(p.a || []).map((a) => a + ', ' + reg.name)]) {
      const res = await q(query);
      await sleep(1100);
      const hit = res.find((x) => km(reg.center, [+x.lat, +x.lon]) <= maxKm);
      if (hit) { found = hit; break; }
    }
    if (found) {
      ok++;
      e.coords = { lat: +(+found.lat).toFixed(6), lng: +(+found.lon).toFixed(6), osm: true, source: `https://www.openstreetmap.org/?mlat=${found.lat}&mlon=${found.lon}#map=16/${found.lat}/${found.lon}`, label: 'OpenStreetMap (Nominatim): ' + found.display_name.split(',').slice(0, 3).join(',').trim() };
      console.log('OK ', p.id, found.display_name.slice(0, 70));
    } else console.log('-- ', p.id);
    fs.writeFileSync(CACHE, JSON.stringify(cache, null, 1));
  }
  console.log('GEOCODE DONE', ok, '/', tot);
})();
