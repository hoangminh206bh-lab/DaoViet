/*
 * QA trình duyệt cho bản thử Panorama V6 (UX 21/12: vuốt đổi điểm, mũi tên,
 * pinch, hover, 5 ngôn ngữ).
 *
 * Ảnh V6 4000×2000 chưa có quyền phát hành nên khi kiểm `?space=v6` script chèn
 * một ảnh SVG cùng khung qua route interception; không ghi tệp ảnh vào repo.
 * Mặc định trang tự lùi về ảnh Bãi Sau đã có giấy phép Pexels.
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
  </linearGradient></defs><rect width="4000" height="2000" fill="url(#g)"/>
  <rect y="1180" width="4000" height="820" fill="#123f38"/></svg>`;
const proxyLaodong = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
  <rect width="1200" height="675" fill="#173d36"/><rect y="400" width="1200" height="275" fill="#0f2a25"/></svg>`;
const viewports = [[320, 700], [390, 844], [430, 932], [1366, 768]];
const errors = [];
const problems = [];
const bad = [];
let stage = 'boot';

const swipe = (page, direction) => page.evaluate((dir) => {
  const viewport = document.getElementById('viewport');
  const rect = viewport.getBoundingClientRect();
  const y = rect.top + rect.height / 2;
  const startX = rect.left + rect.width / 2;
  const endX = startX + dir * 130;
  const event = (type, x) => new PointerEvent(type, {
    bubbles: true, pointerId: 1, pointerType: 'touch', isPrimary: true,
    clientX: x, clientY: y, button: 0, buttons: type === 'pointerup' ? 0 : 1
  });
  viewport.dispatchEvent(event('pointerdown', startX));
  for (let step = 1; step <= 6; step += 1) {
    viewport.dispatchEvent(event('pointermove', startX + (endX - startX) * step / 6));
  }
  window.dispatchEvent(event('pointerup', endX));
}, direction);

const pinch = (page, spread = 90) => page.evaluate((gap) => {
  const viewport = document.getElementById('viewport');
  const rect = viewport.getBoundingClientRect();
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
  const event = (type, id, x) => new PointerEvent(type, {
    bubbles: true, pointerId: id, pointerType: 'touch', isPrimary: id === 1,
    clientX: x, clientY: cy, button: 0, buttons: type === 'pointerup' ? 0 : 1
  });
  viewport.dispatchEvent(event('pointerdown', 1, cx - 20));
  viewport.dispatchEvent(event('pointerdown', 2, cx + 20));
  for (let step = 1; step <= 5; step += 1) {
    const offset = 20 + (gap - 20) * step / 5;
    viewport.dispatchEvent(event('pointermove', 1, cx - offset));
    viewport.dispatchEvent(event('pointermove', 2, cx + offset));
  }
  window.dispatchEvent(event('pointerup', 1, cx - gap));
  window.dispatchEvent(event('pointerup', 2, cx + gap));
}, spread);

const drag = (page, dx) => page.evaluate((shift) => {
  const viewport = document.getElementById('viewport');
  const rect = viewport.getBoundingClientRect();
  const y = rect.top + rect.height / 2, x = rect.left + rect.width / 2;
  const event = (type, px) => new PointerEvent(type, {
    bubbles: true, pointerId: 9, pointerType: 'touch', isPrimary: true,
    clientX: px, clientY: y, button: 0, buttons: type === 'pointerup' ? 0 : 1
  });
  viewport.dispatchEvent(event('pointerdown', x));
  viewport.dispatchEvent(event('pointermove', x + shift));
  window.dispatchEvent(event('pointerup', x + shift));
}, dx);


const ANCHOR_HELPER = `(pin) => {
  const cam = document.getElementById('camera');
  const cr = cam.getBoundingClientRect();
  const scale = cr.width / (cam.offsetWidth || 1);
  return { x: cr.left + pin.offsetLeft * scale, y: cr.top + pin.offsetTop * scale };
}`;
const geometry = (page) => page.evaluate((helper) => {
  const anchorOf = eval(helper);
  const img = document.getElementById('panorama').getBoundingClientRect();
  const viewport = document.getElementById('viewport').getBoundingClientRect();
  const pinEl = document.querySelector('.pin[data-place="bai-sau"]');
  const pin = anchorOf(pinEl);
  return {
    image: { left: img.left, top: img.top, right: img.right, bottom: img.bottom, width: img.width, height: img.height },
    viewport: { left: viewport.left, top: viewport.top, right: viewport.right, bottom: viewport.bottom },
    pin,
    expected: { x: img.left + 0.335 * img.width, y: img.top + 0.64 * img.height },
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    zoom: Number(getComputedStyle(document.getElementById('camera')).getPropertyValue('--zoom'))
  };
}, ANCHOR_HELPER);
const assertCovered = (geo, tag, when) => {
  assert.ok(geo.image.left <= geo.viewport.left + 0.6, `${tag}: ${when} không lộ mép trái`);
  assert.ok(geo.image.right >= geo.viewport.right - 0.6, `${tag}: ${when} không lộ mép phải`);
  assert.ok(geo.image.top <= geo.viewport.top + 0.6, `${tag}: ${when} không lộ mép trên`);
  assert.ok(geo.image.bottom >= geo.viewport.bottom - 0.6, `${tag}: ${when} không lộ mép dưới`);
  assert.ok(Math.abs(geo.pin.x - geo.expected.x) < 1.2 && Math.abs(geo.pin.y - geo.expected.y) < 1.2,
    `${tag}: ${when} ghim không lệch khỏi neo (${geo.pin.x.toFixed(1)} vs ${geo.expected.x.toFixed(1)})`);
};

const read = (page) => page.evaluate(() => ({
  pins: document.querySelectorAll('.pin').length,
  list: document.querySelectorAll('#stops, .stops, .stop-group').length,
  status: document.getElementById('frame-status').textContent.trim(),
  note: document.getElementById('asset-note').textContent.trim(),
  title: document.getElementById('place-title').textContent.trim(),
  counter: document.getElementById('place-counter').textContent.trim(),
  pressedPin: document.querySelector('.pin[aria-pressed="true"]')?.dataset.place || null,
  currentPin: document.querySelector('.pin[aria-current="true"]')?.dataset.place || null,
  detail: document.getElementById('detail-link').getAttribute('href'),
  overflow: document.documentElement.scrollWidth - window.innerWidth,
  zoom: Number(getComputedStyle(document.getElementById('camera')).getPropertyValue('--zoom')),
  homeZoom: (() => {
    const viewport = document.getElementById('viewport');
    const photo = document.getElementById('panorama');
    const w = viewport.clientWidth, h = viewport.clientHeight;
    const fit = Math.min(w / photo.naturalWidth, h / photo.naturalHeight);
    return Math.max(w / photo.naturalWidth, h / photo.naturalHeight) / fit;
  })(),
  arrowVisible: !document.getElementById('next-place').hidden
}));

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const newContext = async (options = {}, settings = {}) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, ...options });
    await context.route('**/*', (route) => {
      const url = route.request().url();
      if (settings.interceptV6 !== false && url.endsWith('/prototype-vung-tau-photo-map/assets/hai-bo-bien.webp')) {
        return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: proxyPanorama });
      }
      if (url.endsWith('/prototype-vung-tau-photo-map/assets/toan-canh-vt-so-dl.jpg')) {
        if (settings.interceptLaodong) return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: proxyLaodong });
        // Tệp ảnh thật nằm ngoài git: chặn để kết quả QA không phụ thuộc máy đang chạy.
        return route.fulfill({ status: 404, contentType: 'text/plain', body: 'blocked in qa' });
      }
      if (!url.startsWith(base)) return route.abort();
      return route.continue();
    });
    return context;
  };
  const watch = (page, tag) => {
    page.setDefaultTimeout(20000);
    page.on('pageerror', (error) => errors.push(`${tag} ${error.message}`));
    page.on('console', (message) => {
      if (message.type() !== 'error') return;
      if (/ERR_FAILED|ERR_ABORTED|Failed to load resource/.test(message.text())) return;
      errors.push(`${tag} ${message.text().slice(0, 120)}`);
    });
    page.on('response', (response) => {
      const optionalAsset = /hai-bo-bien\.webp|toan-canh-vt-so-dl\.jpg/.test(response.url());
      if (response.url().startsWith(base) && response.status() >= 400 && !optionalAsset) {
        bad.push(`${tag} ${response.status()} ${response.url()}`);
      }
    });
  };

  for (const [width, height] of viewports) {
    const tag = `${width}×${height}`;
    const context = await newContext({ viewport: { width, height }, isMobile: width < 700, hasTouch: width < 700 }, { interceptV6: false });
    const page = await context.newPage();
    watch(page, tag);

    /* ---------- mặc định: ảnh V6 thiếu quyền nên lùi về ảnh có giấy phép ---------- */
    stage = `${tag} default`;
    await page.goto(base + pagePath, { waitUntil: 'load' });
    await page.waitForSelector('.pin');
    let state = await read(page);
    assert.equal(state.list, 0, `${tag}: không còn danh sách địa danh trong khung`);
    assert.equal(state.pins, 2, `${tag}: ảnh tạm có 2 neo đã đối chiếu`);
    assert.match(state.note, /quyền/i, `${tag}: banner nêu lý do dùng ảnh tạm`);
    assert.equal(state.status, '2/16 điểm có neo trên ảnh', `${tag}: trạng thái đếm theo danh mục 16 điểm`);
    assert.equal(state.counter, '1/2', `${tag}: bộ đếm bắt đầu ở điểm 1`);
    assert.equal(state.currentPin, 'bai-sau', `${tag}: ghim đang chọn là Bãi Sau`);
    assert.match(state.detail, /dia-danh\/vung-tau\/bai-sau\.html\?from=photo-map/, `${tag}: CTA trỏ đúng chi tiết`);
    if (state.overflow > 1) problems.push(`${tag}: tràn ngang ${state.overflow}px`);

    /* ---------- vuốt đổi điểm ---------- */
    stage = `${tag} swipe`;
    await swipe(page, -1);
    await page.waitForTimeout(250);
    let after = await read(page);
    assert.equal(after.counter, '2/2', `${tag}: vuốt sang trái chuyển điểm kế`);
    assert.equal(after.currentPin, 'hon-ba', `${tag}: ghim Hòn Bà được chọn`);
    assert.equal(after.title, 'Hòn Bà', `${tag}: thẻ đổi đúng tên`);
    await swipe(page, 1);
    await page.waitForTimeout(250);
    after = await read(page);
    assert.equal(after.counter, '1/2', `${tag}: vuốt sang phải quay lại điểm trước`);
    assert.equal(after.title, 'Bãi Sau', `${tag}: thẻ quay lại Bãi Sau`);

    /* ---------- mũi tên + bàn phím ---------- */
    stage = `${tag} arrows`;
    if (width >= 821) assert.equal(after.arrowVisible, true, `${tag}: desktop có mũi tên trên khung`);
    await page.evaluate(() => document.getElementById('card-next').click());
    await page.waitForTimeout(200);
    assert.equal((await read(page)).counter, '2/2', `${tag}: nút "điểm sau" hoạt động`);
    await page.evaluate(() => document.getElementById('card-prev').click());
    await page.waitForTimeout(200);
    assert.equal((await read(page)).counter, '1/2', `${tag}: nút "điểm trước" hoạt động`);
    await page.evaluate(() => document.getElementById('viewport').focus());
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(200);
    assert.equal((await read(page)).counter, '2/2', `${tag}: phím phải chuyển điểm`);
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(200);
    assert.equal((await read(page)).counter, '1/2', `${tag}: phím trái quay lại`);

    /* ---------- pinch và kéo ảnh không đổi điểm ---------- */
    stage = `${tag} pinch`;
    const counterBeforeGesture = (await read(page)).counter;
    assertCovered(await geometry(page), tag, 'trước khi zoom');
    await pinch(page, 120);
    await page.waitForTimeout(250);
    let gestureState = await read(page);
    assert.equal(gestureState.counter, counterBeforeGesture, `${tag}: pinch không đổi điểm`);
    assert.ok(gestureState.zoom > 1.01, `${tag}: pinch phóng to (${gestureState.zoom})`);
    assertCovered(await geometry(page), tag, 'sau pinch');
    stage = `${tag} pan`;
    await drag(page, -70);
    await page.waitForTimeout(250);
    gestureState = await read(page);
    assert.equal(gestureState.counter, counterBeforeGesture, `${tag}: kéo ảnh đang zoom không đổi điểm`);
    assertCovered(await geometry(page), tag, 'sau khi kéo ảnh');
    await page.evaluate(() => document.getElementById('reset-view').click());
    await page.waitForTimeout(300);
    const resetState = await read(page);
    assert.ok(Math.abs(resetState.zoom - resetState.homeZoom) < 0.02,
      `${tag}: "Về toàn cảnh" trả về mức vừa đủ phủ kín (${resetState.zoom.toFixed(2)} vs ${resetState.homeZoom.toFixed(2)})`);
    assertCovered(await geometry(page), tag, 'sau khi về toàn cảnh');

    /* ---------- thao tác nhanh ---------- */
    stage = `${tag} rapid`;
    for (let i = 0; i < 5; i += 1) await page.evaluate(() => document.getElementById('card-next').click());
    await page.waitForTimeout(400);
    const rapid = await read(page);
    assert.ok(['1/2', '2/2'].includes(rapid.counter), `${tag}: thao tác nhanh vẫn ở trạng thái hợp lệ`);
    assert.equal(rapid.title === 'Bãi Sau' ? 'bai-sau' : 'hon-ba', rapid.currentPin, `${tag}: thẻ và ghim luôn đồng bộ`);

    await context.close();

    /* ---------- không gian V6 đầy đủ 9 neo ---------- */
    const v6Context = await newContext({ viewport: { width, height }, isMobile: width < 700, hasTouch: width < 700 });
    const v6 = await v6Context.newPage();
    watch(v6, `${tag} v6`);
    stage = `${tag} v6`;
    await v6.goto(`${base}${pagePath}?space=v6`, { waitUntil: 'load' });
    await v6.waitForSelector('.pin');
    const v6State = await read(v6);
    assert.equal(v6State.pins, 9, `${tag}: V6 có 9 neo`);
    assert.equal(v6State.status, '9/16 điểm có neo trên ảnh', `${tag}: V6 báo 9/16`);
    assert.equal(v6State.counter, '1/9', `${tag}: V6 bắt đầu 1/9`);
    assert.match(v6State.note, /quyền tái sử dụng/i, `${tag}: V6 nêu rõ chưa xác minh quyền`);
    assert.equal(v6State.list, 0, `${tag}: V6 không có danh sách trong khung`);
    for (let i = 0; i < 8; i += 1) await v6.evaluate(() => document.getElementById('card-next').click());
    await v6.waitForTimeout(400);
    assert.equal((await read(v6)).counter, '9/9', `${tag}: đi hết 9 neo`);
    await v6.evaluate(() => document.getElementById('card-next').click());
    await v6.waitForTimeout(250);
    assert.equal((await read(v6)).counter, '1/9', `${tag}: quay vòng về neo đầu`);
    await swipe(v6, -1);
    await v6.waitForTimeout(300);
    assert.equal((await read(v6)).counter, '2/9', `${tag}: V6 vuốt đổi điểm`);

    /* vị trí ghim đúng toạ độ chuẩn hoá của ảnh 4000×2000 */
    const pinBox = await v6.evaluate((helper) => {
      const anchorOf = eval(helper);
      const pin = document.querySelector('.pin[data-place="bai-sau"]');
      const a = anchorOf(pin);
      const img = document.getElementById('panorama').getBoundingClientRect();
      return { x: (a.x - img.left) / img.width, y: (a.y - img.top) / img.height };
    }, ANCHOR_HELPER);
    assert.ok(Math.abs(pinBox.x - 0.65) < 0.006 && Math.abs(pinBox.y - 0.541) < 0.006,
      `${tag}: ghim Bãi Sau nằm đúng toạ độ V6 (${pinBox.x.toFixed(3)},${pinBox.y.toFixed(3)})`);

    /* ---------- chuyển cảnh sang chi tiết + khôi phục góc nhìn ---------- */
    stage = `${tag} detail`;
    await v6.evaluate(() => document.getElementById('detail-link').click());
    await v6.waitForFunction(() => {
      const frame = document.querySelector('.dv-detail-frame');
      return Boolean(frame && frame.getAttribute('src'));
    }, null, { timeout: 15000 });
    const frameSrc = await v6.evaluate(() => document.querySelector('.dv-detail-frame').getAttribute('src'));
    assert.match(frameSrc, /dia-danh\/vung-tau\/[a-z-]+\.html\?from=photo-map/, `${tag}: mở chi tiết trong khung chuyển cảnh`);

    stage = `${tag} restore`;
    // Trạng thái mà nút Back / liên kết quay về tạo ra: ?place=&view=&y=
    await v6.goto(`${base}${pagePath}?space=v6&place=hon-ba&view=1.6,0.6,0.5&y=0`, { waitUntil: 'load' });
    await v6.waitForSelector('.pin');
    await v6.waitForFunction(() => document.getElementById('place-title').textContent.trim() === 'Hòn Bà');
    await v6.waitForTimeout(400);
    const restored = await read(v6);
    assert.equal(restored.title, 'Hòn Bà', `${tag}: khôi phục đúng điểm đang xem`);
    assert.match(restored.counter, /\/9$/, `${tag}: bộ đếm vẫn trên 9 neo`);
    assert.ok(Math.abs(restored.zoom - 1.6) < 0.08, `${tag}: khôi phục đúng mức zoom (${restored.zoom})`);
    assert.equal(restored.currentPin, 'hon-ba', `${tag}: khôi phục đúng ghim`);
    await v6Context.close();
  }

  /* ---------- ảnh 16:9 của chủ dự án: 2 neo đã đối chiếu trên chính ảnh ---------- */
  stage = 'laodong';
  for (const [width, height] of [[320, 700], [1366, 768]]) {
    const context = await newContext({ viewport: { width, height }, isMobile: width < 500, hasTouch: width < 500 },
      { interceptV6: false, interceptLaodong: true });
    const page = await context.newPage();
    watch(page, `laodong-${width}`);
    await page.goto(`${base}${pagePath}?space=laodong`, { waitUntil: 'load' });
    await page.waitForFunction(() => document.getElementById('frame-status').textContent.includes('/16'));
    const state = await page.evaluate(() => {
      const img = document.getElementById('panorama').getBoundingClientRect();
      const box = document.getElementById('viewport').getBoundingClientRect();
      const cam = document.getElementById('camera');
      const cr = cam.getBoundingClientRect();
      const scale = cr.width / (cam.offsetWidth || 1);
      const pins = {};
      for (const pin of document.querySelectorAll('.pin')) {
        pins[pin.dataset.place] = { cx: cr.left + pin.offsetLeft * scale, cy: cr.top + pin.offsetTop * scale, hidden: pin.classList.contains('pin-outside') };
      }
      return {
        n: document.querySelectorAll('.pin').length,
        status: document.getElementById('frame-status').textContent.trim(),
        noteHidden: document.getElementById('no-anchors').hidden,
        cardHidden: document.getElementById('place-card').hidden,
        counter: document.getElementById('place-counter').textContent.trim(),
        credit: document.getElementById('scene-credit').textContent,
        creditLinks: [...document.getElementById('scene-credit').querySelectorAll('a')].map((a) => a.href),
        banner: document.getElementById('asset-note').textContent.trim(),
        naturalWidth: document.getElementById('panorama').naturalWidth,
        naturalHeight: document.getElementById('panorama').naturalHeight,
        img: { left: img.left, top: img.top, w: img.width, h: img.height },
        box: { w: box.width, h: box.height },
        pins
      };
    });
    assert.equal(state.n, 2, `laodong@${width}: đúng 2 ghim (Bãi Sau, Bãi Trước)`);
    assert.equal(state.status, '2/16 điểm có neo trên ảnh', `laodong@${width}: đếm đúng 2/16`);
    assert.equal(state.noteHidden, true, `laodong@${width}: không hiện ghi chú thiếu neo`);
    assert.equal(state.cardHidden, false, `laodong@${width}: mở thẻ địa danh đầu tiên`);
    assert.equal(state.counter, '1/2', `laodong@${width}: bộ đếm 1/2`);
    assert.match(state.credit, /Sở Du lịch/, `laodong@${width}: ghi công "Sở Du lịch"`);
    assert.ok(state.creditLinks.some((href) => href.includes('laodong.vn/photo/')), `laodong@${width}: dẫn trang nguồn báo Lao Động`);
    assert.match(state.banner, /16:9/, `laodong@${width}: banner nói rõ ảnh thử 16:9`);
    assert.match(state.banner, /chưa có giấy phép/i, `laodong@${width}: banner nêu chưa có giấy phép`);
    assert.equal(state.naturalWidth, 1200, `laodong@${width}: đúng tỉ lệ ảnh 1200`);
    assert.equal(state.naturalHeight, 675, `laodong@${width}: đúng tỉ lệ ảnh 675`);
    const expected = { 'bai-sau': [0.7875, 0.437037], 'bai-truoc': [0.124167, 0.388148] };
    for (const [id, [x, y]] of Object.entries(expected)) {
      const pin = state.pins[id];
      assert.ok(pin, `laodong@${width}: có ghim ${id}`);
      assert.ok(Math.abs(pin.cx - (state.img.left + x * state.img.w)) <= 1.2, `laodong@${width}: ${id} đúng trục x của neo`);
      assert.ok(Math.abs(pin.cy - (state.img.top + y * state.img.h)) <= 1.2, `laodong@${width}: ${id} đúng trục y của neo`);
      assert.equal(pin.hidden, false, `laodong@${width}: ${id} nằm trong khung khi mở trang`);
    }
    if (state.img.width + 1 < state.box.w || state.img.height + 1 < state.box.h) {
      problems.push(`laodong@${width}: ảnh không phủ kín khung`);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) problems.push(`laodong@${width}: tràn ngang ${overflow}px`);
    await context.close();
  }

  /* ---------- 5 ngôn ngữ ---------- */
  stage = 'i18n';
  const langContext = await newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, { interceptV6: false });
  const langPage = await langContext.newPage();
  watch(langPage, 'i18n');
  const vietnamese = ['Vuốt ngang để đổi điểm', 'Điểm trước', 'Xem chi tiết', 'Bản thử · chưa phát hành'];
  for (const lang of ['en', 'ja', 'ko', 'zh-Hans']) {
    await langPage.goto(`${base}${pagePath}?lang=${lang}`, { waitUntil: 'load' });
    await langPage.waitForSelector('.pin');
    const labels = await langPage.evaluate(() => ({
      gesture: document.getElementById('map-gesture').textContent.trim(),
      prev: document.getElementById('card-prev').getAttribute('aria-label'),
      next: document.getElementById('next-place').getAttribute('aria-label'),
      detail: document.getElementById('detail-link').textContent.trim(),
      badge: document.querySelector('.preview-badge').textContent.trim(),
      title: document.getElementById('place-title').textContent.trim(),
      counter: document.getElementById('place-counter').textContent.trim()
    }));
    for (const value of [labels.gesture, labels.prev, labels.next, labels.detail, labels.badge]) {
      assert.ok(value && !vietnamese.some((phrase) => value.includes(phrase)), `${lang}: nhãn đã dịch (${value})`);
    }
    assert.equal(labels.title, 'Bãi Sau', `${lang}: tên địa danh giữ nguyên tiếng Việt`);
    assert.equal(labels.counter, '1/2', `${lang}: bộ đếm không phụ thuộc ngôn ngữ`);
  }
  await langContext.close();

  /* ---------- hover trên thiết bị chuột ---------- */
  stage = 'hover';
  {
    const context = await newContext({ viewport: { width: 1366, height: 768 } }, { interceptV6: false });
    const page = await context.newPage();
    watch(page, 'hover');
    await page.goto(base + pagePath, { waitUntil: 'load' });
    await page.waitForSelector('.pin');
    const before = await page.evaluate(() => {
      const figure = document.getElementById('place-image').getBoundingClientRect();
      const card = document.getElementById('place-card').getBoundingClientRect();
      return {
        figure: { width: figure.width, height: figure.height, left: figure.left, right: figure.right },
        card: { width: card.width },
        scrollWidth: document.documentElement.scrollWidth
      };
    });
    await page.hover('#place-image');
    await page.waitForTimeout(320);
    const scale = await page.evaluate(() => {
      const figure = document.getElementById('place-image');
      const transform = getComputedStyle(figure).transform;
      const value = transform.startsWith('matrix(') ? Number(transform.slice(7).split(',')[0]) : 1;
      const rect = figure.getBoundingClientRect();
      const card = document.getElementById('place-card').getBoundingClientRect();
      return {
        value,
        overflow: getComputedStyle(figure).overflow,
        imageTransform: getComputedStyle(document.getElementById('place-img')).transform,
        left: rect.left, right: rect.right,
        cardWidth: card.width,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth
      };
    });
    assert.ok(scale.value >= 1.03 && scale.value <= 1.055, `hover: cả khung phóng 1.03–1.05 (${scale.value})`);
    assert.equal(scale.imageTransform, 'none', 'hover: không phóng riêng ảnh bên trong');
    assert.equal(scale.overflow, 'hidden', 'hover: ảnh vẫn gọn trong khung');
    assert.equal(scale.cardWidth, before.card.width, 'hover: không đổi bề rộng thẻ (không đẩy layout)');
    assert.ok(scale.left >= -0.5 && scale.right <= scale.innerWidth + 0.5, 'hover: khung phóng không tràn mép màn hình');
    assert.equal(scale.scrollWidth, before.scrollWidth, 'hover: không tạo thanh cuộn ngang');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.mouse.move(5, 5);
    await page.waitForTimeout(200);
    await page.hover('#place-card');
    await page.waitForTimeout(200);
    const reduced = await page.evaluate(() => ({
      figure: getComputedStyle(document.getElementById('place-image')).transform,
      image: getComputedStyle(document.getElementById('place-img')).transform,
      camera: getComputedStyle(document.getElementById('camera')).transitionDuration
    }));
    assert.equal(reduced.figure, 'none', 'reduced-motion: bỏ hiệu ứng hover cả khung');
    assert.equal(reduced.image, 'none', 'reduced-motion: ảnh trong khung đứng yên');
    assert.match(reduced.camera, /^0s/, 'reduced-motion: camera không chuyển cảnh');
    await context.close();
  }

  /* ---------- tắt JavaScript ---------- */
  stage = 'nojs';
  {
    const context = await newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }, { interceptV6: false });
    const page = await context.newPage();
    await page.goto(base + pagePath, { waitUntil: 'load' });
    const links = await page.$$eval('noscript a', (nodes) => nodes.map((node) => node.getAttribute('href')));
    assert.ok(links.length >= 3, 'tắt JS: còn liên kết tĩnh');
    assert.ok(links.some((href) => /bai-sau\.html/.test(href)), 'tắt JS: liên kết tới Bãi Sau');
    assert.ok(links.some((href) => /vung-tau\.html/.test(href)), 'tắt JS: liên kết danh mục Vũng Tàu');
    await context.close();
  }

  await browser.close();
  assert.deepEqual(errors, [], 'không có lỗi JavaScript');
  assert.deepEqual(bad, [], 'không có tài nguyên nội bộ lỗi');
  assert.deepEqual(problems, [], 'không có lỗi bố cục');
  console.log('PASS: Panorama V6 (UX 21/12) ở 320/390/430/1366 — không còn danh sách trong khung; vuốt trái/phải, mũi tên, bàn phím đổi điểm; pinch và kéo ảnh zoom không đổi điểm; thao tác nhanh giữ thẻ ↔ ghim đồng bộ; V6 9 neo đúng toạ độ, mặc định lùi về ảnh Pexels có giấy phép; Back khôi phục điểm và zoom; hover 1.03–1.05 không đổi layout; ảnh 16:9 của chủ dự án với 2 neo đối chiếu trên chính ảnh; 5 ngôn ngữ; reduced-motion; tắt JS vẫn có liên kết; không lỗi JS/404/tràn ngang.');
})().catch((error) => {
  console.error(`FAIL [${stage}] ${error && error.message}`);
  console.log(JSON.stringify({ errors, bad, problems }, null, 2));
  process.exit(1);
});
