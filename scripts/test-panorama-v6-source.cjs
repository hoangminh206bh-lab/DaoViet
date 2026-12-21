/*
 * Panorama V6 — kiểm tra tĩnh hồ sơ bàn giao và bản thử.
 *
 * Xác nhận 20 tệp bàn giao đúng SHA-256, bản thử dùng đúng 9 neo do chủ dự án
 * đối chiếu trên ảnh 4000×2000, không có danh sách địa danh trong khung, có
 * điều hướng vuốt/mũi tên/bàn phím, đủ 5 ngôn ngữ, và không có ảnh panorama nào
 * bị đưa vào kho công khai khi giấy phép chưa rõ.
 *
 *   node scripts/test-panorama-v6-source.cjs
 */
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const handoff = 'docs/handover/panorama-v6-source';
const proto = 'prototype-vung-tau-photo-map';
const asset = path.join(proto, 'assets/hai-bo-bien.webp');
const read = (file) => fs.readFileSync(file, 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
let checks = 0;
const ok = (label) => { checks += 1; return label; };
const loadWindow = (file) => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(read(file), sandbox);
  return sandbox.window;
};

/* ---------- 1. Đủ 20 tệp bàn giao, đúng checksum ---------- */
const sums = read(path.join(handoff, 'KIEM-TRA-TEP.sha256')).trim().split('\n').map((line) => {
  const [hash, file] = line.trim().split(/\s+/);
  return { hash, file };
});
assert.equal(sums.length, 18, ok('danh sách checksum có 18 mục (20 tệp bàn giao trừ 2 ảnh không phát hành)'));
for (const { hash, file } of sums) {
  const full = path.join(handoff, file);
  if (file.endsWith('hai-bo-bien.webp') || file.endsWith('panorama-original-4000x2000.jpg')) {
    assert.equal(fs.existsSync(full), false, ok('ảnh chưa phát hành không nằm trong repo: ' + file));
    continue;
  }
  assert.equal(sha(full), hash, ok('checksum khớp: ' + file));
}
for (const name of ['DOC-TRUOC-ARENA.md', 'QUYEN-ANH.md', 'pin-v6.json', 'pin-v6-dot-20261221.json']) {
  assert.equal(fs.existsSync(path.join(handoff, name)), true, ok('có hồ sơ ' + name));
}
const htmlRefs = fs.readdirSync(path.join(handoff, 'dist/dia-danh/vung-tau')).filter((file) => file.endsWith('.html'));
assert.equal(htmlRefs.length, 8, ok('8 trang chi tiết tham chiếu'));

