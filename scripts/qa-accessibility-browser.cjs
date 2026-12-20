/*
 * Kiểm tra accessibility bằng axe-core trong Chromium thật.
 *
 *   DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=/duong/dan/chromium \
 *     node scripts/qa-accessibility-browser.cjs            # chế độ nghiệm thu
 *   AXE_REPORT_ONLY=1 node scripts/qa-accessibility-browser.cjs  # chỉ in báo cáo
 *
 * Cần axe-core cài ngoài repository: AXE_PATH=/duong/dan/axe.min.js
 * (mặc định đọc từ node_modules/axe-core/axe.min.js nếu có).
 */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const axePath = process.env.AXE_PATH || require.resolve('axe-core/axe.min.js');
const reportOnly = process.env.AXE_REPORT_ONLY === '1';

const pages = [
  ['index.html', ''],
  ['dalat.html', ''],
  ['vung-tau.html', ''],
  ['dalat-3d.html', ''],
  ['hanh-trinh-ven-bien.html', ''],
  ['lap-ke-hoach.html', ''],
  ['lienhe.html', ''],
  ['diadanh.html?id=xuanhuong', ''],
  ['dia-danh/dalat/langbiang.html', ''],
  ['dia-danh/vung-tau/bach-dinh.html', '']
];
// Bao phủ toàn bộ URL trong sitemap (gồm trang chi tiết Vũng Tàu, các trang 3D và liên hệ),
// thêm những URL chỉ có trong danh sách tay nếu sitemap thiếu.
const sitemapFile = path.join(__dirname, '..', 'sitemap.xml');
if (fs.existsSync(sitemapFile)) {
  const publicPrefix = 'https://hoangminh206bh-lab.github.io/DaoViet/';
  const listed = [...fs.readFileSync(sitemapFile, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(m => m[1].startsWith(publicPrefix) ? m[1].slice(publicPrefix.length) : null)
    .filter(Boolean);
  for (const url of listed) {
    if (!pages.some(([route, query]) => route + query === url)) pages.push([url, '']);
  }
}

const viewports = [[390, 844], [1440, 900]];
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const SEVERITY = { critical: 0, serious: 1, moderate: 2, minor: 3 };
const results = [];

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || undefined,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  const axeSource = fs.readFileSync(axePath, 'utf8');
  const context = await browser.newContext();
  await context.route('**/*', r => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
  let page = await context.newPage();
  page.setDefaultTimeout(20000);

  /* Trang dùng cho toàn bộ lượt quét (32 trang × 2 cỡ + bàn phím + tour 3D). Sau vài chục
     lượt, tiến trình render của Chromium có lúc chậm hẳn và `load` vượt 20 s dù trang chỉ
     nặng ~1 s khi mở riêng. Gặp lỗi điều hướng thì mở trang mới trong cùng context rồi thử
     lại một lần — vẫn giữ route chặn tên miền ngoài và localStorage của lượt chạy. */
  async function gotoWithRetry(target, attempt = 0) {
    try {
      return await page.goto(target, { waitUntil: 'load' });
    } catch (error) {
      if (attempt >= 1) throw error;
      const fresh = await context.newPage();
      fresh.setDefaultTimeout(20000);
      /* Trang mới phải giữ đúng cỡ khung nhìn đang đo, nếu không phép đo rơi về 1280×720
         và các thành phần phụ thuộc chiều cao (chấm điều hướng tour 3D) bị báo sai. */
      try {
        const size = page.viewportSize();
        if (size) await fresh.setViewportSize(size);
      } catch (e) { /* trang cũ đã đóng: giữ cỡ mặc định */ }
      await page.close();
      page = fresh;
      return gotoWithRetry(target, attempt + 1);
    }
  }

  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    for (const [route, query] of pages) {
      await gotoWithRetry(base + route + query);
      if (/-3d\.html$/.test(route)) {
        await page.waitForFunction(() => document.getElementById('loader').classList.contains('done'));
        await page.waitForTimeout(400);
      } else {
        await page.waitForTimeout(350);
      }
      await page.addScriptTag({ content: axeSource });
      const out = await page.evaluate(async (tags) => {
        const res = await window.axe.run(document, {
          runOnly: { type: 'tag', values: tags },
          resultTypes: ['violations', 'incomplete']
        });
        return {
          violations: res.violations.map(v => ({
            id: v.id, impact: v.impact, help: v.help,
            nodes: v.nodes.slice(0, 4).map(n => ({ target: n.target, summary: (n.failureSummary || '').split('\n')[1] || '' }))
          })),
          incomplete: res.incomplete.map(v => v.id)
        };
      }, AXE_TAGS);
      results.push({ width, route, ...out });
      const label = width + ' ' + route;
      for (const v of out.violations) console.log(label + ' | ' + v.impact + ' | ' + v.id + ' | ' + v.nodes.length + ' nodes | ' + v.help);
    }
  }

  /* ---------- Kiểm tra bàn phím, focus và cấu trúc cơ bản ---------- */
  const keyboard = [];
  const keyboardPages = ['index.html', 'dalat.html', 'vung-tau.html', 'hanh-trinh-ven-bien.html', 'lap-ke-hoach.html', 'diadanh.html?id=xuanhuong'];
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    for (const route of keyboardPages) {
      await gotoWithRetry(base + route);
      await page.waitForTimeout(350);
      const structure = await page.evaluate(() => ({
        lang: document.documentElement.lang,
        mains: document.querySelectorAll('main').length,
        h1: document.querySelectorAll('h1').length
      }));
      if (structure.lang !== 'vi') keyboard.push(route + ': html lang=' + structure.lang);
      if (structure.mains !== 1) keyboard.push(route + ': có ' + structure.mains + ' main');
      if (structure.h1 !== 1) keyboard.push(route + ': có ' + structure.h1 + ' h1');

      await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
      await page.evaluate(() => {
        window.__dvStyle = el => {
          const s = getComputedStyle(el);
          return [s.outlineStyle, s.outlineWidth, s.boxShadow, s.borderColor, s.backgroundColor, s.textDecorationLine].join('|');
        };
        window.__dvBaseline = el => {
          if (!el || !el.parentElement) return '';
          const c = el.cloneNode(false);
          c.removeAttribute('id');
          c.removeAttribute('name');
          c.setAttribute('aria-hidden', 'true');
          c.removeAttribute('tabindex');
          c.style.position = 'absolute';
          c.style.opacity = '0';
          c.style.pointerEvents = 'none';
          el.parentElement.appendChild(c);
          const value = window.__dvStyle(c);
          c.remove();
          return value;
        };
      });
      const focusables = [];
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(260);
        const info = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;
          const r = el.getBoundingClientRect();
          const own = window.__dvStyle(el) !== window.__dvBaseline(el);
          const parent = el.parentElement ? window.__dvStyle(el.parentElement) !== window.__dvBaseline(el.parentElement) : false;
          return {
            label: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 40),
            tag: el.tagName,
            visible: r.width > 0 && r.height > 0,
            indicator: own || parent
          };
        });
        if (!info) break;
        focusables.push(info);
        if (!info.visible) keyboard.push(route + ' @' + width + ': focus vào phần tử 0×0 (' + info.label + ')');
        if (!info.indicator) keyboard.push(route + ' @' + width + ': không thấy chỉ báo focus ở "' + info.label + '"');
      }
      if (focusables.length < 3) keyboard.push(route + ' @' + width + ': chỉ tab được ' + focusables.length + ' phần tử');
      const distinct = new Set(focusables.map(f => f.label)).size;
      if (distinct < 3) keyboard.push(route + ' @' + width + ': focus bị kẹt trong ' + distinct + ' phần tử');
    }
  }

  // Menu mobile trên trang chủ: có tên, mở/đóng được bằng bàn phím.
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoWithRetry(base + 'index.html');
  await page.waitForTimeout(400);
  const menu = await page.evaluate(() => {
    const btn = document.querySelector('.bar-menu-toggle');
    if (!btn) return { found: false };
    btn.focus();
    const before = btn.getAttribute('aria-expanded');
    btn.click();
    return {
      found: true,
      name: (btn.getAttribute('aria-label') || btn.textContent || '').trim(),
      before,
      after: btn.getAttribute('aria-expanded')
    };
  });
  if (menu.found) {
    if (!menu.name) keyboard.push('index.html: nút menu không có tên');
    if (menu.before === menu.after) keyboard.push('index.html: nút menu không đổi aria-expanded');
  }

  // Tour 3D sau khi chọn một điểm dừng (trạng thái aria-current, bộ chọn).
  await page.setViewportSize({ width: 1440, height: 900 });
  await gotoWithRetry(base + 'dalat-3d.html');
  await page.waitForFunction(() => document.getElementById('loader').classList.contains('done'));
  await page.locator('#dotsNav button').nth(4).click();
  // Chờ thẻ điểm dừng hiện xong (opacity 1, hết transition) để phép đo tương phản không
  // rơi vào khung giữa hiệu ứng mờ dần — nếu không kết quả sẽ chập chờn.
  await page.waitForFunction(() => {
    const card = document.querySelector('article.card.visible');
    if (!card) return true;
    const running = card.getAnimations().some(a => a.playState === 'running');
    return getComputedStyle(card).opacity === '1' && !running;
  });
  await page.waitForTimeout(300);
  await page.addScriptTag({ content: axeSource });
  const tourState = await page.evaluate(async (tags) => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: tags } });
    return res.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 4).map(n => ({ target: n.target, summary: '' })) }));
  }, AXE_TAGS);
  results.push({ width: 1440, route: 'dalat-3d.html (stop 4)', violations: tourState, incomplete: [] });

  await browser.close();
  const all = results.flatMap(r => r.violations.map(v => ({ ...v, route: r.route, width: r.width })));
  const byId = {};
  for (const v of all) {
    const key = v.id;
    byId[key] = byId[key] || { id: v.id, impact: v.impact, help: v.help, routes: new Set(), samples: new Set() };
    byId[key].routes.add(v.route);
    v.nodes.forEach(n => byId[key].samples.add(JSON.stringify(n.target)));
  }
  const summary = Object.values(byId).map(v => ({
    id: v.id, impact: v.impact, help: v.help,
    routes: [...v.routes], samples: [...v.samples].slice(0, 3)
  })).sort((a, b) => SEVERITY[a.impact] - SEVERITY[b.impact] || a.id.localeCompare(b.id));

  if (keyboard.length) {
    console.log('\nVấn đề bàn phím/cấu trúc:');
    keyboard.forEach(k => console.log(' - ' + k));
  }
  console.log('\nTổng hợp vi phạm:');
  console.log(JSON.stringify(summary, null, 2));

  if (!reportOnly) {
    assert.deepEqual(keyboard, [], 'không còn vấn đề bàn phím/cấu trúc: ' + JSON.stringify(keyboard.slice(0, 6)));
    const blocking = summary.filter(v => v.impact === 'critical' || v.impact === 'serious');
    assert.equal(blocking.length, 0, 'không còn vi phạm accessibility mức critical/serious: ' + JSON.stringify(blocking.map(v => v.id + ':' + v.help)));
    console.log('\nPASS: axe-core không còn vi phạm critical/serious trên ' + pages.length + ' trang × ' + viewports.length + ' kích thước và tour 3D sau khi chọn điểm.');
  }
})().catch(e => { console.error('FAIL:', e.message); process.exit(1); });
