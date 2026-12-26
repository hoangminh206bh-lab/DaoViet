/* Kiểm thử trình duyệt: đường dẫn trang chi tiết cũ (dia-danh/<vùng>/<id>.html) phải đưa khách
 * sang trang mới dia-danh.html?id=<id>, giữ ngôn ngữ, và trang mới của "Cà phê Tùng" dịch đủ
 * 5 ngôn ngữ, ghi công ảnh tư liệu 2011, không tràn ngang, không lỗi JavaScript.
 * Chạy: DV_BASE_URL=http://127.0.0.1:4189/ node scripts/qa-detail-i18n-browser.cjs
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const index = new Map(JSON.parse(read('data/index.json')).map((p) => [p.id, p]));
const place = JSON.parse(read('data/places/ca-phe-tung.json'));

// 1. Mọi trang cũ trỏ đúng địa danh của mình và không còn nằm trong sitemap.
const oldPages = ['dalat', 'vung-tau', 'ha-giang', 'phan-thiet'].flatMap((dir) =>
  fs.readdirSync(path.join(root, 'dia-danh', dir)).filter((f) => f.endsWith('.html')).map((f) => `dia-danh/${dir}/${f}`));
assert.equal(oldPages.length, 77, 'phải còn đủ 77 đường dẫn cũ');
for (const page of oldPages) {
  const id = path.basename(page, '.html');
  assert(index.has(id), `${page}: không có địa danh ${id}`);
  const html = read(page);
  assert(html.includes(`data-route="/dia-danh/${id}"`), `${page}: sai đích chuyển trang`);
  assert(html.includes(`href="../../dia-danh.html?id=${id}"`), `${page}: thiếu liên kết dự phòng`);
}
assert.doesNotMatch(read('sitemap.xml'), /\/dia-danh\//, 'sitemap còn đường dẫn cũ');

// 2. Trang mới, mở từ đường dẫn cũ, ở đủ 5 ngôn ngữ và 2 bề rộng.
const langs = ['vi', 'en', 'zh-Hans', 'ko', 'ja'];
const tr = (lang, s) => (lang === 'vi' ? s : place.trMap[lang]?.[s]);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const check = async (width, lang) => {
    const at = `${lang} @${width}`;
    const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'vi-VN' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await context.route((u) => !u.href.startsWith(base) && u.protocol.startsWith('http'), (r) => r.abort());
    await page.goto(`${base}dia-danh/dalat/ca-phe-tung.html${lang === 'vi' ? '' : `?lang=${lang}`}`);
    await page.waitForURL(/\/dia-danh\.html\?.*id=ca-phe-tung/, { timeout: 15000 });
    const name = lang === 'vi' ? place.name : place.nm[lang];
    await page.waitForFunction((n) => document.querySelector('h1')?.textContent.trim() === n, name, { timeout: 15000 });
    for (const [what, s] of [['mở đầu', place.intro], ['lý do nên ghé', place.pick]]) {
      const want = tr(lang, s);
      assert(want, `${at}: thiếu bản dịch ${what}`);
      // Chữ cái đầu có thể đứng riêng để trang trí, nên so phần sau.
      await page.waitForFunction((x) => document.querySelector('main').innerText.replace(/\s+/g, ' ').includes(x),
        want.slice(1, 60).replace(/\s+/g, ' ').trim(), { timeout: 15000 }).catch(() => assert.fail(`${at}: không thấy ${what}`));
    }
    const credits = page.locator('#dv-photo-credits details');
    await credits.evaluate((d) => { d.open = true; });
    await page.waitForFunction(() => /Diane Selwyn/.test(document.querySelector('#dv-photo-credits')?.textContent || ''), null, { timeout: 15000 });
    assert.match(await credits.textContent(), /CC BY-SA 3\.0/, `${at}: giấy phép`);
    const links = await credits.locator('a').evaluateAll((a) => a.map((x) => x.href));
    assert(links.includes(place.image.licenseUrl) && links.includes(place.image.sourceUrl), `${at}: liên kết nguồn và giấy phép`);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), `${at}: tràn ngang`);
    assert.deepEqual(errors, [], `${at}: lỗi JavaScript`);
    await context.close();
  };
  try {
    const jobs = [390, 1366].flatMap((w) => langs.map((l) => [w, l]));
    await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await check(...jobs.shift()); }));
    console.log('PASS: 77 đường dẫn cũ dẫn sang trang mới; Cà phê Tùng dịch đủ 5 ngôn ngữ, ghi công ảnh (Diane Selwyn, CC BY-SA 3.0), không tràn ngang, không lỗi JavaScript.');
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
