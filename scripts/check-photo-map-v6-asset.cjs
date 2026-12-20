/* Cổng nghiệm thu cảnh Panorama V6 của bản đồ ảnh Vũng Tàu.
 *
 * Chạy: node scripts/check-photo-map-v6-asset.cjs
 *
 * Mục đích: khi phía Dot bàn giao cảnh V6 (panorama 4000×2000), script này chặn
 * việc đưa ảnh chưa xác minh vào sản phẩm. Khi chưa có cảnh V6, script in SKIP và
 * thoát 0 — không coi là đã đạt, cũng không làm đỏ bộ test hiện có.
 *
 * Cảnh được coi là V6 khi có `panoramaVersion: 'V6'` hoặc id bắt đầu bằng 'v6'.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const root = path.join(__dirname, '..');
const problems = [];
const warnings = [];

const LICENSE_ALLOWLIST = [
  /^CC BY 2\.0$/, /^CC BY 3\.0$/, /^CC BY 4\.0$/,
  /^CC BY-SA 3\.0$/, /^CC BY-SA 4\.0$/,
  /^CC0 1\.0$/, /^Phạm vi công cộng$/, /^Public domain$/i,
  /^Giấy phép Pexels$/,
];

function webpSize(file) {
  const buf = fs.readFileSync(file);
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  if (chunk === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}

const ctx = { window: {}, console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'data/vung-tau-photo-scenes.js'), 'utf8'), ctx, { filename: 'data/vung-tau-photo-scenes.js' });
vm.runInContext(fs.readFileSync(path.join(root, 'data/vung-tau.js'), 'utf8'), ctx, { filename: 'data/vung-tau.js' });

const scenes = Array.isArray(ctx.window.DAO_VIET_PHOTO_SCENES) ? ctx.window.DAO_VIET_PHOTO_SCENES : [];
const places = (ctx.DAO_VIET_VUNG_TAU && ctx.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA.places) || [];
const placeIds = new Set(places.map((place) => place.id));

const v6 = scenes.filter((scene) => scene && (scene.panoramaVersion === 'V6' || String(scene.id || '').startsWith('v6')));

if (!v6.length) {
  console.log('SKIP: chưa có cảnh Panorama V6 trong data/vung-tau-photo-scenes.js.');
  console.log('      Hiện có ' + scenes.length + ' cảnh: ' + scenes.map((s) => s.width + '×' + s.height).join(', ') + '.');
  console.log('      Yêu cầu khi bàn giao V6: 4000×2000 (tỉ lệ 2:1), WebP, có tác giả/giấy phép/https nguồn/ngày chụp,');
  console.log('      toạ độ pin theo tỉ lệ 0–1 trên ảnh gốc đã đối chiếu. Xem docs/handover/Panorama-V6-TiepNhan.md.');
  process.exit(0);
}

if (v6.length > 1) problems.push('chỉ được có một cảnh V6, đang có ' + v6.length);

for (const scene of v6) {
  const label = 'cảnh V6 "' + (scene.id || '?') + '"';
  if (scene.width !== 4000 || scene.height !== 2000) {
    problems.push(label + ': khai báo ' + scene.width + '×' + scene.height + ', yêu cầu 4000×2000');
  }
  const ratio = scene.width / scene.height;
  if (!(Math.abs(ratio - 2) <= 0.02)) problems.push(label + ': tỉ lệ ' + ratio.toFixed(3) + ' lệch quá 2:1 ±1%');

  const file = typeof scene.src === 'string' ? scene.src : '';
  const abs = path.join(root, file);
  if (!file || !/\.webp$/.test(file)) problems.push(label + ': src phải là tệp .webp trong repo (' + file + ')');
  else if (!fs.existsSync(abs)) problems.push(label + ': không tìm thấy tệp ' + file);
  else {
    const size = webpSize(abs);
    if (!size) problems.push(label + ': không đọc được kích thước WebP của ' + file);
    else if (size.width !== scene.width || size.height !== scene.height) {
      problems.push(label + ': tệp là ' + size.width + '×' + size.height + ' nhưng khai báo ' + scene.width + '×' + scene.height);
    }
    const bytes = fs.statSync(abs).size;
    if (bytes < 300 * 1024) warnings.push(label + ': tệp chỉ ' + Math.round(bytes / 1024) + ' KiB — kiểm tra lại chất lượng panorama gốc');
    if (!scene.sha256) warnings.push(label + ': thiếu sha256 của tệp gốc trong hồ sơ bàn giao');
    else {
      const digest = crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
      if (digest !== String(scene.sha256).toLowerCase()) problems.push(label + ': sha256 không khớp tệp (' + digest.slice(0, 12) + '…)');
    }
  }

  for (const field of ['author', 'captured', 'title', 'label', 'alt']) {
    if (!scene[field] || !String(scene[field]).trim()) problems.push(label + ': thiếu ' + field);
  }
  for (const field of ['licenseUrl', 'sourceUrl']) {
    if (!/^https:\/\//.test(String(scene[field] || ''))) problems.push(label + ': ' + field + ' phải là https');
  }
  if (!LICENSE_ALLOWLIST.some((re) => re.test(String(scene.license || '')))) {
    problems.push(label + ': giấy phép "' + scene.license + '" không nằm trong danh sách đã duyệt');
  }

  const points = scene.points && typeof scene.points === 'object' ? scene.points : {};
  const pointIds = Object.keys(points);
  if (!pointIds.length) problems.push(label + ': phải có ít nhất một ghim đã đối chiếu');
  for (const id of pointIds) {
    if (!placeIds.has(id)) problems.push(label + ': ghim vào địa danh không tồn tại ' + id);
    const point = points[id];
    const ok = point && Number.isFinite(point.x) && Number.isFinite(point.y) && point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1;
    if (!ok) problems.push(label + ': toạ độ ' + id + ' phải là số trong khoảng 0–1');
  }
}

if (warnings.length) {
  console.log('CẢNH BÁO\n - ' + warnings.join('\n - '));
}
if (problems.length) {
  console.error('FAIL\n - ' + problems.join('\n - '));
  process.exit(1);
}
console.log('PASS: cảnh Panorama V6 ' + v6[0].width + '×' + v6[0].height + ' khớp tệp, tỉ lệ 2:1, đủ tác giả/giấy phép/nguồn https/ngày chụp, ' +
  Object.keys(v6[0].points || {}).length + ' ghim nằm trong khoảng 0–1 và trỏ tới địa danh có thật.');
