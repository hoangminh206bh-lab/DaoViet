/*
 * Rà soát giấy phép ảnh trước phát hành.
 *
 * Kiểm tra:
 *  1. Mọi ảnh đang hiển thị (Đà Lạt + Vũng Tàu) có tệp thật, đúng kích thước khai báo,
 *     alt/caption, tác giả, tên tác phẩm, trang nguồn, giấy phép và URL giấy phép.
 *  2. URL nguồn/giấy phép dùng https và khớp họ giấy phép (CC0, CC BY, CC BY-SA, Pexels, PD).
 *  3. Không có ảnh mồ côi trong các thư mục ảnh phục vụ web.
 *  4. Mọi ảnh mở đầu trong images/final có mặt trong PHOTO-SOURCES.md.
 *  5. Ảnh lưu trữ (originals, source-attributions, PHOTO-SOURCES.md) bị loại khỏi gói GitHub Pages.
 *
 * Chạy: node scripts/check-image-licenses.cjs
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const problems = [];
const info = { dalat: 0, vungTau: 0, files: 0 };

function webpSize(file) {
  const buf = fs.readFileSync(file);
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  }
  if (chunk === 'VP8 ') {
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}

function checkUrl(value, label, file) {
  if (!value) problems.push(file + ': thiếu ' + label);
  else if (!/^https:\/\//.test(value)) problems.push(file + ': ' + label + ' phải là https (' + value + ')');
}

const LICENSE_FAMILIES = [
  { match: /^CC0/i, url: /creativecommons\.org\/publicdomain\/zero/ },
  { match: /^CC BY-SA/i, url: /creativecommons\.org\/licenses\/by-sa\// },
  { match: /^CC BY/i, url: /creativecommons\.org\/licenses\/by\// },
  { match: /^Pexels/i, url: /pexels\.com\/license/ },
  { match: /^Unsplash/i, url: /unsplash\.com\/license/ },
  { match: /public domain|PD/i, url: /creativecommons\.org|commons\.wikimedia\.org/ }
];

function checkLicense(license, licenseUrl, file) {
  if (!license) return problems.push(file + ': thiếu giấy phép');
  checkUrl(licenseUrl, 'licenseUrl', file);
  const family = LICENSE_FAMILIES.find(f => f.match.test(license));
  if (!family) problems.push(file + ': giấy phép chưa được phân loại (' + license + ')');
  else if (licenseUrl && !family.url.test(licenseUrl)) {
    problems.push(file + ': URL giấy phép không khớp "' + license + '" (' + licenseUrl + ')');
  }
}

function checkMediaFile(rel, width, height, label) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) {
    problems.push(label + ': thiếu tệp ' + rel);
    return;
  }
  info.files += 1;
  const size = webpSize(abs);
  if (!size) {
    problems.push(label + ': không đọc được kích thước WebP ' + rel);
    return;
  }
  if (width && height && (size.width !== width || size.height !== height)) {
    problems.push(label + ': khai báo ' + width + '×' + height + ' nhưng tệp là ' + size.width + '×' + size.height + ' (' + rel + ')');
  }
}

/* ---------- 1. Đà Lạt: mỗi địa danh có ảnh chính + ảnh phụ với ghi công đầy đủ ---------- */
const sandbox = {};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const file of fs.readdirSync(path.join(root, 'data')).filter(f => f.endsWith('.js'))) {
  vm.runInContext(fs.readFileSync(path.join(root, 'data', file), 'utf8'), sandbox, { filename: file });
}

const dalat = sandbox.DA_LAT_DETAILS;
assert.ok(Array.isArray(dalat) && dalat.length >= 15, 'không đọc được dữ liệu Đà Lạt');
const dalatFiles = new Set();
for (const entry of dalat) {
  const label = 'Đà Lạt/' + entry.id;
  for (const slot of ['image', 'secondaryImage', 'secondaryImage2']) {
    const rel = entry[slot];
    if (!rel) continue;
    const credit = entry[slot + 'Credit'];
    dalatFiles.add(rel);
    info.dalat += 1;
    checkMediaFile(rel, entry[slot + 'Width'], entry[slot + 'Height'], label + ' ' + slot);
    if (!entry[slot + 'Alt']) problems.push(label + ': ' + slot + ' thiếu alt');
    if (!entry[slot + 'Caption']) problems.push(label + ': ' + slot + ' thiếu caption');
    if (!credit) {
      problems.push(label + ': ' + slot + ' thiếu ghi công');
      continue;
    }
    for (const field of ['author', 'workTitle', 'sourceLabel', 'modification']) {
      if (!credit[field]) problems.push(label + ': ' + slot + ' thiếu ' + field);
    }
    checkUrl(credit.sourceUrl, slot + '.sourceUrl', label);
    checkLicense(credit.license, credit.licenseUrl, label + ' ' + slot);
  }
}

