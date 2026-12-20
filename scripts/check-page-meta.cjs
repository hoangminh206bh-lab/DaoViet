/* Kiểm tra nền tảng: metadata chia sẻ, favicon, robots, sitemap và các gói script
 * dịch bắt buộc trên từng nhóm trang.
 *
 * Mục đích: chặn kiểu lỗi "sinh lại trang thì mất thẻ script dịch" và
 * "trang chính thiếu og/canonical" — những lỗi đã gặp trong đợt 20/12.
 *
 * Chạy: node scripts/check-page-meta.cjs
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));

const TOP = fs.readdirSync(root).filter((f) => f.endsWith('.html')).sort();
const DETAIL = [];
for (const region of ['dalat', 'vung-tau']) {
  const dir = path.join(root, 'dia-danh', region);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.html')).sort()) {
    DETAIL.push('dia-danh/' + region + '/' + f);
  }
}

const SHELLS = ['diadanh.html', 'vung-tau-diem-den.html'];
const NOINDEX = ['diadanh.html', 'vung-tau-diem-den.html', 'lienhe-thanhcong.html',
  'hanh-trinh-ven-bien.html', 'vung-tau-3d.html', '404.html'];

const page = (file) => ({
  file,
  html: read(file),
  isDetail: file.startsWith('dia-danh/'),
  isNoindex: NOINDEX.includes(file) || /<meta name="robots" content="[^"]*noindex/.test(read(file))
});

const pages = TOP.concat(DETAIL).map(page);

/* ---------- 1. favicon + manifest trên mọi trang ---------- */
for (const p of pages) {
  assert.match(p.html, /<link rel="icon" href="images\/brand\/favicon\.svg"/,
    p.file + ': thiếu favicon SVG');
  assert.match(p.html, /<link rel="apple-touch-icon"/, p.file + ': thiếu apple-touch-icon');
  assert.match(p.html, /<link rel="manifest" href="site\.webmanifest">/,
    p.file + ': thiếu link manifest');
  const robots = p.html.match(/<meta name="robots"/g) || [];
  assert.ok(robots.length <= 1, p.file + ': có nhiều hơn một thẻ robots');
}

/* ---------- 2. trang trong chỉ mục có canonical + Open Graph ---------- */
const indexable = pages.filter((p) => !p.isNoindex);
assert.ok(indexable.length >= 28, 'số trang trong chỉ mục quá ít: ' + indexable.length);
for (const p of indexable) {
  assert.match(p.html, /<link rel="canonical" href="https:\/\/hoangminh206bh-lab\.github\.io\/DaoViet\//,
    p.file + ': thiếu canonical tuyệt đối');
  for (const tag of ['og:title', 'og:description', 'og:url', 'og:type', 'og:site_name']) {
    assert.match(p.html, new RegExp('property="' + tag + '" content="[^"]+"'),
      p.file + ': thiếu ' + tag);
  }
  assert.match(p.html, /name="twitter:card" content="summary_large_image"/,
    p.file + ': thiếu twitter:card');
  assert.match(p.html, /<meta name="description" content="[^"]+"/, p.file + ': thiếu meta description');
}

/* ---------- 3. trang ngoài chỉ mục phải khai báo noindex ---------- */
for (const file of NOINDEX) {
  assert.ok(exists(file), file + ': không tồn tại');
  assert.match(read(file), /<meta name="robots" content="[^"]*noindex/,
    file + ': trang ngoài chỉ mục phải có robots noindex');
}

