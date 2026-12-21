const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined, args: ['--no-sandbox'] });
  try {
    for (const width of [320, 768, 1366]) {
      const page = await browser.newPage({ viewport: { width, height: 860 }, reducedMotion: 'reduce' });
      page.setDefaultTimeout(7000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
      await page.goto(base + 'dalat.html');
      const find = page.locator('#place-search');
      await find.fill('zzzzzz');
      assert.equal(await page.locator('#place-list .vt-card').count(), 0);
      assert.ok(await page.locator('#group-tour').isHidden());
      await find.fill('xuan huong');
      assert.match(await page.locator('#group-tour').getAttribute('href'), /#lm-1$/);
      await find.fill('Long Đỉnh');
      assert.ok(await page.locator('#group-tour').isHidden());
      const sea = base + 'vung-tau.html';
      for (const param of ['nhom', 'group']) {
        await page.goto(sea + '?' + param + '=am-thuc-doi-song');
        assert.ok(await page.locator('#diem-cho-xom-luoi').isVisible());
        assert.equal(await page.locator('#diem-bai-sau').count(), 0);
        assert.ok(await page.locator('.pmap-no-pins').isVisible());
        assert.doesNotMatch(await page.locator('.pmap-panel h3').textContent(), /Bãi Sau/);
        await page.click('.vt-filter[data-group="all"]');
        assert.equal(new URL(page.url()).search, '');
        assert.equal(await page.locator('.vt-card').count(), 16);
      }
      // An explicit location must override stale session filters.
      await page.goto(sea + '?place=bai-sau#ban-do');
      assert.match(await page.locator('.pmap-panel h3').textContent(), /Bãi Sau/);
      assert.match(await page.locator('.pmap-thumb').getAttribute('alt'), /Bãi Sau/);
      const pins = new Set();
      for (const view of await page.locator('.pmap-view').all()) {
        await view.click();
        await page.waitForFunction(() => document.querySelector('.pmap-photo').naturalWidth > 0 && document.querySelector('.pmap-pin'));
        for (const pin of await page.locator('.pmap-pin').all()) {
          const id = await pin.getAttribute('data-place');
          pins.add(id);
          await page.evaluate(id => window.DV_PHOTO_MAP.select(id, { focusScene: true }), id);
          const box = await pin.boundingBox();
          const stage = await page.locator('.pmap-stage').boundingBox();
          assert.ok(box && box.y >= stage.y - 1, id + ' clipped at top');
          assert.ok((await page.locator('.pmap-panel h3').textContent()).trim().length);
          const thumb = page.locator('.pmap-panel img');
          assert.ok(await thumb.evaluate((image, id) => {
            const place = window.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA.places.find(p => p.id === id);
            return place.media.some(m => m.file === image.getAttribute('src') && m.rightsStatus === 'approved');
          }, id), id);
          await page.click('#pmap-reset');
        }
      }
      assert.equal(pins.size, 7);
      await page.route('**/images/photo-map/bai-sau-flycam.webp', r => r.abort());
      await page.goto(sea + '?view=0#ban-do');
      await page.locator('.pmap-error').waitFor();
      assert.equal(await page.locator('.pmap-pin').count(), 0);
      assert.equal(await page.locator('.vt-card').count(), 16);
      assert.deepEqual(errors, []);
      await page.close();
      console.log('PASS search, aliases, stale filter, all scenes, seven panels, image failure', width);
    }
    for (const failure of ['no-script', 'missing-data']) {
      const page = await browser.newPage({ javaScriptEnabled: failure !== 'no-script', viewport:{width:320,height:780} });
      await page.route('**/*', route => {
        const url = route.request().url();
        return !url.startsWith(base) || /\/data\/(dalat|vung-tau)\.js/.test(url) ? route.abort() : route.continue();
      });
      for (const [region,count] of [['dalat',23],['vung-tau',16]]) {
        await page.goto(base + region + '.html');
        const links = page.locator('#place-list a');
        assert.doesNotMatch(await page.innerText('#places-title'), /Đang tải/);
        assert.equal(await links.count(), count);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
        assert.equal(await page.locator('#place-search').isVisible(),false);
        assert.equal(await page.locator('#total-count').textContent(), String(count));
        const urls=await links.evaluateAll(els=>els.map(el=>el.href));
        assert.equal(new Set(urls).size, count);
        assert(urls.every(s=>s.startsWith(base+'dia-danh/'+region+'/')));
        const first = await links.first().textContent();
        const response = await page.goto(urls[0]);
        assert.equal(response.status(), 200);
        assert.equal(await page.locator('h1:visible').textContent(), first);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
      }
      await page.close();
      console.log('PASS regional links and static detail', failure);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