/* ---------- 2. Bản thử: một không gian, 9 neo đối chiếu 21/12 ---------- */
const scene = loadWindow(path.join(proto, 'scene.js'));
const space = scene.DAO_VIET_PHOTO_SCENE;
const dot = JSON.parse(read(path.join(handoff, 'pin-v6-dot-20261221.json')));
assert.equal(scene.DAO_VIET_PHOTO_SCENES.length, 1, ok('DAO_VIET_PHOTO_SCENES chỉ còn một không gian'));
assert.equal(space.id, 'v6', ok('không gian mặc định là bản duyệt V6'));
assert.equal(space.width, 4000, ok('ảnh nguồn rộng 4000'));
assert.equal(space.height, 2000, ok('ảnh nguồn cao 2000'));
assert.equal(space.rightsStatus, 'unverified', ok('ghi rõ quyền ảnh chưa xác minh'));
assert.equal(space.license, null, ok('không gán giấy phép khi chưa có'));
assert.deepEqual(Object.keys(space.points).sort(), Object.keys(dot.anchors).sort(), ok('đúng 9 neo của bảng 21/12'));
for (const [id, point] of Object.entries(dot.anchors)) {
  const own = space.points[id];
  assert.ok(Math.abs(own.x - point.x) < 1e-9 && Math.abs(own.y - point.y) < 1e-9, ok('toạ độ khớp cho ' + id));
  assert.equal(Math.round(own.x * space.width), point.pixelX, ok('quy đổi pixel X: ' + id));
  assert.equal(Math.round(own.y * space.height), point.pixelY, ok('quy đổi pixel Y: ' + id));
}
const picked = scene.DAO_VIET_PHOTO_SPACES.laodong;
assert.ok(picked, ok('có không gian ảnh chủ dự án chọn (Lao Động / Sở Du lịch)'));
assert.equal(picked.width, 1200, ok('ảnh Lao Động rộng 1200'));
assert.equal(picked.height, 675, ok('ảnh Lao Động cao 675 (16:9)'));
assert.equal(picked.rightsStatus, 'unverified', ok('ảnh Lao Động chưa có giấy phép tái sử dụng'));
assert.equal(picked.license, null, ok('không gán giấy phép cho ảnh Lao Động'));
assert.match(picked.author, /Sở Du lịch/, ok('ghi công "Sở Du lịch" như chú thích ảnh'));
assert.match(picked.sourceUrl, /laodong\.vn\/photo\//, ok('dẫn đúng bài báo nguồn'));
assert.match(picked.originalUrl, /media-cdn-v2\.laodong\.vn\/.*Toan-Canh-VT---So-DL\.jpg/, ok('giữ URL ảnh trực tiếp'));
assert.equal(picked.sha256, 'c06f297c2d708f9483bf65930a59707e8dfb4acfe3043f9f5d4b3ecd93bca444', ok('lưu SHA-256 của tệp sẽ dùng'));
const pickedIds = Object.keys(picked.points).sort();
assert.equal(pickedIds.join(','), 'bai-sau,bai-truoc', ok('ảnh 16:9 chỉ ghim 2 bãi biển đã đối chiếu trên chính ảnh'));
assert.equal(picked.points['bai-sau'].pixelX, 945, ok('neo Bãi Sau: pixelX 945'));
assert.equal(picked.points['bai-sau'].pixelY, 295, ok('neo Bãi Sau: pixelY 295'));
assert.equal(picked.points['bai-truoc'].pixelX, 149, ok('neo Bãi Trước: pixelX 149'));
assert.equal(picked.points['bai-truoc'].pixelY, 262, ok('neo Bãi Trước: pixelY 262'));
for (const id of pickedIds) {
  const p16 = picked.points[id], pV6 = space.points[id];
  assert.ok(pV6, ok('neo ' + id + ' có trong bảng V6 để so sánh'));
  assert.ok(Math.abs(p16.x - pV6.x) > 0.02 || Math.abs(p16.y - pV6.y) > 0.02,
    ok('neo ' + id + ' đối chiếu lại trên ảnh 16:9, không chép tỷ lệ ảnh 4000×2000'));
  assert.ok(Math.abs(p16.x * 1200 - p16.pixelX) <= 1 && Math.abs(p16.y * 675 - p16.pixelY) <= 1,
    ok('neo ' + id + ' khớp giữa pixel và tỷ lệ 0–1'));
}
const i18nFile = read(path.join(proto, 'i18n.js'));
assert.equal((i18nFile.match(/assetNoteLaodong:/g) || []).length, 5, ok('có ghi chú ảnh Lao Động ở cả 5 ngôn ngữ'));
assert.match(i18nFile, /16:9/, ok('ghi chú ảnh Lao Động nói rõ 16:9'));
assert.match(read(path.join(proto, 'README.md')), /laodong/, ok('README prototype ghi không gian laodong'));
assert.match(read('.gitignore'), /toan-canh-vt-so-dl\.jpg/, ok('ảnh Lao Động nằm trong .gitignore, không commit'));
assert.equal(Array.from(scene.DAO_VIET_PHOTO_SPACE_ORDER).join(','), 'laodong,v6,standin', ok('thứ tự thử ảnh: Lao Động → V6 → ảnh tạm'));
if (fs.existsSync(path.join(proto, 'assets', 'toan-canh-vt-so-dl.jpg'))) {
  assert.equal(sha(path.join(proto, 'assets', 'toan-canh-vt-so-dl.jpg')), picked.sha256, ok('ảnh Lao Động đúng SHA-256 khi có tệp'));
}
assert.equal(scene.DAO_VIET_PHOTO_SPACES.standin.rightsStatus, 'licensed', ok('ảnh tạm có giấy phép rõ ràng'));
assert.match(scene.DAO_VIET_PHOTO_SPACES.standin.license, /Pexels/, ok('ảnh tạm ghi giấy phép Pexels'));
assert.equal(scene.DAO_VIET_PHOTO_SPACES.standin.width, 1920, ok('ảnh tạm 1920×1080'));
assert.equal(sha(path.join(proto, 'assets', 'bai-sau-standin.webp')),
  '7a989003f1afed7af3983b18c8d5686ad6c4c53aaa9f4f13487ab1d91f2d4ab2', ok('ảnh tạm đúng SHA-256'));
for (const [id, point] of Object.entries(scene.DAO_VIET_PHOTO_SPACES.standin.points)) {
  // Neo ảnh tạm phải được đối chiếu lại trên chính ảnh đó, không chép tỷ lệ của V6.
  assert.ok(Math.abs(space.points[id].x - point.x) > 1e-6 || Math.abs(space.points[id].y - point.y) > 1e-6,
    ok('neo ảnh tạm không sao chép tỷ lệ V6: ' + id));
}

/* ---------- 3. Giao diện: không danh sách trong khung, có vuốt/mũi tên/bàn phím ---------- */
const index = read(path.join(proto, 'index.html'));
const script = read(path.join(proto, 'map.js'));
assert.equal(/id="stops"|class="stops"|stop-group/.test(index), false, ok('không còn danh sách địa danh trong khung'));
assert.equal(/map-angles|angle-buttons/.test(index), false, ok('không còn bộ chọn góc nhìn'));
for (const id of ['viewport', 'camera', 'pins', 'prev-place', 'next-place', 'card-prev', 'card-next', 'place-card', 'place-counter', 'zoom-in', 'zoom-out', 'reset-view']) {
  assert.match(index, new RegExp(`id="${id}"`), ok('có phần tử ' + id));
}
assert.match(script, /swipe/, ok('có nhận diện vuốt'));
assert.match(script, /pointerdown/, ok('dùng pointer events cho cảm ứng'));
assert.match(script, /pointermove/, ok('theo dõi di chuyển con trỏ'));
assert.match(script, /pointers\.size === 2/, ok('hai ngón là pinch, không đổi điểm'));
assert.match(script, /event\.key === 'ArrowRight'/, ok('bàn phím chuyển điểm'));
assert.match(script, /manual && manual\.zoom > 1\.001/, ok('kéo ảnh đang zoom là pan, không đổi điểm'));
assert.match(script, /prefers-reduced-motion/, ok('tôn trọng prefers-reduced-motion'));
assert.match(script, /returnView/, ok('khôi phục góc nhìn khi quay lại'));
assert.match(script, /loadCandidates/, ok('có chuỗi ảnh dự phòng'));
assert.match(script, /DAO_VIET_PHOTO_SPACE_ORDER/, ok('dùng thứ tự ảnh do scene.js khai báo'));
const css = read(path.join(proto, 'map.css'));
assert.match(css, /scale\(1\.04\)/, ok('hover phóng nhẹ 1.03–1.05'));
assert.match(css, /\.place-figure:hover,[^{]*\{[^}]*transform:scale\(1\.04\)/, ok('hover phóng to CẢ khung, không chỉ ảnh'));
assert.equal(/\.place-figure img[^{]*\{[^}]*scale\(/.test(css.replace(/\s+/g, ' ')), false, ok('ảnh bên trong không tự phóng'));
assert.match(css, /\.place-figure \{[^}]*overflow:hidden/, ok('ảnh gọn trong khung'));
assert.match(css, /@media \(hover:hover\) and \(pointer:fine\)/, ok('hover chỉ cho thiết bị chuột'));
assert.match(css, /prefers-reduced-motion:reduce\)[\s\S]{0,700}transform:none/, ok('reduced-motion tắt hover'));
assert.match(css, /@media \(max-width:360px\)[\s\S]{0,400}\.stage \.viewport \{ inset:96px/, ok('≤360px hạ khung ảnh để tiêu đề không đè'));

/* ---------- 4. Năm ngôn ngữ ---------- */
const i18n = read(path.join(proto, 'i18n.js'));
for (const lang of ['vi', 'en', 'ja', 'ko', 'zh-Hans']) {
  assert.match(i18n, new RegExp(`['"]?${lang}['"]?: \\{`), ok('có bản dịch ' + lang));
}
assert.match(i18n, /không phải Panorama V6 hoàn chỉnh/, ok('ảnh tạm 2 neo không được gọi là bản hoàn chỉnh'));
assert.match(index, /id="no-anchors"/, ok('có ghi chú khi ảnh chưa có neo'));
for (const key of ['gesture', 'badge', 'assetNoteV6', 'assetNoteStandin', 'noAnchors', 'prev', 'next', 'detail', 'planner', 'status', 'announce']) {
  const count = (i18n.match(new RegExp(`\\b${key}:`, 'g')) || []).length;
  assert.equal(count, 5, ok('đủ 5 ngôn ngữ cho nhãn ' + key));
}

/* ---------- 5. Mười bốn địa danh, 9 neo + 5 ngoài bản đồ ---------- */
const data = require(path.resolve('data/vung-tau.js'));
const places = data.VUNG_TAU_DATA.places;
assert.equal(places.length, 16, ok('vẫn 16 địa danh Vũng Tàu'));
for (const id of Object.keys(space.points)) {
  assert.ok(places.some((place) => place.id === id), ok('neo có thật trong dữ liệu: ' + id));
}
/* Đợt 12 thêm hai điểm chưa có ghim; bảng neo của Dot giữ nguyên 9 neo. */
assert.deepEqual(places.filter((place) => !Object.hasOwn(space.points, place.id)).map((place) => place.id).sort(),
  [...dot.listOnly, 'cho-xom-luoi', 'aqua-adventure'].sort(), ok('các địa danh ngoài bản đồ đúng danh sách'));
for (const file of htmlRefs) {
  const id = file.replace(/\.html$/, '');
  assert.ok(places.some((place) => place.id === id), ok('trang tham chiếu có thật: ' + id));
}

/* ---------- 6. Không ảnh nào bị đưa vào kho công khai ---------- */
assert.equal(fs.existsSync(asset), false, ok('không commit ảnh panorama V6'));
assert.equal(fs.existsSync('images/photo-map/hai-bo-bien.webp'), false, ok('không có bản sao trong images/'));

console.log(`PASS: ${checks} kiểm tra — 20 tệp bàn giao V6 (18 checksum khớp, 2 ảnh chưa phát hành), bản thử một không gian 4000×2000 với 9 neo đối chiếu 21/12, ảnh 16:9 Lao Động/Sở Du lịch với 2 neo đối chiếu lại, các địa danh ngoài bản đồ, không danh sách trong khung, vuốt/mũi tên/bàn phím, hover 1.03–1.05, 5 ngôn ngữ, không ảnh panorama nào trong repo.`);
