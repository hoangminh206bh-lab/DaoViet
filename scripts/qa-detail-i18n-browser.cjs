/* Kiểm thử trình duyệt cho trang chi tiết mới "Cà phê Tùng" (nhóm Ẩm thực và chợ đêm).
 *
 * Mở thật trang dia-danh/dalat/ca-phe-tung.html ở cả năm ngôn ngữ, hai bề rộng,
 * rồi kiểm tra: tên trang, dòng dẫn, ba dòng thông tin nhanh, tiêu đề/mục nội dung,
 * chú thích ảnh và gợi ý trải nghiệm đều đã dịch; câu gốc tiếng Việt không còn lọt
 * vào trang ở en/zh-Hans/ko/ja; khối "Nguồn ảnh & giấy phép" ghi đúng Diane Selwyn,
 * CC BY-SA 3.0, liên kết giấy phép và liên kết nguồn Commons; khối nguồn tham khảo
 * giữ hai liên kết đã đối chiếu; ảnh tư liệu 2011 tải được; liên kết quay lại danh
 * mục Đà Lạt dùng cho địa danh không có cảnh 3D; không có lỗi JavaScript và không
 * tràn ngang.
 *
 * DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=/path/to/chrome node scripts/qa-detail-i18n-browser.cjs
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { chromium } = require('playwright');

const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const root = path.join(__dirname, '..');

function loadWindowFile(relative) {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(root, relative), 'utf8'), context, { filename: relative });
  return context.window;
}

const place = loadWindowFile('data/dalat.js').DA_LAT_DETAILS.find(entry => entry.id === 'ca-phe-tung');
assert(place, 'Cà phê Tùng phải có trong data/dalat.js');
const translations = loadWindowFile('data/place-content.js').DV_PLACE_CONTENT['ca-phe-tung'];
const i18nContext = { window: {} };
vm.createContext(i18nContext);
for (const file of ['data/i18n-strings.js', 'data/i18n-pages.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), i18nContext, { filename: file });
}
const pageStrings = i18nContext.window.DV_I18N_STRINGS.strings;
const langs = ['en', 'zh-Hans', 'ko', 'ja'];
for (const lang of langs) {
  assert(translations[lang], 'thiếu bản dịch ' + lang);
}
const expected = lang => ({
  name: lang === 'vi' ? place.name : translations[lang][place.name],
  lead: lang === 'vi' ? place.lead : translations[lang][place.lead],
  category: lang === 'vi' ? place.category : pageStrings[lang][place.category],
  caption: lang === 'vi' ? place.imageCaption : translations[lang][place.imageCaption],
  alt: lang === 'vi' ? place.imageAlt : translations[lang][place.imageAlt],
  note: lang === 'vi' ? place.experienceNote : translations[lang][place.experienceNote],
  section: lang === 'vi' ? place.sections[0].text : translations[lang][place.sections[0].text],
  facts: Array.from(place.facts, fact => (lang === 'vi' ? fact : translations[lang][fact]))
});

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || undefined,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });
  try {
    for (const width of [390, 1366]) {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      try {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(String(error)));
        await context.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());

        for (const lang of ['vi', ...langs]) {
          const url = new URL('dia-danh/dalat/ca-phe-tung.html', base);
          if (lang !== 'vi') url.searchParams.set('lang', lang);
          await page.goto(url.href, { waitUntil: 'load' });
          const want = expected(lang);
          try {
            await page.waitForFunction(name => {
              const heading = document.querySelector('h1');
              return heading && heading.textContent.trim() === name;
            }, want.name, { timeout: 15000 });
          } catch (error) {
            const seen = await page.evaluate(() => [...document.querySelectorAll('h1')].map(h => h.textContent.trim()));
            throw new Error(`${lang} @${width}: h1 không khớp "${want.name}" — thấy ${JSON.stringify(seen)}`);
          }

          const snapshot = await page.evaluate(() => {
            const text = selector => (document.querySelector(selector)?.textContent || '').trim();
            const credits = document.querySelector('.dv-footer-credits');
            const sources = document.querySelector('.dv-footer-sources');
            const image = document.querySelector('.dv-detail-image img');
            return {
              heading: text('h1'),
              category: text('.dv-detail-eyebrow'),
              lede: text('.dv-detail-lede'),
              facts: [...document.querySelectorAll('.quick-facts li')].map(li => li.textContent.trim()),
              caption: text('.dv-detail-image figcaption'),
              alt: image ? image.getAttribute('alt') : null,
              creditText: credits ? credits.textContent.replace(/\s+/g, ' ').trim() : '',
              creditLinks: credits ? [...credits.querySelectorAll('a')].map(a => a.getAttribute('href')) : [],
              sourceLinks: sources ? [...sources.querySelectorAll('a')].map(a => a.getAttribute('href')) : [],
              imageSrc: image ? image.getAttribute('src') : '',
              imageLoaded: image ? image.naturalWidth : 0,
              bodyText: document.body.innerText,
              scrollWidth: document.documentElement.scrollWidth,
              clientWidth: document.documentElement.clientWidth,
              catalogLink: [...document.querySelectorAll('.dv-detail-links a')].map(a => a.getAttribute('href'))
            };
          });

          assert.equal(snapshot.heading, want.name, `h1 ${lang} @${width}`);
          assert.equal(snapshot.category, want.category, `nhãn nhóm ${lang} @${width}`);
          assert.equal(snapshot.lede, want.lead, `dòng dẫn ${lang} @${width}`);
          assert.deepEqual(snapshot.facts, want.facts, `thông tin nhanh ${lang} @${width}`);
          assert.equal(snapshot.caption, want.caption, `chú thích ảnh ${lang} @${width}`);
          assert.equal(snapshot.alt, want.alt, `alt ảnh ${lang} @${width}`);
          assert(snapshot.bodyText.includes(want.note), `gợi ý trải nghiệm ${lang} @${width}`);
          assert(snapshot.bodyText.includes(want.section), `nội dung mục 1 ${lang} @${width}`);

          // Ảnh tư liệu 2011 phải tải được và là tệp WebP đã cấp quyền.
          assert.match(snapshot.imageSrc, /images\/detail-photos\/ca-phe-tung-2011\.webp$/, `src ảnh ${lang} @${width}`);
          assert(snapshot.imageLoaded >= 1000, `ảnh tải được ${lang} @${width} (${snapshot.imageLoaded})`);

          // Ghi công: tác giả, giấy phép, liên kết nguồn và liên kết giấy phép.
          assert.match(snapshot.creditText, /Diane Selwyn/, `tác giả ${lang} @${width}`);
          assert.match(snapshot.creditText, /CC BY-SA 3\.0/, `giấy phép ${lang} @${width}`);
          assert(snapshot.creditLinks.some(href => href === place.imageCredit.licenseUrl), `liên kết giấy phép ${lang} @${width}`);
          assert(snapshot.creditLinks.some(href => href === place.imageCredit.sourceUrl), `liên kết nguồn ảnh ${lang} @${width}`);
          assert(snapshot.creditText.includes(place.imageCredit.author), `tên tác giả đầy đủ ${lang} @${width}`);

          // Hai nguồn tham khảo đã đối chiếu vẫn hiện trong khối nguồn.
          const sourceUrls = place.sections[2].sources.map(source => source.url);
          for (const href of sourceUrls) {
            assert(snapshot.sourceLinks.includes(href), `nguồn tham khảo ${href} ${lang} @${width}`);
          }

          // Địa danh không thuộc tour 3D: liên kết phải quay về danh mục Đà Lạt.
          assert(snapshot.catalogLink.includes('dalat.html#dia-danh'), `liên kết danh mục ${lang} @${width}`);

          // Câu gốc tiếng Việt không lọt vào bản dịch.
          if (lang !== 'vi') {
            for (const source of [place.lead, place.experienceNote, place.sections[0].text, place.sections[1].text, place.imageCaption]) {
              assert(!snapshot.bodyText.includes(source), `còn câu tiếng Việt ở ${lang} @${width}: ${source.slice(0, 40)}`);
            }
            assert(!/Ảnh tư liệu năm 2011, Cà phê Tùng\./.test(snapshot.bodyText), `chú thích tiếng Việt còn ở ${lang} @${width}`);
          } else {
            assert.match(snapshot.caption, /Ảnh tư liệu năm 2011/, `chú thích tiếng Việt phải ghi rõ mốc 2011 @${width}`);
          }

          assert(snapshot.scrollWidth <= snapshot.clientWidth + 1, `tràn ngang ${lang} @${width}: ${snapshot.scrollWidth} > ${snapshot.clientWidth}`);
        }

        assert.deepEqual(errors, [], `lỗi JavaScript @${width}`);
      } finally {
        await context.close();
      }
    }
    console.log('PASS: trang Cà phê Tùng dịch đủ 5 ngôn ngữ, ghi công ảnh tư liệu 2011 (Diane Selwyn, CC BY-SA 3.0), giữ nguồn tham khảo, ảnh tải được, không tràn ngang, không lỗi JavaScript.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
