/* Kiểm thử hành vi của giao diện hiện tại (thay các script tìm giao diện cũ như #featured-grid).
 * Chạy: python3 -m http.server 4189 &  DV_BASE_URL=http://127.0.0.1:4189/ node scripts/qa-current-site.cjs
 */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const BASE = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const DESKTOP = { width: 1366, height: 800 };
const PHONE = { width: 390, height: 844 };
const P = 'daoviet.v2.';

const tests = [];
const test = (name, fn, opts = {}) => tests.push({ name, fn, opts });

const store = (page, key) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), P + key);
const planned = async (page) => ((await store(page, 'plan'))?.days || []).flatMap((d) => d.items);
const open = async (page, path, ready) => {
  await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
  if (ready) await page.waitForSelector(ready, { state: 'attached' });
};
const TRIP = '#tr-total-meta';
const applyTemplate = (page, id) => page.click(`[data-apply-tpl="${id}"]`);

test('Điểm chọn ở trang 3D cũ được chuyển vào lịch trình', async (page) => {
  await open(page, 'kham-pha.html', '#ex-grid article');
  await page.evaluate(() => localStorage.setItem('dao-viet.trip-queue.v1', JSON.stringify({ version: 1, items: ['ha-giang:deo-ma-pi-leng', 'phan-thiet:mui-ne'], meta: {} })));
  await open(page, 'lap-ke-hoach.html');
  await page.waitForURL(/chuyen-di\.html/);
  await page.waitForSelector(TRIP, { state: 'attached' });
  assert.deepEqual((await planned(page)).sort(), ['deo-ma-pi-leng', 'mui-ne']);
  assert.equal(await page.evaluate(() => localStorage.getItem('dao-viet.trip-queue.v1')), null);
});

test('Trang 3D và bản đồ ảnh cũ chuyển về trang vùng, trang vùng không còn khối 3D', async (page) => {
  for (const [old, region] of [['ha-giang-3d.html', 'ha-giang'], ['phan-thiet-3d.html', 'phan-thiet'], ['dalat-3d.html', 'da-lat'], ['vung-tau-3d.html', 'vung-tau'], ['prototype-vung-tau-photo-map/index.html', 'vung-tau']]) {
    await page.goto(new URL(old + '?lang=en', BASE).href, { waitUntil: 'commit' });
    await page.waitForURL((u) => u.pathname.endsWith('/vung-dat.html') && u.searchParams.get('r') === region && u.searchParams.get('lang') === 'en');
    await page.locator('h1').first().waitFor();
    assert.equal(await page.locator('a[href*="3d.html"]').count(), 0, `${region} vẫn còn liên kết 3D`);
    assert.doesNotMatch(await page.locator('main').innerText(), /\b3D\b/, `${region} vẫn còn chữ 3D`);
  }
});

test('Liên kết ?add= từ trang chi tiết cũ thêm đúng địa danh và dọn URL', async (page) => {
  await open(page, 'lap-ke-hoach.html?add=dalat%3Aga');
  await page.waitForURL(/chuyen-di\.html/);
  await page.waitForSelector(TRIP, { state: 'attached' });
  assert.deepEqual(await planned(page), ['ga']);
  assert.ok(!page.url().includes('add='));
});

test('Dùng mẫu và làm mới đều hoàn tác được, không mất chi phí', async (page) => {
  await open(page, 'chuyen-di.html', TRIP);
  await applyTemplate(page, 'dalat-3d');
  await page.fill('[data-day-cost="0:lodging"]', '500000');
  await page.locator('[data-day-cost="0:lodging"]').blur();
  const before = await store(page, 'plan');
  await page.click('#tr-reset');
  assert.equal((await planned(page)).length, 0);
  const undo = await page.locator('#tr-undo').boundingBox();
  assert.ok(undo.y > 64 && undo.y < DESKTOP.height, 'nút Hoàn tác phải nằm trong tầm nhìn');
  await page.click('#tr-undo');
  assert.deepEqual(await store(page, 'plan'), before);
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
  await applyTemplate(page, 'phuquoc-2d');
  assert.ok((await planned(page)).includes('bai-sao'));
  await page.click('#tr-undo');
  assert.deepEqual(await store(page, 'plan'), before);
});

