// Bổ sung tọa độ từ OpenStreetMap (Nominatim) cho địa danh mới chưa có tọa độ từ Wikipedia. Có kiểm tra tên và khoảng cách tới vùng.
import fs from 'node:fs';
import { NORTH } from '../data-src/places-north.mjs';
import { CENTRAL, SOUTH } from '../data-src/places-central-south.mjs';
import { REGIONS } from '../data-src/regions.mjs';
const wc = JSON.parse(fs.readFileSync('data-src/wiki-cache.json', 'utf8'));
const OC = 'data-src/osm-cache.json'; const oc = fs.existsSync(OC) ? JSON.parse(fs.readFileSync(OC, 'utf8')) : {};
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const GEN = new Set(['khu','danh','thang','quan','the','vuon','quoc','gia','bai','nui','chua','cho','dao','hon','thac','deo','dong','hang','ho','lang','nha','di','tich','du','lich','va','tu','den','cua','bien','vinh','song','cau','thanh','pho','co','phong','bao','tang','mieu','dinh','nghe','buon','ban','tam','linh','thien','vien']);
const sig = (s) => norm(s).split(/[^a-z0-9]+/).filter((x) => x.length > 1 && !GEN.has(x));
const hav = (a, b) => { const R = 6371, t = Math.PI / 180; const dLa = (b[0] - a[0]) * t, dLo = (b[1] - a[1]) * t; const x = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
const reg = Object.fromEntries(REGIONS.map((r) => [r.id, r]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const S of [NORTH, CENTRAL, SOUTH]) for (const [rid, list] of Object.entries(S)) for (const a of list) {
  const id = a[0]; if ((wc[id] && wc[id].coord) || oc[id] !== undefined) continue;
  const names = [a[1], a[1].split(' và ')[0], a[1].replace(/^(Bãi|Khu|Vườn quốc gia|Khu di tích|Di tích)\s+/i, '')]; let found = null;
  for (const nm of [...new Set(names)]) {
    for (const q of [`${nm}, ${reg[rid].n}, Việt Nam`, `${nm}, Việt Nam`]) {
      await sleep(1100);
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=4&countrycodes=vn&accept-language=vi&q=' + encodeURIComponent(q), { headers: { 'User-Agent': 'DaoVietPreview/1.0 (educational travel guide)' } }).then((x) => x.json()).catch(() => []);
      for (const h of r) { const t = new Set(norm(h.name || h.display_name.split(',')[0]).split(/[^a-z0-9]+/)); const s = sig(nm); const ov = s.length ? s.filter((x) => t.has(x)).length / s.length : 0; const d = hav(reg[rid].c, [+h.lat, +h.lon]); if (ov >= 0.6 && d <= 220) { found = { lat: +h.lat, lng: +h.lon, osm: `${h.osm_type}/${h.osm_id}`, name: h.name, cls: h.category + ':' + h.type, km: Math.round(d) }; break; } }
      if (found) break;
    } if (found) break;
  }
  oc[id] = found; console.log(id, found ? found.name + ' ' + found.cls + ' ' + found.km + 'km' : 'none');
  fs.writeFileSync(OC, JSON.stringify(oc, null, 1));
}
