/* Run against a static server. Simulate Pages returning 404.html at a nested URL. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = new URL(process.env.DV_BASE_URL || 'http://127.0.0.1:4189/');
const languages = ['en', 'ja', 'ko', 'zh-Hans', 'vi'];

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 780 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', res => {
      if (res.url().startsWith(base.origin) && !res.request().isNavigationRequest() && res.status() >= 400) errors.push(res.url());
    });
    const missing = new URL('/DaoViet/dia-danh/dalat/missing?lang=en', base);
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== base.origin) return route.abort();
      if (url.href === missing.href) return route.fulfill({ path: '404.html', status: 404, contentType: 'text/html' });
      return route.continue({ url: new URL(url.pathname.replace(/^\/DaoViet\//, '') + url.search, base).href });
    });
    assert.equal((await page.goto(missing.href)).status(), 404);
    assert.equal(await page.title(), 'Page not found · Dạo Việt');
    assert.equal(new URL(await page.locator('.brand').evaluate(a => a.href)).pathname, '/DaoViet/index.html');
    await page.evaluate(() => history.replaceState({ stop: 7 }, '', location.href));
    const switcher = page.locator('#dv-language-select');
    for (const language of languages) {
      await switcher.selectOption(language);
      assert.equal(await page.evaluate(() => history.state.stop), 7);
      assert.equal(await page.evaluate(() => document.documentElement.lang), language);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
      assert.equal((await page.locator('h1').innerText()).includes('Trang này'), language === 'vi');
    }
    assert.match(await page.locator('meta[name=description]').getAttribute('content'), /^Đường dẫn/);
    await page.goto(new URL('lienhe.html', base).href);
    const message = page.locator('#contact-message');
    const placeholder = await message.getAttribute('placeholder');
    await message.fill('Đà Lạt');
    for (const language of languages) {
      await switcher.selectOption(language);
      assert.equal(await message.inputValue(), 'Đà Lạt');
      assert.equal(await message.getAttribute('placeholder') === placeholder, language === 'vi');
    }
    assert.equal(await page.locator('form').first().evaluate(f => f.checkValidity()), false);
    // No real mail. Simulate a failure and then a successful retry.
    await page.fill('#contact-name', 'QA');
    await page.fill('#contact-email', 'test@example.invalid');
    await page.selectOption('#contact-type', { index: 1 });
    await page.evaluate(() => {
      window.emailjs = { send: async () => ({ status: 503 }) };
    });
    await page.click('#contact-submit');
    await page.waitForSelector('#contact-status[data-state="error"]');
    assert.equal(await message.inputValue(), 'Đà Lạt');
    const failure = await page.innerText('#contact-status');
    assert.match(failure, /Tạm thời/);
    for (const language of languages) {
      await switcher.selectOption(language);
      assert.equal(await page.innerText('#contact-status') === failure, language === 'vi');
    }
    await page.evaluate(() => {
      window.emailjs = { send: async () => ({ status: 200 }) };
    });
    await page.click('#contact-submit');
    await page.waitForSelector('#contact-status[data-state="success"]');
    assert.equal(await message.inputValue(), '');

    await page.goto(new URL('lap-ke-hoach.html', base).href);
    await page.click('#setup-more summary');
    await page.fill('#start-date', '2027-02-28');
    await page.click('#generate-itinerary');
    await page.waitForSelector('.stop-main');
    const tips = page.locator('.stop-guidance-editorial p').first();
    const originalTip = await tips.textContent();
    assert(originalTip.length > 10);
    await page.locator('[data-stop-time]').first().fill('14:35');
    await page.locator('[data-stop-note]').first().fill('Thiên nhiên');
    await page.evaluate(() => {
      document.querySelectorAll('.stop-guidance-details, #budget-details').forEach(d => { d.open = true; });
      for (const [id, value] of [['datanla-adult-count', '1'], ['datanla-child-count', '0']]) {
        const input = document.getElementById(id);
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    for (const language of languages) {
      await switcher.selectOption(language);
      if (language !== 'vi') await page.waitForFunction(() => !!window.DV_PLACE_CONTENT);
      assert.equal(await tips.textContent() === originalTip, language === 'vi');
      const date = await page.locator('#itinerary-date-label').textContent();
      assert.match(date, /2027/);
      assert.equal(/Bắt đầu|tháng/.test(date), language === 'vi', date);
      assert.match(await page.locator('#print-itinerary').textContent(), /14:35.*Thiên nhiên/);
      assert.equal(await page.locator('[data-stop-time]').first().inputValue(), '14:35');
      assert.equal(await page.locator('[data-stop-note]').first().inputValue(), 'Thiên nhiên');
      assert.equal((await page.locator('.stop-guidance-time').first().textContent()).includes('Gợi ý thời điểm'), language === 'vi');
      for (const selector of ['#datanla-offer', '#datanla-offer-description', '#datanla-price-result']) {
        const text = await page.locator(selector).textContent();
        assert.match(text, /₫/);
        assert.equal(/người lớn|trẻ em|xe trượt|vé tham quan|Thác [13]/i.test(text), language === 'vi', text);
      }

      assert.equal((await page.locator('#measure-route').textContent()).includes('Đo khoảng'), language === 'vi');
      assert.equal((await page.locator('#interest-options').textContent()).includes('Chụp ảnh'), language === 'vi');
      assert.doesNotMatch(await page.locator('main').textContent(), /source-backed|heuristic|Haversine|Prototype/);
    }
    assert.deepEqual(errors, []);
    console.log('PASS nested Pages 404, history, contact fields, expanded planner labels and Vietnamese return');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