test('Tab giữa các ô chi phí giữ con trỏ, tổng tiền cập nhật', async (page) => {
  await open(page, 'chuyen-di.html', TRIP);
  await page.focus('[data-day-cost="0:lodging"]');
  await page.keyboard.type('300000');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.dayCost), '0:food');
  assert.match(await page.textContent('#tr-total'), /300[.,]000/);
});

test('Ngày khởi hành hiện trên từng ngày', async (page) => {
  await open(page, 'chuyen-di.html', TRIP);
  await applyTemplate(page, 'dalat-3d');
  await page.fill('#tr-start', '2027-01-30');
  await page.locator('#tr-start').blur();
  const dates = await page.locator('[data-day-date]').allTextContents();
  assert.match(dates[0], /30/); assert.match(dates[2], /1.*2|1\/2/);
});

test('Nơi đã xác nhận miễn phí không bị tính là chưa xác minh', async (page) => {
  await open(page, 'chuyen-di.html?plan=xuanhuong', '#tr-apply-shared');
  await page.click('#tr-apply-shared');
  await page.waitForFunction(() => !/xác minh/i.test(document.getElementById('tr-total-meta').textContent));
  await open(page, 'chuyen-di.html?plan=xuanhuong,hang-en', '#tr-apply-shared');
  await page.click('#tr-apply-shared');
  await page.waitForFunction(() => /1 chưa xác minh/i.test(document.getElementById('tr-total-meta').textContent));
});

test('Số trên menu không đếm hai lần', async (page) => {
  await open(page, 'kham-pha.html', '#ex-grid article');
  for (let i = 0; i < 3; i++) await page.locator('#ex-grid [data-action="select"]').nth(i).click();
  await page.click('#dv-dock-go');
  await page.waitForSelector(TRIP, { state: 'attached' });
  assert.equal(await page.textContent('.nav-desktop a[href*="chuyen-di"] .nav-badge'), '3');
});

test('La bàn tạo lịch đủ ngày và không đè lịch đang có', async (page) => {
  await open(page, 'index.html', '#compass-body a[href*="auto=1"]');
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ month: 3, days: 7, pace: 'mid', budget: 'any', interests: ['van-hoa'], touched: true })), P + 'prefs');
  await open(page, 'chuyen-di.html?auto=1', '#tr-notice');
  const plan = await store(page, 'plan');
  assert.equal(plan.days.length, 7);
  assert.ok(plan.days.every((d) => d.items.length >= 1 && d.items.length <= 3));
  const ids = plan.days.flatMap((d) => d.items);
  assert.equal(new Set(ids).size, ids.length);
  await open(page, 'chuyen-di.html?auto=1', '#tr-apply-shared');
  assert.deepEqual(await store(page, 'plan'), plan);
});

test('Gợi ý điểm dừng đến từ nhiều vùng', async (page) => {
  await open(page, 'index.html', '#compass-body [data-action="select"]');
  const regions = await page.locator('.compass__results > div li a .text-mute').allTextContents();
  assert.equal(regions.length, 6);
  assert.ok(new Set(regions).size >= 3, regions.join());
});

test('Tìm kiếm nhận cách gõ phổ biến và có nút đặt lại', async (page) => {
  await open(page, 'kham-pha.html', '#ex-grid article');
  const count = async (q) => {
    await page.fill('#ex-q', q);
    return Number((await page.textContent('#ex-count')).match(/\d+/)[0]);
  };
  for (const q of ['sapa', 'saigon', 'HCM', 'bien da nang', 'cà phê đà lạt', '  hội   an ', 'dalat']) assert.ok(await count(q) > 0, q);
  assert.equal(await count('zzqqxx'), 0);
  assert.ok(await page.isVisible('#ex-reset'));
  await page.click('#ex-reset');
  assert.equal(await page.isVisible('#ex-reset'), false);
  assert.equal(await page.locator('[data-ex-int]').count(), 17);
});

