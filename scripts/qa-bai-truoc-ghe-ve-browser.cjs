/* Kiểm thử trình duyệt cho gợi ý biên tập "Buổi sớm nhìn ghe về" ở trang Bãi Trước.
 *
 * Mở thật dia-danh/vung-tau/bai-truoc.html ở cả năm ngôn ngữ, hai bề rộng, rồi kiểm tra:
 * gợi ý mới nằm trong mục "Gợi ý trải nghiệm từ Dạo Việt", câu lưu ý quan sát nằm trong
 * "Lưu ý chuẩn bị", và thông tin nguồn SGGP nằm trong "Tìm hiểu thêm" kèm trích dẫn liên
 * kết tới bài báo; cả ba đều đã dịch và không còn câu tiếng Việt trên bản dịch.
 * Đồng thời chốt phạm vi: ảnh chính vẫn là bai-truoc-2022.webp, không thêm ảnh nào vào
 * thư viện, dữ liệu vẫn 14 địa danh Vũng Tàu với hai ảnh đã duyệt, và trang không tràn
 * ngang hay lỗi JavaScript.
 *
 * DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=/path/to/chrome node scripts/qa-bai-truoc-ghe-ve-browser.cjs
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
const translations = context.window.DV_PLACE_CONTENT['bai-truoc'];
const vungTauModule = require(path.join(root, 'data', 'vung-tau.js'));
const data = vungTauModule.VUNG_TAU_DATA || vungTauModule;
const place = data.places.find(entry => entry.id === 'bai-truoc');

const suggestion = place.content.experiences[place.content.experiences.length - 1];
const caution = place.content.preparation[place.content.preparation.length - 1];
const sourceFact = place.facts[place.facts.length - 1];
const sourceRecord = data.sources.find(source => source.id === 'sggp_bai_truoc_ghe_ve_2026');

// Bất biến phạm vi: không ID mới, không ảnh mới, không đổi ảnh chính.
assert.equal(data.places.length, 14, 'Vũng Tàu vẫn 14 địa danh');
assert.deepEqual(Array.from(place.media, item => item.file),
  ['images/vung-tau/bai-truoc-2022.webp', 'images/vung-tau/bai-truoc-tu-lieu.webp'],
  'Bãi Trước giữ đúng hai ảnh đã duyệt, ảnh chính không đổi');
assert.equal(place.media.filter(item => item.role === 'primary').length, 1, 'đúng một ảnh chính');
assert(sourceRecord, 'thiếu bản ghi nguồn SGGP');
assert(/sggp\.org\.vn/.test(sourceRecord.url), 'nguồn SGGP phải trỏ về sggp.org.vn');

const langs = ['en', 'zh-Hans', 'ko', 'ja'];
for (const lang of langs) {
  for (const text of [suggestion, caution, sourceFact.text]) {
    assert(translations[lang] && translations[lang][text], `thiếu bản dịch ${lang}: ${text.slice(0, 40)}`);
  }
}
const expected = lang => (lang === 'vi'
  ? { suggestion, caution, fact: sourceFact.text }
  : { suggestion: translations[lang][suggestion], caution: translations[lang][caution], fact: translations[lang][sourceFact.text] });

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || undefined,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });
  try {
    for (const width of [390, 1366]) {
      const browserContext = await browser.newContext({ viewport: { width, height: 900 } });
      try {
        const page = await browserContext.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(String(error)));
        await browserContext.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());

        for (const lang of ['vi', ...langs]) {
          const url = new URL('dia-danh/vung-tau/bai-truoc.html', base);
          if (lang !== 'vi') url.searchParams.set('lang', lang);
          await page.goto(url.href, { waitUntil: 'load' });
          const want = expected(lang);
          await page.waitForFunction(text => [...document.querySelectorAll('#detail-experiences li')]
            .some(item => item.textContent.includes(text)), want.suggestion, { timeout: 15000 });

          const snapshot = await page.evaluate(() => ({
            experiences: [...document.querySelectorAll('#detail-experiences li')].map(item => item.textContent.trim()),
            notes: [...document.querySelectorAll('#detail-notes li')].map(item => item.textContent.trim()),
            facts: [...document.querySelectorAll('#detail-facts li')].map(item => ({
              text: item.textContent.trim(),
              links: [...item.querySelectorAll('a')].map(link => link.getAttribute('href'))
            })),
            sourceLinks: [...document.querySelectorAll('#detail-sources a')].map(link => link.getAttribute('href')),
            primaryImage: document.querySelector('#detail-media img')?.getAttribute('src') || '',
            gallery: [...document.querySelectorAll('#detail-gallery img')].map(image => image.getAttribute('src')),
            bodyText: document.body.innerText,
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth: document.documentElement.clientWidth
          }));

          assert(snapshot.experiences.some(item => item.includes(want.suggestion)), `gợi ý buổi sớm ${lang} @${width}`);
          assert(snapshot.notes.some(item => item.includes(want.caution)), `lưu ý quan sát ${lang} @${width}`);
          const fact = snapshot.facts.find(item => item.text.includes(want.fact));
          assert(fact, `thông tin nguồn SGGP ${lang} @${width}`);
          assert(fact.links.some(href => href.endsWith('#nguon-sggp_bai_truoc_ghe_ve_2026')), `trích dẫn SGGP ${lang} @${width}`);
          assert(snapshot.sourceLinks.includes(sourceRecord.url), `liên kết nguồn SGGP ${lang} @${width}`);

          assert.equal(snapshot.primaryImage, place.media[0].file, `ảnh chính không đổi ${lang} @${width}`);
          assert.equal(snapshot.gallery.length, 1, `không thêm ảnh vào thư viện ${lang} @${width}`);

          if (lang !== 'vi') {
            for (const source of [suggestion, caution, sourceFact.text]) {
              assert(!snapshot.bodyText.includes(source), `còn câu tiếng Việt ở ${lang} @${width}: ${source.slice(0, 40)}`);
            }
          }
          assert(snapshot.scrollWidth <= snapshot.clientWidth + 1, `tràn ngang ${lang} @${width}`);
        }
        assert.deepEqual(errors, [], `lỗi JavaScript @${width}`);
      } finally {
        await browserContext.close();
      }
    }
    console.log('PASS: gợi ý "Buổi sớm nhìn ghe về" ở Bãi Trước dịch đủ 5 ngôn ngữ, có trích dẫn SGGP, giữ ảnh chính và 14 địa danh Vũng Tàu, không tràn ngang, không lỗi JavaScript.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
