/* Kiểm thử trình duyệt cho khối gợi ý sở thích ở trang chủ.
 *
 * Bấm thật: chọn hai sở thích → "Xem gợi ý" → mở kết quả, rồi kiểm tra ở cả năm
 * ngôn ngữ rằng thông báo kết quả, nhãn "sở thích khớp", tiền tố "Ảnh:", mô tả
 * địa danh, tiêu đề hai tầng và nút mở rộng đều đã dịch; câu gốc tiếng Việt
 * không còn lọt vào thẻ. Có nhánh khôi phục lựa chọn từ localStorage (tải lại
 * trang rồi xem gợi ý lần nữa) và nhánh đổi ngôn ngữ tại chỗ sau khi đã render.
 * Cuối cùng kiểm tra nút "Bản đồ ảnh" cạnh nút Khám phá ở khối Vũng Tàu.
 *
 * DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=/path/to/chrome node scripts/test-personalization-i18n-browser.cjs
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { chromium } = require('playwright');

const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const root = path.join(__dirname, '..');

/* ---------- dữ liệu gốc để dựng kỳ vọng ---------- */
function loadWindowFile(relative) {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(root, relative), 'utf8'), context, { filename: relative });
  return context.window;
}
const dalat = loadWindowFile('data/dalat.js').DA_LAT_DETAILS;
const vungTauModule = require(path.join(root, 'data', 'vung-tau.js'));
const vungTau = vungTauModule.VUNG_TAU_DATA || vungTauModule;
const haGiangModule = require(path.join(root, 'data', 'ha-giang.js'));
const haGiang = haGiangModule.HA_GIANG_DATA || haGiangModule;
const phanThietModule = require(path.join(root, 'data', 'phan-thiet.js'));
const phanThiet = phanThietModule.PHAN_THIET_DATA || phanThietModule;
const placeContent = loadWindowFile('data/place-content.js').DV_PLACE_CONTENT;

const places = [
  ...dalat.map((place) => ({ id: place.id, name: place.name, reason: place.recommendationReason || '', lead: place.lead || '' })),
  ...vungTau.places.map((place) => ({ id: place.id, name: place.name, reason: place.recommendationReason || '', lead: (place.content && place.content.introduction) || '' })),
  ...haGiang.places.map((place) => ({ id: place.id, name: place.name, reason: place.recommendationReason || '', lead: (place.content && place.content.introduction) || '' })),
  ...phanThiet.places.map((place) => ({ id: place.id, name: place.name, reason: place.recommendationReason || '', lead: (place.content && place.content.introduction) || '' }))
];
const sourceSentences = new Set(places.flatMap((place) => [place.reason.trim(), place.lead.trim()]).filter(Boolean));

function expectedReason(placeId, lang) {
  const place = places.find((item) => item.id === placeId);
  assert.ok(place, `Place not found for id: ${placeId}`);
  const dict = (placeContent[placeId] || {})[lang] || {};
  return dict[place.reason.trim()] || place.reason.trim();
}

function testDeterministicRegionAndMissingId() {
  const representativeIds = ['ga', 'bach-dinh', 'deo-ma-pi-leng', 'bau-trang'];
  for (const id of representativeIds) {
    const p = places.find((item) => item.id === id);
    assert.ok(p, `Representative place ${id} must exist across 4 regions`);
    assert.ok(typeof p.reason === 'string' && p.reason.trim().length > 0, `Representative place ${id} must have recommendationReason in data`);
    for (const lang of Object.keys(expected)) {
      const reason = expectedReason(id, lang);
      assert.ok(typeof reason === 'string' && reason.length > 0, `Expected non-empty reason for ${id} in ${lang}`);
    }
  }

  let failed = false;
  try {
    expectedReason('non-existent-place-id-99999', 'en');
  } catch (err) {
    failed = true;
    assert.ok(err.message.includes('non-existent-place-id-99999'), 'Error message must mention missing place id');
  }
  assert.ok(failed, 'Lookup with non-existent place id must throw an assertion error');
}

