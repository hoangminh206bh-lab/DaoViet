/* Browser regression for broad interest combinations and local-only itinerary edits. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined, args: ['--no-sandbox'] });
  try {
    for (const width of [360, 1366]) {
      const page = await browser.newPage({ viewport: { width, height: 850 }, reducedMotion: 'reduce' });
      page.setDefaultTimeout(7000);
      await page.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + 'index.html?lang=vi');
      const choices = page.locator('#interest-choices button');
      assert.equal(await choices.count(), 7);
      for (const chip of await choices.all()) await chip.click();
      await page.click('#personalization-submit');
      const results = page.locator('#recommendation-grid');
      await results.locator('.personal-tier-more').waitFor();
      assert.match(await results.locator('.personal-tier-title').first().textContent(), /Chưa có nơi nào/);
      assert.equal(await results.locator('.personal-card:visible').count(), 6);
      assert.doesNotMatch(await page.locator('#results-message').textContent(), /mã vùng/);
      await results.locator('.personal-tier-more').click();
      assert.equal(await results.locator('.personal-card:visible').count(), 39);
      const card = results.locator('.personal-card').last();
      const place = await card.getAttribute('data-place-key');
      assert.equal(new URL(await card.locator('.personal-plan').evaluate(a => a.href)).searchParams.get('add'), place);
      await card.locator('.personal-plan').click();
      await page.locator('#stops-list .stop-main').waitFor();
      assert.deepEqual(errors, []);
      console.log('PASS recommendations and add to plan', width);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
