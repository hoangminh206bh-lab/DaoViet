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
      const storageKey = 'dao-viet.trip-planner.v1';
      const read = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), storageKey);
      await page.click('#setup-more summary');
      await page.fill('#trip-name', 'Weekend');
      await page.fill('#start-date', '2027-02-28');
      await page.fill('#origin', 'PRIVATE-ORIGIN');
      await page.fill('[data-stop-time]', '09:15');
      await page.fill('[data-stop-note]', 'PRIVATE-STOP');
      await page.selectOption('.stop-schedule select', '1');
      await page.click('.move-day');
      await page.fill('#day-note', 'PRIVATE-DAY');
      await page.reload();
      const trip = (await read()).draft;
      assert.equal(trip.days[0].stops.length, 0);
      assert.equal(trip.days[1].stops[0].key, place);
      assert.equal(trip.days[1].note, 'PRIVATE-DAY');
      assert.equal(await page.inputValue('[data-stop-time]'), '09:15');
      await page.click('#save-trip');
      const savedId = (await read()).trips[0].id;
      await page.fill('[data-stop-time]', '10:30');
      await page.selectOption('#saved-trips', savedId);
      await page.click('#open-trip');
      assert.equal(await page.inputValue('[data-stop-time]'), '09:15');
      await page.click('#share-plan');
      const preview = page.locator('#share-preview');
      assert.match(await preview.textContent(), /2027-03-01/);
      assert.match(await preview.textContent(), /09:15/);
      assert.doesNotMatch(await preview.textContent(), /PRIVATE/);
      await page.check('#share-notes');
      assert.match(await preview.textContent(), /PRIVATE-STOP/);
      assert.match(await preview.textContent(), /PRIVATE-DAY/);
      assert.doesNotMatch(await preview.textContent(), /PRIVATE-ORIGIN/);
      await page.evaluate(() => Object.defineProperty(navigator, 'share', {
        value: data => { window.sharedSummary = data; }
      }));
      await page.click('#native-share');
      assert.equal(await page.evaluate(() => window.sharedSummary.text), await preview.textContent());
      await page.keyboard.press('Escape');
      await page.click('#share-plan');
      assert.doesNotMatch(await preview.textContent(), /PRIVATE/);
      await page.keyboard.press('Escape');
      assert.doesNotMatch(page.url(), /PRIVATE/);
      const [download] = await Promise.all([page.waitForEvent('download'), page.click('#export-plan')]);
      const data = JSON.parse(require('node:fs').readFileSync(await download.path(), 'utf8'));
      assert.equal(data.trip.days[1].stops[0].time, '09:15');
      assert.equal(data.trip.days[1].stops[0].note, 'PRIVATE-STOP');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      page.on('dialog', dialog => dialog.accept());
      await page.click('#delete-trip');
      assert.equal((await read()).trips.length, 0);
      await page.click('[data-action=remove-stop]');
      await page.reload();
      assert.equal(await page.locator('.stop-main').count(), 0);
      await page.click('#generate-itinerary');
      await page.locator('[data-stop-time]').first().fill('08:35');
      await page.click('#generate-itinerary');
      assert.equal(await page.locator('[data-stop-time]').first().inputValue(), '08:35');
      await page.locator('[data-action=move-down]').first().click();
      assert.equal(await page.locator('[data-stop-time]').nth(1).inputValue(), '08:35');
      const seed = async value => {
        await page.evaluate(([k,v]) => localStorage.setItem(k,v), [storageKey,value]);
        await page.reload();
      };
      await page.waitForTimeout(300);
      await seed(JSON.stringify({ version: 1, trips: [], draft: {
        startDate: '2027-02-30', days: [{ stops: [{ key: place, note: 'legacy', time: '25:70' }, null, { key: place }] }]
      } }));
      assert.equal(await page.inputValue('#start-date'), '');
      assert.equal(await page.inputValue('[data-stop-note]'), 'legacy');
      assert.equal(await page.inputValue('[data-stop-time]'), '');
      await seed('{broken');
      await page.fill('#day-note', 'temporary');
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(k => localStorage.getItem(k), storageKey), '{broken');
      assert.deepEqual(errors, []);
      console.log('PASS move, time, reload, save/open/delete, private preview, mock share, JSON, legacy/corrupt storage', width);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