function testHaGiangAndPhanThietTranslations() {
  const targetPlaces = [...haGiang.places, ...phanThiet.places];
  const targetLanguages = ['en', 'zh-Hans', 'ko', 'ja'];
  for (const place of targetPlaces) {
    const id = place.id;
    assert.ok(
      typeof place.recommendationReason === 'string' && place.recommendationReason.trim().length > 0,
      `Place ${id}: must have a nonempty recommendationReason`
    );
    const source = place.recommendationReason;
    for (const lang of targetLanguages) {
      const dict = (placeContent[id] || {})[lang] || {};
      const translation = dict[source] !== undefined ? dict[source] : dict[source.trim()];
      assert.ok(
        typeof translation === 'string' && translation.trim().length > 0,
        `Place ${id} (${lang}): missing or empty exact-key translation in DV_PLACE_CONTENT`
      );
      assert.notEqual(
        translation.trim(),
        source.trim(),
        `Place ${id} (${lang}): translation must be different from source`
      );
    }
  }
}

/* ---------- chuỗi kỳ vọng cho từng ngôn ngữ (viết tay, không đọc lại từ điển) ---------- */
const expected = {
  vi: {
    summary: 'địa danh có ít nhất một sở thích được chọn',
    matchTitle: /^Sở thích khớp \((\d+)\)$/,
    photoPrefix: 'Ảnh:',
    tierFull: /^Khớp đủ sở thích đã chọn \((\d+)\)$/,
    tierPartial: /^Khớp một phần sở thích đã chọn \((\d+)\)$/,
    more: /^Xem thêm (\d+) điểm khớp một phần$/,
    less: 'Thu gọn danh sách',
    savePrefix: 'Lưu yêu thích:',
    restored: 'Đã khôi phục lựa chọn.'
  },
  en: {
    summary: 'places share at least one selected interest',
    matchTitle: /^Matching interests \((\d+)\)$/,
    photoPrefix: 'Photo:',
    tierFull: /^Matches all selected interests \((\d+)\)$/,
    tierPartial: /^Matches some selected interests \((\d+)\)$/,
    more: /^Show (\d+) more partial matches$/,
    less: 'Show less',
    savePrefix: 'Save to favourites:',
    restored: 'Your choices were restored.'
  },
  'zh-Hans': {
    summary: '个地点至少符合一个所选兴趣',
    matchTitle: /^符合的兴趣（(\d+)）$/,
    photoPrefix: '照片：',
    tierFull: /^符合全部所选兴趣（(\d+)）$/,
    tierPartial: /^符合部分所选兴趣（(\d+)）$/,
    more: /^再显示 (\d+) 个部分匹配$/,
    less: '收起列表',
    savePrefix: '收藏：',
    restored: '已恢复您的选择。'
  },
  ko: {
    summary: '곳입니다',
    matchTitle: /^일치하는 관심사 \((\d+)\)$/,
    photoPrefix: '사진:',
    tierFull: /^선택한 관심사 모두 일치 \((\d+)\)$/,
    tierPartial: /^선택한 관심사 일부 일치 \((\d+)\)$/,
    more: /^부분 일치 (\d+)곳 더 보기$/,
    less: '목록 접기',
    savePrefix: '즐겨찾기 저장:',
    restored: '선택을 복원했습니다.'
  },
  ja: {
    summary: 'か所あります',
    matchTitle: /^一致する興味（(\d+)）$/,
    photoPrefix: '写真:',
    tierFull: /^選んだ興味すべてに一致（(\d+)）$/,
    tierPartial: /^選んだ興味の一部に一致（(\d+)）$/,
    more: /^部分一致をさらに (\d+) 件表示$/,
    less: 'リストを閉じる',
    savePrefix: 'お気に入りに保存:',
    restored: '選択を復元しました。'
  }
};

const ctaText = { vi: 'Bản đồ ảnh', en: 'Photo map', 'zh-Hans': '图片地图', ko: '사진 지도', ja: '写真マップ' };
const ctaAria = {
  vi: 'Mở bản đồ ảnh Vũng Tàu',
  en: 'Open the Vung Tau photo map',
  'zh-Hans': '打开头顿图片地图',
  ko: '붕따우 사진 지도 열기',
  ja: 'ブンタウの写真マップを開く'
};