test('Xem nhanh nhận con trỏ và trả lại khi đóng', async (page) => {
  await open(page, 'kham-pha.html', '[data-qv-id]');
  await page.locator('[data-qv-id]').first().focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'qv-close');
  await page.keyboard.press('Escape');
  assert.ok(await page.evaluate(() => document.activeElement.hasAttribute('data-qv-id')));
});

test('Phím mũi tên không kéo trang vùng về đầu', async (page) => {
  await open(page, 'vung-dat.html?r=da-lat', '[data-st-sel]');
  await page.evaluate(() => window.scrollTo({ top: 2500, behavior: 'instant' }));
  const y = await page.evaluate(() => scrollY);
  assert.ok(y > 1000);
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(700);
  assert.equal(await page.evaluate(() => scrollY), y);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.keyboard.press('ArrowRight');
  await page.waitForURL(/[?&]p=/);
});

for (const [name, path, root] of [['Trang chủ', 'index.html', 'home'], ['Khám phá', 'kham-pha.html', 'explore'], ['Bản đồ', 'ban-do.html', 'map'], ['Chuyến đi', 'chuyen-di.html', 'trip'], ['Vùng', 'vung-dat.html?r=hue', 'region'], ['Chi tiết', 'dia-danh.html?id=ga', 'detail'], ['Hành trình ven biển', 'hanh-trinh-ven-bien.html', 'coastal'], ['Trang quốc tế', 'international.html', 'intl']]) {
  test(`${name}: mất dữ liệu thì báo lỗi, không trắng trang`, async (page) => {
    await page.route('**/data/index.json', (r) => r.abort());
    await open(page, path, `#${root}-root [role="alert"]`);
    assert.ok(await page.isVisible(`#${root}-root button`));
  }, { expectErrors: true });
}

test('Khách Pháp thấy tiếng Anh', async (page) => {
  await open(page, 'kham-pha.html', '#ex-grid article');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
}, { locale: 'fr-FR' });

test('Liên kết ?lang= mở đúng ngôn ngữ', async (page) => {
  await open(page, 'kham-pha.html?lang=zh-Hans', '#ex-grid article');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'zh-Hans');
});

test('Trang quốc tế dẫn sang trang Khám phá, không còn link 3D Đà Lạt', async (page) => {
  await open(page, 'international.html?lang=ko', '.intl-region-card');
  assert.equal(await page.locator('a[href*="dalat-3d"],a[href*="view=three"]').count(), 0);
  await page.click('a[href*="kham-pha.html"]');
  await page.waitForSelector('#ex-grid article');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'ko');
});

test('Hành trình ven biển dùng giao diện mới, đủ 5 ngôn ngữ, giữ nhãn Biển Đông và nguồn ảnh', async (page) => {
  await open(page, 'hanh-trinh-ven-bien.html?lang=en&theme=ridge', '#dv-header');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
  assert.equal(await page.locator('[data-theme="ridge"][aria-pressed="true"]').count(), 1);
  assert.equal(await page.locator('.coastal-chapter:not([hidden])').count(), 3);
  const credits = await page.locator('#nguon').textContent();
  assert.ok(credits.includes('Copernicus WorldDEM-30') && credits.includes('BrightRaven'));
  for (const lang of ['vi', 'en', 'zh', 'ko', 'ja']) {
    await open(page, `hanh-trinh-ven-bien.html?lang=${lang}`, '.coastal-water');
    const water = await page.locator('.coastal-water').textContent();
    assert.ok(water.includes('Biển Đông') && !/동해|東海|东海/.test(water), `Nhãn biển sai ở ${lang}: ${water}`);
  }
  await open(page, 'hanh-trinh-ven-bien.html?place=bach-dinh', '#bach-dinh');
  assert.ok(await page.locator('#bach-dinh').isVisible());
});

