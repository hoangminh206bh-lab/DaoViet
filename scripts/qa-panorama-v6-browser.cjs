/*
 * QA trình duyệt cho bản thử Panorama V6 (một không gian thống nhất).
 *
 * Ảnh nguồn 4000×2000 CHƯA được phát hành vì giấy phép chưa rõ, nên script này
 * chèn một ảnh SVG 4000×2000 cùng khung qua route interception để kiểm tra pin,
 * camera, chuyển cảnh và bố cục. Không tệp ảnh nào được ghi vào repo.
 *
 *   DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=/path/to/chrome \
 *     node scripts/qa-panorama-v6-browser.cjs
 */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const pagePath = 'prototype-vung-tau-photo-map/index.html';
const proxyPanorama = `<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="2000" viewBox="0 0 4000 2000">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#0d3b34"/><stop offset=".5" stop-color="#1c6b5c"/><stop offset="1" stop-color="#0f2b28"/>
  </linearGradient></defs>
  <rect width="4000" height="2000" fill="url(#g)"/>
  <rect y="1180" width="4000" height="820" fill="#123f38"/>
</svg>`;
const viewports = [[320, 700], [360, 740], [390, 844], [430, 932], [768, 1024], [1366, 768]];
const errors = [];
const problems = [];
const bad = [];
let stage = 'boot';

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });

  const newContext = async (options = {}) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, ...options });
    await context.route('**/*', (route) => {
      const url = route.request().url();
      if (url.endsWith('/prototype-vung-tau-photo-map/assets/hai-bo-bien.webp')) {
        return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: proxyPanorama });
      }
      if (!url.startsWith(base)) return route.abort();
      return route.continue();
    });
    return context;
  };

  for (const [width, height] of viewports) {
    const context = await newContext({ viewport: { width, height }, isMobile: width < 700, hasTouch: width < 700 });
    const page = await context.newPage();
    await page.setDefaultTimeout(20000);
    const tag = `${width}×${height}`;
    page.on('pageerror', (error) => errors.push(`${tag} ${error.message}`));
    page.on('console', (message) => {
      if (message.type() !== 'error') return;
      if (/ERR_FAILED|ERR_ABORTED|Failed to load resource/.test(message.text())) return;
      errors.push(`${tag} ${message.text().slice(0, 120)}`);
    });
    page.on('response', (response) => {
      if (response.url().startsWith(base) && response.status() >= 400 && !response.url().includes('hai-bo-bien.webp')) {
        bad.push(`${tag} ${response.status()} ${response.url()}`);
      }
    });

    await page.goto(base + pagePath, { waitUntil: 'load' });
    await page.waitForSelector('.pin', { timeout: 20000 });
    await page.waitForFunction(() => document.getElementById('frame-status').textContent.includes('điểm định vị'));

    /* ---- bố cục: một không gian, không còn bộ chọn góc ---- */
    stage = 'bố cục: một không gian, không còn bộ chọ';
    const shell = await page.evaluate(() => ({
      angles: document.querySelectorAll('#angles, #angle-buttons, .map-angles').length,
      pins: document.querySelectorAll('.pin').length,
      pinnedSection: [...document.querySelectorAll('#stops .stop-group')].map((group) => ({
        label: group.querySelector('h3').textContent.trim(),
        rows: group.querySelectorAll('li').length
      })),
      status: document.getElementById('frame-status').textContent.trim(),
      controlsHidden: document.getElementById('view-controls').hidden,
      imageLoaded: (() => { const img = document.getElementById('panorama'); return Boolean(img.complete && img.naturalWidth); })(),
      overflow: document.documentElement.scrollWidth - window.innerWidth
    }));
    assert.equal(shell.angles, 0, `${tag}: không còn bộ chọn góc nhìn`);
    assert.equal(shell.pins, 4, `${tag}: bốn ghim`);
    assert.equal(shell.status, '4/14 điểm định vị trên ảnh', `${tag}: số ghim khớp danh mục 14 điểm`);
    assert.deepEqual(shell.pinnedSection.map((group) => group.rows), [4, 10], `${tag}: danh sách 4 ghim + 10 điểm mở trực tiếp`);
    assert.equal(shell.controlsHidden, false, `${tag}: có điều khiển góc nhìn`);
    assert.equal(shell.imageLoaded, true, `${tag}: ảnh toàn cảnh được nạp`);
    if (shell.overflow > 1) problems.push(`${tag}: tràn ngang ${shell.overflow}px`);

    /* ---- danh sách ↔ ghim ---- */
    stage = 'danh sách ↔ ghim';
    await page.evaluate(() => document.querySelector('#stops [data-place="hai-dang-vung-tau"]').click());
    await page.waitForFunction(() => !document.getElementById('selection').hidden &&
      document.getElementById('selected-title').textContent.trim() === 'Hải đăng Vũng Tàu');
    const fromList = await page.evaluate(() => ({
      pinPressed: document.querySelector('.pin[data-place="hai-dang-vung-tau"]').getAttribute('aria-pressed'),
      detail: document.getElementById('detail-link').getAttribute('href'),
      zoom: Number(getComputedStyle(document.getElementById('camera')).getPropertyValue('--zoom')),
      announcement: document.getElementById('map-announcement').textContent.trim(),
      group: document.getElementById('selected-group').textContent.trim()
    }));
    assert.equal(fromList.pinPressed, 'true', `${tag}: chọn từ danh sách sáng ghim tương ứng`);
    assert.match(fromList.detail, /dia-danh\/vung-tau\/hai-dang-vung-tau\.html\?from=photo-map/, `${tag}: liên kết chi tiết đúng`);
    assert.ok(fromList.zoom > 1.01, `${tag}: lấy nét trên ảnh (zoom ${fromList.zoom})`);
    assert.match(fromList.announcement, /Hải đăng Vũng Tàu/, `${tag}: có thông báo trạng thái`);

    /* ---- chạm ghim mở chuyển cảnh sang trang chi tiết ---- */
    stage = 'chạm ghim mở chuyển cảnh sang trang chi ';
    await page.evaluate(() => document.querySelector('.pin[data-place="bai-sau"]').click());
    await page.waitForFunction(() => Boolean(document.querySelector('.dv-spatial, .dv-detail-frame.is-visible')), null, { timeout: 15000 });
    const flight = await page.evaluate(() => ({
      overlay: Boolean(document.querySelector('.dv-spatial')),
      frame: Boolean(document.querySelector('.dv-detail-frame.is-visible'))
    }));
    assert.ok(flight.overlay || flight.frame, `${tag}: chạm ghim mở chuyển cảnh`);
    await page.waitForFunction(() => {
      const frame = document.querySelector('.dv-detail-frame');
      return Boolean(frame && frame.getAttribute('src')) || /dia-danh\/vung-tau\/bai-sau\.html/.test(location.href);
    }, null, { timeout: 15000 });
    const committed = await page.evaluate(() => {
      const frame = document.querySelector('.dv-detail-frame');
      return { url: location.href, frameSrc: frame ? frame.getAttribute('src') : null };
    });
    assert.match(committed.frameSrc || committed.url, /dia-danh\/vung-tau\/bai-sau\.html/,
      `${tag}: chuyển cảnh tới đúng trang chi tiết`);

    /* quay lại bản đồ để kiểm tra camera */
    await page.goto(base + pagePath, { waitUntil: 'load' });
    await page.waitForSelector('.pin', { timeout: 20000 });
    await page.waitForFunction(() => document.getElementById('frame-status').textContent.includes('điểm định vị'));

    /* ---- điều khiển góc nhìn ---- */
    stage = 'điều khiển góc nhìn';
    const zoomBefore = await page.evaluate(() => Number(getComputedStyle(document.getElementById('camera')).getPropertyValue('--zoom')));
    await page.evaluate(() => document.getElementById('zoom-in').click());
    await page.waitForTimeout(120);
    const zoomAfter = await page.evaluate(() => Number(getComputedStyle(document.getElementById('camera')).getPropertyValue('--zoom')));
    assert.ok(zoomAfter > zoomBefore, `${tag}: nút phóng to tăng zoom`);
    for (let i = 0; i < 8; i += 1) await page.evaluate(() => document.getElementById('zoom-in').click());
    const clampState = await page.evaluate(() => ({
      zoom: Number(getComputedStyle(document.getElementById('camera')).getPropertyValue('--zoom')),
      disabled: document.getElementById('zoom-in').disabled,
      shiftX: Number(parseFloat(getComputedStyle(document.getElementById('camera')).getPropertyValue('--shift-x'))),
      sceneW: Number(parseFloat(getComputedStyle(document.getElementById('camera')).getPropertyValue('--scene-w'))),
      viewportW: document.getElementById('viewport').clientWidth
    }));
    assert.equal(clampState.disabled, true, `${tag}: zoom dừng ở mức tối đa`);
    assert.ok(clampState.sceneW * clampState.zoom >= clampState.viewportW - 1, `${tag}: ảnh luôn phủ kín khung`);
    if (clampState.shiftX > 0.5) problems.push(`${tag}: lộ mép trái khi zoom tối đa (${clampState.shiftX})`);

    await page.evaluate(() => document.getElementById('reset-view').click());
    await page.waitForTimeout(200);
    const afterReset = await page.evaluate(() => ({
      zoom: Number(getComputedStyle(document.getElementById('camera')).getPropertyValue('--zoom')),
      selectionHidden: document.getElementById('selection').hidden
    }));
    assert.ok(Math.abs(afterReset.zoom - 1) < 0.02, `${tag}: "Về toàn cảnh" đưa zoom về 1`);
    assert.equal(afterReset.selectionHidden, true, `${tag}: "Về toàn cảnh" bỏ lựa chọn`);

    /* ---- bàn phím trên khung ảnh ---- */
    stage = 'bàn phím trên khung ảnh';
    await page.evaluate(() => document.getElementById('viewport').focus());
    await page.keyboard.press('+');
    await page.waitForTimeout(150);
    const keyboardZoom = await page.evaluate(() => Number(getComputedStyle(document.getElementById('camera')).getPropertyValue('--zoom')));
    assert.ok(keyboardZoom > 1.01, `${tag}: phím + phóng to`);
    await page.keyboard.press('Home');
    await page.waitForTimeout(150);
    const afterHome = await page.evaluate(() => Number(getComputedStyle(document.getElementById('camera')).getPropertyValue('--zoom')));
    assert.ok(Math.abs(afterHome - 1) < 0.02, `${tag}: phím Home về toàn cảnh`);

    /* ---- khôi phục góc nhìn sau khi quay lại (Back) ---- */
    stage = 'khôi phục góc nhìn sau khi quay lại (Bac';
    await page.goto(`${base}${pagePath}?place=bai-sau&view=1.5,0.6,0.5&y=0`, { waitUntil: 'load' });
    await page.waitForSelector('.pin');
    await page.waitForFunction(() => !document.getElementById('selection').hidden &&
      document.getElementById('selected-title').textContent.trim() === 'Bãi Sau');
    const restored = await page.evaluate(() => ({
      zoom: Number(getComputedStyle(document.getElementById('camera')).getPropertyValue('--zoom')),
      shiftX: Number(parseFloat(getComputedStyle(document.getElementById('camera')).getPropertyValue('--shift-x')))
    }));
    assert.ok(Math.abs(restored.zoom - 1.5) < 0.06, `${tag}: khôi phục đúng mức zoom (${restored.zoom})`);
    assert.ok(restored.shiftX <= 0.5, `${tag}: khôi phục đúng vị trí ngang`);

    await context.close();
  }

  /* ---- reduced motion: vẫn đủ ghim, không phụ thuộc animation ---- */
  {
    const context = await newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(base + pagePath, { waitUntil: 'load' });
    await page.waitForSelector('.pin');
    await page.evaluate(() => document.querySelector('#stops [data-place="mui-nghinh-phong"]').click());
    await page.waitForFunction(() => !document.getElementById('selection').hidden &&
      document.getElementById('selected-title').textContent.trim() === 'Mũi Nghinh Phong');
    const reduced = await page.evaluate(() => ({
      duration: getComputedStyle(document.getElementById('camera')).transitionDuration,
      title: document.getElementById('selected-title').textContent.trim()
    }));
    assert.equal(reduced.title, 'Mũi Nghinh Phong', 'reduced-motion: chọn ghim vẫn đúng');
    assert.ok(/^0s|^0\.0*s/.test(reduced.duration), 'reduced-motion: không chạy chuyển cảnh camera');
    await context.close();
  }

  /* ---- tắt JavaScript: vẫn còn liên kết tĩnh ---- */
  {
    const context = await newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(base + pagePath, { waitUntil: 'load' });
    const staticLinks = await page.$$eval('noscript a', (links) => links.map((link) => link.getAttribute('href')));
    assert.ok(staticLinks.length >= 3, 'tắt JS: có liên kết tĩnh');
    assert.ok(staticLinks.some((href) => /bai-sau\.html/.test(href)), 'tắt JS: liên kết tới Bãi Sau');
    await context.close();
  }

  await browser.close();
  assert.deepEqual(errors, [], 'không có lỗi JavaScript');
  assert.deepEqual(bad, [], 'không có tài nguyên nội bộ lỗi');
  assert.deepEqual(problems, [], 'không có lỗi bố cục');
  console.log('PASS: Panorama V6 một không gian ở 6 kích thước (320/360/390/430/768/1366): 4 ghim/14 điểm, ghim ↔ danh sách đồng bộ, zoom kẹp đúng và ảnh phủ kín khung, khôi phục góc nhìn khi quay lại, reduced-motion, tắt JS vẫn có liên kết, không lỗi JS/404/tràn ngang. Ảnh được chèn qua route interception vì giấy phép chưa rõ.');
})().catch((error) => {
  console.error('FAIL [' + stage + '] ' + (error && error.message));
  console.log(JSON.stringify({ errors, bad, problems }, null, 2));
  process.exit(1);
});
