/* Kiểm thử trình duyệt cho ba địa danh mới của đợt 12
 * (Chợ Xóm Lưới, Sun World Vũng Tàu Aqua Adventure ở Vũng Tàu; Bảo tàng Trà Long Đỉnh ở Đà Lạt).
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
const dalatContext = { window: {} };
vm.createContext(dalatContext);
vm.runInContext(fs.readFileSync(path.join(root, 'data/dalat.js'), 'utf8'), dalatContext, { filename: 'data/dalat.js' });
const longDinh = dalatContext.window.DA_LAT_DETAILS.find(place => place.id === 'bao-tang-tra-long-dinh');
assert(longDinh, 'Đà Lạt phải có Bảo tàng Trà Long Đỉnh');
const PHOTO_LABELS = {
  en: 'See the photo at its source', 'zh-Hans': '在原出处查看照片',
  ko: '원문에서 사진 보기', ja: '元のページで写真を見る'
};
const longDinhStrings = [longDinh.name, longDinh.category, longDinh.subtitle, longDinh.lead,
  longDinh.recommendationReason, longDinh.experienceNote, ...longDinh.facts,
  ...longDinh.sections.filter(section => section.kind !== 'sources').flatMap(section => [section.title, section.text]),
  longDinh.photoReference.title];
for (const lang of langs) {
  assert(pack['bao-tang-tra-long-dinh'] && pack['bao-tang-tra-long-dinh'][lang], 'thiếu pack dịch Long Đỉnh/' + lang);
  for (const text of longDinhStrings) {
    assert(pack['bao-tang-tra-long-dinh'][lang][text], `thiếu bản dịch Long Đỉnh/${lang}: ` + text.slice(0, 48));
  }
}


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
        assert.equal(heroCount, '77', `trang chủ ghi tổng 77 địa danh @${width}`);
        const regionMeta = await page.evaluate(() => [...document.querySelectorAll('.journey-meta')].map(node => node.textContent.trim()));
        assert(regionMeta.includes('16 địa danh · 5 nhóm trải nghiệm'), `trang chủ ghi Vũng Tàu 16 địa danh @${width}`);
        assert(regionMeta.includes('23 địa danh · 4 nhóm trải nghiệm'), `trang chủ ghi Đà Lạt 23 địa danh @${width}`);

        /* Đà Lạt: Bảo tàng Trà Long Đỉnh phải đủ năm ngôn ngữ, có dòng dẫn ảnh gốc và không có <img> rỗng. */
        for (const lang of ['vi', ...langs]) {
          const url = new URL('dia-danh/dalat/bao-tang-tra-long-dinh.html', base);
          url.searchParams.set('lang', lang);
          await page.goto(url.href, { waitUntil: 'load' });
          const wantLd = text => (lang === 'vi' ? text : pack['bao-tang-tra-long-dinh'][lang][text]);
          await page.waitForFunction(text => document.querySelector('.dv-detail-lede')?.textContent.includes(text),
            wantLd(longDinh.lead).slice(0, 60), { timeout: 15000 });
          const ld = await page.evaluate(() => ({
            h1: document.querySelector('h1')?.textContent.trim() || '',
            lede: document.querySelector('.dv-detail-lede')?.textContent.trim() || '',
            note: document.querySelector('.experience-note p')?.textContent.trim() || '',
            facts: [...document.querySelectorAll('.quick-facts li')].map(node => node.textContent.trim()),
            headings: [...document.querySelectorAll('.content-grid h2')].map(node => node.textContent.trim()),
            photoLabel: document.querySelector('#dv-photo-reference .dv-photo-ref-label')?.textContent.trim() || '',
            photoHref: document.querySelector('#dv-photo-reference a')?.getAttribute('href') || '',
            emptySrcImages: [...document.images].filter(image => !image.getAttribute('src')).length,
            imageCount: document.images.length,
            bodyText: document.body.innerText,
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth: document.documentElement.clientWidth
          }));
          assert.equal(ld.h1, wantLd(longDinh.name), `tên Long Đỉnh/${lang} @${width}`);
          assert(ld.lede.includes(wantLd(longDinh.lead)), `mở bài Long Đỉnh/${lang} @${width}`);
          assert(ld.note.includes(wantLd(longDinh.experienceNote)), `gợi ý Long Đỉnh/${lang} @${width}`);
          for (const fact of longDinh.facts) {
            assert(ld.facts.some(text => text.includes(wantLd(fact))), `thông tin Long Đỉnh/${lang} @${width}: ${fact.slice(0, 40)}`);
          }
          for (const section of longDinh.sections.filter(item => item.kind !== 'sources')) {
            assert(ld.headings.includes(wantLd(section.title)), `mục Long Đỉnh/${lang} @${width}: ${section.title}`);
          }
          assert.equal(ld.photoLabel, lang === 'vi' ? 'Xem ảnh tại nguồn' : PHOTO_LABELS[lang], `nhãn ảnh gốc Long Đỉnh/${lang} @${width}`);
          assert.equal(ld.photoHref, longDinh.photoReference.url, `liên kết ảnh gốc Long Đỉnh/${lang} @${width}`);
          /* Chưa có tệp ảnh đủ quyền: trang không được dựng <img> nào. */
          assert.equal(ld.imageCount, 0, `không dựng ảnh khi chưa có tệp Long Đỉnh/${lang} @${width}`);
          assert.equal(ld.emptySrcImages, 0, `ảnh thiếu src Long Đỉnh/${lang} @${width}`);
          if (lang !== 'vi') {
            for (const text of longDinhStrings) {
              assert(!ld.bodyText.includes(text), `còn câu tiếng Việt Long Đỉnh/${lang} @${width}: ${text.slice(0, 40)}`);
            }
          }
          assert(ld.scrollWidth <= ld.clientWidth + 1, `tràn ngang Long Đỉnh/${lang} @${width}`);
        }
        await page.goto(new URL('dalat.html', base).href, { waitUntil: 'load' });
        await page.waitForFunction(() => document.querySelectorAll('#place-list article').length === 23, null, { timeout: 15000 });
        assert(await page.evaluate(() => Boolean(document.getElementById('diem-bao-tang-tra-long-dinh'))), `danh mục Đà Lạt có thẻ Long Đỉnh @${width}`);

        assert.deepEqual(errors, [], `lỗi JavaScript @${width}`);
      } finally {
        await browserContext.close();
      }
    }
    console.log('PASS: ba địa danh mới (Chợ Xóm Lưới, Aqua Adventure, Bảo tàng Trà Long Đỉnh) đủ 5 ngôn ngữ ở 320/390/1366/1920 px: tên, mở bài, gợi ý, lưu ý, thông tin, địa chỉ và nguồn đều dịch đúng, không lọt câu tiếng Việt, không ảnh thiếu nguồn, không tràn ngang, không lỗi JavaScript; danh mục Vũng Tàu 16 thẻ và lọc nhóm đúng; Long Đỉnh dẫn link ảnh gốc, không dựng <img> rỗng và đủ 23 thẻ Đà Lạt.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