test('Trang quốc tế dùng giao diện mới, giữ ?lang= ?region= ?place= và nguồn ảnh', async (page) => {
  await open(page, 'international.html?lang=ja&region=dalat', '.intl-card');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'ja');
  assert.ok((await page.locator('#dv-header').count()) === 1 && (await page.locator('#dv-footer').count()) === 1);
  assert.ok((await page.locator('.intl-card').count()) >= 10);
  await open(page, 'international.html?lang=en&region=vung-tau&place=bach-dinh', '.intl-detail-copy h1');
  assert.ok((await page.locator('.intl-detail-copy h1').textContent()).includes('White Palace'));
  const creditText = await page.locator('#intl-credits').textContent();
  assert.ok(creditText.includes('Balou46') && creditText.includes('Pexels'));
  await open(page, 'international.html?lang=vi', '.intl-region-card');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'vi');
  assert.ok(page.url().includes('international.html'));
});

test('Điện thoại: ô tìm kiếm và thanh dính nằm gọn một hàng', async (page) => {
  await open(page, 'index.html', '#hero-search-form');
  const box = await page.locator('#hero-search-form').boundingBox();
  assert.ok(box.height < 60, `ô tìm kiếm cao ${box.height}`);
  await open(page, 'dia-danh.html?id=xuanhuong', '.detail-bar');
  const bar = await page.locator('.detail-bar').boundingBox();
  assert.ok(bar.height < 60, `thanh dính cao ${bar.height}`);
}, { viewport: PHONE });

test('Điểm dùng chung vé trong ngày chỉ tính tiền một lần', async (page) => {
  const total = async (days) => {
    await open(page, 'chuyen-di.html', TRIP);
    await page.evaluate(([k, d]) => localStorage.setItem(k, JSON.stringify({ people: 2, days: d.map((items) => ({ items })) })), [P + 'plan', days]);
    await open(page, 'chuyen-di.html', TRIP);
    return Number((await page.textContent('#tr-total')).replace(/\D/g, ''));
  };
  assert.equal(await total([['vinh-ha-long', 'hang-sung-sot', 'dao-ti-top']]), 500000);
  assert.equal(await total([['vinh-ha-long'], ['hang-sung-sot']]), 1000000);
  assert.equal(await total([['pho-co-hoi-an', 'chua-cau-hoi-an', 'my-son']]), 360000);
});

test('Trang chủ: La bàn đứng trước hành trình, có 4 vùng đang vào mùa', async (page) => {
  await open(page, 'index.html', '#compass-body select');
  const y = (sel) => page.locator(sel).evaluate((e) => e.getBoundingClientRect().top + scrollY);
  assert.ok(await y('#dv-compass') < await y('#dv-journey'));
  assert.equal(await page.locator('.month-card').count(), 4);
  assert.equal(await page.locator('#hero-resume').count(), 0);
  await page.click('.hero__cta-row a[href="#dv-compass"]');
  await page.waitForFunction(() => Math.abs(document.querySelector('#dv-compass').getBoundingClientRect().top) < 120);
});

test('Khách quay lại thấy chuyến đang soạn và số ngày còn lại', async (page) => {
  await open(page, 'index.html', '#hero-search-form');
  await page.evaluate((k) => {
    const d = new Date(); d.setDate(d.getDate() + 5);
    const start = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    localStorage.setItem(k, JSON.stringify({ start, days: [{ items: ['ga', 'xuanhuong'] }, { items: ['tuyenlam'] }] }));
  }, P + 'plan');
  await open(page, 'index.html', '#hero-resume');
  const text = await page.textContent('#hero-resume');
  assert.ok(text.includes('2 ngày') && text.includes('3 địa danh') && text.includes('còn 5 ngày'), text);
  await page.click('#hero-resume');
  await page.waitForURL(/chuyen-di\.html/);
});

