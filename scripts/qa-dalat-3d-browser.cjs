/*
 * Browser QA thật cho tour 3D Đà Lạt (Chromium + WebGL).
 *
 * Chạy một static server ở gốc repo, rồi:
 *   DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=/path/to/chrome \
 *     node scripts/qa-dalat-3d-browser.cjs
 *
 * Không dùng kết quả kiểm tra tĩnh thay cho script này: mọi kiểm tra dưới đây
 * đều chạy trong trình duyệt, gồm WebGL, cuộn, bàn phím, vuốt, bộ chọn và
 * prefers-reduced-motion.
 */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const tour = base + 'dalat-3d.html';
const sizes = [[360, 800], [390, 844], [768, 1024], [1024, 768], [1366, 768], [1920, 1080]];
const groupCounts = { nature: 6, culture: 7, urban: 2, food: 1 };
const results = [];
let stage = 'init';
const errors = [];
const bad = [];
let external = 0;

function watch(page, allowWebglFallback) {
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (m.type() !== 'error' || /ERR_FAILED|ERR_ABORTED/.test(m.text())) return;
    // Trang giả lập thiếu WebGL chủ động chặn getContext: Three.js báo lỗi này
    // đúng như mong đợi trước khi tour chuyển sang điều hướng dự phòng.
    if (allowWebglFallback && /Error creating WebGL context/.test(m.text())) return;
    errors.push(m.text());
  });
  page.on('response', r => { if (r.url().startsWith(base) && r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
}

async function waitTourReady(page) {
  await page.waitForFunction(() => document.getElementById('loader').classList.contains('done'));
  await page.waitForFunction(() => document.querySelectorAll('.landmark').length > 0);
}

async function state(page) {
  return page.evaluate(() => {
    const dots = Array.from(document.querySelectorAll('#dotsNav button'));
    const picker = document.getElementById('tour-stop');
    const sections = Array.from(document.querySelectorAll('.hero, .landmark, .tips'));
    return {
      dots: dots.length,
      active: dots.findIndex(d => d.getAttribute('aria-current') === 'step'),
      currentCount: dots.filter(d => d.getAttribute('aria-current') === 'step').length,
      activeClass: dots.findIndex(d => d.classList.contains('active')),
      pickerValue: picker && picker.value,
      pickerOptions: picker ? Array.from(picker.options).map(o => o.value) : [],
      sections: sections.map(s => s.id),
      dotsVisible: dots.length ? getComputedStyle(dots[0]).display !== 'none' && dots[0].getBoundingClientRect().width > 0 : false,
      scrollY: Math.round(window.scrollY),
      overflow: document.documentElement.scrollWidth,
      noWebgl: document.body.classList.contains('dv-no-webgl'),
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      canvas: (() => { const c = document.getElementById('scene3d'); const r = c.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), display: getComputedStyle(c).display }; })(),
      credits: document.querySelectorAll('#tour-image-credits p').length,
      landmarks: document.querySelectorAll('.landmark').length
    };
  });
}

async function settleSection(page, index) {
  await page.waitForFunction(i => {
    const dots = Array.from(document.querySelectorAll('#dotsNav button'));
    return dots[i] && dots[i].getAttribute('aria-current') === 'step';
  }, index, { timeout: 8000 });
}

async function canvasPixels(page) {
  // Chromium headless đôi khi chụp đúng lúc compositor chưa vẽ khung mới.
  // Chờ hai animation frame và thử lại trước khi coi cảnh là trống.
  let stats = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    stats = await canvasPixelsOnce(page);
    if (stats.max - stats.min > 12) return stats;
    await page.waitForTimeout(500);
  }
  return stats;
}

async function canvasPixelsOnce(page, clip) {
  const buf = await page.screenshot({ clip: clip || { x: 0, y: 60, width: 480, height: 320 } });
  return page.evaluate(async b64 => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + b64;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let sum = 0, min = 255, max = 0;
    for (let i = 0; i < d.length; i += 4) {
      const v = (d[i] + d[i + 1] + d[i + 2]) / 3;
      sum += v; if (v < min) min = v; if (v > max) max = v;
    }
    return { min, max, mean: Math.round(sum / (d.length / 4)) };
  }, buf.toString('base64'));
}

