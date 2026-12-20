/*
 * Tiếp nhận mã nguồn Panorama V6 (handoff 2026-12-20) — kiểm tra tĩnh.
 *
 * Xác nhận 20 tệp bàn giao nằm đúng chỗ, đúng SHA-256, rằng bản thử trong repo
 * giữ nguyên mã nguồn V6 đã duyệt, và rằng không có ảnh panorama 4000×2000 nào
 * bị đưa vào kho công khai khi giấy phép chưa rõ.
 *
 *   node scripts/test-panorama-v6-source.cjs
 */
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const handoff = 'docs/handover/panorama-v6-source';
const proto = 'prototype-vung-tau-photo-map';
const asset = 'prototype-vung-tau-photo-map/assets/hai-bo-bien.webp';
const read = (file) => fs.readFileSync(file, 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
let checks = 0;
const ok = (label) => { checks += 1; return label; };

/* ---------- 1. Đủ 20 tệp bàn giao, đúng checksum ---------- */
const sums = read(path.join(handoff, 'KIEM-TRA-TEP.sha256')).trim().split('\n').map((line) => {
  const [hash, file] = line.trim().split(/\s+/);
  return { hash, file };
});
assert.equal(sums.length, 18, 'danh sách checksum có 18 mục (20 tệp bàn giao trừ 2 ảnh không phát hành)');
for (const { hash, file } of sums) {
  const full = path.join(handoff, file);
  if (file.endsWith('hai-bo-bien.webp') || file.endsWith('panorama-original-4000x2000.jpg')) {
    assert.equal(fs.existsSync(full), false, ok('ảnh chưa phát hành không nằm trong repo: ' + file));
    continue;
  }
  assert.equal(sha(full), hash, ok('checksum khớp: ' + file));
}
for (const name of ['DOC-TRUOC-ARENA.md', 'QUYEN-ANH.md', 'pin-v6.json']) {
  assert.equal(fs.existsSync(path.join(handoff, name)), true, ok('có hồ sơ ' + name));
}
const htmlRefs = fs.readdirSync(path.join(handoff, 'dist/dia-danh/vung-tau')).filter((f) => f.endsWith('.html'));
assert.equal(htmlRefs.length, 8, ok('8 trang chi tiết tham chiếu'));
if (fs.existsSync(asset)) {
  assert.equal(sha(asset), '3ccdd0fcb4eaa10eda5b46ceaf28617622699d51f9d7f1b3a22afea39f685fdf',
    ok('ảnh WebP có mặt và đúng SHA-256 của bản duyệt'));
}

/* ---------- 2. Bản thử trong repo là đúng mã nguồn V6 ---------- */
const dist = path.join(handoff, 'dist/prototype-vung-tau-photo-map');
for (const file of ['map.css', 'map.js', 'scene.js', 'spatial.js', 'spatial.css', 'spatial-shell.js', 'spatial-arrival.js']) {
  assert.equal(sha(path.join(proto, file)), sha(path.join(dist, file)), ok('giữ nguyên V6: ' + file));
}
const indexRepo = read(path.join(proto, 'index.html'));
const indexHandoff = read(path.join(dist, 'index.html'));
assert.equal(
  indexRepo.replace('js/personalization-core.js?v=20261220-tiers1', 'js/personalization-core.js'),
  indexHandoff,
  ok('index.html chỉ khác đúng tham số cache của personalization-core')
);

/* ---------- 3. Một không gian duy nhất, bốn ghim đã đối chiếu ---------- */
const loadWindow = (file) => {
  const sandbox = { window: {} };
  require('node:vm').createContext(sandbox);
  require('node:vm').runInContext(read(file), sandbox);
  return sandbox.window;
};
const scene = loadWindow(path.join(proto, 'scene.js'));
const space = scene.DAO_VIET_PHOTO_SCENE;
const pins = JSON.parse(read(path.join(handoff, 'pin-v6.json')));
assert.equal(scene.DAO_VIET_PHOTO_SCENES.length, 1, ok('chỉ còn một không gian, không có góc ảnh thứ tư'));
assert.equal(space.width, 4000, ok('ảnh nguồn rộng 4000'));
assert.equal(space.height, 2000, ok('ảnh nguồn cao 2000'));
assert.equal(space.src, 'assets/hai-bo-bien.webp', ok('trỏ đúng tệp asset dự kiến'));
assert.deepEqual(Object.keys(space.points).sort(), Object.keys(pins.points).sort(), ok('bốn ghim trùng pin-v6.json'));
for (const [id, point] of Object.entries(pins.points)) {
  const own = space.points[id];
  assert.ok(Math.abs(own.x - point.x) < 1e-9 && Math.abs(own.y - point.y) < 1e-9, ok('toạ độ khớp cho ' + id));
  assert.ok(own.x > 0 && own.x < 1 && own.y > 0 && own.y < 1, ok('toạ độ chuẩn hoá 0–1: ' + id));
  assert.equal(Math.round(own.x * space.width), point.pixelX, ok('quy đổi pixel X: ' + id));
  assert.equal(Math.round(own.y * space.height), point.pixelY, ok('quy đổi pixel Y: ' + id));
}
assert.equal(pins.listOnly.length, 4, ok('bốn điểm chỉ có trong danh sách'));
for (const id of pins.listOnly) assert.equal(Object.hasOwn(space.points, id), false, ok('không ghim điểm danh sách: ' + id));

/* ---------- 4. Giao diện V6: bỏ bộ chọn góc, có điều khiển góc nhìn ---------- */
assert.equal(/map-angles|angle-buttons|angle-title/.test(indexRepo), false, ok('không còn bộ chọn góc nhìn'));
for (const id of ['zoom-in', 'zoom-out', 'reset-view', 'viewport', 'camera', 'pins', 'scene-credit']) {
  assert.match(indexRepo, new RegExp(`id="${id}"`), ok('có phần tử ' + id));
}
assert.match(indexRepo, /prefers-reduced-motion|spatial\.js/, ok('nạp lớp chuyển cảnh'));
assert.match(read(path.join(proto, 'map.js')), /prefers-reduced-motion/, ok('tôn trọng prefers-reduced-motion'));
assert.match(read(path.join(proto, 'map.js')), /returnView/, ok('khôi phục góc nhìn khi quay lại từ trang chi tiết'));

/* ---------- 5. Tám trang chi tiết tham chiếu đều có trong 14 điểm Vũng Tàu ---------- */
const data = require(path.resolve('data/vung-tau.js'));
const places = data.VUNG_TAU_DATA.places;
assert.equal(places.length, 14, ok('vẫn 14 địa danh Vũng Tàu'));
for (const file of htmlRefs) {
  const id = file.replace(/\.html$/, '');
  assert.ok(places.some((place) => place.id === id), ok('trang tham chiếu có thật trong dữ liệu: ' + id));
}
const pinned = Object.keys(space.points);
assert.equal(places.filter((place) => pinned.includes(place.id)).length, 4, ok('bốn ghim đều là địa danh thật'));
assert.equal(places.length - pinned.length, 10, ok('mười địa danh còn lại chỉ ở danh sách'));

/* ---------- 6. Không ảnh nào bị đưa vào kho công khai ---------- */
assert.equal(fs.existsSync(asset), false, ok('không commit ảnh panorama khi chưa có giấy phép'));
assert.equal(fs.existsSync('images/photo-map/hai-bo-bien.webp'), false, ok('không có bản sao trong images/'));
const tracked = fs.readdirSync(proto).filter((name) => /\.(webp|jpe?g|png)$/i.test(name));
assert.deepEqual(tracked, [], ok('thư mục bản thử không còn ảnh cũ của hệ ba góc'));

console.log(`PASS: ${checks} kiểm tra — 20 tệp bàn giao V6 (18 checksum khớp, 2 ảnh chưa phát hành), bản thử giữ nguyên mã nguồn đã duyệt, một không gian 4000×2000 với 4 ghim khớp pin-v6.json, không có bộ chọn góc, không ảnh nào trong repo công khai.`);