/* ---------- 4. gói script dịch trên từng nhóm trang ---------- */
const TRANSLATION_BUNDLE = [
  'data/i18n-strings.js',
  'data/i18n-pages.js',
  'js/i18n.js'
];
const PLACE_BUNDLE = [
  'data/international-guide.js',
  'data/place-content.js',
  'js/i18n-registry.js',
  'js/detail-i18n.js',
  'js/place-content.js'
];
for (const p of pages) {
  if (p.file === 'international.html' || p.file === '404.html') continue;
  for (const src of TRANSLATION_BUNDLE) {
    assert.ok(p.html.includes(src), p.file + ': thiếu ' + src + ' (bản dịch sẽ mất khi sinh lại trang)');
  }
}
for (const p of pages.filter((x) => x.isDetail || SHELLS.includes(x.file))) {
  for (const src of PLACE_BUNDLE) {
    assert.ok(p.html.includes(src), p.file + ': thiếu ' + src);
  }
}
/* Thứ tự nạp: từ điển trước, bộ dịch sau — nếu đảo, trang sẽ không dịch. */
for (const p of pages) {
  const s = p.html.indexOf('data/i18n-strings.js');
  const t = p.html.indexOf('js/i18n.js');
  if (s < 0 || t < 0) continue;
  assert.ok(s < t, p.file + ': phải nạp data/i18n-strings.js trước js/i18n.js');
  const pc = p.html.indexOf('data/place-content.js');
  const pj = p.html.indexOf('js/place-content.js');
  if (pc >= 0 && pj >= 0) assert.ok(pc < pj, p.file + ': place-content data phải nạp trước js');
  const reg = p.html.indexOf('js/i18n-registry.js');
  if (reg >= 0 && pj >= 0) assert.ok(reg < pj, p.file + ': i18n-registry phải nạp trước js/place-content.js');
}

/* ---------- 5. sitemap khớp chính sách chỉ mục ---------- */
const sitemap = read('sitemap.xml');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const slug = (url) => url.replace(/^https:\/\/hoangminh206bh-lab\.github\.io\/DaoViet\//, '');
const listed = new Set(locs.map(slug));
assert.ok(locs.length === listed.size, 'sitemap có URL trùng');
for (const p of indexable) {
  const key = p.file === 'index.html' ? '' : p.file;
  assert.ok(listed.has(key), p.file + ': trang trong chỉ mục nhưng thiếu trong sitemap');
}
for (const file of ['hanh-trinh-ven-bien.html', 'vung-tau-3d.html', 'diadanh.html',
  'vung-tau-diem-den.html', 'lienhe-thanhcong.html', '404.html']) {
  assert.ok(!listed.has(file), file + ': trang noindex không được nằm trong sitemap');
}
assert.match(read('robots.txt'), /Sitemap: https:\/\/hoangminh206bh-lab\.github\.io\/DaoViet\/sitemap\.xml/,
  'robots.txt phải trỏ tới sitemap');

/* ---------- 6. manifest + biểu tượng ---------- */
const manifest = JSON.parse(read('site.webmanifest'));
assert.ok(manifest.name && manifest.short_name && manifest.start_url, 'manifest thiếu trường bắt buộc');
assert.ok(manifest.icons && manifest.icons.length >= 3, 'manifest cần ít nhất 3 biểu tượng');
for (const icon of manifest.icons) {
  assert.ok(exists(icon.src), 'manifest trỏ tới tệp không tồn tại: ' + icon.src);
}
for (const icon of ['images/brand/favicon.svg', 'images/brand/favicon-32.png',
  'images/brand/apple-touch-icon.png', 'images/brand/icon-512.png']) {
  assert.ok(exists(icon), 'thiếu biểu tượng ' + icon);
}

/* ---------- 7. trang 404 tự đứng được ---------- */
const notFound = read('404.html');
assert.match(notFound, /data-root="index\.html"/, '404.html phải có liên kết về trang chủ');
assert.match(notFound, /<html lang="vi">/, '404.html phải khai báo ngôn ngữ');

console.log('PASS: favicon/manifest trên ' + pages.length + ' trang; ' + indexable.length +
  ' trang trong chỉ mục có canonical + Open Graph + Twitter; ' + NOINDEX.length +
  ' trang ngoài chỉ mục có noindex; gói script dịch đủ và đúng thứ tự; sitemap khớp chính sách; manifest và 404 hợp lệ.');