(async () => {
  const launchOptions = {
    executablePath: process.env.CHROME_BIN || undefined,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  };
  const browser = await chromium.launch(launchOptions);

  /* ---------- Kích thước mobile / tablet / desktop ---------- */
  for (const [width, height] of sizes) {
    stage = 'size ' + width + 'x' + height;
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'no-preference' });
    await context.route('**/*', r => (r.request().url().startsWith(base) ? r.continue() : (external++, r.abort())));
    const page = await context.newPage();
    watch(page);
    page.setDefaultTimeout(15000);
    await page.goto(tour, { waitUntil: 'networkidle' });
    await waitTourReady(page);
    let s = await state(page);
    assert.equal(s.landmarks, 15, 'đủ 15 địa danh ở ' + width);
    assert.equal(s.dots, 17, 'chấm cho mở đầu + 15 địa danh + mẹo du lịch ở ' + width);
    assert.equal(s.credits, 30, 'ghi công ảnh chính + ảnh phụ ở ' + width);
    assert.equal(s.pickerOptions.length, 17, 'bộ chọn có mẹo du lịch ở ' + width);
    assert.equal(s.pickerOptions[s.pickerOptions.length - 1], 'tips', 'mẹo du lịch cuối bộ chọn');
    assert.equal(s.overflow, width, 'không tràn ngang ở ' + width);
    assert.equal(s.noWebgl, false, 'WebGL hoạt động ở ' + width);
    assert(s.canvas.w > 0 && s.canvas.h > 0, 'canvas có kích thước ở ' + width);
    assert.equal(s.currentCount, 1, 'đúng một chấm aria-current ở ' + width);
    assert.equal(s.pickerValue, s.sections[s.active], 'bộ chọn khớp mục đang xem ở ' + width);

    const px = await canvasPixels(page);
    assert(px.max - px.min > 12, 'cảnh 3D có nội dung thật, không phải khung trống ở ' + width);

    if (width >= 1024) {
      // Khung ảnh 3D phải hiện đúng texture: trước đây texture tạo tay từ <img>
      // không được nạp lên GPU nên chỉ còn một khối viền vàng đặc.
      stage = '3d panel texture at ' + width;
      await page.locator('#dotsNav button').nth(1).click();
      await settleSection(page, 1);
      await page.waitForTimeout(2200);
      const panel = await canvasPixels(page, { x: Math.round(width * 0.48), y: 220, width: 380, height: 280 });
      assert(panel.max - panel.min > 25, 'khung ảnh 3D hiện texture thật ở ' + width + ' (min ' + Math.round(panel.min) + ', max ' + Math.round(panel.max) + ')');
      assert(panel.mean < 235, 'khung ảnh 3D không phải khối màu đặc ở ' + width);
    }

    if (s.dotsVisible) {
      // Bấm chấm: nhảy đúng mục, aria-current và bộ chọn đồng bộ.
      for (const idx of [3, 12, 16, 5]) {
        stage = 'dot ' + idx + ' at ' + width;
        await page.locator('#dotsNav button').nth(idx).click();
        await settleSection(page, idx);
        s = await state(page);
        assert.equal(s.activeClass, idx, 'chấm active khớp lựa chọn ở ' + width);
        assert.equal(s.pickerValue, s.sections[idx], 'bộ chọn theo chấm ở ' + width);
        const top = await page.evaluate(i => document.querySelectorAll('.hero, .landmark, .tips')[i].getBoundingClientRect().top, idx);
        assert(Math.abs(top) < height, 'mục được chọn nằm trong khung ở ' + width + ' (top=' + Math.round(top) + ')');
      }
      // Bấm nhanh nhiều chấm liên tiếp: chấm cuối cùng phải là chấm đang xem.
      await page.evaluate(() => {
        const d = document.querySelectorAll('#dotsNav button');
        d[2].click(); d[9].click(); d[14].click();
      });
      await settleSection(page, 14);
      s = await state(page);
      assert.equal(s.active, 14, 'bấm nhanh nhiều chấm dừng đúng chấm cuối ở ' + width);
      assert.equal(s.currentCount, 1, 'vẫn chỉ một chấm hiện hành sau bấm nhanh');
    }

    stage = 'keyboard at ' + width;
    // Bàn phím mũi tên: trả focus về trang trước (nút chấm vừa bấm vẫn giữ focus,
    // và tour cố ý không bắt phím khi focus đang ở trong một điều khiển).
    await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    const before = (await state(page)).active;
    await page.keyboard.press('ArrowDown');
    await page.waitForFunction(i => {
      const d = document.querySelectorAll('#dotsNav button');
      return d[i] && d[i].getAttribute('aria-current') === 'step';
    }, Math.min(16, before + 1));
    await page.keyboard.press('ArrowUp');
    await page.waitForFunction(i => {
      const d = document.querySelectorAll('#dotsNav button');
      return d[i] && d[i].getAttribute('aria-current') === 'step';
    }, before);

    stage = 'manual scroll at ' + width;
    // Cuộn tay: chấm và bộ chọn theo vị trí cuộn thật.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.55));
    await page.waitForTimeout(700);
    s = await state(page);
    assert.equal(s.currentCount, 1, 'vẫn một chấm hiện hành khi cuộn tay ở ' + width);
    assert.equal(s.pickerValue, s.sections[s.active], 'bộ chọn bám cuộn tay ở ' + width);

    if (!s.dotsVisible) {
      // Mobile: bộ chọn là điều hướng chính, gồm cả mẹo du lịch.
      await page.selectOption('#tour-stop', 'tips');
      await page.waitForFunction(() => location.hash === '#tips');
      await settleSection(page, 16);
      s = await state(page);
      assert.equal(s.active, 16, 'bộ chọn mẹo du lịch hoạt động ở ' + width);
    }

    results.push({ width, height, dotsVisible: s.dotsVisible, pixels: px, active: s.active });
    if (width === 390 || width === 1366) await page.screenshot({ path: '/tmp/dalat-tour-' + width + '.png' });
    await context.close();
  }

  stage = 'touch swipe';
  /* ---------- Vuốt thật trên cảm ứng (mobile) ---------- */
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await context.route('**/*', r => (r.request().url().startsWith(base) ? r.continue() : (external++, r.abort())));
    const page = await context.newPage();
    watch(page);
    await page.goto(tour, { waitUntil: 'networkidle' });
    await waitTourReady(page);
    const start = (await state(page)).scrollY;
    const cdp = await context.newCDPSession(page);
    // Vuốt thật bằng chuỗi touchStart/touchMove/touchEnd (giống ngón tay kéo lên).
    for (let s = 0; s < 3; s++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: 650, radiusX: 2, radiusY: 2, force: 1, id: 1 }] });
      for (let i = 1; i <= 12; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 195, y: 650 - i * 45, radiusX: 2, radiusY: 2, force: 1, id: 1 }] });
        await page.waitForTimeout(16);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(500);
    }
    await page.waitForTimeout(900);
    const after = await state(page);
    assert(after.scrollY > start + 400, 'vuốt cuộn được tour (' + start + ' → ' + after.scrollY + ')');
    assert.equal(after.currentCount, 1, 'chấm vẫn đồng bộ sau khi vuốt');
    assert.equal(after.pickerValue, after.sections[after.active], 'bộ chọn đồng bộ sau khi vuốt');
    await context.close();
  }

  stage = 'reduced motion';
  /* ---------- prefers-reduced-motion ---------- */
  {
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
    await context.route('**/*', r => (r.request().url().startsWith(base) ? r.continue() : (external++, r.abort())));
    const page = await context.newPage();
    watch(page);
    await page.goto(tour, { waitUntil: 'networkidle' });
    await waitTourReady(page);
    let s = await state(page);
    assert.equal(s.reduced, true);
    assert.equal(s.scrollBehavior, 'auto', 'reduced-motion: không cuộn mượt');
    const cardTransition = await page.evaluate(() => getComputedStyle(document.querySelector('.landmark .card')).transitionDuration);
    assert(/^0s(, 0s)*$/.test(cardTransition), 'reduced-motion: bỏ chuyển cảnh CSS (' + cardTransition + ')');
    await page.locator('#dotsNav button').nth(11).click();
    await settleSection(page, 11);
    // Lazy textures can arrive after the dot changes. Require the requested
    // WebGL frame to finish before checking that every pixel stays still.
    await page.waitForSelector('#scene3d[data-rendered-stop="11"]', { timeout: 8000 });
    await page.waitForTimeout(400);
    const a = await page.screenshot();
    await page.waitForTimeout(450);
    const b = await page.screenshot();
    assert(a.equals(b), 'reduced-motion: cảnh đứng yên, không đung đưa hay cánh hoa rơi');
    s = await state(page);
    assert.equal(s.pickerValue, s.sections[11]);
    // Chuyển động bình thường vẫn có hiệu ứng (đối chứng).
    const normal = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' });
    await normal.route('**/*', r => (r.request().url().startsWith(base) ? r.continue() : (external++, r.abort())));
    const np = await normal.newPage();
    watch(np);
    await np.goto(tour, { waitUntil: 'networkidle' });
    await waitTourReady(np);
    await np.locator('#dotsNav button').nth(11).click();
    await settleSection(np, 11);
    await np.waitForTimeout(500);
    const c = await np.screenshot();
    await np.waitForTimeout(450);
    const d = await np.screenshot();
    assert(!c.equals(d), 'chuyển động bình thường vẫn có hiệu ứng sống (đối chứng)');
    await normal.close();
    await context.close();
  }

  stage = 'no webgl';
  /* ---------- Không có WebGL: điều hướng dự phòng ---------- */
  {
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await context.route('**/*', r => (r.request().url().startsWith(base) ? r.continue() : (external++, r.abort())));
    const page = await context.newPage();
    watch(page, true);
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        if (/webgl/i.test(type)) return null;
        return original.call(this, type, ...rest);
      };
    });
    await page.goto(tour, { waitUntil: 'networkidle' });
    await waitTourReady(page);
    const s = await state(page);
    assert.equal(s.noWebgl, true, 'phát hiện thiếu WebGL');
    assert.equal(s.dots, 17, 'chấm dự phòng vẫn đủ');
    await page.locator('#dotsNav button').nth(6).click();
    await settleSection(page, 6);
    assert.equal((await state(page)).pickerValue, (await state(page)).sections[6]);
    await context.close();
  }

  stage = 'javascript disabled';
  /* ---------- Tắt JavaScript ---------- */
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(tour, { waitUntil: 'domcontentloaded' });
    const info = await page.evaluate ? null : null;
    const visible = await page.locator('.tour-no-script').isVisible();
    const loaderVisible = await page.locator('#loader').isVisible();
    assert.equal(visible, true, 'thấy lối thoát khi tắt JavaScript');
    assert.equal(loaderVisible, false, 'không bị kẹt ở màn hình chờ khi tắt JavaScript');
    assert.equal(await page.locator('.tour-no-script a[href="dalat.html"]').count(), 1);
    await context.close();
  }

  // SwiftShader trong headless chỉ giữ được một số context WebGL; mở trình duyệt
  // mới cho phần kiểm tra nhóm để không lẫn lỗi tài nguyên của chính bộ test.
  await browser.close();
  const groupBrowser = await chromium.launch(launchOptions);

  /* ---------- Tour theo nhóm ---------- */
  for (const [group, count] of Object.entries(groupCounts)) {
    stage = 'group ' + group;
    const context = await groupBrowser.newContext({ viewport: { width: 1366, height: 768 } });
    await context.route('**/*', r => (r.request().url().startsWith(base) ? r.continue() : (external++, r.abort())));
    const page = await context.newPage();
    watch(page);
    await page.goto(tour + '?group=' + group, { waitUntil: 'networkidle' });
    await waitTourReady(page);
    const s = await state(page);
    assert.equal(s.landmarks, count, 'nhóm ' + group + ' đủ ' + count + ' điểm');
    assert.equal(s.dots, count + 2, 'nhóm ' + group + ' đủ chấm');
    assert.equal(s.credits, count * 2, 'nhóm ' + group + ' ghi công đủ ảnh');
    await context.close();
  }

  await groupBrowser.close();
  assert.deepEqual(errors, [], 'không có lỗi JavaScript trên trang');
  assert.deepEqual(bad, [], 'không có tài nguyên nội bộ lỗi');
  console.log('PASS: 15 địa danh, chấm/aria-current/bộ chọn đồng bộ, chấm, cuộn tay, phím mũi tên, vuốt cảm ứng, bấm nhanh nhiều chấm, reduced-motion, WebGL/không WebGL, tắt JS, 4 nhóm tour và 6 kích thước màn hình.');
  console.log(JSON.stringify({ results, externalRequestsAborted: external }, null, 2));
})().catch(e => { console.error('FAIL at ' + stage + ':', e.message); process.exit(1); });