/* ---------- 2. Vũng Tàu: mỗi media có ghi công ngay trong mục ---------- */
const vt = sandbox.DAO_VIET_VUNG_TAU;
assert.ok(vt && vt.VUNG_TAU_DATA, 'không đọc được dữ liệu Vũng Tàu');
const vtFiles = new Set();
const media = [];
(function walk(value) {
  if (Array.isArray(value)) return value.forEach(walk);
  if (value && typeof value === 'object') {
    if (typeof value.file === 'string' && value.license !== undefined) media.push(value);
    Object.values(value).forEach(walk);
  }
})(vt.VUNG_TAU_DATA);
for (const item of media) {
  const label = 'Vũng Tàu/' + item.file;
  vtFiles.add(item.file);
  info.vungTau += 1;
  checkMediaFile(item.file, item.width, item.height, label);
  for (const field of ['alt', 'author', 'workTitle']) if (!item[field]) problems.push(label + ': thiếu ' + field);
  checkUrl(item.sourceUrl, 'sourceUrl', label);
  checkLicense(item.license, item.licenseUrl, label);
  if (item.rightsStatus && item.rightsStatus !== 'approved') problems.push(label + ': rightsStatus=' + item.rightsStatus);
}

/* ---------- 3. Ảnh mồ côi trong các thư mục phục vụ web ---------- */
const tracked = execFileSync('git', ['ls-files', '-z', 'images'], { cwd: root, encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);
const ARCHIVE_PREFIXES = ['images/originals/', 'images/source-attributions/'];
const dataFiles = new Set([...dalatFiles, ...vtFiles]);
const sourceText = [];
for (const dir of ['', 'js', 'css', 'data', 'prototype-trip-planner', 'dia-danh']) {
  const base = path.join(root, dir);
  if (!fs.existsSync(base)) continue;
  for (const name of fs.readdirSync(base)) {
    if (!/\.(html|css|js|json|webmanifest)$/.test(name)) continue;
    const file = path.join(base, name);
    if (fs.statSync(file).isFile()) sourceText.push(fs.readFileSync(file, 'utf8'));
  }
}
const joined = sourceText.join('\n');
const unused = [];
for (const file of tracked) {
  if (ARCHIVE_PREFIXES.some(p => file.startsWith(p))) continue;
  if (file.endsWith('.md')) continue;
  if (dataFiles.has(file)) continue;
  if (!joined.includes(file) && !joined.includes(path.basename(file))) unused.push(file);
}

/* ---------- 4. Ảnh mở đầu phải có trong PHOTO-SOURCES.md ---------- */
const photoSources = fs.readFileSync(path.join(root, 'images/final/PHOTO-SOURCES.md'), 'utf8');
for (const file of tracked.filter(f => f.startsWith('images/final/') && /\.(webp|avif|jpe?g|png)$/.test(f))) {
  const base = path.basename(file);
  if (!photoSources.includes(base)) problems.push('PHOTO-SOURCES.md thiếu ' + base);
}

/* ---------- 5. Ảnh lưu trữ không được vào gói Pages ---------- */
const config = fs.readFileSync(path.join(root, '_config.yml'), 'utf8');
for (const entry of ['images/originals', 'images/source-attributions', 'images/final/PHOTO-SOURCES.md']) {
  if (!config.includes(entry)) problems.push('_config.yml chưa loại trừ ' + entry);
}

if (unused.length) {
  console.log('Cảnh báo: ' + unused.length + ' tệp ảnh không được tham chiếu trong mã nguồn (không tính lỗi giấy phép):');
  unused.forEach(f => console.log(' - ' + f));
}

if (problems.length) {
  console.error('FAIL: ' + problems.length + ' vấn đề giấy phép/ảnh');
  problems.forEach(p => console.error(' - ' + p));
  process.exit(1);
}
console.log(
  'PASS: ' + info.dalat + ' ảnh Đà Lạt + ' + info.vungTau + ' ảnh Vũng Tàu có ghi công, giấy phép và kích thước khớp tệp (' +
  info.files + ' tệp); PHOTO-SOURCES đủ; ảnh lưu trữ bị loại khỏi Pages.'
);
