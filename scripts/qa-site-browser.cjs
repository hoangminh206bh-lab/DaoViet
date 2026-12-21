/*
 * Browser QA toàn sitemap: mở mọi trang trong sitemap.xml trên Chromium thật,
 * ở desktop và mobile, rồi kiểm tra lỗi JavaScript, tài nguyên nội bộ lỗi,
 * tràn ngang, tiêu đề và các luồng chính (39 địa danh, handoff planner, tour 3D).
 *
 *   DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=/path/to/chrome \
 *     node scripts/qa-site-browser.cjs
 */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname.replace(/^\/DaoViet\//, ''));
const viewports = [[320, 700], [360, 800], [390, 844], [430, 932], [768, 1024], [1280, 800], [1366, 768], [1440, 900], [1920, 1080]];
const errors = [];
const bad = [];
const problems = [];

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || undefined,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  const context = await browser.newContext();
  await context.route('**/*', r => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const current = { path: '' };
  page.on('pageerror', e => errors.push(current.path + ': ' + e.message));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const t = m.text();
    if (/ERR_FAILED|ERR_ABORTED|Failed to load resource/.test(t)) return; // tài nguyên ngoài bị chặn trong sandbox
    errors.push(current.path + ': ' + t);
  });
  page.on('response', r => {
    if (r.url().startsWith(base) && r.status() >= 400) bad.push(current.path + ' → ' + r.status() + ' ' + r.url());
  });

  assert.equal(paths.length, 46, 'sitemap có 46 URL');
  assert(paths.includes('dalat-3d.html') && paths.includes('lap-ke-hoach.html'));

  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    for (const path of paths) {
      current.path = path + ' @' + width;
      await page.goto(base + path, { waitUntil: 'load' });
      await page.waitForTimeout(250);
      if (process.env.DV_SHOTS && [390, 1366].includes(width)) {
        fs.mkdirSync(process.env.DV_SHOTS, { recursive: true });
        const name = (path || 'index.html').replaceAll('/', '-').replace('.html', '');
        if (path === 'dalat-3d.html') {
          await page.waitForSelector('#loader.done', { state: 'attached' });
          await page.waitForSelector('#loader', { state: 'hidden' });
        }
        await page.screenshot({ path: process.env.DV_SHOTS + '/' + width + '-' + name + '.jpg', quality: 84 });
      }
      const info = await page.evaluate(() => ({
        missingAlt: [...document.images].filter(img => !img.hasAttribute('alt')).map(img => img.src),
        duplicateIds: [...document.querySelectorAll('[id]')].filter(el => document.getElementById(el.id) !== el).map(el => el.id),
        title: document.title.trim(),
        h1: (document.querySelector('h1') || {}).textContent?.trim() || '',
        overflow: document.documentElement.scrollWidth,
        width: window.innerWidth,
        bodyText: document.body.innerText.slice(0, 200),
        links: document.querySelectorAll('a[href]').length
      }));
      if (info.missingAlt.length) problems.push('missing alt ' + current.path + ': ' + info.missingAlt);
      if (info.duplicateIds.length) problems.push('duplicate IDs ' + current.path + ': ' + info.duplicateIds);
      assert(info.title.length > 0, 'thiếu title: ' + current.path);
      assert(info.h1.length > 0, 'thiếu h1: ' + current.path);
      assert(info.links > 0, 'không có liên kết: ' + current.path);
      if (info.overflow > info.width + 1) problems.push('tràn ngang ' + info.overflow + '>' + info.width + ' tại ' + current.path);
    }
  }

  /* ---------- Luồng chính: 39 địa danh, handoff, tour 3D ---------- */
  current.path = 'planner catalog';
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + 'lap-ke-hoach.html', { waitUntil: 'load' });
  await page.waitForSelector('#place-list .place-card[data-place-key]', { state: 'attached', timeout: 15000 });
  const planner = await page.evaluate(() => ({
    places: document.querySelectorAll('#place-list .place-card[data-place-key]').length,
    countLabel: (document.getElementById('place-count') || {}).textContent || '',
    regions: [...document.querySelectorAll('#place-list .place-region')].map(e => e.textContent.trim()),
    body: document.body.innerText.includes('Lên kế hoạch')
  }));
  assert(planner.body, 'trang kế hoạch hiển thị nội dung');
  assert.equal(planner.places, 39, 'planner liệt kê đủ 39 địa danh (có ' + planner.places + ')');
  assert(/39/.test(planner.countLabel), 'nhãn đếm địa danh đúng (có "' + planner.countLabel + '")');
  assert.equal(planner.regions.filter(r => r === 'Đà Lạt').length, 23, 'planner có 23 địa danh Đà Lạt');
  assert.equal(planner.regions.filter(r => r === 'Vũng Tàu').length, 16, 'planner có 16 địa danh Vũng Tàu');

  current.path = 'planner handoff';
  const handoff = base + 'lap-ke-hoach.html?add=dalat:xuanhuong';
  await page.goto(handoff, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const afterHandoff = await page.evaluate(() => ({
    url: location.search,
    text: document.body.innerText
  }));
  assert(!afterHandoff.url.includes('add='), 'handoff xoá query sau khi dùng');
  assert(/Hồ Xuân Hương|Xuân Hương/.test(afterHandoff.text), 'handoff thêm được Hồ Xuân Hương');

  /* ---------- luồng yêu thích trên trang chủ ---------- */
  current.path = 'favorites flow';
  await page.goto(base, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(400);
  // Trang chủ nạp dữ liệu địa danh khi khối nổi bật vào khung nhìn.
  await page.locator('#featured-grid').scrollIntoViewIfNeeded();
  await page.waitForSelector('#featured-grid button[data-dv-favorite]', { timeout: 10000 }).catch(() => {});
  const fav = await page.evaluate(() => ({ count: document.querySelectorAll('#featured-grid button[data-dv-favorite]').length }));
  assert(fav.count > 0, 'trang chủ có nút lưu địa danh');
  const saved = await page.evaluate(() => {
    const b = document.querySelector('#featured-grid button[data-dv-favorite]');
    const key = b.dataset.favoriteRegion + ':' + b.dataset.favoritePlaceId;
    b.click();
    return { key, pressed: b.getAttribute('aria-pressed'), stored: JSON.stringify(localStorage) };
  });
  assert.equal(saved.pressed, 'true', 'nút lưu chuyển sang trạng thái đã lưu');
  assert(saved.stored.includes(saved.key), 'lưu được ' + saved.key + ' vào localStorage');

  /* ---------- dynamic detail pages ---------- */
  for (const url of ['diadanh.html?id=xuanhuong&from=3d', 'vung-tau-diem-den.html?id=bai-sau', 'diadanh.html?id=bao-tang-lam-dong', 'diadanh.html?id=cap-treo-da-lat', 'vung-tau-diem-den.html?id=nha-lon-long-son', 'diadanh.html?id=thac-prenn', 'diadanh.html?id=thung-lung-vang', 'vung-tau-diem-den.html?id=ho-may-park', 'vung-tau-diem-den.html?id=thich-ca-phat-dai', 'diadanh.html?id=ho-than-tho', 'diadanh.html?id=chua-linh-son', 'vung-tau-diem-den.html?id=bao-tang-ba-ria-vung-tau', 'vung-tau-diem-den.html?id=xom-chai-long-son', 'vung-tau-diem-den.html?id=hon-ba', 'diadanh.html?id=khong-ton-tai']) {
    current.path = url;
    await page.goto(base + url, { waitUntil: 'load' });
    await page.waitForTimeout(500);
    const detail = await page.evaluate(() => ({
      h1: (document.querySelector('h1') || {}).textContent?.trim() || '',
      text: document.body.innerText,
      overflow: document.documentElement.scrollWidth <= window.innerWidth + 1
    }));
    assert(detail.overflow, 'không tràn ngang: ' + url);
    if (url.includes('khong-ton-tai')) assert(/chưa có|không hợp lệ|không tìm/i.test(detail.text), 'ID sai có thông báo');
    else assert(detail.h1.length > 0, 'trang chi tiết có h1: ' + url);
  }

  /* ---------- tour 3D vẫn đủ 15 điểm ---------- */
  current.path = 'dalat-3d stops';
  await page.goto(base + 'dalat-3d.html', { waitUntil: 'load' });
  await page.waitForFunction(() => document.getElementById('loader').classList.contains('done'), null, { timeout: 20000 });
  const stops = await page.evaluate(() => ({ landmarks: document.querySelectorAll('.landmark').length, dots: document.querySelectorAll('#dotsNav button').length }));
  assert.equal(stops.landmarks, 15, 'tour 3D đủ 15 địa danh');
  assert.equal(stops.dots, 17, 'tour 3D đủ 17 chấm');

  await browser.close();
  assert.deepEqual(errors, [], 'không có lỗi JavaScript');
  assert.deepEqual(bad, [], 'không có tài nguyên nội bộ lỗi');
  assert.deepEqual(problems, [], 'không có tràn ngang');
  console.log('PASS: 46 URL sitemap ở 320/360/390/430/768/1280/1366/1440/1920; 39 địa danh; handoff planner; lưu yêu thích; 15 trang chi tiết động (gồm 13 địa danh Gói 01–03 và đợt 12); tour 3D 15 địa danh; không lỗi JS, không 404 nội bộ, không tràn ngang.');
})().catch(e => { console.error('FAIL at ' + (e && e.message) + '\n' + JSON.stringify({ errors, bad, problems }, null, 2)); process.exit(1); });
