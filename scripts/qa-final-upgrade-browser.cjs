/*
 * Nghiệm thu sáu vấn đề đã biết của bản Final Upgrade bằng trình duyệt thật:
 *   1. Crop mất chủ thể ảnh thẻ/hero.
 *   2. Khung ảnh 3D mờ (kiểm tra độ nét tương đối của vùng ảnh).
 *   3. Ảnh bị che khi bấm phím mũi tên.
 *   4. Deep-link #lm-n bị lệch khỏi tâm thẻ.
 *   5. Câu phụ hero đúng bản yêu cầu.
 *   6. Vùng chạm của link credit và nút hero đủ 44 px.
 *
 *   DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=/duong/dan/chromium \
 *     node scripts/qa-final-upgrade-browser.cjs
 */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const sizes = [[390, 844], [1440, 900]];
const errors = [];
const report = [];
let stage = 'init';

function watch(page) {
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error' && !/ERR_FAILED|ERR_ABORTED|Failed to load resource/.test(m.text())) errors.push(m.text());
  });
}

async function pixelStats(page, clip) {
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const buf = await page.screenshot({ clip });
  return page.evaluate(async b64 => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + b64;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let min = 255, max = 0, sum = 0, edge = 0, n = 0;
    const w = c.width;
    for (let i = 0; i < d.length; i += 4) {
      const v = (d[i] + d[i + 1] + d[i + 2]) / 3;
      sum += v; if (v < min) min = v; if (v > max) max = v;
      if (i >= 4 && (i / 4) % w !== 0) {
        const prev = (d[i - 4] + d[i - 3] + d[i - 2]) / 3;
        edge += Math.abs(v - prev); n++;
      }
    }
    return { min, max, mean: Math.round(sum / (d.length / 4)), edge: +(edge / Math.max(1, n)).toFixed(2) };
  }, buf.toString('base64'));
}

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
  watch(page);

  for (const [width, height] of sizes) {
    stage = 'viewport ' + width;
    await page.setViewportSize({ width, height });

    /* 1. Ảnh không bị kéo méo: hero chi tiết dùng contain đúng tỉ lệ nguồn,
       thẻ danh mục dùng cover/contain theo thiết kế (không dùng fill). */
    stage = 'image fit at ' + width;
    for (const url of ['dalat.html', 'vung-tau.html', 'dalat-3d.html']) {
      await page.goto(base + url, { waitUntil: 'load' });
      if (url === 'dalat-3d.html') await page.waitForFunction(() => document.getElementById('loader').classList.contains('done'));
      // Thẻ dùng ảnh lazy: cuộn hết trang một lượt để ảnh được giải mã trước khi đo.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(700);
      await page.evaluate(() => window.scrollTo(0, 0));
      const shots = await page.evaluate(() => [...document.querySelectorAll('main img')]
        .filter(i => i.naturalWidth > 0 && i.closest('.card-img, .vt-card-image'))
        .slice(0, 30)
        .map(i => ({ fit: getComputedStyle(i).objectFit, ratio: getComputedStyle(i).aspectRatio })));
      assert(shots.length >= 8, 'đo được ảnh thẻ tại ' + url + ' @' + width);
      const distorted = shots.filter(x => !['cover', 'contain', 'scale-down', 'none'].includes(x.fit));
      assert.equal(distorted.length, 0, 'không ảnh nào dùng object-fit làm méo hình tại ' + url + ' @' + width);
    }
    await page.goto(base + 'diadanh.html?id=xuanhuong', { waitUntil: 'load' });
    await page.waitForTimeout(400);
    const detailImage = await page.evaluate(() => {
      const i = document.querySelector('.hero-image img');
      const r = i.getBoundingClientRect();
      return {
        fit: getComputedStyle(i).objectFit,
        natural: +(i.naturalWidth / i.naturalHeight).toFixed(3),
        drawn: +(r.width / r.height).toFixed(3)
      };
    });
    assert.equal(detailImage.fit, 'contain', 'ảnh hero trang chi tiết không bị crop');
    assert(Math.abs(detailImage.natural - detailImage.drawn) < 0.02, 'ảnh hero chi tiết giữ đúng tỉ lệ nguồn @' + width + ' (' + detailImage.natural + ' vs ' + detailImage.drawn + ')');

    /* 5. Câu phụ hero đúng câu yêu cầu. */
    const heroCopy = await page.evaluate(async () => {
      const out = {};
      for (const [key, url] of [['dalat', 'dalat.html'], ['vungtau', 'vung-tau.html']]) {
        const r = await fetch(url);
        const html = await r.text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        out[key] = (doc.querySelector('.vt-lead') || {}).textContent?.trim() || '';
      }
      return out;
    });
    assert.equal(heroCopy.dalat, 'Rừng thông trong sương, hồ giữa phố và những con dốc để dạo theo nhịp riêng.', 'câu phụ hero Đà Lạt');
    assert.equal(heroCopy.vungtau, 'Hoàng hôn trên biển, dải phản chiếu và những mỏm đá bên bờ phố biển.', 'câu phụ hero Vũng Tàu');

    stage = 'tap targets at ' + width;
    /* 6. Vùng chạm 44 px cho liên kết credit và các nút trong hero. */
    for (const url of ['dalat.html', 'vung-tau.html']) {
      await page.goto(base + url, { waitUntil: 'load' });
      const targets = await page.evaluate(() => {
        // Chỉ đo các điểm chạm độc lập (nút, liên kết CTA, summary). Các liên kết
        // ghi công nằm giữa câu trong đoạn văn nên thuộc ngoại lệ target-size.
        const nodes = [
          ...document.querySelectorAll('.region-hero__actions a, .region-hero__actions button, .vt-hero-actions a, .vt-hero-actions button'),
          ...document.querySelectorAll('.vt-btn-back, .dv-return, .dv-action-row a, .featured-link, .all-places a'),
          ...document.querySelectorAll('footer details > summary, .image-attributions-disclosure > summary'),
          ...document.querySelectorAll('.credit a')
        ];
        return nodes.map(el => {
          const r = el.getBoundingClientRect();
          return {
            text: (el.textContent || '').trim().slice(0, 28),
            h: Math.round(r.height), w: Math.round(r.width),
            display: getComputedStyle(el).display
          };
        });
      });
      assert(targets.length >= 4, 'đo được link credit/nút hero tại ' + url);
      const small = targets.filter(t => t.h < 44);
      assert.equal(small.length, 0, 'vùng chạm đủ 44 px tại ' + url + ' @' + width + ': ' + JSON.stringify(small));
      report.push({ width, url, targets: targets.length, minHeight: Math.min(...targets.map(t => t.h)) });
    }

    /* 3 + 4. Phím mũi tên và deep-link trên tour 3D. */
    stage = 'tour keyboard at ' + width;
    const tour = base + 'dalat-3d.html';
    await page.goto(tour, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.getElementById('loader').classList.contains('done'));
    await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    await page.keyboard.press('ArrowDown');
    await page.waitForFunction(() => document.querySelectorAll('#dotsNav button')[1].getAttribute('aria-current') === 'step');
    await page.waitForTimeout(1800);
    const layout = await page.evaluate(() => {
      const card = document.querySelector('.landmark .card');
      const r = card.getBoundingClientRect();
      const point = innerWidth >= 900
        ? { x: Math.min(innerWidth - 20, r.right + 40), y: innerHeight * 0.35 }
        : { x: innerWidth / 2, y: Math.max(80, r.top - 60) };
      const at = document.elementFromPoint(point.x, point.y);
      return {
        card: { left: r.left, right: r.right, top: r.top, bottom: r.bottom },
        skyBand: Math.round(r.top - 60),
        point,
        atCard: at ? !!at.closest('.card') : true
      };
    });
    assert.equal(layout.atCard, false, 'điểm ngắm cảnh không nằm dưới thẻ sau phím mũi tên @' + width);
    if (width < 900) assert(layout.skyBand >= 90, 'còn khoảng trời cho khung 3D trên thẻ ở mobile (' + layout.skyBand + 'px)');
    const scene = await pixelStats(page, width >= 900
      ? { x: Math.round(layout.card.right + 20), y: 140, width: Math.min(320, Math.round(width - layout.card.right - 40)), height: 220 }
      : { x: 0, y: 70, width, height: Math.max(40, layout.skyBand - 10) });
    assert(scene.max - scene.min > 20, 'cảnh 3D vẫn nhìn thấy sau phím mũi tên @' + width + ' (' + JSON.stringify(scene) + ')');

    // 2. Độ nét tương đối của khung ảnh 3D (ảnh thật có nhiều biên, không phải mảng mờ).
    // Ngưỡng thô: chỉ nhằm bắt trường hợp khung ảnh bị mờ đặc/mất texture.
    assert(scene.edge > 2.5, 'khung ảnh 3D có chi tiết biên, không bị mờ đặc @' + width + ' (edge=' + scene.edge + ')');
    report.push({ width, scene });

    for (const stop of [3, 8, 15]) {
      stage = 'deep link lm-' + stop + ' at ' + width;
      // Thêm query để chắc chắn đây là lượt tải mới (đổi mỗi hash không chạy lại trang).
      await page.goto(tour + '?deep=' + stop + '#lm-' + stop, { waitUntil: 'networkidle' });
      await page.waitForFunction(() => document.getElementById('loader').classList.contains('done'));
      try {
        await page.waitForFunction(i => {
          const dots = [...document.querySelectorAll('#dotsNav button')];
          return dots[i] && dots[i].getAttribute('aria-current') === 'step';
        }, stop, { timeout: 10000 });
      } catch (err) {
        console.error('deep-link state:', JSON.stringify(await page.evaluate(() => ({
          url: location.href,
          scrollY: Math.round(scrollY),
          active: [...document.querySelectorAll('#dotsNav button')].findIndex(d => d.getAttribute('aria-current') === 'step'),
          dots: document.querySelectorAll('#dotsNav button').length,
          landmarks: document.querySelectorAll('.landmark').length
        }))));
        throw err;
      }
      await page.waitForTimeout(1600);
      const offset = await page.evaluate(i => {
        const sec = document.querySelectorAll('.hero, .landmark, .tips')[i];
        const inner = sec.querySelector('.card') || sec;
        const r = inner.getBoundingClientRect();
        return Math.round((r.top + r.height / 2) - innerHeight / 2);
      }, stop);
      assert(Math.abs(offset) <= 60, 'deep-link #lm-' + stop + ' căn đúng tâm thẻ @' + width + ' (lệch ' + offset + ' px)');
      report.push({ width, deepLink: 'lm-' + stop, offset });
    }
  }

  await browser.close();
  assert.deepEqual(errors, [], 'không có lỗi JavaScript');
  console.log('PASS: sáu vấn đề Final Upgrade đã được kiểm bằng trình duyệt — tỉ lệ ảnh, độ nét khung 3D, phím mũi tên không che ảnh, deep-link lm-3/8/15, câu phụ hero, vùng chạm 44 px.');
  console.log(JSON.stringify(report, null, 1));
})().catch(e => { console.error('FAIL at ' + stage + ':', e.message); process.exit(1); });
