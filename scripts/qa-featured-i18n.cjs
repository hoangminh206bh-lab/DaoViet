/* Browser regression: lazy-rendered homepage featured CTA, all languages.
 * DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=/path/to/chrome node scripts/qa-featured-i18n.cjs
 */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const labels = { vi: 'Khám phá', en: 'Explore', ja: '見てまわる', ko: '둘러보기', 'zh-Hans': '探索' };
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    for (const width of [320, 390, 1366]) {
      const context = await browser.newContext({ viewport: { width, height: 844 } });
      try {
        const page = await context.newPage();
        await context.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
        async function check(lang) {
          const expected = labels[lang] + ' →';
          await page.waitForFunction(({ expected }) => {
            const ctas = [...document.querySelectorAll('#featured-grid .dv-featured-card .region-stats')];
            return ctas.length === 4 && ctas.every(el => el.textContent.trim() === expected &&
              el.querySelector('span[aria-hidden="true"]')?.textContent === '→');
          }, { expected }, { timeout: 15000 });
          const texts = await page.locator('#featured-grid .dv-featured-card .region-stats').allTextContents();
          assert.deepEqual(texts.map(x => x.trim()), Array(4).fill(expected), lang + ' @' + width);
        }
        for (const lang of Object.keys(labels)) {
          await page.goto(new URL('index.html?lang=' + lang, base).href);
          await page.locator('#featured-grid').scrollIntoViewIfNeeded();
          await check(lang);
          await page.locator('#dv-language-select').selectOption('vi');
          await check('vi');
        }
        // Language changes after lazy rendering, without a page reload.
        for (const lang of ['en', 'ja', 'ko', 'zh-Hans', 'vi']) {
          await page.locator('#dv-language-select').selectOption(lang);
          await check(lang);
        }
        console.log('PASS all 5 featured CTA languages, URL and in-place switch @' + width);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