/* ---------- thao tác trên trang ---------- */
async function chooseInterests(page, labels) {
  const chips = [...await page.$$('#interest-choices button')];
  for (const label of labels) {
    const found = await page.evaluate((label) => {
      const buttons = [...document.querySelectorAll('#interest-choices button')];
      const button = buttons.find((item) => item.textContent.trim() === label);
      if (!button) return false;
      if (button.getAttribute('aria-pressed') !== 'true') button.click();
      return true;
    }, label);
    assert.ok(found, 'không thấy ô sở thích: ' + label);
  }
  return chips.length;
}

const INTERESTS = {
  vi: ['Thiên nhiên, núi rừng', 'Văn hóa, lịch sử'],
  en: ['Nature and mountains', 'Culture and history'],
  'zh-Hans': ['自然与山林', '文化与历史'],
  ko: ['자연과 산', '문화와 역사'],
  ja: ['自然と山', '文化と歴史']
};

async function openSuggestions(page, lang) {
  await chooseInterests(page, INTERESTS[lang]);
  await page.click('#personalization-submit');
  await page.waitForSelector('#personalization-results:not([hidden]) .personal-card', { timeout: 15000 });
  await page.waitForTimeout(350);
}

/* Sau khi tải lại, trang có thể mở lại đúng khung kết quả đã xem; chỉ bấm
   "Xem gợi ý" khi biểu mẫu đang hiện. */
async function ensureResults(page) {
  const needsSubmit = await page.evaluate(() => {
    const results = document.getElementById('personalization-results');
    return !results || results.hidden;
  });
  if (needsSubmit) await page.click('#personalization-submit');
  await page.waitForSelector('#personalization-results:not([hidden]) .personal-card', { timeout: 15000 });
  await page.waitForTimeout(300);
}

async function readResults(page) {
  return page.evaluate(() => {
    const q = (selector) => [...document.querySelectorAll(selector)];
    const cards = q('.personal-card').map((card) => ({
      key: card.dataset.placeKey,
      reason: (card.querySelector('.personal-card-reason') || {}).textContent || '',
      matchTitle: (card.querySelector('.personal-card-match-title') || {}).textContent || '',
      caption: (card.querySelector('figcaption') || {}).textContent || '',
      saveLabel: (card.querySelector('[aria-label^="Lưu"], [aria-label]') || {}).getAttribute
        ? (card.querySelector('.personal-favorite-button, button') || {}).getAttribute?.('aria-label') || ''
        : ''
    }));
    return {
      cards,
      summary: (document.getElementById('results-message') || {}).textContent || '',
      tierTitles: q('.personal-tier-title').map((node) => node.textContent.trim()),
      moreLabel: (document.querySelector('.personal-tier-more') || {}).textContent || '',
      status: (document.getElementById('personalization-save-status') || {}).textContent || ''
    };
  });
}