test('Khám phá mặc định trộn nhiều vùng; Yêu thích trống có gợi ý bấm tim được', async (page) => {
  await open(page, 'kham-pha.html', '#ex-grid article');
  const regions = await page.locator('#ex-grid article .text-seal').allTextContents();
  assert.ok(new Set(regions.slice(0, 12)).size >= 12, regions.slice(0, 12).join(', '));
  await open(page, 'yeu-thich.html', '#fv-suggest article');
  assert.equal(await page.locator('#fv-suggest article').count(), 6);
  await page.locator('#fv-suggest [data-action="fav"]').first().click();
  await page.waitForSelector('#fv-to-plan');
  assert.equal((await store(page, 'fav')).length, 1);
});

test('Điện thoại: chữ mở đầu không dính mép màn hình', async (page) => {
  for (const [path, sel] of [['hanh-trinh-ven-bien.html', '.coastal-hero__title'], ['international.html', '.intl-hero__title']]) {
    await open(page, path, sel);
    assert.ok((await page.locator(sel).boundingBox()).x >= 16, path);
  }
}, { viewport: PHONE });

test('Trang trí Noel, Tết có ở mọi trang, tắt được, "Toàn ảnh" không bị che', async (page) => {
  const shown = (sel) => page.locator(sel).first().isVisible();
  // Lớp tuyết, hoa phủ cả màn hình: đếm điểm ảnh đã vẽ, 0 là không có gì rơi
  const falling = () => page.evaluate(async () => {
    await new Promise((r) => setTimeout(r, 500));
    const c = document.querySelector('.fest-fall');
    if (!c || getComputedStyle(c).opacity === '0') return 0;
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 16) n += d[i] > 40;
    return n;
  });
  await open(page, 'index.html', '#dv-hero');
  for (const kind of ['noel', 'tet']) {
    if ((await page.evaluate(() => document.documentElement.dataset.fest)) !== kind) await page.click(`.site-header [data-fest-btn="${kind}"]`);
    assert.equal(await page.locator('.site-header [data-fest-btn][aria-pressed="true"]').count(), 1, 'chỉ một nút được bật');
    for (const sel of ['.fest-garland', '.fest-scene', '#dv-hero .fest-corner']) assert.ok(await shown(sel), `${kind}: thiếu ${sel}`);
    assert.ok(await falling() > 300, `${kind}: không có tuyết, hoa rơi`);
  }
  for (const [path, sel] of [['kham-pha.html', '.page-head'], ['vung-dat.html?r=da-lat', '#dv-stage'], ['dia-danh.html?id=xuanhuong', '#dt-hero']]) {
    await open(page, path, sel);
    assert.ok(await shown('.fest-garland') && await shown('.fest-scene'), `${path}: thiếu trang trí`);
    assert.ok(await falling() > 100, `${path}: không có tuyết, hoa rơi`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path}: tràn ngang`);
  }
  await page.click('#dt-fit');
  assert.equal(await shown('#dt-hero .fest-treo'), false, 'đồ treo còn che ảnh khi xem Toàn ảnh');
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.fest-fall')).opacity === '0');
  assert.equal(await falling(), 0, 'tuyết, hoa còn che ảnh khi xem Toàn ảnh');
  await page.click('.site-header [data-fest-btn="tet"]');
  for (const sel of ['.fest-garland', '.fest-scene']) assert.equal(await shown(sel), false, `tắt rồi mà còn ${sel}`);
  assert.equal(await falling(), 0, 'tắt rồi mà còn tuyết, hoa rơi');
});

test('Ghi công ảnh nằm cuối trang, không đè lên ảnh, đủ tác giả và giấy phép', async (page) => {
  for (const [path, author] of [['index.html', 'Steffen Schmitz'], ['vung-dat.html?r=da-lat', 'Nguyên Đoàn'], ['dia-danh.html?id=xuanhuong', 'Duy Nod']]) {
    await open(page, path, '#dv-photo-credits');
    await page.waitForLoadState('networkidle').catch(() => {});
    const root = await page.locator('#home-root, #region-root, #detail-root').first().innerText();
    assert.doesNotMatch(root, /CC BY|CC0|Pexels License|Public Domain/i, `${path}: còn giấy phép hiện sẵn trên trang`);
    const top = await page.locator('#dv-hero, #dv-stage, #dt-hero').first().innerText();
    assert.doesNotMatch(top, /°N|©|Ảnh:|Photo:/, `${path}: còn chữ phụ đè lên ảnh đầu trang`);
    await page.click('#dv-photo-credits summary');
    await page.waitForSelector('#dv-photo-credits .photo-credits__list li');
    const block = page.locator('#dv-photo-credits');
    assert.ok((await block.innerText()).includes(author), `${path}: thiếu ${author}`);
    assert.ok(await block.locator('.photo-credits__list a[href*="licens"]').count() > 0, `${path}: thiếu liên kết giấy phép`);
    assert.ok(await page.evaluate(() => { const b = document.querySelector('#dv-photo-credits').getBoundingClientRect(); return Math.abs(b.bottom - [...document.querySelectorAll('.fest-scene, #dv-footer')].find((e) => e.offsetHeight).getBoundingClientRect().top) < 140; }), `${path}: không nằm cuối trang`);
  }
});

// Tách theo khổ màn hình và ngôn ngữ để chạy song song
for (const viewport of [PHONE, DESKTOP]) for (const lang of ['vi', 'en', 'zh', 'ko', 'ja']) {
  test(`Không tràn ngang, không lỗi JS ở ${viewport.width}px (${lang})`, async (page) => {
    for (const path of ['index.html', 'kham-pha.html', 'ban-do.html', 'chuyen-di.html', 'yeu-thich.html', 'dia-danh.html?id=ga', 'vung-dat.html?r=hue', 'hanh-trinh-ven-bien.html', 'international.html']) {
      await open(page, `${path}${path.includes('?') ? '&' : '?'}lang=${lang}`, '#dv-footer .site-footer__grid');
      await page.waitForTimeout(80);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(over <= 0, `${path} ${lang} tràn ${over}px`);
    }
  }, { viewport });
}

test('Mỗi vùng có bộ 2 màu trầm + 1 màu nổi, chữ đủ tương phản', async (page) => {
  const regions = require('../data/regions.json');
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  for (const { id, theme: [deep, pop, soft] } of regions) {
    assert.ok(ratio(deep, pop) >= 4.5, `${id}: màu nổi khó đọc trên nền đậm`);
    assert.ok(ratio(deep, soft) >= 7, `${id}: chữ khó đọc trên nền nhạt`);
  }
  await open(page, 'vung-dat.html?r=ha-long', '.stage__title');
  const want = regions.find((r) => r.id === 'ha-long').theme[1];
  assert.equal(await page.evaluate(() => document.documentElement.style.getPropertyValue('--c-pop')), want);
});

test('Ảnh toàn cảnh giữ đúng tỉ lệ và chỉ lấp vừa khung, không phóng to thêm', async (page) => {
  for (const [path, sel] of [['index.html', '.hero__slide.is-active img'], ['vung-dat.html?r=ha-long', '.stage__main-img'], ['dia-danh.html?id=vinh-ha-long', '#dt-hero-bg img']]) {
    await open(page, path, sel);
    await page.waitForSelector(`${sel}:is(.pano-x, .pano-y)`);
    const m = await page.$eval(sel, (i) => {
      const r = i.getBoundingClientRect(), f = i.parentElement;
      return { ratio: r.width / r.height, natural: i.naturalWidth / i.naturalHeight, fit: Math.min(r.width / f.clientWidth, r.height / f.clientHeight) };
    });
    assert.ok(Math.abs(m.ratio - m.natural) < 0.02, `${path}: ảnh bị méo`);
    assert.ok(m.fit > 0.99 && m.fit < 1.01, `${path}: ảnh bị phóng to hoặc hở khung`);
  }
});

test('Tìm nhanh từ trang địa danh: gõ không dấu, Enter mở đúng nơi, Esc và phím / hoạt động', async (page) => {
  await open(page, 'dia-danh.html?id=thunglungtinhyeu', '[data-dv-search]');
  await page.click('[data-dv-search]');
  await page.fill('#dv-search input', 'sapa');
  assert.match(await page.locator('#dv-search [role=option]').first().innerText(), /Sa Pa/);
  await page.fill('#dv-search input', 'zzzz');
  assert.equal(await page.locator('#dv-search [role=option]').count(), 0);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#dv-search[open]').count(), 0);
  await page.keyboard.press('/');
  await page.fill('#dv-search input', 'hon bay canh');
  await page.keyboard.press('Enter');
  await page.waitForURL(/dia-danh\.html\?id=hon-bay-canh/);
}, { viewport: PHONE });

test('Đổi ngôn ngữ từ URL có ?lang= giữ nguyên sau khi F5 và khi chuyển trang', async (page) => {
  await open(page, 'vung-dat.html?r=phan-thiet&lang=ja', '#dv-lang-sel');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'ja');
  await page.selectOption('#dv-lang-sel', 'ko');
  await page.waitForFunction(() => document.documentElement.lang === 'ko' && new URLSearchParams(location.search).get('lang') === 'ko');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.drop-cap');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'ko');
  assert.equal(await page.inputValue('#dv-lang-sel'), 'ko');
  assert.match(await page.locator('.drop-cap').textContent(), /[\uac00-\ud7af]/);
  await page.locator('#st-rail [data-st-sel]').nth(1).click();
  await page.waitForURL(/[?&]p=/);
  assert.equal(new URL(page.url()).searchParams.get('lang'), 'ko');
  await page.click('.nav-desktop a[href="./index.html"]');
  await page.waitForSelector('#compass-body');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'ko');
  assert.match(await page.title(), /[\uac00-\ud7af]/);
});

for (const [lang, htmlLang, scriptRe] of [
  ['zh', 'zh-Hans', /[\u4e00-\u9fff]/],
  ['ko', 'ko', /[\uac00-\ud7af]/],
  ['ja', 'ja', /[\u3040-\u30ff\u4e00-\u9fff]/],
]) {
  test(`Đa ngôn ngữ (${lang}): trang chủ, khám phá, vùng, chi tiết, bản đồ, yêu thích, nhật ký, ghi công`, async (page) => {
    // 1. Trang chủ: tiêu đề tab, La bàn, Tháng này, Hành trình
    await open(page, `index.html?lang=${lang}`, '#compass-body .compass__reg-name');
    assert.equal(await page.evaluate(() => document.documentElement.lang), htmlLang);
    assert.match(await page.title(), scriptRe, `title trang chủ ${lang}`);
    assert.doesNotMatch(await page.title(), /Travel slowly/i);
    for (const sel of ['.compass__reg-link .text-ink-2', '.month-card__note', '#j-tag']) {
      const txt = await page.locator(sel).first().textContent();
      assert.match(txt, scriptRe, `${sel} (${lang}): ${txt}`);
    }

    // 2. Trang vùng: Đà Lạt & Phan Thiết (tiêu đề phụ, giới thiệu dài, điểm nhấn, lý do nên đi)
    for (const rid of ['da-lat', 'phan-thiet']) {
      await open(page, `vung-dat.html?r=${rid}&lang=${lang}`, '.drop-cap');
      assert.match(await page.locator('.drop-cap').textContent(), scriptRe, `intro ${rid} ${lang}`);
      assert.match(await page.locator('h2.balance').first().textContent(), scriptRe, `tagline ${rid} ${lang}`);
      assert.match(await page.locator('.highlight-note').first().textContent(), scriptRe, `highlight ${rid} ${lang}`);
    }

    // 3. Trang chi tiết: Hồ Xuân Hương & Bãi Sao (chú thích, giá vé, giờ mở cửa, giới thiệu, trải nghiệm)
    for (const pid of ['xuanhuong', 'bai-sao']) {
      await open(page, `dia-danh.html?id=${pid}&lang=${lang}`, '#dt-story .drop-cap');
      assert.equal(await page.locator('#dt-story .notice').count(), 0, `${pid} ${lang} còn thông báo chưa dịch`);
      assert.match(await page.locator('h1').first().textContent(), scriptRe, `h1 ${pid} ${lang}`);
      assert.match(await page.locator('#dt-story .drop-cap').textContent(), scriptRe, `intro ${pid} ${lang}`);
      assert.match(await page.locator('#dt-quick').textContent(), scriptRe, `quick ${pid} ${lang}`);
      const capCount = await page.locator('#dt-story figcaption').count();
      if (capCount > 0) {
        assert.match(await page.locator('#dt-story figcaption').first().textContent(), scriptRe, `caption ${pid} ${lang}`);
      }
    }

    // 4. Khám phá, Yêu thích, Bản đồ, Nhật ký, Ghi công
    await open(page, `kham-pha.html?lang=${lang}`, '#ex-grid article');
    assert.match(await page.locator('#ex-grid .place-card__title').first().textContent(), scriptRe);
    assert.match(await page.locator('#ex-grid .text-ink-2').first().textContent(), scriptRe);

    await open(page, `yeu-thich.html?lang=${lang}`, '#fv-suggest article');
    assert.match(await page.locator('#fv-suggest .place-card__title').first().textContent(), scriptRe);
    assert.match(await page.locator('#fv-suggest .text-ink-2').first().textContent(), scriptRe);

    await open(page, `ban-do.html?lang=${lang}`, '#mp-list li');
    assert.match(await page.locator('#mp-list li').first().textContent(), scriptRe);

    await open(page, `nhat-ky.html?lang=${lang}`, '#jn-place option');
    const opts = await page.locator('#jn-place option').allTextContents();
    const localized = opts.slice(1).filter((s) => scriptRe.test(s)).length;
    assert.ok(localized >= 243, `Nhật ký ${lang}: chỉ ${localized}/245 tên được bản địa hóa`);

    await open(page, `ghi-cong.html?lang=${lang}`, '#cr-list li');
    const crNames = await page.locator('#cr-list li > div:first-child > a').allTextContents();
    const crLocalized = crNames.filter((s) => scriptRe.test(s)).length;
    assert.ok(crLocalized >= crNames.length - 5, `Ghi công ${lang}: chỉ ${crLocalized}/${crNames.length} tên được bản địa hóa`);
  });
}

(async () => {
  const browser = await chromium.launch();
  let failed = 0;
  const run = async ({ name, fn, opts }) => {
    const ctx = await browser.newContext({ viewport: opts.viewport || DESKTOP, locale: opts.locale || 'vi-VN' });
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // Chỉ kiểm mã của site; không phụ thuộc phông chữ và ô bản đồ bên ngoài
    await page.route((u) => !u.href.startsWith(BASE) && u.protocol.startsWith('http'), (r) => r.abort());
    try {
      await fn(page);
      if (!opts.expectErrors) assert.deepEqual(errors, [], 'Lỗi JavaScript');
      console.log(`PASS  ${name}`);
    } catch (e) {
      failed++;
      console.error(`FAIL  ${name}\n      ${String(e.message).split('\n').slice(0, 6).join('\n      ')}`);
    }
    await ctx.close();
  };
  const queue = [...tests];
  await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await run(queue.shift()); }));
  await browser.close();
  console.log(`\n${tests.length - failed}/${tests.length} đạt`);
  process.exit(failed ? 1 : 0);
})();
