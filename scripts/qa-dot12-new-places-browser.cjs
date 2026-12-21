/* Kiểm thử trình duyệt cho hai địa danh Vũng Tàu mới của đợt 12
 * (Chợ Xóm Lưới, Sun World Vũng Tàu Aqua Adventure).
 *
 * Mở thật trang chi tiết ở cả năm ngôn ngữ, hai bề rộng, rồi kiểm tra: tên, mở bài,
 * điểm khác biệt, gợi ý trải nghiệm, lưu ý chuẩn bị, thông tin và địa chỉ đều đã dịch;
 * không còn câu tiếng Việt trên bản dịch; trích dẫn nguồn và danh sách nguồn cuối trang
 * có thật; trang không tràn ngang, không lỗi JavaScript. Trang danh mục Vũng Tàu phải
 * hiển thị đủ 16 địa danh và bộ lọc theo nhóm trả đúng hai điểm mới.
 *
 * DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=/path/to/chrome node scripts/qa-dot12-new-places-browser.cjs
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { chromium } = require('playwright');

const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const root = path.join(__dirname, '..');

const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'data/place-content.js'), 'utf8'), context, { filename: 'data/place-content.js' });
vm.runInContext(fs.readFileSync(path.join(root, 'data/international-guide.js'), 'utf8'), context, { filename: 'data/international-guide.js' });
const pack = context.window.DV_PLACE_CONTENT;
const intl = context.window.DV_INTERNATIONAL;
const { VUNG_TAU_DATA: data } = require(path.join(root, 'data', 'vung-tau.js'));

const IDS = ['cho-xom-luoi', 'aqua-adventure'];
const langs = ['en', 'zh-Hans', 'ko', 'ja'];
assert.equal(data.places.length, 16, 'Vũng Tàu đủ 16 địa danh');

const places = IDS.map(id => {
  const place = data.places.find(item => item.id === id);
  assert(place, 'thiếu địa danh ' + id);
  /* Trang chi tiết Vũng Tàu chỉ hiển thị mở bài, gợi ý, lưu ý, thông tin và nguồn;
     phần điểm khác biệt, địa chỉ và lý do gợi ý vẫn phải có bản dịch cho danh mục
     và bộ xếp hạng sở thích. */
  const strings = [place.content.introduction, place.content.distinctiveness,
    ...place.content.experiences, ...place.content.preparation,
    ...place.facts.map(fact => fact.text),
    place.location.address.text, place.recommendationReason];
  for (const lang of langs) {
    assert(pack[id] && pack[id][lang], 'thiếu pack dịch ' + id + '/' + lang);
    for (const text of strings) {
      assert(pack[id][lang][text], `thiếu bản dịch ${id}/${lang}: ${text.slice(0, 48)}`);
    }
    assert(intl.places[id][lang][0], 'thiếu tên quốc tế ' + id + '/' + lang);
  }
  return { place, strings };
});

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || undefined,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });
  try {
    for (const width of [320, 390, 1366, 1920]) {
      const browserContext = await browser.newContext({ viewport: { width, height: 900 } });
      try {
        const page = await browserContext.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(String(error)));
        await browserContext.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());

        for (const { place, strings } of places) {
          for (const lang of ['vi', ...langs]) {
            const url = new URL('dia-danh/vung-tau/' + place.id + '.html', base);
            url.searchParams.set('lang', lang);
            await page.goto(url.href, { waitUntil: 'load' });
            const first = lang === 'vi' ? place.content.introduction : pack[place.id][lang][place.content.introduction];
            await page.waitForFunction(text => document.getElementById('detail-intro')?.textContent.includes(text),
              first.slice(0, 60), { timeout: 15000 });

            const snapshot = await page.evaluate(() => ({
              h1: document.getElementById('detail-title')?.textContent.trim() || '',
              intro: document.getElementById('detail-intro')?.textContent.trim() || '',
              experiences: [...document.querySelectorAll('#detail-experiences li')].map(item => item.textContent.trim()),
              notes: [...document.querySelectorAll('#detail-notes li')].map(item => item.textContent.trim()),
              facts: [...document.querySelectorAll('#detail-facts li')].map(item => item.textContent.trim()),
              sourceLinks: [...document.querySelectorAll('#detail-sources a')].map(link => link.getAttribute('href')),
              groupTags: [...document.querySelectorAll('#detail-groups .vt-tag')].map(tag => tag.textContent.trim()),
              imageCount: document.querySelectorAll('#detail-media img, #detail-gallery img').length,
              emptySrcImages: [...document.images].filter(image => !image.getAttribute('src')).length,
              bodyText: document.body.innerText,
              scrollWidth: document.documentElement.scrollWidth,
              clientWidth: document.documentElement.clientWidth
            }));

            const want = text => (lang === 'vi' ? text : pack[place.id][lang][text]);
            /* Tên riêng thương hiệu (Aqua Adventure) giữ nguyên, nên tên hiển thị lấy
               từ bản dịch nếu có, không thì lấy tên trong hướng dẫn quốc tế. */
            const wantName = lang === 'vi' ? place.name : (pack[place.id][lang][place.name] || intl.places[place.id][lang][0]);
            assert.equal(snapshot.h1, wantName, `tên ${place.id}/${lang} @${width}`);
            assert(snapshot.intro.includes(want(place.content.introduction)), `mở bài ${place.id}/${lang} @${width}`);
            for (const item of place.content.experiences) {
              assert(snapshot.experiences.some(text => text.includes(want(item))), `trải nghiệm ${place.id}/${lang} @${width}: ${item.slice(0, 40)}`);
            }
            for (const item of place.content.preparation) {
              assert(snapshot.notes.some(text => text.includes(want(item))), `lưu ý ${place.id}/${lang} @${width}: ${item.slice(0, 40)}`);
            }
            for (const fact of place.facts.filter(item => item.kind === 'source_fact')) {
              assert(snapshot.facts.some(text => text.includes(want(fact.text))), `thông tin ${place.id}/${lang} @${width}: ${fact.text.slice(0, 40)}`);
            }
            for (const sourceId of place.sources) {
              const record = data.sources.find(source => source.id === sourceId);
              assert(snapshot.sourceLinks.includes(record.url), `liên kết nguồn ${sourceId} ${place.id}/${lang} @${width}`);
            }
            assert.equal(snapshot.groupTags.length, place.groupIds.length, `nhãn nhóm ${place.id}/${lang} @${width}`);
            assert.equal(snapshot.imageCount, place.media.length, `số ảnh ${place.id}/${lang} @${width}`);
            assert.equal(snapshot.emptySrcImages, 0, `ảnh thiếu src ${place.id}/${lang} @${width}`);

            if (lang !== 'vi') {
              for (const text of strings) {
                assert(!snapshot.bodyText.includes(text), `còn câu tiếng Việt ${place.id}/${lang} @${width}: ${text.slice(0, 40)}`);
              }
            }
            assert(snapshot.scrollWidth <= snapshot.clientWidth + 1, `tràn ngang ${place.id}/${lang} @${width}`);
          }
        }

        /* Danh mục Vũng Tàu: đủ 16 thẻ và lọc theo nhóm trả đúng điểm mới. */
        await page.goto(new URL('vung-tau.html', base).href, { waitUntil: 'load' });
        await page.waitForFunction(() => document.querySelectorAll('#place-list article').length === 16, null, { timeout: 15000 });
        for (const [group, id] of [['am-thuc-doi-song', 'cho-xom-luoi'], ['vui-choi-giai-tri', 'aqua-adventure']]) {
          await page.goto(new URL('vung-tau.html?nhom=' + group, base).href, { waitUntil: 'load' });
          await page.waitForSelector(`article#diem-${id}`, { timeout: 15000 });
          const count = await page.evaluate(() => document.querySelectorAll('#place-list article').length);
          assert(count >= 1 && count < 16, `lọc nhóm ${group} thu hẹp danh sách @${width}`);
        }
        await page.goto(new URL('index.html?lang=vi', base).href, { waitUntil: 'load' });
        const heroCount = await page.evaluate(() => document.getElementById('hero-place-count')?.textContent.trim());
        assert.equal(heroCount, '38', `trang chủ ghi tổng 38 địa danh @${width}`);
        const regionMeta = await page.evaluate(() => [...document.querySelectorAll('.journey-meta')].map(node => node.textContent.trim()));
        assert(regionMeta.includes('16 địa danh · 5 nhóm trải nghiệm'), `trang chủ ghi Vũng Tàu 16 địa danh @${width}`);
        assert(regionMeta.includes('22 địa danh · 4 nhóm trải nghiệm'), `trang chủ ghi Đà Lạt 22 địa danh @${width}`);

        assert.deepEqual(errors, [], `lỗi JavaScript @${width}`);
      } finally {
        await browserContext.close();
      }
    }
    console.log('PASS: hai địa danh mới (Chợ Xóm Lưới, Aqua Adventure) đủ 5 ngôn ngữ ở 320/390/1366/1920 px: tên, mở bài, gợi ý, lưu ý, thông tin, địa chỉ và nguồn đều dịch đúng, không lọt câu tiếng Việt, không ảnh thiếu nguồn, không tràn ngang, không lỗi JavaScript; danh mục Vũng Tàu 16 thẻ và lọc nhóm đúng.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