function assertResults(view, lang, stage) {
  const label = `[${lang}${stage ? ' · ' + stage : ''}]`;
  const rule = expected[lang];
  assert.ok(view.cards.length > 0, label + ' phải có thẻ gợi ý');
  assert.ok(view.summary.includes(rule.summary), label + ' thông báo kết quả chưa dịch: ' + view.summary);

  for (const card of view.cards) {
    if (lang !== 'vi') {
      assert.ok(!sourceSentences.has(card.reason.trim()), `${label} mô tả còn nguyên câu tiếng Việt: ${card.reason}`);
    }
  }

  // Mô tả từng thẻ: tiếng Việt phải đúng câu gốc, các ngôn ngữ khác phải đúng bản dịch.
  for (const card of view.cards) {
    const placeId = card.key.split(':')[1];
    const place = places.find((item) => item.id === placeId);
    assert.ok(place, `${label} không tìm thấy địa danh cho ID: ${placeId}`);
    if (lang === 'vi') {
      assert.equal(card.reason.trim(), place.reason.trim(), `${label} mô tả gốc sai cho ${placeId}`);
      continue;
    }
    const want = expectedReason(placeId, lang);
    assert.ok(want, `${label} địa danh ${placeId} chưa có bản dịch mô tả`);
    assert.equal(card.reason.trim(), want, `${label} mô tả sai cho ${placeId}`);
  }

  for (const card of view.cards) {
    assert.match(card.matchTitle.trim(), rule.matchTitle, label + ' nhãn sở thích khớp chưa dịch: ' + card.matchTitle);
    assert.ok(card.caption.trim().startsWith(rule.photoPrefix), label + ' tiền tố ảnh chưa dịch: ' + card.caption);
  }

  assert.ok(view.tierTitles.length >= 2, label + ' phải có hai tầng gợi ý');
  assert.match(view.tierTitles[0], rule.tierFull, label + ' tiêu đề tầng đủ: ' + view.tierTitles[0]);
  assert.match(view.tierTitles[1], rule.tierPartial, label + ' tiêu đề tầng một phần: ' + view.tierTitles[1]);
  if (view.moreLabel) assert.match(view.moreLabel.trim(), rule.more, label + ' nút mở rộng: ' + view.moreLabel);
}

function assertFavouritesLabels(view, lang) {
  const rule = expected[lang];
  const labels = view.cards.map((card) => card.saveLabel).filter(Boolean);
  assert.ok(labels.length > 0, 'phải có nút lưu yêu thích trên thẻ');
  for (const label of labels) {
    assert.ok(label.startsWith(rule.savePrefix), `[${lang}] nhãn lưu yêu thích chưa dịch: ${label}`);
  }
}

(async () => {
  testDeterministicRegionAndMissingId();
  testHaGiangAndPhanThietTranslations();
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
        await context.route('**/*', (route) => (route.request().url().startsWith(base) ? route.continue() : route.abort()));

        /* 1. Nút "Bản đồ ảnh" ở khối Vũng Tàu, đối chiếu với nút Hành trình 3D của Đà Lạt. */
        for (const lang of Object.keys(expected)) {
          await page.goto(new URL('index.html?lang=' + lang, base).href, { waitUntil: 'load' });
          const cta = await page.evaluate((vw) => {
            const sea = document.getElementById('final-sea');
            const link = sea.querySelector('a[href="vung-tau.html#ban-do"]');
            if (!link) return null;
            const rect = link.getBoundingClientRect();
            const primary = sea.querySelector('.journey-cta--primary').getBoundingClientRect();
            const dalatGhost = document.querySelector('#final-dalat .journey-cta--ghost');
            return {
              text: link.textContent.trim(),
              aria: link.getAttribute('aria-label'),
              ghost: link.classList.contains('journey-cta--ghost'),
              height: Math.round(rect.height),
              sameRow: vw < 700 ? rect.top > primary.top : Math.abs(rect.top - primary.top) < 2,
              dalatGhost: Boolean(dalatGhost) && Math.round(dalatGhost.getBoundingClientRect().height) === Math.round(rect.height),
              overflow: document.documentElement.scrollWidth > window.innerWidth
            };
          }, width);
          assert.ok(cta, `[${lang}] thiếu nút Bản đồ ảnh ở khối Vũng Tàu @${width}`);
          assert.equal(cta.text, ctaText[lang], `[${lang}] nhãn nút Bản đồ ảnh @${width}`);
          assert.equal(cta.aria, ctaAria[lang], `[${lang}] aria-label nút Bản đồ ảnh @${width}`);
          assert.ok(cta.ghost, `[${lang}] nút phải dùng kiểu journey-cta--ghost như Hành trình 3D`);
          assert.ok(cta.dalatGhost, `[${lang}] nút phải cao bằng nút Hành trình 3D của Đà Lạt`);
          assert.ok(cta.sameRow, `[${lang}] nút phải nằm cạnh nút Khám phá ở màn hình rộng @${width}`);
          assert.equal(cta.overflow, false, `[${lang}] trang chủ bị tràn ngang @${width}`);
        }

        /* 2. Chọn sở thích → Xem gợi ý, kiểm tra toàn bộ chuỗi sinh động. */
        for (const lang of Object.keys(expected)) {
          await context.clearCookies();
          await page.goto(new URL('index.html?lang=' + lang, base).href, { waitUntil: 'load' });
          await page.evaluate(() => localStorage.clear());
          await page.reload({ waitUntil: 'load' });
          await openSuggestions(page, lang);
          const view = await readResults(page);
          assertResults(view, lang, `bấm gợi ý @${width}`);
          assertFavouritesLabels(view, lang);

          // Nút mở rộng hai tầng: bấm mở ra rồi thu gọn, nhãn đổi đúng bản dịch.
          if (view.moreLabel) {
            await page.click('.personal-tier-more');
            await page.waitForTimeout(200);
            const opened = await page.evaluate(() => ({
              label: document.querySelector('.personal-tier-more').textContent.trim(),
              expanded: document.querySelector('.personal-tier-more').getAttribute('aria-expanded'),
              hidden: [...document.querySelectorAll('.personal-card')].filter((card) => card.hidden).length
            }));
            assert.equal(opened.expanded, 'true', `[${lang}] nút mở rộng phải đặt aria-expanded=true`);
            assert.equal(opened.hidden, 0, `[${lang}] bấm mở rộng phải hiện hết thẻ`);
            assert.equal(opened.label, expected[lang].less, `[${lang}] nhãn thu gọn chưa dịch: ${opened.label}`);
          }

          // 3. Khôi phục lựa chọn từ localStorage: tải lại, trạng thái và kết quả vẫn đúng ngôn ngữ.
          await page.reload({ waitUntil: 'load' });
          await page.waitForTimeout(500);
          const restoredStatus = await page.evaluate(() => document.getElementById('personalization-save-status').textContent);
          assert.ok(restoredStatus.includes(expected[lang].restored), `[${lang}] thông báo khôi phục chưa dịch: ${restoredStatus}`);
          const pressed = await page.evaluate(() => [...document.querySelectorAll('#interest-choices button')]
            .filter((button) => button.getAttribute('aria-pressed') === 'true').map((button) => button.textContent.trim()));
          assert.deepEqual(pressed.sort(), [...INTERESTS[lang]].sort(), `[${lang}] phải khôi phục đúng hai sở thích đã chọn`);
          await ensureResults(page);
          assertResults(await readResults(page), lang, `khôi phục localStorage @${width}`);
        }

        /* 4. Đổi ngôn ngữ tại chỗ sau khi đã render kết quả. */
        await page.goto(new URL('index.html?lang=en', base).href, { waitUntil: 'load' });
        await page.evaluate(() => localStorage.clear());
        await page.reload({ waitUntil: 'load' });
        await openSuggestions(page, 'en');
        const firstKey = (await readResults(page)).cards[0].key.split(':')[1];
        for (const lang of ['ja', 'ko', 'zh-Hans', 'vi', 'en']) {
          await page.locator('#dv-language-select').selectOption(lang);
          await page.waitForTimeout(450);
          const view = await readResults(page);
          const foundCard = view.cards.find((card) => card.key && card.key.split(':')[1] === firstKey);
          assert.ok(foundCard, `không tìm thấy thẻ cho placeId=${firstKey} ở ngôn ngữ ${lang}`);
          const reason = foundCard.reason.trim();
          if (lang === 'vi') {
            assert.ok(sourceSentences.has(reason), '[vi] đổi tại chỗ phải trả mô tả về câu gốc tiếng Việt: ' + reason);
          } else {
            assert.equal(reason, expectedReason(firstKey, lang), `[${lang}] đổi tại chỗ phải dịch lại mô tả`);
            assertResults(view, lang, `đổi ngôn ngữ tại chỗ @${width}`);
          }
        }

        console.log(`PASS gợi ý sở thích ở 5 ngôn ngữ, nút Bản đồ ảnh và khôi phục localStorage @${width}`);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error('FAIL', error.message);
  process.exit(1);
});
